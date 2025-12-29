import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Package, Clock, Star, MessageSquare, CheckCircle, XCircle, Trash2 } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Textarea } from '../components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog'
import { toast } from 'sonner'
import { apiService } from '../services/api'

interface User {
  id: string
  email: string
  displayName?: string
  role: 'customer' | 'contractor'
  rating: number
  completedOrders: number
}

interface Order {
  id: string
  customerId: string
  title: string
  description?: string
  materialType: string
  volume: number
  deliveryAddress: string
  deliveryLat?: number
  deliveryLng?: number
  priceRangeMin?: number
  priceRangeMax?: number
  status: 'open' | 'in_progress' | 'completed' | 'cancelled'
  selectedContractorId?: string
  createdAt: string
  updatedAt: string
}

interface OrderResponse {
  id: string
  orderId: string
  contractorId: string
  price: number
  message?: string
  deliveryTime?: string
  status: 'pending' | 'accepted' | 'rejected'
  createdAt: string
}

interface OrderDetailsProps {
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

// Демо-данные
const demoOrder: Order = {
  id: '1',
  customerId: 'user_1',
  title: 'Нужен щебень для фундамента',
  description: 'Требуется щебень фракции 5-20 для заливки фундамента. Нужно доставить на объект в течение недели.',
  materialType: 'gravel',
  volume: 10,
  deliveryAddress: 'ул. Ленина, 15, Москва',
  priceRangeMin: 5000,
  priceRangeMax: 8000,
  status: 'open',
  createdAt: '2024-01-15T10:00:00Z',
  updatedAt: '2024-01-15T10:00:00Z'
}

const demoResponses: OrderResponse[] = [
  {
    id: '1',
    orderId: '1',
    contractorId: 'contractor_1',
    price: 6500,
    message: 'Могу доставить завтра утром. У меня есть подходящий щебень.',
    deliveryTime: '2024-01-16T08:00:00Z',
    status: 'pending',
    createdAt: '2024-01-15T11:00:00Z'
  },
  {
    id: '2',
    orderId: '1',
    contractorId: 'contractor_2',
    price: 7200,
    message: 'Доставлю в течение 2 дней. Качественный щебень.',
    deliveryTime: '2024-01-17T10:00:00Z',
    status: 'pending',
    createdAt: '2024-01-15T12:00:00Z'
  }
]

export default function OrderDetails({ user }: OrderDetailsProps) {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)
  const [responses, setResponses] = useState<OrderResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [showResponseDialog, setShowResponseDialog] = useState(false)
  const [responseForm, setResponseForm] = useState({
    price: '',
    message: '',
    deliveryTime: ''
  })

