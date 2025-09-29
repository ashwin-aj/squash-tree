'use client';

import { useEffect, useState } from 'react';
import { Folder, CircleAlert as AlertCircle } from 'lucide-react';
import { SquashProject, SquashApiResponse } from '@/types/squash';
import { ProjectSkeleton } from '@/components/ui/shimmer';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ProjectStepProps {
  selectedProject?: SquashProject;
  onProjectSelect: (project: SquashProject) => void;
}

export function ProjectStep({ selectedProject, onProjectSelect }: ProjectStepProps) {
  const [projects, setProjects] = useState<SquashProject[]>([]); 
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/squash/projects?page=0&size=4');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: SquashApiResponse<SquashProject> = await response.json();
      setProjects(data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Select Project
        </h3>
        <ProjectSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Failed to load projects: {error}
        </p>
        <Button onClick={fetchProjects} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Select Project
      </h3>
      
      <div className="space-y-3">
        {projects.map((project) => (
          <button
            key={project.id}
            onClick={() => onProjectSelect(project)}
            className={cn(
              'w-full p-4 text-left border rounded-lg transition-all duration-200',
              'hover:shadow-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2',
              {
                'border-red-500 bg-red-50 dark:bg-red-950/10': selectedProject?.id === project.id,
                'border-gray-200 dark:border-gray-700 hover:border-red-300': selectedProject?.id !== project.id,
              }
            )}
          >
            <div className="flex items-start space-x-3">
              <Folder className={cn(
                'h-5 w-5 mt-0.5 flex-shrink-0',
                {
                  'text-red-600': selectedProject?.id === project.id,
                  'text-gray-400': selectedProject?.id !== project.id,
                }
              )} />
              <div>
                <h4 className={cn(
                  'font-medium',
                  {
                    'text-red-700 dark:text-red-400': selectedProject?.id === project.id,
                    'text-gray-900 dark:text-gray-100': selectedProject?.id !== project.id,
                  }
                )}>
                  {project.name}
                </h4>
                {project.description && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {project.description}
                  </p>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}