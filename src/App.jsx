import { useState, useEffect, useMemo } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RTooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import {
  FileText, Settings, Palette, LayoutList, Download, ChevronDown, GripVertical, Plus, Trash2,
  Building2, Mail, Phone, Globe, Calendar, Hash, AlertTriangle, CheckCircle, Clock, Package,
  Cpu, Factory, Shield, DollarSign, BarChart3, Layers, Send, Image, Type, X, Check, Edit3,
  FileDown, Eye, Table, FileSpreadsheet, Printer, Link, History, Zap, ArrowRight, TrendingDown,
  ZoomIn, ZoomOut, ExternalLink, ClipboardCheck, Info, Paintbrush, PanelTop, Ruler, Save,
  RotateCcw, Pen, BookOpen, HelpCircle, ChevronRight, Copy, Upload
} from "lucide-react";

/* ═══ TOKENS ═══ */
const C={blue50:"#F5F8FF",blue300:"#D0D7F8",blue600:"#5767EC",blue900:"#11152F",orange50:"#FEF5EE",orange300:"#F8B689",orange600:"#F59756",grey50:"#FCFCFE",grey100:"#F3F4F6",grey200:"#E5E7EB",grey600:"#858CA0",grey900:"#434650",white:"#FFFFFF",green:"#32D583",yellow:"#FDB023",red:"#F97066"};
const CC=[C.blue600,C.orange600,C.grey600,C.green,C.yellow,C.red];
const fmt=(n,d=2)=>n.toLocaleString("de-DE",{minimumFractionDigits:d,maximumFractionDigits:d});

/* ═══ DATA SOURCE MAPPING ═══ */
const SEC_SOURCES={
  cover:{label:"Dashboard",color:"#5767EC"},
  summary:{label:"Sourcing + Flexible Calc",color:"#F59756"},
  batches:{label:"Sourcing + Flexible Calc",color:"#F59756"},
  bom:{label:"Design + Sourcing",color:"#5767EC"},
  pcb:{label:"Design · PCB",color:"#5767EC"},
  costs:{label:"Flexible Calc + Sourcing",color:"#F59756"},
  routing:{label:"Manufacturing",color:"#858CA0"},
  services:{label:"Manufacturing",color:"#858CA0"},
  terms:{label:"Settings",color:"#434650"},
  signature:{label:"Settings",color:"#434650"},
};

/* ═══ LAYOUT PRESETS — each dramatically different ═══ */
const LAYOUTS = [
  { id:"modern", name:"Modern minimal", desc:"Clean gradients, generous whitespace, soft corners",
    cover:{bg:"gradient",align:"left",padY:48}, head:{style:"line",color:"primary20"}, card:{bg:"primary06",border:"primary18",radius:12}, font:"'Inter',sans-serif", fontId:"inter",
    secPad:30, radius:12, divider:"line", tableHead:"primary06", stripe:true, palette:{primary:C.blue600,accent:C.orange600,bg:C.white} },
  { id:"classic", name:"Classic corporate", desc:"Traditional headers, structured borders, formal feel",
    cover:{bg:"solid",align:"center",padY:56}, head:{style:"underline-thick",color:"primary"}, card:{bg:"white",border:"grey200",radius:4}, font:"'Georgia',serif", fontId:"georgia",
    secPad:28, radius:4, divider:"thick", tableHead:"grey100", stripe:false, palette:{primary:"#1a365d",accent:"#c05621",bg:C.white} },
  { id:"bold", name:"Bold & vibrant", desc:"Strong color blocks, large type, high energy",
    cover:{bg:"full-bleed",align:"left",padY:52}, head:{style:"color-block",color:"primary"}, card:{bg:"primary10",border:"primary30",radius:14}, font:"'Space Grotesk',sans-serif", fontId:"space",
    secPad:32, radius:14, divider:"color-bar", tableHead:"primary12", stripe:true, palette:{primary:"#6d28d9",accent:"#f59e0b",bg:C.white} },
  { id:"elegant", name:"Elegant serif", desc:"Refined typography, thin rules, luxurious spacing",
    cover:{bg:"white-border",align:"center",padY:64}, head:{style:"thin-rule",color:"grey600"}, card:{bg:"grey50",border:"grey100",radius:2}, font:"'Merriweather',serif", fontId:"merriweather",
    secPad:36, radius:2, divider:"ornament", tableHead:"grey50", stripe:false, palette:{primary:"#374151",accent:"#92400e",bg:C.white} },
  { id:"compact", name:"Compact data-dense", desc:"Max info per page, engineering-focused, minimal chrome",
    cover:{bg:"inline",align:"left",padY:20}, head:{style:"inline",color:"primary"}, card:{bg:"white",border:"grey200",radius:3}, font:"'IBM Plex Sans',sans-serif", fontId:"ibm",
    secPad:16, radius:3, divider:"dotted", tableHead:"grey100", stripe:true, palette:{primary:C.blue600,accent:C.orange600,bg:C.white} },
];
const FONTS=[{id:"inter",name:"Inter",f:"'Inter',sans-serif"},{id:"georgia",name:"Georgia",f:"'Georgia',serif"},{id:"space",name:"Space Grotesk",f:"'Space Grotesk',sans-serif"},{id:"merriweather",name:"Merriweather",f:"'Merriweather',serif"},{id:"ibm",name:"IBM Plex Sans",f:"'IBM Plex Sans',sans-serif"},{id:"roboto",name:"Roboto",f:"'Roboto',sans-serif"}];

/* ═══ INITIAL DATA ═══ */
const I_ITEMS=[{id:1,mpn:"STM32F407VGT6",desc:"ARM Cortex-M4 MCU 168MHz",qty:500,price:8.42,lead:12,life:"Active",cat:"IC",src:3},{id:2,mpn:"GRM188R71H104KA93D",desc:"MLCC 100nF 50V 0603",qty:25000,price:0.012,lead:4,life:"Active",cat:"Passive",src:5},{id:3,mpn:"ERJ-3EKF1001V",desc:"Resistor 1kΩ 0603 1%",qty:15000,price:0.005,lead:4,life:"Active",cat:"Passive",src:4},{id:4,mpn:"SN74LVC1G08DBVR",desc:"Single 2-Input AND Gate",qty:1000,price:0.34,lead:8,life:"Active",cat:"IC",src:3},{id:5,mpn:"LM1117IMPX-3.3",desc:"LDO Reg 3.3V 800mA",qty:500,price:0.62,lead:16,life:"NRND",cat:"IC",src:2},{id:6,mpn:"USB3320C-EZK-TR",desc:"USB 2.0 PHY ULPI",qty:500,price:2.85,lead:20,life:"Active",cat:"IC",src:1},{id:7,mpn:"744771133",desc:"Power Inductor 33µH",qty:1000,price:0.48,lead:6,life:"Active",cat:"Passive",src:3},{id:8,mpn:"ECS-.327-12.5-34B-TR",desc:"Crystal 32.768kHz",qty:500,price:0.35,lead:10,life:"Active",cat:"Passive",src:2}];
const I_COSTS={material:6842.50,manufacturing:3250.00,overhead:975.00,nre:1500.00,excess:420.00,margin:1948.13};
const I_BATCHES=[{batch:100,unit:38.42,total:3842,mat:52,mfg:28,oh:8,mar:12},{batch:250,unit:32.15,total:8037,mat:53,mfg:26,oh:7,mar:14},{batch:500,unit:28.87,total:14435,mat:53,mfg:25,oh:7,mar:15},{batch:1000,unit:25.93,total:25930,mat:54,mfg:24,oh:7,mar:15},{batch:2500,unit:23.10,total:57750,mat:55,mfg:23,oh:6,mar:16}];
const I_STEPS=[{id:1,name:"Board fab",dur:"5d",site:"Supplier",cost:1250},{id:2,name:"Solder paste",dur:"0.5d",site:"In-house",cost:85},{id:3,name:"SMT placement",dur:"1d",site:"In-house",cost:420},{id:4,name:"Reflow",dur:"0.5d",site:"In-house",cost:120},{id:5,name:"AOI",dur:"0.5d",site:"In-house",cost:180},{id:6,name:"THT insertion",dur:"1d",site:"In-house",cost:350},{id:7,name:"Wave solder",dur:"0.5d",site:"In-house",cost:95},{id:8,name:"ICT",dur:"0.5d",site:"In-house",cost:210},{id:9,name:"Final assembly",dur:"2d",site:"In-house",cost:380},{id:10,name:"Functional test",dur:"1d",site:"In-house",cost:160}];
const I_RISKS=[{id:1,sev:"high",text:"USB3320C-EZK-TR — 20-wk lead, single source, 120 pcs in stock."},{id:2,sev:"medium",text:"LM1117IMPX-3.3 is NRND — plan alternate for next revision."},{id:3,sev:"low",text:"STM32F407VGT6 pricing from Q1 2026 — confirm for orders after April."}];
const I_SVCS=[{id:"xray",name:"X-Ray inspection",desc:"BGA & hidden joint verification",base:180,per:0.35,on:false,color:C.blue600},{id:"conformal",name:"Conformal coating",desc:"Moisture protection",base:0,per:1.20,on:false,color:C.orange600},{id:"burnin",name:"Burn-in test (48h)",desc:"Early failure screening",base:500,per:0.85,on:false,color:C.yellow},{id:"flying",name:"Flying probe test",desc:"No-fixture verification",base:0,per:0.55,on:true,color:C.grey600}];
const I_TERMS=[{id:1,title:"Validity",text:"This quotation is valid for 30 days from issue."},{id:2,title:"Payment",text:"Net 30 days from invoice. All amounts in EUR."},{id:3,title:"Lead time",text:"Standard lead times from order confirmation. Subject to availability."},{id:4,title:"NRE",text:"Non-recurring charges invoiced on confirmation, non-refundable."},{id:5,title:"Quality",text:"IPC-A-610 Class 2. RoHS and REACH compliant."},{id:6,title:"Shipping",text:"EXW unless otherwise agreed. Shipping not included."}];
const I_SECS=[{key:"cover",label:"Cover page",on:true},{key:"summary",label:"Executive summary",on:true},{key:"batches",label:"Batch pricing",on:true},{key:"bom",label:"Bill of materials",on:true},{key:"pcb",label:"PCB design preview",on:true},{key:"costs",label:"Cost breakdown",on:true},{key:"routing",label:"Process routing",on:true},{key:"services",label:"Optional services",on:true},{key:"terms",label:"Terms & conditions",on:true},{key:"signature",label:"Signature & acceptance",on:true}];
const SEC_ICONS={cover:FileText,summary:BarChart3,batches:DollarSign,bom:Cpu,pcb:Cpu,costs:Layers,routing:Factory,services:Zap,terms:Shield,signature:Pen,custom:Type};

/* ═══ TINY COMPONENTS ═══ */
const Toggle=({on,set,label,sm})=><label style={{display:"flex",alignItems:"center",gap:7,cursor:"pointer",fontSize:sm?10:12,color:C.blue900,userSelect:"none"}}><div onClick={e=>{e.preventDefault();set(!on)}} style={{width:sm?28:34,height:sm?15:18,borderRadius:9,padding:1.5,background:on?C.blue600:"#D1D5DB",transition:"background 200ms",cursor:"pointer",flexShrink:0}}><div style={{width:sm?12:15,height:sm?12:15,borderRadius:8,background:"#fff",transform:on?`translateX(${sm?13:16}px)`:"translateX(0)",transition:"transform 200ms",boxShadow:"0 1px 2px rgba(0,0,0,.15)"}}/></div>{label}</label>;
const Badge=({children,color=C.blue600,sz="sm"})=><span style={{display:"inline-flex",alignItems:"center",gap:2,fontSize:sz==="xs"?8:10,fontWeight:600,padding:sz==="xs"?"1px 5px":"2px 7px",borderRadius:99,background:color+"15",color,whiteSpace:"nowrap"}}>{children}</span>;
const Pill=({active,onClick,children,color=C.blue600})=><button onClick={onClick} style={{padding:"4px 10px",borderRadius:6,fontSize:10,fontWeight:600,cursor:"pointer",border:`1.5px solid ${active?color:C.grey200}`,background:active?color+"10":C.white,color:active?color:C.grey600,transition:"all 150ms"}}>{children}</button>;
const STab=({icon:I,label,active,onClick,cnt})=><button onClick={onClick} style={{display:"flex",alignItems:"center",gap:6,width:"100%",padding:"7px 9px",border:"none",borderRadius:6,cursor:"pointer",background:active?C.blue600+"10":"transparent",color:active?C.blue600:C.grey600,fontSize:11,fontWeight:active?600:400,textAlign:"left"}}><I size={13}/><span style={{flex:1}}>{label}</span>{cnt!=null&&<span style={{fontSize:8,background:C.grey100,padding:"1px 4px",borderRadius:5,color:C.grey600}}>{cnt}</span>}</button>;
const Field=({label,icon:I,value,onChange,small,help})=><div style={{marginBottom:small?6:9}}>{label&&<label style={{display:"flex",alignItems:"center",gap:3,fontSize:9,color:C.grey600,marginBottom:2,fontWeight:500}}>{I&&<I size={9}/>}{label}{help&&<Tip text={help}/>}</label>}<input value={value} onChange={e=>onChange(e.target.value)} style={{width:"100%",padding:small?"4px 7px":"6px 9px",borderRadius:5,border:`1px solid ${C.grey200}`,fontSize:small?10:12,color:C.blue900,outline:"none",boxSizing:"border-box"}} onFocus={e=>e.target.style.borderColor=C.blue600} onBlur={e=>e.target.style.borderColor=C.grey200}/></div>;
const Slider=({label,value,onChange,min=0,max=100,unit="",color=C.blue600})=><div style={{marginBottom:8}}><div style={{display:"flex",justifyContent:"space-between",fontSize:9,color:C.grey600,marginBottom:2}}><span>{label}</span><span style={{fontWeight:600,color:C.blue900}}>{value}{unit}</span></div><input type="range" min={min} max={max} value={value} onChange={e=>onChange(Number(e.target.value))} style={{width:"100%",accentColor:color,height:3}}/></div>;

