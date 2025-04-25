
import React from 'react';
import { File } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { FileWithCommits } from '../services/githubService';

interface FileAnalysisProps {
  files: FileWithCommits[];
}

const FileAnalysis: React.FC<FileAnalysisProps> = ({ files }) => {
  // Find the maximum change frequency to normalize the progress bars
  const maxFrequency = Math.max(...files.map(f => f.totalCommits));

  return (
    <Card className="border-gray-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">Most Changed Files</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {files.map((file, index) => (
          <div key={file.path} className="space-y-1">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <File className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium overflow-hidden text-ellipsis">
                  {file.path}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                {file.totalCommits} changes
              </span>
            </div>
            <div className="space-y-1">
              <Progress 
                value={Math.round((file.totalCommits / maxFrequency) * 100)} 
                className="h-1.5" 
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Impact: {file.impact}%</span>
                <span>{file.contributors.length} contributors</span>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default FileAnalysis;
