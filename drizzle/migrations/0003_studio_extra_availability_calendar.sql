CREATE TABLE public.extra_availability (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 location_id uuid NOT NULL REFERENCES public.locations(id),
 employee_id uuid NOT NULL REFERENCES public.employees(id) ON DELETE CASCADE,
 starts_at timestamptz NOT NULL,
 ends_at timestamptz NOT NULL,
 CONSTRAINT extra_availability_positive CHECK (ends_at > starts_at)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.extra_availability TO authenticated;
GRANT ALL ON public.extra_availability TO service_role;
ALTER TABLE public.extra_availability ENABLE ROW LEVEL SECURITY;
CREATE POLICY extra_availability_admin ON public.extra_availability FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE FUNCTION public.validate_extra_availability() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$ BEGIN
 IF (NEW.starts_at AT TIME ZONE 'Europe/Skopje')::date <> (NEW.ends_at AT TIME ZONE 'Europe/Skopje')::date THEN RAISE EXCEPTION 'Availability must begin and end on the same studio day'; END IF;
 RETURN NEW; END $$;
CREATE TRIGGER extra_availability_validate BEFORE INSERT OR UPDATE ON public.extra_availability FOR EACH ROW EXECUTE FUNCTION public.validate_extra_availability();
ALTER TABLE public.working_hours DROP CONSTRAINT working_hours_employee_id_weekday_key;
ALTER TABLE public.working_hours ADD CONSTRAINT working_hours_nonoverlapping EXCLUDE USING gist (employee_id WITH =, weekday WITH =, int8range(extract(epoch from start_time)::bigint, extract(epoch from end_time)::bigint, '[)') WITH &&);
CREATE OR REPLACE FUNCTION public.location_slots(_service uuid, _date date, _location uuid, _employee uuid DEFAULT NULL::uuid)
RETURNS TABLE(employee_id uuid, starts_at timestamptz, ends_at timestamptz) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 WITH windows AS (
 SELECT h.employee_id, (_date+h.start_time) AT TIME ZONE 'Europe/Skopje' AS start_at, (_date+h.end_time) AT TIME ZONE 'Europe/Skopje' AS end_at FROM working_hours h WHERE h.location_id=_location AND h.weekday=extract(dow from _date)
 UNION ALL
 SELECT x.employee_id, x.starts_at, x.ends_at FROM extra_availability x WHERE x.location_id=_location AND (x.starts_at AT TIME ZONE 'Europe/Skopje')::date=_date
 )
 SELECT DISTINCT e.id, slot, slot+make_interval(mins=>s.duration)
 FROM services s JOIN employees e ON e.active AND s.id=ANY(e.service_ids)
 JOIN windows w ON w.employee_id=e.id JOIN locations l ON l.id=_location AND l.active
 CROSS JOIN LATERAL generate_series(w.start_at,w.end_at-make_interval(mins=>s.duration),interval '15 minutes') slot
 WHERE s.id=_service AND s.active AND s.duration IS NOT NULL AND s.price IS NOT NULL AND (_employee IS NULL OR e.id=_employee) AND slot>now()
 AND NOT EXISTS(SELECT 1 FROM appointments a WHERE a.employee_id=e.id AND a.status IN ('pending','confirmed') AND tstzrange(a.starts_at,a.ends_at,'[)')&&tstzrange(slot,slot+make_interval(mins=>s.duration),'[)'))
 AND NOT EXISTS(SELECT 1 FROM time_off t WHERE t.employee_id=e.id AND tstzrange(t.starts_at,t.ends_at,'[)')&&tstzrange(slot,slot+make_interval(mins=>s.duration),'[)')) ORDER BY slot,e.id;
$$;
CREATE FUNCTION public.location_available_dates(_service uuid, _month date, _location uuid, _employee uuid DEFAULT NULL::uuid)
RETURNS TABLE(date text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT to_char(d, 'YYYY-MM-DD') FROM generate_series(date_trunc('month', _month::timestamp), date_trunc('month', _month::timestamp)+interval '1 month'-interval '1 day', interval '1 day') d
 WHERE EXISTS (SELECT 1 FROM public.location_slots(_service,d::date,_location,_employee));
$$;
REVOKE ALL ON FUNCTION public.location_available_dates(uuid,date,uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.location_available_dates(uuid,date,uuid,uuid) TO anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.validate_appointment() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
 DECLARE local_start timestamp; local_end timestamp; d integer;
 BEGIN IF NEW.status IN ('pending','confirmed') THEN
 local_start:=NEW.starts_at AT TIME ZONE 'Europe/Skopje'; local_end:=NEW.ends_at AT TIME ZONE 'Europe/Skopje'; d:=extract(dow from local_start);
 IF NEW.starts_at<=now() THEN RAISE EXCEPTION 'Choose a future appointment'; END IF;
 IF NEW.location_id IS NULL OR NOT EXISTS(SELECT 1 FROM locations WHERE id=NEW.location_id AND active) THEN RAISE EXCEPTION 'Choose an active location'; END IF;
 IF NOT EXISTS(SELECT 1 FROM employees e WHERE e.id=NEW.employee_id AND e.active AND NEW.service_id=ANY(e.service_ids)) THEN RAISE EXCEPTION 'Employee is not available for this service'; END IF;
 IF local_start::date<>local_end::date OR NOT (
 EXISTS(SELECT 1 FROM working_hours h WHERE h.employee_id=NEW.employee_id AND h.location_id=NEW.location_id AND h.weekday=d AND local_start::time>=h.start_time AND local_end::time<=h.end_time)
 OR EXISTS(SELECT 1 FROM extra_availability x WHERE x.employee_id=NEW.employee_id AND x.location_id=NEW.location_id AND NEW.starts_at>=x.starts_at AND NEW.ends_at<=x.ends_at)
 ) THEN RAISE EXCEPTION 'Outside available hours'; END IF;
 IF EXISTS(SELECT 1 FROM time_off t WHERE t.employee_id=NEW.employee_id AND tstzrange(t.starts_at,t.ends_at,'[)')&&tstzrange(NEW.starts_at,NEW.ends_at,'[)')) THEN RAISE EXCEPTION 'Employee is on a break or time off'; END IF;
 END IF; RETURN NEW; END $$;