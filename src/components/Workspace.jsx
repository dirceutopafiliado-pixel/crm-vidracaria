import { useState } from 'react'
import { categories, dateLabel, initials, money, orderLink, stages, whatsappLink } from '../crm.js'
import { Icon } from './Icons.jsx'

export function Avatar({ contact, small = false }) {
  return <span className={`avatar ${small ? 'small' : ''}`} data-tone={contact?.tone ?? 'green'} aria-hidden="true">{initials(contact?.name)}</span>
}

export function Stats({ orders }) {
  const approved = orders.filter((order) => order.stage === 'aprovado')
  const stats = [
    { icon: 'inbox', tone: 'green', title: 'Total de ordens', value: orders.length, caption: 'Todos os serviços cadastrados' },
    { icon: 'calendar', tone: 'blue', title: 'Medições agendadas', value: orders.filter((order) => order.stage === 'medicao').length, caption: 'Aguardando visita técnica' },
    { icon: 'coin', tone: 'amber', title: 'Valor em negociação', value: money(orders.filter((order) => ['orcamento', 'enviado'].includes(order.stage)).reduce((total, order) => total + Number(order.value), 0)), caption: 'Orçamentos em preparo ou enviados' },
    { icon: 'checkCircle', tone: 'violet', title: 'Ordens aprovadas', value: approved.length, caption: `${money(approved.reduce((total, order) => total + Number(order.value), 0))} em serviços aprovados` },
  ]
  return <section className="stats" aria-label="Resumo das ordens">{stats.map((stat) => <article className="stat" key={stat.title}>
    <span className="stat-icon" data-tone={stat.tone}><Icon name={stat.icon} size={19} /></span>
    <p className="stat-title">{stat.title}</p><strong>{stat.value}</strong><p className="stat-caption">{stat.caption}</p>
  </article>)}</section>
}

function OrderCard({ order, contact, onEdit, onStart, onEnd }) {
  const link = orderLink(order, contact)
  return <article className="order-card" draggable onDragStart={(event) => onStart(event, order.id)} onDragEnd={onEnd}>
    <div className="order-meta"><span>#{order.number}</span><button className="icon-button card-menu" aria-label={`Abrir ordem ${order.number}`} onClick={() => onEdit(order)}><Icon name="more" size={17} /></button></div>
    <button className="order-title" onClick={() => onEdit(order)}>{order.title}</button>
    <div className="card-contact"><Avatar contact={contact} small /><span title={contact?.name}>{contact?.name ?? 'Sem cliente'}</span></div>
    <div className="order-footer"><span className="date"><Icon name="calendar" size={14} />{dateLabel(order.date)}</span>{order.value !== '' && <strong>{money(order.value)}</strong>}</div>
    {link && <a className="card-whatsapp" href={link} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={16} /> WhatsApp</a>}
  </article>
}

export function Board({ orders, contacts, visibleStages, onEdit, onNew, onMove }) {
  const [dragged, setDragged] = useState('')
  const [over, setOver] = useState('')
  const stop = () => { setDragged(''); setOver('') }
  return <div className="board-scroll" tabIndex={0} aria-label="Quadro de ordens por etapa"><div className="board" style={{ '--columns': visibleStages.length }}>
    {visibleStages.map((stage) => {
      const items = orders.filter((order) => order.stage === stage.id)
      return <section key={stage.id} className={`column${over === stage.id ? ' over' : ''}`} onDragOver={(event) => {
        if (!dragged) return
        event.preventDefault(); event.dataTransfer.dropEffect = 'move'; setOver(stage.id)
      }} onDragLeave={(event) => { if (!event.relatedTarget || !event.currentTarget.contains(event.relatedTarget)) setOver((current) => current === stage.id ? '' : current) }} onDrop={(event) => {
        if (!dragged) return
        event.preventDefault(); onMove(dragged, stage.id); stop()
      }}>
        <header className="column-header"><span className="stage-dot" data-tone={stage.color} /><h3>{stage.label}</h3><span className="column-count">{items.length}</span><button className="icon-button column-plus" onClick={() => onNew(stage.id)} aria-label={`Nova ordem em ${stage.label}`}><Icon name="plus" size={17} /></button></header>
        <div className="column-body">
          {items.map((order) => <OrderCard key={order.id} order={order} contact={contacts.get(order.contactId)} onEdit={onEdit} onEnd={stop} onStart={(event, id) => { event.dataTransfer.setData('text/plain', id); event.dataTransfer.effectAllowed = 'move'; setDragged(id) }} />)}
          {!items.length && <p className="column-empty">Nenhuma ordem nesta etapa</p>}
          <button className="column-add" onClick={() => onNew(stage.id)}><Icon name="plus" size={16} /> Adicionar ordem</button>
        </div>
      </section>
    })}
  </div></div>
}

