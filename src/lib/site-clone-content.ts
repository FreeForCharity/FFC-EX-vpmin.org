// Site-owned wrapper: the converter may regenerate clone-content.ts safely.
// Keep the exact @/lib/clone-content alias in tsconfig.json and jest.config.js
// pointing here. Import the generated reader relatively to avoid that alias.
import { loadCloneContent as loadCapturedContent } from './clone-content'
import { stripWordPressComments } from './clone-comments'
import { repairCloneContent } from './clone-repairs'
import { repairInteractiveContent } from './clone-interactive'
import { repairLinkedBoxes } from './clone-links'
import { repairPosts } from './clone-posts'
import { repairLogoMarkup } from './clone-branding'
import { applyOwnerContent } from './owner-content'
import { applyNewsletterContent } from './newsletter-content'
import { applyResourcesContent } from './resources-content'

export function loadCloneContent(name: string): string {
  return applyResourcesContent(
    name,
    applyNewsletterContent(
      name,
      repairPosts(
        name,
        repairLinkedBoxes(
          name,
          applyOwnerContent(
            name,
            repairLogoMarkup(
              repairInteractiveContent(
                name,
                repairCloneContent(
                  stripWordPressComments(
                    loadCapturedContent(name.startsWith('resources/page/') ? 'resources' : name)
                  ),
                  process.env.NEXT_PUBLIC_BASE_PATH || ''
                )
              )
            )
          )
        )
      )
    )
  )
}
