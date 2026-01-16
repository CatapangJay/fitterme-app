/**
 * Onboarding Context
 * Manages state throughout the onboarding flow
 * Temporarily stores user data until profile creation
 */

import { ActivityLevel, BodyComposition, Equipment, FitnessGoal, Gender, OnboardingState } from '@/types/user.types';
import React, { createContext, ReactNode, useContext, useState } from 'react';

/**
 * Onboarding context value type
 */
interface OnboardingContextValue {
  // State
  data: OnboardingState;

  // Actions
  setBiometrics: (data: {
    heightCm: number;
    weightKg: number;
    age: number;
    gender: Gender;
  }) => void;
  setBodyComposition: (bodyComposition: BodyComposition) => void;
  setGoal: (goal: FitnessGoal) => void;
  setActivity: (activityLevel: ActivityLevel) => void;
  setConstraints: (data: { daysPerWeek: number; equipment: Equipment[] }) => void;
  reset: () => void;
  getProgress: () => number; // Returns 0-100 percentage
}

/**
 * Onboarding context
 */
const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

/**
 * Initial onboarding state
 */
const initialState: OnboardingState = {
  currentStep: 1,
  biometrics: undefined,
  goals: undefined,
  isComplete: false,
};

/**
 * Onboarding context provider props
 */
interface OnboardingProviderProps {
  children: ReactNode;
}

/**
 * Onboarding context provider
 * Wraps onboarding screens to provide shared state
 */
export function OnboardingProvider({ children }: OnboardingProviderProps) {
  const [data, setData] = useState<OnboardingState>(initialState);

  /**
   * Update biometrics (Step 1)
   */
  const setBiometrics = (biometricsData: {
    heightCm: number;
    weightKg: number;
    age: number;
    gender: Gender;
  }) => {
    setData((prev) => ({
      ...prev,
      currentStep: 2,
      biometrics: {
        ...prev.biometrics,
        ...biometricsData,
      },
    }));
  };

  /**
   * Update body composition (Step 2)
   */
  const setBodyComposition = (bodyComposition: BodyComposition) => {
    setData((prev) => ({
      ...prev,
      currentStep: 3,
      biometrics: {
        ...prev.biometrics!,
        bodyComposition,
        bodyFatPercentage: 0, // Will be calculated
      },
    }));
  };

  /**
   * Update fitness goal (Step 3)
   */
  const setGoal = (fitnessGoal: FitnessGoal) => {
    setData((prev) => ({
      ...prev,
      currentStep: 4,
      goals: {
        ...prev.goals!,
        fitnessGoal,
      },
    }));
  };

  /**
   * Update activity level (Step 4)
   */
  const setActivity = (activityLevel: ActivityLevel) => {
    setData((prev) => ({
      ...prev,
      currentStep: 5,
      goals: {
        ...prev.goals!,
        activityLevel,
      },
    }));
  };

  /**
   * Update constraints - days per week and equipment (Step 5)
   */
  const setConstraints = (constraintsData: { daysPerWeek: number; equipment: Equipment[] }) => {
    setData((prev) => ({
      ...prev,
      currentStep: 6,
      goals: {
        ...prev.goals!,
        daysPerWeek: constraintsData.daysPerWeek,
        equipment: constraintsData.equipment,
      },
    }));
  };

  /**
   * Reset onboarding state
   */
  const reset = () => {
    setData(initialState);
  };

  /**
   * Get completion progress (0-100)
   */
  const getProgress = (): number => {
    const totalSteps = 6; // Biometrics, BodyComp, Goals, Activity, Constraints, Summary
    return Math.round((data.currentStep / totalSteps) * 100);
  };

  const value: OnboardingContextValue = {
    data,
    setBiometrics,
    setBodyComposition,
    setGoal,
    setActivity,
    setConstraints,
    reset,
    getProgress,
  };

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

/**
 * Hook to use onboarding context
 * Must be used within OnboardingProvider
 */
export function useOnboarding(): OnboardingContextValue {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
