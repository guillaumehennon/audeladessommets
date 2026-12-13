import { siteAuthor } from '@/lib/site'
import SiteBrand from '@/components/SiteBrand'
import SiteIcon from '@/components/SiteIcon'

export default function SiteFooter() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="frame footer-inner">
        <SiteBrand />

        <p>© 2027 {siteAuthor} - Randos et photos.</p>

        <a href="#main-content" className="text-link">
          Retour en haut
          <SiteIcon name="up" />
        </a>
      </div>
    </footer>
  )
}
