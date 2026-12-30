import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createJourneyBackup, parseJourneyBackup, planJourneyRestore, persistJourney, readJourneyNotes } from '../src/journey.mjs';
import { linkRawgToPsn, linkedGameId } from '../src/game-identity.mjs';
import { mergePsnLibrary } from '../src/psn-sync.mjs';

const trophy = { id: 'psn-0', name: 'Fixture', type: 'bronze', steps: ['Complete the fixture'] };
const guide = { summary: 'Fixture', phases: [{title:'Fixture'}], sources: [{url:'https://example.com/fixture'}], trophies:[trophy] };
const psn = { id:'psn-NPWR00001_00', npCommunicationId:'NPWR00001_00', title:'Fixture PS5', platform:'PS5', trophies:[trophy], completed:['psn-0'], total:1, earned:1 };
const rawg = {id:'rawg-123', rawgId:123, title:'Fixture PS5'};
const entry = (game, extra={}) => ({game, status:'playing', baseline:0, completed:[], favorite:false, ...extra});
const current = () => ({ library:{[psn.id]:entry(psn,{completed:['psn-0']})}, roadmaps:{[psn.id]:guide}, notes:{[psn.id]:'Current note'}, profile:{onlineId:'FixturePlayer'}, preferences:{spoilers:false,demo:false} });

test('backup roundtrip contains notes; legacy backups remain readable and invalid/credential payloads are refused', () => {
  const backup=createJourneyBackup(current());
  assert.deepEqual(parseJourneyBackup(JSON.stringify(backup)),backup);
  const legacy={library:{},roadmaps:{},profile:null,exportedAt:new Date().toISOString()};
  assert.deepEqual(parseJourneyBackup(JSON.stringify(legacy)).notes,{});
  for (const patch of [{version:999},{OPENAI_API_KEY:'fixture'}, {notes:{a:1}}, {roadmaps:{bad:{}}}, {library:{x:entry({...rawg,id:'other'})}}, {library:{[psn.id]:entry({...psn,trophies:{bad:true}})}}, {roadmaps:{[psn.id]:{...guide,phases:[{title:'Fixture',tasks:{bad:true}}]}}}]) assert.throws(()=>parseJourneyBackup(JSON.stringify({...backup,...patch})));
  assert.throws(()=>parseJourneyBackup('{"library":{},"roadmaps":{},"exportedAt":"2026-12-30","__proto__":{}}'));
  assert.throws(()=>parseJourneyBackup(JSON.stringify({...backup,notes:{a:'x'.repeat(100001)}})));
});

test('restore adds missing content without overwriting newer progress, notes, guide, account or spoiler preference', () => {
  const before=current(), backup=createJourneyBackup({ ...before, library:{...before.library,[rawg.id]:entry(rawg),[psn.id]:entry(psn)}, roadmaps:{[psn.id]:{...guide,summary:'Old'},[rawg.id]:guide},notes:{[psn.id]:'Old note',[rawg.id]:'Recovered'},profile:{onlineId:'OldFixture'},preferences:{spoilers:true} });
  const plan=planJourneyRestore(before,parseJourneyBackup(JSON.stringify(backup)));
  assert.deepEqual(plan.next.library[psn.id].completed,['psn-0']);
  assert.equal(plan.next.roadmaps[psn.id].summary,'Fixture');
  assert.equal(plan.next.notes[psn.id],'Current note');
  assert.equal(plan.next.notes[rawg.id],'Recovered');
  assert.equal(plan.next.profile.onlineId,'FixturePlayer');
  assert.equal(plan.next.preferences.spoilers,false);
  assert.equal(plan.summary.gamesAdded,1);
  assert.equal(plan.summary.gamesKept,1);
  assert.equal(plan.summary.roadmapsAdded,1);
});

