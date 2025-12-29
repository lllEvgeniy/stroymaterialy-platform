import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { 
  Home, 
  Plus, 
  User, 
  LogOut,
  Building2,
  UserCheck
} from 'lucide-react'

interface User {
  id: string
  email: string
  displayName?: string
  phone?: string
  role: 'customer' | 'contractor'
  rating: number
  completedOrders: number
}

interface LayoutProps {
  user: User
  onRoleChange: (role: 'customer' | 'contractor') => void
  onLogout: () => void
  children: React.ReactNode
}

const Layout: React.FC<LayoutProps> = ({ user, onRoleChange, onLogout, children }) => {
  const location = useLocation()

  const navigation = [
    { name: 'Главная', href: '/', icon: Home },
    { name: 'Создать заказ', href: '/create-order', icon: Plus },
    { name: 'Профиль', href: '/profile', icon: User },
  ]

  const handleLogout = () => {
    onLogout()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="nav-industrial">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-gradient-industrial rounded-lg flex items-center justify-center">
                <Building2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold">СтройМатериалы</h1>
                <p className="text-sm text-muted-foreground">Заказ и доставка</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <Badge className={user.role === 'customer' ? 'badge-safety' : 'badge-warning'}>
                  {user.role === 'customer' ? 'Заказчик' : 'Исполнитель'}
                </Badge>
                <span className="text-sm text-muted-foreground font-medium">
                  {user.displayName || user.email}
                </span>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => onRoleChange(user.role === 'customer' ? 'contractor' : 'customer')}
                className="btn-industrial-outline"
              >
                <UserCheck className="h-4 w-4 mr-2" />
                Сменить роль
              </Button>
              
              <Button variant="outline" size="sm" onClick={handleLogout} className="btn-industrial-outline">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="border-b bg-background/50">
        <div className="container mx-auto px-4">
          <div className="flex space-x-8">
            {navigation.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.href
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center space-x-2 py-4 px-3 rounded-lg font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  )
}

export default Layout
