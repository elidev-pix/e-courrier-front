import { useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'

type Screen = 'dashboard' | 'courriers' | 'new' | 'detail' | 'users' | 'login'
type Status = 'En attente' | 'En traitement' | 'Traité' | 'Archivé'
type Mail = {
  id: string
  subject: string
  sender: string
  reference: string
  date: string
  status: Status
  priority: 'Normale' | 'Urgente'
  confidential: boolean
  service: string
  assignee: string
  deadline: string
  description: string
  attachment?: string
}

const initialMails: Mail[] = [
  { id: 'CA-2026-1187', subject: 'Demande de stage', sender: 'Moussa TRAORÉ', reference: 'MT/DRH/026', date: '04 nov. 2026', status: 'En traitement', priority: 'Normale', confidential: false, service: 'Ressources humaines', assignee: 'R. COMPAORÉ', deadline: '14 nov. 2026', description: 'Demande de stage académique au sein de la direction des ressources humaines. Une réponse est attendue.', attachment: 'lettre.pdf' },
  { id: 'CA-2026-1186', subject: 'Transmission du rapport trimestriel', sender: 'Direction du budget', reference: 'DB/2026/094', date: '04 nov. 2026', status: 'En attente', priority: 'Urgente', confidential: false, service: 'Direction générale', assignee: 'Non affecté', deadline: '10 nov. 2026', description: 'Transmission du rapport trimestriel pour examen et validation.' },
  { id: 'CA-2026-1185', subject: 'Demande de rendez-vous', sender: 'Aïssata OUÉDRAOGO', reference: 'AO/11/2026', date: '03 nov. 2026', status: 'Traité', priority: 'Normale', confidential: false, service: 'Secrétariat général', assignee: 'M. KABORÉ', deadline: '08 nov. 2026', description: 'Demande de rendez-vous avec le secrétariat général.' },
  { id: 'CA-2026-1184', subject: 'Dossier confidentiel — suivi administratif', sender: 'Inspection générale', reference: 'IG/CONF/041', date: '03 nov. 2026', status: 'En traitement', priority: 'Urgente', confidential: true, service: 'Inspection générale', assignee: 'S. ZONGO', deadline: '09 nov. 2026', description: 'Courrier à accès restreint. Consultation réservée aux personnes habilitées.' },
]

const people = [
  { name: 'DIALLO Fatimata', role: 'Directrice', initials: 'DF', color: 'violet', department: 'Direction générale' },
  { name: 'COMPAORÉ Rasmané', role: 'Agent traitant', initials: 'CR', color: 'blue', department: 'Ressources humaines' },
  { name: 'KABORÉ Mariam', role: 'Agent du bureau d’ordre', initials: 'KM', color: 'amber', department: 'Bureau d’ordre' },
  { name: 'ZONGO Salif', role: 'Archiviste', initials: 'ZS', color: 'green', department: 'Archives' },
]

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const }
  const paths: Record<string, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    down: <path d="m6 9 6 6 6-6" />,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    upload: <><path d="M12 16V4m-4 4 4-4 4 4" /><path d="M20 16.5v2A1.5 1.5 0 0 1 18.5 20h-13A1.5 1.5 0 0 1 4 18.5v-2" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3" /><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" /></>,
    filter: <><path d="M4 6h16M7 12h10m-7 6h4" /></>,
    more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    printer: <><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><path d="M6 14h12v7H6z" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  }
  return <svg {...common}>{paths[name] ?? <circle cx="12" cy="12" r="8" />}</svg>
}

function StatusPill({ status }: { status: Status }) {
  const className = status === 'Traité' ? 'success' : status === 'Archivé' ? 'neutral' : status === 'En attente' ? 'warning' : 'info'
  return <span className={'status-pill ' + className}><span />{status}</span>
}

function Avatar({ initials, color = 'blue' }: { initials: string; color?: string }) {
  return <span className={'avatar ' + color}>{initials}</span>
}

