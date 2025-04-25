
import React, { useState } from 'react';
import Header from '@/components/Header';
import RepoConnector from '@/components/RepoConnector';
import AnalysisVisualizer from '@/components/AnalysisVisualizer';

const Index = () => {
  const [repoUrl, setRepoUrl] = useState<string | null>(null);
  
  const handleConnect = (url: string) => {
    setRepoUrl(url);
  };
  
  const handleBack = () => {
    setRepoUrl(null);
  };
  
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="container py-8 flex-grow">
        {!repoUrl ? (
          <div className="py-8 md:py-16">
            <h1 className="text-4xl font-bold text-center mb-4">
              Onboarding Buddy
            </h1>
            <p className="text-lg text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
              Understand unfamiliar codebases quickly with AI-powered analysis that identifies key code paths, 
              architecture, and critical components.
            </p>
            
            <RepoConnector onConnect={handleConnect} />
          </div>
        ) : (
          <div className="py-4">
            <AnalysisVisualizer repoUrl={repoUrl} onBack={handleBack} />
          </div>
        )}
      </div>
      
      <footer className="py-6 border-t border-gray-800">
        <div className="container">
          <p className="text-sm text-center text-muted-foreground">
            Onboarding Buddy • Made for developers joining new projects
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
