import type { ContractAlert } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, Clock, CheckCircle } from "lucide-react"

interface AlertPanelProps {
  alerts: ContractAlert[]
}

export function AlertPanel({ alerts }: AlertPanelProps) {
  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-500" />
            Alertas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Nenhum alerta ativo no momento.</p>
        </CardContent>
      </Card>
    )
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-500"
      case "high":
        return "bg-orange-500"
      case "medium":
        return "bg-yellow-500"
      case "low":
        return "bg-blue-500"
      default:
        return "bg-gray-500"
    }
  }

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "critical":
      case "high":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      medicao: "Medição",
      revisao: "Revisão",
      assinatura: "Assinatura",
      compra: "Enviados p/ Compra",
      comprados: "Comprados",
      entrega: "Entrega",
      montagem: "Montagem",
    }
    return labels[status] || status
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-orange-500" />
          Alertas ({alerts.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.slice(0, 5).map((alert) => (
          <div
            key={`${alert.contractId}-${alert.status}`}
            className="flex items-center justify-between p-3 border rounded-lg"
          >
            <div className="flex items-center gap-3">
              <div className={`p-1 rounded-full text-white ${getPriorityColor(alert.priority)}`}>
                {getPriorityIcon(alert.priority)}
              </div>
              <div>
                <p className="font-medium text-sm">
                  {alert.clientName} - #{alert.contractNumber}
                </p>
                <p className="text-xs text-muted-foreground">
                  {getStatusLabel(alert.status)} - {alert.dueDate}
                </p>
              </div>
            </div>
            <Badge variant={alert.daysOverdue >= 0 ? "destructive" : "secondary"}>
              {alert.daysOverdue >= 0
                ? `${alert.daysOverdue} dias em atraso`
                : `${Math.abs(alert.daysOverdue)} dias restantes`}
            </Badge>
          </div>
        ))}
        {alerts.length > 5 && (
          <p className="text-xs text-muted-foreground text-center">+{alerts.length - 5} alertas adicionais</p>
        )}
      </CardContent>
    </Card>
  )
}
