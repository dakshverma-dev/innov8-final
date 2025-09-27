import React, { useState, useEffect, useRef } from 'react'

export default function Playback({ sessionId }) {
  const [events, setEvents] = useState([])
  const [index, setIndex] = useState(0)
  const ivRef = useRef(null)

  useEffect(() => {
    if (!sessionId) return
    fetch(`/api/session/${sessionId}/report`).then(r=>r.json()).then(j=>{
      const ev = j.raw.events || []
      setEvents(ev)
    })
  }, [sessionId])

  const snapshots = events.filter(e => e.type === 'snapshot')
  const hints = events.filter(e => e.type === 'hint' || e.type === 'llm_hint')

  const play = (speed = 1000) => {
    if (ivRef.current) clearInterval(ivRef.current)
    setIndex(0)
    ivRef.current = setInterval(() => {
      setIndex(i => {
        if (i + 1 >= snapshots.length) { clearInterval(ivRef.current); return i }
        return i + 1
      })
    }, speed)
  }
  const stop = () => { if (ivRef.current) clearInterval(ivRef.current) }

  return (
    <div style={{border:'1px solid #ccc', padding:8}}>
      <h4>Session Playback</h4>
      <div style={{display:'flex', gap:8}}>
        <button onClick={()=>play(1000)}>Play 1x</button>
        <button onClick={()=>play(400)}>Play 2.5x</button>
        <button onClick={stop}>Stop</button>
      </div>
      <div style={{marginTop:8}}>
        <div style={{height:220, whiteSpace:'pre-wrap', fontFamily:'monospace', background:'#fff', padding:8, overflow:'auto'}}>
          {snapshots[index] ? snapshots[index].code : 'No snapshots yet'}
        </div>
        <div style={{marginTop:6}}>
          <small>Index: {index} / {snapshots.length}</small>
          <div>
            <strong>Hints during session:</strong>
            <ul>
              {hints.map((h,i)=> <li key={i}><small>{new Date(h.ts).toLocaleTimeString()}</small> — {h.hint || h.hint}</li>)}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
