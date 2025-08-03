import { Card } from "@/components/ui/card";
import { Type, Image, Square, Star } from "lucide-react";
import { useEditor } from "@/hooks/use-editor";

const elements = [
  { type: "Text", icon: Type, description: "Add text element" },
  { type: "Image", icon: Image, description: "Add image element" },
  { type: "Shape", icon: Square, description: "Add shape element" },
  { type: "Icon", icon: Star, description: "Add icon element" },
];

const backgrounds = [
  "linear-gradient(135deg, #3B82F6, #8B5CF6)",
  "linear-gradient(90deg, #EC4899, #F97316)",
  "linear-gradient(135deg, #10B981, #14B8A6)",
  "linear-gradient(90deg, #6366F1, #8B5CF6)",
];

const quickTemplates = [
  { name: "Event Announcement", format: "Square format" },
  { name: "Instagram Story", format: "Vertical format" },
];

export default function DesignTools() {
  const { currentDesign, updateElement } = useEditor();

  const handleDragStart = (e: React.DragEvent, elementType: string) => {
    e.dataTransfer.setData("text/plain", elementType);
  };

  const handleBackgroundClick = (background: string) => {
    if (!currentDesign) return;
    
    const elements = currentDesign.elements as any[];
    const backgroundIndex = elements.findIndex(el => el.type === "background");
    
    if (backgroundIndex >= 0) {
      updateElement(backgroundIndex, {
        ...elements[backgroundIndex],
        style: { background }
      });
    }
  };

  const handleQuickTemplateClick = (template: { name: string; format: string }) => {
    if (!currentDesign) return;

    // Add template-specific elements based on the template type
    const elements = currentDesign.elements as any[];
    let newElements = [...elements];

    if (template.name === "Event Announcement") {
      newElements.push({
        type: "text",
        content: "EVENT ANNOUNCEMENT",
        position: { x: 50, y: 50 },
        style: { fontSize: 32, color: "#000000", fontWeight: "700" }
      });
      newElements.push({
        type: "text",
        content: "Join us for an amazing event",
        position: { x: 50, y: 120 },
        style: { fontSize: 18, color: "#666666", fontWeight: "400" }
      });
      newElements.push({
        type: "text",
        content: "Date & Time TBD",
        position: { x: 50, y: 160 },
        style: { fontSize: 16, color: "#888888", fontWeight: "400" }
      });
    } else if (template.name === "Instagram Story") {
      // Change canvas dimensions for story format
      newElements.push({
        type: "text",
        content: "STORY",
        position: { x: 40, y: 100 },
        style: { fontSize: 24, color: "#FFFFFF", fontWeight: "700" }
      });
      newElements.push({
        type: "text",
        content: "Behind the Scenes",
        position: { x: 40, y: 200 },
        style: { fontSize: 28, color: "#FFFFFF", fontWeight: "700" }
      });
      
      // Update background for story
      const bgIndex = newElements.findIndex(el => el.type === "background");
      if (bgIndex >= 0) {
        newElements[bgIndex] = {
          ...newElements[bgIndex],
          style: { background: "linear-gradient(45deg, #ff6b6b, #feca57)" }
        };
      }
    }

    // Update all elements at once
    updateElement(-1, { elements: newElements });
  };

  return (
    <div className="w-64 bg-white border-r border-slate-200 p-4 overflow-y-auto">
      <div className="space-y-6">
        {/* Elements Section */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Elements</h3>
          <div className="grid grid-cols-2 gap-2">
            {elements.map((element) => {
              const Icon = element.icon;
              return (
                <Card
                  key={element.type}
                  className="p-3 cursor-pointer hover:border-primary transition-colors hover:shadow-md"
                  draggable
                  onDragStart={(e) => handleDragStart(e, element.type)}
                >
                  <Icon className="h-5 w-5 text-slate-600 mb-1 mx-auto" />
                  <span className="text-xs text-slate-600 block text-center">
                    {element.type}
                  </span>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Background Section */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Background</h3>
          <div className="grid grid-cols-4 gap-2">
            {backgrounds.map((bg, index) => (
              <button
                key={index}
                className="w-12 h-12 rounded-lg cursor-pointer hover:ring-2 hover:ring-primary transition-all"
                style={{ background: bg }}
                title="Apply background"
                onClick={() => handleBackgroundClick(bg)}
              />
            ))}
          </div>
        </div>

        {/* Templates Section */}
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Quick Templates</h3>
          <div className="space-y-2">
            {quickTemplates.map((template) => (
              <Card
                key={template.name}
                className="p-2 cursor-pointer hover:border-primary transition-colors"
                onClick={() => handleQuickTemplateClick(template)}
              >
                <div className="text-xs font-medium text-slate-900">
                  {template.name}
                </div>
                <div className="text-xs text-slate-500">{template.format}</div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
