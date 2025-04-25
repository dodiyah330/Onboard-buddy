
import { Octokit } from "@octokit/rest";

// GitHub API interface
export interface GitHubRepo {
  owner: string;
  repo: string;
  branch?: string;
}

// File with commit data
export interface FileWithCommits {
  path: string;
  totalCommits: number;
  contributors: string[];
  lastModified: string;
  impact: number; // Calculated impact score
}

// For code paths analysis
export interface CodePathAnalysis {
  name: string;
  files: string[];
  description: string;
  importance: number;
  commits: number;
}

// Component in architecture
export interface ArchComponent {
  name: string;
  description: string;
  files: string[];
  dependencies: string[];
}

// Repository analysis result
export interface RepoAnalysisResult {
  repoName: string;
  repoUrl: string;
  totalFiles: number;
  totalCommits: number;
  contributors: number;
  mostChangedFiles: FileWithCommits[];
  criticalPaths: CodePathAnalysis[];
  architecture: ArchComponent[];
}

// Parse GitHub URL to extract owner and repo
export const parseGitHubUrl = (url: string): GitHubRepo | null => {
  try {
    // Handle different GitHub URL formats
    const githubUrlPattern = /github\.com\/([^\/]+)\/([^\/]+)/;
    const match = url.match(githubUrlPattern);
    
    if (!match || match.length < 3) {
      return null;
    }
    
    return {
      owner: match[1],
      repo: match[2].replace('.git', '')
    };
  } catch (error) {
    console.error("Error parsing GitHub URL:", error);
    return null;
  }
};

// Main GitHub service class
export class GitHubService {
  private octokit: Octokit;
  private repoDetails: GitHubRepo | null = null;

  constructor(accessToken?: string) {
    // Initialize with or without a token
    this.octokit = new Octokit({
      auth: accessToken,
    });
  }

  setRepo(repoUrl: string): boolean {
    const repoDetails = parseGitHubUrl(repoUrl);
    if (!repoDetails) {
      return false;
    }
    this.repoDetails = repoDetails;
    return true;
  }

  async analyzeRepository(): Promise<RepoAnalysisResult | null> {
    if (!this.repoDetails) {
      throw new Error("Repository not set. Call setRepo first.");
    }

    try {
      // Fetch repository information
      const { data: repoData } = await this.octokit.repos.get({
        owner: this.repoDetails.owner,
        repo: this.repoDetails.repo,
      });

      // Get commits
      const commits = await this.getCommits();
      
      // Get files
      const files = await this.getFiles();
      
      // Process file changes to identify most changed files
      const fileChanges = await this.analyzeFileChanges(commits);
      
      // Identify critical code paths
      const criticalPaths = this.identifyCriticalPaths(fileChanges);
      
      // Generate architectural overview
      const architecture = await this.generateArchitecture(files, fileChanges);
      
      return {
        repoName: repoData.name,
        repoUrl: repoData.html_url,
        totalFiles: files.length,
        totalCommits: commits.length,
        contributors: new Set(commits.map(commit => commit.author?.login || "unknown")).size,
        mostChangedFiles: fileChanges.slice(0, 10), // Top 10 most changed files
        criticalPaths,
        architecture,
      };
    } catch (error) {
      console.error("Error analyzing repository:", error);
      return null;
    }
  }

  private async getCommits(maxCommits = 100): Promise<any[]> {
    if (!this.repoDetails) return [];

    try {
      const { data: commits } = await this.octokit.repos.listCommits({
        owner: this.repoDetails.owner,
        repo: this.repoDetails.repo,
        per_page: maxCommits,
      });
      
      return commits;
    } catch (error) {
      console.error("Error fetching commits:", error);
      return [];
    }
  }

  private async getFiles(path = ''): Promise<any[]> {
    if (!this.repoDetails) return [];

    try {
      const { data: contents } = await this.octokit.repos.getContent({
        owner: this.repoDetails.owner,
        repo: this.repoDetails.repo,
        path,
      });
      
      let files: any[] = [];
      
      // Handle array response (directory) or file response
      if (Array.isArray(contents)) {
        for (const item of contents) {
          if (item.type === 'file') {
            files.push(item);
          } else if (item.type === 'dir') {
            // Recursively get files in subdirectories
            const subFiles = await this.getFiles(item.path);
            files = files.concat(subFiles);
          }
        }
      } else if (contents.type === 'file') {
        files.push(contents);
      }
      
      return files;
    } catch (error) {
      console.error(`Error fetching files for path ${path}:`, error);
      return [];
    }
  }

