# Warehouse Frontend (React)

A minimal React UI meant to work with your existing FastAPI backend. It provides three warehouse operations via simple forms:

* **Add Product** – sends `POST /product` with JSON body `{ name, quantity }`
* **Create Order** – sends `POST /order` with JSON body `{ product_id, quantity }`
* **Delete Product** – sends `DELETE /product/{id}`

No backend code is included; this frontend assumes those endpoints already exist.

## Quick start

```bash
cd fastapi-web
npm install
npm run dev
```

By default the development server runs at http://localhost:5173. Open it in your browser, specify the base URL of your FastAPI service (for example `http://localhost:8000`), then use the forms to make requests. Responses from the server will appear below the forms.

## Customization

Edit `src/App.jsx` if your paths or request payloads differ, or if you need to add authentication headers.

Enjoy!」