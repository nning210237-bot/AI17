import { NextRequest, NextResponse } from "next/server";
import { id, seedStore, store } from "@/lib/store";
import { callOpenAIText, parseJsonObject } from "@/lib/openai";

function topicSpecificCase(input:any, promptContent:string){
  const now=Date.now();
  const topic=String(input.topic||"");
  const level=input.level||"PGY";
  const mode=input.mode||"OSCE";
  const isChild=topic.includes("兒童");
  const isSwallow=topic.includes("吞嚥");
  const isVoice=topic.includes("嗓音");
  const isArtic=topic.includes("構音");
  const isLang=topic.includes("語言");
  const isSpeech=topic.includes("言語");
  const voiceGender=isChild||isVoice?"female":"male";
  const aiRole=isChild?"AI家屬":"AI病人";
  const mediaType=input.mediaType || (isSwallow?"VFSS影像":isVoice?"嗓音音檔":isArtic?"構音錄音":"圖片");

  let caseCore = "";

  if(topic==="成人吞嚥評估" || topic==="成人吞嚥治療"){
    caseCore = `【個案基本資料】
姓名：王先生
年齡：72歲
性別：男
主要診斷：右側腦中風後吞嚥困難
轉介來源：神經內科／復健科
評估地點：病房床邊吞嚥評估

【主訴】
個案表示「喝水容易嗆到，吃飯時間變很久」，家屬擔心吸入性肺炎。

【現病史】
個案兩週前因右側腦中風住院，近期開始嘗試由管灌轉口服。護理師觀察到喝薄水時咳嗽增加，進食後偶有濕嗓音，昨天晚上有低燒情形。家屬表示個案最近不太敢喝水，吃稀飯較安全，但喝湯容易嗆咳。

【既往史】
高血壓10年、糖尿病8年，無已知頭頸癌病史。中風前可正常進食一般飲食。

【用藥與醫療狀態】
目前使用降血壓藥、降血糖藥與抗血小板藥物。意識清楚，可簡單回答問題，但說話較慢。需確認生命徵象、咳嗽能力與呼吸狀態。

【口腔與吞嚥相關觀察】
嘴唇閉合稍弱，舌頭活動速度較慢，咳嗽力量偏弱。試吞前需確認口腔清潔、姿勢、警醒度與是否適合進行口服試驗。

【多媒體線索】
教材類型：${mediaType}
教材說明：${input.mediaDescription||"可加入VFSS影像，讓學員判讀薄液是否有penetration/aspiration、殘留與保護性咳嗽反應。"}
教材連結：${input.mediaUrl||"尚未提供"}

【學員任務】
請學員進行病史詢問、床邊吞嚥安全風險判斷、提出評估步驟、說明是否需要VFSS/FEES進一步檢查，並給予初步安全吞嚥建議。`;
  } else if(topic==="成人嗓音評估" || topic==="成人嗓音治療"){
    caseCore = `【個案基本資料】
姓名：林女士
年齡：58歲
性別：女
主要問題：聲音沙啞與說話容易疲累

【主訴】
個案表示「聲音沙啞半年，講久會沒聲音」。

【現病史】
個案為國小老師，需長時間說話。近半年聲音逐漸沙啞，早上較好、下午變差。常清喉嚨，偶有胃食道逆流症狀。若為治療教案，請學員規劃嗓音衛教與治療目標。

【既往史】
曾吸菸，已戒菸2年。無頭頸部手術史。

【多媒體線索】
教材類型：${mediaType}
教材說明：${input.mediaDescription||"可加入嗓音音檔或聲帶影像，讓學員判讀嗓音品質與可能病因。"}
教材連結：${input.mediaUrl||"尚未提供"}

【學員任務】
請學員詢問嗓音使用型態、危險因子、症狀變化，提出GRBAS/CAPE-V、聲學分析與衛教建議。`;
  } else if(topic==="兒童構音評估" || topic==="兒童構音治療"){
    caseCore = `【個案基本資料】
姓名：小宇
年齡：4歲2個月
性別：男
主要問題：發音不清楚，家人以外的人較難理解

【主訴】
家長表示孩子常把「ㄎ」說成「ㄊ」，句子變長時更不清楚。

【現病史】
家長發現孩子3歲後發音仍不清楚，在幼兒園與同儕互動時常被要求重說。聽力篩檢無明顯異常。可配合簡單仿說。

【多媒體線索】
教材類型：${mediaType}
教材說明：${input.mediaDescription||"可加入構音錄音或圖片命名材料，讓學員判斷錯誤音型與治療目標。"}
教材連結：${input.mediaUrl||"尚未提供"}

【學員任務】
請學員進行構音/音韻錯誤分析、判斷可刺激性、規劃治療目標與家長衛教。`;
  } else if(topic==="兒童語言評估" || topic==="兒童語言治療"){
    caseCore = `【個案基本資料】
姓名：小安
年齡：3歲8個月
性別：女
主要問題：語句短、理解指令較弱

【主訴】
家長表示孩子「會講但句子很短」，在幼兒園不太會主動表達需求。

【現病史】
個案目前多以2至3詞短句表達，較難理解兩步驟指令。遊戲互動可，但敘事與問答能力不足。

【多媒體線索】
教材類型：${mediaType}
教材說明：${input.mediaDescription||"可加入遊戲互動影片或語言樣本，讓學員分析理解、表達與溝通功能。"}
教材連結：${input.mediaUrl||"尚未提供"}

【學員任務】
請學員分析語言理解、表達、語用表現，提出治療目標與家長共玩策略。`;
  } else {
    caseCore = `【個案基本資料】
姓名：陳先生
年齡：65歲
性別：男
主題：${topic}

【主訴】
個案因${topic}相關功能困擾前來接受語言治療評估或介入。

【現病史】
症狀已影響日常溝通或進食功能，需由學員依${mode}情境進行病史詢問、臨床推理與專業回應。

【多媒體線索】
教材類型：${mediaType}
教材說明：${input.mediaDescription||"教師可加入圖片、音檔、影片或檢查影像作為判讀依據。"}
教材連結：${input.mediaUrl||"尚未提供"}

【學員任務】
請學員依主題完成資料蒐集、臨床推理、評估/治療決策與衛教。`;
  }

  return {
    id:id("case"),
    title:input.title||`${topic}｜${level}｜${mode}案例`,
    topic,
    level,
    mode,
    promptId:input.promptId||"",
    content:`${caseCore}

【教師補充需求】
${input.teacherNeed||"無"}

【指定Prompt】
${promptContent||"未指定"}

【難度設定】
${level==="UGY"?"UGY：重視基本知識、觀察、初步資料蒐集與安全意識。":"PGY：重視臨床推理、獨立處置、專業溝通與EPA授權證據。"}`,
    roleSetting:isChild?"AI扮演個案家長，情緒稍焦慮但願意配合。回答時可提供生活觀察與家庭互動資訊。":"AI扮演標準化病人，情緒略焦慮但可配合。回答時只透露學員有詢問到的資訊，不主動給完整答案。",
    aiRole,
    voiceGender,
    openingLine:isChild?"老師您好，我想請問我的孩子這樣的狀況需要治療嗎？":"你好，我最近這個狀況有點困擾，想請你幫我看看。",
    mediaType,
    mediaDescription:input.mediaDescription||"",
    mediaUrl:input.mediaUrl||"",
    rubric:"資料蒐集25%、臨床推理25%、溝通技巧20%、專業態度15%、安全意識15%。評分必須依學員實際回答內容給分，不可固定高分。",
    epaAnchor:"Level 1觀察；Level 2共同操作；Level 3間接監督；Level 4可獨立執行；Level 5可教學。需提供具體授權證據。",
    ilpTemplate:"依學員錯題、臨床推理缺口與互動表現建立ILP：學習目標、練習策略、教師回饋與追蹤方式。",
    questions:[],
    status:"draft",
    createdAt:now,
    updatedAt:now
  }
}

