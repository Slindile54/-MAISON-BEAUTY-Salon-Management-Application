import { FormEvent, ReactNode, useEffect, useState } from 'react'

type Page = 'dashboard' | 'queue' | 'sale' | 'transactions' | 'commissions' | 'gallery' | 'settings'
type QueueStatus = 'Waiting' | 'In Progress' | 'Completed' | 'Cancelled'
type PaymentMethod = 'Cash' | 'EFT'
type ServiceCategory =
  | 'Braids & Protective Styling'
  | 'Cornrows'
  | 'Curls & Styling'
  | 'Hairpieces, Weaves & Wig Installs'
  | 'Barbering & Grooming'
  | 'Nail Care'
  | 'Lashes & Brows'
  | 'Wash, Blow-Dry & Treatment'

type Service = {
  id: number
  name: string
  category: ServiceCategory
  price: number
  duration: number
}

const serviceCategories: ServiceCategory[] = [
  'Braids & Protective Styling',
  'Cornrows',
  'Curls & Styling',
  'Hairpieces, Weaves & Wig Installs',
  'Barbering & Grooming',
  'Nail Care',
  'Lashes & Brows',
  'Wash, Blow-Dry & Treatment',
]
const defaultServiceImages: Partial<Record<number, string>> = {
  ...Object.fromEntries([
    2, 3, 4, 5, 6, 7, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19, 21, 23, 24, 25, 26, 27,
    29, 30, 31, 32, 33, 34, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47,
  ].map(id => [id, `/assets/services/individual/${id}.webp`])),
  1: 'https://content.latest-hairstyles.com/wp-content/uploads/thick-hair-with-small-knotless-braids-720x900.jpg',       // Knotless Braids
  8: '/assets/services/cornrows.png',     // Stitch Cornrows
  11: '/assets/services/styling.png',     // Wand / Iron Curls
  20: '/assets/services/wigs.png',        // Frontal Installation
  22: '/assets/services/barbering.png',   // Skin Fade
  28: '/assets/services/nails.png',       // Gel Overlay
  35: '/assets/services/lashes.png',      // Classic Lash Extensions
  48: '/assets/services/treatments.png',  // Hair Steaming
}
const serviceImagesKey = 'maisonBeauty.serviceImages'
type ServiceImages = Record<number, string | null>
type Staff = { id: number; name: string; role: string; rates: Record<number, number> }
type Promoter = { id: number; name: string; rate: number }
type QueueEntry = { id: number; number: string; serviceId: number; staffId: number; time: string; status: QueueStatus }
type Transaction = {
  id: string
  date: string
  serviceId: number
  staffId: number
  promoterId?: number
  method: PaymentMethod
  amount: number
  staffCommission: number
  promoterCommission: number
}

const initialServices: Service[] = [
  // 1. Braids & Protective Styling
  { id: 1, category: 'Braids & Protective Styling', name: 'Knotless Braids', price: 300, duration: 90 },
  { id: 2, category: 'Braids & Protective Styling', name: 'Box Braids', price: 250, duration: 75 },
  { id: 3, category: 'Braids & Protective Styling', name: 'Stitch Braids', price: 200, duration: 60 },
  { id: 4, category: 'Braids & Protective Styling', name: 'Feed-in Braids', price: 250, duration: 60 },
  { id: 5, category: 'Braids & Protective Styling', name: 'Braid Maintenance & Touch-ups', price: 150, duration: 50 },

  // 2. Cornrows
  { id: 6, category: 'Cornrows', name: 'Neat Cornrows', price: 80, duration: 45 },
  { id: 7, category: 'Cornrows', name: 'Freestyle Cornrows', price: 100, duration: 50 },
  { id: 8, category: 'Cornrows', name: 'Stitch Cornrows', price: 120, duration: 60 },
  { id: 9, category: 'Cornrows', name: 'Braided Cornrows', price: 180, duration: 60 },
  { id: 10, category: 'Cornrows', name: 'Cornrow Touch-ups', price: 100, duration: 60 },

  // 3. Curls & Styling
  { id: 11, category: 'Curls & Styling', name: 'Wand / Iron Curls', price: 200, duration: 45 },
  { id: 12, category: 'Curls & Styling', name: 'Silk Press', price: 150, duration: 60 },
  { id: 13, category: 'Curls & Styling', name: 'Blowout Curls', price: 200, duration: 60 },
  { id: 14, category: 'Curls & Styling', name: 'Roller Sets', price: 250, duration: 60 },
  { id: 15, category: 'Curls & Styling', name: 'Curl Refresh & Finishing', price: 50, duration: 30 },

  // 4. Hairpieces, Weaves & Wig Installs
  { id: 16, category: 'Hairpieces, Weaves & Wig Installs', name: 'Sew-ins', price: 400, duration: 90 },
  { id: 17, category: 'Hairpieces, Weaves & Wig Installs', name: 'Wig Installation', price: 150, duration: 60 },
  { id: 18, category: 'Hairpieces, Weaves & Wig Installs', name: 'Wig Revamp', price: 200, duration: 60 },
  { id: 19, category: 'Hairpieces, Weaves & Wig Installs', name: 'Closure Installation', price: 100, duration: 45 },
  { id: 20, category: 'Hairpieces, Weaves & Wig Installs', name: 'Frontal Installation', price: 150, duration: 50 },
  { id: 21, category: 'Hairpieces, Weaves & Wig Installs', name: 'Hairpiece Styling', price: 180, duration: 60 },

  // 5. Barbering & Grooming
  { id: 22, category: 'Barbering & Grooming', name: 'Skin Fade', price: 200, duration: 50 },
  { id: 23, category: 'Barbering & Grooming', name: 'Taper', price: 150, duration: 50 },
  { id: 24, category: 'Barbering & Grooming', name: 'Buzz Cut', price: 100, duration: 40 },
  { id: 25, category: 'Barbering & Grooming', name: 'Beard Trim', price: 100, duration: 30 },
  { id: 26, category: 'Barbering & Grooming', name: 'Beard Line-up', price: 80, duration: 30 },
  { id: 27, category: 'Barbering & Grooming', name: "Children's Cut", price: 60, duration: 45 },

  // 6. Nail Care
  { id: 28, category: 'Nail Care', name: 'Gel Overlay', price: 150, duration: 50 },
  { id: 29, category: 'Nail Care', name: 'Acrylic Set', price: 200, duration: 60 },
  { id: 30, category: 'Nail Care', name: 'Acrylic Infills', price: 250, duration: 60 },
  { id: 31, category: 'Nail Care', name: 'Manicure', price: 100, duration: 50 },
  { id: 32, category: 'Nail Care', name: 'Pedicure', price: 100, duration: 50 },
  { id: 33, category: 'Nail Care', name: 'Nail Art', price: 60, duration: 40 },
  { id: 34, category: 'Nail Care', name: 'Soak-off', price: 50, duration: 30 },

  // 7. Lashes & Brows
  { id: 35, category: 'Lashes & Brows', name: 'Classic Lash Extensions', price: 150, duration: 40 },
  { id: 36, category: 'Lashes & Brows', name: 'Hybrid Lash Extensions', price: 100, duration: 40 },
  { id: 37, category: 'Lashes & Brows', name: 'Volume Lash Extensions', price: 150, duration: 45 },
  { id: 38, category: 'Lashes & Brows', name: 'Lash Clusters', price: 100, duration: 40 },
  { id: 39, category: 'Lashes & Brows', name: 'Strip Lash Application', price: 120, duration: 40 },
  { id: 40, category: 'Lashes & Brows', name: 'Lash Lift & Tint', price: 80, duration: 30 },
  { id: 41, category: 'Lashes & Brows', name: 'Lash Infills', price: 50, duration: 35 },
  { id: 42, category: 'Lashes & Brows', name: 'Lash Removal', price: 40, duration: 40 },
  { id: 43, category: 'Lashes & Brows', name: 'Brow Shaping & Tinting', price: 40, duration: 30 },

  // 8. Wash, Blow-Dry & Treatment
  { id: 44, category: 'Wash, Blow-Dry & Treatment', name: 'Wash & Blow-dry', price: 50, duration: 30 },
  { id: 45, category: 'Wash, Blow-Dry & Treatment', name: 'Deep Conditioning', price: 60, duration: 30 },
  { id: 46, category: 'Wash, Blow-Dry & Treatment', name: 'Moisture Treatment', price: 100, duration: 60 },
  { id: 47, category: 'Wash, Blow-Dry & Treatment', name: 'Scalp Detox', price: 120, duration: 60 },
  { id: 48, category: 'Wash, Blow-Dry & Treatment', name: 'Hair Steaming', price: 150, duration: 60 },
]

