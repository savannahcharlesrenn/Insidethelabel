// Inside The Label: app.js
// Loads brands.csv (made by the Part 2 Colab notebook) with PapaParse and shows a
// report card for whichever brand the visitor types. This is the same method as
// the Week 4 workshop ("Using data"), where my data website read fashionbrand.csv.

let brandsList = [];    // one object per brand (one row of the CSV)
let average = 0;        // the average vagueness score of all the brands

// 1. Load the data file with PapaParse, the same way as Week 4.
//    Like in Week 4, this only works when the page is on a web server
//    (GitHub Pages, or "python3 -m http.server" on your own computer). If you
//    double-click the HTML file, the browser blocks it (a CORS error).
Papa.parse('data/brands.csv', {
  download: true,
  header: true,
  skipEmptyLines: true,

  complete: function(results) {
    console.log("running");
    console.log(results.data);

    results.data.forEach(row => {
      brandsList.push(makeBrand(row));
    });

    // Work out the average score here instead of storing it in the file
    let total = 0;
    brandsList.forEach(b => {
      total = total + b.vagueness_score;
    });
    average = Math.round(total / brandsList.length);

    fillDatalist();
    buildRail();
    showMessage('Analysed ' + brandsList.length + ' brands. Average vagueness: ' + average + '/100.');

    // If the address ends in #Everlane (for example), open that brand straight away.
    // The links on the other pages use this.
    if (window.location.hash) {
      lookUp(decodeURIComponent(window.location.hash.slice(1)));
    }
  },

  error: function(err) {
    console.error("FAILED");
    console.error(err);
    showMessage('Could not load data/brands.csv. If you opened this file by double-clicking it, use a web server instead (see How it works).');
  }
});

// Every value in a CSV arrives as text, so turn the numbers back into numbers and
// split the list columns ("recycled:32; cotton:29") back into lists.
function makeBrand(row) {
  return {
    brand: row.Brand,
    group: row.Group,
    words: Number(row.Words),
    vague_count: Number(row.VagueCount),
    concrete_count: Number(row.ConcreteCount),
    vagueness_score: Number(row.VaguenessScore),
    sentiment: Number(row.Sentiment),
    checked_on: row.CheckedOn,
    top_words: splitCounts(row.TopWords),
    vague_terms: splitCounts(row.VagueTerms),
    concrete_terms: splitCounts(row.ConcreteTerms),
    example_vague: row.ExampleVague,
    example_concrete: row.ExampleConcrete,
    note: row.Note,
    source_titles: row.SourceTitles.split(' | '),
    source_urls: row.SourceUrls.split(' | ')
  };
}

// "recycled:32; cotton:29"  becomes  [["recycled", "32"], ["cotton", "29"]]
function splitCounts(text) {
  const list = [];
  if (text) {
    text.split('; ').forEach(item => {
      list.push(item.split(':'));
    });
  }
  return list;
}

// 2. Put every brand name into the <datalist> so the search box autocompletes
function fillDatalist() {
  const datalist = document.getElementById('brand-list');
  brandsList.forEach(b => {
    const option = document.createElement('option');
    option.value = b.brand;
    datalist.appendChild(option);
  });
}

// 3. Build "the rail": one hanging tag per brand. The longer the tag, the vaguer the brand.
function buildRail() {
  const rail = document.getElementById('rail');
  brandsList.forEach(b => {
    const button = document.createElement('button');
    button.className = 'garment';
    button.type = 'button';
    const length = 40 + b.vagueness_score;              // in pixels
    const hue = 160 - b.vagueness_score * 1.4;          // green (concrete) to orange (vague)
    button.innerHTML = `
      <span class="hanger"></span>
      <span class="tag" style="height: ${length}px; background-color: hsl(${hue}, 45%, 40%);"></span>
      <span class="garment-name">${b.brand}</span>
      <span class="garment-score">${b.vagueness_score}</span>
    `;
    button.onclick = function() {
      lookUp(b.brand);
    };
    rail.appendChild(button);
  });
}

// 4. The search box
document.getElementById('search-form').onsubmit = function() {
  lookUp(document.getElementById('brand-input').value);
  return false;     // stop the page reloading
};

// 5. Find a brand (ignoring capitals and extra spaces) and show it
function lookUp(name) {
  const wanted = name.trim().toLowerCase();
  if (wanted === '') {
    return;
  }

  let found = null;
  brandsList.forEach(b => {
    // a partial match is fine, e.g. "pull" finds "Pull&Bear"
    if (found === null && b.brand.toLowerCase().includes(wanted)) {
      found = b;
    }
  });

  if (found === null) {
    document.getElementById('report').style.display = 'none';
    showMessage('"' + name + '" has not been analysed yet. This site can only show brands that were scraped and analysed in advance.');
    return;
  }

  document.getElementById('brand-input').value = found.brand;
  showMessage('');
  showReport(found);
}

// 6. Fill in the report card
function showReport(b) {
  setText('r-group', b.group);
  setText('r-brand', b.brand);
  setText('r-score', b.vagueness_score);

  let comparison;
  if (b.vague_count + b.concrete_count === 0) {   // says nothing green at all (e.g. Stussy)
    comparison = 'No green claims either way. This brand says almost nothing about sustainability, so its 0 does not mean "all evidence".';
  } else if (b.vagueness_score > average + 5) {
    comparison = 'Vaguer than the average brand here (' + average + ').';
  } else if (b.vagueness_score < average - 5) {
    comparison = 'More concrete than the average brand here (' + average + ').';
  } else {
    comparison = 'About the same as the average brand here (' + average + ').';
  }
  setText('r-compare', comparison);

  document.getElementById('r-meter').style.width = b.vagueness_score + '%';
  document.getElementById('r-avg').style.left = average + '%';

  let words = '';
  b.top_words.forEach(w => {
    words = words + `<li>${w[0]} <span>${w[1]}</span></li>`;
  });
  document.getElementById('r-words').innerHTML = words;

  let vague = '';
  b.vague_terms.forEach(w => {
    vague = vague + `<li>${w[0]} ×${w[1]}</li>`;
  });
  document.getElementById('r-vague').innerHTML = vague;

  let concrete = '';
  b.concrete_terms.forEach(w => {
    concrete = concrete + `<li>${w[0]} ×${w[1]}</li>`;
  });
  document.getElementById('r-concrete').innerHTML = concrete;

  setText('r-counts', b.vague_count + ' vague words and ' + b.concrete_count + ' pieces of evidence across ' +
    b.words + ' words. Average sentiment (TextBlob): ' + b.sentiment + '.');

  if (b.example_vague) {
    setText('r-ex-vague', '"' + b.example_vague + '"');
  } else {
    setText('r-ex-vague', 'No vague-only sentence found.');
  }
  if (b.example_concrete) {
    setText('r-ex-concrete', '"' + b.example_concrete + '"');
  } else {
    setText('r-ex-concrete', 'No sentence with evidence found.');
  }

  setText('r-note', b.note);
  setText('r-date', b.checked_on);

  let sources = '';
  for (let i = 0; i < b.source_urls.length; i++) {
    sources = sources + `<li><a href="${b.source_urls[i]}" target="_blank">${b.source_titles[i]}</a></li>`;
  }
  document.getElementById('r-sources').innerHTML = sources;

  document.getElementById('report').style.display = 'block';
  setSwatchBrand(b);   // tell the p5.js sketch (swatch.js) which brand to draw
  document.getElementById('report').scrollIntoView();
}

// Small helper functions
function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function showMessage(text) {
  setText('message', text);
}
