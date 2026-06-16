import { RtcTokenBuilder, RtcRole } from 'agora-access-token'

export function generateAgoraToken(channelName: string, uid: number, role: 'publisher' | 'subscriber') {
  const appId      = process.env.AGORA_APP_ID!
  const appCert    = process.env.AGORA_APP_CERTIFICATE!
  const expireTime = 3600 // 1 hour
  const currentTs  = Math.floor(Date.now() / 1000)
  const privilegeTs = currentTs + expireTime
  const agoraRole = role === 'publisher' ? RtcRole.PUBLISHER : RtcRole.SUBSCRIBER

  return RtcTokenBuilder.buildTokenWithUid(appId, appCert, channelName, uid, agoraRole, privilegeTs)
}
