export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {

  api: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_list:
      { Args: { p_course?: string, p_group?: string, p_id?: string, p_limit?: number, p_offset?: number, p_resource: string, p_search?: string, p_status?: string, p_waitlist?: boolean }; Returns: Json
      }
      admin_overview:
      { Args: Record<PropertyKey, never>; Returns: Json
      }
      admin_schedule:
      { Args: { p_course?: string, p_scope?: string, p_week: string }; Returns: Json
      }
      admin_teacher:
      { Args: Record<PropertyKey, never>; Returns: Json
      }
      delete_contact:
      { Args: { p_id: string }; Returns: undefined
      }
      is_admin:
      { Args: Record<PropertyKey, never>; Returns: boolean
      }
      manage_request:
      { Args: { p: Json, p_id: string }; Returns: Json
      }
      public_catalog:
      { Args: { p_slug?: string }; Returns: Json
      }
      remove_offer:
      { Args: { p_course: string, p_group?: string }; Returns: Json
      }
      save_course:
      { Args: { p: Json, p_id: string }; Returns: Json
      }
      save_group:
      { Args: { p: Json, p_course: string, p_id: string }; Returns: Json
      }
      save_teacher:
      { Args: { p: Json }; Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }, app_private: {
    Tables: {
      admin_users: {
        Row: {
          granted_at: string, user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string, user_id: string
        }
        Update: {
          granted_at?: string, user_id?: string
        }
        Relationships: [

        ]
      }, contact_messages: {
        Row: {
          created_at: string, email: string, id: string, message: string, name: string, subject: string, submission_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string, email: string, id?: string, message: string, name: string, subject?: string, submission_key: string
        }
        Update: {
          created_at?: string, email?: string, id?: string, message?: string, name?: string, subject?: string, submission_key?: string
        }
        Relationships: [

        ]
      }, course_groups: {
        Row: {
          capacity: number | null, course_id: string, created_at: string, ends_on: string | null, id: string, name: string, starts_on: string | null, status: string, updated_at: string
        }
        ComputedFields: never
        Insert: {
          capacity?: number | null, course_id: string, created_at?: string, ends_on?: string | null, id?: string, name: string, starts_on?: string | null, status?: string, updated_at?: string
        }
        Update: {
          capacity?: number | null, course_id?: string, created_at?: string, ends_on?: string | null, id?: string, name?: string, starts_on?: string | null, status?: string, updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'course_groups_course_id_fkey'
            columns: ['course_id']
            isOneToOne: false
            referencedRelation: 'courses'
            referencedColumns: ['id']
          },
        ]
      }, courses: {
        Row: {
          created_at: string, default_group_capacity: number | null, description: string, duration_label: string | null, flex_note: string | null, id: string, lesson_minutes: number | null, lessons_per_week: number | null, level: string, price_label: string | null, short_description: string, slug: string, status: string, title: string, type: string, updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string, default_group_capacity?: number | null, description?: string, duration_label?: string | null, flex_note?: string | null, id?: string, lesson_minutes?: number | null, lessons_per_week?: number | null, level?: string, price_label?: string | null, short_description?: string, slug: string, status?: string, title: string, type?: string, updated_at?: string
        }
        Update: {
          created_at?: string, default_group_capacity?: number | null, description?: string, duration_label?: string | null, flex_note?: string | null, id?: string, lesson_minutes?: number | null, lessons_per_week?: number | null, level?: string, price_label?: string | null, short_description?: string, slug?: string, status?: string, title?: string, type?: string, updated_at?: string
        }
        Relationships: [

        ]
      }, form_limits: {
        Row: {
          bucket_key: string, hits: number, window_at: string
        }
        ComputedFields: never
        Insert: {
          bucket_key: string, hits: number, window_at: string
        }
        Update: {
          bucket_key?: string, hits?: number, window_at?: string
        }
        Relationships: [

        ]
      }, group_sessions: {
        Row: {
          created_at: string, ends_at: string | null, group_id: string, id: string, starts_at: string, updated_at: string, weekday: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string, ends_at?: string | null, group_id: string, id?: string, starts_at: string, updated_at?: string, weekday: number
        }
        Update: {
          created_at?: string, ends_at?: string | null, group_id?: string, id?: string, starts_at?: string, updated_at?: string, weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: 'group_sessions_group_id_fkey'
            columns: ['group_id']
            isOneToOne: false
            referencedRelation: 'course_groups'
            referencedColumns: ['id']
          },
        ]
      }, registration_requests: {
        Row: {
          anonymized_at: string | null, course_id: string, created_at: string, email: string | null, first_name: string | null, group_id: string | null, id: string, internal_note: string | null, last_name: string | null, message: string | null, offer_snapshot: NonNullable<Json>, phone: string | null, privacy_acknowledged_at: string | null, privacy_notice_version: string | null, status: string, status_changed_at: string, submission_key: string | null, updated_at: string, waitlisted_at: string | null
        }
        ComputedFields: never
        Insert: {
          anonymized_at?: string | null, course_id: string, created_at?: string, email?: string | null, first_name?: string | null, group_id?: string | null, id?: string, internal_note?: string | null, last_name?: string | null, message?: string | null, offer_snapshot: NonNullable<Json>, phone?: string | null, privacy_acknowledged_at?: string | null, privacy_notice_version?: string | null, status?: string, status_changed_at?: string, submission_key?: string | null, updated_at?: string, waitlisted_at?: string | null
        }
        Update: {
          anonymized_at?: string | null, course_id?: string, created_at?: string, email?: string | null, first_name?: string | null, group_id?: string | null, id?: string, internal_note?: string | null, last_name?: string | null, message?: string | null, offer_snapshot?: NonNullable<Json>, phone?: string | null, privacy_acknowledged_at?: string | null, privacy_notice_version?: string | null, status?: string, status_changed_at?: string, submission_key?: string | null, updated_at?: string, waitlisted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'registration_requests_course_id_fkey'
            columns: ['course_id']
            isOneToOne: false
            referencedRelation: 'courses'
            referencedColumns: ['id']
          }, {
            foreignKeyName: 'registration_requests_group_id_course_id_fkey'
            columns: ['group_id', 'course_id']
            isOneToOne: false
            referencedRelation: 'course_groups'
            referencedColumns: ['id', 'course_id']
          },
        ]
      }, teacher_profile: {
        Row: {
          brand_name: string, id: number, intro: string, photo_path: string | null, public_email: string, show_availability: boolean, show_prices: boolean, teacher_name: string, updated_at: string
        }
        ComputedFields: never
        Insert: {
          brand_name: string, id?: number, intro?: string, photo_path?: string | null, public_email: string, show_availability?: boolean, show_prices?: boolean, teacher_name: string, updated_at?: string
        }
        Update: {
          brand_name?: string, id?: number, intro?: string, photo_path?: string | null, public_email?: string, show_availability?: boolean, show_prices?: boolean, teacher_name?: string, updated_at?: string
        }
        Relationships: [

        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      assert_course:
      { Args: { course: string }; Returns: undefined
      }
      assert_group:
      { Args: { group_key: string }; Returns: undefined
      }
      consume_form_limit:
      { Args: { p_email_key: string, p_ip_key: string }; Returns: boolean
      }
      is_admin:
      { Args: Record<PropertyKey, never>; Returns: boolean
      }
      local_day:
      { Args: Record<PropertyKey, never>; Returns: string
      }
      public_catalog:
      { Args: { p_slug: string }; Returns: Json
      }
      require_admin:
      { Args: Record<PropertyKey, never>; Returns: undefined
      }
      submit_contact:
      { Args: { p: Json }; Returns: undefined
      }
      submit_registration:
      { Args: { p: Json }; Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'api'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
  | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
      & DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    & DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
      ? R
      : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
        ? R
        : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
  | keyof DefaultSchema['Tables']
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
    Insert: infer I
  }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
  | keyof DefaultSchema['Tables']
  | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
    Update: infer U
  }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
  | keyof DefaultSchema['Enums']
  | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
  | keyof DefaultSchema['CompositeTypes']
  | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  api: {
    Enums: {

    },
  }, app_private: {
    Enums: {

    },
  },
} as const
