"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Match {
  id: number;
  matchId: number;
  homeTeam: string;
  awayTeam: string;
  competition: string;
  matchDate: string;
  status: string;
}

interface User {
  id: number;
  name: string;
  email?: string | null;
}

interface Presence {
  id: number;
  userId: number;
  matchId: number;
  userName: string;
}

export default function CheckInPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [presences, setPresences] = useState<Presence[]>([]);
  const [loading, setLoading] = useState(true);
  const [newUserName, setNewUserName] = useState("");
  const [addingUser, setAddingUser] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      // Récupérer les matchs
      const matchesRes = await fetch("/api/matches/psg");
      const matchesData = await matchesRes.json();
      const allMatches = matchesData.matches || [];

      // Filtrer les matchs à venir
      const now = new Date();
      const upcoming = allMatches
        .filter((m: Match) => {
          const matchDate = new Date(m.matchDate);
          return (
            m.status === "SCHEDULED" ||
            m.status === "TIMED" ||
            (matchDate > now && m.status !== "FINISHED")
          );
        })
        .sort((a: Match, b: Match) => new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime())
        .slice(0, 5); // Prochains 5 matchs

      setMatches(upcoming);

      // Récupérer les utilisateurs
      const usersRes = await fetch("/api/users");
      const usersData = await usersRes.json();
      setUsers(usersData.users || []);

      // Récupérer les présences pour ces matchs
      const matchIds = upcoming.map((m: Match) => m.id);
      const presencesPromises = matchIds.map((matchId: number) =>
        fetch(`/api/presences?matchId=${matchId}`).then((r) => r.json())
      );
      const presencesResults = await Promise.all(presencesPromises);
      const allPresences = presencesResults.flatMap((r) => r.presences || []);
      setPresences(allPresences);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  }

  async function addUser() {
    if (!newUserName.trim()) return;

    setAddingUser(true);
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newUserName.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers([...users, data.user]);
        setNewUserName("");
      }
    } catch (err) {
      console.error("Error adding user:", err);
    } finally {
      setAddingUser(false);
    }
  }

  async function togglePresence(userId: number, matchId: number) {
    const existing = presences.find(
      (p) => p.userId === userId && p.matchId === matchId
    );

    try {
      if (existing) {
        // Supprimer la présence
        await fetch(`/api/presences?userId=${userId}&matchId=${matchId}`, {
          method: "DELETE",
        });
        setPresences(presences.filter((p) => p.id !== existing.id));
      } else {
        // Ajouter la présence
        const res = await fetch("/api/presences", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, matchId }),
        });
        const data = await res.json();
        if (data.success) {
          const user = users.find((u) => u.id === userId);
          setPresences([
            ...presences,
            {
              id: data.presence.id,
              userId,
              matchId,
              userName: user?.name || "",
            },
          ]);
        }
      }
    } catch (err) {
      console.error("Error toggling presence:", err);
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isPresent = (userId: number, matchId: number) => {
    return presences.some((p) => p.userId === userId && p.matchId === matchId);
  };

  if (loading) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold mb-6">Check-in au Villagio</h1>
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">Check-in au Villagio</h1>
      <p className="text-muted-foreground mb-8">
        Cochez votre présence pour les prochains matchs
      </p>

      {/* Ajouter un utilisateur */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Ajouter une personne</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="Nom de la personne"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addUser();
              }}
            />
            <Button onClick={addUser} disabled={addingUser || !newUserName.trim()}>
              Ajouter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Liste des matchs avec checkboxes */}
      {matches.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Aucun match à venir</CardTitle>
            <CardDescription>
              Il n&apos;y a pas de matchs à venir pour le moment.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-4">
          {matches.map((match) => (
            <Card key={match.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{match.competition}</CardTitle>
                    <CardDescription>
                      {match.homeTeam} vs {match.awayTeam}
                    </CardDescription>
                    <CardDescription className="mt-1">
                      {formatDate(match.matchDate)}
                    </CardDescription>
                  </div>
                  <Badge variant="outline">
                    {presences.filter((p) => p.matchId === match.id).length} présent
                    {presences.filter((p) => p.matchId === match.id).length > 1 ? "s" : ""}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {users.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    Ajoutez d&apos;abord des personnes pour pouvoir cocher les présences.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {users.map((user) => (
                      <div
                        key={user.id}
                        className="flex items-center space-x-2 cursor-pointer"
                        onClick={() => togglePresence(user.id, match.id)}
                      >
                        <input
                          type="checkbox"
                          checked={isPresent(user.id, match.id)}
                          onChange={() => togglePresence(user.id, match.id)}
                          className="w-4 h-4 rounded border-gray-300"
                        />
                        <Label className="cursor-pointer font-normal">
                          {user.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

