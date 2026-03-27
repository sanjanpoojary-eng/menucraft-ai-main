# Enable Google OAuth in Supabase - Quick Guide

## Error You're Seeing
```json
{
  "code": 400,
  "error_code": "validation_failed",
  "msg": "Unsupported provider: provider is not enabled"
}
```

This means Google OAuth is **not enabled** in your Supabase project.

## How to Enable Google OAuth in Supabase

### Step 1: Go to Supabase Dashboard
1. Open [Supabase Dashboard](https://app.supabase.com)
2. Select your **menucraft** project

### Step 2: Enable Google Provider
1. In the left sidebar, click **Authentication**
2. Click **Providers**
3. Scroll down to find **Google**
4. Click on **Google** to expand it
5. Toggle **Enable Sign in with Google** to **ON**

### Step 3: Add Google OAuth Credentials
You need to add your Google OAuth credentials:

1. **Client ID**: `189329999883-2cdk0l62d9ebailk40kvaamponkgbinh.apps.googleusercontent.com`
2. **Client Secret**: (You need to get this from Google Cloud Console)

### Step 4: Get Client Secret from Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Go to **APIs & Services** → **Credentials**
4. Find your OAuth 2.0 Client ID: `189329999883-2cdk0l62d9ebailk40kvaamponkgbinh`
5. Click on it to view details
6. Copy the **Client Secret**
7. Paste it in Supabase

### Step 5: Add Authorized Redirect URIs in Google Cloud Console

In Google Cloud Console, add these redirect URIs:

1. **For Supabase Auth**:
   ```
   https://<your-project-ref>.supabase.co/auth/v1/callback
   ```
   Replace `<your-project-ref>` with your actual Supabase project reference (found in your Supabase project settings)

2. **For Local Development** (optional):
   ```
   http://localhost:5173/login
   http://localhost:3000/login
   ```

### Step 6: Save and Test

1. Click **Save** in Supabase
2. Try logging in with Google again on your website

## Quick Checklist

- [ ] Open Supabase Dashboard
- [ ] Go to Authentication → Providers
- [ ] Enable Google provider
- [ ] Add Client ID: `189329999883-2cdk0l62d9ebailk40kvaamponkgbinh.apps.googleusercontent.com`
- [ ] Get and add Client Secret from Google Cloud Console
- [ ] Add Supabase redirect URI to Google Cloud Console
- [ ] Save changes
- [ ] Test Google login

## Finding Your Supabase Project Reference

Your Supabase redirect URI will be in this format:
```
https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback
```

To find your project reference:
1. Go to Supabase Dashboard
2. Click on **Project Settings** (gear icon)
3. Under **General settings**, find **Reference ID**
4. Your redirect URI is: `https://<reference-id>.supabase.co/auth/v1/callback`

---

**Note**: After enabling Google OAuth in Supabase, the error should disappear and Google login will work on your website!