/* ═══ TOOLTIP ═══ */
const Tip=({text})=>{
  const[show,setShow]=useState(false);
  return <span style={{position:"relative",display:"inline-flex"}} onMouseEnter={()=>setShow(true)} onMouseLeave={()=>setShow(false)}>
    <HelpCircle size={10} color={C.grey600} style={{cursor:"help"}}/>
    {show&&<div style={{position:"absolute",bottom:"calc(100% + 6px)",left:"50%",transform:"translateX(-50%)",background:C.blue900,color:"#fff",fontSize:9,padding:"6px 10px",borderRadius:6,width:200,lineHeight:1.5,zIndex:99,boxShadow:"0 4px 12px rgba(0,0,0,.2)",pointerEvents:"none"}}>{text}<div style={{position:"absolute",top:"100%",left:"50%",transform:"translateX(-50%)",width:0,height:0,borderLeft:"5px solid transparent",borderRight:"5px solid transparent",borderTop:`5px solid ${C.blue900}`}}/></div>}
  </span>;
};

/* ═══ INLINE EDITABLE ═══ */
const Editable=({value,onChange,style:s={},tag:T="span"})=>{
  const[ed,setEd]=useState(false);const[d,setD]=useState(value);
  useEffect(()=>setD(value),[value]);
  if(ed) return <input autoFocus value={d} onChange={e=>setD(e.target.value)} onBlur={()=>{onChange(d);setEd(false)}} onKeyDown={e=>{if(e.key==="Enter"){onChange(d);setEd(false)}}} style={{...s,border:"none",borderBottom:`1.5px dashed ${C.blue600}50`,outline:"none",background:"transparent",padding:"1px 2px",fontFamily:"inherit",width:"100%",boxSizing:"border-box"}}/>;
  return <T onClick={()=>setEd(true)} style={{...s,cursor:"text",borderBottom:"1px dashed transparent",transition:"border 150ms"}} onMouseEnter={e=>e.currentTarget.style.borderBottom=`1px dashed ${C.blue600}30`} onMouseLeave={e=>e.currentTarget.style.borderBottom="1px dashed transparent"}>{value}</T>;
};

/* ═══ EXPORT MODAL ═══ */
const ExportModal=({open,onClose})=>{
  const[sel,setSel]=useState(new Set());
  const tog=k=>{const n=new Set(sel);n.has(k)?n.delete(k):n.add(k);setSel(n)};
  if(!open) return null;
  const items=[{k:"pdf",icon:FileDown,l:"Full quotation PDF",d:"Complete branded document with all sections",a:C.blue600},{k:"bom",icon:FileSpreadsheet,l:"Costed BOM (Excel)",d:"Material costs, lifecycle, lead times per component",a:C.green},{k:"batch",icon:Table,l:"Batch pricing (Excel)",d:"Volume pricing matrix with cost split columns",a:C.orange600},{k:"cost",icon:Layers,l:"Cost breakdown (Excel)",d:"Detailed cost analysis spreadsheet",a:C.blue600},{k:"mfg",icon:Factory,l:"Manufacturing summary (Excel)",d:"Process routing & manufacturing costs",a:C.grey600},{k:"print",icon:Printer,l:"Print-optimized PDF",d:"Compact single-page executive summary",a:C.grey900}];
  return <div style={{position:"fixed",inset:0,zIndex:999,display:"flex",alignItems:"center",justifyContent:"center"}}><div onClick={onClose} style={{position:"absolute",inset:0,background:"rgba(17,21,47,.35)",backdropFilter:"blur(4px)"}}/><div style={{position:"relative",background:C.white,borderRadius:14,width:480,boxShadow:"0 20px 60px rgba(17,21,47,.2)"}}>
    <div style={{padding:"18px 22px 12px",borderBottom:`1px solid ${C.grey100}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><h3 style={{margin:0,fontSize:15,fontWeight:700,color:C.blue900}}>Export quotation</h3><p style={{margin:"2px 0 0",fontSize:10,color:C.grey600}}>Select formats to download</p></div><button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:C.grey600}}><X size={16}/></button></div>
    <div style={{padding:12,display:"flex",flexDirection:"column",gap:5}}>{items.map(ex=>{const s=sel.has(ex.k);return <button key={ex.k} onClick={()=>tog(ex.k)} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:8,border:`1.5px solid ${s?ex.a:C.grey100}`,background:s?ex.a+"06":C.white,cursor:"pointer",textAlign:"left"}}><div style={{width:16,height:16,borderRadius:4,border:`2px solid ${s?ex.a:C.grey200}`,background:s?ex.a:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{s&&<Check size={10} color="#fff"/>}</div><div style={{width:30,height:30,borderRadius:7,background:ex.a+"10",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><ex.icon size={14} color={ex.a}/></div><div style={{flex:1}}><div style={{fontSize:11,fontWeight:600,color:C.blue900}}>{ex.l}</div><div style={{fontSize:9,color:C.grey600}}>{ex.d}</div></div></button>})}</div>
    <div style={{padding:"10px 12px 14px",borderTop:`1px solid ${C.grey100}`,display:"flex",gap:6,justifyContent:"flex-end"}}><button onClick={onClose} style={{padding:"7px 16px",borderRadius:7,border:`1px solid ${C.grey200}`,background:C.white,fontSize:11,cursor:"pointer",color:C.blue900}}>Cancel</button><button onClick={onClose} style={{padding:"7px 18px",borderRadius:7,border:"none",background:sel.size?C.blue600:C.grey200,color:sel.size?"#fff":C.grey600,fontSize:11,fontWeight:600,cursor:"pointer"}}><Download size={11} style={{marginRight:4,verticalAlign:"middle"}}/>Download{sel.size?` (${sel.size})`:""}</button></div>
  </div></div>;
};

/* ═══ SAVE/LOAD TEMPLATES MODAL ═══ */
const TemplateModal=({open,onClose,onSave,onLoad,saved})=>{
  const[name,setName]=useState("");
  if(!open) return null;
  return <div style={{position:"fixed",inset:0,zIndex:999,display:"flex",alignItems:"center",justifyContent:"center"}}><div onClick={onClose} style={{position:"absolute",inset:0,background:"rgba(17,21,47,.35)",backdropFilter:"blur(4px)"}}/><div style={{position:"relative",background:C.white,borderRadius:14,width:420,boxShadow:"0 20px 60px rgba(17,21,47,.2)"}}>
    <div style={{padding:"18px 22px 12px",borderBottom:`1px solid ${C.grey100}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}><div><h3 style={{margin:0,fontSize:15,fontWeight:700,color:C.blue900}}>Template presets</h3><p style={{margin:"2px 0 0",fontSize:10,color:C.grey600}}>Save current settings or load a saved template</p></div><button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:C.grey600}}><X size={16}/></button></div>
    <div style={{padding:"14px 16px"}}>
      <div style={{fontSize:10,fontWeight:600,color:C.blue900,marginBottom:6}}>Save current settings</div>
      <div style={{display:"flex",gap:6,marginBottom:16}}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Template name…" style={{flex:1,padding:"6px 9px",borderRadius:6,border:`1px solid ${C.grey200}`,fontSize:11,outline:"none"}}/>
        <button onClick={()=>{if(name.trim()){onSave(name.trim());setName("")}}} style={{padding:"6px 14px",borderRadius:6,border:"none",background:C.blue600,color:"#fff",fontSize:11,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",gap:4}}><Save size={11}/>Save</button>
      </div>
      {saved.length>0&&<><div style={{fontSize:10,fontWeight:600,color:C.blue900,marginBottom:6}}>Saved templates</div>
      {saved.map((t,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 10px",borderRadius:7,border:`1px solid ${C.grey100}`,marginBottom:4,background:C.grey50}}>
        <div style={{flex:1}}><div style={{fontSize:11,fontWeight:600,color:C.blue900}}>{t.name}</div><div style={{fontSize:9,color:C.grey600}}>{t.layoutName} · {t.fontName} · Saved {t.date}</div></div>
        <button onClick={()=>{onLoad(t);onClose()}} style={{padding:"4px 10px",borderRadius:5,border:`1px solid ${C.blue600}`,background:C.blue600+"08",fontSize:10,fontWeight:600,cursor:"pointer",color:C.blue600}}>Apply</button>
      </div>)}</>}
      {saved.length===0&&<div style={{fontSize:10,color:C.grey600,textAlign:"center",padding:16}}>No saved templates yet. Configure your settings and save them for reuse.</div>}
    </div>
  </div></div>;
};

/* ═══ SECTION HEAD — varies by layout ═══ */
const SH=({title,num,L,color,source,showSources})=>{
  const s={
    "line":{borderBottom:`2px solid ${color}20`,paddingBottom:10,marginBottom:16},
    "underline-thick":{borderBottom:`4px solid ${color}`,paddingBottom:8,marginBottom:16},
    "color-block":{background:color+"10",padding:"10px 14px",borderRadius:L.radius,marginBottom:16,borderLeft:`5px solid ${color}`},
    "thin-rule":{borderBottom:`1px solid ${C.grey200}`,paddingBottom:12,marginBottom:18},
    "inline":{borderBottom:`1px dotted ${C.grey200}`,paddingBottom:5,marginBottom:10},
  };
  return <div>
    <div style={{display:"flex",alignItems:"center",gap:9,justifyContent:"space-between",...(s[L.head.style]||s.line)}}>
      <div style={{display:"flex",alignItems:"center",gap:9}}>
        <div style={{width:L.id==="compact"?18:24,height:L.id==="compact"?18:24,borderRadius:L.id==="elegant"?12:5,background:color+"12",display:"flex",alignItems:"center",justifyContent:"center",fontSize:L.id==="compact"?8:10,fontWeight:700,color}}>{num}</div>
        <h2 style={{margin:0,fontSize:L.id==="compact"?12:L.id==="elegant"?17:15,fontWeight:L.id==="elegant"?400:700,color:C.blue900,fontFamily:L.font,letterSpacing:L.id==="elegant"?"0.02em":"-.01em"}}>{title}</h2>
      </div>
      {showSources&&source&&<div style={{display:"inline-flex",alignItems:"center",gap:2,padding:"2px 7px",borderRadius:4,background:source.color+"12",fontSize:7.5,fontWeight:600,color:source.color,whiteSpace:"nowrap"}}>← {source.label}</div>}
    </div>
  </div>;
};

/* ═══ PDF SECTIONS ═══ */
/* Cover */
const Cover=({B,Q,draft,L,version,showSources,leadTimeThreshold,so={}})=>{
  const isLight=L.cover.bg==="white-border"||L.cover.bg==="inline";
  const coverBg={gradient:`linear-gradient(135deg,${L.palette.primary},${L.palette.primary}AA)`,solid:L.palette.primary,"full-bleed":L.palette.primary,"white-border":C.white,inline:C.white};
  return <div style={{position:"relative"}}>
    {draft&&so.showDraft!==false&&<div style={{position:"absolute",top:"38%",left:"50%",transform:"translate(-50%,-50%) rotate(-35deg)",fontSize:96,fontWeight:800,color:C.red+"15",letterSpacing:10,pointerEvents:"none",zIndex:1,opacity:0.5}}>DRAFT</div>}
    <div style={{background:coverBg[L.cover.bg]||coverBg.gradient,padding:`${L.cover.padY}px 38px 32px`,color:isLight?C.blue900:"#fff",textAlign:L.cover.align,borderBottom:L.cover.bg==="white-border"?`3px solid ${L.palette.primary}`:"none"}}>
      <div style={{display:"flex",justifyContent:L.cover.align==="center"?"center":"space-between",alignItems:"flex-start",marginBottom:L.id==="compact"?12:28,gap:10}}>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <div style={{width:36,height:36,borderRadius:L.radius,background:isLight?L.palette.primary+"12":"rgba(255,255,255,.15)",display:"flex",alignItems:"center",justifyContent:"center"}}><Factory size={16} color={isLight?L.palette.primary:"#fff"}/></div>
          <div style={{textAlign:"left"}}><div style={{fontSize:14,fontWeight:700,fontFamily:L.font}}>{B.companyName}</div><div style={{fontSize:9,opacity:.6}}>{B.tagline}</div></div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:4}}>
          {version&&so.showVersion!==false&&<Badge color={C.blue600} sz="xs">V{version}</Badge>}
          {draft&&so.showDraft!==false&&<Badge color={C.red} sz="xs">DRAFT</Badge>}
        </div>
      </div>
      <div style={{fontSize:9,fontWeight:700,letterSpacing:2.5,textTransform:"uppercase",marginBottom:5,opacity:.45}}>Quotation</div>
      <Editable value={Q.projectName} onChange={v=>Q._up("projectName",v)} tag="h1" style={{fontSize:L.id==="compact"?18:L.id==="elegant"?30:26,fontWeight:L.id==="elegant"?300:300,margin:"0 0 3px",lineHeight:1.15,fontFamily:L.font}}/>
      <Editable value={Q.assemblyName} onChange={v=>Q._up("assemblyName",v)} style={{fontSize:12,opacity:.7}}/>
    </div>
    {so.showContactGrid!==false&&<div style={{padding:`${L.secPad}px 38px`}}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:18}}>
        {[["Prepared for",Q.customerName,Q.customerContact,Q.customerEmail],["Prepared by",B.companyName,B.contactName,B.contactEmail]].map(([h,...lines],i)=><div key={i}><div style={{display:"flex",alignItems:"center",gap:3,fontSize:8,fontWeight:700,color:C.grey600,textTransform:"uppercase",letterSpacing:1,marginBottom:5}}><Building2 size={9}/>{h}</div>{lines.map((l,j)=><div key={j} style={{fontSize:j===0?12:10,fontWeight:j===0?600:400,color:j===0?C.blue900:C.grey600,fontFamily:j===0?L.font:"inherit",marginTop:j===0?0:1}}>{l}</div>)}</div>)}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,padding:12,background:C.blue50,borderRadius:L.radius}}>
        {[{i:Hash,l:"Ref",v:Q.quoteId},{i:Calendar,l:"Date",v:Q.date},{i:Clock,l:"Valid until",v:Q.expiryDate},{i:Package,l:"Batches",v:"5 options"}].map(m=><div key={m.l} style={{textAlign:"center"}}><m.i size={10} color={C.grey600}/><div style={{fontSize:8,color:C.grey600,marginTop:1}}>{m.l}</div><div style={{fontSize:11,fontWeight:600,color:C.blue900,marginTop:1}}>{m.v}</div></div>)}
      </div>
    </div>}
  </div>;
};

