import { useEffect, useRef, useState } from 'react'

const useNotification = () => {
  const [notification, setNotification] = useState({
    message: '',
    type: 'success',
  })
  const timeoutRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  const showNotification = (message, type, time = 3000) => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current)
    }

    setNotification({ message, type })
    timeoutRef.current = setTimeout(() => {
      setNotification({ message: '', type: 'success' })
      timeoutRef.current = null
    }, time)
  }

  return { notification, showNotification }
}

export default useNotification
