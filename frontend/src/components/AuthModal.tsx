import React, { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Building2, Mail, Lock, User, Phone } from 'lucide-react'
import { apiService, type RegisterRequest } from '../services/api'
import { toast } from 'sonner'

interface AuthModalProps {
  isOpen: boolean
  onClose: () => void
  onGoogleLogin: () => void
  onEmailLogin: (email: string, password: string) => void
  onRegisterSuccess?: (user: any) => void
}

export default function AuthModal({ isOpen, onClose, onGoogleLogin, onEmailLogin, onRegisterSuccess }: AuthModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isRegister, setIsRegister] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    displayName: '',
    phone: '',
    role: 'customer' as 'customer' | 'contractor'
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (isRegister) {
        // Регистрация
        const registerData = {
          email: formData.email,
          password: formData.password,
          displayName: formData.displayName,
          phone: formData.phone,
          role: formData.role
        }

        console.log('Sending registration data:', registerData)
        const response = await apiService.register(registerData)
        toast.success('Регистрация успешна!')
        // После регистрации используем данные из ответа сервера
        if (onRegisterSuccess) {
          onRegisterSuccess(response.user)
        }
        onClose()
      } else {
        // Вход
        const response = await apiService.login({
          email: formData.email,
          password: formData.password
        })
        toast.success('Вход выполнен успешно!')
        onEmailLogin(formData.email, formData.password) // Вызываем для получения профиля
      }
    } catch (error) {
      console.error('Auth error:', error)
      toast.error(error instanceof Error ? error.message : 'Ошибка аутентификации')
    } finally {
      setIsLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    // Для демо используем локальную логику
    onGoogleLogin()
  }

  const resetForm = () => {
    setFormData({
      email: '',
      password: '',
      displayName: '',
      phone: '',
      role: 'customer'
    })
  }

  // Сброс формы при изменении режима
  useEffect(() => {
    resetForm()
  }, [isRegister])

  if (!isOpen) {
    return null
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" aria-describedby="auth-modal-description">
        <DialogHeader>
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-industrial rounded-xl flex items-center justify-center mr-4 shadow-lg">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold">СтройМатериалы</DialogTitle>
              <p className="text-sm text-muted-foreground">Вход в систему</p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Переключение между входом и регистрацией */}
          <div className="flex space-x-2">
            <Button
              variant={!isRegister ? "default" : "outline"}
              size="sm"
              onClick={() => setIsRegister(false)}
              className="flex-1"
            >
              Вход
            </Button>
            <Button
              variant={isRegister ? "default" : "outline"}
              size="sm"
              onClick={() => setIsRegister(true)}
              className="flex-1"
            >
              Регистрация
            </Button>
          </div>

          {/* Google вход */}
          <Button
            variant="outline"
            className="w-full btn-industrial-outline"
            onClick={handleGoogleLogin}
            disabled={isLoading}
          >
            <svg className="w-4 h-4 mr-2" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Войти через Google
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Или</span>
            </div>
          </div>

          {/* Форма */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="displayName">Имя</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="displayName"
                      type="text"
                      placeholder="Ваше имя"
                      value={formData.displayName}
                      onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                      className="pl-10"
                      required={isRegister}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Телефон</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+7 (999) 123-45-67"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Роль</Label>
                  <select
                    id="role"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'customer' | 'contractor' })}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                    required={isRegister}
                  >
                    <option value="customer">Заказчик</option>
                    <option value="contractor">Исполнитель</option>
                  </select>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Пароль</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Минимум 6 символов"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="pl-10"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full btn-industrial"
              disabled={isLoading}
            >
              {isLoading ? 'Загрузка...' : (isRegister ? 'Зарегистрироваться' : 'Войти')}
            </Button>
          </form>

          <div className="text-center text-sm text-muted-foreground">
            {isRegister ? (
              <p>
                Уже есть аккаунт?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegister(false)}
                  className="text-primary hover:underline"
                >
                  Войти
                </button>
              </p>
            ) : (
              <p>
                Нет аккаунта?{' '}
                <button
                  type="button"
                  onClick={() => setIsRegister(true)}
                  className="text-primary hover:underline"
                >
                  Зарегистрироваться
                </button>
              </p>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
} 