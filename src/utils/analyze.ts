
import { RepoAnalysis, mockAnalysis } from './mockData';

// Function to simulate repo analysis (for demo purposes)
export const analyzeRepository = async (repoUrl: string): Promise<RepoAnalysis> => {
  // In a real implementation, this would:
  // 1. Clone or access the repository
  // 2. Parse Git history
  // 3. Build ASTs from source files
  // 4. Analyze connections between files
  // 5. Generate insights
  
  // For demo, we'll simulate a delay and return mock data
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        ...mockAnalysis,
        repoUrl
      });
    }, 2000);
  });
};

// Generate a visualization data structure for most changed files
export const prepareFileFrequencyData = (analysis: RepoAnalysis) => {
  return analysis.mostChangedFiles.map(file => ({
    label: file.filePath.split('/').pop() || '',
    fullPath: file.filePath,
    value: file.changeFrequency,
    impact: file.impact,
    contributors: file.contributors
  }));
};

// Generate a visualization data structure for architecture components
export const prepareArchitectureData = (analysis: RepoAnalysis) => {
  return analysis.architecture.map(component => ({
    id: component.name.toLowerCase().replace(/\s+/g, '-'),
    name: component.name,
    description: component.description,
    files: component.files.length,
    dependencies: component.dependencies.length
  }));
};

// Extract common insights about the repository
export const extractInsights = (analysis: RepoAnalysis) => {
  // In a real implementation, we'd use more sophisticated analysis
  // For demo, we'll generate some mock insights
  return [
    {
      title: "Core API Layer",
      description: "The API layer is a critical part of this codebase with high change frequency, suggesting it's actively developed or may benefit from stabilization."
    },
    {
      title: "Authentication Flow",
      description: "The authentication flow touches multiple files and appears to be a central part of the application architecture."
    },
    {
      title: "Data Transformation",
      description: "Data transformation utilities are frequently changed, indicating complex data handling requirements or potential refactoring opportunities."
    }
  ];
};
