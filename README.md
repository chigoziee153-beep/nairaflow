# NairaFlow

An offline naira wallet simulator built with **React Native, Expo and TypeScript**. Created as an AI-assisted portfolio and learning project for Chigozie Emmanuel.

![NairaFlow dashboard with wallet, spending and goals](docs/dashboard.png)

<p align="center">
<img width="23%" alt="Wallet" src="docs/mhome.png">
<img width="23%" alt="Review a transfer" src="docs/mreview.png">
<img width="23%" alt="Virtual card" src="docs/mcards.png">
<img width="23%" alt="Dark mode" src="docs/mdark.png">
</p>

## Try the app

Open the standalone HTML demo in a current desktop browser or start the project below. Choose **Explore demo** for a seeded wallet. Send ₦2,000.50 to Kemi Adeyemi, review, confirm, and open the receipt. A fresh balance changes from ₦281,650.00 to ₦279,649.50. Open **Profile → Reset demo** to start over.

- Create, switch, rename, reset and delete local demo profiles.
- Top up a simulated balance, send to fictional beneficiaries, or select demo airtime and data plans.
- Browse and filter activity, review a transaction, and export a labelled demo receipt. Web exports text. Native uses PDF sharing or the system print sheet.
- Save toward goals and withdraw back to the wallet. Internal transfers are excluded from spending.
- Review a 7-day or 30-day breakdown. Customize a virtual card and freeze simulated card purchases.
- Toggle dark mode, mask dashboard balances and view recent updates.

**Simulation only.** There is no backend, bank connection, authentication service, real card, or payment API. Sign-in simply selects a local profile. Balances and notes are editable local data. Anyone with access to the device may view them. Use fictional information only. Screens and receipts are not proof of payment.

## Run locally on Windows, macOS or Linux

Install Node.js 24 LTS and npm. Open a terminal in the folder containing package.json.

```sh
npm ci
npm run web
```

For native development run `npm start`. This project pins Expo SDK 54. Use a compatible Expo client or development build. For a local Android build with an Android SDK, emulator and JDK already configured, run `npx expo run:android`. Local iOS builds require macOS and Xcode.

## Verify and export

```sh
npm run typecheck
npm test
npm run demo
npx playwright install chromium
npm run test:browser
```

The demo command writes a self-contained **preview/index.html**, including the fonts. Open it directly or host it on a static site. Keep the folder out of source control. File-based browser storage varies by browser, so use localhost or a hosted preview for consistent persistence. Clearing site data clears the wallet. Reloading after sign-in keeps the current profile.

## Publish from GitHub

1. Create an empty public repository called nairaflow. Commit the contents of this folder with package.json at the repository root. The hidden .github directory contains the workflows.
2. Open **Settings → Pages** and select **GitHub Actions** as the source.
3. Under **Actions**, select **Publish demo to GitHub Pages** and click **Run workflow** on main. The run displays the published URL. Repeat after changing the demo.
4. To generate a test APK, run **Build Android demo APK** under Actions. Download its artifact from a successful run. It uses a generated development signing key and is for testing only. A new build may need a clean install. No signing keys belong in the repository.
5. The **Verify NairaFlow** workflow checks pushes and pull requests. Publishing and APK creation are manual.

The GitHub workflows require a GitHub runner. Local validation covered TypeScript, the ledger tests, browser flows and JS bundle export for web, Android and iOS. Native installation, sharing and device behaviour still need device testing.

## Explore the source

Read [the code walkthrough](docs/LEARN.md) for a guided transfer example, exercises and testing notes. Fonts and icon credits are in [licenses](licenses). No credentials or environment variables are required.
