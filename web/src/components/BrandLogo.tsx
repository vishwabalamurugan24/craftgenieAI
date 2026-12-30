// The CraftGenie logo header block. Same logo and style on every web screen.
export default function BrandLogo() {
  return (
    <div className="flex items-center gap-gutter-sm">
      <img
        src="/logo-mark.png"
        alt="CraftGenie logo"
        className="w-10 h-10 rounded-lg object-contain bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm p-0.5 shrink-0"
      />
      <span className="font-title text-title-lg text-light-on-surface tracking-tight">CraftGenie</span>
    </div>
  )
}
