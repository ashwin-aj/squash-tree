'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { SquashProject, SquashFolder, SelectedData } from '@/types/squash';
import { ProjectFolderTree } from '@/components/project-folder-tree';

export default function Home() {
  const [selectedData, setSelectedData] = useState<SelectedData | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedSteps, setSelectedSteps] = useState<number[]>([]);

  const handleProjectSelect = (project: SquashProject) => {
    setSelectedData((prev) => ({
      ...prev,
      project,
      folder: undefined,
      testCase: undefined,
      testSteps: [],
    }));
  };

  const handleFolderSelect = (folder: SquashFolder) => {
    setSelectedData((prev) => ({
      ...prev,
      folder,
      testCase: undefined,
      testSteps: [],
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              SquashTM Integration Demo
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              Select Projects and Test Case Folders from SquashTM
            </p>
          </div>

          {/* Open Modal Button */}
          <div className="mb-8 text-center">
            <Button onClick={() => setShowModal(true)}>Open Step Selector</Button>
          </div>

          {/* Show selected steps */}
          {selectedSteps.length > 0 && (
            <Card className="mb-8 border-green-200 dark:border-green-800">
              <CardHeader>
                <CardTitle className="text-green-700 dark:text-green-400">
                  Selected Steps
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-6">
                  {selectedSteps.map((id) => (
                    <li key={id}>Step ID: {id}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Modal */}
          {showModal && (
            <ProjectFolderTree
              selectedProject={selectedData?.project}
              selectedFolder={selectedData?.folder}
              onProjectSelect={handleProjectSelect}
              onFolderSelect={handleFolderSelect}
              onClose={() => setShowModal(false)}
              onStepsSelected={(steps) => setSelectedSteps(steps)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
