// Word/PDF export functionality

const Export = {

    async exportToWord(patientInfo, subtestScores, indexScores, interpretationHtml, chartsData) {
        try {
            const children = [];

            // Title
            children.push(new docx.Paragraph({
                alignment: docx.AlignmentType.CENTER,
                spacing: { after: 200 },
                children: [new docx.TextRun({
                    text: 'BILAN NEUROPSYCHOLOGIQUE',
                    bold: true, size: 32, font: 'Calibri',
                })]
            }));

            children.push(new docx.Paragraph({
                alignment: docx.AlignmentType.CENTER,
                spacing: { after: 400 },
                children: [new docx.TextRun({
                    text: 'Évaluation intellectuelle — WISC-V',
                    size: 24, font: 'Calibri', italics: true, color: '666666',
                })]
            }));

            // Patient info
            children.push(this.heading('Informations du patient'));
            children.push(this.infoParagraph('Patient', patientInfo.name || '—'));
            children.push(this.infoParagraph('Date de naissance', patientInfo.dob || '—'));
            children.push(this.infoParagraph('Âge au moment du bilan', patientInfo.age || '—'));
            children.push(this.infoParagraph('Date d\'évaluation', patientInfo.evalDate || '—'));
            children.push(this.infoParagraph('Motif de consultation', patientInfo.referralReason || '—'));
            children.push(this.infoParagraph('Adressé par', patientInfo.referralBy || '—'));
            children.push(new docx.Paragraph({ spacing: { after: 200 }, children: [] }));

            // Scores table - Subtests
            children.push(this.heading('Résultats — Subtests'));
            children.push(this.buildSubtestsTable(subtestScores));
            children.push(new docx.Paragraph({ spacing: { after: 200 }, children: [] }));

            // Scores table - Indices
            children.push(this.heading('Résultats — Indices composites'));
            children.push(this.buildIndicesTable(indexScores));
            children.push(new docx.Paragraph({ spacing: { after: 200 }, children: [] }));

            // Charts
            if (chartsData.indices || chartsData.subtests) {
                children.push(this.heading('Profil cognitif'));

                if (chartsData.indices) {
                    const imgParagraph = this.createChartImage(chartsData.indices, 'Indices composites');
                    if (imgParagraph) children.push(...imgParagraph);
                }

                if (chartsData.subtests) {
                    const imgParagraph = this.createChartImage(chartsData.subtests, 'Profil des subtests');
                    if (imgParagraph) children.push(...imgParagraph);
                }
            }

            // Interpretation
            children.push(this.heading('Interprétation des résultats'));
            const interpParagraphs = this.htmlToDocxParagraphs(interpretationHtml);
            children.push(...interpParagraphs);

            // Footer note
            children.push(new docx.Paragraph({ spacing: { before: 400 }, children: [] }));
            children.push(new docx.Paragraph({
                spacing: { after: 200 },
                children: [new docx.TextRun({
                    text: 'Document généré par NeuroProfile — Les interprétations automatiques doivent être révisées par le clinicien.',
                    size: 18, font: 'Calibri', italics: true, color: '999999',
                })]
            }));

            const doc = new docx.Document({
                numbering: {
                    config: [{
                        reference: 'bullet-list',
                        levels: [{
                            level: 0,
                            format: docx.LevelFormat.BULLET,
                            text: '\u2022',
                            alignment: docx.AlignmentType.LEFT,
                            style: { paragraph: { indent: { left: 720, hanging: 360 } } }
                        }]
                    }]
                },
                sections: [{
                    properties: {
                        page: {
                            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
                        }
                    },
                    children
                }]
            });

            const blob = await docx.Packer.toBlob(doc);
            const fileName = `Bilan_WISC5_${(patientInfo.name || 'patient').replace(/\s+/g, '_')}_${patientInfo.evalDate || 'date'}.docx`;
            saveAs(blob, fileName);

        } catch (err) {
            console.error('Export error:', err);
            alert('Erreur lors de l\'export Word : ' + err.message);
        }
    },

    createChartImage(base64Data, title) {
        try {
            const imgData = base64Data.split(',')[1];
            const imgBuffer = Uint8Array.from(atob(imgData), c => c.charCodeAt(0));
            return [
                new docx.Paragraph({
                    spacing: { after: 100 },
                    children: [new docx.TextRun({ text: title, bold: true, size: 22, font: 'Calibri' })]
                }),
                new docx.Paragraph({
                    alignment: docx.AlignmentType.CENTER,
                    spacing: { after: 200 },
                    children: [new docx.ImageRun({
                        data: imgBuffer,
                        transformation: { width: 500, height: 300 },
                        type: 'png',
                    })]
                })
            ];
        } catch (e) {
            console.warn('Could not embed chart:', e);
            return null;
        }
    },

    heading(text) {
        return new docx.Paragraph({
            spacing: { before: 300, after: 100 },
            children: [new docx.TextRun({
                text, bold: true, size: 26, font: 'Calibri', color: '2563EB',
            })],
            border: { bottom: { style: docx.BorderStyle.SINGLE, size: 1, color: 'DBEAFE' } }
        });
    },

    infoParagraph(label, value) {
        return new docx.Paragraph({
            spacing: { after: 50 },
            children: [
                new docx.TextRun({ text: `${label} : `, bold: true, size: 22, font: 'Calibri' }),
                new docx.TextRun({ text: value, size: 22, font: 'Calibri' }),
            ]
        });
    },

    buildSubtestsTable(subtestScores) {
        const headerCells = ['Subtest', 'Abrév.', 'Indice', 'Note std.', 'Percentile', 'Qualificatif'].map(text =>
            new docx.TableCell({
                shading: { fill: 'EFF6FF', type: docx.ShadingType.SOLID, color: 'EFF6FF' },
                children: [new docx.Paragraph({
                    children: [new docx.TextRun({ text, bold: true, size: 20, font: 'Calibri' })]
                })]
            })
        );

        const headerRow = new docx.TableRow({ tableHeader: true, children: headerCells });
        const rows = [headerRow];

        for (const st of WISC5.subtests) {
            const score = subtestScores[st.id];
            const q = WISC5.getSubtestQualifier(score);
            const p = WISC5.subtestToPercentile(score);

            const cellTexts = [
                st.name, st.abbr, st.index,
                score !== null && !isNaN(score) ? String(score) : '—',
                p !== '' ? String(p) : '—',
                q.text || '—'
            ];

            rows.push(new docx.TableRow({
                children: cellTexts.map(text =>
                    new docx.TableCell({
                        children: [new docx.Paragraph({
                            children: [new docx.TextRun({ text, size: 20, font: 'Calibri' })]
                        })]
                    })
                )
            }));
        }

        return new docx.Table({
            width: { size: 100, type: docx.WidthType.PERCENTAGE },
            rows
        });
    },

    buildIndicesTable(indexScores) {
        const headerCells = ['Indice', 'Abrév.', 'Score', 'IC 95%', 'Percentile', 'Qualificatif'].map(text =>
            new docx.TableCell({
                shading: { fill: 'EFF6FF', type: docx.ShadingType.SOLID, color: 'EFF6FF' },
                children: [new docx.Paragraph({
                    children: [new docx.TextRun({ text, bold: true, size: 20, font: 'Calibri' })]
                })]
            })
        );

        const headerRow = new docx.TableRow({ tableHeader: true, children: headerCells });
        const rows = [headerRow];
        const allIndices = [...WISC5.indices, ...WISC5.composites];

        for (const idx of allIndices) {
            const score = indexScores[idx.id];
            const q = WISC5.getIndexQualifier(score);
            const p = WISC5.indexToPercentile(score);
            const ci = WISC5.getConfidenceInterval95(score);

            const cellTexts = [
                idx.name, idx.abbr,
                score ? String(score) : '—',
                ci || '—',
                p !== '' ? String(p) : '—',
                q.text || '—'
            ];

            rows.push(new docx.TableRow({
                children: cellTexts.map(text =>
                    new docx.TableCell({
                        children: [new docx.Paragraph({
                            children: [new docx.TextRun({ text, size: 20, font: 'Calibri' })]
                        })]
                    })
                )
            }));
        }

        return new docx.Table({
            width: { size: 100, type: docx.WidthType.PERCENTAGE },
            rows
        });
    },

    htmlToDocxParagraphs(html) {
        const paragraphs = [];
        const div = document.createElement('div');
        div.innerHTML = html;

        for (const node of div.childNodes) {
            if (node.nodeType === Node.TEXT_NODE) {
                const text = node.textContent.trim();
                if (text) {
                    paragraphs.push(new docx.Paragraph({
                        spacing: { after: 100 },
                        children: [new docx.TextRun({ text, size: 22, font: 'Calibri' })]
                    }));
                }
            } else if (node.tagName === 'P') {
                const runs = this.parseInlineHtml(node);
                if (runs.length > 0) {
                    paragraphs.push(new docx.Paragraph({
                        spacing: { after: 100 },
                        children: runs
                    }));
                }
            } else if (node.tagName === 'UL') {
                for (const li of node.querySelectorAll('li')) {
                    const runs = this.parseInlineHtml(li);
                    if (runs.length > 0) {
                        paragraphs.push(new docx.Paragraph({
                            spacing: { after: 50 },
                            numbering: { reference: 'bullet-list', level: 0 },
                            children: runs
                        }));
                    }
                }
            }
        }

        // Ensure at least one paragraph
        if (paragraphs.length === 0) {
            paragraphs.push(new docx.Paragraph({
                children: [new docx.TextRun({ text: '(Aucune interprétation générée)', size: 22, font: 'Calibri', italics: true })]
            }));
        }

        return paragraphs;
    },

    parseInlineHtml(element) {
        const runs = [];
        for (const child of element.childNodes) {
            if (child.nodeType === Node.TEXT_NODE) {
                const text = child.textContent;
                if (text) {
                    runs.push(new docx.TextRun({ text, size: 22, font: 'Calibri' }));
                }
            } else if (child.tagName === 'STRONG' || child.tagName === 'B') {
                runs.push(new docx.TextRun({
                    text: child.textContent, bold: true, size: 22, font: 'Calibri'
                }));
            } else if (child.tagName === 'EM' || child.tagName === 'I') {
                runs.push(new docx.TextRun({
                    text: child.textContent, italics: true, size: 22, font: 'Calibri'
                }));
            } else {
                // Recurse for nested elements
                const nested = this.parseInlineHtml(child);
                runs.push(...nested);
            }
        }
        return runs;
    },

    exportToPdf() {
        window.print();
    }
};
