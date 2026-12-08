/* =====================================================================
   Friends Stars · catálogo de personajes por rareza y cápsulas sorpresa
   Este archivo solo tiene DATOS y la lógica pura de las cápsulas:
   el juego (index.html) lo lee como window.FS_CHARS.
   ===================================================================== */
window.FS_CHARS=(function(){
  'use strict';
  // p = probabilidad (%) de cada rareza al abrir una cápsula
  // bonus = bonificación del personaje · dup = monedas si te sale repetido
  const RARITY={
    comun: {n:'Común',      p:60,bonus:0,  col:'#8f9bc2',dup:40},
    super: {n:'Súper',      p:25,bonus:.15,col:'#2f9bff',dup:80},
    mega:  {n:'Mega',       p:12,bonus:.30,col:'#b04dff',dup:150},
    legend:{n:'Legendario', p:3, bonus:.50,col:'#ffb800',dup:400},
  };
  const ORDER=['comun','super','mega','legend'];
  // tipos de bonificación: monedas (al acabar la partida), trofeos (al acabar) o velocidad (al correr)
  const BONUSN={monedas:'monedas',trofeos:'trofeos',velocidad:'velocidad'};
  // habilidades pasivas: solo los legendarios
  const PASSIVES={
    coraza:{n:'Coraza de roca',d:'Empieza cada vida con un escudo de 40.'},
    estrella:{n:'Magia estelar',d:'Empieza cada vida con el Súper a la mitad y lo carga un 25% más rápido.'},
    fenix:{n:'Llama fénix',d:'Se cura el doble de rápido y empieza a curarse antes.'},
  };
  // av = cuerpo y súper que usa · trim = color de su gorro/orejas/antena · pat = dibujo del cuerpo
  const LIST=[
    {id:'bolita', n:'Bolita',          av:'bolita',rar:'comun'},
    {id:'gatito', n:'Gatito Ninja',    av:'gatito',rar:'comun'},
    {id:'robot',  n:'Robot',           av:'robot', rar:'comun'},
    {id:'mago',   n:'Mago',            av:'mago',  rar:'comun'},
    {id:'dino',   n:'Dinosaurio',      av:'dino',  rar:'comun'},
    {id:'astro',  n:'Astronauta',      av:'astro', rar:'comun'},
    {id:'pirata', n:'Pirata',          av:'pirata',rar:'comun'},
    {id:'gato_rayo',  n:'Gatito Relámpago',av:'gatito',rar:'super',bonus:'velocidad',trim:'#ffd23f',pat:'rayos'},
    {id:'dino_lava',  n:'Dino Lava',       av:'dino',  rar:'super',bonus:'monedas',  trim:'#ff5a1f',pat:'lunares'},
    {id:'pirata_coral',n:'Pirata Coral',   av:'pirata',rar:'super',bonus:'trofeos',  trim:'#ff8fc7',pat:'rayas'},
    {id:'mago_hielo', n:'Mago de Hielo',   av:'mago',  rar:'super',bonus:'monedas',  trim:'#7fe3ff',pat:'estrellas'},
    {id:'astro_nebula',n:'Astro Nebulosa', av:'astro', rar:'mega', bonus:'velocidad',trim:'#c46bff',pat:'estrellas'},
    {id:'robot_turbo',n:'Robot Turbo',     av:'robot', rar:'mega', bonus:'monedas',  trim:'#4ee06b',pat:'rayas'},
    {id:'gato_arcoiris',n:'Gatito Arcoíris',av:'gatito',rar:'mega',bonus:'trofeos',  trim:'arcoiris',pat:'lunares'},
    {id:'rey_dino',   n:'Rey Dino Dorado', av:'dino',  rar:'legend',bonus:'trofeos', trim:'#ffd23f',pat:'estrellas',passive:'coraza'},
    {id:'gran_mago',  n:'Gran Mago Estelar',av:'mago', rar:'legend',bonus:'monedas', trim:'#ffd23f',pat:'estrellas',passive:'estrella'},
    {id:'capitana_fenix',n:'Capitana Fénix',av:'pirata',rar:'legend',bonus:'monedas',trim:'#ff5a1f',pat:'rayos',passive:'fenix'},
  ];
  const CAPSULE={price:150,pity:25}; // precio en monedas · legendario seguro como mucho cada 25 cápsulas
  const byId=id=>LIST.find(c=>c.id===id)||LIST[0];
  const bonusOf=c=>c&&c.bonus?RARITY[c.rar].bonus:0;
  // probabilidad ponderada: tira un número de 0 a 100 y mira en qué tramo cae
  function rollRarity(rng){let r=rng()*100;for(const k of ORDER){r-=RARITY[k].p;if(r<0)return k;}return 'comun';}
  // personaje al azar para los bots (con las mismas probabilidades)
  function randomChar(rng){const rar=rollRarity(rng),pool=LIST.filter(c=>c.rar===rar);return pool[Math.floor(rng()*pool.length)];}
  // abre una cápsula: cobra, elige rareza (o la garantiza), personaje, y convierte los repetidos en monedas
  function openCapsule(state,rng){
    rng=rng||Math.random;
    if(!state||state.coins<CAPSULE.price)return null;
    state.coins-=CAPSULE.price;state.capsules=(state.capsules|0)+1;
    const pity=(state.pity|0)+1>=CAPSULE.pity;   // 24 sin legendario → la 25ª lo trae seguro
    const rar=pity?'legend':rollRarity(rng);
    let pool=LIST.filter(c=>c.rar===rar);
    if(pity){const nuevos=pool.filter(c=>!state.chars.includes(c.id));if(nuevos.length)pool=nuevos;}
    const ch=pool[Math.floor(rng()*pool.length)];
    state.pity=rar==='legend'?0:(state.pity|0)+1;
    const dup=state.chars.includes(ch.id);let coins=0;
    if(dup){coins=RARITY[rar].dup;state.coins+=coins;}else state.chars.push(ch.id);
    return {ch,rar,dup,coins,pity};
  }
  return {RARITY,ORDER,BONUSN,PASSIVES,LIST,CAPSULE,byId,bonusOf,rollRarity,randomChar,openCapsule};
})();
