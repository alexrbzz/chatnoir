import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// GET : Récupérer tous les utilisateurs
export async function GET() {
  try {
    const allUsers = await db.select().from(users);

    return NextResponse.json({
      success: true,
      users: allUsers,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch users",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// POST : Créer un utilisateur
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email } = body;

    if (!name) {
      return NextResponse.json(
        { error: "name is required" },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe déjà (par nom)
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.name, name))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({
        success: true,
        user: existing[0],
      });
    }

    const [user] = await db
      .insert(users)
      .values({
        name,
        email: email || null,
      })
      .returning();

    return NextResponse.json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Error creating user:", error);
    return NextResponse.json(
      {
        error: "Failed to create user",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

