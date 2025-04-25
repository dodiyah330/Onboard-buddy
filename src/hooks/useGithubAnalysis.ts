
import { useState } from 'react';
import { GitHubService, RepoAnalysisResult } from '../services/githubService';

// GitHub analysis hook with improved caching
export const useGithubAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<RepoAnalysisResult | null>(null);
  const [analyzedRepoUrl, setAnalyzedRepoUrl] = useState<string | null>(null);

  // Analyze a GitHub repository with caching to prevent duplicate API calls
  const analyzeRepository = async (repoUrl: string): Promise<RepoAnalysisResult | null> => {
    // If we already analyzed this repo and have results, return the cached results
    if (repoUrl === analyzedRepoUrl && analysis) {
      return analysis;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      // Create GitHub service instance
      const githubService = new GitHubService();
      
      // Set the repository for analysis
      const isValidRepo = githubService.setRepo(repoUrl);
      if (!isValidRepo) {
        throw new Error("Invalid GitHub repository URL");
      }
      
      // Perform the analysis
      const result = await githubService.analyzeRepository();
      
      if (!result) {
        throw new Error("Failed to analyze repository");
      }
      
      setAnalysis(result);
      setAnalyzedRepoUrl(repoUrl); // Save the URL we just analyzed
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
      setError(errorMessage);
      console.error("Repository analysis failed:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };
  
  return {
    loading,
    error,
    analysis,
    analyzeRepository,
    analyzedRepoUrl,
  };
};
