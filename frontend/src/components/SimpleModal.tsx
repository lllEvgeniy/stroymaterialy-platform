import React from 'react'

interface SimpleModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function SimpleModal({ isOpen, onClose }: SimpleModalProps) {
  console.log('SimpleModal render:', { isOpen })
  
  if (!isOpen) {
    return null
  }
  
  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
      onClick={onClose}
    >
      <div 
        style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          minWidth: '300px',
          maxWidth: '500px'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2>Простое модальное окно</h2>
        <p>Это тестовое модальное окно без Radix UI</p>
        <button 
          onClick={onClose}
          style={{
            marginTop: '10px',
            padding: '8px 16px',
            backgroundColor: '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Закрыть
        </button>
      </div>
    </div>
  )
} 