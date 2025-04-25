
export interface FileFrequency {
  filePath: string;
  changeFrequency: number; // Number of commits changing this file
  impact: number; // Relative importance (0-100)
  contributors: number; // Number of contributors who modified this file
}

export interface CodePath {
  name: string;
  files: string[];
  description: string;
  importance: number; // 0-100
}

export interface ArchitectureComponent {
  name: string;
  description: string;
  files: string[];
  dependencies: string[];
}

export interface RepoAnalysis {
  repoName: string;
  repoUrl: string;
  totalFiles: number;
  totalCommits: number;
  contributors: number;
  mostChangedFiles: FileFrequency[];
  criticalPaths: CodePath[];
  architecture: ArchitectureComponent[];
}

export const mockAnalysis: RepoAnalysis = {
  repoName: "example-project",
  repoUrl: "https://github.com/username/example-project",
  totalFiles: 156,
  totalCommits: 723,
  contributors: 8,
  mostChangedFiles: [
    {
      filePath: "src/core/api.ts",
      changeFrequency: 87,
      impact: 95,
      contributors: 7
    },
    {
      filePath: "src/components/UserProfile.tsx",
      changeFrequency: 65,
      impact: 78,
      contributors: 5
    },
    {
      filePath: "src/utils/data-transformers.ts",
      changeFrequency: 58,
      impact: 82,
      contributors: 6
    },
    {
      filePath: "src/state/auth-context.tsx",
      changeFrequency: 45,
      impact: 90,
      contributors: 4
    },
    {
      filePath: "src/hooks/use-api.ts",
      changeFrequency: 41,
      impact: 75,
      contributors: 5
    }
  ],
  criticalPaths: [
    {
      name: "Authentication Flow",
      files: ["src/state/auth-context.tsx", "src/components/Login.tsx", "src/hooks/use-auth.ts"],
      description: "Handles user authentication, session management, and permission validation.",
      importance: 95
    },
    {
      name: "Data Fetching Layer",
      files: ["src/core/api.ts", "src/hooks/use-api.ts", "src/utils/data-transformers.ts"],
      description: "Core API interaction layer with caching, error handling, and data transformation.",
      importance: 90
    },
    {
      name: "User Interface Components",
      files: ["src/components/UserProfile.tsx", "src/components/Dashboard.tsx", "src/components/ui/Card.tsx"],
      description: "Key UI components used throughout the application.",
      importance: 80
    }
  ],
  architecture: [
    {
      name: "Core API Layer",
      description: "Centralizes all external API communication with response handling, error management, and retries.",
      files: ["src/core/api.ts", "src/core/error-handling.ts"],
      dependencies: ["axios", "src/utils/caching.ts"]
    },
    {
      name: "State Management",
      description: "Context-based state management for global application state.",
      files: ["src/state/auth-context.tsx", "src/state/theme-context.tsx", "src/state/data-context.tsx"],
      dependencies: ["React Context", "src/hooks/use-local-storage.ts"]
    },
    {
      name: "Component Library",
      description: "Shared UI components with consistent styling.",
      files: ["src/components/ui/*"],
      dependencies: ["tailwindcss", "src/utils/theme-utils.ts"]
    }
  ]
};

export const mockFileContent = `
// src/core/api.ts - Core API client
import axios from 'axios';
import { handleError } from './error-handling';
import { cacheResponse } from '../utils/caching';

/**
 * Central API client for all external requests
 * @param {string} endpoint - API endpoint to call
 * @param {object} options - Request options
 * @returns {Promise<any>} - Response data
 */
export async function apiRequest(endpoint, options = {}) {
  try {
    const response = await axios({
      url: \`\${API_BASE_URL}/\${endpoint}\`,
      headers: {
        Authorization: \`Bearer \${getAuthToken()}\`,
        'Content-Type': 'application/json',
      },
      ...options,
    });
    
    // Cache successful responses
    if (options.cache !== false) {
      cacheResponse(endpoint, response.data);
    }
    
    return response.data;
  } catch (error) {
    return handleError(error, endpoint);
  }
}
`;