  private async analyzeFileChanges(commits: any[]): Promise<FileWithCommits[]> {
    if (!this.repoDetails) return [];
    
    const fileCommits: Record<string, {
      count: number,
      contributors: Set<string>,
      lastModified: string
    }> = {};
    
    // Process each commit to track file changes
    for (const commit of commits) {
      try {
        // Get details of this specific commit
        const { data: commitDetails } = await this.octokit.repos.getCommit({
          owner: this.repoDetails.owner,
          repo: this.repoDetails.repo,
          ref: commit.sha,
        });
        
        // Track changes for each file
        for (const file of commitDetails.files || []) {
          // Skip deleted files and non-code files
          if (file.status === 'removed' || !this.isCodeFile(file.filename)) {
            continue;
          }
          
          if (!fileCommits[file.filename]) {
            fileCommits[file.filename] = {
              count: 0,
              contributors: new Set<string>(),
              lastModified: commit.commit.author.date
            };
          }
          
          fileCommits[file.filename].count += 1;
          fileCommits[file.filename].contributors.add(commit.author?.login || commit.commit.author.name);
          
          // Update last modified if this commit is more recent
          if (new Date(commit.commit.author.date) > new Date(fileCommits[file.filename].lastModified)) {
            fileCommits[file.filename].lastModified = commit.commit.author.date;
          }
        }
      } catch (error) {
        console.error(`Error processing commit ${commit.sha}:`, error);
        // Continue with other commits
      }
    }
    
    // Convert to array and sort by commit count
    const filesArray: FileWithCommits[] = Object.entries(fileCommits).map(([path, data]) => {
      const contributorsArray = Array.from(data.contributors);
      // Calculate impact based on commit frequency and contributor count
      const impact = Math.min(100, Math.round((data.count * 0.7 + contributorsArray.length * 0.3) * 10));
      
      return {
        path,
        totalCommits: data.count,
        contributors: contributorsArray,
        lastModified: data.lastModified,
        impact
      };
    });
    
    // Sort by commit count (descending)
    return filesArray.sort((a, b) => b.totalCommits - a.totalCommits);
  }

  private identifyCriticalPaths(filesWithChanges: FileWithCommits[]): CodePathAnalysis[] {
    // Group files by directories/modules
    const pathGroups: Record<string, {
      files: string[],
      totalCommits: number,
      importance: number
    }> = {};
    
    // Group files that are commonly changed together
    for (const file of filesWithChanges) {
      // Extract module or component name
      const pathParts = file.path.split('/');
      let moduleName = '';
      
      if (file.path.includes('/src/') || file.path.includes('/app/')) {
        // Extract module name from common patterns
        // Example: src/components/Button.tsx -> Components/UI
        // Example: src/api/auth.ts -> Auth API
        
        // Look for patterns like /components/, /pages/, /api/, /hooks/
        const modulePatterns = ['components', 'pages', 'api', 'hooks', 'utils', 'lib', 'services', 'models', 'store', 'context'];
        
        for (const pattern of modulePatterns) {
          const patternIndex = pathParts.indexOf(pattern);
          if (patternIndex !== -1 && patternIndex < pathParts.length - 1) {
            const nextPath = pathParts[patternIndex + 1];
            if (nextPath.includes('.')) {
              // It's a file directly in this module
              moduleName = this.humanizeString(`${pattern}`);
            } else {
              // It's a subdirectory
              moduleName = this.humanizeString(`${nextPath} ${pattern}`);
            }
            break;
          }
        }
        
        if (!moduleName) {
          // Fallback to src/first-directory
          const srcIndex = pathParts.indexOf('src');
          if (srcIndex !== -1 && srcIndex < pathParts.length - 1) {
            moduleName = this.humanizeString(pathParts[srcIndex + 1]);
          }
        }
      }
      
      // If still no module name, use filename extension type
      if (!moduleName) {
        const ext = file.path.split('.').pop() || '';
        if (['ts', 'js', 'tsx', 'jsx'].includes(ext)) {
          const isUI = /component|page|view|screen/i.test(file.path);
          moduleName = isUI ? 'UI Components' : 'JavaScript Modules';
        } else if (['css', 'scss', 'less', 'styles'].some(style => file.path.includes(style))) {
          moduleName = 'Styling';
        } else if (['json', 'yml', 'yaml', 'config'].some(config => file.path.includes(config))) {
          moduleName = 'Configuration';
        } else {
          moduleName = 'Other Files';
        }
      }
      
      // Initialize group if not exists
      if (!pathGroups[moduleName]) {
        pathGroups[moduleName] = {
          files: [],
          totalCommits: 0,
          importance: 0
        };
      }
      
      // Add file to group and update stats
      pathGroups[moduleName].files.push(file.path);
      pathGroups[moduleName].totalCommits += file.totalCommits;
    }
    
    // Calculate importance based on commit frequency
    const totalCommits = Object.values(pathGroups).reduce((sum, group) => sum + group.totalCommits, 0);
    
    Object.values(pathGroups).forEach(group => {
      group.importance = Math.min(100, Math.round((group.totalCommits / totalCommits) * 100));
    });
    
    // Convert to array and sort by importance
    const criticalPaths = Object.entries(pathGroups).map(([name, data]) => ({
      name,
      files: data.files.slice(0, 5), // Top 5 files per path
      description: this.generatePathDescription(name, data.files),
      importance: data.importance,
      commits: data.totalCommits
    }));
    
    // Sort by importance (descending)
    return criticalPaths
      .sort((a, b) => b.importance - a.importance)
      .slice(0, 5); // Return top 5 critical paths
  }