const initialStaff: Staff[] = [
  {
    id: 1,
    name: 'Amahle N.',
    role: 'Senior Stylist',
    rates: Object.fromEntries(initialServices.map(service => [service.id, 30])),
  },
  {
    id: 2,
    name: 'Lerato M.',
    role: 'Beauty Therapist',
    rates: Object.fromEntries(initialServices.map(service => [service.id, 30])),
  },
  {
    id: 3,
    name: 'Zinhle K.',
    role: 'Lash & Nail Artist',
    rates: Object.fromEntries(initialServices.map(service => [service.id, 30])),
  },
  {
    id: 4,
    name: 'Max',
    role: 'Barber',
    rates: Object.fromEntries(initialServices.map(service => [service.id, 30])),
  },
  {
    id: 5,
    name: 'Thandi P.',
    role: 'Stylist & Grooming Specialist',
    rates: Object.fromEntries(initialServices.map(service => [service.id, 30])),
  },
  {
    id: 6,
    name: 'Sgora',
    role: 'Best Barber',
    rates: Object.fromEntries(initialServices.map(service => [service.id, 30])),
  },
]

const initialPromoters: Promoter[] = [
  { id: 1, name: 'Naledi S.', rate: 8 },
  { id: 2, name: 'Kea M.', rate: 10 },
  { id: 3, name: 'Palesa T.', rate: 7 },
]

const todayAt = (hours: number, minutes: number) => {
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return date.toISOString()
}

const initialTransactions: Transaction[] = [
  {
    id: 'MB-DEMO-001',
    date: todayAt(9, 15),
    serviceId: 1,
    staffId: 1,
    promoterId: 1,
    method: 'Cash',
    amount: 300,
    staffCommission: 90,
    promoterCommission: 24,
  },
  {
    id: 'MB-DEMO-002',
    date: todayAt(10, 30),
    serviceId: 28,
    staffId: 3,
    promoterId: 2,
    method: 'EFT',
    amount: 150,
    staffCommission: 45,
    promoterCommission: 15,
  },
  {
    id: 'MB-DEMO-003',
    date: todayAt(11, 45),
    serviceId: 22,
    staffId: 4,
    promoterId: 3,
    method: 'Cash',
    amount: 200,
    staffCommission: 60,
    promoterCommission: 14,
  },
  {
    id: 'MB-DEMO-004',
    date: todayAt(13, 0),
    serviceId: 44,
    staffId: 2,
    method: 'EFT',
    amount: 50,
    staffCommission: 15,
    promoterCommission: 0,
  },
  {
    id: 'MB-DEMO-005',
    date: todayAt(14, 15),
    serviceId: 16,
    staffId: 5,
    promoterId: 1,
    method: 'Cash',
    amount: 400,
    staffCommission: 120,
    promoterCommission: 32,
  },
]

const initialQueue: QueueEntry[] = []
function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const saved = window.localStorage.getItem(key)
    return saved ? (JSON.parse(saved) as T) : fallback
  } catch {
    return fallback
  }
}

const currency = (value: number) => `R ${value.toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const sameDay = (date: string, target = new Date()) => new Date(date).toDateString() === target.toDateString()
const time = (date: string) => new Date(date).toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' })
const dateTime = (date: string) => new Date(date).toLocaleString('en-ZA', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })

const icons: Record<string, ReactNode> = {
  dashboard: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
  queue: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6m3-3h-6"/></>,
  sale: <><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/></>,
  transactions: <><path d="M6 2h9l4 4v16H6z"/><path d="M14 2v5h5M9 13h6M9 17h6"/></>,
  commissions: <><path d="M3 20h18M6 16l4-5 4 3 5-8"/><circle cx="6" cy="16" r="1"/><circle cx="10" cy="11" r="1"/><circle cx="14" cy="14" r="1"/><circle cx="19" cy="6" r="1"/></>,
  gallery: <><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m4 17 5-5 4 4 2-2 5 5"/></>,
  upload: <><path d="M12 16V4m-4 4 4-4 4 4"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.83 2.83-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 .6 1.7 1.7 0 0 0-.4 1.1V21h-4v-.09A1.7 1.7 0 0 0 8.6 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.83-2.83.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-.6-1 1.7 1.7 0 0 0-1.1-.4H3v-4h.09A1.7 1.7 0 0 0 4.6 8.6a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.83-2.83.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-.6 1.7 1.7 0 0 0 .4-1.1V3h4v.09A1.7 1.7 0 0 0 15.4 4.6a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.83 2.83-.06.06A1.7 1.7 0 0 0 19.4 9c.13.38.34.73.6 1 .3.28.68.42 1.1.4H21v4h-.09A1.7 1.7 0 0 0 19.4 15z"/></>,
  logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/></>,
  trash: <><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6"/></>,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  arrow: <path d="m9 18 6-6-6-6"/>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

function Logo({ compact = false }: { compact?: boolean }) {
  return <div className={`logo ${compact ? 'logo-compact' : ''}`}>
    <span className="logo-mark" aria-hidden="true"><i/><i/><i/><b>M</b></span>
    {!compact && <span className="logo-type"><strong>MAISON</strong><small>BEAUTY</small></span>}
  </div>
}

function Modal({ title, subtitle, onClose, children, wide = false }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className={`modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close"/></button></div>
      {children}
    </section>
  </div>
}

