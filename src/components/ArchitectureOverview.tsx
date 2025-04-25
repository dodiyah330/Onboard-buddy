
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArchitectureComponent } from '../utils/mockData';

interface ArchitectureOverviewProps {
  components: ArchitectureComponent[];
}

const ArchitectureOverview: React.FC<ArchitectureOverviewProps> = ({ components }) => {
  return (
    <Card className="border-gray-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">Architecture Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative p-4 rounded-md border border-gray-800 bg-secondary/20">
          {/* Simple architecture diagram */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {components.map((component, index) => (
              <Card key={component.name} className="border-dashed border-gray-700 bg-transparent">
                <CardContent className="p-3">
                  <h3 className="text-sm font-medium mb-1">{component.name}</h3>
                  <p className="text-xs text-muted-foreground mb-2">{component.description}</p>
                  <div className="text-xs flex justify-between">
                    <span>{component.files.length} files</span>
                    <span>{component.dependencies.length} dependencies</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Connection lines would typically be SVG paths, simplified for this prototype */}
          <div className="hidden md:block absolute left-1/3 top-1/2 w-1/3 h-0.5 bg-gray-700 z-0"></div>
        </div>
        
        <div className="mt-4 text-sm text-muted-foreground">
          <p>
            This simplified view shows the main architectural components and their relationships.
            In a full analysis, you would see more detailed connections and dependency flows.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default ArchitectureOverview;
