"use client";

import React from 'react';
import { ChevronRight, ChevronDown, Folder, FolderOpen, FileText, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { TreeNode } from '@/types/squash';

interface TreeNodeComponentProps {
  node: TreeNode;
  selectedTestCaseId: string | null;
  expandedNodes: Set<string>;
  onTestCaseSelect: (testCaseId: string, testCase: any) => void;
  onToggleExpand: (nodeId: string) => void;
  level?: number;
}

export const TreeNodeComponent: React.FC<TreeNodeComponentProps> = ({
  node,
  selectedTestCaseId,
  expandedNodes,
  onTestCaseSelect,
  onToggleExpand,
  level = 0,
}) => {
  const isExpanded = expandedNodes.has(node.id);
  const hasChildren = node.children && node.children.length > 0;
  const isTestCase = node.type === 'testcase';
  const isSelected = selectedTestCaseId === node.id;

  const getIcon = () => {
    switch (node.type) {
      case 'project':
        return <Package className="w-4 h-4 text-red-600" />;
      case 'folder':
        return isExpanded ? 
          <FolderOpen className="w-4 h-4 text-red-500" /> : 
          <Folder className="w-4 h-4 text-red-500" />;
      case 'testcase':
        return <FileText className="w-4 h-4 text-red-400" />;
      default:
        return null;
    }
  };

  const handleClick = () => {
    if (isTestCase) {
      onTestCaseSelect(node.id, node.data);
    } else if (hasChildren) {
      onToggleExpand(node.id);
    }
  };

  if (isTestCase) {
    return (
      <div
        style={{ marginLeft: `${level * 20}px` }}
        className="flex items-center"
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={handleClick}
          className={cn(
            "w-full justify-start h-8 px-2 hover:bg-red-50 dark:hover:bg-red-950/20",
            isSelected && "bg-red-100 dark:bg-red-950/40 text-red-900 dark:text-red-100"
          )}
        >
          {getIcon()}
          <span className="ml-2 text-sm truncate">{node.name}</span>
        </Button>
      </div>
    );
  }

  return (
    <div style={{ marginLeft: `${level * 20}px` }}>
      <Collapsible open={isExpanded} onOpenChange={() => onToggleExpand(node.id)}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start h-8 px-2 hover:bg-red-50 dark:hover:bg-red-950/20"
          >
            {hasChildren ? (
              isExpanded ? (
                <ChevronDown className="w-4 h-4 text-red-600" />
              ) : (
                <ChevronRight className="w-4 h-4 text-red-600" />
              )
            ) : (
              <div className="w-4 h-4" />
            )}
            {getIcon()}
            <span className="ml-2 text-sm font-medium">{node.name}</span>
          </Button>
        </CollapsibleTrigger>
        {hasChildren && (
          <CollapsibleContent className="space-y-1 mt-1">
            {node.children?.map((childNode) => (
              <TreeNodeComponent
                key={childNode.id}
                node={childNode}
                selectedTestCaseId={selectedTestCaseId}
                expandedNodes={expandedNodes}
                onTestCaseSelect={onTestCaseSelect}
                onToggleExpand={onToggleExpand}
                level={level + 1}
              />
            ))}
          </CollapsibleContent>
        )}
      </Collapsible>
    </div>
  );
};