import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, MapPin, Package, Clock, Star, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs'
import { apiService, Order, OrderResponse, User } from '../services/api'
import { useToast } from '../hooks/use-toast'

interface DashboardProps {
  user: User
}

const materialTypes = {
  gravel: 'Щебень',
  sand: 'Песок',
  soil: 'Грунт',
  cement: 'Цемент',
  brick: 'Кирпич',
  concrete: 'Бетон',
  bricks: 'Кирпич',
  other: 'Другое'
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

export default function Dashboard({ user }: DashboardProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [responses, setResponses] = useState<OrderResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError(null)
        
        // Загружаем заказы
        const ordersData = await apiService.getOrders()
        setOrders(ordersData)
        
        // Загружаем отклики для исполнителей
        if (user.role === 'contractor') {
          try {
            const responsesData = await apiService.getResponses()
            setResponses(responsesData)
          } catch (err) {
            console.warn('Failed to load responses:', err)
          }
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err)
        setError(err instanceof Error ? err.message : 'Ошибка загрузки данных')
        toast({
          title: "Ошибка",
          description: "Не удалось загрузить данные",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [user, toast])

  const formatPrice = (min?: number, max?: number) => {
    if (min && max) {
      return `${min.toLocaleString()} - ${max.toLocaleString()} ₽`
    } else if (min) {
      return `от ${min.toLocaleString()} ₽`
    }
    return 'Цена договорная'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleDeleteOrder = async (orderId: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот заказ?')) {
      return
    }

    try {
      await apiService.deleteOrder(orderId)
      setOrders(orders.filter(order => order.id !== orderId))
      toast({
        title: "Успешно",
        description: "Заказ удален",
      })
    } catch (error) {
      console.error('Failed to delete order:', error)
      toast({
        title: "Ошибка",
        description: "Не удалось удалить заказ",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h3 className="text-lg font-medium mb-2">Ошибка загрузки</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Попробовать снова
          </Button>
        </div>
      </div>
    )
  }

  // Фильтруем заказы в зависимости от роли пользователя
  const filteredOrders = user.role === 'customer' 
    ? orders.filter(order => order.customerId === user.id)
    : orders.filter(order => order.status === 'open')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Панель управления</h1>
          <p className="text-muted-foreground">
            Добро пожаловать, {user.displayName || user.email}
          </p>
        </div>
        {user.role === 'customer' && (
          <Link to="/create-order">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Создать заказ
            </Button>
          </Link>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Всего заказов</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{filteredOrders.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Активные заказы</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {filteredOrders.filter(order => order.status === 'open' || order.status === 'in_progress').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Рейтинг</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{user.rating}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Завершенные</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{user.completedOrders}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue={user.role === 'customer' ? 'orders' : 'available'} className="space-y-4">
        <TabsList>
          {user.role === 'customer' ? (
            <>
              <TabsTrigger value="orders">Мои заказы</TabsTrigger>
              <TabsTrigger value="responses">Отклики</TabsTrigger>
            </>
          ) : (
            <>
              <TabsTrigger value="available">Доступные заказы</TabsTrigger>
              <TabsTrigger value="my-responses">Мои отклики</TabsTrigger>
            </>
          )}
        </TabsList>

        {user.role === 'customer' ? (
          <>
            <TabsContent value="orders" className="space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Нет заказов</h3>
                  <p className="text-muted-foreground mb-4">
                    Создайте свой первый заказ на строительные материалы
                  </p>
                  <Link to="/create-order">
                    <Button>
                      <Plus className="w-4 h-4 mr-2" />
                      Создать заказ
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredOrders.map((order) => (
                    <Card key={order.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{order.title}</CardTitle>
                          <Badge className={statusColors[order.status]}>
                            {statusLabels[order.status]}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <p className="text-muted-foreground">{order.description}</p>
                          <div className="flex items-center space-x-4 text-sm">
                            <div className="flex items-center space-x-1">
                              <Package className="h-4 w-4" />
                              <span>{materialTypes[order.materialType as keyof typeof materialTypes] || order.materialType}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <MapPin className="h-4 w-4" />
                              <span>{order.deliveryAddress}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{formatPrice(order.priceRangeMin, order.priceRangeMax)}</span>
                            <span className="text-sm text-muted-foreground">
                              {formatDate(order.createdAt)}
                            </span>
                          </div>
                          <div className="flex gap-2">
                            <Link to={`/order/${order.id}`} className="flex-1">
                              <Button variant="outline" className="w-full">
                                Подробнее
                              </Button>
                            </Link>
                            {order.status === 'open' && (
                              <Button 
                                variant="destructive" 
                                size="sm"
                                onClick={() => handleDeleteOrder(order.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
            <TabsContent value="responses" className="space-y-4">
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Нет откликов</h3>
                <p className="text-muted-foreground">
                  Отклики от исполнителей появятся здесь
                </p>
              </div>
            </TabsContent>
          </>
        ) : (
          <>
            <TabsContent value="available" className="space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Нет доступных заказов</h3>
                  <p className="text-muted-foreground">
                    Новые заказы появятся здесь
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredOrders.map((order) => (
                    <Card key={order.id}>
                      <CardHeader>
                        <CardTitle className="text-lg">{order.title}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <p className="text-muted-foreground">{order.description}</p>
                          <div className="flex items-center space-x-4 text-sm">
                            <div className="flex items-center space-x-1">
                              <Package className="h-4 w-4" />
                              <span>{materialTypes[order.materialType as keyof typeof materialTypes] || order.materialType}</span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <MapPin className="h-4 w-4" />
                              <span>{order.deliveryAddress}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{formatPrice(order.priceRangeMin, order.priceRangeMax)}</span>
                            <span className="text-sm text-muted-foreground">
                              {formatDate(order.createdAt)}
                            </span>
                          </div>
                          <Link to={`/order/${order.id}`}>
                            <Button className="w-full">
                              Откликнуться
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
            <TabsContent value="my-responses" className="space-y-4">
              {responses.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Нет откликов</h3>
                  <p className="text-muted-foreground">
                    Ваши отклики на заказы появятся здесь
                  </p>
                </div>
              ) : (
                <div className="grid gap-4">
                  {responses.map((response) => (
                    <Card key={response.id}>
                      <CardHeader>
                        <CardTitle className="text-lg">Отклик на заказ</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <p className="text-muted-foreground">{response.message}</p>
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{response.price.toLocaleString()} ₽</span>
                            <span className="text-sm text-muted-foreground">
                              {formatDate(response.createdAt)}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  )
}