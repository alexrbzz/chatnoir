const API_BASE_URL = "https://api.football-data.org/v4";

export interface Team {
  id: number;
  name: string;
  shortName?: string;
  tla?: string;
  crest?: string;
}

export interface Score {
  winner?: string | null;
  duration?: string;
  fullTime?: {
    home?: number | null;
    away?: number | null;
  };
  halfTime?: {
    home?: number | null;
    away?: number | null;
  };
}

export interface Match {
  id: number;
  utcDate: string;
  status: string;
  matchday?: number | null;
  stage?: string | null;
  group?: string | null;
  homeTeam: Team;
  awayTeam: Team;
  score: Score;
  competition?: {
    id: number;
    name: string;
    code?: string;
    type?: string;
    emblem?: string;
  };
  area?: {
    id: number;
    name: string;
    code?: string;
    flag?: string;
  };
  season?: {
    id: number;
    startDate: string;
    endDate: string;
    currentMatchday?: number;
  };
}

export interface MatchesResponse {
  matches: Match[];
  resultSet?: {
    count: number;
    competitions?: string;
    first?: string;
    last?: string;
    played?: number;
    wins?: number;
    draws?: number;
    losses?: number;
  };
  filters?: Record<string, any>;
}

export async function fetchPSGMatches(token: string): Promise<Match[]> {
  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/api/football-data.ts:41',message:'fetchPSGMatches entry',data:{hasToken:!!token,tokenLength:token?.length||0},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,B'})}).catch(()=>{});
  // #endregion
  const PSG_TEAM_ID = 524;
  const url = `${API_BASE_URL}/teams/${PSG_TEAM_ID}/matches`;
  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/api/football-data.ts:44',message:'Before API fetch',data:{url,teamId:PSG_TEAM_ID},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  // #endregion

  const response = await fetch(url, {
    headers: {
      "X-Auth-Token": token,
    },
  });
  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/api/football-data.ts:51',message:'After API fetch',data:{status:response.status,statusText:response.statusText,ok:response.ok},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  // #endregion

  if (!response.ok) {
    // #region agent log
    const errorText = await response.text().catch(()=>'failed to read');
    console.error('[DEBUG] API Error:', { status: response.status, statusText: response.statusText, url, errorBody: errorText });
    fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/api/football-data.ts:60',message:'API response not ok',data:{status:response.status,statusText:response.statusText,url,errorBody:errorText.substring(0,200)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorText.substring(0, 100)}`);
  }

  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/api/football-data.ts:56',message:'Before JSON parse',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
  // #endregion
  const data: MatchesResponse = await response.json();
  // #region agent log
  fetch('http://127.0.0.1:7244/ingest/8bb6dd33-ff36-4bd9-98fd-9778d4de8410',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'lib/api/football-data.ts:75',message:'After JSON parse',data:{hasMatches:!!data.matches,matchesCount:data.matches?.length||0,hasResultSet:!!data.resultSet},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
  // #endregion
  return data.matches || [];
}

export async function fetchTeamMatches(
  teamId: number,
  token: string
): Promise<Match[]> {
  const url = `${API_BASE_URL}/teams/${teamId}/matches`;

  const response = await fetch(url, {
    headers: {
      "X-Auth-Token": token,
    },
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status} ${response.statusText}`);
  }

  const data: MatchesResponse = await response.json();
  return data.matches;
}

