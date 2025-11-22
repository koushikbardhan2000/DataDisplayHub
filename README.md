# Contact Management Admin Dashboard

## Overview
A professional admin dashboard for managing contact submissions from a MySQL database. Built with Express.js backend and React frontend, featuring full CRUD operations, file downloads, and mobile-responsive design.

## Project Structure
- **Frontend:** React + Vite + TypeScript in `client/` folder
- **Backend:** Express.js + MySQL in `server/` folder  
- **Shared:** TypeScript schemas and types in `shared/` folder

## Features

### Core Features
✅ **Dashboard Page** - Statistics cards showing total contacts, this week's submissions, today's count, and files attached
✅ **Contacts Management** - Full CRUD operations (Create, Read, Update, Delete)
✅ **Responsive Design** - Desktop table view transforms to mobile cards on smaller screens
✅ **Form Validation** - Zod schema validation on both frontend and backend
✅ **Professional UI** - Material Design + Ant Design principles with shadcn components

### Enhanced Features (Nov 21, 2024)
✅ **File Upload** - Direct file upload via form with multer middleware, unique filename generation, secure storage
✅ **File Downloads** - Secure download button for contacts with file attachments, path traversal protection
✅ **Search & Filter** - Real-time client-side search across name, email, phone, and message fields
✅ **Pagination** - Configurable page size (5/10/25/50), prev/next navigation, proper state management
✅ **Table Sorting** - Sortable columns (name, email, submitted date) with visual indicators (arrows)
✅ **Bulk Delete** - Multi-page checkbox selection with confirmation dialog, accumulated selections persist across pages
✅ **Data Export** - Export to CSV or JSON for all contacts or selected contacts with browser-safe implementation

## Database Configuration

### Current Setup
The application connects to an external MySQL database with these credentials:
- **Host:** localhost
- **User:** ksk
- **Database:** csbl
- **Table:** contacts (id, name, email, phone, message, file_path, submitted_at)


### Solutions to Connect Your Database:

1. **Use Cloud-Hosted MySQL** (Recommended)
   - Deploy your MySQL database to a cloud provider (AWS RDS, Google Cloud SQL, DigitalOcean, etc.)
   - Update `server/storage.ts` with the new connection credentials

2. **Make Your Database Publicly Accessible**
   - Configure your router to forward port 3306 to your MySQL server
   - Use your static public IP address instead of localhost

3. **Test Locally**
   - Download this project and run it on your local network where 192.168.0.165 is accessible
   - Run `npm install` then `npm run dev`

4. **Use a Tunnel Service**
   - Use ngrok, localtunnel, or similar to expose your local MySQL to the internet temporarily

### To Update Database Connection:
Edit `server/storage.ts` lines 15-20:
```typescript
this.pool = mysql.createPool({
  host: "YOUR_DATABASE_HOST",
  user: "YOUR_USERNAME",
  password: "YOUR_PASSWORD",
  database: "YOUR_DATABASE_NAME",
  port: 3306,
  // ... other settings
});
```

## File Upload/Download System

### Upload Implementation
- **Upload Endpoint:** `POST /api/upload` with multer middleware
- **File Storage:** Files saved to `uploads/` directory with unique names (timestamp + random string)
- **Form Integration:** File input in contact form, automatic upload before submission
- **Allowed Types:** All file types accepted (configurable via multer settings)
- **Size Limit:** Default multer limits apply

### Download Implementation
- **Download Endpoint:** `GET /api/contacts/download/:id` - Secure file download
- **Security Features:**
  - Path traversal protection - validates file path is within `uploads/` directory
  - Filename character validation - prevents malicious filenames
  - Contact ID verification - ensures file belongs to valid contact
- **File Path Storage:** The `file_path` field in database stores relative path (e.g., `uploads/filename.pdf`)

### How Files Work
1. User uploads file via contact form → stored in `uploads/` directory with unique name
2. File path saved to database in `file_path` column
3. Admin dashboard displays download button for contacts with files
4. Downloads served securely with proper Content-Disposition headers

## Running the Project

### Start Development Server
The workflow "Start application" runs automatically and executes:
```bash
npm run dev
```
This starts both the Express backend (port 5000) and Vite frontend dev server.

### Environment
- **Node.js:** v20
- **Package Manager:** npm
- **Dev Mode:** Hot reload enabled for both frontend and backend

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/contacts` | Get all contacts |
| GET | `/api/contacts/:id` | Get single contact |
| POST | `/api/contacts` | Create new contact |
| PUT | `/api/contacts/:id` | Update contact |
| DELETE | `/api/contacts/:id` | Delete contact |
| POST | `/api/upload` | Upload file (returns file_path) |
| GET | `/api/contacts/download/:id` | Download contact's file |

## Technology Stack

### Frontend
- React 18
- TypeScript
- Vite (build tool)
- Tailwind CSS
- shadcn/ui components
- React Query (data fetching)
- React Hook Form + Zod (validation)
- Wouter (routing)

### Backend
- Express.js
- TypeScript
- mysql2 (MySQL driver)
- Zod (validation)

## Recent Changes

### Nov 21, 2024 - Major Enhancements
**Core Features:**
- Initial implementation with full CRUD operations, responsive design, and secure file downloads
- Fixed form reset issues for proper add/edit mode handling
- Implemented path traversal protection for file downloads
- Created professional Material Design-inspired admin interface

**Enhancement Features:**
- File Upload - Replaced text input with actual file upload using multer middleware
- Search & Filter - Real-time client-side filtering across all text fields
- Pagination - Configurable page size with proper state management and empty states
- Table Sorting - Multi-column sorting with visual indicators
- Bulk Delete - Multi-page checkbox selection with proper state persistence
- Data Export - CSV and JSON export with browser-safe implementation

**Bug Fixes:**
- Fixed React state update during render (moved setCurrentPage to useEffect)
- Fixed bulk delete selection persistence (IDs preserved until dialog closes)
- Added browser guards to export functions (typeof window checks)
- Fixed pagination clamping when page size changes or list shrinks
- Implemented proper selection clearing when data changes
- Fixed multi-page selection accumulation using CheckedState-aware toggling
- Added indeterminate checkbox visual with Minus icon

**Technical Improvements:**
- Enhanced Checkbox component to support indeterminate state visually
- Proper useEffect dependencies for all state management
- Empty state handling with helpful user messages
- Conditional rendering for better UX
- Multi-page selection preserves off-page selections correctly

## User Preferences
- Mobile-responsive design is critical (admins use smartphones)
- Clean, professional admin interface
- Secure file handling
- Simple, efficient workflows for managing contact submissions

## Known Issues & Limitations

### Database Connectivity
- If sucessfully connected then will show ✅ MySQL connected successfully! otherwise log.out ❌ MySQL connection error:", err.message
- Application will show database connection timeout errors until database is made accessible
- See "Database Configuration" section above for solutions

### Multi-Page Selection Behavior
- Clicking indeterminate header checkbox (partial page selection) deselects current page items
- This preserves selections from other pages while clearing current page
- Expected behavior for enterprise-grade table interfaces

## Future Enhancements
- Integration tests for multi-page selection, bulk delete, and export flows
- Performance monitoring for large datasets
- Batch operations optimization
- Advanced filtering options (date range, custom queries)
