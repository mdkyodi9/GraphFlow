import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Design, Template } from "@shared/schema";

export function useEditor(designId?: string) {
  const [, navigate] = useLocation();
  const [selectedElement, setSelectedElement] = useState<any>(null);
  const [history, setHistory] = useState<Design[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Fetch current design
  const { data: currentDesign } = useQuery<Design>({
    queryKey: ["/api/designs", designId],
    enabled: !!designId,
  });

  // Create new design mutation
  const createDesignMutation = useMutation({
    mutationFn: async (designData: any) => {
      const response = await apiRequest("POST", "/api/designs", designData);
      return response.json();
    },
    onSuccess: (design) => {
      navigate(`/design/${design.id}`);
      queryClient.invalidateQueries({ queryKey: ["/api/designs"] });
    },
  });

  // Update design mutation
  const updateDesignMutation = useMutation({
    mutationFn: async ({ designId, updates }: { designId: string; updates: any }) => {
      await apiRequest("PUT", `/api/designs/${designId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/designs"] });
    },
  });

  const createNewDesign = useCallback(() => {
    const newDesign = {
      name: `Untitled Design ${Date.now()}`,
      templateId: null,
      teamId: "default-team", // TODO: Get from user context
      elements: [
        {
          type: "background",
          style: { background: "#FFFFFF" }
        }
      ],
      dimensions: { width: 1080, height: 1080 },
      createdBy: "current-user-id", // TODO: Get from auth context
    };

    createDesignMutation.mutate(newDesign);
  }, [createDesignMutation]);

  const createDesignFromTemplate = useCallback((template: Template) => {
    const newDesign = {
      name: `${template.name} Design`,
      templateId: template.id,
      teamId: "default-team", // TODO: Get from user context
      elements: template.elements,
      dimensions: template.dimensions,
      createdBy: "current-user-id", // TODO: Get from auth context
    };

    createDesignMutation.mutate(newDesign);
  }, [createDesignMutation]);

  const selectElement = useCallback((element: any) => {
    setSelectedElement(element);
  }, []);

  const updateElement = useCallback((index: number, updatedElement: any) => {
    if (!currentDesign) return;

    let newElements;
    
    // Special case: if index is -1, replace all elements (for bulk updates)
    if (index === -1 && updatedElement.elements) {
      newElements = updatedElement.elements;
    } else {
      newElements = [...(currentDesign.elements as any[])];
      newElements[index] = updatedElement;
    }

    const updatedDesign = {
      ...currentDesign,
      elements: newElements,
    };

    // Add to history for undo/redo
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(updatedDesign);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);

    // Update the design
    updateDesignMutation.mutate({
      designId: currentDesign.id,
      updates: { elements: newElements },
    });
  }, [currentDesign, history, historyIndex, updateDesignMutation]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const prevDesign = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      
      if (currentDesign) {
        updateDesignMutation.mutate({
          designId: currentDesign.id,
          updates: { elements: prevDesign.elements },
        });
      }
    }
  }, [historyIndex, history, currentDesign, updateDesignMutation]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextDesign = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      
      if (currentDesign) {
        updateDesignMutation.mutate({
          designId: currentDesign.id,
          updates: { elements: nextDesign.elements },
        });
      }
    }
  }, [historyIndex, history, currentDesign, updateDesignMutation]);

  return {
    currentDesign,
    selectedElement,
    history,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    createNewDesign,
    createDesignFromTemplate,
    selectElement,
    updateElement,
    undo,
    redo,
  };
}
