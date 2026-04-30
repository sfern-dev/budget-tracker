# Budget Tracker Store Publishing Plan

This project is prepared for a Capacitor mobile wrapper. The current social login and subscription flows are demo/local placeholders so the app can be designed and tested before connecting paid services.

## Free vs Premium

- Free users can add 5 expenses per month.
- Free users can save 1 budget.
- Premium users can add unlimited expenses and budgets.
- Weekly and monthly plans are represented in the UI.

## Required Production Integrations

1. Social login
   - Google Sign-In for Android.
   - Sign in with Apple for iOS.
   - A backend auth provider such as Firebase, Supabase, Auth0, or a custom server.

2. Subscriptions
   - Apple App Store subscriptions for iOS.
   - Google Play Billing subscriptions for Android.
   - Server-side receipt validation is strongly recommended before unlocking premium.

3. Store materials
   - App icon and splash screen.
   - Screenshots for phone sizes.
   - Privacy policy hosted on a public URL.
   - App Store Connect privacy answers.
   - Google Play Data safety answers.

See `SANDBOX_TO_LIVE.md` for the exact sandbox testing and live-release checklist for sign-in and premium subscriptions.

## Local Build Commands

The web bundle has already been generated in `www/`. Capacitor will package that folder into the native apps.

Install dependencies:

```bash
npm install
```

Build web assets:

```bash
npm run build
```

Add native projects:

```bash
npx cap add android
npx cap add ios
```

Sync changes:

```bash
npx cap sync
```

Open native projects:

```bash
npx cap open android
npx cap open ios
```

Android can be built with Android Studio on Windows. iOS normally requires Xcode on macOS or a cloud build service.
