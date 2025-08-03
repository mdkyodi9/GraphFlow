import { useRef, useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useWebSocket } from "@/hooks/use-websocket";
import { useEditor } from "@/hooks/use-editor";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Design } from "@shared/schema";

interface DesignCanvasProps {
  design: Design | null;
}

export default function DesignCanvas({ design }: DesignCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggedElement, setDraggedElement] = useState<any>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const { selectElement, updateElement, selectedElement } = useEditor();
  
  // WebSocket for real-time collaboration
  const { sendMessage } = useWebSocket(design?.id || null);

  const updateDesignMutation = useMutation({
    mutationFn: async ({ designId, updates }: { designId: string; updates: Partial<Design> }) => {
      await apiRequest("PUT", `/api/designs/${designId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/designs"] });
    },
  });

  const handleElementClick = (element: any, index: number) => {
    selectElement({ ...element, index });
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    // Only clear selection if clicking on empty canvas
    if (e.target === e.currentTarget) {
      selectElement(null);
    }
  };

  const handleElementDragStart = (e: React.MouseEvent, element: any, index: number) => {
    e.preventDefault();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      setDraggedElement({ ...element, index });
      setDragOffset({
        x: e.clientX - rect.left - (element.position?.x || 0),
        y: e.clientY - rect.top - (element.position?.y || 0),
      });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggedElement || !canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const newPosition = {
      x: e.clientX - rect.left - dragOffset.x,
      y: e.clientY - rect.top - dragOffset.y,
    };

    const updatedElement = {
      ...draggedElement,
      position: newPosition,
    };

    updateElement(draggedElement.index, updatedElement);
    
    // Send real-time update
    sendMessage({
      type: "design-update",
      elementIndex: draggedElement.index,
      element: updatedElement,
    });
  };

  const handleMouseUp = () => {
    if (draggedElement && design) {
      updateDesignMutation.mutate({
        designId: design.id,
        updates: { elements: design.elements },
      });
    }
    setDraggedElement(null);
  };

  const handleDropOnCanvas = (e: React.DragEvent) => {
    e.preventDefault();
    if (!design || !canvasRef.current) return;

    const elementType = e.dataTransfer.getData("text/plain");
    const rect = canvasRef.current.getBoundingClientRect();
    
    // Convert screen coordinates to canvas coordinates (accounting for scale)
    const canvasX = (e.clientX - rect.left) * 2.7;
    const canvasY = (e.clientY - rect.top) * 2.7;
    
    let newElement: any;
    
    switch (elementType) {
      case "Text":
        newElement = {
          type: "text",
          content: "New Text",
          position: { x: canvasX, y: canvasY },
          style: {
            fontSize: 48,
            color: "#000000",
            fontWeight: "normal",
          },
        };
        break;
      case "Image":
        newElement = {
          type: "image",
          src: "",
          position: { x: canvasX, y: canvasY },
          dimensions: { width: 200, height: 200 },
        };
        break;
      case "Shape":
        newElement = {
          type: "shape",
          shape: "rectangle",
          position: { x: canvasX, y: canvasY },
          dimensions: { width: 200, height: 200 },
          style: {
            fill: "#3B82F6",
            stroke: "none",
          },
        };
        break;
      default:
        return;
    }

    const updatedElements = [...(design.elements as any[]), newElement];
    updateDesignMutation.mutate({
      designId: design.id,
      updates: { elements: updatedElements },
    });
    
    sendMessage({
      type: "design-update",
      elementIndex: updatedElements.length - 1,
      element: newElement,
    });
  };

  if (!design) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="text-center">
          <h3 className="text-lg font-medium text-slate-900 mb-2">No Design Selected</h3>
          <p className="text-slate-600">Select a template or create a new design to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <div
        className="bg-white shadow-lg rounded-lg overflow-hidden relative"
        style={{
          width: `${(design.dimensions as any)?.width / 2.7 || 400}px`,
          height: `${(design.dimensions as any)?.height / 2.7 || 400}px`,
        }}
      >
        <div
          ref={canvasRef}
          className="w-full h-full relative cursor-default"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,0,0,.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,0,0,.1) 1px, transparent 1px)
            `,
            backgroundSize: "20px 20px",
          }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onDrop={handleDropOnCanvas}
          onDragOver={(e) => e.preventDefault()}
          onClick={handleCanvasClick}
        >
          {/* Render design elements */}
          {(design.elements as any[])?.map((element, index) => {
            if (element.type === "background") {
              return (
                <div
                  key={index}
                  className="absolute inset-0"
                  style={{
                    background: element.style?.background || "#FFFFFF",
                  }}
                />
              );
            }

            if (element.type === "text") {
              const isSelected = selectedElement?.index === index;
              return (
                <div
                  key={index}
                  className={`absolute cursor-move select-none ${isSelected ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}`}
                  style={{
                    left: `${(element.position?.x || 0) / 2.7}px`,
                    top: `${(element.position?.y || 0) / 2.7}px`,
                    fontSize: `${(element.style?.fontSize || 16) / 2.7}px`,
                    color: element.style?.color || "#000000",
                    fontWeight: element.style?.fontWeight || "normal",
                    opacity: element.style?.opacity || 1,
                    padding: isSelected ? '2px' : '0px',
                    margin: isSelected ? '-2px' : '0px',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleElementClick(element, index);
                  }}
                  onMouseDown={(e) => handleElementDragStart(e, element, index)}
                >
                  {element.content}
                </div>
              );
            }

            if (element.type === "image") {
              const isSelected = selectedElement?.index === index;
              return (
                <div
                  key={index}
                  className={`absolute cursor-move border border-dashed ${isSelected ? 'border-blue-500 ring-2 ring-blue-500 ring-opacity-30' : 'border-slate-300'}`}
                  style={{
                    left: `${(element.position?.x || 0) / 2.7}px`,
                    top: `${(element.position?.y || 0) / 2.7}px`,
                    width: `${(element.dimensions?.width || 100) / 2.7}px`,
                    height: `${(element.dimensions?.height || 100) / 2.7}px`,
                    background: "#F1F5F9",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleElementClick(element, index);
                  }}
                  onMouseDown={(e) => handleElementDragStart(e, element, index)}
                >
                  <div className="flex items-center justify-center h-full text-xs text-slate-500">
                    Image
                  </div>
                </div>
              );
            }

            if (element.type === "shape") {
              const isSelected = selectedElement?.index === index;
              return (
                <div
                  key={index}
                  className={`absolute cursor-move ${isSelected ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}`}
                  style={{
                    left: `${(element.position?.x || 0) / 2.7}px`,
                    top: `${(element.position?.y || 0) / 2.7}px`,
                    width: `${(element.dimensions?.width || 100) / 2.7}px`,
                    height: `${(element.dimensions?.height || 100) / 2.7}px`,
                    background: element.style?.fill || "#3B82F6",
                    border: element.style?.stroke || "none",
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleElementClick(element, index);
                  }}
                  onMouseDown={(e) => handleElementDragStart(e, element, index)}
                />
              );
            }

            return null;
          })}

          {/* Live editing indicators */}
          <div className="absolute top-2 right-2 flex space-x-1">
            <div className="w-6 h-6 bg-white rounded-full border-2 border-blue-400 flex items-center justify-center">
              <div className="w-2 h-2 bg-blue-400 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
