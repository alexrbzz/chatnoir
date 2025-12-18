import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { matches } from "@/lib/db/schema";
import { fetchPSGMatches } from "@/lib/api/football-data";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/matches/psg/route.ts:7',message:'GET handler entry',data:{hasToken:!!process.env.FOOTBALL_DATA_API_TOKEN,tokenLength:process.env.FOOTBALL_DATA_API_TOKEN?.length||0,hasDbUrl:!!process.env.DATABASE_URL},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,C'})}).catch(()=>{});
    // #endregion
    const token = process.env.FOOTBALL_DATA_API_TOKEN;

    if (!token) {
      // #region agent log
      fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/matches/psg/route.ts:12',message:'Token missing',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
      return NextResponse.json(
        { error: "FOOTBALL_DATA_API_TOKEN is not configured" },
        { status: 500 }
      );
    }

    // Récupérer les matchs depuis l'API externe
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/matches/psg/route.ts:19',message:'Before fetchPSGMatches call',data:{tokenPrefix:token.substring(0,5)+'...'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const apiMatches = await fetchPSGMatches(token);
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/matches/psg/route.ts:20',message:'After fetchPSGMatches call',data:{matchesCount:apiMatches?.length||0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B,D'})}).catch(()=>{});
    // #endregion

    // Sauvegarder/mettre à jour les matchs en base de données
    // #region agent log
    fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/matches/psg/route.ts:22',message:'Before DB operations',data:{matchesToProcess:apiMatches.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
    // #endregion
    const savedMatches = await Promise.all(
      apiMatches.map(async (apiMatch) => {
        const matchData = {
          matchId: apiMatch.id,
          homeTeam: apiMatch.homeTeam.name,
          awayTeam: apiMatch.awayTeam.name,
          homeTeamId: apiMatch.homeTeam.id,
          awayTeamId: apiMatch.awayTeam.id,
          competition: apiMatch.competition?.name || "Unknown",
          competitionId: apiMatch.competition?.id,
          matchDate: new Date(apiMatch.utcDate),
          status: apiMatch.status,
          homeScore: apiMatch.score.fullTime?.home ?? null,
          awayScore: apiMatch.score.fullTime?.away ?? null,
          matchday: apiMatch.matchday ?? null,
          stage: apiMatch.stage ?? null,
          additionalData: {
            halfTime: apiMatch.score.halfTime,
            group: apiMatch.group,
            homeTeamCrest: apiMatch.homeTeam.crest,
            awayTeamCrest: apiMatch.awayTeam.crest,
            winner: apiMatch.score.winner,
            duration: apiMatch.score.duration,
          },
          updatedAt: new Date(),
        };

        // Utiliser upsert pour éviter les doublons (INSERT ... ON CONFLICT DO UPDATE)
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/matches/psg/route.ts:64',message:'Before upsert',data:{matchId:apiMatch.id},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'C'})}).catch(()=>{});
        // #endregion
        
        // Données pour l'update (sans matchId car c'est la clé de conflit)
        const { matchId, ...updateData } = matchData;
        
        const [result] = await db
          .insert(matches)
          .values(matchData)
          .onConflictDoUpdate({
            target: matches.matchId,
            set: updateData,
          })
          .returning();
        // #region agent log
        fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/matches/psg/route.ts:75',message:'After upsert',data:{resultId:result?.id,matchId:result?.matchId},timestamp:Date.now(),sessionId:'debug-session',runId:'run2',hypothesisId:'C'})}).catch(()=>{});
        // #endregion
        return result;
      })
    );

    return NextResponse.json({
      success: true,
      count: savedMatches.length,
      matches: savedMatches,
    });
  } catch (error) {
    // #region agent log
    const errorDetails = {
      errorType: error?.constructor?.name,
      errorMessage: error instanceof Error ? error.message : 'unknown',
      errorStack: error instanceof Error ? error.stack?.substring(0, 500) : 'no stack'
    };
    console.error('[DEBUG] Error fetching PSG matches:', errorDetails);
    fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'app/api/matches/psg/route.ts:93',message:'Error caught',data:errorDetails,timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B,C,D'})}).catch(()=>{});
    // #endregion
    console.error("Error fetching PSG matches:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch PSG matches",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

