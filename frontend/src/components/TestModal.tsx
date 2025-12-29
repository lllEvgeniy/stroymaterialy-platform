import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog'

interface TestModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function TestModal({ isOpen, onClose }: TestModalProps) {
  console.log('TestModal render:', { isOpen })
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Тестовое модальное окно</DialogTitle>
        </DialogHeader>
        <div className="p-4">
          <p>Это тестовое модальное окно</p>
          <button 
            onClick={onClose}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
          >
            Закрыть
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
} 