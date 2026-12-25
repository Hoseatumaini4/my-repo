// Reading list and five-stage roadmap. Book titles and authors come from the owner's list.
const SHELF = {
  'SQL': [['Learning SQL', 'Alan Beaulieu', 'Queries, joins, subqueries and databases.', 1],
    ['SQL for Data Analysis', 'Cathy Tanimura', 'Window functions, cohorts and business questions.']],
  'Python': [['Python Crash Course', 'Eric Matthes', 'The basics, functions, classes and projects.', 1],
    ['Python for Data Analysis', 'Wes McKinney', 'NumPy, pandas and data cleaning.', 1, 'https://wesmckinney.com/book/'],
    ['Fluent Python', 'Luciano Ramalho', 'Advanced Python and good design.'],
    ['Automate the Boring Stuff with Python', 'Al Sweigart', 'Extra practice for beginners.', 0, 'https://automatetheboringstuff.com/']],
  'R': [['R for Data Science (2e)', 'Wickham, Çetinkaya-Rundel and Grolemund', 'Change, plot and report data with the tidyverse.', 1, 'https://r4ds.hadley.nz/'],
    ['Advanced R', 'Hadley Wickham', 'How R works inside, and faster code.', 0, 'https://adv-r.hadley.nz/']],
  'Spark': [['Learning Spark', 'Jules S. Damji and others', 'How Spark works, DataFrames and Spark SQL.', 1],
    ['Spark: The Definitive Guide', 'Bill Chambers and Matei Zaharia', 'Large-scale processing in more detail.'],
    ['Apache Spark documentation', 'Apache', 'The official guides.', 0, 'https://spark.apache.org/docs/latest/']],
  'Hadoop': [['Hadoop: The Definitive Guide', 'Tom White', 'HDFS, MapReduce and Hadoop design. Learn the ideas, then give more time to Spark and cloud.'],
    ['Apache Hadoop documentation', 'Apache', 'The official guides.', 0, 'https://hadoop.apache.org/docs/stable/']],
  'Cloud': [['Fundamentals of Data Engineering', 'Joe Reis and Matt Housley', 'Pipelines, storage and cloud design.', 1],
    ['Designing Data-Intensive Applications', 'Martin Kleppmann and Chris Riccomini', 'Systems that grow and keep working.']],
  'App development': [['Architecture Patterns with Python', 'Harry Percival and Bob Gregory', 'Well-built, tested applications.'],
    ['Flask Web Development', 'Miguel Grinberg', 'Web apps with Python. Also learn FastAPI, REST APIs, sign-in, PostgreSQL and deployment.']],
  'Machine learning': [['Hands-On Machine Learning', 'Aurélien Géron', 'Algorithms, features, testing models and deep learning.', 1],
    ['An Introduction to Statistical Learning with Python', 'James, Witten, Hastie, Tibshirani and Taylor', 'Regression, classification and model choice.', 1, 'https://www.statlearning.com'],
    ['Building Machine Learning Powered Applications', 'Emmanuel Ameisen', 'Turn a model into a useful product.']],
  'Extra practice and projects': [['The Kaggle Book', '', 'Competitions and building models.'],
    ['Machine Learning Engineering', 'Andriy Burkov', 'Models in real use.'],
    ['The Pragmatic Programmer', '', 'Working habits of a good developer.']],
  'Statistics': [['OpenIntro Statistics', 'Diez, Çetinkaya-Rundel and Barr', 'Clear introduction with real examples.', 1, 'https://www.openintro.org/book/os/'],
    ['Spatial Data Science', 'Edzer Pebesma and Roger Bivand', 'Maps and spatial analysis in R.', 0, 'https://r-spatial.org/book/']],
};
const STAGES = [
  ['Programming foundations', 'Write code you can trust and work with real data.', ['Python', 'SQL', 'R']],
  ['Statistics and analysis', 'Study statistics, plots and research methods, so your decisions rest on evidence.', ['Statistics', 'R', 'Python']],
  ['Machine learning', 'Regression, classification, clustering, features and deep learning.', ['Machine learning']],
  ['Big data and cloud', 'Work with millions of rows and more.', ['Spark', 'Hadoop', 'Cloud']],
  ['Applications', 'APIs, databases, testing, security, deployment and MLOps.', ['App development']],
];
const FIRST_SEVEN = ['Python Crash Course', 'Learning SQL', 'Python for Data Analysis', 'R for Data Science', 'An Introduction to Statistical Learning', 'Hands-On Machine Learning', 'Fundamentals of Data Engineering'];

function shelfList(name) {
  const ul = el('ul');
  for (const [title, author, about, start, url] of SHELF[name] || []) {
    const li = el('li');
    li.append(el('b', title), document.createTextNode((author ? ' by ' + author : '') + '. ' + about + (start ? ' Start here.' : '') + ' '));
    if (url) { const a = el('a', 'Read free'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; li.append(a); }
    ul.append(li);
  }
  return ul;
}
function roadHere(track) {
  const box = $('course-books');
  box.hidden = !SHELF[track];
  box.replaceChildren(el('summary', 'Books for this course'), shelfList(track));
}
function roadHome() {
  const box = $('h-road');
  STAGES.forEach(([title, goal, names], i) => {
    const d = el('div', null, 'cell'), row = el('div', null, 'row');
    names.forEach(n => {
      const b = el('button', 'Open ' + n);
      b.onclick = () => { const c = courses().find(c => c.kind === 'Books' && c.name === n); if (c) openCourse(c); };
      row.append(b);
    });
    d.append(el('h3', `Stage ${i + 1}: ${title}`), el('div', goal), row);
    box.append(d);
  });
  const first = el('details'), ol = el('ol');
  FIRST_SEVEN.forEach(t => ol.append(el('li', t)));
  first.append(el('summary', 'Start with these 7 books'), ol);
  const all = el('details');
  all.append(el('summary', 'All books by subject'), ...Object.keys(SHELF).flatMap(n => [el('h3', n), shelfList(n)]));
  box.append(first, all, el('p', 'Count the problems you can solve on your own, not the books you finish. Final project: process 100 million records on household economic conditions, predict outcomes and show the results in a deployed app. That size needs a real machine, not this browser.', 'note'));
}
