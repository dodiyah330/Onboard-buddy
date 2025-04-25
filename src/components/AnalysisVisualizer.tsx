
import React, { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { RepoAnalysis } from '../utils/mockData';
import { analyzeRepository } from '../utils/analyze';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import OnboardingReport from './OnboardingReport';

interface AnalysisVisualizerProps {
  repoUrl: string;
  onBack: () => void;
}

const AnalysisVisualizer: React.FC<AnalysisVisualizerProps> = ({ repoUrl, onBack }) => {
  const [analysis, setAnalysis] = useState<RepoAnalysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // In a real implementation, this would connect to GitHub API
        // and analyze the actual repository
        const analysisResult = await analyzeRepository(repoUrl);
        
        setAnalysis(analysisResult);
        toast({
          title: "Analysis complete",
          description: "Repository analysis has completed successfully.",
        });
      } catch (err) {
        setError("Failed to analyze repository. Please try again.");
        toast({
          title: "Analysis failed",
          description: "There was an error analyzing the repository.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };
    
    fetchAnalysis();
  }, [repoUrl, toast]);
  
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="h-24 w-24 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-16 w-16 rounded-full border-4 border-t-transparent border-r-primary border-b-transparent border-l-transparent animate-spin"></div>
            </div>
          </div>
          <h3 className="text-lg font-medium mt-4">Analyzing repository...</h3>
          <div className="text-sm text-muted-foreground space-y-2">
            <p className="animate-pulse">Parsing file structure...</p>
            <p className="animate-pulse">Analyzing Git history...</p>
            <p className="animate-pulse">Building dependency graph...</p>
          </div>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] animate-fade-in">
        <div className="text-center space-y-4">
          <div className="text-destructive text-5xl">⚠️</div>
          <h3 className="text-lg font-medium">Analysis Failed</h3>
          <p className="text-muted-foreground">{error}</p>
          <Button onClick={onBack}>Try Another Repository</Button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="space-y-4">
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={onBack}
        className="mb-4 hover:bg-transparent text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to repository selection
      </Button>
      
      {analysis && <OnboardingReport analysis={analysis} />}
    </div>
  );
};

export default AnalysisVisualizer;
