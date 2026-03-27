# Staff Management - Quick Start Guide

## 🚀 Quick Setup (3 Steps)

### Step 1: Run Database Migration
```bash
cd "e:\Web Dev\menucraft-ai"
npx supabase db push
```

### Step 2: Start Your Dev Server (if not running)
```bash
npm run dev
```

### Step 3: Navigate to Staff Management
1. Open http://localhost:5173 (or your dev server URL)
2. Log in to your dashboard
3. Click "Staff" in the sidebar
4. Start managing your staff!

## 📋 Quick Actions

### Add Staff Member
1. Click "Add Staff Member" button (top right)
2. Enter name, email, phone (optional)
3. Select role (Manager, Chef, Waiter, Cashier, Kitchen Helper)
4. Click "Add Staff Member"

### Edit Staff
1. Find staff in list
2. Click pencil icon
3. Update information
4. Click "Update Staff Member"

### Toggle Active/Inactive
- Click the user icon (check/cross) to activate/deactivate staff

### Delete Staff
- Click trash icon → Confirm deletion

### Search Staff
- Type in search box to filter by name, email, or role

## 🎯 Key Features

✅ **Complete CRUD Operations** - Create, Read, Update, Delete
✅ **Real-time Search** - Filter staff instantly
✅ **Role Management** - 5 different roles
✅ **Status Toggle** - Active/Inactive states
✅ **Statistics Dashboard** - View totals and breakdowns
✅ **Secure Access** - Only restaurant owners can manage their staff
✅ **Responsive Design** - Works on desktop and mobile

## 📊 What You'll See

### Statistics Cards
- **Total Staff**: All staff members
- **Active**: Currently active employees
- **Managers**: Number of managers
- **Chefs**: Number of chefs

### Staff List
Each staff member shows:
- Avatar with initials
- Full name and email
- Role badge
- Phone number
- Join date
- Status (Active/Inactive)
- Action buttons (Toggle, Edit, Delete)

## 🔐 Security

- **Row Level Security (RLS)**: Enforced at database level
- **Owner-only Access**: You can only see/manage your restaurant's staff
- **Data Isolation**: Complete separation between restaurants
- **Authentication Required**: Must be logged in

## 🐛 Troubleshooting

### "No Restaurant Found"
→ Create a restaurant first in Dashboard > Restaurants

### "Authentication Required"  
→ Log in to your account

### Migration Not Applied
→ Run: `npx supabase db push`

### Changes Not Showing
→ Refresh the page or check browser console for errors

## 📁 Files Created

- `supabase/migrations/20251223000000_create_restaurant_staff.sql` - Database schema
- `src/hooks/useStaff.ts` - Data access hooks
- `src/pages/dashboard/staff.tsx` - User interface
- `STAFF_MANAGEMENT_SETUP.md` - Detailed setup guide
- `STAFF_IMPLEMENTATION_SUMMARY.md` - Technical documentation

## 💡 Pro Tips

1. **Use Search**: Quickly find staff by typing any part of their name, email, or role
2. **Role Icons**: Different roles show different icons for quick visual identification
3. **Status Toggle**: Deactivate staff instead of deleting to keep historical records
4. **Confirmation**: Delete operations require confirmation to prevent accidents
5. **Toast Notifications**: Watch for success/error messages at the top right

## 🎨 UI Components Used

- Dialogs for add/edit forms
- Tables for staff list
- Cards for statistics
- Badges for roles and status
- Avatars with initials
- Search input with icon
- Action buttons with icons
- Loading spinners
- Empty states

## 🔄 Data Flow

```
User Action → UI Component → React Query Hook → Supabase API → PostgreSQL Database
                                    ↓                                    ↓
            Updated UI ← Cache Refresh ← Query Invalidation ← Response
```

## 📞 Support

For detailed information, check:
- `STAFF_MANAGEMENT_SETUP.md` - Complete setup guide
- `STAFF_IMPLEMENTATION_SUMMARY.md` - Technical details
- Browser console - For error messages
- Supabase dashboard - For database inspection

---

**Status**: ✅ Ready to use after running migration!

**Next**: Run `npx supabase db push` and start managing your staff!
