import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX, Music2, X, Heart, Sparkles, Gift, Star, Snowflake } from 'lucide-react';
import './styles.css';
import ChristmasRoom3D from './ChristmasRoom3D';

const gifts = [
  { id: 1, code: '1402', title: 'วันครบรอบบ', messages: ['จำไม่ได้หรอคะะ', 'จะงอนแล้วนะ', 'เสียใจที่สุดเลยนะ'], note: 'merry christmas and happy new year นะคะะ ขอให้เป็นการส่งท้ายปีที่ดีและการเริ่มต้นปีใหม่ด้วยกันที่ดีนะคะะ ขอให้ร่างกายแฟนแข็งแรงง สุขภาพจิตและกายดีขึ้นน รักนะคะะ จุ๊บบๆ' },
  { id: 2, code: '2501', title: 'รางวัลคนเก่งของเค้าา', hint: 'First day we met<3', messages: ['จำไม่ได้หรอคะะ', 'จะงอนแล้วนะ', 'เสียใจที่สุดเลยนะ'], note: 'เก่งมากกก นี่นะรางวัลคนเก่งง', reward: 'ไม่บอกหรอกก รอรับที่ชั้นนะะ' },
  { id: 3, title: 'คำถามสำคัญ', note: 'ไอ่เด็กนี่ เค้าคิดไว้แล้วแหละะ ว่ากว่าแกจะตอบถูกก  เค้าก็รักแฟนนะะ' }
];
const snowflakes = Array.from({length: 34}, (_,i)=>({left:`${(i*37)%100}%`,delay:`-${(i%11)*1.7}s`,duration:`${9+(i%8)}s`,size:`${8+(i%10)}px`,opacity:.35+(i%5)*.12}));
const ornaments = [
  {x:34,y:18,e:'🎁',r:-12},{x:63,y:23,e:'🎁',r:8},{x:22,y:38,e:'🎁',r:9},{x:77,y:39,e:'🎁',r:-8},
  {x:42,y:51,e:'🎁',r:7},{x:66,y:58,e:'🎁',r:-9},{x:26,y:66,e:'🎁',r:12}
];
const stockings = [{x:18,y:49,color:'red',emoji:'🧦'},{x:78,y:29,color:'green',emoji:'🧦'},{x:74,y:69,color:'cream',emoji:'🧦'}];

