import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { presences, users, matches } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

// GET : Récupérer les présences (optionnel : filtrer par matchId)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const matchId = searchParams.get("matchId");

    let query = db
      .select({
        id: presences.id,
        userId: presences.userId,
        matchId: presences.matchId,
        createdAt: presences.createdAt,
        userName: users.name,
        matchDate: matches.matchDate,
        matchStatus: matches.status,
      })
      .from(presences)
      .innerJoin(users, eq(presences.userId, users.id))
      .innerJoin(matches, eq(presences.matchId, matches.id));

    if (matchId) {
      query = query.where(eq(presences.matchId, parseInt(matchId)));
    }

    const result = await query;

    return NextResponse.json({
      success: true,
      presences: result,
    });
  } catch (error) {
    console.error("Error fetching presences:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch presences",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// POST : Créer une présence
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, matchId } = body;

    if (!userId || !matchId) {
      return NextResponse.json(
        { error: "userId and matchId are required" },
        { status: 400 }
      );
    }

    // Vérifier si la présence existe déjà
    const existing = await db
      .select()
      .from(presences)
      .where(
        and(
          eq(presences.userId, userId),
          eq(presences.matchId, matchId)
        )
      )
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Presence already exists" },
        { status: 409 }
      );
    }

    const [presence] = await db
      .insert(presences)
      .values({
        userId,
        matchId,
      })
      .returning();

    return NextResponse.json({
      success: true,
      presence,
    });
  } catch (error) {
    console.error("Error creating presence:", error);
    return NextResponse.json(
      {
        error: "Failed to create presence",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// DELETE : Supprimer une présence
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const matchId = searchParams.get("matchId");

    if (!userId || !matchId) {
      return NextResponse.json(
        { error: "userId and matchId are required" },
        { status: 400 }
      );
    }

    const [deleted] = await db
      .delete(presences)
      .where(
        and(
          eq(presences.userId, parseInt(userId)),
          eq(presences.matchId, parseInt(matchId))
        )
      )
      .returning();

    if (!deleted) {
      return NextResponse.json(
        { error: "Presence not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Presence deleted",
    });
  } catch (error) {
    console.error("Error deleting presence:", error);
    return NextResponse.json(
      {
        error: "Failed to delete presence",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

