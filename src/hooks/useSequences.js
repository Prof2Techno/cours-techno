import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadSequences, localDay, sequenceStatus, sheetNames } from '../data/sequences'

export function useSequences() {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ state: 'loading', rows: [], error: '' })
  const [today, setToday] = useState(localDay)
  const retry = useCallback(() => setAttempt(n => n + 1), [])

  useEffect(() => {
    const urls = window.TECHNO_SHEETS || {}
    const missing = sheetNames.filter(name => !urls[name]?.trim())
    if (missing.length) {
      setResult({ state: 'unconfigured', rows: [], error: '' })
      return
    }

    const controller = new AbortController()
    setResult({ state: 'loading', rows: [], error: '' })
    loadSequences(urls, controller.signal).then(rows => {
      if (!controller.signal.aborted) setResult({ state: 'ready', rows, error: '' })
    }).catch(error => {
      if (controller.signal.aborted) return
      setResult({ state: 'error', rows: [], error: error.message })
      controller.abort()
    })
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    let timer
    function updateDay() {
      clearTimeout(timer)
      const now = new Date()
      setToday(localDay(now))
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = setTimeout(updateDay, midnight - now)
    }
    updateDay()
    document.addEventListener('visibilitychange', updateDay)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', updateDay) }
  }, [])

  const sequences = useMemo(() => result.rows.map(row => ({
    ...row, status: sequenceStatus(row, today),
  })), [result.rows, today])
  return { sequences, state: result.state, error: result.error, retry }
}
