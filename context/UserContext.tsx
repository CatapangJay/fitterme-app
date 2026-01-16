/**
 * User Context
 * Provides global access to user profile and related actions
 * Manages user state across the application
 */

import { initializeDatabase } from '@/database/init';
import { UserService } from '@/services/user.service';
import { Biometrics, FitnessGoal, UserProfile } from '@/types/user.types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

/**
 * User context value type
 */
interface UserContextValue {
  // State
  user: UserProfile | null;
  isLoading: boolean;
  hasCompletedOnboarding: boolean;

  // Actions
  setUser: (user: UserProfile) => Promise<void>;
  updateUser: (updates: Partial<UserProfile>) => Promise<void>;
  updateBiometrics: (biometrics: Partial<Biometrics>) => Promise<void>;
  updateWeight: (weightKg: number) => Promise<void>;
  updateGoal: (goal: FitnessGoal) => Promise<void>;
  recalculateMetrics: () => Promise<void>;
  clearUser: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

/**
 * User context
 */
const UserContext = createContext<UserContextValue | undefined>(undefined);

/**
 * AsyncStorage keys
 */
const STORAGE_KEYS = {
  USER_ID: '@fittrack:userId',
  HAS_ONBOARDED: '@fittrack:hasOnboarded',
};

/**
 * User context provider props
 */
interface UserProviderProps {
  children: ReactNode;
}

/**
 * User context provider
 * Wraps the app to provide user state
 */
export function UserProvider({ children }: UserProviderProps) {
  const [user, setUserState] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  /**
   * Initialize database and load user
   */
  const initializeApp = async () => {
    try {
      // Initialize database first
      console.log('[UserContext] Initializing database...');
      await initializeDatabase();
      console.log('[UserContext] Database initialized successfully');
      
      // Then load user data
      await loadUser();
    } catch (error) {
      console.error('[UserContext] App initialization error:', error);
      setIsLoading(false);
    }
  };

  /**
   * Load user from storage on mount
   */
  useEffect(() => {
    initializeApp();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Load user from AsyncStorage and database
   */
  const loadUser = async () => {
    try {
      setIsLoading(true);

      // Check if user has completed onboarding
      const onboardingComplete = await AsyncStorage.getItem(STORAGE_KEYS.HAS_ONBOARDED);
      setHasCompletedOnboarding(onboardingComplete === 'true');

      // Get user ID from storage
      const userId = await AsyncStorage.getItem(STORAGE_KEYS.USER_ID);
      if (!userId) {
        setIsLoading(false);
        return;
      }

      // Fetch user profile from database
      const profile = await UserService.getProfile(userId);
      if (profile) {
        setUserState(profile);
      }
    } catch (error) {
      console.error('UserContext.loadUser error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Set user and persist to storage
   */
  const setUser = async (newUser: UserProfile) => {
    try {
      setUserState(newUser);
      await AsyncStorage.setItem(STORAGE_KEYS.USER_ID, newUser.id);
    } catch (error) {
      console.error('UserContext.setUser error:', error);
      throw error;
    }
  };

  /**
   * Update user profile
   */
  const updateUser = async (updates: Partial<UserProfile>) => {
    try {
      if (!user) {
        throw new Error('No user to update');
      }

      const updatedUser = await UserService.updateProfile(user.id, updates);
      setUserState(updatedUser);
    } catch (error) {
      console.error('UserContext.updateUser error:', error);
      throw error;
    }
  };

  /**
   * Update user biometrics
   */
  const updateBiometrics = async (biometrics: Partial<Biometrics>) => {
    try {
      if (!user) {
        throw new Error('No user to update');
      }

      const updatedUser = await UserService.updateBiometrics(user.id, biometrics);
      setUserState(updatedUser);
    } catch (error) {
      console.error('UserContext.updateBiometrics error:', error);
      throw error;
    }
  };

  /**
   * Update user weight (convenience method)
   */
  const updateWeight = async (weightKg: number) => {
    try {
      if (!user) {
        throw new Error('No user to update');
      }

      const updatedUser = await UserService.updateWeight(user.id, weightKg);
      setUserState(updatedUser);
    } catch (error) {
      console.error('UserContext.updateWeight error:', error);
      throw error;
    }
  };

  /**
   * Update user goal
   */
  const updateGoal = async (goal: FitnessGoal) => {
    try {
      if (!user) {
        throw new Error('No user to update');
      }

      const updatedUser = await UserService.updateGoal(user.id, goal);
      setUserState(updatedUser);
    } catch (error) {
      console.error('UserContext.updateGoal error:', error);
      throw error;
    }
  };

  /**
   * Recalculate TDEE and macros
   */
  const recalculateMetrics = async () => {
    try {
      if (!user) {
        throw new Error('No user to recalculate');
      }

      const updatedUser = await UserService.recalculateMetrics(user.id);
      setUserState(updatedUser);
    } catch (error) {
      console.error('UserContext.recalculateMetrics error:', error);
      throw error;
    }
  };

  /**
   * Clear user (logout)
   */
  const clearUser = async () => {
    try {
      setUserState(null);
      await AsyncStorage.removeItem(STORAGE_KEYS.USER_ID);
    } catch (error) {
      console.error('UserContext.clearUser error:', error);
      throw error;
    }
  };

  /**
   * Mark onboarding as complete
   */
  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.HAS_ONBOARDED, 'true');
      setHasCompletedOnboarding(true);
    } catch (error) {
      console.error('UserContext.completeOnboarding error:', error);
      throw error;
    }
  };

  const value: UserContextValue = {
    user,
    isLoading,
    hasCompletedOnboarding,
    setUser,
    updateUser,
    updateBiometrics,
    updateWeight,
    updateGoal,
    recalculateMetrics,
    clearUser,
    completeOnboarding,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

/**
 * Hook to use user context
 * Must be used within UserProvider
 */
export function useUser(): UserContextValue {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}

/**
 * Hook to require authenticated user
 * Throws error if no user is logged in
 */
export function useRequireUser(): UserProfile {
  const { user } = useUser();
  if (!user) {
    throw new Error('User is required but not logged in');
  }
  return user;
}
