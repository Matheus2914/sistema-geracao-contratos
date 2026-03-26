"use client"

import { useState, useEffect, useMemo } from "react"
import { Header } from "@/components/header"
import { Navigation } from "@/components/navigation"
import { StatsCard } from "@/components/stats-card"
import { ContractTable } from "@/components/contract-table"
import { AlertPanel } from "@/components/alert-panel"
import { getContractsForUser } from "@/lib/contract-storage"
import { getCurrentUser, getAllowedStatuses } from "@/lib/auth"
import { getContractAlerts } from "@/lib/alert-system"
import type { Contract, ContractStats, ContractAlert } from "@/lib/types"
import { Card } from "@/components/ui/card"
import { Ruler, Search, FileSignature, Send, ShoppingCart, Truck, Wrench, CheckCircle } from "lucide-react"

export default function HomePage() {
  const [contracts, setContracts] = useState<Contract[]>([])
  const [alerts, setAlerts] = useState<ContractAlert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>("todos")
  const [currentUser] = useState(getCurrentUser())

  const contractsWithStatus = useMemo(() => {
    return contracts.filter((contract) => contract.statusDates && Object.keys(contract.statusDates).length > 0)
  }, [contracts])

  const stats = useMemo<ContractStats>(() => {
    if (contractsWithStatus.length === 0) {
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

    // Single iteration to calculate all stats
    const calculatedStats = contractsWithStatus.reduce(
      (acc, contract) => {
        acc.total++
        switch (contract.contractStatus) {
          case "medicao":
            acc.medicao++
            break
          case "revisao":
            acc.revisao++
            break
          case "assinatura":
            acc.assinatura++
            break
          case "compra":
            acc.compra++
            break
          case "comprados":
            acc.comprados++
            break
          case "entrega":
            acc.entrega++
            break
          case "montagem":
            acc.montagem++
            break
          case "finalizado":
            acc.finalizado++
            break
        }
        return acc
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

    return calculatedStats
  }, [contractsWithStatus])

  const allowedStatuses = useMemo(() => getAllowedStatuses(currentUser), [currentUser])

  const allStatsCards = useMemo(
    () => [
      { key: "medicao", title: "Medição", value: stats.medicao, icon: Ruler },
      { key: "revisao", title: "Revisão", value: stats.revisao, icon: Search },
      { key: "assinatura", title: "Assinatura", value: stats.assinatura, icon: FileSignature },
      { key: "compra", title: "Enviados p/ Compra", value: stats.compra, icon: Send },
      { key: "comprados", title: "Comprados", value: stats.comprados, icon: ShoppingCart },
      { key: "entrega", title: "Entrega", value: stats.entrega, icon: Truck },
      { key: "montagem", title: "Em Montagem", value: stats.montagem, icon: Wrench },
      { key: "finalizado", title: "Finalizado", value: stats.finalizado, icon: CheckCircle },
    ],
    [stats],
  )

  const statsCards = useMemo(
    () => allStatsCards.filter((card) => allowedStatuses.includes(card.key)),
    [allStatsCards, allowedStatuses],
  )

  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)

        // Load contracts first
        const loadedContracts = getContractsForUser()
        setContracts(loadedContracts)

        setTimeout(() => {
          const contractsForAlerts = loadedContracts.filter(
            (contract) => contract.statusDates && Object.keys(contract.statusDates).length > 0,
          )
          const contractAlerts = getContractAlerts(contractsForAlerts)
          setAlerts(contractAlerts)
          setIsLoading(false)
        }, 0)
      } catch (error) {
        console.error("[v0] Error loading dashboard data:", error)
        setIsLoading(false)
      }
    }

    loadData()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary/20 border-t-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Carregando dashboard...</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="text-left space-y-2">
          <h1 className="text-3xl font-bold text-foreground">RINNOVARE</h1>
        </div>

        <Navigation />

        {alerts.length > 0 && <AlertPanel alerts={alerts} />}

        <Card className="p-6" onClick={() => setFilterStatus("todos")}>
          <div className="text-center space-y-2">
            <div className="text-4xl font-bold">{stats.total}</div>
            <div className="text-lg">Contratos em Processo</div>
            {contracts.length > contractsWithStatus.length && (
              <div className="text-sm text-muted-foreground">
                {contracts.length - contractsWithStatus.length} aguardando controle
              </div>
            )}
          </div>
        </Card>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {statsCards.map((stat) => (
            <StatsCard
              key={stat.key}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              isActive={filterStatus === stat.key}
              onClick={() => setFilterStatus(stat.key)}
            />
          ))}
        </div>

        <div>
          <div className="mb-4">
            <h3 className="text-xl font-semibold">Status dos Contratos</h3>
            {filterStatus !== "todos" && (
              <p className="text-muted-foreground">Exibindo: {statsCards.find((s) => s.key === filterStatus)?.title}</p>
            )}
          </div>
          <Card className="p-4">
            <ContractTable contracts={contractsWithStatus} filterStatus={filterStatus} />
          </Card>
        </div>
      </div>
    </div>
  )
}
