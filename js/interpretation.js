// AI-assisted interpretation engine (rule-based draft generation)

const Interpretation = {

    generate(subtestScores, indexScores, discrepancies, scatterResults) {
        const sections = [];

        // 1. Global intellectual functioning
        sections.push(this.globalFunctioning(indexScores));

        // 2. Index-by-index analysis
        sections.push(this.indexAnalysis(indexScores, subtestScores));

        // 3. Cross-index profile analysis
        sections.push(this.profileAnalysis(indexScores, discrepancies));

        // 4. Intra-index heterogeneity
        if (scatterResults.length > 0) {
            sections.push(this.scatterAnalysis(scatterResults));
        }

        // 5. Clinical hypotheses
        sections.push(this.clinicalHypotheses(indexScores, discrepancies));

        return sections.join('');
    },

    globalFunctioning(indexScores) {
        const qit = indexScores.qit;
        const iag = indexScores.iag;
        let html = '<p><strong>Fonctionnement intellectuel global</strong></p>';

        if (!qit) {
            html += '<p>Le QIT n\'a pas été renseigné.</p>';
            return html;
        }

        const qitQ = WISC5.getIndexQualifier(qit);
        const qitP = WISC5.indexToPercentile(qit);
        const ci = WISC5.getConfidenceInterval95(qit);

        html += `<p>Le Quotient Intellectuel Total (QIT) se situe à ${qit} (IC 95% : ${ci}), correspondant au ${qitP}e percentile, ce qui le place dans la zone <em>${qitQ.text.toLowerCase()}</em>. `;

        if (iag) {
            const diff = Math.abs(qit - iag);
            if (diff >= 10) {
                html += `Toutefois, un écart de ${diff} points est observé entre le QIT (${qit}) et l'IAG (${iag}). `;
                if (iag > qit) {
                    html += `L'IAG, qui exclut la mémoire de travail et la vitesse de traitement, est supérieur au QIT, suggérant que les capacités de raisonnement de l'enfant sont mieux reflétées par l'IAG (${iag}, ${WISC5.indexToPercentile(iag)}e percentile). `;
                } else {
                    html += `Le QIT est supérieur à l'IAG, ce qui indique une contribution positive de la mémoire de travail et/ou de la vitesse de traitement au score global. `;
                }
            } else {
                html += `Le QIT et l'IAG (${iag}) sont cohérents, confirmant la représentativité du score global. `;
            }
        }

        // Check homogeneity of index scores
        const indexIds = ['icv', 'ivs', 'irf', 'imt', 'ivt'];
        const scores = indexIds.map(id => indexScores[id]).filter(s => s);
        if (scores.length >= 3) {
            const range = Math.max(...scores) - Math.min(...scores);
            if (range >= 23) {
                html += `Le profil est <strong>hétérogène</strong> (étendue de ${range} points entre les indices), ce qui invite à interpréter le QIT avec prudence en tant que mesure unitaire de l'intelligence.</p>`;
            } else {
                html += `Le profil est relativement <strong>homogène</strong>, le QIT constituant un bon résumé du fonctionnement intellectuel global.</p>`;
            }
        } else {
            html += '</p>';
        }

        return html;
    },

    indexAnalysis(indexScores, subtestScores) {
        let html = '<p><strong>Analyse par domaine</strong></p>';

        const analyses = [
            {
                id: 'icv', name: 'Compréhension Verbale (ICV)',
                desc: 'capacités de raisonnement verbal, de formation de concepts verbaux et de connaissances acquises',
                subtests: [
                    { id: 'si', name: 'Similitudes', desc: 'raisonnement verbal abstrait et formation de concepts' },
                    { id: 'vo', name: 'Vocabulaire', desc: 'connaissances lexicales et expression verbale' },
                ]
            },
            {
                id: 'ivs', name: 'Visuospatial (IVS)',
                desc: 'capacités d\'analyse et de synthèse visuospatiales',
                subtests: [
                    { id: 'cu', name: 'Cubes', desc: 'analyse visuospatiale et construction' },
                    { id: 'pv', name: 'Puzzles visuels', desc: 'raisonnement visuospatial et rotation mentale' },
                ]
            },
            {
                id: 'irf', name: 'Raisonnement Fluide (IRF)',
                desc: 'capacités de raisonnement inductif et quantitatif, indépendamment des connaissances acquises',
                subtests: [
                    { id: 'ma', name: 'Matrices', desc: 'raisonnement inductif non verbal' },
                    { id: 'ba', name: 'Balances', desc: 'raisonnement quantitatif et analogique' },
                ]
            },
            {
                id: 'imt', name: 'Mémoire de Travail (IMT)',
                desc: 'capacités de maintien et de manipulation d\'informations en mémoire à court terme',
                subtests: [
                    { id: 'mc', name: 'Mémoire des chiffres', desc: 'mémoire de travail auditive (empan endroit, envers, séquentiel)' },
                    { id: 'mi', name: 'Mémoire des images', desc: 'mémoire de travail visuelle' },
                ]
            },
            {
                id: 'ivt', name: 'Vitesse de Traitement (IVT)',
                desc: 'rapidité et efficacité du traitement de l\'information visuelle',
                subtests: [
                    { id: 'co', name: 'Code', desc: 'vitesse graphomotrice et apprentissage associatif' },
                    { id: 'sy', name: 'Symboles', desc: 'vitesse de discrimination visuelle' },
                ]
            },
        ];

        for (const analysis of analyses) {
            const score = indexScores[analysis.id];
            if (!score) continue;

            const q = WISC5.getIndexQualifier(score);
            const p = WISC5.indexToPercentile(score);

            html += `<p><em>${analysis.name}</em> : L'indice se situe à ${score} (${p}e percentile), dans la zone <em>${q.text.toLowerCase()}</em>, reflétant des ${analysis.desc} ${this.levelDescription(score)}. `;

            // Subtest details
            const stScores = analysis.subtests
                .map(st => ({ ...st, score: subtestScores[st.id] }))
                .filter(st => st.score);

            if (stScores.length === 2) {
                const diff = Math.abs(stScores[0].score - stScores[1].score);
                if (diff >= 5) {
                    html += `On note une hétérogénéité au sein de cet indice : ${stScores[0].name} (${stScores[0].score}) vs ${stScores[1].name} (${stScores[1].score}), avec un écart de ${diff} points. `;
                    const stronger = stScores[0].score > stScores[1].score ? stScores[0] : stScores[1];
                    const weaker = stScores[0].score > stScores[1].score ? stScores[1] : stScores[0];
                    html += `Les compétences en ${stronger.desc} apparaissent mieux préservées que celles en ${weaker.desc}. `;
                } else {
                    html += `Les deux subtests sont homogènes (${stScores[0].name} : ${stScores[0].score}, ${stScores[1].name} : ${stScores[1].score}). `;
                }
            }

            html += '</p>';
        }

        return html;
    },

    profileAnalysis(indexScores, discrepancies) {
        const significant = discrepancies.filter(d => d.level === 'significant' || d.level === 'notable');
        if (significant.length === 0) {
            return '<p><strong>Profil inter-indices</strong></p><p>Le profil inter-indices est relativement homogène, sans écart notable entre les différents domaines cognitifs évalués.</p>';
        }

        let html = '<p><strong>Profil inter-indices</strong></p>';
        html += '<p>L\'analyse des écarts inter-indices met en évidence les dissociations suivantes :</p><ul>';

        for (const d of significant) {
            const stronger = d.scoreA > d.scoreB ? d.nameA : d.nameB;
            const weaker = d.scoreA > d.scoreB ? d.nameB : d.nameA;
            const strongerScore = Math.max(d.scoreA, d.scoreB);
            const weakerScore = Math.min(d.scoreA, d.scoreB);

            html += `<li>${stronger} (${strongerScore}) significativement supérieur à ${weaker} (${weakerScore}), écart de ${d.diff} points. `;

            // Add clinical context for common patterns
            html += this.dissociationContext(stronger, weaker);
            html += '</li>';
        }

        html += '</ul>';
        return html;
    },

    scatterAnalysis(scatterResults) {
        let html = '<p><strong>Hétérogénéité intra-indices</strong></p><ul>';
        for (const s of scatterResults) {
            html += `<li>${s.text}</li>`;
        }
        html += '</ul>';
        return html;
    },

    clinicalHypotheses(indexScores, discrepancies) {
        let html = '<p><strong>Hypothèses cliniques à explorer</strong></p><ul>';
        let hasHypothesis = false;

        const imt = indexScores.imt;
        const ivt = indexScores.ivt;
        const icv = indexScores.icv;
        const irf = indexScores.irf;
        const ivs = indexScores.ivs;
        const qit = indexScores.qit;

        // Working memory + Processing speed weakness pattern (ADHD-like)
        if (imt && ivt && imt < 90 && ivt < 90) {
            const avgOther = [icv, ivs, irf].filter(s => s).reduce((a, b) => a + b, 0) /
                             [icv, ivs, irf].filter(s => s).length;
            if (avgOther - ((imt + ivt) / 2) >= 10) {
                html += '<li><strong>Profil compatible avec des difficultés attentionnelles / exécutives :</strong> faiblesse conjointe en mémoire de travail et vitesse de traitement, contrastant avec des capacités de raisonnement mieux préservées. À mettre en lien avec les observations cliniques et les questionnaires comportementaux (ex. : Conners, BRIEF).</li>';
                hasHypothesis = true;
            }
        }

        // Processing speed weakness only
        if (ivt && ivt < 85 && icv && irf) {
            const avgReasoning = (icv + irf) / 2;
            if (avgReasoning - ivt >= 15) {
                html += '<li><strong>Lenteur de traitement :</strong> la vitesse de traitement est significativement inférieure aux capacités de raisonnement. Cela peut impacter les performances scolaires dans les tâches chronométrées, sans refléter un déficit intellectuel. Des aménagements (temps supplémentaire) pourraient être bénéfiques.</li>';
                hasHypothesis = true;
            }
        }

        // Working memory weakness only
        if (imt && imt < 85 && icv && irf) {
            const avgOther = (icv + irf) / 2;
            if (avgOther - imt >= 15) {
                html += '<li><strong>Fragilité en mémoire de travail :</strong> les capacités de maintien et manipulation de l\'information sont significativement inférieures au potentiel de raisonnement. Cela peut affecter le suivi d\'instructions complexes, le calcul mental et la compréhension de textes longs.</li>';
                hasHypothesis = true;
            }
        }

        // Verbal > Nonverbal discrepancy
        if (icv && ivs && irf && icv > ivs && icv > irf && (icv - Math.min(ivs, irf)) >= 15) {
            html += '<li><strong>Profil verbal > non verbal :</strong> les compétences verbales sont nettement supérieures aux compétences visuospatiales/non verbales. Ce profil peut s\'observer dans le contexte de troubles visuospatiaux ou de dyspraxie visuoconstructive.</li>';
            hasHypothesis = true;
        }

        // Nonverbal > Verbal discrepancy
        if (icv && ivs && irf && icv < ivs && icv < irf && (Math.min(ivs, irf) - icv) >= 15) {
            html += '<li><strong>Profil non verbal > verbal :</strong> les compétences non verbales sont nettement supérieures aux compétences verbales. Ce profil peut s\'observer dans un contexte de troubles du langage, de bilinguisme, ou de milieu socio-éducatif défavorisé.</li>';
            hasHypothesis = true;
        }

        // High potential
        if (qit && qit >= 130) {
            html += '<li><strong>Haut potentiel intellectuel :</strong> le QIT se situe à 2 écarts-types ou plus au-dessus de la moyenne. À discuter en termes de besoins éducatifs spécifiques et d\'éventuelle dyssynchronie développementale.</li>';
            hasHypothesis = true;
        }

        // Intellectual disability range
        if (qit && qit < 70) {
            html += '<li><strong>Fonctionnement intellectuel dans la zone de déficience :</strong> le QIT se situe à plus de 2 écarts-types en dessous de la moyenne. Ce résultat doit être mis en perspective avec le fonctionnement adaptatif (ex. : Vineland) et le contexte clinique global.</li>';
            hasHypothesis = true;
        }

        if (!hasHypothesis) {
            html += '<li>Le profil ne met pas en évidence de dissociation majeure suggérant un pattern clinique spécifique. L\'interprétation doit s\'appuyer sur l\'ensemble du bilan et l\'anamnèse.</li>';
        }

        html += '</ul>';
        html += '<p><em>Note : Ces hypothèses sont générées automatiquement et doivent être confrontées aux observations cliniques, à l\'anamnèse et aux résultats des autres épreuves du bilan.</em></p>';
        return html;
    },

    // Helper: describe level
    levelDescription(score) {
        if (score >= 120) return 'se situant au-dessus de la moyenne attendue pour l\'âge';
        if (score >= 110) return 'légèrement au-dessus de la moyenne';
        if (score >= 90) return 'dans les limites de la moyenne';
        if (score >= 80) return 'légèrement en dessous de la moyenne';
        if (score >= 70) return 'en dessous de la moyenne, dans la zone limite';
        return 'nettement en dessous de la moyenne';
    },

    // Helper: clinical context for common dissociation patterns
    dissociationContext(stronger, weaker) {
        const patterns = {
            'ICV>IVT': 'Ce pattern peut refléter une lenteur d\'exécution sans atteinte du raisonnement verbal.',
            'ICV>IMT': 'Les connaissances verbales sont bien développées malgré des difficultés de mémoire de travail.',
            'IRF>IVT': 'Le raisonnement est préservé malgré une lenteur d\'exécution, suggérant un profil où le temps supplémentaire pourrait être bénéfique.',
            'IRF>IMT': 'Les capacités de raisonnement dépassent les ressources en mémoire de travail.',
            'IVS>IVT': 'Les compétences visuospatiales sont préservées malgré une lenteur dans les tâches de balayage visuel rapide.',
            'IMT>IVT': 'La mémoire de travail est mieux préservée que la vitesse de traitement.',
            'IVT>IMT': 'La vitesse de traitement est mieux préservée que la mémoire de travail.',
        };

        const key = `${stronger}>${weaker}`;
        return patterns[key] || '';
    }
};
