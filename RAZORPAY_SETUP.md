# Razorpay Integration Setup

## Overview
MenuCraft uses Razorpay for processing subscription payments. The integration supports three subscription tiers: Basic, Premium, and Enterprise.

## Configuration

### Test Mode Credentials
- **Key ID**: `rzp_test_NgwEwXk1hnhpL6`
- **Key Secret**: Set in Supabase Edge Function environment variables

### Setting Up Razorpay Secret

1. Go to your Supabase project dashboard
2. Navigate to **Edge Functions** → **Settings**
3. Add the following environment variable:
   ```
   RAZORPAY_KEY_SECRET=your_test_secret_key_here
   ```

## Subscription Plans

### Basic Plan - ₹1,000/month
- Restaurant website
- Up to 50 menu items
- Menu management
- Admin panel
- QR code menu
- Order management
- Email support

### Premium Plan - ₹2,000/month
- Everything in Basic
- Unlimited menu items
- POS system
- Custom domain connection
- Advanced analytics
- Priority support
- AI menu extraction
- Staff management

### Enterprise Plan - ₹2,999/month
- Everything in Premium
- Multiple restaurants
- Advanced reporting
- API access
- White-label solution
- Dedicated support
- Custom integrations
- Enterprise SLA

## Testing Payment Flow

### 1. Access Billing Page
Navigate to: `/dashboard/billing`

### 2. Test Payment
Click "Choose Plan" on any non-current plan card

### 3. Test Card Details (Razorpay Test Mode)
Use these test card numbers:
- **Success**: `4111 1111 1111 1111`
- **Failure**: `4000 0000 0000 0002`
- **CVV**: Any 3 digits
- **Expiry**: Any future date
- **Name**: Any name

### 4. Payment Flow
1. User clicks "Choose Plan"
2. Razorpay checkout modal opens
3. User enters card details
4. Payment is processed
5. Edge Function verifies payment
6. Subscription is created/updated in database
7. User receives success notification

## Database Schema

### user_subscriptions Table
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key to auth.users)
- plan_name (text: 'basic', 'premium', 'enterprise')
- status (text: 'active', 'cancelled', 'expired')
- payment_id (text, Razorpay payment ID)
- amount (numeric)
- currency (text, default 'INR')
- started_at (timestamp)
- expires_at (timestamp, nullable)
- created_at (timestamp)
- updated_at (timestamp)
```

## Features Implemented

### ✅ Payment Processing
- Razorpay integration with test key
- Order creation via Edge Function
- Payment verification and signature validation
- Automatic subscription activation

### ✅ Subscription Management
- View current plan and status
- Upgrade/downgrade plans
- Cancel subscription
- View payment history

### ✅ Usage Tracking
- Real-time menu items count
- Monthly orders statistics
- Restaurant count tracking
- Plan limit enforcement

### ✅ Billing History
- Transaction list from database
- Payment ID tracking
- Status indicators
- Date formatting

### ✅ UI/UX
- Responsive design
- Loading states
- Error handling
- Success notifications
- Test mode indicator

## Edge Function Endpoints

### Create Order
```typescript
POST /process-payment
{
  "action": "create-order",
  "amount": 1000,
  "currency": "INR",
  "planName": "Basic",
  "userId": "user-uuid"
}
```

### Verify Payment
```typescript
POST /process-payment
{
  "action": "verify-payment",
  "razorpay_payment_id": "pay_xxx",
  "razorpay_order_id": "order_xxx",
  "razorpay_signature": "signature_xxx",
  "planName": "Basic",
  "userId": "user-uuid"
}
```

## Security Features

1. **Payment Verification**: All payments are verified using Razorpay signature
2. **Server-side Processing**: Critical operations happen in Edge Functions
3. **User Authentication**: Only authenticated users can purchase subscriptions
4. **Database RLS**: Row Level Security policies protect subscription data

## Troubleshooting

### Payment Modal Not Opening
- Check if Razorpay script is loaded: `window.Razorpay`
- Verify browser console for errors
- Check network tab for Edge Function responses

### Payment Verification Failed
- Check Edge Function logs in Supabase
- Verify Razorpay key secret is set correctly
- Check payment signature validation

### Subscription Not Updated
- Check database permissions
- Verify user_id matches authenticated user
- Check Edge Function response in network tab

## Production Setup

Before going live:

1. Replace test key with live key in Edge Function:
   ```typescript
   const razorpayKeyId = 'rzp_live_YOUR_KEY_HERE'
   ```

2. Update environment variable with live secret:
   ```
   RAZORPAY_KEY_SECRET=your_live_secret_key
   ```

3. Remove test mode indicator from UI

4. Enable Razorpay webhooks for automatic payment updates

5. Set up proper error logging and monitoring

## Support

For issues or questions:
- Check Razorpay documentation: https://razorpay.com/docs/
- Review Supabase Edge Functions docs: https://supabase.com/docs/guides/functions
- Contact MenuCraft support