function App(){
  const [scene,setScene]=useState('envelope'); const [active,setActive]=useState(null); const [code,setCode]=useState(''); const [answer,setAnswer]=useState('');
  const [attempts,setAttempts]=useState({1:0,2:0}); const [error,setError]=useState(''); const [wrongLove,setWrongLove]=useState(0); const [opened,setOpened]=useState([]);
  const [rewardStep,setRewardStep]=useState(false); const [sound,setSound]=useState(true); const [music,setMusic]=useState(false); const [shaking,setShaking]=useState(false);
  const audioRef=useRef(null); const musicTimer=useRef(null); const noteIndex=useRef(0);
  const loveErrors=['ไม่รักจริงๆหรอคะะ','แน่ใจนะะ','คิดดูอีกทีมั้ยคะะ','แฟนนน','ให้ตอบใหม่'];

  const tone=(freq=660,duration=.16,type='sine',volume=.045)=>{ if(!sound)return; try{const C=window.AudioContext||window.webkitAudioContext; if(!audioRef.current)audioRef.current=new C(); const ctx=audioRef.current; if(ctx.state==='suspended')ctx.resume(); const o=ctx.createOscillator(),g=ctx.createGain(); o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+duration);}catch(e){} };
  const chime=()=>{tone(880,.22,'sine',.055);setTimeout(()=>tone(1175,.3,'sine',.04),100);};
  const startMusic=()=>{ if(!sound||music)return; setMusic(true); const melody=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5,880,783.99,659.25,587.33]; let i=0; const play=()=>{if(!sound)return; tone(melody[i%melody.length],.48,'triangle',.022); if(i%4===0)setTimeout(()=>tone(melody[(i+2)%melody.length]*2,.25,'sine',.009),90);i++;};play();musicTimer.current=setInterval(play,570); };
  const stopMusic=()=>{setMusic(false);clearInterval(musicTimer.current);};
  useEffect(()=>()=>clearInterval(musicTimer.current),[]);
  const toggleSound=()=>{setSound(v=>{if(v){stopMusic();return false;}return true;});};
  const openEnvelope=()=>{startMusic();tone(420,.22,'triangle');setTimeout(()=>tone(620,.25,'triangle'),140);setScene('room');};
  const chooseStocking=(id)=>{startMusic();chime();setActive(id);setCode('');setAnswer('');setError('');setRewardStep(false);setScene('gift');};
  const closeGift=()=>{setScene('room');setActive(null);setCode('');setAnswer('');setError('');setRewardStep(false);};
  const submitCode=()=>{const item=gifts.find(g=>g.id===active);if(code===item.code){chime();setError('');setScene('reveal');}else{const n=(attempts[active]||0)+1;setAttempts(a=>({...a,[active]:n}));setError(item.messages[Math.min(n-1,2)]);tone(180,.2,'square',.025);if(n>=3){setTimeout(()=>{closeGift();setAttempts(a=>({...a,[active]:0}));},1450);}}};
  const submitLove=()=>{const normalized=answer.trim().replace(/[\s!！?？~ๆ♡♥<3]+/g,'').toLowerCase();if(normalized.includes('รัก')||normalized.includes('love')||normalized.includes('รักเธอ')){chime();setError('');setScene('reveal');}else{setShaking(true);setError(loveErrors[wrongLove%loveErrors.length]);setWrongLove(v=>v+1);tone(150,.18,'square',.03);setTimeout(()=>setShaking(false),520);}};
  const collect=()=>{setOpened(a=>a.includes(active)?a:[...a,active]);chime();closeGift();};
  const stars=Array.from({length:18},(_,i)=><i key={i} className="twinkle" style={{left:`${(i*47)%100}%`,top:`${(i*31)%100}%`,animationDelay:`-${i*.37}s`}}>✦</i>);

  return <main className={`app ${shaking?'shake':''}`}>
    <div className="ambient-glow"/><div className="snow-layer" aria-hidden="true">{snowflakes.map((s,i)=><span key={i} style={s}>❄</span>)}</div>
    <div className="top-controls"><button aria-label="เปิดหรือปิดเสียง" onClick={toggleSound} className="round-control">{sound?<Volume2/>:<VolumeX/>}</button><button aria-label="เพลงเปียโน" onClick={()=>{if(music)stopMusic();else{setSound(true);startMusic();}}} className={`round-control ${music?'playing':''}`}><Music2/></button></div>
    <AnimatePresence mode="wait">
      {scene==='envelope'&&<motion.section key="envelope" className="envelope-screen" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0,scale:1.08}}>
        <div className="intro-copy"><span className="eyebrow">A LITTLE SURPRISE FOR YOU</span><h1>Someone sent you<br/><em>a little love.</em></h1><p>มีของขวัญเล็ก ๆ รอแฟนอยู่นะ ♡</p></div>
        <motion.button className="envelope" onClick={openEnvelope} initial={{y:35,rotate:-3,scale:.9}} animate={{y:[0,-10,0],rotate:[-2,1,-2],scale:1}} transition={{duration:3,repeat:Infinity,ease:'easeInOut'}} whileTap={{scale:.95}}>
          <div className="env-stripes"/><div className="env-flap"/><div className="env-front"><span className="env-holly">✿</span><strong>Merry<br/>Christmas</strong><span className="env-heart">♥</span></div><span className="env-seal">♡</span>
        </motion.button>
        <motion.button className="open-button" onClick={openEnvelope} whileTap={{scale:.96}}>Open Me <Heart size={16} fill="currentColor"/></motion.button>
        <p className="bottom-whisper">กดเพื่อรับความรักจากชั้นไปป</p>
      </motion.section>}

      {scene==='room'&&<motion.section key="room" className="room-screen" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:.96}}>
        <div className="room-heading"><span className="eyebrow">MERRY CHRISTMAS, MY LOVE</span><h2>a little thing for you <span>♡</span></h2><p>แด่แฟนที่น่ารักของเค้าา</p></div>
        <div className="room-scene storybook-scene">
          <ChristmasRoom3D onSock={chooseStocking} opened={opened}/>
        </div>
        <div className="room-footer"><span>แตะถุงเท้าเพื่อเปิดของขวัญ</span><div className="progress-dots">{[1,2,3].map(n=><i key={n} className={opened.includes(n)?'done':''}>{opened.includes(n)?'♥':'♡'}</i>)}</div></div>
        {opened.length===3&&<motion.div className="all-done" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}><Sparkles/> เปิดครบแล้ว ขอบคุณที่เป็นรอยยิ้มของเค้านะ ♡</motion.div>}
      </motion.section>}

      {scene==='gift'&&active&&<motion.section key={`gift-${active}`} className="gift-screen" initial={{opacity:0,scale:.92}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:.92}}>
        <button className="close-button" onClick={closeGift}><X/></button><div className="gift-backdrop-sparkles">{stars}</div>
        <motion.div className="big-gift" initial={{y:70,scale:.6}} animate={{y:0,scale:1}} transition={{type:'spring',stiffness:150,damping:12}}><div className="gift-lid"/><div className="gift-box"><div className="gift-ribbon-v"/><div className="gift-ribbon-h"/><div className="gift-bow">🎀</div></div></motion.div>
        <motion.div className="gift-card" initial={{y:30,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:.3}}>
          <span className="card-kicker">♡♡♡♡♡♡♡♡♡♡♡♡♡♡♡♡♡♡♡♡</span><h2>{gifts[active-1].title}</h2>
          {active===3?<><p className="question">แกรักชั้นมั้ยยย</p><input className="answer-input" value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>e.key==='Enter'&&submitLove()} placeholder="ตอบดีๆนะะ ♡" autoFocus/><button className="primary-button" onClick={submitLove}>♡</button></>:<><p className="prompt">จะจำได้มั้ยย จำได้รึเปล่าา</p><div className="pin-dots">{[0,1,2,3].map(i=><span key={i} className={code.length>i?'filled':''}>{code[i]?'●':' '}</span>)}</div><input className="code-input" inputMode="numeric" pattern="[0-9]*" maxLength={4} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,4))} onKeyDown={e=>e.key==='Enter'&&code.length===4&&submitCode()} placeholder="ใส่รหัส 4 หลัก" autoFocus/>{active===2&&<p className="hint">คำใบ้: <em>First day we met&lt;3</em></p>}<button className="primary-button" disabled={code.length!==4} onClick={submitCode}>ยืนยัน <span>›</span></button></>}
          <AnimatePresence>{error&&<motion.p className="error-message" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}>{error}</motion.p>}</AnimatePresence>
        </motion.div>
      </motion.section>}

      {scene==='reveal'&&active&&<motion.section key={`reveal-${active}`} className="reveal-screen" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
        <div className="reveal-sparkles">{Array.from({length:30},(_,i)=><span key={i} style={{left:`${(i*29)%100}%`,top:`${(i*43)%100}%`,animationDelay:`-${i*.2}s`}}>✦</span>)}</div>
        <motion.div className="opened-box" initial={{scale:.4,y:90,rotate:-8}} animate={{scale:1,y:0,rotate:0}} transition={{type:'spring',stiffness:110,damping:10}}><div className="open-lid">🎀</div><div className="open-box-body"><span>♡</span></div></motion.div>
        <motion.div className="letter-card" initial={{y:55,opacity:0}} animate={{y:0,opacity:1}} transition={{delay:.55}}>
          <div className="letter-holly">✿　✧　✿</div><span className="card-kicker">WITH ALL MY LOVE</span>
          {active===2&&!rewardStep?<><h2>เก่งมากกก</h2><p className="letter-text">นี่นะรางวัลคนเก่งง</p><button className="primary-button red" onClick={()=>{setRewardStep(true);chime();}}>รับรางวัล ♡</button></>:<><h2>{active===1?'Merry Christmas ♡':active===2?'Surprise!':'♡'}</h2><p className="letter-text">{active===2?gifts[1].reward:gifts[active-1].note}</p><button className="primary-button" onClick={collect}>เก็บ ♡</button></>}
        </motion.div>
        <div className="reveal-footer">a little something, just for you</div>
      </motion.section>}
    </AnimatePresence>
    <footer className="site-footer">made with <Heart size={11} fill="currentColor"/> just for you</footer>
  </main>
}

createRoot(document.getElementById('root')).render(<App/>);
