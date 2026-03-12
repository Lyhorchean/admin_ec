# Admin ECPanel

React (JSX) admin panel for the `EcommerceApi` backend.

## Run (dev)

1) Start the API (HTTPS profile):
- `https://localhost:7201`

2) Start the admin panel:

```bash
cd Admin_ECPanel
npm install
copy .env.example .env
npm run dev
```

## Admin features (from your API)

- **Auth**: login / refresh / logout (`/api/Auth/*`)
- **Users**: admin CRUD (`/api/Users`)
- **Products**: admin CRUD (`/api/Products`)
- **Categories**: admin CRUD (`/api/Categories`)
- **Orders**: admin sees all orders + can change status (`/api/Orders`)
- **Carts**: admin sees all carts + items (`/api/Carts`)
- **Reviews**: admin can delete any review (`/api/Reviews`)

