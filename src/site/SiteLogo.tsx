/** Logo untuk latar terang. Bentuk sama dengan components/ui/Logo (yang untuk latar gelap di APK). */
export default function SiteLogo() {
  return (
    <span className="flex items-center gap-2.5">
      <img src="/icons/icon-192.png" alt="" className="h-8 w-8 shrink-0 rounded-lg" />
      <span className="font-display text-xl font-extrabold tracking-tight text-site-ink">Aurely</span>
    </span>
  )
}
