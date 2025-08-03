import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEditor } from "@/hooks/use-editor";
import { Calendar, Share, Ticket, Image, Video } from "lucide-react";
import type { Template } from "@shared/schema";

const categories = [
  { id: "conference", name: "Event Announcements", icon: Calendar },
  { id: "social", name: "Social Media Posts", icon: Share },
  { id: "ticket", name: "Tickets & Passes", icon: Ticket },
  { id: "story", name: "Instagram Stories", icon: Image },
  { id: "cover", name: "Facebook Covers", icon: Video },
];

export default function TemplateGallery() {
  const [selectedCategory, setSelectedCategory] = useState("conference");
  const { createDesignFromTemplate } = useEditor();

  const { data: templates, isLoading } = useQuery<Template[]>({
    queryKey: ["/api/templates", selectedCategory],
    queryFn: async () => {
      const res = await fetch(`/api/templates?category=${selectedCategory}`);
      return res.json();
    },
  });

  const handleTemplateSelect = (template: Template) => {
    createDesignFromTemplate(template);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Template Categories */}
      <div className="p-6 border-b border-slate-200">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Templates</h2>
        <div className="space-y-2">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "ghost"}
                className="w-full justify-start"
                onClick={() => setSelectedCategory(category.id)}
              >
                <Icon className="h-4 w-4 mr-2" />
                {category.name}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Template Gallery */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-2 gap-4">
          {templates?.map((template) => (
            <Card
              key={template.id}
              className="group cursor-pointer overflow-hidden hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
              onClick={() => handleTemplateSelect(template)}
            >
              <div className="aspect-square bg-gradient-to-br from-blue-500 to-purple-600 p-4 flex flex-col justify-between text-white relative overflow-hidden">
                {/* Render template preview based on elements */}
                {(template.elements as any[])?.map((element: any, index: number) => {
                  if (element.type === "background") {
                    return (
                      <div
                        key={index}
                        className="absolute inset-0"
                        style={{
                          background: element.style?.background || "linear-gradient(135deg, #3B82F6, #8B5CF6)"
                        }}
                      />
                    );
                  }
                  
                  if (element.type === "text") {
                    return (
                      <div
                        key={index}
                        className="absolute"
                        style={{
                          left: `${((element.position?.x || 0) / 400) * 100}%`,
                          top: `${((element.position?.y || 0) / 400) * 100}%`,
                          fontSize: `${(element.style?.fontSize || 16) * 0.5}px`,
                          color: element.style?.color || "#FFFFFF",
                          fontWeight: element.style?.fontWeight || "normal",
                          opacity: element.style?.opacity || 1,
                        }}
                      >
                        {element.content}
                      </div>
                    );
                  }
                  
                  return null;
                })}
              </div>
              <div className="p-2">
                <div className="text-xs font-medium text-slate-900">{template.name}</div>
                <div className="text-xs text-slate-500">
                  {(template.dimensions as any)?.width}x{(template.dimensions as any)?.height}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
