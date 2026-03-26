"use client"

import { useState } from "react"
import type { Contract } from "@/lib/types"
import { formatDate, getStatusLabel, getStatusColor } from "@/lib/utils"
import { calculateDeadlineForStatus } from "@/lib/alert-system"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card } from "@/components/ui/card"

interface ContractTableProps {
  contracts: Contract[]
  filterStatus?: string
}

export function ContractTable({ contracts, filterStatus }: ContractTableProps) {
  const [sortField, setSortField] = useState<string>("")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")

  const filteredContracts =
    filterStatus && filterStatus !== "todos"
      ? contracts.filter((contract) => contract.contractStatus === filterStatus)
      : contracts

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  const sortedContracts = [...filteredContracts].sort((a, b) => {
    if (!sortField) return 0

    let aValue = a[sortField as keyof Contract]
    let bValue = b[sortField as keyof Contract]

    if (sortField === "contractDate") {
      aValue = new Date(aValue as string).getTime()
      bValue = new Date(bValue as string).getTime()
    }

    if (aValue < bValue) return sortDirection === "asc" ? -1 : 1
    if (aValue > bValue) return sortDirection === "asc" ? 1 : -1
    return 0
  })

  const getContractDeadlineInfo = (
    contract: Contract,
  ): { createdDate: string; deadline: string; isOverdue: boolean } => {
    const createdDate = formatDate(contract.contractDate)
    const deadlineDate = calculateDeadlineForStatus(contract.contractStatus, contract)

    if (!deadlineDate) {
      return { createdDate, deadline: "-", isOverdue: false }
    }

    const today = new Date()
    const isOverdue = deadlineDate < today
    const deadline = formatDate(deadlineDate.toISOString())

    return { createdDate, deadline, isOverdue }
  }

  return (
    <Card className="animate-in delay-2">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort("number")}>
                Nº Contrato
              </TableHead>
              <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort("clientName")}>
                Cliente
              </TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="cursor-pointer hover:bg-muted/50" onClick={() => handleSort("contractDate")}>
                Data
              </TableHead>
              <TableHead>Prazo Máximo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedContracts.map((contract) => {
              const deadlineInfo = getContractDeadlineInfo(contract)

              return (
                <TableRow key={contract.id} className="hover:bg-muted/50">
                  <TableCell className="font-medium">{contract.number}</TableCell>
                  <TableCell>{contract.clientName}</TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(contract.contractStatus)}>
                      {getStatusLabel(contract.contractStatus)}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(contract.contractDate)}</TableCell>
                  <TableCell>
                    <div
                      className={`text-sm font-medium ${deadlineInfo.isOverdue ? "text-destructive" : "text-foreground"}`}
                    >
                      {deadlineInfo.deadline}
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  )
}
