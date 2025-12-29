import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { processYouTubeVideo } from "./services/videoProcessor";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth (Passport + Session)
  setupAuth(app);

  // Projects API
  app.post(api.projects.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    
    try {
      const input = api.projects.create.input.parse(req.body);
      const project = await storage.createProject({
        ...input,
        userId: req.user.id,
      });

      // Simulate AI Processing
      setTimeout(async () => {
        const mockCuts = [
          { start: "00:10", end: "00:45", caption: "Momento Hilário!", viral_score: 95 },
          { start: "01:20", end: "01:50", caption: "Dica Importante", viral_score: 88 },
          { start: "03:15", end: "04:00", caption: "Conclusão Épica", viral_score: 92 },
        ];
        await storage.updateProjectStatus(project.id, "completed", mockCuts, 95);
      }, 5000); // 5 seconds delay

      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  app.get(api.projects.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const projects = await storage.getUserProjects(req.user.id);
    res.json(projects);
  });

  app.get(api.projects.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const project = await storage.getProject(Number(req.params.id));
    if (!project) return res.sendStatus(404);
    if (project.userId !== req.user.id) return res.sendStatus(403);
    res.json(project);
  });

  // Process video and stream progress via SSE
  app.post("/api/projects/:id/process", async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);

    const projectId = Number(req.params.id);
    const project = await storage.getProject(projectId);

    if (!project) return res.sendStatus(404);
    if (project.userId !== req.user.id) return res.sendStatus(403);

    // Set SSE headers
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    // Process in background and stream progress
    processYouTubeVideo(projectId, project.youtubeUrl, (update) => {
      res.write(`data: ${JSON.stringify(update)}\n\n`);
    }).catch((error) => {
      console.error("Video processing error:", error);
      res.write(
        `data: ${JSON.stringify({
          type: "error",
          message: error instanceof Error ? error.message : "Processing failed",
        })}\n\n`
      );
    }).finally(() => {
      res.end();
    });
  });

  // SEED TEST USER
  const existingUser = await storage.getUserByUsername("teste");
  if (!existingUser) {
    const { scrypt, randomBytes } = await import("crypto");
    const { promisify } = await import("util");
    const scryptAsync = promisify(scrypt);
    const salt = randomBytes(16).toString("hex");
    const buf = (await scryptAsync("123456", salt, 64)) as Buffer;
    const hashedPassword = `${buf.toString("hex")}.${salt}`;
    
    const user = await storage.createUser({
      username: "teste",
      password: hashedPassword,
    });
    
    // Update user to have active plan (isPro: true)
    await storage.updateUserProPlan(user.id, true);
    console.log("Test user 'teste' created with password '123456' - Plano Ativo habilitado");
  }

  return httpServer;
}
