"use client"

import api from "@/lib/axios";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

interface User {
    id: number;
    name: string;
    email: string;
    role?: {
        name: string;
    };
    location_id?: number;
    location?: {
        name: string;
    };
}

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (token: string, userData: any) => void;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    isLoading: true,
    login: () => {},
    logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const initAuth = () => {
             const token = localStorage.getItem('token');
             const storedUser = localStorage.getItem('user');

             if (token && storedUser) {
                 setUser(JSON.parse(storedUser));
             }
             setIsLoading(false);
        };
        initAuth();
    }, []);

    const login = (token: string, userData: any) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        
        toast.success(`Welcome back, ${userData.name}!`);

        // Redirect based on role
        if (userData.role?.name === 'super_admin') {
            router.push('/dashboard/admin');
        } else if (userData.role?.name === 'store_manager') {
            router.push('/dashboard/store');
        } else if (userData.role?.name === 'cashier') {
            router.push('/pos');
        } else if (userData.role?.name === 'production') {
            router.push('/dashboard/production');
        } else {
            router.push('/dashboard');
        }
    };

    const logout = async () => {
        try {
            await api.post('/logout'); // Try to invalidate on server
        } catch (e) {
            console.error(e);
        }
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        toast.info("Logged out successfully");
        router.push('/login');
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
