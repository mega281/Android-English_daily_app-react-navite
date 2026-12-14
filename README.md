# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.

================================================================================================================



.env:
# EXPO_PUBLIC_URL_BACKEND=http://localhost:5000 
# EXPO_PUBLIC_URL_BACKEND=http://10.0.2.2:5000
# EXPO_PUBLIC_URL_BACKEND=http://192.168.1.10:5000
# Tìm IP của máy tính đang chạy backend (Windows: ipconfig, Mac/Linux: ifconfig) và thay vào EXPO_PUBLIC_URL_BACKEND
EXPO_PUBLIC_URL_BACKEND=http://10.85.252.187:5000
# NOTE: URL_BACKEND cũng thiếu prefix EXPO_PUBLIC_ (cùng lỗi C1) — cần đổi
# thành EXPO_PUBLIC_URL_BACKEND khi sửa phía nơi tiêu thụ.

# Google Cloud Console → APIs & Services → Credentials
# Android OAuth client (package com.englishdaily.app + SHA-1 của build)
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=132656962622-t3c780pg8jk47nah485l9b5m1807391l.apps.googleusercontent.com

# Web application OAuth client — BẮT BUỘC để Google Sign-In trả về idToken
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=132656962622-vo3s1ems5cqajrb4vqckg0gp3dp31rbl.apps.googleusercontent.com


.env.example
# ============================================================================
# Environment Variables for English Daily Frontend (Expo)
#
# HƯỚNG DẪN:
# 1. Copy file này thành .env (file .env đã được gitignore, không commit)
# 2. Thay giá trị trống bằng client ID thực từ Google Cloud Console
# 3. PHẢI dùng prefix EXPO_PUBLIC_ để Expo inline vào app bundle
# 4. Sau khi thay đổi .env: chạy "npx expo start -c" (clear cache)
# ============================================================================

# ============================================================================
# Google OAuth - 2 Client IDs cần thiết (bắt buộc)
# ============================================================================

# Android Client ID
# - Lấy từ: Google Cloud Console → APIs & Services → Credentials
# - Loại: OAuth 2.0 Client ID - Android
# - Package name: com.englishdaily.app
# - SHA-1 fingerprint: Lấy từ local build signing key
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=

# Web Client ID (BẮT BUỘC để trả về idToken trên Android)
# - Lấy từ: Google Cloud Console → APIs & Services → Credentials  
# - Loại: OAuth 2.0 Client ID - Web application
# - Để Google Sign-In hoạt động đầy đủ trên native (Android), cần cả 2
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=

# ============================================================================
# Backend API URL
# ============================================================================
EXPO_PUBLIC_URL_BACKEND=http://localhost:5000/api
