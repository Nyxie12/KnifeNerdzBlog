const admin = require('firebase-admin');
const serviceAccount = require('../serviceAccountKey.json');

// Initialize Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const uid = 'RfQmqCxcPLalirHWyUI9a1fBu1C2';
const email = 'keith.p.john@gmail.com';

async function makeUserAdmin() {
  const db = admin.firestore();
  
  try {
    // Create or update the user document
    await db.collection('users').doc(uid).set({
      email: email,
      isAdmin: true,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    console.log(`Successfully made ${email} an admin!`);
  } catch (error) {
    console.error('Error making user admin:', error);
  } finally {
    // Terminate the app
    process.exit(0);
  }
}

makeUserAdmin(); 