"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Calendar, Save, RotateCcw, User, Search, CheckCircle } from "lucide-react"
import { getCurrentUser } from "@/lib/auth"
import { getContracts, updateContractStatus } from "@/lib/contract-storage"
import { calculateDeadlineForStatus, addBusinessDays } from "@/lib/alert-system"

interface StatusConfig {
  name: string
  dataSolicitada: string
  dataMaxima: string
}

interface ControleConfig {
  status: StatusConfig[]
}

const LIMITED_ACCESS_USERS = ["NAYARA", "VITOR", "LEONARDO", "RAMIRO", "VALDECIR"]
const INTERMEDIATE_ACCESS_USERS = ["MATHEUS"]
const FINAL_STAGE_ACCESS_USERS = ["JAQUELINE", "CECILIA"]

const defaultConfig: ControleConfig = {
  status: [
    { name: "Medição", dataSolicitada: "", dataMaxima: "" },
    { name: "Revisão", dataSolicitada: "", dataMaxima: "" },
    { name: "Assinatura", dataSolicitada: "", dataMaxima: "" },
    { name: "Enviados p/ Compra", dataSolicitada: "", dataMaxima: "" },
    { name: "Comprados", dataSolicitada: "", dataMaxima: "" },
    { name: "Entrega", dataSolicitada: "", dataMaxima: "" },
    { name: "Em Montagem", dataSolicitada: "", dataMaxima: "" },
    { name: "Finalizado", dataSolicitada: "", dataMaxima: "" },
  ],
}

