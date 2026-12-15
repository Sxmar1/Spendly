# Spendly 💸

**By Kris Baijnauth and Samar Chughtai — CPAN-213 Cross-Platform Mobile App Development**

Spendly helps people track what they spend, stay within a monthly budget, and split shared costs with friends or roommates.

Built with **Expo (SDK 58) + React Native**, **React Navigation** (Week 7), and **Redux** (Week 6).

---

## 1. How to run the project (Windows and macOS)

### What you need
- **Node.js** (LTS), from https://nodejs.org
- **Visual Studio Code**
- One of these:
  - **Android Emulator** (Android Studio → Device Manager → start a device), or
  - **Expo Go** on your phone (iPhone or Android), with the phone on the **same Wi-Fi** as your computer

### Steps
Open the `Spendly` folder in VS Code. Then open the terminal (**Terminal → New Terminal**) and run:

```bash
npm install
npx expo start
```

When Expo starts:
- Press **`a`** to open the app on the Android emulator (start the emulator first).
- **iPhone:** open the Camera app and scan the QR code, which opens in Expo Go.
- **Android phone:** open Expo Go and scan the QR code.
- Press **`r`** to reload the app.

These commands are the same on Windows and macOS.

### If something goes wrong
| Problem | Fix |
|---|---|
| Phone can't connect | Run `npx expo start --tunnel` (helpful on school Wi-Fi) |
| Old or strange errors | Run `npx expo start --clear` |
| Expo Go says it needs a different version | Update Expo Go from the App Store or Play Store |
| Android emulator says "System isn't responding" | Tap **Wait**, or in Device Manager use **Cold Boot Now** |

---

## 2. What Samar built (50%) ✅

| Feature from the proposal | Where it lives |
|---|---|
| Add, edit and delete expenses (amount, category, date, notes) | `screens/AddTransactionScreen.js`, `screens/TransactionsScreen.js` |
| Income tracking | Same screens (Expense / Income toggle) |
| Expense categories (Groceries, Transportation, Shopping, Entertainment, Bills, Other) | `constants/categories.js` |
| Search + filter (by text, by type, by category) | `screens/TransactionsScreen.js` |
| Monthly budget (monthly limit + limit per category) | `screens/BudgetScreen.js` |
| Spending summary (spent, remaining, breakdown by category) | `screens/HomeScreen.js`, `screens/BudgetScreen.js` |
| **Home / Dashboard** page | `screens/HomeScreen.js` |
| **Transactions** page | `screens/TransactionsScreen.js` |
| **Budget** page | `screens/BudgetScreen.js` |
| Shared navigation (bottom tabs + stack) | `App.js`, `navigation/MainTabs.js` |
| Redux store everyone shares | `redux/` |

### Week 1–11 concepts used
- **Week 3:** View, Text, TextInput, ScrollView, TouchableOpacity, Image
- **Week 4:** Flexbox layouts (`flexDirection: 'row'`, `justifyContent`, `flex: 1`)
- **Week 5:** FlatList, Picker (`@react-native-picker/picker`), Platform checks
- **Week 6:** Redux (actionTypes → actions → reducers → store → `connect`)
- **Week 7:** Stack Navigator, `Stack.Group` + `screenOptions`, route params (`navigation.navigate('Add Transaction', { transaction })`)
- **Week 8:** Animated fade-in on the Home card
- **Week 9:** Touchables (`onPress`)
- **Week 10:** Custom animated `ProgressBar` component
- **Week 11:** Modal (edit budget limits), Alert (confirm delete), ToastAndroid (success messages)

### Folder structure
```
Spendly/
├── App.js                    ← Provider + NavigationContainer + Stack
├── navigation/
│   └── MainTabs.js           ← bottom tab bar (Kris adds 3 tabs here)
├── screens/
│   ├── HomeScreen.js         (Samar)
│   ├── TransactionsScreen.js (Samar)
│   ├── AddTransactionScreen.js (Samar)
│   └── BudgetScreen.js       (Samar)
├── components/
│   ├── ProgressBar.js        ← reusable (Kris can use it for goals)
│   └── TransactionItem.js
├── redux/
│   ├── actionTypes/index.js  ← Kris adds his types at the bottom
│   ├── actions/index.js      ← Kris adds his actions at the bottom
│   ├── reducers/
│   │   ├── index.js          ← combineReducers (Kris adds his reducers)
│   │   ├── transactions.js   (Samar)
│   │   └── budget.js         (Samar)
│   └── store/index.js
├── constants/
│   ├── colors.js             ← shared COLORS
│   └── categories.js         ← shared categories, icons, colours
├── utils/helpers.js          ← shared money/date/total helpers
├── data/sampleData.js        ← starting transactions
└── assets/logo.png           ← Spendly logo
```

