'use client';

import { useEffect, useState } from 'react';
import { FileText, CircleAlert as AlertCircle, Clock } from 'lucide-react';
import { SquashTestCase, SquashFolder, SquashApiResponse } from '@/types/squash';
import { TestCaseSkeleton } from '@/components/ui/shimmer';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TestCaseStepProps {
  selectedFolder?: SquashFolder;
  selectedTestCase?: SquashTestCase;
  onTestCaseSelect: (testCase: SquashTestCase) => void;
}

export function TestCaseStep({ selectedFolder, selectedTestCase, onTestCaseSelect }: TestCaseStepProps) {
  const [testCases, setTestCases] = useState<SquashTestCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTestCases = async () => {
    if (!selectedFolder) {
      setTestCases([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(
        `/api/squash/test-cases?page=1&size=4&fields=name,reference,script,charter,session_duration&folderId=${selectedFolder.id}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: SquashApiResponse<SquashTestCase> = await response.json();
      setTestCases(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch test cases');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestCases();
  }, [selectedFolder]);

  if (!selectedFolder) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">
          Please select a folder first
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Select Test Case
        </h3>
        <TestCaseSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Failed to load test cases: {error}
        </p>
        <Button onClick={fetchTestCases} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Select Test Case
      </h3>
      
      <div className="space-y-3">
        {testCases.map((testCase) => (
          <button
            key={testCase.id}
            onClick={() => onTestCaseSelect(testCase)}
            className={cn(
              'w-full p-4 text-left border rounded-lg transition-all duration-200',
              'hover:shadow-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2',
              {
                'border-red-500 bg-red-50 dark:bg-red-950/10': selectedTestCase?.id === testCase.id,
                'border-gray-200 dark:border-gray-700 hover:border-red-300': selectedTestCase?.id !== testCase.id,
              }
            )}
          >
            <div className="flex items-start space-x-3">
              <FileText className={cn(
                'h-5 w-5 mt-0.5 flex-shrink-0',
                {
                  'text-red-600': selectedTestCase?.id === testCase.id,
                  'text-gray-400': selectedTestCase?.id !== testCase.id,
                }
              )} />
              <div className="flex-1 min-w-0">
                <h4 className={cn(
                  'font-medium mb-1',
                  {
                    'text-red-700 dark:text-red-400': selectedTestCase?.id === testCase.id,
                    'text-gray-900 dark:text-gray-100': selectedTestCase?.id !== testCase.id,
                  }
                )}>
                  {testCase.name}
                </h4>
                {testCase.reference && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    Ref: {testCase.reference}
                  </p>
                )}
                {testCase.session_duration && (
                  <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                    <Clock className="h-3 w-3 mr-1" />
                    {testCase.session_duration} min
                  </div>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}