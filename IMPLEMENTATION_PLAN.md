# Technician Portal - Implementation Plan

## Overview
The technician portal is a Next.js application for nail technicians to:
- View and claim orders submitted by customers
- Review designs and set pricing
- Accept or reject orders with feedback
- Track orders through production workflow
- Communicate with customers

---

## Iteration 1: Project Setup & Basic Structure ✅
**Goal:** Initialize React + Vite project with basic structure

**Tasks:**
- Initialize React 18.3.1 project with Vite 5.3.1 as build tool
- Set up project structure (src/components/, src/pages/, src/hooks/, src/services/ folders)
- Configure React Router DOM (^7.9.5) for client-side routing
- Create basic layout component with navigation (header/footer)
- Set up entry point (src/main.jsx) with React.StrictMode and BrowserRouter
- Create index.html with root div and module script
- Add environment variables configuration (.env template for Vite)
- Create a simple home/dashboard page component (placeholder)
- Set up basic styling framework (CSS modules or Tailwind CSS)
- Configure vite.config.js with @vitejs/plugin-react
- Add npm scripts: dev, build, preview

**Success Criteria:** React app runs locally with Vite dev server and basic routing works

---

## Iteration 2: Auth0 Authentication Setup ✅
**Goal:** Implement complete Auth0 authentication flow

**Tasks:**
- Install Auth0 SDK for React SPA (@auth0/auth0-react)
- Configure Auth0 application in Auth0 dashboard:
  - Set up application for Single Page Application
  - Configure allowed callback URLs, logout URLs, and web origins
  - Note down Domain and Client ID
- Add Auth0 environment variables to .env:
  - VITE_AUTH0_DOMAIN
  - VITE_AUTH0_CLIENT_ID
  - VITE_AUTH0_AUDIENCE (for API calls)
- Wrap app with Auth0Provider in src/main.jsx
- Configure Auth0Provider with domain, clientId, authorizationParams (redirect_uri, audience)
- Create login and logout buttons using useAuth0 hook
- Implement protected route wrapper component using useAuth0 hook
- Create useAuth custom hook for accessing auth state and tokens
- Test login/logout flow with Auth0 Universal Login
- Add user profile display (name, email from Auth0 user object)
- Handle loading and error states during authentication

**Success Criteria:** Technician can log in via Auth0, see their profile info, and log out successfully

---

## Iteration 3: API Integration Layer ✅
**Goal:** Set up reusable API client for making authenticated requests

**Tasks:**
- Create API client utility that includes Auth0 token in headers
- Implement error handling for API responses
- Create TypeScript types for User and Order models (based on openapi.yaml)
- Test API connection with GET /users/me endpoint
- Display logged-in technician's profile information on dashboard

**Success Criteria:** App can make authenticated API calls and handle responses

---

## Iteration 4: Order List View ✅
**Goal:** Display list of available and assigned orders

**Tasks:**
- Create Orders page component
- Implement GET /orders API call with pagination
- Display orders in a table/card layout showing:
  - Order ID
  - Customer name
  - Description preview
  - Quantity
  - Current status
  - Created date
- Add filter tabs for "Available Orders" (unassigned) vs "My Orders" (assigned)
- Implement basic pagination controls
- Make each order clickable to view details
- Add "Assign to Me" button for unassigned orders
- Implement PUT /orders/{id}/assign API call

**Success Criteria:** Technician can see lists of available and assigned orders

---

## Iteration 5: Order Detail View - Read Only ✅
**Goal:** View full details of a single order

