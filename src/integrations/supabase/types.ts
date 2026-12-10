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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      artwork_purchases: {
        Row: {
          artwork_id: number
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          artwork_id: number
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          artwork_id?: number
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      awa_hobbies: {
        Row: {
          accent: string | null
          archived_at: string | null
          category: string | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          position: number
          tags: string[]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accent?: string | null
          archived_at?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          position?: number
          tags?: string[]
          user_id: string
        }
        Update: {
          accent?: string | null
          archived_at?: string | null
          category?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          position?: number
          tags?: string[]
          user_id?: string
        }
        Relationships: []
      }
      awa_logs: {
        Row: {
          activity_time: string | null
          created_at: string
          duration: string | null
          hobby_icon: string | null
          hobby_id: string | null
          hobby_name: string
          id: string
          logged_on: string
          minutes: number
          note: string | null
          photo_path: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_time?: string | null
          created_at?: string
          duration?: string | null
          hobby_icon?: string | null
          hobby_id?: string | null
          hobby_name?: string
          id?: string
          logged_on?: string
          minutes?: number
          note?: string | null
          photo_path?: string | null
          user_id: string
        }
        Update: {
          activity_time?: string | null
          created_at?: string
          duration?: string | null
          hobby_icon?: string | null
          hobby_id?: string | null
          hobby_name?: string
          id?: string
          logged_on?: string
          minutes?: number
          note?: string | null
          photo_path?: string | null
          user_id?: string
        }
        Relationships: []
      }
      awa_wishlist: {
        Row: {
          created_at: string
          done: boolean
          id: string
          position: number
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          id?: string
          position?: number
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          done?: boolean
          id?: string
          position?: number
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      bingo_cards: {
        Row: {
          created_at: string
          id: string
          size: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          size?: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          size?: number
          user_id?: string
        }
        Relationships: []
      }
      bingo_cells: {
        Row: {
          card_id: string
          created_at: string
          done: boolean
          id: string
          position: number
          text: string
        }
        ComputedFields: never
        Insert: {
          card_id: string
          created_at?: string
          done?: boolean
          id?: string
          position: number
          text?: string
        }
        Update: {
          card_id?: string
          created_at?: string
          done?: boolean
          id?: string
          position?: number
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "bingo_cells_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "bingo_cards"
            referencedColumns: ["id"]
          },
        ]
      }
      brain_dump_items: {
        Row: {
          created_at: string
          done: boolean
          id: string
          indent: number
          position: number
          text: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          id?: string
          indent?: number
          position?: number
          text: string
          user_id: string
        }
        Update: {
          created_at?: string
          done?: boolean
          id?: string
          indent?: number
          position?: number
          text?: string
          user_id?: string
        }
        Relationships: []
      }
      bucket_list_items: {
        Row: {
          created_at: string
          done: boolean
          done_at: string | null
          id: string
          pinned_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          done?: boolean
          done_at?: string | null
          id?: string
          pinned_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          done?: boolean
          done_at?: string | null
          id?: string
          pinned_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      checklist_items: {
        Row: {
          checklist_id: string
          created_at: string
          done: boolean
          id: string
          position: number
          text: string
        }
        ComputedFields: never
        Insert: {
          checklist_id: string
          created_at?: string
          done?: boolean
          id?: string
          position?: number
          text: string
        }
        Update: {
          checklist_id?: string
          created_at?: string
          done?: boolean
          id?: string
          position?: number
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "checklist_items_checklist_id_fkey"
            columns: ["checklist_id"]
            isOneToOne: false
            referencedRelation: "checklists"
            referencedColumns: ["id"]
          },
        ]
      }
      checklists: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          on_home: boolean
          position: number
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          on_home?: boolean
          position?: number
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          on_home?: boolean
          position?: number
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      finance_entries: {
        Row: {
          account: string | null
          amount: number
          bucket_group: string | null
          created_at: string
          id: string
          kind: string
          label: string
          note: string | null
          position: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account?: string | null
          amount?: number
          bucket_group?: string | null
          created_at?: string
          id?: string
          kind?: string
          label: string
          note?: string | null
          position?: number
          user_id: string
        }
        Update: {
          account?: string | null
          amount?: number
          bucket_group?: string | null
          created_at?: string
          id?: string
          kind?: string
          label?: string
          note?: string | null
          position?: number
          user_id?: string
        }
        Relationships: []
      }
      finance_settings: {
        Row: {
          pay_anchor: string | null
          pay_cycle: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          pay_anchor?: string | null
          pay_cycle?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          pay_anchor?: string | null
          pay_cycle?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      gallery_showcase: {
        Row: {
          artwork_id: number
          created_at: string
          id: string
          position: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          artwork_id: number
          created_at?: string
          id?: string
          position: number
          user_id: string
        }
        Update: {
          artwork_id?: number
          created_at?: string
          id?: string
          position?: number
          user_id?: string
        }
        Relationships: []
      }
      goals: {
        Row: {
          accent: string
          archived_at: string | null
          created_at: string
          icon: string | null
          id: string
          parent_id: string | null
          position: number
          title: string
          user_id: string | null
          vision: string | null
          why: string | null
        }
        ComputedFields: never
        Insert: {
          accent?: string
          archived_at?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          parent_id?: string | null
          position?: number
          title: string
          user_id?: string | null
          vision?: string | null
          why?: string | null
        }
        Update: {
          accent?: string
          archived_at?: string | null
          created_at?: string
          icon?: string | null
          id?: string
          parent_id?: string | null
          position?: number
          title?: string
          user_id?: string | null
          vision?: string | null
          why?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "goals_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_completions: {
        Row: {
          completed_on: string
          created_at: string
          habit_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          completed_on: string
          created_at?: string
          habit_id: string
          id?: string
        }
        Update: {
          completed_on?: string
          created_at?: string
          habit_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_completions_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          area: string | null
          created_at: string
          days_of_week: string | null
          frequency: string
          icon: string | null
          id: string
          interval_days: number | null
          name: string
          position: number
          reason: string | null
          start_date: string | null
          time_of_day: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area?: string | null
          created_at?: string
          days_of_week?: string | null
          frequency?: string
          icon?: string | null
          id?: string
          interval_days?: number | null
          name: string
          position?: number
          reason?: string | null
          start_date?: string | null
          time_of_day?: string
          user_id: string
        }
        Update: {
          area?: string | null
          created_at?: string
          days_of_week?: string | null
          frequency?: string
          icon?: string | null
          id?: string
          interval_days?: number | null
          name?: string
          position?: number
          reason?: string | null
          start_date?: string | null
          time_of_day?: string
          user_id?: string
        }
        Relationships: []
      }
      menu_activities: {
        Row: {
          created_at: string
          duration_minutes: number | null
          energy: string | null
          hobby_id: string | null
          id: string
          kind: string
          last_done_on: string | null
          name: string
          notes: string | null
          step_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_minutes?: number | null
          energy?: string | null
          hobby_id?: string | null
          id?: string
          kind?: string
          last_done_on?: string | null
          name: string
          notes?: string | null
          step_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          duration_minutes?: number | null
          energy?: string | null
          hobby_id?: string | null
          id?: string
          kind?: string
          last_done_on?: string | null
          name?: string
          notes?: string | null
          step_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_activities_hobby_id_fkey"
            columns: ["hobby_id"]
            isOneToOne: false
            referencedRelation: "awa_hobbies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_activities_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "steps"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_items: {
        Row: {
          activity_id: string
          created_at: string
          id: string
          menu_id: string
          position: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          activity_id: string
          created_at?: string
          id?: string
          menu_id: string
          position?: number
          user_id: string
        }
        Update: {
          activity_id?: string
          created_at?: string
          id?: string
          menu_id?: string
          position?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "menu_items_activity_id_fkey"
            columns: ["activity_id"]
            isOneToOne: false
            referencedRelation: "menu_activities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "menu_items_menu_id_fkey"
            columns: ["menu_id"]
            isOneToOne: false
            referencedRelation: "menus"
            referencedColumns: ["id"]
          },
        ]
      }
      menus: {
        Row: {
          category: string | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          position: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          position?: number
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          position?: number
          user_id?: string
        }
        Relationships: []
      }
      observatory_progress: {
        Row: {
          baseline: number | null
          revealed: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          baseline?: number | null
          revealed?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          baseline?: number | null
          revealed?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      planner_items: {
        Row: {
          created_at: string
          day: string
          done: boolean
          id: string
          location: string | null
          slot: string
          time: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day: string
          done?: boolean
          id?: string
          location?: string | null
          slot: string
          time?: string | null
          title: string
          user_id?: string
        }
        Update: {
          created_at?: string
          day?: string
          done?: boolean
          id?: string
          location?: string | null
          slot?: string
          time?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      planner_reset_drafts: {
        Row: {
          draft: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          draft: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          draft?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      planner_weeks: {
        Row: {
          audit: NonNullable<Json>
          completed_at: string | null
          created_at: string
          id: string
          reflections: NonNullable<Json>
          user_id: string
          week_start: string
        }
        ComputedFields: never
        Insert: {
          audit?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          id?: string
          reflections?: NonNullable<Json>
          user_id?: string
          week_start: string
        }
        Update: {
          audit?: NonNullable<Json>
          completed_at?: string | null
          created_at?: string
          id?: string
          reflections?: NonNullable<Json>
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          bonus_stamps: number
          created_at: string
          display_name: string | null
          goal_of_day_date: string | null
          goal_of_day_id: string | null
          id: string
          last_active_date: string | null
          longest_streak: number
          streak_count: number
        }
        ComputedFields: never
        Insert: {
          bonus_stamps?: number
          created_at?: string
          display_name?: string | null
          goal_of_day_date?: string | null
          goal_of_day_id?: string | null
          id: string
          last_active_date?: string | null
          longest_streak?: number
          streak_count?: number
        }
        Update: {
          bonus_stamps?: number
          created_at?: string
          display_name?: string | null
          goal_of_day_date?: string | null
          goal_of_day_id?: string | null
          id?: string
          last_active_date?: string | null
          longest_streak?: number
          streak_count?: number
        }
        Relationships: []
      }
      savings_goals: {
        Row: {
          created_at: string
          icon: string | null
          id: string
          name: string
          per_pay: number
          position: number
          saved: number
          target: number
          target_date: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          icon?: string | null
          id?: string
          name: string
          per_pay?: number
          position?: number
          saved?: number
          target?: number
          target_date?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          icon?: string | null
          id?: string
          name?: string
          per_pay?: number
          position?: number
          saved?: number
          target?: number
          target_date?: string | null
          user_id?: string
        }
        Relationships: []
      }
      stamps: {
        Row: {
          accent: string
          earned_at: string
          goal_id: string | null
          icon: string | null
          id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accent?: string
          earned_at?: string
          goal_id?: string | null
          icon?: string | null
          id?: string
          title: string
          user_id: string
        }
        Update: {
          accent?: string
          earned_at?: string
          goal_id?: string | null
          icon?: string | null
          id?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      goal_notes: {
        Row: {
          body: string
          created_at: string
          goal_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          goal_id: string
          id?: string
        }
        Update: {
          body?: string
          created_at?: string
          goal_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_notes_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      steps: {
        Row: {
          completed_on: string | null
          created_at: string
          done: boolean
          goal_id: string
          id: string
          position: number
          title: string
        }
        ComputedFields: never
        Insert: {
          completed_on?: string | null
          created_at?: string
          done?: boolean
          goal_id: string
          id?: string
          position?: number
          title: string
        }
        Update: {
          completed_on?: string | null
          created_at?: string
          done?: boolean
          goal_id?: string
          id?: string
          position?: number
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "steps_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "goals"
            referencedColumns: ["id"]
          },
        ]
      }
      wins: {
        Row: {
          accent: string | null
          achieved_on: string
          created_at: string
          icon: string | null
          id: string
          kind: string
          note: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          accent?: string | null
          achieved_on?: string
          created_at?: string
          icon?: string | null
          id?: string
          kind?: string
          note?: string | null
          title: string
          user_id: string
        }
        Update: {
          accent?: string | null
          achieved_on?: string
          created_at?: string
          icon?: string | null
          id?: string
          kind?: string
          note?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_unowned_goals: { Args: Record<PropertyKey, never>; Returns: number }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
