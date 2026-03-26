import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { UpdateTaskInput } from "@/types/task";

type Params = { params: Promise<{ id: string }> };

// 할 일 단건 조회
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        tags: { include: { tag: true } },
        checkItems: { orderBy: { order: "asc" } },
      },
    });

    if (!task) {
      return NextResponse.json({ error: "할 일을 찾을 수 없습니다." }, { status: 404 });
    }

    return NextResponse.json(task);
  } catch (error) {
    console.error("[GET /api/tasks/:id]", error);
    return NextResponse.json({ error: "할 일을 불러오지 못했습니다." }, { status: 500 });
  }
}

// 할 일 수정
export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const body: UpdateTaskInput = await req.json();

    // 태그 업데이트 처리
    let tagUpdate = {};
    if (body.tags !== undefined) {
      const tagConnections = await Promise.all(
        body.tags.map(async (name) => {
          const tag = await prisma.tag.upsert({
            where: { name },
            update: {},
            create: { name },
          });
          return { tagId: tag.id };
        })
      );

      // 기존 태그 연결 삭제 후 새로 연결
      await prisma.taskTag.deleteMany({ where: { taskId: id } });
      tagUpdate = { tags: { create: tagConnections } };
    }

    const task = await prisma.task.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title.trim() }),
        ...(body.notes !== undefined && { notes: body.notes }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.order !== undefined && { order: body.order }),
        ...(body.startDate !== undefined && {
          startDate: body.startDate ? new Date(body.startDate) : null,
        }),
        ...(body.dueDate !== undefined && {
          dueDate: body.dueDate ? new Date(body.dueDate) : null,
        }),
        ...(body.completedAt !== undefined && {
          completedAt: body.completedAt ? new Date(body.completedAt) : null,
        }),
        ...(body.repeat !== undefined && { repeat: body.repeat }),
        ...(body.projectId !== undefined && { projectId: body.projectId }),
        ...tagUpdate,
      },
      include: {
        tags: { include: { tag: true } },
        checkItems: { orderBy: { order: "asc" } },
      },
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error("[PATCH /api/tasks/:id]", error);
    return NextResponse.json({ error: "할 일을 수정하지 못했습니다." }, { status: 500 });
  }
}

// 할 일 삭제
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    await prisma.task.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[DELETE /api/tasks/:id]", error);
    return NextResponse.json({ error: "할 일을 삭제하지 못했습니다." }, { status: 500 });
  }
}
