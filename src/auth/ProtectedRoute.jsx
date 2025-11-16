import React, { useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isChecking, setIsChecking] = useState(true);
    const auth = getAuth();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            setUser(currentUser);
            setIsChecking(false);
        });
        
        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, [auth]);

    if (isChecking) {
        // Tampilkan loading screen sederhana selagi memeriksa status login
        return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
    }

    if (!user) {
        // Jika tidak ada user, alihkan ke halaman login
        return <Navigate to="/login" replace />;
    }

    // Jika user sudah login, tampilkan halaman yang diminta
    return children;
};

export default ProtectedRoute;