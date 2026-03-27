# Staff Management Setup Guide

## Overview
This guide explains how to set up and use the Staff Management feature in MenuCraft AI.

## Database Setup

### 1. Run the Migration

The `restaurant_staff` table needs to be created in your Supabase database. Run the migration file:

```bash
# Using Supabase CLI
supabase db push

# Or manually apply the SQL from:
supabase/migrations/20251223000000_create_restaurant_staff.sql
```

### 2. Database Schema

The migration creates a `restaurant_staff` table with:
- **id**: UUID primary key
- **restaurant_id**: Foreign key to restaurants table
- **name**: Staff member's full name
- **email**: Email address (unique per restaurant)
- **phone**: Optional phone number
- **role**: One of: manager, chef, waiter, cashier, kitchen_helper
- **status**: Either 'active' or 'inactive'
- **join_date**: Date when staff joined
- **last_active**: Optional timestamp of last activity
- **created_at**, **updated_at**: Automatic timestamps

### 3. Row Level Security (RLS)

The migration sets up RLS policies to ensure:
- Restaurant owners can only view/manage their own staff
- Staff data is completely isolated between restaurants
- All CRUD operations (SELECT, INSERT, UPDATE, DELETE) are properly secured

## Usage

### Accessing Staff Management

1. Log in to your dashboard
2. Navigate to **Dashboard > Staff** from the sidebar
3. You'll see the staff management interface

### Features

#### View Staff Statistics
- **Total Staff**: Count of all staff members
- **Active Staff**: Currently active employees
- **Role Breakdown**: Number of managers, chefs, etc.

#### Add New Staff Member
1. Click the "Add Staff Member" button
2. Fill in required fields:
   - Name (required)
   - Email (required)
   - Phone (optional)
   - Role (required)
3. Click "Add Staff Member"

#### Edit Staff Member
1. Find the staff member in the list
2. Click the edit icon (pencil)
3. Update the information
4. Click "Update Staff Member"

#### Toggle Staff Status
- Click the status toggle icon to activate/deactivate a staff member
- Active staff are shown with a green badge
- Inactive staff are shown with a gray badge

#### Remove Staff Member
1. Click the delete icon (trash) next to a staff member
2. Confirm the deletion in the popup
3. Staff member will be permanently removed

#### Search Staff
- Use the search box to filter staff by name, email, or role
- Search is real-time and case-insensitive

## Roles Available

1. **Manager** - Restaurant manager with oversight responsibilities
2. **Chef** - Kitchen chef preparing meals
3. **Waiter** - Service staff attending to customers
4. **Cashier** - Handles payments and transactions
5. **Kitchen Helper** - Assists in kitchen operations

## Technical Details

### Frontend Components
- **Page**: `src/pages/dashboard/staff.tsx`
- **Hooks**: `src/hooks/useStaff.ts`

### Backend
- **Migration**: `supabase/migrations/20251223000000_create_restaurant_staff.sql`
- **Table**: `restaurant_staff`

### Technologies Used
- **React Query**: For data fetching and caching
- **Supabase**: Backend database and authentication
- **shadcn/ui**: UI components
- **TypeScript**: Type-safe development

## Troubleshooting

### "No Restaurant Found" Error
**Solution**: Create a restaurant first before managing staff. Go to Dashboard > Restaurants.

### "Authentication Required" Error
**Solution**: Log in to your account before accessing the staff management page.

### TypeScript Errors About Table Types
**Solution**: Run `npm run generate-types` to regenerate Supabase types after running the migration.

```bash
# Generate types
npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/integrations/supabase/types.ts
```

### Staff Not Showing Up
**Solution**: 
1. Check that you've run the database migration
2. Verify RLS policies are enabled
3. Ensure you're logged in as the restaurant owner
4. Check browser console for any errors

### Permission Denied Errors
**Solution**: RLS policies ensure only restaurant owners can manage their staff. Make sure:
1. You're logged in
2. You own the restaurant you're trying to manage staff for
3. The `restaurant_owners` table has your user_id linked to the restaurant

## Future Enhancements

Potential features for future development:
- Staff schedules and shift management
- Performance tracking
- Salary/payment management
- Permission levels for different roles
- Staff attendance tracking
- Mobile app for staff clock-in/out
- Integration with POS system for waiter orders

## Support

For issues or questions:
1. Check the browser console for error messages
2. Verify database connection in Supabase dashboard
3. Ensure all migrations are applied
4. Check RLS policies are active