function storageFixture() {
  const values = new Map();
  return { values, get length(){return values.size;}, key:(i)=>[...values.keys()][i], getItem:(key)=>values.get(key)??null, setItem:(key,value)=>values.set(key,value), removeItem:(key)=>values.delete(key) };
}
test('persistence keeps a recovery copy and rolls back a partial write if quota fails', () => {
  const storage=storageFixture(), before=current();
  persistJourney(storage,before);
  assert.deepEqual(readJourneyNotes(storage),before.notes);
  const oldValues=new Map(storage.values), next={...before,notes:{[psn.id]:'New note'}};
  const set=storage.setItem; let failed=false;
  storage.setItem=(key,value)=>{if(!failed && key==='platina-spoilers-v1'){failed=true;throw new Error('Quota');} return set(key,value);};
  assert.throws(()=>persistJourney(storage,next,before),/armazenamento/);
  assert.deepEqual(storage.values,oldValues);
  persistJourney(storage,next,before);
  assert.equal(JSON.parse(storage.getItem('platina-recovery-v1')).notes[psn.id],'Current note');
  assert.equal(readJourneyNotes(storage)[psn.id],'New note');
});

test('confirmed RAWG link preserves authoritative PSN progress, favorite, both notes and future sync mapping', () => {
  const before=current(); before.library[rawg.id]=entry(rawg,{favorite:true,completed:['manual-99']}); before.notes[rawg.id]='Catalog note';
  const next=linkRawgToPsn(before,rawg,psn.id);
  assert.equal(next.library[rawg.id],undefined);
  assert.deepEqual(next.library[psn.id].completed,['psn-0']);
  assert.equal(next.library[psn.id].favorite,true);
  assert.match(next.notes[psn.id],/Current note[\s\S]*Catalog note/);
  assert.equal(linkedGameId(next.library,rawg.id),psn.id);
  assert.equal(linkedGameId(mergePsnLibrary(next.library,[psn]),rawg.id),psn.id);
  assert.equal(before.library[rawg.id].favorite,true);
});

test('link rejects other platforms, conflicting guides and mismatched trophy lists instead of losing content', () => {
  const before=current(); before.roadmaps[rawg.id]=guide;
  assert.throws(()=>linkRawgToPsn(before,rawg,psn.id),/dois jogos/);
  delete before.roadmaps[psn.id];
  const next=linkRawgToPsn(before,rawg,psn.id);
  assert.equal(next.roadmaps[psn.id],guide);
  assert.equal(next.roadmaps[rawg.id],undefined);
  before.roadmaps[rawg.id]={...guide,trophies:[{...trophy,name:'Other game'}]};
  assert.throws(()=>linkRawgToPsn(before,rawg,psn.id),/não corresponde/);
  before.library[psn.id].game={...psn,platform:'PS4'};
  assert.throws(()=>linkRawgToPsn(before,rawg,psn.id),/edição PS5/);
});

test('imported links cannot hide a current RAWG entry or collide with another saved mapping', () => {
  const before=current(); before.library[rawg.id]=entry(rawg);
  const backup=createJourneyBackup({...current(),library:{[psn.id]:entry(psn,{linkedRawgIds:[rawg.id]})}});
  delete before.library[psn.id];
  const plan=planJourneyRestore(before,parseJourneyBackup(JSON.stringify(backup)));
  assert.deepEqual(plan.next.library[psn.id].linkedRawgIds,[]);
  assert.equal(plan.next.library[rawg.id].game.id,rawg.id);
  const linked=current(); linked.library[psn.id].linkedRawgIds=[rawg.id]; delete linked.roadmaps[psn.id];
  const oldBackup=createJourneyBackup({...current(),library:{[rawg.id]:entry(rawg)},roadmaps:{[rawg.id]:{...guide,trophies:[{...trophy,name:'Different edition'}]}},notes:{[rawg.id]:'Recovered'}});
  const linkedPlan=planJourneyRestore(linked,oldBackup);
  assert.equal(linkedPlan.next.library[rawg.id],undefined);
  assert.equal(linkedPlan.summary.roadmapsSkipped,1);
  assert.equal(linkedPlan.next.notes[psn.id],'Current note');
});
