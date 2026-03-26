export interface ContractItem {
  id: string
  code?: string
  name: string
  description?: string
  quantity: number
  unitValue: number
  totalValue: number
}

export interface Contract {
  id: string
  number: string
  clientName: string
  clientCpfCnpj: string
  clientEmail?: string
  clientPhone: string
  clientPhone2?: string
  clientCep: string
  clientAddress: string
  clientCity: string
  contractDate: string
  contractType: "residencial" | "comercial" | "corporativo" | "imediata" | "futura"
  contractValue: number
  contractInstallments: number
  contractStatus: ContractStatus
  contractOrigin?: "porta" | "captacao" | "indicacao" | "ja-cliente"
  contractCaptador?: string // Added captador field for when origin is captacao
  contractDescription?: string
  contractNotes?: string
  hasBrindes?: boolean
  brindesDescription?: string
  items: ContractItem[]
  paymentMethods?: PaymentMethod[]
  statusDates?: {
    medicao?: string
    revisao?: string
    assinatura?: string
    compra?: string
    comprados?: string
    entrega?: string
    montagem?: string
    finalizado?: string
  }
  createdAt: string
  updatedAt: string
}

export type ContractStatus =
  | "medicao"
  | "revisao"
  | "assinatura"
  | "compra"
  | "comprados"
  | "entrega"
  | "montagem"
  | "finalizado"

export interface ContractStats {
  total: number
  medicao: number
  revisao: number
  assinatura: number
  compra: number
  comprados: number
  entrega: number
  montagem: number
  finalizado: number
}

export interface PaymentMethod {
  id: string
  type: string
  value: string
  installments?: number
}

export interface ContractAlert {
  contractId: string
  contractNumber: string
  clientName: string
  status: ContractStatus
  dueDate: string
  daysOverdue: number
  priority: "low" | "medium" | "high" | "critical"
}

export interface AlertRule {
  status: ContractStatus
  daysFromPrevious: number
  isBusinessDays: boolean
  previousStatus?: ContractStatus
}
