import { 
  type User, 
  type InsertUser, 
  type Team, 
  type InsertTeam,
  type Template,
  type InsertTemplate,
  type Design,
  type InsertDesign,
  type Comment,
  type InsertComment,
  type TeamMember
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Team operations
  getTeam(id: string): Promise<Team | undefined>;
  createTeam(team: InsertTeam): Promise<Team>;
  getTeamsByUser(userId: string): Promise<Team[]>;
  getTeamMembers(teamId: string): Promise<(TeamMember & { user: User })[]>;
  addTeamMember(teamId: string, userId: string, role?: string): Promise<TeamMember>;
  
  // Template operations
  getTemplates(): Promise<Template[]>;
  getTemplatesByCategory(category: string): Promise<Template[]>;
  getTemplate(id: string): Promise<Template | undefined>;
  createTemplate(template: InsertTemplate): Promise<Template>;
  
  // Design operations
  getDesign(id: string): Promise<Design | undefined>;
  getDesignsByTeam(teamId: string): Promise<Design[]>;
  getDesignsByUser(userId: string): Promise<Design[]>;
  createDesign(design: InsertDesign): Promise<Design>;
  updateDesign(id: string, updates: Partial<Design>): Promise<Design>;
  
  // Comment operations
  getCommentsByDesign(designId: string): Promise<(Comment & { user: User })[]>;
  createComment(comment: InsertComment): Promise<Comment>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private teams: Map<string, Team>;
  private teamMembers: Map<string, TeamMember>;
  private templates: Map<string, Template>;
  private designs: Map<string, Design>;
  private comments: Map<string, Comment>;

  constructor() {
    this.users = new Map();
    this.teams = new Map();
    this.teamMembers = new Map();
    this.templates = new Map();
    this.designs = new Map();
    this.comments = new Map();
    
    this.seedTemplates();
  }

  private seedTemplates() {
    const defaultTemplates: Template[] = [
      {
        id: "conference-modern",
        name: "Modern Conference",
        category: "conference",
        description: "Professional conference announcement template",
        dimensions: { width: 1080, height: 1080 },
        elements: [
          {
            type: "background",
            style: { background: "linear-gradient(135deg, #3B82F6, #8B5CF6)" }
          },
          {
            type: "text",
            content: "TECH CONF 2024",
            position: { x: 40, y: 40 },
            style: { fontSize: 12, color: "#FFFFFF", fontWeight: "500" }
          },
          {
            type: "text",
            content: "Innovation Summit",
            position: { x: 40, y: 200 },
            style: { fontSize: 32, color: "#FFFFFF", fontWeight: "700" }
          },
          {
            type: "text",
            content: "March 15-17",
            position: { x: 40, y: 240 },
            style: { fontSize: 16, color: "#FFFFFF", opacity: 0.9 }
          }
        ],
        thumbnail: "/api/templates/conference-modern/thumbnail",
        isPublic: true,
        createdBy: null,
        createdAt: new Date()
      },
      {
        id: "music-festival",
        name: "Music Festival",
        category: "music",
        description: "Vibrant music festival template",
        dimensions: { width: 1080, height: 1080 },
        elements: [
          {
            type: "background",
            style: { background: "linear-gradient(90deg, #EC4899, #F97316)" }
          },
          {
            type: "text",
            content: "SUMMER",
            position: { x: 40, y: 40 },
            style: { fontSize: 12, color: "#FFFFFF", fontWeight: "700" }
          },
          {
            type: "text",
            content: "BEATS",
            position: { x: 40, y: 200 },
            style: { fontSize: 36, color: "#FFFFFF", fontWeight: "700" }
          },
          {
            type: "text",
            content: "Festival 2024",
            position: { x: 40, y: 240 },
            style: { fontSize: 16, color: "#FFFFFF" }
          }
        ],
        thumbnail: "/api/templates/music-festival/thumbnail",
        isPublic: true,
        createdBy: null,
        createdAt: new Date()
      },
      {
        id: "social-instagram",
        name: "Instagram Post",
        category: "social",
        description: "Clean Instagram post template",
        dimensions: { width: 1080, height: 1080 },
        elements: [
          {
            type: "background",
            style: { background: "linear-gradient(45deg, #667eea, #764ba2)" }
          },
          {
            type: "text",
            content: "Follow Us",
            position: { x: 40, y: 60 },
            style: { fontSize: 14, color: "#FFFFFF", fontWeight: "400" }
          },
          {
            type: "text",
            content: "Stay Connected",
            position: { x: 40, y: 200 },
            style: { fontSize: 28, color: "#FFFFFF", fontWeight: "700" }
          }
        ],
        thumbnail: "/api/templates/social-instagram/thumbnail",
        isPublic: true,
        createdBy: null,
        createdAt: new Date()
      },
      {
        id: "story-template",
        name: "Story Template",
        category: "story",
        description: "Instagram story template",
        dimensions: { width: 1080, height: 1920 },
        elements: [
          {
            type: "background",
            style: { background: "linear-gradient(180deg, #ff6b6b, #feca57)" }
          },
          {
            type: "text",
            content: "STORY",
            position: { x: 40, y: 100 },
            style: { fontSize: 16, color: "#FFFFFF", fontWeight: "700" }
          },
          {
            type: "text",
            content: "Behind the Scenes",
            position: { x: 40, y: 300 },
            style: { fontSize: 32, color: "#FFFFFF", fontWeight: "700" }
          }
        ],
        thumbnail: "/api/templates/story-template/thumbnail",
        isPublic: true,
        createdBy: null,
        createdAt: new Date()
      },
      {
        id: "ticket-pass",
        name: "Event Ticket",
        category: "ticket",
        description: "Professional event ticket design",
        dimensions: { width: 1080, height: 540 },
        elements: [
          {
            type: "background",
            style: { background: "linear-gradient(90deg, #1a1a2e, #16213e)" }
          },
          {
            type: "text",
            content: "ADMIT ONE",
            position: { x: 60, y: 40 },
            style: { fontSize: 12, color: "#FFD700", fontWeight: "600" }
          },
          {
            type: "text",
            content: "EVENT TICKET",
            position: { x: 60, y: 120 },
            style: { fontSize: 24, color: "#FFFFFF", fontWeight: "700" }
          },
          {
            type: "text",
            content: "Date: TBD | Venue: TBD",
            position: { x: 60, y: 160 },
            style: { fontSize: 14, color: "#CCCCCC", fontWeight: "400" }
          }
        ],
        thumbnail: "/api/templates/ticket-pass/thumbnail",
        isPublic: true,
        createdBy: null,
        createdAt: new Date()
      },
      {
        id: "facebook-cover",
        name: "Facebook Cover",
        category: "cover",
        description: "Facebook page cover template",
        dimensions: { width: 1920, height: 1080 },
        elements: [
          {
            type: "background",
            style: { background: "linear-gradient(135deg, #667eea, #764ba2)" }
          },
          {
            type: "text",
            content: "EVENT SERIES",
            position: { x: 80, y: 100 },
            style: { fontSize: 18, color: "#FFFFFF", fontWeight: "500" }
          },
          {
            type: "text",
            content: "Join Our Community",
            position: { x: 80, y: 300 },
            style: { fontSize: 48, color: "#FFFFFF", fontWeight: "700" }
          },
          {
            type: "text",
            content: "Connect with like-minded professionals",
            position: { x: 80, y: 380 },
            style: { fontSize: 20, color: "#FFFFFF", fontWeight: "400" }
          }
        ],
        thumbnail: "/api/templates/facebook-cover/thumbnail",
        isPublic: true,
        createdBy: null,
        createdAt: new Date()
      }
    ];

    defaultTemplates.forEach(template => {
      this.templates.set(template.id, template);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser,
      profileImage: insertUser.profileImage || null,
      id, 
      createdAt: new Date() 
    };
    this.users.set(id, user);
    return user;
  }

  async getTeam(id: string): Promise<Team | undefined> {
    return this.teams.get(id);
  }

  async createTeam(insertTeam: InsertTeam): Promise<Team> {
    const id = randomUUID();
    const team: Team = { 
      ...insertTeam,
      description: insertTeam.description || null,
      id, 
      createdAt: new Date() 
    };
    this.teams.set(id, team);
    
    // Add owner as team member
    await this.addTeamMember(id, insertTeam.ownerId, "owner");
    
    return team;
  }

  async getTeamsByUser(userId: string): Promise<Team[]> {
    const userTeamIds = Array.from(this.teamMembers.values())
      .filter(member => member.userId === userId)
      .map(member => member.teamId);
    
    return Array.from(this.teams.values())
      .filter(team => userTeamIds.includes(team.id));
  }

  async getTeamMembers(teamId: string): Promise<(TeamMember & { user: User })[]> {
    const members = Array.from(this.teamMembers.values())
      .filter(member => member.teamId === teamId);
    
    return members.map(member => ({
      ...member,
      user: this.users.get(member.userId)!
    }));
  }

  async addTeamMember(teamId: string, userId: string, role: string = "member"): Promise<TeamMember> {
    const id = randomUUID();
    const teamMember: TeamMember = {
      id,
      teamId,
      userId,
      role,
      joinedAt: new Date()
    };
    this.teamMembers.set(id, teamMember);
    return teamMember;
  }

  async getTemplates(): Promise<Template[]> {
    return Array.from(this.templates.values());
  }

  async getTemplatesByCategory(category: string): Promise<Template[]> {
    return Array.from(this.templates.values())
      .filter(template => template.category === category);
  }

  async getTemplate(id: string): Promise<Template | undefined> {
    return this.templates.get(id);
  }

  async createTemplate(insertTemplate: InsertTemplate): Promise<Template> {
    const id = randomUUID();
    const template: Template = { 
      ...insertTemplate,
      description: insertTemplate.description || null,
      thumbnail: insertTemplate.thumbnail || null,
      isPublic: insertTemplate.isPublic ?? true,
      createdBy: insertTemplate.createdBy || null,
      id, 
      createdAt: new Date() 
    };
    this.templates.set(id, template);
    return template;
  }

  async getDesign(id: string): Promise<Design | undefined> {
    return this.designs.get(id);
  }

  async getDesignsByTeam(teamId: string): Promise<Design[]> {
    return Array.from(this.designs.values())
      .filter(design => design.teamId === teamId);
  }

  async getDesignsByUser(userId: string): Promise<Design[]> {
    return Array.from(this.designs.values())
      .filter(design => design.createdBy === userId);
  }

  async createDesign(insertDesign: InsertDesign): Promise<Design> {
    const id = randomUUID();
    const design: Design = { 
      ...insertDesign,
      teamId: insertDesign.teamId || null,
      templateId: insertDesign.templateId || null,
      settings: insertDesign.settings || null,
      id, 
      lastModifiedBy: insertDesign.createdBy,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.designs.set(id, design);
    return design;
  }

  async updateDesign(id: string, updates: Partial<Design>): Promise<Design> {
    const existing = this.designs.get(id);
    if (!existing) throw new Error("Design not found");
    
    const updated: Design = { 
      ...existing, 
      ...updates, 
      updatedAt: new Date() 
    };
    this.designs.set(id, updated);
    return updated;
  }

  async getCommentsByDesign(designId: string): Promise<(Comment & { user: User })[]> {
    const comments = Array.from(this.comments.values())
      .filter(comment => comment.designId === designId);
    
    return comments.map(comment => ({
      ...comment,
      user: this.users.get(comment.userId)!
    }));
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const id = randomUUID();
    const comment: Comment = { 
      ...insertComment,
      position: insertComment.position || null,
      id, 
      createdAt: new Date() 
    };
    this.comments.set(id, comment);
    return comment;
  }
}

export const storage = new MemStorage();