### The shared data (what's in the Redux store)
```js
state.transactions.list   // [{ id, type: 'expense' | 'income', amount, category, date: 'YYYY-MM-DD', note }]
state.budget.monthlyLimit // number, e.g. 2000
state.budget.categoryLimits // { Groceries: 400, Bills: 1000, ... } (0 = no limit)
```

### Shared helpers Kris can reuse (`utils/helpers.js`)
- `formatMoney(amount, currency)` turns `12.5` into `"$12.50"`
- `getCurrencySymbol(state)` reads `state.settings.currencySymbol`, or `"$"` if it isn't set yet
- `getThisMonthTransactions(list)`, `getTotals(list)`, `getSpendingByCategory(list)` are useful for the Insights charts
- `getTodayString()`, `isValidDate()`, `makeId()`, `showMessage(text)` (Toast on Android, Alert on iOS)

> Note: data is stored in Redux only (in memory), so it resets when the app restarts. We did not cover saving to the device in Weeks 1–11.

---

## 3. Kris's checklist (50%) 📝

### Commands for Kris (Windows and macOS, run in the VS Code terminal)

**Step 1: Download the project (first time only)**
```bash
git clone https://github.com/Sxmar1/Spendly.git
cd Spendly
npm install
```
Then open the folder in VS Code: **File → Open Folder → Spendly**.

**Step 2: Make your own branch so you don't overwrite Samar's work**
```bash
git checkout -b kris-features
```

**Step 3: Run the app**
```bash
npx expo start
```
Press **`a`** for the Android emulator, or scan the QR code with Expo Go on your phone.

**Step 4: Build your part**
- Open Claude Code in the `Spendly` folder (type `claude` in the terminal)
- Paste the prompt from **section 4** below
- If you have the Week 1–11 lecture notes, put them in a `Rescorces` folder inside `Spendly` so Claude can read them. That folder is in `.gitignore`, so it won't be pushed.

**Step 5: Save and upload your work (repeat as often as you like)**
```bash
git add .
git commit -m "Add groups, goals and profile screens"
git push -u origin kris-features
```

**Step 6: Merge into main when you're done**
- Go to https://github.com/Sxmar1/Spendly
- Click **"Compare & pull request"**, then **"Create pull request"**, then **"Merge pull request"**

**Step 7: Get Samar's latest changes (any time)**
```bash
git pull origin main
```

> If you install a new package, use `npx expo install <package-name>`. After pulling new changes, run `npm install` again.

### What to build

Follow the same pattern Samar used, so everything connects cleanly.

### A. Redux (do this first)
- [ ] In `redux/actionTypes/index.js`, add types under the **"Kris"** comment (for example `ADD_GROUP`, `ADD_GROUP_EXPENSE`, `MARK_DEBT_REPAID`, `ADD_GOAL`, `ADD_TO_GOAL`, `UPDATE_SETTINGS`)
- [ ] In `redux/actions/index.js`, add action creators under the **"Kris"** comment
- [ ] Create `redux/reducers/groups.js`, `redux/reducers/goals.js`, `redux/reducers/settings.js`
- [ ] In `redux/reducers/index.js`, uncomment and add `groups`, `goals`, `settings` in `combineReducers`
- [ ] **Important:** the settings reducer must have `currencySymbol` (for example `'$'`) in its state. Samar's screens already read `state.settings.currencySymbol`, so changing the currency in Settings will update every screen automatically.

### B. Screens + navigation
- [ ] Create `screens/GroupsScreen.js` (Groups / Split Expenses tab)
- [ ] Create `screens/GoalsScreen.js` (Goals / Insights tab)
- [ ] Create `screens/ProfileScreen.js` (Profile / Settings tab)
- [ ] In `navigation/MainTabs.js`, uncomment the 3 imports and the 3 `<Tab.Screen>` blocks
- [ ] Any extra screens (for example `GroupDetailsScreen`, `AddGroupExpenseScreen`) go in **`App.js`** inside `<Stack.Group>`, under the "Kris" comment

