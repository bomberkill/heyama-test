# Heyama Dev Exam - Object Management System

A full-stack application for managing objects with real-time synchronization across web and mobile clients.

## 🏗️ Architecture

This is a **monorepo** containing three applications:

- **`/api`** - NestJS REST API with Socket.IO and MongoDB
- **`/web`** - Next.js web application with TailwindCSS and shadcn/ui
- **`/mobile`** - React Native mobile app with Expo and NativeWind
- **`/shared`** - Shared TypeScript types and interfaces

## 🚀 Features

- ✅ Create objects with title, description, and image
- ✅ List all objects
- ✅ View single object details
- ✅ Delete objects (with Cloudinary cleanup)
- ✅ **Real-time synchronization** via Socket.IO
- ✅ Image storage with Cloudinary (S3-compatible)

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
| POST | `/objects` | Create new object (multipart/form-data) |
| GET | `/objects` | Get all objects |
| GET | `/objects/:id` | Get single object |
| DELETE | `/objects/:id` | Delete object |

### Socket.IO Events

- `object:created` - Emitted when new object is created
- `object:deleted` - Emitted when object is deleted

## 🧪 Testing Real-time Sync

1. Open web app in browser
2. Open mobile app in Expo Go
3. Create an object from web → should appear instantly on mobile
4. Create an object from mobile → should appear instantly on web
5. Delete an object → should disappear from all clients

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
- NativeWind (TailwindCSS)
- Socket.IO Client
- Expo ImagePicker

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

- [x] Mobile app with React Native + Expo
- [x] Web app with Next.js and shadcn/ui
- [x] REST API with NestJS
- [x] MongoDB database
- [x] S3-compatible storage (Cloudinary)
- [x] Real-time sync with Socket.IO
- [x] CRUD operations for Objects
- [x] Image upload functionality

---

**Timeline**: 7 days max | **Status**: In Development
