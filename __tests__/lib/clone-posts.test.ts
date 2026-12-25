import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { repairPosts } from '../../src/lib/clone-posts'

const root = join(process.cwd(), 'src/clone-content')
const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((file) =>
  file.endsWith('.html')
)

function repaired(file: string): string {
  const name = file.slice(0, -5).replaceAll('\\', '/')
  return repairPosts(name, readFileSync(join(root, file), 'utf8'))
}

describe('post pages without WordPress', () => {
  it('leaves no dead sidebar control or raw podcast feed', () => {
    let sidebars = 0
    for (const file of files) {
      const html = repaired(file)
      expect(html).not.toMatch(
        /id="search-\d|Select Category|Select Month|jetpack-podcast-player__direct-link/
      )
      if (html.includes('<div id="categories-')) {
        sidebars++
        expect(html).not.toContain('This form has moved to email')
        expect(html).toContain('All posts, newest first</a></li></ul></div><div id="rss-')
      }
    }
    expect(sidebars).toBe(569)
  })

  it('links each category page that exists', () => {
    const page = document.createElement('div')
    page.innerHTML = repaired('the-pulpit-impurities-w-mr-tomori-folarin.html')
    const links = [...page.querySelectorAll('.widget_categories a')]
    expect(links).toHaveLength(7)
    links.forEach((link) => {
      const path = link.getAttribute('href')!.replace(/^\/|\/$/g, '')
      expect(existsSync(join(root, `${path}.html`))).toBe(true)
    })
    expect(page.querySelector('.entry-content iframe')?.getAttribute('src')).toMatch(
      /^https:\/\/open\.spotify\.com\/embed\/show\//
    )
    expect(page.querySelector('a[href="https://youtu.be/UNZHfLh16KI"]')).not.toBeNull()
  })
})
