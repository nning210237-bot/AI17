import { NextRequest, NextResponse } from "next/server";
import { id } from "@/lib/store";
import { callOpenAIText, parseJsonArray } from "@/lib/openai";

function fallbackQuestions(caseData:any, count:number){
  const arr=[
    ["dialogue",`【${caseData.mode}】請開始與個案或家屬互動，蒐集最重要的病史資料。`,"應確認主訴、發生時間、嚴重度、功能影響、醫療史與安全風險。","重點在資料蒐集與溝通技巧。"],
    ["short","根據目前案例，你會優先安排哪些評估或觀察？","需依主題選擇合適評估，並說明臨床理由與安全考量。","重點在臨床推理與評估規劃。"],
    ["short","請提出初步介入或衛教建議。","建議需符合個案問題、程度與安全原則。","重點在治療規劃與衛教表達。"],
    ["short","若要判斷是否達到EPA較高授權等級，你會觀察哪些能力證據？","能獨立完成資料整合、風險判斷、處置規劃、清楚溝通與反思。","重點在EPA授權證據。"],
    ["single","下列哪一項最符合本案例的優先處置？","依案例安全風險選擇最適處置。","重點在優先順序判斷。"],
    ["short","若加入多媒體資料，你會如何解讀該影像/音檔/圖片線索？","需連結多媒體線索與臨床判斷。","重點在多模態資料整合。"],
    ["dialogue","請向個案或家屬說明目前判斷與下一步建議。","說明需清楚、同理且符合專業。","重點在溝通與衛教。"],
    ["short","請列出本次表現可支持EPA授權的具體證據。","需列出行為證據、能力表現與限制。","重點在授權判斷。"],
    ["short","若學員表現未達標，請提出一項ILP學習目標。","需具體、可執行、可追蹤。","重點在個別化學習計畫。"],
    ["short","請提出本案例最可能的失分陷阱。","需指出常見錯誤與風險。","重點在反思與安全。"],
  ];
  return arr.slice(0,count).map(([type,stem,answer,explanation])=>({id:id("q"),type,stem,answer,explanation}));
}
export async function POST(req:NextRequest){
  const body=await req.json();
  const caseData=body.caseData||body;
  const n=Number(body.questionCount||caseData.questionCount||5);
  const count=[3,5,8,10].includes(n)?n:5;
  const fallback=fallbackQuestions(caseData,count);
  const prompt=`你是語言治療臨床教師、OSCE命題委員與CBME評核專家。請根據案例生成剛好 ${count} 題，輸出有效JSON陣列，不要markdown。
案例：${JSON.stringify(caseData,null,2)}
規則：
1. 必須符合主題、UGY/PGY、評核模式、教師Prompt。
2. 若有mediaType/mediaDescription/mediaUrl，至少1題引用多媒體線索，例如圖片、VFSS、FEES、音檔或影片。
3. 題目可直接給學員作答，Teacher Draft 與 Student Version 會共用。
格式：[{"type":"dialogue或short或single","stem":"","answer":"","explanation":""}]`;
  try{
    const text=await callOpenAIText(prompt,0.2);
    const ai=parseJsonArray(text);
    const questions=Array.isArray(ai)&&ai.length?ai.slice(0,count).map((q:any)=>({id:id("q"),type:q.type||"short",stem:q.stem||"",answer:q.answer||"",explanation:q.explanation||""})):fallback;
    return NextResponse.json({ok:true,questions,source:ai?"openai":"fallback",questionCount:count});
  }catch(error:any){
    return NextResponse.json({ok:true,questions:fallback,source:"fallback",warning:error.message,questionCount:count});
  }
}