/* Exec Summary */
const Summary=({B,costs,batches,showM,risks,L,showSources,leadTimeThreshold,num,so={}})=>{
  const tot=costs.material+costs.manufacturing+costs.overhead+costs.nre+costs.excess+(showM?costs.margin:0);
  const donut=[{n:"Material",v:costs.material},{n:"Mfg",v:costs.manufacturing},{n:"OH",v:costs.overhead},{n:"NRE",v:costs.nre},{n:"Excess",v:costs.excess}];
  const stacked=batches.map(b=>({b:`${b.batch}`,Mat:Math.round(b.total*b.mat/100),Mfg:Math.round(b.total*b.mfg/100),OH:Math.round(b.total*b.oh/100)}));
  const sevC={high:C.red,medium:C.yellow,low:C.blue600};
  return <div style={{padding:`${L.secPad}px 38px`}}>
    <SH title="Executive summary" num={num} L={L} color={L.palette.primary} source={showSources?SEC_SOURCES.summary:null} showSources={showSources}/>
    <div style={{display:"grid",gridTemplateColumns:so.showDonut!==false||so.showBarChart!==false?"1fr 1fr":"1fr",gap:16}}>
      <div>
        {so.showKPIs!==false&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:12}}>
          {[{l:"Total value",v:`€${fmt(tot)}`,c:L.palette.primary},{l:"Unit @ 500",v:`€${batches[2]?.unit.toFixed(2)}`,c:L.palette.accent},...(showM?[{l:"Margin",v:"15.0%",c:C.green}]:[]),{l:"BOM complete",v:"100%",c:C.blue600}].map(s=><div key={s.l} style={{padding:9,borderRadius:L.radius,background:s.c+"06",border:`1px solid ${s.c}18`}}><div style={{fontSize:7,color:C.grey600,textTransform:"uppercase",fontWeight:600,marginBottom:3}}>{s.l}</div><div style={{fontSize:15,fontWeight:700,color:s.c,fontFamily:L.font}}>{s.v}</div></div>)}
        </div>}
        {so.showRisks!==false&&risks.map(r=><div key={r.id} style={{padding:7,borderRadius:L.radius*.6,background:(sevC[r.sev])+"06",border:`1px solid ${sevC[r.sev]}18`,marginBottom:4,display:"flex",gap:5,alignItems:"flex-start"}}><AlertTriangle size={10} color={sevC[r.sev]} style={{flexShrink:0,marginTop:1}}/><Editable value={r.text} onChange={v=>r._up(r.id,v)} style={{fontSize:9.5,color:C.blue900,lineHeight:1.5}}/></div>)}
      </div>
      {(so.showDonut!==false||so.showBarChart!==false)&&<div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
        {so.showDonut!==false&&<><div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:2}}>Cost composition</div>
        <PieChart width={150} height={150}><Pie data={donut} cx={75} cy={75} innerRadius={42} outerRadius={66} paddingAngle={3} dataKey="v" strokeWidth={0}>{donut.map((_,i)=><Cell key={i} fill={CC[i]}/>)}</Pie></PieChart>
        <div style={{display:"flex",flexWrap:"wrap",gap:6,justifyContent:"center",marginTop:3}}>{donut.map((d,i)=><div key={d.n} style={{display:"flex",alignItems:"center",gap:2,fontSize:8,color:C.grey600}}><div style={{width:5,height:5,borderRadius:2,background:CC[i]}}/>{d.n}</div>)}</div></>}
        {so.showBarChart!==false&&<div style={{width:"100%",marginTop:8}}>
          <div style={{fontSize:8,fontWeight:600,color:C.blue900,textAlign:"center",marginBottom:2}}>Cost by volume</div>
          <ResponsiveContainer width="100%" height={90}><BarChart data={stacked} margin={{top:0,right:0,bottom:0,left:0}}><CartesianGrid strokeDasharray="3 3" stroke={C.grey100}/><XAxis dataKey="b" fontSize={7} tick={{fill:C.grey600}}/><YAxis fontSize={7} tick={{fill:C.grey600}} tickFormatter={v=>`€${(v/1000).toFixed(0)}k`}/><Bar dataKey="Mat" stackId="a" fill={C.blue600}/><Bar dataKey="Mfg" stackId="a" fill={C.orange600}/><Bar dataKey="OH" stackId="a" fill={C.grey600} radius={[2,2,0,0]}/></BarChart></ResponsiveContainer>
        </div>}
      </div>}
    </div>
  </div>;
};

