const artwork = {
  look: {
    hero: [['look-receipt.webp','The sample café receipt used in the Look demo'],
      ['look-review.webp','Look’s mobile receipt review screen'], ['look-split.webp','Look’s shared expense screen']]
  },
  'pak-kopi': {
    hero: [['pak-drinks.webp','Three Pak Kopi iced drinks from the brand site']],
    detail: ['pak-shop.webp','The Pak Kopi shopfront at Sandakan Prima', 'The Sandakan Prima shopfront']
  },
  soy: {
    hero: [['soy-bags.webp','Three SOY Crochet handbags with handmade charms'], ['soy-frog.webp','SOY Crochet’s little green frog']],
    detail: ['soy-flower.webp','Hand-crocheted olive and mint flower', 'A close look at the crochet stitches']
  },
  'hear-me-out': {
    hero: [['hear-globe.jpg','The Hear Me Out globe with the People, Live and World layers around it']],
    credit: true
  },
  'croc-on-tree': {
    hero: [['croc-balcony.webp','The Croc mascot looks out across Sabah from a treehouse balcony'],
      ['croc-saved.webp','The Croc mascot hugs a yellow bookmark']],
    detail: ['croc-handshake.webp','Two Croc on Tree mascots shaking hands', 'Artwork from Croc on Tree']
  },
  lofee: {
    hero: [['lofee-making.webp','Lofee’s headphone-wearing character at a keyboard']],
    detail: ['lofee-editing.webp','The Lofee character adjusting controls on a sampler', 'Artwork from the Lofee studio']
  }
};

const artImage = ([file,alt], lazy = false) =>
  `<img src="assets/about-${file}" alt="${alt}" decoding="async"${lazy ? ' loading="lazy"' : ''}>`;

export function projectStory(project, details) {
  const {hero, detail, credit} = artwork[project.id];
  return `<div class="project-story">
    <header class="story-hero">
      <div class="story-lead">
        <p class="story-brand"><img src="assets/${project.icon}" alt=""><span>${project.name}</span></p>
        <h2>${project.intro}</h2>
        <p class="story-status">${project.status}</p>
      </div>
      <figure class="story-art">
        <div class="story-art-images">${hero.map(item => artImage(item)).join('')}</div>
        ${credit ? '<figcaption>Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · <a href="https://openfreemap.org/">OpenFreeMap</a></figcaption>' : ''}
      </figure>
    </header>
    <div class="story-body">
      <section class="story-context">
        <div><h3>Why I built it</h3><p>${project.problem}</p></div>
        <div><h3>What I built</h3><p>${project.contribution}</p></div>
      </section>
      <section class="story-features${detail ? ' has-artwork' : ''}" aria-label="Project details">
        ${detail ? `<figure class="story-detail-art">${artImage(detail,true)}<figcaption>${detail[2]}</figcaption></figure>` : ''}
        <div class="story-feature-list">${details.map(([heading,copy]) =>
          `<section><h3>${heading}</h3><p>${copy}</p></section>`).join('')}</div>
      </section>
      <footer class="story-stack"><h3>Built with</h3><ul>${project.stack.split(' · ').map(tech => `<li>${tech}</li>`).join('')}</ul></footer>
    </div>
  </div>`;
}
