
import React, { useState } from 'react';
import { Github, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

interface RepoConnectorProps {
  onConnect: (repoUrl: string) => void;
}

const RepoConnector: React.FC<RepoConnectorProps> = ({ onConnect }) => {
  const [repoUrl, setRepoUrl] = useState('');
  const [isValid, setIsValid] = useState(true);

  const validateUrl = (url: string) => {
    // Simple GitHub URL validation
    const githubRegex = /^(https?:\/\/)?(www\.)?github\.com\/[\w-]+\/[\w.-]+\/?$/;
    return githubRegex.test(url);
  };

  const handleRepoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setRepoUrl(url);
    
    // Only show validation error if they've entered something
    if (url.trim() !== '') {
      setIsValid(validateUrl(url));
    } else {
      setIsValid(true);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateUrl(repoUrl)) {
      onConnect(repoUrl);
    } else {
      setIsValid(false);
    }
  };

  // Example repos the user can quickly select
  const exampleRepos = [
    {
      name: "react",
      org: "facebook",
      url: "https://github.com/facebook/react"
    },
    {
      name: "vscode",
      org: "microsoft",
      url: "https://github.com/microsoft/vscode"
    },
    {
      name: "next.js",
      org: "vercel",
      url: "https://github.com/vercel/next.js"
    }
  ];

  return (
    <div className="flex flex-col items-center max-w-3xl mx-auto animate-fade-in">
      <h2 className="text-3xl font-bold mb-8 text-center">
        Connect your GitHub repository
      </h2>
      
      <form onSubmit={handleSubmit} className="w-full space-y-4">
        <div className="flex gap-2">
          <div className="relative flex-grow">
            <Github className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
            <Input
              type="text"
              value={repoUrl}
              onChange={handleRepoChange}
              placeholder="https://github.com/username/repository"
              className={`pl-10 ${!isValid ? 'border-destructive' : ''}`}
            />
          </div>
          <Button type="submit" className="connect-button">
            Analyze Repository
          </Button>
        </div>
        
        {!isValid && (
          <p className="text-destructive text-sm">
            Please enter a valid GitHub repository URL
          </p>
        )}
      </form>
      
      <div className="mt-12 w-full">
        <h3 className="text-lg font-medium mb-4">Or try one of these examples:</h3>
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {exampleRepos.map((repo) => (
            <Card key={repo.url} 
                  className="repo-card cursor-pointer border border-gray-800" 
                  onClick={() => onConnect(repo.url)}>
              <CardContent className="p-4 flex items-center space-x-3">
                <Github className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium">{repo.name}</p>
                  <p className="text-sm text-muted-foreground">{repo.org}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RepoConnector;
