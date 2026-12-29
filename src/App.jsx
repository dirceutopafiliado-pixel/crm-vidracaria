import { useEffect, useRef, useState } from 'react'
import { blankContact, blankOrder, categories, historyDate, loadCrm, normalize, stages, storageKey, uid, withContactExamples } from './crm.js'
import { Icon } from './components/Icons.jsx'
import { ContactForm, Dialog, OrderForm } from './components/CrmForms.jsx'
import { Board, ContactsList, Empty, OrdersList, Stats } from './components/Workspace.jsx'

const stageLabel = (id) => stages.find((stage) => stage.id === id)?.label ?? 'Sem etapa'
const log = (text) => ({ text, at: new Date().toISOString() })

export default function App() {
  const [initial] = useState(loadCrm)
  const [data, setData] = useState(initial.data)
  const [storageError, setStorageError] = useState(initial.error ? 'Não foi possível carregar os dados locais. O CRM não vai sobrescrever os dados já salvos.' : '')
  const [view, setView] = useState('orders')
  const [layout, setLayout] = useState('board')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [modal, setModal] = useState(null)
  const [menu, setMenu] = useState(false)
  const [notice, setNotice] = useState('')
  const searchRef = useRef(null)
  const isOrders = view === 'orders'
  const close = () => setModal(null)

  useEffect(() => {
    const shortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        event.preventDefault(); searchRef.current?.focus()
      }
      if (event.key === 'Escape') setMenu(false)
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3600)
    return () => clearTimeout(timer)
  }, [notice])

  function save(next, message) {
    if (initial.error) { setNotice('O armazenamento local não está disponível.'); return false }
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      setStorageError('Não foi possível salvar no navegador. Verifique se há espaço disponível ou remova anexos antes de tentar novamente.')
      setNotice('A alteração não foi salva. Verifique o armazenamento do navegador.')
      return false
    }
    setStorageError(''); setData(next); setNotice(message)
    return true
  }

  const newOrder = (stage, id, category = 'cliente') => {
    const item = blankOrder(stage, category === 'cliente' ? id : '')
    if (category === 'parceiro') item.partnerId = id
    if (category === 'fornecedor') item.supplierId = id
    setModal({ type: 'order', item })
  }
  const editOrder = (item) => setModal({ type: 'order', item })
  const editContact = (item) => setModal({ type: 'contact', item })
  const newContact = () => editContact(blankContact(!isOrders && filter !== 'all' ? filter : 'cliente'))
  const contactAction = filter === 'parceiro' ? 'Novo parceiro' : filter === 'fornecedor' ? 'Novo fornecedor' : filter === 'cliente' ? 'Novo cliente' : 'Novo contato'
  const linked = (order, id) => [order.contactId, order.partnerId, order.supplierId].includes(id)

  function saveOrder(item) {
    const previous = data.orders.find((order) => order.id === item.id)
    const history = [...item.history, log(!previous ? 'Ordem criada' : previous.stage !== item.stage ? `Etapa alterada para ${stageLabel(item.stage)}` : 'Ordem atualizada')]
    const order = { ...item, id: previous?.id ?? uid(), number: previous?.number ?? data.next, history }
    const orders = previous ? data.orders.map((entry) => entry.id === order.id ? order : entry) : [order, ...data.orders]
    if (save({ ...data, orders, next: data.next + (previous ? 0 : 1) }, previous ? 'Ordem atualizada.' : 'Nova ordem criada.')) close()
  }

  function moveOrder(id, stage) {
    const order = data.orders.find((item) => item.id === id)
    if (!order || order.stage === stage) return
    const moved = { ...order, stage, history: [...order.history, log(`Etapa alterada para ${stageLabel(stage)}`)] }
    save({ ...data, orders: data.orders.map((item) => item.id === id ? moved : item) }, `Ordem movida para ${stageLabel(stage)}.`)
  }

  function saveContact(item) {
    const previous = data.contacts.find((contact) => contact.id === item.id)
    if (previous && previous.category !== item.category && data.orders.some((order) => linked(order, item.id))) {
      window.alert('Remova o vínculo deste contato nas ordens de serviço antes de alterar a categoria.')
      return
    }
    const contacts = previous ? data.contacts.map((contact) => contact.id === item.id ? item : contact) : [{ ...item, id: uid() }, ...data.contacts]
    if (save({ ...data, contacts }, previous ? 'Contato atualizado.' : 'Novo contato cadastrado.')) close()
  }

  function deleteEntry(type, item) {
    if (type === 'order') {
      if (window.confirm(`Excluir a ordem #${item.number}? Esta ação não pode ser desfeita.`) && save({ ...data, orders: data.orders.filter((order) => order.id !== item.id) }, 'Ordem excluída.')) close()
      return
    }
    if (data.orders.some((order) => linked(order, item.id))) {
      window.alert('Este contato está vinculado a uma ordem. Remova o vínculo antes de excluí-lo.')
      return
    }
    if (window.confirm(`Excluir o contato ${item.name}?`) && save({ ...data, contacts: data.contacts.filter((contact) => contact.id !== item.id) }, 'Contato excluído.')) close()
  }

  const contactsById = new Map(data.contacts.map((contact) => [contact.id, contact]))
  const term = normalize(query)
  const foundOrders = data.orders.filter((order) => (filter === 'all' || order.stage === filter) && normalize([order.title, `#${order.number}`, contactsById.get(order.contactId)?.name].join(' ')).includes(term))
  const contactGroups = [['all', 'Todos'], ['cliente', 'Clientes'], ['parceiro', 'Parceiros'], ['fornecedor', 'Fornecedores']]
  const foundContacts = data.contacts.filter((contact) => {
    if (filter !== 'all' && contact.category !== filter) return false
    const fields = [contact.name, contact.tradeName, contact.contactPerson, contact.phone, contact.alternatePhone, contact.email, contact.document, contact.city, contact.state, contact.specialty]
    fields.push(String(contact.phone ?? '').replace(/\D/g, ''), String(contact.alternatePhone ?? '').replace(/\D/g, ''), String(contact.document ?? '').replace(/\D/g, ''))
    return normalize(fields.join(' ')).includes(term)
  })
  const visibleStages = stages.filter((stage) => filter === 'all' || stage.id === filter)
  const sampleContacts = isOrders ? data.contacts : withContactExamples(data.contacts)

  function navigate(next) { setView(next); setMenu(false); if (next !== view) { setQuery(''); setFilter('all') } }
  function resetFilters() { setQuery(''); setFilter('all') }
  function addExamples() {
    if (save({ ...data, contacts: sampleContacts }, 'Contatos de exemplo adicionados.')) resetFilters()
  }

  const filtered = Boolean(term || filter !== 'all')
  const activity = data.orders.flatMap((order) => order.history.map((entry) => ({ ...entry, order }))).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8)

  return <div className="app-shell">
    {menu && <button className="mobile-scrim" type="button" aria-label="Fechar menu" onClick={() => setMenu(false)} />}
    <aside id="sidebar" className={`sidebar${menu ? ' sidebar-open' : ''}`}>
      <div className="brand">
        <img src={`${import.meta.env.BASE_URL}images/vidracaria-minas-logo.png`} alt="" width={48} height={48} className="size-12 shrink-0 object-contain" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-[10px] font-bold uppercase leading-none tracking-[0.14em] text-[var(--sidebar-text)]">Vidraçaria</span>
          <span className="text-2xl font-extrabold leading-none tracking-tight text-[var(--accent)]">Minas</span>
        </div>
        <button className="icon-button mobile-only sidebar-close shrink-0" aria-label="Fechar menu" onClick={() => setMenu(false)}><Icon name="x" /></button>
      </div>
      <nav className="navigation" aria-label="Menu principal">
        <p>ÁREA DE TRABALHO</p>
        <button type="button" className={`nav-item${isOrders ? ' active' : ''}`} aria-current={isOrders ? 'page' : undefined} onClick={() => navigate('orders')}><Icon name="board" /> Ordens de serviço</button>
        <button type="button" className={`nav-item${!isOrders ? ' active' : ''}`} aria-current={!isOrders ? 'page' : undefined} onClick={() => navigate('contacts')}><Icon name="users" /> Contatos</button>
      </nav>
      <button type="button" className="local-card" onClick={() => { setMenu(false); setModal({ type: 'local' }) }}><span className="local-icon"><Icon name="database" size={16} /></span><span><strong>Modo local</strong><small>Salvo neste navegador</small></span><span className="online-dot" /></button>
    </aside>

    <div className="workspace">
      <header className="topbar">
        <div className="topbar-title"><button className="icon-button mobile-only" type="button" aria-label="Abrir menu" aria-controls="sidebar" aria-expanded={menu} onClick={() => setMenu(!menu)}><Icon name="menu" size={21} /></button><span className="crumb">Área de trabalho <span aria-hidden="true">/</span></span><strong>{isOrders ? 'Ordens de serviço' : 'Contatos'}</strong></div>
        <div className="topbar-actions"><button type="button" className="icon-button activity-button" aria-label="Atividade recente" title="Atividade recente" onClick={() => setModal({ type: 'activity' })}><Icon name="bell" size={20} /></button><span className="topbar-divider" /><span className="user-avatar" title="Área de trabalho local">V</span></div>
      </header>

      <main className="content">
        <div className="page-heading">
          <div><p className="eyebrow"><span aria-hidden="true" /> {isOrders ? 'VISÃO GERAL' : 'RELACIONAMENTOS'}</p><h1>{isOrders ? 'Ordens de serviço' : 'Contatos'}</h1><p>{isOrders ? 'Acompanhe cada serviço, do primeiro contato à aprovação.' : 'Consulte as fichas de clientes, parceiros e fornecedores e vincule-os às ordens de serviço.'}</p></div>
          <button className="button primary page-action" type="button" onClick={() => isOrders ? newOrder() : newContact()}><Icon name="plus" size={19} /> {isOrders ? 'Nova ordem' : contactAction}</button>
        </div>

        {storageError && <p role="alert" className="storage-warning">{storageError}</p>}
        {isOrders ? <Stats orders={data.orders} /> : <div className="contact-groups" role="group" aria-label="Filtrar contatos por categoria">
          {contactGroups.map(([id, label]) => <button type="button" key={id} className="button contact-group" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}<span className="badge">{id === 'all' ? data.contacts.length : data.contacts.filter((contact) => contact.category === id).length}</span></button>)}
        </div>}

        <section aria-labelledby="workspace-title" className="work-section">
          <div className="toolbar">
            <div className="section-heading"><h2 id="workspace-title">{isOrders ? 'Pipeline de serviços' : 'Lista de contatos'}</h2><p>{isOrders ? 'Organize seus serviços por etapa' : `${foundContacts.length} ${foundContacts.length === 1 ? 'contato encontrado' : 'contatos encontrados'}`}</p></div>
            <div className="toolbar-actions">
              <label className="search-box"><Icon name="search" size={17} /><input ref={searchRef} aria-label={isOrders ? 'Buscar ordens' : 'Buscar contatos por nome, telefone, documento ou cidade'} type="search" placeholder={isOrders ? 'Buscar ordem…' : 'Buscar contato…'} value={query} onChange={(event) => setQuery(event.target.value)} /></label>
              {!isOrders && !initial.error && sampleContacts.length > data.contacts.length && <button type="button" className="button" onClick={addExamples}>Adicionar exemplos</button>}
              {isOrders && <>
                <label className="filter-box"><Icon name="filter" size={17} /><select aria-label="Filtrar por etapa" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">Todas as etapas</option>{stages.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}</select><Icon name="chevron" size={14} className="filter-chevron" /></label>
                <div className="layout-switch" aria-label="Modo de exibição" role="group"><button type="button" aria-label="Exibir quadro" title="Quadro" aria-pressed={layout === 'board'} className="icon-button" onClick={() => setLayout('board')}><Icon name="board" size={17} /></button><button type="button" aria-label="Exibir lista" title="Lista" aria-pressed={layout === 'list'} className="icon-button" onClick={() => setLayout('list')}><Icon name="list" size={18} /></button></div>
              </>}
            </div>
          </div>
          {isOrders ? (layout === 'board' ? <Board orders={foundOrders} contacts={contactsById} visibleStages={visibleStages} onEdit={editOrder} onNew={newOrder} onMove={moveOrder} /> : foundOrders.length ? <OrdersList orders={foundOrders} contacts={contactsById} onEdit={editOrder} /> : <Empty icon="inbox" title="Nenhuma ordem encontrada" description={filtered ? 'Tente outra busca ou limpe os filtros.' : 'Crie uma ordem para começar a acompanhar seus serviços.'}><button className="button" type="button" onClick={filtered ? resetFilters : () => newOrder()}>{filtered ? 'Limpar filtros' : 'Nova ordem'}</button></Empty>) : foundContacts.length ? <ContactsList contacts={foundContacts} onEdit={editContact} onNewOrder={newOrder} /> : <Empty icon="users" title="Nenhum contato encontrado" description={term ? 'Tente outra busca ou limpe os filtros.' : 'Cadastre um contato nesta lista para começar.'}><button className="button" type="button" onClick={term ? resetFilters : newContact}>{term ? 'Limpar filtros' : contactAction}</button></Empty>}
        </section>
      </main>
    </div>

    {modal?.type === 'order' && <OrderForm key={modal.item.id ?? 'new'} initial={modal.item} contacts={data.contacts} onSave={saveOrder} onClose={close} onDelete={modal.item.id ? () => deleteEntry('order', modal.item) : undefined} storageError={storageError} />}
    {modal?.type === 'contact' && <ContactForm key={modal.item.id ?? 'new'} initial={modal.item} onSave={saveContact} onClose={close} onDelete={modal.item.id ? () => deleteEntry('contact', modal.item) : undefined} storageError={storageError} orders={modal.item.id ? data.orders.filter((order) => linked(order, modal.item.id)) : []} onOpenOrder={editOrder} />}
    {modal?.type === 'local' && <Dialog title="Modo local" subtitle="Este CRM funciona sem login e sem banco de dados." onClose={close}><div className="dialog-info"><p>Os dados ficam neste navegador e neste endereço. Não há sincronização entre dispositivos nem cópia na nuvem. Limpar os dados do site pode apagar seus registros.</p><p>Na primeira visita, o CRM mostra dados fictícios que você pode editar ou excluir. Ao abrir o WhatsApp, o envio da mensagem só acontece depois que você confirma no aplicativo.</p></div></Dialog>}
    {modal?.type === 'activity' && <Dialog title="Atividade recente" subtitle="Últimas alterações nas ordens de serviço." onClose={close}><div className="dialog-info">{activity.length ? <ul className="history">{activity.map(({ at, order, text }, index) => <li key={`${order.id}-${index}`}><span><strong>#{order.number} · {order.title}</strong><br />{text}</span><time dateTime={at}>{historyDate(at)}</time></li>)}</ul> : <p>Nenhuma atividade registrada.</p>}</div></Dialog>}
    <div className="toast-region" role="status">{notice && <div className="toast">{notice}</div>}</div>
  </div>
}
