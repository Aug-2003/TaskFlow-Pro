import { useEffect, useState } from 'react'

/** Simulates brief loading state for skeleton UI on first mount */
export function useInitialLoad(delay = 600) {
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), delay)
    return () => clearTimeout(t)
  }, [delay])
  return loading
}
