
import { useEffect, useRef, useState } from 'react'
import { backendUrl, supabase } from './lib/supabase.js'
import './App.css'

const navigation = [
  { section: 'PRINCIPAL', items: [
    { name: 'Tableau de bord', icon: '▦' },
    { name: 'Analyses', icon: '▥' },
  ]},
  { section: 'GESTION COMMERCIALE', items: [
    { name: 'Clients', icon: '♙' },
    { name: 'Prospects', icon: '◎' },
    { name: 'Marketing', icon: '✳' },
    { name: 'Devis', icon: '▧' },
    { name: 'Ventes', icon: '↗' },
    { name: 'Commandes', icon: '▤' },
    { name: 'Facturation électronique', icon: '▣' },
    { name: 'Paiements et relances', icon: '◉' },
    { name: 'Paiements mobiles et caisse', icon: '▣' },
    { name: 'Service client', icon: '☏' },
    { name: 'Fraude, litiges et remboursements', icon: '◈' },
    { name: 'E-commerce et point de vente', icon: '▤' },
    { name: 'Produits', icon: '◇' },
  ]},
  { section: 'OPÉRATIONS ET LOGISTIQUE', items: [
    { name: 'Stocks', icon: '▣' },
    { name: 'Entrepôts et logistique', icon: '▦' },
    { name: 'Achats', icon: '⇄' },
    { name: 'Fournisseurs', icon: '⇄' },
    { name: 'Production', icon: '⚙' },
    { name: 'Qualité et traçabilité', icon: '✓' },
    { name: 'Livraisons et retours', icon: '↗' },
    { name: 'Projets et services', icon: '▤' },
    { name: 'Maintenance des équipements', icon: '⚒' },
  ]},
  { section: 'FINANCES ET RESSOURCES', items: [
    { name: 'Finances', icon: '◉' },
    { name: 'Comptabilité', icon: '▧' },
    { name: 'Trésorerie et rapprochement', icon: '⇄' },
    { name: 'Budgets et prévisions', icon: '▥' },
    { name: 'Ressources humaines', icon: '♧' },
    { name: 'Utilisateurs', icon: '♙' },
  ]},
  { section: 'AUTOMATISATION ET GOUVERNANCE', items: [
    { name: 'Automatisations et IA', icon: '✦' },
    { name: 'Intégrations', icon: '⤴' },
    { name: 'Sécurité et audit', icon: '◈' },
    { name: 'Formation et assistance', icon: '♧' },
    { name: 'Conformité et fiscalité', icon: '▧' },
    { name: 'Durabilité et ESG', icon: '♻' },
  ]},
]

const metrics = [
  { label: 'Chiffre d’affaires', value: '0 XOF', change: 'Aucune donnée', icon: '↗' },
  { label: 'Nombre de clients', value: '0', change: 'Clients enregistrés', icon: '♙' },
  { label: 'Commandes', value: '0', change: 'Commandes reçues', icon: '▤' },
  { label: 'Produits en stock', value: '0', change: 'Références enregistrées', icon: '◇' },
]

const CLIENT_PAGE_SIZE = 25