**Tasks:**
- Create Order Detail page component
- Implement GET /orders/{id} API call
- Display complete order information:
  - Design image (placeholder if API doesn't return yet)
  - Full description
  - Quantity
  - Customer information
  - Current status
  - Price (if set)
  - Timestamps
- Add back button to return to order list
- Handle loading and error states

**Success Criteria:** Technician can view complete details of any order

---

## Iteration 6: Order Review - Accept/Reject ✅
**Goal:** Allow technicians to accept or reject submitted orders

**Tasks:**
- Add "Accept" and "Reject" buttons on order detail page (only for "submitted" status)
- Create Accept Order modal/form:
  - Input field for price
  - Base price + complexity multiplier explanation
  - Confirm button
- Create Reject Order modal/form:
  - Textarea for rejection reason/feedback
  - Confirm button
- Implement PUT /orders/{id}/review API call
- Handle success/error responses
- Refresh order details after action
- Show appropriate success/error messages

**Success Criteria:** Technician can accept orders with pricing or reject with feedback

---

## Iteration 7: Order Status Updates ✅
**Goal:** Move orders through production workflow

**Tasks:**
- Add status update controls on order detail page
- Create dropdown or button group for status transitions:
  - Accepted → In Production
  - In Production → Shipped
  - Shipped → Delivered
- Implement PUT /orders/{id}/status API call
- Add validation for valid status transitions
- Update UI to reflect new status immediately
- Disable status updates for rejected orders

**Success Criteria:** Technician can move orders through the workflow stages

---

## Iteration 8: Order Messaging - View Messages
**Goal:** Display customer-technician communication for an order

**Tasks:**
- Create Messages section on order detail page
- Implement GET /orders/{id}/messages API call
- Display message thread with:
  - Sender name and role
  - Message content
  - Timestamp
- Style to clearly distinguish customer vs technician messages
- Show "No messages yet" state when empty
- Auto-scroll to latest message

**Success Criteria:** Technician can view message history for an order

---

## Iteration 9: Order Messaging - Send Messages
**Goal:** Allow technicians to send messages to customers

**Tasks:**
- Add message input form (textarea + send button)
- Implement POST /orders/{id}/messages API call
- Validate message is not empty
- Add message to thread immediately after successful send
- Clear input field after sending
- Handle errors (show error message, keep draft)
- Disable send button while sending (loading state)

**Success Criteria:** Technician can send messages to customers about orders

---

## Iteration 10: Dashboard Overview
**Goal:** Create useful dashboard with key metrics

**Tasks:**
- Design dashboard layout with key information:
  - Count of orders awaiting review
  - Count of orders in production
  - Count of orders ready to ship
  - Recent activity/orders
- Add quick links to filtered order views
- Display summary statistics
- Make it the default landing page after login

**Success Criteria:** Technician sees helpful overview when logging in

---

## Iteration 11: UI Polish & Error Handling
**Goal:** Improve user experience and edge cases

**Tasks:**
- Add loading spinners for all async operations
- Improve error messages (user-friendly)
- Add empty states for all lists
- Implement proper 404 handling for invalid order IDs
- Add confirmation dialogs for destructive actions
- Improve responsive design for mobile/tablet
- Add keyboard shortcuts where helpful (ESC to close modals)
- Test and fix any console errors/warnings

**Success Criteria:** App feels polished and handles edge cases gracefully

---

## Iteration 12: Testing & Documentation
**Goal:** Ensure quality and maintainability

**Tasks:**
- Write README with setup instructions
- Document environment variables needed
- Add comments to complex logic
- Create basic component tests for critical flows
- Test app with various order statuses and edge cases
- Create a simple user guide for technicians
- Fix any bugs discovered during testing

**Success Criteria:** App is tested, documented, and ready for deployment

---

## Technology Stack

- **Frontend Framework:** React 18.3.1 (SPA)
- **Build Tool:** Vite 5.3.1
- **Language:** JavaScript (ES6+) with JSX
- **Routing:** React Router DOM 7.9.5
- **Authentication:** Auth0 React SDK (@auth0/auth0-react)
- **API:** REST API calls to backend defined in openapi.yaml
- **Styling:** TBD (Tailwind CSS or CSS Modules)

---

## Key API Endpoints

Based on requirements and openapi.yaml:

**Current API (from openapi.yaml):**
- `GET /health` - Health check
- `GET /database/status` - Database status
- `GET /protected` - Test protected endpoint
- `POST /users` - Create user from Auth0 userinfo
- `GET /users/me` - Get current user profile
- `PUT /users/me` - Update user profile
- `GET /orders` - List orders with pagination (role-based filtering)
- `POST /orders` - Create order (customer only)
- `GET /orders/{id}` - Get order details

**Required API (from requirements, not yet in openapi.yaml):**
- `PUT /orders/{id}/review` - Accept/reject orders with pricing
- `PUT /orders/{id}/status` - Update order status
- `GET /orders/{id}/messages` - Get messages for order
- `POST /orders/{id}/messages` - Send message about order

> **Note:** Backend team needs to implement the review, status update, and messaging endpoints or update the OpenAPI specification.

---

## Important Notes

1. **Order Assignment:** Technicians can assign unassigned orders to themselves using the "Assign to Me" button. Technicians see:
   - Unassigned orders (technician_id is null) in the "Available Orders" tab
   - Orders assigned to them in the "My Orders" tab

2. **No Image Upload:** Technicians don't upload images - only customers do in their portal

3. **Focus Areas:** This portal focuses on order management workflow, not design gallery features (that's customer-facing)

4. **Status Workflow:** Orders follow this progression:
   - submitted → accepted/rejected
   - accepted → in_production → shipped → delivered

5. **Role-Based Access:** All endpoints require authentication. The backend enforces that only technicians can access technician-specific features.

6. **Pricing Model:** Base price + complexity multiplier (technician sets final price during acceptance)

---

## Future Enhancements (Out of Scope)

These are mentioned in requirements but not part of initial implementation:
- Notifications system
- Real-time updates (WebSockets)
- Multiple images per order
- Advanced order assignment/routing
- Rating/review system
- Analytics dashboard