function App() {
  const [screen, setScreen] = useState<Screen>('dashboard')
  const [mails, setMails] = useState<Mail[]>(initialMails)
  const [selectedId, setSelectedId] = useState(initialMails[0].id)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Tous')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showAssign, setShowAssign] = useState(false)
  const [assignedTo, setAssignedTo] = useState('COMPAORÉ Rasmané')
  const [instruction, setInstruction] = useState('Préparer une réponse')
  const [deadline, setDeadline] = useState('2026-11-14')
  const [file, setFile] = useState<File | null>(null)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [loginEmail, setLoginEmail] = useState('agent@ecourrier.gov')
  const [loginPassword, setLoginPassword] = useState('')
  const [form, setForm] = useState({ subject: '', sender: '', reference: '', date: '2026-12-07', confidential: false, priority: 'Normale', description: '' })

  const selectedMail = mails.find(mail => mail.id === selectedId) ?? mails[0]
  const filteredMails = useMemo(() => mails.filter(mail => {
    const matchesSearch = [mail.id, mail.subject, mail.sender, mail.reference].join(' ').toLowerCase().includes(search.toLowerCase())
    const matchesFilter = filter === 'Tous' || mail.status === filter
    return matchesSearch && matchesFilter
  }), [mails, search, filter])

  const navigate = (next: Screen) => {
    setScreen(next)
    setSidebarOpen(false)
    setNotice('')
  }

  const openMail = (mail: Mail) => {
    setSelectedId(mail.id)
    navigate('detail')
  }

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const next = event.target.files?.[0] ?? null
    if (!next) return
    const allowed = ['application/pdf', 'image/jpeg', 'image/png']
    if (!allowed.includes(next.type)) {
      setFormError('Format non accepté. Sélectionnez un PDF, JPG ou PNG.')
      event.target.value = ''
      return
    }
    if (next.size > 10 * 1024 * 1024) {
      setFormError('Le fichier ne doit pas dépasser 10 Mo.')
      event.target.value = ''
      return
    }
    setFormError('')
    setFile(next)
  }

  const createMail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!form.subject.trim() || !form.sender.trim()) {
      setFormError('Veuillez renseigner au minimum l’objet et l’expéditeur.')
      return
    }
    const id = 'CA-2026-' + (1188 + mails.length - initialMails.length)
    const mail: Mail = {
      id, subject: form.subject, sender: form.sender, reference: form.reference || 'Sans référence',
      date: new Date(form.date + 'T12:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'En attente', priority: form.priority as Mail['priority'], confidential: form.confidential,
      service: 'À imputer', assignee: 'Non affecté', deadline: 'À définir', description: form.description || 'Aucune description complémentaire.',
      attachment: file?.name,
    }
    setMails(current => [mail, ...current])
    setSelectedId(id)
    setFile(null)
    setFormError('')
    setNotice('Courrier ajouté à la démonstration locale.')
    navigate('detail')
  }

  const assignMail = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMails(current => current.map(mail => mail.id === selectedId ? { ...mail, assignee: assignedTo, service: people.find(person => person.name === assignedTo)?.department ?? mail.service, status: 'En traitement', deadline: new Date(deadline + 'T12:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) } : mail))
    setShowAssign(false)
    setNotice('Imputation enregistrée dans la démonstration locale.')
  }

  const updateStatus = (status: Status) => {
    setMails(current => current.map(mail => mail.id === selectedId ? { ...mail, status } : mail))
    setNotice('État du courrier mis à jour localement.')
  }

  const stats = [
    { label: 'Total des courriers', value: mails.length.toString().padStart(2, '0'), delta: '+12,8%', icon: 'mail', tone: 'blue', hint: 'sur la période' },
    { label: 'Courriers entrants', value: mails.length.toString().padStart(2, '0'), delta: 'Ce mois', icon: 'download', tone: 'violet', hint: 'enregistrés' },
    { label: 'En attente', value: mails.filter(m => m.status === 'En attente').length.toString().padStart(2, '0'), delta: 'À traiter', icon: 'clock', tone: 'amber', hint: 'nécessitent une action' },
    { label: 'Courriers traités', value: mails.filter(m => m.status === 'Traité' || m.status === 'Archivé').length.toString().padStart(2, '0'), delta: 'À jour', icon: 'check', tone: 'green', hint: 'traitement terminé' },
  ]

  if (screen === 'login') {
    return (
      <main className="login-layout">
        <div className="login-art">
          <div className="login-brand"><span className="brand-mark"><Icon name="mail" size={22} /></span><span>e-COURRIER</span></div>
          <div className="login-message">
            <span className="eyebrow light">GESTION DU COURRIER ADMINISTRATIF</span>
            <h1>Le courrier,<br /><em>en toute maîtrise.</em></h1>
            <p>Centralisez, orientez et suivez vos correspondances au sein d’un espace de travail unique.</p>
          </div>
          <div className="login-foot">Une administration mieux organisée, au quotidien.</div>
        </div>
        <div className="login-panel">
          <div className="login-mobile-brand"><span className="brand-mark"><Icon name="mail" /></span> e-COURRIER</div>
          <div className="login-form-wrap">
            <span className="eyebrow">ESPACE PROFESSIONNEL</span>
            <h2>Bon retour parmi nous</h2>
            <p className="muted">Connectez-vous à votre espace de travail.</p>
            <form onSubmit={event => { event.preventDefault(); navigate('dashboard'); setNotice('Mode aperçu : aucune authentification réelle n’est effectuée.') }}>
              <label>Adresse e-mail<input type="email" value={loginEmail} onChange={event => setLoginEmail(event.target.value)} required placeholder="nom@organisation.gov" /></label>
              <label>Mot de passe<input type="password" value={loginPassword} onChange={event => setLoginPassword(event.target.value)} required placeholder="Votre mot de passe" /></label>
              <div className="login-options"><label className="check-label"><input type="checkbox" /> Se souvenir de moi</label><a href="#help" onClick={event => event.preventDefault()}>Besoin d’aide ?</a></div>
              <button className="btn primary full" type="submit">Accéder à mon espace <Icon name="arrow" size={16} /></button>
            </form>
            <p className="login-note"><Icon name="lock" size={14} /> Interface en mode aperçu — authentification à connecter au backend.</p>
          </div>
          <span className="login-copyright">© 2026 e-COURRIER · Tous droits réservés</span>
        </div>
      </main>
    )
  }

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-scrim" aria-label="Fermer le menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={'sidebar ' + (sidebarOpen ? 'open' : '')}>
        <div className="brand"><span className="brand-mark"><Icon name="mail" size={21} /></span><span>e-COURRIER</span></div>
        <div className="workspace"><span className="workspace-dot" /><span>Administration centrale</span><Icon name="down" size={14} /></div>
        <div className="nav-caption">ESPACE DE TRAVAIL</div>
        <nav className="main-nav">
          <button className={screen === 'dashboard' ? 'active' : ''} onClick={() => navigate('dashboard')}><Icon name="grid" /> Tableau de bord</button>
          <button className={['courriers', 'detail'].includes(screen) ? 'active' : ''} onClick={() => navigate('courriers')}><Icon name="mail" /> Courriers <span className="nav-count">{mails.length}</span></button>
          <button className={screen === 'new' ? 'active' : ''} onClick={() => navigate('new')}><Icon name="plus" /> Nouveau courrier</button>
        </nav>
        <div className="nav-caption second">ADMINISTRATION</div>
        <nav className="main-nav">
          <button className={screen === 'users' ? 'active' : ''} onClick={() => navigate('users')}><Icon name="users" /> Utilisateurs</button>
          <button onClick={() => { navigate('courriers'); setFilter('Archivé') }}><Icon name="file" /> Archives</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon"><Icon name="lock" size={17} /></div><strong>Besoin d’assistance ?</strong><p>Consultez le guide d’utilisation de la plateforme.</p><a href="#guide" onClick={event => event.preventDefault()}>Consulter le guide <Icon name="arrow" size={13} /></a></div>
          <button className="profile-button" onClick={() => navigate('login')}><Avatar initials="DF" color="violet" /><span><strong>DIALLO Fatimata</strong><small>Directrice</small></span><Icon name="more" size={18} /></button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" aria-label="Ouvrir le menu" onClick={() => setSidebarOpen(true)}><Icon name="menu" /></button>
          <div className="breadcrumb"><span>e-COURRIER</span><Icon name="chevron" size={14} /><strong>{screen === 'dashboard' ? 'Tableau de bord' : screen === 'courriers' ? 'Courriers' : screen === 'new' ? 'Nouveau courrier' : screen === 'detail' ? 'Détail du courrier' : 'Utilisateurs'}</strong></div>
          <div className="top-actions"><span className="today"><Icon name="calendar" size={15} /> Lundi 07 décembre 2026</span><button className="icon-button notification" aria-label="Notifications"><Icon name="bell" /><i /></button><span className="top-divider" /><Avatar initials="DF" color="violet" /></div>
        </header>

        <div className="page-content">
          <div className="demo-banner"><span className="demo-dot" /><span><strong>Mode aperçu</strong> · Les actions sont locales et ne sont pas encore reliées à une base de données.</span></div>
          {notice && <div className="notice"><Icon name="check" size={16} />{notice}<button onClick={() => setNotice('')} aria-label="Fermer"><Icon name="close" size={15} /></button></div>}

          {screen === 'dashboard' && (
            <>
              <div className="page-heading"><div><span className="eyebrow">VOTRE ACTIVITÉ</span><h1>Bonjour, Fatimata <span className="wave">✦</span></h1><p>Voici ce qui se passe dans votre espace aujourd’hui.</p></div><button className="btn primary" onClick={() => navigate('new')}><Icon name="plus" size={17} /> Enregistrer un courrier</button></div>
              <section className="stats-grid">
                {stats.map((stat, index) => <article className="stat-card" key={stat.label}><div className="stat-top"><span>{stat.label}</span><span className={'stat-icon ' + stat.tone}><Icon name={stat.icon} size={18} /></span></div><div className="stat-value">{stat.value}</div><div className="stat-bottom"><span className={'stat-delta ' + (index === 2 ? 'amber-text' : '')}>{stat.delta}</span><span>{stat.hint}</span></div></article>)}
              </section>
              <div className="dashboard-grid">
                <section className="panel recent-panel">
                  <div className="panel-heading"><div><h2>Courriers récents</h2><p>Suivez les dernières correspondances enregistrées.</p></div><button className="text-link" onClick={() => navigate('courriers')}>Voir tous les courriers <Icon name="arrow" size={14} /></button></div>
                  <MailTable mails={mails.slice(0, 4)} onOpen={openMail} compact />
                </section>
                <section className="panel deadlines-panel">
                  <div className="panel-heading"><div><h2>À surveiller</h2><p>Les échéances à venir.</p></div><span className="mini-icon"><Icon name="clock" size={16} /></span></div>
                  <div className="deadline-list">
                    {mails.filter(mail => mail.status === 'En attente' || mail.status === 'En traitement').slice(0, 3).map(mail => <button className="deadline-item" key={mail.id} onClick={() => openMail(mail)}><span className="deadline-date"><strong>{mail.deadline.split(' ')[0]}</strong><small>{mail.deadline.split(' ').slice(1).join(' ')}</small></span><span className="deadline-copy"><strong>{mail.subject}</strong><small>{mail.id} · {mail.assignee}</small></span><Icon name="chevron" size={16} /></button>)}
                    {mails.every(mail => mail.status === 'Traité' || mail.status === 'Archivé') && <p className="empty-state">Aucune échéance à surveiller.</p>}
                  </div>
                  <div className="deadline-footer"><span className="pulse-dot" /> Les délais sont suivis automatiquement dans le système.</div>
                </section>
              </div>
              <section className="quick-strip"><div className="quick-icon"><Icon name="plus" /></div><div><strong>Un nouveau courrier à enregistrer ?</strong><p>Ajoutez les informations du courrier et joignez directement vos documents.</p></div><button className="btn secondary" onClick={() => navigate('new')}>Commencer <Icon name="arrow" size={15} /></button></section>
            </>
          )}

          {screen === 'courriers' && (
            <>
              <div className="page-heading"><div><span className="eyebrow">REGISTRE DU COURRIER</span><h1>Tous les courriers</h1><p>Consultez, recherchez et suivez les courriers de l’administration.</p></div><button className="btn primary" onClick={() => navigate('new')}><Icon name="plus" size={17} /> Nouveau courrier</button></div>
              <section className="panel list-panel">
                <div className="list-toolbar"><div className="search-field"><Icon name="search" size={17} /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Rechercher par objet, référence, expéditeur..." /></div><div className="toolbar-actions"><select aria-label="Filtrer par état" value={filter} onChange={event => setFilter(event.target.value)}><option>Tous</option><option>En attente</option><option>En traitement</option><option>Traité</option><option>Archivé</option></select><button className="btn secondary small" onClick={() => { setSearch(''); setFilter('Tous') }}><Icon name="filter" size={15} /> Réinitialiser</button></div></div>
                <div className="table-meta"><span><strong>{filteredMails.length}</strong> courrier(s) affiché(s)</span><span>Registre des courriers arrivés</span></div>
                <MailTable mails={filteredMails} onOpen={openMail} />
                {filteredMails.length === 0 && <div className="empty-state large">Aucun courrier ne correspond à votre recherche.</div>}
              </section>
            </>
          )}

          {screen === 'new' && (
            <>
              <div className="page-heading"><div><span className="eyebrow">BUREAU D’ORDRE</span><h1>Enregistrer un courrier</h1><p>Renseignez les informations du courrier arrivé et ajoutez ses pièces jointes.</p></div><button className="btn secondary" onClick={() => navigate('courriers')}>Annuler</button></div>
              <form className="form-layout" onSubmit={createMail}>
                <div className="form-main">
                  <section className="panel form-panel"><div className="form-section-title"><span className="step-number">01</span><div><h2>Informations du courrier</h2><p>Les informations principales de la correspondance.</p></div></div>
                    <div className="form-grid"><label className="span-2">Objet du courrier <span className="required">*</span><input value={form.subject} onChange={event => setForm({ ...form, subject: event.target.value })} placeholder="Ex. : Demande de stage" required /></label><label>Référence du courrier<input value={form.reference} onChange={event => setForm({ ...form, reference: event.target.value })} placeholder="Ex. : REF/2026/001" /></label><label>Date de réception<input type="date" value={form.date} onChange={event => setForm({ ...form, date: event.target.value })} required /></label><label>Priorité<select value={form.priority} onChange={event => setForm({ ...form, priority: event.target.value })}><option>Normale</option><option>Urgente</option></select></label><label className="check-card"><input type="checkbox" checked={form.confidential} onChange={event => setForm({ ...form, confidential: event.target.checked })} /><span><strong><Icon name="lock" size={15} /> Courrier confidentiel</strong><small>L’accès sera restreint aux personnes habilitées.</small></span></label><label className="span-2">Description / observations<textarea rows={4} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} placeholder="Ajoutez des informations utiles au traitement..." /></label></div>
                  </section>
                  <section className="panel form-panel"><div className="form-section-title"><span className="step-number">02</span><div><h2>Expéditeur</h2><p>Identifiez la personne ou l’organisme à l’origine du courrier.</p></div></div><div className="form-grid"><label className="span-2">Nom de l’expéditeur <span className="required">*</span><input value={form.sender} onChange={event => setForm({ ...form, sender: event.target.value })} placeholder="Nom complet ou raison sociale" required /></label></div></section>
                  <section className="panel form-panel"><div className="form-section-title"><span className="step-number">03</span><div><h2>Pièce jointe</h2><p>Ajoutez une copie numérique du courrier ou de ses annexes.</p></div></div>
                    <label className="upload-zone"><input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={handleFile} /><span className="upload-icon"><Icon name="upload" size={22} /></span><strong>Glissez votre document ici ou <em>parcourez vos fichiers</em></strong><small>Formats acceptés : PDF, JPG, PNG · 10 Mo maximum</small></label>
                    {file && <div className="file-preview"><span className="file-icon"><Icon name="file" /></span><span><strong>{file.name}</strong><small>{(file.size / 1024 / 1024).toFixed(2)} Mo · {file.type.split('/')[1]?.toUpperCase()}</small></span><button type="button" className="icon-button" onClick={() => setFile(null)} aria-label="Supprimer la pièce jointe"><Icon name="close" size={16} /></button></div>}
                  </section>
                  {formError && <p className="form-error">{formError}</p>}
                  <div className="form-footer"><span><span className="required">*</span> Champs obligatoires</span><div><button type="button" className="btn secondary" onClick={() => navigate('courriers')}>Annuler</button><button type="submit" className="btn primary"><Icon name="check" size={16} /> Enregistrer le courrier</button></div></div>
                </div>
                <aside className="form-aside"><div className="panel info-panel"><span className="info-symbol"><Icon name="info" size={18} /></span><h3>À savoir</h3><p>Après l’enregistrement, le courrier pourra être imputé à un agent chargé de son traitement.</p><div className="info-rule" /><div className="info-row"><Icon name="lock" size={15} /><span>Les courriers confidentiels nécessitent une restriction d’accès.</span></div><div className="info-row"><Icon name="file" size={15} /><span>Les documents sont sélectionnés depuis votre ordinateur dans cette maquette.</span></div></div></aside>
              </form>
            </>
          )}

          {screen === 'detail' && selectedMail && (
            <>
              <div className="detail-back"><button className="text-link" onClick={() => navigate('courriers')}>← Retour au registre</button><div><button className="btn secondary small" onClick={() => window.print()}><Icon name="printer" size={15} /> Imprimer</button><button className="btn primary small" onClick={() => setShowAssign(true)}><Icon name="send" size={15} /> Imputer le courrier</button></div></div>
              <div className="detail-heading"><div><span className="eyebrow">COURRIER ARRIVÉ · {selectedMail.id}</span><h1>{selectedMail.subject}</h1><p>Reçu le {selectedMail.date} · Référence {selectedMail.reference}</p></div><StatusPill status={selectedMail.status} /></div>
              <div className="detail-grid"><div className="detail-main">
                <section className="panel detail-card"><div className="panel-heading"><div><h2>Informations générales</h2><p>Données relatives à la correspondance.</p></div><button className="icon-button" aria-label="Plus d’options"><Icon name="more" /></button></div><div className="detail-fields"><div><small>Expéditeur</small><strong>{selectedMail.sender}</strong></div><div><small>Date de réception</small><strong>{selectedMail.date}</strong></div><div><small>Référence externe</small><strong>{selectedMail.reference}</strong></div><div><small>Priorité</small><strong><span className={'priority ' + (selectedMail.priority === 'Urgente' ? 'urgent' : '')}>{selectedMail.priority}</span></strong></div><div><small>Confidentialité</small><strong>{selectedMail.confidential ? <span className="confidential"><Icon name="lock" size={14} /> Confidentiel</span> : 'Standard'}</strong></div><div><small>Service destinataire</small><strong>{selectedMail.service}</strong></div></div><div className="description-block"><small>Objet détaillé</small><p>{selectedMail.description}</p></div></section>
                <section className="panel detail-card"><div className="panel-heading"><div><h2>Pièces jointes</h2><p>Documents associés à ce courrier.</p></div></div>{selectedMail.attachment ? <div className="file-preview"><span className="file-icon pdf"><Icon name="file" /></span><span><strong>{selectedMail.attachment}</strong><small>Document joint · aperçu local</small></span><span className="file-tag">PDF / IMAGE</span></div> : <div className="empty-state">Aucune pièce jointe enregistrée.</div>}</section>
                <section className="panel detail-card"><div className="panel-heading"><div><h2>Historique du traitement</h2><p>Principales étapes de la vie du courrier.</p></div></div><div className="timeline"><div className="timeline-item done"><span><Icon name="check" size={13} /></span><div><strong>Courrier enregistré</strong><small>{selectedMail.date} · Bureau d’ordre</small></div></div><div className={'timeline-item ' + (selectedMail.status !== 'En attente' ? 'done' : '')}><span>{selectedMail.status !== 'En attente' ? <Icon name="check" size={13} /> : <Icon name="clock" size={13} />}</span><div><strong>Imputation au service</strong><small>{selectedMail.assignee} · {selectedMail.service}</small></div></div><div className={'timeline-item ' + (selectedMail.status === 'Traité' || selectedMail.status === 'Archivé' ? 'done' : '')}><span>{selectedMail.status === 'Traité' || selectedMail.status === 'Archivé' ? <Icon name="check" size={13} /> : <Icon name="clock" size={13} />}</span><div><strong>Traitement du courrier</strong><small>{selectedMail.status === 'Traité' || selectedMail.status === 'Archivé' ? 'Traitement terminé' : 'En attente de clôture'}</small></div></div></div></section>
              </div><aside className="detail-side"><section className="panel assignment-card"><h2>Imputation actuelle</h2><div className="assignee"><Avatar initials={people.find(p => p.name === selectedMail.assignee)?.initials ?? '—'} /><span><strong>{selectedMail.assignee}</strong><small>{selectedMail.service}</small></span></div><div className="side-meta"><span>Délai de traitement</span><strong>{selectedMail.deadline}</strong></div><button className="btn secondary full" onClick={() => setShowAssign(true)}>Modifier l’imputation</button></section><section className="panel state-card"><h2>Mettre à jour l’état</h2><p>Actualisez l’avancement du courrier.</p><select value={selectedMail.status} onChange={event => updateStatus(event.target.value as Status)}><option>En attente</option><option>En traitement</option><option>Traité</option><option>Archivé</option></select></section></aside></div>
              {showAssign && <div className="modal-backdrop" onClick={() => setShowAssign(false)}><form className="modal-card" onSubmit={assignMail} onClick={event => event.stopPropagation()}><div className="modal-heading"><div><span className="eyebrow">AFFECTATION</span><h2>Imputer le courrier</h2></div><button type="button" className="icon-button" onClick={() => setShowAssign(false)}><Icon name="close" /></button></div><p className="muted">Définissez le responsable et les consignes de traitement.</p><label>Agent traitant<select value={assignedTo} onChange={event => setAssignedTo(event.target.value)}>{people.filter(p => p.role === 'Agent traitant' || p.role === 'Directrice').map(p => <option key={p.name}>{p.name}</option>)}</select></label><label>Instruction<textarea rows={3} value={instruction} onChange={event => setInstruction(event.target.value)} /></label><label>Délai de traitement<input type="date" value={deadline} onChange={event => setDeadline(event.target.value)} /></label><div className="modal-actions"><button type="button" className="btn secondary" onClick={() => setShowAssign(false)}>Annuler</button><button className="btn primary" type="submit">Confirmer l’imputation</button></div></form></div>}
            </>
          )}

          {screen === 'users' && (
            <>
              <div className="page-heading"><div><span className="eyebrow">ORGANISATION</span><h1>Utilisateurs</h1><p>Consultez les profils et les rôles de l’espace administratif.</p></div><button className="btn primary" onClick={() => setNotice('La création des comptes sera activée avec le backend.') }><Icon name="plus" size={17} /> Ajouter un utilisateur</button></div>
              <section className="panel users-panel"><div className="panel-heading"><div><h2>Équipe administrative</h2><p>Profils de démonstration pour illustrer les rôles UML.</p></div><span className="user-count">{people.length} profils</span></div><div className="users-grid">{people.map(person => <article className="user-card" key={person.name}><Avatar initials={person.initials} color={person.color} /><div><strong>{person.name}</strong><span>{person.role}</span><small>{person.department}</small></div><button className="icon-button" aria-label={'Options pour ' + person.name}><Icon name="more" /></button></article>)}</div></section>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

function MailTable({ mails, onOpen, compact = false }: { mails: Mail[]; onOpen: (mail: Mail) => void; compact?: boolean }) {
  return (
    <div className="table-scroll"><table className={compact ? 'mail-table compact' : 'mail-table'}><thead><tr><th>COURRIER</th><th>EXPÉDITEUR</th><th>DATE</th><th>RESPONSABLE</th><th>ÉTAT</th><th /></tr></thead><tbody>{mails.map(mail => <tr key={mail.id} onClick={() => onOpen(mail)} tabIndex={0} onKeyDown={event => { if (event.key === 'Enter') onOpen(mail) }}><td><div className="mail-title"><strong>{mail.subject}</strong><small>{mail.id}{mail.confidential && <span className="tiny-lock"><Icon name="lock" size={11} /> Confidentiel</span>}</small></div></td><td>{mail.sender}</td><td className="date-cell">{mail.date}</td><td>{mail.assignee}</td><td><StatusPill status={mail.status} /></td><td><button className="row-arrow" aria-label={'Ouvrir ' + mail.id}><Icon name="chevron" size={16} /></button></td></tr>)}</tbody></table></div>
  )
}

export default App