function App() {
  const [activePage, setActivePage] = useState('Tableau de bord')
  const activePageRef = useRef(activePage)
  const [search, setSearch] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [session, setSession] = useState(null)
  const [authReady, setAuthReady] = useState(!supabase)
  const [authMode, setAuthMode] = useState('login')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [organisations, setOrganisations] = useState([])
  const [organisation, setOrganisation] = useState(null)
  const [organisationsLoading, setOrganisationsLoading] = useState(false)
  const [organisationsError, setOrganisationsError] = useState('')
  const [organisationName, setOrganisationName] = useState('')
  const [members, setMembers] = useState([])
  const [memberEmail, setMemberEmail] = useState('')
  const [memberRole, setMemberRole] = useState('staff')
  const [memberMessage, setMemberMessage] = useState('')
  const [memberBusy, setMemberBusy] = useState(false)
  const [clients, setClients] = useState([])
  const [clientTotal, setClientTotal] = useState(0)
  const [clientPage, setClientPage] = useState(0)
  const [clientReloadKey, setClientReloadKey] = useState(0)
  const [clientsLoading, setClientsLoading] = useState(false)
  const [clientStatusFilter, setClientStatusFilter] = useState('active')
  const [editingClientId, setEditingClientId] = useState(null)
  const [clientName, setClientName] = useState('')
  const [clientType, setClientType] = useState('business')
  const [clientEmail, setClientEmail] = useState('')
  const [clientPhone, setClientPhone] = useState('')
  const [clientTaxIdentifier, setClientTaxIdentifier] = useState('')
  const [clientMessage, setClientMessage] = useState('')
  const [clientBusy, setClientBusy] = useState(false)
  const [clientImportPreview, setClientImportPreview] = useState(null)
  const clientFileInput = useRef(null)

  useEffect(() => {
    activePageRef.current = activePage
  }, [activePage])

  useEffect(() => {
    if (!supabase) return undefined

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setOrganisationsLoading(true)
        setOrganisationsError('')
        if (activePageRef.current === 'Utilisateurs') setMemberBusy(true)
        if (activePageRef.current === 'Clients') setClientsLoading(true)
      } else {
        setOrganisations([])
        setOrganisation(null)
        setOrganisationsError('')
      }
      setSession(data.session)
      setAuthReady(true)
    })

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession) {
        setOrganisationsLoading(true)
        setOrganisationsError('')
        if (activePageRef.current === 'Utilisateurs') setMemberBusy(true)
        if (activePageRef.current === 'Clients') setClientsLoading(true)
      } else {
        setOrganisationsLoading(false)
        setOrganisations([])
        setOrganisation(null)
        setOrganisationsError('')
      }
      setSession(nextSession)
    })

    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return undefined

    let cancelled = false

    requestBackend(session, '/auth/me')
      .then(() => requestBackend(session, '/organisations'))
      .then((items) => {
        if (cancelled) return
        const nextOrganisations = Array.isArray(items) ? items : []
        setOrganisations(nextOrganisations)
        setOrganisation((current) =>
          nextOrganisations.find((item) => item.id === current?.id) ??
          nextOrganisations[0] ??
          null,
        )
      })
      .catch((error) => {
        if (!cancelled) setOrganisationsError(error.message)
      })
      .finally(() => {
        if (!cancelled) setOrganisationsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [session])

  useEffect(() => {
    if (!session || !organisation || activePage !== 'Utilisateurs') return undefined
    let cancelled = false
    requestBackend(session, `/organisations/${organisation.id}/membres`)
      .then((items) => { if (!cancelled) setMembers(Array.isArray(items) ? items : []) })
      .catch((error) => { if (!cancelled) setMemberMessage(error.message) })
      .finally(() => { if (!cancelled) setMemberBusy(false) })
    return () => { cancelled = true }
  }, [session, organisation, activePage])

  useEffect(() => {
    if (!session || !organisation || activePage !== 'Clients') return undefined
    let cancelled = false
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({
        status: clientStatusFilter,
        limit: String(CLIENT_PAGE_SIZE),
        offset: String(clientPage * CLIENT_PAGE_SIZE),
      })
      if (search.trim()) params.set('search', search.trim())
      requestBackend(session, `/organisations/${organisation.id}/clients?${params.toString()}`)
        .then((result) => {
          if (cancelled) return
          setClients(Array.isArray(result.items) ? result.items : [])
          setClientTotal(Number.isFinite(result.total) ? result.total : 0)
        })
        .catch((error) => { if (!cancelled) setClientMessage(error.message) })
        .finally(() => { if (!cancelled) setClientsLoading(false) })
    }, 250)
    return () => { cancelled = true; window.clearTimeout(timer) }
  }, [session, organisation, activePage, clientStatusFilter, clientPage, clientReloadKey, search])

  async function submitAuthentication(event) {
    event.preventDefault()
    setAuthBusy(true)
    setAuthError('')
    setAuthNotice('')

    try {
      const result = authMode === 'signup'
        ? await supabase.auth.signUp({
            email: authEmail.trim(),
            password: authPassword,
            options: { data: { full_name: fullName.trim() } },
          })
        : await supabase.auth.signInWithPassword({
            email: authEmail.trim(),
            password: authPassword,
          })

      if (result.error) throw result.error

      if (authMode === 'signup' && !result.data.session) {
        setAuthNotice('Compte créé. Vérifie ton courriel pour confirmer ton adresse, puis connecte-toi.')
      } else {
        setSession(result.data.session)
      }
    } catch (error) {
      setAuthError(error.message || 'La connexion a échoué. Réessaie.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function createOrganisation(event) {
    event.preventDefault()
    setAuthBusy(true)
    setAuthError('')

    try {
      const created = await requestBackend(session, '/organisations', {
        method: 'POST',
        body: JSON.stringify({ nom: organisationName.trim() }),
      })
      setOrganisations((current) => [...current, created])
      setOrganisation(created)
      setOrganisationName('')
    } catch (error) {
      setAuthError(error.message || 'La création de l’organisation a échoué.')
    } finally {
      setAuthBusy(false)
    }
  }

  async function signOut() {
    await supabase?.auth.signOut()
    setSession(null)
  }

  async function addMember(event) {
    event.preventDefault()
    setMemberBusy(true)
    setMemberMessage('')
    try {
      const created = await requestBackend(session, `/organisations/${organisation.id}/membres`, {
        method: 'POST', body: JSON.stringify({ email: memberEmail.trim(), role: memberRole }),
      })
      setMembers((current) => [...current, created])
      setMemberEmail('')
      setMemberMessage('Membre ajouté.')
    } catch (error) { setMemberMessage(error.message) }
    finally { setMemberBusy(false) }
  }

  async function changeMemberRole(memberId, role) {
    setMemberBusy(true)
    setMemberMessage('')
    try {
      await requestBackend(session, `/organisations/${organisation.id}/membres/${memberId}/role`, {
        method: 'PATCH', body: JSON.stringify({ role }),
      })
      setMembers((current) => current.map((member) => member.id === memberId ? { ...member, role } : member))
      setMemberMessage('Rôle mis à jour.')
    } catch (error) { setMemberMessage(error.message) }
    finally { setMemberBusy(false) }
  }

  async function createClient(event) {
    event.preventDefault()
    setClientBusy(true)
    setClientMessage('')
    try {
      const url = `/organisations/${organisation.id}/clients${editingClientId ? `/${editingClientId}` : ''}`
      await requestBackend(session, url, {
        method: editingClientId ? 'PATCH' : 'POST',
        body: JSON.stringify({
          name: clientName.trim(),
          type: clientType,
          email: clientEmail.trim() || null,
          phone: clientPhone.trim() || null,
          taxIdentifier: clientTaxIdentifier.trim() || null,
        }),
      })
      if (!editingClientId) {
        setClientPage(0)
      }
      setClientsLoading(true)
      setClientReloadKey((current) => current + 1)
      setClientName('')
      setClientEmail('')
      setClientPhone('')
      setClientTaxIdentifier('')
      setClientMessage(editingClientId ? 'Fiche client mise à jour.' : 'Client enregistré.')
      setEditingClientId(null)
    } catch (error) {
      setClientMessage(error.message || 'Impossible d’enregistrer le client.')
    } finally {
      setClientBusy(false)
    }
  }

  function editClient(client) {
    setEditingClientId(client.id)
    setClientName(client.name)
    setClientType(client.type)
    setClientEmail(client.email || '')
    setClientPhone(client.phone || '')
    setClientTaxIdentifier(client.taxIdentifier || '')
    setClientMessage('')
  }

  function cancelClientEdit() {
    setEditingClientId(null)
    setClientName('')
    setClientType('business')
    setClientEmail('')
    setClientPhone('')
    setClientTaxIdentifier('')
    setClientMessage('')
  }

  async function changeClientStatus(client) {
    const status = client.status === 'archived' ? 'active' : 'archived'
    setClientBusy(true)
    setClientMessage('')
    try {
      await requestBackend(session, `/organisations/${organisation.id}/clients/${client.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      const nextTotal = Math.max(0, clientTotal - 1)
      if (clientPage > 0 && clientPage * CLIENT_PAGE_SIZE >= nextTotal) {
        setClientPage((current) => Math.max(0, current - 1))
      }
      if (editingClientId === client.id) cancelClientEdit()
      setClientMessage(status === 'archived' ? 'Client archivé.' : 'Client réactivé.')
      setClientsLoading(true)
      setClientReloadKey((current) => current + 1)
    } catch (error) {
      setClientMessage(error.message || 'Impossible de modifier le statut du client.')
    } finally {
      setClientBusy(false)
    }
  }

  async function prepareClientImport(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    try {
      if (file.size > 10 * 1024 * 1024) throw new Error('Le fichier CSV doit faire moins de 10 Mo.')
      const rows = parseClientsCsv(await file.text())
      setClientImportPreview({ fileName: file.name, rows })
      setClientMessage('')
    } catch (error) {
      setClientImportPreview(null)
      setClientMessage(error.message || 'Impossible de lire ce fichier CSV.')
    }
  }

  async function confirmClientImport() {
    if (!clientImportPreview) return
    const validRows = clientImportPreview.rows.filter((row) => row.errors.length === 0)
    if (!validRows.length) return

    setClientBusy(true)
    setClientMessage('')
    let imported = 0
    let failed = 0
    const rowErrors = []
    try {
      for (let offset = 0; offset < validRows.length; offset += 15) {
        const batch = validRows.slice(offset, offset + 15)
        const result = await requestBackend(session, `/organisations/${organisation.id}/clients/import`, {
          method: 'POST',
          body: JSON.stringify({ items: batch.map((row) => row.item) }),
        })
        imported += result.imported ?? 0
        failed += result.failed ?? 0
        rowErrors.push(...(result.errors ?? []).map((error) => ({
          ...error,
          row: batch[error.row - 2]?.line ?? error.row + offset,
        })))
      }
      const invalidRows = clientImportPreview.rows.filter((row) => row.errors.length > 0)
      const errorSummary = [
        ...invalidRows.slice(0, 3).map((row) => `Ligne ${row.line} : ${row.errors.join(', ')}`),
        ...rowErrors.slice(0, Math.max(0, 5 - invalidRows.length)).map((error) => `Ligne ${error.row} : ${error.message}`),
      ].join(' · ')
      const skipped = invalidRows.length + failed
      setClientMessage(`Import terminé : ${imported} client${imported > 1 ? 's' : ''} importé${imported > 1 ? 's' : ''}${skipped ? `, ${skipped} ligne${skipped > 1 ? 's' : ''} ignorée${skipped > 1 ? 's' : ''}` : ''}.${errorSummary ? ` ${errorSummary}` : ''}`)
      setClientImportPreview(null)
      setClientPage(0)
      setClientsLoading(true)
      setClientReloadKey((current) => current + 1)
    } catch (error) {
      setClientMessage(imported || failed
        ? `Import interrompu après ${imported} client${imported > 1 ? 's' : ''} importé${imported > 1 ? 's' : ''} : ${error.message}`
        : error.message || 'Impossible d’importer le fichier CSV.')
      if (imported || failed) {
        setClientImportPreview(null)
        setClientsLoading(true)
        setClientReloadKey((current) => current + 1)
      }
    } finally {
      setClientBusy(false)
    }
  }

  async function exportClients() {
    setClientBusy(true)
    setClientMessage('')
    try {
      const items = []
      let offset = 0
      let totalCount = 0
      while (true) {
        const params = new URLSearchParams({
          status: clientStatusFilter,
          limit: '100',
          offset: String(offset),
        })
        if (search.trim()) params.set('search', search.trim())
        const result = await requestBackend(session, `/organisations/${organisation.id}/clients?${params.toString()}`)
        totalCount = Number(result.total) || 0
        if (totalCount > 100_000) throw new Error('L’export est limité à 100 000 clients par fichier.')
        const pageItems = Array.isArray(result.items) ? result.items : []
        items.push(...pageItems)
        offset += pageItems.length
        if (!pageItems.length || items.length >= totalCount) break
      }

      const columns = [
        ['Nom', 'name'], ['Type', 'type'], ['Courriel', 'email'], ['Téléphone', 'phone'],
        ['Identifiant fiscal', 'taxIdentifier'], ['Adresse', 'address'], ['Ville', 'city'],
        ['Code pays', 'countryCode'], ['Notes', 'notes'],
      ]
      const quote = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`
      const csv = '\uFEFF' + [
        columns.map(([label]) => quote(label)).join(';'),
        ...items.map((client) => columns.map(([, key]) => quote(client[key])).join(';')),
      ].join('\r\n')
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = url
      link.download = `clients-${clientStatusFilter}-${new Date().toISOString().slice(0, 10)}.csv`
      link.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 0)
      setClientMessage(`${items.length} client${items.length > 1 ? 's' : ''} exporté${items.length > 1 ? 's' : ''}.`)
    } catch (error) {
      setClientMessage(error.message || 'Impossible d’exporter les clients.')
    } finally {
      setClientBusy(false)
    }
  }

  if (!authReady) {
    return <div className="auth-loading">Chargement de DESIRE CHOP…</div>
  }

  if (!supabase) {
    return (
      <div className="auth-shell">
        <section className="auth-card setup-card">
          <Brand />
          <h2>Configuration nécessaire</h2>
          <p>Ajoute l’URL Supabase et la clé publique dans le fichier `.env.local` à la racine du projet, puis relance Vite.</p>
          <code>VITE_SUPABASE_URL</code>
          <code>VITE_SUPABASE_PUBLISHABLE_KEY</code>
        </section>
      </div>
    )
  }

  if (!session) {
    return (
      <div className="auth-shell">
        <section className="auth-card">
          <div className="auth-intro">
            <Brand />
            <p className="eyebrow">VOTRE ESPACE DE GESTION</p>
            <h2>{authMode === 'login' ? 'Content de vous revoir' : 'Créer votre compte'}</h2>
            <p>Connectez-vous pour accéder à DESIRE CHOP et aux données de votre organisation.</p>
          </div>

          <form className="auth-form" onSubmit={submitAuthentication}>
            {authMode === 'signup' && (
              <label>
                Nom complet
                <input value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" required />
              </label>
            )}
            <label>
              Adresse courriel
              <input type="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} autoComplete="email" required />
            </label>
            <label>
              Mot de passe
              <input type="password" value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} minLength={8} required />
            </label>
            {authError && <p className="auth-message error-message">{authError}</p>}
            {authNotice && <p className="auth-message success-message">{authNotice}</p>}
            <button className="primary-button" type="submit" disabled={authBusy}>
              {authBusy ? 'Patiente…' : authMode === 'login' ? 'Se connecter' : 'Créer mon compte'}
            </button>
          </form>

          <button className="auth-switch" onClick={() => { setAuthMode(authMode === 'login' ? 'signup' : 'login'); setAuthError(''); setAuthNotice('') }}>
            {authMode === 'login' ? 'Pas encore de compte ? Créer un compte' : 'Déjà inscrit ? Se connecter'}
          </button>
        </section>
      </div>
    )
  }

  if (organisationsLoading) {
    return <div className="auth-loading">Chargement de vos organisations…</div>
  }

  if (organisationsError) {
    return (
      <div className="auth-shell">
        <section className="auth-card setup-card">
          <Brand />
          <h2>Connexion au serveur impossible</h2>
          <p className="auth-message error-message">{organisationsError}</p>
          <p>Vérifie que le backend fonctionne et que `SUPABASE_PUBLISHABLE_KEY` est configurée dans `backend/.env`.</p>
          <button className="primary-button" onClick={() => window.location.reload()}>Réessayer</button>
          <button className="auth-switch" onClick={signOut}>Se déconnecter</button>
        </section>
      </div>
    )
  }

  if (!organisations.length) {
    return (
      <div className="auth-shell">
        <section className="auth-card setup-card">
          <Brand />
          <p className="eyebrow">PREMIÈRE CONNEXION</p>
          <h2>Crée ton organisation</h2>
          <p>Elle servira d’espace séparé pour les utilisateurs et les données de ton entreprise.</p>
          <form className="auth-form" onSubmit={createOrganisation}>
            <label>
              Nom de l’organisation
              <input value={organisationName} onChange={(event) => setOrganisationName(event.target.value)} maxLength={150} required />
            </label>
            {authError && <p className="auth-message error-message">{authError}</p>}
            <button className="primary-button" type="submit" disabled={authBusy}>
              {authBusy ? 'Création…' : 'Créer l’organisation'}
            </button>
          </form>
          <button className="auth-switch" onClick={signOut}>Se déconnecter</button>
        </section>
      </div>
    )
  }

  if (!organisation) return <div className="auth-loading">Ouverture de l’organisation…</div>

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
            <strong>{organisation.nom}</strong>
            <span>Rôle : {organisation.role}</span>
          </div>
          {organisations.length > 1 && (
            <select aria-label="Organisation active" value={organisation.id} onChange={(event) => {
              setOrganisation(organisations.find((item) => item.id === event.target.value))
              if (activePage === 'Utilisateurs') { setMemberBusy(true); setMemberMessage('') }
              if (activePage === 'Clients') { setClientsLoading(true); setClientMessage('') }
            }}>
              {organisations.map((item) => <option key={item.id} value={item.id}>{item.nom}</option>)}
            </select>
          )}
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
                    if (item.name === 'Utilisateurs') { setMemberBusy(true); setMemberMessage('') }
                    if (item.name === 'Clients') { setClientsLoading(true); setClientMessage('') }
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
            <div className="avatar">{(session.user.user_metadata?.full_name || session.user.email || 'U').slice(0, 2).toUpperCase()}</div>
            <div>
              <strong>{session.user.user_metadata?.full_name || 'Utilisateur'}</strong>
              <span>{session.user.email}</span>
            </div>
            <button className="profile-menu" onClick={signOut} aria-label="Se déconnecter">Quitter</button>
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
                onChange={(event) => {
                  setSearch(event.target.value)
                  setClientPage(0)
                  if (activePage === 'Clients') setClientsLoading(true)
                }}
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
          ) : activePage === 'Clients' ? (
            <section className="panel clients-panel">
              <div className="panel-header">
                <div><h3>Répertoire clients</h3><p>Les clients sont isolés dans l’organisation active.</p></div>
                <div className="client-tools">
                  <input ref={clientFileInput} className="visually-hidden" type="file" accept=".csv,text/csv" onChange={prepareClientImport} disabled={clientBusy} />
                  <div className="client-transfer">
                    <button className="secondary-button" type="button" onClick={() => clientFileInput.current?.click()} disabled={clientBusy}>Importer CSV</button>
                    <button className="secondary-button" type="button" onClick={exportClients} disabled={clientBusy || clientsLoading}>{clientBusy ? 'Traitement…' : 'Exporter CSV'}</button>
                  </div>
                  <label className="client-filter">Afficher
                    <select value={clientStatusFilter} onChange={(event) => {
                      setClientStatusFilter(event.target.value)
                      setClientPage(0)
                      setClientsLoading(true)
                      setClientMessage('')
                    }}>
                      <option value="active">Clients actifs</option>
                      <option value="archived">Clients archivés</option>
                    </select>
                  </label>
                  <span className="client-count">{clientTotal} client{clientTotal > 1 ? 's' : ''}</span>
                </div>
              </div>
              {clientStatusFilter === 'active' && <form className="client-form" onSubmit={createClient}>
                <label>Nom du client<input value={clientName} onChange={(event) => setClientName(event.target.value)} maxLength={180} required /></label>
                <label>Type<select value={clientType} onChange={(event) => setClientType(event.target.value)}><option value="business">Entreprise</option><option value="individual">Particulier</option></select></label>
                <label>Courriel<input type="email" value={clientEmail} onChange={(event) => setClientEmail(event.target.value)} maxLength={320} /></label>
                <label>Téléphone<input type="tel" value={clientPhone} onChange={(event) => setClientPhone(event.target.value)} maxLength={40} /></label>
                <label>Identifiant fiscal<input value={clientTaxIdentifier} onChange={(event) => setClientTaxIdentifier(event.target.value)} maxLength={80} /></label>
                <div className="client-form-actions">
                  <button className="primary-button" type="submit" disabled={clientBusy}>{clientBusy ? 'Enregistrement…' : editingClientId ? 'Enregistrer les changements' : 'Ajouter le client'}</button>
                  {editingClientId && <button className="secondary-button" type="button" onClick={cancelClientEdit} disabled={clientBusy}>Annuler</button>}
                </div>
              </form>}
              {clientImportPreview && <section className="client-import-preview">
                <div className="panel-header">
                  <div>
                    <h3>Aperçu : {clientImportPreview.fileName}</h3>
                    <p>{clientImportPreview.rows.filter((row) => !row.errors.length).length} ligne(s) prête(s) · {clientImportPreview.rows.filter((row) => row.errors.length).length} à corriger</p>
                  </div>
                  <button className="text-button" type="button" onClick={() => setClientImportPreview(null)} disabled={clientBusy}>Fermer</button>
                </div>
                <div className="client-import-table-wrap">
                  <table className="client-import-table">
                    <thead><tr><th>Ligne</th><th>Nom</th><th>Courriel</th><th>État</th><th>Détail</th></tr></thead>
                    <tbody>{clientImportPreview.rows.slice(0, 50).map((row) => (
                      <tr key={row.line} className={row.errors.length ? 'invalid' : 'valid'}>
                        <td>{row.line}</td>
                        <td>{row.item.name || '—'}</td>
                        <td>{row.item.email || '—'}</td>
                        <td>{row.errors.length ? 'À corriger' : 'Prête'}</td>
                        <td>{row.errors.join(' · ') || 'Aucune erreur'}</td>
                      </tr>
                    ))}</tbody>
                  </table>
                </div>
                {clientImportPreview.rows.length > 50 && <p className="client-import-note">Les 50 premières lignes sont affichées sur {clientImportPreview.rows.length}.</p>}
                <div className="client-import-actions">
                  <p>Les lignes invalides seront ignorées. Corrige le CSV puis sélectionne-le à nouveau pour les inclure.</p>
                  <div>
                    <button className="secondary-button" type="button" onClick={() => setClientImportPreview(null)} disabled={clientBusy}>Annuler</button>
                    <button className="primary-button" type="button" onClick={confirmClientImport} disabled={clientBusy || !clientImportPreview.rows.some((row) => !row.errors.length)}>
                      {clientBusy ? 'Import en cours…' : `Importer ${clientImportPreview.rows.filter((row) => !row.errors.length).length} client(s) valide(s)`}
                    </button>
                  </div>
                </div>
              </section>}
              {clientMessage && <p className="auth-message">{clientMessage}</p>}
              {clientsLoading ? <p>Chargement des clients…</p> : (
                <div className="client-list">
                  {clients.map((client) => (
                    <article className="client-row" key={client.id}>
                      <div className="client-avatar">{client.name.slice(0, 1).toUpperCase()}</div>
                      <div className="client-main"><strong>{client.name}</strong><span>{client.type === 'business' ? 'Entreprise' : 'Particulier'}</span></div>
                      <div className="client-contact"><span>{client.email || 'Pas de courriel'}</span><span>{client.phone || 'Pas de téléphone'}</span></div>
                      <div className="client-tax">{client.taxIdentifier || '—'}</div>
                      <div className="client-actions">
                        {client.status === 'active' && <button className="secondary-button" type="button" onClick={() => editClient(client)} disabled={clientBusy}>Modifier</button>}
                        <button className="text-button" type="button" onClick={() => changeClientStatus(client)} disabled={clientBusy}>{client.status === 'archived' ? 'Réactiver' : 'Archiver'}</button>
                      </div>
                    </article>
                  ))}
                  {!clients.length && !clientMessage && <div className="empty-orders"><span>♙</span><strong>{search.trim() ? 'Aucun résultat' : clientStatusFilter === 'archived' ? 'Aucun client archivé' : 'Aucun client enregistré'}</strong><p>{search.trim() ? `Aucun client ne correspond à « ${search.trim()} ».` : clientStatusFilter === 'archived' ? 'Les clients archivés apparaîtront ici.' : 'Ajoute le premier client de ton organisation avec le formulaire ci-dessus.'}</p></div>}
                </div>
              )}
              {clientTotal > 0 && <div className="client-pagination">
                <span>Affichage de {clientPage * CLIENT_PAGE_SIZE + 1} à {clientPage * CLIENT_PAGE_SIZE + clients.length} sur {clientTotal}</span>
                <div>
                  <button className="secondary-button" type="button" onClick={() => { setClientsLoading(true); setClientPage((current) => Math.max(0, current - 1)) }} disabled={clientBusy || clientsLoading || clientPage === 0}>Précédent</button>
                  <span>Page {clientPage + 1} sur {Math.ceil(clientTotal / CLIENT_PAGE_SIZE)}</span>
                  <button className="secondary-button" type="button" onClick={() => { setClientsLoading(true); setClientPage((current) => current + 1) }} disabled={clientBusy || clientsLoading || (clientPage + 1) * CLIENT_PAGE_SIZE >= clientTotal}>Suivant</button>
                </div>
              </div>}
            </section>
          ) : activePage === 'Utilisateurs' ? (
            <section className="panel members-panel">
              <div className="panel-header"><div><h3>Utilisateurs de {organisation.nom}</h3><p>Gère les accès à cette organisation.</p></div></div>
              {organisation.role === 'owner' || organisation.role === 'admin' ? (
                <form className="member-form" onSubmit={addMember}>
                  <label>Courriel du compte<input type="email" value={memberEmail} onChange={(event) => setMemberEmail(event.target.value)} required /></label>
                  <label>Rôle<select value={memberRole} onChange={(event) => setMemberRole(event.target.value)}>
                    {(organisation.role === 'owner' ? ['admin', 'manager', 'staff', 'viewer'] : ['manager', 'staff', 'viewer']).map((role) => <option key={role} value={role}>{role}</option>)}
                  </select></label>
                  <button className="primary-button" disabled={memberBusy}>Ajouter</button>
                </form>
              ) : <p>Seuls les propriétaires et administrateurs peuvent gérer les membres.</p>}
              {memberMessage && <p className="auth-message">{memberMessage}</p>}
              {memberBusy && members.length === 0 ? <p>Chargement des membres…</p> : (
                <div className="members-list">{members.map((member) => <div className="member-row" key={member.id}>
                  <div><strong>{member.nomComplet || member.email}</strong><span>{member.email}</span></div>
                  {organisation.role === 'owner' || organisation.role === 'admin' ? <select aria-label={`Rôle de ${member.email}`} value={member.role} disabled={memberBusy || (member.role === 'owner' && organisation.role !== 'owner')} onChange={(event) => changeMemberRole(member.id, event.target.value)}>
                    {(organisation.role === 'owner' ? ['owner', 'admin', 'manager', 'staff', 'viewer'] : ['admin', 'manager', 'staff', 'viewer']).map((role) => <option key={role} value={role}>{role}</option>)}
                  </select> : <span>{member.role}</span>}
                </div>)}</div>
              )}
              <p className="member-hint">La personne doit avoir créé son compte et s’être connectée au moins une fois avant d’être ajoutée.</p>
            </section>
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

function Brand() {
  return (
    <div className="brand auth-brand">
      <div className="brand-logo">D</div>
      <div>
        <h1>DESIRE CHOP</h1>
        <span>BUSINESS MANAGEMENT</span>
      </div>
    </div>
  )
}

function parseClientsCsv(text) {
  const source = text.replace(/^\uFEFF/, '')
  const firstLine = source.split(/\r?\n/, 1)[0] ?? ''
  const delimiter = (firstLine.match(/;/g) ?? []).length > (firstLine.match(/,/g) ?? []).length ? ';' : ','
  const rows = []
  let row = []
  let field = ''
  let quoted = false

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index]
    if (quoted) {
      if (character === '"' && source[index + 1] === '"') {
        field += '"'
        index += 1
      } else if (character === '"') {
        quoted = false
      } else {
        field += character
      }
    } else if (character === '"') {
      quoted = true
    } else if (character === delimiter) {
      row.push(field)
      field = ''
    } else if (character === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (character !== '\r') {
      field += character
    }
  }
  if (quoted) throw new Error('Le CSV contient un guillemet non fermé.')
  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }

  const nonEmptyRows = rows
    .map((values, index) => ({ values, line: index + 1 }))
    .filter(({ values }) => values.some((value) => value.trim()))
  if (nonEmptyRows.length < 2) throw new Error('Le fichier CSV ne contient aucun client.')
  if (nonEmptyRows.length - 1 > 500) throw new Error('L’import est limité à 500 clients par fichier.')

  const headerAliases = {
    name: 'name', nom: 'name',
    type: 'type',
    email: 'email', courriel: 'email',
    phone: 'phone', telephone: 'phone',
    taxidentifier: 'taxIdentifier', tax_identifier: 'taxIdentifier', identifiant_fiscal: 'taxIdentifier',
    address: 'address', adresse: 'address',
    city: 'city', ville: 'city',
    countrycode: 'countryCode', country_code: 'countryCode', code_pays: 'countryCode',
    notes: 'notes',
  }
  const normalizeHeader = (value) => value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
  const headers = nonEmptyRows[0].values.map((value) => headerAliases[normalizeHeader(value)] ?? null)
  if (!headers.includes('name')) throw new Error('Le fichier doit contenir une colonne « Nom » ou « name ».')

  return nonEmptyRows.slice(1).map(({ values, line }) => {
    const item = {}
    headers.forEach((key, index) => {
      if (!key) return
      const value = (values[index] ?? '').trim()
      if (key === 'type' && !value) return
      item[key] = value || null
    })
    return { line, item, errors: validateClientImportRow(item) }
  })
}

function validateClientImportRow(item) {
  const errors = []
  if (typeof item.name !== 'string' || !item.name.trim() || item.name.trim().length > 180) {
    errors.push('Nom obligatoire, 180 caractères maximum')
  }
  if (item.type != null && !['individual', 'business'].includes(item.type)) {
    errors.push('Type invalide (individual ou business)')
  }

  const maxLengths = { email: 320, phone: 40, taxIdentifier: 80, address: 255, city: 100, notes: 5000 }
  for (const [field, maxLength] of Object.entries(maxLengths)) {
    const value = item[field]
    if (value != null && value.length > maxLength) errors.push(`${field} dépasse ${maxLength} caractères`)
  }
  if (item.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(item.email)) {
    errors.push('Courriel invalide')
  }
  if (item.countryCode != null && !/^[a-zA-Z]{2}$/.test(item.countryCode)) {
    errors.push('Code pays invalide (2 lettres ISO)')
  }
  return errors
}

async function requestBackend(session, path, options = {}) {
  const response = await fetch(`${backendUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
      ...options.headers,
    },
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = Array.isArray(payload.message) ? payload.message.join(', ') : payload.message
    throw new Error(message || 'Le serveur a refusé la demande.')
  }

  return payload
}

export default App
