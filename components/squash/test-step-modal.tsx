"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Loader as Loader2, SquareCheck as CheckSquare, Square, Save } from 'lucide-react';
import { SquashTestCase, SquashTestStep, SelectedTestSteps } from '@/types/squash';
import { useToast } from '@/hooks/use-toast';

interface TestStepModalProps {
  isOpen: boolean;
  onClose: () => void;
  testCase: SquashTestCase | null;
}

export const TestStepModal: React.FC<TestStepModalProps> = ({
  isOpen,
  onClose,
  testCase,
}) => {
  const [testSteps, setTestSteps] = useState<SquashTestStep[]>([]);
  const [selectedStepIds, setSelectedStepIds] = useState<Set<number>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const fetchTestSteps = useCallback(async (testCaseId: number) => {
    setIsLoading(true);
    try {
      // Mock test steps since the API endpoint might not have actual data
      const mockSteps: SquashTestStep[] = [
        {
          id: 1,
          action: 'Open the application',
          expected_result: 'Application loads successfully',
          test_case_id: testCaseId,
          step_number: 1,
        },
        {
          id: 2,
          action: 'Navigate to login page',
          expected_result: 'Login form is displayed',
          test_case_id: testCaseId,
          step_number: 2,
        },
        {
          id: 3,
          action: 'Enter valid credentials',
          expected_result: 'User is authenticated and redirected',
          test_case_id: testCaseId,
          step_number: 3,
        },
        {
          id: 4,
          action: 'Verify dashboard content',
          expected_result: 'Dashboard displays correct information',
          test_case_id: testCaseId,
          step_number: 4,
        },
      ];

      setTestSteps(mockSteps);

      // Fetch previously selected steps
      const selectedRes = await fetch('/api/squash/selected-steps');
      if (selectedRes.ok) {
        const selectedData: SelectedTestSteps[] = await selectedRes.json();
        const existingSelection = selectedData.find(item => item.testCaseId === testCaseId);
        if (existingSelection) {
          setSelectedStepIds(new Set(existingSelection.stepIds));
        }
      }
    } catch (error) {
      console.error('Error fetching test steps:', error);
      toast({
        title: "Error",
        description: "Failed to load test steps",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (isOpen && testCase) {
      fetchTestSteps(testCase.id);
    } else {
      setTestSteps([]);
      setSelectedStepIds(new Set());
    }
  }, [isOpen, testCase, fetchTestSteps]);

  const handleStepToggle = useCallback((stepId: number) => {
    setSelectedStepIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(stepId)) {
        newSet.delete(stepId);
      } else {
        newSet.add(stepId);
      }
      return newSet;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    if (selectedStepIds.size === testSteps.length) {
      setSelectedStepIds(new Set());
    } else {
      setSelectedStepIds(new Set(testSteps.map(step => step.id)));
    }
  }, [selectedStepIds.size, testSteps]);

  const handleAddSteps = useCallback(async () => {
    if (!testCase || selectedStepIds.size === 0) return;

    setIsSaving(true);
    try {
      const payload: SelectedTestSteps = {
        testCaseId: testCase.id,
        stepIds: Array.from(selectedStepIds),
      };

      const response = await fetch('/api/squash/selected-steps', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to save selected steps');
      }

      toast({
        title: "Success",
        description: `Selected ${selectedStepIds.size} test steps for "${testCase.name}"`,
      });

      onClose();
    } catch (error) {
      console.error('Error saving test steps:', error);
      toast({
        title: "Error",
        description: "Failed to save selected test steps",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }, [testCase, selectedStepIds, toast, onClose]);

  const allSelected = selectedStepIds.size === testSteps.length && testSteps.length > 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[70vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-red-900 dark:text-red-100">
            Test Steps - {testCase?.name}
          </DialogTitle>
          {testCase?.reference && (
            <Badge variant="outline" className="w-fit border-red-200 text-red-700 dark:border-red-800 dark:text-red-300">
              {testCase.reference}
            </Badge>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-red-600" />
              <span className="ml-2 text-sm text-muted-foreground">Loading test steps...</span>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSelectAll}
                    className="border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/20"
                  >
                    {allSelected ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                    <span className="ml-2">
                      {allSelected ? 'Deselect All' : 'Select All'}
                    </span>
                  </Button>
                </div>
                <Badge variant="secondary" className="bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200">
                  {selectedStepIds.size} of {testSteps.length} selected
                </Badge>
              </div>

              <ScrollArea className="h-full pr-4">
                <div className="space-y-4">
                  {testSteps.map((step) => (
                    <div
                      key={step.id}
                      className="flex items-start space-x-3 p-3 border border-red-100 rounded-lg hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/20 transition-colors"
                    >
                      <Checkbox
                        id={`step-${step.id}`}
                        checked={selectedStepIds.has(step.id)}
                        onCheckedChange={() => handleStepToggle(step.id)}
                        className="mt-0.5 data-[state=checked]:bg-red-600 data-[state=checked]:border-red-600"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" size="sm" className="border-red-200 text-red-700 dark:border-red-800 dark:text-red-300">
                            Step {step.step_number}
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          <div>
                            <label className="text-xs font-medium text-red-700 dark:text-red-300 uppercase tracking-wide">
                              Action
                            </label>
                            <p className="text-sm text-gray-900 dark:text-gray-100 mt-1">
                              {step.action}
                            </p>
                          </div>
                          {step.expected_result && (
                            <div>
                              <label className="text-xs font-medium text-red-700 dark:text-red-300 uppercase tracking-wide">
                                Expected Result
                              </label>
                              <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                                {step.expected_result}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleAddSteps}
            disabled={selectedStepIds.size === 0 || isSaving}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Add Steps ({selectedStepIds.size})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};