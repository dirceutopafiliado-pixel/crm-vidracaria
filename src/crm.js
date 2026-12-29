export const stages = [
  { id: 'lead', label: 'Novo lead', color: 'slate' },
  { id: 'medicao', label: 'Medição agendada', color: 'blue' },
  { id: 'orcamento', label: 'Em orçamento', color: 'amber' },
  { id: 'enviado', label: 'Orçamento enviado', color: 'violet' },
  { id: 'aprovado', label: 'Aprovado', color: 'green' },
]

export const categories = { cliente: 'Cliente', parceiro: 'Parceiro', fornecedor: 'Fornecedor' }
export const storageKey = 'vidraflow.crm.v1'
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: 'UTC' })
const longDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
export const money = (value) => currency.format(Number(value) || 0)
export const dateLabel = (value) => value ? shortDate.format(new Date(`${value}T12:00:00Z`)).replace('.', '') : 'Sem data'
export const historyDate = (value) => longDate.format(new Date(value))
export const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
export const initials = (value = '') => value.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?'
export const normalize = (value = '') => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

function dayOffset(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function blankOrder(stage = 'lead', contactId = '') {
  return { title: '', contactId, partnerId: '', supplierId: '', stage, value: '', date: '', address: '', notes: '', measurements: [], history: [] }
}

export function blankContact() {
  return { name: '', category: 'cliente', phone: '', email: '', notes: '' }
}

function sampleData() {
  const examples = [
    ['Box para banheiro', 'Juliana Martins', 'lead', '', 2, 'rose'],
    ['Janela de correr', 'Ricardo Almeida', 'lead', '', 4, 'blue'],
    ['Fechamento de sacada', 'Mariana Costa', 'medicao', 3850, 1, 'violet'],
    ['Porta de vidro temperado', 'Paulo Henrique', 'medicao', 2200, 3, 'amber'],
    ['Espelhos para academia', 'Beatriz Santos', 'orcamento', 1890, 2, 'rose'],
    ['Guarda-corpo de vidro', 'André Ribeiro', 'orcamento', 4800, 5, 'green'],
    ['Divisória de escritório', 'Camila Ferreira', 'enviado', 2650, 2, 'blue'],
    ['Vitrine comercial', 'Lucas Oliveira', 'enviado', 4200, 6, 'violet'],
    ['Box e espelho sob medida', 'Fernanda Lima', 'aprovado', 2250, 5, 'green'],
  ]
  return {
    contacts: examples.map(([, name, , , , tone], index) => ({ ...blankContact(), id: `demo-contact-${index}`, name, tone })),
    orders: examples.map(([title, , stage, value, offset], index) => ({
      ...blankOrder(stage, `demo-contact-${index}`), id: `demo-order-${index}`, number: 1041 + index,
      title, value, date: dayOffset(offset), history: [{ text: 'Ordem criada (exemplo)', at: new Date().toISOString() }],
    })),
    next: 1050,
  }
}

export function loadCrm() {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const data = JSON.parse(raw)
      if (!Array.isArray(data.orders) || !Array.isArray(data.contacts) || !Number.isSafeInteger(data.next)) throw new Error()
      return { data, error: false }
    }
    return { data: sampleData(), error: false }
  } catch {
    return { data: { orders: [], contacts: [], next: 1001 }, error: true }
  }
}

export function whatsappLink(phone, message = '') {
  const input = String(phone ?? '').trim()
  const digits = input.replace(/\D/g, '')
  let number = ''
  if (input.startsWith('+')) number = digits
  else if (digits.length === 10 || digits.length === 11) number = `55${digits}`
  else if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) number = digits
  return /^[1-9]\d{7,14}$/.test(number) ? `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ''}` : ''
}

export function orderLink(order, contact) {
  if (!contact) return ''
  const first = contact.name.trim().split(/\s+/)[0]
  const text = `Olá, ${first}! Tudo bem? Estou entrando em contato sobre a ordem #${order.number} (${order.title}). A etapa atual é: ${stages.find((stage) => stage.id === order.stage)?.label ?? 'em andamento'}.`
  return whatsappLink(contact.phone, text)
}
