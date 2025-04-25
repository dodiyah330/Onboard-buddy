
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { RepoAnalysisResult } from '../services/githubService';
import FileAnalysis from './FileAnalysis';
import CodePathAnalysis from './CodePathAnalysis';
import ArchitectureOverview from './ArchitectureOverview';
import { Search, FileCode, Info, GitBranch } from 'lucide-react';

interface OnboardingReportProps {
  analysis: RepoAnalysisResult;
}

const OnboardingReport: React.FC<OnboardingReportProps> = ({ analysis }) => {
  // Mock file content for now - in a real implementation we'd fetch this from GitHub API
  const mockFileContent = `
// Example file content
import React from 'react';
import { fetchData } from '../utils/api';

const Component = () => {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    // Fetch data from API
    async function loadData() {
      const result = await fetchData();
      setData(result);
    }
    
    loadData();
  }, []);
  
  return (
    <div className="container">
      {data ? (
        <div className="data-display">{JSON.stringify(data)}</div>
      ) : (
        <div className="loading">Loading...</div>
      )}
    </div>
  );
};

export default Component;`;

  // Generate insights based on the analysis
  const generateInsights = (analysis: RepoAnalysisResult) => {
    const insights = [];
    
    // Most active component
    if (analysis.mostChangedFiles.length > 0) {
      const topFile = analysis.mostChangedFiles[0];
      insights.push({
        title: "High Change Frequency",
        description: `The file ${topFile.path} changes frequently (${topFile.totalCommits} commits), suggesting it may be unstable or needs refactoring.`
      });
    }
    
    // Critical paths insight
    if (analysis.criticalPaths.length > 0) {
      const topPath = analysis.criticalPaths[0];
      insights.push({
        title: topPath.name,
        description: topPath.description
      });
    }
    
    // Architecture insight
    if (analysis.architecture.length > 0) {
      const mainComponent = analysis.architecture[0];
      insights.push({
        title: `Core ${mainComponent.name} Structure`,
        description: mainComponent.description
      });
    }
    
    return insights;
  };
  
  const insights = generateInsights(analysis);

  // Generate contributor initials
  const generateInitials = (count: number) => {
    const defaultInitials = ['AJ', 'JS', 'TW', 'MK', 'RB', 'DH'];
    return defaultInitials.slice(0, Math.min(count, 4));
  };

  const contributorInitials = generateInitials(analysis.contributors);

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
                {contributorInitials.map((initials, i) => (
                  <Avatar key={i} className="border-2 border-background w-8 h-8">
                    <AvatarFallback className="text-xs bg-primary/80">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                ))}
                {analysis.contributors > 4 && (
                  <Avatar className="border-2 border-background w-8 h-8">
                    <AvatarFallback className="text-xs bg-secondary">
                      +{analysis.contributors - 4}
                    </AvatarFallback>
                  </Avatar>
                )}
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
            <GitBranch className="h-4 w-4" />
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
                {insights.map((insight, index) => (
                  <div key={index} className="p-4 rounded-md border border-gray-800 space-y-2">
                    <div className="flex items-center space-x-2">
                      <Badge variant={index === 0 ? "default" : "outline"}>{insight.title}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {insight.description}
                    </p>
                  </div>
                ))}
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
                    <div key={file.path} className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <FileCode className="h-5 w-5 text-primary" />
                          <span className="font-medium">{file.path}</span>
                        </div>
                        <Badge>{file.totalCommits} changes</Badge>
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
                          This file has been changed {file.totalCommits} times by {file.contributors.length} contributors,
                          making it one of the most active parts of the codebase with an impact score of {file.impact}%.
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
                {analysis.architecture.map(component => 
                  component.dependencies.slice(0, 3).map((dep, index) => (
                    <div key={`${component.name}-${dep}-${index}`} className="flex justify-between items-center">
                      <span className="font-medium">{dep}</span>
                      <Badge variant="outline">
                        Used by {component.name}
                      </Badge>
                    </div>
                  ))
                ).flat().slice(0, 5)}
              </CardContent>
            </Card>
            
            <Card className="border-gray-800">
              <CardHeader>
                <CardTitle className="text-lg font-medium">Build Process</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Repository:</span> 
                    <span className="ml-2 text-muted-foreground">{analysis.repoName}</span>
                  </div>
                  <div>
                    <span className="font-medium">Main Language:</span> 
                    <span className="ml-2 text-muted-foreground">
                      {analysis.mostChangedFiles.some(f => f.path.endsWith('.tsx') || f.path.endsWith('.ts')) 
                        ? 'TypeScript' 
                        : 'JavaScript'}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Last Updated:</span> 
                    <span className="ml-2 text-muted-foreground">
                      {new Date().toLocaleDateString()}
                    </span>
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
                  particularly {analysis.mostChangedFiles[0]?.path || 'core files'}.
                </p>
              </div>
              
              <div className="space-y-2">
                <h3 className="font-medium">2. Understand Architecture</h3>
                <p className="text-sm text-muted-foreground">
                  Familiarize yourself with the architectural components and how they interact.
                  Focus on {analysis.architecture[0]?.name || 'main components'} as it appears to be central to the codebase.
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
