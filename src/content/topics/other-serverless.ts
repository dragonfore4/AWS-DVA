import type { Topic } from "../types";

const topic: Topic = {
  "slug": "other-serverless",
  "no": "25",
  "title": "Other Serverless — Step Functions, AppSync & Amplify",
  "subtitle": "Step Functions, AppSync และ Amplify สำหรับ DVA-C02",
  "category": "integration",
  "icon": "Layers",
  "summary": "สรุปบริการ serverless อื่นๆ ที่ออกสอบ DVA-C02 โดยเน้น AWS Step Functions (state machine, Amazon States Language, state types, error handling, Standard vs Express, Wait for Task Token) ซึ่งออกสอบบ่อยที่สุด พร้อม AWS AppSync (managed GraphQL) และ AWS Amplify (full-stack development).",
  "readMin": 22,
  "sections": [
    {
      "id": "overview",
      "no": "01",
      "title": "ภาพรวม: Serverless Orchestration & Frontend",
      "blocks": [
        {
          "type": "paragraph",
          "text": "หัวข้อนี้รวม 3 บริการ serverless ที่ออกสอบใน DVA-C02 โดย **Step Functions** เป็นพระเอกที่ออกสอบบ่อยที่สุด (orchestrate workflow), ส่วน **AppSync** (managed GraphQL) และ **Amplify** (full-stack development) ออกสอบน้อยกว่าแต่ก็ควรรู้คอนเซ็ปต์หลัก"
        },
        {
          "type": "bulletList",
          "items": [
            "**AWS Step Functions** — ประสาน (orchestrate) Lambda และ AWS services เป็น workflow ด้วย visual **state machine** เขียนด้วย JSON (Amazon States Language)",
            "**AWS AppSync** — managed **GraphQL** API พร้อม real-time subscriptions และ offline sync",
            "**AWS Amplify** — ชุดเครื่องมือพัฒนา full-stack web/mobile app (frontend + serverless backend)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ข้อสอบจริงทุ่มน้ำหนักที่ Step Functions มากที่สุดในหัวข้อนี้ โดยเฉพาะ **state types**, **error handling (Retry/Catch)**, **Standard vs Express** และ **Wait for Task Token** ให้โฟกัสตรงนี้เป็นพิเศษ"
        }
      ]
    },
    {
      "id": "step-functions-basics",
      "no": "02",
      "title": "Step Functions: State Machine & ASL",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Step Functions** ใช้สร้าง **serverless workflow** ในรูปแบบ **state machine** มองเห็นเป็น flow diagram ได้ใน console เขียนนิยามด้วย **Amazon States Language (ASL)** ซึ่งเป็น **JSON** ใช้ประสานงานหลาย service เช่น Lambda, ECS, DynamoDB, SNS, SQS โดยจัดการ error, retry, parallel ให้อัตโนมัติ"
        },
        {
          "type": "bulletList",
          "items": [
            "เริ่ม execution ด้วย **StartExecution** API หรือ trigger จาก API Gateway, EventBridge",
            "แต่ละ run คือ **execution** หนึ่งครั้ง มี input/output เป็น JSON",
            "มองเห็น **visual workflow** และ execution history สำหรับ audit/debug (เด่นใน Standard)",
            "ใช้ **IAM role** ในการเรียก service อื่นแทน workflow"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "State machine ต้องมี **StartAt** ระบุ state แรก และทุก state ต้องมี **Next** หรือ **End: true** (ยกเว้น terminal states เช่น Succeed/Fail/Choice)"
        }
      ]
    },
    {
      "id": "state-types",
      "no": "03",
      "title": "State Types ใน Amazon States Language",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ASL มี state หลายประเภท ข้อสอบชอบถามว่า state ไหนใช้ทำอะไร ให้จำให้แม่น"
        },
        {
          "type": "subCard",
          "title": "Task",
          "desc": "ทำงานจริง 1 หน่วย — เรียก Lambda, AWS service integration หรือ Activity (worker). เป็น state ที่ใช้บ่อยที่สุด"
        },
        {
          "type": "subCard",
          "title": "Choice",
          "desc": "**Branching logic** — ประเมินเงื่อนไขจาก input (เช่น NumericEquals, StringEquals) แล้วเลือกเส้นทางถัดไป"
        },
        {
          "type": "subCard",
          "title": "Parallel",
          "desc": "รัน **branch ที่กำหนดไว้คงที่** หลายอันพร้อมกัน (static parallelism) แล้วรวมผลเป็น array"
        },
        {
          "type": "subCard",
          "title": "Map",
          "desc": "วน loop รัน step ชุดเดียวกันกับ **แต่ละ item ใน array** (dynamic parallelism — จำนวน iteration ขึ้นกับขนาด input)"
        },
        {
          "type": "subCard",
          "title": "Wait",
          "desc": "หน่วงเวลา (delay) ตามวินาทีที่กำหนด หรือจนถึง timestamp ที่ระบุ"
        },
        {
          "type": "subCard",
          "title": "Pass",
          "desc": "ส่ง input ไป output โดยไม่ทำงานจริง อาจใช้ inject ข้อมูลคงที่หรือ transform"
        },
        {
          "type": "subCard",
          "title": "Succeed / Fail",
          "desc": "**Terminal states** — Succeed หยุดและทำเครื่องหมายว่าสำเร็จ, Fail หยุดและทำเครื่องหมายว่าล้มเหลว (ระบุ Error/Cause ได้)"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดักข้อสอบ: **Parallel vs Map** — Parallel = branch คงที่ที่รู้จำนวนล่วงหน้า (static), Map = วนกับแต่ละ element ใน array (dynamic จำนวนขึ้นกับ input) อย่าสับสน!"
        }
      ]
    },
    {
      "id": "error-handling",
      "no": "04",
      "title": "Error Handling: Retry & Catch",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Step Functions จัดการ error ที่ระดับ state ด้วย 2 กลไกหลัก ที่มักใช้คู่กัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**Retry** — retry state อัตโนมัติเมื่อเกิด error: กำหนด **ErrorEquals**, **IntervalSeconds**, **MaxAttempts**, **BackoffRate** (exponential backoff)",
            "**Catch** — เมื่อ retry หมดแล้วยัง fail ให้ route ไป fallback state ที่กำหนด: กำหนด **ErrorEquals** และ **Next**",
            "Error names พิเศษ: **States.ALL** (จับทุก error), **States.Timeout**, **States.TaskFailed**, **States.Permissions**"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Retry (รายละเอียด)**: ประเมินจากบนลงล่าง **MaxAttempts default = 3** และ **0 = ไม่ retry เลย** ตั้ง IntervalSeconds, BackoffRate ได้",
            "**Catch (รายละเอียด)**: จัดการ error หลัง retry หมด ใช้ **ResultPath** (เช่น `$.error`) กำหนดว่า error จะถูกใส่ไว้ที่ไหนใน input ที่ส่งต่อให้ state ถัดไป (ไม่ระบุ = error จะ **แทนที่ input เดิมทั้งหมด**)",
            "**Activity Task**: ใช้ **HeartbeatSeconds** + `SendTaskHeartbeat` ให้ worker แจ้งว่ายังทำงานอยู่ ถ้าไม่ส่ง heartbeat ตามเวลา state จะ fail"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ลำดับการทำงาน: **Retry ทำงานก่อน** ถ้า retry หมด MaxAttempts แล้วยัง fail → **Catch** จึงรับช่วงต่อไปยัง fallback state. การ retry แบบ exponential backoff เป็นวิธีที่ AWS แนะนำสำหรับ transient errors"
        }
      ]
    },
    {
      "id": "integration-patterns",
      "no": "05",
      "title": "Service Integration & Wait for Task Token",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Step Functions เชื่อมต่อ service อื่นได้ 3 รูปแบบ (integration patterns) ซึ่งสำคัญมากในข้อสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Request Response** (default) — เรียก service แล้วไป state ถัดไปทันที ไม่รอผลงานเสร็จ",
            "**Run a Job (.sync)** — เรียกแล้ว **รอจน job เสร็จ** (เช่น ECS task, Batch, Glue) จึงไปต่อ",
            "**Wait for Callback (.waitForTaskToken)** — **pause** workflow จนกว่าจะได้รับ task token กลับ"
          ]
        },
        {
          "type": "paragraph",
          "text": "**Wait for Task Token** ใช้เมื่อต้อง pause รอ external system/human เป็นเวลานาน: Step Functions ฝัง **task token** ส่งไปกับงาน แล้ว external worker เรียก **SendTaskSuccess** (พร้อม token) เพื่อให้ workflow ไปต่อ หรือ **SendTaskFailure** เมื่อล้มเหลว และใช้ **SendTaskHeartbeat** เพื่อแจ้งว่ายังทำงานอยู่ (กัน timeout)"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดัก: **.waitForTaskToken** ต่างจาก **Wait state** — Wait state แค่หน่วงเวลาที่กำหนดแน่นอน ส่วน .waitForTaskToken รอ callback ภายนอกแบบไม่มีกำหนด (จนกว่าจะมี SendTaskSuccess หรือ timeout)"
        }
      ]
    },
    {
      "id": "activity-tasks",
      "no": "06",
      "title": "Activity Tasks (Worker ภายนอก)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Activity** ใช้เมื่องานจริงต้องทำโดย **worker ที่รันอยู่ที่ไหนก็ได้** (EC2, ECS, mobile หรือ on-premises) ที่เชื่อมต่อ HTTP ได้ — ไม่จำเป็นต้องเป็น Lambda workflow จะหยุดรอที่ activity task state จนกว่า worker จะมา poll งานนั้น"
        },
        {
          "type": "bulletList",
          "items": [
            "**CreateActivity** สร้าง activity และได้ **activity ARN** กลับมา (ใช้ ARN นี้ใน activity task state ของ state machine)",
            "Worker เรียก **GetActivityTask** (ส่ง activity ARN) เพื่อรับ `input` และ **taskToken** (ตัวระบุ task หนึ่งงาน)",
            "เมื่อเสร็จ worker เรียก **SendTaskSuccess** หรือ **SendTaskFailure** พร้อม taskToken เพื่อให้ workflow ไปต่อหรือ fail",
            "ใช้ **TimeoutSeconds** กำหนดเวลาสูงสุดของ task และให้ worker เรียก **SendTaskHeartbeat** ภายในช่วง **HeartbeatSeconds** เพื่อบอกว่ายังทำงานอยู่ — ถ้าเงียบเกิน ระบบถือว่า fail (ExecutionTimedOut)",
            "เมื่อ task หมดเวลา taskToken จะถูกยกเลิก การเรียก API ด้วย token นั้นจะได้ **TaskTimedOut** และ worker ควรกลับไป poll งานใหม่",
            "Activity **ไม่มี version** — ถ้าต้องเปลี่ยนแบบไม่เข้ากันกับของเดิม ให้สร้าง activity ใหม่ด้วยชื่อใหม่"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "Activity vs Lambda task",
          "body": "Activity เหมาะกับงานที่รันนาน (ชั่วโมงถึงเป็นเดือน) หรือ worker อยู่นอก AWS / ต้อง poll เอง ส่วน Lambda ถูกเรียกโดย Step Functions โดยตรงและจำกัดเวลารันของ Lambda เอง"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ \"worker ภายนอกต้องมารับงานจาก workflow และ report ผลกลับ\" → **Activity task (GetActivityTask / SendTaskSuccess)**. โจทย์ \"งานยาวและต้องคง heartbeat\" → **HeartbeatSeconds + SendTaskHeartbeat**"
        }
      ]
    },
    {
      "id": "standard-vs-express",
      "no": "07",
      "title": "Standard vs Express Workflow",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Step Functions มี workflow 2 ประเภท เป็นจุดที่ออกสอบ scenario บ่อยมาก ต้องเลือกให้ถูกตามโจทย์"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "Standard Workflow",
            "Express Workflow"
          ],
          "rows": [
            [
              "Max duration",
              "สูงสุด 1 ปี",
              "สูงสุด 5 นาที"
            ],
            [
              "Execution semantics",
              "Exactly-once",
              "Async = at-least-once / Sync = at-most-once"
            ],
            [
              "Execution rate",
              "สูงถึง ~2,000/วินาที",
              "สูงมาก > 100,000/วินาที"
            ],
            [
              "Pricing",
              "ตามจำนวน state transitions",
              "ตามจำนวน execution + duration + memory"
            ],
            [
              "Execution history",
              "มีใน console (audit/debug ได้)",
              "ส่ง log ไป CloudWatch Logs"
            ],
            [
              "Use case",
              "Long-running, auditable, orchestration",
              "High-volume event processing, short tasks"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำสั้นๆ: เห็นคำว่า **high-volume / event processing / short / cost-effective** → เลือก **Express**. เห็นคำว่า **long-running / audit / exactly-once / human approval** → เลือก **Standard**"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดัก: Express Workflow **ไม่มี visual execution history** แบบ Standard (ต้องดูจาก CloudWatch Logs) และจำกัดที่ **5 นาที** ถ้าโจทย์ต้องการ audit trail เต็มรูปแบบหรือ workflow นานกว่า 5 นาที ห้ามเลือก Express"
        }
      ]
    },
    {
      "id": "appsync",
      "no": "08",
      "title": "AWS AppSync (Managed GraphQL)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS AppSync** เป็น managed service สำหรับสร้าง **GraphQL** API ประกอบด้วย **schema** (กำหนด type/query/mutation/subscription) และ **resolvers** (เชื่อม field กับ data source) จุดเด่นคือ **real-time subscriptions** (ผ่าน WebSocket) และ **offline data sync** เหมาะกับ mobile/web app"
        },
        {
          "type": "bulletList",
          "items": [
            "**Data sources** ที่รองรับ: **DynamoDB**, **Aurora (RDS)**, **Lambda**, **OpenSearch**, **HTTP endpoints**",
            "**Real-time** — client subscribe การเปลี่ยนแปลงข้อมูลผ่าน **GraphQL subscriptions (WebSocket)**",
            "**Offline sync** — เก็บข้อมูล local แล้ว sync เมื่อ online (มักใช้ผ่าน Amplify DataStore)",
            "ดึงข้อมูลได้พอดีตามที่ client ขอ (ลด over-fetching เทียบกับ REST)"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "Authorization Mode",
            "ใช้เมื่อ"
          ],
          "rows": [
            [
              "API_KEY",
              "dev/testing หรือ public access ชั่วคราว"
            ],
            [
              "AWS_IAM",
              "ผู้ใช้/role ใน AWS (IAM credentials, SigV4)"
            ],
            [
              "Amazon Cognito User Pools",
              "ผู้ใช้แอปที่ login ผ่าน Cognito"
            ],
            [
              "OpenID Connect (OIDC)",
              "identity provider ภายนอกที่รองรับ OIDC"
            ],
            [
              "AWS Lambda",
              "custom authorization logic เขียนเอง"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "AppSync รองรับ **multiple authorization modes** ใน API เดียว และสามารถใช้ Cognito เป็น primary auth ได้ ส่วน API_KEY เหมาะกับ public/dev เท่านั้น ไม่ควรใช้ใน production ที่ต้องการความปลอดภัยสูง"
        },
        {
          "type": "bulletList",
          "items": [
            "**Real-time**: ใช้ **WebSocket** (หรือ **MQTT over WebSocket**) สำหรับ subscription",
            "**Custom domain**: AppSync สร้าง **CloudFront distribution** ให้เอง ต้องมี certificate **ACM ใน `us-east-1`** และสร้าง DNS record ชี้ไป distribution นั้น"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "ค่า authorization type ใน API/CLI: **`API_KEY`**, **`AWS_IAM`**, **`AMAZON_COGNITO_USER_POOLS`**, **`OPENID_CONNECT`**, **`AWS_LAMBDA`** — ระบุ mode เพิ่มเติมระดับ field ด้วย directive เช่น `@aws_iam`, `@aws_cognito_user_pools`"
          ]
        }
      ]
    },
    {
      "id": "amplify",
      "no": "09",
      "title": "AWS Amplify (Full-Stack Development)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Amplify** เป็นชุดเครื่องมือพัฒนา **full-stack web/mobile app** ครบวงจร เปรียบได้กับ **Elastic Beanstalk แต่สำหรับ frontend + serverless backend** ช่วยให้ตั้งค่า auth, API, storage และ deploy ได้รวดเร็ว"
        },
        {
          "type": "bulletList",
          "items": [
            "**Amplify Hosting** — host frontend พร้อม **CI/CD** อัตโนมัติจาก Git repository (build & deploy)",
            "**Amplify CLI / Amplify Studio** — สร้างและจัดการ backend resources แบบ guided",
            "**DataStore** — on-device storage ที่ sync กับ cloud (AppSync) อัตโนมัติ รองรับ offline",
            "**Integrations** — เชื่อม **Cognito** (auth), **AppSync/API Gateway** (API), **S3** (storage) ได้ง่าย"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำคู่กัน: โจทย์ที่พูดถึง **deploy frontend web/mobile + CI/CD จาก Git + serverless backend + เชื่อม Cognito/AppSync/S3 ได้เร็ว** มักตอบ **Amplify**. ส่วน **DataStore** = offline-capable storage ที่ sync ผ่าน AppSync"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Amplify เหมาะกับนักพัฒนาที่ต้องการเริ่มต้นเร็วโดยไม่ต้องตั้งค่า infrastructure เองทั้งหมด แต่เบื้องหลังยังใช้บริการ AWS มาตรฐาน (CloudFront, S3, Cognito, AppSync, Lambda) ทำให้ขยาย/ปรับแต่งได้"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทต้องการ orchestrate workflow ที่มีหลายขั้นตอน โดยบาง step ต้อง pause เพื่อรอการอนุมัติจากมนุษย์ (human approval) ซึ่งอาจใช้เวลาหลายชั่วโมง ก่อนจะดำเนินการต่อ ควรใช้ integration pattern ใดใน Step Functions?",
      "options": [
        "Request Response (default) — ส่งงานแล้วไปขั้นต่อทันที",
        "Run a Job (.sync) — รอจน job เสร็จ",
        "ใช้ Wait state ตั้งเวลา 24 ชั่วโมง",
        "Wait for Callback (.waitForTaskToken) — pause จนได้รับ task token กลับ"
      ],
      "answerIndex": 3,
      "explanation": "Wait for Task Token (.waitForTaskToken) ทำให้ state machine หยุดรอจนกว่า external system จะเรียก SendTaskSuccess/SendTaskFailure พร้อม task token กลับมา เหมาะกับ human approval หรือ third-party callback ที่ใช้เวลานาน. Wait state เหมาะกับ delay แบบกำหนดเวลาแน่นอนเท่านั้น ไม่เหมาะกับการรอ event ภายนอก."
    },
    {
      "q": "แอปพลิเคชันต้องการ process event ปริมาณสูงมาก (high-volume) เช่น IoT data streaming, แต่ละ workflow ทำงานเสร็จภายในไม่กี่วินาที และต้องการต้นทุนต่ำ ควรเลือก Step Functions workflow แบบใด?",
      "options": [
        "Express Workflow",
        "Standard Workflow",
        "Activity Workflow",
        "Callback Workflow"
      ],
      "answerIndex": 0,
      "explanation": "Express Workflow ออกแบบมาสำหรับ high-volume event-processing workloads รองรับ execution rate สูง คิดเงินตามจำนวน execution และ duration/memory, มี duration สูงสุด 5 นาที. Standard Workflow เหมาะกับ long-running, auditable workflows (สูงสุด 1 ปี) และคิดเงินตาม state transition ซึ่งแพงกว่าสำหรับ high volume."
    },
    {
      "q": "ใน Amazon States Language (ASL) state ประเภทใดใช้สำหรับ branching logic เลือกเส้นทางถัดไปตามเงื่อนไขของ input?",
      "options": [
        "Choice state",
        "Parallel state",
        "Wait state",
        "Pass state"
      ],
      "answerIndex": 0,
      "explanation": "Choice state ใช้สำหรับ conditional branching โดยประเมิน input ตาม rule ที่กำหนด (เช่น NumericEquals, StringEquals) แล้วเลือก Next state. Parallel ใช้รัน branch หลายอันพร้อมกัน, Wait ใช้หน่วงเวลา, Pass ส่ง input ไป output โดยไม่ทำงานจริง (อาจใช้ inject ข้อมูล)."
    },
    {
      "q": "ต้องการประมวลผล array ของ item จำนวนมาก โดยรัน step เดียวกันกับแต่ละ item แบบ dynamic parallelism ควรใช้ state ประเภทใด?",
      "options": [
        "Parallel state",
        "Task state",
        "Wait state",
        "Map state"
      ],
      "answerIndex": 3,
      "explanation": "Map state วนทำงานชุด step เดียวกันกับแต่ละ element ใน array (dynamic — จำนวน iteration ขึ้นกับขนาด input). Parallel state รัน branch ที่กำหนดไว้คงที่หลายอันพร้อมกัน (static parallelism) ไม่ได้ขึ้นกับจำนวน item ใน array."
    },
    {
      "q": "ใน Step Functions เมื่อ Task state ที่เรียก Lambda เกิด error ต้องการ retry แบบ exponential backoff ก่อน แล้วถ้ายัง fail ให้ไปยัง state จัดการ error ควรกำหนดอะไรใน ASL?",
      "options": [
        "ใช้เฉพาะ Catch อย่างเดียว",
        "ใช้ Retry สำหรับ retry และ Catch สำหรับ fallback state",
        "ใช้ Wait state ก่อนทุก Task",
        "ใช้ Choice state ตรวจสอบ error code"
      ],
      "answerIndex": 1,
      "explanation": "Retry กำหนด ErrorEquals, IntervalSeconds, MaxAttempts, BackoffRate เพื่อ retry อัตโนมัติแบบ exponential backoff. ถ้า retry หมดแล้วยัง fail ระบบจะใช้ Catch เพื่อ route ไป fallback state ที่กำหนด. ทั้งสองมักใช้คู่กัน: Retry ก่อน แล้ว Catch รับช่วงต่อ."
    },
    {
      "q": "AWS AppSync เป็น managed service สำหรับเทคโนโลยีใด?",
      "options": [
        "REST API ผ่าน API Gateway",
        "GraphQL API",
        "gRPC API",
        "SOAP API"
      ],
      "answerIndex": 1,
      "explanation": "AWS AppSync เป็น managed GraphQL service ที่ให้สร้าง GraphQL API พร้อม schema, resolver และเชื่อมต่อ data sources หลายแบบ. รองรับ real-time subscription ผ่าน WebSocket และ offline data sync สำหรับ mobile/web app."
    },
    {
      "q": "แอป mobile ต้องการ real-time updates เมื่อข้อมูลเปลี่ยน และทำงานต่อได้แม้ offline แล้ว sync ภายหลัง ควรใช้บริการใด?",
      "options": [
        "API Gateway REST API",
        "AppSync (GraphQL subscriptions + offline sync)",
        "Step Functions Express Workflow",
        "SQS FIFO queue"
      ],
      "answerIndex": 1,
      "explanation": "AppSync รองรับ real-time data ผ่าน GraphQL subscriptions (WebSocket) และ offline data synchronization ผ่าน DataStore/Amplify เหมาะกับ mobile/web apps ที่ต้องการ live updates และทำงาน offline ได้. API Gateway REST ไม่มี subscription/offline sync native."
    },
    {
      "q": "AppSync รองรับ authorization mode ใดบ้างสำหรับการรักษาความปลอดภัยของ GraphQL API?",
      "options": [
        "เฉพาะ API_KEY เท่านั้น",
        "เฉพาะ IAM และ Cognito เท่านั้น",
        "Basic Auth และ API_KEY",
        "API_KEY, IAM, Cognito User Pools, OIDC, Lambda"
      ],
      "answerIndex": 3,
      "explanation": "AppSync รองรับ authorization mode ได้แก่ API_KEY (สำหรับ dev/public), AWS_IAM, Amazon Cognito User Pools, OpenID Connect (OIDC) และ AWS Lambda authorizer. สามารถผสมหลาย mode ในเดียวกันได้ (multiple authorization modes)."
    },
    {
      "q": "นักพัฒนาต้องการ deploy full-stack web app (React frontend + serverless backend) พร้อม CI/CD, hosting, และเชื่อม Cognito/AppSync/S3 ได้ง่าย ควรใช้บริการใด?",
      "options": [
        "AWS Amplify",
        "AWS CloudFormation เพียงอย่างเดียว",
        "Amazon ECS",
        "AWS Step Functions"
      ],
      "answerIndex": 0,
      "explanation": "AWS Amplify เป็นชุดเครื่องมือสำหรับสร้าง full-stack web/mobile app ครบ ทั้ง Amplify Hosting (CI/CD จาก Git), Amplify CLI/Studio, DataStore และ integration กับ Cognito (auth), AppSync (API), S3 (storage). เปรียบได้กับ Elastic Beanstalk แต่สำหรับ frontend + serverless backend."
    },
    {
      "q": "Standard Workflow ของ Step Functions มี maximum execution duration เท่าใด?",
      "options": [
        "5 นาที",
        "15 นาที",
        "ไม่จำกัด",
        "1 ปี"
      ],
      "answerIndex": 3,
      "explanation": "Standard Workflow รองรับ execution duration สูงสุด 1 ปี (1 year) เหมาะกับ long-running workflows ที่ต้องการ exactly-once execution และ full audit/visual history. ในขณะที่ Express Workflow จำกัดที่ 5 นาที."
    },
    {
      "q": "Activity Task ใน Step Functions ใช้สำหรับอะไร?",
      "options": [
        "รัน Lambda function โดยตรง",
        "กำหนด delay ระหว่าง state",
        "branching logic ตามเงื่อนไข",
        "ให้ worker (เช่น EC2, ECS, on-prem) มา poll งานและส่งผลลัพธ์กลับ"
      ],
      "answerIndex": 3,
      "explanation": "Activity Task เป็น pattern ที่ให้ worker ภายนอก (host ได้ทุกที่ เช่น EC2, ECS, mobile, on-premises) มา poll งานผ่าน GetActivityTask แล้วส่งผลกลับด้วย SendTaskSuccess/SendTaskFailure. เหมาะกับงานที่ต้องรันบน compute ที่ไม่ใช่ Lambda หรือใช้เวลานาน."
    },
    {
      "q": "ใน Express Workflow ของ Step Functions มี execution semantics แบบใด?",
      "options": [
        "Exactly-once เสมอ",
        "At-most-once เท่านั้น",
        "ไม่รับประกันการทำงาน",
        "At-least-once (Asynchronous) หรือ at-most-once (Synchronous)"
      ],
      "answerIndex": 3,
      "explanation": "Express Workflow: Asynchronous Express มี at-least-once execution semantics, ส่วน Synchronous Express มี at-most-once. ต่างจาก Standard Workflow ที่เป็น exactly-once. นี่เป็นจุดสำคัญในการเลือก workflow type ตามความต้องการ idempotency."
    },
    {
      "q": "Step Functions สามารถ integrate กับ AWS service ใดได้โดยตรง (optimized integration)?",
      "options": [
        "เฉพาะ Lambda เท่านั้น",
        "เฉพาะ EC2 และ S3",
        "เฉพาะ API Gateway",
        "Lambda, DynamoDB, SNS, SQS, ECS, Batch และอื่นๆ"
      ],
      "answerIndex": 3,
      "explanation": "Step Functions มี service integration กับหลายบริการ เช่น Lambda, DynamoDB, SNS, SQS, ECS/Fargate, AWS Batch, Glue, SageMaker, EMR และ API Gateway. รองรับ pattern แบบ Request Response, Run a Job (.sync) และ Wait for Callback (.waitForTaskToken)."
    },
    {
      "q": "ใน ASL state ประเภทใดใช้สำหรับหยุด execution และทำเครื่องหมายว่า workflow สำเร็จ?",
      "options": [
        "Pass state",
        "Succeed state",
        "Wait state",
        "Fail state"
      ],
      "answerIndex": 1,
      "explanation": "Succeed state หยุด execution และทำเครื่องหมายว่าสำเร็จ (terminal state). Fail state หยุดและทำเครื่องหมายว่าล้มเหลว. Pass แค่ส่งผ่าน input/output โดยไม่ทำงาน, Wait หน่วงเวลา."
    },
    {
      "q": "แอปต้องการ visual workflow ที่มี full execution history สำหรับ audit และ debugging ของ order processing ที่ใช้เวลาหลายวัน ควรเลือก workflow type ใด?",
      "options": [
        "Express Workflow (Synchronous)",
        "Express Workflow (Asynchronous)",
        "Standard Workflow",
        "Activity-only Workflow"
      ],
      "answerIndex": 2,
      "explanation": "Standard Workflow ให้ full execution history ใน console (สูงสุด 90 วันใน history), รองรับ duration ถึง 1 ปี, exactly-once execution เหมาะกับ audit/debugging. Express Workflow ไม่มี execution history แบบเดียวกัน (ส่ง log ไป CloudWatch Logs) และจำกัด 5 นาที."
    },
    {
      "q": "data source ใดที่ AppSync resolver สามารถเชื่อมต่อได้?",
      "options": [
        "เฉพาะ DynamoDB",
        "เฉพาะ S3 และ DynamoDB",
        "DynamoDB, Aurora (RDS), Lambda, OpenSearch, HTTP endpoints",
        "เฉพาะ Lambda"
      ],
      "answerIndex": 2,
      "explanation": "AppSync resolver เชื่อมต่อ data source ได้หลายแบบ ได้แก่ Amazon DynamoDB, Amazon Aurora (RDS via Data API), AWS Lambda, Amazon OpenSearch Service และ HTTP endpoints. ทำให้รวมข้อมูลจากหลายแหล่งใน GraphQL API เดียวได้."
    },
    {
      "q": "ในการ pause workflow ด้วย .waitForTaskToken แล้ว external worker ต้องเรียก API ใดเพื่อให้ workflow ดำเนินการต่อเมื่อสำเร็จ?",
      "options": [
        "SendTaskHeartbeat",
        "StartExecution",
        "GetActivityTask",
        "SendTaskSuccess (พร้อม task token)"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อใช้ Wait for Task Token, external system ต้องเรียก SendTaskSuccess พร้อม taskToken เพื่อให้ workflow ดำเนินต่อ (หรือ SendTaskFailure ถ้าล้มเหลว). SendTaskHeartbeat ใช้แจ้งว่ายังทำงานอยู่กัน timeout. นี่ทำให้ workflow รอ callback ได้นาน."
    },
    {
      "q": "ข้อใดเป็นความแตกต่างด้าน pricing ระหว่าง Standard และ Express Workflow ที่ถูกต้อง?",
      "options": [
        "ทั้งสองคิดเงินเหมือนกันทุกประการ",
        "Standard คิดตาม state transitions; Express คิดตามจำนวน execution + duration/memory",
        "Express คิดตาม state transitions; Standard คิดตาม duration",
        "ทั้งสองฟรีไม่มีค่าใช้จ่าย"
      ],
      "answerIndex": 1,
      "explanation": "Standard Workflow คิดเงินตามจำนวน state transitions ทำให้แพงเมื่อมี volume สูง. Express Workflow คิดตามจำนวน execution, duration และ memory consumed ซึ่งคุ้มกว่าสำหรับ high-volume, short-duration workloads."
    },
    {
      "q": "Amplify DataStore ให้ความสามารถหลักด้านใดแก่ frontend app?",
      "options": [
        "จัดการ VPC networking",
        "รัน container บน Fargate",
        "on-device storage พร้อม automatic sync กับ cloud (AppSync) และ offline support",
        "สร้าง Step Functions state machine"
      ],
      "answerIndex": 2,
      "explanation": "Amplify DataStore เป็น on-device persistent storage engine ที่ sync ข้อมูลกับ cloud (ผ่าน AppSync/GraphQL) อัตโนมัติ รองรับ offline และ real-time เหมาะกับ mobile/web app ที่ต้องทำงานต่อเนื่องแม้ขาดเน็ต."
    },
    {
      "q": "workflow ของ Step Functions ต้องการรัน sub-task หลายอันที่กำหนดไว้แน่นอนพร้อมกัน (เช่น เรียก 3 Lambda พร้อมกัน) แล้วรวมผลลัพธ์ ควรใช้ state ใด?",
      "options": [
        "Parallel state",
        "Map state",
        "Choice state",
        "Wait state"
      ],
      "answerIndex": 0,
      "explanation": "Parallel state รัน branch ที่กำหนดไว้คงที่หลายอันพร้อมกัน (static parallelism) แล้วรวมผลเป็น array ของ output. เหมาะกับการเรียกหลาย task ที่รู้จำนวนล่วงหน้า. Map ใช้เมื่อจำนวน iteration ขึ้นกับขนาด array input (dynamic)."
    },
    {
      "q": "State ใน Step Functions fail และต้องการเก็บ error ไว้ พร้อมส่ง input เดิมต่อให้ state ถัดไปด้วย ควรตั้งอะไรใน Catch?",
      "options": [
        "MaxAttempts = 0",
        "HeartbeatSeconds",
        "TimeoutSeconds = 0",
        "ResultPath เช่น $.error"
      ],
      "answerIndex": 3,
      "explanation": "**ResultPath** กำหนดตำแหน่งที่เก็บผลลัพธ์/error โดยรวมกับ input เดิม ถ้าไม่ตั้ง error จะแทนที่ input ทั้งก้อน"
    }
  ]
};

export default topic;
