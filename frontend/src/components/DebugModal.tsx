import React from 'react'

interface DebugModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function DebugModal({ isOpen, onClose }: DebugModalProps) {
  console.log('DebugModal render:', { isOpen })
  
  if (!isOpen) {
    console.log('DebugModal: not open, returning null')
    return null
  }
  
  console.log('DebugModal: rendering modal content')
  
  return (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'red',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div 
        style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '8px',
          border: '2px solid red'
        }}
      >
        <h2>DEBUG MODAL</h2>
        <p>Это отладочное модальное окно</p>
        <button 
          onClick={onClose}
          style={{
            padding: '8px 16px',
            backgroundColor: 'red',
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