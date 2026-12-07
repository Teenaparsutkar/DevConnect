
import { Router } from "express";
import { prisma } from "../config/prisma";
import { authenticateToken } from "../middleware/auth";

const router = Router();

// ADD PROJECT
router.post("/", authenticateToken, async (req, res) => {
  try {
    const userId = res.locals.userId;

    const {
      title,
      description,
      githubUrl,
      liveUrl,
      technologies,
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Project title is required.",
      });
    }

    if (
      technologies !== undefined &&
      (!Array.isArray(technologies) ||
        !technologies.every(
          (technology) => typeof technology === "string"
        ))
    ) {
      return res.status(400).json({
        success: false,
        message: "Technologies must be an array of strings.",
      });
    }

    const project = await prisma.project.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        githubUrl: githubUrl?.trim() || null,
        liveUrl: liveUrl?.trim() || null,
        technologies: technologies || [],
        userId,
      },
    });

    return res.status(201).json({
      success: true,
      data: { project },
      message: "Project created successfully!",
    });
  } catch (error) {
    console.error("Create project error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create project.",
    });
  }
});

// GET LOGGED-IN USER'S PROJECTS
router.get("/", authenticateToken, async (req, res) => {
  try {
    const userId = res.locals.userId;

    const projects = await prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return res.status(200).json({
      success: true,
      data: { projects },
      message: "Projects fetched successfully.",
    });
  } catch (error) {
    console.error("Fetch projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch projects.",
    });
  }
});

// UPDATE PROJECT
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const userId = res.locals.userId;
    const { id } = req.params;

    const {
      title,
      description,
      githubUrl,
      liveUrl,
      technologies,
    } = req.body;

    const existingProject = await prisma.project.findFirst({
      where: { id, userId },
    });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    if (title !== undefined && (typeof title !== "string" || !title.trim())) {
      return res.status(400).json({
        success: false,
        message: "Project title cannot be empty.",
      });
    }

    if (
      technologies !== undefined &&
      (!Array.isArray(technologies) ||
        !technologies.every(
          (technology) => typeof technology === "string"
        ))
    ) {
      return res.status(400).json({
        success: false,
        message: "Technologies must be an array of strings.",
      });
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: {
        ...(title !== undefined && { title: title.trim() }),
        ...(description !== undefined && {
          description: description?.trim() || null,
        }),
        ...(githubUrl !== undefined && {
          githubUrl: githubUrl?.trim() || null,
        }),
        ...(liveUrl !== undefined && {
          liveUrl: liveUrl?.trim() || null,
        }),
        ...(technologies !== undefined && { technologies }),
      },
    });

    return res.status(200).json({
      success: true,
      data: { project: updatedProject },
      message: "Project updated successfully!",
    });
  } catch (error) {
    console.error("Update project error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update project.",
    });
  }
});

// DELETE PROJECT
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const userId = res.locals.userId;
    const { id } = req.params;

    const existingProject = await prisma.project.findFirst({
      where: { id, userId },
    });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    await prisma.project.delete({
      where: { id },
    });

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete project.",
    });
  }
});

export default router;