function Empty({ title, text }: { title: string; text: string }) {
  return <div className="empty"><span className="empty-mark"><Icon name="search" size={24}/></span><h3>{title}</h3><p>{text}</p></div>
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(false)
  const [page, setPage] = useState<Page>('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [services, setServices] = useState<Service[]>(
  () => loadFromStorage('maisonBeauty.services', initialServices)
)

const [staff, setStaff] = useState<Staff[]>(
  () => loadFromStorage('maisonBeauty.staff', initialStaff)
)

const [promoters, setPromoters] = useState<Promoter[]>(
  () => loadFromStorage('maisonBeauty.promoters', initialPromoters)
)

const [queue, setQueue] = useState<QueueEntry[]>(
  () => loadFromStorage('maisonBeauty.queue', initialQueue)
)

const [transactions, setTransactions] = useState<Transaction[]>(
  () => loadFromStorage('maisonBeauty.transactions', initialTransactions)
)
  const [serviceImages, setServiceImages] = useState<ServiceImages>(
    () => loadFromStorage(serviceImagesKey, {})
  )
  useEffect(() => {
  window.localStorage.setItem('maisonBeauty.services', JSON.stringify(services))
}, [services])

useEffect(() => {
  window.localStorage.setItem('maisonBeauty.staff', JSON.stringify(staff))
}, [staff])

useEffect(() => {
  window.localStorage.setItem('maisonBeauty.promoters', JSON.stringify(promoters))
}, [promoters])

useEffect(() => {
  window.localStorage.setItem('maisonBeauty.queue', JSON.stringify(queue))
}, [queue])

useEffect(() => {
  window.localStorage.setItem('maisonBeauty.transactions', JSON.stringify(transactions))
}, [transactions])

  const [queueModal, setQueueModal] = useState<QueueEntry | 'new' | null>(null)
  const [detail, setDetail] = useState<Transaction | null>(null)
  const [toast, setToast] = useState('')
  const [settingsModal, setSettingsModal] = useState<{ type: 'service' | 'staff' | 'promoter'; id?: number } | null>(null)
  const [galleryService, setGalleryService] = useState<Service | null>(null)

  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 3200)
  }

  const navigate = (next: Page, queueAction = false) => {
    setPage(next)
    setMobileOpen(false)
    if (queueAction) setQueueModal('new')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const todayTransactions = transactions.filter((item) => sameDay(item.date))
  const stats = {
    sales: todayTransactions.reduce((sum, item) => sum + item.amount, 0),
    customers: todayTransactions.length,
    waiting: queue.filter((item) => item.status === 'Waiting').length,
    staff: todayTransactions.reduce((sum, item) => sum + item.staffCommission, 0),
    promoters: todayTransactions.reduce((sum, item) => sum + item.promoterCommission, 0),
  }

  const serviceName = (id: number) => services.find((item) => item.id === id)?.name ?? 'Removed service'
  const staffName = (id: number) => staff.find((item) => item.id === id)?.name ?? 'Removed staff'
  const promoterName = (id?: number) => id ? promoters.find((item) => item.id === id)?.name ?? 'Removed promoter' : '—'
  const serviceImage = (service?: Service) =>
    service ? serviceImages[service.id] || defaultServiceImages[service.id] || null : null

  const saveServiceImage = (service: Service, image: string | null) => {
    const next = { ...serviceImages }
    if (image) next[service.id] = image
    else delete next[service.id]
    try {
      window.localStorage.setItem(serviceImagesKey, JSON.stringify(next))
    } catch {
      return 'This browser could not save the change. Try a smaller file or remove an older upload.'
    }
    setServiceImages(next)
    setGalleryService(null)
    notify(image ? `${service.name} photograph saved` : defaultServiceImages[service.id] ? `${service.name} default photograph restored` : `${service.name} photograph removed`)
  }

  if (!loggedIn) return <Welcome onEnter={() => setLoggedIn(true)}/>

  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
      <div className="sidebar-top"><Logo/><button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><Icon name="close"/></button></div>
      <nav aria-label="Main navigation">
        {([
          ['dashboard', 'Dashboard'], ['queue', 'Walk-in Queue'], ['sale', 'Record Sale'],
          ['transactions', 'Transactions'], ['commissions', 'Commissions'], ['gallery', 'Service Gallery'], ['settings', 'Settings'],
        ] as [Page, string][]).map(([id, label]) =>
          <button key={id} className={page === id ? 'active' : ''} onClick={() => navigate(id)}><Icon name={id}/><span>{label}</span></button>
        )}
      </nav>
      <div className="sidebar-foot">
        <div className="manager"><span>MN</span><div><strong>Manager</strong><small>Salon administrator</small></div></div>
        <button className="logout" onClick={() => { setLoggedIn(false); setPage('dashboard') }}><Icon name="logout"/><span>Log out</span></button>
      </div>
    </aside>
    {mobileOpen && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)}/>}

    <main>
      <header className="topbar">
        <button className="menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Icon name="menu"/></button>
        <div className="mobile-brand"><Logo compact/><strong>MAISON BEAUTY</strong></div>
        <div className="today"><span className="status-dot"/><span>Salon open</span><b>{new Date().toLocaleDateString('en-ZA', { weekday: 'short', day: 'numeric', month: 'short' })}</b></div>
      </header>
      <div className="content">
        {page === 'dashboard' && <Dashboard stats={stats} transactions={transactions} serviceName={serviceName} staffName={staffName} navigate={navigate}/>}
        {page === 'queue' && <QueuePage queue={queue} services={services} staff={staff} setQueue={setQueue} setModal={setQueueModal} notify={notify}/>}
        {page === 'sale' && <SalePage services={services} staff={staff} promoters={promoters} serviceImage={serviceImage} onCancel={() => navigate('dashboard')} onRecord={(transaction) => {
          setTransactions((items) => [transaction, ...items])
          notify(`Sale ${transaction.id} recorded successfully`)
          navigate('transactions')
        }}/>}
        {page === 'transactions' && <TransactionsPage transactions={transactions} serviceName={serviceName} staffName={staffName} promoterName={promoterName} setDetail={setDetail}/>}
        {page === 'commissions' && <CommissionsPage transactions={transactions} services={services} staff={staff} promoters={promoters}/>}
        {page === 'gallery' && <ServiceGallery services={services} serviceImage={serviceImage} onManage={setGalleryService}/>}
        {page === 'settings' && <SettingsPage services={services} staff={staff} promoters={promoters} setModal={setSettingsModal} onDelete={(type, id) => {
          const label = type === 'service' ? services.find(x => x.id === id)?.name : type === 'staff' ? staff.find(x => x.id === id)?.name : promoters.find(x => x.id === id)?.name
          if (!window.confirm(`Delete ${label}? Existing transaction history will be preserved.`)) return
          if (type === 'service') setServices(items => items.filter(x => x.id !== id))
          if (type === 'staff') setStaff(items => items.filter(x => x.id !== id))
          if (type === 'promoter') setPromoters(items => items.filter(x => x.id !== id))
          notify(`${label} deleted`)
        }}/>}
      </div>
    </main>

    {queueModal && <QueueForm current={queueModal === 'new' ? undefined : queueModal} queue={queue} services={services} staff={staff} serviceImage={serviceImage} onClose={() => setQueueModal(null)} onSave={(entry) => {
      setQueue(items => items.some(x => x.id === entry.id) ? items.map(x => x.id === entry.id ? entry : x) : [entry, ...items])
      setQueueModal(null)
      notify(queueModal === 'new' ? `${entry.number} added to the queue` : `${entry.number} updated`)
    }}/>}
    {detail && <TransactionDetail item={detail} serviceName={serviceName} staffName={staffName} promoterName={promoterName} onClose={() => setDetail(null)}/>}
    {galleryService && <ServiceImageManager service={galleryService} customImage={serviceImages[galleryService.id]} onClose={() => setGalleryService(null)} onSave={image => saveServiceImage(galleryService, image)}/>}
    {settingsModal && <SettingsForm modal={settingsModal} services={services} staff={staff} promoters={promoters} onClose={() => setSettingsModal(null)} onSave={(type, record) => {
      if (type === 'service') setServices(items => items.some(x => x.id === record.id) ? items.map(x => x.id === record.id ? record as Service : x) : [...items, record as Service])
      if (type === 'staff') setStaff(items => items.some(x => x.id === record.id) ? items.map(x => x.id === record.id ? record as Staff : x) : [...items, record as Staff])
      if (type === 'promoter') setPromoters(items => items.some(x => x.id === record.id) ? items.map(x => x.id === record.id ? record as Promoter : x) : [...items, record as Promoter])
      setSettingsModal(null)
      notify(`${type[0].toUpperCase() + type.slice(1)} saved successfully`)
    }}/>}
    {toast && <div className="toast"><span><Icon name="check" size={16}/></span>{toast}</div>}

    <nav className="bottom-nav" aria-label="Mobile navigation">
      {([['dashboard', 'Home'], ['queue', 'Queue'], ['sale', 'Sale'], ['transactions', 'History'], ['settings', 'More']] as [Page, string][]).map(([id, label]) =>
        <button key={id} className={page === id ? 'active' : ''} onClick={() => navigate(id)}><Icon name={id} size={19}/><span>{label}</span></button>
      )}
    </nav>
  </div>
}

