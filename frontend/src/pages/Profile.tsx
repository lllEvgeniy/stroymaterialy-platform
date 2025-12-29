import { useState, useEffect, useCallback } from 'react'
import { User, Star, Package, Phone, Mail, Edit } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { toast } from 'sonner'
// Удален импорт blink

interface User {
  id: string
  email: string
  displayName?: string
  phone?: string
  role: 'customer' | 'contractor'
  rating: number
  completedOrders: number
}

interface Order {
  id: string
  title: string
  materialType: string
  volume: number
  status: 'open' | 'in_progress' | 'completed' | 'cancelled'
  createdAt: string
}

interface ProfileProps {
  user: User
}

const materialTypes = {
  gravel: 'Щебень',
  sand: 'Песок',
  soil: 'Грунт',
  cement: 'Цемент',
  brick: 'Кирпич',
  concrete: 'Бетон'
}

const statusLabels = {
  open: 'Открыт',
  in_progress: 'В работе',
  completed: 'Завершен',
  cancelled: 'Отменен'
}

const statusColors = {
  open: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800'
}

export default function Profile({ user }: ProfileProps) {
  const [recentOrders, setRecentOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [editForm, setEditForm] = useState({
    displayName: user.displayName || '',
    phone: user.phone || ''
  })
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const loadRecentOrders = useCallback(async () => {
    setLoading(true)
    try {
      let orders: Order[] = []
      
      // Демо-данные для заказов
      orders = []
      
      setRecentOrders(orders)
    } catch (error) {
      console.error('Error loading recent orders:', error)
    } finally {
      setLoading(false)
    }
  }, [user.role, user.id])

  useEffect(() => {
    loadRecentOrders()
  }, [loadRecentOrders])

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      // Демо-обновление профиля
      console.log('Профиль обновлен:', editForm)
      
      toast.success('Профиль обновлен!')
      setIsEditing(false)
      
      // Update user data would need to be handled by parent component
      // For now, we'll just close the dialog
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error('Ошибка при обновлении профиля')
    } finally {
      setSaving(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getRatingStars = (rating: number) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 >= 0.5
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)
    }
    
    if (hasHalfStar) {
      stars.push(<Star key="half" className="w-4 h-4 fill-yellow-400/50 text-yellow-400" />)
    }
    
    const remainingStars = 5 - Math.ceil(rating)
    for (let i = 0; i < remainingStars; i++) {
      stars.push(<Star key={`empty-${i}`} className="w-4 h-4 text-gray-300" />)
    }
    
    return stars
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Профиль</h1>
          <p className="text-muted-foreground mt-1">
            Управление личной информацией и статистикой
          </p>
        </div>
        
        <Dialog open={isEditing} onOpenChange={setIsEditing}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <Edit className="w-4 h-4 mr-2" />
              Редактировать
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Редактировать профиль</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="displayName">Имя</Label>
                <Input
                  id="displayName"
                  value={editForm.displayName}
                  onChange={(e) => setEditForm(prev => ({ ...prev, displayName: e.target.value }))}
                  placeholder="Ваше имя"
                />
              </div>
              
              <div>
                <Label htmlFor="phone">Телефон</Label>
                <Input
                  id="phone"
                  value={editForm.phone}
                  onChange={(e) => setEditForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+7 (999) 123-45-67"
                />
              </div>
              
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                  className="flex-1"
                >
                  Отмена
                </Button>
                <Button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="flex-1"
                >
                  {saving ? 'Сохранение...' : 'Сохранить'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Info */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5" />
                <span>Личная информация</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="w-10 h-10 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-medium text-foreground">
                  {user.displayName || 'Пользователь'}
                </h3>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                
                <div className="flex items-center justify-center space-x-2 mt-2">
                  <Badge variant={user.role === 'customer' ? 'default' : 'secondary'}>
                    {user.role === 'customer' ? 'Заказчик' : 'Исполнитель'}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                {user.phone && (
                  <div className="flex items-center space-x-2 text-sm">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{user.phone}</span>
                  </div>
                )}
                
                <div className="flex items-center space-x-2 text-sm">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span>{user.email}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistics */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Статистика</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">
                    {user.completedOrders}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {user.role === 'customer' ? 'Заказов размещено' : 'Заказов выполнено'}
                  </p>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1 mb-2">
                    <span className="text-3xl font-bold text-primary">
                      {user.rating.toFixed(1)}
                    </span>
                    <div className="flex items-center space-x-1">
                      {getRatingStars(user.rating)}
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">Рейтинг</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="w-5 h-5" />
                <span>
                  {user.role === 'customer' ? 'Последние заказы' : 'Выполненные заказы'}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                </div>
              ) : recentOrders.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    {user.role === 'customer' ? 'Нет заказов' : 'Нет выполненных заказов'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-foreground">{order.title}</h4>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-muted-foreground">
                          <span>
                            {materialTypes[order.materialType as keyof typeof materialTypes] || order.materialType}
                          </span>
                          <span>•</span>
                          <span>{order.volume} м³</span>
                          <span>•</span>
                          <span>{formatDate(order.createdAt)}</span>
                        </div>
                      </div>
                      <Badge className={statusColors[order.status]}>
                        {statusLabels[order.status]}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}