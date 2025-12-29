import { db } from "./db";
import { users, projects, type User, type InsertUser, type Project, type InsertProject } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserProPlan(id: number, isPro: boolean): Promise<User>;
  
  createProject(project: InsertProject & { userId: number }): Promise<Project>;
  getProject(id: number): Promise<Project | undefined>;
  getUserProjects(userId: number): Promise<Project[]>;
  updateProjectStatus(id: number, status: string, cuts?: any, viralScore?: number): Promise<Project>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserProPlan(id: number, isPro: boolean): Promise<User> {
    const [user] = await db.update(users).set({ isPro }).where(eq(users.id, id)).returning();
    return user;
  }

  async createProject(project: InsertProject & { userId: number }): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async getUserProjects(userId: number): Promise<Project[]> {
    return await db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt));
  }

  async updateProjectStatus(id: number, status: string, cuts?: any, viralScore?: number): Promise<Project> {
    const [updated] = await db.update(projects)
      .set({ 
        status, 
        cuts: cuts || undefined, 
        viralScore: viralScore || undefined 
      })
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
