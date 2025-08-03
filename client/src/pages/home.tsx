import { useState } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import TemplateGallery from "@/components/editor/template-gallery";
import DesignCanvas from "@/components/editor/design-canvas";
import DesignTools from "@/components/editor/design-tools";
import PropertiesPanel from "@/components/editor/properties-panel";
import CollaborationPanel from "@/components/editor/collaboration-panel";
import ExportModal from "@/components/ui/export-modal";
import { useEditor } from "@/hooks/use-editor";
import { Plus, Share, Download, Undo, Redo, UserCircle, WandSparkles } from "lucide-react";

export default function Home() {
  const { id: designId } = useParams();
  const [showExportModal, setShowExportModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"templates" | "designs" | "team">("templates");
  
  const { 
    currentDesign, 
    selectedElement, 
    canUndo, 
    canRedo, 
    undo, 
    redo,
    createNewDesign
  } = useEditor(designId);

  // Mock team members data
  const teamMembers = [
    { id: "1", name: "Sarah Johnson", avatar: "https://images.unsplash.com/photo-1494790108755-2616b6b12bcc?w=40&h=40&fit=crop&crop=face" },
    { id: "2", name: "Mike Chen", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face" },
    { id: "3", name: "Alex Rivera", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face" }
  ];

  const handleNewDesign = () => {
    createNewDesign();
  };

  return (
    <div className="h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <WandSparkles className="h-4 w-4 text-white" />
              </div>
              <h1 className="text-xl font-semibold text-slate-900">EventGraphics</h1>
            </div>
            <nav className="hidden md:flex space-x-1">
              <Button
                variant={activeTab === "templates" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("templates")}
              >
                Templates
              </Button>
              <Button
                variant={activeTab === "designs" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("designs")}
              >
                My Designs
              </Button>
              <Button
                variant={activeTab === "team" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("team")}
              >
                Team
              </Button>
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Team collaboration indicators */}
            <div className="flex items-center space-x-2">
              <div className="flex -space-x-2">
                {teamMembers.slice(0, 2).map((member) => (
                  <Avatar key={member.id} className="w-8 h-8 border-2 border-white">
                    <AvatarImage src={member.avatar} alt={member.name} />
                    <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                ))}
                <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-xs font-medium text-slate-600">
                  +{teamMembers.length - 2}
                </div>
              </div>
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Live collaboration active" />
            </div>
            
            <Button onClick={handleNewDesign}>
              <Plus className="h-4 w-4 mr-2" />
              New Design
            </Button>
            
            <Button variant="ghost" size="icon">
              <UserCircle className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-80 bg-white border-r border-slate-200 flex flex-col">
          {activeTab === "templates" && <TemplateGallery />}
          {activeTab === "team" && <CollaborationPanel />}
        </aside>

        {/* Main Editor */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Editor Toolbar */}
          <div className="bg-white border-b border-slate-200 px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={undo}
                    disabled={!canUndo}
                  >
                    <Undo className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={redo}
                    disabled={!canRedo}
                  >
                    <Redo className="h-4 w-4" />
                  </Button>
                </div>
                <div className="w-px h-6 bg-slate-200" />
                <select className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white">
                  <option>Instagram Post (1080x1080)</option>
                  <option>Instagram Story (1080x1920)</option>
                  <option>Facebook Cover (1920x1080)</option>
                  <option>LinkedIn Post (1200x627)</option>
                </select>
              </div>

              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 text-sm text-slate-600">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span>2 people editing</span>
                </div>
                
                <Button variant="outline">
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </Button>
                <Button onClick={() => setShowExportModal(true)}>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
              </div>
            </div>
          </div>

          <div className="flex-1 flex overflow-hidden">
            {/* Design Tools Panel */}
            <DesignTools />

            {/* Canvas Area */}
            <div className="flex-1 bg-slate-100 p-8 overflow-auto">
              <DesignCanvas design={currentDesign || null} />
            </div>

            {/* Properties Panel */}
            <PropertiesPanel 
              selectedElement={selectedElement}
              design={currentDesign || null}
            />
          </div>
        </main>
      </div>

      <ExportModal 
        open={showExportModal}
        onOpenChange={setShowExportModal}
        design={currentDesign || null}
      />
    </div>
  );
}
