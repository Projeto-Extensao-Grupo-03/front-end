import {
  FormEvent,
  Fragment,
  ReactNode,
  useEffect,
  useMemo,
  useState,
} from "react"
import { api, ApiError, toApiList, type ApiRecord, type MecanicoResponse } from "./api"

type Screen = "institutional" | "login" | "register-admin" | "register-mechanic" | "home" | "checklists" | "new-checklist" | "clients" | "mechanics" | "profile" | "budgets" | "orders" | "quote"
type Role = "mechanic" | "admin"

const mechanicEmails = ["jorge@cardosomecanica.com.br"]
type IconName = "home" | "check" | "clipboard" | "user" | "users" | "search" | "plus" | "arrow" | "logout" | "menu" | "close" | "car" | "calendar" | "money" | "chevron" | "eye" | "phone" | "mail" | "alert"

const iconPaths: Record<IconName, ReactNode> = {
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v10h14V10M9 20v-6h6v6" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  clipboard: (
    <>
      <path d="M9 5H6a2 2 0 0 0-2 2v13h16V7a2 2 0 0 0-2-2h-3" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M8 12h8M8 16h5" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c.8-4 3.5-6 8-6s7.2 2 8 6" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  arrow: (
    <>
      <path d="M5 12h14M14 7l5 5-5 5" />
    </>
  ),
  logout: (
    <>
      <path d="M10 5H5v14h5M14 8l4 4-4 4M8 12h10" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  car: (
    <>
      <path d="m5 11 2-5h10l2 5M3 12h18v6H3z" />
      <path d="M6 18v2M18 18v2" />
      <circle cx="7" cy="15" r="1" />
      <circle cx="17" cy="15" r="1" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M7 3v4M17 3v4M3 10h18" />
    </>
  ),
  money: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 8.5c-.7-.7-1.7-1-3-1-1.7 0-3 1-3 2.3 0 3.7 6 1.4 6 5 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.4-3.5-1.2M12 5v14" />
    </>
  ),
  chevron: <path d="m9 6 6 6-6 6" />,
  eye: (
    <>
      <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  phone: (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92Z" />
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  alert: (
    <>
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  )
}

function Text({
  as = "div",
  className = "",
  children,
}: {
  as?: "div" | "p" | "span"
  className?: string
  children: ReactNode
}) {
  const Tag = as
  return <Tag className={className}>{children}</Tag>
}

function Button({
  children,
  variant = "primary",
  icon,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "dark"
  icon?: IconName
}) {
  return (
    <button className={`btn btn-${variant} ${className}`} {...props}>
      {icon && <Icon name={icon} size={18} />}
      <span>{children}</span>
    </button>
  )
}

function Input({
  label,
  icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label: string
  icon?: IconName
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        {icon && <Icon name={icon} size={18} />}
        <input {...props} />
      </div>
    </label>
  )
}

function Select({
  label,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  children: ReactNode
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <div className="input-wrap">
        <select {...props}>{children}</select>
        <Icon name="chevron" size={16} />
      </div>
    </label>
  )
}

function TextArea({
  label,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea {...props} />
    </label>
  )
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className={`logo ${light ? "logo-light" : ""}`}>
      <div className="logo-mark">
        <span>C</span>
      </div>
      <div>
        <Text className="logo-name">CARDOSO</Text>
        <Text className="logo-sub">MECÂNICA</Text>
      </div>
    </div>
  )
}

const checklistSections = [
  {
    title: "Parte interna",
    eyebrow: "Etapa 1 de 4",
    start: 1,
    items: [
      "Painel de instrumentos (luz de avaria)",
      "Palhetas / Limpador de para-brisa",
      "Freio de estacionamento",
      "Iluminação interna",
      "Ar condicionado, ventilação e filtro",
      "Acionamento do Sistema Embreagem",
      "Cinto de segurança",
    ],
  },
  {
    title: "Fora do veículo / Porta-malas",
    eyebrow: "Etapa 2 de 4",
    start: 8,
    items: [
      "Triângulo",
      "Macaco",
      "Estepe (estado e calibragem)",
      "Iluminação geral",
    ],
  },
  {
    title: "Compartimento do motor",
    eyebrow: "Etapa 3 de 4",
    start: 12,
    items: [
      "Fluído de freio / Nível / Contaminação",
      "Arrefecimento / Nível / Proporção",
      "Correias e tensores",
      "Velas e cabos",
      "Mangueiras e conexões",
      "Nível do óleo lubrificante",
      "Bateria",
    ],
  },
  {
    title: "Com o veículo elevado",
    eyebrow: "Etapa 4 de 4",
    start: 19,
    items: [
      "Rolamento de roda (folga e ruído)",
      "Folga nas rodas",
      "Amortecedores",
      "Sistema de freio",
      "Coifas homocinética",
      "Buchas",
      "Pivôs",
      "Pneus",
      "Fluído da transmissão / Nível / Estado",
      "Vazamentos em geral",
    ],
  },
]

type ChecklistItem = {
  topic: string
  title: string
  issue: boolean
  note: string
}

type ChecklistRow = {
  id: string
  backendId?: number
  clientId?: number
  vehicleId?: number
  customer: string
  car: string
  plate: string
  date: string
  status: string
  entry?: string
  km?: string
  mechanic?: string
  mechanicCode?: string
  items?: ChecklistItem[]
}

type Vehicle = {
  id: number
  model: string
  plate: string
  year: string
  km: string
  chassi?: string
}

type Client = {
  id: number
  name: string
  phone: string
  email: string
  cpf: string
  since: string
  dataNascimento?: string
  vehicles: Vehicle[]
}

type Mechanic = {
  id: number
  codigo: string
  nome: string
  ativo: number
  cpf: string
  dataNascimento: string
  email: string
  numeroTelefone: string
}

type ServiceRow = {
  id: string
  backendId?: number
  checkInId?: number
  clientId?: number
  vehicleId?: number
  customer: string
  car: string
  plate?: string
  date: string
  value: string
  status: string
}

function nestedRecord(record: ApiRecord, key: string): ApiRecord {
  const value = record[key]
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as ApiRecord
    : {}
}

function firstValue(record: ApiRecord, keys: string[]): unknown {
  for (const key of keys) {
    if (record[key] !== undefined && record[key] !== null) return record[key]
  }
  return undefined
}

function apiString(record: ApiRecord, keys: string[], fallback = ""): string {
  const value = firstValue(record, keys)
  return value === undefined ? fallback : String(value)
}

function apiNumber(record: ApiRecord, keys: string[], fallback = 0): number {
  const value = Number(firstValue(record, keys))
  return Number.isFinite(value) ? value : fallback
}

function displayStatus(value: string, fallback: string): string {
  const statuses: Record<string, string> = {
    PENDENTE: "Aguardando orçamento",
    AGUARDANDO_ORCAMENTO: "Aguardando orçamento",
    EM_INSPECAO: "Em inspeção",
    EM_ANDAMENTO: "Em serviço",
    APROVADO: "Aprovado",
    FINALIZADO: "Concluído",
    CONCLUIDO: "Concluído",
    ENTREGUE: "Concluído",
    CANCELADO: "Cancelado",
  }
  return statuses[value.toUpperCase()] || value || fallback
}

function displayBudgetStatus(value: string): string {
  const statuses: Record<string, string> = {
    PENDENTE: "Aguardando aprovação",
    EM_ANDAMENTO: "Em serviço",
    FINALIZADO: "Concluído",
    ENTREGUE: "Concluído",
    CANCELADO: "Cancelado",
  }
  return statuses[value.toUpperCase()] || value || "Aguardando aprovação"
}

function formatApiDate(value: unknown): string {
  if (!value) return "Data não informada"
  const date = new Date(String(value))
  return Number.isNaN(date.getTime())
    ? String(value)
    : new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(date)
}

function normalizeCpf(value: unknown): string {
  return String(value ?? "").replace(/\D/g, "")
}

function normalizeClients(
  clientRecords: ApiRecord[],
  vehicleRecords: ApiRecord[],
): Client[] {
  const safeVehicles = Array.isArray(vehicleRecords) ? vehicleRecords : []
  // ClienteResponse não traz o id. Quando o cliente possui veículo, o
  // VeiculoResponse embute o Cliente completo e permite recuperar o id real.
  const cpfToClientId = new Map<string, number>()
  for (const vehicle of safeVehicles) {
    const owner = nestedRecord(vehicle, "cliente")
    const cpf = normalizeCpf(apiString(owner, ["cpf"]))
    const ownerId = apiNumber(owner, ["id", "clienteId"])
    if (cpf && ownerId) cpfToClientId.set(cpf, ownerId)
  }

  return (Array.isArray(clientRecords) ? clientRecords : []).map(
    (record, index) => {
    const cpf = apiString(record, ["cpf"], "")
    const cpfKey = normalizeCpf(cpf)
    const id =
      apiNumber(record, ["id", "clienteId"]) ||
      cpfToClientId.get(cpfKey) ||
      index + 1
    const embeddedVehicles = toApiList(
      firstValue(record, ["veiculos", "vehicles"]),
    )
    const relatedVehicles = safeVehicles.filter((vehicle) => {
      const owner = nestedRecord(vehicle, "cliente")
      return (
        apiNumber(vehicle, ["clienteId", "cliente_id"]) === id ||
        apiNumber(owner, ["id", "clienteId"]) === id ||
        (cpfKey !== "" && normalizeCpf(apiString(owner, ["cpf"])) === cpfKey)
      )
    })
    const vehicles = [...embeddedVehicles, ...relatedVehicles]
      .filter(
        (vehicle, vehicleIndex, all) =>
          all.findIndex(
            (item) =>
              apiNumber(item, ["id", "veiculoId"]) ===
              apiNumber(vehicle, ["id", "veiculoId"]),
          ) === vehicleIndex,
      )
      .map((vehicle) => ({
        id: apiNumber(vehicle, ["id", "veiculoId"], Date.now()),
        model: apiString(
          vehicle,
          ["modelo", "model"],
          apiString(vehicle, ["placa", "plate"], "Veículo"),
        ),
        plate: apiString(vehicle, ["placa", "plate"], "Sem placa"),
        year: apiString(vehicle, ["ano", "year"], ""),
        km: apiString(vehicle, ["km", "quilometragem"], "0"),
        chassi: apiString(vehicle, ["chassi"], ""),
      }))
    return {
      id,
      name: apiString(record, ["nome", "name"]) || "Cliente sem nome",
      phone:
        apiString(record, ["numeroTelefone", "telefone", "phone"]) || "",
      email: apiString(record, ["email"]) || "",
      cpf: apiString(record, ["cpf"]) || "",
      dataNascimento:
        apiString(record, ["dataNascimento", "data_nascimento"]) || "",
      since: formatApiDate(
        firstValue(record, ["dataNascimento", "data_nascimento", "createdAt"]),
      ),
      vehicles: Array.isArray(vehicles) ? vehicles : [],
    }
    },
  )
}

function normalizeMechanic(record: MecanicoResponse | ApiRecord): Mechanic {
  const item = record as ApiRecord
  return {
    id: apiNumber(item, ["id", "mecanicoId"]),
    codigo: apiString(item, ["codigo"], ""),
    nome: apiString(item, ["nome"], "Mecânico"),
    ativo: apiNumber(item, ["ativo"], 1),
    cpf: apiString(item, ["cpf"], ""),
    dataNascimento: apiString(item, ["dataNascimento"], ""),
    email: apiString(item, ["email"], ""),
    numeroTelefone: apiString(item, ["numeroTelefone", "telefone"], ""),
  }
}

function normalizeChecklists(records: ApiRecord[]): ChecklistRow[] {
  return records.map((record) => {
    const client = nestedRecord(record, "cliente")
    const vehicle = nestedRecord(record, "veiculo")
    const mechanic = nestedRecord(record, "mecanico")
    const id = apiNumber(record, ["id", "checkInId", "checkinId"])
    return {
      id: `#CHK-${String(id).padStart(4, "0")}`,
      backendId: id,
      clientId: apiNumber(record, ["clienteId"]) || apiNumber(client, ["id"]),
      vehicleId: apiNumber(record, ["veiculoId"]) || apiNumber(vehicle, ["id"]),
      customer: apiString(
        record,
        ["nomeCliente", "clienteNome"],
        apiString(client, ["nome", "name"], "Cliente"),
      ),
      car: apiString(
        record,
        ["modeloVeiculo"],
        `${apiString(vehicle, ["modelo"], "Veículo")} ${apiString(vehicle, [
          "ano",
        ])}`.trim(),
      ),
      plate: apiString(
        record,
        ["placaVeiculo"],
        apiString(vehicle, ["placa"], "Sem placa"),
      ),
      date: formatApiDate(
        firstValue(record, ["dataInspecao", "data", "dataCriacao", "createdAt"]),
      ),
      status: displayStatus(
        apiString(record, ["status"]),
        "Aguardando orçamento",
      ),
      entry: formatApiDate(
        firstValue(record, ["dataInspecao", "data", "dataCriacao", "createdAt"]),
      ),
      km: apiString(record, ["kmVeiculo", "km"], apiString(vehicle, ["km"])),
      mechanic: apiString(mechanic, ["nome"], ""),
      mechanicCode: apiString(mechanic, ["codigo"], ""),
      items: toApiList(firstValue(record, ["itens", "items"])).map((item) => {
        const problem = firstValue(item, ["temProblema", "tem_problema"])
        return {
          topic: apiString(item, ["topico", "topic"], "Outros"),
          title: apiString(item, ["titulo", "title"], "Item"),
          issue: problem === true || problem === "true" || problem === 1,
          note: apiString(item, ["observacao", "descricao"], ""),
        }
      }),
    }
  })
}

type BudgetLookups = {
  clients?: Client[]
  checklists?: ChecklistRow[]
}

function normalizeBudgets(
  records: ApiRecord[],
  lookups: BudgetLookups = {},
): ServiceRow[] {
  return records.map((record) => {
    const embeddedClient = nestedRecord(record, "cliente")
    const embeddedVehicle = nestedRecord(record, "veiculo")
    const id = apiNumber(record, ["id", "orcamentoId"])
    const value = apiNumber(record, ["total", "valorTotal", "precoFinal"])
    const clientId = apiNumber(record, ["clienteId", "cliente_id"])
    const vehicleId = apiNumber(record, ["veiculoId", "veiculo_id"])
    const checkInId = apiNumber(record, ["checkInId", "checkinId", "check_in_id"])
    const client = lookups.clients?.find((item) => item.id === clientId)
    const vehicles = (lookups.clients ?? []).flatMap((item) => item.vehicles)
    const vehicle = vehicles.find((item) => item.id === vehicleId)
    const checklist = lookups.checklists?.find(
      (item) => item.backendId === checkInId,
    )
    const plate = checklist?.plate || vehicle?.plate || ""
    const customer =
      checklist?.customer ||
      client?.name ||
      apiString(
        record,
        ["nomeCliente"],
        apiString(embeddedClient, ["nome"], "Cliente"),
      )
    const model =
      checklist?.car ||
      apiString(record, ["modeloVeiculo"], "") ||
      (vehicle?.model && vehicle.model !== vehicle.plate ? vehicle.model : "") ||
      apiString(embeddedVehicle, ["modelo"], "")
    return {
      id: `#ORC-${String(id).padStart(4, "0")}`,
      backendId: id,
      checkInId: checkInId || undefined,
      clientId: clientId || undefined,
      vehicleId: vehicleId || undefined,
      customer,
      car: model || (plate ? "" : "Veículo"),
      plate,
      date: formatApiDate(
        firstValue(record, ["dataCriacao", "createdAt", "data"]),
      ),
      value: value.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      }),
      status: displayBudgetStatus(apiString(record, ["status"])),
    }
  })
}

