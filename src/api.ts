export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api"

const TOKEN_STORAGE_KEY = "authToken"

export type ApiRecord = Record<string, unknown>

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null
  return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string): void {
  if (typeof window === "undefined") return
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearStoredToken(): void {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(TOKEN_STORAGE_KEY)
}

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  const token = getStoredToken()
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(init?.body ? { "Content-Type": "application/json" } : {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      ...headers,
      ...(init?.headers as Record<string, string> | undefined),
    },
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new ApiError(
      response.status,
      detail || `A API respondeu com o status ${response.status}.`,
    )
  }

  if (response.status === 204) return null
  return (await response.json()) as T
}

export async function getBudgetImage(id: number): Promise<Blob> {
  const token = getStoredToken()
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_BASE_URL}/orcamentos/${id}/imagem`, {
    credentials: "include",
    headers,
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new ApiError(
      response.status,
      detail || `A API respondeu com o status ${response.status}.`,
    )
  }

  return response.blob()
}

export function toApiList(value: unknown): ApiRecord[] {
  if (Array.isArray(value)) return value as ApiRecord[]
  if (value && typeof value === "object") {
    const record = value as ApiRecord
    for (const key of ["content", "data", "items", "itens"]) {
      if (Array.isArray(record[key])) return record[key] as ApiRecord[]
    }
  }
  return []
}

// =============================================================================
// DTOs — espelham exatamente o back-end (com.nexus.DTO / LoginJWT.dto)
// =============================================================================

export type StatusOrcamento =
  | "PENDENTE"
  | "EM_ANDAMENTO"
  | "FINALIZADO"
  | "ENTREGUE"
  | "CANCELADO"

export interface ClienteRequest {
  nome: string
  cpf: string
  dataNascimento: string
  email: string
  numeroTelefone: number
}

export interface ClienteResponse {
  nome: string
  cpf: string
  dataNascimento: string
  email: string
  numeroTelefone: number
}

export interface Cliente {
  id: number
  nome: string
  cpf: string
  dataNascimento: string
  email: string
  numeroTelefone: number
}

export interface VeiculoRequest {
  placa: string
  chassi: string
  km: number
  clienteId: number
}

export interface VeiculoResponse {
  id: number
  placa: string
  chassi: string
  km: number
  cliente: Cliente
}

export interface MecanicoRequest {
  nome: string
  ativo: number
  cpf: string
  dataNascimento: string
  email: string
  numeroTelefone: number
}

export interface MecanicoResponse {
  id: number
  codigo: string
  nome: string
  ativo: number
  cpf: string
  dataNascimento: string
  email: string
  numeroTelefone: number
}

export interface ItemCheckInRequest {
  numeroItem: number
  temProblema: boolean
  observacao?: string | null
}

export interface ItemCheckInResponse {
  id: number
  numeroItem: number
  temProblema: boolean
  observacao?: string | null
}

export interface CheckInRequest {
  nomeCliente: string
  cpfCliente: string
  placaVeiculo: string
  modeloVeiculo: string
  kmVeiculo: number
  mecanicoId: number
  itens: ItemCheckInRequest[]
}

export interface CheckInResponse {
  id: number
  nomeCliente: string
  cpfCliente: string
  placaVeiculo: string
  modeloVeiculo: string
  kmVeiculo: number
  dataInspecao: string
  mecanicoId: number
  itens: ItemCheckInResponse[]
}

export interface ItemOrcamentoRequest {
  descricao: string
  quantidade: number
  precoUnitario: number
  itemCheckInId?: number | null
}

export interface ItemOrcamentoResponse {
  id: number
  descricao: string
  quantidade: number
  precoUnitario: number
  precoFinal: number
  itemCheckInId?: number | null
}

export interface OrcamentoRequest {
  checkInId: number
  clienteId: number
  veiculoId: number
  itens: ItemOrcamentoRequest[]
}

export interface OrcamentoResponse {
  id: number
  checkInId: number
  clienteId: number
  veiculoId: number
  status: StatusOrcamento
  dataCriacao: string
  total: number
  itens: ItemOrcamentoResponse[]
}

export interface StatusOrcamentoRequest {
  status: StatusOrcamento
}

export interface UsuarioCriacaoRequest {
  email: string
  senha: string
}

export interface UsuarioLoginRequest {
  email: string
  senha: string
}

export interface UsuarioToken {
  userId: number
  email: string
  token: string
}

export interface UsuarioListar {
  id: number
  email: string
}

// =============================================================================
// Autenticação — POST /auth/login guarda o token e o envia como Bearer
// =============================================================================

async function login(credentials: UsuarioLoginRequest): Promise<UsuarioToken> {
  const result = await request<UsuarioToken>("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  })

  if (!result) {
    throw new ApiError(500, "Resposta de autenticação vazia.")
  }

  setStoredToken(result.token)
  return result
}

async function register(body: UsuarioCriacaoRequest): Promise<void> {
  await request<void>("/auth", {
    method: "POST",
    body: JSON.stringify(body),
  })
}

async function logout(): Promise<void> {
  try {
    await request<void>("/auth/logout", { method: "POST" })
  } finally {
    clearStoredToken()
  }
}

// =============================================================================
// Recursos — assinaturas compatíveis com App.tsx + variantes tipadas
// =============================================================================

async function createClient(body: ClienteRequest): Promise<ClienteResponse | null>
async function createClient(body: ApiRecord): Promise<ApiRecord | null>
async function createClient(body: unknown): Promise<unknown> {
  return request("/clientes", { method: "POST", body: JSON.stringify(body) })
}

async function updateClient(
  id: number,
  body: ClienteRequest,
): Promise<ClienteResponse | null>
async function updateClient(id: number, body: ApiRecord): Promise<ApiRecord | null>
async function updateClient(id: number, body: unknown): Promise<unknown> {
  return request(`/clientes/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  })
}

