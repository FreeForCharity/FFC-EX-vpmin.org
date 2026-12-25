import { assetPath } from './assetPath'

// Divi made whole boxes clickable from a script that the capture drops, so the
// footer links and the giving and contact boxes looked like links but did
// nothing. Put ordinary links in their text and pictures instead.
const contactEmail = 'info@viewpointministriesinternational.org'
const paypal = 'https://www.paypal.com/donate/?hosted_button_id=259HPTKEZQ57Y'
const savedTract =
  '/_ffc-assets/viewpointministriesinternational.org/wp-content/uploads/2022/07/You-can-be-saved-Tract.pdf'

const footerRoutes: Record<string, string> = {
  Home: '/',
  Resources: '/resources/',
  Podcast: '/podcast/',
  'Contact Us': '/contact-us/',
  'E-tracts': '/etracts/',
}

const inherit = 'style="color:inherit"'
const newTab = 'target="_blank" rel="noopener noreferrer"'

export function repairLinkedBoxes(name: string, html: string): string {
  let result = html.replace(
    /(\bet_pb_text_\d+_tb_footer et_clickable\b[^>]*>\s*<div class="et_pb_text_inner"><p>)([^<]+)(<\/p>)/g,
    (box, before: string, label: string, after: string) => {
      const route = footerRoutes[label.trim()]
      return route ? `${before}<a href="${assetPath(route)}" ${inherit}>${label}</a>${after}` : box
    }
  )

  // The spaces only let the address wrap in a narrow footer column.
  result = result.replace(
    /<span>(info@viewpoint ministries international\.org)<\/span>/g,
    `<span><a href="mailto:${contactEmail}" ${inherit}>$1</a></span>`
  )
  result = result.replace(
    /(<div class="et_pb_blurb_description">)info@viewpointministriesinternational\.org(<\/div>)/g,
    `$1<a href="mailto:${contactEmail}">${contactEmail}</a>$2`
  )

  // These posts name paypal.me/viewpointministries, but the link opened the
  // visitor's own PayPal profile.
  result = result
    .split('https://www.paypal.com/paypalme/my/profile')
    .join('https://www.paypal.com/paypalme/viewpointministries')

  // Google Podcasts and Podvine have closed.
  result = result.replace(
    /<li\b[^>]*><a\b[^>]*href="https:\/\/(?:podcasts\.google|podvine)\.com\/[^"]*"[^>]*>[^<]*<\/a><\/li>/g,
    ''
  )

  if (name === 'index' || name === 'donate') {
    // The boxes that held the removed giving options, then the one still in use.
    result = result.replace(
      /<div class="et_pb_with_border et_pb_column[^"]*et_clickable[^"]*">\s*<\/div>/g,
      ''
    )
    result = result.replace(
      /(<div class="et_pb_with_border et_pb_column[^"]*et_clickable[^"]*et-last-child")(>(?:(?!et_pb_column)[\s\S])*?PayPal_Logo)/g,
      '$1 style="float:none;margin-inline:auto!important;position:relative"$2'
    )
    // The whole box looks like a button, so all of it opens PayPal.
    result = result.replace(
      /(<div class="et_pb_with_border et_pb_column[^"]*et_clickable[^"]*et-last-child" style="[^"]*position:relative">)/g,
      `$1<a href="${paypal}" ${newTab} tabindex="-1" aria-hidden="true" style="position:absolute;inset:0;z-index:1"></a>`
    )
    result = result.replace(
      /(<span class="et_pb_image_wrap et_pb_only_image_mode_wrap">)(<img\b[^>]*PayPal_Logo[^>]*>)(<\/span>)/g,
      `$1<a href="${paypal}" ${newTab} tabindex="-1" aria-hidden="true">$2</a>$3`
    )
    result = result.replace(
      /(<h[1-6] class="et_pb_module_header[^"]*"><span>)PayPal(<\/span>)/g,
      `$1<a href="${paypal}" ${newTab} ${inherit}>PayPal</a>$2`
    )
  }
  if (name === 'etracts') {
    result = result.replace(
      /<p>(<img\b[^>]*You-Can-Be-Saved-Today-photo[^>]*>)<\/p>/g,
      `<p><a href="${assetPath(savedTract)}" ${newTab} aria-label="You can be saved today">$1</a></p>`
    )
  }
  return result
}