function Welcome({ onEnter }: { onEnter: () => void }) {
  return <main className="welcome">
    <section className="welcome-copy">
      <Logo/>
      <div className="welcome-inner">
        <span className="eyebrow">Salon management, refined</span>
        <h1>Beauty in every detail.<br/><em>Clarity in every day.</em></h1>
        <p>Run your salon beautifully—from walk-ins and payments to commissions and daily performance.</p>
        <button className="primary large" onClick={onEnter}>Enter manager dashboard <Icon name="arrow"/></button>
      </div>
      <footer>BEAUTY <b>•</b> BUSINESS <b>•</b> SIMPLICITY</footer>
    </section>
    <section className="welcome-image">
      <img src="/assets/maison-home.jpeg" alt="Blush roses and luxury skincare arranged in soft natural light"/>
      <div className="image-brand"><Logo compact/><strong>MAISON BEAUTY</strong><span>BEAUTY • BUSINESS • SIMPLICITY</span></div>
      <div className="image-note"><span><Icon name="check" size={16}/></span><div><strong>Everything in one place</strong><small>Queue, sales & commissions</small></div></div>
    </section>
  </main>
}

function PageHead({ eyebrow, title, text, actions }: { eyebrow: string; title: string; text: string; actions?: ReactNode }) {
  return <div className="page-head"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{text}</p></div>{actions && <div className="head-actions">{actions}</div>}</div>
}

function Dashboard({ stats, transactions, serviceName, staffName, navigate }: {
  stats: { sales: number; customers: number; waiting: number; staff: number; promoters: number }
  transactions: Transaction[]; serviceName: (id: number) => string; staffName: (id: number) => string
  navigate: (page: Page, action?: boolean) => void
}) {
  const cards = [
    ['Today’s sales', currency(stats.sales), 'sale', 'mint'],
    ['Customers served', String(stats.customers), 'check', 'blush'],
    ['Currently waiting', String(stats.waiting), 'queue', 'cream'],
    ['Staff commissions', currency(stats.staff), 'commissions', 'mint'],
    ['Promoter commissions', currency(stats.promoters), 'transactions', 'blush'],
  ]
  return <>
    <PageHead eyebrow="Tuesday overview" title="Welcome back, Manager" text="Here’s what’s happening at Maison Beauty today." actions={<button className="primary" onClick={() => navigate('sale')}><Icon name="plus" size={18}/> Record sale</button>}/>
    <section className="stats-grid">
      {cards.map(([label, value, icon, tone], index) => <article className={`stat-card ${tone}`} key={label}>
        <div className="stat-icon"><Icon name={icon}/></div><div><span>{label}</span><strong>{value}</strong><small>{index === 2 ? 'Live queue status' : index === 0 ? 'Today’s recorded payments' : 'Updated just now'}</small></div>
      </article>)}
    </section>
    <section className="dashboard-grid">
      <div className="panel">
        <div className="panel-head"><div><h2>Recent transactions</h2><p>Latest payments recorded today</p></div><button className="text-btn" onClick={() => navigate('transactions')}>View all <Icon name="arrow" size={16}/></button></div>
        <div className="recent-list">
          {transactions.slice(0, 5).map(item => <button className="recent-item" key={item.id} onClick={() => navigate('transactions')}>
            <span className="service-avatar">{serviceName(item.serviceId).split(' ').map(x => x[0]).slice(0, 2).join('')}</span>
            <span><strong>{serviceName(item.serviceId)}</strong><small>{staffName(item.staffId)} · {time(item.date)}</small></span>
            <span><strong>{currency(item.amount)}</strong><small className="paid">Paid · {item.method}</small></span>
          </button>)}
        </div>
      </div>
      <aside className="quick-panel">
        <span className="eyebrow">Quick actions</span><h2>What would you like to do?</h2>
        <button onClick={() => navigate('queue', true)}><span className="quick-icon pink"><Icon name="plus"/></span><span><strong>Add to queue</strong><small>Create a walk-in ticket</small></span><Icon name="arrow"/></button>
        <button onClick={() => navigate('sale')}><span className="quick-icon green"><Icon name="sale"/></span><span><strong>Record a sale</strong><small>Save payment & commission</small></span><Icon name="arrow"/></button>
        <button onClick={() => navigate('queue')}><span className="quick-icon cream"><Icon name="queue"/></span><span><strong>View live queue</strong><small>{stats.waiting} customers waiting</small></span><Icon name="arrow"/></button>
      </aside>
    </section>
    <p className="local-note">This prototype stores temporary data in the current session and is structured for a database connection later.</p>
  </>
}

