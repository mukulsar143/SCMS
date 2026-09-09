# Frontend – Smart Complaint Management System

## Quick Start

```bash
npm install
npm run dev
```

The app will be available at **http://localhost:5173**

## Environment Variables

Create a `.env.local` file to override the default API base URL:

```env
VITE_API_BASE_URL=http://localhost:8000
```

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle |
| `npm run preview` | Preview the production build |

## Project Structure

```
frontend/src/
├── components/
│   ├── ComingSoonBanner.tsx   # Phase-placeholder banner
│   └── Icons.tsx              # Inline SVG icon components
├── layouts/
│   ├── Sidebar.tsx            # Navigation sidebar
│   └── TopHeader.tsx          # Top bar with API status
├── pages/
│   ├── DashboardPage.tsx      # Dashboard (Phase 5 for live data)
│   ├── ComplaintsPage.tsx     # Complaints table (Phase 2)
│   ├── AnalyticsPage.tsx      # Analytics charts (Phase 5)
│   └── SettingsPage.tsx       # System settings (Phase 4)
├── services/
│   └── api.ts                 # Backend API calls
├── types/
│   └── index.ts               # Shared TypeScript types
├── App.tsx                    # Root component (page router)
├── main.tsx                   # React entry point
└── index.css                  # Design system + global styles
```
