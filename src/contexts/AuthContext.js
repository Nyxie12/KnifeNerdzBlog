import React, { createContext, useState, useContext, useEffect, useMemo } from 'react';
import { auth, db } from '../firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  updateEmail,
  updatePassword,
  deleteUser,
  EmailAuthProvider,
  reauthenticateWithCredential
} from 'firebase/auth';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkAdminStatus = async (user) => {
    if (!user) {
      setIsAdmin(false);
      return;
    }

    try {
      // If it's the known admin email, ensure admin privileges
      if (user.email === 'keith.p.john@gmail.com') {
        const userDocRef = doc(db, 'users', user.uid);
        await setDoc(userDocRef, {
          email: user.email,
          isAdmin: true,
          updatedAt: new Date().toISOString()
        });
        setIsAdmin(true);
        console.log('Admin privileges confirmed');
        return;
      }

      // Check existing admin status
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      const isUserAdmin = userDoc.exists() && userDoc.data().isAdmin === true;
      setIsAdmin(isUserAdmin);
      console.log('Admin status:', isUserAdmin);
    } catch (error) {
      console.error('Error checking admin status:', error);
      setIsAdmin(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth,
      async (user) => {
        console.log('Auth state changed:', user?.email);
        setCurrentUser(user);
        await checkAdminStatus(user);
        setLoading(false);
        setError(null);
      },
      (error) => {
        console.error('Auth state change error:', error);
        setError(error.message);
        setLoading(false);
        setIsAdmin(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const signup = async (email, password, displayName) => {
    try {
      setError(null);
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update the user's display name
      await updateProfile(result.user, { displayName });
      
      // Create a user document in Firestore
      const userDocRef = doc(db, 'users', result.user.uid);
      await setDoc(userDocRef, {
        email: result.user.email,
        displayName,
        isAdmin: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      
      await checkAdminStatus(result.user);
      return result;
    } catch (error) {
      console.error('Signup error:', error);
      setError(error.message);
      throw error;
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      const result = await signInWithEmailAndPassword(auth, email, password);
      await checkAdminStatus(result.user);
      return result;
    } catch (error) {
      console.error('Login error:', error);
      setError(error.message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      setError(null);
      await signOut(auth);
      setIsAdmin(false);
      setCurrentUser(null);
    } catch (error) {
      console.error('Logout error:', error);
      setError(error.message);
      throw error;
    }
  };

  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const updateUserProfile = async (displayName) => {
    try {
      setError(null);
      await updateProfile(currentUser, { displayName });
      // Update Firestore
      const userDocRef = doc(db, 'users', currentUser.uid);
      await setDoc(userDocRef, {
        displayName,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating user profile:', error);
      setError(error.message);
    }
  };

  const updateUserEmail = async (newEmail) => {
    try {
      setError(null);
      await updateEmail(currentUser, newEmail);
      // Update Firestore
      const userDocRef = doc(db, 'users', currentUser.uid);
      await setDoc(userDocRef, {
        email: newEmail,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating user email:', error);
      setError(error.message);
    }
  };

  const updateUserPassword = async (newPassword) => {
    try {
      setError(null);
      await updatePassword(currentUser, newPassword);
      // Update Firestore
      const userDocRef = doc(db, 'users', currentUser.uid);
      await setDoc(userDocRef, {
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error updating user password:', error);
      setError(error.message);
    }
  };

  const deleteUserAccount = async () => {
    try {
      setError(null);
      await deleteUser(currentUser);
      // Delete Firestore document
      const userDocRef = doc(db, 'users', currentUser.uid);
      await deleteDoc(userDocRef);
      setIsAdmin(false);
      setCurrentUser(null);
    } catch (error) {
      console.error('Error deleting user account:', error);
      setError(error.message);
    }
  };

  const reauthenticateUser = async (email, password) => {
    try {
      setError(null);
      const credential = EmailAuthProvider.credential(email, password);
      await reauthenticateWithCredential(currentUser, credential);
      await checkAdminStatus(currentUser);
    } catch (error) {
      console.error('Error reauthenticating user:', error);
      setError(error.message);
    }
  };

  const value = useMemo(() => ({
    currentUser,
    isAdmin,
    login,
    signup,
    logout,
    resetPassword,
    updateUserProfile,
    updateUserEmail,
    updateUserPassword,
    deleteUserAccount,
    reauthenticateUser,
    loading,
    error
  }), [currentUser, isAdmin, loading, error]);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
} 