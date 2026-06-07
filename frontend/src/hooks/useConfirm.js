import { useState, useRef } from 'react'

export function useConfirm() {
  const [confirmState, setConfirmState] = useState({ open: false, message: '' })
  const resolveRef = useRef(null)

  const confirm = (message) => new Promise(resolve => {
    resolveRef.current = resolve
    setConfirmState({ open: true, message })
  })

  const handleConfirm = () => {
    resolveRef.current?.(true)
    setConfirmState({ open: false, message: '' })
  }

  const handleCancel = () => {
    resolveRef.current?.(false)
    setConfirmState({ open: false, message: '' })
  }

  return { confirm, confirmState, handleConfirm, handleCancel }
}
