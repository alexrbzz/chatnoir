interface Match {
  id: number;
  matchDate: string;
  status: string;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: string;
  awayTeam: string;
}

interface Presence {
  id: number;
  userId: number;
  matchId: number;
  userName: string;
}

interface User {
  id: number;
  name: string;
}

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

/**
 * Détermine si le PSG a perdu un match
 */
function isPSGDefeat(match: Match): boolean {
  if (match.status !== "FINISHED" || match.homeScore === null || match.awayScore === null) {
    return false;
  }

  const isPSGHome = match.homeTeam.includes("Paris Saint-Germain") || match.homeTeam.includes("PSG");
  const isPSGAway = match.awayTeam.includes("Paris Saint-Germain") || match.awayTeam.includes("PSG");

  if (isPSGHome) {
    return match.homeScore < match.awayScore;
  } else if (isPSGAway) {
    return match.awayScore < match.homeScore;
  }

  return false;
}

/**
 * Calcule les statistiques de poisse pour chaque utilisateur
 */
export function calculatePoisseStats(
  matches: Match[],
  presences: Presence[],
  users: User[]
): PoisseStats[] {
  // Trier les matchs par date
  const sortedMatches = [...matches].sort(
    (a, b) => new Date(a.matchDate).getTime() - new Date(b.matchDate).getTime()
  );

  // Pour chaque utilisateur, calculer les stats
  return users.map((user) => {
    const userPresences = presences.filter((p) => p.userId === user.id);
    const presenceMatchIds = new Set(userPresences.map((p) => p.matchId));

    // Trouver les matchs où l'utilisateur était présent
    const matchesWherePresent = sortedMatches.filter((m) =>
      presenceMatchIds.has(m.id)
    );

    // Compter les défaites quand présent
    const defeatsWhenPresent = matchesWherePresent.filter(isPSGDefeat);

    // Calculer les séries de défaites
    let longestStreak = 0;
    let currentStreak = 0;
    let maxCurrentStreak = 0;

    for (const match of sortedMatches) {
      if (presenceMatchIds.has(match.id)) {
        if (isPSGDefeat(match)) {
          currentStreak++;
          maxCurrentStreak = Math.max(maxCurrentStreak, currentStreak);
        } else {
          longestStreak = Math.max(longestStreak, currentStreak);
          currentStreak = 0;
        }
      }
    }
    longestStreak = Math.max(longestStreak, maxCurrentStreak);

    // Calculer le score de poisse
    // Basé sur : nombre de défaites + longueur de la série la plus longue + série actuelle
    const poisseScore =
      defeatsWhenPresent.length * 10 +
      longestStreak * 50 +
      maxCurrentStreak * 30;

    const defeatRate =
      matchesWherePresent.length > 0
        ? (defeatsWhenPresent.length / matchesWherePresent.length) * 100
        : 0;

    return {
      userId: user.id,
      userName: user.name,
      totalPresences: matchesWherePresent.length,
      totalDefeats: defeatsWhenPresent.length,
      longestLossStreak: longestStreak,
      currentLossStreak: maxCurrentStreak,
      poisseScore,
      defeatRate,
    };
  });
}

/**
 * Trie les utilisateurs par score de poisse (du plus poisseux au moins poisseux)
 */
export function sortByPoisse(stats: PoisseStats[]): PoisseStats[] {
  return [...stats].sort((a, b) => {
    // D'abord par score de poisse décroissant
    if (b.poisseScore !== a.poisseScore) {
      return b.poisseScore - a.poisseScore;
    }
    // Ensuite par série de défaites la plus longue
    if (b.longestLossStreak !== a.longestLossStreak) {
      return b.longestLossStreak - a.longestLossStreak;
    }
    // Enfin par taux de défaite
    return b.defeatRate - a.defeatRate;
  });
}