// Um check-in que já possui orçamento não deve continuar aparecendo como
// "Aguardando orçamento" nem permitir gerar um segundo orçamento.
function markChecklistsWithBudget(
  checklists: ChecklistRow[],
  budgets: ServiceRow[],
): ChecklistRow[] {
  const budgetedCheckInIds = new Set(
    budgets
      .map((budget) => budget.checkInId)
      .filter((id): id is number => typeof id === "number" && id > 0),
  )
  if (budgetedCheckInIds.size === 0) return checklists
  return checklists.map((checklist) =>
    checklist.backendId && budgetedCheckInIds.has(checklist.backendId)
      ? { ...checklist, status: "Concluído" }
      : checklist,
  )
}

function isOrderStatus(status: string): boolean {
  return ["Em serviço", "Concluído"].includes(status)
}

function toOrderRow(row: ServiceRow): ServiceRow {
  return {
    ...row,
    id: row.id.replace("#ORC-", "#OS-"),
    status:
      row.status === "Aguardando aprovação" ? "Em serviço" : row.status,
  }
}

function Status({ children }: { children: string }) {
  const kind =
    children === "Concluído" || children === "Aprovado"
      ? "success"
      : children === "Em inspeção" || children === "Em serviço"
        ? "info"
        : "warning"
  return (
    <span className={`status status-${kind}`}>
      <span className="status-dot" />
      {children}
    </span>
  )
}

function Institutional({ onAccess }: { onAccess: () => void }) {
  const modules: {
    number: string
    title: string
    description: string
    icon: IconName
  }[] = [
    {
      number: "01",
      title: "Inspeções padronizadas",
      description:
        "Checklists completos para registrar cada detalhe do veículo com segurança.",
      icon: "check",
    },
    {
      number: "02",
      title: "Decisões mais ágeis",
      description:
        "Orçamentos organizados para acompanhar aprovações sem perder o contexto.",
      icon: "money",
    },
    {
      number: "03",
      title: "Execução sob controle",
      description:
        "Ordens de serviço centralizadas, do diagnóstico à entrega das chaves.",
      icon: "clipboard",
    },
  ]

  return (
    <main className="institutional-page">
      <header className="institutional-header">
        <Logo />
        <nav aria-label="Navegação institucional">
          <a href="#operacao">A operação</a>
          <a href="#fluxo">Como funciona</a>
        </nav>
        <Button onClick={onAccess} variant="dark" icon="user">
          Acessar sistema
        </Button>
      </header>

      <section className="institutional-hero">
        <div className="institutional-hero-content">
          <Text className="institutional-kicker">
            TECNOLOGIA PARA QUEM FAZ A OFICINA ACONTECER
          </Text>
          <h1>
            Cada serviço.
            <br />
            <span>Sob controle.</span>
          </h1>
          <p>
            O ambiente de trabalho da Cardoso Mecânica para conectar a equipe,
            organizar a rotina e conduzir cada veículo com excelência.
          </p>
          <Button onClick={onAccess} icon="arrow" className="institutional-cta">
            Entrar na plataforma
          </Button>
          <div className="institutional-access-note">
            <Icon name="check" size={15} />
            Acesso exclusivo para colaboradores autorizados
          </div>
        </div>
        <div className="institutional-hero-index" aria-hidden="true">
          <span>01</span>
          <i />
          <small>GESTÃO DE PONTA A PONTA</small>
        </div>
      </section>

      <section className="institutional-modules" id="operacao">
        <div className="institutional-section-heading">
          <div>
            <Text className="eyebrow">UMA ÚNICA OPERAÇÃO</Text>
            <h2>Da entrada à entrega, todos no mesmo ritmo.</h2>
          </div>
          <p>
            Informação clara para a administração e ferramentas objetivas para
            quem está no dia a dia da oficina.
          </p>
        </div>
        <div className="institutional-module-grid">
          {modules.map((module) => (
            <article className="institutional-module-card" key={module.number}>
              <div className="institutional-module-top">
                <span>{module.number}</span>
                <Icon name={module.icon} size={24} />
              </div>
              <h3>{module.title}</h3>
              <p>{module.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="institutional-flow" id="fluxo">
        <div>
          <Text className="eyebrow">FLUXO CARDOSO</Text>
          <h2>Clareza em cada etapa do serviço.</h2>
        </div>
        <ol>
          <li>
            <span>01</span>
            <strong>Receber e inspecionar</strong>
          </li>
          <li>
            <span>02</span>
            <strong>Orçar e aprovar</strong>
          </li>
          <li>
            <span>03</span>
            <strong>Executar e acompanhar</strong>
          </li>
        </ol>
        <Button onClick={onAccess} variant="secondary" icon="arrow">
          Acessar minha área
        </Button>
      </section>

      <footer className="institutional-footer">
        <Logo light />
        <p>Uso interno · Cardoso Mecânica</p>
        <span>Organização, precisão e confiança.</span>
      </footer>
    </main>
  )
}

function Login({
  onLogin,
  onBack,
  onRegisterAdmin,
  onRegisterMechanic,
}: {
  onLogin: (role: Role) => void
  onBack: () => void
  onRegisterAdmin: () => void
  onRegisterMechanic: () => void
}) {
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget as HTMLFormElement)
    const email = String(form.get("email") || "")
      .trim()
      .toLowerCase()
    const senha = String(form.get("senha") || "")
    setError("")
    setLoading(true)
    try {
      await api.login({ email, senha })
      onLogin(mechanicEmails.includes(email) ? "mechanic" : "admin")
    } catch (loginError) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Não foi possível autenticar.",
      )
    } finally {
      setLoading(false)
    }
  }
  return (
    <main className="login-page">
      <section className="login-visual">
        <div className="visual-shade" />
        <div className="login-brand">
          <Logo light />
        </div>
        <div className="visual-copy">
          <Text className="visual-kicker">{""}</Text>
          <Text className="visual-title">
            Mais agilidade.
            <br />
            Mais confiança.
          </Text>
          <Text as="p">
            A oficina inteira em um só lugar, da entrada do veículo à entrega
            das chaves.
          </Text>
        </div>
        <Text className="visual-location">{""}</Text>
      </section>
      <section className="login-form-panel">
        <div className="login-mobile-logo">
          <Logo />
        </div>
        <form className="login-form" onSubmit={submit}>
          <button type="button" className="login-back" onClick={onBack}>
            <Icon name="chevron" size={15} />
            Voltar ao início
          </button>
          <Text className="eyebrow">ÁREA RESTRITA</Text>
          <Text className="page-title login-title">Bem-vindo de volta</Text>
          <Text as="p" className="muted login-intro">
            Faça o login para acessar a rotina da oficina.
          </Text>
          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="seuemail@exemplo.com"
            defaultValue="aline@cardosomecanica.com.br"
          />
          <Input
            label="Senha"
            name="senha"
            type="password"
            placeholder="••••••••"
            defaultValue="12345678"
          />
          {error && (
            <Text as="p" className="muted small">
              {error}
            </Text>
          )}
          <div className="login-help">
            <label className="remember">
              <input type="checkbox" defaultChecked />
              Lembrar de mim
            </label>
            <button type="button" className="text-link">
              Esqueceu a senha?
            </button>
          </div>
          <Button
            type="submit"
            icon="arrow"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Entrando..." : "Entrar"}
          </Button>
          <div className="register-links">
            <span>Primeiro acesso?</span>
            <button
              type="button"
              className="text-link"
              onClick={onRegisterAdmin}
            >
              Cadastrar administrador
            </button>
            <button
              type="button"
              className="text-link"
              onClick={onRegisterMechanic}
            >
              Cadastrar mecânico
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}

function authErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 400) {
      return "Alguns dados estão inválidos. Confira os campos e tente novamente."
    }
    if (error.status === 401 || error.status === 403) {
      return "Acesso não autorizado. Entre como administrador para realizar este cadastro."
    }
    if (error.status === 409) {
      return "Este cadastro já existe no sistema."
    }
    return `${fallback} (código ${error.status})`
  }
  return fallback
}

function AuthVisualPanel() {
  return (
    <section className="login-visual">
      <div className="visual-shade" />
      <div className="login-brand">
        <Logo light />
      </div>
      <div className="visual-copy">
        <Text className="visual-kicker">{""}</Text>
        <Text className="visual-title">
          Mais agilidade.
          <br />
          Mais confiança.
        </Text>
        <Text as="p">
          A oficina inteira em um só lugar, da entrada do veículo à entrega das
          chaves.
        </Text>
      </div>
      <Text className="visual-location">{""}</Text>
    </section>
  )
}

