# Lucky 5 - Game Specification

## Project Overview

- **Project Name**: Lucky 5
- **Type**: Web Application (Game/Dashboard)
- **Core Functionality**: A lottery-style game where players deposit money (minimum UGX 500), receive auto-generated 5 lucky digits, and winners are automatically selected when the admin profit reaches UGX 50,000.
- **Target Users**: Game players and admin/operator

---

## UI/UX Specification

### Color Palette

| Role | Color | Hex Code |
|------|-------|----------|
| Primary | Deep Emerald Green | `#059669` |
| Primary Dark | Dark Green | `#047857` |
| Secondary | Gold/Amber | `#F59E0B` |
| Accent | Lucky Red | `#DC2626` |
| Background | Off-White | `#F8FAFC` |
| Card Background | White | `#FFFFFF` |
| Text Primary | Dark Gray | `#1E293B` |
| Text Secondary | Medium Gray | `#64748B` |
| Success | Green | `#10B981` |
| Error | Red | `#EF4444` |

### Typography

- **Font Family**: `"Outfit", sans-serif` (Google Fonts - modern, clean)
- **Headings**: Bold, 700 weight
- **Body**: Regular, 400 weight
- **Sizes**:
  - H1: 2.5rem (40px)
  - H2: 1.75rem (28px)
  - H3: 1.25rem (20px)
  - Body: 1rem (16px)
  - Small: 0.875rem (14px)

### Spacing System

- Base unit: 4px
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64px
- Container max-width: 1200px
- Card padding: 24px
- Section margin: 48px

### Layout Structure

**Responsive Breakpoints**:
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

**Pages**:
1. **Home/Player Page** (`/`) - Main game interface
2. **Admin Login** (`/admin/login`) - Admin authentication
3. **Admin Dashboard** (`/admin`) - For managing game and viewing stats

---

## Component Specifications

### 1. Navigation Header

- Logo: "LUCKY 5" with gold coin icon
- Nav links: Play Now, How to Play, Admin Login
- Sticky on scroll

### 2. Player Deposit Form

- **Fields**:
  - Player Name (text input, required)
  - Phone Number (text input, required - for mobile money)
  - Deposit Amount (number input, min UGX 500, required)
- **Auto-Generated Digits**:
  - Numbers are automatically generated after deposit
  - Display shows "Numbers will be auto-generated for you after deposit"
  - After successful deposit, shows the generated 5-digit number
- **Submit Button**: "Deposit & Play" - green, prominent
- **Validation**: All fields required, min deposit UGX 500

### 3. Virtual Account Display

- Shows current balance
- Shows recent transactions (deposits)
- Shows pending wins

### 4. Admin Dashboard

- **Admin Authentication**:
  - Login page with username/password
  - Credentials: username: admink2, password: admin2i
  - Session-based authentication
  - Logout button
- **Stats Cards**:
  - Total Deposits
  - Total Players
  - Pending Entries
  - Winners Picked
  - Total Paid Out
  - Available Balance (for withdrawal)
- **Profit Progress Card**:
  - Shows current profit (deposits - payouts)
  - Progress bar towards UGX 50,000 target
  - Auto-win trigger notification
- **Player Entries Table**:
  - Name, Phone, Amount, 5 Digits, Date, Status
  - Filter by date, status
  - Action buttons: Mark as Winner, Mark as Lost
- **Withdrawal Section**:
  - Current balance display
  - Withdraw to Mobile Money form
  - Withdrawal history

### 5. Winner Display

- Modal or highlighted card showing winning entry
- Prize amount display

---

## Functionality Specification

### Core Features

1. **Player Registration & Deposit**
   - Minimum deposit: UGX 500
   - Player enters name, phone number
   - **Numbers are auto-generated** (random 5 digits)
   - Deposit creates virtual account entry

2. **Admin Authentication**
   - Login page at /admin/login
   - Username: admink2, Password: admin2i
   - Session-based auth stored in sessionStorage
   - Protected admin dashboard routes
   - Logout functionality

3. **Virtual Account System**
   - Tracks all deposits
   - Shows running balance
   - Records all transactions with timestamps

4. **Admin Dashboard**
   - View all player entries
   - Filter/sort entries by date, status
   - Manually mark entries as Winner or Lost
   - View total balance available for withdrawal
   - **Profit tracking with auto-win progress**

5. **Withdrawal System**
   - Admin can withdraw available balance
   - Enter mobile money number
   - Records withdrawal history

6. **Auto-Win System**
   - **Trigger**: When admin profit reaches UGX 50,000
   - **Mechanism**: Automatically selects a random pending entry as winner
   - **Prize**: 40% of current profit (less than total profit)
   - **Notification**: Alert shows winner details and remaining profit
   - **Progress**: Visual progress bar in admin dashboard

### Prize Structure (Configurable)

- Match all 5 digits: 3.5x bet
- Match first 4 digits (in order): 2x bet
- **Auto-win prize**: 40% of current profit (auto-calculated)
- **Note**: For 4-digit wins, the FIRST 4 digits must match in exact order (positions 1-4)

### Data Storage

- Use localStorage for persistence (demo purposes)
- Store: players, deposits, withdrawals, settings

---

## Acceptance Criteria

### Player Features

- [x] Can deposit minimum UGX 500
- [x] Can enter name and phone number
- [x] **Receives auto-generated 5 digits after deposit**
- [x] Receives confirmation of deposit
- [x] Can see their deposit history

### Admin Features

- [x] Can login with username/password
- [x] Can view all player entries in table
- [x] Can filter entries by date
- [x] Can mark entries as Winner or Lost
- [x] Can view total deposits balance
- [x] Can view profit progress towards UGX 50,000
- [x] **Auto-win triggers at UGX 50,000 profit**
- [x] Can withdraw balance to mobile money
- [x] Can see withdrawal history

### Auto-Win System

- [x] Profit calculated as (Total Deposits - Total Payouts)
- [x] Progress bar shows progress towards UGX 50,000 target
- [x] When profit >= UGX 50,000, system auto-selects winner
- [x] Winner is random selection from pending entries
- [x] Prize is 40% of current profit (less than total profit)
- [x] Admin notified of auto-win via alert

### Visual Requirements

- [x] Responsive on mobile, tablet, desktop
- [x] Green/Gold color scheme applied
- [x] Smooth animations on interactions
- [x] Form validation with error messages
- [x] Loading states on actions

---

## File Structure

```
src/
├── app/
│   ├── page.tsx              # Player/Home page
│   ├── admin/
│   │   ├── login/
│   │   │   └── page.tsx    # Admin login page
│   │   └── page.tsx         # Admin dashboard
│   ├── layout.tsx           # Root layout
│   └── globals.css          # Global styles
├── components/
│   ├── Header.tsx           # Navigation header
│   ├── DepositForm.tsx      # Player deposit form
│   ├── LuckyDigits.tsx      # 5-digit selector (for display only)
│   ├── VirtualAccount.tsx   # Account balance display
│   ├── AdminStats.tsx       # Stats cards + profit progress
│   ├── PlayerTable.tsx      # Player entries table
│   ├── WithdrawalForm.tsx   # Admin withdrawal form
│   └── WinnerModal.tsx      # Winner announcement
└── lib/
    ├── storage.ts            # localStorage helpers + auto-generate digits
    └── types.ts             # TypeScript types
```