export async function POST(req:NextRequest){
  seedStore();
  const input=await req.json();
  const promptItem=store.prompts.find(i=>i.id===input.promptId);
  const promptContent=promptItem?.content||"";
  const base=topicSpecificCase(input,promptContent);

  const prompt=`
你是語言治療臨床教師、CBME/EPA專家、OSCE命題委員。
請嚴格依照教師輸入生成「具體個案病史」JSON，不要markdown。

【教師輸入】
教案名稱：${input.title}
主題：${input.topic}
程度：${input.level}
評核模式：${input.mode}
教師補充需求：${input.teacherNeed||"無"}
指定Prompt：${promptContent||"無"}
多媒體類型：${input.mediaType||"未指定"}
多媒體說明：${input.mediaDescription||"無"}
多媒體連結：${input.mediaUrl||"無"}

【絕對要求】
1. 案例必須與主題「${input.topic}」直接相關，不可只寫「功能困擾」。
2. content必須包含：
   - 個案基本資料：姓名、年齡、性別、主要診斷或問題
   - 主訴
   - 現病史
   - 既往史或發展史
   - 用藥/醫療狀態或家庭/學校背景
   - 評估或治療重點
   - 多媒體線索
   - 學員任務
3. ${input.topic}若為吞嚥，必須包含食物質地、嗆咳、濕嗓音、肺炎風險、VFSS/FEES或床邊吞嚥線索。
4. ${input.topic}若為嗓音，必須包含嗓音使用、聲音品質、危險因子與嗓音評估。
5. ${input.topic}若為兒童構音/語言，必須包含年齡、家長主訴、發展/學校表現、錯誤型態或語言樣本。
6. 必須符合${input.level}難度與${input.mode}模式。
7. 若教師需求或Prompt有指定內容，必須納入。

請輸出JSON：
{
  "title": "",
  "content": "",
  "roleSetting": "",
  "aiRole": "AI病人 或 AI家屬 或 AI考官 或 AI教師",
  "voiceGender": "male 或 female",
  "openingLine": "",
  "mediaType": "",
  "mediaDescription": "",
  "mediaUrl": "",
  "rubric": "",
  "epaAnchor": "",
  "ilpTemplate": ""
}
`;
  try{
    const text=await callOpenAIText(prompt,0.2);
    const ai=parseJsonObject(text);
    const caseData=ai?{...base,...ai,id:base.id,topic:input.topic,level:input.level,mode:input.mode,promptId:input.promptId,status:"draft",createdAt:base.createdAt,updatedAt:Date.now(),questions:[]}:base;
    return NextResponse.json({ok:true,case:caseData,source:ai?"openai":"fallback"});
  }catch(error:any){
    return NextResponse.json({ok:true,case:base,source:"fallback",warning:error.message});
  }
}