/* Batch Pricing */
const Batches=({B,batches,L,showSources,num,so={}})=><div style={{padding:`${L.secPad}px 38px`}}>
  <SH title="Batch pricing" num={num} L={L} color={L.palette.primary} source={showSources?SEC_SOURCES.batches:null} showSources={showSources}/>
  {so.showChart!==false&&<div style={{height:160,marginBottom:14}}><ResponsiveContainer width="100%" height="100%"><AreaChart data={batches} margin={{top:4,right:12,bottom:4,left:4}}><defs><linearGradient id="pg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={L.palette.primary} stopOpacity={.15}/><stop offset="95%" stopColor={L.palette.primary} stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke={C.grey100}/><XAxis dataKey="batch" fontSize={8} tick={{fill:C.grey600}} tickFormatter={v=>`${v} pcs`}/><YAxis fontSize={8} tick={{fill:C.grey600}} tickFormatter={v=>`€${v}`}/><RTooltip contentStyle={{borderRadius:6,border:`1px solid ${C.grey100}`,fontSize:9}} formatter={v=>[`€${v.toFixed(2)}`,"Unit"]}/><Area type="monotone" dataKey="unit" stroke={L.palette.primary} strokeWidth={2.5} fill="url(#pg)" dot={{fill:L.palette.primary,r:3,strokeWidth:0}}/></AreaChart></ResponsiveContainer></div>}
  {so.showTable!==false&&<table style={{width:"100%",borderCollapse:"separate",borderSpacing:0,fontSize:9.5}}><thead><tr>{["Batch","Unit €","Total €","Mat","Mfg","OH","Margin"].map((h,i)=><th key={h} style={{padding:"7px 7px",textAlign:i?"right":"left",background:L.palette.primary+"06",color:C.blue900,fontWeight:600,fontSize:8,borderBottom:`2px solid ${L.palette.primary}20`}}>{h}</th>)}</tr></thead><tbody>{batches.map((b,idx)=><tr key={b.batch} style={{background:L.stripe&&idx%2?C.blue50+"80":C.white}}><td style={{padding:"7px 7px",fontWeight:600}}>{b.batch.toLocaleString()} pcs</td><td style={{padding:"7px 7px",textAlign:"right",fontWeight:700,color:L.palette.primary}}>€{b.unit.toFixed(2)}</td><td style={{padding:"7px 7px",textAlign:"right"}}>€{b.total.toLocaleString()}</td><td style={{padding:"7px 7px",textAlign:"right",color:C.grey600}}>{b.mat}%</td><td style={{padding:"7px 7px",textAlign:"right",color:C.grey600}}>{b.mfg}%</td><td style={{padding:"7px 7px",textAlign:"right",color:C.grey600}}>{b.oh}%</td><td style={{padding:"7px 7px",textAlign:"right",color:C.green,fontWeight:600}}>{b.mar}%</td></tr>)}</tbody></table>}
</div>;

/* BOM */
const BOM=({B,items,opts,L,showSources,leadTimeThreshold,num,so={}})=>{
  const activeCount=items.filter(i=>i.life==="Active").length;
  const nrndCount=items.filter(i=>i.life==="NRND").length;
  const eolCount=items.filter(i=>i.life==="EOL").length;
  const obsoleteCount=items.filter(i=>i.life==="Obsolete").length;
  const cPad=so.condensed?"4px 6px":"5px 6px";
  return <div style={{padding:`${L.secPad}px 38px`}}>
    <SH title="Bill of materials" num={num} L={L} color={L.palette.primary} source={showSources?SEC_SOURCES.bom:null} showSources={showSources}/>
    {so.showLifecycleBadges!==false&&(activeCount+nrndCount+eolCount+obsoleteCount)>0&&<div style={{display:"flex",gap:8,marginBottom:10,padding:"8px 0"}}>
      {[{label:"Active",count:activeCount,color:C.green},{label:"NRND",count:nrndCount,color:C.yellow},{label:"EOL",count:eolCount,color:C.orange600},{label:"Obsolete",count:obsoleteCount,color:C.red}].filter(x=>x.count>0).map(x=><div key={x.label} style={{display:"flex",alignItems:"center",gap:3,fontSize:8,color:C.grey600}}><div style={{width:8,height:8,borderRadius:2,background:x.color}}/><span style={{fontWeight:600}}>{x.count}</span> {x.label}</div>)}
    </div>}
    <table style={{width:"100%",borderCollapse:"separate",borderSpacing:0,fontSize:9}}><thead><tr>{["#","MPN","Description","Qty","Unit €","Total €","Lead","Life",...(opts.risk?["Risk"]:[])].map((h,i)=><th key={h} style={{padding:"6px 6px",textAlign:i>=3?"right":"left",background:L.palette.primary+"06",fontWeight:600,fontSize:8,borderBottom:`2px solid ${L.palette.primary}20`,whiteSpace:"nowrap"}}>{h}</th>)}</tr></thead>
    <tbody>{items.map((it,idx)=>{const ll=it.lead>=leadTimeThreshold,nr=it.life!=="Active",ss=it.src<=1;return <tr key={it.id} style={{background:L.stripe&&idx%2?C.blue50+"60":C.white}}><td style={{padding:cPad,color:C.grey600,fontSize:7}}>{idx+1}</td><td style={{padding:cPad,fontWeight:600,fontFamily:"monospace",fontSize:so.condensed?8.5:9.5}}>{it.mpn}</td><td style={{padding:cPad,color:C.grey900,maxWidth:160,fontSize:so.condensed?8:undefined}}>{it.desc}</td><td style={{padding:cPad,textAlign:"right"}}>{it.qty.toLocaleString()}</td><td style={{padding:cPad,textAlign:"right"}}>€{it.price.toFixed(3)}</td><td style={{padding:cPad,textAlign:"right",fontWeight:600}}>€{(it.qty*it.price).toFixed(2)}</td><td style={{padding:cPad,textAlign:"right"}}><span style={{color:ll&&opts.lead?C.red:C.blue900,fontWeight:ll?600:400,display:"inline-flex",alignItems:"center",gap:2}}>{ll&&opts.lead&&<AlertTriangle size={7}/>}{it.lead}w</span></td><td style={{padding:cPad}}><Badge color={nr?C.yellow:C.green} sz="xs">{it.life}</Badge></td>{opts.risk&&<td style={{padding:cPad}}>{ss?<Badge color={C.red} sz="xs">Single</Badge>:<span style={{fontSize:7,color:C.grey600}}>{it.src}src</span>}</td>}</tr>})}</tbody></table>
  </div>;
};

/* PCB Design */
const PCBDesign=({B,L,showSources,num,so={}})=>{
  return <div style={{padding:`${L.secPad}px 38px`}}>
    <SH title="PCB design preview" num={num} L={L} color={L.palette.primary} source={showSources?SEC_SOURCES.pcb:null} showSources={showSources}/>
    <div style={{display:"grid",gridTemplateColumns:so.showBoard!==false&&(so.showSpecs!==false||so.showStackup!==false||so.showDfm!==false)?"1fr 1fr":"1fr",gap:24,marginBottom:16}}>
      {/* Left: PCB Board Visual */}
      {so.showBoard!==false&&<div style={{display:"flex",flexDirection:"column",alignItems:"center"}}>
        <svg width={300} height={280} viewBox="0 0 300 280" style={{border:`1px solid ${C.grey200}`,borderRadius:L.radius,background:"#0d1117"}}>
          <defs>
            <pattern id="pcbGrid" width={10} height={10} patternUnits="userSpaceOnUse"><path d="M 10 0 L 0 0 0 10" fill="none" stroke="#1a2332" strokeWidth="0.4"/></pattern>
            <radialGradient id="padGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#C87533" stopOpacity="0.6"/><stop offset="100%" stopColor="#C87533" stopOpacity="0"/></radialGradient>
          </defs>
          <rect width={300} height={280} fill="#0d1117"/>
          <rect width={300} height={280} fill="url(#pcbGrid)"/>
          {/* Board outline with chamfer */}
          <path d="M 38 18 L 262 18 L 270 26 L 270 254 L 262 262 L 38 262 L 30 254 L 30 26 Z" fill="#1a3a1a" stroke="#2d6a2d" strokeWidth={1.5}/>
          <path d="M 38 18 L 262 18 L 270 26 L 270 254 L 262 262 L 38 262 L 30 254 L 30 26 Z" fill="none" stroke="#3d8a3d" strokeWidth={0.5} strokeDasharray="2,3" opacity={0.4}/>
          {/* Mounting holes */}
          {[[42,30],[258,30],[42,250],[258,250]].map(([cx,cy],i)=><g key={`mh${i}`}><circle cx={cx} cy={cy} r={5} fill="#0d1117" stroke="#2d6a2d" strokeWidth={1}/><circle cx={cx} cy={cy} r={3} fill="none" stroke="#C87533" strokeWidth={0.8}/></g>)}
          {/* Ground pour fill pattern */}
          <rect x={32} y={20} width={236} height={242} fill="none" stroke="#1a4a1a" strokeWidth={0.3} strokeDasharray="1,4" opacity={0.3}/>
          {/* === MCU (QFP-100) center === */}
          <rect x={110} y={80} width={80} height={80} fill="#111" stroke="#888" strokeWidth={1}/>
          <rect x={115} y={85} width={70} height={70} fill="#1a1a1a" stroke="#666" strokeWidth={0.5}/>
          <text x={150} y={118} fontSize={6.5} fill="#999" textAnchor="middle" fontFamily="monospace">STM32</text>
          <text x={150} y={128} fontSize={5} fill="#777" textAnchor="middle" fontFamily="monospace">F407VGT6</text>
          <circle cx={118} cy={88} r={2} fill="#555"/>
          {/* QFP pads - top row */}
          {Array.from({length:18},(_,i)=><rect key={`qt${i}`} x={118+i*3.5} y={74} width={2} height={5} fill="#C87533" rx={0.3}/>)}
          {/* QFP pads - bottom row */}
          {Array.from({length:18},(_,i)=><rect key={`qb${i}`} x={118+i*3.5} y={161} width={2} height={5} fill="#C87533" rx={0.3}/>)}
          {/* QFP pads - left column */}
          {Array.from({length:18},(_,i)=><rect key={`ql${i}`} x={104} y={85+i*3.5} width={5} height={2} fill="#C87533" rx={0.3}/>)}
          {/* QFP pads - right column */}
          {Array.from({length:18},(_,i)=><rect key={`qr${i}`} x={191} y={85+i*3.5} width={5} height={2} fill="#C87533" rx={0.3}/>)}
          {/* === Decoupling caps (0402/0603) around MCU === */}
          {[[98,78],[98,92],[98,106],[98,120],[98,134],[98,148],[200,78],[200,92],[200,106],[200,120],[200,134],[200,148]].map(([x,y],i)=><g key={`cap${i}`}><rect x={x} y={y} width={5} height={2.5} fill="#C87533" rx={0.3} opacity={0.85}/></g>)}
          {/* === USB PHY (SSOP) === */}
          <rect x={42} y={60} width={40} height={18} fill="#111" stroke="#777" strokeWidth={0.7}/>
          <text x={62} y={72} fontSize={4.5} fill="#aaa" textAnchor="middle" fontFamily="monospace">USB PHY</text>
          {Array.from({length:8},(_,i)=><rect key={`usbl${i}`} x={44+i*4.5} y={55} width={2} height={4} fill="#C87533" rx={0.2}/>)}
          {Array.from({length:8},(_,i)=><rect key={`usbr${i}`} x={44+i*4.5} y={79} width={2} height={4} fill="#C87533" rx={0.2}/>)}
          {/* === LDO Regulator (SOT-223) === */}
          <rect x={218} y={42} width={28} height={14} fill="#111" stroke="#777" strokeWidth={0.7}/>
          <text x={232} y={52} fontSize={4} fill="#aaa" textAnchor="middle" fontFamily="monospace">LDO 3.3V</text>
          <rect x={220} y={38} width={8} height={3.5} fill="#C87533" rx={0.3}/>
          <rect x={230} y={38} width={8} height={3.5} fill="#C87533" rx={0.3}/>
          <rect x={225} y={57} width={14} height={3.5} fill="#C87533" rx={0.3}/>
          {/* === Crystal (HC49) === */}
          <rect x={52} y={170} width={16} height={10} fill="#111" stroke="#777" strokeWidth={0.7} rx={2}/>
          <text x={60} y={178} fontSize={3.5} fill="#aaa" textAnchor="middle">32.768k</text>
          <rect x={54} y={181} width={3} height={3} fill="#C87533" rx={0.3}/>
          <rect x={63} y={181} width={3} height={3} fill="#C87533" rx={0.3}/>
          {/* === Inductor === */}
          <rect x={210} y={175} width={18} height={18} fill="#222" stroke="#666" strokeWidth={0.7} rx={1}/>
          <text x={219} y={187} fontSize={3.5} fill="#aaa" textAnchor="middle">33µH</text>
          <rect x={212} y={194} width={4} height={3} fill="#C87533" rx={0.3}/>
          <rect x={222} y={194} width={4} height={3} fill="#C87533" rx={0.3}/>
          {/* === Resistor arrays (0603) === */}
          {[[42,100],[42,108],[42,116],[42,124],[42,132],[42,140]].map(([x,y],i)=><g key={`r${i}`}><rect x={x} y={y} width={6} height={2.5} fill="#C87533" opacity={0.8}/></g>)}
          {[[252,100],[252,108],[252,116],[252,124],[252,132],[252,140]].map(([x,y],i)=><g key={`rr${i}`}><rect x={x} y={y} width={6} height={2.5} fill="#C87533" opacity={0.8}/></g>)}
          {/* === USB connector footprint === */}
          <rect x={36} y={35} width={12} height={16} fill="none" stroke="#fff" strokeWidth={1} strokeDasharray="2,1"/>
          <text x={42} y={47} fontSize={3.5} fill="#fff" textAnchor="middle" opacity={0.7}>J1</text>
          {/* === JTAG/SWD header === */}
          {[[230,220],[236,220],[242,220],[248,220],[254,220]].map(([x,y],i)=><g key={`hdr${i}`}><circle cx={x} cy={y} r={2.5} fill="none" stroke="#C87533" strokeWidth={1}/><circle cx={x} cy={y} r={1} fill="#C87533"/></g>)}
          <text x={242} y={232} fontSize={3.5} fill="#fff" textAnchor="middle" opacity={0.6}>SWD</text>
          {/* === Power trace (thick) === */}
          <path d="M 232 57 L 232 72 L 200 72 L 200 78" stroke="#C87533" strokeWidth={2.5} fill="none" opacity={0.9}/>
          <path d="M 200 166 L 200 175 L 210 175" stroke="#C87533" strokeWidth={2} fill="none" opacity={0.8}/>
          {/* === Signal traces (thin) === */}
          <path d="M 82 69 L 104 69 L 104 85" stroke="#C87533" strokeWidth={0.8} fill="none"/>
          <path d="M 82 72 L 90 72 L 90 90 L 104 90" stroke="#C87533" strokeWidth={0.8} fill="none"/>
          <path d="M 60 83 L 60 100 L 98 100" stroke="#C87533" strokeWidth={0.8} fill="none"/>
          <path d="M 196 92 L 210 92 L 210 100 L 252 100" stroke="#C87533" strokeWidth={0.8} fill="none"/>
          <path d="M 196 99 L 215 99 L 215 108 L 252 108" stroke="#C87533" strokeWidth={0.8} fill="none"/>
          <path d="M 109 160 L 109 170 L 68 170" stroke="#C87533" strokeWidth={0.8} fill="none"/>
          <path d="M 191 145 L 210 145 L 210 180" stroke="#C87533" strokeWidth={0.8} fill="none"/>
          <path d="M 150 166 L 150 200 L 180 200 L 180 220 L 230 220" stroke="#C87533" strokeWidth={0.7} fill="none"/>
          <path d="M 130 74 L 130 60 L 82 60" stroke="#C87533" strokeWidth={0.7} fill="none"/>
          <path d="M 140 74 L 140 55 L 82 55" stroke="#C87533" strokeWidth={0.7} fill="none"/>
          {/* === Via array (fan-out from MCU) === */}
          {[[95,88],[95,100],[95,112],[95,125],[95,137],[95,150],[205,88],[205,100],[205,112],[205,125],[205,137],[205,150],[125,170],[135,170],[145,170],[155,170],[165,170],[175,170],[125,68],[135,68],[145,68],[155,68],[165,68],[175,68]].map(([cx,cy],i)=><circle key={`v${i}`} cx={cx} cy={cy} r={1.3} fill="#C87533" stroke="#1a3a1a" strokeWidth={0.3}/>)}
          {/* Additional scattered vias */}
          {[[70,95],[85,150],[160,200],[220,160],[200,45],[75,200],[240,110],[170,240],[60,230],[130,240]].map(([cx,cy],i)=><circle key={`vs${i}`} cx={cx} cy={cy} r={1} fill="#C87533" opacity={0.6}/>)}
          {/* === Silkscreen labels === */}
          <text x={150} y={14} fontSize={6} fill="#3d8a3d" textAnchor="middle" fontWeight="bold" opacity={0.7}>PCBA-SSM32-REV-C</text>
          <text x={150} y={274} fontSize={5} fill="#3d8a3d" textAnchor="middle" opacity={0.5}>32.0 × 32.0 mm · 4L · FR-4</text>
          <text x={42} y={52} fontSize={3} fill="#fff" opacity={0.5}>USB</text>
          <text x={42} y={105} fontSize={3} fill="#fff" opacity={0.4}>R1-R6</text>
          <text x={252} y={98} fontSize={3} fill="#fff" opacity={0.4}>R7-R12</text>
          <text x={219} y={172} fontSize={3} fill="#fff" opacity={0.4}>L1</text>
          <text x={60} y={168} fontSize={3} fill="#fff" opacity={0.4}>Y1</text>
        </svg>
        <div style={{display:"flex",gap:8,marginTop:6,alignItems:"center"}}>
          <div style={{fontSize:8,color:C.grey600}}>Board: 32.0 × 32.0 mm</div>
          <div style={{fontSize:7,color:C.grey600,opacity:0.6}}>·</div>
          <div style={{fontSize:8,color:C.blue600,fontWeight:600}}>Exported from Luminovo Design tab</div>
        </div>
      </div>}
      {/* Right: Specifications */}
      {(so.showSpecs!==false||so.showStackup!==false||so.showDfm!==false)&&<div>
        {so.showSpecs!==false&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {[
            {l:"Board type",v:"Rigid"},
            {l:"Dimensions",v:"32.0 × 32.0 mm"},
            {l:"Layers",v:"4-layer stackup"},
            {l:"Board area",v:"1,024 mm²"},
            {l:"Surface finish",v:"ENIG"},
            {l:"Material",v:"FR-4 TG150"},
            {l:"Min trace",v:"0.1524 mm (6 mil)"},
            {l:"Min drill",v:"0.30 mm"},
            {l:"Copper weight",v:"1 oz (35µm)"},
            {l:"Thickness",v:"1.6 mm"}
          ].map(item=>(
            <div key={item.l} style={{padding:"8px 10px",borderRadius:L.radius,background:C.blue50,border:`1px solid ${C.blue300}`}}>
              <div style={{fontSize:7.5,color:C.grey600,fontWeight:600,marginBottom:2,textTransform:"uppercase"}}>{item.l}</div>
              <div style={{fontSize:10,fontWeight:600,color:C.blue900}}>{item.v}</div>
            </div>
          ))}
        </div>}
        {/* Layer Stackup */}
        {so.showStackup!==false&&<div style={{marginTop:12}}>
          <div style={{fontSize:8,fontWeight:600,color:C.blue900,marginBottom:6}}>4-layer stackup</div>
          <div style={{display:"flex",flexDirection:"column",gap:1}}>
            {[
              {h:8,c:"#32D583",l:"Top Soldermask"},
              {h:4,c:"#C87533",l:"Top Copper"},
              {h:6,c:"#D4AF8E",l:"Prepreg"},
              {h:3,c:"#C87533",l:"Inner L1"},
              {h:16,c:"#D4AF8E",l:"Core"},
              {h:3,c:"#C87533",l:"Inner L2"},
              {h:6,c:"#D4AF8E",l:"Prepreg"},
              {h:4,c:"#C87533",l:"Bottom Cu"},
              {h:8,c:"#32D583",l:"Bottom SM"}
            ].map((layer,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:6}}>
                <div style={{width:40,height:layer.h,background:layer.c,borderRadius:2,border:`1px solid ${C.grey200}`}}/>
                <div style={{fontSize:7,color:C.grey600}}>{layer.l}</div>
              </div>
            ))}
          </div>
        </div>}
        {/* DFM Analysis */}
        {so.showDfm!==false&&<div style={{marginTop:10,display:"flex",flexWrap:"wrap",gap:4}}>
          {["✓ DFM passed","6 mil trace","0.3mm drill","IPC Class 2"].map(badge=>(
            <div key={badge} style={{display:"inline-flex",alignItems:"center",gap:3,padding:"3px 8px",borderRadius:4,background:C.green+"12",border:`1px solid ${C.green}25`,fontSize:8,fontWeight:600,color:C.green}}>
              {badge}
            </div>
          ))}
        </div>}
      </div>}
    </div>
  </div>;
};

