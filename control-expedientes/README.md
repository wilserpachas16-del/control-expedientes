# Control de Expedientes — OC / OS

App para registrar automáticamente (con IA) tus Órdenes de Compra y Órdenes de
Servicio en PDF, con panel de control, alertas de vencimiento y datos
compartidos con tu equipo desde cualquier dispositivo (laptop, celular, etc).

## Qué necesitas antes de empezar
- Una cuenta gratuita en **Supabase** → https://supabase.com
- Una cuenta gratuita en **Vercel** → https://vercel.com
- Una cuenta en **GitHub** (para subir este proyecto y conectarlo a Vercel)
- Tu clave de API de Anthropic (la misma que usas en claude.ai/Console) →
  https://console.anthropic.com/settings/keys

---

## Paso 1 — Crear la base de datos en Supabase
1. Entra a https://supabase.com y crea un proyecto nuevo (gratis).
2. Ve a **SQL Editor** → **New query**.
3. Copia y pega el contenido del archivo `supabase-setup.sql` de esta carpeta,
   y dale a **Run**. Esto crea la tabla `ordenes`.
4. Ve a **Settings → API**. Copia dos valores:
   - **Project URL**
   - **anon public key**

## Paso 2 — Configurar el proyecto
1. Abre el archivo `public/config.js`.
2. Reemplaza:
   ```js
   window.SUPABASE_URL = "https://TU-PROYECTO.supabase.co";
   window.SUPABASE_ANON_KEY = "TU-ANON-KEY-AQUI";
   ```
   con los valores que copiaste en el paso anterior.

## Paso 3 — Subir el proyecto a GitHub
1. Crea un repositorio nuevo (puede ser privado) en https://github.com/new
2. Sube todos los archivos de esta carpeta a ese repositorio
   (arrastrando los archivos desde la web de GitHub es suficiente, o con git
   si lo prefieres).

## Paso 4 — Desplegar en Vercel
1. Entra a https://vercel.com y crea una cuenta (puedes usar tu cuenta de
   GitHub directamente).
2. Clic en **Add New → Project**.
3. Selecciona el repositorio que acabas de subir.
4. Antes de darle a Deploy, abre **Environment Variables** y agrega:
   - Name: `ANTHROPIC_API_KEY`
   - Value: tu clave de la API de Anthropic
5. Clic en **Deploy**.
6. En 1–2 minutos tendrás una URL pública, por ejemplo:
   `https://control-expedientes.vercel.app`
   Esa es la URL que abres desde cualquier laptop o celular.

## Listo
Comparte esa URL con tu equipo. Todos verán los mismos expedientes porque se
guardan en la base de datos de Supabase, y cada quien podrá subir PDFs desde
su propio dispositivo — la extracción con IA ocurre en el servidor, así que
tu clave de Anthropic nunca se expone al navegador.

## Actualizar la app más adelante
Cualquier cambio que subas al repositorio de GitHub se despliega
automáticamente en Vercel — no necesitas repetir estos pasos.

## Costos
- Supabase: gratis hasta 500 MB de base de datos (más que suficiente para miles de expedientes).
- Vercel: gratis para uso personal/equipos pequeños (plan Hobby).
- Anthropic API: se cobra por uso, según los PDFs que proceses. Revisa
  precios actuales en https://www.anthropic.com/pricing
