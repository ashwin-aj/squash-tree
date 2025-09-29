'use client';

import { useEffect, useState } from 'react';
import {
  Folder,
  FolderOpen,
  CircleAlert as AlertCircle,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import { SquashFolder, SquashProject } from '@/types/squash';
import { FolderSkeleton } from '@/components/ui/shimmer';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FolderStepProps {
  selectedProject?: SquashProject;
  selectedFolder?: SquashFolder;
  onFolderSelect: (folder: SquashFolder) => void;
}

export function FolderStep({
  selectedProject,
  selectedFolder,
  onFolderSelect,
}: FolderStepProps) {
  const [folders, setFolders] = useState<SquashFolder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFolders = async () => {
    if (!selectedProject) {
      setFolders([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await fetch(
        `/api/squash/test-case-folders/tree/${selectedProject.id}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      const projectNode = Array.isArray(data.data)
        ? data.data.find((p: any) => p.id === selectedProject.id)
        : null;

      setFolders(projectNode?.folders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch folders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFolders();
  }, [selectedProject]);

  // 🔹 Helper to find full path of selected folder
  const getFolderPath = (folders: SquashFolder[], targetId: number): string[] | null => {
    for (const folder of folders) {
      if (folder.id === targetId) return [folder.name];
      if (folder.children && folder.children.length > 0) {
        const childPath = getFolderPath(folder.children, targetId);
        if (childPath) return [folder.name, ...childPath];
      }
    }
    return null;
  };

  const selectedPath = selectedFolder
    ? getFolderPath(folders, selectedFolder.id)?.join(' > ')
    : '';

  if (!selectedProject) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500 dark:text-gray-400">
          Please select a project first
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Select Folder
        </h3>
        <FolderSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Failed to load folders: {error}
        </p>
        <Button onClick={fetchFolders} variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
        Select Folder
      </h3>

      {selectedPath && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          Selected Path: <span className="font-medium">{selectedPath}</span>
        </p>
      )}

      {folders.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No folders found for this project
        </p>
      ) : (
        <div className="space-y-2">
          {folders.map((folder) => (
            <FolderItem
              key={folder.id}
              folder={folder}
              selectedFolder={selectedFolder}
              onFolderSelect={onFolderSelect}
              level={0}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface FolderItemProps {
  folder: SquashFolder;
  selectedFolder?: SquashFolder;
  onFolderSelect: (folder: SquashFolder) => void;
  level: number;
}

function FolderItem({
  folder,
  selectedFolder,
  onFolderSelect,
  level,
}: FolderItemProps) {
  const [expandedChildId, setExpandedChildId] = useState<number | null>(null);

  const hasChildren = folder.children && folder.children.length > 0;

  const toggleExpand = (childId: number) => {
    setExpandedChildId((prev) => (prev === childId ? null : childId));
  };

  return (
    <div>
      <button
        onClick={() => onFolderSelect(folder)}
        className={cn(
          'w-full p-2 pl-3 text-left border rounded-lg transition-all duration-200 flex items-center space-x-2',
          'hover:shadow-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2',
          {
            'border-red-500 bg-red-50 dark:bg-red-950/10':
              selectedFolder?.id === folder.id,
            'border-gray-200 dark:border-gray-700 hover:border-red-300':
              selectedFolder?.id !== folder.id,
          }
        )}
        style={{ marginLeft: `${level * 16}px` }}
      >
        {hasChildren && (
          <span
            onClick={(e) => {
              e.stopPropagation();
              toggleExpand(folder.id);
            }}
          >
            {expandedChildId === folder.id ? (
              <ChevronDown className="h-4 w-4 text-gray-500" />
            ) : (
              <ChevronRight className="h-4 w-4 text-gray-500" />
            )}
          </span>
        )}
        {selectedFolder?.id === folder.id ? (
          <FolderOpen className="h-4 w-4 text-red-600 flex-shrink-0" />
        ) : (
          <Folder className="h-4 w-4 text-gray-400 flex-shrink-0" />
        )}
        <span
          className={cn('font-medium truncate', {
            'text-red-700 dark:text-red-400':
              selectedFolder?.id === folder.id,
            'text-gray-900 dark:text-gray-100':
              selectedFolder?.id !== folder.id,
          })}
        >
          {folder.name}
        </span>
      </button>

      {hasChildren &&
        expandedChildId === folder.id &&
        folder.children.map((child) => (
          <FolderItem
            key={child.id}
            folder={child}
            selectedFolder={selectedFolder}
            onFolderSelect={onFolderSelect}
            level={level + 1}
          />
        ))}
    </div>
  );
}
