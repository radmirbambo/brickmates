// Optional one-to-one WebRTC. Only openLink() starts networking.
const tokenPattern = /^[0-9a-f]{64}$/
const peerPattern = /^bm1-[0-9a-f]{32}$/
const limit = 16 * 1024
const utf8 = new TextEncoder()
const random = (n) => crypto.getRandomValues(new Uint8Array(n))
const hex = (n) => Array.from(random(n), (b) => b.toString(16).padStart(2, '0')).join('')
const fits = (text) => typeof text === 'string' && text.length <= limit && utf8.encode(text).length <= limit

export function readInvite(hash = globalThis.location?.hash) {
  if (typeof hash !== 'string' || !hash.startsWith('#join=')) return null
  const token = hash.slice(6)
  return tokenPattern.test(token) ? token : null
}

// PeerServer sees the standard WebRTC descriptions (including addresses)
// and the public ID. Only the pair has the second half of the URL fragment.
const algorithm = { name: 'HMAC', hash: 'SHA-256' }
const signed = (type, src, dst, sdp) => utf8.encode([type, src, dst, sdp].join('/'))

// Omit invite to host. States: connecting, waiting (share URL), open, closed (reason).
export function openLink({ invite, onState = () => {}, onMessage = () => {} } = {}) {
  const guest = invite != null
  let socket, heartbeat, pc, channel, deadline, grace, finishIce
  let closed = false,
    ready = false,
    paired = false

  function expire(ms) {
    clearTimeout(deadline)
    deadline = setTimeout(() => stop('timeout'), ms)
  }

  function leaveServer() {
    if (!socket) return
    clearInterval(heartbeat)
    socket.onerror = socket.onclose = socket.onmessage = null
    socket.close()
    socket = null
  }

  function stop(reason) {
    if (closed) return
    closed = true
    clearTimeout(deadline)
    clearTimeout(grace)
    finishIce?.()
    leaveServer()
    if (channel) {
      channel.onopen = channel.onclose = channel.onerror = channel.onmessage = null
      channel.close()
    }
    if (pc) {
      pc.oniceconnectionstatechange = pc.ondatachannel = null
      pc.close()
    }
    onState('closed', reason)
  }

  function send(value) {
    if (closed || !ready || channel.readyState !== 'open' || channel.bufferedAmount >= 4 * limit) return false
    try {
      const text = JSON.stringify(value)
      if (!fits(text)) return false
      channel.send(text)
      return true
    } catch {
      return false
    }
  }

  function createChannel() {
    pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] })
    pc.ondatachannel = (event) => event.channel.close()
    pc.oniceconnectionstatechange = () => {
      clearTimeout(grace)
      if (pc.iceConnectionState === 'failed') stop('disconnected')
      if (pc.iceConnectionState === 'disconnected') grace = setTimeout(() => stop('disconnected'), 10000)
    }
    channel = pc.createDataChannel('brickmates', { negotiated: true, id: 0 })
    channel.onopen = () => {
      ready = true
      clearTimeout(deadline)
      leaveServer()
      onState('open')
    }
    channel.onerror = channel.onclose = () => stop('disconnected')
    channel.onmessage = ({ data }) => {
      if (!ready || !fits(data)) return
      let value
      try {
        value = JSON.parse(data)
      } catch {
        return
      }
      onMessage(value)
    }
  }

  // Bundle ICE candidates into each description. Don't wait indefinitely for
  // STUN on networks where only a local connection is available.
  async function describe(key, type, src, dst) {
    await pc.setLocalDescription()
    if (closed) return
    if (pc.iceGatheringState !== 'complete')
      await new Promise((resolve) => {
        finishIce = () => {
          clearTimeout(timer)
          pc.onicegatheringstatechange = finishIce = null
          resolve()
        }
        const timer = setTimeout(finishIce, 3000)
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === 'complete') finishIce()
        }
      })
    if (closed) return
    const { sdp } = pc.localDescription
    const signature = await crypto.subtle.sign(algorithm, key, signed(type, src, dst, sdp))
    const payload = {
      type: 'data',
      connectionId: 'dc_' + (guest ? src : dst),
      label: channel.label,
      reliable: true,
      serialization: 'raw',
      metadata: btoa(String.fromCharCode(...new Uint8Array(signature))),
      sdp: { type: type.toLowerCase(), sdp }
    }
    socket?.send(JSON.stringify({ type, dst, payload }))
  }

  async function start() {
    if (closed) return
    onState('connecting')
    if (closed) return
    if (guest && (typeof invite !== 'string' || !tokenPattern.test(invite))) return stop('invalid')
    if (!globalThis.RTCPeerConnection || !globalThis.WebSocket || !globalThis.crypto?.subtle)
      return stop('unsupported')
    expire(15000)
    const token = invite ?? hex(32)
    const host = 'bm1-' + token.slice(0, 32)
    const id = guest ? 'bm1-' + hex(16) : host
    const secret = Uint8Array.from(token.slice(32).match(/../g), (pair) => parseInt(pair, 16))
    const key = await crypto.subtle.importKey('raw', secret, algorithm, false, ['sign', 'verify'])
    if (closed) return

    // PeerServer's public default namespace, independent random socket token.
    socket = new WebSocket('wss://0.peerjs.com/peerjs?key=peerjs&id=' + id + '&token=' + hex(16))
    socket.onerror = socket.onclose = () => stop('unavailable')
    socket.onmessage = ({ data }) => signal(data).catch(() => stop('unavailable'))

    async function signal(data) {
      if (typeof data !== 'string' || data.length > 32768) return
      const { type, src, payload } = JSON.parse(data)
      if (type === 'OPEN' && !heartbeat) {
        heartbeat = setInterval(() => socket?.send('{"type":"HEARTBEAT"}'), 5000)
        if (guest) {
          expire(25000)
          createChannel()
          return describe(key, 'OFFER', id, host)
        }
        expire(300000)
        return onState('waiting', location.origin + location.pathname + '#join=' + token)
      }
      if (['ERROR', 'ID-TAKEN', 'INVALID-KEY'].includes(type)) return stop('unavailable')
      if (guest && src === host && (type === 'EXPIRE' || type === 'LEAVE')) return stop('unavailable')
      if (paired || typeof src !== 'string' || !peerPattern.test(src)) return
      if (guest ? type !== 'ANSWER' || src !== host : type !== 'OFFER') return
      const sdp = payload?.sdp?.sdp
      if (typeof sdp !== 'string' || typeof payload.metadata !== 'string' || payload.metadata.length !== 44)
        return
      let signature
      try {
        signature = Uint8Array.from(atob(payload.metadata), (c) => c.charCodeAt(0))
      } catch {
        return
      }
      if (!(await crypto.subtle.verify(algorithm, key, signature, signed(type, src, id, sdp)))) return
      // Two offers can arrive while Web Crypto is working. Only one wins.
      if (closed || paired) return
      paired = true
      if (!guest) {
        expire(25000)
        createChannel()
      }
      await pc.setRemoteDescription({ type: type.toLowerCase(), sdp })
      if (!guest && !closed) await describe(key, 'ANSWER', id, src)
    }
  }

  queueMicrotask(() => start().catch(() => stop('unavailable')))
  return { send, close: () => stop('cancelled') }
}
