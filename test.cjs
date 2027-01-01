"use strict";
const fs=require("node:fs"), vm=require("node:vm"), assert=require("node:assert/strict");
const html=fs.readFileSync(__dirname+"/index.html","utf8");
const source=html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const ctx=vm.createContext({});vm.runInContext(source,ctx);
let count=0;
function check(name,fn){fn();console.log("PASS "+name);count++;}
function srt(cues){return cues.map(([num,a,b,txt])=>num+"\n"+ctx.formatTime(a)+" --> "+ctx.formatTime(b)+"\n"+txt).join("\n\n");}
const parse=(c)=>ctx.parseSrt(srt(c));
check("BOM, CRLF, multiline, Unicode",()=>{const r=ctx.parseSrt("\uFEFF1\r\n00:00:00,000 --> 00:00:02,000\r\n廣東話\r\nHello\r\n");assert.equal(r.cues.length,1);assert.equal(r.cues[0].text,"廣東話\nHello");});
check("invalid time/index/text diagnosed",()=>{const r=ctx.parseSrt("x\n00:00:01,000 --> 00:00:02,000\nbad\n\n2\n00:00:02,000 --> 00:00:01,000\nbad\n\n3\n00:00:01,000 --> 00:00:02,000");assert.equal(r.issues.length,3);assert.equal(r.cues.length,0);});
check("zero and negative durations rejected",()=>{assert.equal(parse([[1,1000,1000,"x"]]).issues.length,1);});
check("one-to-one full",()=>{const r=ctx.auditTracks(parse([[1,0,1000,"a"]]),parse([[5,0,1000,"b"]]));assert.equal(r.aRate,100);assert.equal(r.bRate,100);assert.equal(r.flagged,0);});
check("split coverage no false missing",()=>{const r=ctx.auditTracks(parse([[1,0,1000,"a"]]),parse([[1,0,500,"b"],[2,500,1000,"c"]]));assert.equal(r.aRate,100);assert.equal(r.flagged,0);});
check("union overlap never double counts",()=>{const r=ctx.auditTracks(parse([[1,0,1000,"a"]]),parse([[1,0,400,"b"],[2,100,500,"c"]]));assert.equal(r.aRate,50);assert.equal(r.bRate,100);assert.equal(r.issues[0].code,"overlapping cues");});
check("unmatched cue is missing",()=>{const r=ctx.auditTracks(parse([[1,0,1000,"a"]]),parse([[1,1000,2000,"b"]]));assert.equal(r.flagged,2);assert.equal(r.rows[0].status,"missing");});
check("partial threshold",()=>{const a=parse([[1,0,1000,"a"]]),b=parse([[1,0,800,"b"]]);assert.equal(ctx.auditTracks(a,b,0,90).rows.find(x=>x.side==="A").status,"partial");});
check("offset gets full overlap",()=>{const r=ctx.auditTracks(parse([[1,0,1000,"a"]]),parse([[1,1000,2000,"b"]]),-1000);assert.equal(r.flagged,0);});
check("negative shifted start warned",()=>{const r=ctx.auditTracks(parse([[1,0,1000,"a"]]),parse([[1,0,1000,"b"]]),-500);assert.equal(r.issues[0].code,"shifted start before zero");});
check("empty track never gives fake 100 percent",()=>{const r=ctx.auditTracks(ctx.parseSrt(""),parse([[1,0,1000,"b"]]));assert.equal(r.aRate,null);assert.equal(r.bRate,0);});
check("out-of-order and duplicate labels",()=>{const r=parse([[1,1000,2000,"a"],[1,0,1000,"b"]]);assert.ok(r.issues.some(x=>x.code==="out of order"));assert.ok(r.issues.some(x=>x.code==="duplicate cue number"));});
check("CSV has no original text or filename",()=>{const r=ctx.auditTracks(parse([[1,0,1000,"=SECRET"]]),parse([[1,0,1000,"<script>"]]));const csv=ctx.makeCsv(r);assert.ok(!csv.includes("SECRET"));assert.ok(!csv.includes("script"));assert.ok(csv.includes("coverage_percent"));});
check("invalid settings rejected",()=>{assert.throws(()=>ctx.auditTracks(parse([]),parse([]),Infinity));assert.throws(()=>ctx.auditTracks(parse([]),parse([]),0,101));});
check("efficient 10k cues",()=>{const arr=Array.from({length:10000},(_,i)=>[i+1,i*1200,i*1200+1000,"x"]);const x=parse(arr);const r=ctx.auditTracks(x,x);assert.equal(r.rows.length,20000);assert.equal(r.aRate,100);assert.equal(r.flagged,0);});
console.log(count+" tests passed");


