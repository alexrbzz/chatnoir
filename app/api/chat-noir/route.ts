import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { matches, presences, users } from "@/lib/db/schema";
import { calculatePoisseStats, sortByPoisse } from "@/lib/utils/poisse";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    // Récupérer tous les matchs
    const allMatches = await db.select().from(matches);

    // Récupérer toutes les présences avec les noms d'utilisateurs
    const allPresences = await db
      .select({
        id: presences.id,
        userId: presences.userId,
        matchId: presences.matchId,
        userName: users.name,
      })
      .from(presences)
      .innerJoin(users, eq(presences.userId, users.id));

    // Récupérer tous les utilisateurs
    const allUsers = await db.select().from(users);

    // Calculer les statistiques de poisse
    const stats = calculatePoisseStats(allMatches, allPresences, allUsers);
    const sortedStats = sortByPoisse(stats);

    return NextResponse.json({
      success: true,
      stats: sortedStats,
    });
  } catch (error) {
    console.error("Error calculating poisse stats:", error);
    return NextResponse.json(
      {
        error: "Failed to calculate poisse stats",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

