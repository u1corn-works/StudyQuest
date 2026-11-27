export type Tab = 'home' | 'missions' | 'profile'

const TABS: { id: Tab; icon: string; label: string }[] = [
  { id: 'home', icon: '🏠', label: 'ホーム' },
  { id: 'missions', icon: '📜', label: 'ミッション' },
  { id: 'profile', icon: '👤', label: 'プロフィール' },
]

export function BottomNav({ tab, badge, onChange }: {
  tab: Tab
  badge: boolean
  onChange: (t: Tab) => void
}) {
  return (
    <nav className="bottom-nav">
      {TABS.map(t => (
        <button key={t.id} className={`nav-btn ${tab === t.id ? 'active' : ''}`} onClick={() => onChange(t.id)}>
          <span className="nav-icon">
            {t.icon}
            {t.id === 'missions' && badge && <span className="nav-badge" />}
          </span>
          <span className="nav-label">{t.label}</span>
        </button>
      ))}
    </nav>
  )
}
