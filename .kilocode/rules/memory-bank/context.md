# Active Context: Lucky 7 Game App

## Current State

**App Status**: ✅ Live - Lucky 7 game application deployed

A lottery-style game app where players deposit money (min UGX 500), select 7 lucky digits, and the admin determines winners manually.

## Recently Completed

- [x] Lucky 7 game app with Next.js 16
- [x] Player deposit system (min UGX 500)
- [x] 7-digit lucky number selector
- [x] Virtual account system for tracking deposits
- [x] Admin dashboard with player entries table
- [x] Winner selection system (manual)
- [x] Withdrawal system for admin to mobile money
- [x] Prize structure (10,000x jackpot down to 2x)
- [x] localStorage persistence for data

## Current Structure

| File/Directory | Purpose | Status |
|----------------|---------|--------|
| `src/app/page.tsx` | Home/Player page | ✅ Ready |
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
- Select 7 lucky digits (0-9)
- View deposit confirmation
- See transaction history

### Admin Features
- View all player entries in table
- Filter entries by status (pending/winner/lost)
- Search by name, phone, or digits
- Mark entries as Winner or Lost
- Set custom prize amount
- View total deposits, payouts, and available balance
- Withdraw funds to mobile money number

## How to Use

### For Players:
1. Visit the home page
2. Enter name and phone number
3. Deposit minimum UGX 500
4. Pick 7 lucky digits
5. Submit and wait for results

### For Admin:
1. Go to `/admin` page
2. Review all player entries
3. Determine winners manually (look at deposited numbers)
4. Click "Win" to mark a winner
5. Set the prize amount
6. Withdraw available balance to your mobile money

## Technical Notes

- Data stored in localStorage (browser)
- No real payment integration (virtual system)
- Admin manually determines winners from deposited entries
- Prize amounts set manually by admin

## Session History

| Date | Changes |
|------|---------|
| Initial | Template created with base setup |
| 2026-03-11 | Implemented Lucky 7 game app with all features |
