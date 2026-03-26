import type { Contract, ContractAlert, AlertRule, ContractStatus } from "./types"

const ALERT_RULES: AlertRule[] = [
  { status: "medicao", daysFromPrevious: 5, isBusinessDays: true }, // 5 dias úteis após cadastro
  { status: "revisao", daysFromPrevious: 7, isBusinessDays: true }, // 7 dias úteis após cadastro
  { status: "assinatura", daysFromPrevious: 3, isBusinessDays: true, previousStatus: "revisao" }, // 3 dias úteis após revisão
  { status: "compra", daysFromPrevious: 5, isBusinessDays: true, previousStatus: "revisao" }, // 5 dias úteis após revisão
  { status: "comprados", daysFromPrevious: 25, isBusinessDays: false, previousStatus: "compra" }, // 25 dias corridos após compra
  { status: "entrega", daysFromPrevious: 50, isBusinessDays: true, previousStatus: "assinatura" }, // 50 dias úteis após assinatura
  { status: "montagem", daysFromPrevious: 10, isBusinessDays: true, previousStatus: "entrega" }, // 10 dias úteis após entrega
]

const EARLY_WARNING_DAYS = {
  medicao: 3, // 3 dias úteis antes para medição
  default: 10, // 10 dias úteis antes para outros status
  compra: 0, // Sem alerta antecipado para enviados para compra
}

function addBusinessDays(date: Date, days: number): Date {
  const result = new Date(date)
  let addedDays = 0

  while (addedDays < days) {
    result.setDate(result.getDate() + 1)
    // Skip weekends (Saturday = 6, Sunday = 0)
    if (result.getDay() !== 0 && result.getDay() !== 6) {
      addedDays++
    }
  }

  return result
}

function addCalendarDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

function subtractBusinessDays(date: Date, days: number): Date {
  const result = new Date(date)
  let subtractedDays = 0

  while (subtractedDays < days) {
    result.setDate(result.getDate() - 1)
    // Skip weekends (Saturday = 6, Sunday = 0)
    if (result.getDay() !== 0 && result.getDay() !== 6) {
      subtractedDays++
    }
  }

  return result
}

export function calculateDueDate(contract: Contract, targetStatus: ContractStatus): Date | null {
  const rule = ALERT_RULES.find((r) => r.status === targetStatus)
  if (!rule) return null

  let baseDate: Date

  if (rule.previousStatus && contract.statusDates?.[rule.previousStatus]) {
    // Calculate from previous status date (when it was filled in control)
    baseDate = new Date(contract.statusDates[rule.previousStatus])
  } else if (targetStatus === "medicao" && contract.statusDates?.["medicao"]) {
    // For medição, use the date when it was filled in control, not contract creation
    baseDate = new Date(contract.statusDates["medicao"])
  } else if (targetStatus === "revisao" && contract.statusDates?.["revisao"]) {
    // For revisão, use the date when it was filled in control, not contract creation
    baseDate = new Date(contract.statusDates["revisao"])
  } else {
    // If no control date is set, return null (no deadline until control date is filled)
    return null
  }

  if (rule.isBusinessDays) {
    return addBusinessDays(baseDate, rule.daysFromPrevious)
  } else {
    return addCalendarDays(baseDate, rule.daysFromPrevious)
  }
}

export function calculateDeadlineForStatus(status: ContractStatus, contract: Contract): Date | null {
  return calculateDueDate(contract, status)
}

function getDaysDifference(date1: Date, date2: Date): number {
  const diffTime = date1.getTime() - date2.getTime()
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

function getAlertPriority(daysOverdue: number): "low" | "medium" | "high" | "critical" {
  if (daysOverdue >= 7) return "critical"
  if (daysOverdue >= 3) return "high"
  if (daysOverdue >= 0) return "medium"
  if (daysOverdue >= -3) return "low"
  return "low"
}

export function getContractAlerts(contracts: Contract[]): ContractAlert[] {
  const alerts: ContractAlert[] = []
  const today = new Date()

  contracts.forEach((contract) => {
    // Skip finalized contracts
    if (contract.contractStatus === "finalizado") return

    // Only generate alerts if control dates have been filled
    if (!contract.statusDates || Object.keys(contract.statusDates).length === 0) return

    // Find the next expected status based on filled control dates
    const currentStatusIndex = ALERT_RULES.findIndex((rule) => rule.status === contract.contractStatus)
    const nextRule = ALERT_RULES[currentStatusIndex + 1]

    if (nextRule) {
      const dueDate = calculateDueDate(contract, nextRule.status)
      if (dueDate) {
        const daysOverdue = getDaysDifference(today, dueDate)

        const earlyWarningDays =
          EARLY_WARNING_DAYS[nextRule.status as keyof typeof EARLY_WARNING_DAYS] || EARLY_WARNING_DAYS.default
        const warningThreshold = -earlyWarningDays

        // Show alerts for overdue or within early warning period
        if (daysOverdue >= warningThreshold) {
          alerts.push({
            contractId: contract.id,
            contractNumber: contract.number,
            clientName: contract.clientName,
            status: nextRule.status,
            dueDate: dueDate.toISOString().split("T")[0],
            daysOverdue,
            priority: getAlertPriority(daysOverdue),
          })
        }
      }
    }
  })

  // Sort by priority and days overdue
  return alerts.sort((a, b) => {
    const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 }
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[b.priority] - priorityOrder[a.priority]
    }
    return b.daysOverdue - a.daysOverdue
  })
}

export function updateContractStatus(contract: Contract, newStatus: ContractStatus): Contract {
  const updatedContract = { ...contract }
  updatedContract.contractStatus = newStatus
  updatedContract.updatedAt = new Date().toISOString()

  // Initialize statusDates if not exists
  if (!updatedContract.statusDates) {
    updatedContract.statusDates = {}
  }

  // Record the date when this status was reached
  updatedContract.statusDates[newStatus] = new Date().toISOString()

  return updatedContract
}

export { addBusinessDays }
