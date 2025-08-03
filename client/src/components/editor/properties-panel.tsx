import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Eye, Type, Square } from "lucide-react";
import { useEditor } from "@/hooks/use-editor";
import type { Design } from "@shared/schema";

interface PropertiesPanelProps {
  selectedElement: any;
  design: Design | null;
}

export default function PropertiesPanel({ selectedElement, design }: PropertiesPanelProps) {
  const { updateElement } = useEditor();
  const [elementProperties, setElementProperties] = useState<any>({});

  useEffect(() => {
    if (selectedElement) {
      setElementProperties(selectedElement);
    }
  }, [selectedElement]);

  const handlePropertyChange = (property: string, value: any) => {
    const updated = { ...elementProperties };
    
    if (property.includes('.')) {
      const [parent, child] = property.split('.');
      if (!updated[parent]) updated[parent] = {};
      updated[parent][child] = value;
    } else {
      updated[property] = value;
    }

    setElementProperties(updated);
    
    if (selectedElement && typeof selectedElement.index === 'number') {
      updateElement(selectedElement.index, updated);
    }
  };

  const renderElementProperties = () => {
    if (!selectedElement) {
      return (
        <div className="text-center py-8">
          <p className="text-sm text-slate-500">Select an element to edit properties</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {selectedElement.type === "text" && (
          <>
            <div>
              <Label className="text-xs font-medium text-slate-700">Content</Label>
              <Textarea
                value={elementProperties.content || ""}
                onChange={(e) => handlePropertyChange("content", e.target.value)}
                className="mt-1"
                rows={3}
              />
            </div>
            
            <div>
              <Label className="text-xs font-medium text-slate-700">Font Family</Label>
              <Select
                value={elementProperties.style?.fontFamily || "Inter"}
                onValueChange={(value) => handlePropertyChange("style.fontFamily", value)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Inter">Inter</SelectItem>
                  <SelectItem value="Helvetica">Helvetica</SelectItem>
                  <SelectItem value="Roboto">Roboto</SelectItem>
                  <SelectItem value="Playfair Display">Playfair Display</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs font-medium text-slate-700">Size</Label>
                <Input
                  type="number"
                  value={elementProperties.style?.fontSize || 24}
                  onChange={(e) => handlePropertyChange("style.fontSize", parseInt(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-medium text-slate-700">Weight</Label>
                <Select
                  value={elementProperties.style?.fontWeight || "normal"}
                  onValueChange={(value) => handlePropertyChange("style.fontWeight", value)}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="bold">Bold</SelectItem>
                    <SelectItem value="600">Semi Bold</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-700">Color</Label>
              <div className="flex items-center space-x-2 mt-1">
                <div
                  className="w-8 h-8 border border-slate-200 rounded-lg"
                  style={{ backgroundColor: elementProperties.style?.color || "#000000" }}
                />
                <Input
                  type="text"
                  value={elementProperties.style?.color || "#000000"}
                  onChange={(e) => handlePropertyChange("style.color", e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
          </>
        )}

        {selectedElement.type === "shape" && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label className="text-xs font-medium text-slate-700">Width</Label>
                <Input
                  type="number"
                  value={elementProperties.dimensions?.width || 100}
                  onChange={(e) => handlePropertyChange("dimensions.width", parseInt(e.target.value))}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-medium text-slate-700">Height</Label>
                <Input
                  type="number"
                  value={elementProperties.dimensions?.height || 100}
                  onChange={(e) => handlePropertyChange("dimensions.height", parseInt(e.target.value))}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-700">Fill Color</Label>
              <div className="flex items-center space-x-2 mt-1">
                <div
                  className="w-8 h-8 border border-slate-200 rounded-lg"
                  style={{ backgroundColor: elementProperties.style?.fill || "#3B82F6" }}
                />
                <Input
                  type="text"
                  value={elementProperties.style?.fill || "#3B82F6"}
                  onChange={(e) => handlePropertyChange("style.fill", e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
          </>
        )}

        <Separator />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs font-medium text-slate-700">X Position</Label>
            <Input
              type="number"
              value={elementProperties.position?.x || 0}
              onChange={(e) => handlePropertyChange("position.x", parseInt(e.target.value))}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-700">Y Position</Label>
            <Input
              type="number"
              value={elementProperties.position?.y || 0}
              onChange={(e) => handlePropertyChange("position.y", parseInt(e.target.value))}
              className="mt-1"
            />
          </div>
        </div>
      </div>
    );
  };

  // Mock layers data
  const layers = [
    { id: "title", name: "Event Title", type: "text", visible: true },
    { id: "date", name: "Event Date", type: "text", visible: true },
    { id: "bg", name: "Background", type: "background", visible: true },
  ];

  // Mock comments data
  const comments = [
    {
      id: "1",
      user: { name: "Sarah", avatar: "https://images.unsplash.com/photo-1494790108755-2616b6b12bcc?w=40&h=40&fit=crop&crop=face" },
      content: "Can we make the title larger? It needs more impact.",
      createdAt: "2m ago"
    }
  ];

  return (
    <div className="w-80 bg-white border-l border-slate-200 p-4 overflow-y-auto">
      <div className="space-y-6">
        {/* Selected Element Properties */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Properties</h3>
          {renderElementProperties()}
        </div>

        <Separator />

        {/* Layers Panel */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Layers</h3>
          <div className="space-y-1">
            {layers.map((layer) => (
              <div
                key={layer.id}
                className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg"
              >
                <div className="flex items-center space-x-2">
                  {layer.type === "text" && <Type className="h-3 w-3 text-slate-400" />}
                  {layer.type === "background" && <Square className="h-3 w-3 text-slate-400" />}
                  <span className="text-sm text-slate-900">{layer.name}</span>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <Eye className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        {/* Team Comments */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Comments</h3>
          <div className="space-y-3">
            {comments.map((comment) => (
              <Card key={comment.id} className="p-3 bg-slate-50">
                <div className="flex items-center space-x-2 mb-1">
                  <Avatar className="w-5 h-5">
                    <AvatarImage src={comment.user.avatar} />
                    <AvatarFallback>{comment.user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs font-medium text-slate-900">
                    {comment.user.name}
                  </span>
                  <span className="text-xs text-slate-500">{comment.createdAt}</span>
                </div>
                <p className="text-xs text-slate-700">{comment.content}</p>
              </Card>
            ))}

            <div className="flex space-x-2">
              <Avatar className="w-6 h-6">
                <AvatarFallback>Y</AvatarFallback>
              </Avatar>
              <Input
                type="text"
                placeholder="Add a comment..."
                className="flex-1 text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
