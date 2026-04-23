// Chart rendering for cognitive profiles

const Charts = {
    indicesChart: null,
    subtestsChart: null,

    // Color palette for indices
    indexColors: {
        icv: '#3b82f6',
        ivs: '#8b5cf6',
        irf: '#06b6d4',
        imt: '#f59e0b',
        ivt: '#ef4444',
        qit: '#1f2937',
        iag: '#6b7280',
    },

    // Draw normative band plugin
    normativeBandPlugin: {
        id: 'normativeBand',
        beforeDraw(chart) {
            const { ctx, chartArea, scales } = chart;
            if (!chartArea || !scales.y) return;

            const yAxis = scales.y;
            const isSubtest = chart.config.options._isSubtest;
            const mean = isSubtest ? 10 : 100;
            const sd = isSubtest ? 3 : 15;

            // Draw bands
            const bands = [
                { min: mean - 2 * sd, max: mean - sd, color: 'rgba(239, 68, 68, 0.08)' },
                { min: mean - sd, max: mean + sd, color: 'rgba(34, 197, 94, 0.08)' },
                { min: mean + sd, max: mean + 2 * sd, color: 'rgba(59, 130, 246, 0.08)' },
            ];

            for (const band of bands) {
                const top = yAxis.getPixelForValue(Math.min(band.max, yAxis.max));
                const bottom = yAxis.getPixelForValue(Math.max(band.min, yAxis.min));
                ctx.fillStyle = band.color;
                ctx.fillRect(chartArea.left, top, chartArea.width, bottom - top);
            }

            // Draw mean line
            const meanY = yAxis.getPixelForValue(mean);
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.lineWidth = 1;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(chartArea.left, meanY);
            ctx.lineTo(chartArea.right, meanY);
            ctx.stroke();
            ctx.setLineDash([]);
        }
    },

    renderIndicesChart(indexScores) {
        const canvas = document.getElementById('chart-indices');
        if (this.indicesChart) this.indicesChart.destroy();

        const labels = [];
        const data = [];
        const colors = [];
        const borderColors = [];

        const allIndices = [...WISC5.indices, ...WISC5.composites];
        for (const idx of allIndices) {
            const score = indexScores[idx.id];
            if (score !== null && score !== undefined && !isNaN(score)) {
                labels.push(idx.abbr);
                data.push(score);
                const c = this.indexColors[idx.id] || '#6b7280';
                colors.push(c + '99');
                borderColors.push(c);
            }
        }

        this.indicesChart = new Chart(canvas, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Score composite',
                    data,
                    backgroundColor: colors,
                    borderColor: borderColors,
                    borderWidth: 2,
                    borderRadius: 4,
                }]
            },
            options: {
                _isSubtest: false,
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            afterLabel(ctx) {
                                const score = ctx.raw;
                                const q = WISC5.getIndexQualifier(score);
                                const p = WISC5.indexToPercentile(score);
                                return `Percentile: ${p}\nQualificatif: ${q.text}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        min: 40,
                        max: 160,
                        ticks: {
                            stepSize: 15,
                            callback(value) {
                                const labels = { 40: '', 55: '', 70: 'Limite', 85: 'Moyen faible', 100: 'Moyen', 115: 'Moyen fort', 130: 'Supérieur', 145: '', 160: '' };
                                return labels[value] !== undefined ? `${value} ${labels[value]}` : value;
                            }
                        }
                    }
                }
            },
            plugins: [this.normativeBandPlugin]
        });
    },

    renderSubtestsChart(subtestScores) {
        const canvas = document.getElementById('chart-subtests');
        if (this.subtestsChart) this.subtestsChart.destroy();

        const labels = [];
        const data = [];
        const colors = [];
        const borderColors = [];

        for (const st of WISC5.subtests) {
            const score = subtestScores[st.id];
            labels.push(st.abbr);
            data.push(score !== null && score !== undefined && !isNaN(score) ? score : null);
            colors.push(st.color + '99');
            borderColors.push(st.color);
        }

        this.subtestsChart = new Chart(canvas, {
            type: 'bar',
            data: {
                labels,
                datasets: [{
                    label: 'Note standard',
                    data,
                    backgroundColor: colors,
                    borderColor: borderColors,
                    borderWidth: 2,
                    borderRadius: 4,
                }]
            },
            options: {
                _isSubtest: true,
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            afterLabel(ctx) {
                                const score = ctx.raw;
                                if (!score) return '';
                                const q = WISC5.getSubtestQualifier(score);
                                const p = WISC5.subtestToPercentile(score);
                                return `Percentile: ${p}\nQualificatif: ${q.text}`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        min: 1,
                        max: 19,
                        ticks: {
                            stepSize: 3,
                            callback(value) {
                                const labels = { 1: 'Très faible', 4: 'Faible', 7: 'Moyen faible', 10: 'Moyen', 13: 'Élevé', 16: 'Très élevé', 19: '' };
                                return labels[value] !== undefined ? `${value} ${labels[value]}` : value;
                            }
                        }
                    }
                }
            },
            plugins: [this.normativeBandPlugin]
        });
    },

    // Convert chart to base64 image for export
    getIndicesChartImage() {
        return this.indicesChart ? this.indicesChart.toBase64Image() : null;
    },

    getSubtestsChartImage() {
        return this.subtestsChart ? this.subtestsChart.toBase64Image() : null;
    }
};
