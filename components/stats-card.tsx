"use client"

import { Card } from "@/components/ui/card"
import type { LucideIcon } from "lucide-react"

interface StatsCardProps {
  title: string
  value: number
  icon: LucideIcon
  onClick?: () => void
  isActive?: boolean
  delay?: number
}

export function StatsCard({ title, value, icon: Icon, onClick, isActive = false, delay = 0 }: StatsCardProps) {
  return (
    <Card
      className={`
        p-6 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-lg
        relative overflow-hidden animate-in
        ${isActive ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted/50"}
        ${delay > 0 ? `delay-${delay}` : ""}
      `}
      onClick={onClick}
    >
      <div className="flex flex-col items-center text-center">
        <div className={`text-2xl font-bold mb-2 ${isActive ? "text-primary-foreground" : "text-foreground"}`}>
          {value}
        </div>
        <div className={`text-sm opacity-80 ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`}>
          {title}
        </div>
        <Icon
          className={`absolute right-4 bottom-4 h-6 w-6 opacity-20 ${isActive ? "text-primary-foreground" : "text-muted-foreground"}`}
        />
      </div>
      <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
    </Card>
  )
}
