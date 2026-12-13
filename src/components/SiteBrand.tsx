import { siteName } from '@/lib/site'
import SiteIcon from '@/components/SiteIcon'

export default function SiteBrand() {
  return (
    <a className="brand" href="/#accueil">
      <SiteIcon name="mountain" />
      <span>{siteName}</span>
    </a>
  )
}
