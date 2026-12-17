import type { Topic } from "../types";

const topic: Topic = {
  "slug": "generative-ai",
  "no": "29",
  "title": "Generative AI for Developers",
  "subtitle": "Amazon Bedrock, Guardrails & AgentCore",
  "category": "other",
  "icon": "Sparkles",
  "summary": "เรียกโมเดลด้วย Bedrock (Converse/InvokeModel), ใช้ Guardrails กรอง input/output และ PII, private access ผ่าน VPC endpoint, log อย่างปลอดภัย และรักษาความปลอดภัย agent บน AgentCore",
  "readMin": 14,
  "sections": [
    {
      "id": "genai-bedrock",
      "no": "01",
      "title": "Amazon Bedrock คืออะไร",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Bedrock** คือบริการ managed ที่ให้เราเรียกใช้ **foundation model (FM)** ผ่าน API FM คือโมเดล AI ขนาดใหญ่ที่ถูกเทรนมาให้แล้ว เช่น โมเดลที่เขียนข้อความหรือสร้างรูป เราไม่ต้องดูแลเซิร์ฟเวอร์เอง และจ่ายตามการใช้งาน"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ API ชุดเดียวเรียกได้หลายโมเดลจากหลายผู้ให้บริการ",
            "**prompt และ output ของเราไม่ถูกใช้เทรน base model** และไม่ถูกแชร์ให้ model provider",
            "มีฟีเจอร์สำเร็จรูป: **Guardrails**, **Knowledge Bases**, **Agents / AgentCore**",
            "ถ้าเรา fine-tune โมเดล Bedrock จะทำสำเนา private ของโมเดลให้เรา ไม่แตะโมเดลต้นฉบับ"
          ]
        },
        {
          "type": "heading",
          "text": "endpoint ที่ต้องแยกให้ออก"
        },
        {
          "type": "comparison",
          "headers": [
            "Endpoint",
            "ใช้ทำอะไร"
          ],
          "rows": [
            [
              "`bedrock`",
              "จัดการ resource (control plane) เช่น สร้าง guardrail, ดูรายการโมเดล"
            ],
            [
              "`bedrock-runtime`",
              "เรียกโมเดลจริง: Converse, InvokeModel, ApplyGuardrail"
            ],
            [
              "`bedrock-agent`",
              "สร้างและตั้งค่า Agents / Knowledge Bases"
            ],
            [
              "`bedrock-agent-runtime`",
              "เรียกใช้ Agents และ query Knowledge Bases (Retrieve, RetrieveAndGenerate)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "นอกขอบเขต DVA-C03",
          "body": "ข้อสอบ **ไม่ถาม** เรื่องเลือก foundation model, เทคนิค prompt engineering, การออกแบบ RAG architecture และการออกแบบ AI governance ทั้งองค์กร · บทนี้จึงสอนเฉพาะ 2 อย่างที่ developer ต้องทำ (Task 2.3): **การเรียกใช้** และ **การทำให้ปลอดภัย**"
        }
      ]
    },
    {
      "id": "genai-guardrails",
      "no": "02",
      "title": "Bedrock Guardrails: policy แต่ละชนิด",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Guardrails** คือชุดกฎที่ตรวจ **ทั้ง prompt ที่เข้าและคำตอบที่ออก** เราสร้างครั้งเดียวแล้วใช้ได้กับหลายโมเดล โจทย์ข้อสอบมักบอก \"ความต้องการ\" แล้วให้เลือก policy ที่ตรง"
        },
        {
          "type": "comparison",
          "headers": [
            "ต้องการอะไร",
            "ใช้ policy ไหน"
          ],
          "rows": [
            [
              "กรอง hate, insults, sexual, violence, misconduct",
              "**Content filters** (ตั้งความเข้มได้: None/Low/Medium/High)"
            ],
            [
              "กัน jailbreak และ prompt injection",
              "**Prompt attack** (อยู่ในกลุ่ม content filters)"
            ],
            [
              "ห้ามคุยหัวข้อหนึ่ง เช่น คำแนะนำการลงทุน",
              "**Denied topics** (อธิบายหัวข้อเป็นประโยคธรรมดา)"
            ],
            [
              "ห้ามคำเฉพาะ เช่น ชื่อคู่แข่ง",
              "**Word filters** (จับคำแบบตรงตัว)"
            ],
            [
              "ข้อมูลส่วนบุคคล เช่น email, เลขบัตร",
              "**Sensitive information filters** (PII)"
            ],
            [
              "คำตอบแต่งเอง ไม่อิงเอกสารต้นทาง",
              "**Contextual grounding check**"
            ],
            [
              "คำตอบขัดกับกฎ/นโยบายที่เขียนไว้",
              "**Automated Reasoning checks**"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Sensitive information filter (PII)"
        },
        {
          "type": "bulletList",
          "items": [
            "มี PII แบบสำเร็จรูป (ชื่อ, email, เบอร์โทร, เลขบัตรเครดิต ฯลฯ) และเขียน **regex** เองได้",
            "แต่ละประเภทเลือก action ได้ 3 แบบ: **BLOCK** (บล็อกทั้งข้อความ), **ANONYMIZE** (แทนค่าด้วย `{NAME}`, `{EMAIL}`) หรือ **NONE** (แค่ตรวจแล้วรายงาน ไม่แก้ข้อความ)",
            "ตั้ง action แยกกันได้ระหว่าง input กับ output",
            "ตัวตรวจเป็น ML ที่ดู context ดังนั้นข้อความสั้นๆ ตรวจพลาดได้ง่ายกว่า"
          ]
        },
        {
          "type": "heading",
          "text": "Contextual grounding"
        },
        {
          "type": "paragraph",
          "text": "ใช้กับงานที่มีเอกสารต้นทาง เช่น สรุปหรือถาม-ตอบ ตัวตรวจให้คะแนน 2 อย่าง"
        },
        {
          "type": "bulletList",
          "items": [
            "**grounding**: คำตอบอิงจากต้นทางไหม",
            "**relevance**: ตรงกับคำถามไหม",
            "ถ้าคะแนนต่ำกว่า threshold ที่ตั้ง (0 ถึง 0.99) คำตอบจะถูกบล็อก",
            "ค่า 1 ใช้ไม่ได้ เพราะจะบล็อกทุกอย่าง",
            "ตรวจเฉพาะ **output** เพราะต้องมีคำตอบของโมเดลก่อน"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดัก: tool use",
          "body": "ถ้า agent/โมเดลใช้ tool (function calling) guardrail **ไม่ตรวจ** 3 จุดนี้: argument ที่โมเดลสร้างใน `toolUse.input`, ผลลัพธ์ใน `toolResult` และคำอธิบายใน `toolSpec` · PII ที่ไหลผ่านจุดเหล่านี้จึงไม่ถูกบล็อกหรือ mask ต้องป้องกันที่ฝั่ง tool เอง"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ให้จับคู่คำสำคัญ: jailbreak/injection = prompt attack · หัวข้อ = denied topic · ชื่อ/คำเฉพาะ = word filter · PII = sensitive information · hallucination จากเอกสาร = contextual grounding"
        }
      ]
    },
    {
      "id": "genai-invoke",
      "no": "03",
      "title": "เรียกโมเดล: Converse vs InvokeModel และ streaming",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Bedrock มี API เรียกโมเดล 2 แบบบน endpoint `bedrock-runtime` **Converse** ใช้รูปแบบ request เดียวกันทุกโมเดล ส่วน **InvokeModel** ต้องเขียน body JSON ตามที่โมเดลนั้นกำหนดเอง"
        },
        {
          "type": "comparison",
          "headers": [
            "API",
            "รูปแบบ body",
            "แบบ stream",
            "IAM action ที่ต้องมี"
          ],
          "rows": [
            [
              "`Converse`",
              "เหมือนกันทุกโมเดล",
              "`ConverseStream`",
              "`bedrock:InvokeModel`"
            ],
            [
              "`ConverseStream`",
              "เหมือนกันทุกโมเดล",
              "-",
              "`bedrock:InvokeModelWithResponseStream`"
            ],
            [
              "`InvokeModel`",
              "เฉพาะแต่ละโมเดล",
              "`InvokeModelWithResponseStream`",
              "`bedrock:InvokeModel`"
            ]
          ]
        },
        {
          "type": "code",
          "text": "import boto3\n\nclient = boto3.client(\"bedrock-runtime\")\n\nresp = client.converse(\n    modelId=\"amazon.nova-lite-v1:0\",\n    messages=[{\"role\": \"user\",\n               \"content\": [{\"text\": \"สรุป ticket นี้\"}]}],\n    inferenceConfig={\"maxTokens\": 300},\n)\nprint(resp[\"output\"][\"message\"][\"content\"][0][\"text\"])",
          "lang": "python"
        },
        {
          "type": "paragraph",
          "text": "วิธีเลือก API และข้อควรระวังเวลาเรียกโมเดลจากโค้ด:"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้าต้องการสลับโมเดลโดยไม่แก้โค้ด ให้ใช้ **Converse**",
            "**streaming** ส่งคำตอบมาเป็นชิ้นๆ ทำให้ผู้ใช้เห็นข้อความเร็วขึ้น เหมาะกับ chat",
            "`modelId` ใส่ได้ทั้ง model ID และ inference profile ID",
            "ตั้ง `maxTokens` ให้พอดี เพราะการ throttle คิดจากจำนวน input token บวก max token ที่จองไว้"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "สิทธิ์ที่ `Converse` ต้องใช้คือ `bedrock:InvokeModel` ส่วน `ConverseStream` ต้องใช้ `bedrock:InvokeModelWithResponseStream` ถ้าเปลี่ยนเป็น stream แล้วได้ AccessDenied ให้เพิ่ม action นี้"
        }
      ]
    },
    {
      "id": "genai-guardrails-code",
      "no": "04",
      "title": "ใช้ Guardrails ในโค้ด: guardrailConfig และ ApplyGuardrail",
      "blocks": [
        {
          "type": "paragraph",
          "text": "มี 2 วิธีใช้ guardrail ในโค้ด วิธีแรกใส่ **guardrailConfig** ใน Converse/ConverseStream วิธีที่สองเรียก **ApplyGuardrail** ตรงๆ เพื่อตรวจข้อความโดย **ไม่ต้องเรียกโมเดล**"
        },
        {
          "type": "code",
          "text": "resp = client.converse(\n    modelId=\"amazon.nova-lite-v1:0\",\n    messages=[{\"role\": \"user\", \"content\": [\n        {\"guardContent\": {\"text\": {\"text\": user_text}}}]}],\n    guardrailConfig={\n        \"guardrailIdentifier\": \"GUARDRAIL_ID\",\n        \"guardrailVersion\": \"1\",\n        \"trace\": \"enabled\",\n    },\n)\nif resp[\"stopReason\"] == \"guardrail_intervened\":\n    show(resp[\"output\"][\"message\"])  # ข้อความที่ guardrail ใส่มาให้",
          "lang": "python"
        },
        {
          "type": "paragraph",
          "text": "ความหมายของ field ในโค้ดตัวอย่างข้างบน และสิทธิ์ที่ต้องมี:"
        },
        {
          "type": "bulletList",
          "items": [
            "**guardrailVersion**: `DRAFT` คือ working draft ที่ยังแก้ได้ ส่วน **version เลขที่** สร้างจาก `CreateGuardrailVersion` แล้วระบุเลขนั้นในโค้ด",
            "**guardContent** บอกว่าข้อความส่วนไหนให้ guardrail ตรวจ",
            "ถ้ามี guardContent ที่ใดที่หนึ่งในข้อความ guardrail จะตรวจ **เฉพาะ** บล็อก guardContent เท่านั้น",
            "ถ้าไม่มี guardContent เลย จะตรวจทุกข้อความใน messages",
            "system prompt จะไม่ถูกตรวจ จนกว่าจะใส่ guardContent ใน system",
            "สิทธิ์ที่ต้องมีเพิ่ม: `bedrock:ApplyGuardrail` บน guardrail นั้น",
            "**trace** เปิดไว้เพื่อดูว่าตัวไหนบล็อก"
          ]
        },
        {
          "type": "heading",
          "text": "เมื่อ guardrail เข้ามาแทรก"
        },
        {
          "type": "bulletList",
          "items": [
            "การเรียกสำเร็จตามปกติ (HTTP 200) **ไม่มี exception**",
            "`stopReason` เป็น `guardrail_intervened` และ `output` เป็นข้อความบล็อกที่เราตั้งไว้",
            "ถ้า PII ถูก **mask** ก็ได้ `stopReason` เดียวกัน แต่ข้อความมี `{NAME}` หรือ `{EMAIL}` แทน ต้องดู trace ว่าเป็น `ANONYMIZED` หรือ `BLOCKED`",
            "ใน trace มีค่า PII **ตัวจริง** (ฟิลด์ `match`) จึงห้ามเอา trace ไปเขียนลง log ปกติ"
          ]
        },
        {
          "type": "heading",
          "text": "ApplyGuardrail"
        },
        {
          "type": "bulletList",
          "items": [
            "ส่ง `source` เป็น `INPUT` (ข้อความจากผู้ใช้) หรือ `OUTPUT` (คำตอบของโมเดล)",
            "ผลลัพธ์มี `action` เป็น `GUARDRAIL_INTERVENED` หรือ `NONE` และ `outputs` (ข้อความที่ mask แล้ว หรือข้อความบล็อก)",
            "เหมาะเมื่ออยากตรวจ input ก่อนทำ retrieval"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดัก",
          "body": "`guardrail_intervened` **ไม่ใช่ error** อย่า retry และอย่าแสดง stack trace ให้ผู้ใช้ ให้แสดงข้อความใน `output` ตรงๆ"
        }
      ]
    },
    {
      "id": "genai-access-iam",
      "no": "05",
      "title": "ขอสิทธิ์ใช้โมเดลและ IAM สำหรับ Bedrock",
      "blocks": [
        {
          "type": "paragraph",
          "text": "แอปบน Lambda หรือ EC2 ควรใช้ **IAM role** (execution role / instance profile) เรียก Bedrock ห้ามฝัง access key ในโค้ด"
        },
        {
          "type": "heading",
          "text": "Model access"
        },
        {
          "type": "bulletList",
          "items": [
            "ปัจจุบันโมเดลส่วนใหญ่ **เปิดให้ใช้เองตอนเรียกครั้งแรก** ไม่ต้องกดขอหน้า console (ยกเว้น GovCloud)",
            "โมเดลของผู้ให้บริการภายนอกที่ขายผ่าน AWS Marketplace จะ subscribe ให้อัตโนมัติตอนเรียกครั้งแรก",
            "ตัวที่เรียกต้องมี `aws-marketplace:Subscribe`, `aws-marketplace:Unsubscribe`, `aws-marketplace:ViewSubscriptions` (ต้องใช้เฉพาะครั้งแรกของ account)",
            "Anthropic รุ่นก่อน Claude Opus 4.7 ต้องกรอก **use case form** (First Time Use) ก่อนเรียก ทำครั้งเดียวต่อ account หรือที่ management account ของ organization",
            "ระหว่างตั้งค่า อาจได้ `AccessDeniedException` ชั่วคราวได้"
          ]
        },
        {
          "type": "heading",
          "text": "ตัวอย่าง policy แบบ least privilege"
        },
        {
          "type": "code",
          "text": "{\n  \"Effect\": \"Allow\",\n  \"Action\": [\"bedrock:InvokeModel\",\n             \"bedrock:InvokeModelWithResponseStream\"],\n  \"Resource\": \"arn:aws:bedrock:*::foundation-model/amazon.nova-lite-v1:0\"\n}",
          "lang": "json"
        },
        {
          "type": "heading",
          "text": "ห้ามใช้โมเดลบางตัว"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **SCP** หรือ IAM policy แบบ **Deny** `bedrock:InvokeModel` บน ARN ของโมเดลนั้น (Converse ถูกบล็อกด้วย)",
            "การ deny แค่ `aws-marketplace:Subscribe` **ไม่พอ** เพราะ Bedrock subscribe ให้อัตโนมัติตอนเรียก",
            "การลบ model agreement ก็ไม่พอ เพราะเรียกอีกครั้งจะสร้างใหม่"
          ]
        },
        {
          "type": "heading",
          "text": "AccessDenied ทั้งที่ IAM อนุญาตแล้ว ให้เช็ค"
        },
        {
          "type": "bulletList",
          "items": [
            "สิทธิ์ AWS Marketplace หรือ Anthropic use case form ยังไม่ครบ",
            "**SCP** ของ organization ที่ deny อยู่",
            "**VPC endpoint policy** ที่ไม่ได้อนุญาตโมเดลนั้น",
            "ใช้ `ConverseStream` แต่ policy มีแค่ `bedrock:InvokeModel`"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "ThrottlingException ไม่ใช่ปัญหาสิทธิ์",
          "body": "`ThrottlingException` (HTTP 429) แปลว่าเรียกเกิน quota ของ account อย่าไปแก้ IAM ให้ **retry ด้วย exponential backoff** (ตั้งค่า retry ของ SDK ได้) หรือขอเพิ่ม quota ถ้าโหลดสูงต่อเนื่อง"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ข้อสอบชอบถามว่า \"ทำอย่างไรไม่ให้ใครเรียกโมเดล X\" คำตอบคือ **Deny `bedrock:InvokeModel` ที่ระดับ SCP/IAM** ไม่ใช่การเอา Marketplace permission ออก"
        }
      ]
    },
    {
      "id": "genai-privacy-vpc",
      "no": "06",
      "title": "ความเป็นส่วนตัวของข้อมูลและ private connectivity",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Bedrock ทำสำเนาโมเดลไว้ใน **model deployment account** ที่ทีม Bedrock เป็นเจ้าของ ผู้ให้บริการโมเดลเข้าไม่ได้ จึงไม่เห็น prompt, completion หรือ log ของเรา การส่งข้อมูลใช้ TLS (บังคับ TLS 1.2 ขึ้นไป)"
        },
        {
          "type": "heading",
          "text": "เรียก Bedrock โดยไม่ผ่าน internet"
        },
        {
          "type": "paragraph",
          "text": "สร้าง **interface VPC endpoint (AWS PrivateLink)** ใน VPC ของเรา แอปใน private subnet จะเรียก Bedrock ได้โดยไม่ต้องมี internet gateway หรือ NAT"
        },
        {
          "type": "comparison",
          "headers": [
            "Service name",
            "ใช้กับ"
          ],
          "rows": [
            [
              "`com.amazonaws.REGION.bedrock-runtime`",
              "Converse, InvokeModel, ApplyGuardrail"
            ],
            [
              "`com.amazonaws.REGION.bedrock`",
              "control plane (จัดการ resource)"
            ],
            [
              "`com.amazonaws.REGION.bedrock-agent`",
              "สร้าง/ตั้งค่า Agents และ Knowledge Bases"
            ],
            [
              "`com.amazonaws.REGION.bedrock-agent-runtime`",
              "เรียก Agents และ query Knowledge Bases"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "หลังสร้าง endpoint แล้ว มีเรื่อง DNS และ policy ที่ต้องตั้งให้ถูก:"
        },
        {
          "type": "bulletList",
          "items": [
            "เปิด **Private DNS** (ให้ชื่อ DNS ปกติของบริการชี้เข้า endpoint ใน VPC) แล้วโค้ดเดิมใช้ต่อได้เลย ชื่อ `bedrock-runtime.REGION.amazonaws.com` จะชี้เข้า endpoint",
            "ถ้าไม่เปิด Private DNS ต้องระบุ `endpoint_url` ของ VPC endpoint ใน SDK",
            "**endpoint policy** จำกัดว่าผ่าน endpoint นี้เรียก action/โมเดลอะไรได้ endpoint policy และ IAM policy ต้อง **อนุญาตทั้งคู่**",
            "เงื่อนไข `aws:SourceVpce` ใช้บังคับให้เรียกผ่าน endpoint เท่านั้น ส่วน `aws:SourceIp` จะไม่มีค่าเมื่อเรียกผ่าน VPC endpoint"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดัก",
          "body": "Bedrock ใช้ **interface endpoint** ไม่ใช่ gateway endpoint (gateway endpoint มีแค่ S3 และ DynamoDB) และ endpoint ของ `bedrock-agent-runtime` ไม่ใช่ตัวเรียกโมเดล ให้ใช้ `bedrock-runtime`"
        }
      ]
    },
    {
      "id": "genai-logging",
      "no": "07",
      "title": "Logging, monitoring และปกป้องข้อมูลอ่อนไหวใน log",
      "blocks": [
        {
          "type": "paragraph",
          "text": "มีเครื่องมือ 3 อย่างที่ตอบคำถามต่างกัน อย่าสับสน"
        },
        {
          "type": "comparison",
          "headers": [
            "เครื่องมือ",
            "ตอบคำถามอะไร",
            "เก็บ prompt/response ไหม"
          ],
          "rows": [
            [
              "**Model invocation logging**",
              "ใครถามอะไร โมเดลตอบอะไร ใช้กี่ token",
              "เก็บ (ข้อความเต็ม)"
            ],
            [
              "**CloudTrail**",
              "ใครเรียก API ไหน เมื่อไร",
              "ไม่เก็บ (เฉพาะ metadata)"
            ],
            [
              "**CloudWatch metrics**",
              "แอปช้า error หรือโดน throttle ไหม ใช้ token เท่าไร",
              "ไม่เก็บ"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Model invocation logging"
        },
        {
          "type": "bulletList",
          "items": [
            "**ปิดอยู่เป็นค่าเริ่มต้น** ตั้งค่าได้ต่อ account และต่อ Region",
            "ส่งไป **CloudWatch Logs** และ/หรือ **S3** ได้ ปลายทางต้องอยู่ account และ Region เดียวกัน",
            "ข้อความที่เกิน 100 KB และข้อมูล binary (เช่น รูป) จะถูกเก็บเป็น object แยกใน S3",
            "แต่ละ record มี model ID, จำนวน token และ ARN ของผู้เรียก (`identity.arn`)"
          ]
        },
        {
          "type": "heading",
          "text": "CloudWatch metrics"
        },
        {
          "type": "bulletList",
          "items": [
            "namespace `AWS/Bedrock`: `Invocations`, `InvocationLatency`, `InvocationClientErrors`, `InvocationServerErrors`, `InvocationThrottles`, `InputTokenCount`, `OutputTokenCount`",
            "guardrail อยู่ใน namespace `AWS/Bedrock/Guardrails` เช่น `InvocationsIntervened`",
            "ตั้ง **CloudWatch alarm** บน latency, throttle และ error"
          ]
        },
        {
          "type": "heading",
          "text": "ปกป้องข้อมูลอ่อนไหวใน log"
        },
        {
          "type": "bulletList",
          "items": [
            "log เก็บข้อความ **ต้นฉบับ** แม้ guardrail จะ mask ให้ผู้ใช้แล้ว การ mask ไม่มีผลกับ log",
            "ใช้ **CloudWatch Logs data protection policy** บน log group เพื่อตรวจและ mask ข้อมูลอ่อนไหว ข้อมูลจะถูก mask ตอน ingest และเฉพาะผู้มีสิทธิ์ `logs:Unmask` เท่านั้นที่เห็นค่าจริง",
            "policy นี้ **ไม่ย้อนไป mask** event ที่เข้ามาก่อนตั้งค่า",
            "เข้ารหัส log ด้วย **KMS**, จำกัดคนอ่าน, ตั้ง retention ให้สั้น (S3 ใช้ Object Lock ได้ถ้าต้องเก็บแบบแก้ไม่ได้)",
            "อย่าเขียน prompt ดิบหรือ guardrail trace ลง log ของแอปเราเอง"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"ต้องพิสูจน์ว่าใครถามอะไร\" = invocation logging · \"ใครเรียก API\" = CloudTrail · \"ช้า/ถูก throttle\" = CloudWatch metrics · \"PII โผล่ใน log\" = data protection policy · KMS ไม่ได้ mask ให้ คนที่ถอดรหัสได้ก็ยังเห็นข้อความจริง"
        }
      ]
    },
    {
      "id": "genai-knowledge-bases",
      "no": "08",
      "title": "Knowledge Bases: ฟีเจอร์ managed สำหรับค้นข้อมูลของเรา",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Knowledge Bases for Amazon Bedrock** คือฟีเจอร์ managed ที่ช่วยให้โมเดลตอบจาก **เอกสารของเราเอง**"
        },
        {
          "type": "bulletList",
          "items": [
            "Bedrock ดูแลขั้นตอนเตรียมข้อมูลให้: แบ่งเอกสาร, แปลงเป็น embedding (ตัวเลขแทนความหมาย), เก็บลง vector store (ฐานข้อมูลที่ค้นตามความหมายได้)",
            "Bedrock ดูแลขั้นตอนค้นหาให้ด้วย",
            "เราแค่ต่อ data source และเรียก API",
            "นี่คือการ \"ใช้\" ฟีเจอร์ ไม่ใช่การออกแบบ RAG"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "API (endpoint `bedrock-agent-runtime`)",
            "ทำอะไร"
          ],
          "rows": [
            [
              "`Retrieve`",
              "คืน chunk ที่เกี่ยวข้องที่สุดจากข้อมูลของเรา แล้วเราเอาไปใช้เอง"
            ],
            [
              "`RetrieveAndGenerate`",
              "ค้นหา แล้วให้โมเดลเขียนคำตอบพร้อม citation ให้ในครั้งเดียว"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "รายละเอียดเพิ่มเติมที่ developer ควรรู้เมื่อใช้ Knowledge Base:"
        },
        {
          "type": "bulletList",
          "items": [
            "มี Knowledge Base 2 แบบ: **managed** (Bedrock ดูแล infra) และ **customer-managed** (เราเลือก vector store เอง เช่น OpenSearch Serverless, Aurora)",
            "ผลลัพธ์ของ `RetrieveAndGenerate` มี **citation** ชี้กลับไปยังแหล่งข้อมูล",
            "ต้องการ private connectivity ให้ใช้ interface endpoint `bedrock-agent-runtime`"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "นอกขอบเขต",
          "body": "การเลือก embedding model, ขนาด chunk และกลยุทธ์ retrieval เป็นการออกแบบ RAG ซึ่ง DVA-C03 ไม่ออกสอบ"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ถ้าโจทย์ต้องการ chunk ดิบไปประมวลผลต่อ ใช้ `Retrieve` ถ้าอยากได้คำตอบสำเร็จรูปพร้อม citation ใช้ `RetrieveAndGenerate`"
        }
      ]
    },
    {
      "id": "genai-agentcore",
      "no": "09",
      "title": "Amazon Bedrock AgentCore: รัน agent บน AWS",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Agent** คือโปรแกรมที่ให้โมเดลตัดสินใจเองว่าจะเรียก tool อะไรต่อ **Amazon Bedrock AgentCore** คือชุดบริการ managed สำหรับรัน เชื่อมต่อ และดูแล agent โดยไม่ต้องจัดการเซิร์ฟเวอร์ และใช้กับ framework และโมเดลอะไรก็ได้"
        },
        {
          "type": "comparison",
          "headers": [
            "บริการ",
            "หน้าที่"
          ],
          "rows": [
            [
              "**Runtime**",
              "โฮสต์ agent แบบ serverless แต่ละ session แยกกัน"
            ],
            [
              "**Memory**",
              "จำบทสนทนา (short-term) และข้อเท็จจริง/ความชอบข้าม session (long-term)"
            ],
            [
              "**Gateway**",
              "แปลง API, Lambda และบริการที่มีอยู่เป็น tool แบบ MCP ให้ agent เรียก"
            ],
            [
              "**Identity**",
              "จัดการตัวตนของ agent และ token ที่เรียก tool แทนผู้ใช้"
            ],
            [
              "**Observability**",
              "trace, metric, log ผ่าน OpenTelemetry เก็บใน CloudWatch"
            ],
            [
              "Code Interpreter / Browser",
              "sandbox ให้ agent รันโค้ดหรือใช้เว็บเบราว์เซอร์"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Runtime และ session isolation"
        },
        {
          "type": "bulletList",
          "items": [
            "ทุก session ได้ **microVM ของตัวเอง** (เครื่องเสมือนขนาดเล็กที่แยกขาดจากกัน: CPU, memory, filesystem แยกกัน)",
            "จบ session แล้ว microVM ถูกทำลายและล้างหน่วยความจำ ไม่มีข้อมูลข้ามผู้ใช้",
            "ฝั่งเราต้องส่ง **`runtimeSessionId` ที่ไม่ซ้ำ** ต่อผู้ใช้/บทสนทนา และเก็บความสัมพันธ์ user ↔ session ใน backend",
            "session อยู่ได้สูงสุดประมาณ 8 ชั่วโมง และหยุดเองถ้าไม่มีการใช้งาน 15 นาที (ค่าเริ่มต้น ปรับได้)",
            "ข้อมูลที่ต้องอยู่นานกว่า session เก็บใน **AgentCore Memory** ไม่ใช่ในเครื่องของ session"
          ]
        },
        {
          "type": "heading",
          "text": "Gateway"
        },
        {
          "type": "bulletList",
          "items": [
            "รวม Lambda, OpenAPI/Smithy API และ MCP server (MCP = Model Context Protocol มาตรฐานให้ agent เรียก tool) หลายตัวไว้ที่ **endpoint เดียว**",
            "มี **semantic search** ให้ agent ค้นหา tool ที่เหมาะกับงาน เมื่อมี tool เป็นร้อย",
            "ตรวจสิทธิ์ขาเข้า (inbound) ด้วย **JWT** หรือ **IAM** และจัดการ credential ขาออก (outbound) ต่อแต่ละ target ให้"
          ]
        },
        {
          "type": "heading",
          "text": "Observability"
        },
        {
          "type": "paragraph",
          "text": "AgentCore ส่ง metric (จำนวน session, latency, token, error) ไป **CloudWatch** และ trace แบบ OpenTelemetry ใช้ดูทีละขั้นว่า agent ทำอะไร API ที่เรียกถูกบันทึกใน **CloudTrail**"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Workflow หรือ agent ดี",
          "body": "ถ้าขั้นตอนรู้ล่วงหน้าและตายตัว (เช่น ประมวลผลออเดอร์) ใช้ **Step Functions** ถ้าต้องให้โมเดลเลือกขั้นตอนเองจากเป้าหมายภาษาธรรมชาติ ใช้ agent บน AgentCore สองอย่างเรียกหากันได้"
        }
      ]
    },
    {
      "id": "genai-agent-security",
      "no": "10",
      "title": "รักษาความปลอดภัยของ agent",
      "blocks": [
        {
          "type": "heading",
          "text": "ปัญหา: agent ใช้ IAM role เดียวให้ทุกคน"
        },
        {
          "type": "paragraph",
          "text": "ถ้า agent เรียก tool ด้วย IAM role เดียว ทุกผู้ใช้จะมีสิทธิ์เท่ากัน"
        },
        {
          "type": "bulletList",
          "items": [
            "IAM บอกไม่ได้ว่า \"เห็นเฉพาะแถวของผู้ใช้ที่ login\"",
            "ผลคือผู้ใช้ A อาจได้ข้อมูลของผู้ใช้ B",
            "ทางแก้: **ส่งตัวตนของผู้ใช้ไปกับทุก tool call** แล้วจำกัด query ด้วยตัวตนนั้น"
          ]
        },
        {
          "type": "heading",
          "text": "AgentCore Identity"
        },
        {
          "type": "bulletList",
          "items": [
            "ขาเข้า: ผู้ใช้ส่ง **JWT** (JSON Web Token = โทเคนที่ลงลายเซ็นเพื่อยืนยันตัวตน) จาก IdP (Identity Provider = ระบบล็อกอิน เช่น Cognito, Okta) ให้ runtime ตรวจ",
            "ขาออก: ใช้ **credential provider** (OAuth 2.0, API key) เรียก API ภายนอก **แทนผู้ใช้** โดยไม่ฝัง secret ในโค้ด",
            "token เก็บใน **token vault** ที่ AgentCore ดูแล เข้ารหัสด้วย KMS",
            "รองรับทั้งแบบ machine-to-machine (client credentials) และแบบที่ผู้ใช้กดยินยอม (authorization code)"
          ]
        },
        {
          "type": "heading",
          "text": "อย่าเชื่อ ID ที่โมเดลส่งมา"
        },
        {
          "type": "code",
          "text": "# ไม่ปลอดภัย: user_id มาจากโมเดล ซึ่ง prompt injection แก้ได้\ndef get_orders(event, ctx):\n    uid = event[\"user_id\"]\n    return query(owner=uid)\n\n# ปลอดภัย: user_id มาจาก token ที่ตรวจแล้ว\ndef get_orders(event, ctx):\n    uid = user_id_from_verified_jwt(ctx)\n    return query(owner=uid)",
          "lang": "python"
        },
        {
          "type": "paragraph",
          "text": "โมเดลเป็นตัวสร้าง argument ของ tool ถ้าเชื่อ ID ที่โมเดลส่งมา ผู้โจมตีก็หลอกให้ดูข้อมูลคนอื่นได้ โค้ดตัวอย่างข้างบนแสดงแนวทางที่ถูก และมีเหตุผลดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "prompt หรือเอกสารที่ถูกวางยาสามารถทำให้โมเดลส่ง ID ของคนอื่นมาได้",
            "การเขียนใน system prompt ว่า \"ใช้เฉพาะ user id ของผู้ใช้\" **ไม่ใช่ access control**",
            "ถ้าส่งตัวตนผ่าน header `X-Amzn-Bedrock-AgentCore-Runtime-User-Id` ค่านั้นไม่ได้ถูกตรวจกับ IdP ใน production ควรใช้เส้นทาง **JWT** ที่ตรวจ issuer, signature และวันหมดอายุ"
          ]
        },
        {
          "type": "heading",
          "text": "ตรวจ input ก่อนส่งให้ agent"
        },
        {
          "type": "bulletList",
          "items": [
            "บังคับว่า `prompt` ต้องเป็น **string** ด้วย schema (เช่น Pydantic) ผู้เรียกอาจส่ง list หรือ object ปนมา",
            "ตัด block ชนิด **`toolUse`** ออกจากข้อความที่ผู้ใช้ส่งมา มิฉะนั้น framework อาจรัน tool ทันที โดยข้ามการคิดของโมเดลและ guardrail"
          ]
        },
        {
          "type": "heading",
          "text": "ชั้นป้องกันอื่นๆ"
        },
        {
          "type": "bulletList",
          "items": [
            "ให้ execution role ของ runtime มีสิทธิ์น้อยที่สุด และชี้ ARN ให้เจาะจง",
            "ตั้ง trust policy ด้วย `aws:SourceArn` และ `aws:SourceAccount` กัน confused deputy",
            "วาง **Gateway** หน้า runtime เพื่อบังคับ policy และ guardrail ได้ แต่ต้องกันไม่ให้เรียก runtime ตรงๆ ข้าม gateway",
            "ใช้ PrivateLink (`bedrock-agentcore`) เพื่อไม่ให้ traffic ออก internet"
          ]
        },
        {
          "type": "heading",
          "text": "Human-in-the-loop"
        },
        {
          "type": "paragraph",
          "text": "การกระทำเสี่ยง เช่น คืนเงินหรือลบข้อมูล ควรให้คนอนุมัติก่อน รูปแบบที่ใช้กันมีดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "agent **หยุด** และส่ง tool call ที่รออยู่กลับไปยังแอป",
            "แอปแสดงการกระทำที่แน่นอนให้คนดู แล้วส่ง Approve หรือ Reject กลับ",
            "tool แบบอ่านอย่างเดียวยังทำงานอัตโนมัติได้",
            "ขั้นตอนอนุมัติต้องอยู่ใน **โค้ดของ agent/แอป** ไม่ใช่แค่เขียนใน prompt เพราะ prompt บังคับไม่ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ตัวตนผู้ใช้ต้องมาจาก **token ที่ตรวจแล้ว** ไม่ใช่จากโมเดล · session แยกกันด้วย microVM + session ID ไม่ซ้ำ · การกระทำเสี่ยงต้องมี approval gate ในโค้ด"
        }
      ]
    },
    {
      "id": "genai-dev-tools",
      "no": "11",
      "title": "Amazon Quick และเครื่องมือ AI ช่วยพัฒนา",
      "blocks": [
        {
          "type": "paragraph",
          "text": "รายการ in-scope ของ DVA-C03 มี **Amazon Quick** และ **Kiro** ด้วย Kiro กับ Amazon Q Developer อธิบายละเอียดไว้ในบท **AI-Assisted Development with Kiro** ที่นี่เก็บเฉพาะ Amazon Quick"
        },
        {
          "type": "subCard",
          "title": "Amazon Quick",
          "desc": "บริการ AI สำหรับงานธุรกิจ คุยด้วยภาษาธรรมชาติเพื่อวิเคราะห์ข้อมูล ทำ automation ค้นคว้า และสร้างเว็บแอป พัฒนามาจาก Amazon QuickSight (Quick Sight ยังอยู่เป็นฟีเจอร์ภายใน Quick)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "จำง่าย ๆ: **Bedrock** = เรียกโมเดลจากแอปของเรา / **Kiro** = AI ช่วยเขียนโค้ด / **Amazon Quick** = AI สำหรับงานข้อมูลและธุรกิจ ถ้าโจทย์ให้ \"วางแผนเป็น requirements → design → tasks ก่อนสร้างโค้ด\" คือ spec-driven ใน Kiro"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "Amazon Bedrock ใช้ prompt และ output ของลูกค้าไปเทรน base model หรือแชร์ให้ผู้ให้บริการโมเดลหรือไม่?",
      "options": [
        "ใช้เทรนอัตโนมัติทุกครั้ง เพื่อให้โมเดลดีขึ้น",
        "ไม่ใช้เทรน base model และไม่แชร์ให้ผู้ให้บริการโมเดล",
        "ใช้เทรนเฉพาะเมื่อเปิดตัวเลือก data sharing ใน console",
        "ไม่ใช้เทรน แต่แชร์ให้ผู้ให้บริการโมเดลดูได้"
      ],
      "answerIndex": 1,
      "explanation": "Bedrock ไม่ใช้ input/output ของลูกค้าเพื่อเทรน base model และไม่แชร์ให้ model provider เพราะโมเดลรันใน deployment account ของ AWS ที่ provider เข้าไม่ได้ จึงไม่มี option ให้เปิดแชร์"
    },
    {
      "q": "API ใดของ Bedrock ใช้รูปแบบ request เดียวกันได้กับทุกโมเดลที่รองรับ messages?",
      "options": [
        "InvokeModel",
        "ApplyGuardrail",
        "Converse",
        "Retrieve"
      ],
      "answerIndex": 2,
      "explanation": "**Converse** ให้ interface เดียวกันทุกโมเดล จึงสลับโมเดลได้โดยไม่แก้ body ส่วน `InvokeModel` ต้องเขียน body ตามรูปแบบเฉพาะของแต่ละโมเดล · `ApplyGuardrail` ตรวจข้อความอย่างเดียว · `Retrieve` เป็น API ของ Knowledge Bases"
    },
    {
      "q": "ต้องการให้ผู้ใช้เห็นคำตอบทยอยขึ้นทีละส่วนขณะโมเดลกำลังเขียน และใช้ API แบบ Converse ควรเรียก operation ใด?",
      "options": [
        "ApplyGuardrail",
        "InvokeModel",
        "RetrieveAndGenerate",
        "ConverseStream"
      ],
      "answerIndex": 3,
      "explanation": "**ConverseStream** ส่งคำตอบกลับเป็นชิ้นๆ เหมาะกับ chat · `InvokeModel` ไม่ stream และใช้ body เฉพาะโมเดล (ถ้าต้อง stream ต้องใช้ `InvokeModelWithResponseStream`) · `ApplyGuardrail` ไม่เรียกโมเดล · `RetrieveAndGenerate` เป็นของ Knowledge Bases"
    },
    {
      "q": "service endpoint ใดที่ใช้เรียก Converse และ InvokeModel เพื่อให้โมเดลสร้างคำตอบ?",
      "options": [
        "bedrock-runtime",
        "bedrock",
        "bedrock-agent",
        "bedrock-agent-runtime"
      ],
      "answerIndex": 0,
      "explanation": "การเรียกโมเดลใช้ endpoint **`bedrock-runtime`** · `bedrock` เป็น control plane สำหรับจัดการ resource · `bedrock-agent` ใช้สร้าง/ตั้งค่า Agents และ Knowledge Bases · `bedrock-agent-runtime` ใช้เรียก Agents และ query Knowledge Bases"
    },
    {
      "q": "policy ของ Guardrails ตัวใดที่ออกแบบมาเพื่อตรวจ jailbreak และ prompt injection?",
      "options": [
        "Word filters",
        "Prompt attack filter",
        "Denied topics",
        "Sensitive information filters"
      ],
      "answerIndex": 1,
      "explanation": "**Prompt attack** (อยู่ในกลุ่ม content filters) ตรวจ jailbreak และ prompt injection ที่ฝั่ง input · Word filters จับคำแบบตรงตัว · Denied topics ห้ามหัวข้อ · Sensitive information filters จัดการ PII"
    },
    {
      "q": "เมื่อตั้ง sensitive information filter ให้ mask ชื่อ ผู้ใช้จะเห็นข้อความหน้าตาอย่างไร?",
      "options": [
        "ทั้งข้อความถูกลบและเหลือช่องว่าง",
        "ชื่อถูกเข้ารหัสด้วย KMS แล้วแสดงเป็นตัวอักษรสุ่ม",
        "ชื่อถูกแทนด้วย placeholder เช่น {NAME}",
        "ชื่อถูกตัดเหลือแค่ตัวอักษรแรก"
      ],
      "answerIndex": 2,
      "explanation": "การ mask (action `ANONYMIZE`) แทนค่าด้วยชื่อประเภทข้อมูล เช่น `{NAME}` หรือ `{EMAIL}` แล้วข้อความที่เหลือยังใช้ได้ · action `BLOCK` เท่านั้นที่บล็อกทั้งข้อความ · guardrail ไม่ได้ใช้ KMS กับตัวข้อความ"
    },
    {
      "q": "เมื่อ guardrail บล็อกหรือ mask เนื้อหา ฟิลด์ stopReason ของ Converse มีค่าอะไร?",
      "options": [
        "end_turn",
        "max_tokens",
        "tool_use",
        "guardrail_intervened"
      ],
      "answerIndex": 3,
      "explanation": "ค่าคือ **`guardrail_intervened`** ทั้งกรณี block และ mask และ API ยังตอบ HTTP 200 ปกติ ไม่มี exception · `end_turn` คือโมเดลตอบจบตามปกติ · `max_tokens` คือถึงเพดาน token · `tool_use` คือโมเดลขอเรียก tool · ต้องดู trace ถึงจะแยกได้ว่า block หรือ mask"
    },
    {
      "q": "API ApplyGuardrail ทำอะไร?",
      "options": [
        "ตรวจข้อความตาม guardrail โดยไม่ต้องเรียกโมเดล",
        "สร้างคำตอบใหม่จากโมเดลแล้วตรวจให้เอง",
        "สร้าง guardrail version ใหม่",
        "ปรับ prompt ให้ปลอดภัยแล้วส่งให้โมเดล"
      ],
      "answerIndex": 0,
      "explanation": "**ApplyGuardrail** ตรวจข้อความใดๆ ด้วย guardrail โดยไม่เรียก foundation model ระบุ `source` เป็น `INPUT` หรือ `OUTPUT` · การสร้าง version ใช้ `CreateGuardrailVersion` · มันไม่ได้เขียน prompt ใหม่ให้และไม่ได้เรียกโมเดล"
    },
    {
      "q": "Model invocation logging ของ Bedrock มีค่าเริ่มต้นเป็นอย่างไร?",
      "options": [
        "เปิดอยู่ และส่ง log ไป CloudWatch Logs ให้อัตโนมัติ",
        "ปิดอยู่ ต้องเปิดเองต่อ account และต่อ Region",
        "เปิดอยู่ แต่เก็บเฉพาะ metadata ไม่เก็บ prompt",
        "เปิดเฉพาะเมื่อใช้ guardrail"
      ],
      "answerIndex": 1,
      "explanation": "Model invocation logging **ปิดเป็นค่าเริ่มต้น** ต้องตั้งค่าเองและเลือกปลายทางเป็น CloudWatch Logs และ/หรือ S3 (ต้องอยู่ account และ Region เดียวกัน) · เมื่อเปิดจะเก็บ prompt/response เต็ม ไม่ใช่แค่ metadata"
    },
    {
      "q": "บริการใดบันทึกว่า \"ใครเรียก Bedrock API ใด เมื่อไร\" แต่ไม่เก็บเนื้อหา prompt?",
      "options": [
        "Model invocation logging",
        "AWS X-Ray",
        "AWS CloudTrail",
        "Amazon Inspector"
      ],
      "answerIndex": 2,
      "explanation": "**CloudTrail** เก็บ metadata ของการเรียก API (ผู้เรียก เวลา) ไม่มีเนื้อหา prompt · Model invocation logging เก็บ prompt/response เต็ม · X-Ray ใช้ trace request ในแอป · Inspector สแกนช่องโหว่"
    },
    {
      "q": "วิธีเรียก Bedrock จาก VPC โดยไม่ต้องผ่าน internet gateway หรือ NAT คืออะไร?",
      "options": [
        "Gateway VPC endpoint",
        "Egress-only internet gateway",
        "VPC peering ไปยัง VPC ของ Bedrock",
        "Interface VPC endpoint (AWS PrivateLink) ของ bedrock-runtime"
      ],
      "answerIndex": 3,
      "explanation": "Bedrock ใช้ **interface VPC endpoint** ผ่าน PrivateLink (เช่น `com.amazonaws.REGION.bedrock-runtime`) · gateway endpoint มีเฉพาะ S3 และ DynamoDB · egress-only internet gateway ยังออก internet (และใช้กับ IPv6) · ไม่มี VPC peering ให้ VPC ของ Bedrock"
    },
    {
      "q": "ใน AgentCore Runtime แต่ละ session ของผู้ใช้ถูกแยกจากกันอย่างไร?",
      "options": [
        "แต่ละ session รันใน microVM ของตัวเอง และถูกทำลายเมื่อจบ session",
        "ทุก session แชร์ container เดียวกันแต่แยก thread",
        "แยกด้วย IAM role คนละตัวต่อ session",
        "แยกด้วย security group คนละตัวต่อ session"
      ],
      "answerIndex": 0,
      "explanation": "แต่ละ session ได้ **microVM** แยก (CPU, memory, filesystem) เมื่อจบ session microVM ถูกทำลายและล้างหน่วยความจำ · ไม่ได้แยกด้วย role หรือ security group และไม่ได้แชร์ container"
    },
    {
      "q": "AgentCore Gateway ช่วยอะไร?",
      "options": [
        "เก็บความจำของ agent ข้าม session",
        "แปลง API, Lambda และบริการที่มีอยู่ให้เป็น tool แบบ MCP ที่ agent เรียกผ่าน endpoint เดียว",
        "รันโค้ด Python ใน sandbox ให้ agent",
        "ตรวจ PII ใน prompt ของผู้ใช้"
      ],
      "answerIndex": 1,
      "explanation": "**Gateway** แปลง API/Lambda เป็น tool (MCP) พร้อมจัดการ auth ขาเข้าและขาออก · การจำข้าม session เป็นของ **Memory** · การรันโค้ดเป็นของ **Code Interpreter** · การตรวจ PII เป็นของ Guardrails"
    },
    {
      "q": "Knowledge Bases API ตัวใดคืน chunk ของข้อมูลที่เกี่ยวข้องที่สุดให้แอปนำไปใช้เอง โดยไม่ให้โมเดลเขียนคำตอบ?",
      "options": [
        "RetrieveAndGenerate",
        "ApplyGuardrail",
        "Retrieve",
        "InvokeAgent"
      ],
      "answerIndex": 2,
      "explanation": "**Retrieve** คืน chunk ที่เกี่ยวข้อง · `RetrieveAndGenerate` ต่อด้วยการให้โมเดลเขียนคำตอบพร้อม citation · `ApplyGuardrail` ตรวจข้อความ · `InvokeAgent` เรียก Agent"
    },
    {
      "q": "spec ของ Kiro ประกอบด้วยไฟล์ใดบ้างในการวางแผนก่อนสร้างโค้ด?",
      "options": [
        "main.tf, variables.tf และ outputs.tf",
        "template.yaml, samconfig.toml และ buildspec.yml",
        "Dockerfile, compose.yaml และ README.md",
        "requirements.md, design.md และ tasks.md"
      ],
      "answerIndex": 3,
      "explanation": "spec ของ Kiro มี **requirements.md** (user story/เกณฑ์ยอมรับ), **design.md** (สถาปัตยกรรม) และ **tasks.md** (งานย่อย) ส่วนชุดไฟล์อื่นเป็นของ Terraform, SAM/CodeBuild และ Docker"
    }
  ],
  "midQuestions": [
    {
      "q": "ฟังก์ชัน Lambda ต้องเรียกโมเดลบน Bedrock และทีมไม่อยากให้มี access key ในโค้ดหรือ environment variable ควรให้สิทธิ์อย่างไร?",
      "options": [
        "สร้าง IAM user พร้อม access key แล้วเก็บใน environment variable แบบเข้ารหัส",
        "ให้ execution role ของ Lambda มี bedrock:InvokeModel เฉพาะ ARN ของโมเดลที่อนุมัติ",
        "ใช้ access key ของ root account เก็บใน Secrets Manager แล้วให้ Lambda อ่าน",
        "ตั้ง bucket policy ให้ Lambda เรียก Bedrock ได้"
      ],
      "answerIndex": 1,
      "explanation": "ใช้ **execution role** ที่ให้ `bedrock:InvokeModel` บน ARN ของโมเดลที่อนุมัติ ได้ credential ชั่วคราวและ least privilege · IAM user key และ root key เป็น long-term credential ที่ไม่ควรมี · bucket policy เป็นของ S3 ไม่เกี่ยวกับการเรียก Bedrock"
    },
    {
      "q": "ทีมต้องการให้แอปเปลี่ยนโมเดลได้โดยแก้แค่ค่า modelId โดยไม่ต้องเขียน JSON body ใหม่ให้เข้ากับโมเดลแต่ละตัว ควรใช้ API ใด?",
      "options": [
        "InvokeModel พร้อมสร้าง body ตามรูปแบบของโมเดลแต่ละตัว",
        "InvokeModelWithResponseStream",
        "Converse",
        "ApplyGuardrail"
      ],
      "answerIndex": 2,
      "explanation": "**Converse** ใช้ request format เดียวกันทุกโมเดล · `InvokeModel` และ `InvokeModelWithResponseStream` ต้องใช้ body เฉพาะโมเดล · `ApplyGuardrail` ไม่เรียกโมเดลสร้างคำตอบ"
    },
    {
      "q": "แอปเปลี่ยนจาก Converse เป็น ConverseStream แล้วได้ AccessDeniedException ทั้งที่ role มี bedrock:InvokeModel บน ARN ของโมเดลนั้น ควรแก้อย่างไรโดยให้สิทธิ์น้อยที่สุด?",
      "options": [
        "เปลี่ยน Action เป็น bedrock:* และ Resource เป็น *",
        "เพิ่ม aws-marketplace:Subscribe ให้ role",
        "เปลี่ยนกลับไปใช้ Converse แล้วจำลอง streaming เอง",
        "เพิ่ม bedrock:InvokeModelWithResponseStream บน ARN เดิม"
      ],
      "answerIndex": 3,
      "explanation": "`ConverseStream` ต้องใช้ action **`bedrock:InvokeModelWithResponseStream`** เพิ่มบน ARN เดิมก็พอ · `bedrock:*` บน `*` กว้างเกินไป · Marketplace permission ไม่เกี่ยวกับการ stream · การจำลอง streaming เองไม่จำเป็น"
    },
    {
      "q": "แอปสรุปบทสนทนาลูกค้า ต้องการซ่อนอีเมลในคำตอบแต่ยังแสดงสรุปให้ผู้ใช้ ควรตั้ง sensitive information filter ให้ทำอย่างไรกับ EMAIL?",
      "options": [
        "ตั้ง action เป็น ANONYMIZE (mask)",
        "ตั้ง action เป็น BLOCK",
        "ตั้ง action เป็น NONE",
        "สร้าง denied topic ชื่อ email"
      ],
      "answerIndex": 0,
      "explanation": "**ANONYMIZE** แทนอีเมลด้วย `{EMAIL}` และยังส่งสรุปได้ · `BLOCK` บล็อกทั้งข้อความ ผู้ใช้จะไม่ได้สรุป · `NONE` แค่ตรวจและรายงาน อีเมลยังโผล่ในคำตอบ · denied topic ใช้ห้ามหัวข้อ ไม่ใช่จับรูปแบบ PII"
    },
    {
      "q": "ธนาคารต้องการให้ผู้ช่วยแชทไม่พูดถึงชื่อบริษัทคู่แข่งสามราย ซึ่งรู้ชื่อที่แน่นอนแล้ว policy ใดของ Guardrails เหมาะที่สุด?",
      "options": [
        "Contextual grounding check",
        "Word filters ใส่ชื่อบริษัทแบบตรงตัว",
        "Prompt attack filter",
        "Content filter หมวด Misconduct ระดับ High"
      ],
      "answerIndex": 1,
      "explanation": "คำที่รู้แน่นอนใช้ **Word filters** (exact match) · contextual grounding ตรวจการอิงต้นทาง · prompt attack ตรวจ jailbreak/injection · content filter หมวด Misconduct กรองเนื้อหาเกี่ยวกับกิจกรรมผิดกฎหมาย ไม่ใช่ชื่อบริษัทเฉพาะ"
    },
    {
      "q": "โค้ดได้ stopReason เป็น guardrail_intervened แล้วต้องการรู้ว่าเนื้อหาถูก mask หรือถูก block ควรทำอย่างไร?",
      "options": [
        "ดู HTTP status code ว่าเป็น 200 หรือ 4xx",
        "ดู header ของ response ว่ามี x-amzn-guardrail-action หรือไม่",
        "เปิด trace ใน guardrailConfig แล้วอ่าน action ว่าเป็น ANONYMIZED หรือ BLOCKED",
        "ดู log ใน CloudTrail ของ API call นั้น"
      ],
      "answerIndex": 2,
      "explanation": "ต้องเปิด **trace** แล้วอ่าน action (`ANONYMIZED` หรือ `BLOCKED`) · HTTP status เป็น 200 ทั้งสองกรณี · ไม่มี header ชื่อนั้น · CloudTrail เก็บ metadata ของ API ไม่ใช่ผลของ guardrail"
    },
    {
      "q": "ระบบ RAG ต้องตรวจข้อความที่ผู้ใช้พิมพ์ว่าเป็น prompt injection หรือไม่ ก่อนจะเริ่ม retrieval และก่อนเรียกโมเดล ควรใช้อะไร?",
      "options": [
        "Converse พร้อม guardrailConfig",
        "RetrieveAndGenerate พร้อม guardrailConfig",
        "InvokeModel แล้วดูผลลัพธ์",
        "ApplyGuardrail ด้วย source เป็น INPUT"
      ],
      "answerIndex": 3,
      "explanation": "**ApplyGuardrail** ตรวจข้อความได้เลยโดยไม่เรียกโมเดล และวางไว้ก่อน retrieval ได้ · Converse/InvokeModel เรียกโมเดลไปแล้ว (เสียค่าใช้จ่ายและเวลา) · RetrieveAndGenerate ทำ retrieval และ generate ไปแล้วเช่นกัน"
    },
    {
      "q": "Lambda ใน private subnet ไม่มี NAT gateway ต้องเรียก Bedrock ผ่านเครือข่ายภายใน AWS และไม่อยากแก้โค้ด ควรทำอย่างไร?",
      "options": [
        "สร้าง interface VPC endpoint ของ bedrock-runtime และเปิด Private DNS",
        "สร้าง gateway VPC endpoint สำหรับ Bedrock",
        "ตั้ง NAT gateway และเปิด security group ขาออก 443",
        "สร้าง VPN ไปยังบริการ Bedrock"
      ],
      "answerIndex": 0,
      "explanation": "ใช้ **interface endpoint** `bedrock-runtime` พร้อม **Private DNS** โค้ดเดิมใช้ต่อได้ · Bedrock ไม่มี gateway endpoint · NAT ออก internet ซึ่งไม่ใช่ที่ต้องการ · ไม่มี VPN ไปยังบริการ Bedrock"
    },
    {
      "q": "ทีม security พบว่า log group ที่รับ model invocation log มี PII ต้นฉบับ ทั้งที่ guardrail mask ให้ผู้ใช้แล้ว ควรลดความเสี่ยงอย่างไร?",
      "options": [
        "ตั้ง guardrail strength เป็น high",
        "สร้าง CloudWatch Logs data protection policy บน log group",
        "เข้ารหัส log group ด้วย KMS เท่านั้น",
        "ลบ log ทุกวันด้วย Lambda"
      ],
      "answerIndex": 1,
      "explanation": "**data protection policy** ตรวจและ mask ข้อมูลอ่อนไหวตอน ingest (เห็นค่าจริงได้เฉพาะ `logs:Unmask`) · guardrail ไม่แก้ log (log เก็บข้อความต้นฉบับ) · KMS เข้ารหัสแต่ผู้ถอดรหัสได้ยังเห็นข้อความจริง · การลบทุกวันก็ยังมี PII ใน log ระหว่างวัน"
    },
    {
      "q": "บริษัทต้องพิสูจน์ย้อนหลังว่าผู้ใช้คนใดถามอะไรและโมเดลตอบอะไร และต้องเก็บแบบแก้ไขไม่ได้ ควรเลือกอะไร?",
      "options": [
        "CloudTrail event log ของ Bedrock",
        "CloudWatch metrics ของ AWS/Bedrock",
        "เปิด model invocation logging ไป S3 พร้อม KMS และ Object Lock",
        "AWS Config rule"
      ],
      "answerIndex": 2,
      "explanation": "**Model invocation logging** เก็บ prompt/response เต็ม และ S3 + Object Lock ทำให้แก้ไม่ได้ · CloudTrail ไม่มีเนื้อหา prompt · metrics เป็นตัวเลขภาพรวม · Config ตรวจการตั้งค่า resource"
    },
    {
      "q": "องค์กรต้องการห้ามทุก account เรียกโมเดลตัวหนึ่ง แม้ใครจะเคยเปิดใช้ไปแล้ว ควรใช้วิธีใด?",
      "options": [
        "Deny aws-marketplace:Subscribe เพียงอย่างเดียว",
        "ลบ model agreement ในแต่ละ account",
        "ปิด model invocation logging",
        "SCP ที่ Deny invoke actions บน ARN ของโมเดลนั้น"
      ],
      "answerIndex": 3,
      "explanation": "**SCP Deny** บน InvokeModel (และ stream) ของ ARN โมเดลนั้นบล็อกได้ทุก account · deny Subscribe อย่างเดียวไม่พอเพราะ Bedrock subscribe ให้เองตอนเรียก · การลบ agreement จะถูกสร้างใหม่เมื่อเรียกอีก · การปิด logging ไม่เกี่ยวกับสิทธิ์"
    },
    {
      "q": "agent บน AgentCore มี tool ที่รับ user_id จากอาร์กิวเมนต์ที่โมเดลสร้าง แล้วดึงออเดอร์ของ user_id นั้น ผู้ใช้อาจหลอกให้โมเดลส่ง ID ของคนอื่น ควรแก้อย่างไร?",
      "options": [
        "ดึง user ID จาก JWT ที่ตรวจแล้วของผู้ใช้ที่ login และจำกัด query ด้วย ID นั้น",
        "เขียนใน system prompt ว่าให้ใช้เฉพาะ ID ของผู้ใช้ปัจจุบัน",
        "เพิ่ม denied topic ห้ามพูดถึงผู้ใช้อื่น",
        "ให้ Lambda ของ tool ใช้ IAM role ที่มีสิทธิ์น้อยลง"
      ],
      "answerIndex": 0,
      "explanation": "ตัวตนต้องมาจาก **token ที่ตรวจแล้ว** ไม่ใช่จากโมเดล · คำสั่งใน prompt ไม่ใช่ access control · denied topic ไม่ผูกกับสิทธิ์ข้อมูล · IAM role ของ Lambda เป็นของ tool ทั้งหมด แยกผู้ใช้ไม่ได้"
    },
    {
      "q": "agent มี tool คืนเงิน ทีมต้องการให้คนอนุมัติทุกครั้งก่อนเงินออก ส่วน tool ดูข้อมูลทำงานอัตโนมัติได้ ควรออกแบบอย่างไร?",
      "options": [
        "บอกใน system prompt ให้ถามผู้ใช้ก่อนคืนเงินทุกครั้ง",
        "ให้ agent หยุดและส่ง tool call ที่รออยู่กลับไปให้แอปแสดงต่อคน แล้วรันต่อหลังกด Approve",
        "ตั้ง guardrail denied topic เรื่องการคืนเงิน",
        "ตั้ง timeout ของ Lambda ให้สั้นลง"
      ],
      "answerIndex": 1,
      "explanation": "ต้องมี **approval gate ในโค้ด agent/แอป** pause tool call ที่เสี่ยง แสดงให้คนดูแล้วค่อยรันหลัง Approve · prompt บังคับไม่ได้ · denied topic จะห้ามคุยเรื่องคืนเงินเลย · timeout ไม่เกี่ยวกับการอนุมัติ"
    },
    {
      "q": "ผู้ให้บริการ SaaS ต้องการให้ลูกค้าแต่ละรายคุยกับ agent แล้วข้อมูลบทสนทนาไม่ปนกัน โดยไม่ต้อง deploy runtime แยกต่อลูกค้า ควรทำอย่างไร?",
      "options": [
        "ใช้ runtimeSessionId เดียวกันทุกคน แล้วแยกข้อมูลด้วย prefix ในหน่วยความจำ",
        "เปิด AgentCore Observability เพื่อกรองข้อมูลปน",
        "ส่ง runtimeSessionId ที่ไม่ซ้ำต่อผู้ใช้/บทสนทนา และให้ backend เก็บความสัมพันธ์ user กับ session",
        "เข้ารหัส prompt ด้วย KMS ก่อนส่งเข้า runtime"
      ],
      "answerIndex": 2,
      "explanation": "แต่ละ `runtimeSessionId` ได้ **microVM แยก** จึงแยกข้อมูลได้ และ backend ต้องดูแลว่าใครใช้ session ไหน · ใช้ ID เดียวกันจะแชร์ environment เดียวกัน · Observability ใช้ดู ไม่ใช่แยกข้อมูล · KMS ไม่ได้แยก session"
    },
    {
      "q": "แอปสรุปเอกสารบางครั้งใส่ข้อเท็จจริงที่ไม่มีในเอกสารต้นทาง ต้องการให้ระบบบล็อกคำตอบเหล่านั้นอัตโนมัติ ควรเปิดอะไรใน guardrail?",
      "options": [
        "Word filters ที่ระบุคำต้องห้ามทั้งหมด",
        "Denied topics สำหรับหัวข้อต้องห้าม",
        "Content filters ระดับ high สำหรับ input",
        "Contextual grounding check พร้อมตั้ง threshold ของ grounding"
      ],
      "answerIndex": 3,
      "explanation": "**Contextual grounding** ให้คะแนนว่าคำตอบอิงจากต้นทางหรือไม่ ต่ำกว่า threshold จะถูกบล็อก (ต้องส่ง grounding source และ query) · word filters/denied topics/content filters ไม่ตรวจการอิงต้นทาง"
    }
  ],
  "examQuestions": [
    {
      "q": "A healthcare startup runs a Lambda function in private subnets that has no NAT gateway and no route to an internet gateway. The function calls Amazon Bedrock with Converse, and patient text must never travel over the public internet. The team wants to keep the existing SDK code unchanged. Which solution meets these requirements with the **LEAST code change**?",
      "options": [
        "Create a gateway VPC endpoint for Bedrock and add it to the subnet route tables.",
        "Create an interface VPC endpoint for `bedrock-runtime` with private DNS enabled.",
        "Add a NAT gateway and restrict outbound traffic with a security group on the function.",
        "Set up an AWS Site-to-Site VPN and send the Bedrock requests through the tunnel."
      ],
      "answerIndex": 1,
      "explanation": "An interface endpoint (AWS PrivateLink) with private DNS makes the default `bedrock-runtime` hostname resolve to private IPs, so no code changes are needed · Gateway endpoints exist only for Amazon S3 and DynamoDB, not Bedrock · A NAT gateway sends traffic out to the internet, which the requirement forbids · A Site-to-Site VPN connects to an on-premises network and does not provide a private path to the Bedrock service"
    },
    {
      "q": "A media company built a chat feature that calls the Bedrock `InvokeModel` API with a request body written specifically for one model. The product team wants to try several models and switch between them by changing only the `modelId`, with the same message format in every call. The application must keep returning complete responses, not streams. Which approach should the developer choose to **avoid writing model-specific request bodies**?",
      "options": [
        "Keep `InvokeModel` and store each model's JSON body template in a configuration file.",
        "Use `InvokeModelWithResponseStream` because its body works with every model.",
        "Switch to the `Converse` API and pass messages in its common format.",
        "Call `ApplyGuardrail` first so that the request is normalized for each model."
      ],
      "answerIndex": 2,
      "explanation": "`Converse` provides one consistent request format for all models that support messages · `InvokeModel` still needs a model-specific body even if the templates are stored in a file, which is the work the team wants to avoid · `InvokeModelWithResponseStream` also needs model-specific bodies and returns a stream · `ApplyGuardrail` only evaluates text and does not normalize requests"
    },
    {
      "q": "A developer uses `Converse` with an IAM role that allows `bedrock:InvokeModel` on a single foundation model ARN. After the team switches the chat feature to `ConverseStream` for faster first-token display, every call fails with `AccessDeniedException`. The security team requires **least privilege** and rejects wildcard actions. What should the developer change?",
      "options": [
        "Replace the action with `bedrock:*` so that every streaming API is covered.",
        "Attach `aws-marketplace:Subscribe` to the role so the model can be re-enabled.",
        "Add `bedrock:ApplyGuardrail` for the same model ARN to the role policy.",
        "Add `bedrock:InvokeModelWithResponseStream` on the same model ARN."
      ],
      "answerIndex": 3,
      "explanation": "`ConverseStream` is authorized by `bedrock:InvokeModelWithResponseStream`, so adding that single action on the same ARN keeps permissions minimal · `bedrock:*` is a wildcard and violates least privilege · Marketplace permissions are only needed for the first activation of a model and do not affect streaming · `ApplyGuardrail` applies to guardrails, not to model streaming, and a model ARN is not a guardrail resource"
    },
    {
      "q": "A bank's support assistant summarizes chat transcripts that sometimes contain credit card numbers. Customers must still receive the summary, but card numbers must never appear in the text shown to them. The team uses a Bedrock guardrail on the `Converse` call. Which configuration meets the requirement while **still returning a usable summary**?",
      "options": [
        "Add a sensitive information filter for card numbers set to `ANONYMIZE`.",
        "Add a denied topic named \"credit cards\" with example phrases from the transcripts.",
        "Add a word filter that lists common card number prefixes for the guardrail to match.",
        "Add a sensitive information filter for card numbers with the action set to `BLOCK`."
      ],
      "answerIndex": 0,
      "explanation": "The `ANONYMIZE` action replaces each detected value with a placeholder such as `{CREDIT_DEBIT_CARD_NUMBER}` and the rest of the summary is still returned · `BLOCK` replaces the whole message with the blocked message, so the customer gets no summary · A denied topic blocks a subject, not a data pattern, and would also stop legitimate discussion · A word filter matches exact words only, so it cannot catch arbitrary card numbers"
    },
    {
      "q": "A developer calls `Converse` with a guardrail configured with `trace` enabled. The response has `stopReason` set to `guardrail_intervened` and the text contains `{NAME}`. The application must decide whether to show the text or to show an error page, and it needs to know if the guardrail **masked or blocked** the content. Where should the code look?",
      "options": [
        "At the `metrics.latencyMs` field, which reports only the guardrail processing time.",
        "Read `ANONYMIZED` or `BLOCKED` from the guardrail `trace` assessment.",
        "At the CloudTrail event for the call, which records the guardrail action that was taken.",
        "At the `usage` token counts, which list how many tokens each guardrail policy consumed."
      ],
      "answerIndex": 1,
      "explanation": "The `stopReason` is the same for both outcomes, so the trace must be read; each entry under `sensitiveInformationPolicy` shows `ANONYMIZED` or `BLOCKED` · Both outcomes return HTTP 200 and no exception · CloudTrail records API metadata, not guardrail results · `usage` counts model tokens and does not say what the guardrail did"
    },
    {
      "q": "A company enabled Bedrock model invocation logging to a CloudWatch Logs log group. A guardrail masks Social Security numbers in answers shown to users, but an audit finds the raw numbers in the log group. The log events must show masked values to everyone except a small security team, and the application **must not be modified**. What should the developer do?",
      "options": [
        "Encrypt the log group with a customer managed KMS key and restrict `kms:Decrypt` to the security team.",
        "Raise the guardrail filter strength to HIGH so that the numbers are removed before logging.",
        "Create a CloudWatch Logs data protection policy on the log group that masks Social Security numbers.",
        "Turn on S3 Object Lock for the bucket that receives the large log payloads."
      ],
      "answerIndex": 2,
      "explanation": "A data protection policy masks matching data when it is ingested, and only principals with `logs:Unmask` see the original values · A KMS key hides data from principals without decrypt rights, but anyone who can read the log group sees plaintext, so it does not mask for everyone else · Guardrail strength does not change the log, which keeps the original request regardless of intervention · Object Lock prevents deletion; it does not mask content"
    },
    {
      "q": "A multi-account organization wants to stop every developer from calling one specific third-party model in Bedrock, while other models stay available. Some accounts have already used the model, so access is already active there. The security team wants one control that **works in all accounts at once**. Which action should they take?",
      "options": [
        "Deny `aws-marketplace:Subscribe` for the model's product ID in an SCP.",
        "Call `DeleteFoundationModelAgreement` for the model in each account once.",
        "Add a VPC endpoint policy that omits the model from the allowed resources.",
        "Attach an SCP that denies invoke actions on that model's ARN."
      ],
      "answerIndex": 3,
      "explanation": "An SCP with an explicit deny on the invoke actions for that model ARN applies to every account in the organization, including those that already have access · Denying only `Subscribe` does not block usage in accounts already enabled, and Bedrock tries to subscribe automatically on first call · Deleting the agreement is recreated by the next invocation and is per-account work · An endpoint policy only affects traffic through that endpoint, so calls from other paths still work"
    },
    {
      "q": "A retailer hosts an agent on Amazon Bedrock AgentCore. A tool Lambda function receives `user_id` as an argument produced by the model and returns that user's orders. A security review shows that a prompt-injection attack could make the model pass another customer's ID. The fix must enforce **per-user data access that a prompt cannot override**. What should the developer do?",
      "options": [
        "Take the user ID from the verified JWT of the signed-in user and filter the query on that ID.",
        "Add an instruction to the system prompt that tells the agent to use only the signed-in user's ID.",
        "Create a guardrail denied topic that blocks questions about other customers.",
        "Give the tool Lambda function a narrower IAM role that can read only some DynamoDB items."
      ],
      "answerIndex": 0,
      "explanation": "Identity must come from a validated token, not from model output; using the JWT's user ID in the query means a prompt cannot change whose data is read · A system prompt instruction is not access control and can be bypassed by injection · A denied topic filters language and does not tie the query to the user's identity · The Lambda role is shared by all users, so IAM cannot express a per-user restriction"
    },
    {
      "q": "A fintech builds an agent with a `process_refund` tool and several read-only lookup tools. Compliance requires that a person approve each refund before money moves, and the lookup tools must continue to run without delay. The team asks how to enforce the approval so that it **cannot be skipped by the model**. Which design should they use?",
      "options": [
        "Instruct the model in the system prompt to ask the user for confirmation before any refund is processed.",
        "Pause before `process_refund`, return the pending call to the app, and run it after Approve.",
        "Add a guardrail denied topic for refunds so that the model never mentions refunds to users.",
        "Set a short timeout on the refund Lambda function so that the call fails unless it is quick."
      ],
      "answerIndex": 1,
      "explanation": "An approval gate in the agent code and app sits outside the prompt, so the model cannot skip it, and read-only tools stay automatic · A prompt instruction is advisory and can be ignored or overridden by injection · A denied topic would block all refund conversations instead of gating the action · A short timeout only makes calls fail and gives no approval step"
    },
    {
      "q": "A SaaS provider runs one AgentCore Runtime agent for thousands of customers. Each customer's conversation includes confidential data, and one customer must never be able to reach another customer's in-memory state or files. The team does not want to deploy a separate runtime per customer because of cost. Which approach satisfies this with the **LEAST operational overhead**?",
      "options": [
        "Reuse one `runtimeSessionId` for all customers and add a customer prefix to the keys held in memory.",
        "Encrypt each prompt with a different KMS key before invoking the runtime.",
        "Use a unique `runtimeSessionId` per user or conversation, so each gets its own microVM.",
        "Turn on AgentCore Observability and filter each customer's traces by tag."
      ],
      "answerIndex": 2,
      "explanation": "Each `runtimeSessionId` gets a dedicated microVM with its own CPU, memory, and filesystem that is destroyed when the session ends, so unique IDs isolate customers on a single runtime · Sharing one session ID means all customers use the same environment, and a key prefix is not a security boundary · Encrypting prompts does not isolate runtime memory or files · Observability only reports on activity and does not separate it"
    },
    {
      "q": "A legal-research application summarizes contracts with a Bedrock model. Reviewers found summaries that contain clauses that do not exist in the source contract. The team wants Bedrock to automatically block any response that is not supported by the contract text, **without changing the model**. Which guardrail feature should they enable?",
      "options": [
        "A content filter for the misconduct category set to HIGH on the model output.",
        "A denied topic that describes invented legal clauses.",
        "A word filter containing phrases that often signal made-up clauses.",
        "A contextual grounding check that uses the contract as its grounding source."
      ],
      "answerIndex": 3,
      "explanation": "A contextual grounding check scores whether the response is grounded in the supplied source and blocks it when the score is below the threshold · A content filter targets harmful categories, not factual support · A denied topic blocks a subject, but invented clauses are not a topic · A word filter matches fixed words and cannot judge whether content is supported by the source"
    },
    {
      "q": "A RAG application accepts free-text questions and then calls a Knowledge Base for retrieval. Security wants to detect prompt-injection attempts in the user's text **before** any retrieval or model call is made, so that no cost is incurred for malicious requests. The guardrail is already created with a prompt attack filter. Which API call should the developer add first?",
      "options": [
        "`ApplyGuardrail` with `source` set to `INPUT` and the user's text.",
        "`RetrieveAndGenerate` with `guardrailConfiguration` set on the request.",
        "`Converse` with `guardrailConfig` on the user message.",
        "`InvokeModel` with the guardrail headers and a short prompt."
      ],
      "answerIndex": 0,
      "explanation": "`ApplyGuardrail` evaluates text against the guardrail without invoking a model, so it can run before retrieval and avoid retrieval and model costs for blocked input · `RetrieveAndGenerate` performs retrieval and generation, so work happens before or alongside the check · `Converse` and `InvokeModel` call the foundation model and incur inference cost for the check"
    },
    {
      "q": "A regulated company must be able to show, for the next seven years, which identity sent which prompt to Bedrock and the exact response returned. The records must not be alterable and must be encrypted. The team already has an organization trail in AWS CloudTrail. Which solution meets the requirement?",
      "options": [
        "Rely on the CloudTrail organization trail, which records the prompts and responses.",
        "Enable model invocation logging to an S3 bucket with SSE-KMS and S3 Object Lock.",
        "Publish Bedrock metrics to CloudWatch and keep them for seven years.",
        "Store the guardrail trace output in the application's debug logs."
      ],
      "answerIndex": 1,
      "explanation": "Invocation logging captures full prompts, responses, model ID, and the caller ARN; S3 with KMS and Object Lock provides encryption and immutability · CloudTrail records who called which API but not prompt or response content · CloudWatch metrics are aggregated counts and contain no content · Guardrail traces only exist when guardrails intervene, are not a complete record, and put raw values into ordinary logs"
    },
    {
      "q": "An engineering lead wants developers to define a feature as requirements with acceptance criteria, then a design, then a list of implementation tasks, **before** an AI assistant generates any code. The tool should keep these three artifacts as files in the repository. Which tool and feature fit this workflow?",
      "options": [
        "Amazon Quick Flows to automate the review and approval of the three documents.",
        "Amazon Bedrock Knowledge Bases to store the requirements as retrievable chunks for the assistant.",
        "Kiro spec-driven development, which writes requirements, design, and tasks files.",
        "AWS CloudShell, keeping the planning documents in the shell's persistent home directory."
      ],
      "answerIndex": 2,
      "explanation": "Kiro specs generate `requirements.md`, `design.md`, and `tasks.md` and drive code generation from them · Amazon Quick Flows automates business tasks and does not manage specs in a repository · Knowledge Bases retrieves data for applications and does not guide code generation · CloudShell is a browser shell and does not provide a spec workflow"
    },
    {
      "q": "A company has 40 existing internal Lambda functions and REST APIs that it wants an agent to call as tools. The team does not want to rewrite them or build a custom tool-discovery service. Callers must be authenticated with JWTs, and each target needs its own outbound credentials. Which service should the developer use?",
      "options": [
        "AgentCore Memory, which stores the description of each API as a long-term memory record.",
        "AgentCore Code Interpreter, which wraps each API call inside a sandboxed script that it runs.",
        "Amazon Bedrock Knowledge Bases, which indexes the API definitions so that the agent retrieves them.",
        "AgentCore Gateway, which exposes them as MCP tools and handles inbound and outbound auth."
      ],
      "answerIndex": 3,
      "explanation": "AgentCore Gateway converts Lambda functions and APIs into MCP-compatible tools, offers semantic tool search, supports JWT or IAM inbound authorization, and manages outbound credentials per target · Memory stores conversation knowledge, not callable tools · Code Interpreter is a code-execution sandbox, not an API adapter · Knowledge Bases retrieves document content and does not let an agent invoke APIs"
    }
  ]
};

export default topic;
