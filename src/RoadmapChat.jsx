import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Loader2, RefreshCw } from 'lucide-react';
import { selectChatContext } from '../shared/roadmap-chat.mjs';

export default function RoadmapChat({game,roadmap,spoilers,threads,setThreads,focusRequest}) {
  const key=`${game.id}:${spoilers ? 'revealed' : 'protected'}`;
  const history=threads[key] || [];
  const [question,setQuestion]=useState(''),[focus,setFocus]=useState(''),[status,setStatus]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const input=useRef(null), section=useRef(null), active=useRef(null);
  const checkStatus=async()=>{
    try {const response=await fetch('/api/chat/status'); if(!response.ok)throw new Error();setStatus(await response.json());}
    catch {setStatus({ready:false,reason:'server-unavailable'});}
  };
  useEffect(()=>{checkStatus();return()=>active.current?.abort();},[]);
  useEffect(()=>{
    if(focusRequest?.gameId !== game.id)return;
    setFocus(focusRequest.trophyId || ''); section.current?.scrollIntoView({block:'start'});input.current?.focus();
  },[focusRequest,game.id]);
  return <section className="roadmap-chat" ref={section} aria-labelledby="roadmap-chat-heading">
    <div className="chat-heading"><MessageCircle size={23}/><div><h2 id="roadmap-chat-heading">Vamos falar da sua platina?</h2><p>Converse sobre {game.title} usando o conteúdo deste guia.</p></div></div>
    <p className="field-help">Modelo local no seu Mac, sem créditos de API. O chat não pesquisa a internet nem altera conquistas. Respostas podem precisar de conferência. A conversa fica nesta sessão do navegador.</p>
    {!status ? <p role="status">Verificando o assistente local…</p> : !status.ready ? <div className="chat-setup">
      <strong>O assistente local ainda não está pronto.</strong>
      <p>{status.reason==='model-missing' ? 'Ollama está aberto, mas o modelo qwen3:4b ainda não foi encontrado.' : 'Abra ou instale o Ollama para usar o chatbot gratuito no seu Mac.'} Depois, no Terminal, execute <code>ollama pull qwen3:4b</code>.</p>
      <div className="journey-actions"><a className="button secondary" href="https://ollama.com/download" target="_blank" rel="noopener noreferrer">Página oficial do Ollama</a><button className="button secondary" onClick={checkStatus}><RefreshCw size={14}/> Verificar modelo local</button></div>
    </div> : <p className="chat-ready"><span className="status-dot"/> Assistente local disponível · {status.model}</p>}
    <label className="field-label">Assunto da conversa
      <select disabled={busy} value={focus} onChange={(e)=>setFocus(e.target.value)}>
        <option value="">Planejamento geral da platina</option>
        {(roadmap.trophies || []).map((trophy)=><option key={trophy.id} value={trophy.id} disabled={trophy.spoiler&&!spoilers}>{trophy.spoiler&&!spoilers ? 'Conquista oculta — revele os spoilers para selecionar' : trophy.name}</option>)}
      </select>
    </label>
    <div className="chat-messages" role="log" aria-label="Conversa sobre a platina" aria-live="polite">
      {!history.length && <p className="chat-empty">Pergunte sobre preparação, uma tentativa que deu errado ou a ordem das conquistas. Para detalhes, selecione a conquista acima.</p>}
      {history.map((message,index)=><article key={index} className={`chat-message ${message.role}`}><strong>{message.role==='user'?'Você':'Assistente local'}</strong><p>{message.content}</p></article>)}
      {busy && <p className="chat-pending" role="status"><Loader2 size={15} className="spin"/> Preparando a resposta no seu Mac…</p>}
    </div>
    {error && <p className="form-error" role="alert">{error}</p>}
    <form onSubmit={async(e)=>{
      e.preventDefault(); if(!question.trim()||busy||!status?.ready)return;
      setError('');
      let context;
      try {context=selectChatContext(game,roadmap,{trophyId:focus,question,spoilers});}catch(cause){setError(cause.message);return;}
      const messages=[...history.slice(-8),{role:'user',content:question.trim()}];
      setThreads((previous)=>({...previous,[key]:[...history,...messages.slice(-1)]}));setQuestion('');setBusy(true);
      const controller=new AbortController();active.current=controller;
      try {
        const response=await fetch('/api/roadmaps/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({gameId:game.id,trophyId:focus||undefined,messages,spoilers,context}),signal:controller.signal});
        const data=await response.json();if(!response.ok)throw new Error(data.error||'Não foi possível responder.');
        if(controller.signal.aborted)return;
        setThreads((previous)=>({...previous,[key]:[...(previous[key]||[]),{role:'assistant',content:data.reply+(data.truncated?'\n\nA resposta atingiu o limite local. Peça para continuar em uma pergunta mais específica.':'')}].slice(-40)}));
      } catch(cause){if(!controller.signal.aborted)setError(cause.message);}
      finally {if(active.current===controller){active.current=null;setBusy(false);}}
    }}>
      <label className="field-label">Sua dúvida sobre a platina
        <textarea ref={input} maxLength={1600} rows={3} value={question} disabled={busy} onChange={(e)=>setQuestion(e.target.value)} placeholder="O que preciso preparar para essa conquista?"/>
      </label>
      <div className="journey-actions"><button className="button primary" disabled={busy||!status?.ready||!question.trim()}><Send size={15}/> Enviar pergunta</button>{busy&&<button className="button secondary" type="button" onClick={()=>{active.current?.abort();setBusy(false);setError('Resposta cancelada. Você pode fazer outra pergunta.');}}>Cancelar resposta</button>}{history.length>0&&<button type="button" className="text-button" disabled={busy} onClick={()=>setThreads((previous)=>({...previous,[key]:[]}))}>Limpar esta conversa</button>}</div>
    </form>
  </section>;
}
