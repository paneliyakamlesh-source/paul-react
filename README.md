# Mood Tracker

Full-stack mood tracking app. ASP.NET Core Web API + EF Core/SQLite backend; React (Vite) frontend with SVG-drawn faces.

## Project layout

```
paul-react/
├── backend/
│   └── MoodTracker.Api/   ASP.NET Core 8 Web API
└── frontend/              React 18 + Vite
```

## Run the backend

Requires the .NET 8 SDK.

```powershell
cd backend/MoodTracker.Api
dotnet restore
dotnet run
```

The API listens on `http://localhost:5050`. A `moods.db` SQLite file is created in the project folder on first run.

Endpoints:

| Method | Route               | Body / Result                                                           |
|-------:|---------------------|--------------------------------------------------------------------------|
| POST   | `/api/mood`         | `{ "mood": "happy", "note": "optional" }` → `201 Created` with entry    |
| GET    | `/api/mood/recent`  | `200 OK` — newest 7 entries, sorted by `createdAt` desc                 |

`mood` must be one of: `happy`, `excited`, `neutral`, `sad`, `angry`. Invalid values return `400 Bad Request`. Notes are capped at 500 characters.

Swagger UI is available at `http://localhost:5050/swagger` in Development.

## Run the frontend

Requires Node.js 18+.

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api/*` to the backend on port 5050.

## Features

- **5 hand-drawn SVG faces** (excited, happy, neutral, sad, angry). Each is built from raw SVG primitives — circles, arcs, paths — so eyebrows, eyes, and mouth differ in shape and angle between moods. No emoji, no icon fonts, no bitmap images.
- **Mood picker** with optional note. Invalid inputs are caught client- and server-side.
- **Horizontal scrollable timeline** of the most recent 7 entries. Each card shows the date, time, drawn face, mood label, and a color accent bar matched to the mood.
- **Click animation** — clicking any past entry triggers a `mood-bounce` scale/rotate keyframe plus a colored glow ring that fades out.

## Notes on design

- The .NET model uses a single `MoodEntry` table with `Id`, `Mood`, `CreatedAt`, `Note`.
- `EnsureCreated()` is used on startup for zero-config setup; for production you'd switch to migrations.
- CORS allows the Vite dev origin (`http://localhost:5173`) so you can run the frontend directly against the API without the proxy if needed.
- The API also serves the built SPA from `wwwroot/` and falls back to `index.html` for client-side routes, so the published app is a single deployment unit.

---

## Publishing for IIS

The repo ships with a `publish.ps1` script that builds the React app, copies it into the API's `wwwroot/`, and runs `dotnet publish` to produce an IIS-ready folder (including the auto-generated `web.config` with `AspNetCoreModuleV2`).

### Build the publish package

```powershell
# Framework-dependent (default — needs the ASP.NET Core 8 Hosting Bundle on the server)
.\publish.ps1

# Or self-contained (no Hosting Bundle required, bigger output)
.\publish.ps1 -Runtime win-x64

# Or choose a custom output folder
.\publish.ps1 -OutputPath D:\Deploy\MoodTracker
```

The script:
1. Cleans `frontend\dist`, `backend\MoodTracker.Api\wwwroot`, and the publish folder.
2. Runs `npm install` (if `node_modules` is missing) and `npm run build`.
3. Copies `frontend\dist\*` → `backend\MoodTracker.Api\wwwroot\`.
4. Runs `dotnet publish -c Release` into the publish folder.

Result: a self-contained folder (default `./publish/`) containing `MoodTracker.Api.dll`, `web.config`, `wwwroot/`, and all needed DLLs.

### Configure IIS

1. **Install the [ASP.NET Core 8 Hosting Bundle](https://dotnet.microsoft.com/download/dotnet/8.0)** on the server (skip if you used `-Runtime win-x64`). Reboot or restart IIS (`iisreset`) after install.
2. **Copy the published folder** to the server, e.g. `C:\inetpub\MoodTracker`.
3. In **IIS Manager**:
   - Create an **Application Pool**: name it `MoodTrackerPool`, set **.NET CLR version = "No Managed Code"**, pipeline = Integrated.
   - Create a **Web Site** (or Application under an existing site) pointing at the publish folder and assigned to `MoodTrackerPool`.
4. **Permissions** — the SQLite file lives under `App_Data\moods.db` (auto-created). Grant the app pool identity (`IIS AppPool\MoodTrackerPool`) **Modify** rights on the publish folder, or at minimum on the `App_Data\` subfolder.
5. Browse the site — the React app loads at `/`, and the API is at `/api/mood` and `/api/mood/recent`.

### Configuration

`appsettings.json` (Production) has no connection string by default, so the API falls back to `App_Data\moods.db` under the content root. To override:

```json
{
  "ConnectionStrings": {
    "Default": "Data Source=D:\\data\\moods.db"
  }
}
```

Or set the environment variable `ConnectionStrings__Default` on the app pool.

### Verifying locally

You can test the published package on your dev box before deploying:

```powershell
$env:ASPNETCORE_URLS = 'http://localhost:5060'
$env:ASPNETCORE_ENVIRONMENT = 'Production'
cd publish
dotnet MoodTracker.Api.dll
```

Then open `http://localhost:5060`.