  private async generateArchitecture(files: any[], fileChanges: FileWithCommits[]): Promise<ArchComponent[]> {
    // Group files by module/component and analyze relationships
    const components: ArchComponent[] = [];
    const processedPaths = new Set<string>();
    
    // Identify main components based on directory structure
    const mainFolders = this.identifyMainFolders(files);
    
    for (const folder of mainFolders) {
      const folderFiles = files.filter(file => 
        file.path.startsWith(folder) && this.isCodeFile(file.path)
      );
      
      if (folderFiles.length === 0) continue;
      
      // Get name from folder path
      const name = this.getComponentNameFromPath(folder);
      
      // Get relevant files for this component
      const componentFiles = folderFiles.map(file => file.path);
      
      // Mark these paths as processed
      componentFiles.forEach(path => processedPaths.add(path));
      
      // Identify dependencies between components
      const dependencies = await this.identifyDependencies(folderFiles, mainFolders);
      
      components.push({
        name,
        description: this.generateComponentDescription(name, folderFiles),
        files: componentFiles.slice(0, 7), // Limit to 7 files for display
        dependencies
      });
    }
    
    // Add any important files not in main components
    const remainingImportantFiles = fileChanges
      .filter(file => !processedPaths.has(file.path) && file.impact > 70)
      .slice(0, 5);
    
    if (remainingImportantFiles.length > 0) {
      components.push({
        name: "Other Critical Files",
        description: "These important files don't fit into the main architectural components but have high impact.",
        files: remainingImportantFiles.map(file => file.path),
        dependencies: []
      });
    }
    
    return components;
  }

  private identifyMainFolders(files: any[]): string[] {
    const pathCounts: Record<string, number> = {};
    
    // Count files in each directory
    for (const file of files) {
      if (!this.isCodeFile(file.path)) continue;
      
      const pathParts = file.path.split('/');
      // Skip the file name
      pathParts.pop();
      
      // Check for src/ or similar structure
      const srcIndex = pathParts.indexOf('src');
      const appIndex = pathParts.indexOf('app');
      
      if (srcIndex !== -1 || appIndex !== -1) {
        const startIndex = srcIndex !== -1 ? srcIndex : appIndex;
        
        // We want to identify main modules like src/components, src/pages, etc.
        if (pathParts.length >= startIndex + 2) {
          const mainFolder = pathParts.slice(0, startIndex + 2).join('/');
          pathCounts[mainFolder] = (pathCounts[mainFolder] || 0) + 1;
        }
      }
    }
    
    // Sort by file count and take top folders
    return Object.entries(pathCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([path]) => path);
  }

  private async identifyDependencies(componentFiles: any[], allFolders: string[]): Promise<string[]> {
    // In a real implementation, we would analyze imports in files to identify dependencies
    // For this simplified version, we'll generate likely dependencies based on naming
    
    const componentName = this.getComponentNameFromPath(componentFiles[0]?.path || '');
    const dependencies: string[] = [];
    
    // Look for common dependency patterns
    if (/component|ui/i.test(componentName)) {
      // UI components often depend on utils or styles
      dependencies.push('Utilities');
    }
    
    if (/page|screen|view/i.test(componentName)) {
      // Pages often depend on components and data services
      dependencies.push('Components');
      dependencies.push('Data Services');
    }
    
    if (/api|service|http/i.test(componentName)) {
      // API services often depend on models
      dependencies.push('Models');
    }
    
    if (/store|context|state/i.test(componentName)) {
      // State management often depends on actions and services
      dependencies.push('API Services');
    }
    
    // Return unique dependencies
    return Array.from(new Set(dependencies));
  }

