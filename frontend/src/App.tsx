import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import Layout from './components/Layout'
import AuthModal from './components/AuthModal'
import TestModal from './components/TestModal'
import SimpleModal from './components/SimpleModal'
import DebugModal from './components/DebugModal'
import Dashboard from './pages/Dashboard'
import CreateOrder from './pages/CreateOrder'
import OrderDetails from './pages/OrderDetails'
import Profile from './pages/Profile'
import { apiService, type User } from './services/api'

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAuthModal, setShowAuthModal] = useState(false)
  


  useEffect(() => {
    // Проверяем, есть ли сохраненный токен
    const checkAuth = async () => {
      try {
        if (apiService.isAuthenticated()) {
          console.log('User is authenticated, getting profile...');
          // Пытаемся получить профиль пользователя
          const profile = await apiService.getProfile()
          console.log('Profile loaded:', profile);
          setUser(profile)
        } else {
          console.log('User is not authenticated');
        }
      } catch (error) {
        console.error('Auth check failed:', error)
        // Если токен недействителен, очищаем его
        apiService.logout()
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const updateUserRole = async (newRole: 'customer' | 'contractor') => {
    if (!user) return

    try {
      const updatedUser = await apiService.updateProfile({ role: newRole })
      setUser(updatedUser)
    } catch (error) {
      console.error('Failed to update user role:', error)
    }
  }

  const handleGoogleLogin = async () => {
    try {
      // Для демо создаем тестового пользователя
      const demoUser: User = {
        id: `user_${Date.now()}`,
        email: 'demo@gmail.com',
        displayName: 'Демо Пользователь',
        role: 'customer',
        rating: 0,
        completedOrders: 0,
        isVerified: true,
        createdAt: new Date().toISOString()
      }
      
      setUser(demoUser)
      setShowAuthModal(false)
    } catch (error) {
      console.error('Ошибка входа через Google:', error)
    }
  }

  const handleEmailLogin = async (email: string, password: string) => {
    try {
      // Токен уже сохранен в apiService после успешного логина в AuthModal
      // Просто получаем профиль пользователя
      const profile = await apiService.getProfile()
      setUser(profile)
      setShowAuthModal(false)
    } catch (error) {
      console.error('Ошибка получения профиля:', error)
      // Если не удалось получить профиль, не создаем демо-пользователя
      // Пользователь должен зарегистрироваться заново
      apiService.logout()
      setShowAuthModal(false)
    }
  }

  const handleRegisterSuccess = (user: User) => {
    setUser(user)
    setShowAuthModal(false)
  }

  const handleLogout = () => {
    apiService.logout()
    setUser(null)
    window.location.reload()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="loading-industrial w-8 h-8 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Загрузка...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <>
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="text-center max-w-md mx-auto p-6">
            <div className="mb-8">
            <div className="w-24 h-24 bg-gradient-industrial rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h1 className="text-5xl font-bold text-foreground mb-4 text-center">
              СтройМатериалы
            </h1>
            <p className="text-xl text-muted-foreground mb-3 text-center">
              Заказ и доставка строительных материалов
            </p>
            <p className="text-sm text-muted-foreground text-center">
              Быстро • Надежно • Качественно
            </p>
          </div>
          
          <div className="space-y-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="card-industrial p-4 text-center">
                <div className="w-12 h-12 bg-chart-3 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-sm mb-1">Быстрая доставка</h3>
                <p className="text-xs text-muted-foreground">В течение 24 часов</p>
              </div>
              
              <div className="card-industrial p-4 text-center">
                <div className="w-12 h-12 bg-chart-1 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-sm mb-1">Качественные материалы</h3>
                <p className="text-xs text-muted-foreground">Сертифицированные</p>
              </div>
              
              <div className="card-industrial p-4 text-center">
                <div className="w-12 h-12 bg-chart-2 rounded-lg flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                </div>
                <h3 className="font-semibold text-sm mb-1">Лучшие цены</h3>
                <p className="text-xs text-muted-foreground">Конкурентные тарифы</p>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={() => setShowAuthModal(true)}
              className="btn-industrial w-full text-lg py-4"
            >
              Начать работу
            </button>
            <p className="text-xs text-muted-foreground text-center">
              Войдите в систему для доступа к платформе
            </p>
            </div>
          </div>
        </div>
        
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onGoogleLogin={handleGoogleLogin}
          onEmailLogin={handleEmailLogin}
          onRegisterSuccess={handleRegisterSuccess}
        />
      </>
    )
  }

  return (
    <>
      <Router>
        <Layout user={user} onRoleChange={updateUserRole} onLogout={handleLogout}>
          <Routes>
            <Route path="/" element={<Dashboard user={user} />} />
            <Route path="/create-order" element={<CreateOrder user={user} />} />
            <Route path="/order/:id" element={<OrderDetails user={user} />} />
            <Route path="/profile" element={<Profile user={user} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
        <Toaster position="top-right" />
      </Router>
    </>
  )
}

export default App