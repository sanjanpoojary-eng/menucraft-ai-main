# 🚀 Razorpay Setup Instructions

## ⚠️ Important: Configure Razorpay Secret Key

The payment system requires the Razorpay secret key to be configured in Supabase Edge Functions.

## Step-by-Step Setup

### 1. Get Your Razorpay Secret Key

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Navigate to **Settings** → **API Keys**
3. For testing, use **Test Mode** keys
4. Copy your **Key Secret** (starts with `rzp_test_...`)

**Test Key ID (already configured)**: `rzp_test_NgwEwXk1hnhpL6`
**Test Key Secret**: You need to get this from your Razorpay dashboard

### 2. Configure Supabase Edge Function

#### Option A: Via Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **Edge Functions** in the left sidebar
3. Click on **Settings** or **Secrets**
4. Add a new secret:
   - **Name**: `RAZORPAY_KEY_SECRET`
   - **Value**: Your Razorpay test secret key (e.g., `your_secret_key_here`)
5. Click **Save**

#### Option B: Via Supabase CLI

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref YOUR_PROJECT_REF

# Set the secret
supabase secrets set RAZORPAY_KEY_SECRET=your_secret_key_here
```

### 3. Deploy the Edge Function

After setting the secret, deploy the function:

```bash
cd supabase/functions
supabase functions deploy process-payment
```

### 4. Test the Payment

1. Go to `/dashboard/billing` in your app
2. Click **Choose Plan** on any plan
3. Use test card details:
   - **Card Number**: `4111 1111 1111 1111`
   - **CVV**: Any 3 digits (e.g., `123`)
   - **Expiry**: Any future date (e.g., `12/26`)
   - **Name**: Any name

## Troubleshooting

### Error: "Payment service not configured"
- **Cause**: `RAZORPAY_KEY_SECRET` environment variable is not set
- **Solution**: Follow steps 1-3 above to configure the secret

### Error: "Razorpay API error"
- **Cause**: Invalid Razorpay credentials or API issue
- **Solution**: 
  - Verify your Razorpay secret key is correct
  - Ensure you're using the correct mode (test/live)
  - Check Razorpay dashboard for API status

### Error: 500 Server Error
- **Cause**: Edge Function error or missing configuration
- **Solution**: 
  - Check Supabase Edge Function logs
  - Ensure the function is deployed
  - Verify all environment variables are set

### Payment Modal Not Opening
- **Cause**: Razorpay script not loaded
- **Solution**: 
  - Check browser console for errors
  - Ensure `https://checkout.razorpay.com/v1/checkout.js` is accessible
  - Try refreshing the page

## Production Setup

When moving to production:

1. **Switch to Live Keys**
   - Get live keys from Razorpay dashboard
   - Update `RAZORPAY_KEY_SECRET` with live secret
   - Update key ID in Edge Function to live key

2. **Update Edge Function**
   ```typescript
   const razorpayKeyId = 'rzp_live_YOUR_LIVE_KEY_ID'
   ```

3. **Enable Webhooks**
   - Go to Razorpay Dashboard → Webhooks
   - Add webhook URL: `https://your-project.supabase.co/functions/v1/razorpay-webhook`
   - Enable events: payment.authorized, payment.failed, subscription events

4. **Remove Test Mode Indicator**
   - Remove the test mode badge from UI

## Current Configuration

✅ **Test Key ID**: `rzp_test_NgwEwXk1hnhpL6` (configured)
❌ **Test Key Secret**: Needs to be configured (see steps above)

## Need Help?

- **Razorpay Docs**: https://razorpay.com/docs/
- **Supabase Functions**: https://supabase.com/docs/guides/functions
- **MenuCraft Support**: Contact your administrator