/* Costs */
const Costs=({B,costs,showM,L,showSources,num,so={}})=>{
  const rows=[{l:"Material",v:costs.material,i:Package,c:C.blue600},{l:"Manufacturing",v:costs.manufacturing,i:Factory,c:C.orange600},{l:"Overhead",v:costs.overhead,i:Layers,c:C.grey600},{l:"NRE",v:costs.nre,i:Cpu,c:C.green},{l:"Excess",v:costs.excess,i:AlertTriangle,c:C.yellow}];
  if(showM)rows.push({l:"Margin",v:costs.margin,i:DollarSign,c:C.green});
  const tot=rows.reduce((s,r)=>s+r.v,0);
  return <div style={{padding:`${L.secPad}px 38px`}}>
    <SH title="Cost breakdown" num={num} L={L} color={L.palette.primary} source={showSources?SEC_SOURCES.costs:null} showSources={showSources}/>
    <div style={{display:"grid",gridTemplateColumns:so.showBreakdown!==false&&so.showChart!==false?"1.2fr 1fr":"1fr",gap:20}}>
      {so.showBreakdown!==false&&<div>{rows.map(r=><div key={r.l} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 10px",borderBottom:`1px solid ${C.grey100}`}}><div style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:22,height:22,borderRadius:L.radius*.5,background:r.c+"12",display:"flex",alignItems:"center",justifyContent:"center"}}><r.i size={11} color={r.c}/></div><span style={{fontSize:10.5,color:C.blue900}}>{r.l}</span></div><div style={{textAlign:"right"}}><span style={{fontSize:11,fontWeight:600,fontVariantNumeric:"tabular-nums"}}>€{fmt(r.v)}</span><div style={{fontSize:7,color:C.grey600}}>{((r.v/tot)*100).toFixed(1)}%</div></div></div>)}
        <div style={{display:"flex",justifyContent:"space-between",padding:"11px 10px",background:L.palette.primary+"06",borderRadius:`0 0 ${L.radius}px ${L.radius}px`}}><span style={{fontSize:11,fontWeight:700,fontFamily:L.font}}>Total</span><span style={{fontSize:16,fontWeight:700,color:L.palette.primary,fontFamily:L.font}}>€{fmt(tot)}</span></div>
      </div>}
      {so.showChart!==false&&<ResponsiveContainer width="100%" height={210}><BarChart data={rows.map(r=>({n:r.l,v:r.v}))} layout="vertical" margin={{top:0,right:8,bottom:0,left:0}}><CartesianGrid strokeDasharray="3 3" stroke={C.grey100} horizontal={false}/><XAxis type="number" fontSize={7} tick={{fill:C.grey600}} tickFormatter={v=>`€${(v/1000).toFixed(1)}k`}/><YAxis type="category" dataKey="n" fontSize={7} tick={{fill:C.grey600}} width={60}/><Bar dataKey="v" radius={[0,4,4,0]} barSize={14}>{rows.map((r,i)=><Cell key={i} fill={r.c}/>)}</Bar></BarChart></ResponsiveContainer>}
    </div>
  </div>;
};

/* Routing */
const Routing=({B,steps,L,showSources,num,so={}})=>{
  const lanes=so.showLanes!==false?["Supplier","In-house"]:["All"];
  const getSteps=lane=>lane==="All"?steps:steps.filter(s=>s.site===lane);
  return <div style={{padding:`${L.secPad}px 38px`}}>
  <SH title="Process routing" num={num} L={L} color={L.palette.primary} source={showSources?SEC_SOURCES.routing:null} showSources={showSources}/>
  {lanes.map(lane=>{const ls=getSteps(lane);if(!ls.length)return null;return <div key={lane} style={{display:"flex",alignItems:"stretch",marginBottom:5}}>
    {so.showLanes!==false&&<div style={{width:58,display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:700,color:lane==="Supplier"?C.orange600:C.blue600,background:(lane==="Supplier"?C.orange600:C.blue600)+"08",borderRadius:`${L.radius}px 0 0 ${L.radius}px`,padding:"5px 0"}}>{lane}</div>}
    <div style={{flex:1,display:"flex",alignItems:"center",gap:0,padding:"5px 8px",background:C.grey50,borderRadius:so.showLanes!==false?`0 ${L.radius}px ${L.radius}px 0`:`${L.radius}px`,border:`1px solid ${C.grey100}`,overflowX:"auto"}}>
      {ls.map((st,i)=>{const bn=st.name==="Board fab";return <div key={st.id} style={{display:"flex",alignItems:"center"}}><div style={{padding:"6px 8px",borderRadius:L.radius*.6,minWidth:55,textAlign:"center",background:bn?C.red+"08":C.white,border:`1.5px solid ${bn?C.red+"40":C.grey200}`,position:"relative"}}>{so.showCritical!==false&&bn&&<div style={{position:"absolute",top:-5,right:-2,background:C.red,color:"#fff",fontSize:6,fontWeight:700,padding:"1px 3px",borderRadius:3}}>CRITICAL</div>}<div style={{fontSize:8,fontWeight:600,whiteSpace:"nowrap"}}>{st.name}</div><div style={{fontSize:7,color:C.grey600}}>{st.dur}</div><div style={{fontSize:7,color:C.blue600,fontWeight:600}}>€{st.cost}</div></div>{i<ls.length-1&&<ArrowRight size={9} color={C.grey200} style={{margin:"0 1px",flexShrink:0}}/>}</div>})}
    </div>
  </div>})}
</div>;
};

/* Services */
const Svcs=({B,services,L,qty=500,showSources,num,so={}})=>{
  const inc=services.filter(s=>s.on),avl=services.filter(s=>!s.on);
  return <div style={{padding:`${L.secPad}px 38px`}}>
    <SH title="Optional services" num={num} L={L} color={L.palette.primary} source={showSources?SEC_SOURCES.services:null} showSources={showSources}/>
    <div style={{display:"grid",gridTemplateColumns:so.showChart!==false?"1fr 1fr":"1fr",gap:16}}>
      <div>
        {inc.length>0&&<>{inc.map(s=><div key={s.id} style={{display:"flex",alignItems:"center",gap:7,padding:"6px 9px",borderRadius:L.radius,background:C.green+"06",border:`1px solid ${C.green}18`,marginBottom:3}}><CheckCircle size={11} color={C.green}/><div style={{flex:1}}><div style={{fontSize:10,fontWeight:600}}>{s.name}</div><div style={{fontSize:8,color:C.grey600}}>{s.desc}</div></div><div style={{fontSize:10,fontWeight:600,color:C.green}}>€{fmt(s.base+s.per*qty)}</div></div>)}</>}
        {so.showAddons!==false&&avl.length>0&&<><div style={{fontSize:8,fontWeight:700,color:C.orange600,textTransform:"uppercase",marginTop:6,marginBottom:3}}>Available add-ons</div>{avl.map(s=><div key={s.id} style={{display:"flex",alignItems:"center",gap:7,padding:"7px 9px",borderRadius:L.radius,border:`1px dashed ${s.color}35`,background:s.color+"04",marginBottom:3}}><Zap size={11} color={s.color}/><div style={{flex:1}}><div style={{fontSize:10,fontWeight:600}}>{s.name}</div><div style={{fontSize:8,color:C.grey600}}>{s.desc}</div></div><div style={{textAlign:"right"}}><div style={{fontSize:11,fontWeight:700,color:s.color}}>+€{fmt(s.base+s.per*qty)}</div><div style={{fontSize:7,color:C.grey600}}>€{s.per.toFixed(2)}/u</div></div></div>)}</>}
      </div>
      {so.showChart!==false&&<ResponsiveContainer width="100%" height={180}><BarChart data={services.map(s=>({n:s.name.split(" ")[0],v:s.base+s.per*qty,on:s.on}))} layout="vertical" margin={{top:0,right:8,bottom:0,left:0}}><CartesianGrid strokeDasharray="3 3" stroke={C.grey100} horizontal={false}/><XAxis type="number" fontSize={7} tick={{fill:C.grey600}} tickFormatter={v=>`€${v}`}/><YAxis type="category" dataKey="n" fontSize={7} tick={{fill:C.grey600}} width={50}/><Bar dataKey="v" radius={[0,4,4,0]} barSize={12}>{services.map((s,i)=><Cell key={i} fill={s.on?C.green:s.color} opacity={s.on?1:.5}/>)}</Bar></BarChart></ResponsiveContainer>}
    </div>
  </div>;
};

/* Terms */
const Terms=({B,terms,L,showSources,num,so={}})=><div style={{padding:`${L.secPad}px 38px`}}>
  <SH title="Terms & conditions" num={num} L={L} color={L.palette.primary} source={showSources?SEC_SOURCES.terms:null} showSources={showSources}/>
  <div style={{columns:so.twoColumn!==false?2:1,columnGap:22,fontSize:9.5,color:C.grey600,lineHeight:1.6}}>{terms.map(t=><p key={t.id} style={{margin:"0 0 7px",breakInside:"avoid"}}><strong style={{color:C.blue900}}>{t.title}.</strong> {t.text}</p>)}</div>
</div>;

/* ═══ SIGNATURE SECTION ═══ */
const Signature=({B,Q,L,showSources,num,so={}})=><div style={{padding:`${L.secPad}px 38px`}}>
  <SH title="Acceptance & signature" num={num} L={L} color={L.palette.primary} source={showSources?SEC_SOURCES.signature:null} showSources={showSources}/>
  <div style={{fontSize:10,color:C.grey600,lineHeight:1.6,marginBottom:18}}>
    By signing below, the undersigned parties confirm agreement to the terms, pricing, and scope outlined in this quotation. This document becomes a binding order upon signature by both parties.
  </div>
  <div style={{display:"grid",gridTemplateColumns:so.showBothParties!==false?"1fr 1fr":"1fr",gap:24}}>
    {[{role:"Seller",company:B.companyName,name:B.contactName},...(so.showBothParties!==false?[{role:"Buyer / Customer",company:Q.customerName,name:Q.customerContact}]:[])].map(p=>(
      <div key={p.role} style={{padding:16,borderRadius:L.radius,border:`1.5px solid ${C.grey200}`,background:C.grey50}}>
        <div style={{fontSize:9,fontWeight:700,color:L.palette.primary,textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>{p.role}</div>
        <div style={{borderBottom:`1.5px solid ${C.blue900}`,height:48,marginBottom:8,display:"flex",alignItems:"flex-end",paddingBottom:4}}>
          <span style={{fontSize:9,color:C.grey600,fontStyle:"italic"}}>Sign here</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          <div><div style={{fontSize:8,color:C.grey600,marginBottom:2}}>Name</div><div style={{borderBottom:`1px solid ${C.grey200}`,paddingBottom:3,fontSize:10,color:C.blue900,minHeight:16}}>{p.name}</div></div>
          <div><div style={{fontSize:8,color:C.grey600,marginBottom:2}}>Date</div><div style={{borderBottom:`1px solid ${C.grey200}`,paddingBottom:3,fontSize:10,color:C.blue900,minHeight:16}}></div></div>
          <div style={{gridColumn:"1 / -1"}}><div style={{fontSize:8,color:C.grey600,marginBottom:2}}>Company</div><div style={{borderBottom:`1px solid ${C.grey200}`,paddingBottom:3,fontSize:10,color:C.blue900,minHeight:16}}>{p.company}</div></div>
          <div style={{gridColumn:"1 / -1"}}><div style={{fontSize:8,color:C.grey600,marginBottom:2}}>Title / Role</div><div style={{borderBottom:`1px solid ${C.grey200}`,paddingBottom:3,fontSize:10,color:C.blue900,minHeight:16}}></div></div>
        </div>
      </div>
    ))}
  </div>
  {so.showOrderRef!==false&&<div style={{marginTop:14,padding:"10px 14px",borderRadius:L.radius,background:L.palette.primary+"06",border:`1px solid ${L.palette.primary}18`,display:"flex",alignItems:"center",gap:8}}>
    <Info size={12} color={L.palette.primary}/>
    <div style={{fontSize:9,color:C.grey600,lineHeight:1.5}}>
      <strong style={{color:C.blue900}}>Order reference:</strong> Upon signature, this quotation becomes order <strong style={{color:L.palette.primary}}>{Q.quoteId}</strong>. Please return a signed copy to <strong style={{color:C.blue900}}>{B.contactEmail}</strong>.
    </div>
  </div>}
</div>;

/* ═══════════════════════════════════════════════════════════════════
   MAIN APP
   ═══════════════════════════════════════════════════════════════════ */
export default function QuotationBuilder(){
  const[tab,setTab]=useState("style");
  const[layoutId,setLayoutId]=useState("modern");
  const[isDraft,setIsDraft]=useState(true);
  const[zoom,setZoom]=useState(58);
  const[exportOpen,setExportOpen]=useState(false);
  const[tplOpen,setTplOpen]=useState(false);
  const[pageSize,setPageSize]=useState("a4");
  const[showDataSources,setShowDataSources]=useState(false);
  const[quoteVersion,setQuoteVersion]=useState(1);
  const[leadTimeThreshold,setLeadTimeThreshold]=useState(16);

  /* Layout state — deep copy from preset, then tweakable */
  const[L,setL]=useState(JSON.parse(JSON.stringify(LAYOUTS[0])));
  const upL=(k,v)=>setL(p=>({...p,[k]:v}));
  const upLP=(k,v)=>setL(p=>({...p,palette:{...p.palette,[k]:v}}));
  const applyLayout=id=>{const preset=LAYOUTS.find(l=>l.id===id);if(!preset)return;setLayoutId(id);setL(JSON.parse(JSON.stringify(preset)));};

  const[brand,setBrand]=useState({companyName:"TechAssembly GmbH",tagline:"Precision electronics manufacturing",contactName:"Michael Weber",contactEmail:"m.weber@techassembly.de",contactPhone:"+49 89 1234 5678",website:"www.techassembly.de",footerLeft:"",footerRight:"Powered by Luminovo",headerRight:""});
  const upB=(k,v)=>setBrand(p=>({...p,[k]:v}));

  const[quote,setQuote]=useState({quoteId:"QUO-2026-0147",projectName:"Smart sensor module v3.2",assemblyName:"PCBA-SSM32-REV-C",customerName:"Knorr-Bremse AG",customerContact:"Dr. Sandra Müller",customerEmail:"sandra.mueller@knorr-bremse.com",date:"2026-03-23",expiryDate:"2026-04-22",revision:"Rev C"});
  const upQ=(k,v)=>setQuote(p=>({...p,[k]:v}));
  const qCtx={...quote,_up:upQ};

  /* Sections */
  const[sections,setSections]=useState(I_SECS.map(s=>({...s})));
  const togSec=k=>setSections(p=>p.map(s=>s.key===k?{...s,on:!s.on}:s));
  const[expSec,setExpSec]=useState(null);
  const[dragI,setDragI]=useState(null);const[overI,setOverI]=useState(null);
  const onDS=i=>setDragI(i);const onDO=(e,i)=>{e.preventDefault();setOverI(i)};
  const onDR=i=>{if(dragI!=null&&dragI!==i)setSections(p=>{const n=[...p];const[m]=n.splice(dragI,1);n.splice(i,0,m);return n});setDragI(null);setOverI(null)};
  const onDE=()=>{setDragI(null);setOverI(null)};
  const addCustom=after=>setSections(p=>{const n=[...p];n.splice(after+1,0,{key:`c-${Date.now()}`,label:"Custom block",on:true,isCustom:true,content:"Your text here.",heading:"",style:"text"});return n});
  const upCustom=(k,f,v)=>setSections(p=>p.map(s=>s.key===k?{...s,[f]:v}:s));
  const rmSec=k=>setSections(p=>p.filter(s=>s.key!==k));

  /* Data */
  const[items]=useState(I_ITEMS.map(i=>({...i})));
  const[costs]=useState({...I_COSTS});
  const[batches]=useState(I_BATCHES.map(b=>({...b})));
  const[steps]=useState(I_STEPS.map(s=>({...s})));
  const[risks,setRisks]=useState(I_RISKS.map(r=>({...r})));
  const[services,setServices]=useState(I_SVCS.map(s=>({...s})));
  const[terms,setTerms]=useState(I_TERMS.map(t=>({...t})));
  const upRisk=(id,t)=>setRisks(p=>p.map(r=>r.id===id?{...r,text:t}:r));
  const rmRisk=id=>setRisks(p=>p.filter(r=>r.id!==id));
  const addRisk=()=>setRisks(p=>[...p,{id:Date.now(),sev:"medium",text:"New risk — click to edit"}]);
  const togSvc=id=>setServices(p=>p.map(s=>s.id===id?{...s,on:!s.on}:s));
  const upTerm=(id,k,v)=>setTerms(p=>p.map(t=>t.id===id?{...t,[k]:v}:t));
  const rmTerm=id=>setTerms(p=>p.filter(t=>t.id!==id));
  const addTerm=()=>setTerms(p=>[...p,{id:Date.now(),title:"New term",text:"Enter text."}]);

  const[opts,setOpts]=useState({showMargins:false,lead:true,risk:false});
  const togO=k=>setOpts(p=>({...p,[k]:!p[k]}));

  /* Per-section config */
  const[secOpts,setSecOpts]=useState({
    cover:{showDraft:true,showVersion:true,showContactGrid:true},
    summary:{showDonut:true,showBarChart:true,showRisks:true,showKPIs:true},
    batches:{showChart:true,showTable:true},
    bom:{showLifecycleBadges:true,showLeadWarnings:true,showRiskCol:false,condensed:false},
    pcb:{showSpecs:true,showStackup:true,showDfm:true,showBoard:true},
    costs:{showChart:true,showBreakdown:true},
    routing:{showLanes:true,showCritical:true},
    services:{showChart:true,showAddons:true},
    terms:{twoColumn:true},
    signature:{showOrderRef:true,showBothParties:true},
  });
  const upSO=(sec,k,v)=>setSecOpts(p=>({...p,[sec]:{...p[sec],[k]:v}}));
  const togSO=(sec,k)=>setSecOpts(p=>({...p,[sec]:{...p[sec],[k]:!p[sec][k]}}));

  /* Saved templates */
  const[saved,setSaved]=useState([]);
  const saveTemplate=name=>{
    setSaved(p=>[...p,{name,layoutId,layoutName:L.name||layoutId,fontName:L.fontId,date:new Date().toLocaleDateString(),L:JSON.parse(JSON.stringify(L)),brand:{...brand},opts:{...opts},pageSize}]);
  };
  const loadTemplate=t=>{setL(JSON.parse(JSON.stringify(t.L)));setBrand({...t.brand});setOpts({...t.opts});setPageSize(t.pageSize);setLayoutId(t.layoutId)};

  /* Renderers — num is passed dynamically from renderSec */
  const risksCtx=risks.map(r=>({...r,_up:upRisk}));
  const mkRenderers=(num)=>({
    cover:()=><Cover B={brand} Q={qCtx} draft={isDraft} L={L} version={quoteVersion} showSources={showDataSources} leadTimeThreshold={leadTimeThreshold} so={secOpts.cover}/>,
    summary:()=><Summary B={brand} costs={costs} batches={batches} showM={opts.showMargins} risks={risksCtx} L={L} showSources={showDataSources} leadTimeThreshold={leadTimeThreshold} num={num} so={secOpts.summary}/>,
    batches:()=><Batches B={brand} batches={batches} L={L} showSources={showDataSources} num={num} so={secOpts.batches}/>,
    bom:()=><BOM B={brand} items={items} opts={opts} L={L} showSources={showDataSources} leadTimeThreshold={leadTimeThreshold} num={num} so={secOpts.bom}/>,
    pcb:()=><PCBDesign B={brand} L={L} showSources={showDataSources} num={num} so={secOpts.pcb}/>,
    costs:()=><Costs B={brand} costs={costs} showM={opts.showMargins} L={L} showSources={showDataSources} num={num} so={secOpts.costs}/>,
    routing:()=><Routing B={brand} steps={steps} L={L} showSources={showDataSources} num={num} so={secOpts.routing}/>,
    services:()=><Svcs B={brand} services={services} L={L} showSources={showDataSources} num={num} so={secOpts.services}/>,
    terms:()=><Terms B={brand} terms={terms} L={L} showSources={showDataSources} num={num} so={secOpts.terms}/>,
    signature:()=><Signature B={brand} Q={quote} L={L} showSources={showDataSources} num={num} so={secOpts.signature}/>,
  });
  const active=sections.filter(s=>s.on);
  /* Compute section number map: cover=no number, rest get sequential */
  const secNumMap=useMemo(()=>{const m={};let n=0;active.forEach(s=>{if(s.key!=="cover"&&!s.isCustom){n++;m[s.key]=String(n).padStart(2,"0")}});return m},[active]);
  const renderSec=(s)=>{
    if(s.isCustom){
      if(s.style==="divider")return<div style={{padding:`${L.secPad/2}px 38px`}}><div style={{height:2,background:`linear-gradient(90deg,transparent,${L.palette.primary}40,transparent)`}}/></div>;
      if(s.style==="heading")return<div style={{padding:`${L.secPad}px 38px`}}><h2 style={{margin:0,fontSize:18,fontWeight:300,color:L.palette.primary,fontFamily:L.font}}>{s.heading||s.content}</h2></div>;
      return<div style={s.style==="callout"?{margin:`${L.secPad}px 38px`,padding:"14px 18px",borderRadius:L.radius,background:L.palette.primary+"06",border:`1px solid ${L.palette.primary}20`,fontSize:11,color:C.blue900,lineHeight:1.6}:{padding:`${L.secPad}px 38px`,fontSize:11,color:C.blue900,lineHeight:1.6}}>
        {s.heading&&<div style={{fontSize:13,fontWeight:600,color:C.blue900,marginBottom:5,fontFamily:L.font}}>{s.heading}</div>}
        <Editable value={s.content} onChange={v=>upCustom(s.key,"content",v)} style={{fontSize:11,color:C.blue900,lineHeight:1.6,display:"block"}}/>
      </div>;
    }
    const num=secNumMap[s.key]||"";
    return mkRenderers(num)[s.key]?.();
  };

  /* Pagination */
  const A4H=1123,LETTERH=1056,A4W=794;
  const pH=pageSize==="a4"?A4H:LETTERH;
  const estH={cover:380,summary:400,batches:360,bom:70+items.length*28,pcb:420,costs:330,routing:180,services:280,terms:180,signature:340};
  const pages=useMemo(()=>{const r=[];let c=[],h=0;active.forEach(s=>{const sh=s.isCustom?(s.style==="divider"?30:100):(estH[s.key]||250);if(h+sh>pH&&c.length){r.push(c);c=[];h=0}c.push(s);h+=sh});if(c.length)r.push(c);return r},[active,pH]);

  /* ═══ RENDER ═══ */
  return <div style={{display:"flex",height:"100vh",fontFamily:"'Inter',sans-serif",background:"#EDEEF2",color:C.blue900,overflow:"hidden"}}>
    <ExportModal open={exportOpen} onClose={()=>setExportOpen(false)}/>
    <TemplateModal open={tplOpen} onClose={()=>setTplOpen(false)} onSave={saveTemplate} onLoad={loadTemplate} saved={saved}/>

    {/* ═══ SIDEBAR ═══ */}
    <div style={{width:290,minWidth:290,background:C.white,borderRight:`1px solid ${C.grey200}`,display:"flex",flexDirection:"column",overflow:"hidden",borderLeft:`3px solid ${C.blue600}`}}>
      <div style={{padding:"12px 12px 8px",borderBottom:`1px solid ${C.grey100}`}}>
        <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}>
          <div style={{width:26,height:26,borderRadius:6,background:`linear-gradient(135deg,${C.blue600},${C.blue600}CC)`,display:"flex",alignItems:"center",justifyContent:"center"}}><FileText size={12} color="#fff"/></div>
          <div><div style={{fontSize:12,fontWeight:700}}>Quotation builder</div><div style={{fontSize:8,color:C.grey600}}>Configure · Preview · Export</div></div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:2}}>
          <STab icon={Paintbrush} label="Style" active={tab==="style"} onClick={()=>setTab("style")}/>
          <STab icon={PanelTop} label="Letter" active={tab==="letter"} onClick={()=>setTab("letter")}/>
          <STab icon={Building2} label="Brand" active={tab==="brand"} onClick={()=>setTab("brand")}/>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:2,marginTop:2}}>
          <STab icon={LayoutList} label="Sections" active={tab==="sec"} onClick={()=>setTab("sec")} cnt={active.length}/>
          <STab icon={Settings} label="Data" active={tab==="data"} onClick={()=>setTab("data")}/>
        </div>
      </div>

      <div style={{flex:1,overflow:"auto",padding:"10px 12px 6px"}}>

        {/* ══ STYLE TAB ══ */}
        {tab==="style"&&<>
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:5}}>Layout style</div>
          <div style={{display:"flex",flexDirection:"column",gap:4,marginBottom:12}}>
            {LAYOUTS.map(l=><button key={l.id} onClick={()=>applyLayout(l.id)} style={{display:"flex",alignItems:"center",gap:7,padding:8,borderRadius:7,border:`1.5px solid ${layoutId===l.id?L.palette.primary:C.grey100}`,background:layoutId===l.id?L.palette.primary+"06":C.white,cursor:"pointer",textAlign:"left"}}>
              <div style={{width:22,height:22,borderRadius:5,background:layoutId===l.id?L.palette.primary+"12":C.grey100,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{layoutId===l.id?<Check size={10} color={L.palette.primary}/>:<Paintbrush size={10} color={C.grey600}/>}</div>
              <div><div style={{fontSize:10,fontWeight:600}}>{l.name}</div><div style={{fontSize:8,color:C.grey600}}>{l.desc}</div></div>
            </button>)}
          </div>
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:4}}>Typography</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:3,marginBottom:10}}>{FONTS.map(f=><Pill key={f.id} active={L.fontId===f.id} onClick={()=>{upL("font",f.f);upL("fontId",f.id)}} color={L.palette.primary}><span style={{fontFamily:f.f}}>{f.name}</span></Pill>)}</div>
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:4}}>Colors</div>
          {[{k:"primary",l:"Primary"},{k:"accent",l:"Accent"}].map(c=><label key={c.k} style={{display:"flex",alignItems:"center",gap:6,fontSize:10,marginBottom:5,cursor:"pointer"}}><input type="color" value={L.palette[c.k]} onChange={e=>upLP(c.k,e.target.value)} style={{width:22,height:22,border:"none",borderRadius:4,cursor:"pointer",padding:0}}/>{c.l} <span style={{fontSize:8,color:C.grey600,fontFamily:"monospace"}}>{L.palette[c.k]}</span></label>)}
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:4,marginTop:8}}>Fine-tuning</div>
          <Slider label="Corner radius" value={L.radius} onChange={v=>upL("radius",v)} min={0} max={24} unit="px" color={L.palette.primary}/>
          <Slider label="Section padding" value={L.secPad} onChange={v=>upL("secPad",v)} min={10} max={44} unit="px" color={L.palette.primary}/>
          <div style={{display:"flex",gap:5,marginTop:6}}><Pill active={pageSize==="a4"} onClick={()=>setPageSize("a4")} color={L.palette.primary}>A4</Pill><Pill active={pageSize==="letter"} onClick={()=>setPageSize("letter")} color={L.palette.primary}>US Letter</Pill></div>
          <div style={{display:"flex",gap:5,marginTop:8}}><Pill active={isDraft} onClick={()=>setIsDraft(true)} color={C.yellow}>Draft</Pill><Pill active={!isDraft} onClick={()=>setIsDraft(false)} color={C.green}>Final</Pill></div>
          <div style={{marginTop:10,paddingTop:8,borderTop:`1px solid ${C.grey100}`}}>
            <button onClick={()=>setTplOpen(true)} style={{width:"100%",padding:"7px 0",borderRadius:6,border:`1.5px solid ${L.palette.primary}30`,background:L.palette.primary+"06",fontSize:10,fontWeight:600,cursor:"pointer",color:L.palette.primary,display:"flex",alignItems:"center",justifyContent:"center",gap:4}}><Save size={11}/>Save / Load template preset</button>
          </div>
        </>}

        {/* ══ LETTERHEAD TAB ══ */}
        {tab==="letter"&&<>
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:5}}>Logo</div>
          <div style={{padding:14,borderRadius:L.radius,border:`2px dashed ${C.grey200}`,textAlign:"center",color:C.grey600,fontSize:9,cursor:"pointer",marginBottom:10}}><Image size={16} color={C.grey600}/><div style={{marginTop:3}}>Drop logo or click to upload</div></div>
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:4}}>Page header</div>
          <Field label="Header right text" icon={Type} value={brand.headerRight} onChange={v=>upB("headerRight",v)} small help="Text shown in the top-right corner of continuation pages (e.g. quote reference, confidential notice)"/>
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:4,marginTop:6}}>Page footer</div>
          <Field label="Footer left" icon={Type} value={brand.footerLeft} onChange={v=>upB("footerLeft",v)} small placeholder={brand.companyName} help="Company name or legal entity shown in footer left"/>
          <Field label="Footer right" icon={Type} value={brand.footerRight} onChange={v=>upB("footerRight",v)} small help="Branding text shown in footer right (e.g. 'Powered by Luminovo')"/>
          <Toggle on={true} set={()=>{}} label="Show page numbers" sm/>
          <div style={{marginTop:6}}><Toggle on={true} set={()=>{}} label="Show 'Powered by Luminovo'" sm/></div>
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:4,marginTop:10}}>Cover layout <Tip text="Controls how the cover page header is arranged. 'Left-aligned' works best for modern styles, 'Centered' for formal, 'Full-bleed' for bold, 'Inline' for compact."/></div>
          <div style={{display:"flex",flexWrap:"wrap",gap:3}}>{["left-aligned","centered","full-bleed","inline"].map(cl=><Pill key={cl} active={L.cover?.align===cl||L.cover?.bg===(cl==="full-bleed"?"full-bleed":null)} onClick={()=>setL(p=>({...p,cover:{...p.cover,align:cl==="full-bleed"?"left":cl,bg:cl==="full-bleed"?"full-bleed":cl==="inline"?"inline":cl==="centered"?"solid":"gradient"}}))} color={L.palette.primary}>{cl.replace("-"," ")}</Pill>)}</div>
        </>}

        {/* ══ BRAND TAB ══ */}
        {tab==="brand"&&<>
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:5}}>Company</div>
          <Field label="Name" icon={Building2} value={brand.companyName} onChange={v=>upB("companyName",v)} small/>
          <Field label="Tagline" icon={Type} value={brand.tagline} onChange={v=>upB("tagline",v)} small/>
          <Field label="Contact" value={brand.contactName} onChange={v=>upB("contactName",v)} small/>
          <Field label="Email" icon={Mail} value={brand.contactEmail} onChange={v=>upB("contactEmail",v)} small/>
          <Field label="Phone" icon={Phone} value={brand.contactPhone} onChange={v=>upB("contactPhone",v)} small/>
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:4,marginTop:6}}>Quote details</div>
          <Field label="Quote ID" icon={Hash} value={quote.quoteId} onChange={v=>upQ("quoteId",v)} small/>
          <Field label="Project" value={quote.projectName} onChange={v=>upQ("projectName",v)} small/>
          <Field label="Assembly" value={quote.assemblyName} onChange={v=>upQ("assemblyName",v)} small/>
          <Field label="Customer" icon={Building2} value={quote.customerName} onChange={v=>upQ("customerName",v)} small/>
          <Field label="Contact" value={quote.customerContact} onChange={v=>upQ("customerContact",v)} small/>
          <Field label="Email" icon={Mail} value={quote.customerEmail} onChange={v=>upQ("customerEmail",v)} small/>
          <Field label="Date" icon={Calendar} value={quote.date} onChange={v=>upQ("date",v)} small/>
          <Field label="Valid until" icon={Clock} value={quote.expiryDate} onChange={v=>upQ("expiryDate",v)} small help="Quote expiry date — prominently displayed on cover page"/>
        </>}

        {/* ══ SECTIONS TAB ══ */}
        {tab==="sec"&&<>
          <div style={{fontSize:9,fontWeight:600,marginBottom:2}}>Document sections</div>
          <div style={{fontSize:8,color:C.grey600,marginBottom:6}}>Drag to reorder · Click to configure · Toggle to show/hide</div>
          {sections.map((s,idx)=>{const Icon=SEC_ICONS[s.key]||Type;const isO=overI===idx&&dragI!==idx;const isX=expSec===s.key;return <div key={s.key} style={{marginBottom:2}}>
            <div draggable onDragStart={()=>onDS(idx)} onDragOver={e=>onDO(e,idx)} onDrop={()=>onDR(idx)} onDragEnd={onDE} style={{display:"flex",alignItems:"center",padding:"6px 7px",borderRadius:isX?"5px 5px 0 0":5,background:dragI===idx?C.blue50:isO?C.blue600+"08":isX?L.palette.primary+"08":s.on?C.grey50:"transparent",border:isO?`2px dashed ${C.blue600}30`:"2px solid transparent",opacity:dragI===idx?.4:1,cursor:"grab"}}>
              <div style={{display:"flex",alignItems:"center",gap:4,flex:1,cursor:"pointer"}} onClick={()=>setExpSec(isX?null:s.key)}>
                <GripVertical size={10} color={C.grey600} style={{opacity:.3}}/><Icon size={10} color={s.on?L.palette.primary:C.grey600}/>
                <span style={{fontSize:10,color:s.on?C.blue900:C.grey600,fontWeight:s.on?500:400}}>{s.label}</span>
                {(s.isCustom||true)&&<ChevronDown size={9} color={C.grey600} style={{transform:isX?"rotate(180deg)":"",transition:"transform 150ms"}}/>}
              </div>
              <div style={{display:"flex",alignItems:"center",gap:3}}>
                {s.isCustom&&<button onClick={()=>rmSec(s.key)} style={{background:"none",border:"none",cursor:"pointer",color:C.grey600,padding:1}}><Trash2 size={9}/></button>}
                <Toggle on={s.on} set={()=>togSec(s.key)} sm/>
              </div>
            </div>
            {isX&&s.isCustom&&<div style={{padding:"6px 8px 8px",background:C.orange600+"04",border:`1px solid ${C.orange600}12`,borderTop:"none",borderRadius:"0 0 5px 5px"}}>
              <div style={{display:"flex",gap:3,marginBottom:6,flexWrap:"wrap"}}>{["text","callout","divider","heading"].map(st=><Pill key={st} active={s.style===st} onClick={()=>upCustom(s.key,"style",st)} color={C.orange600}>{st}</Pill>)}</div>
              {s.style!=="divider"&&<><Field label="Heading" value={s.heading||""} onChange={v=>upCustom(s.key,"heading",v)} small/><textarea value={s.content} onChange={e=>upCustom(s.key,"content",e.target.value)} rows={2} style={{width:"100%",fontSize:9,border:`1px solid ${C.grey200}`,borderRadius:4,padding:"4px 6px",resize:"vertical",fontFamily:"inherit",outline:"none",boxSizing:"border-box"}}/></>}
            </div>}
            {isX&&!s.isCustom&&secOpts[s.key]&&<div style={{padding:"8px 8px 10px",background:L.palette.primary+"04",border:`1px solid ${L.palette.primary}12`,borderTop:"none",borderRadius:"0 0 5px 5px"}}>
              <div style={{fontSize:8,fontWeight:600,color:L.palette.primary,textTransform:"uppercase",letterSpacing:.5,marginBottom:6}}>Section options</div>
              <div style={{display:"flex",flexDirection:"column",gap:5}}>
                {s.key==="cover"&&<>
                  <Toggle on={isDraft} set={setIsDraft} label="Show DRAFT watermark" sm/>
                  <Toggle on={secOpts.cover.showVersion} set={()=>togSO("cover","showVersion")} label="Show version badge" sm/>
                  <Toggle on={secOpts.cover.showContactGrid} set={()=>togSO("cover","showContactGrid")} label="Show contact details grid" sm/>
                  <div style={{marginTop:2}}><div style={{fontSize:9,color:C.grey600,marginBottom:2,fontWeight:500}}>Cover alignment</div><div style={{display:"flex",gap:3}}>{["left","center"].map(a=><Pill key={a} active={L.cover.align===a} onClick={()=>setL(p=>({...p,cover:{...p.cover,align:a}}))} color={L.palette.primary}>{a}</Pill>)}</div></div>
                </>}
                {s.key==="summary"&&<>
                  <Toggle on={secOpts.summary.showDonut} set={()=>togSO("summary","showDonut")} label="Cost composition chart" sm/>
                  <Toggle on={secOpts.summary.showBarChart} set={()=>togSO("summary","showBarChart")} label="Cost by volume chart" sm/>
                  <Toggle on={secOpts.summary.showRisks} set={()=>togSO("summary","showRisks")} label="Risk alerts" sm/>
                  <Toggle on={secOpts.summary.showKPIs} set={()=>togSO("summary","showKPIs")} label="KPI cards" sm/>
                  <div style={{marginTop:2}}><button onClick={addRisk} style={{width:"100%",padding:"4px 0",borderRadius:4,border:`1px dashed ${C.red}30`,background:C.red+"04",fontSize:8,cursor:"pointer",color:C.red,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:3}}><Plus size={8}/>Add risk alert</button></div>
                </>}
                {s.key==="batches"&&<>
                  <Toggle on={secOpts.batches.showChart} set={()=>togSO("batches","showChart")} label="Unit price curve chart" sm/>
                  <Toggle on={secOpts.batches.showTable} set={()=>togSO("batches","showTable")} label="Pricing table" sm/>
                </>}
                {s.key==="bom"&&<>
                  <Toggle on={secOpts.bom.showLifecycleBadges} set={()=>togSO("bom","showLifecycleBadges")} label="Lifecycle status badges" sm/>
                  <Toggle on={opts.lead} set={()=>togO("lead")} label="Lead time warnings" sm/>
                  <Toggle on={opts.risk} set={()=>togO("risk")} label="Supply risk column" sm/>
                  <Toggle on={secOpts.bom.condensed} set={()=>togSO("bom","condensed")} label="Condensed rows (less padding)" sm/>
                  <div style={{marginTop:2}}><Slider label="Lead time threshold" value={leadTimeThreshold} onChange={setLeadTimeThreshold} min={4} max={26} unit="w" color={C.red}/></div>
                </>}
                {s.key==="pcb"&&<>
                  <Toggle on={secOpts.pcb.showBoard} set={()=>togSO("pcb","showBoard")} label="PCB board visual" sm/>
                  <Toggle on={secOpts.pcb.showSpecs} set={()=>togSO("pcb","showSpecs")} label="Specifications grid" sm/>
                  <Toggle on={secOpts.pcb.showStackup} set={()=>togSO("pcb","showStackup")} label="Layer stackup" sm/>
                  <Toggle on={secOpts.pcb.showDfm} set={()=>togSO("pcb","showDfm")} label="DFM compliance badges" sm/>
                </>}
                {s.key==="costs"&&<>
                  <Toggle on={secOpts.costs.showBreakdown} set={()=>togSO("costs","showBreakdown")} label="Line-item breakdown" sm/>
                  <Toggle on={secOpts.costs.showChart} set={()=>togSO("costs","showChart")} label="Horizontal bar chart" sm/>
                  <Toggle on={opts.showMargins} set={()=>togO("showMargins")} label="Show margins (open calc)" sm/>
                </>}
                {s.key==="routing"&&<>
                  <Toggle on={secOpts.routing.showLanes} set={()=>togSO("routing","showLanes")} label="Supplier / In-house lanes" sm/>
                  <Toggle on={secOpts.routing.showCritical} set={()=>togSO("routing","showCritical")} label="Critical path badges" sm/>
                </>}
                {s.key==="services"&&<>
                  <Toggle on={secOpts.services.showChart} set={()=>togSO("services","showChart")} label="Services comparison chart" sm/>
                  <Toggle on={secOpts.services.showAddons} set={()=>togSO("services","showAddons")} label="Available add-ons section" sm/>
                  <div style={{fontSize:8,fontWeight:600,color:C.blue900,marginTop:4,marginBottom:2}}>Toggle services</div>
                  {services.map(sv=><Toggle key={sv.id} on={sv.on} set={()=>togSvc(sv.id)} label={sv.name} sm/>)}
                </>}
                {s.key==="terms"&&<>
                  <Toggle on={secOpts.terms.twoColumn} set={()=>togSO("terms","twoColumn")} label="Two-column layout" sm/>
                  <div style={{fontSize:8,fontWeight:600,color:C.blue900,marginTop:4,marginBottom:2}}>Terms ({terms.length})</div>
                  {terms.map(t=><div key={t.id} style={{display:"flex",alignItems:"center",gap:4,fontSize:8}}>
                    <span style={{flex:1,color:C.blue900,fontWeight:500}}>{t.title}</span>
                    <button onClick={()=>rmTerm(t.id)} style={{background:"none",border:"none",cursor:"pointer",color:C.grey600,padding:1}}><Trash2 size={8}/></button>
                  </div>)}
                  <button onClick={addTerm} style={{width:"100%",padding:"4px 0",borderRadius:4,border:`1px dashed ${L.palette.primary}30`,background:L.palette.primary+"04",fontSize:8,cursor:"pointer",color:L.palette.primary,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:3,marginTop:2}}><Plus size={8}/>Add term</button>
                </>}
                {s.key==="signature"&&<>
                  <Toggle on={secOpts.signature.showBothParties} set={()=>togSO("signature","showBothParties")} label="Both parties (Seller + Buyer)" sm/>
                  <Toggle on={secOpts.signature.showOrderRef} set={()=>togSO("signature","showOrderRef")} label="Order reference note" sm/>
                </>}
              </div>
              {SEC_SOURCES[s.key]&&<div style={{marginTop:6,padding:"4px 6px",borderRadius:3,background:SEC_SOURCES[s.key].color+"08",fontSize:7,color:SEC_SOURCES[s.key].color,fontWeight:600}}>Data source: {SEC_SOURCES[s.key].label}</div>}
            </div>}
            <div style={{display:"flex",justifyContent:"center",opacity:0,transition:"opacity 120ms",height:8}} onMouseEnter={e=>e.currentTarget.style.opacity=1} onMouseLeave={e=>e.currentTarget.style.opacity=0}>
              <button onClick={()=>addCustom(idx)} style={{display:"flex",alignItems:"center",gap:2,padding:"1px 6px",borderRadius:3,border:`1px dashed ${C.orange600}30`,background:C.orange600+"04",fontSize:7,cursor:"pointer",color:C.orange600,fontWeight:600}}><Plus size={7}/>Custom block</button>
            </div>
          </div>})}
          <button onClick={()=>addCustom(sections.length-1)} style={{width:"100%",padding:"6px 0",borderRadius:5,border:`1.5px dashed ${C.orange600}30`,background:C.orange600+"04",fontSize:9,cursor:"pointer",color:C.orange600,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:3,marginTop:4}}><Plus size={9}/>Add custom block</button>
        </>}

        {/* ══ DATA TAB ══ */}
        {tab==="data"&&<>
          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:3}}>Quote metadata</div>
          <div style={{display:"flex",gap:3,marginBottom:8}}><Field label="Quote version" value={quoteVersion.toString()} onChange={v=>setQuoteVersion(Math.max(1,parseInt(v)||1))} small/></div>
          <div style={{display:"flex",flexDirection:"column",gap:3,marginBottom:10}}>
            <Toggle on={showDataSources} set={setShowDataSources} label={<>Show data sources <Tip text="Display labels in each section showing which Luminovo platform tab (Dashboard, Design, Sourcing, Manufacturing, etc.) the data originates from."/></>} sm/>
          </div>

          <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:3}}>Calculation type <Tip text="Open calculation: Shows full cost transparency including margins, overhead, and NRE breakdown — used for OEM customers who require auditable cost structures and make-or-buy decisions.\n\nClosed calculation: Hides margin information and shows only the final price — standard for competitive EMS quotes where cost structure is proprietary."/></div>
          <div style={{display:"flex",gap:4,marginBottom:10}}><Pill active={opts.showMargins} onClick={()=>togO("showMargins")} color={L.palette.primary}>Open (show margins)</Pill><Pill active={!opts.showMargins} onClick={()=>togO("showMargins")} color={L.palette.primary}>Closed (hide margins)</Pill></div>
          <div style={{display:"flex",flexDirection:"column",gap:6,marginBottom:10}}>
            <Toggle on={opts.lead} set={()=>togO("lead")} label={<>Lead time warnings <Tip text={`Highlights components with lead time ≥${leadTimeThreshold} weeks in red. Helps buyers identify supply chain risks early.`}/></>} sm/>
            <Toggle on={opts.risk} set={()=>togO("risk")} label={<>Supply risk column <Tip text="Adds a 'Risk' column to the BOM showing single-source components. Single-source parts are flagged because they have no alternative supplier."/></>} sm/>
          </div>

          <div style={{paddingTop:8,borderTop:`1px solid ${C.grey100}`,marginBottom:8}}>
            <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:3}}>Lead time warning threshold</div>
            <Slider label="Weeks" value={leadTimeThreshold} onChange={setLeadTimeThreshold} min={4} max={26} unit="w" color={L.palette.primary}/>
          </div>

          <div style={{paddingTop:8,borderTop:`1px solid ${C.grey100}`}}>
            <div style={{fontSize:9,fontWeight:600,color:C.blue900,marginBottom:3}}>Data source mapping</div>
            {showDataSources&&<div style={{fontSize:8,color:C.grey600,lineHeight:1.6}}>
              <div style={{marginBottom:6}}>Active sections are sourced from:</div>
              <div style={{display:"flex",flexDirection:"column",gap:3}}>
                {active.filter(s=>SEC_SOURCES[s.key]).map(s=><div key={s.key} style={{display:"flex",alignItems:"center",gap:3,padding:"4px 6px",borderRadius:4,background:C.grey50,border:`1px solid ${C.grey100}`}}>
                  <div style={{fontSize:7,fontWeight:700,color:SEC_SOURCES[s.key].color,background:SEC_SOURCES[s.key].color+"10",padding:"2px 5px",borderRadius:3}}>{SEC_SOURCES[s.key].label}</div>
                  <div style={{fontSize:8,color:C.blue900,fontWeight:500}}>{s.label}</div>
                </div>)}
              </div>
            </div>}
            {!showDataSources&&<div style={{fontSize:8,color:C.grey600}}>Enable "Show data sources" above to see mapping</div>}
          </div>

          <div style={{paddingTop:8,borderTop:`1px solid ${C.grey100}`,marginTop:6}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}><div style={{fontSize:9,fontWeight:600}}>Risk highlights <Tip text="Custom risk callouts displayed in the Executive Summary. Add project-specific risks, supply alerts, or engineering notes visible to the recipient."/></div><button onClick={addRisk} style={{display:"flex",alignItems:"center",gap:2,padding:"2px 6px",borderRadius:4,border:`1px solid ${C.grey200}`,background:C.white,fontSize:8,cursor:"pointer",color:C.blue600}}><Plus size={8}/>Add</button></div>
            {risks.map(r=><div key={r.id} style={{display:"flex",gap:3,padding:"4px 5px",borderRadius:4,background:({high:C.red,medium:C.yellow,low:C.blue600})[r.sev]+"06",border:`1px solid ${({high:C.red,medium:C.yellow,low:C.blue600})[r.sev]}15`,marginBottom:2,alignItems:"flex-start"}}>
              <select value={r.sev} onChange={e=>setRisks(p=>p.map(x=>x.id===r.id?{...x,sev:e.target.value}:x))} style={{fontSize:7,border:"none",background:"transparent",color:({high:C.red,medium:C.yellow,low:C.blue600})[r.sev],fontWeight:700,cursor:"pointer",width:28}}><option value="high">H</option><option value="medium">M</option><option value="low">L</option></select>
              <textarea value={r.text} onChange={e=>upRisk(r.id,e.target.value)} rows={2} style={{flex:1,fontSize:8,border:"none",background:"transparent",color:C.blue900,resize:"vertical",outline:"none",lineHeight:1.4,fontFamily:"inherit"}}/>
              <button onClick={()=>rmRisk(r.id)} style={{background:"none",border:"none",cursor:"pointer",color:C.grey600,padding:1}}><Trash2 size={9}/></button>
            </div>)}
          </div>
          <div style={{paddingTop:8,borderTop:`1px solid ${C.grey100}`,marginTop:6}}>
            <div style={{fontSize:9,fontWeight:600,marginBottom:4}}>Optional services <Tip text="Toggle services to mark them as included in the quote. Non-included services appear as 'Available add-ons' with pricing, helping upsell additional QA and reliability services."/></div>
            {services.map(s=><div key={s.id} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"3px 0"}}><div><div style={{fontSize:9,fontWeight:s.on?600:400}}>{s.name}</div><div style={{fontSize:7,color:C.grey600}}>€{s.per.toFixed(2)}/u</div></div><Toggle on={s.on} set={()=>togSvc(s.id)} sm/></div>)}
          </div>
          <div style={{paddingTop:8,borderTop:`1px solid ${C.grey100}`,marginTop:6}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}><div style={{fontSize:9,fontWeight:600}}>Terms & conditions <Tip text="Editable legal terms appended to the quotation. Add, remove, or modify individual clauses. Consider saving different T&C sets per customer type."/></div><button onClick={addTerm} style={{display:"flex",alignItems:"center",gap:2,padding:"2px 6px",borderRadius:4,border:`1px solid ${C.grey200}`,background:C.white,fontSize:8,cursor:"pointer",color:C.blue600}}><Plus size={8}/>Add</button></div>
            {terms.map(t=><div key={t.id} style={{display:"flex",gap:3,marginBottom:3,alignItems:"flex-start"}}><div style={{flex:1}}><input value={t.title} onChange={e=>upTerm(t.id,"title",e.target.value)} style={{width:"100%",fontSize:9,fontWeight:600,border:"none",borderBottom:`1px solid ${C.grey200}`,outline:"none",padding:"1px 0",boxSizing:"border-box"}}/><textarea value={t.text} onChange={e=>upTerm(t.id,"text",e.target.value)} rows={2} style={{width:"100%",fontSize:8,border:"none",borderBottom:`1px solid ${C.grey100}`,outline:"none",padding:"1px 0",color:C.grey600,resize:"vertical",fontFamily:"inherit",boxSizing:"border-box"}}/></div><button onClick={()=>rmTerm(t.id)} style={{background:"none",border:"none",cursor:"pointer",color:C.grey600,padding:1,marginTop:3}}><Trash2 size={9}/></button></div>)}
          </div>
        </>}
      </div>

      {/* Footer */}
      <div style={{padding:8,borderTop:`1px solid ${C.grey100}`,display:"flex",flexDirection:"column",gap:4}}>
        <button onClick={()=>setExportOpen(true)} style={{width:"100%",padding:"9px 0",borderRadius:7,border:"none",background:`linear-gradient(135deg,${L.palette.primary},${L.palette.primary}CC)`,color:"#fff",fontSize:11,fontWeight:600,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:5,boxShadow:`0 3px 10px ${L.palette.primary}30`}}><Download size={13}/>Export</button>
        <div style={{display:"flex",gap:4}}><button style={{flex:1,padding:"7px 0",borderRadius:6,border:`1px solid ${C.grey200}`,background:C.white,fontSize:10,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:3}}><Send size={11}/>Send</button><button style={{flex:1,padding:"7px 0",borderRadius:6,border:`1px solid ${C.grey200}`,background:C.white,fontSize:10,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:3}}><Link size={11}/>Share</button></div>
      </div>
    </div>

    {/* ═══ PREVIEW ═══ */}
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
      <div style={{padding:"7px 16px",background:C.white,borderBottom:`1px solid ${C.grey200}`,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:7}}><span style={{fontSize:11,fontWeight:700}}>{quote.quoteId} · {quote.projectName}</span><Badge color={isDraft?C.yellow:C.green} sz="xs">{isDraft?"Draft":"Final"}</Badge><Badge color={C.blue600} sz="xs">{LAYOUTS.find(l=>l.id===layoutId)?.name}</Badge><Badge color={C.grey600} sz="xs">{pages.length}p · {active.length}s</Badge></div>
        <div style={{display:"flex",alignItems:"center",gap:5}}><button onClick={()=>setZoom(z=>Math.max(25,z-8))} style={{background:"none",border:"none",cursor:"pointer",color:C.grey600,padding:2}}><ZoomOut size={13}/></button><span style={{fontSize:9,fontWeight:600,width:26,textAlign:"center"}}>{zoom}%</span><button onClick={()=>setZoom(z=>Math.min(100,z+8))} style={{background:"none",border:"none",cursor:"pointer",color:C.grey600,padding:2}}><ZoomIn size={13}/></button><input type="range" min={25} max={100} value={zoom} onChange={e=>setZoom(Number(e.target.value))} style={{width:60,accentColor:L.palette.primary}}/></div>
      </div>
      <div style={{flex:1,overflow:"auto",padding:20,background:"#DDE0E8",display:"flex",justifyContent:"center",alignItems:"flex-start"}}>
        <div style={{transform:`scale(${zoom/100})`,transformOrigin:"top center",marginBottom:30}}>
          {pages.map((pg,pi)=><div key={pi} style={{width:A4W,minHeight:pH,background:C.white,borderRadius:2,boxShadow:"0 2px 18px rgba(17,21,47,.10)",overflow:"hidden",marginBottom:16,display:"flex",flexDirection:"column"}}>
            {pi>0&&<div style={{padding:`8px 38px`,display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:`1px solid ${C.grey100}`}}><div style={{display:"flex",alignItems:"center",gap:4}}><div style={{width:16,height:16,borderRadius:3,background:L.palette.primary+"12",display:"flex",alignItems:"center",justifyContent:"center"}}><Factory size={8} color={L.palette.primary}/></div><span style={{fontSize:8,fontWeight:600,fontFamily:L.font}}>{brand.companyName}</span></div><span style={{fontSize:7,color:C.grey600}}>{brand.headerRight||`Quote ${quote.quoteId}`}</span></div>}
            <div style={{flex:1}}>{pg.map((sec,si)=>{const secNum=(pages.slice(0,pi).reduce((c,p)=>c+p.filter(s=>s.key!=="cover").length,0)+si+(pi===0?1:1));const shouldNum=si>0||pi>0;return <div key={sec.key}>{shouldNum&&sec.key!=="cover"&&<div style={{height:L.divider==="thick"?3:L.divider==="color-bar"?4:1,background:L.divider==="color-bar"?L.palette.primary+"20":L.divider==="dotted"?`repeating-linear-gradient(90deg,${C.grey200} 0,${C.grey200} 4px,transparent 4px,transparent 8px)`:C.grey100,margin:`0 38px`}}/>}{renderSec(sec,shouldNum?String(secNum).padStart(2,"0"):null)}</div>})}</div>
            <div style={{padding:"10px 38px",borderTop:`1px solid ${C.grey100}`,display:"flex",justifyContent:"space-between",alignItems:"center",background:L.palette.primary+"03",fontSize:7,marginTop:"auto"}}><span style={{color:C.grey600}}>{brand.footerLeft||brand.companyName}</span><span style={{color:C.grey600}}>Page {pi+1} of {pages.length}</span><span style={{color:L.palette.primary,fontWeight:500}}>{brand.footerRight}</span></div>
          </div>)}
        </div>
      </div>
    </div>
  </div>;
}
