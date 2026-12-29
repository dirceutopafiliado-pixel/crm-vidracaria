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

export function blankContact(category = 'cliente') {
  return {
    name: '', category, personType: category === 'cliente' ? 'pf' : 'pj', tradeName: '', document: '',
    contactPerson: '', role: '', phone: '', alternatePhone: '', email: '', website: '', postalCode: '',
    street: '', streetNumber: '', complement: '', district: '', city: '', state: '',
    specialty: '', commercialTerms: '', notes: '',
  }
}

const demoClients = [
  ['Juliana Martins', 'Belo Horizonte', 'Serra', 'Box para banheiro', 'Prefere atendimento no fim da tarde. Confirmar o lado de abertura na visita.'],
  ['Ricardo Almeida', 'Contagem', 'Eldorado', 'Janela de correr', 'Solicitou opção de vidro incolor e orçamento com instalação.'],
  ['Mariana Costa', 'Nova Lima', 'Vila da Serra', 'Fechamento de sacada', 'Confirmar as regras do condomínio antes da medição.'],
  ['Paulo Henrique', 'Betim', 'Centro', 'Porta de vidro temperado', 'Agendar a visita técnica no período da manhã.'],
  ['Beatriz Santos', 'Belo Horizonte', 'Buritis', 'Espelhos para academia', 'Enviar opções com lapidação e combinar a instalação fora do horário de pico.'],
  ['André Ribeiro', 'Sabará', 'Centro', 'Guarda-corpo de vidro', 'Alinhar o acabamento com a equipe responsável pela obra.'],
  ['Camila Ferreira', 'Belo Horizonte', 'Funcionários', 'Divisória de escritório', 'Apresentar também uma opção com faixa jateada.'],
  ['Lucas Oliveira', 'Contagem', 'Industrial', 'Vitrine comercial', 'Confirmar a altura do vão e o acesso para descarregar as peças.'],
  ['Fernanda Lima', 'Belo Horizonte', 'Santa Efigênia', 'Box e espelho sob medida', 'Confirmar o horário de instalação na véspera.'],
]

const demoBusinesses = [
  { id: 'demo-partner-0', category: 'parceiro', name: 'Traço da Serra Projetos Ltda.', tradeName: 'Traço da Serra', contactPerson: 'Helena Duarte', role: 'Arquiteta', city: 'Belo Horizonte', district: 'Savassi', specialty: 'Projetos de interiores e especificação de vidros', commercialTerms: 'Indicações por projeto; alinhar medidas, acabamentos e prazos a cada obra.', notes: 'Enviar memorial de acabamento e opções de ferragens antes da aprovação.', tone: 'violet' },
  { id: 'demo-partner-1', category: 'parceiro', name: 'Nível Certo Instalações Ltda.', tradeName: 'Nível Certo', contactPerson: 'Marcelo Reis', role: 'Coordenador de instalações', city: 'Contagem', district: 'Eldorado', specialty: 'Medição e instalação de box e guarda-corpo', commercialTerms: 'Diária por equipe, com agenda confirmada após aprovação e conferência do local.', notes: 'Informar condições de acesso e proteção de piso antes da visita.', tone: 'violet' },
  { id: 'demo-supplier-0', category: 'fornecedor', name: 'Cristal da Serra Vidros Ltda.', tradeName: 'Cristal da Serra', contactPerson: 'Renata Lopes', role: 'Consultora comercial', city: 'Betim', district: 'Distrito Industrial', specialty: 'Vidro temperado, laminado e espelhos sob medida', commercialTerms: 'Prazo estimado de 5 a 7 dias úteis; pagamento em 28 dias após aprovação do cadastro.', notes: 'Conferir espessuras, furações e lapidação na confirmação do pedido.', tone: 'amber' },
  { id: 'demo-supplier-1', category: 'fornecedor', name: 'Encaixe Minas Ferragens Ltda.', tradeName: 'Encaixe Minas', contactPerson: 'Diego Nunes', role: 'Atendimento a vidraçarias', city: 'Belo Horizonte', district: 'Prado', specialty: 'Ferragens, perfis de alumínio e kits para box', commercialTerms: 'Retirada em estoque ou entrega em até 2 dias úteis, conforme disponibilidade.', notes: 'Confirmar cor, linha e compatibilidade com a espessura do vidro.', tone: 'amber' },
]

