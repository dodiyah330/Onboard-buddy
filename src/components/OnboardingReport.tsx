
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { RepoAnalysis, mockFileContent } from '../utils/mockData';
import FileAnalysis from './FileAnalysis';
import CodePathAnalysis from './CodePathAnalysis';
import ArchitectureOverview from './ArchitectureOverview';
import { Search, FileCode, Info } from 'lucide-react';

interface OnboardingReportProps {
  analysis: RepoAnalysis;
}

const OnboardingReport: React.FC<OnboardingReportProps> = ({ analysis }) => {
  // In a real implementation, this would fetch actual contributor data
  const contributors = [
    { name: 'Alex Johnson', commits: 245 },
    { name: 'Jamie Smith', commits: 187 },
    { name: 'Taylor Wong', commits: 134 },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">{analysis.repoName}</CardTitle>
              <CardDescription>{analysis.repoUrl}</CardDescription>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm font-medium">{analysis.totalFiles} Files</div>
                <div className="text-xs text-muted-foreground">{analysis.totalCommits} Commits</div>
              </div>
              <div className="flex -space-x-2">
                {['AJ', 'JS', 'TW'].map((initials, i) => (
                  <Avatar key={i} className="border-2 border-background w-8 h-8">
                    <AvatarFallback className="text-xs bg-primary/80">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                ))}
                <Avatar className="border-2 border-background w-8 h-8">
                  <AvatarFallback className="text-xs bg-secondary">
                    +{analysis.contributors - 3}
                  </AvatarFallback>
                </Avatar>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="insights">
        <TabsList className="grid grid-cols-4 mb-4">
          <TabsTrigger value="insights" className="flex items-center gap-2">
            <Info className="h-4 w-4" />
            <span>Overview</span>
          </TabsTrigger>
          <TabsTrigger value="files" className="flex items-center gap-2">
            <FileCode className="h-4 w-4" />
            <span>Files</span>
          </TabsTrigger>
          <TabsTrigger value="architecture" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            <span>Architecture</span>
          </TabsTrigger>
          <TabsTrigger value="next-steps" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            <span>Next Steps</span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="insights">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FileAnalysis files={analysis.mostChangedFiles} />
            <CodePathAnalysis paths={analysis.criticalPaths} />
          </div>
          
          <Card className="mt-6 border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Key Insights</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                {/* In a real implementation, these insights would be AI-generated */}
                <div className="p-4 rounded-md border border-gray-800 space-y-2">
                  <div className="flex items-center space-x-2">
                    <Badge>Core API Layer</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    The API layer is a critical part of this codebase with high change frequency, 
                    suggesting it's actively developed or may benefit from stabilization.
                  </p>
                </div>
                
                <div className="p-4 rounded-md border border-gray-800 space-y-2">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">Authentication Flow</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    The authentication flow touches multiple files and appears to be a central
                    part of the application architecture.
                  </p>
                </div>
                
                <div className="p-4 rounded-md border border-gray-800 space-y-2">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline">Data Transformation</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Data transformation utilities are frequently changed, indicating complex
                    data handling requirements or potential refactoring opportunities.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="files">
          <div className="grid grid-cols-1 gap-6">
            <Card className="border-gray-800">
              <CardHeader>
                <CardTitle className="text-lg font-medium">Core Files Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {analysis.mostChangedFiles.slice(0, 3).map((file) => (
                    <div key={file.filePath} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <FileCode className="h-5 w-5 text-primary" />
                          <span className="font-medium">{file.filePath}</span>
                        </div>
                        <Badge>{file.changeFrequency} changes</Badge>
                      </div>
                      
                      <div className="code-block text-xs">
                        <pre className="whitespace-pre-wrap">
                          <code>
                            {mockFileContent.split('\n').map((line, i) => {
                              // Very basic syntax highlighting
                              const highlightedLine = line
                                .replace(/(import |export |const |function |return |async )/g, '<span class="syntax-keyword">$1</span>')
                                .replace(/(["'`].*?["'`])/g, '<span class="syntax-string">$1</span>')
                                .replace(/(\w+)\(/g, '<span class="syntax-function">$1</span>(')
                                .replace(/(\/\/.*)/g, '<span class="syntax-comment">$1</span>');
                              
                              return (
                                <div key={i} dangerouslySetInnerHTML={{ __html: highlightedLine }} />
                              );
                            })}
                          </code>
                        </pre>
                      </div>
                      
                      <div className="text-sm">
                        <h4 className="font-medium mb-1">Why this file matters:</h4>
                        <p className="text-muted-foreground">
                          This core API file handles all external API requests. It's critical to understand
                          as it defines how data flows into the application and includes error handling and caching logic.
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="architecture">
          <ArchitectureOverview components={analysis.architecture} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <Card className="border-gray-800">
              <CardHeader>
                <CardTitle className="text-lg font-medium">Key Dependencies</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">react</span>
                  <Badge variant="outline">^17.0.2</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">axios</span>
                  <Badge variant="outline">^0.24.0</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">tailwindcss</span>
                  <Badge variant="outline">^3.0.0</Badge>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-gray-800">
              <CardHeader>
                <CardTitle className="text-lg font-medium">Build Process</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Build Tool:</span> 
                    <span className="ml-2 text-muted-foreground">Webpack 5</span>
                  </div>
                  <div>
                    <span className="font-medium">Entry Point:</span> 
                    <span className="ml-2 text-muted-foreground">src/index.tsx</span>
                  </div>
                  <div>
                    <span className="font-medium">Output:</span> 
                    <span className="ml-2 text-muted-foreground">dist/bundle.js</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="next-steps">
          <Card className="border-gray-800">
            <CardHeader>
              <CardTitle className="text-lg font-medium">Recommended Next Steps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-medium">1. Review Critical Files</h3>
                <p className="text-sm text-muted-foreground">
                  Start by reviewing the most frequently changed files identified in the analysis, 
                  particularly the core API module and authentication flow.
                </p>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-medium">2. Understand Architecture</h3>
                <p className="text-sm text-muted-foreground">
                  Familiarize yourself with the architectural components and how they interact.
                  The data flow between components is particularly important to understand.
                </p>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-medium">3. Set Up Development Environment</h3>
                <p className="text-sm text-muted-foreground">
                  Set up your local development environment following the project's README.
                  Make sure you can build and run the application locally.
                </p>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-medium">4. Write a Small Feature</h3>
                <p className="text-sm text-muted-foreground">
                  Implement a small feature or fix a minor bug to get familiar with the development workflow
                  and code review process.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default OnboardingReport;
