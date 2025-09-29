'use client';

import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface StepIndicatorProps {
  currentStep: number;
  totalSteps: number;
  stepLabels: string[];
  onStepClick?: (step: number) => void;
  completedSteps?: Set<number>;
}

export function StepIndicator({
  currentStep,
  totalSteps,
  stepLabels,
  onStepClick,
  completedSteps = new Set(),
}: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-between w-full mb-8">
      {Array.from({ length: totalSteps }, (_, i) => {
        const stepNumber = i + 1;
        const isActive = stepNumber === currentStep;
        const isCompleted = completedSteps.has(stepNumber);
        const isClickable = onStepClick && (isCompleted || stepNumber <= currentStep);
        
        return (
          <div key={stepNumber} className="flex items-center flex-1">
            {/* Step Circle */}
            <button
              onClick={() => isClickable && onStepClick?.(stepNumber)}
              disabled={!isClickable}
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2',
                {
                  'bg-red-600 text-white': isActive,
                  'bg-green-600 text-white': isCompleted,
                  'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400': !isActive && !isCompleted,
                  'cursor-pointer hover:scale-105': isClickable,
                  'cursor-not-allowed': !isClickable,
                }
              )}
            >
              {isCompleted ? (
                <Check className="h-4 w-4" />
              ) : (
                stepNumber
              )}
            </button>
            
            {/* Step Label */}
            <div className="ml-2 flex-1">
              <p className={cn(
                'text-xs font-medium transition-colors duration-200',
                {
                  'text-red-600 dark:text-red-400': isActive,
                  'text-green-600 dark:text-green-400': isCompleted,
                  'text-gray-500 dark:text-gray-500': !isActive && !isCompleted,
                }
              )}>
                {stepLabels[i] || `Step ${stepNumber}`}
              </p>
            </div>
            
            {/* Connector Line */}
            {i < totalSteps - 1 && (
              <div className={cn(
                'h-0.5 flex-1 mx-2 transition-colors duration-200',
                {
                  'bg-red-600': stepNumber <= currentStep,
                  'bg-gray-200 dark:bg-gray-700': stepNumber > currentStep,
                }
              )} />
            )}
          </div>
        );
      })}
    </div>
  );
}