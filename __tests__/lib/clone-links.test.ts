import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { applyOwnerContent } from '../../src/lib/owner-content'
import { repairLinkedBoxes } from '../../src/lib/clone-links'

const root = join(process.cwd(), 'src/clone-content')
const paypal = 'https://www.paypal.com/donate/?hosted_button_id=259HPTKEZQ57Y'

function rendered(name: string): HTMLElement {
  const raw = readFileSync(join(root, `${name}.html`), 'utf8')
  const page = document.createElement('div')
  page.innerHTML = repairLinkedBoxes(name, applyOwnerContent(name, raw))
  return page
}

describe('links lost from clickable boxes', () => {
  const originalBasePath = process.env.NEXT_PUBLIC_BASE_PATH

  afterEach(() => {
    if (originalBasePath === undefined) delete process.env.NEXT_PUBLIC_BASE_PATH
    else process.env.NEXT_PUBLIC_BASE_PATH = originalBasePath
  })

  it.each(['', '/FFC-EX-vpmin.org'])('restores the footer links under "%s"', (basePath) => {
    process.env.NEXT_PUBLIC_BASE_PATH = basePath
    const page = rendered('index')
    const links = [...page.querySelectorAll('.et_pb_text.et_clickable a')].map((link) => [
      link.textContent,
      link.getAttribute('href'),
    ])
    expect(links).toEqual([
      ['Home', `${basePath}/`],
      ['Resources', `${basePath}/resources/`],
      ['Podcast', `${basePath}/podcast/`],
      ['Contact Us', `${basePath}/contact-us/`],
      ['E-tracts', `${basePath}/etracts/`],
    ])
    expect(page.querySelector('.et_pb_blurb_1_tb_footer a')?.getAttribute('href')).toBe(
      'mailto:info@viewpointministriesinternational.org'
    )
  })

  it('repairs every captured page', () => {
    const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((file) =>
      file.endsWith('.html')
    )
    expect(files.length).toBeGreaterThan(500)
    for (const file of files) {
      const name = file.slice(0, -5).replaceAll('\\', '/')
      const html = repairLinkedBoxes(name, readFileSync(join(root, file), 'utf8'))
      expect(html.match(/_tb_footer et_clickable[^>]*>\s*<div[^>]*><p><a /g)).toHaveLength(5)
      expect(html).not.toMatch(/paypalme\/my\/profile|>Google Podcast<|>Podvine Podcast</)
    }
  })

  it.each(['index', 'donate'])('shows one working PayPal box on %s', (name) => {
    const boxes = rendered(name).querySelectorAll('.et_pb_with_border.et_pb_column.et_clickable')
    expect(boxes).toHaveLength(1)
    const links = [...boxes[0].querySelectorAll('a')]
    expect(links).toHaveLength(3)
    links.forEach((link) => expect(link.getAttribute('href')).toBe(paypal))
    expect(links[0].getAttribute('style')).toContain('position:absolute;inset:0')
    expect(links[0].getAttribute('aria-hidden')).toBe('true')
    expect(links[1].getAttribute('aria-hidden')).toBe('true')
    expect(links[2].textContent).toBe('PayPal')
  })

  it('links the second tract picture and the contact address', () => {
    expect(
      rendered('etracts')
        .querySelector('a[aria-label="You can be saved today"]')
        ?.getAttribute('href')
    ).toMatch(/You-can-be-saved-Tract\.pdf$/)
    expect(
      rendered('contact-us').querySelector('.et_pb_blurb_description a')?.getAttribute('href')
    ).toBe('mailto:info@viewpointministriesinternational.org')
  })
})
