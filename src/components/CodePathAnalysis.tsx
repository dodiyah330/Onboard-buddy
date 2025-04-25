
import React from 'react';
import { FileCode } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CodePathAnalysis as CodePath } from '../services/githubService';

interface CodePathAnalysisProps {
  paths: CodePath[];
}

const CodePathAnalysis: React.FC<CodePathAnalysisProps> = ({ paths }) => {
  return (
    <Card className="border-gray-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">Critical Code Paths</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {paths.map((path) => (
          <div key={path.name} className="space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <FileCode className="h-4 w-4 text-primary" />
                <span className="font-medium">{path.name}</span>
              </div>
              <Badge variant={path.importance > 90 ? "destructive" : path.importance > 75 ? "default" : "secondary"}>
                {path.importance}% critical
              </Badge>
            </div>
            
            <p className="text-sm text-muted-foreground">
              {path.description}
            </p>
            
            <div className="flex flex-wrap gap-2 mt-2">
              {path.files.map((file) => (
                <Badge key={file} variant="outline" className="text-xs">
                  {file.split('/').pop()}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

export default CodePathAnalysis;
