'use client'
import { useEffect, useRef } from 'react'

interface Props {
  channel: string
  token: string
  appId: string
}

export function VideoPlayer({ channel, token, appId }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const clientRef    = useRef<any>(null)

  useEffect(() => {
    let mounted = true
    async function join() {
      const AgoraRTC = (await import('agora-rtc-sdk-ng')).default
      const client = AgoraRTC.createClient({ mode: 'live', codec: 'h264' })
      client.setClientRole('audience')
      clientRef.current = client

      client.on('user-published', async (user: any, mediaType: 'video' | 'audio') => {
        await client.subscribe(user, mediaType)
        if (mediaType === 'video' && mounted) {
          user.videoTrack?.play(containerRef.current!)
        }
        if (mediaType === 'audio') user.audioTrack?.play()
      })

      await client.join(appId, channel, token, null)
    }
    join()
    return () => {
      mounted = false
      clientRef.current?.leave()
    }
  }, [channel, token, appId])

  return <div ref={containerRef} className="w-full h-full bg-black" />
}