function demoContactDetails(index, business = false) {
  const suffix = String(index + 1).padStart(2, '0')
  return {
    demo: true,
    document: business ? `00.000.0${suffix}/0001-00` : `000.000.0${suffix}-00`,
    phone: `(00) 90000-01${suffix}`,
    alternatePhone: `(00) 3000-02${suffix}`,
    email: `contato${suffix}@vidracaria.example`,
    postalCode: `00000-1${suffix}`,
    street: business ? 'Avenida do Vidro (exemplo)' : 'Rua das Vidraças (exemplo)',
    streetNumber: String(100 + index * 12),
    complement: business ? 'Sala comercial' : 'Apto. 101',
    state: 'MG',
  }
}

function clientExamples() {
  const tones = ['rose', 'blue', 'violet', 'amber', 'rose', 'green', 'blue', 'violet', 'green']
  const terms = [
    'Enviar orçamento com Pix e cartão após a medição.',
    'Apresentar separadamente os valores de material e instalação.',
    'Prazo de instalação a combinar após liberação do condomínio.',
    'Combinar o prazo e a forma de pagamento no envio do orçamento.',
    'Incluir transporte e instalação na proposta.',
    'Separar no orçamento o custo do vidro e o das ferragens.',
    'Proposta enviada com validade de 10 dias úteis.',
    'Orçamento prevê instalação fora do horário comercial.',
    'Entrada de 50% na aprovação e saldo na instalação.',
  ]
  return demoClients.map(([name, city, district, specialty, notes], index) => ({
    ...blankContact(), ...demoContactDetails(index), id: `demo-contact-${index}`, name, city, district, specialty, notes,
    commercialTerms: terms[index], tone: tones[index],
  }))
}

function businessExamples() {
  return demoBusinesses.map((business, index) => ({
    ...blankContact(business.category), ...demoContactDetails(demoClients.length + index, true), ...business,
    website: index === 0 ? 'https://tracodaserra.example' : index === 1 ? 'https://nivelcerto.example' : index === 2 ? 'https://cristaldaserra.example' : 'https://encaixeminas.example',
  }))
}

function appendExamples(contacts, examples) {
  const ids = new Set(contacts.map((contact) => contact.id))
  return [...contacts, ...examples.filter((contact) => !ids.has(contact.id))]
}

export function withContactExamples(contacts) {
  return appendExamples(contacts, [...clientExamples(), ...businessExamples()])
}

function sampleData() {
  const pipeline = [
    ['lead', '', 2], ['lead', '', 4], ['medicao', 3850, 1], ['medicao', 2200, 3],
    ['orcamento', 1890, 2], ['orcamento', 4800, 5], ['enviado', 2650, 2], ['enviado', 4200, 6], ['aprovado', 2250, 5],
  ]
  return {
    contacts: withContactExamples([]),
    contactSchema: 2,
    orders: pipeline.map(([stage, value, offset], index) => ({
      ...blankOrder(stage, `demo-contact-${index}`), id: `demo-order-${index}`, number: 1041 + index,
      title: demoClients[index][3], value, date: dayOffset(offset),
      partnerId: index === 2 ? 'demo-partner-0' : index === 8 ? 'demo-partner-1' : '',
      supplierId: index === 2 ? 'demo-supplier-0' : index === 8 ? 'demo-supplier-1' : '',
      history: [{ text: 'Ordem criada (exemplo)', at: new Date().toISOString() }],
    })),
    next: 1050,
  }
}

function upgradeContacts(data) {
  const legacy = data.contactSchema == null
  const samples = new Map(legacy ? clientExamples().map((sample) => [sample.id, sample]) : [])
  let hasUnchangedExample = false
  const contacts = data.contacts.map((contact) => {
    const sample = samples.get(contact.id)
    if (sample && sample.name === contact.name && contact.category === 'cliente' && !contact.phone && !contact.email && !contact.notes) {
      hasUnchangedExample = true
      return { ...contact, ...sample }
    }
    return { ...blankContact(contact.category), ...contact }
  })
  return { ...data, contactSchema: data.contactSchema ?? 2, contacts: hasUnchangedExample ? appendExamples(contacts, businessExamples()) : contacts }
}

export function loadCrm() {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) {
      const data = JSON.parse(raw)
      if (!Array.isArray(data.orders) || !Array.isArray(data.contacts) || !Number.isSafeInteger(data.next)) throw new Error()
      return { data: upgradeContacts(data), error: false }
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
  if (!contact || contact.demo) return ''
  const first = contact.name.trim().split(/\s+/)[0]
  const text = `Olá, ${first}! Tudo bem? Estou entrando em contato sobre a ordem #${order.number} (${order.title}). A etapa atual é: ${stages.find((stage) => stage.id === order.stage)?.label ?? 'em andamento'}.`
  return whatsappLink(contact.phone, text)
}
