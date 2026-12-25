import { assetPath } from './assetPath'

// The capture turned the search and category boxes beside each post into email
// boxes, left the month list without its script, and reduced the podcast
// player to a raw feed address. Static pages need something that still works.
const show = '1NNoM4pbEcGhCKpNKLcKbF'
const radio = 'https://s2.citrus3.com:2000/public/viewpointministriesradio'

const categories = [
  ['My View', 'my-view'],
  ['Podcasts', 'podcasts'],
  ['Christianity &amp; Politics', 'christianity-politics'],
  ['Let’s Talk About Jesus', 'lets-talk-about-jesus'],
  ['eTracts', 'etracts'],
  ['Health', 'health'],
  ['Quotes', 'quotes'],
]

export function repairPosts(name: string, html: string): string {
  let result = html.replace(
    /<div id="search-\d+" class="et_pb_widget widget_search">(?:(?!<\/div>)[\s\S])*<\/div>\s*<\/div>/g,
    ''
  )
  const links = categories
    .map(([label, slug]) => `<li><a href="${assetPath(`/category/${slug}/`)}">${label}</a></li>`)
    .join('')
  result = result.replace(
    /(<div id="categories-\d+" class="et_pb_widget widget_categories"><h\d[^>]*>)Select Category(<\/h\d>)(?:(?!<\/div>)[\s\S])*<\/div>\s*<\/div>/g,
    `$1Categories$2<ul>${links}</ul></div>`
  )
  result = result.replace(
    /(<div id="archives-\d+" class="et_pb_widget widget_archive"><h\d[^>]*>Archives<\/h\d>)(?:(?!<\/div>)[\s\S])*<\/div>/g,
    `$1<ul><li><a href="${assetPath('/resources/')}">All posts, newest first</a></li></ul></div>`
  )

  result = result.replace(
    /<a class="wp-block-jetpack-podcast-player[^"]*"[^>]*>[^<]*<\/a>/g,
    `<iframe src="https://open.spotify.com/embed/show/${show}" title="Viewpoint Ministries podcast player" loading="lazy" allow="encrypted-media" style="width:100%;height:352px;border:0"></iframe>`
  )
  result = result.replace(
    /(<p[^>]*>[^<]*?)(https?:\/\/(?:www\.)?(?:youtu\.be|youtube\.com)\/[^\s<&]+)/g,
    '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>'
  )

  if (name === 'viewpoint-radio') {
    result = result.replace(
      /<div class="entry-content">/,
      `$&<p><a href="${radio}">Listen to Viewpoint Ministries Radio</a></p>`
    )
  }
  return result
}
