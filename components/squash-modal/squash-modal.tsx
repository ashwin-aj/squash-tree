'use client';

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { SelectedData, SquashProject, SquashFolder, SquashTestCase, SquashTestStep } from '@/types/squash';
import { StepIndicator } from './step-indicator';
import { WarningModal } from './warning-modal';
import { ProjectStep } from './steps/project-step';
import { FolderStep } from './steps/folder-step';
import { TestCaseStep } from './steps/test-case-step';
import { TestStepStep } from './steps/test-step-step';

interface SquashModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStepsSelected: (selectedData: SelectedData) => void;
  initialData?: Partial<SelectedData>;
}

const STEPS = [
  'Project',
  'Folder',
  'Test Case', 
  'Test Steps'
];

const STORAGE_KEY = 'squash-modal-data';

export function SquashModal({ 
  isOpen, 
  onClose, 
  onStepsSelected,
  initialData 
}: SquashModalProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedData, setSelectedData] = useState<SelectedData>({
    testSteps: []
  });
  const [showWarning, setShowWarning] = useState(false);
  const [pendingStep, setPendingStep] = useState<number | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  // Load data from localStorage and initialData
  useEffect(() => {
    if (isOpen) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const storedData = stored ? JSON.parse(stored) : {};
        
        setSelectedData({
          project: initialData?.project || storedData.project,
          folder: initialData?.folder || storedData.folder,
          testCase: initialData?.testCase || storedData.testCase,
          testSteps: initialData?.testSteps || storedData.testSteps || []
        });
      } catch (error) {
        console.error('Error loading stored data:', error);
      }
    }
  }, [isOpen, initialData]);

  // Save data to localStorage
  useEffect(() => {
    if (isOpen) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedData));
      } catch (error) {
        console.error('Error saving data:', error);
      }
    }
  }, [selectedData, isOpen]);

  // Update completed steps
  useEffect(() => {
    const completed = new Set<number>();
    if (selectedData.project) completed.add(1);
    if (selectedData.folder) completed.add(2);
    if (selectedData.testCase) completed.add(3);
    if (selectedData.testSteps.length > 0) completed.add(4);
    setCompletedSteps(completed);
  }, [selectedData]);

  const hasDataInCurrentStep = () => {
    switch (currentStep) {
      case 2: return !!selectedData.folder;
      case 3: return !!selectedData.testCase;
      case 4: return selectedData.testSteps.length > 0;
      default: return false;
    }
  };

  const handleStepNavigation = (targetStep: number) => {
    if (targetStep < currentStep && hasDataInCurrentStep()) {
      setPendingStep(targetStep);
      setShowWarning(true);
    } else {
      setCurrentStep(targetStep);
    }
  };

  const handleWarningConfirm = () => {
    if (pendingStep) {
      // Clear data for steps after the target step
      const newData = { ...selectedData };
      if (pendingStep < 2) {
        newData.folder = undefined;
        newData.testCase = undefined;
        newData.testSteps = [];
      } else if (pendingStep < 3) {
        newData.testCase = undefined;
        newData.testSteps = [];
      } else if (pendingStep < 4) {
        newData.testSteps = [];
      }
      
      setSelectedData(newData);
      setCurrentStep(pendingStep);
    }
    setShowWarning(false);
    setPendingStep(null);
  };

  const handleWarningCancel = () => {
    setShowWarning(false);
    setPendingStep(null);
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    handleStepNavigation(currentStep - 1);
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1: return !!selectedData.project;
      case 2: return !!selectedData.folder;
      case 3: return !!selectedData.testCase;
      case 4: return true; // Always can proceed from last step
      default: return false;
    }
  };

  const handleProjectSelect = (project: SquashProject) => {
    setSelectedData(prev => ({
      ...prev,
      project,
      folder: undefined,
      testCase: undefined,
      testSteps: []
    }));
  };

  const handleFolderSelect = (folder: SquashFolder) => {
    setSelectedData(prev => ({
      ...prev,
      folder,
      testCase: undefined,
      testSteps: []
    }));
  };

  const handleTestCaseSelect = (testCase: SquashTestCase) => {
    setSelectedData(prev => ({
      ...prev,
      testCase,
      testSteps: []
    }));
  };

  const handleTestStepsChange = (testSteps: SquashTestStep[]) => {
    setSelectedData(prev => ({
      ...prev,
      testSteps
    }));
  };

  const handleAddSteps = () => {
    onStepsSelected(selectedData);
    onClose();
    
    // Clear localStorage after successful selection
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <ProjectStep
            selectedProject={selectedData.project}
            onProjectSelect={handleProjectSelect}
          />
        );
      case 2:
        return (
          <FolderStep
            selectedProject={selectedData.project}
            selectedFolder={selectedData.folder}
            onFolderSelect={handleFolderSelect}
          />
        );
      case 3:
        return (
          <TestCaseStep
            selectedFolder={selectedData.folder}
            selectedTestCase={selectedData.testCase}
            onTestCaseSelect={handleTestCaseSelect}
          />
        );
      case 4:
        return (
          <TestStepStep
            selectedTestCase={selectedData.testCase}
            selectedTestSteps={selectedData.testSteps}
            onTestStepsChange={handleTestStepsChange}
            onAddSteps={handleAddSteps}
          />
        );
      default:
        return null;
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                SquashTM Test Step Selection
              </DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-6 w-6 rounded-full"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-hidden flex flex-col">
            <StepIndicator
              currentStep={currentStep}
              totalSteps={4}
              stepLabels={STEPS}
              onStepClick={handleStepNavigation}
              completedSteps={completedSteps}
            />

            <div className="flex-1 overflow-y-auto px-1">
              {renderCurrentStep()}
            </div>

            {currentStep < 4 && (
              <div className="flex justify-between items-center pt-6 border-t border-gray-200 dark:border-gray-700 mt-6">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={currentStep === 1}
                  className="flex items-center"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>

                <Button
                  onClick={handleNext}
                  disabled={!canProceedToNext()}
                  className="flex items-center bg-red-600 hover:bg-red-700 text-white"
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <WarningModal
        isOpen={showWarning}
        onClose={handleWarningCancel}
        onConfirm={handleWarningConfirm}
      />
    </>
  );
}