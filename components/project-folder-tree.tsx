'use client';

import { useEffect, useState, useRef } from 'react';
import {
  Folder,
  FolderOpen,
  ChevronRight,
  ChevronDown,
  CircleAlert as AlertCircle,
  Monitor,
  CheckSquare,
  Square,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProjectSkeleton, FolderSkeleton } from '@/components/ui/shimmer';
import { cn } from '@/lib/utils';
import { SquashFolder, SquashProject } from '@/types/squash';
import { motion, AnimatePresence } from 'framer-motion';

interface TestCase {
  id: number;
  name: string;
  reference?: string;
}

interface TestStep {
  id: number;
  _type: string;
  action?: string;
  expected_result?: string;
  keyword?: string;
  comment?: string;
  index: number;
}

interface ProjectFolderTreeProps {
  selectedProject?: SquashProject;
  selectedFolder?: SquashFolder;
  onProjectSelect: (project: SquashProject) => void;
  onFolderSelect: (folder: SquashFolder) => void;
  onClose: () => void; // 🔥 close modal
  onStepsSelected: (stepIds: number[]) => void; // 🔥 return selected steps
}

export function ProjectFolderTree({
  selectedProject,
  selectedFolder,
  onProjectSelect,
  onFolderSelect,
  onClose,
  onStepsSelected,
}: ProjectFolderTreeProps) {
  const [projects, setProjects] = useState<SquashProject[]>([]);
  const [foldersByProject, setFoldersByProject] = useState<Record<number, SquashFolder[]>>({});
  const [expandedProjects, setExpandedProjects] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 🔥 Shared step selection state
  const [selectedSteps, setSelectedSteps] = useState<Set<number>>(new Set());

  const treeContainerRef = useRef<HTMLDivElement>(null);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/squash/projects?page=0&size=10');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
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

  const fetchFolders = async (projectId: number) => {
    if (foldersByProject[projectId]) return;

    try {
      const response = await fetch(`/api/squash/test-case-folders/tree/${projectId}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const projectNode = Array.isArray(data.data)
        ? data.data.find((p: any) => p.id === projectId)
        : null;
      setFoldersByProject((prev) => ({
        ...prev,
        [projectId]: projectNode?.folders || [],
      }));
    } catch (err) {
      console.error('Failed to fetch folders', err);
    }
  };

  const toggleProject = (project: SquashProject) => {
    const isExpanded = expandedProjects.includes(project.id);
    if (isExpanded) {
      setExpandedProjects((prev) => prev.filter((id) => id !== project.id));
    } else {
      setExpandedProjects((prev) => [...prev, project.id]);
      fetchFolders(project.id);
    }
    onProjectSelect(project);
  };

  if (loading) return <ProjectSkeleton />;
  if (error)
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
        <Button onClick={fetchProjects} variant="outline">
          Try Again
        </Button>
      </div>
    );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-[90%] max-w-4xl h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-semibold">Select Test Steps</h2>
          <Button variant="ghost" onClick={onClose}>✕</Button>
        </div>

        {/* Tree Content */}
        <div ref={treeContainerRef} className="flex-1 overflow-y-auto p-4">
          {projects.map((project) => {
            const expanded = expandedProjects.includes(project.id);
            return (
              <div key={project.id}>
                <div
                  id={`project-${project.id}`}
                  className={cn(
                    'flex items-center space-x-2 p-2 rounded-lg cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/10 transition-all',
                    {
                      'bg-red-50 dark:bg-red-950/10': selectedProject?.id === project.id,
                    }
                  )}
                  onClick={() => toggleProject(project)}
                >
                  {expanded ? (
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-gray-500" />
                  )}
                  {expanded ? (
                    <FolderOpen className="h-4 w-4 text-red-600" />
                  ) : (
                    <Folder className="h-4 w-4 text-gray-400" />
                  )}
                  <span className="font-medium">{project.name}</span>
                </div>

                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="pl-3 border-l border-gray-300 dark:border-gray-700 ml-4"
                    >
                      {foldersByProject[project.id] ? (
                        foldersByProject[project.id].map((folder) => (
                          <FolderNode
                            key={folder.id}
                            folder={folder}
                            selectedFolder={selectedFolder}
                            onFolderSelect={onFolderSelect}
                            level={1}
                            selectedSteps={selectedSteps}
                            setSelectedSteps={setSelectedSteps}
                          />
                        ))
                      ) : (
                        <FolderSkeleton />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 dark:bg-gray-800 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button
            disabled={selectedSteps.size === 0}
            onClick={() => {
              onStepsSelected(Array.from(selectedSteps));
              setSelectedSteps(new Set()); // reset
              onClose();
            }}
          >
            Select Steps
          </Button>
        </div>
      </div>
    </div>
  );
}

interface FolderNodeProps {
  folder: SquashFolder;
  selectedFolder?: SquashFolder;
  onFolderSelect: (folder: SquashFolder) => void;
  level: number;
  selectedSteps: Set<number>;
  setSelectedSteps: React.Dispatch<React.SetStateAction<Set<number>>>;
}

function FolderNode({
  folder,
  selectedFolder,
  onFolderSelect,
  level,
  selectedSteps,
  setSelectedSteps,
}: FolderNodeProps) {
  const [expanded, setExpanded] = useState(false);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedTestCase, setExpandedTestCase] = useState<number | null>(null);
  const [testSteps, setTestSteps] = useState<Record<number, TestStep[]>>({});

  const hasChildren = folder.children && folder.children.length > 0;

  const fetchTestCases = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/squash/test-case-folders/${folder.id}/content`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      const cases = data.data?._embedded?.content || [];
      const testCasesArray = cases
        .filter(
          (item: any) => item._type === 'test-case' || item._type === 'keyword-test-case'
        )
        .map((tc: any) => ({
          id: tc.id,
          name: tc.name,
          reference: tc.reference,
        }));

      setTestCases(testCasesArray);
    } catch (err) {
      console.error('Failed to fetch test cases', err);
      setTestCases([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!expanded) fetchTestCases();
    setExpanded((prev) => !prev);
  };

  const handleTestCaseClick = async (testCase: TestCase) => {
    if (expandedTestCase === testCase.id) {
      setExpandedTestCase(null);
      return;
    }

    setExpandedTestCase(testCase.id);

    if (!testSteps[testCase.id]) {
      try {
        const res = await fetch(`/api/squash/test-cases/${testCase.id}/steps`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const stepsData = await res.json();

        setTestSteps((prev) => ({
          ...prev,
          [testCase.id]: stepsData._embedded?.['steps'] || [],
        }));
      } catch (err) {
        console.error('Error fetching test steps:', err);
        setTestSteps((prev) => ({ ...prev, [testCase.id]: [] }));
      }
    }
  };

  const toggleStepSelection = (stepId: number) => {
    setSelectedSteps((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(stepId)) {
        newSet.delete(stepId);
      } else {
        newSet.add(stepId);
      }
      return newSet;
    });
  };

  const toggleSelectAllSteps = (testCaseId: number) => {
    setSelectedSteps((prev) => {
      const newSet = new Set(prev);
      const steps = testSteps[testCaseId] || [];

      const allSelected = steps.every((s) => newSet.has(s.id));
      if (allSelected) {
        steps.forEach((s) => newSet.delete(s.id));
      } else {
        steps.forEach((s) => newSet.add(s.id));
      }
      return newSet;
    });
  };

  return (
    <div id={`folder-${folder.id}`} className="relative">
      <div
        className={cn(
          'flex items-center space-x-2 p-1 rounded-lg cursor-pointer hover:bg-red-50 dark:hover:bg-red-950/10 transition-all relative',
          {
            'bg-red-50 dark:bg-red-950/10': selectedFolder?.id === folder.id,
          }
        )}
        style={{ marginLeft: `${level * 16}px` }}
        onClick={() => onFolderSelect(folder)}
      >
        <span onClick={toggleExpand}>
          {expanded ? (
            <ChevronDown className="h-4 w-4 text-gray-500" />
          ) : (
            <ChevronRight className="h-4 w-4 text-gray-500" />
          )}
        </span>
        {expanded ? (
          <FolderOpen className="h-4 w-4 text-red-600" />
        ) : (
          <Folder className="h-4 w-4 text-gray-400" />
        )}
        <span className="truncate">{folder.name}</span>
      </div>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="pl-3 border-l border-gray-200 dark:border-gray-700"
          >
            {loading && <p className="text-xs text-gray-400">Loading test cases...</p>}
            {!loading &&
              testCases.map((tc) => (
                <div key={tc.id}>
                  {/* Test Case Row */}
                  <div
                    className="flex items-center space-x-2 p-1 text-sm hover:bg-gray-50 dark:hover:bg-gray-800 rounded cursor-pointer"
                    style={{ marginLeft: `${(level + 1) * 16}px` }}
                    onClick={() => handleTestCaseClick(tc)}
                  >
                    <Monitor className="h-4 w-4 text-gray-600" />
                    <span>{tc.name}</span>
                  </div>

                  {/* Test Steps */}
                  <AnimatePresence>
                    {expandedTestCase === tc.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="ml-8 border-l border-gray-100 dark:border-gray-700 pl-3"
                      >
                        {/* Select All Checkbox */}
                        {testSteps[tc.id]?.length > 0 && (
                          <div
                            className="flex items-center space-x-2 p-1 text-xs font-medium text-gray-700 dark:text-gray-300 cursor-pointer"
                            style={{ marginLeft: `${(level + 1) * 16}px` }}
                            onClick={() => toggleSelectAllSteps(tc.id)}
                          >
                            {testSteps[tc.id].every((s) => selectedSteps.has(s.id)) ? (
                              <CheckSquare className="h-3 w-3 text-red-500 mt-1" />
                            ) : (
                              <Square className="h-3 w-3 text-gray-400 mt-1" />
                            )}
                            <span>Select All Steps</span>
                          </div>
                        )}

                        {testSteps[tc.id]?.length > 0 ? (
                          testSteps[tc.id].map((step) => (
                            <div
                              key={step.id}
                              className="flex items-start space-x-2 p-2 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 rounded cursor-pointer"
                              style={{ marginLeft: `${(level + 1) * 16}px` }}
                              onClick={() => toggleStepSelection(step.id)}
                            >
                              {selectedSteps.has(step.id) ? (
                                <CheckSquare className="h-3 w-3 text-red-500 mt-1" />
                              ) : (
                                <Square className="h-3 w-3 text-gray-400 mt-1" />
                              )}
                              <div className="prose prose-sm dark:prose-invert max-w-none">
                                <span
                                  dangerouslySetInnerHTML={{
                                    __html: step.keyword
                                      ? `${step.keyword} ${step.action || ''}`
                                      : step.action || step.comment || 'Unnamed step',
                                  }}
                                />
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-xs text-gray-400 p-2">No steps found</p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            {hasChildren &&
              folder.children.map((child) => (
                <FolderNode
                  key={child.id}
                  folder={child}
                  selectedFolder={selectedFolder}
                  onFolderSelect={onFolderSelect}
                  level={level + 1}
                  selectedSteps={selectedSteps}
                  setSelectedSteps={setSelectedSteps}
                />
              ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