function RegisterAdmin({ onBack }: { onBack: () => void }) {
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const formElement = event.currentTarget as HTMLFormElement
    const form = new FormData(formElement)
    const email = String(form.get("email") || "")
      .trim()
      .toLowerCase()
    const senha = String(form.get("senha") || "")
    const confirmarSenha = String(form.get("confirmarSenha") || "")

    setError("")
    setSuccess("")

    if (!email) {
      setError("Informe o e-mail do administrador.")
      return
    }
    if (senha.length < 6 || senha.length > 20) {
      setError("A senha deve ter entre 6 e 20 caracteres.")
      return
    }
    if (senha !== confirmarSenha) {
      setError("As senhas informadas não coincidem.")
      return
    }

    setLoading(true)
    try {
      await api.register({ email, senha })
      formElement.reset()
      setSuccess(
        "Administrador cadastrado com sucesso. Agora você já pode entrar no sistema.",
      )
    } catch (registerError) {
      setError(
        authErrorMessage(
          registerError,
          "Não foi possível cadastrar o administrador. Verifique se o e-mail já está em uso.",
        ),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <AuthVisualPanel />
      <section className="login-form-panel">
        <div className="login-mobile-logo">
          <Logo />
        </div>
        <form className="login-form" onSubmit={submit}>
          <button type="button" className="login-back" onClick={onBack}>
            <Icon name="chevron" size={15} />
            Voltar ao login
          </button>
          <Text className="eyebrow">CADASTRO DE ACESSO</Text>
          <Text className="page-title login-title">Novo administrador</Text>
          <Text as="p" className="muted login-intro">
            Crie um acesso com e-mail e senha para a gestão da oficina.
          </Text>
          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="seuemail@exemplo.com"
            autoComplete="email"
            required
          />
          <Input
            label="Senha"
            name="senha"
            type="password"
            placeholder="De 6 a 20 caracteres"
            autoComplete="new-password"
            minLength={6}
            maxLength={20}
            required
          />
          <Input
            label="Confirmar senha"
            name="confirmarSenha"
            type="password"
            placeholder="Repita a senha"
            autoComplete="new-password"
            minLength={6}
            maxLength={20}
            required
          />
          {error && (
            <div className="login-error" role="alert">
              <Icon name="alert" size={17} />
              {error}
            </div>
          )}
          {success && (
            <div className="login-success" role="status">
              <Icon name="check" size={17} />
              {success}
            </div>
          )}
          <Button
            type="submit"
            icon="check"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Cadastrando..." : "Cadastrar administrador"}
          </Button>
        </form>
      </section>
    </main>
  )
}

function RegisterMechanic({ onBack }: { onBack: () => void }) {
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [loading, setLoading] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const formElement = event.currentTarget as HTMLFormElement
    const form = new FormData(formElement)
    const nome = String(form.get("nome") || "").trim()
    const cpf = String(form.get("cpf") || "").replace(/\D/g, "")
    const dataNascimento = String(form.get("dataNascimento") || "")
    const email = String(form.get("email") || "")
      .trim()
      .toLowerCase()
    const numeroTelefone = String(form.get("numeroTelefone") || "").replace(
      /\D/g,
      "",
    )

    setError("")
    setSuccess("")

    if (!nome) {
      setError("Informe o nome completo do mecânico.")
      return
    }
    if (cpf.length !== 11) {
      setError("Informe um CPF válido com 11 dígitos.")
      return
    }
    if (!dataNascimento) {
      setError("Informe a data de nascimento.")
      return
    }
    if (
      Number.isNaN(new Date(`${dataNascimento}T00:00:00`).getTime()) ||
      new Date(`${dataNascimento}T00:00:00`) >= new Date()
    ) {
      setError("A data de nascimento deve ser uma data válida no passado.")
      return
    }
    if (!email) {
      setError("Informe o e-mail do mecânico.")
      return
    }
    if (numeroTelefone.length < 10 || numeroTelefone.length > 11) {
      setError("Informe um telefone válido com DDD (10 ou 11 dígitos).")
      return
    }

    setLoading(true)
    try {
      await api.createMechanic({
        nome,
        ativo: 1,
        cpf,
        dataNascimento,
        email,
        numeroTelefone,
      })
      formElement.reset()
      setSuccess("Mecânico cadastrado com sucesso.")
    } catch (registerError) {
      setError(
        authErrorMessage(
          registerError,
          "Não foi possível cadastrar o mecânico. Verifique se o CPF ou o e-mail já estão cadastrados.",
        ),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <AuthVisualPanel />
      <section className="login-form-panel">
        <div className="login-mobile-logo">
          <Logo />
        </div>
        <form className="login-form" onSubmit={submit}>
          <button type="button" className="login-back" onClick={onBack}>
            <Icon name="chevron" size={15} />
            Voltar ao login
          </button>
          <Text className="eyebrow">CADASTRO DE MECÂNICO</Text>
          <Text className="page-title login-title">Novo mecânico</Text>
          <Text as="p" className="muted login-intro">
            Inclua um profissional na equipe da oficina.
          </Text>
          <Input
            label="Nome completo"
            name="nome"
            placeholder="Nome do mecânico"
            autoComplete="name"
            maxLength={100}
            required
          />
          <Input
            label="CPF"
            name="cpf"
            inputMode="numeric"
            placeholder="000.000.000-00"
            autoComplete="off"
            required
          />
          <Input
            label="Data de nascimento"
            name="dataNascimento"
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            required
          />
          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="seuemail@exemplo.com"
            autoComplete="email"
            required
          />
          <Input
            label="Telefone"
            name="numeroTelefone"
            type="tel"
            inputMode="numeric"
            placeholder="(11) 99999-9999"
            autoComplete="tel"
            required
          />
          {error && (
            <div className="login-error" role="alert">
              <Icon name="alert" size={17} />
              {error}
            </div>
          )}
          {success && (
            <div className="login-success" role="status">
              <Icon name="check" size={17} />
              {success}
            </div>
          )}
          <Button
            type="submit"
            icon="check"
            className="login-submit"
            disabled={loading}
          >
            {loading ? "Cadastrando..." : "Cadastrar mecânico"}
          </Button>
        </form>
      </section>
    </main>
  )
}

function Sidebar({
  screen,
  role,
  open,
  onNavigate,
  onClose,
  onLogout,
}: {
  screen: Screen
  role: Role
  open: boolean
  onNavigate: (s: Screen) => void
  onClose: () => void
  onLogout: () => void
}) {
  const links: { label: string; screen: Screen; icon: IconName }[] =
    role === "admin"
      ? [
          { label: "Visão geral", screen: "home", icon: "home" },
          { label: "Checklists", screen: "checklists", icon: "check" },
          { label: "Clientes", screen: "clients", icon: "users" },
          { label: "Mecânicos", screen: "mechanics", icon: "users" },
          { label: "Orçamentos", screen: "budgets", icon: "money" },
          { label: "Ordens de serviço", screen: "orders", icon: "clipboard" },
          { label: "Meu perfil", screen: "profile", icon: "user" },
        ]
      : [
          { label: "Checklists", screen: "checklists", icon: "clipboard" },
          { label: "Novo checklist", screen: "new-checklist", icon: "plus" },
          { label: "Ordens de serviço", screen: "orders", icon: "eye" },
          { label: "Clientes", screen: "clients", icon: "users" },
          { label: "Meu perfil", screen: "profile", icon: "user" },
        ]
  return (
    <>
      {open && (
        <button
          className="sidebar-overlay"
          aria-label="Fechar menu"
          onClick={onClose}
        />
      )}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-head">
          <Logo light />
          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Fechar menu"
          >
            <Icon name="close" />
          </button>
        </div>
        <nav className="nav-list" aria-label="Navegação principal">
          <Text className="nav-label">MENU PRINCIPAL</Text>
          {links.map((link) => (
            <button
              key={link.screen}
              className={`nav-item ${screen === link.screen ? "active" : ""}`}
              onClick={() => {
                onNavigate(link.screen)
                onClose()
              }}
            >
              <Icon name={link.icon} />
              <span>{link.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="user-card" onClick={() => onNavigate("profile")}>
            <span className="avatar">{role === "admin" ? "AM" : "JM"}</span>
            <span>
              <strong>
                {role === "admin" ? "Aline Longobardi" : "Jorge Mendes"}
              </strong>
              <small>{role === "admin" ? "Administradora" : "Mecânico"}</small>
            </span>
            <Icon name="chevron" size={16} />
          </button>
          <button className="logout" onClick={onLogout}>
            <Icon name="logout" />
            <span>Sair da conta</span>
          </button>
        </div>
      </aside>
    </>
  )
}

function AppHeader({ title, onMenu }: { title: string; onMenu: () => void }) {
  return (
    <header className="app-header">
      <button className="mobile-menu" onClick={onMenu} aria-label="Abrir menu">
        <Icon name="menu" />
      </button>
      <Text className="header-context">{title}</Text>
      <div className="header-actions">
        <button className="notification" aria-label="Notificações">
          <span className="notif-dot" />
          <Icon name="calendar" />
        </button>
        <span className="header-avatar">AM</span>
      </div>
    </header>
  )
}

function Metric({
  icon,
  label,
  value,
  detail,
  tone,
}: {
  icon: IconName
  label: string
  value: string
  detail: string
  tone: string
}) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${tone}`}>
        <Icon name={icon} />
      </div>
      <div>
        <Text className="metric-label">{label}</Text>
        <Text className="metric-value">{value}</Text>
        <Text className="metric-detail">{detail}</Text>
      </div>
    </div>
  )
}

function Home({
  role,
  checklists,
  budgets,
  orders,
  onCreate,
  onChecklists,
  onBudgets,
  onOrders,
}: {
  role: Role
  checklists: ChecklistRow[]
  budgets: ServiceRow[]
  orders: ServiceRow[]
  onCreate: () => void
  onChecklists: () => void
  onBudgets: () => void
  onOrders: () => void
}) {
  const checklistsAwaitingBudget = checklists.filter(
    (checklist) => checklist.status === "Aguardando orçamento",
  )
  const budgetsWaiting = budgets.filter(
    (budget) => budget.status === "Aguardando aprovação",
  )
  const ordersInService = orders.filter(
    (order) => order.status === "Em serviço",
  )
  const ordersCompleted = orders.filter(
    (order) => order.status === "Concluído",
  )
  const ordersCancelled = budgets.filter(
    (budget) => budget.status === "Cancelado",
  )

  const highlights = [
    ...budgets.map((budget) => ({
      key: `budget-${budget.id}`,
      customer: budget.customer,
      car: budget.car,
      plate: budget.plate || "",
      reference: budget.id,
      pending: budget.status === "Aguardando aprovação" ? "Aguardando" : budget.status,
      return: budget.status,
      detail: budget.date,
      action: "Ver orçamento",
      kind: "waiting" as const,
    })),
    ...checklistsAwaitingBudget.map((checklist) => ({
      key: `checklist-${checklist.id}`,
      customer: checklist.customer,
      car: checklist.car,
      plate: checklist.plate,
      reference: checklist.id,
      pending: "Elaborar",
      return: checklist.status,
      detail: checklist.date,
      action: "Elaborar orçamento",
      kind: "create" as const,
    })),
    ...orders.map((order) => ({
      key: `order-${order.id}`,
      customer: order.customer,
      car: order.car,
      plate: order.plate || "",
      reference: order.id,
      pending: order.status,
      return: order.status,
      detail: order.date,
      action: "Ver serviço",
      kind: "order" as const,
    })),
  ].slice(0, 8)

  const inShopCount = orders.filter(
    (order) => order.status !== "Concluído" && order.status !== "Cancelado",
  ).length
  const todayLabel = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date())
  const deliveredToday = ordersCompleted.filter(
    (order) => order.date === todayLabel,
  ).length

  const approvedCount = orders.length
  const partialCount = 0
  const refusedCount = ordersCancelled.length
  const waitingCount = budgetsWaiting.length
  const resultTotal = approvedCount + partialCount + refusedCount + waitingCount
  const percent = (value: number) =>
    resultTotal ? Math.round((value / resultTotal) * 100) : 0
  const barWidth = (value: number) =>
    resultTotal ? `${(value / resultTotal) * 100}%` : "0%"

  const ordersReady = Math.max(0, ordersCompleted.length - deliveredToday)
  const stages: [string, string][] = [
    [String(checklistsAwaitingBudget.length), "Orçamento a elaborar"],
    [String(budgetsWaiting.length), "Aguardando resposta"],
    [String(ordersInService.length), "Em execução"],
    [String(ordersReady), "Pronto para retirada"],
    [String(deliveredToday), "Entregue hoje"],
  ]
  return (
    <div className="page-content dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <Text className="page-title">
            Olá, {role === "admin" ? "Aline" : "Jorge"}!
          </Text>
          <Text as="p" className="muted">
            Veja o que precisa de atenção nos atendimentos.
          </Text>
        </div>
      </div>
      <section className="attention-grid">
        <article className="attention-card red">
          <strong>{checklistsAwaitingBudget.length}</strong>
          <h2>Orçamentos a elaborar</h2>
          <p>Checklist concluído, sem orçamento.</p>
          <button onClick={onChecklists}>Ver checklists →</button>
        </article>
        <article className="attention-card amber">
          <strong>{budgetsWaiting.length}</strong>
          <h2>Aguardando resposta</h2>
          <p>Enviados, sem resposta do cliente.</p>
          <button onClick={onBudgets}>Ver orçamentos →</button>
        </article>
        <article className="attention-card orange">
          <strong>{ordersInService.length}</strong>
          <h2>Serviços em andamento</h2>
          <p>O.S. aprovadas, em execução.</p>
          <button onClick={onOrders}>Ver serviços →</button>
        </article>
      </section>
      <section className="panel dashboard-panel">
        <div className="dashboard-panel-head">
          <Text className="section-title">Atendimentos em destaque</Text>
          <Text className="muted dashboard-helper">
            Retornos combinados para hoje aparecem primeiro; os demais, do mais
            antigo para o mais recente. Inclui pendências de dias anteriores.
          </Text>
        </div>
        <div className="table-scroll">
          <table className="highlight-table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Pendência</th>
                <th>Espera / retorno combinado</th>
                <th>Próxima ação</th>
              </tr>
            </thead>
            <tbody>
              {highlights.map((item) => (
                <tr key={item.key}>
                  <td>
                    <strong>
                      {item.customer}
                      {item.car ? ` · ${item.car}` : ""}
                    </strong>
                    <small>
                      {[item.plate, item.reference].filter(Boolean).join(" · ")}
                    </small>
                  </td>
                  <td>
                    <span
                      className={`pending-pill ${
                        item.kind === "create" ? "create" : ""
                      }`}
                    >
                      {item.pending}
                    </span>
                  </td>
                  <td>
                    <strong className="return-title">{item.return}</strong>
                    {item.detail && <small>{item.detail}</small>}
                  </td>
                  <td>
                    <button
                      className="dashboard-row-action"
                      onClick={
                        item.kind === "create"
                          ? onCreate
                          : item.kind === "order"
                            ? onOrders
                            : onBudgets
                      }
                    >
                      {item.action}
                    </button>
                  </td>
                </tr>
              ))}
              {highlights.length === 0 && (
                <tr>
                  <td colSpan={4} className="dashboard-empty">
                    Nenhum atendimento em destaque no momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel service-stages">
        <div className="dashboard-panel-head">
          <Text className="section-title">Etapas dos serviços</Text>
          <Text className="muted dashboard-helper">
            {inShopCount} {inShopCount === 1 ? "veículo" : "veículos"} na
            oficina agora. Entregues aparecem à parte.
          </Text>
        </div>
        <div className="stage-grid">
          {stages.map(([amount, label], index) => (
            <button
              key={label}
              className={index === 4 ? "delivered" : ""}
              onClick={
                index === 0 ? onChecklists : index === 1 ? onBudgets : onOrders
              }
            >
              <strong>{amount}</strong>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="performance-section">
        <div className="performance-title">
          <Text className="section-title">Desempenho da oficina</Text>
          <button>Últimos 30 dias</button>
        </div>
        <div className="panel performance-card">
          <div className="time-metric">
            <small>Tempo médio para enviar o orçamento</small>
            <strong>—</strong>
            <p>Do checklist concluído ao primeiro envio ao cliente.</p>
          </div>
          <div className="results-metric">
            <small>
              Resultado dos {resultTotal} orçamentos enviados no período
            </small>
            <div className="result-bar" aria-label="Resultados dos orçamentos">
              <span
                className="approved"
                style={{ width: barWidth(approvedCount) }}
              />
              <span
                className="partial"
                style={{ width: barWidth(partialCount) }}
              />
              <span
                className="refused"
                style={{ width: barWidth(refusedCount) }}
              />
              <span
                className="waiting"
                style={{ width: barWidth(waitingCount) }}
              />
            </div>
            <div className="result-legend">
              <span>
                <strong>
                  {approvedCount} · {percent(approvedCount)}%
                </strong>
                Aprovados integralmente
              </span>
              <span>
                <strong>
                  {partialCount} · {percent(partialCount)}%
                </strong>
                Aprovados parcialmente
              </span>
              <span>
                <strong>
                  {refusedCount} · {percent(refusedCount)}%
                </strong>
                Recusados
              </span>
              <span>
                <strong>
                  {waitingCount} · {percent(waitingCount)}%
                </strong>
                Aguardando resposta
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

function ClientForm({
  client,
  onSave,
  onCancel,
}: {
  client?: Client
  onSave: (client: Client) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(client?.name || "")
  const [phone, setPhone] = useState(client?.phone || "")
  const [email, setEmail] = useState(client?.email || "")
  const [cpf, setCpf] = useState(client?.cpf || "")
  const [dataNascimento, setDataNascimento] = useState(
    client?.dataNascimento || "",
  )
  const [model, setModel] = useState(client?.vehicles?.[0]?.model || "")
  const [year, setYear] = useState(client?.vehicles?.[0]?.year || "")
  const [plate, setPlate] = useState(client?.vehicles?.[0]?.plate || "")
  const [chassi, setChassi] = useState(client?.vehicles?.[0]?.chassi || "")
  const [km, setKm] = useState(client?.vehicles?.[0]?.km || "")
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave({
      id: client?.id || Date.now(),
      name,
      phone,
      email,
      cpf,
      dataNascimento,
      since: client?.since || "Hoje",
      vehicles: [
        {
          id: client?.vehicles?.[0]?.id || Date.now(),
          model,
          year,
          plate: plate.toUpperCase(),
          chassi,
          km,
        },
        ...(client?.vehicles?.slice(1) || []),
      ],
    })
  }
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onCancel}>
      <section
        className="client-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <Text className="eyebrow">
              {client ? "EDITAR CADASTRO" : "NOVO CADASTRO"}
            </Text>
            <h2 className="section-title large" id="client-modal-title">
              {client ? "Dados do cliente" : "Adicionar cliente"}
            </h2>
          </div>
          <button
            className="modal-close"
            onClick={onCancel}
            aria-label="Fechar"
          >
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-section">
            <Text className="form-section-label">INFORMAÇÕES PESSOAIS</Text>
            <div className="form-grid two">
              <Input
                label="Nome completo"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
              <Input
                label="CPF"
                value={cpf}
                onChange={(event) => setCpf(event.target.value)}
                required
              />
              <Input
                label="Data de nascimento"
                type="date"
                value={dataNascimento}
                onChange={(event) => setDataNascimento(event.target.value)}
                required
              />
              <Input
                label="Telefone"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
              />
              <Input
                label="E-mail"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>
          <div className="modal-section vehicle-section">
            <Text className="form-section-label">VEÍCULO PRINCIPAL</Text>
            <div className="form-grid vehicle-fields">
              <Input
                label="Modelo"
                value={model}
                onChange={(event) => setModel(event.target.value)}
                required
              />
              <Input
                label="Ano"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                required
              />
              <Input
                label="Placa"
                value={plate}
                onChange={(event) => setPlate(event.target.value)}
                required
              />
              <Input
                label="Chassi"
                value={chassi}
                onChange={(event) => setChassi(event.target.value)}
                required
              />
              <Input
                label="Quilometragem"
                value={km}
                onChange={(event) => setKm(event.target.value)}
                required
              />
            </div>
          </div>
          <div className="modal-actions">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancelar
            </Button>
            <Button type="submit" icon="check">
              {client ? "Salvar alterações" : "Cadastrar cliente"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}

function Clients({
  clients,
  budgets,
  onSave,
}: {
  clients: Client[]
  budgets: ServiceRow[]
  onSave: (client: Client, isNew: boolean) => void
}) {
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<number | null>(clients[0]?.id)
  const [editing, setEditing] = useState<Client | "new" | null>(null)
  const filtered = clients.filter((client) =>
    `${client.name ?? ""} ${client.phone ?? ""} ${client.email ?? ""} ${(
      client.vehicles ?? []
    )
      .map((vehicle) => `${vehicle.model ?? ""} ${vehicle.plate ?? ""}`)
      .join(" ")}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  )
  const selected = clients.find((client) => client.id === selectedId)
  const lastBudget = selected
    ? budgets.find((budget) => budget.customer === selected.name)
    : undefined
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <Text className="eyebrow">RELACIONAMENTO</Text>
          <Text className="page-title">Clientes</Text>
          <Text as="p" className="muted">
            Consulte dados e veículos ou faça um novo cadastro.
          </Text>
        </div>
        <Button icon="plus" onClick={() => setEditing("new")}>
          Novo cliente
        </Button>
      </div>
      <div className="clients-layout">
        <section className="panel client-list-panel">
          <div className="client-list-head">
            <div>
              <Text className="section-title">Todos os clientes</Text>
              <Text className="muted small">
                {clients.length} cadastros ativos
              </Text>
            </div>
            <label className="search-box client-search">
              <Icon name="search" size={18} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nome, placa ou telefone"
                aria-label="Buscar clientes"
              />
            </label>
          </div>
          <div className="client-list">
            {filtered.map((client) => {
              const vehicle = client.vehicles?.[0]
              return (
                <button
                  className={`client-row ${
                    selectedId === client.id ? "active" : ""
                  }`}
                  key={client.id}
                  onClick={() => setSelectedId(client.id)}
                >
                  <span className="client-initials">
                    {(client.name ?? "")
                      .split(" ")
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")}
                  </span>
                  <span className="client-primary">
                    <strong>{client.name ?? ""}</strong>
                    <small>{client.phone ?? ""}</small>
                  </span>
                  <span className="client-vehicle">
                    <strong>
                      {vehicle
                        ? `${vehicle.model ?? ""} ${vehicle.year ?? ""}`.trim() ||
                          "Sem veículo"
                        : "Sem veículo"}
                    </strong>
                    <small>{vehicle?.plate ?? ""}</small>
                  </span>
                  <Icon name="chevron" size={17} />
                </button>
              )
            })}
            {filtered.length === 0 && (
              <div className="client-empty">
                <Icon name="search" />
                <strong>Nenhum cliente encontrado</strong>
                <span>Tente buscar por outro nome ou placa.</span>
              </div>
            )}
          </div>
        </section>
        <aside className="client-detail">
          {selected ? (
            <>
              <div className="client-detail-hero">
                <span className="profile-avatar">
                  {(selected.name ?? "")
                    .split(" ")
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")}
                </span>
                <div>
                  <Text className="section-title large">{selected.name ?? ""}</Text>
                  <Text className="muted small">
                    Cliente desde {selected.since ?? ""}
                  </Text>
                </div>
                <button
                  className="detail-edit"
                  onClick={() => setEditing(selected)}
                >
                  Editar
                </button>
              </div>
              <div className="contact-list">
                <div>
                  <span>
                    <Icon name="phone" size={17} />
                  </span>
                  <div>
                    <small>TELEFONE</small>
                    <strong>{selected.phone ?? ""}</strong>
                  </div>
                </div>
                <div>
                  <span>
                    <Icon name="mail" size={17} />
                  </span>
                  <div>
                    <small>E-MAIL</small>
                    <strong>{selected.email ?? ""}</strong>
                  </div>
                </div>
                <div>
                  <span>
                    <Icon name="user" size={17} />
                  </span>
                  <div>
                    <small>CPF</small>
                    <strong>{selected.cpf ?? ""}</strong>
                  </div>
                </div>
              </div>
              <div className="detail-section">
                <div className="detail-section-head">
                  <div>
                    <Text className="section-title">Veículos</Text>
                    <Text className="muted small">
                      {(selected.vehicles ?? []).length}{" "}
                      {(selected.vehicles ?? []).length === 1
                        ? "veículo cadastrado"
                        : "veículos cadastrados"}
                    </Text>
                  </div>
                  <button
                    className="round-add"
                    aria-label="Editar veículo principal"
                    onClick={() => setEditing(selected)}
                  >
                    <Icon name="car" size={17} />
                  </button>
                </div>
                {(selected.vehicles ?? []).map((vehicle) => (
                  <div className="detail-vehicle-card" key={vehicle.id}>
                    <span className="vehicle-icon">
                      <Icon name="car" />
                    </span>
                    <div>
                      <strong>
                        {vehicle.model ?? ""} {vehicle.year ?? ""}
                      </strong>
                      <small>{vehicle.plate ?? ""}</small>
                    </div>
                    <div>
                      <small>QUILOMETRAGEM</small>
                      <strong>{vehicle.km ?? "0"} km</strong>
                    </div>
                  </div>
                ))}
              </div>
              <div className="detail-section service-history">
                <div className="detail-section-head">
                  <div>
                    <Text className="section-title">Último orçamento</Text>
                    <Text className="muted small">
                      {lastBudget
                        ? `${lastBudget.date} · ${lastBudget.id}`
                        : "Nenhum orçamento registrado"}
                    </Text>
                  </div>
                  {lastBudget && <Status>{lastBudget.status}</Status>}
                </div>
                <Text className="history-copy">
                  {lastBudget
                    ? `${lastBudget.car} · ${lastBudget.value}`
                    : "Os orçamentos deste cliente aparecerão aqui."}
                </Text>
              </div>
            </>
          ) : (
            <div className="client-empty detail">
              <Icon name="users" />
              <strong>Selecione um cliente</strong>
              <span>Os detalhes aparecerão aqui.</span>
            </div>
          )}
        </aside>
      </div>
      {editing && (
        <ClientForm
          client={editing === "new" ? undefined : editing}
          onCancel={() => setEditing(null)}
          onSave={(client) => {
            onSave(client, editing === "new")
            setSelectedId(client.id)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}

function MechanicForm({
  mechanic,
  onSave,
  onCancel,
}: {
  mechanic?: Mechanic
  onSave: (mechanic: Mechanic) => void
  onCancel: () => void
}) {
  const [nome, setNome] = useState(mechanic?.nome || "")
  const [cpf, setCpf] = useState(mechanic?.cpf || "")
  const [dataNascimento, setDataNascimento] = useState(
    mechanic?.dataNascimento || "",
  )
  const [email, setEmail] = useState(mechanic?.email || "")
  const [numeroTelefone, setNumeroTelefone] = useState(
    mechanic?.numeroTelefone || "",
  )
  const [ativo, setAtivo] = useState(String(mechanic?.ativo ?? 1))
  const submit = (event: FormEvent) => {
    event.preventDefault()
    onSave({
      id: mechanic?.id || 0,
      codigo: mechanic?.codigo || "",
      nome,
      ativo: Number(ativo),
      cpf,
      dataNascimento,
      email,
      numeroTelefone,
    })
  }
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onCancel}>
      <section
        className="client-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mechanic-modal-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-head">
          <div>
            <Text className="eyebrow">
              {mechanic ? "EDITAR MECÂNICO" : "NOVO MECÂNICO"}
            </Text>
            <h2 className="section-title large" id="mechanic-modal-title">
              {mechanic ? "Dados do mecânico" : "Adicionar mecânico"}
            </h2>
          </div>
          <button
            className="modal-close"
            onClick={onCancel}
            aria-label="Fechar"
          >
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="modal-section">
            <Text className="form-section-label">INFORMAÇÕES PESSOAIS</Text>
            <div className="form-grid two">
              <Input
                label="Nome completo"
                value={nome}
                onChange={(event) => setNome(event.target.value)}
                required
              />
              <Input
                label="CPF"
                value={cpf}
                onChange={(event) => setCpf(event.target.value)}
                required
              />
              <Input
                label="Data de nascimento"
                type="date"
                value={dataNascimento}
                onChange={(event) => setDataNascimento(event.target.value)}
                required
              />
              <Input
                label="Telefone"
                value={numeroTelefone}
                onChange={(event) => setNumeroTelefone(event.target.value)}
                required
              />
              <Input
                label="E-mail"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <Select
                label="Status"
                value={ativo}
                onChange={(event) => setAtivo(event.target.value)}
              >
                <option value="1">Ativo</option>
                <option value="0">Inativo</option>
              </Select>
            </div>
          </div>
          <div className="modal-actions">
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancelar
            </Button>
            <Button type="submit" icon="check">
              {mechanic ? "Salvar alterações" : "Cadastrar mecânico"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}

function Mechanics({
  mechanics,
  onSave,
}: {
  mechanics: Mechanic[]
  onSave: (mechanic: Mechanic, isNew: boolean) => void
}) {
  const [query, setQuery] = useState("")
  const [editing, setEditing] = useState<Mechanic | "new" | null>(null)
  const [lookupError, setLookupError] = useState("")
  const filtered = mechanics.filter((mechanic) =>
    `${mechanic.codigo} ${mechanic.nome} ${mechanic.cpf} ${mechanic.email}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  )
  const searchByCode = async (code: string) => {
    setLookupError("")
    try {
      const found = await api.findMechanicByCode(code)
      if (found) setQuery(found.codigo)
    } catch {
      setLookupError("Mecânico não encontrado para este código.")
    }
  }
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <Text className="eyebrow">EQUIPE DA OFICINA</Text>
          <Text className="page-title">Mecânicos</Text>
          <Text as="p" className="muted">
            Consulte, cadastre e atualize o quadro de mecânicos.
          </Text>
        </div>
        <Button icon="plus" onClick={() => setEditing("new")}>
          Novo mecânico
        </Button>
      </div>
      <section className="panel orders-panel">
        <div className="orders-toolbar">
          <div className="tabs">
            <button className="active">Todos</button>
          </div>
          <label className="search-box">
            <Icon name="search" size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  if (query.trim()) void searchByCode(query.trim())
                }
              }}
              placeholder="Nome, código ou CPF"
              aria-label="Buscar mecânicos"
            />
          </label>
          <Button
            variant="secondary"
            onClick={() => {
              if (query.trim()) void searchByCode(query.trim())
            }}
          >
            Buscar código
          </Button>
        </div>
        {lookupError && (
          <Text as="p" className="muted small">
            {lookupError}
          </Text>
        )}
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Mecânico</th>
                <th>CPF</th>
                <th>Contato</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((mechanic) => (
                <tr key={mechanic.id || mechanic.codigo}>
                  <td>
                    <strong>{mechanic.codigo || "—"}</strong>
                  </td>
                  <td>
                    <strong>{mechanic.nome}</strong>
                    <small>{mechanic.email}</small>
                  </td>
                  <td>{mechanic.cpf}</td>
                  <td>{mechanic.numeroTelefone}</td>
                  <td>
                    <Status>{mechanic.ativo ? "Ativo" : "Inativo"}</Status>
                  </td>
                  <td>
                    <button
                      className="view-action"
                      onClick={() => setEditing(mechanic)}
                    >
                      <Icon name="eye" size={17} />
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="empty-state">
            Nenhum mecânico encontrado neste filtro.
          </div>
        )}
        <div className="panel-foot">
          <Text className="muted small">
            {filtered.length} de {mechanics.length} mecânicos
          </Text>
        </div>
      </section>
      {editing && (
        <MechanicForm
          mechanic={editing === "new" ? undefined : editing}
          onCancel={() => setEditing(null)}
          onSave={(mechanic) => {
            onSave(mechanic, editing === "new")
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}

type CheckState = Record<number, Record<number, "ok" | "issue" | undefined>>

function Checklist({
  clients,
  mechanicId,
  onDone,
  onCancel,
}: {
  clients: Client[]
  mechanicId: number
  onDone: (payload: ApiRecord) => void
  onCancel: () => void
}) {
  const [step, setStep] = useState(0)
  const [checks, setChecks] = useState<CheckState>({})
  const [notes, setNotes] = useState<Record<number, Record<number, string>>>({})
  const [customItems, setCustomItems] = useState<Record<number, string[]>>({})
  const [showValidation, setShowValidation] = useState(false)
  const [clientId, setClientId] = useState(clients[0]?.id || 0)
  const selectedClient = clients.find((client) => client.id === clientId)
  const [vehicleId, setVehicleId] = useState(
    selectedClient?.vehicles[0]?.id || 0,
  )
  const selectedVehicle =
    selectedClient?.vehicles.find((vehicle) => vehicle.id === vehicleId) ||
    selectedClient?.vehicles[0]
  const section = checklistSections[step]
  const items = [...section.items, ...(customItems[step] || [])]
  const setCheck = (index: number, value: "ok" | "issue") =>
    setChecks((prev) => ({
      ...prev,
      [step]: { ...prev[step], [index]: value },
    }))
  const selected = Object.values(checks[step] || {}).filter(Boolean).length
  const goNext = () => {
    if (selected < items.length) {
      setShowValidation(true)
      return
    }
    setShowValidation(false)
    if (step < 3) {
      setStep(step + 1)
      window.scrollTo({ top: 0, behavior: "smooth" })
    } else {
      // O back-end exige exatamente 28 itens numerados de 1 a 28 (@Size 28..28).
      // Itens adicionados manualmente nao entram no payload para nao ultrapassar 28.
      const itemsByNumber = new Map<
        number,
        { temProblema: boolean; observacao: string }
      >()
      checklistSections.forEach((checklistSection, sectionIndex) => {
        checklistSection.items.forEach((_item, itemIndex) => {
          itemsByNumber.set(checklistSection.start + itemIndex, {
            temProblema: checks[sectionIndex]?.[itemIndex] === "issue",
            observacao: notes[sectionIndex]?.[itemIndex] || "",
          })
        })
      })
      const inspectedItems = Array.from({ length: 28 }, (_value, index) => {
        const numeroItem = index + 1
        const item = itemsByNumber.get(numeroItem)
        return {
          numeroItem,
          temProblema: item?.temProblema ?? false,
          observacao: item?.observacao ?? "",
        }
      })
      onDone({
        nomeCliente: selectedClient?.name || "",
        cpfCliente: selectedClient?.cpf || "",
        modeloVeiculo:
          `${selectedVehicle?.model || ""} ${selectedVehicle?.year || ""}`.trim(),
        placaVeiculo: selectedVehicle?.plate || "",
        kmVeiculo:
          Number(String(selectedVehicle?.km || "").replace(/\D/g, "")) || 0,
        mecanicoId: mechanicId,
        itens: inspectedItems,
      })
    }
  }
  return (
    <div className="page-content narrow-page">
      <div className="checklist-top">
        <div>
          <button
            className="back-link"
            onClick={step ? () => setStep(step - 1) : onCancel}
          >
            ← Voltar
          </button>
          <Text className="eyebrow">NOVO CHECK-IN</Text>
          <Text className="page-title">Checklist do veículo</Text>
          <Text as="p" className="muted">
            Registre o estado do veículo com atenção.
          </Text>
        </div>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar checklist
        </Button>
      </div>
      <div className="stepper" aria-label={`Etapa ${step + 1} de 4`}>
        {checklistSections.map((s, i) => (
          <div
            key={s.title}
            className={`step ${i === step ? "current" : ""} ${
              i < step ? "done" : ""
            }`}
          >
            <span>{i < step ? <Icon name="check" size={15} /> : i + 1}</span>
            <div>
              <strong>
                {["Internos", "Porta-malas", "Motor", "Elevado"][i]}
              </strong>
              <small>
                {i < step
                  ? "Concluído"
                  : i === step
                    ? "Em andamento"
                    : "Pendente"}
              </small>
            </div>
          </div>
        ))}
      </div>
      <section className="vehicle-card">
        <div className="vehicle-card-title">
          <span className="vehicle-icon">
            <Icon name="car" />
          </span>
          <div>
            <Text className="section-title">Identificação do veículo</Text>
            <Text className="muted small">Dados de entrada do serviço</Text>
          </div>
        </div>
        <div className="form-grid five">
          <Select
            label="Nome do cliente"
            value={clientId}
            disabled={step > 0}
            onChange={(event) => {
              const nextId = Number(event.target.value)
              const nextClient = clients.find((client) => client.id === nextId)
              setClientId(nextId)
              setVehicleId(nextClient?.vehicles[0]?.id || 0)
            }}
          >
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </Select>
          <Input
            label="Código do funcionário"
            disabled={step > 0}
          />
          <Select
            label="Modelo"
            value={vehicleId}
            disabled={step > 0}
            onChange={(event) => setVehicleId(Number(event.target.value))}
          >
            {selectedClient?.vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.model} {vehicle.year}
              </option>
            ))}
          </Select>
          <Input label="Placa" value={selectedVehicle?.plate || ""} disabled />
          <Input label="KM" value={selectedVehicle?.km || ""} disabled />
        </div>
      </section>
      <section className="inspection-card">
        <div className="inspection-head">
          <div>
            <Text className="eyebrow">{section.eyebrow}</Text>
            <Text className="section-title large">{section.title}</Text>
          </div>
          <div className="completion">
            <strong>
              {selected}/{section.items.length}
            </strong>
            <span>itens verificados</span>
          </div>
        </div>
        <div className="inspection-list">
          {items.map((item, i) => {
            const value = checks[step]?.[i]
            return (
              <div className="inspection-item" key={item}>
                <div className="item-number">
                  {String(section.start + i).padStart(2, "0")}
                </div>
                <Text className="item-name">{item}</Text>
                <div className="toggle-group">
                  <button
                    className={value === "ok" ? "ok active" : "ok"}
                    onClick={() => {
                      setCheck(i, "ok")
                      setShowValidation(false)
                    }}
                    aria-pressed={value === "ok"}
                    aria-label={`${item}: em boas condições`}
                  >
                    <Icon name="check" size={17} />
                    OK
                  </button>
                  <button
                    className={value === "issue" ? "issue active" : "issue"}
                    onClick={() => {
                      setCheck(i, "issue")
                      setShowValidation(false)
                    }}
                    aria-pressed={value === "issue"}
                    aria-label={`${item}: com avaria`}
                  >
                    <Icon name="close" size={17} />
                    Avaria
                  </button>
                </div>
                <input
                  className="issue-note"
                  placeholder="Observação (opcional)"
                  aria-label={`Observação opcional de ${item}`}
                  value={notes[step]?.[i] || ""}
                  onChange={(event) =>
                    setNotes((previous) => ({
                      ...previous,
                      [step]: {
                        ...previous[step],
                        [i]: event.target.value,
                      },
                    }))
                  }
                />
              </div>
            )
          })}
        </div>
        <button
          className="add-field"
          onClick={() => {
            const name = window.prompt("Nome do novo item de inspeção:")
            if (name?.trim()) {
              setCustomItems((previous) => ({
                ...previous,
                [step]: [...(previous[step] || []), name.trim()],
              }))
            }
          }}
        >
          <Icon name="plus" size={17} /> Adicionar outro item
        </button>
      </section>
      {showValidation && (
        <div className="validation-message" role="alert">
          <Icon name="clipboard" size={18} />
          Verifique todos os itens antes de avançar. Ainda faltam{" "}
          {items.length - selected}.
        </div>
      )}
      <div className="checklist-actions">
        <Text className="muted small">
          Todos os itens da etapa devem ser verificados.
        </Text>
        <div>
          {step > 0 && (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Anterior
            </Button>
          )}
          <Button onClick={goNext} icon={step < 3 ? "arrow" : "check"}>
            {step < 3 ? "Próxima etapa" : "Criar checklist"}
          </Button>
        </div>
      </div>
    </div>
  )
}

const summarySections = ["Internos", "Porta-malas", "Motor", "Elevado"]

function ChecklistSummary({
  row,
  onQuote,
}: {
  row: ChecklistRow
  onQuote?: () => void
}) {
  const items = row.items || []
  const issues = items.filter((item) => item.issue).length
  const ok = items.length - issues
  // Group items into the four inspection steps; unknown topics get their own card.
  const groups = new Map<string, ChecklistItem[]>(
    summarySections.map((name) => [name, []]),
  )
  for (const item of items) {
    const index = checklistSections.findIndex(
      (section) =>
        section.title === item.topic || section.items.includes(item.title),
    )
    const name = index >= 0 ? summarySections[index] : item.topic
    groups.set(name, [...(groups.get(name) || []), item])
  }
  return (
    <div className="checklist-summary">
      <div className="summary-facts">
        <div>
          <small>RESPONSÁVEL</small>
          <strong>{row.mechanic || "Não informado"}</strong>
          {row.mechanicCode && <span>Código {row.mechanicCode}</span>}
        </div>
        <div>
          <small>ENTRADA</small>
          <strong>{row.entry || row.date}</strong>
        </div>
        <div>
          <small>QUILOMETRAGEM</small>
          <strong>{row.km ? `${row.km} km` : "Não informada"}</strong>
        </div>
        <div>
          <small>RESULTADO</small>
          <strong>
            {ok} OK · {issues} {issues === 1 ? "avaria" : "avarias"}
          </strong>
          <span>{items.length} itens verificados</span>
        </div>
      </div>
      {onQuote && (
        <Button icon="money" className="summary-action" onClick={onQuote}>
          Criar orçamento
        </Button>
      )}
      <div className="summary-sections">
        {[...groups.entries()]
          .filter(([, groupItems]) => groupItems.length > 0)
          .map(([name, groupItems]) => {
            const problems = groupItems.filter((item) => item.issue)
            return (
              <div className="summary-section" key={name}>
                <div className="summary-section-head">
                  <strong>{name}</strong>
                  <span>{groupItems.length} itens</span>
                </div>
                {problems.length ? (
                  <ul>
                    {problems.map((item) => (
                      <li key={item.title}>
                        <span className="summary-mark issue">
                          <Icon name="close" size={12} />
                        </span>
                        <div>
                          <strong>{item.title}</strong>
                          {item.note && <p>{item.note}</p>}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="summary-ok">
                    <span className="summary-mark ok">
                      <Icon name="check" size={12} />
                    </span>
                    Tudo OK
                  </p>
                )}
              </div>
            )
          })}
        {items.length === 0 && (
          <p className="summary-empty">
            Nenhum item de inspeção registrado neste checklist.
          </p>
        )}
      </div>
    </div>
  )
}

function ChecklistsScreen({
  checklists,
  onNew,
  onQuote,
}: {
  checklists: ChecklistRow[]
  onNew: () => void
  onQuote?: (checklistId: string) => void
}) {
  const [tab, setTab] = useState("Todos")
  const [query, setQuery] = useState("")
  const [openId, setOpenId] = useState<string | null>(checklists[0]?.id ?? null)
  const rows = checklists.filter(
    (checklist) =>
      (tab === "Todos" || checklist.status === tab) &&
      `${checklist.id} ${checklist.customer} ${checklist.car} ${checklist.plate}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  )
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <Text className="eyebrow">INSPEÇÕES DE VEÍCULOS</Text>
          <Text className="page-title">Checklists</Text>
          <Text as="p" className="muted">
            Consulte inspeções e gere orçamentos a partir das avarias.
          </Text>
        </div>
        <Button icon="plus" onClick={onNew}>
          Novo checklist
        </Button>
      </div>
      <section className="panel orders-panel">
        <div className="orders-toolbar">
          <div className="tabs">
            {["Todos", "Em inspeção", "Aguardando orçamento", "Concluído"].map(
              (item) => (
                <button
                  className={tab === item ? "active" : ""}
                  onClick={() => setTab(item)}
                  key={item}
                >
                  {item}
                </button>
              ),
            )}
          </div>
          <label className="search-box">
            <Icon name="search" size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar cliente, placa..."
              aria-label="Buscar checklist"
            />
          </label>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Checklist</th>
                <th>Cliente / Veículo</th>
                <th>Avarias</th>
                <th>Status</th>
                <th aria-label="Expandir" />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const open = openId === row.id
                const items = row.items || []
                const issues = items.filter((item) => item.issue).length
                const toggle = () => setOpenId(open ? null : row.id)
                return (
                  <Fragment key={row.id}>
                    <tr
                      className={`checklist-row ${open ? "open" : ""}`}
                      onClick={toggle}
                    >
                      <td>
                        <strong className="checklist-code">{row.id}</strong>
                        <small>{row.date}</small>
                      </td>
                      <td>
                        <strong>{row.customer}</strong>
                        <div className="checklist-vehicle">
                          <span className="plate">{row.plate}</span>
                          <small>
                            {row.car}
                            {row.km ? ` · ${row.km} km` : ""}
                          </small>
                        </div>
                      </td>
                      <td>
                        {items.length === 0 ? (
                          <small>Sem itens</small>
                        ) : issues > 0 ? (
                          <span className="damage-count">
                            <Icon name="alert" size={16} />
                            {issues} {issues === 1 ? "avaria" : "avarias"}
                          </span>
                        ) : (
                          <span className="damage-count none">
                            <Icon name="check" size={16} />
                            Sem avarias
                          </span>
                        )}
                      </td>
                      <td>
                        <Status>{row.status}</Status>
                      </td>
                      <td className="expand-cell">
                        <button
                          className={`expand-button ${open ? "open" : ""}`}
                          aria-expanded={open}
                          aria-label={`${
                            open ? "Ocultar" : "Ver"
                          } resumo de ${row.id}`}
                          onClick={(event) => {
                            event.stopPropagation()
                            toggle()
                          }}
                        >
                          <Icon name="chevron" size={17} />
                        </button>
                      </td>
                    </tr>
                    {open && (
                      <tr className="checklist-detail-row">
                        <td colSpan={5}>
                          <ChecklistSummary
                            row={row}
                            onQuote={
                              onQuote && row.status === "Aguardando orçamento"
                                ? () => onQuote(row.id)
                                : undefined
                            }
                          />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
            </tbody>
          </table>
        </div>
        {rows.length === 0 && (
          <div className="empty-state">
            Nenhum checklist encontrado neste filtro.
          </div>
        )}
        <div className="panel-foot">
          <Text className="muted small">
            {rows.length} de {checklists.length} checklists
          </Text>
          <div className="pagination">
            <button aria-label="Página anterior">‹</button>
            <button className="active">1</button>
            <button aria-label="Próxima página">›</button>
          </div>
        </div>
      </section>
    </div>
  )
}

function Budgets({
  rows,
  onNew,
  onApprove,
  onDownloadImage,
  onSendWhatsapp,
}: {
  rows: ServiceRow[]
  onNew: () => void
  onApprove: (row: ServiceRow) => void
  onDownloadImage: (row: ServiceRow) => void
  onSendWhatsapp: (row: ServiceRow) => void
}) {
  const [tab, setTab] = useState("Todos")
  const [query, setQuery] = useState("")
  const filtered = rows.filter(
    (budget) =>
      (tab === "Todos" || budget.status === tab) &&
      `${budget.id} ${budget.customer} ${budget.car}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  )
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <Text className="eyebrow">GESTÃO COMERCIAL</Text>
          <Text className="page-title">Orçamentos</Text>
          <Text as="p" className="muted">
            Crie propostas e acompanhe a resposta dos clientes.
          </Text>
        </div>
        <Button icon="plus" onClick={onNew}>
          Novo orçamento
        </Button>
      </div>
      <div className="workflow-note">
        <span>
          <Icon name="money" size={18} />
        </span>
        <div>
          <strong>O orçamento vem antes da ordem de serviço</strong>
          <small>
            A O.S. só é criada depois que a aprovação do cliente é registrada.
          </small>
        </div>
      </div>
      <section className="panel orders-panel">
        <div className="orders-toolbar">
          <div className="tabs">
            {[
              "Todos",
              "Aguardando aprovação",
              "Em serviço",
              "Concluído",
              "Cancelado",
            ].map((status) => (
                <button
                  className={tab === status ? "active" : ""}
                  onClick={() => setTab(status)}
                  key={status}
                >
                  {status}
                </button>
              ),
            )}
          </div>
          <label className="search-box">
            <Icon name="search" size={18} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar orçamento..."
              aria-label="Buscar orçamento"
            />
          </label>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Orçamento</th>
                <th>Cliente / Veículo</th>
                <th>Enviado em</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.id}</strong>
                  </td>
                  <td>
                    <strong>{row.customer}</strong>
                    <small>
                      {[row.car, row.plate].filter(Boolean).join(" · ")}
                    </small>
                  </td>
                  <td>{row.date}</td>
                  <td>
                    <strong>{row.value}</strong>
                  </td>
                  <td>
                    <Status>{row.status}</Status>
                  </td>
                  <td>
                    {row.status === "Aguardando aprovação" && (
                      <button
                        className="approve-action"
                        onClick={() => onApprove(row)}
                      >
                        <Icon name="check" size={16} />
                        Registrar aprovação
                      </button>
                    )}
                    <button
                      className="view-action"
                      onClick={() => onDownloadImage(row)}
                    >
                      <Icon name="eye" size={17} />
                      Ver imagem
                    </button>
                    <button
                      className="view-action"
                      onClick={() => onSendWhatsapp(row)}
                    >
                      <Icon name="phone" size={17} />
                      WhatsApp
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="empty-state">
            Nenhum orçamento encontrado neste filtro.
          </div>
        )}
        <div className="panel-foot">
          <Text className="muted small">
            {filtered.length} orçamentos encontrados
          </Text>
          <div className="pagination">
            <button>‹</button>
            <button className="active">1</button>
            <button>›</button>
          </div>
        </div>
      </section>
    </div>
  )
}

function Orders({
  rows,
  onDownloadImage,
  onSendWhatsapp,
}: {
  rows: ServiceRow[]
  onDownloadImage: (row: ServiceRow) => void
  onSendWhatsapp: (row: ServiceRow) => void
}) {
  const [tab, setTab] = useState("Todas")
  const [query, setQuery] = useState("")
  const filtered = rows.filter(
    (o) =>
      (tab === "Todas" || o.status === tab) &&
      `${o.id} ${o.customer} ${o.car}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  )
  return (
    <div className="page-content">
      <div className="welcome-row">
        <div>
          <Text className="eyebrow">GESTÃO DE SERVIÇOS</Text>
          <Text className="page-title">Histórico de O.S.</Text>
          <Text as="p" className="muted">
            Consulte e acompanhe todas as ordens de serviço.
          </Text>
        </div>
      </div>
      <section className="panel orders-panel">
        <div className="orders-toolbar">
          <div className="tabs">
            {["Todas", "Em serviço", "Concluído", "Cancelado"].map((x) => (
              <button
                className={tab === x ? "active" : ""}
                onClick={() => setTab(x)}
                key={x}
              >
                {x}
              </button>
            ))}
          </div>
          <label className="search-box">
            <Icon name="search" size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar ordem..."
              aria-label="Buscar ordem"
            />
          </label>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Ordem</th>
                <th>Cliente / Veículo</th>
                <th>Entrada</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.id}</strong>
                  </td>
                  <td>
                    <strong>{row.customer}</strong>
                    <small>
                      {[row.car, row.plate].filter(Boolean).join(" · ")}
                    </small>
                  </td>
                  <td>{row.date}</td>
                  <td>
                    <strong>{row.value}</strong>
                  </td>
                  <td>
                    <Status>{row.status}</Status>
                  </td>
                  <td>
                    <button
                      className="view-action"
                      onClick={() => onDownloadImage(row)}
                    >
                      <Icon name="eye" size={17} />
                      Ver imagem
                    </button>
                    <button
                      className="view-action"
                      onClick={() => onSendWhatsapp(row)}
                    >
                      <Icon name="phone" size={17} />
                      WhatsApp
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="empty-state">
            Nenhuma ordem encontrada neste filtro.
          </div>
        )}
        <div className="panel-foot">
          <Text className="muted small">
            {filtered.length} ordens encontradas
          </Text>
          <div className="pagination">
            <button>‹</button>
            <button className="active">1</button>
            <button>2</button>
            <button>3</button>
            <button>›</button>
          </div>
        </div>
      </section>
    </div>
  )
}

function Quote({
  checklistId,
  checklists,
  clients,
  onDone,
  onCancel,
}: {
  checklistId: string
  checklists: ChecklistRow[]
  clients: Client[]
  onDone: (payload: ApiRecord) => void
  onCancel: () => void
}) {
  const quoteChecklists = checklists.filter(
    (checklist) => checklist.status === "Aguardando orçamento",
  )
  const [selectedChecklistId, setSelectedChecklistId] = useState(checklistId)
  const emptyChecklist: ChecklistRow = {
    id: "",
    customer: "",
    car: "",
    plate: "",
    date: "",
    status: "",
  }
  const selectedChecklist =
    quoteChecklists.find((checklist) => checklist.id === selectedChecklistId) ||
    quoteChecklists[0] ||
    checklists[0] ||
    emptyChecklist
  const selectedClient = clients.find(
    (client) =>
      client.id === selectedChecklist.clientId ||
      client.name === selectedChecklist.customer,
  )
  const [services, setServices] = useState<
    {
      description: string
      qty: number
      partValue: number
      laborValue: number
    }[]
  >([])
  const partsTotal = useMemo(
    () =>
      services.reduce(
        (sum, service) => sum + service.qty * service.partValue,
        0,
      ),
    [services],
  )
  const laborTotal = useMemo(
    () => services.reduce((sum, service) => sum + service.laborValue, 0),
    [services],
  )
  const total = useMemo(() => partsTotal + laborTotal, [partsTotal, laborTotal])
  const updateService = (
    i: number,
    key: "description" | "qty" | "partValue" | "laborValue",
    value: string,
  ) =>
    setServices((prev) =>
      prev.map((s, index) =>
        index === i
          ? { ...s, [key]: key === "description" ? value : Number(value) }
          : s,
      ),
    )
  return (
    <div className="page-content narrow-page">
      <div className="checklist-top">
        <div>
          <button className="back-link" onClick={onCancel}>
            ← Voltar para orçamentos
          </button>
          <Text className="eyebrow">NOVO ORÇAMENTO</Text>
          <Text className="page-title">Novo orçamento</Text>
          <Text as="p" className="muted">
            Desenvolva o orçamento dos serviços aqui.
          </Text>
        </div>
        <div className="quote-id">
          <span>ORÇAMENTO</span>
          <strong>—</strong>
        </div>
      </div>
      <div className="quote-layout">
        <div className="quote-main">
          <section className="form-section">
            <div className="section-number">01</div>
            <div className="section-body">
              <Text className="section-title">Informações do serviço</Text>
              <Text className="muted small section-help">
                Vincule o checklist e informe as datas previstas.
              </Text>
              <div className="form-grid three">
                <Select
                  label="Checklist"
                  value={selectedChecklistId}
                  onChange={(event) =>
                    setSelectedChecklistId(event.target.value)
                  }
                >
                  {quoteChecklists.map((checklist) => (
                    <option key={checklist.id} value={checklist.id}>
                      {checklist.id} — {checklist.customer}
                    </option>
                  ))}
                </Select>
                <Input label="Data de entrada" type="date" />
                <Input label="Previsão de saída" type="date" />
              </div>
            </div>
          </section>
          <section className="form-section">
            <div className="section-number">02</div>
            <div className="section-body">
              <Text className="section-title">Cliente e veículo</Text>
              <Text className="muted small section-help">
                Dados preenchidos a partir do checklist.
              </Text>
              <div className="form-grid two">
                <Input
                  label="Cliente"
                  value={selectedChecklist.customer}
                  readOnly
                />
                <Input
                  label="Telefone"
                  value={selectedClient?.phone || "Não informado"}
                  readOnly
                />
                <Input label="Veículo" value={selectedChecklist.car} readOnly />
                <Input label="Placa" value={selectedChecklist.plate} readOnly />
              </div>
              <TextArea
                label="Relato do cliente"
                rows={3}
              />
            </div>
          </section>
          <section className="form-section">
            <div className="section-number">03</div>
            <div className="section-body">
              <Text className="section-title">Serviços e peças</Text>
              <Text className="muted small section-help">
                Informe separadamente os valores de peças e mão de obra.
              </Text>
              <div className="service-list">
                <div className="service-labels">
                  <span>Descrição</span>
                  <span>Qtd.</span>
                  <span>Valor da peça</span>
                  <span>Mão de obra</span>
                  <span>Total</span>
                  <span />
                </div>
                {services.map((service, i) => (
                  <div className="service-row" key={i}>
                    <input
                      value={service.description}
                      onChange={(e) =>
                        updateService(i, "description", e.target.value)
                      }
                      aria-label="Descrição do serviço"
                    />
                    <input
                      type="number"
                      value={service.qty}
                      onChange={(e) => updateService(i, "qty", e.target.value)}
                      aria-label="Quantidade"
                    />
                    <div className="currency-input">
                      <span>R$</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={service.partValue}
                        onChange={(e) =>
                          updateService(i, "partValue", e.target.value)
                        }
                        aria-label="Valor da peça"
                      />
                    </div>
                    <div className="currency-input">
                      <span>R$</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={service.laborValue}
                        onChange={(e) =>
                          updateService(i, "laborValue", e.target.value)
                        }
                        aria-label="Valor da mão de obra"
                      />
                    </div>
                    <strong>
                      {(
                        service.qty * service.partValue +
                        service.laborValue
                      ).toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      })}
                    </strong>
                    <button
                      aria-label="Remover item"
                      onClick={() =>
                        setServices((prev) =>
                          prev.filter((_, index) => index !== i),
                        )
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <button
                className="add-field"
                onClick={() =>
                  setServices((prev) => [
                    ...prev,
                    {
                      description: "",
                      qty: 1,
                      partValue: 0,
                      laborValue: 0,
                    },
                  ])
                }
              >
                <Icon name="plus" size={17} /> Adicionar serviço ou peça
              </button>
            </div>
          </section>
        </div>
        <aside className="summary-card">
          <Text className="eyebrow">RESUMO DO ORÇAMENTO</Text>
          <div className="summary-customer">
            <span className="avatar large">
              {selectedChecklist.customer
                .split(" ")
                .slice(0, 2)
                .map((part) => part[0])
                .join("")}
            </span>
            <div>
              <strong>{selectedChecklist.customer}</strong>
              <small>
                {selectedChecklist.car} · {selectedChecklist.plate}
              </small>
            </div>
          </div>
          <div className="summary-lines">
            <div>
              <span>Total em peças</span>
              <strong>
                {partsTotal.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </strong>
            </div>
            <div>
              <span>Total em mão de obra</span>
              <strong>
                {laborTotal.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </strong>
            </div>
          </div>
          <div className="summary-total">
            <span>Total</span>
            <strong>
              {total.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </strong>
          </div>
          <Button
            onClick={() =>
              onDone({
                checkInId:
                  selectedChecklist.backendId ||
                  Number(selectedChecklist.id.replace(/\D/g, "")),
                clienteId: selectedClient?.id || 0,
                veiculoId:
                  selectedChecklist.vehicleId ||
                  selectedClient?.vehicles.find(
                    (vehicle) => vehicle.plate === selectedChecklist.plate,
                  )?.id ||
                  0,
                itens: services.map((service) => {
                  const quantidade = Math.max(1, Number(service.qty) || 1)
                  const precoUnitario =
                    service.partValue + service.laborValue / quantidade
                  return {
                    descricao: service.description,
                    quantidade,
                    precoUnitario: Number(precoUnitario.toFixed(2)),
                  }
                }),
              })
            }
            icon="check"
            className="full"
          >
            Salvar e enviar
          </Button>
          <Button variant="secondary" onClick={onCancel} className="full">
            Salvar rascunho
          </Button>
          <Text className="summary-note">
            O cliente receberá o orçamento para aprovação.
          </Text>
        </aside>
      </div>
    </div>
  )
}

function Profile({ role }: { role: Role }) {
  const [saved, setSaved] = useState(false)
  return (
    <div className="page-content narrow-page">
      <div className="welcome-row">
        <div>
          <Text className="eyebrow">MINHA CONTA</Text>
          <Text className="page-title">Meu perfil</Text>
          <Text as="p" className="muted">
            Mantenha seus dados pessoais sempre atualizados.
          </Text>
        </div>
      </div>
      <section className="profile-card">
        <div className="profile-hero">
          <span className="profile-avatar">
            {role === "admin" ? "AM" : "JM"}
          </span>
          <div>
            <Text className="section-title large">
              {role === "admin" ? "Aline Mendes" : "Jorge Mendes"}
            </Text>
            <Text className="muted">
              {role === "admin" ? "Administradora" : "Mecânico / Proprietário"}{" "}
              · Ativo desde 2022
            </Text>
          </div>
          <button className="change-photo">Alterar foto</button>
        </div>
        <div className="profile-form">
          <Text className="section-title">Informações pessoais</Text>
          <div className="form-grid two">
            <Input
              label="Código"
              defaultValue={role === "admin" ? "ADM-008" : "MEC-042"}
              disabled
            />
            <Input
              label="Nome completo"
              defaultValue={role === "admin" ? "Aline Mendes" : "Jorge Mendes"}
            />
            <Input
              label="E-mail"
              type="email"
              defaultValue={
                role === "admin"
                  ? "aline@cardosomecanica.com.br"
                  : "jorge@cardosomecanica.com.br"
              }
            />
            <Input label="CPF" defaultValue="***.482.***-**" />
            <Input
              label="Data de nascimento"
              type="date"
              defaultValue={role === "admin" ? "1989-04-12" : "1977-08-23"}
            />
            <Input label="Telefone" defaultValue="(11) 98765-4321" />
          </div>
          <div className="profile-actions">
            {saved && (
              <span className="saved-message">
                <Icon name="check" size={16} />
                Alterações salvas
              </span>
            )}
            <Button
              onClick={() => {
                setSaved(true)
                setTimeout(() => setSaved(false), 2500)
              }}
            >
              Salvar alterações
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}

function Toast({ children }: { children: string }) {
  const warning = /não|indisponível|mantido localmente|não respondeu/i.test(
    children,
  )
  return (
    <div className={`toast ${warning ? "toast-warning" : ""}`}>
      <span>
        <Icon name={warning ? "close" : "check"} size={18} />
      </span>
      <div>
        <strong>{warning ? "Atenção" : "Pronto!"}</strong>
        <small>{children}</small>
      </div>
    </div>
  )
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("institutional")
  const [role, setRole] = useState<Role>("admin")
  const [authed, setAuthed] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState("")
  const [clients, setClients] = useState<Client[]>([])
  const [mechanics, setMechanics] = useState<Mechanic[]>([])
  const [checklistRows, setChecklistRows] = useState<ChecklistRow[]>([])
  const [budgetRows, setBudgetRows] = useState<ServiceRow[]>([])
  const [orderRows, setOrderRows] = useState<ServiceRow[]>([])
  const [mechanicId, setMechanicId] = useState(0)
  const [quoteChecklistId, setQuoteChecklistId] = useState("")
  const [quoteReturn, setQuoteReturn] = useState<Screen>("budgets")

  useEffect(() => {
    if (!authed) return
    setClients([])
    setMechanics([])
    setChecklistRows([])
    setBudgetRows([])
    setOrderRows([])
    setMechanicId(0)
    let active = true
    Promise.allSettled([
      api.listClients(),
      api.listVehicles(),
      api.listCheckins(),
      api.listBudgets(),
      api.listMechanics(),
    ]).then(
      ([
        clientsResult,
        vehiclesResult,
        checkinsResult,
        budgetsResult,
        mechanicsResult,
      ]) => {
        if (!active) return

        const clientRecords =
          clientsResult.status === "fulfilled"
            ? toApiList(clientsResult.value)
            : []
        const vehicleRecords =
          vehiclesResult.status === "fulfilled"
            ? toApiList(vehiclesResult.value)
            : []
        const checkinRecords =
          checkinsResult.status === "fulfilled"
            ? toApiList(checkinsResult.value)
            : []
        const budgetRecords =
          budgetsResult.status === "fulfilled"
            ? toApiList(budgetsResult.value)
            : []
        const mechanicRecords =
          mechanicsResult.status === "fulfilled"
            ? toApiList(mechanicsResult.value)
            : []

        const normalizedClients =
          clientsResult.status === "fulfilled"
            ? normalizeClients(clientRecords, vehicleRecords)
            : []
        const normalizedChecklists =
          checkinsResult.status === "fulfilled"
            ? normalizeChecklists(checkinRecords)
            : []
        const normalizedBudgets =
          budgetsResult.status === "fulfilled"
            ? normalizeBudgets(budgetRecords, {
                clients: normalizedClients,
                checklists: normalizedChecklists,
              })
            : []

        if (clientsResult.status === "fulfilled") {
          setClients(normalizedClients)
        }
        if (budgetsResult.status === "fulfilled") {
          setBudgetRows(
            normalizedBudgets.filter((budget) => !isOrderStatus(budget.status)),
          )
          setOrderRows(
            normalizedBudgets
              .filter((budget) => isOrderStatus(budget.status))
              .map(toOrderRow),
          )
        }
        if (checkinsResult.status === "fulfilled") {
          setChecklistRows(
            markChecklistsWithBudget(
              normalizedChecklists,
              normalizedBudgets,
            ),
          )
        }
        if (mechanicsResult.status === "fulfilled") {
          const normalizedMechanics = mechanicRecords.map(normalizeMechanic)
          setMechanics(normalizedMechanics)
          setMechanicId(normalizedMechanics[0]?.id || 0)
        }
      },
    )

    return () => {
      active = false
    }
  }, [authed])
  const login = (nextRole: Role) => {
    setRole(nextRole)
    setAuthed(true)
    // Mechanics have no dashboard; their start page is the checklist list.
    setScreen(nextRole === "mechanic" ? "checklists" : "home")
  }
  const logout = () => {
    void api.logout().finally(() => {
      setAuthed(false)
      setRole("admin")
      setScreen("institutional")
    })
  }
  const notify = (message: string, next: Screen) => {
    setToast(message)
    setScreen(next)
    setTimeout(() => setToast(""), 3500)
  }
  const downloadBudgetImage = (row: ServiceRow) => {
    if (!row.backendId) {
      setToast("Orçamento ainda não sincronizado com a API.")
      setTimeout(() => setToast(""), 3500)
      return
    }
    void api
      .getBudgetImage(row.backendId)
      .then((blob) => {
        const url = URL.createObjectURL(blob)
        window.open(url, "_blank")
        setTimeout(() => URL.revokeObjectURL(url), 60000)
        setToast("Imagem do orçamento gerada.")
        setTimeout(() => setToast(""), 3500)
      })
      .catch(() => {
        setToast("Não foi possível gerar a imagem do orçamento.")
        setTimeout(() => setToast(""), 4000)
      })
  }
  const sendBudgetWhatsapp = (row: ServiceRow) => {
    if (!row.backendId) {
      setToast("Orçamento ainda não sincronizado com a API.")
      setTimeout(() => setToast(""), 3500)
      return
    }
    void api
      .sendBudgetToWhatsapp(row.backendId)
      .then(() => {
        setToast("Orçamento enviado pelo WhatsApp.")
        setTimeout(() => setToast(""), 3500)
      })
      .catch(() => {
        setToast("Não foi possível enviar o orçamento pelo WhatsApp.")
        setTimeout(() => setToast(""), 4000)
      })
  }
  if (screen === "institutional") {
    return <Institutional onAccess={() => setScreen("login")} />
  }
  if (screen === "register-admin") {
    return <RegisterAdmin onBack={() => setScreen("login")} />
  }
  if (screen === "register-mechanic") {
    return <RegisterMechanic onBack={() => setScreen("login")} />
  }
  if (screen === "login") {
    return (
      <Login
        onLogin={login}
        onBack={() => setScreen("institutional")}
        onRegisterAdmin={() => setScreen("register-admin")}
        onRegisterMechanic={() => setScreen("register-mechanic")}
      />
    )
  }
  if (!authed) {
    return <Institutional onAccess={() => setScreen("login")} />
  }
  const headerTitle =
    screen === "home"
      ? "Visão geral"
      : screen === "checklists"
        ? "Checklists"
        : screen === "new-checklist"
          ? "Novo checklist"
          : screen === "orders"
            ? "Ordens de serviço"
            : screen === "budgets"
              ? "Orçamentos"
              : screen === "clients"
                ? "Clientes"
                : screen === "mechanics"
                  ? "Mecânicos"
                  : screen === "quote"
                    ? "Novo orçamento"
                    : "Meu perfil"
  return (
    <div className="app-shell">
      <Sidebar
        screen={screen}
        role={role}
        open={menuOpen}
        onNavigate={(nextScreen) => {
          if (nextScreen === "quote") setQuoteReturn("budgets")
          setScreen(nextScreen)
        }}
        onClose={() => setMenuOpen(false)}
        onLogout={logout}
      />
      <div className="app-main">
        {screen !== "home" && (
          <AppHeader title={headerTitle} onMenu={() => setMenuOpen(true)} />
        )}
        {screen === "home" && (
          <button
            className="mobile-menu dashboard-mobile-menu"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menu"
          >
            <Icon name="menu" />
          </button>
        )}
        <main>
          {screen === "home" && (
            <Home
              role={role}
              checklists={checklistRows}
              budgets={budgetRows}
              orders={orderRows}
              onCreate={() => {
                if (role === "admin") {
                  setQuoteReturn("budgets")
                  setScreen("quote")
                } else {
                  setScreen("new-checklist")
                }
              }}
              onChecklists={() => setScreen("checklists")}
              onBudgets={() => setScreen("budgets")}
              onOrders={() => setScreen("orders")}
            />
          )}
          {screen === "checklists" && (
            <ChecklistsScreen
              checklists={checklistRows}
              onNew={() => setScreen("new-checklist")}
              onQuote={
                role === "admin"
                  ? (checklistId) => {
                      setQuoteChecklistId(checklistId)
                      setQuoteReturn("checklists")
                      setScreen("quote")
                    }
                  : undefined
              }
            />
          )}
          {screen === "new-checklist" && (
            <Checklist
              clients={clients}
              mechanicId={mechanicId}
              onCancel={() => setScreen("checklists")}
              onDone={(payload) => {
                void api
                  .createCheckin(payload)
                  .then((created) => {
                    if (created) {
                      setChecklistRows((current) => [
                        ...normalizeChecklists([created]),
                        ...current,
                      ])
                    }
                    notify(
                      "Checklist salvo. O orçamento já pode ser elaborado.",
                      "checklists",
                    )
                  })
                  .catch(() => {
                    setToast(
                      "Não foi possível salvar o checklist em http://localhost:8080.",
                    )
                    setTimeout(() => setToast(""), 4000)
                  })
              }}
            />
          )}
          {screen === "clients" && (
            <Clients
              clients={clients}
              budgets={budgetRows}
              onSave={(client, isNew) => {
                setClients((current) => {
                  const exists = current.some((item) => item.id === client.id)
                  return exists
                    ? current.map((item) =>
                        item.id === client.id ? client : item,
                      )
                    : [client, ...current]
                })
                setToast("Cadastro do cliente atualizado.")
                setTimeout(() => setToast(""), 3500)
                const clientPayload = {
                  nome: client.name,
                  cpf: client.cpf,
                  dataNascimento: client.dataNascimento || "",
                  email: client.email,
                  numeroTelefone: Number(client.phone.replace(/\D/g, "")),
                }
                void (async () => {
                  try {
                    const savedClient = isNew
                      ? await api.createClient(clientPayload)
                      : await api.updateClient(client.id, clientPayload)

                    let resolvedClientId = savedClient
                      ? apiNumber(savedClient as unknown as ApiRecord, [
                          "id",
                          "clienteId",
                        ])
                      : 0
                    if (isNew && !resolvedClientId) {
                      const vehicleList = toApiList(await api.listVehicles())
                      const match = vehicleList.find(
                        (vehicle) =>
                          apiString(nestedRecord(vehicle, "cliente"), [
                            "cpf",
                          ]) === client.cpf,
                      )
                      if (match) {
                        resolvedClientId = apiNumber(
                          nestedRecord(match, "cliente"),
                          ["id"],
                        )
                      }
                    }
                    const targetClientId =
                      (!isNew ? client.id : 0) || resolvedClientId

                    const vehicle = client.vehicles[0]
                    if (vehicle && targetClientId > 0) {
                      const vehiclePayload = {
                        placa: vehicle.plate,
                        chassi: vehicle.chassi || vehicle.plate,
                        km: Number(vehicle.km.replace(/\D/g, "")) || 0,
                        clienteId: targetClientId,
                      }
                      if (isNew || !vehicle.id || vehicle.id > 1000000000) {
                        await api.createVehicle(vehiclePayload)
                      } else {
                        await api.updateVehicle(vehicle.id, vehiclePayload)
                      }
                    } else if (vehicle) {
                      setToast(
                        "Cliente salvo, mas o ID não foi retornado pela API; o veículo não pôde ser vinculado.",
                      )
                      setTimeout(() => setToast(""), 5000)
                    }

                    const [freshClients, freshVehicles] = await Promise.all([
                      api.listClients(),
                      api.listVehicles(),
                    ])
                    const normalized = normalizeClients(
                      toApiList(freshClients),
                      toApiList(freshVehicles),
                    )
                    if (normalized.length) setClients(normalized)
                  } catch {
                    setToast(
                      "Cadastro mantido localmente; a API não respondeu.",
                    )
                    setTimeout(() => setToast(""), 4000)
                  }
                })()
              }}
            />
          )}
          {screen === "mechanics" && (
            <Mechanics
              mechanics={mechanics}
              onSave={(mechanic, isNew) => {
                const payload = {
                  nome: mechanic.nome,
                  ativo: mechanic.ativo,
                  cpf: mechanic.cpf,
                  dataNascimento: mechanic.dataNascimento,
                  email: mechanic.email,
                  numeroTelefone: mechanic.numeroTelefone.replace(/\D/g, ""),
                }
                void (async () => {
                  try {
                    if (isNew) {
                      await api.createMechanic(payload)
                    } else {
                      await api.updateMechanic(mechanic.id, payload)
                    }
                    const freshMechanics = await api.listMechanics()
                    const normalized = toApiList(freshMechanics).map(
                      normalizeMechanic,
                    )
                    setMechanics(normalized)
                    if (normalized[0]) setMechanicId(normalized[0].id)
                    setToast("Mecânico salvo com sucesso.")
                    setTimeout(() => setToast(""), 3500)
                  } catch {
                    setToast("Não foi possível salvar o mecânico.")
                    setTimeout(() => setToast(""), 4000)
                  }
                })()
              }}
            />
          )}
          {screen === "orders" && (
            <Orders
              rows={orderRows}
              onDownloadImage={downloadBudgetImage}
              onSendWhatsapp={sendBudgetWhatsapp}
            />
          )}
          {screen === "budgets" && role === "admin" && (
            <Budgets
              rows={budgetRows}
              onNew={() => {
                setQuoteReturn("budgets")
                setScreen("quote")
              }}
              onDownloadImage={downloadBudgetImage}
              onSendWhatsapp={sendBudgetWhatsapp}
              onApprove={(budget) => {
                const approve = () => {
                  const approvedOrder = toOrderRow({
                    ...budget,
                    status: "Em serviço",
                  })
                  setBudgetRows((current) =>
                    current.filter((item) => item.id !== budget.id),
                  )
                  setOrderRows((current) => [
                    approvedOrder,
                    ...current.filter((item) => item.id !== approvedOrder.id),
                  ])
                  notify(
                    "Orçamento aprovado e convertido em ordem de serviço.",
                    "orders",
                  )
                }
                if (!budget.backendId) {
                  approve()
                  return
                }
                void api
                  .updateBudgetStatus(budget.backendId, "EM_ANDAMENTO")
                  .then(approve)
                  .catch(() => {
                    setToast(
                      "Não foi possível registrar a aprovação do orçamento.",
                    )
                    setTimeout(() => setToast(""), 4000)
                  })
              }}
            />
          )}
          {screen === "quote" && (
            <Quote
              checklistId={quoteChecklistId}
              checklists={checklistRows}
              clients={clients}
              onCancel={() => setScreen(quoteReturn)}
              onDone={(payload) => {
                void api
                  .createBudget(payload)
                  .then((created) => {
                    if (created) {
                      const createdBudget = normalizeBudgets([created], {
                        clients,
                        checklists: checklistRows,
                      })[0]
                      if (createdBudget) {
                        setBudgetRows((current) => [
                          createdBudget,
                          ...current,
                        ])
                        if (createdBudget.checkInId) {
                          setChecklistRows((current) =>
                            markChecklistsWithBudget(current, [createdBudget]),
                          )
                        }
                      }
                    }
                    notify(
                      "Orçamento salvo e enviado para aprovação.",
                      "budgets",
                    )
                  })
                  .catch(() => {
                    setToast(
                      "Não foi possível salvar o orçamento em http://localhost:8080.",
                    )
                    setTimeout(() => setToast(""), 4000)
                  })
              }}
            />
          )}
          {screen === "profile" && <Profile role={role} />}
        </main>
      </div>
      {toast && <Toast>{toast}</Toast>}
    </div>
  )
}
