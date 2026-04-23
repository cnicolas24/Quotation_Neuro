// WISC-V Data Definitions (French version)

const WISC5 = {
    subtests: [
        { id: 'si', name: 'Similitudes', abbr: 'SI', index: 'ICV', color: '#3b82f6' },
        { id: 'vo', name: 'Vocabulaire', abbr: 'VO', index: 'ICV', color: '#3b82f6' },
        { id: 'cu', name: 'Cubes', abbr: 'CU', index: 'IVS', color: '#8b5cf6' },
        { id: 'pv', name: 'Puzzles visuels', abbr: 'PV', index: 'IVS', color: '#8b5cf6' },
        { id: 'ma', name: 'Matrices', abbr: 'MA', index: 'IRF', color: '#06b6d4' },
        { id: 'ba', name: 'Balances', abbr: 'BA', index: 'IRF', color: '#06b6d4' },
        { id: 'mc', name: 'Mémoire des chiffres', abbr: 'MC', index: 'IMT', color: '#f59e0b' },
        { id: 'mi', name: 'Mémoire des images', abbr: 'MI', index: 'IMT', color: '#f59e0b' },
        { id: 'co', name: 'Code', abbr: 'CO', index: 'IVT', color: '#ef4444' },
        { id: 'sy', name: 'Symboles', abbr: 'SY', index: 'IVT', color: '#ef4444' },
    ],

    indices: [
        { id: 'icv', name: 'Compréhension Verbale', abbr: 'ICV', color: '#3b82f6', subtests: ['si', 'vo'] },
        { id: 'ivs', name: 'Visuospatial', abbr: 'IVS', color: '#8b5cf6', subtests: ['cu', 'pv'] },
        { id: 'irf', name: 'Raisonnement Fluide', abbr: 'IRF', color: '#06b6d4', subtests: ['ma', 'ba'] },
        { id: 'imt', name: 'Mémoire de Travail', abbr: 'IMT', color: '#f59e0b', subtests: ['mc', 'mi'] },
        { id: 'ivt', name: 'Vitesse de Traitement', abbr: 'IVT', color: '#ef4444', subtests: ['co', 'sy'] },
    ],

    composites: [
        { id: 'qit', name: 'Quotient Intellectuel Total', abbr: 'QIT' },
        { id: 'iag', name: 'Indice d\'Aptitude Générale', abbr: 'IAG' },
    ],

    // Qualifiers for subtest scores (M=10, SD=3)
    getSubtestQualifier(score) {
        if (score === null || score === undefined || isNaN(score)) return { text: '', class: '' };
        if (score >= 16) return { text: 'Très élevé', class: 'qualifier-tres-eleve' };
        if (score >= 13) return { text: 'Élevé', class: 'qualifier-eleve' };
        if (score >= 11) return { text: 'Moyen fort', class: 'qualifier-moyen-fort' };
        if (score >= 9) return { text: 'Moyen', class: 'qualifier-moyen' };
        if (score >= 7) return { text: 'Moyen faible', class: 'qualifier-moyen-faible' };
        if (score >= 4) return { text: 'Faible', class: 'qualifier-faible' };
        return { text: 'Très faible', class: 'qualifier-tres-faible' };
    },

    // Qualifiers for composite/index scores (M=100, SD=15)
    getIndexQualifier(score) {
        if (score === null || score === undefined || isNaN(score)) return { text: '', class: '' };
        if (score >= 130) return { text: 'Très supérieur', class: 'qualifier-tres-eleve' };
        if (score >= 120) return { text: 'Supérieur', class: 'qualifier-eleve' };
        if (score >= 110) return { text: 'Moyen fort', class: 'qualifier-moyen-fort' };
        if (score >= 90) return { text: 'Moyen', class: 'qualifier-moyen' };
        if (score >= 80) return { text: 'Moyen faible', class: 'qualifier-moyen-faible' };
        if (score >= 70) return { text: 'Limite', class: 'qualifier-faible' };
        return { text: 'Très faible', class: 'qualifier-tres-faible' };
    },

    // Convert subtest score (M=10, SD=3) to approximate percentile
    subtestToPercentile(score) {
        if (score === null || score === undefined || isNaN(score)) return '';
        const z = (score - 10) / 3;
        return Math.round(this.zToPercentile(z));
    },

    // Convert index score (M=100, SD=15) to approximate percentile
    indexToPercentile(score) {
        if (score === null || score === undefined || isNaN(score)) return '';
        const z = (score - 100) / 15;
        return Math.round(this.zToPercentile(z));
    },

    // Z-score to percentile (approximation)
    zToPercentile(z) {
        // Using approximation of the normal CDF
        const a1 = 0.254829592;
        const a2 = -0.284496736;
        const a3 = 1.421413741;
        const a4 = -1.453152027;
        const a5 = 1.061405429;
        const p = 0.3275911;

        const sign = z < 0 ? -1 : 1;
        const absZ = Math.abs(z);
        const t = 1.0 / (1.0 + p * absZ);
        const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-absZ * absZ / 2);

        return (0.5 * (1.0 + sign * y)) * 100;
    },

    // Confidence interval for index scores (95%, SEM approximation)
    getConfidenceInterval95(score) {
        if (score === null || score === undefined || isNaN(score)) return '';
        // Approximate SEM for WISC-V indices is ~3-5 points; using 4.5 as average
        const sem = 4.5;
        const margin = Math.round(1.96 * sem);
        return `${score - margin}–${score + margin}`;
    },

    // Compute discrepancies between all index pairs
    computeDiscrepancies(indexScores) {
        const results = [];
        const indexIds = ['icv', 'ivs', 'irf', 'imt', 'ivt'];
        const indexNames = {
            icv: 'ICV', ivs: 'IVS', irf: 'IRF', imt: 'IMT', ivt: 'IVT',
            qit: 'QIT', iag: 'IAG'
        };

        // Pairwise index comparisons
        for (let i = 0; i < indexIds.length; i++) {
            for (let j = i + 1; j < indexIds.length; j++) {
                const a = indexScores[indexIds[i]];
                const b = indexScores[indexIds[j]];
                if (a && b) {
                    const diff = Math.abs(a - b);
                    let level, text;
                    if (diff >= 23) {
                        level = 'significant';
                        text = `Écart significatif (rare)`;
                    } else if (diff >= 15) {
                        level = 'notable';
                        text = `Écart notable`;
                    } else {
                        level = 'ok';
                        text = `Écart non significatif`;
                    }
                    results.push({
                        pair: `${indexNames[indexIds[i]]} vs ${indexNames[indexIds[j]]}`,
                        scoreA: a,
                        scoreB: b,
                        diff,
                        level,
                        text,
                        nameA: indexNames[indexIds[i]],
                        nameB: indexNames[indexIds[j]]
                    });
                }
            }
        }

        // QIT vs IAG comparison
        if (indexScores.qit && indexScores.iag) {
            const diff = Math.abs(indexScores.qit - indexScores.iag);
            let level = diff >= 10 ? 'notable' : 'ok';
            results.push({
                pair: 'QIT vs IAG',
                scoreA: indexScores.qit,
                scoreB: indexScores.iag,
                diff,
                level,
                text: diff >= 10
                    ? `Écart QIT-IAG notable : le QIT peut ne pas refléter fidèlement le potentiel intellectuel`
                    : `QIT et IAG cohérents`,
                nameA: 'QIT',
                nameB: 'IAG'
            });
        }

        // Sort by diff descending
        results.sort((a, b) => b.diff - a.diff);
        return results;
    },

    // Check for intra-index subtest scatter
    computeSubtestScatter(subtestScores) {
        const results = [];
        for (const index of this.indices) {
            const scores = index.subtests
                .map(id => subtestScores[id])
                .filter(s => s !== null && s !== undefined && !isNaN(s));

            if (scores.length === 2) {
                const diff = Math.abs(scores[0] - scores[1]);
                if (diff >= 5) {
                    const subtestNames = index.subtests.map(id =>
                        this.subtests.find(s => s.id === id).abbr
                    );
                    results.push({
                        index: index.abbr,
                        subtests: subtestNames,
                        scores,
                        diff,
                        text: `Hétérogénéité intra-${index.abbr} : écart de ${diff} points entre ${subtestNames[0]} (${scores[0]}) et ${subtestNames[1]} (${scores[1]}). L'indice composite doit être interprété avec prudence.`
                    });
                }
            }
        }
        return results;
    }
};