function QueuePage({ queue, services, staff, setQueue, setModal, notify }: {
  queue: QueueEntry[]; services: Service[]; staff: Staff[]; setQueue: React.Dispatch<React.SetStateAction<QueueEntry[]>>
  setModal: (value: QueueEntry | 'new' | null) => void; notify: (message: string) => void
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'All' | QueueStatus>('All')
  const filtered = queue.filter(item => (filter === 'All' || item.status === filter) && (`${item.number} ${services.find(x => x.id === item.serviceId)?.name} ${staff.find(x => x.id === item.staffId)?.name}`).toLowerCase().includes(search.toLowerCase()))
  const update = (entry: QueueEntry, status: QueueStatus) => {
    if (status === 'Cancelled' && !window.confirm(`Cancel queue entry ${entry.number}?`)) return
    setQueue(items => items.map(x => x.id === entry.id ? { ...x, status } : x))
    notify(`${entry.number} marked ${status.toLowerCase()}`)
  }
  return <>
    <PageHead eyebrow="Live operations" title="Walk-in queue" text={`${queue.filter(x => x.status === 'Waiting').length} customers waiting · ${queue.filter(x => x.status === 'In Progress').length} currently in service`} actions={<button className="primary" onClick={() => setModal('new')}><Icon name="plus" size={18}/> Add customer</button>}/>
    <div className="toolbar">
      <label className="search"><Icon name="search" size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search queue, service or staff…"/></label>
      <div className="filter-tabs">{(['All', 'Waiting', 'In Progress', 'Completed', 'Cancelled'] as const).map(item => <button className={filter === item ? 'active' : ''} onClick={() => setFilter(item)} key={item}>{item}</button>)}</div>
    </div>
    <div className="panel table-panel">
      <div className="table-wrap"><table><thead><tr><th>Queue no.</th><th>Service</th><th>Assigned to</th><th>Time added</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>{filtered.map(item => <tr key={item.id}>
        <td data-label="Queue"><strong className="queue-number">{item.number}</strong></td>
        <td data-label="Service"><strong>{services.find(x => x.id === item.serviceId)?.name ?? 'Removed service'}</strong><small>{services.find(x => x.id === item.serviceId)?.duration} min</small></td>
        <td data-label="Assigned"><span className="person"><i>{staff.find(x => x.id === item.staffId)?.name.slice(0, 1)}</i>{staff.find(x => x.id === item.staffId)?.name ?? 'Removed staff'}</span></td>
        <td data-label="Added">{time(item.time)}</td>
        <td data-label="Status"><select className={`status ${item.status.toLowerCase().replace(' ', '-')}`} value={item.status} onChange={e => update(item, e.target.value as QueueStatus)}>
          {(['Waiting', 'In Progress', 'Completed', 'Cancelled'] as const).map(status => <option key={status}>{status}</option>)}
        </select></td>
        <td data-label="Actions"><div className="row-actions"><button className="icon-btn" onClick={() => setModal(item)} aria-label={`Edit ${item.number}`}><Icon name="edit" size={17}/></button>{item.status !== 'Cancelled' && <button className="icon-btn danger" onClick={() => update(item, 'Cancelled')} aria-label={`Cancel ${item.number}`}><Icon name="close" size={17}/></button>}</div></td>
      </tr>)}</tbody></table></div>
      {!filtered.length && <Empty title="No queue entries found" text="Try adjusting your search or status filter."/>}
    </div>
  </>
}

function QueueForm({ current, queue, services, staff, serviceImage, onClose, onSave }: { current?: QueueEntry; queue: QueueEntry[]; services: Service[]; staff: Staff[]; serviceImage: (service?: Service) => string | null; onClose: () => void; onSave: (entry: QueueEntry) => void }) {
  const [serviceId, setServiceId] = useState(current?.serviceId ?? services[0]?.id ?? 0)
  const [staffId, setStaffId] = useState(current?.staffId ?? staff[0]?.id ?? 0)
  const [status, setStatus] = useState<QueueStatus>(current?.status ?? 'Waiting')
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!serviceId || !staffId) return setError('Please select a service and staff member.')
    const next = Math.max(20, ...queue.map(x => Number(x.number.split('-')[1]))) + 1
    onSave({ id: current?.id ?? Date.now(), number: current?.number ?? `A-${String(next).padStart(3, '0')}`, serviceId, staffId, status, time: current?.time ?? new Date().toISOString() })
  }
  return <Modal title={current ? `Edit ${current.number}` : 'Add walk-in customer'} subtitle="Anonymous customer ticket · No personal information needed" onClose={onClose}>
    <form onSubmit={submit}>
      <div className="form-grid">
        <label className="field full"><span>Requested service</span><select value={serviceId} onChange={e => setServiceId(Number(e.target.value))}>{serviceCategories.map(category => (
  <optgroup label={category} key={category}>
    {services
      .filter(service => service.category === category)
      .map(service => (
        <option value={service.id} key={service.id}>
          {service.name} · {currency(service.price)}
        </option>
      ))}
  </optgroup>
))}</select></label>
        <ServiceSelectionPreview service={services.find(service => service.id === serviceId)} image={serviceImage(services.find(service => service.id === serviceId))}/>
        <label className="field"><span>Assign staff member</span><select value={staffId} onChange={e => setStaffId(Number(e.target.value))}>{staff.map(x => <option value={x.id} key={x.id}>{x.name} · {x.role}</option>)}</select></label>
        <label className="field"><span>Queue status</span><select value={status} onChange={e => setStatus(e.target.value as QueueStatus)}>{(['Waiting', 'In Progress', 'Completed', 'Cancelled'] as const).map(x => <option key={x}>{x}</option>)}</select></label>
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary">{current ? 'Save changes' : 'Save customer'}</button></div>
    </form>
  </Modal>
}

function SalePage({ services, staff, promoters, serviceImage, onCancel, onRecord }: { services: Service[]; staff: Staff[]; promoters: Promoter[]; serviceImage: (service?: Service) => string | null; onCancel: () => void; onRecord: (item: Transaction) => void }) {
  const [serviceId, setServiceId] = useState(services[0]?.id ?? 0)
  const [staffId, setStaffId] = useState(staff[0]?.id ?? 0)
  const [promoterId, setPromoterId] = useState(0)
  const [method, setMethod] = useState<PaymentMethod>('Cash')
  const [amount, setAmount] = useState(String(services[0]?.price ?? ''))
  const [error, setError] = useState('')
  const service = services.find(x => x.id === serviceId)
  const employee = staff.find(x => x.id === staffId)
  const promoter = promoters.find(x => x.id === promoterId)
  const staffRate = employee?.rates[serviceId] ?? 0
  const staffCommission = (service?.price ?? 0) * staffRate / 100
  const promoterCommission = (service?.price ?? 0) * (promoter?.rate ?? 0) / 100
  const chooseService = (id: number) => { setServiceId(id); setAmount(String(services.find(x => x.id === id)?.price ?? '')) }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!service || !employee || !amount || Number(amount) <= 0) return setError('Complete all required fields with a valid payment amount.')
    if (Number(amount) < service.price) return setError(`Payment must cover the full service price of ${currency(service.price)}.`)
    onRecord({ id: `MB-${Date.now()}`, date: new Date().toISOString(), serviceId, staffId, promoterId: promoterId || undefined, method, amount: Number(amount), staffCommission, promoterCommission })
  }
  return <>
    <PageHead eyebrow="New transaction" title="Record a sale" text="Capture payment and verify commission amounts before saving."/>
    <form className="sale-layout" onSubmit={submit}>
      <section className="panel form-panel">
        <div className="section-title"><span>1</span><div><h2>Service details</h2><p>Select the completed service and team member.</p></div></div>
        <div className="form-grid">
       <label className="field full">
  <span>Service <b>*</b></span>
  <select
    value={serviceId}
    onChange={e => chooseService(Number(e.target.value))}
  >
    {serviceCategories.map(category => (
      <optgroup label={category} key={category}>
        {services
          .filter(service => service.category === category)
          .map(service => (
            <option value={service.id} key={service.id}>
              {service.name}
            </option>
          ))}
      </optgroup>
    ))}
  </select>
