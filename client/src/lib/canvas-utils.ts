export interface CanvasElement {
  type: "text" | "image" | "shape" | "background";
  position?: { x: number; y: number };
  dimensions?: { width: number; height: number };
  style?: Record<string, any>;
  content?: string;
  src?: string;
}

export interface CanvasDimensions {
  width: number;
  height: number;
}

export function renderElementToCanvas(
  ctx: CanvasRenderingContext2D,
  element: CanvasElement,
  canvasDimensions: CanvasDimensions
) {
  switch (element.type) {
    case "background":
      renderBackground(ctx, element, canvasDimensions);
      break;
    case "text":
      renderText(ctx, element);
      break;
    case "shape":
      renderShape(ctx, element);
      break;
    case "image":
      renderImage(ctx, element);
      break;
  }
}

function renderBackground(
  ctx: CanvasRenderingContext2D,
  element: CanvasElement,
  dimensions: CanvasDimensions
) {
  const { style } = element;
  
  if (style?.background) {
    // For gradient backgrounds, we need to parse and apply gradients
    if (style.background.includes("gradient")) {
      // Simple linear gradient parsing
      if (style.background.includes("linear-gradient")) {
        const gradient = ctx.createLinearGradient(0, 0, dimensions.width, dimensions.height);
        // This is a simplified gradient parser
        gradient.addColorStop(0, "#3B82F6");
        gradient.addColorStop(1, "#8B5CF6");
        ctx.fillStyle = gradient;
      }
    } else {
      ctx.fillStyle = style.background;
    }
  } else {
    ctx.fillStyle = "#FFFFFF";
  }
  
  ctx.fillRect(0, 0, dimensions.width, dimensions.height);
}

function renderText(ctx: CanvasRenderingContext2D, element: CanvasElement) {
  const { content, position = { x: 0, y: 0 }, style = {} } = element;
  
  if (!content) return;
  
  ctx.font = `${style.fontWeight || "normal"} ${style.fontSize || 16}px ${style.fontFamily || "Inter"}`;
  ctx.fillStyle = style.color || "#000000";
  ctx.textBaseline = "top";
  
  ctx.fillText(content, position.x, position.y);
}

function renderShape(ctx: CanvasRenderingContext2D, element: CanvasElement) {
  const { 
    position = { x: 0, y: 0 }, 
    dimensions = { width: 100, height: 100 }, 
    style = {} 
  } = element;
  
  ctx.fillStyle = style.fill || "#3B82F6";
  
  if (style.stroke) {
    ctx.strokeStyle = style.stroke;
    ctx.lineWidth = style.strokeWidth || 1;
  }
  
  // Simple rectangle for now
  ctx.fillRect(position.x, position.y, dimensions.width, dimensions.height);
  
  if (style.stroke) {
    ctx.strokeRect(position.x, position.y, dimensions.width, dimensions.height);
  }
}

function renderImage(ctx: CanvasRenderingContext2D, element: CanvasElement) {
  const { 
    position = { x: 0, y: 0 }, 
    dimensions = { width: 100, height: 100 }, 
    src 
  } = element;
  
  if (!src) {
    // Render placeholder
    ctx.fillStyle = "#F1F5F9";
    ctx.fillRect(position.x, position.y, dimensions.width, dimensions.height);
    
    ctx.strokeStyle = "#CBD5E1";
    ctx.strokeRect(position.x, position.y, dimensions.width, dimensions.height);
    
    ctx.fillStyle = "#64748B";
    ctx.font = "12px Inter";
    ctx.textAlign = "center";
    ctx.fillText("Image", position.x + dimensions.width / 2, position.y + dimensions.height / 2);
    return;
  }
  
  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, position.x, position.y, dimensions.width, dimensions.height);
  };
  img.src = src;
}

export function exportCanvasAsImage(
  elements: CanvasElement[],
  dimensions: CanvasDimensions,
  format: "png" | "jpg" = "png",
  quality = 1
): Promise<Blob> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d")!;
    
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    
    // Render all elements
    elements.forEach(element => {
      renderElementToCanvas(ctx, element, dimensions);
    });
    
    canvas.toBlob(
      (blob) => resolve(blob!),
      format === "png" ? "image/png" : "image/jpeg",
      quality
    );
  });
}
