import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("pt-BR").format(new Date(date))
}

export function formatCpfCnpj(value: string): string {
  const numbers = value.replace(/\D/g, "")

  if (numbers.length <= 11) {
    // CPF
    return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
  } else {
    // CNPJ
    return numbers.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5")
  }
}

export function formatPhone(value: string): string {
  const numbers = value.replace(/\D/g, "")

  if (numbers.length <= 10) {
    return numbers.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3")
  } else {
    return numbers.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
  }
}

export function getStatusLabel(status: string): string {
  const labels = {
    medicao: "Medição",
    revisao: "Revisão",
    assinatura: "Assinatura",
    compra: "Enviado para Compra",
    comprados: "Comprados",
    entrega: "Entrega",
    montagem: "Em Montagem",
    finalizado: "Finalizado",
  }

  return labels[status as keyof typeof labels] || status
}

export function getStatusColor(status: string): string {
  const colors = {
    medicao: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    revisao: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    assinatura: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    compra: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
    comprados: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200",
    entrega: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
    montagem: "bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200",
    finalizado: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200",
  }

  return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800"
}
