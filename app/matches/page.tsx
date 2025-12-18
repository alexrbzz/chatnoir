"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Match {
  id: number;
  matchId: number;
  homeTeam: string;
  awayTeam: string;
  competition: string;
  matchDate: string;
  status: string;
  homeScore: number | null;
  awayScore: number | null;
  matchday: number | null;
  additionalData?: {
    homeTeamCrest?: string;
    awayTeamCrest?: string;
    [key: string]: any;
  };
}

export default function MatchesPage() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAllUpcoming, setShowAllUpcoming] = useState(false);

  useEffect(() => {
    async function fetchMatches() {
      // #region agent log
      fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/matches/page.tsx:26',message:'Client fetchMatches entry',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
      // #endregion
      try {
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/matches/page.tsx:28',message:'Before client fetch',data:{url:'/api/matches/psg'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
        // #endregion
        const response = await fetch("/api/matches/psg");
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/matches/page.tsx:29',message:'After client fetch',data:{status:response.status,statusText:response.statusText,ok:response.ok},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
        // #endregion
        if (!response.ok) {
          // #region agent log
          const errorText = await response.text().catch(()=>'failed to read');
          console.error('[DEBUG] Client fetch error:', { status: response.status, statusText: response.statusText, errorBody: errorText });
          fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/matches/page.tsx:38',message:'Response not ok',data:{status:response.status,statusText:response.statusText,errorBody:errorText.substring(0,200)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
          // #endregion
          let errorData: any = { error: 'Unknown error' };
          try {
            errorData = errorText ? JSON.parse(errorText) : { error: 'Unknown error' };
          } catch {
            errorData = { error: errorText || 'Unknown error' };
          }
          throw new Error(errorData.details || errorData.error || `Failed to fetch matches: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/matches/page.tsx:33',message:'Client fetch success',data:{hasMatches:!!data.matches,matchesCount:data.matches?.length||0,hasError:!!data.error},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
        // #endregion
        setMatches(data.matches || []);
      } catch (err) {
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/matches/page.tsx:34',message:'Client fetch error',data:{errorType:err?.constructor?.name,errorMessage:err instanceof Error?err.message:'unknown'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'E'})}).catch(()=>{});
        // #endregion
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchMatches();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      SCHEDULED: { label: "Programmé", variant: "outline" },
      TIMED: { label: "Programmé", variant: "outline" },
      FINISHED: { label: "Terminé", variant: "default" },
      LIVE: { label: "En direct", variant: "destructive" },
      IN_PLAY: { label: "En cours", variant: "destructive" },
      PAUSED: { label: "Pause", variant: "secondary" },
      POSTPONED: { label: "Reporté", variant: "secondary" },
      SUSPENDED: { label: "Suspendu", variant: "secondary" },
      CANCELED: { label: "Annulé", variant: "secondary" },
    };

    const statusInfo = statusMap[status] || { label: status, variant: "outline" as const };
    return <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>;
  };

  // Séparer et trier les matchs
  const now = new Date();
  const upcomingMatches = matches
    .filter((match) => {
      const matchDate = new Date(match.matchDate);
      return (
        match.status === "SCHEDULED" ||
        match.status === "TIMED" ||
        (matchDate > now && match.status !== "FINISHED")
      );
    })
    .sort((a, b) => new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime()); // Tri croissant pour les matchs à venir

  const pastMatches = matches
    .filter((match) => {
      const matchDate = new Date(match.matchDate);
      return match.status === "FINISHED" || (matchDate <= now && match.status !== "SCHEDULED" && match.status !== "TIMED");
    })
    .sort((a, b) => new Date(b.matchDate).getTime() - new Date(a.matchDate).getTime()); // Tri décroissant pour les matchs passés (antéchronologique)

  if (loading) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold mb-6">Matchs du PSG</h1>
        <p className="text-muted-foreground">Chargement des matchs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold mb-6">Matchs du PSG</h1>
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

  const getPSGResult = (match: Match) => {
    // Vérifier si le match est terminé et a un score
    if (match.status !== "FINISHED" || match.homeScore === null || match.awayScore === null) {
      return null;
    }

    const isPSGHome = match.homeTeam.includes("Paris Saint-Germain") || match.homeTeam.includes("PSG");
    const isPSGAway = match.awayTeam.includes("Paris Saint-Germain") || match.awayTeam.includes("PSG");

    if (isPSGHome) {
      // PSG joue à domicile
      if (match.homeScore > match.awayScore) {
        return { emoji: "🏆" };
      } else if (match.homeScore < match.awayScore) {
        return { emoji: "😢" };
      } else {
        return null; // Match nul
      }
    } else if (isPSGAway) {
      // PSG joue à l'extérieur
      if (match.awayScore > match.homeScore) {
        return { emoji: "🏆" };
      } else if (match.awayScore < match.homeScore) {
        return { emoji: "😢" };
      } else {
        return null; // Match nul
      }
    }

    return null;
  };

  const renderMatchCard = (match: Match) => {
    const psgResult = getPSGResult(match);
    
    return (
      <Card key={match.id} className="h-full">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">{match.competition}</CardTitle>
            <div className="flex items-center gap-2">
              {psgResult && (
                <Badge variant="outline" className="text-lg px-2 py-1">
                  {psgResult.emoji}
                </Badge>
              )}
              {match.status !== "FINISHED" && getStatusBadge(match.status)}
            </div>
          </div>
          {match.matchday && (
            <CardDescription>Journée {match.matchday}</CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
          <div className="flex items-center justify-between">
            {match.homeScore !== null && match.awayScore !== null && match.status === "FINISHED" ? (() => {
              const homeWins = match.homeScore > match.awayScore;
              const awayWins = match.awayScore > match.homeScore;
              const isDraw = match.homeScore === match.awayScore;
              
              return (
                <>
                  <div className="flex-1 flex items-center gap-2">
                    {match.additionalData?.homeTeamCrest && (
                      <img
                        src={match.additionalData.homeTeamCrest}
                        alt={`Logo ${match.homeTeam}`}
                        className="w-6 h-6 object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                    <p className={homeWins ? "font-bold" : "font-medium"}>{match.homeTeam}</p>
                  </div>
                  <div className="flex items-center gap-2 mx-4">
                    <span className={`text-2xl font-bold ${homeWins ? "text-green-600" : awayWins ? "text-red-600" : "text-muted-foreground"}`}>
                      {match.homeScore}
                    </span>
                    <span className="text-muted-foreground">-</span>
                    <span className={`text-2xl font-bold ${awayWins ? "text-green-600" : homeWins ? "text-red-600" : "text-muted-foreground"}`}>
                      {match.awayScore}
                    </span>
                  </div>
                  <div className="flex-1 text-right flex items-center justify-end gap-2">
                    <p className={awayWins ? "font-bold" : "font-medium"}>{match.awayTeam}</p>
                    {match.additionalData?.awayTeamCrest && (
                      <img
                        src={match.additionalData.awayTeamCrest}
                        alt={`Logo ${match.awayTeam}`}
                        className="w-6 h-6 object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    )}
                  </div>
                </>
              );
            })() : (
              <>
                <div className="flex-1 flex items-center gap-2">
                  {match.additionalData?.homeTeamCrest && (
                    <img
                      src={match.additionalData.homeTeamCrest}
                      alt={`Logo ${match.homeTeam}`}
                      className="w-6 h-6 object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}
                  <p className="font-medium">{match.homeTeam}</p>
                </div>
                <div className="mx-4 text-muted-foreground">vs</div>
                <div className="flex-1 text-right flex items-center justify-end gap-2">
                  <p className="font-medium">{match.awayTeam}</p>
                  {match.additionalData?.awayTeamCrest && (
                    <img
                      src={match.additionalData.awayTeamCrest}
                      alt={`Logo ${match.awayTeam}`}
                      className="w-6 h-6 object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none';
                      }}
                    />
                  )}
                </div>
              </>
            )}
          </div>
            <div className="pt-2 border-t">
              <p className="text-sm font-medium text-foreground">
                {formatDate(match.matchDate)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="container mx-auto py-10">
      <h1 className="text-3xl font-bold mb-6">Matchs du PSG</h1>
      <p className="text-muted-foreground mb-8">
        {matches.length} match{matches.length > 1 ? "s" : ""} trouvé{matches.length > 1 ? "s" : ""}
      </p>

      {matches.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Aucun match trouvé</CardTitle>
            <CardDescription>
              Aucun match n&apos;a été trouvé pour le PSG.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-12">
          {/* Section Matchs à venir */}
          {upcomingMatches.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-2xl font-semibold">Matchs à venir</h2>
                <Badge variant="outline" className="text-sm">
                  {upcomingMatches.length} match{upcomingMatches.length > 1 ? "s" : ""}
                </Badge>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {(showAllUpcoming ? upcomingMatches : upcomingMatches.slice(0, 2)).map(renderMatchCard)}
              </div>
              {upcomingMatches.length > 2 && !showAllUpcoming && (
                <div className="mt-6 flex justify-center">
                  <button
                    onClick={() => setShowAllUpcoming(true)}
                    className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors font-medium"
                  >
                    Voir les {upcomingMatches.length - 2} autres matchs à venir
                  </button>
                </div>
              )}
              {showAllUpcoming && upcomingMatches.length > 2 && (
                <div className="mt-6 flex justify-center">
                  <button
                    onClick={() => setShowAllUpcoming(false)}
                    className="px-6 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/90 transition-colors font-medium"
                  >
                    Afficher moins
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Section Matchs passés */}
          {pastMatches.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-6">
                <h2 className="text-2xl font-semibold">Matchs passés</h2>
                <Badge variant="secondary" className="text-sm">
                  {pastMatches.length} match{pastMatches.length > 1 ? "s" : ""}
                </Badge>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {pastMatches.map(renderMatchCard)}
              </div>
            </div>
          )}

          {/* Message si aucun match dans aucune catégorie */}
          {upcomingMatches.length === 0 && pastMatches.length === 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Aucun match trouvé</CardTitle>
                <CardDescription>
                  Aucun match n&apos;a été trouvé pour le PSG.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

