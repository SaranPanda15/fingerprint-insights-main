import { createContext, useContext, useEffect, useState, ReactNode } from "react";

interface Profile {
  id: string;
  user_id: string;
  name: string;
  username: string;
  email: string;
  avatar_url: string | null;
}

interface User {
  id: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  session: any | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ data: any; error: any }>;
  signUp: (email: string, password: string, metadata: { name: string; username: string }) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulated auth check on mount
    const savedSession = localStorage.getItem("app_session");
    if (savedSession) {
      try {
        const data = JSON.parse(savedSession);
        setUser(data.user);
        setProfile(data.profile);
      } catch (e) {
        console.error("Failed to parse session", e);
        localStorage.removeItem("app_session");
      }
    }
    setLoading(false);
  }, []);

  const signIn = async (email: string, password: string) => {
    // In a real local mock, we'd check against a list of users in localStorage
    const users = JSON.parse(localStorage.getItem("app_users") || "[]");
    const foundUser = users.find((u: any) => u.email === email && u.password === password);

    if (foundUser) {
      const sessionData = {
        user: { id: foundUser.id, email: foundUser.email },
        profile: foundUser.profile
      };

      setUser(sessionData.user);
      setProfile(sessionData.profile);
      localStorage.setItem("app_session", JSON.stringify(sessionData));

      return { data: { user: sessionData.user }, error: null };
    }

    return { data: null, error: { message: "Invalid email or password" } };
  };

  const signUp = async (email: string, password: string, metadata: { name: string; username: string }) => {
    const users = JSON.parse(localStorage.getItem("app_users") || "[]");

    if (users.find((u: any) => u.email === email)) {
      return { error: { message: "User with this email already exists" } };
    }

    if (users.find((u: any) => u.username === metadata.username)) {
      return { error: { message: "Username already taken" } };
    }

    const newUser = {
      id: crypto.randomUUID(),
      email,
      password,
      username: metadata.username,
      profile: {
        id: crypto.randomUUID(),
        user_id: "", // filled below
        name: metadata.name,
        username: metadata.username,
        email: email,
        avatar_url: null
      }
    };
    newUser.profile.user_id = newUser.id;

    users.push(newUser);
    localStorage.setItem("app_users", JSON.stringify(users));

    // Automatically sign in after sign up
    const sessionData = {
      user: { id: newUser.id, email: newUser.email },
      profile: newUser.profile
    };
    setUser(sessionData.user);
    setProfile(sessionData.profile);
    localStorage.setItem("app_session", JSON.stringify(sessionData));

    return { error: null };
  };

  const signOut = async () => {
    localStorage.removeItem("app_session");
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, session: user ? {} : null, profile, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