export default function ControlePage() {
  const [config, setConfig] = useState<ControleConfig>(defaultConfig)
  const [isSaving, setIsSaving] = useState(false)
  const [currentUser, setCurrentUser] = useState<string>("")
  const [userContracts, setUserContracts] = useState<any[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [allContracts, setAllContracts] = useState<any[]>([])
  const [selectedContract, setSelectedContract] = useState<any>(null)
  const [contractDates, setContractDates] = useState<{ [key: string]: string }>({})

  useEffect(() => {
    const user = getCurrentUser()
    if (user) {
      setCurrentUser(user.name)

      console.log("[v0] Loading contracts for user:", user.name)
      const contracts = getContracts()
      console.log("[v0] Total contracts loaded:", contracts.length)
      console.log("[v0] Contracts data:", contracts)
      setAllContracts(contracts)

      if (LIMITED_ACCESS_USERS.includes(user.name)) {
        const filteredContracts = contracts.filter((contract) => contract.createdBy === user.name)
        console.log("[v0] Filtered contracts for limited user:", filteredContracts.length)
        setUserContracts(filteredContracts)
      }
    }

    const savedConfig = localStorage.getItem("rinnovare-controle")
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig))
    }
  }, [])

  const handleSearch = () => {
    console.log("[v0] Search initiated with term:", searchTerm)
    console.log("[v0] All contracts available:", allContracts.length)
    console.log("[v0] Sample contract structure:", allContracts[0])

    if (!searchTerm.trim()) {
      setSearchResults([])
      return
    }

    const results = allContracts.filter((contract) => {
      const searchLower = searchTerm.toLowerCase()

      console.log("[v0] Checking contract:", contract.numero, contract.cliente?.nome)

      // Safe string conversion and search for client name
      const clientName = contract.cliente?.nome?.toString().toLowerCase() || ""
      console.log("[v0] Client name:", clientName)

      // Safe string conversion and search for contract number
      const contractNumber = contract.numero?.toString().toLowerCase() || ""
      console.log("[v0] Contract number:", contractNumber)

      // Safe string conversion and search for CPF/CNPJ
      const cpfCnpj = contract.cliente?.cpfCnpj?.toString() || ""
      console.log("[v0] CPF/CNPJ:", cpfCnpj)

      const matches =
        clientName.includes(searchLower) || contractNumber.includes(searchLower) || cpfCnpj.includes(searchTerm)
      console.log("[v0] Contract matches search:", matches)

      return matches
    })

    console.log("[v0] Search results found:", results.length)
    setSearchResults(results)
  }

  const clearSearch = () => {
    setSearchTerm("")
    setSearchResults([])
  }

  const isLimitedUser = LIMITED_ACCESS_USERS.includes(currentUser)
  const isIntermediateUser = INTERMEDIATE_ACCESS_USERS.includes(currentUser)
  const isFinalStageUser = FINAL_STAGE_ACCESS_USERS.includes(currentUser)

  const handleSave = async () => {
    setIsSaving(true)
    try {
      localStorage.setItem("rinnovare-controle", JSON.stringify(config))
      await new Promise((resolve) => setTimeout(resolve, 1000))
      alert("Configurações salvas com sucesso!")
    } catch (error) {
      alert("Erro ao salvar configurações")
    } finally {
      setIsSaving(false)
    }
  }

  const handleReset = () => {
    if (confirm("Tem certeza que deseja limpar todas as datas?")) {
      setConfig(defaultConfig)
    }
  }

  const updateStatus = (index: number, field: "dataSolicitada" | "dataMaxima", value: string) => {
    setConfig((prev) => ({
      ...prev,
      status: prev.status.map((status, i) => (i === index ? { ...status, [field]: value } : status)),
    }))
  }

  const getVisibleStatus = () => {
    if (isLimitedUser) {
      return config.status.filter((status) => status.name === "Medição")
    } else if (isIntermediateUser) {
      return config.status.filter((status) =>
        ["Medição", "Revisão", "Assinatura", "Enviados p/ Compra", "Comprados"].includes(status.name),
      )
    } else if (isFinalStageUser) {
      return config.status.filter((status) => ["Entrega", "Em Montagem", "Finalizado"].includes(status.name))
    }
    return config.status
  }

  const visibleStatus = getVisibleStatus()

  const selectContract = (contract: any) => {
    setSelectedContract(contract)
    const dates: { [key: string]: string } = {}
    if (contract.statusDates) {
      Object.keys(contract.statusDates).forEach((status) => {
        dates[status] = contract.statusDates[status].split("T")[0]
      })
    }
    setContractDates(dates)
  }

  const calculateNextDates = (status: string, date: string) => {
    const newDates = { ...contractDates }
    newDates[status] = date

    const baseDate = new Date(date)

    switch (status) {
      case "medicao":
        newDates["revisao"] = addBusinessDays(new Date(selectedContract.createdAt), 7).toISOString().split("T")[0]
        break
      case "revisao":
        newDates["assinatura"] = addBusinessDays(baseDate, 3).toISOString().split("T")[0]
        newDates["compra"] = addBusinessDays(baseDate, 5).toISOString().split("T")[0]
        break
      case "assinatura":
        newDates["entrega"] = addBusinessDays(baseDate, 50).toISOString().split("T")[0]
        break
      case "compra":
        const compradosDate = new Date(baseDate)
        compradosDate.setDate(compradosDate.getDate() + 25)
        newDates["comprados"] = compradosDate.toISOString().split("T")[0]
        break
      case "entrega":
        newDates["montagem"] = addBusinessDays(baseDate, 10).toISOString().split("T")[0]
        break
    }

    setContractDates(newDates)
  }

  const updateContractDate = (status: string, date: string) => {
    if (!selectedContract) return

    calculateNextDates(status, date)

    if (date && selectedContract) {
      updateContractStatus(selectedContract.id, status, date)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container mx-auto px-6 py-8 max-w-7xl">
        <h1 className="text-3xl font-bold text-left text-foreground mb-8 animate-in">CONTROLE</h1>

        <Navigation />

        <div className="grid gap-8">
          <Card className="animate-in">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Search className="mr-2 h-5 w-5" />
                Localizar Contrato
              </CardTitle>
              <CardDescription>Busque contratos por nome do cliente, número do contrato ou CPF/CNPJ</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 mb-4">
                <Input
                  placeholder="Digite o nome do cliente, número do contrato ou CPF/CNPJ..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                />
                <Button onClick={handleSearch}>
                  <Search className="mr-2 h-4 w-4" />
                  Buscar
                </Button>
                {searchTerm && (
                  <Button variant="outline" onClick={clearSearch}>
                    Limpar
                  </Button>
                )}
              </div>

              {searchResults.length > 0 && (
                <div className="grid gap-4">
                  <h3 className="font-medium text-sm text-muted-foreground">
                    {searchResults.length} contrato(s) encontrado(s):
                  </h3>
                  {searchResults.map((contract) => (
                    <div
                      key={contract.id}
                      className="p-4 border rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                        <div>
                          <h3 className="font-medium">{contract.cliente.nome}</h3>
                          <p className="text-sm text-muted-foreground">CPF/CNPJ: {contract.cliente.cpfCnpj}</p>
                        </div>
                        <div>
                          <p className="text-sm">
                            <span className="font-medium">Contrato:</span> {contract.numero}
                          </p>
                          <p className="text-sm">
                            <span className="font-medium">Status:</span> {contract.status}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm font-medium">
                            {new Intl.NumberFormat("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            }).format(contract.valor)}
                          </p>
                          <p className="text-xs text-muted-foreground">Criado por: {contract.createdBy || "N/A"}</p>
                        </div>
                        <div className="text-right">
                          <Button
                            onClick={() => selectContract(contract)}
                            variant={selectedContract?.id === contract.id ? "default" : "outline"}
                            size="sm"
                          >
                            {selectedContract?.id === contract.id ? (
                              <>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Selecionado
                              </>
                            ) : (
                              "Selecionar"
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {searchTerm && searchResults.length === 0 && (
                <p className="text-muted-foreground text-center py-4">Nenhum contrato encontrado para "{searchTerm}"</p>
              )}
            </CardContent>
          </Card>

          {isLimitedUser && (
            <Card className="animate-in">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="mr-2 h-5 w-5" />
                  Seus Contratos - {currentUser}
                </CardTitle>
                <CardDescription>Contratos criados por você para controle de medição</CardDescription>
              </CardHeader>
              <CardContent>
                {userContracts.length > 0 ? (
                  <div className="grid gap-4">
                    {userContracts.map((contract) => (
                      <div key={contract.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex justify-between items-center">
                          <div>
                            <h3 className="font-medium">{contract.cliente.nome}</h3>
                            <p className="text-sm text-muted-foreground">
                              Contrato: {contract.numero} | Status: {contract.status}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <p className="text-sm font-medium">
                                {new Intl.NumberFormat("pt-BR", {
                                  style: "currency",
                                  currency: "BRL",
                                }).format(contract.valor)}
                              </p>
                            </div>
                            <Button
                              onClick={() => selectContract(contract)}
                              variant={selectedContract?.id === contract.id ? "default" : "outline"}
                              size="sm"
                            >
                              {selectedContract?.id === contract.id ? (
                                <>
                                  <CheckCircle className="mr-2 h-4 w-4" />
                                  Selecionado
                                </>
                              ) : (
                                "Selecionar"
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Nenhum contrato encontrado.</p>
                )}
              </CardContent>
            </Card>
          )}

          {selectedContract && (
            <Card className="animate-in border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center text-primary">
                  <CheckCircle className="mr-2 h-5 w-5" />
                  Contrato Selecionado
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="font-medium">{selectedContract.cliente.nome}</p>
                    <p className="text-sm text-muted-foreground">Cliente</p>
                  </div>
                  <div>
                    <p className="font-medium">{selectedContract.numero}</p>
                    <p className="text-sm text-muted-foreground">Número do Contrato</p>
                  </div>
                  <div>
                    <p className="font-medium">{selectedContract.status}</p>
                    <p className="text-sm text-muted-foreground">Status Atual</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="animate-in delay-1">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="mr-2 h-5 w-5" />
                {isLimitedUser
                  ? "Controle de Medição"
                  : isIntermediateUser
                    ? "Controle de Processos Intermediários"
                    : isFinalStageUser
                      ? "Controle de Processos Finais"
                      : "Controle de Datas por Status"}
              </CardTitle>
              <CardDescription>
                {!selectedContract
                  ? "Selecione um contrato acima para preencher as datas"
                  : isLimitedUser
                    ? "Configure as datas para o processo de medição"
                    : isIntermediateUser
                      ? "Configure as datas para revisão, assinatura, compra e comprados"
                      : isFinalStageUser
                        ? "Configure as datas para entrega, montagem e finalização"
                        : "Configure a data solicitada e data máxima para cada status"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {visibleStatus.map((status) => {
                const statusKey = status.name
                  .toLowerCase()
                  .replace("ã", "a")
                  .replace("ç", "c")
                  .replace(" ", "")
                  .replace("p/", "")
                  .replace("enviados", "compra")
                  .replace("emmontagem", "montagem")

                return (
                  <div key={status.name} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-lg">
                    <div className="flex items-center">
                      <Label className="font-medium text-base">{status.name}</Label>
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Data do Processo</Label>
                      <Input
                        type="date"
                        value={contractDates[statusKey] || ""}
                        onChange={(e) => updateContractDate(statusKey, e.target.value)}
                        disabled={!selectedContract}
                        className={!selectedContract ? "opacity-50" : ""}
                      />
                    </div>
                    <div>
                      <Label className="text-sm text-muted-foreground">Prazo Máximo</Label>
                      <Input
                        type="date"
                        value={
                          selectedContract
                            ? calculateDeadlineForStatus(selectedContract, statusKey)?.toISOString().split("T")[0] || ""
                            : ""
                        }
                        disabled
                        className="opacity-50"
                      />
                    </div>
                  </div>
                )
              })}
            </CardContent>
          </Card>

          {selectedContract && (
            <div className="flex gap-4 justify-end animate-in delay-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedContract(null)
                  setContractDates({})
                }}
                className="flex items-center bg-transparent"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Limpar Seleção
              </Button>
              <Button
                onClick={() => {
                  alert("Datas atualizadas com sucesso!")
                  const contracts = getContracts()
                  setAllContracts(contracts)
                }}
                className="flex items-center"
              >
                <Save className="mr-2 h-4 w-4" />
                Salvar Datas
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
