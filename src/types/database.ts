/**
 * Database types.
 *
 * Hand-written so the project runs without depending on the CLI, and they
 * mirror `supabase/migrations/` exactly. When the schema grows, regenerate
 * them:
 *
 *   npx supabase gen types typescript --project-id <ref> --schema public \
 *     > src/types/database.ts
 *
 * The TS identifiers are in English, but the table, column and enum names are
 * the real ones in Postgres (in Spanish): `avisos`, `titulo`, `estado`, etc.
 */

export type PostType = "busco_musico" | "me_ofrezco";
export type PostStatus = "activo" | "pausado" | "cerrado";

/** Row as returned by Postgres. */
export type PostRow = {
  id: string;
  user_id: string;
  tipo: PostType;
  titulo: string;
  descripcion: string;
  instrumento: string;
  genero_musical: string;
  ubicacion: string;
  ciudad_barrio: string | null;
  imagen_url: string | null;
  youtube_url: string | null;
  instagram_url: string | null;
  otra_red_url: string | null;
  contacto_nombre: string;
  contacto_email: string;
  contacto_telefono: string | null;
  estado: PostStatus;
  created_at: string;
  updated_at: string;
};

/** INSERT payload: anything with a DB default is optional here. */
export type PostInsert = Omit<
  PostRow,
  "id" | "ciudad_barrio" | "estado" | "created_at" | "updated_at"
> & {
  id?: string;
  ciudad_barrio?: string | null;
  estado?: PostStatus;
  created_at?: string;
  updated_at?: string;
};

/** UPDATE payload. `user_id` and `created_at` are locked by a trigger. */
export type PostUpdate = Partial<
  Omit<PostRow, "id" | "user_id" | "created_at" | "updated_at">
>;

export type Database = {
  public: {
    Tables: {
      avisos: {
        Row: PostRow;
        Insert: PostInsert;
        Update: PostUpdate;
        Relationships: [
          {
            foreignKeyName: "avisos_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: {
      aviso_tipo: PostType;
      aviso_estado: PostStatus;
    };
    CompositeTypes: Record<never, never>;
  };
};