### C. Features from the proposal
- [ ] **Shared expense groups:** create a group and add members by name
- [ ] **Expense splitting:** split equally (amount ÷ members) or by custom amounts (check that they add up to the total)
- [ ] **Debt / repayment tracking:** show who owes whom, plus a "Mark as repaid" button
- [ ] **Savings goals:** name + target amount + saved amount, using `components/ProgressBar.js`
- [ ] **Spending insights:** use `getSpendingByCategory(getThisMonthTransactions(state.transactions.list))` and `CATEGORY_COLORS` from `constants/categories.js` (simple bars made with Views are fine)
- [ ] **Profile / Settings:** name, email, currency picker (sets `currencySymbol`), notifications `Switch`
- [ ] **Home dashboard:** add an "Outstanding group balances" card in `screens/HomeScreen.js` where the comment `Kris: put the "Outstanding group balances" card here` is

### D. Rules so nothing breaks
- [ ] **Do not rename** `state.transactions`, `state.budget`, or the existing actions, because Samar's screens use them
- [ ] Import colours from `constants/colors.js` and money formatting from `utils/helpers.js`
- [ ] Use `connect(mapStateToProps, mapDispatchToProps)` like the existing screens
- [ ] Install new packages with `npx expo install <package>` (not `npm install`)
- [ ] Run `npx expo start` and test every tab before submitting

---

## 4. Prompt for Kris to give to Claude 🤖

Copy everything in the box below and paste it into Claude Code from inside the `Spendly` folder:

```text
I'm Kris, working on Spendly (React Native + Expo SDK 58) with my partner Samar for CPAN-213.
Samar already built 50% of the app. I need you to build MY 50% only.

FIRST, read these files so you follow the exact same style:
- README.md (especially section 3, "Kris's checklist")
- App.js and navigation/MainTabs.js
- redux/actionTypes/index.js, redux/actions/index.js, redux/reducers/*.js, redux/store/index.js
- screens/HomeScreen.js, screens/BudgetScreen.js, screens/TransactionsScreen.js
- components/ProgressBar.js, constants/colors.js, constants/categories.js, utils/helpers.js
- the Week 1–11 lecture notes in the Rescorces folder (if they're there)

RULES:
1. Keep the code simple and beginner-friendly, using only what we learned in Weeks 1–11:
   View/Text/TextInput/ScrollView/FlatList/TouchableOpacity/Switch, Flexbox, Picker,
   Redux with actionTypes + actions + reducers + combineReducers + connect(mapStateToProps, mapDispatchToProps),
   React Navigation (stack + the existing bottom tabs), Animated, the custom ProgressBar, Modal, Alert, ToastAndroid.
   No TypeScript, no Redux Toolkit, no extra UI libraries, no over-engineering.
2. Add plain-English comments throughout, like:
   // this is where we split the bill equally between members
   // this is where we mark a debt as repaid
3. DO NOT change or rename Samar's code (state.transactions, state.budget, her actions, reducers or screens).
   Only ADD to the shared files in the spots marked "Kris".
4. Reuse Samar's shared pieces: COLORS, CATEGORY_COLORS, ProgressBar, formatMoney, getCurrencySymbol,
   getThisMonthTransactions, getSpendingByCategory, showMessage, makeId.
5. Install any package with "npx expo install <name>". Keep everything working on Windows and macOS.

BUILD (my 50%):
A. Redux: add action types + action creators in the "Kris" sections, and create reducers
   groups.js, goals.js and settings.js. Add them to combineReducers in redux/reducers/index.js.
   settings state MUST include currencySymbol (default '$') so Samar's screens pick it up automatically.
B. screens/GroupsScreen.js: create groups, add members, record a shared purchase,
   split it equally or by custom amounts (check custom amounts add up), show who owes whom,
   and a "Mark as repaid" button. Extra screens like GroupDetailsScreen go in App.js under the "Kris" comment.
C. screens/GoalsScreen.js: savings goals (name, target, saved so far, add money, ProgressBar)
   plus a simple Spending Insights section: this month's spending per category as simple bars
   (Views with widths and CATEGORY_COLORS) and the top spending category.
D. screens/ProfileScreen.js: name, email, currency Picker (CAD $, USD $, EUR €, GBP £, INR ₹)
   that saves currencySymbol, and a notifications Switch.
E. navigation/MainTabs.js: uncomment and wire up the Groups 👥, Goals 🎯 and Profile 👤 tabs.
F. screens/HomeScreen.js: ONLY add an "Outstanding group balances" card where the
   "Kris: put the Outstanding group balances card here" comment is.
G. When you're done, update README.md: tick off my checklist and add a "What Kris built (50%)" section.
   Then run "npx expo start" checks (e.g. npx expo export --platform android) to make sure it bundles with no errors.
```
