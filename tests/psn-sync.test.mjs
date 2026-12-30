import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergePsnLibrary, createPsnSyncSession, startPsnAutoSync, PSN_SYNC_INTERVAL } from '../src/psn-sync.mjs';

test('PSN refresh replaces old earned IDs and preserves favorites, backlog and skipped games', () => {
  const old = {
    sonic: {completed: ['psn-1'],baseline: 8,favorite: true,status: 'backlog'},
    unavailable: {completed: ['psn-3'],favorite: true,status: 'playing'},
  };
  const fresh = mergePsnLibrary(old, [{id:'sonic',completed:['psn-1','psn-14'],earned:2,platinum:false}]);
  assert.deepEqual(fresh.sonic.completed, ['psn-1','psn-14']);
  assert.equal(fresh.sonic.baseline, 0);
  assert.equal(fresh.sonic.favorite, true);
  assert.equal(fresh.sonic.status, 'backlog');
  assert.deepEqual(fresh.unavailable, old.unavailable);
  assert.deepEqual(old.sonic.completed, ['psn-1']);
  assert.deepEqual(Object.keys(mergePsnLibrary(old, [{id:'new',completed:[],platinum:true}], true)), ['new']);
});

test('concurrent refreshes share a request; automatic focus is throttled but manual retry is allowed', async () => {
  let resolve, calls=0, time=0;
  const applied=[], states=[];
  const session=createPsnSyncSession({
    load: () => {calls++;return new Promise(r=>resolve=r);},
    apply: data=>applied.push(data),busy: state=>states.push(state),error:()=>{},now:()=>time,
  });
  const first=session.run('FixtureUser',{background:true});
  const duplicate=session.run('FixtureUser',{background:true});
  assert.equal(first,duplicate);
  await Promise.resolve();
  resolve({games:[]}); await first;
  assert.equal(calls,1); assert.equal(applied.length,1); assert.deepEqual(states,[true,false]);
  time=1000;
  assert.equal(await session.run('FixtureUser',{background:true}),null);
  const manual=session.run('FixtureUser'); await Promise.resolve(); resolve({games:[]}); await manual;
  assert.equal(calls,2);
  time=61001;
  const automatic=session.run('FixtureUser',{background:true}); await Promise.resolve(); resolve({games:[]}); await automatic;
  assert.equal(calls,3);
});

test('disconnect invalidates an outstanding response and a failed refresh does not apply data', async () => {
  let resolve, applied=0, message='';
  const session=createPsnSyncSession({load:()=>new Promise(r=>resolve=r),apply:()=>applied++,busy:()=>{},error:m=>message=m});
  const pending=session.run('FixtureUser'); await Promise.resolve();
  session.cancel(); resolve({games:[]}); await pending;
  assert.equal(applied,0); assert.equal(message,'');
  const failure=createPsnSyncSession({load:async()=>{throw new Error('PSN indisponível');},apply:()=>applied++,busy:()=>{},error:m=>message=m});
  await assert.rejects(failure.run('FixtureUser'), /PSN indisponível/);
  assert.equal(applied,0); assert.equal(message,'PSN indisponível');
});

test('automatic refresh respects tab visibility, returns online and stops queued work on cleanup', async () => {
  const window=new EventTarget(), document=new EventTarget();
  window.navigator={onLine:true}; document.visibilityState='visible';
  let first, tick, interval, calls=0;
  window.setTimeout=fn=>{first=fn;return 1;}; window.clearTimeout=()=>{};
  window.setInterval=(fn,ms)=>{tick=fn;interval=ms;return 2;}; window.clearInterval=()=>{};
  const stop=startPsnAutoSync({sync:async()=>calls++,window,document});
  assert.equal(interval,PSN_SYNC_INTERVAL);
  first(); await Promise.resolve(); assert.equal(calls,1);
  document.visibilityState='hidden'; tick(); window.dispatchEvent(new Event('focus')); await Promise.resolve(); assert.equal(calls,1);
  document.visibilityState='visible'; document.dispatchEvent(new Event('visibilitychange')); await Promise.resolve(); assert.equal(calls,2);
  window.navigator.onLine=false; tick(); await Promise.resolve(); assert.equal(calls,2);
  window.navigator.onLine=true; window.dispatchEvent(new Event('online')); await Promise.resolve(); assert.equal(calls,3);
  window.dispatchEvent(new Event('focus')); stop(); await Promise.resolve(); assert.equal(calls,3);
  window.dispatchEvent(new Event('focus')); tick(); await Promise.resolve(); assert.equal(calls,3);
});
