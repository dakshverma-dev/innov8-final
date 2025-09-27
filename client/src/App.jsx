import React, { useState, useEffect, useRef } from 'react'
import Playback from './components/Playback'

const App = () => {
  const [sessionId, setSessionId] = useState(null)
  const [code, setCode] = useState('// Start coding here\nfunction solve(){\n  console.log("hello");\n}\nsolve();')
  const [language, setLanguage] = useState('javascript')
  const [output, setOutput] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [events, setEvents] = useState([])
  const codeRef = useRef(code)
  codeRef.current = code

  useEffect(() => { fetch('/api/session/create', { method: 'POST' }).then(r=>r.json()).then(d=>setSessionId(d.sessionId)) }, [])

  useEffect(() => {
    const iv = setInterval(() => {
      if (!sessionId) return
      fetch(`/api/session/${sessionId}/event`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({type:'snapshot', code: codeRef.current})})
    }, 2000)
    return () => clearInterval(iv)
  }, [sessionId])

  const runCode = async () => {
    const resp = await fetch('/api/run', { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ language, code, sessionId }) });
    const j = await resp.json();
    setOutput(JSON.stringify(j, null, 2))
    if (sessionId) fetch(`/api/session/${sessionId}/event`, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ type:'run', payload:j }) })
  }

  const analyze = async () => {
    const resp = await fetch('/api/analyze', { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ language, code }) });
    const j = await resp.json();
    setAnalysis(j)
    if (sessionId) fetch(`/api/session/${sessionId}/event`, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ type:'analysis', payload:j }) })
  }

  const requestLLMHint = async (level) => {
    const resp = await fetch('/api/hint-llm', { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ sessionId, level, language, code, analysis }) })
    const j = await resp.json();
    setEvents(prev => [...prev, { ts: Date.now(), type: 'llm_hint', level, hint: j.hint }])
    if (sessionId) fetch(`/api/session/${sessionId}/event`, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ type:'llm_hint', level, hint: j.hint }) })
  }

  const getReport = async () => { if (!sessionId) return alert('session not ready'); const resp = await fetch(`/api/session/${sessionId}/report`); const j = await resp.json(); alert('Report JSON in console'); console.log(j) }

  return (
    <div style={{fontFamily:'Inter, sans-serif', padding:20}}>
      <h1>CodeSage — Prototype (Extended)</h1>
      <div style={{display:'flex', gap:10}}>
        <div style={{flex:1}}>
          <div style={{marginBottom:8}}>
            <select value={language} onChange={e=>setLanguage(e.target.value)}>
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
            </select>
            <button onClick={runCode} style={{marginLeft:8}}>Run</button>
            <button onClick={analyze} style={{marginLeft:8}}>Analyze</button>
            <button onClick={()=>requestLLMHint('nudge')} style={{marginLeft:8}}>LLM: Nudge</button>
            <button onClick={()=>requestLLMHint('guide')} style={{marginLeft:8}}>LLM: Guide</button>
            <button onClick={()=>requestLLMHint('direction')} style={{marginLeft:8}}>LLM: Direction</button>
            <button onClick={getReport} style={{marginLeft:8}}>Get Report</button>
          </div>
          <textarea value={code} onChange={e=>setCode(e.target.value)} style={{width:'100%', height:300, fontFamily:'monospace', fontSize:13}} />
        </div>
        <div style={{width:420}}>
          <div style={{marginBottom:12}}>
            <h3>Output / Runner</h3>
            <pre style={{height:140, overflow:'auto', background:'#111', color:'#0f0', padding:8}}>{output}</pre>
          </div>
          <div style={{marginBottom:12}}>
            <h3>Analysis</h3>
            <pre style={{height:120, overflow:'auto', padding:8}}>{analysis ? JSON.stringify(analysis, null, 2) : 'No analysis yet'}</pre>
          </div>
          <div>
            <h3>Hints & Session</h3>
            <div style={{border:'1px solid #ddd', padding:8, height:140, overflow:'auto'}}>
              {events.map((ev,i)=> <div key={i}><small>{new Date(ev.ts).toISOString()}</small> <div>{ev.type} {ev.hint || ''}</div></div>)}
            </div>
          </div>
        </div>
      </div>

      <div style={{marginTop:18}}>
        <Playback sessionId={sessionId} />
      </div>
    </div>
  )
}

export default App
