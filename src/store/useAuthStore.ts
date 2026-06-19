import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User, UserRole } from "../types";
import { mockUsers } from "../utils/mockData";

interface AuthState {
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (userId: string) => void;
  logout: () => void;
  setCurrentUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      currentUser: null,
      isAuthenticated: false,
      login: (userId: string) => {
        const user = mockUsers.find((u) => u.id === userId);
        if (user) {
          set({ currentUser: user, isAuthenticated: true });
        }
      },
      logout: () => {
        set({ currentUser: null, isAuthenticated: false });
      },
      setCurrentUser: (user: User | null) => {
        set({ currentUser: user, isAuthenticated: !!user });
      },
    }),
    {
      name: "auth-storage",
    }
  )
);

export const selectCurrentUser = (state: AuthState) => state.currentUser;
export const selectIsAuthenticated = (state: AuthState) => state.isAuthenticated;
export const selectUserRole = (state: AuthState): UserRole | null =>
  state.currentUser?.role ?? null;
