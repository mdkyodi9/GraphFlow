import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, insertTeamSchema, insertDesignSchema, insertCommentSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time collaboration
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  const activeConnections = new Map<string, Set<WebSocket>>();
  
  wss.on('connection', (ws, req) => {
    let designId: string | null = null;
    
    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === 'join-design') {
          designId = message.designId;
          
          if (designId && !activeConnections.has(designId)) {
            activeConnections.set(designId, new Set());
          }
          if (designId) {
            activeConnections.get(designId)!.add(ws);
            
            // Broadcast user joined
            broadcast(designId, {
              type: 'user-joined',
              userId: message.userId,
              timestamp: Date.now()
            }, ws);
          }
        }
        
        if (message.type === 'design-update' && designId) {
          // Broadcast design changes to other users
          broadcast(designId, message, ws);
        }
        
        if (message.type === 'cursor-position' && designId) {
          // Broadcast cursor position
          broadcast(designId, message, ws);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', () => {
      if (designId && activeConnections.has(designId)) {
        activeConnections.get(designId)!.delete(ws);
        if (activeConnections.get(designId)!.size === 0) {
          activeConnections.delete(designId);
        }
      }
    });
  });
  
  function broadcast(designId: string, message: any, sender?: WebSocket) {
    const connections = activeConnections.get(designId);
    if (connections) {
      const messageStr = JSON.stringify(message);
      connections.forEach(ws => {
        if (ws !== sender && ws.readyState === WebSocket.OPEN) {
          ws.send(messageStr);
        }
      });
    }
  }

  // User routes
  app.post('/api/users', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.json(user);
    } catch (error) {
      res.status(400).json({ message: 'Invalid user data' });
    }
  });

  app.get('/api/users/:id', async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch user' });
    }
  });

  // Team routes
  app.post('/api/teams', async (req, res) => {
    try {
      const teamData = insertTeamSchema.parse(req.body);
      const team = await storage.createTeam(teamData);
      res.json(team);
    } catch (error) {
      res.status(400).json({ message: 'Invalid team data' });
    }
  });

  app.get('/api/teams/user/:userId', async (req, res) => {
    try {
      const teams = await storage.getTeamsByUser(req.params.userId);
      res.json(teams);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch teams' });
    }
  });

  app.get('/api/teams/:id/members', async (req, res) => {
    try {
      const members = await storage.getTeamMembers(req.params.id);
      res.json(members);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch team members' });
    }
  });

  // Template routes
  app.get('/api/templates', async (req, res) => {
    try {
      const { category } = req.query;
      const templates = category 
        ? await storage.getTemplatesByCategory(category as string)
        : await storage.getTemplates();
      res.json(templates);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch templates' });
    }
  });

  app.get('/api/templates/:id', async (req, res) => {
    try {
      const template = await storage.getTemplate(req.params.id);
      if (!template) {
        return res.status(404).json({ message: 'Template not found' });
      }
      res.json(template);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch template' });
    }
  });

  // Design routes
  app.post('/api/designs', async (req, res) => {
    try {
      const designData = insertDesignSchema.parse(req.body);
      const design = await storage.createDesign(designData);
      res.json(design);
    } catch (error) {
      res.status(400).json({ message: 'Invalid design data' });
    }
  });

  app.get('/api/designs/:id', async (req, res) => {
    try {
      const design = await storage.getDesign(req.params.id);
      if (!design) {
        return res.status(404).json({ message: 'Design not found' });
      }
      res.json(design);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch design' });
    }
  });

  app.put('/api/designs/:id', async (req, res) => {
    try {
      const updates = req.body;
      const design = await storage.updateDesign(req.params.id, updates);
      
      // Broadcast update to WebSocket clients
      broadcast(req.params.id, {
        type: 'design-updated',
        design,
        timestamp: Date.now()
      });
      
      res.json(design);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update design' });
    }
  });

  app.get('/api/designs/team/:teamId', async (req, res) => {
    try {
      const designs = await storage.getDesignsByTeam(req.params.teamId);
      res.json(designs);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch team designs' });
    }
  });

  // Comment routes
  app.get('/api/designs/:designId/comments', async (req, res) => {
    try {
      const comments = await storage.getCommentsByDesign(req.params.designId);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ message: 'Failed to fetch comments' });
    }
  });

  app.post('/api/designs/:designId/comments', async (req, res) => {
    try {
      const commentData = insertCommentSchema.parse({
        ...req.body,
        designId: req.params.designId
      });
      const comment = await storage.createComment(commentData);
      
      // Broadcast new comment to WebSocket clients
      broadcast(req.params.designId, {
        type: 'comment-added',
        comment,
        timestamp: Date.now()
      });
      
      res.json(comment);
    } catch (error) {
      res.status(400).json({ message: 'Invalid comment data' });
    }
  });

  // Export route
  app.post('/api/designs/:id/export', async (req, res) => {
    try {
      const { format = 'png', quality = 'high' } = req.body;
      const design = await storage.getDesign(req.params.id);
      
      if (!design) {
        return res.status(404).json({ message: 'Design not found' });
      }

      // In a real implementation, this would generate the actual image
      // For now, return export configuration
      res.json({
        designId: design.id,
        format,
        quality,
        dimensions: design.dimensions,
        downloadUrl: `/api/designs/${design.id}/download?format=${format}&quality=${quality}`
      });
    } catch (error) {
      res.status(500).json({ message: 'Failed to export design' });
    }
  });

  return httpServer;
}
