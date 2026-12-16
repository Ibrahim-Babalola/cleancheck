import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MobileOnly } from '../../components/layout/MobileOnly'
import { api } from '../../lib/api'
import ExpiredLink from './ExpiredLink'
import PhotoCapture from './PhotoCapture'

interface Link { clientName: string; businessName: string; expired: boolean }

/** Where the emailed link lands: /c/:token */
export default function ClientEntry() {
  const { token } = useParams()
  const [link, setLink] = useState<Link>()
  const [error, setError] = useState('')

  useEffect(() => {
    api<Link>(`/client-link/${token}`).then(setLink, (e: Error) => setError(e.message))
  }, [token])

  if (error) return <p role="alert" className="mx-auto max-w-[430px] px-6 pt-24 text-center">{error}</p>
  if (!link) return null
  if (link.expired) return <ExpiredLink businessName={link.businessName} token={token} />
  return (
    <MobileOnly>
      <PhotoCapture businessName={link.businessName} />
    </MobileOnly>
  )
}
