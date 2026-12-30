import { buildChatMessages, chatPromptVersion } from '../shared/roadmap-chat.mjs';
export const LOCAL_CHAT_MODEL = 'qwen3:4b';
const endpoint = 'http://127.0.0.1:11434';

export async function localChatStatus(fetcher = fetch) {
  try {
    const response = await fetcher(`${endpoint}/api/tags`, {signal:AbortSignal.timeout(3000)});
    if (!response.ok) throw new Error();
    const data = await response.json();
    const found = data.models?.some((model) => (model.name === LOCAL_CHAT_MODEL || model.model === LOCAL_CHAT_MODEL) && !model.remote_host && !model.remote_model);
    return { ready: Boolean(found), provider:'ollama-local', model:LOCAL_CHAT_MODEL, reason:found ? null : 'model-missing' };
  } catch { return {ready:false,provider:'ollama-local',model:LOCAL_CHAT_MODEL,reason:'not-running'}; }
}

export async function askLocalRoadmapChat(context, history, {fetcher=fetch, signal} = {}) {
  const messages = buildChatMessages(context, history);
  const status = await localChatStatus(fetcher);
  if (!status.ready) throw new Error(status.reason === 'model-missing' ? 'O modelo local ainda não foi baixado. Execute ollama pull qwen3:4b no seu Terminal.' : 'Ollama não está em execução. Abra o Ollama local para conversar sem créditos de API.');
  const response = await fetcher(`${endpoint}/api/chat`, {
    method:'POST', headers:{'Content-Type':'application/json'}, signal,
    body:JSON.stringify({model:LOCAL_CHAT_MODEL,messages,stream:false,think:false,options:{temperature:0.2,num_ctx:16384,num_predict:700}}),
  });
  if (!response.ok) throw new Error('O modelo local não conseguiu responder. Confira se há memória disponível e tente novamente.');
  const data=await response.json();
  if (!data.done || typeof data.message?.content !== 'string' || !data.message.content.trim()) throw new Error('A resposta local não foi concluída. Tente uma pergunta mais específica.');
  return { reply:data.message.content.trim().slice(0,6500), model:LOCAL_CHAT_MODEL, provider:'ollama-local', promptVersion:chatPromptVersion, truncated:data.done_reason === 'length', sources:context.sources };
}