export function Empty({ icon, title, description, children }) {
  return <div className="empty"><span className="stat-icon" data-tone="green"><Icon name={icon} size={23} /></span><h3>{title}</h3><p>{description}</p>{children}</div>
}

export function OrdersList({ orders, contacts, onEdit }) {
  return <div className="table-wrap"><table><thead><tr><th>Ordem</th><th>Cliente</th><th>Etapa</th><th>Data prevista</th><th>Valor</th><th>Ações</th></tr></thead><tbody>
    {orders.map((order) => {
      const contact = contacts.get(order.contactId)
      const stage = stages.find((entry) => entry.id === order.stage)
      const link = orderLink(order, contact)
      return <tr key={order.id}><td><button className="table-title" onClick={() => onEdit(order)}>{order.title}</button><span className="muted block">#{order.number}</span></td><td>{contact?.name ?? '—'}</td><td><span className="badge"><span className="stage-dot" data-tone={stage?.color} />{stage?.label}</span></td><td>{dateLabel(order.date)}</td><td>{order.value === '' ? '—' : money(order.value)}</td><td><div className="row-actions"><button className="icon-button" onClick={() => onEdit(order)} aria-label={`Editar ordem ${order.number}`}><Icon name="edit" size={17} /></button>{link && <a className="icon-button whatsapp" href={link} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp de ${contact.name}`}><Icon name="whatsapp" size={19} /></a>}</div></td></tr>
    })}
  </tbody></table></div>
}

const contactTones = { cliente: 'green', parceiro: 'violet', fornecedor: 'amber' }

export function ContactsList({ contacts, onEdit, onNewOrder }) {
  return <div className="table-wrap"><table className="contacts-table"><thead><tr><th scope="col">Contato</th><th scope="col">Categoria</th><th scope="col">Telefone e e-mail</th><th scope="col">Cidade</th><th scope="col">Ações</th></tr></thead><tbody>
    {contacts.map((contact) => {
      const link = contact.demo ? '' : whatsappLink(contact.phone)
      const location = [contact.city, contact.state].filter(Boolean).join(' / ')
      const description = contact.personType === 'pj' ? [contact.tradeName, contact.contactPerson].filter(Boolean).join(' · ') : contact.specialty
      return <tr key={contact.id}>
        <td><div className="table-contact"><Avatar contact={contact} /><div className="contact-summary"><button type="button" className="table-title" onClick={() => onEdit(contact)}>{contact.name}</button>{contact.demo && <span className="badge demo-badge">Exemplo</span>}{description && <span className="muted block">{description}</span>}</div></div></td>
        <td><span className="badge contact-category" data-tone={contactTones[contact.category]}>{categories[contact.category]}</span></td>
        <td className="contact-channels">{link ? <a className="whatsapp" href={link} target="_blank" rel="noopener noreferrer">{contact.phone}</a> : contact.phone || contact.alternatePhone}{contact.email && <span className="muted block">{contact.email}</span>}{!contact.phone && !contact.alternatePhone && !contact.email && '—'}</td>
        <td>{location || '—'}</td>
        <td><div className="row-actions"><button type="button" className="icon-button" title="Abrir ficha" onClick={() => onEdit(contact)} aria-label={`Abrir ficha de ${contact.name}`}><Icon name="edit" size={17} /></button><button type="button" className="icon-button" title="Criar ordem vinculada" onClick={() => onNewOrder('lead', contact.id, contact.category)} aria-label={`Criar ordem vinculada a ${contact.name}`}><Icon name="plus" size={18} /></button></div></td>
      </tr>
    })}
  </tbody></table></div>
}
