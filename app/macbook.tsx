'use client';
import {useEffect,useRef,useState} from 'react';
export default function Macbook({progress}:{progress:number}){
 const host=useRef<HTMLDivElement>(null);const value=useRef(progress);
 useEffect(()=>{value.current=progress},[progress]);
 const [fallback,setFallback]=useState(false);
 useEffect(()=>{let disposed=false;let cleanup=()=>{};
 import('./macbook-scene').then(({createScene})=>{if(!disposed&&host.current){try{cleanup=createScene(host.current,()=>value.current)}catch{setFallback(true)}}}).catch(()=>setFallback(true));
 return()=>{disposed=true;cleanup()};},[]);
 return <div className="macbook-canvas" ref={host}>{fallback&&<div className="webgl-fallback"><span>NICOLAS KOCHER</span><h3>Full-Stack.<br/>KI-Agenten.<br/>Qualität.</h3><p>Angular · Spring Boot · MCP · Playwright</p><a href="#arbeiten">Meine Arbeiten entdecken ↗</a></div>}</div>
}
