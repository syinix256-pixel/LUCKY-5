# Active Context: Lucky 5 Game App

## Current State

**App Status**: ✅ Live - Lucky 5 game application deployed

A lottery-style game app where players deposit money (min UGX 500), select 5 lucky digits, and the admin determines winners manually.

## Recently Completed

- [x] Lucky 5 game app with Next.js 16
- [x] Player deposit system (min UGX 500)
- [x] 5-digit lucky number selector
- [x] Virtual account system for tracking deposits
- [x] Admin login page with authentication
- [x] Admin dashboard with player entries table
- [x] Winner selection system (manual)
- [x] Withdrawal system for admin to mobile money
- [x] Prize structure (5 digits = 3.5x, 4 digits = 2x)
- [x] localStorage persistence for data

## Current Structure

| File/Directory | Purpose | Status |
|----------------|---------|--------|
| `src/app/page.tsx` | Home/Player page | ✅ Ready |
| `src/app/admin/login/page.tsx` | Admin login page | ✅ Ready |
| `src/app/admin/page.tsx` | Admin dashboard | ✅ Ready |
| `src/app/layout.tsx` | Root layout | ✅ Ready |
| `src/app/globals.css` | Global styles | ✅ Ready |
| `src/lib/types.ts` | TypeScript types | ✅ Ready |
| `src/lib/storage.ts` | localStorage utilities | ✅ Ready |
| `src/components/` | UI components | ✅ Ready |
| `SPEC.md` | Detailed specification | ✅ Ready |

## Features

### Player Features
- Deposit minimum UGX 500
- Enter name and phone number
- Select 5 lucky digits (0-9)
- View deposit confirmation
- See transaction history

### Admin Features
- Login with username: admink2, password: admin2i
- View all player entries in table
- Filter entries by status (pending/winner/lost)
- Search by name, phone, or digits
- Mark entries as Winner or Lost
- Set custom prize amount
- View total deposits, payouts, and available balance
- Withdraw funds to mobile money number
- Logout functionality

## How to Use

### For Players:
1. Visit the home page
2. Enter name and phone number
3. Deposit minimum UGX 500
4. Pick 5 lucky digits
5. Submit and wait for results

### For Admin:
1. Go to `/admin` page
2. Login with username: admink2, password: admin2i
3. Review all player entries
4. Determine winners manually (look at deposited numbers)
5. Click "Win" to mark a winner
6. Set the prize amount
7. Withdraw available balance to your mobile money
8. Click "Logout" when done

## Technical Notes

- Data stored in localStorage (browser)
- No real payment integration (virtual system)
- Admin manually determines winners from deposited entries
- Prize amounts set manually by admin (reference: 5 digits = 3.5x, 4 digits = 2x)
- Session-based authentication stored in sessionStorage

## Session History

| Date | Changes |
|------|---------|
| Initial | Template created with base setup |
| 2026-03-11 | Implemented Lucky 7 game app with all features |
| 2026-03-12 | Converted to Lucky 5 (5 digits), added admin authentication |
