# Aura Global

Aura Global is a high-performance, international trade platform for premium Indian commodities.

## 🌟 Tech Stack

- **Frontend**: React 19, Tailwind CSS, Lucide Icons, Framer Motion
- **Backend**: Node.js, Express, Prisma ORM
- **Database**: SQLite (Development) / PostgreSQL (Production)
- **State Management**: Zustand
- **Fonts**: Inter (Sans), Playfair Display (Serif)

## 🚀 Getting Started

### Prerequisites

- Node.js v22+
- npm v10+

### Installation

1.  **Clone the repository**

    ```bash
    git clone <repository_url>
    cd aura-global
    ```

2.  **Install Dependencies**

    ```bash
    # Install server dependencies
    cd server
    npm install
    npx prisma generate
    npx prisma db push # Setup database

    # Install client dependencies
    cd ../client
    npm install
    ```

3.  **Run Development Servers**
    You need to run both client and server terminals.

    **Terminal 1 (Backend):**

    ```bash
    cd server
    npm start
    ```

    _Server runs on http://localhost:5001_

    **Terminal 2 (Frontend):**

    ```bash
    cd client
    npm start
    ```

    _Client runs on http://localhost:3000_

## 👮 Admin Access (For Master Admin)

**Login URL**: [http://localhost:3000/master-admin](http://localhost:3000/master-admin)

**Default Credentials**:

- **Username**: `admin`
- **Password**: `password123`
  _(Note: Change these in production)_

### How to Update Prices

1.  Login to the Admin Dashboard.
2.  **Add New Rate**:
    - Click "Add New Rate".
    - Select Product (Cumin, Turmeric, Chili).
    - Enter Grade (e.g., European Std., FAQ).
    - Enter Price (USD) and Change (%).
    - Click "Save".
3.  **Edit Rate**:
    - Click the "Edit" (Pencil) icon on any row.
    - Update the price figures.
    - Click "Save".
4.  **Delete Rate**:
    - Click the "Delete" (Trash) icon to remove a row.

All changes are reflected **instantly** on the public `/rates` page via real-time sockets.

## 🤖 AI Trade Compliance

Access the **Trade AI** section from the Navbar or at `/trade-compliance`.

- Enter a product name (e.g., "Cumin Seeds").
- The system mocks a connection to "Gemini 3" to return:
  - HS Code
  - Estimated Tariffs for major markets (USA, EU, China)

## ⚡ Performance Notes

- The application uses **Route-based Code Splitting** (Lazy Loading) to ensure ultra-fast initial load times, essential for regions with lower bandwidth.
- Fonts are optimized with `preconnect` on Google's CDN.

---

_Built with ❤️ for Aura Global_
