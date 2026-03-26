import type { Contract, ContractStats, ContractStatus } from "./types"
import { getCurrentUser } from "./auth"
import { updateContractStatus as updateContractStatusFromAlert } from "./alert-system"

const STORAGE_KEY = "rinnovare_contracts"

export class ContractStorage {
  private static getUserStorageKey(): string {
    const user = getCurrentUser()
    return user ? `${STORAGE_KEY}_${user.id}` : STORAGE_KEY
  }

  static getContractsForUser(): Contract[] {
    if (typeof window === "undefined") return []

    const currentUser = getCurrentUser()
    if (!currentUser) return []

    try {
      // RONALDO sees his own contracts + NAYARA's + VITOR's
      if (currentUser.name === "RONALDO") {
        const ronaldoContracts = this.getContractsFromStorage("RONALDO")
        const nayaraContracts = this.getContractsFromStorage("NAYARA")
        const vitorContracts = this.getContractsFromStorage("VITOR")
        return [...ronaldoContracts, ...nayaraContracts, ...vitorContracts]
      }

      // GABRIEL sees his own contracts + LEONARDO's + RAMIRO's + VALDECIR's
      if (currentUser.name === "GABRIEL") {
        const gabrielContracts = this.getContractsFromStorage("GABRIEL")
        const leonardoContracts = this.getContractsFromStorage("LEONARDO")
        const ramiroContracts = this.getContractsFromStorage("RAMIRO")
        const valdecirContracts = this.getContractsFromStorage("VALDECIR")
        return [...gabrielContracts, ...leonardoContracts, ...ramiroContracts, ...valdecirContracts]
      }

      // Limited access users see only their own contracts
      if (
        currentUser.name === "NAYARA" ||
        currentUser.name === "VITOR" ||
        currentUser.name === "LEONARDO" ||
        currentUser.name === "RAMIRO" ||
        currentUser.name === "VALDECIR"
      ) {
        return this.getContractsFromStorage(currentUser.name)
      }

      // All other users see their own contracts
      return ContractStorage.getContracts()
    } catch (error) {
      console.error("[v0] Error loading contracts for user:", error)
      return []
    }
  }

  private static getContractsFromStorage(userName: string): Contract[] {
    try {
      const userStorageKey = `${STORAGE_KEY}_${userName.toLowerCase()}`
      const stored = localStorage.getItem(userStorageKey)
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error(`[v0] Error loading contracts for ${userName}:`, error)
      return []
    }
  }

  static getContracts(): Contract[] {
    if (typeof window === "undefined") return []

    try {
      const stored = localStorage.getItem(ContractStorage.getUserStorageKey())
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error("[v0] Error loading contracts:", error)
      return []
    }
  }

  static saveContract(contract: Contract): void {
    try {
      if (!contract.id || !contract.clientName || !contract.number) {
        throw new Error("Invalid contract data - missing required fields")
      }

      const contracts = this.getContracts()
      const existingIndex = contracts.findIndex((c) => c.id === contract.id)

      if (existingIndex >= 0) {
        contracts[existingIndex] = { ...contract, updatedAt: new Date().toISOString() }
      } else {
        contracts.push(contract)
      }

      localStorage.setItem(ContractStorage.getUserStorageKey(), JSON.stringify(contracts))
      console.log("[v0] Contract saved successfully:", contract.number)
    } catch (error) {
      console.error("[v0] Error saving contract:", error)
      throw error
    }
  }

  static deleteContract(id: string): void {
    try {
      const contracts = this.getContracts()
      const filteredContracts = contracts.filter((c) => c.id !== id)
      localStorage.setItem(ContractStorage.getUserStorageKey(), JSON.stringify(filteredContracts))
      console.log("[v0] Contract deleted successfully:", id)
    } catch (error) {
      console.error("[v0] Error deleting contract:", error)
    }
  }

  static getContract(id: string): Contract | null {
    try {
      return this.getContracts().find((c) => c.id === id) || null
    } catch (error) {
      console.error("[v0] Error getting contract:", error)
      return null
    }
  }

  static getStats(): ContractStats {
    try {
      const contracts = this.getContracts()

      return contracts.reduce(
        (stats, contract) => {
          stats.total++
          switch (contract.contractStatus) {
            case "medicao":
              stats.medicao++
              break
            case "revisao":
              stats.revisao++
              break
            case "assinatura":
              stats.assinatura++
              break
            case "compra":
              stats.compra++
              break
            case "comprados":
              stats.comprados++
              break
            case "entrega":
              stats.entrega++
              break
            case "montagem":
              stats.montagem++
              break
            case "finalizado":
              stats.finalizado++
              break
          }
          return stats
        },
        {
          total: 0,
          medicao: 0,
          revisao: 0,
          assinatura: 0,
          compra: 0,
          comprados: 0,
          entrega: 0,
          montagem: 0,
          finalizado: 0,
        },
      )
    } catch (error) {
      console.error("[v0] Error calculating stats:", error)
      return {
        total: 0,
        medicao: 0,
        revisao: 0,
        assinatura: 0,
        compra: 0,
        comprados: 0,
        entrega: 0,
        montagem: 0,
        finalizado: 0,
      }
    }
  }

  static generateContractNumber(): string {
    try {
      const contracts = this.getContracts()
      const lastNumber =
        contracts.length > 0 ? Math.max(...contracts.map((c) => Number.parseInt(c.number) || 0)) : 399999
      return (lastNumber + 1).toString()
    } catch (error) {
      console.error("[v0] Error generating contract number:", error)
      return "400000"
    }
  }

  static updateContractStatus(contractId: string, newStatus: ContractStatus): void {
    try {
      const contracts = this.getContracts()
      const contractIndex = contracts.findIndex((c) => c.id === contractId)

      if (contractIndex >= 0) {
        const updatedContract = updateContractStatusFromAlert(contracts[contractIndex], newStatus)
        contracts[contractIndex] = updatedContract
        localStorage.setItem(ContractStorage.getUserStorageKey(), JSON.stringify(contracts))
        console.log("[v0] Contract status updated:", contractId, "to", newStatus)
      } else {
        console.warn("[v0] Contract not found for status update:", contractId)
      }
    } catch (error) {
      console.error("[v0] Error updating contract status:", error)
    }
  }
}

export const getContracts = ContractStorage.getContracts
export const saveContract = ContractStorage.saveContract
export const deleteContract = ContractStorage.deleteContract
export const getContract = ContractStorage.getContract
export const getStats = ContractStorage.getStats
export const generateContractNumber = ContractStorage.generateContractNumber
export const getContractsForUser = ContractStorage.getContractsForUser
export const updateContractStatus = ContractStorage.updateContractStatus
