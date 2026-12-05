export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          created_at: string
          customer_name: string
          duration: number
          email: string
          employee_id: string
          ends_at: string
          id: string
          location_id: string | null
          notes: string
          phone: string
          price: number
          reference: string
          service_id: string | null
          service_name: string
          starts_at: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          duration: number
          email: string
          employee_id: string
          ends_at: string
          id?: string
          location_id?: string | null
          notes?: string
          phone: string
          price: number
          reference?: string
          service_id?: string | null
          service_name: string
          starts_at: string
          status?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          customer_name?: string
          duration?: number
          email?: string
          employee_id?: string
          ends_at?: string
          id?: string
          location_id?: string | null
          notes?: string
          phone?: string
          price?: number
          reference?: string
          service_id?: string | null
          service_name?: string
          starts_at?: string
          status?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "appointments_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      booking_rate_limits: {
        Row: {
          attempts: number
          key: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          key: string
          window_start?: string
        }
        Update: {
          attempts?: number
          key?: string
          window_start?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          id: string
          name: string
          name_en: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          name_en?: string
          sort_order?: number
        }
        Update: {
          id?: string
          name?: string
          name_en?: string
          sort_order?: number
        }
        Relationships: []
      }
      employees: {
        Row: {
          active: boolean
          id: string
          name: string
          service_ids: string[]
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          id?: string
          name: string
          service_ids?: string[]
        }
        Update: {
          active?: boolean
          id?: string
          name?: string
          service_ids?: string[]
        }
        Relationships: []
      }
      extra_availability: {
        Row: {
          employee_id: string
          ends_at: string
          id: string
          location_id: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          employee_id: string
          ends_at: string
          id?: string
          location_id: string
          starts_at: string
        }
        Update: {
          employee_id?: string
          ends_at?: string
          id?: string
          location_id?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "extra_availability_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "extra_availability_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery: {
        Row: {
          before_url: string | null
          category: string
          created_at: string
          id: string
          published: boolean
          storage_path: string | null
          title: string
          title_en: string
          url: string | null
        }
        ComputedFields: never
        Insert: {
          before_url?: string | null
          category?: string
          created_at?: string
          id?: string
          published?: boolean
          storage_path?: string | null
          title?: string
          title_en?: string
          url?: string | null
        }
        Update: {
          before_url?: string | null
          category?: string
          created_at?: string
          id?: string
          published?: boolean
          storage_path?: string | null
          title?: string
          title_en?: string
          url?: string | null
        }
        Relationships: []
      }
      locations: {
        Row: {
          active: boolean
          address: string
          facebook: string
          id: string
          instagram: string
          name: string
          name_en: string
          opening_hours: string
          opening_hours_en: string
          phone: string
          viber: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string
          facebook?: string
          id?: string
          instagram?: string
          name: string
          name_en?: string
          opening_hours?: string
          opening_hours_en?: string
          phone?: string
          viber?: string
        }
        Update: {
          active?: boolean
          address?: string
          facebook?: string
          id?: string
          instagram?: string
          name?: string
          name_en?: string
          opening_hours?: string
          opening_hours_en?: string
          phone?: string
          viber?: string
        }
        Relationships: []
      }
      offers: {
        Row: {
          active: boolean
          description: string
          description_en: string
          id: string
          title: string
          title_en: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          description?: string
          description_en?: string
          id?: string
          title: string
          title_en?: string
        }
        Update: {
          active?: boolean
          description?: string
          description_en?: string
          id?: string
          title?: string
          title_en?: string
        }
        Relationships: []
      }
      salon_settings: {
        Row: {
          about: string
          about_en: string
          address: string
          brand_name: string
          facebook: string
          hero_url: string
          id: number
          instagram: string
          logo_url: string
          opening_hours: string
          opening_hours_en: string
          phone: string
          viber: string
        }
        ComputedFields: never
        Insert: {
          about?: string
          about_en?: string
          address?: string
          brand_name?: string
          facebook?: string
          hero_url?: string
          id?: number
          instagram?: string
          logo_url?: string
          opening_hours?: string
          opening_hours_en?: string
          phone?: string
          viber?: string
        }
        Update: {
          about?: string
          about_en?: string
          address?: string
          brand_name?: string
          facebook?: string
          hero_url?: string
          id?: number
          instagram?: string
          logo_url?: string
          opening_hours?: string
          opening_hours_en?: string
          phone?: string
          viber?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          active: boolean
          category_id: string | null
          created_at: string
          description: string
          description_en: string
          duration: number | null
          id: string
          image_url: string | null
          name: string
          name_en: string
          price: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category_id?: string | null
          created_at?: string
          description?: string
          description_en?: string
          duration?: number | null
          id?: string
          image_url?: string | null
          name: string
          name_en?: string
          price?: number | null
        }
        Update: {
          active?: boolean
          category_id?: string | null
          created_at?: string
          description?: string
          description_en?: string
          duration?: number | null
          id?: string
          image_url?: string | null
          name?: string
          name_en?: string
          price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "services_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      time_off: {
        Row: {
          employee_id: string
          ends_at: string
          id: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          employee_id: string
          ends_at: string
          id?: string
          starts_at: string
        }
        Update: {
          employee_id?: string
          ends_at?: string
          id?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_off_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      working_hours: {
        Row: {
          employee_id: string
          end_time: string
          id: string
          location_id: string | null
          start_time: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          employee_id: string
          end_time: string
          id?: string
          location_id?: string | null
          start_time: string
          weekday: number
        }
        Update: {
          employee_id?: string
          end_time?: string
          id?: string
          location_id?: string | null
          start_time?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "working_hours_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "working_hours_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      available_slots: {
        Args: { _date: string; _employee?: string; _service: string }
        Returns: {
          employee_id: string
          ends_at: string
          starts_at: string
        }[]
      }
      check_booking_rate: { Args: { _key: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      location_available_dates: {
        Args: {
          _employee?: string
          _location: string
          _month: string
          _service: string
        }
        Returns: {
          date: string
        }[]
      }
      location_slots: {
        Args: {
          _date: string
          _employee?: string
          _location: string
          _service: string
        }
        Returns: {
          employee_id: string
          ends_at: string
          starts_at: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
    },
  },
} as const
