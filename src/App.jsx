
import { useState } from 'react'
import './App.css'

const navigation = [
  { section: 'PRINCIPAL', items: [
    { name: 'Tableau de bord', icon: '▦' },
    { name: 'Analyses', icon: '▥' },
  ]},
  { section: 'GESTION COMMERCIALE', items: [
    { name: 'Clients', icon: '♙' },
    { name: 'Prospects', icon: '◎' },
    { name: 'Ventes', icon: '↗' },
    { name: 'Commandes', icon: '▤' },
    { name: 'Produits', icon: '◇' },
  ]},
  { section: 'GESTION DE L’ENTREPRISE', items: [
    { name: 'Stocks', icon: '▣' },
    { name: 'Finances', icon: '◉' },
    { name: 'Comptabilité', icon: '▧' },
    { name: 'Ressources humaines', icon: '♧' },
    { name: 'Fournisseurs', icon: '⇄' },
  ]},
]

const metrics = [
  { label: 'Chiffre d’affaires', value: '0 XOF', change: 'Aucune donnée', icon: '↗' },
  { label: 'Nombre de clients', value: '0', change: 'Clients enregistrés', icon: '♙' },
  { label: 'Commandes', value: '0', change: 'Commandes reçues', icon: '▤' },
  { label: 'Produits en stock', value: '0', change: 'Références enregistrées', icon: '◇' },
]

function App() {
  const [activePage, setActivePage] = useState('Tableau de bord')
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-logo">D</div>
          <div>
            <h1>DESIRE CHOP</h1>
            <span>BUSINESS MANAGEMENT</span>
          </div>
        </div>

        <div className="workspace">
          <div className="workspace-icon">DC</div>
          <div>
            <strong>Mon entreprise</strong>
            <span>Espace de gestion</span>
          </div>
          <span className="workspace-arrow">⌄</span>
        </div>

        <nav className="navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.section}>
              <p className="nav-heading">{group.section}</p>
              {group.items.map((item) => (
                <button
                  key={item.name}
                  className={`nav-item ${activePage === item.name ? 'active' : ''}`}
                  onClick={() => {
                    setActivePage(item.name)
                    setMenuOpen(false)
                  }}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item" onClick={() => setActivePage('Paramètres')}>
            <span className="nav-icon">⚙</span>
            Paramètres
          </button>
          <div className="user-profile">
            <div className="avatar">AD</div>
            <div>
              <strong>Administrateur</strong>
              <span>Super administrateur</span>
            </div>
            <span className="profile-menu">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Ouvrir le menu"
          >
            ☰
          </button>
          <div className="breadcrumb">
            <span>DESIRE CHOP</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{activePage}</strong>
          </div>
          <div className="topbar-actions">
            <label className="search-box">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Rechercher..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <kbd>⌘ K</kbd>
            </label>
            <button className="notification-button" aria-label="Notifications">
              ♧
              <span className="notification-dot"></span>
            </button>
            <div className="top-avatar">AD</div>
          </div>
        </header>

        <div className="page-container">
          <section className="welcome-section">
            <div>
              <p className="eyebrow">VUE D’ENSEMBLE</p>
              <h2>{activePage === 'Tableau de bord' ? 'Tableau de bord' : activePage}</h2>
              <p className="welcome-description">
                Bienvenue sur votre espace de gestion DESIRE CHOP.
              </p>
            </div>
            <button className="date-button">▦ &nbsp; Aujourd’hui</button>
          </section>

          {activePage === 'Tableau de bord' ? (
            <>
              <section className="metrics-grid">
                {metrics.map((metric) => (
                  <article className="metric-card" key={metric.label}>
                    <div className="metric-top">
                      <span>{metric.label}</span>
                      <span className="metric-icon">{metric.icon}</span>
                    </div>
                    <strong className="metric-value">{metric.value}</strong>
                    <span className="metric-change">{metric.change}</span>
                  </article>
                ))}
              </section>

              <section className="dashboard-grid">
                <article className="panel revenue-panel">
                  <div className="panel-header">
                    <div>
                      <h3>Évolution du chiffre d’affaires</h3>
                      <p>Suivi de votre activité commerciale</p>
                    </div>
                    <button className="period-button">Cette année⌄</button>
                  </div>
                  <div className="empty-chart">
                    <div className="chart-lines">
                      <span>100 %</span>
                      <span>75 %</span>
                      <span>50 %</span>
                      <span>25 %</span>
                      <span>0 %</span>
                    </div>
                    <div className="chart-placeholder">
                      <div className="chart-placeholder-icon">▥</div>
                      <strong>Aucune donnée disponible</strong>
                      <span>Les statistiques apparaîtront après vos premières ventes.</span>
                    </div>
                  </div>
                  <div className="chart-months">
                    {['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'].map((month) => (
                      <span key={month}>{month}</span>
                    ))}
                  </div>
                </article>

                <article className="panel activity-panel">
                  <div className="panel-header">
                    <div>
                      <h3>Activité récente</h3>
                      <p>Les dernières opérations</p>
                    </div>
                    <button className="more-button">•••</button>
                  </div>
                  <div className="empty-activity">
                    <div className="activity-icon">◷</div>
                    <strong>Aucune activité pour le moment</strong>
                    <span>Vos opérations récentes apparaîtront ici.</span>
                  </div>
                </article>
              </section>

              <section className="panel orders-panel">
                <div className="panel-header">
                  <div>
                    <h3>Dernières commandes</h3>
                    <p>Suivi des commandes de votre entreprise</p>
                  </div>
                  <button className="text-button" onClick={() => setActivePage('Commandes')}>
                    Voir toutes les commandes →
                  </button>
                </div>
                <div className="empty-orders">
                  <span>▤</span>
                  <strong>Aucune commande enregistrée</strong>
                  <p>Les nouvelles commandes apparaîtront dans ce tableau.</p>
                </div>
              </section>
            </>
          ) : (
            <section className="panel coming-soon">
              <div className="coming-icon">◇</div>
              <h3>{activePage}</h3>
              <p>Ce module sera développé et connecté à la base de données dans une prochaine étape.</p>
              <span className="module-status">MODULE PRÉVU DANS L’ARCHITECTURE</span>
            </section>
          )}

          <footer className="footer">
            <span>© 2026 DESIRE CHOP</span>
            <span>Plateforme de gestion d’entreprise</span>
            <span>Version 0.1.0</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App