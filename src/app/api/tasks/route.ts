import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CreateTaskInput, TaskStatus } from "@/types/task";

// 할 일 목록 조회
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") as TaskStatus | null;
    const search = searchParams.get("search");

    const tasks = await prisma.task.findMany({
      where: {
        ...(status ? { status } : { status: { not: "COMPLETED" } }),
        ...(search
          ? {
              OR: [
                { title: { contains: search } },
                { notes: { contains: search } },
              ],
            }
          : {}),
      },
      include: {
        tags: { include: { tag: true } },
        checkItems: { orderBy: { order: "asc" } },
      },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("[GET /api/tasks]", error);
    return NextResponse.json({ error: "할 일 목록을 불러오지 못했습니다." }, { status: 500 });
  }
}

// 할 일 생성
export async function POST(req: NextRequest) {
  try {
    const body: CreateTaskInput = await req.json();

    if (!body.title?.trim()) {
      return NextResponse.json({ error: "제목은 필수입니다." }, { status: 400 });
    }

    // 태그 처리: 이름으로 태그 찾거나 새로 생성
    const tagConnections = body.tags
      ? await Promise.all(
          body.tags.map(async (name) => {
            const tag = await prisma.tag.upsert({
              where: { name },
              update: {},
              create: { name },
            });
            return { tagId: tag.id };
          })
        )
      : [];

    const task = await prisma.task.create({
      data: {
        title: body.title.trim(),
        notes: body.notes ?? null,
        status: body.status ?? "INBOX",
        startDate: body.startDate ? new Date(body.startDate) : null,
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
        repeat: body.repeat ?? "NONE",
        projectId: body.projectId ?? null,
        tags: { create: tagConnections },
      },
      include: {
        tags: { include: { tag: true } },
        checkItems: true,
      },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error("[POST /api/tasks]", error);
    return NextResponse.json({ error: "할 일을 생성하지 못했습니다." }, { status: 500 });
  }
}
