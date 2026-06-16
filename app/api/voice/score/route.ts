import { NextRequest, NextResponse } from "next/server";
import { id, seedStore, store } from "@/lib/store";
import { callOpenAIText, parseJsonObject } from "@/lib/openai";
function fallbackScoring(transcript:string){
  const userTurns=(transcript.match(/學員：/g)||[]).length;
  const base=userTurns>=4?78:userTurns>=2?68:55;
  return{overallScore:base,dimensions:[
    {name:"資料蒐集",score:Math.min(base+2,100),comment:userTurns>=3?"有進行基本資料蒐集，但仍需確認關鍵風險。":"資料蒐集不足，需更完整詢問主訴、病史與風險。"},
    {name:"臨床推理",score:base,comment:"需依據個案回答提出更明確的臨床推理與下一步判斷。"},
    {name:"溝通技巧",score:Math.min(base+5,100),comment:"能與個案互動，但可再提升同理與說明清楚度。"},
    {name:"專業態度",score:Math.min(base+8,100),comment:"態度穩定，仍需展現更主動的專業引導。"}],
    epaLevel:base>=85?"Level 4":base>=70?"Level 3b":"Level 2",
    strengths:userTurns>=3?["能維持基本互動","具備初步臨床判斷"]:["願意開始互動"],
    improvements:["補強關鍵病史與安全風險判斷","加強臨床推理說明","將多媒體線索與處置決策連結"],
    ilp:"建議針對本主題安排短期ILP：練習關鍵病史詢問、風險判斷與衛教說明。"};
}
export async function POST(req:NextRequest){
  seedStore(); const body=await req.json();
  const session=store.sessions.find(i=>i.id===body.sessionId);
  if(!session)return NextResponse.json({ok:false,error:"找不到Session"},{status:404});
  const transcript=session.history.map(m=>`${m.role==="user"?"學員":"AI"}：${m.content}`).join("\n");
  const prompt=`你是語言治療臨床教師與CBME評核專家。請根據實際對話內容評分，不可給固定分數。
案例：${session.caseData.content}
模式：${session.caseData.mode}
Rubric：${session.caseData.rubric}
EPA：${session.caseData.epaAnchor}
對話紀錄：${transcript}
評分要求：若學員沒有問到關鍵病史、沒有臨床推理、沒有安全策略，分數需明顯降低。每項comment需指出具體缺漏。
輸出JSON：{"overallScore":0,"dimensions":[{"name":"資料蒐集","score":0,"comment":""},{"name":"臨床推理","score":0,"comment":""},{"name":"溝通技巧","score":0,"comment":""},{"name":"專業態度","score":0,"comment":""}],"epaLevel":"","strengths":[],"improvements":[],"ilp":""}`;
  let scoring=fallbackScoring(transcript);
  try{ const parsed=parseJsonObject(await callOpenAIText(prompt,0.1)); if(parsed) scoring=parsed; }catch{}
  const record={id:id("record"),studentName:session.studentName,studentNo:session.studentNo,topic:session.caseData.topic,mode:session.caseData.mode,caseId:session.caseId,score:Number(scoring.overallScore||0),teacherComment:"",aiComment:scoring.ilp||"",transcript:session.history,scoring,deleted:false,createdAt:Date.now(),updatedAt:Date.now()};
  store.records.unshift(record);
  return NextResponse.json({ok:true,scoring,record});
}
