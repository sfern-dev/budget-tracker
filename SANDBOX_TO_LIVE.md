# Sandbox to Live Setup

This app now has a clean place to connect real sign-in and premium subscriptions. The current app uses sandbox/demo behavior so you can test the free limit and premium unlock without Apple, Google, Firebase, or RevenueCat credentials.

## Current Mode

`app-config.js` controls the app mode:

```js
environment: "sandbox",
authProvider: "demo",
billingProvider: "demo"
```

In this mode:

- Google and Apple buttons create a local sandbox user.
- Weekly and monthly plan buttons unlock premium locally.
- No real payment happens.
- No account is created on a server.

## Recommended Production Stack

- Firebase Authentication for Google Sign-In and Apple Sign-In.
- RevenueCat for Apple App Store and Google Play subscription handling.
- Apple App Store Connect for iOS subscription products.
- Google Play Console for Android subscription products.

RevenueCat is useful because it manages entitlement status across iOS and Android and helps with receipt validation. You can also integrate Apple and Google billing directly, but RevenueCat is usually faster for a small app.

## Product IDs

Use the same product IDs in App Store Connect, Google Play Console, RevenueCat, and `app-config.js`.

```text
budget_tracker_premium_weekly
budget_tracker_premium_monthly
```

Entitlement:

```text
premium
```

## Sandbox Testing Checklist

1. Keep `environment` as `sandbox`.
2. Keep `authProvider` as `demo`.
3. Keep `billingProvider` as `demo`.
4. Test free user limits:
   - Add 5 expenses.
   - Confirm the 6th expense opens the upgrade dialog.
   - Save 1 budget.
   - Confirm a second budget opens the upgrade dialog.
5. Test sign-in:
   - Click Continue with Google.
   - Confirm the account strip shows a sandbox user.
6. Test premium:
   - Choose Weekly or Monthly.
   - Confirm the account strip says premium.
   - Confirm unlimited expenses can be added.

## Live Sign-In Setup

1. Create a Firebase project.
2. Add Android and iOS apps using bundle ID:

```text
com.budgettracker.app
```

3. Enable Google Sign-In.
4. Enable Apple Sign-In.
5. Add the Firebase web/native config values to `app-config.js`.
6. Change:

```js
authProvider: "firebase"
```

7. Replace the placeholder logic in `integrations.js` with Firebase Authentication calls.

Official docs:

- Firebase Authentication: https://firebase.google.com/docs/auth
- Google Sign-In with Firebase: https://firebase.google.com/docs/auth/web/google-signin
- Apple Sign-In with Firebase: https://firebase.google.com/docs/auth/web/apple

## Live Premium Setup

1. Create subscriptions in Apple App Store Connect.
2. Create subscriptions in Google Play Console.
3. Create the same products in RevenueCat.
4. Create a RevenueCat entitlement named:

```text
premium
```

5. Add RevenueCat iOS and Android public SDK keys to `app-config.js`.
6. Change:

```js
billingProvider: "revenuecat"
```

7. Replace the placeholder purchase logic in `integrations.js` with RevenueCat purchase and entitlement checks.
8. Restore purchases on app start and after login.

Official docs:

- RevenueCat Capacitor: https://www.revenuecat.com/docs/getting-started/installation/capacitor
- Apple sandbox testing: https://developer.apple.com/help/app-store-connect/test-in-app-purchases/overview-of-testing-in-sandbox/
- Google Play Billing test purchases: https://developer.android.com/google/play/billing/test

## Going Live

Before changing `environment` to `production`:

- Test Apple sandbox purchases.
- Test Google Play license tester purchases.
- Test cancelled subscription behavior.
- Test expired subscription behavior.
- Test restore purchases.
- Confirm premium is controlled by verified entitlement status, not just local storage.
- Update `privacy.html`.
- Host the privacy policy on a public URL.

Then change:

```js
environment: "production"
```

Do not ship production with `authProvider: "demo"` or `billingProvider: "demo"`.
