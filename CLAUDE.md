# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HIVive is a React Native mobile application built with Expo, targeting iOS and Android platforms. The app uses:
- **Expo Router** for file-based routing with typed routes enabled
- **NativeWind v4** for Tailwind CSS styling in React Native
- **Supabase** for backend services (authentication, database)
- **Zustand** for state management
- **TypeScript** with strict mode enabled

## Development Commands

### Running the App
```bash
# Start development server with dev client
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator/device
npm run android

# Run on web
npm run web

# Prebuild native projects (generates ios/ and android/ directories)
npm run prebuild
```

### Building with EAS
```bash
# Development build (with dev client)
npm run build:dev

# Preview build (internal distribution)
npm run build:preview

# Production build (auto-increments version)
npm run build:prod
```

### Code Quality
```bash
# Lint and check formatting
npm run lint

# Auto-fix linting and formatting issues
npm run format
```

## Project Structure

### Routing
- **File-based routing**: All routes are defined in the `app/` directory using Expo Router
- **Typed routes**: Enabled via `app.json` experiments, providing type-safe navigation
- **Root layout**: `app/_layout.tsx` sets up provider hierarchy and Stack navigator with initial route set to `login`
- **Provider hierarchy** (outermost to innermost):
  1. `GestureHandlerRootView` - gesture handling
  2. `SafeAreaProvider` - safe area context
  3. `KeyboardProvider` - keyboard handling
  4. `QueryProvider` - React Query client
  5. `AuthProvider` - initializes auth state from secure storage on mount
- **Route groups**: Uses `(tabs)`, `(medicine)`, and `(assessment)` route groups for organization
- **Path aliases**: Use `@/` prefix to import from the project root (configured in `tsconfig.json`)

### Styling
- **Global styles**: Defined in `global.css` at the root
- **NativeWind**: Configured with custom Tailwind preset in `tailwind.config.js`
- **Content paths**: Tailwind scans `app/**/*.{js,ts,tsx}` and `components/**/*.{js,ts,tsx}`
- **Babel configuration**: Uses `nativewind/babel` preset and `jsxImportSource: 'nativewind'`

### State Management
- **Zustand stores**: Located in `store/` directory
- **Auth store**: `store/auth-store.ts` manages authentication state with persistent storage via SecureStore
- **Example store**: `store/store.ts` provides a basic pattern (bears state is example code)

### Backend Integration
- **Dual backend approach**: The app integrates with both Supabase and a custom REST API
- **Supabase**: Initialized in `utils/supabase.ts` using AsyncStorage for session persistence
  - Environment variables: `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- **REST API**: Axios client in `lib/api-client.ts` with automatic token injection
  - Base URL: `EXPO_PUBLIC_API_URL` (defaults to `https://hivcheck.test-codenesia.com`)
  - Request interceptor: Automatically adds `Authorization: Bearer <token>` header from SecureStore
  - Response interceptor: Handles 401 errors by clearing auth state
- **Secure storage**: `lib/storage.ts` uses expo-secure-store for token and user data persistence
- **React Query**: Configured in `providers/query-provider.tsx` with 5-minute stale time and retry policies

### Components
- Reusable components live in `components/` directory
- Import components using the `@/components/` path alias

## Important Configuration Details

### TypeScript
- **Strict mode**: Enabled in `tsconfig.json`
- **Path mapping**: `@/*` maps to project root
- **Type definitions**: Include `expo-env.d.ts` and `nativewind-env.d.ts`

### Platform-Specific
- **iOS bundle identifier**: `com.hivive.app`
- **Android package**: `com.hivive.app`
- **Orientation**: Portrait only
- **iOS**: Supports tablet

### Expo Configuration
- **Expo SDK**: ~53.0.6
- **React Native**: 0.79.5
- **React**: 19.0.0
- **Metro bundler**: Used for web output
- **EAS Project ID**: `2e28da67-cd77-4626-9f5f-6c80d176a7f1`

## Development Workflow

1. **Environment setup**: Ensure `.env` file has required credentials:
   - `EXPO_PUBLIC_SUPABASE_URL` - Supabase project URL
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key
   - `EXPO_PUBLIC_API_URL` - Custom REST API base URL (optional, defaults to hivcheck.test-codenesia.com)
2. **Development client**: Use `npm start` with a development build for full feature support
3. **Native changes**: Run `npm run prebuild` after modifying native dependencies or config
4. **Code formatting**: Run `npm run format` before committing to ensure consistent style
5. **Testing on devices**: Use EAS Build for testing on physical devices (`build:preview`)

## Authentication Architecture

- **Auth state**: Managed by `store/auth-store.ts` using Zustand
- **Persistent storage**: User data and tokens stored in SecureStore via `lib/storage.ts`
- **Auth initialization**: `AuthProvider` calls `initAuth()` on mount to restore session from SecureStore
- **API authentication**: `lib/api-client.ts` automatically injects tokens from SecureStore into request headers
- **Token refresh**: Supabase client handles auto-refresh; custom API requires manual token management
- **Session cleanup**: 401 responses trigger automatic auth state clearing via response interceptor