  useEffect(() => {
    const loadData = async () => {
      if (!id) return

      try {
        setLoading(true)
        
        // Загружаем заказ
        const orderData = await apiService.getOrder(id)
        setOrder(orderData)
        
        // Загружаем отклики для заказчика
        if (user.role === 'customer') {
          try {
            const responsesData = await apiService.request(`/orders/${id}/responses`, {})
            setResponses(responsesData)
          } catch (err) {
            console.warn('Failed to load responses:', err)
            setResponses([])
          }
        }
      } catch (err) {
        console.error('Failed to load order:', err)
        toast.error('Ошибка загрузки заказа')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [id, user.role])

  const handleSubmitResponse = async () => {
    if (!order || !responseForm.price || !responseForm.message) {
      toast.error('Заполните все обязательные поля')
      return
    }

    try {
      const responseData = {
        order_id: order.id,
        price: parseFloat(responseForm.price),
        message: responseForm.message,
        delivery_time: responseForm.deliveryTime ? new Date(responseForm.deliveryTime).toISOString() : undefined
      }

      const newResponse = await apiService.createResponse(responseData)
      setResponses([...responses, newResponse])
      setShowResponseDialog(false)
      setResponseForm({ price: '', message: '', deliveryTime: '' })
      toast.success('Отклик отправлен!')
    } catch (error) {
      console.error('Error creating response:', error)
      toast.error('Ошибка при отправке отклика')
    }
  }

  const handleAcceptResponse = async (responseId: string) => {
    if (!order) return

    // Обновляем статус заказа и отклика
    setOrder({ ...order, status: 'in_progress', selectedContractorId: user.id })
    setResponses(responses.map(r => 
      r.id === responseId ? { ...r, status: 'accepted' } : 
      r.status === 'pending' ? { ...r, status: 'rejected' } : r
    ))
    toast.success('Отклик принят!')
  }

  const handleRejectResponse = async (responseId: string) => {
    setResponses(responses.map(r => 
      r.id === responseId ? { ...r, status: 'rejected' } : r
    ))
    toast.success('Отклик отклонен!')
  }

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

  const handleDeleteOrder = async () => {
    if (!order || !confirm('Вы уверены, что хотите удалить этот заказ?')) {
      return
    }

    try {
      await apiService.deleteOrder(order.id)
      toast.success('Заказ удален')
      navigate('/')
    } catch (error) {
      console.error('Failed to delete order:', error)
      toast.error('Ошибка при удалении заказа')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="text-center py-8">
        <h2 className="text-xl font-semibold mb-2">Заказ не найден</h2>
        <p className="text-muted-foreground mb-4">
          Заказ с указанным ID не существует
        </p>
        <Button onClick={() => navigate('/')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Вернуться на главную
        </Button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => navigate('/')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Назад
        </Button>
        
        <div className="flex gap-2">
          {user.role === 'customer' && order.customerId === user.id && order.status === 'open' && (
            <Button variant="destructive" onClick={handleDeleteOrder}>
              <Trash2 className="w-4 h-4 mr-2" />
              Удалить заказ
            </Button>
          )}
          
          {user.role === 'contractor' && order.status === 'open' && (
            <Button onClick={() => setShowResponseDialog(true)}>
              <MessageSquare className="w-4 h-4 mr-2" />
              Откликнуться
            </Button>
          )}
        </div>
      </div>

      {user.role === 'contractor' && order.status === 'open' && (
        <Dialog open={showResponseDialog} onOpenChange={setShowResponseDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Отклик на заказ</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Цена (₽)</label>
                <input
                  type="number"
                  value={responseForm.price}
                  onChange={(e) => setResponseForm({ ...responseForm, price: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                  placeholder="5000"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Сообщение</label>
                <Textarea
                  value={responseForm.message}
                  onChange={(e) => setResponseForm({ ...responseForm, message: e.target.value })}
                  placeholder="Опишите ваше предложение..."
                />
              </div>
              <div>
                <label className="text-sm font-medium">Дата доставки</label>
                <input
                  type="datetime-local"
                  value={responseForm.deliveryTime}
                  onChange={(e) => setResponseForm({ ...responseForm, deliveryTime: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                />
              </div>
              <Button onClick={handleSubmitResponse} className="w-full">
                Отправить отклик
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Order Details */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">{order.title}</CardTitle>
            <Badge className={statusColors[order.status]}>
              {statusLabels[order.status]}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">{order.description}</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Package className="w-4 h-4 text-muted-foreground" />
              <span>{materialTypes[order.materialType as keyof typeof materialTypes]}</span>
              <span className="text-muted-foreground">• {order.volume} м³</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span>{order.deliveryAddress}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span>Создан: {formatDate(order.createdAt)}</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="font-medium">{formatPrice(order.priceRangeMin, order.priceRangeMax)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Responses */}
      {user.role === 'customer' && (
        <Card>
          <CardHeader>
            <CardTitle>Отклики исполнителей ({responses.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {responses.length === 0 ? (
              <div className="text-center py-8">
                <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium mb-2">Нет откликов</h3>
                <p className="text-muted-foreground">
                  Исполнители пока не откликнулись на ваш заказ
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {responses.map((response) => (
                  <div key={response.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{response.price.toLocaleString()} ₽</span>
                        <Badge 
                          className={
                            response.status === 'accepted' ? 'bg-green-100 text-green-800' :
                            response.status === 'rejected' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }
                        >
                          {response.status === 'accepted' ? 'Принят' :
                           response.status === 'rejected' ? 'Отклонен' :
                           'Ожидает'}
                        </Badge>
                      </div>
                      
                      {order.status === 'open' && response.status === 'pending' && (
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            onClick={() => handleAcceptResponse(response.id)}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Принять
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleRejectResponse(response.id)}
                          >
                            <XCircle className="w-4 h-4 mr-1" />
                            Отклонить
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    {response.message && (
                      <p className="text-muted-foreground mb-2">{response.message}</p>
                    )}
                    
                    {response.deliveryTime && (
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>Доставка: {formatDate(response.deliveryTime)}</span>
                      </div>
                    )}
                    
                    <div className="text-xs text-muted-foreground mt-2">
                      Отклик отправлен: {formatDate(response.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}