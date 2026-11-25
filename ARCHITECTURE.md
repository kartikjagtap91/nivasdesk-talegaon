### NivasDesk Multi-Society SaaS — Architecture Plan

## Security & Isolation Model

Each society gets a unique `societyId`. All data (units, bills, expenses, etc.)
is scoped to that societyId — stored in `data/societies/<societyId>.json`.

No society can ever query another society's data.

## Roles per Society
- `superadmin` — Sequel Gem Corp staff (sees all societies, billing dashboard)
- `admin`      — Society Secretary/Treasurer (full CRUD for their society)
- `resident`   — Flat owner/tenant (read-only + raise tickets + vote)

## Auth Flow
1. Superadmin creates society via POST /api/super/societies
2. Society admin signs up with invite token → gets JWT
3. Residents join via society invite code → scoped resident JWT
4. Every API call carries Authorization: Bearer <JWT>
5. Middleware extracts societyId + role from JWT, gates all routes

## Subscription
- Each society has { plan: 'trial' | 'active' | 'expired', trialUntil, paidUntil }
- Trial = 30 days free
- Active = ₹99/month (manual Razorpay payment → superadmin marks active)
- Expired = read-only mode (can view but not add/edit)

## Data File Layout
  data/
    societies.json        ← registry (name, id, plan, adminEmail)
    societies/
      <societyId>.json    ← full society data (units, bills, expenses…)