async function createVehicle(body: VeiculoRequest): Promise<VeiculoResponse | null>
async function createVehicle(body: ApiRecord): Promise<ApiRecord | null>
async function createVehicle(body: unknown): Promise<unknown> {
  return request("/veiculos", { method: "POST", body: JSON.stringify(body) })
}

async function updateVehicle(
  id: number,
  body: VeiculoRequest,
): Promise<VeiculoResponse | null>
async function updateVehicle(id: number, body: ApiRecord): Promise<ApiRecord | null>
async function updateVehicle(id: number, body: unknown): Promise<unknown> {
  return request(`/veiculos/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  })
}

async function createCheckin(body: CheckInRequest): Promise<CheckInResponse | null>
async function createCheckin(body: ApiRecord): Promise<ApiRecord | null>
async function createCheckin(body: unknown): Promise<unknown> {
  return request("/checkins", { method: "POST", body: JSON.stringify(body) })
}

async function updateCheckin(
  id: number,
  body: CheckInRequest,
): Promise<CheckInResponse | null>
async function updateCheckin(id: number, body: ApiRecord): Promise<ApiRecord | null>
async function updateCheckin(id: number, body: unknown): Promise<unknown> {
  return request(`/checkins/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  })
}

async function createBudget(body: OrcamentoRequest): Promise<OrcamentoResponse | null>
async function createBudget(body: ApiRecord): Promise<ApiRecord | null>
async function createBudget(body: unknown): Promise<unknown> {
  return request("/orcamentos", { method: "POST", body: JSON.stringify(body) })
}

async function updateBudget(
  id: number,
  body: OrcamentoRequest,
): Promise<OrcamentoResponse | null>
async function updateBudget(id: number, body: ApiRecord): Promise<ApiRecord | null>
async function updateBudget(id: number, body: unknown): Promise<unknown> {
  return request(`/orcamentos/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  })
}

async function updateBudgetStatus(
  id: number,
  status: StatusOrcamento,
): Promise<OrcamentoResponse | null>
async function updateBudgetStatus(
  id: number,
  status: string,
): Promise<ApiRecord | null>
async function updateBudgetStatus(id: number, status: string): Promise<unknown> {
  return request(`/orcamentos/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  })
}

export const api = {
  // Auth
  login,
  register,
  logout,
  listUsers: () => request<UsuarioListar[]>("/auth"),

  // Clientes
  listClients: () => request<ClienteResponse[]>("/clientes"),
  getClient: (id: number) => request<ClienteResponse>(`/clientes/${id}`),
  createClient,
  updateClient,
  deleteClient: (id: number) =>
    request<void>(`/clientes/${id}`, { method: "DELETE" }),

  // Veículos
  listVehicles: () => request<VeiculoResponse[]>("/veiculos"),
  getVehicle: (id: number) => request<VeiculoResponse>(`/veiculos/${id}`),
  createVehicle,
  updateVehicle,

  // Mecânicos
  listMechanics: () => request<MecanicoResponse[]>("/mecanico"),
  getMechanic: (id: number) => request<MecanicoResponse>(`/mecanico/${id}`),
  findMechanicByCode: (code: string) =>
    request<MecanicoResponse>(`/mecanico/buscar/${encodeURIComponent(code)}`),
  createMechanic: (body: MecanicoRequest) =>
    request<MecanicoResponse>("/mecanico", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  updateMechanic: (id: number, body: MecanicoRequest) =>
    request<MecanicoResponse>(`/mecanico/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  deleteMechanic: (id: number) =>
    request<void>(`/mecanico/${id}`, { method: "DELETE" }),

  // Check-ins
  listCheckins: () => request<CheckInResponse[]>("/checkins"),
  getCheckin: (id: number) => request<CheckInResponse>(`/checkins/${id}`),
  createCheckin,
  updateCheckin,
  deleteCheckin: (id: number) =>
    request<void>(`/checkins/${id}`, { method: "DELETE" }),

  // Orçamentos
  listBudgets: () => request<OrcamentoResponse[]>("/orcamentos"),
  getBudget: (id: number) => request<OrcamentoResponse>(`/orcamentos/${id}`),
  createBudget,
  updateBudget,
  updateBudgetStatus,
  getBudgetImageUrl: (id: number) => `${API_BASE_URL}/orcamentos/${id}/imagem`,
  getBudgetImage,
  sendBudgetToWhatsapp: (id: number) =>
    request<Record<string, unknown>>(`/orcamentos/${id}/enviar-whatsapp`, {
      method: "POST",
    }),
}
