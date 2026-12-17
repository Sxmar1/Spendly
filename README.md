# Spendly 💸

**By Kris Baijnauth and Samar Chughtai — CPAN-213 Cross-Platform Mobile App Development**

Spendly helps you track your spending, stay on budget, split costs with friends and save for your goals. It also shows *why* you spend, using mood tags and a "Was it worth it?" check after each purchase.

Built with Expo (React Native), React Navigation and Redux.

## How to run

You need Node.js and either the Expo Go app, an Android emulator or a web browser.

```bash
npm install
npx expo start
```

Then press `a` for Android, `w` for web, or scan the QR code with Expo Go.

If something goes wrong, try `npx expo start --clear`.

## Features

- Log in or register (each user has their own data, saved on the phone)
- Add, edit and delete income and expenses (swipe left to delete)
- Monthly budget and limits for each category
- "Safe to spend today" and "Can I afford it?" checks
- Mood tags and a "Was it worth it?" check-in
- Why You Spend insights (moods, regrets, hours of work)
- Shared expense groups: split bills and track who owes who
- Savings goals with progress bars
- Profile settings: name, hourly wage, currency, light/dark mode

## APIs used

- **Frankfurter** (`api.frankfurter.dev`): live exchange rates, used to convert all amounts when you change currency
- **ZenQuotes** (`zenquotes.io`): quote of the day on the Home and Login screens

## Folder structure

```text
Spendly/
├── App.js            app start + navigation
├── navigation/       bottom tabs
├── screens/          every screen in the app
├── components/       reusable pieces (buttons, cards, rows, progress bar)
├── redux/            actions, reducers and the store
├── utils/            helper functions, API calls and saved data
├── constants/        colours, categories and moods
├── hooks/            light/dark mode
└── assets/           logo and icons
```

## Credits

- Quote card border adapted from Uiverse.io by bhaveshxrawat (MIT License)

## Team

- **Samar Chughtai:** transactions, budget, home dashboard, navigation, Redux store
- **Kris Baijnauth:** groups, savings goals, profile settings, form validation
