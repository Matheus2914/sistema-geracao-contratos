import Link from "next/link"
import { PlusCircle, FileText, ClipboardList } from "lucide-react"

const menuItems = [
  { href: "/novo-contrato", icon: PlusCircle, label: "Novo Contrato" },
  { href: "/contratos", icon: FileText, label: "Contratos" },
  { href: "/controle", icon: ClipboardList, label: "Controle" },
]

export function Navigation() {
  return (
    <nav className="mb-8 pb-4 border-b border-border overflow-x-auto">
      <h3 className="text-lg font-semibold mb-4 animate-in delay-1">Menu</h3>
      <div className="flex gap-3 min-w-max">
        {menuItems.map((item, index) => (
          <Link
            key={item.href}
            href={item.href}
            className={`
              inline-flex items-center px-4 py-2 rounded-lg bg-primary text-primary-foreground
              hover:bg-primary/90 transition-all duration-300 font-medium shadow-sm
              hover:-translate-y-0.5 hover:shadow-md animate-in delay-${index + 2}
            `}
          >
            <item.icon className="mr-2 h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
