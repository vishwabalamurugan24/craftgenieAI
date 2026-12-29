# CraftGenie

CraftGenie helps Indian artisans turn a product photo and a voice note into a ready-to-list marketplace listing. The artisan takes a photo, speaks a few words, picks one of three generated descriptions, and saves a draft or publishes it. Listings can be copied as plain text for eSARAS or Indiahandmade.

## Tech stack

- Backend: FastAPI (Python), Supabase (Postgres + Storage), Groq (STT and LLM), rembg (local background removal).
- Mobile: Expo SDK 58, React Native, React Navigation, TypeScript.

## Project layout

- `backend/` FastAPI API (`app/`), tests (`tests/`), SQL migration (`migrations/`).
- `mobile/` Expo app (`screens/`, `components/`, `utils/`).

## Run the backend

```bash
cd backend
python -m venv venv
venv/Scripts/activate        # Windows (PowerShell: venv\Scripts\Activate.ps1)
# Linux/macOS: source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env         # then fill in the values
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Health check: `GET http://127.0.0.1:8000/health`. API docs: `http://127.0.0.1:8000/docs`.

Tests:

```bash
pytest tests -q
```

Database setup: run `backend/migrations/001_listings_status_tags.sql` in the Supabase SQL Editor. It adds the `status` and `tags` columns to `listings` and creates the public `craft-media` storage bucket. Also run `backend/migrations/004_listings_localized.sql` to add `language`, `title_local` and `description_local` to `listings`; the app stores the artisan's language text there and keeps English in `title` and `description_en` for eSARAS.

## Run the mobile app

```bash
cd mobile
npm install

cp .env.example .env         # then fill in the values
npx expo start               # scan the QR code with Expo Go
```

For a local screen gallery with mock data (no sign-in or backend writes), use PowerShell from `mobile/`:

```powershell
$env:EXPO_PUBLIC_SCREEN_PREVIEW = "true"
npx expo export --platform web
python -m http.server 8082 --bind 127.0.0.1 --directory dist
```

Open `http://localhost:8082`. Leave the preview variable unset for normal app builds.

Typecheck:

```bash
npx tsc --noEmit
```

Set `EXPO_PUBLIC_BACKEND_URL` to your computer's LAN IP (for example `http://192.168.1.20:8000`), not `localhost`, so a phone on the same Wi-Fi can reach the backend.

## Environment variables

Copy the example files to `.env` and fill in your own values. Never commit real `.env` files.

### `backend/.env`

| Variable | Required | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | yes | Supabase project URL |
| `SUPABASE_PUBLISHABLE_KEY` | yes | Supabase publishable (anon) key |
| `SUPABASE_SECRET_KEY` | yes | Supabase secret (service role) key, used for Storage and table writes |
| `GROQ_API_KEY` | yes | Groq key for Whisper speech-to-text, text generation, and vision |
| `ENVIRONMENT` | no | `development` by default |
| `CORS_ORIGINS_RAW` | no | Comma-separated allowed origins; `*` for local testing |
| `VISION_MODEL` | no | Groq vision model name |
| `REPLICATE_API_TOKEN` | no | Legacy, not used |

### `mobile/.env`

| Variable | Required | Purpose |
| --- | --- | --- |
| `EXPO_PUBLIC_BACKEND_URL` | yes | URL of the FastAPI backend on your LAN |
| `EXPO_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase publishable (anon) key |
