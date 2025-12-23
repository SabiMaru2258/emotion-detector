import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const sessionSchema = z.object({
  startedAt: z.string().datetime(),
  endedAt: z.string().datetime().nullable(),
  summaryJson: z.string(),
});

// GET /api/sessions
export async function GET(request: NextRequest) {
  try {
    // TODO: Add authentication to filter by user
    const sessions = await prisma.session.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100, // Limit to recent 100 sessions
    });

    return NextResponse.json(sessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}

// POST /api/sessions
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = sessionSchema.parse(body);

    // TODO: Add authentication to associate with user
    const session = await prisma.session.create({
      data: {
        startedAt: new Date(validated.startedAt),
        endedAt: validated.endedAt ? new Date(validated.endedAt) : null,
        summaryJson: validated.summaryJson,
      },
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating session:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}

