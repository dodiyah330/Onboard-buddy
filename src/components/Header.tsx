
import React from 'react';
import { Code, FileCode, Github } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Header = () => {
  return (
    <header className="flex items-center justify-between py-4 px-6 border-b border-gray-800">
      <div className="flex items-center space-x-2">
        <Code className="h-6 w-6 text-primary" />
        <h1 className="text-xl font-bold">Onboarding Buddy</h1>
      </div>
      
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" className="flex items-center space-x-2">
          <FileCode className="h-4 w-4" />
          <span>Documentation</span>
        </Button>
        
        <Button variant="outline" size="sm" className="flex items-center space-x-2">
          <Github className="h-4 w-4" />
          <span>View Source</span>
        </Button>
      </div>
    </header>
  );
};

export default Header;
