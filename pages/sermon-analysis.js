/*
 PREACHER TRAINING GROUNDS
 SERMON LIBRARY ANALYSIS
 Phase 4 - Version 1
*/

(() => {
  'use strict';

  // Biblical subject categories and matching terms.
  // These are suggestions, not doctrinal judgments.

  const SUBJECTS = {
    'Salvation': [
      'salvation', 'saved', 'redeemed',
      'redemption', 'forgiveness'
    ],

    'Baptism': [
      'baptism', 'baptized', 'baptize',
      'buried with christ'
    ],

    'Faith and Trust': [
      'faith', 'trust', 'believe',
      'belief', 'confidence in god'
    ],

    'Repentance': [
      'repent', 'repentance',
      'turn from sin'
    ],

    'Prayer': [
      'prayer', 'pray', 'praying',
      'supplication'
    ],

    'Worship': [
      'worship', 'singing', 'lord’s supper',
      "lord's supper", 'communion'
    ],

    'The Church': [
      'church', 'congregation',
      'body of christ', 'assembly'
    ],

    'Christian Living': [
      'christian living', 'holiness',
      'righteousness', 'godly',
      'christian conduct'
    ],

    'God’s Authority': [
      'authority', 'commandment',
      'obedience', 'sovereignty',
      'law of god'
    ],

    'The Gospel': [
      'gospel', 'good news',
      'death burial and resurrection',
      'resurrection of jesus'
    ],

    'Evangelism': [
      'evangelism', 'preaching',
      'teach the gospel',
      'great commission'
    ],

    'Heaven and Judgment': [
      'heaven', 'judgment', 'eternal life',
      'resurrection of the dead'
    ],

    'Spiritual Warfare': [
      'spiritual warfare', 'armor of god',
      'spiritual battle', 'devil',
      'temptation'
    ],

    'Biblical Truth': [
      'truth', 'false teaching',
      'sound doctrine', 'discernment',
      'scriptural authority'
    ],

    'Christian Faithfulness': [
      'faithfulness', 'faithful',
      'perseverance', 'endurance',
      'steadfast'
    ]
  };

  const $ = id => document.getElementById(id);

  let analysisResults = [];

  function countMatches(text, terms) {
    let score = 0;

    for (const term of terms) {
      const escaped = term.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      );

      const expression = new RegExp(
        '\\b' + escaped + '\\b',
        'gi'
      );

      score += (text.match(expression) || []).length;
    }

    return score;
  }

  function analyzeSermon(sermon) {
    const title = String(sermon.title || '');
    const theme = String(sermon.theme || '');
    const keywords = String(sermon.keywords || '');
    const body = String(sermon.text || '');

    const suggestions = [];

    for (const [category, terms] of Object.entries(SUBJECTS)) {
      // Give greater weight to title and metadata.
      const score =
        countMatches(title, terms) * 5 +
        countMatches(theme, terms) * 4 +
        countMatches(keywords, terms) * 4 +
        Math.min(countMatches(body, terms), 10);

      if (score >= 3) {
        suggestions.push({ category, score });
      }
    }

    suggestions.sort((a, b) => b.score - a.score);

    return {
      id: sermon.id,
      title: sermon.title,
      existing: Array.isArray(sermon.categories)
        ? sermon.categories
        : [],
      suggestions: suggestions.slice(0, 5)
    };
  }

  function createButton(text, className, handler) {
    const button = document.createElement('button');

    button.type = 'button';
    button.className = className;
    button.textContent = text;
    button.addEventListener('click', handler);

    return button;
  }

  function renderResults() {
    const box = $('analysisResults');
    box.replaceChildren();

    if (!analysisResults.length) {
      box.textContent = 'No sermons have been analyzed.';
      return;
    }

    for (const result of analysisResults) {
      const card = document.createElement('div');
      card.className = 'card bg-dark text-light p-3 mb-3';

      const heading = document.createElement('h3');
      heading.className = 'h5';
      heading.textContent = result.title;

      card.appendChild(heading);

      const description = document.createElement('p');
      description.className = 'small';

      description.textContent = result.existing.length
        ? 'Current categories: ' + result.existing.join(', ')
        : 'Current categories: Uncategorized';

      card.appendChild(description);

      if (!result.suggestions.length) {
        const message = document.createElement('p');

        message.textContent =
          'No strong category matches were found. ' +
          'This sermon can remain uncategorized.';

        card.appendChild(message);
      } else {
        const label = document.createElement('p');

        label.textContent =
          'Review the suggested categories:';

        card.appendChild(label);

        for (const suggestion of result.suggestions) {
          const wrapper = document.createElement('div');
          wrapper.className = 'form-check mb-2';

          const input = document.createElement('input');
          input.type = 'checkbox';
          input.className = 'form-check-input';
          input.value = suggestion.category;

          input.dataset.sermonId = result.id;
          input.dataset.categorySuggestion = 'true';

          // Previously accepted categories remain selected.
          input.checked = result.existing.includes(
            suggestion.category
          );

          const text = document.createElement('label');
          text.className = 'form-check-label';
          text.textContent = suggestion.category;

          wrapper.append(input, text);
          card.appendChild(wrapper);
        }
      }

      const save = createButton(
        'Save Selected Categories',
        'btn btn-success btn-sm mt-2',
        async () => {
          await saveApprovedCategories(result.id, card);
        }
      );

      card.appendChild(save);
      box.appendChild(card);
    }
  }

  async function saveApprovedCategories(id, card) {
    const sermons = await getAllSermons();
    const sermon = sermons.find(item => item.id === id);

    if (!sermon) {
      alert('Sermon not found.');
      return;
    }

    const selected = Array.from(
      card.querySelectorAll(
        'input[data-category-suggestion]:checked'
      )
    ).map(input => input.value);

    // Preserve previously approved categories that
    // were not included in the current suggestions.
    const previous = Array.isArray(sermon.categories)
      ? sermon.categories
      : [];

    const suggested = analysisResults
      .find(item => item.id === id)
      ?.suggestions.map(item => item.category) || [];

    const retained = previous.filter(
      category => !suggested.includes(category)
    );

    sermon.categories = [
      ...new Set([...retained, ...selected])
    ];

    await saveSermon(sermon);

    const result = analysisResults.find(
      item => item.id === id
    );

    if (result) {
      result.existing = [...sermon.categories];
    }

    await displaySermons();
    renderResults();

    alert('Approved categories saved.');
  }

  function renderInsights(sermons) {
    const box = $('analysisInsights');
    box.replaceChildren();

    const totals = {};

    for (const result of analysisResults) {
      for (const suggestion of result.suggestions) {
        totals[suggestion.category] =
          (totals[suggestion.category] || 0) + 1;
      }
    }

    const ranking = Object.entries(totals)
      .sort((a, b) => b[1] - a[1]);

    const heading = document.createElement('h3');
    heading.className = 'h5';
    heading.textContent = 'Library Subject Overview';

    box.appendChild(heading);

    const summary = document.createElement('p');
    summary.textContent =
      `${sermons.length} sermons analyzed. ` +
      'Counts represent suggested subjects, ' +
      'not necessarily approved categories.';

    box.appendChild(summary);

    const list = document.createElement('ul');

    for (const [category, count] of ranking) {
      const item = document.createElement('li');
      item.textContent = `${category}: ${count} sermons`;
      list.appendChild(item);
    }

    if (!ranking.length) {
      const item = document.createElement('li');
      item.textContent =
        'No matching subjects were identified.';
      list.appendChild(item);
    }

    box.appendChild(list);

    const suggestionsHeading = document.createElement('h3');
    suggestionsHeading.className = 'h5 mt-4';
    suggestionsHeading.textContent =
      'Possible Subjects for Future Study';

    box.appendChild(suggestionsHeading);

    const studied = new Set(ranking.map(item => item[0]));

    const possibilities = Object.keys(SUBJECTS)
      .filter(category => !studied.has(category))
      .slice(0, 6);

    const note = document.createElement('p');

    note.textContent = possibilities.length
      ? possibilities.join(' • ')
      : 'Your library contains matches for all ' +
        'currently recognized subject categories.';

    box.appendChild(note);

    const caution = document.createElement('p');
    caution.className = 'small text-warning mt-3';

    caution.textContent =
      'These are keyword-based suggestions only. ' +
      'A missing category does not prove that a ' +
      'subject has never been preached. Review ' +
      'the Scriptures and sermon content yourself.';

    box.appendChild(caution);
  }

  async function runAnalysis() {
    const button = $('analyzeLibrary');
    button.disabled = true;

    try {
      $('analysisStatus').textContent =
        'Analyzing saved sermons...';

      const sermons = await getAllSermons();

      analysisResults = sermons.map(analyzeSermon);

      renderResults();
      renderInsights(sermons);

      $('analysisStatus').textContent =
        `Analysis complete: ${sermons.length} sermons reviewed.`;

    } catch (error) {
      $('analysisStatus').textContent =
        'Analysis failed: ' + error.message;

      console.error(error);
    } finally {
      button.disabled = false;
    }
  }

  // Add the analysis interface without replacing
  // the existing library or database functions.

  const section = document.createElement('section');
  section.className =
    'card bg-secondary text-light library-card';

  section.id = 'sermonAnalysis';

  section.innerHTML = `
    <div class="card-body">
      <h2 class="h4">Sermon Library Analysis</h2>

      <p>
        Analyze your saved sermons to discover
        recurring biblical subjects and review
        suggested categories.
      </p>

      <p class="small-note">
        Analysis runs locally in your browser.
        No sermon documents are uploaded.
        Categories are not changed without approval.
      </p>

      <button
        type="button"
        class="btn btn-primary mb-3"
        id="analyzeLibrary">
        Analyze My Sermon Library
      </button>

      <p id="analysisStatus" role="status">
        Ready to analyze your library.
      </p>

      <div id="analysisInsights" class="mb-4"></div>

      <div id="analysisResults"></div>
    </div>
  `;

  const searchSection = $('searchInput')?.closest('section');

  if (searchSection) {
    searchSection.insertAdjacentElement(
      'afterend',
      section
    );
  } else {
    document.querySelector('main').appendChild(section);
  }

  $('analyzeLibrary').addEventListener(
    'click',
    runAnalysis
  );

})();
