# Security Setup Guide

## ⚠️ CRITICAL: Exposed API Key Detected

Your Firebase API key has been exposed in the commit `1a593217`. This is a serious security vulnerability that requires immediate action.

## Immediate Actions Required

### 1. Rotate Your Firebase API Key

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Navigate to your project: `knifeblog-9724a`
3. Go to Project Settings → General
4. Click "Regenerate" next to your API key
5. **Revoke the old key immediately**

### 2. Set Up Environment Variables

Create a `.env` file in your project root with the following content:

```bash
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=your_new_api_key_here
REACT_APP_FIREBASE_AUTH_DOMAIN=knifeblog-9724a.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=knifeblog-9724a
REACT_APP_FIREBASE_STORAGE_BUCKET=knifeblog-9724a.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=771242311259
REACT_APP_FIREBASE_APP_ID=1:771242311259:web:1b26021ef8e947f6ddc97e
REACT_APP_FIREBASE_MEASUREMENT_ID=G-5PLSLZW8FB
```

### 3. Verify Security

- ✅ `.env` file is now in `.gitignore`
- ✅ Firebase config uses environment variables
- ✅ No hardcoded secrets in source code

## Security Best Practices

1. **Never commit API keys** to version control
2. **Use environment variables** for all sensitive configuration
3. **Rotate keys regularly** and immediately after exposure
4. **Monitor Firebase usage** for suspicious activity
5. **Use Firebase Security Rules** to restrict access

## Firebase Security Rules

Ensure your Firestore and Storage have proper security rules:

```javascript
// Example Firestore rule
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Testing Your Setup

1. Create the `.env` file with your new API key
2. Restart your development server
3. Verify the app still works correctly
4. Check that no secrets appear in your browser's network tab

## Need Help?

- [Firebase Security Documentation](https://firebase.google.com/docs/rules)
- [React Environment Variables](https://create-react-app.dev/docs/adding-custom-environment-variables/)
- [GitHub Security Best Practices](https://docs.github.com/en/code-security/security-advisories/security-advisories)

## Remember

- The `.env` file should NEVER be committed to Git
- Share API keys securely with team members
- Consider using Firebase App Check for additional security
