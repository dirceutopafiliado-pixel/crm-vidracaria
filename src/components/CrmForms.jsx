import { useEffect, useRef, useState } from 'react'
import { categories, historyDate, orderLink, stages, uid } from '../crm.js'
import { Icon } from './Icons.jsx'

export function Dialog({ title, subtitle, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return <dialog ref={ref} className="dialog" aria-labelledby="dialog-title" onCancel={(event) => { event.preventDefault(); onClose() }} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-content">
      <header className="dialog-heading"><div><h2 id="dialog-title">{title}</h2><p>{subtitle}</p></div><button type="button" className="icon-button" aria-label="Fechar" onClick={onClose}><Icon name="x" /></button></header>
      {children}
    </div>
  </dialog>
}

export function Field({ label, children, full = false }) {
  return <label className={full ? 'field full' : 'field'}><span>{label}</span>{children}</label>
}

function Actions({ onClose, label, onDelete, link }) {
  return <div className="dialog-actions">
    {onDelete && <button type="button" className="button danger" onClick={onDelete}><Icon name="trash" size={16} /> Excluir</button>}
    {link && <a className="button button-whatsapp" href={link} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" /> WhatsApp</a>}
    <div className="spacer" />
    <button type="button" className="button" onClick={onClose}>Cancelar</button><button type="submit" className="button primary">{label}</button>
  </div>
}

export function ContactForm({ initial, onSave, onClose, onDelete, storageError }) {
  const [draft, setDraft] = useState(initial)
  const update = ({ target }) => setDraft((prev) => ({ ...prev, [target.name]: target.value }))
  return <Dialog title={draft.id ? 'Editar contato' : 'Novo contato'} subtitle="Cadastre clientes, parceiros e fornecedores." onClose={onClose}>
    <form onSubmit={(event) => { event.preventDefault(); if (draft.name.trim()) onSave({ ...draft, name: draft.name.trim(), phone: draft.phone.trim(), email: draft.email.trim() }) }}>
      {storageError && <p role="alert" className="storage-warning">{storageError}</p>}
      <div className="form-grid">
        <Field full label="Nome *"><input autoFocus name="name" value={draft.name} onChange={update} required maxLength={100} pattern=".*\S.*" placeholder="Ex.: Maria Silva" /></Field>
        <Field label="Tipo de contato"><select name="category" value={draft.category} onChange={update}>{Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></Field>
        <Field label="WhatsApp com DDD"><input name="phone" type="tel" value={draft.phone} onChange={update} maxLength={28} placeholder="(11) 99999-9999" /></Field>
        <Field full label="E-mail"><input name="email" type="email" value={draft.email} onChange={update} maxLength={150} placeholder="nome@exemplo.com" /></Field>
        <Field full label="Observações"><textarea name="notes" value={draft.notes} onChange={update} maxLength={1200} rows={3} /></Field>
      </div>
      <Actions onClose={onClose} onDelete={onDelete} label="Salvar contato" />
    </form>
  </Dialog>
}

const newPiece = () => ({ id: uid(), name: '', width: '', height: '', thickness: '', qty: 1 })

function Measurements({ items, onChange }) {
  const update = (id, key, value) => onChange(items.map((item) => item.id === id ? { ...item, [key]: value } : item))
  return <section className="form-section">
    <div className="form-section-title"><h3><Icon name="ruler" size={17} /> Medidas</h3><button className="button compact" type="button" onClick={() => onChange([...items, newPiece()])}><Icon name="plus" size={15} /> Adicionar peça</button></div>
    {items.length === 0 && <p className="form-hint">Adicione as dimensões de cada peça quando tiver a medição.</p>}
    {items.map((item, index) => <div className="piece" key={item.id}>
      <Field label={`Peça ${index + 1} *`}><input required pattern=".*\S.*" value={item.name} onChange={(event) => update(item.id, 'name', event.target.value)} maxLength={80} placeholder="Ex.: Folha fixa" /></Field>
      <Field label="Larg. (mm) *"><input required type="number" min="0.1" step="0.1" value={item.width} onChange={(event) => update(item.id, 'width', event.target.value)} /></Field>
      <Field label="Alt. (mm) *"><input required type="number" min="0.1" step="0.1" value={item.height} onChange={(event) => update(item.id, 'height', event.target.value)} /></Field>
      <Field label="Esp. (mm)"><input type="number" min="0.1" step="0.1" value={item.thickness} onChange={(event) => update(item.id, 'thickness', event.target.value)} /></Field>
      <Field label="Qtd. *"><input required type="number" min="1" step="1" value={item.qty} onChange={(event) => update(item.id, 'qty', event.target.value)} /></Field>
      <button type="button" className="icon-button danger" aria-label={`Remover peça ${index + 1}`} onClick={() => onChange(items.filter((entry) => entry.id !== item.id))}><Icon name="trash" size={17} /></button>
    </div>)}
  </section>
}

const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

function Attachments({ attachments, setAttachments }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  function addFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!allowedTypes.includes(file.type) || file.size > 400 * 1024) {
      setError('Selecione um JPG, PNG, WebP ou PDF de até 400 KB.')
      return
    }
    setError('')
    setBusy(true)
    const reader = new FileReader()
    reader.onload = () => setAttachments((current) => [...current, { id: uid(), name: file.name, url: reader.result }])
    reader.onerror = () => setError('Não foi possível ler este arquivo.')
    reader.onloadend = () => setBusy(false)
    reader.readAsDataURL(file)
  }
  return <section className="form-section">
    <div className="form-section-title"><h3><Icon name="inbox" size={17} /> Fotos e croquis</h3><label className="button compact">Anexar arquivo<input className="sr-only" type="file" accept={allowedTypes.join(',')} disabled={busy || attachments.length >= 3} onChange={addFile} /></label></div>
    <p className="form-hint">Até 3 arquivos por ordem, de até 400 KB cada. Baixe um anexo pelo nome.</p>
    {error && <p role="alert" className="form-hint danger">{error}</p>}
    {attachments.map((file) => <div key={file.id} className="file-row"><a href={file.url} download={file.name}>{file.name}</a><button type="button" className="icon-button danger" aria-label={`Remover ${file.name}`} onClick={() => setAttachments((current) => current.filter((entry) => entry.id !== file.id))}><Icon name="x" size={16} /></button></div>)}
  </section>
}

export function OrderForm({ initial, contacts, onSave, onClose, onDelete, storageError }) {
  const [draft, setDraft] = useState(initial)
  const [attachments, setAttachments] = useState(initial.attachments ?? [])
  const update = ({ target }) => setDraft((prev) => ({ ...prev, [target.name]: target.value }))
  const options = (category) => contacts.filter((item) => item.category === category).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)
  const link = initial.id ? orderLink(initial, contacts.find((item) => item.id === initial.contactId)) : ''
  return <Dialog title={initial.id ? `Ordem #${initial.number}` : 'Nova ordem'} subtitle="Registre o serviço, acompanhe as etapas e organize as medidas." onClose={onClose}>
    <form onSubmit={(event) => { event.preventDefault(); if (draft.title.trim()) onSave({ ...draft, title: draft.title.trim(), attachments }) }}>
      {storageError && <p role="alert" className="storage-warning">{storageError}</p>}
      <div className="form-grid">
        <Field full label="Nome do serviço *"><input autoFocus name="title" value={draft.title} onChange={update} required maxLength={120} pattern=".*\S.*" placeholder="Ex.: Box de vidro para banheiro" /></Field>
        <Field label="Cliente"><select name="contactId" value={draft.contactId} onChange={update}><option value="">Selecione um cliente</option>{options('cliente')}</select></Field>
        <Field label="Etapa"><select name="stage" value={draft.stage} onChange={update}>{stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}</select></Field>
        <Field label="Parceiro"><select name="partnerId" value={draft.partnerId} onChange={update}><option value="">Sem parceiro</option>{options('parceiro')}</select></Field>
        <Field label="Fornecedor"><select name="supplierId" value={draft.supplierId} onChange={update}><option value="">Sem fornecedor</option>{options('fornecedor')}</select></Field>
        <Field label="Valor (R$)"><input type="number" name="value" value={draft.value} onChange={update} min="0" max="999999999" step="0.01" placeholder="0,00" /></Field>
        <Field label="Data prevista"><input type="date" name="date" value={draft.date} onChange={update} /></Field>
        <Field full label="Endereço do serviço"><input name="address" value={draft.address} onChange={update} maxLength={240} placeholder="Rua, número, bairro e cidade" /></Field>
        <Field full label="Observações"><textarea name="notes" value={draft.notes} onChange={update} maxLength={2000} rows={3} /></Field>
      </div>
      <Measurements items={draft.measurements} onChange={(measurements) => setDraft((prev) => ({ ...prev, measurements }))} />
      <Attachments attachments={attachments} setAttachments={setAttachments} />
      {initial.history.length > 0 && <details className="form-section"><summary>Histórico local</summary><ul className="history">{[...initial.history].reverse().map((entry, index) => <li key={index}><span>{entry.text}</span><time dateTime={entry.at}>{historyDate(entry.at)}</time></li>)}</ul></details>}
      <Actions onClose={onClose} onDelete={onDelete} link={link} label="Salvar ordem" />
    </form>
  </Dialog>
}
