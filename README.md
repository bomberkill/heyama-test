# Heyama Dev Exam - Object Management System

A full-stack application for managing objects with real-time synchronization across web and mobile clients.

## 🏗️ Architecture

This is a **monorepo** containing three applications:

- **`/api`** - NestJS REST API with Socket.IO and MongoDB
- **`/web`** - Next.js web application with TailwindCSS and shadcn/ui
- **`/mobile`** - React Native mobile app with Expo and NativeWind
- **`/shared`** - Shared TypeScript types and interfaces

## 🚀 Features

### Core CRUD Operations
- ✅ **Create** objects with multi-media upload (image, video, audio, document)
- ✅ **Read** objects with search and pagination
- ✅ **Update** objects with optional media replacement
- ✅ **Delete** objects (with Cloudinary cleanup)

### Enhanced Features
- ✅ **Multi-Media Support**: Images, Videos, Audio files, Documents (PDF, DOC)
- ✅ **Search**: Client-side filtering by title/description with debouncing
- ✅ **Pagination**: 12 items per page (web), 20 items per page (mobile)
- ✅ **Real-time Synchronization**: Socket.IO events for create/update/delete
- ✅ **Media Type Badges**: Color-coded badges (🔵 Blue for images, 🟣 Violet for videos, 🟢 Green for audio, 🟠 Orange for documents)
- ✅ **Responsive Design**: Modern UI on both web and mobile platforms


## 📋 Prerequisites

- Node.js 18+ and npm
- MongoDB (local or MongoDB Atlas)
- Cloudinary account (free tier)
- Expo Go app (for mobile testing)

## ⚙️ Environment Variables

### API (`/api/.env`)
```env
MONGODB_URI=mongodb://localhost:27017/heyama
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
PORT=3000
```

### Web (`/web/.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Mobile (`/mobile/.env`)
```env
EXPO_PUBLIC_API_URL=http://localhost:3000
```

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
# Install API dependencies
cd api
npm install

# Install Web dependencies
cd ../web
npm install

# Install Mobile dependencies
cd ../mobile
npm install
```

### 2. Configure Environment Variables

Create `.env` files in each application directory using the templates above.

### 3. Run the Applications

**Terminal 1 - API:**
```bash
cd api
npm run start:dev
# API runs on http://localhost:3000
```

**Terminal 2 - Web:**
```bash
cd web
npm run dev
# Web app runs on http://localhost:3001
```

**Terminal 3 - Mobile:**
```bash
cd mobile
npx expo start
# Scan QR code with Expo Go app
```

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/objects` | Create new object (multipart/form-data with 'media' field) |
| GET | `/objects?search=&page=&limit=` | Get all objects with optional search and pagination |
| GET | `/objects/:id` | Get single object |
| PATCH | `/objects/:id` | Update object (optional media replacement) |
| DELETE | `/objects/:id` | Delete object and cleanup Cloudinary media |

### Socket.IO Events

- `object:created` - Emitted when new object is created
- `object:updated` - Emitted when object is updated
- `object:deleted` - Emitted when object is deleted


## 🧪 Testing Real-time Sync

1. Open web app in browser
2. Open mobile app in Expo Go
3. **Create Test**: Create an object from web → should appear instantly on mobile
4. **Update Test**: Edit an object from mobile → changes should appear instantly on web
5. **Delete Test**: Delete an object → should disappear from all clients
6. **Multi-Media Test**: Upload different media types (image, video, audio, document) and verify badges
7. **Search Test**: Search for objects by title or description


## 📦 Tech Stack

### API
- NestJS
- MongoDB + Mongoose
- Socket.IO
- Cloudinary SDK
- Multer

### Web
- Next.js 14 (App Router)
- TailwindCSS
- shadcn/ui
- Socket.IO Client
- Axios

### Mobile
- React Native
- Expo SDK 52+
- React Native StyleSheet (removed NativeWind)
- Socket.IO Client
- Expo ImagePicker (images/videos)
- Expo DocumentPicker (audio/documents)
- Expo AV (video playback)


## 📝 Project Structure

```
Heyama-app/
├── api/                    # NestJS API
│   ├── src/
│   │   ├── objects/       # Objects module
│   │   └── main.ts
│   └── package.json
├── web/                    # Next.js web app
│   ├── src/
│   │   ├── app/           # App router pages
│   │   ├── components/    # UI components
│   │   └── lib/           # API client & socket
│   └── package.json
├── mobile/                 # Expo mobile app
│   ├── app/               # Expo router screens
│   ├── lib/               # API client & socket
│   └── package.json
├── shared/                 # Shared TypeScript types
│   └── src/types.ts
└── README.md
```

## 🎯 Exam Requirements Checklist

### Core Requirements
- [x] Mobile app with React Native + Expo
- [x] Web app with Next.js and shadcn/ui
- [x] REST API with NestJS
- [x] MongoDB database
- [x] S3-compatible storage (Cloudinary)
- [x] Real-time sync with Socket.IO
- [x] CRUD operations for Objects
- [x] Image upload functionality

### Enhanced Features (Bonus)
- [x] **UPDATE operation** (PATCH endpoint)
- [x] **Multi-media support** (video, audio, documents)
- [x] **Search functionality** with debouncing
- [x] **Pagination** on web and mobile
- [x] **Media type badges** with color coding
- [x] **Real-time updates** via Socket.IO

---

**Timeline**: 24 hours | **Status**: ✅ Complete | **Time Spent**: ~8 hours

