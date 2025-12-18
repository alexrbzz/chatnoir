"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PoisseStats {
  userId: number;
  userName: string;
  totalPresences: number;
  totalDefeats: number;
  longestLossStreak: number;
  currentLossStreak: number;
  poisseScore: number;
  defeatRate: number;
}

export default function ChatNoirPage() {
  const [stats, setStats] = useState<PoisseStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const response = await fetch("/api/chat-noir");
        if (!response.ok) {
          throw new Error("Failed to fetch stats");
        }
        const data = await response.json();
        setStats(data.stats || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold mb-6">🐱 Chat Noir</h1>
        <p className="text-muted-foreground">Calcul des statistiques...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold mb-6">🐱 Chat Noir</h1>
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="text-destructive">Erreur</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getRankEmoji = (rank: number) => {
    if (rank === 0) return "🥇";
    if (rank === 1) return "🥈";
    if (rank === 2) return "🥉";
    return `#${rank + 1}`;
  };

  const getPoisseLevel = (score: number) => {
    if (score >= 200) return { label: "Chat Noir Légendaire", variant: "destructive" as const };
    if (score >= 100) return { label: "Chat Noir Confirmé", variant: "destructive" as const };
    if (score >= 50) return { label: "Porte-poisse", variant: "default" as const };
    if (score >= 20) return { label: "Suspect", variant: "secondary" as const };
    return { label: "Innocent", variant: "outline" as const };
  };

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-2">🐱 Chat Noir</h1>
      <p className="text-muted-foreground mb-8">
        Classement des porteurs de poisse au Villagio
      </p>

      {stats.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Aucune donnée</CardTitle>
            <CardDescription>
              Aucune présence n&apos;a été enregistrée pour le moment.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-4">
          {stats.map((stat, index) => {
            const poisseLevel = getPoisseLevel(stat.poisseScore);
            return (
              <Card key={stat.userId} className={index === 0 ? "border-destructive border-2" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold">{getRankEmoji(index)}</span>
                      <CardTitle className="text-xl">{stat.userName}</CardTitle>
                    </div>
                    <Badge variant={poisseLevel.variant}>{poisseLevel.label}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Score de poisse</p>
                      <p className="text-2xl font-bold">{stat.poisseScore}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Matchs présents</p>
                      <p className="text-2xl font-bold">{stat.totalPresences}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Défaites</p>
                      <p className="text-2xl font-bold text-red-600">{stat.totalDefeats}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Série max</p>
                      <p className="text-2xl font-bold text-red-600">{stat.longestLossStreak}</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">Taux de défaite</p>
                      <p className="text-lg font-semibold">
                        {stat.defeatRate.toFixed(1)}%
                      </p>
                    </div>
                    <div className="mt-2 w-full bg-secondary rounded-full h-2">
                      <div
                        className="bg-red-600 h-2 rounded-full transition-all"
                        style={{ width: `${Math.min(stat.defeatRate, 100)}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

