# Spendly 💸

**By Kris Baijnauth and Samar Chughtai — CPAN-213 Cross-Platform Mobile App Development**

Spendly helps people track what they spend, stay within a monthly budget, split shared costs with friends or roommates, and work towards their savings goals.

Built with **Expo (SDK 58) + React Native**, **React Navigation** (Week 7), and **Redux** (Week 6).

---

## 1. How to run the project (Windows and macOS)

### What you need

- Node.js (LTS), from https://nodejs.org
- Visual Studio Code
- One of these:
  - Android Emulator
  - Compatible Expo Go application on your phone
  - Web browser

### Steps

Open the Spendly folder in VS Code. Open the terminal and run:

```bash
npm install
npx expo start
```

When Expo starts:

- Press `a` to open the Android emulator.
- Press `w` to open the application in a web browser.
- Press `r` to reload the application.
- iPhone: scan the QR code using the Camera app.
- Android: scan the QR code using Expo Go.

Your phone and computer should be connected to the same Wi-Fi network.

These commands are the same on Windows and macOS.

### If something goes wrong

| Problem | Fix |
|---|---|
| Phone cannot connect | Run `npx expo start --tunnel` |
| Old or strange errors | Run `npx expo start --clear` |
| Expo Go version mismatch | Use a compatible Expo Go version or emulator |
| Android emulator is not responding | Tap Wait or use Cold Boot Now |
| Missing web dependencies | Run `npx expo install react-dom react-native-web` |

---

## 2. What Samar built (50%)

| Feature from the proposal | Where it lives |
|---|---|
| Add, edit and delete expenses (amount, category, date, notes) | `screens/AddTransactionScreen.js`, `screens/TransactionsScreen.js` |
| Income tracking | Same screens (Expense / Income toggle) |
| Expense categories (Groceries, Transportation, Shopping, Entertainment, Bills, Other) | `constants/categories.js` |
| Search and filter by text, type and category | `screens/TransactionsScreen.js` |
| Monthly budget and category limits | `screens/BudgetScreen.js` |
| Spending summary and category breakdown | `screens/HomeScreen.js`, `screens/BudgetScreen.js` |
| Home / Dashboard page | `screens/HomeScreen.js` |
| Transactions page | `screens/TransactionsScreen.js` |
| Budget page | `screens/BudgetScreen.js` |
| Shared navigation (bottom tabs + stack) | `App.js`, `navigation/MainTabs.js` |
| Shared Redux store | `redux/` |

---

## 3. What Kris built (50%)

| Feature from the proposal | Where it lives |
|---|---|
| Create shared expense groups | `screens/GroupsScreen.js` |
| Add members to groups | `screens/GroupsScreen.js` |
| Split expenses equally | `screens/GroupsScreen.js` |
| Split expenses using custom amounts | `screens/GroupsScreen.js` |
| Track who owes money | `screens/GroupsScreen.js` |
| Mark debts as repaid | `screens/GroupsScreen.js` |
| Create savings goals | `screens/GoalsScreen.js` |
| Add money to savings goals | `screens/GoalsScreen.js` |
| Savings progress bars | `screens/GoalsScreen.js`, `components/ProgressBar.js` |
| Monthly spending insights | `screens/GoalsScreen.js` |
| Top spending category | `screens/GoalsScreen.js` |
| Personal profile information | `screens/ProfileScreen.js` |
| Currency preferences | `screens/ProfileScreen.js` |
| Notification preferences | `screens/ProfileScreen.js` |
| Outstanding group balances | `screens/HomeScreen.js` |
| Groups, Goals and Profile navigation | `navigation/MainTabs.js` |
| Form validation and error messages | `screens/GroupsScreen.js`, `screens/GoalsScreen.js`, `screens/ProfileScreen.js` |
| Groups, goals and settings Redux reducers | `redux/reducers/` |
| Additional Redux actions and action types | `redux/actions/index.js`, `redux/actionTypes/index.js` |

### Shared Expenses

Users can create groups and add members by name. Shared expenses can be split equally or by custom amounts.

The application calculates who owes money to the person who paid. Users can mark individual debts as repaid.

Outstanding group balances are also displayed on the Home dashboard.

### Savings Goals

Users can create savings goals with a name, target amount and an optional starting amount.

Users can add money to their goals and view their progress using progress bars. The application prevents users from adding more than the remaining target amount.

### Spending Insights

Users can view their total monthly spending, spending by category and their highest spending category.

Category bars display the percentage of monthly spending for each expense category.

### Profile and Settings

Users can update their name, email, currency and notification preferences.

Both name and email are required when saving settings. Invalid information displays a red error message. Successful updates display a green confirmation message.

Available currencies:

- Canadian Dollar (CAD $)
- US Dollar (USD $)
- Euro (EUR €)
- British Pound (GBP £)
- Indian Rupee (INR ₹)

The selected currency symbol is shared throughout the application using Redux.

### Form Validation

The application validates user input before saving information.

Groups:

- Group names are required.
- Member names are required.
- Duplicate member names are not allowed within a group.
- Expense amounts must be valid and greater than zero.
- Custom split amounts must add up to the total expense.
- At least two members are required to split an expense.

Goals:

- Goal names are required.
- Target amounts must be greater than zero.
- Starting amounts cannot be negative.
- Saved amounts cannot exceed the target amount.
- Deposits must be greater than zero.
- Deposits cannot exceed the remaining savings target.

Profile:

- Name is required.
- Email is required.
- Email must have a valid format.