</label>
          <label className="field"><span>Service price</span><div className="locked-value">{currency(service?.price ?? 0)}</div></label>
          <label className="field"><span>Staff member <b>*</b></span><select value={staffId} onChange={e => setStaffId(Number(e.target.value))}>{staff.map(x => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label>
          <label className="field full"><span>Promoter <i>Optional</i></span><select value={promoterId} onChange={e => setPromoterId(Number(e.target.value))}><option value={0}>No promoter</option>{promoters.map(x => <option value={x.id} key={x.id}>{x.name} · {x.rate}%</option>)}</select></label>
        </div>
        <div className="divider"/>
        <div className="section-title"><span>2</span><div><h2>Payment</h2><p>Choose the payment method and confirm the amount.</p></div></div>
        <fieldset className="field"><legend>Payment method <b>*</b></legend><div className="method-picker">{(['Cash', 'EFT'] as const).map(x => <label className={method === x ? 'active' : ''} key={x}><input type="radio" name="method" value={x} checked={method === x} onChange={() => setMethod(x)}/><Icon name={x === 'Cash' ? 'commissions' : 'sale'}/><span>{x}</span><i><Icon name="check" size={13}/></i></label>)}</div></fieldset>
        <label className="field amount-field"><span>Payment amount <b>*</b></span><div><span>R</span><input inputMode="decimal" value={amount} onChange={e => setAmount(e.target.value)} /></div></label>
        {error && <p className="form-error">{error}</p>}
        <div className="form-actions"><button type="button" className="secondary" onClick={onCancel}>Cancel</button><button className="primary"><Icon name="check" size={17}/> Record sale</button></div>
      </section>
      <aside className="summary-card">
        <span className="eyebrow">Live calculation</span><h2>Sale summary</h2>
        <div className="summary-service">{serviceImage(service) ? <img src={serviceImage(service)!} alt=""/> : <span>{service?.name.slice(0, 1)}</span>}<div><strong>{service?.name}</strong><small>{service?.duration} min · {employee?.name}</small></div></div>
        <dl><div><dt>Service price</dt><dd>{currency(service?.price ?? 0)}</dd></div><div><dt>Payment method</dt><dd>{method}</dd></div></dl>
        <div className="commission-box"><h3>Commission breakdown</h3><div><span>Staff commission <small>{staffRate}%</small></span><strong>{currency(staffCommission)}</strong></div><div><span>Promoter commission <small>{promoter?.rate ?? 0}%</small></span><strong>{currency(promoterCommission)}</strong></div></div>
        <div className="net-row"><span>Salon net</span><strong>{currency((service?.price ?? 0) - staffCommission - promoterCommission)}</strong></div>
        <p><Icon name="check" size={14}/> Calculated from current settings</p>
      </aside>
    </form>
  </>
}
function TransactionsPage({ transactions, serviceName, staffName, promoterName, setDetail }: { transactions: Transaction[]; serviceName: (id: number) => string; staffName: (id: number) => string; promoterName: (id?: number) => string; setDetail: (item: Transaction) => void }) {
  const [search, setSearch] = useState('')
  const [method, setMethod] = useState<'All' | PaymentMethod>('All')
  const [date, setDate] = useState('today')
  const filtered = transactions.filter(item => {
    const matchText = `${item.id} ${serviceName(item.serviceId)} ${staffName(item.staffId)} ${promoterName(item.promoterId)}`.toLowerCase().includes(search.toLowerCase())
    const matchMethod = method === 'All' || item.method === method
    const d = new Date(item.date)
    const matchDate = date === 'all' || (date === 'today' && sameDay(item.date)) || (date === 'week' && Date.now() - d.getTime() < 7 * 86400000)
    return matchText && matchMethod && matchDate
  })
  const total = filtered.reduce((sum, x) => sum + x.amount, 0)
  return <>
    <PageHead eyebrow="Payment records" title="Transaction history" text="Search, filter and review every recorded salon payment."/>
    <div className="mini-summary"><div><span>Filtered sales</span><strong>{currency(total)}</strong></div><div><span>Transactions</span><strong>{filtered.length}</strong></div><div><span>Average value</span><strong>{currency(filtered.length ? total / filtered.length : 0)}</strong></div></div>
    <div className="toolbar">
      <label className="search"><Icon name="search" size={18}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search transactions…"/></label>
      <select value={date} onChange={e => setDate(e.target.value)} aria-label="Date filter"><option value="today">Today</option><option value="week">Last 7 days</option><option value="all">All dates</option></select>
      <select value={method} onChange={e => setMethod(e.target.value as 'All' | PaymentMethod)} aria-label="Payment method filter"><option>All</option><option>Cash</option><option>EFT</option></select>
    </div>
    <div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>Transaction</th><th>Service</th><th>Staff / Promoter</th><th>Method</th><th>Amount</th><th>Commission</th><th></th></tr></thead>
      <tbody>{filtered.map(item => <tr key={item.id}>
        <td data-label="Transaction"><strong>{item.id}</strong><small>{dateTime(item.date)}</small></td>
        <td data-label="Service"><strong>{serviceName(item.serviceId)}</strong></td>
        <td data-label="Team"><strong>{staffName(item.staffId)}</strong><small>{promoterName(item.promoterId)}</small></td>
        <td data-label="Method"><span className="method-badge">{item.method}</span></td>
        <td data-label="Amount"><strong>{currency(item.amount)}</strong></td>
        <td data-label="Commission"><strong>{currency(item.staffCommission + item.promoterCommission)}</strong></td>
        <td><button className="icon-btn" onClick={() => setDetail(item)} aria-label={`View ${item.id}`}><Icon name="eye" size={18}/></button></td>
      </tr>)}</tbody></table></div>{!filtered.length && <Empty title="No matching transactions" text="Try a different search term or filter."/>}</div>
  </>
}

function TransactionDetail({ item, serviceName, staffName, promoterName, onClose }: { item: Transaction; serviceName: (id: number) => string; staffName: (id: number) => string; promoterName: (id?: number) => string; onClose: () => void }) {
  return <Modal title="Transaction details" subtitle={`${item.id} · ${dateTime(item.date)}`} onClose={onClose}>
    <div className="receipt">
      <div className="receipt-paid"><span><Icon name="check"/></span><div><strong>Payment successful</strong><small>Recorded by Manager</small></div></div>
      <dl><div><dt>Service</dt><dd>{serviceName(item.serviceId)}</dd></div><div><dt>Staff member</dt><dd>{staffName(item.staffId)}</dd></div><div><dt>Promoter</dt><dd>{promoterName(item.promoterId)}</dd></div><div><dt>Payment method</dt><dd>{item.method}</dd></div><div><dt>Staff commission</dt><dd>{currency(item.staffCommission)}</dd></div><div><dt>Promoter commission</dt><dd>{currency(item.promoterCommission)}</dd></div><div className="receipt-total"><dt>Amount paid</dt><dd>{currency(item.amount)}</dd></div></dl>
      <button className="primary full-button" onClick={onClose}>Done</button>
    </div>
  </Modal>
}

function CommissionsPage({ transactions, services, staff, promoters }: { transactions: Transaction[]; services: Service[]; staff: Staff[]; promoters: Promoter[] }) {
  const [tab, setTab] = useState<'staff' | 'promoters'>('staff')
  const [period, setPeriod] = useState('today')
  const filtered = transactions.filter(x => period === 'all' || (period === 'today' ? sameDay(x.date) : Date.now() - new Date(x.date).getTime() < 7 * 86400000))
  const isStaff = tab === 'staff'
  const rows = isStaff
    ? staff.map(person => ({ id: person.id, name: person.name, role: person.role, amount: filtered.filter(x => x.staffId === person.id).reduce((s, x) => s + x.staffCommission, 0), count: filtered.filter(x => x.staffId === person.id).length }))
    : promoters.map(person => ({ id: person.id, name: person.name, role: `${person.rate}% configured rate`, amount: filtered.filter(x => x.promoterId === person.id).reduce((s, x) => s + x.promoterCommission, 0), count: filtered.filter(x => x.promoterId === person.id).length }))
  const total = rows.reduce((sum, x) => sum + x.amount, 0)
  const max = Math.max(...rows.map(x => x.amount), 1)
  const byService = services.map(service => ({ name: service.name, amount: filtered.filter(x => x.serviceId === service.id).reduce((sum, x) => sum + (isStaff ? x.staffCommission : x.promoterCommission), 0) })).sort((a, b) => b.amount - a.amount)
  return <>
    <PageHead eyebrow="Earnings overview" title="Commissions" text="Accurate, automatic commission reporting from recorded sales." actions={<select value={period} onChange={e => setPeriod(e.target.value)}><option value="today">Today</option><option value="week">Last 7 days</option><option value="all">All time</option></select>}/>
    <div className="big-tabs"><button className={isStaff ? 'active' : ''} onClick={() => setTab('staff')}>Staff commissions</button><button className={!isStaff ? 'active' : ''} onClick={() => setTab('promoters')}>Promoter commissions</button></div>
    <section className="commission-stats">
      <article><span>Total {isStaff ? 'staff' : 'promoter'} commissions</span><strong>{currency(total)}</strong><small>Across {filtered.length} transactions</small></article>
      <article><span>Highest earner</span><strong>{rows.sort((a,b) => b.amount - a.amount)[0]?.name ?? '—'}</strong><small>{currency(Math.max(...rows.map(x => x.amount), 0))} this period</small></article>
      <article><span>Average per sale</span><strong>{currency(filtered.length ? total / filtered.length : 0)}</strong><small>Calculated automatically</small></article>
    </section>
    <section className="commission-layout">
      <div className="panel chart-panel"><div className="panel-head"><div><h2>Earnings by {isStaff ? 'team member' : 'promoter'}</h2><p>Commission distribution for selected period</p></div></div>
        <div className="bars">{rows.map((row, index) => <div className="bar-row" key={row.id}><span>{row.name}</span><div><i style={{ width: `${(row.amount / max) * 100}%` }} className={`bar-${index % 3}`}/></div><strong>{currency(row.amount)}</strong></div>)}</div>
      </div>
      <div className="panel breakdown"><div className="panel-head"><div><h2>By service</h2><p>Commission contribution</p></div></div>
        {byService.map(item => <div key={item.name}><span>{item.name}</span><strong>{currency(item.amount)}</strong></div>)}
      </div>
    </section>
    <div className="panel table-panel"><div className="table-wrap"><table><thead><tr><th>{isStaff ? 'Team member' : 'Promoter'}</th><th>Details</th><th>Sales attributed</th><th>Total earned</th></tr></thead><tbody>
      {rows.map(row => <tr key={row.id}><td data-label="Name"><strong>{row.name}</strong></td><td data-label="Details">{row.role}</td><td data-label="Sales">{row.count}</td><td data-label="Earned"><strong>{currency(row.amount)}</strong></td></tr>)}
    </tbody></table></div></div>
  </>
}

function ServiceSelectionPreview({ service, image }: { service?: Service; image: string | null }) {
  if (!service) return null
  return <div className="service-selection-preview full">
    {image ? <img src={image} alt=""/> : <span><Icon name="gallery"/></span>}
    <div><strong>{service.name}</strong><small>{service.category} · {service.duration} min</small></div>
  </div>
}

function GalleryPhoto({ src, alt, fallback, lazy = false }: { src?: string | null; alt: string; fallback: ReactNode; lazy?: boolean }) {
  const [failed, setFailed] = useState(false)
  return src && !failed
    ? <img src={src} alt={alt} loading={lazy ? 'lazy' : undefined} onError={() => setFailed(true)}/>
    : fallback
}

function ServiceGallery({ services, serviceImage, onManage }: {
  services: Service[]
  serviceImage: (service?: Service) => string | null
  onManage: (service: Service) => void
}) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<'All' | ServiceCategory>('All')
  const filtered = services.filter(service =>
    (category === 'All' || service.category === category) &&
    `${service.name} ${service.category}`.toLowerCase().includes(search.toLowerCase())
  )

  return <>
    <PageHead eyebrow="Visual service catalogue" title="Service gallery" text={`${services.length} services · Manage the photographs shown throughout Maison Beauty`}/>
    <div className="gallery-toolbar">
      <label className="search"><Icon name="search" size={18}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search services or categories…"/></label>
      <div className="gallery-filters" aria-label="Filter service categories">
        {(['All', ...serviceCategories] as const).map(item => <button className={category === item ? 'active' : ''} onClick={() => setCategory(item)} key={item}>{item}</button>)}
      </div>
    </div>
    <section className="service-gallery-grid">
      {filtered.map(service => {
        const image = serviceImage(service)
        return <article className="service-card" key={service.id}>
          <button className="service-card-image" onClick={() => onManage(service)} aria-label={`View ${service.name}`}>
            <GalleryPhoto key={image} src={image} alt={`${service.name} salon portfolio`} lazy fallback={<span><Icon name="gallery" size={30}/><small>No photograph for {service.name}</small></span>}/>
            <i>{service.duration} min</i>
          </button>
          <div className="service-card-body">
            <span>{service.category}</span>
            <div><h2>{service.name}</h2><strong>{currency(service.price)}</strong></div>
            <button className="secondary" onClick={() => onManage(service)}><Icon name="gallery" size={16}/> View & manage</button>
          </div>
        </article>
      })}
    </section>
    {!filtered.length && <div className="panel"><Empty title="No services found" text="Try a different search term or category."/></div>}
    <p className="gallery-storage-note"><Icon name="check" size={14}/> Uploaded images are stored in this browser for the prototype. Connect managed object storage for reliable multi-device production use.</p>
  </>
}

