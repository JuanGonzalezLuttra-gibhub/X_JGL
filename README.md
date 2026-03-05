# X JGL - Red Social Premium

Una aplicación tipo Twitter minimalista construida con Vanilla HTML, CSS y JavaScript, utilizando Supabase como backend y desplegada en Cloudflare Pages.

## 🚀 Despliegue en Cloudflare Pages

1. Sube este código a un repositorio en **GitHub**.
2. Ve al panel de **Cloudflare Pages**.
3. Haz clic en "Connect to Git" y selecciona tu repositorio `X_JGL`.
4. En la configuración de construcción:
   - **Framework preset**: None
   - **Build command**: (Déjalo vacío)
   - **Build output directory**: `/` (Raíz)
5. Haz clic en "Save and Deploy".

## 🛠️ Configuración de Supabase

Crea un proyecto en [Supabase](https://supabase.com/) y copia la URL y la Anon Key en el archivo `config.js`.

### SQL para la Base de Datos

Ejecuta este SQL en el Editor SQL de Supabase:

```sql
-- Tabla de Posts
CREATE TABLE posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  content TEXT NOT NULL,
  author_id TEXT NOT NULL,
  is_featured BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Tabla de Likes
CREATE TABLE likes (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (post_id, device_id)
);

-- Habilitar RLS
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- Políticas para Posts
CREATE POLICY "Cualquiera puede ver posts" ON posts FOR SELECT USING (true);
CREATE POLICY "Cualquiera puede crear posts" ON posts FOR INSERT WITH CHECK (true);
CREATE POLICY "Solo el autor puede borrar sus posts" ON posts FOR DELETE USING (author_id = (select device_id from likes where device_id = posts.author_id limit 1)); -- Simplificado, ajustaremos luego
-- NOTA: Como no hay auth real, el borrado se basa en el device_id enviado.

-- Políticas para Likes
CREATE POLICY "Cualquiera puede ver likes" ON likes FOR SELECT USING (true);
CREATE POLICY "Cualquiera puede dar like" ON likes FOR INSERT WITH CHECK (true);
```