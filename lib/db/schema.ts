import { pgTable, serial, text, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").unique(), // Rendre email optionnel pour permettre des utilisateurs simples
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export const matches = pgTable("matches", {
  id: serial("id").primaryKey(),
  matchId: integer("match_id").notNull().unique(), // ID de l'API football-data.org
  homeTeam: text("home_team").notNull(),
  awayTeam: text("away_team").notNull(),
  homeTeamId: integer("home_team_id"),
  awayTeamId: integer("away_team_id"),
  competition: text("competition").notNull(),
  competitionId: integer("competition_id"),
  matchDate: timestamp("match_date").notNull(),
  status: text("status").notNull(), // SCHEDULED, FINISHED, LIVE, etc.
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  matchday: integer("matchday"),
  stage: text("stage"),
  additionalData: jsonb("additional_data"), // Pour stocker d'autres données (arbitre, stade, etc.)
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Match = typeof matches.$inferSelect;
export type NewMatch = typeof matches.$inferInsert;

export const presences = pgTable("presences", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  matchId: integer("match_id").notNull().references(() => matches.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Presence = typeof presences.$inferSelect;
export type NewPresence = typeof presences.$inferInsert;

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  presences: many(presences),
}));

export const matchesRelations = relations(matches, ({ many }) => ({
  presences: many(presences),
}));

export const presencesRelations = relations(presences, ({ one }) => ({
  user: one(users, {
    fields: [presences.userId],
    references: [users.id],
  }),
  match: one(matches, {
    fields: [presences.matchId],
    references: [matches.id],
  }),
}));

