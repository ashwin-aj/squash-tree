'use client';

import { useEffect, useState } from 'react';
import { SquareCheck as CheckSquare, Square, CircleAlert as AlertCircle, Plus } from 'lucide-react';
import { SquashTestStep, SquashTestCase } from '@/types/squash';
import { TestStepSkeleton } from '@/components/ui/shimmer';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TestStepStepProps {
  selectedTestCase?: SquashTestCase;
  selectedTestSteps: SquashTestStep[];
  onTestStepsChange: (steps: SquashTestStep[]) => void;
  onAddSteps: () => void;
}

export function TestStepStep({ 
  selectedTestCase, 
  selectedTestSteps, 
  onTestStepsChange,
  onAddSteps 
}: TestStepStepProps) {
  const [testSteps, setTestSteps] = useState<SquashTestStep[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTestSteps = async () => {
    if (!selectedTestCase) {
      setTestSteps([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Mock test steps for demonstration - replace with actual API call
      const mockSteps: SquashTestStep[] = [
        {
          id: '1',
          action: 'Navigate to the login page',
          expected_result: 'Login page should load successfully',
          test_case_id: selectedTestCase.id,
          order: 1,
        },
        {
          id: '2',
          action: 'Enter valid username and password',
          expected_result: 'Credentials should be accepted',
          test_case_id: selectedTestCase.id,
          order: 2,
        },
        {
          id: '3',
          action: 'Click the login button',
          expected_result: 'User should be redirected to dashboard',
          test_case_id: selectedTestCase.id,
          order: 3,
        },
        {
          id: '4',
          action: 'Verify dashboard elements are visible',
          expected_result: 'All dashboard components should be present',
          test_case_id: selectedTestCase.id,
          order: 4,
        },
        {
          id: '5',
          action: 'Test navigation functionality',
          expected_result: 'Navigation should work correctly',
          test_case_id: selectedTestCase.id,
          order: 5,
        },
      ];
      
      setTestSteps(mockSteps);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch test steps');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestSteps();
  }, [selectedTestCase]);

  const toggleStepSelection = (step: SquashTestStep) => {
    const isSelected = selectedTestSteps.some(s => s.id === step.id);
    if (isSelected) {
      onTestStepsChange(selectedTestSteps.filter(s => s.id !== step.id));
    } else {
      onTestStepsChange([...selectedTestSteps, step]);
    }
  };

  if (!selectedTestCase) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">
          Please select a test case first
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Select Test Steps
        </h3>
        <TestStepSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Failed to load test steps: {error}
        </p>
        <Button onClick={fetchTestSteps} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Select Test Steps
        </h3>
        <Button
          onClick={onAddSteps}
          disabled={selectedTestSteps.length === 0}
          className={cn(
            'bg-red-600 hover:bg-red-700 text-white',
            'disabled:opacity-50 disabled:cursor-not-allowed'
          )}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Steps ({selectedTestSteps.length})
        </Button>
      </div>
      
      <div className="space-y-3">
        {testSteps.map((step) => {
          const isSelected = selectedTestSteps.some(s => s.id === step.id);
          
          return (
            <button
              key={step.id}
              onClick={() => toggleStepSelection(step)}
              className={cn(
                'w-full p-4 text-left border rounded-lg transition-all duration-200',
                'hover:shadow-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2',
                {
                  'border-red-500 bg-red-50 dark:bg-red-950/10': isSelected,
                  'border-gray-200 dark:border-gray-700 hover:border-red-300': !isSelected,
                }
              )}
            >
              <div className="flex items-start space-x-3">
                {isSelected ? (
                  <CheckSquare className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <Square className="h-5 w-5 text-gray-400 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={cn(
                      'text-xs font-medium px-2 py-1 rounded-full',
                      {
                        'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400': isSelected,
                        'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400': !isSelected,
                      }
                    )}>
                      Step {step.order}
                    </span>
                  </div>
                  <h4 className={cn(
                    'font-medium mb-2',
                    {
                      'text-red-700 dark:text-red-400': isSelected,
                      'text-gray-900 dark:text-gray-100': !isSelected,
                    }
                  )}>
                    Action: {step.action}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Expected: {step.expected_result}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}