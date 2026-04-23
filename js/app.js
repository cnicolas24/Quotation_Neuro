// NeuroProfile — Main Application Logic

document.addEventListener('DOMContentLoaded', () => {
    initScoreTables();
    initBatteryTemplates();
    initAnalyzeButton();
    initExportButtons();
    initAutoAge();
});

// --- Score Table Initialization ---

function initScoreTables() {
    const subtestsBody = document.getElementById('subtests-body');
    const indicesBody = document.getElementById('indices-body');

    // Subtests
    for (const st of WISC5.subtests) {
        const tr = document.createElement('tr');
        tr.className = `index-row-${st.index.toLowerCase()}`;
        tr.innerHTML = `
            <td>${st.name}</td>
            <td><strong>${st.abbr}</strong></td>
            <td>${st.index}</td>
            <td><input type="number" id="score-${st.id}" min="1" max="19" placeholder="1–19" data-type="subtest"></td>
            <td class="percentile" id="perc-${st.id}">—</td>
            <td class="qualifier" id="qual-${st.id}">—</td>
        `;
        subtestsBody.appendChild(tr);
    }

    // Indices
    const allIndices = [...WISC5.indices, ...WISC5.composites];
    for (const idx of allIndices) {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${idx.name}</td>
            <td><strong>${idx.abbr}</strong></td>
            <td><input type="number" id="score-${idx.id}" min="40" max="160" placeholder="40–160" data-type="index"></td>
            <td id="ci-${idx.id}">—</td>
            <td class="percentile" id="perc-${idx.id}">—</td>
            <td class="qualifier" id="qual-${idx.id}">—</td>
        `;
        indicesBody.appendChild(tr);
    }

    // Live update on input
    document.querySelectorAll('.score-table input[type="number"]').forEach(input => {
        input.addEventListener('input', () => updateScoreDisplay(input));
        input.addEventListener('change', () => updateScoreDisplay(input));
    });
}

function updateScoreDisplay(input) {
    const id = input.id.replace('score-', '');
    const value = parseInt(input.value);
    const type = input.dataset.type;

    const percEl = document.getElementById(`perc-${id}`);
    const qualEl = document.getElementById(`qual-${id}`);
    const ciEl = document.getElementById(`ci-${id}`);

    if (isNaN(value)) {
        percEl.textContent = '—';
        qualEl.textContent = '—';
        qualEl.className = 'qualifier';
        if (ciEl) ciEl.textContent = '—';
        return;
    }

    if (type === 'subtest') {
        const p = WISC5.subtestToPercentile(value);
        const q = WISC5.getSubtestQualifier(value);
        percEl.textContent = p;
        qualEl.textContent = q.text;
        qualEl.className = `qualifier ${q.class}`;
    } else {
        const p = WISC5.indexToPercentile(value);
        const q = WISC5.getIndexQualifier(value);
        const ci = WISC5.getConfidenceInterval95(value);
        percEl.textContent = p;
        qualEl.textContent = q.text;
        qualEl.className = `qualifier ${q.class}`;
        if (ciEl) ciEl.textContent = ci;
    }
}

// --- Battery Templates ---

function initBatteryTemplates() {
    const buttons = document.querySelectorAll('.btn-template');
    const desc = document.getElementById('template-desc');

    const descriptions = {
        'wisc5': 'WISC-V : 10 subtests principaux, 5 indices, QIT et IAG',
        'tdah': 'Bilan TDA/H : WISC-V + TAP + Conners + BRIEF (à venir)',
        'complet': 'Bilan complet : WISC-V + NEPSY-II + CMS + TEA-Ch (à venir)',
        'custom': 'Sélectionnez les tests à inclure dans votre batterie (à venir)',
    };

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            desc.textContent = descriptions[btn.dataset.template] || '';
        });
    });
}

// --- Auto-calculate age ---

function initAutoAge() {
    const dobInput = document.getElementById('patient-dob');
    const evalDateInput = document.getElementById('eval-date');
    const ageInput = document.getElementById('patient-age');

    function calcAge() {
        const dob = dobInput.value;
        const evalDate = evalDateInput.value;
        if (!dob || !evalDate) return;

        const d1 = new Date(dob);
        const d2 = new Date(evalDate);
        if (d2 <= d1) return;

        let years = d2.getFullYear() - d1.getFullYear();
        let months = d2.getMonth() - d1.getMonth();
        if (d2.getDate() < d1.getDate()) months--;
        if (months < 0) { years--; months += 12; }

        ageInput.value = `${years} ans ${months} mois`;
    }

    dobInput.addEventListener('change', calcAge);
    evalDateInput.addEventListener('change', calcAge);
}

// --- Analysis ---

function initAnalyzeButton() {
    document.getElementById('btn-analyze').addEventListener('click', runAnalysis);
}

function runAnalysis() {
    const subtestScores = {};
    const indexScores = {};

    // Collect subtest scores
    for (const st of WISC5.subtests) {
        const val = parseInt(document.getElementById(`score-${st.id}`).value);
        subtestScores[st.id] = isNaN(val) ? null : val;
    }

    // Collect index scores
    const allIndices = [...WISC5.indices, ...WISC5.composites];
    for (const idx of allIndices) {
        const val = parseInt(document.getElementById(`score-${idx.id}`).value);
        indexScores[idx.id] = isNaN(val) ? null : val;
    }

    // Check we have at least some data
    const hasSubtests = Object.values(subtestScores).some(v => v !== null);
    const hasIndices = Object.values(indexScores).some(v => v !== null);
    if (!hasSubtests && !hasIndices) {
        alert('Veuillez entrer au moins quelques scores avant d\'analyser.');
        return;
    }

    // Show sections
    document.getElementById('profile-section').classList.remove('hidden');
    document.getElementById('discrepancy-section').classList.remove('hidden');
    document.getElementById('interpretation-section').classList.remove('hidden');
    document.getElementById('export-section').classList.remove('hidden');

    // Render charts
    if (hasIndices) Charts.renderIndicesChart(indexScores);
    if (hasSubtests) Charts.renderSubtestsChart(subtestScores);

    // Discrepancy analysis
    const discrepancies = WISC5.computeDiscrepancies(indexScores);
    const scatterResults = WISC5.computeSubtestScatter(subtestScores);
    renderDiscrepancies(discrepancies, scatterResults);

    // Interpretation
    const interpretationHtml = Interpretation.generate(subtestScores, indexScores, discrepancies, scatterResults);
    document.getElementById('interpretation-draft').innerHTML = interpretationHtml;

    // Scroll to profile
    document.getElementById('profile-section').scrollIntoView({ behavior: 'smooth' });
}

function renderDiscrepancies(discrepancies, scatterResults) {
    const container = document.getElementById('discrepancy-results');
    container.innerHTML = '';

    if (discrepancies.length === 0 && scatterResults.length === 0) {
        container.innerHTML = '<div class="discrepancy-item discrepancy-ok">Aucun écart significatif détecté.</div>';
        return;
    }

    // Index discrepancies
    for (const d of discrepancies) {
        const div = document.createElement('div');
        div.className = `discrepancy-item discrepancy-${d.level}`;
        div.innerHTML = `<strong>${d.pair}</strong> : écart de ${d.diff} points (${d.scoreA} vs ${d.scoreB}) — ${d.text}`;
        container.appendChild(div);
    }

    // Subtest scatter
    for (const s of scatterResults) {
        const div = document.createElement('div');
        div.className = 'discrepancy-item discrepancy-notable';
        div.innerHTML = `<strong>Hétérogénéité ${s.index}</strong> : ${s.text}`;
        container.appendChild(div);
    }
}

// --- Export ---

function initExportButtons() {
    document.getElementById('btn-export-word').addEventListener('click', exportWord);
    document.getElementById('btn-export-pdf').addEventListener('click', () => Export.exportToPdf());
}

async function exportWord() {
    const btn = document.getElementById('btn-export-word');
    btn.disabled = true;
    btn.textContent = 'Export en cours...';

    try {
        const patientInfo = {
            name: document.getElementById('patient-name').value,
            dob: document.getElementById('patient-dob').value,
            age: document.getElementById('patient-age').value,
            evalDate: document.getElementById('eval-date').value,
            referralReason: document.getElementById('referral-reason').selectedOptions[0]?.text || '',
            referralBy: document.getElementById('referral-by').value,
        };

        const subtestScores = {};
        for (const st of WISC5.subtests) {
            const val = parseInt(document.getElementById(`score-${st.id}`).value);
            subtestScores[st.id] = isNaN(val) ? null : val;
        }

        const indexScores = {};
        const allIndices = [...WISC5.indices, ...WISC5.composites];
        for (const idx of allIndices) {
            const val = parseInt(document.getElementById(`score-${idx.id}`).value);
            indexScores[idx.id] = isNaN(val) ? null : val;
        }

        const interpretationHtml = document.getElementById('interpretation-draft').innerHTML;

        const chartsData = {
            indices: Charts.getIndicesChartImage(),
            subtests: Charts.getSubtestsChartImage(),
        };

        await Export.exportToWord(patientInfo, subtestScores, indexScores, interpretationHtml, chartsData);
    } catch (err) {
        console.error('Export failed:', err);
        alert('Erreur export : ' + err.message);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Exporter en Word (.docx)';
    }
}
