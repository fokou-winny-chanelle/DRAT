import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  icon: LucideIcon
  delta?: string
}

export function StatsCard({ title, value, description, icon: Icon, delta }: StatsCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {(description || delta) && (
            <p className="text-xs text-muted-foreground mt-1">
            {delta && <span className={delta.startsWith('+') ? "text-green-500 font-medium" : "text-red-500 font-medium"}>{delta} </span>}
            {description}
            </p>
        )}
      </CardContent>
    </Card>
  )
}
