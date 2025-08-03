import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Design } from "@shared/schema";

interface ExportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  design: Design | null;
}

const formats = [
  { id: "png", name: "PNG", description: "High quality with transparency" },
  { id: "jpg", name: "JPG", description: "Smaller file size" },
];

const qualities = [
  {
    id: "high",
    name: "High Quality (1080x1080)",
    description: "For posting",
    scale: 1,
  },
  {
    id: "web",
    name: "Web Quality (720x720)",
    description: "For web use",
    scale: 0.67,
  },
];

export default function ExportModal({ open, onOpenChange, design }: ExportModalProps) {
  const [selectedFormat, setSelectedFormat] = useState("png");
  const [selectedQuality, setSelectedQuality] = useState("high");
  const { toast } = useToast();

  const exportMutation = useMutation({
    mutationFn: async ({ designId, format, quality }: { designId: string; format: string; quality: string }) => {
      const response = await apiRequest("POST", `/api/designs/${designId}/export`, {
        format,
        quality,
      });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Export Ready",
        description: "Your design has been exported successfully.",
      });
      // In a real implementation, this would trigger the download
      console.log("Export data:", data);
      onOpenChange(false);
    },
    onError: (error) => {
      toast({
        title: "Export Failed",
        description: "There was an error exporting your design.",
        variant: "destructive",
      });
    },
  });

  const handleExport = () => {
    if (!design) return;
    
    exportMutation.mutate({
      designId: design.id,
      format: selectedFormat,
      quality: selectedQuality,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Export Design</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Format Selection */}
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">Format</label>
            <div className="grid grid-cols-2 gap-2">
              {formats.map((format) => (
                <Card
                  key={format.id}
                  className={`p-3 cursor-pointer transition-colors ${
                    selectedFormat === format.id
                      ? "border-primary bg-blue-50 text-primary"
                      : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                  onClick={() => setSelectedFormat(format.id)}
                >
                  <div className="text-sm font-medium">{format.name}</div>
                  <div className="text-xs mt-1">{format.description}</div>
                </Card>
              ))}
            </div>
          </div>
          
          {/* Quality Selection */}
          <div>
            <label className="text-sm font-medium text-slate-700 block mb-2">Quality</label>
            <div className="space-y-2">
              {qualities.map((quality) => (
                <Card
                  key={quality.id}
                  className={`p-3 cursor-pointer transition-colors ${
                    selectedQuality === quality.id
                      ? "border-primary bg-blue-50 text-primary"
                      : "border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                  onClick={() => setSelectedQuality(quality.id)}
                >
                  <div className="text-sm font-medium">{quality.name}</div>
                  <div className="text-xs mt-1">{quality.description}</div>
                </Card>
              ))}
            </div>
          </div>
          
          {/* Export Preview */}
          {design && (
            <div className="bg-slate-50 p-3 rounded-lg">
              <div className="text-xs text-slate-600 mb-1">Export Preview</div>
              <div className="text-sm font-medium text-slate-900">
                {design.name} • {selectedFormat.toUpperCase()} • {
                  qualities.find(q => q.id === selectedQuality)?.name.split(' ')[0]
                } Quality
              </div>
            </div>
          )}
          
          {/* Actions */}
          <div className="flex space-x-3 pt-2">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button 
              className="flex-1"
              onClick={handleExport}
              disabled={exportMutation.isPending}
            >
              <Download className="h-4 w-4 mr-2" />
              {exportMutation.isPending ? "Exporting..." : "Download"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