function ServiceImageManager({ service, customImage, onClose, onSave }: {
  service: Service
  customImage?: string | null
  onClose: () => void
  onSave: (image: string | null) => string | void
}) {
  const [draft, setDraft] = useState<string | null>()
  const [error, setError] = useState('')
  const [reading, setReading] = useState(false)
  const activeUpload = draft === undefined ? customImage : draft
  const preview = activeUpload || defaultServiceImages[service.id]

  const chooseFile = (file?: File) => {
    setError('')
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a valid JPG, PNG or WebP image.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('This image is larger than 2 MB. Choose a smaller image for reliable browser storage.')
      return
    }
    setReading(true)
    const reader = new FileReader()
    const fail = () => {
      setReading(false)
      setError('The photograph could not be read. Please try another file.')
    }
    reader.onerror = fail
    reader.onload = async () => {
      const source = String(reader.result)
      const photo = new Image()
      photo.src = source
      try {
        await photo.decode()
        setDraft(source)
        setReading(false)
      } catch {
        fail()
      }
    }
    reader.readAsDataURL(file)
  }

  return <Modal wide title={service.name} subtitle={`${service.category} · ${currency(service.price)} · ${service.duration} minutes`} onClose={onClose}>
    <div className="image-manager">
      <div className="image-preview">
        <GalleryPhoto key={preview} src={preview} alt={`${service.name} preview`} fallback={<span><Icon name="gallery" size={34}/><strong>No photograph</strong><small>Upload a portfolio image for this service.</small></span>}/>
      </div>
      <div className="image-manager-copy">
        <h3>Service photograph</h3>
        <p>Use a clear, natural salon result. JPG, PNG or WebP up to 2 MB.</p>
        <div className="image-manager-actions">
          <label className="primary upload-button"><Icon name="upload" size={17}/>{reading ? 'Reading photograph…' : preview ? 'Replace photograph' : 'Upload photograph'}<input type="file" aria-label={preview ? 'Replace photograph' : 'Upload photograph'} accept="image/jpeg,image/png,image/webp" disabled={reading} onChange={event => { chooseFile(event.target.files?.[0]); event.target.value = '' }}/></label>
          {activeUpload && <button className="secondary remove-image" disabled={reading} onClick={() => { setDraft(customImage ? null : undefined); setError('') }}><Icon name="trash" size={16}/> Remove</button>}
        </div>
        {customImage && draft === undefined && <small className="custom-image-label">Manager-uploaded image</small>}
        {error && <p className="form-error" role="alert">{error}</p>}
      </div>
    </div>
    <div className="form-actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary" disabled={draft === undefined || reading} onClick={() => { if (draft !== undefined) setError(onSave(draft) ?? '') }}>Save photograph</button></div>
  </Modal>
}

