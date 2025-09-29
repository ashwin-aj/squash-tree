"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader as Loader2, RefreshCw } from 'lucide-react';
import { TreeNodeComponent } from './tree-node';
import { TreeNode, SquashProject, SquashFolder, SquashTestCase } from '@/types/squash';
import { TestStepModal } from './test-step-modal';

interface TreeViewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TreeViewModal: React.FC<TreeViewModalProps> = ({ isOpen, onClose }) => {
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [selectedTestCaseId, setSelectedTestCaseId] = useState<string | null>(null);
  const [selectedTestCase, setSelectedTestCase] = useState<SquashTestCase | null>(null);
  const [isTestStepModalOpen, setIsTestStepModalOpen] = useState(false);

  const buildTreeStructure = useCallback((
    projects: SquashProject[], 
    folders: SquashFolder[], 
    testCases: SquashTestCase[]
  ): TreeNode[] => {
    const projectNodes: TreeNode[] = projects.map(project => ({
      id: `project-${project.id}`,
      name: project.name,
      type: 'project',
      data: project,
      children: [],
    }));

    // Group folders by project and parent
    const foldersByProject = folders.reduce((acc, folder) => {
      if (!acc[folder.project_id]) acc[folder.project_id] = [];
      acc[folder.project_id].push(folder);
      return acc;
    }, {} as Record<number, SquashFolder[]>);

    // Group test cases by folder
    const testCasesByFolder = testCases.reduce((acc, testCase) => {
      if (!acc[testCase.folder_id]) acc[testCase.folder_id] = [];
      acc[testCase.folder_id].push(testCase);
      return acc;
    }, {} as Record<number, SquashTestCase[]>);

    // Build folder hierarchy for each project
    projectNodes.forEach(projectNode => {
      const project = projectNode.data as SquashProject;
      const projectFolders = foldersByProject[project.id] || [];
      
      // Build folder tree
      const folderNodes = projectFolders.map(folder => ({
        id: `folder-${folder.id}`,
        name: folder.name,
        type: 'folder' as const,
        data: folder,
        parentId: folder.parent_id ? `folder-${folder.parent_id}` : `project-${project.id}`,
        children: [] as TreeNode[],
      }));

      // Add test cases to folders
      folderNodes.forEach(folderNode => {
        const folder = folderNode.data as SquashFolder;
        const folderTestCases = testCasesByFolder[folder.id] || [];
        
        folderNode.children = folderTestCases.map(testCase => ({
          id: `testcase-${testCase.id}`,
          name: testCase.name,
          type: 'testcase',
          data: testCase,
          parentId: folderNode.id,
        }));
      });

      // Build folder hierarchy
      const rootFolders = folderNodes.filter(folder => 
        (folder.data as SquashFolder).parent_id === undefined ||
        (folder.data as SquashFolder).parent_id === null
      );

      const buildFolderHierarchy = (parentFolders: TreeNode[]): TreeNode[] => {
        return parentFolders.map(parentFolder => {
          const childFolders = folderNodes.filter(folder => 
            folder.parentId === parentFolder.id
          );
          
          return {
            ...parentFolder,
            children: [
              ...buildFolderHierarchy(childFolders),
              ...(parentFolder.children || [])
            ],
          };
        });
      };

      projectNode.children = buildFolderHierarchy(rootFolders);
    });

    return projectNodes;
  }, []);

  const fetchTreeData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [projectsRes, foldersRes, testCasesRes] = await Promise.all([
        fetch('/api/squash/projects?page=0&size=10'),
        fetch('/api/squash/folders?page=1&size=50'),
        fetch('/api/squash/test-cases?page=1&size=50&fields=name,reference,script,charter,session_duration'),
      ]);

      if (!projectsRes.ok || !foldersRes.ok || !testCasesRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const [projectsData, foldersData, testCasesData] = await Promise.all([
        projectsRes.json(),
        foldersRes.json(),
        testCasesRes.json(),
      ]);

      // Handle different response structures
      const projects = projectsData.content || projectsData._embedded?.projects || projectsData || [];
      const folders = foldersData.content || foldersData._embedded?.['test-case-folders'] || foldersData || [];
      const testCases = testCasesData.content || testCasesData._embedded?.['test-cases'] || testCasesData || [];

      const tree = buildTreeStructure(projects, folders, testCases);
      setTreeData(tree);
    } catch (error) {
      console.error('Error fetching tree data:', error);
      // Fallback mock data for demonstration
      setTreeData([
        {
          id: 'project-1',
          name: 'Sample Project',
          type: 'project',
          data: { id: 1, name: 'Sample Project', active: true, created_on: '', created_by: '' },
          children: [
            {
              id: 'folder-1',
              name: 'Test Folder',
              type: 'folder',
              data: { id: 1, name: 'Test Folder', project_id: 1, created_on: '', created_by: '' },
              children: [
                {
                  id: 'testcase-1',
                  name: 'Sample Test Case',
                  type: 'testcase',
                  data: { id: 1, name: 'Sample Test Case', folder_id: 1, created_on: '', created_by: '' },
                }
              ]
            }
          ]
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  }, [buildTreeStructure]);

  useEffect(() => {
    if (isOpen) {
      fetchTreeData();
    }
  }, [isOpen, fetchTreeData]);

  const handleToggleExpand = useCallback((nodeId: string) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  }, []);

  const handleTestCaseSelect = useCallback((testCaseId: string, testCase: SquashTestCase) => {
    setSelectedTestCaseId(testCaseId);
    setSelectedTestCase(testCase);
    setIsTestStepModalOpen(true);
  }, []);

  const handleRefresh = useCallback(() => {
    fetchTreeData();
  }, [fetchTreeData]);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between text-red-900 dark:text-red-100">
              SquashTM Test Cases
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading}
                className="border-red-200 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950/20"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </Button>
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 animate-spin text-red-600" />
                <span className="ml-2 text-sm text-muted-foreground">Loading test cases...</span>
              </div>
            ) : (
              <ScrollArea className="h-full pr-4">
                <div className="space-y-1">
                  {treeData.map((node) => (
                    <TreeNodeComponent
                      key={node.id}
                      node={node}
                      selectedTestCaseId={selectedTestCaseId}
                      expandedNodes={expandedNodes}
                      onTestCaseSelect={handleTestCaseSelect}
                      onToggleExpand={handleToggleExpand}
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <TestStepModal
        isOpen={isTestStepModalOpen}
        onClose={() => setIsTestStepModalOpen(false)}
        testCase={selectedTestCase}
      />
    </>
  );
};