  private isCodeFile(path: string): boolean {
    // Check if the file is likely a code file we want to analyze
    const ext = path.split('.').pop()?.toLowerCase() || '';
    const codeExtensions = ['js', 'jsx', 'ts', 'tsx', 'vue', 'svelte', 'php', 'rb', 'py', 'java', 'go', 'c', 'cpp', 'cs'];
    const configFiles = ['package.json', 'tsconfig.json', '.babelrc', 'webpack.config.js'];
    
    // Skip node_modules, dist, and build directories
    if (/node_modules|dist|build|\.git/i.test(path)) {
      return false;
    }
    
    return codeExtensions.includes(ext) || configFiles.some(file => path.endsWith(file));
  }

  private getComponentNameFromPath(path: string): string {
    const pathParts = path.split('/');
    // Skip file name if present
    if (pathParts[pathParts.length - 1].includes('.')) {
      pathParts.pop();
    }
    
    // Find src or app in path
    const srcIndex = pathParts.indexOf('src');
    const appIndex = pathParts.indexOf('app');
    
    if (srcIndex !== -1 && srcIndex + 1 < pathParts.length) {
      return this.humanizeString(pathParts[srcIndex + 1]);
    }
    
    if (appIndex !== -1 && appIndex + 1 < pathParts.length) {
      return this.humanizeString(pathParts[appIndex + 1]);
    }
    
    // Fallback to last directory name
    return this.humanizeString(pathParts[pathParts.length - 1]);
  }

  private humanizeString(str: string): string {
    // Convert kebab/snake case to Title Case
    return str
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase())
      .trim();
  }

  private generatePathDescription(name: string, files: string[]): string {
    // Generate description for a critical path based on its name and files
    const fileTypes = files.map(file => file.split('.').pop()).filter(Boolean);
    const uniqueTypes = Array.from(new Set(fileTypes));
    
    const filePatterns = files.map(file => {
      if (file.includes('test')) return 'test';
      if (file.includes('component')) return 'component';
      if (file.includes('service')) return 'service';
      if (file.includes('controller')) return 'controller';
      if (file.includes('model')) return 'model';
      if (file.includes('util')) return 'utility';
      return '';
    }).filter(Boolean);
    
    const uniquePatterns = Array.from(new Set(filePatterns));
    
    if (/components?/i.test(name)) {
      return `UI components that render the ${name} section of the application. ${uniquePatterns.length > 0 ? `Includes ${uniquePatterns.join(', ')} files.` : ''}`;
    }
    
    if (/api|service/i.test(name)) {
      return `Handles external API communication and data processing for ${name.toLowerCase()} functionality.`;
    }
    
    if (/page|screen|view/i.test(name)) {
      return `Main pages or views that users interact with, includes routing and layout logic.`;
    }
    
    if (/util|helper/i.test(name)) {
      return `Utility functions and helper methods used throughout the application.`;
    }
    
    if (/store|state|context/i.test(name)) {
      return `State management logic that handles application data flow and state.`;
    }
    
    if (/model|type|interface/i.test(name)) {
      return `Data models and type definitions that structure the application's data.`;
    }
    
    // Generic fallback
    return `Core functionality related to ${name.toLowerCase()}. Includes ${uniqueTypes.join(', ')} files that handle important business logic.`;
  }

  private generateComponentDescription(name: string, files: any[]): string {
    // Generate description for an architecture component
    const fileCount = files.length;
    const extensions = files.map(file => file.path.split('.').pop()).filter(Boolean);
    const uniqueExts = Array.from(new Set(extensions));
    
    // Check for specific architecture patterns
    if (/component/i.test(name)) {
      return `A collection of ${fileCount} UI components that can be reused throughout the application.`;
    }
    
    if (/api|service/i.test(name)) {
      return `Handles all external API communication with ${fileCount} service files that manage data fetching and processing.`;
    }
    
    if (/page|screen|view/i.test(name)) {
      return `Main application views and pages that users interact with, built with ${uniqueExts.join(', ')} files.`;
    }
    
    if (/util|helper/i.test(name)) {
      return `Utility functions and helpers that provide common functionality across the application.`;
    }
    
    if (/store|state|context/i.test(name)) {
      return `State management implementation that centralizes application data and business logic.`;
    }
    
    // Generic fallback
    return `A core part of the application architecture with ${fileCount} files that handle ${name.toLowerCase()} functionality.`;
  }
}