function SettingsPage({ services, staff, promoters, setModal, onDelete }: { services: Service[]; staff: Staff[]; promoters: Promoter[]; setModal: (value: { type: 'service' | 'staff' | 'promoter'; id?: number }) => void; onDelete: (type: 'service' | 'staff' | 'promoter', id: number) => void }) {
  const [tab, setTab] = useState<'service' | 'staff' | 'promoter'>('service')
  const content = tab === 'service' ? services : tab === 'staff' ? staff : promoters
  const plural = tab === 'service' ? 'Services' : tab === 'staff' ? 'Staff members' : 'Promoters'
  return <>
    <PageHead eyebrow="Salon configuration" title="Settings" text="Manage services, people and commission rules." actions={<button className="primary" onClick={() => setModal({ type: tab })}><Icon name="plus" size={17}/> Add {tab}</button>}/>
    <div className="settings-layout">
      <aside className="settings-nav">{([['service', 'Services', 'Prices & duration'], ['staff', 'Staff', 'Roles & commission'], ['promoter', 'Promoters', 'Referral rates']] as const).map(([id, label, note]) => <button className={tab === id ? 'active' : ''} onClick={() => setTab(id)} key={id}><span><Icon name={id === 'service' ? 'sale' : id === 'staff' ? 'queue' : 'commissions'}/></span><div><strong>{label}</strong><small>{note}</small></div><Icon name="arrow" size={16}/></button>)}</aside>
      <section className="panel settings-panel">
        <div className="panel-head"><div><h2>{plural}</h2><p>{content.length} active records</p></div></div>
        <div className="settings-list">{content.map(item => <div className="settings-row" key={item.id}>
          <span className="settings-avatar">{item.name.slice(0, 1)}</span>
          <div><strong>{item.name}</strong>
           <small>
  {tab === 'service'
    ? `${(item as Service).category} · ${currency((item as Service).price)} · ${(item as Service).duration} minutes`
    : tab === 'staff'
      ? (item as Staff).role
      : `${(item as Promoter).rate}% promoter commission`}
</small>
          </div>
          {tab === 'staff' && <span className="rate-note">{Object.keys((item as Staff).rates).length} service rates</span>}
          <div className="row-actions"><button className="icon-btn" onClick={() => setModal({ type: tab, id: item.id })} aria-label={`Edit ${item.name}`}><Icon name="edit" size={17}/></button><button className="icon-btn danger" onClick={() => onDelete(tab, item.id)} aria-label={`Delete ${item.name}`}><Icon name="trash" size={17}/></button></div>
        </div>)}</div>
      </section>
    </div>
  </>
}

function SettingsForm({ modal, services, staff, promoters, onClose, onSave }: { modal: { type: 'service' | 'staff' | 'promoter'; id?: number }; services: Service[]; staff: Staff[]; promoters: Promoter[]; onClose: () => void; onSave: (type: 'service' | 'staff' | 'promoter', record: Service | Staff | Promoter) => void }) {
  const existing = modal.type === 'service' ? services.find(x => x.id === modal.id) : modal.type === 'staff' ? staff.find(x => x.id === modal.id) : promoters.find(x => x.id === modal.id)
  const [name, setName] = useState(existing?.name ?? '')
  const [category, setCategory] = useState<ServiceCategory>(
  (existing as Service)?.category ?? serviceCategories[0]
)
  const [role, setRole] = useState((existing as Staff)?.role ?? '')
  const [price, setPrice] = useState(String((existing as Service)?.price ?? ''))
  const [duration, setDuration] = useState(String((existing as Service)?.duration ?? 45))
  const [rate, setRate] = useState(String((existing as Promoter)?.rate ?? 8))
  const [rates, setRates] = useState<Record<number, number>>((existing as Staff)?.rates ?? Object.fromEntries(services.map(x => [x.id, 30])))
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError('Please enter a name.')
    const id = existing?.id ?? Date.now()
    if (modal.type === 'service') {
      if (!price || Number(price) <= 0 || !duration) return setError('Enter a valid price and duration.')
      onSave('service', {
  id,
  name: name.trim(),
  category,
  price: Number(price),
  duration: Number(duration),
})
    } else if (modal.type === 'staff') {
      if (!role.trim()) return setError('Please enter the staff member’s role.')
      onSave('staff', { id, name, role, rates })
    } else {
      if (Number(rate) < 0 || Number(rate) > 100) return setError('Commission rate must be between 0 and 100%.')
      onSave('promoter', { id, name, rate: Number(rate) })
    }
  }
  return <Modal wide={modal.type === 'staff'} title={`${existing ? 'Edit' : 'Add'} ${modal.type}`} subtitle={modal.type === 'staff' ? 'Set a separate commission rate for every service.' : 'Changes affect all future transactions.'} onClose={onClose}>
    <form onSubmit={submit}>
      <div className="form-grid">
        <label className="field full"><span>{modal.type === 'service' ? 'Service name' : 'Full name'} <b>*</b></span><input value={name} onChange={e => setName(e.target.value)} placeholder={modal.type === 'service' ? 'e.g. Deluxe Pedicure' : 'e.g. Ayanda M.'}/></label>
        {modal.type === 'service' && <>
  <label className="field full">
    <span>Service category <b>*</b></span>
    <select value={category} onChange={e => setCategory(e.target.value as ServiceCategory)}>
      {serviceCategories.map(item => (
        <option key={item} value={item}>{item}</option>
      ))}
    </select>
  </label>

  <label className="field">
    <span>Price (R) <b>*</b></span>
    <input
      type="number"
      min="1"
      step="0.01"
      value={price}
      onChange={e => setPrice(e.target.value)}
      placeholder="Enter service price"
    />
  </label>

  <label className="field">
    <span>Duration (minutes) <b>*</b></span>
    <input
      type="number"
      min="5"
      value={duration}
      onChange={e => setDuration(e.target.value)}
    />
  </label>
</>}
        {modal.type === 'promoter' && <label className="field full"><span>Commission percentage <b>*</b></span><div className="suffix-input"><input type="number" min="0" max="100" step="0.5" value={rate} onChange={e => setRate(e.target.value)}/><span>%</span></div></label>}
        {modal.type === 'staff' && <><label className="field full"><span>Role <b>*</b></span><input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Senior Beauty Therapist"/></label><div className="rates full"><h3>Commission by service</h3>{services.map(service => <label key={service.id}><span>{service.name}<small>{currency(service.price)}</small></span><div className="suffix-input"><input type="number" min="0" max="100" value={rates[service.id] ?? 0} onChange={e => setRates(x => ({ ...x, [service.id]: Number(e.target.value) }))}/><span>%</span></div></label>)}</div></>}
      </div>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions"><button type="button" className="secondary" onClick={onClose}>Cancel</button><button className="primary">Save {modal.type}</button></div>
    </form>
  </Modal>
}
