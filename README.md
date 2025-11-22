# Technician Portal - Kendall's Nails

A React single-page application for nail technicians to manage custom nail design orders.

## Tech Stack

- **React** 18.3.1 - UI library
- **Vite** 5.3.1 - Build tool and dev server
- **React Router DOM** 7.9.5 - Client-side routing
- **CSS Modules** - Component-scoped styling

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm (comes with Node.js)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and configure the following variables:
- `VITE_API_BASE_URL` - Backend API URL (default: http://localhost:3000)

### Development

Start the development server:
```bash
npm run dev
```

The app will be available at http://localhost:5174

### Build

Create a production build:
```bash
npm run build
```

### Preview Production Build

Preview the production build locally:
```bash
npm run preview
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/          # Page components for routes
├── hooks/          # Custom React hooks
├── services/       # API client and services
└── styles/         # Global styles
```