Error messages are displayed in red near the relevant form.

---

## 4. Week 1–11 concepts used

- **Week 3:** View, Text, TextInput, ScrollView, TouchableOpacity, Image
- **Week 4:** Flexbox layouts (`flexDirection: 'row'`, `justifyContent`, `flex: 1`)
- **Week 5:** FlatList, Picker (`@react-native-picker/picker`), Platform checks
- **Week 6:** Redux (actionTypes → actions → reducers → store → connect)
- **Week 7:** Stack Navigator, Stack.Group, screenOptions and route parameters
- **Week 8:** Animated fade-in on the Home card
- **Week 9:** Touchables and onPress
- **Week 10:** Custom animated ProgressBar component
- **Week 11:** Modal, Alert and ToastAndroid

Additional React concepts used include useState, conditional rendering, event handling and form validation.

---

## 5. Folder structure

```text
Spendly/
├── App.js
├── navigation/
│   └── MainTabs.js
├── screens/
│   ├── HomeScreen.js
│   ├── TransactionsScreen.js
│   ├── AddTransactionScreen.js
│   ├── BudgetScreen.js
│   ├── GroupsScreen.js
│   ├── GoalsScreen.js
│   └── ProfileScreen.js
├── components/
│   ├── ProgressBar.js
│   └── TransactionItem.js
├── redux/
│   ├── actionTypes/
│   │   └── index.js
│   ├── actions/
│   │   └── index.js
│   ├── reducers/
│   │   ├── index.js
│   │   ├── transactions.js
│   │   ├── budget.js
│   │   ├── groups.js
│   │   ├── goals.js
│   │   └── settings.js
│   └── store/
│       └── index.js
├── constants/
│   ├── colors.js
│   └── categories.js
├── utils/
│   └── helpers.js
├── data/
│   └── sampleData.js
└── assets/
    └── logo.png
```

---

## 6. Redux store

The application uses Redux to share data between screens.

```js
state.transactions.list
state.budget.monthlyLimit
state.budget.categoryLimits
state.groups.list
state.goals.list
state.settings
```

### Shared helpers

The following helper functions are used throughout the application:

- `formatMoney(amount, currency)`
- `getCurrencySymbol(state)`
- `getThisMonthTransactions(list)`
- `getTotals(list)`
- `getSpendingByCategory(list)`
- `getTodayString()`
- `isValidDate()`
- `makeId()`
- `showMessage(text)`

---

## 7. Kris's completed checklist

### Redux

- [x] Add new action types
- [x] Add new action creators
- [x] Create groups reducer
- [x] Create goals reducer
- [x] Create settings reducer
- [x] Connect reducers using combineReducers
- [x] Include currencySymbol in settings

### Screens and navigation

- [x] Create GroupsScreen.js
- [x] Create GoalsScreen.js
- [x] Create ProfileScreen.js
- [x] Add Groups tab
- [x] Add Goals tab
- [x] Add Profile tab

### Features

- [x] Create shared expense groups
- [x] Add group members
- [x] Equal expense splitting
- [x] Custom expense splitting
- [x] Debt tracking and repayment
- [x] Savings goals
- [x] Savings progress bars
- [x] Monthly spending insights
- [x] Top spending category
- [x] Profile information
- [x] Currency preferences
- [x] Notification preferences
- [x] Outstanding group balances on Home
- [x] Form validation
- [x] Independent error messages

### Shared code

- [x] Preserve existing transaction and budget reducers
- [x] Reuse shared colours and helper functions
- [x] Use Redux connect
- [x] Reuse the existing ProgressBar component
- [x] Maintain the existing green and white theme

### Final verification

- [x] Run application in web browser
- [x] Test group creation and members
- [x] Test equal and custom expense splitting
- [x] Test debt repayment
- [x] Test savings goals
- [x] Test spending insights
- [x] Test profile settings
- [x] Test form validation
- [x] Update README.md
- [x] Verify Android bundle
- [ ] Verify every tab after final changes
- [ ] Push final changes to GitHub
- [ ] Merge changes into main branch

---

## 8. Android bundle verification

The Android bundle was successfully exported using:

```bash
npx expo export --platform android
```

### Results

| Verification | Result |
|---|---|
| Android bundling | Successful |
| Modules bundled | 887 |
| Bundling time | 4163 ms |
| Assets exported | 18 |
| Android bundle size | 2.1 MB |
| Output directory | dist |
| Bundling errors | None |

Terminal output:

```text
Starting Metro Bundler
Android Bundled 4163ms index.js (887 modules)
Exported: dist
```

The Android bundle was generated successfully. Testing on a physical Android device has not been completed.

---

## 9. Current limitations

- Application data is stored in Redux memory and resets when the application restarts.
- Currency preferences change the displayed currency symbol but do not convert amounts using exchange rates.
- The notification switch stores a preference but does not send push notifications.
- Shared expenses are tracked locally and are not synchronized between different users' devices.
- Email validation checks the email format but does not verify email ownership.
- Three moderate dependency vulnerabilities were reported by npm audit. These did not prevent the Android bundle from being generated.

---

## 10. GitHub repository

https://github.com/Sxmar1/Spendly

---

## 11. Developers

| Developer | Contribution |
|---|---|
| Samar Chughtai | 50% |
| Kris Baijnauth | 50% |

**Course:** CPAN-213 Cross-Platform Mobile App Development

**School:** Humber Polytechnic

**Application:** Spendly

**Version:** 1.0