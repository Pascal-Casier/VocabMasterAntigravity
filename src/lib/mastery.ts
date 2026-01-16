/**
 * Calculate mastery level (1-5) based on success rate
 */
export function calculateMasteryLevel(correctAnswers: number, totalAttempts: number): number {
    if (totalAttempts === 0) return 1;

    const successRate = correctAnswers / totalAttempts;

    if (successRate >= 0.9) return 5; // 90%+ = Mastered
    if (successRate >= 0.75) return 4; // 75-89% = Very Good
    if (successRate >= 0.6) return 3;  // 60-74% = Good
    if (successRate >= 0.4) return 2;  // 40-59% = Learning
    return 1;                           // <40% = Beginner
}

/**
 * Get color for mastery level
 */
export function getMasteryColor(level: number): string {
    switch (level) {
        case 5: return '#10b981'; // green
        case 4: return '#84cc16'; // lime
        case 3: return '#eab308'; // yellow
        case 2: return '#f97316'; // orange
        case 1: return '#ef4444'; // red
        default: return '#6b7280'; // gray
    }
}

/**
 * Get label for mastery level
 */
export function getMasteryLabel(level: number): string {
    switch (level) {
        case 5: return 'Maîtrisé';
        case 4: return 'Très bien';
        case 3: return 'Bien';
        case 2: return 'En apprentissage';
        case 1: return 'Débutant';
        default: return 'Non évalué';
    }
}
