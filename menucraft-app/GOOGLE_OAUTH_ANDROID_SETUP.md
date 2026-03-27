# Google OAuth Configuration for Android

## Package Name
```
com.menucraft.app
```

## Getting SHA-1 Fingerprint

Since `keytool` is not in your PATH, you have a few options:

### Option 1: Use Expo's Built-in Command (Recommended)
```bash
cd menucraft-app
npx expo credentials:manager
```
Then select:
1. Android
2. Select your project
3. View credentials
4. You'll see the SHA-1 fingerprint

### Option 2: Find Java and Use keytool Directly

First, find your Java installation:
```powershell
# Find Java installation
where java

# Or check common locations:
# C:\Program Files\Java\jdk-XX\bin\keytool.exe
# C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe
```

Then use the full path to keytool:
```powershell
cd menucraft-app
"C:\Program Files\Java\jdk-XX\bin\keytool.exe" -keystore android\app\debug.keystore -list -v -alias androiddebugkey -storepass android -keypass android
```

### Option 3: Use Android Studio
1. Open Android Studio
2. Go to **Build** → **Generate Signed Bundle / APK**
3. Click on **Create new...** or use existing keystore
4. The SHA-1 will be displayed

### Option 4: Use Gradle (if Android project is set up)
```bash
cd menucraft-app/android
./gradlew signingReport
```

## For Development (Quick Start)

For **development and testing**, you can use Expo's managed credentials:

1. Run: `npx expo login` (if not logged in)
2. Run: `npx expo credentials:manager`
3. Select Android → Keystore → View
4. Copy the SHA-1 fingerprint

## Default Debug Keystore Location

The default Android debug keystore is usually at:
- **Windows**: `C:\Users\<YourUsername>\.android\debug.keystore`
- **Password**: `android`
- **Alias**: `androiddebugkey`

You can get the SHA-1 from this default keystore:
```powershell
"C:\Program Files\Java\jdk-XX\bin\keytool.exe" -keystore C:\Users\sruja\.android\debug.keystore -list -v -alias androiddebugkey -storepass android -keypass android
```

## What to Enter in Google Cloud Console

Once you have the SHA-1 fingerprint:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project (or create one)
3. Go to **APIs & Services** → **Credentials**
4. Click **Create Credentials** → **OAuth client ID**
5. Select **Android**
6. Enter:
   - **Package name**: `com.menucraft.app`
   - **SHA-1 certificate fingerprint**: (the one you got from above)
7. Click **Create**

You'll need to do this for:
- **Debug keystore** (for development)
- **Release keystore** (for production builds)
