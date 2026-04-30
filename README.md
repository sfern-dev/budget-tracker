# Budget Tracker

Budget Tracker is a simple daily expense and budget tracking app built with HTML, CSS, and JavaScript. It helps users record expenses, monitor monthly spending, and understand where their money goes by category.

The project is also prepared for a future Android and iOS release using Capacitor.

## Features

- Add daily expenses with amount, category, date, and note
- Set and track a monthly budget
- View monthly spending total, remaining budget, transaction count, daily average, and top category
- Filter transactions by category
- Search expenses by note or category
- Delete expense entries
- Category spending breakdown
- Export and import budget data
- Local browser storage using `localStorage`
- Responsive layout for desktop and mobile screens
- Freemium interface with free and premium plan behavior
- Demo social login flow for Google and Apple
- Demo weekly and monthly subscription upgrade flow

## Freemium Model

The app currently includes demo logic for free and premium users.

Free users can:

- Add up to 5 expenses per month
- Save 1 budget

Premium users can:

- Add unlimited expenses
- Save unlimited budgets
- Use export/import backup features

Important: premium subscriptions are currently simulated locally. A production mobile app must connect to Apple App Store subscriptions and Google Play Billing before accepting real payments.

## Sandbox to Live Setup

The project includes a sandbox/live setup guide:

[SANDBOX_TO_LIVE.md](SANDBOX_TO_LIVE.md)

The main configuration file is:

```text
app-config.js
```

Current default mode:

```js
environment: "sandbox",
authProvider: "demo",
billingProvider: "demo"
```

This lets you test login and premium behavior locally without real payments. For production, connect Firebase Authentication and RevenueCat, then switch the providers away from `demo`.

## Social Login

The app includes Google and Apple sign-in buttons as a front-end demo.

For a real production release, this should be connected to an authentication provider such as:

- Firebase Authentication
- Supabase Auth
- Auth0
- A custom backend with Google Sign-In and Sign in with Apple

## Tech Stack

- HTML
- CSS
- JavaScript
- LocalStorage
- Capacitor configuration for mobile packaging

## Project Structure

```text
budget-tracker/
  index.html              Main app screen
  styles.css              App styling and responsive layout
  app.js                  Budget tracker logic
  app-config.js           Sandbox/live provider configuration
  integrations.js         Auth and billing integration wrapper
  privacy.html            Starter privacy policy page
  package.json            Capacitor project scripts and dependencies
  capacitor.config.json   Capacitor app configuration
  PUBLISHING.md           Android/iOS publishing plan
  SANDBOX_TO_LIVE.md      Sign-in and premium setup guide
  scripts/
    build.js              Copies web files into the mobile build folder
  www/
    index.html            Built web app for Capacitor
    styles.css
    app.js
    privacy.html
```

## Run Locally

You can open the app directly in a browser:

```text
index.html
```

On Windows, double-click `index.html`, or right-click it and choose a browser.

## Build Web Files for Mobile

The mobile-ready web files are copied into the `www/` folder.

If Node.js is installed:

```bash
npm run build
```

## Prepare Android and iOS Apps

Install dependencies:

```bash
npm install
```

Add native app folders:

```bash
npx cap add android
npx cap add ios
```

Sync the web app into native projects:

```bash
npx cap sync
```

Open Android Studio:

```bash
npx cap open android
```

Open Xcode:

```bash
npx cap open ios
```

Android builds can be created on Windows with Android Studio. iOS builds usually require macOS with Xcode or a cloud build service.

## Store Release Checklist

Before publishing to Google Play or the Apple App Store:

- Replace demo login with real Google and Apple authentication
- Replace demo premium unlock with real in-app subscriptions
- Add server-side receipt validation for subscriptions
- Create production app icon and splash screen
- Add a hosted privacy policy URL
- Complete App Store privacy details
- Complete Google Play Data safety details
- Capture mobile screenshots
- Test free limits, subscription restore, and account flows

## Privacy

The current demo stores data locally in the browser using `localStorage`. It does not use a backend or cloud sync.

If social login, subscriptions, analytics, or cloud sync are added later, the privacy policy must be updated to explain what data is collected, where it is stored, and how users can request deletion.

## Status

This is an early app prototype prepared for mobile packaging. The core tracker works locally, while production login and subscription services still need to be integrated before store launch.
