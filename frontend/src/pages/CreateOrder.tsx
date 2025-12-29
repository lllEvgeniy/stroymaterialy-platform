import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, MapPin, Package } from 'lucide-react'
import { Button } from '../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select'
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

interface CreateOrderProps {
  user: User
}

const materialTypes = [
  { value: 'gravel', label: 'Щебень' },
  { value: 'sand', label: 'Песок' },
  { value: 'cement', label: 'Цемент' },
  { value: 'bricks', label: 'Кирпич' },
  { value: 'concrete', label: 'Бетон' },
  { value: 'other', label: 'Другое' }
]

export default function CreateOrder({ user }: CreateOrderProps) {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    materialType: '',
    volume: '',
    deliveryAddress: '',
    priceRangeMin: '',
    priceRangeMax: ''
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title.trim()) {
      toast.error('Введите название заказа')
      return
    }
    
    if (!formData.materialType) {
      toast.error('Выберите тип материала')
      return
    }
    
    if (!formData.volume || parseFloat(formData.volume) <= 0) {
      toast.error('Введите корректный объем')
      return
    }
    
    if (!formData.deliveryAddress.trim()) {
      toast.error('Введите адрес доставки')
      return
    }

    // Валидация ценового диапазона
    const priceMin = formData.priceRangeMin ? parseFloat(formData.priceRangeMin) : undefined
    const priceMax = formData.priceRangeMax ? parseFloat(formData.priceRangeMax) : undefined
    
    if (priceMin !== undefined && priceMin < 0) {
      toast.error('Минимальная цена не может быть отрицательной')
      return
    }
    
    if (priceMax !== undefined && priceMax < 0) {
      toast.error('Максимальная цена не может быть отрицательной')
      return
    }
    
    if (priceMin !== undefined && priceMax !== undefined && priceMin > priceMax) {
      toast.error('Минимальная цена не может быть больше максимальной')
      return
    }

    setLoading(true)
    
    try {
      const orderData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        material_type: formData.materialType,
        volume: parseFloat(formData.volume),
        delivery_address: formData.deliveryAddress.trim(),
        price_range_min: priceMin,
        price_range_max: priceMax
      }

      await apiService.createOrder(orderData)
      
      toast.success('Заказ успешно создан!')
      navigate('/')
    } catch (error) {
      console.error('Error creating order:', error)
      toast.error('Ошибка при создании заказа')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate('/')}
          className="p-2"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Создать заказ</h1>
          <p className="text-muted-foreground mt-1">
            Заполните информацию о необходимых материалах
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Package className="w-5 h-5" />
            <span>Детали заказа</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Название заказа *</Label>
              <Input
                id="title"
                placeholder="Например: Доставка щебня в СНТ Пуговка"
                value={formData.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                required
              />
            </div>

            {/* Material Type */}
            <div className="space-y-2">
              <Label htmlFor="materialType">Тип материала *</Label>
              <Select
                value={formData.materialType}
                onValueChange={(value) => handleInputChange('materialType', value)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите тип материала" />
                </SelectTrigger>
                <SelectContent>
                  {materialTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Volume */}
            <div className="space-y-2">
              <Label htmlFor="volume">Объем (м³) *</Label>
              <Input
                id="volume"
                type="number"
                step="0.1"
                min="0.1"
                placeholder="5"
                value={formData.volume}
                onChange={(e) => handleInputChange('volume', e.target.value)}
                required
              />
            </div>

            {/* Delivery Address */}
            <div className="space-y-2">
              <Label htmlFor="deliveryAddress">Адрес доставки *</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Textarea
                  id="deliveryAddress"
                  placeholder="Укажите точный адрес доставки"
                  className="pl-10"
                  value={formData.deliveryAddress}
                  onChange={(e) => handleInputChange('deliveryAddress', e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <Label>Ценовой диапазон (₽)</Label>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Input
                    type="number"
                    min="0"
                    placeholder="От"
                    value={formData.priceRangeMin}
                    onChange={(e) => handleInputChange('priceRangeMin', e.target.value)}
                  />
                </div>
                <div>
                  <Input
                    type="number"
                    min="0"
                    placeholder="До"
                    value={formData.priceRangeMax}
                    onChange={(e) => handleInputChange('priceRangeMax', e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Дополнительная информация</Label>
              <Textarea
                id="description"
                placeholder="Укажите особые требования, время доставки и другие детали"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
              />
            </div>

            {/* Submit Button */}
            <div className="flex space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/')}
                className="flex-1"
              >
                Отмена
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1"
              >
                {loading ? 'Создание...' : 'Создать заказ'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}