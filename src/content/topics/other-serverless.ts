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
  ],
  "midQuestions": [
    {
      "q": "ทีมมี workflow ประมวลผลคำสั่งซื้อที่ต้องเรียก Lambda 5 ตัวตามลำดับ มี retry เมื่อล้มเหลว และต้องการดู execution history แบบ visual สำหรับ debug ต้องการ **ลดโค้ด orchestration ที่เขียนเอง** ควรเลือกอะไร?",
      "options": [
        "Lambda ตัวหนึ่งที่เรียก Lambda ตัวอื่นต่อกันเองพร้อมเขียน retry loop และ error handling ไว้ในโค้ด",
        "Amazon SQS หลายคิวที่ต่อกันเป็นสายโดยแต่ละคิวมี Lambda consumer ของตัวเองรับงานต่อกันไป",
        "Amazon EventBridge rules หลายกฎ ที่ให้ Lambda แต่ละตัวส่ง event ต่อให้ตัวถัดไปเป็นสาย",
        "AWS Step Functions ที่นิยาม state machine ด้วย Amazon States Language และตั้ง Retry/Catch"
      ],
      "answerIndex": 3,
      "explanation": "**Step Functions** orchestrate Lambda เป็น **state machine** (ASL) พร้อม Retry/Catch ในตัวและมี visual execution history · Lambda เรียก Lambda เองต้องเขียนและดูแลโค้ด orchestration ขัดโจทย์ · SQS หลายคิวไม่มี visual workflow และจัดการ error ลำบาก · EventBridge rules ต่อกันเป็นสายไม่มี execution history รวม ไม่มี retry/catch ต่อขั้นตอนแบบ workflow"
    },
    {
      "q": "workflow ต้องวนประมวลผลไฟล์ทุกไฟล์ใน array ที่ได้จากขั้นตอนก่อนหน้า โดยจำนวนไฟล์ **เปลี่ยนไปในแต่ละ execution** และต้องประมวลผลแบบขนาน ควรใช้ state type ใดใน Step Functions?",
      "options": [
        "Map state ซึ่งวนรัน step ชุดเดียวกันกับแต่ละ item ใน array",
        "Parallel state ซึ่งรัน branch ที่กำหนดจำนวนคงที่ไว้ล่วงหน้าพร้อมกัน",
        "Choice state ซึ่งเลือกเส้นทางถัดไปตามเงื่อนไขของ input เพียงทางเดียว",
        "Pass state ซึ่งส่ง input ไป output โดยแทรกข้อมูลคงที่เข้าไปเท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "**Map** = dynamic parallelism จำนวน iteration ขึ้นกับขนาด array ตอนรัน · **Parallel** = branch คงที่ที่รู้จำนวนล่วงหน้า (static) จึงไม่เหมาะกับจำนวนไฟล์ที่เปลี่ยนไป · Choice เป็น branching ไม่วนซ้ำ · Pass ไม่ทำงานจริง แค่ส่งผ่านหรือ transform ข้อมูล"
    },
    {
      "q": "ทีมต้องการ workflow ที่รัน 3 ขั้นตอนที่ไม่ขึ้นต่อกัน (ตรวจสต็อก, ตรวจเครดิต, คำนวณค่าส่ง) พร้อมกันเสมอ แล้วรวมผลเป็น array ก่อนไปขั้นตอนถัดไป จำนวน branch **คงที่ 3 อัน** ควรใช้ state ใด?",
      "options": [
        "Map state ที่วนตาม array ซึ่งสร้างจากชื่อทั้งสามขั้นตอนก่อนเริ่มรัน",
        "Parallel state ที่มี 3 branch แล้วรวมผลเป็น array",
        "Task state สามตัวต่อกันด้วย Next ให้รันเรียงตามลำดับทีละอัน",
        "Task state เดียวที่เรียก Lambda ตัวเดียวให้ทำทั้งสามอย่างต่อกัน แล้วคืนผลรวมเป็น array"
      ],
      "answerIndex": 1,
      "explanation": "**Parallel** รัน branch ที่ **กำหนดคงที่** หลายอันพร้อมกันแล้วรวมผลเป็น array ตรงโจทย์ · Map ใช้กับ array ที่จำนวน item ไม่คงที่ แม้ทำได้แต่ซับซ้อนเกินจำเป็น · Task ต่อกันด้วย Next จะรันเรียงลำดับ ไม่ขนาน · Task เดียวที่ทำทุกอย่างในตัวเดียวไม่ใช่การรันขนานแยก branch และต้องเขียนโค้ดรวมเอง"
    },
    {
      "q": "state หนึ่งใน state machine เรียก Lambda ที่บางครั้งล้มเหลวชั่วคราว ทีมต้องการให้ลองซ้ำสูงสุด 3 ครั้งแบบ exponential backoff และถ้ายังล้มเหลวให้ไป state `NotifyFailure` ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง Catch ไป NotifyFailure อย่างเดียว เพราะ Catch จะ retry ให้อัตโนมัติแบบ backoff ก่อน",
        "ตั้ง Retry อย่างเดียวพร้อม Next ไป NotifyFailure เพื่อให้รับช่วงต่อเมื่อ retry ครบจำนวนแล้ว",
        "ตั้ง Retry พร้อม IntervalSeconds, MaxAttempts และ BackoffRate แล้วตั้ง Catch ไป NotifyFailure",
        "ตั้ง Choice state หลัง Task เพื่อวนกลับมา state เดิมจนครบ 3 ครั้ง"
      ],
      "answerIndex": 2,
      "explanation": "**Retry** ทำงานก่อน (ErrorEquals, IntervalSeconds, MaxAttempts, BackoffRate) และเมื่อ retry หมดแล้วยัง fail **Catch** จะรับช่วงไป fallback state ที่ Next · Catch ไม่ retry ให้ · Retry ไม่มี fallback ไป state อื่นเอง ต้องใช้ Catch · วน Choice กลับเองซับซ้อนและไม่ใช่กลไก error handling ที่ถูกต้อง"
    },
    {
      "q": "ทีมตั้ง Catch ใน state หนึ่งเพื่อส่ง error ไป fallback state แต่พบว่า input เดิมของ workflow หายไปหมด เหลือแต่ข้อมูล error ต้องการ **เก็บ input เดิมไว้** พร้อมใส่ error ที่ `$.error` ควรทำอย่างไร?",
      "options": [
        "ตั้ง ResultPath เป็น `$` ใน Catch เพื่อต่อ error เข้ากับ input เดิม",
        "ตั้ง InputPath เป็น `$.error` ใน state ที่ throw error ออกมา",
        "ตั้ง OutputPath เป็น null ใน Task เพื่อไม่ให้ error ทับ input เดิม",
        "ตั้ง ResultPath เป็น `$.error` ใน Catch"
      ],
      "answerIndex": 3,
      "explanation": "Catch ใช้ **ResultPath** (เช่น `$.error`) กำหนดว่า error ถูกใส่ที่ใดของ input ที่ส่งต่อ ถ้า **ไม่ระบุ error จะแทนที่ input เดิมทั้งหมด** · `$` หมายถึงแทนที่ทั้งก้อน จึงเป็นสาเหตุปัญหาเดิม · InputPath เลือกส่วนของ input ที่ส่งเข้า state ไม่ใช่ที่วาง error · OutputPath null จะทิ้ง output ไม่ได้ช่วยเก็บ input และ error"
    },
    {
      "q": "state machine ต้องการ catch ทุกชนิด error ใน Task ที่เรียก service ภายนอก ไม่ว่าจะเป็น timeout, permission หรือ task failed โดย **ไม่ต้องไล่ระบุชื่อทีละตัว** ควรใช้ค่าใดใน ErrorEquals?",
      "options": [
        "`States.ALL` ซึ่งจับ error ทุกชนิด",
        "`States.TaskFailed` ซึ่งเป็น wildcard ของ error จาก Task แต่ไม่รวม States.Timeout",
        "`States.Timeout` ซึ่งจับเฉพาะ Task ที่ทำงานเกินเวลาที่กำหนด",
        "`States.Permissions` ซึ่งจับเฉพาะ Task ที่ล้มเหลวเพราะสิทธิ์ไม่พอ"
      ],
      "answerIndex": 0,
      "explanation": "**`States.ALL`** เป็น wildcard จับทุก error เหมาะกับโจทย์นี้ · `States.TaskFailed` เป็น wildcard เช่นกันแต่ **ไม่รวม `States.Timeout`** จึงไม่ครอบคลุมกรณี timeout ในโจทย์ · `States.Timeout` จับเฉพาะการหมดเวลา · `States.Permissions` จับเฉพาะปัญหาด้านสิทธิ์"
    },
    {
      "q": "workflow อนุมัติเอกสารต้องหยุดรอให้ผู้จัดการกดอนุมัติผ่านเว็บ ซึ่งอาจใช้เวลาหลายวัน แล้วค่อยไปต่อ ต้องการให้ Step Functions **ไม่ polling** และรอ callback จากระบบภายนอก ควรใช้ pattern ใด?",
      "options": [
        "Wait state ที่ตั้งเวลาหน่วงไว้ 3 วันแล้วไปต่อโดยอัตโนมัติ โดยไม่ต้องรอการกดอนุมัติของผู้ใช้",
        "Wait for Callback ด้วย .waitForTaskToken แล้วให้ระบบเรียก SendTaskSuccess พร้อม token",
        "Request Response ที่เรียก service แล้วไป state ถัดไปทันทีโดยไม่รอผลการอนุมัติของผู้จัดการ",
        "Run a Job (.sync) ที่รอจน job ของ AWS service เสร็จแล้วจึงไปต่อใน workflow"
      ],
      "answerIndex": 1,
      "explanation": "**.waitForTaskToken** ฝัง task token ส่งไปกับงาน แล้วหยุดรอจนระบบภายนอก/คนเรียก **SendTaskSuccess** (หรือ SendTaskFailure) พร้อม token · Wait state หน่วงตามเวลาที่กำหนดแน่นอน ไม่รอ callback · Request Response ไม่รอผล · .sync ใช้รอ job ของ AWS service (เช่น ECS, Batch, Glue) ไม่ใช่การอนุมัติโดยคน"
    },
    {
      "q": "ทีมต้องการเรียก AWS Batch job จาก state machine และให้ workflow **รอจน job เสร็จ** จึงไป state ถัดไป โดยไม่ต้องเขียน polling เอง ควรใช้ integration pattern ใด?",
      "options": [
        "Request Response ซึ่งเป็นค่า default และรอจน job เสร็จก่อนไปต่อ",
        "Wait for Callback ด้วย .waitForTaskToken โดย job เรียก SendTaskSuccess เอง",
        "Run a Job โดยต่อท้าย resource ด้วย .sync",
        "Wait state ที่ตั้งเวลา 1 ชั่วโมงเผื่อให้ job เสร็จก่อนไปต่อ"
      ],
      "answerIndex": 2,
      "explanation": "**Run a Job (.sync)** เรียกแล้ว **รอจน job เสร็จ** (ECS task, Batch, Glue) โดย Step Functions จัดการรอให้ · Request Response (default) เรียกแล้วไปต่อทันทีไม่รอ · .waitForTaskToken ต้องมีผู้เรียก SendTaskSuccess เองซึ่งต้องเขียนโค้ดเพิ่ม · Wait state เดาเวลาแน่นอน อาจนานเกินหรือสั้นไป"
    },
    {
      "q": "worker ที่รันบนเซิร์ฟเวอร์ on-premises ต้องรับงานจาก Step Functions ซึ่งใช้เวลาหลายชั่วโมง แล้วรายงานผลกลับ ต้องการให้ worker เป็นฝ่าย **poll งานเอง** ผ่าน HTTP ควรใช้อะไร?",
      "options": [
        "Task state ที่เรียก Lambda ซึ่งเชื่อมต่อกับ worker ผ่าน VPN เพื่อรอผลลัพธ์นานหลายชั่วโมง",
        "Parallel state ที่มี branch หนึ่งเป็น Wait state เพื่อรอ worker รายงานผลกลับ",
        "Express Workflow ที่ worker ส่งผลกลับภายในเวลา 5 นาทีหลังจากรับงานแล้ว",
        "Activity task ที่ worker เรียก GetActivityTask แล้วส่ง SendTaskSuccess พร้อม taskToken"
      ],
      "answerIndex": 3,
      "explanation": "**Activity** ให้ worker ที่อยู่ที่ไหนก็ได้ (รวม on-prem) **poll ด้วย GetActivityTask** รับ input และ taskToken แล้วรายงานด้วย SendTaskSuccess/Failure · Lambda จำกัดเวลารันและไม่ใช่รูปแบบ poll · Wait state ไม่รับผลจาก worker · Express จำกัด 5 นาที ไม่เหมาะกับงานหลายชั่วโมง"
    },
    {
      "q": "Activity worker ทำงานนานหลายชั่วโมง ทีมต้องการให้ Step Functions **ตรวจพบเร็ว** ถ้า worker ล่มกลางทาง โดยไม่ต้องรอ TimeoutSeconds ทั้งหมดหมด ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง HeartbeatSeconds และให้ worker เรียก SendTaskHeartbeat เป็นระยะ",
        "ตั้ง TimeoutSeconds ให้สั้นที่สุดเท่าที่เป็นไปได้เพื่อให้ตรวจพบเร็วขึ้นได้",
        "ให้ worker เรียก SendTaskHeartbeat เป็นระยะ โดยไม่ตั้ง HeartbeatSeconds ใน state",
        "ตั้ง Catch ด้วย States.ALL ไปยัง state แจ้งเตือนเมื่อ Task ล้มเหลว"
      ],
      "answerIndex": 0,
      "explanation": "**HeartbeatSeconds + SendTaskHeartbeat** ให้ worker แจ้งว่ายังทำงาน ถ้าเงียบเกินเวลา state จะ fail เร็วโดยไม่ต้องรอ TimeoutSeconds ทั้งหมด · TimeoutSeconds สั้นเกินจะตัดงานที่ยังปกติ · ส่ง heartbeat โดยไม่ตั้ง HeartbeatSeconds ใน state ไม่มีการตรวจจับใด ๆ · Catch ทำงานหลัง state fail แล้วเท่านั้น ไม่ได้ช่วยให้ตรวจพบ worker ล่มเร็วขึ้น"
    },
    {
      "q": "ระบบประมวลผลคำสั่งซื้อรับ event หลายพันครั้งต่อวินาที แต่ละ workflow ใช้เวลาไม่เกิน 1 นาที และไม่ต้องการ audit history แบบ visual ต้องการ **ต้นทุนต่อ execution ต่ำที่สุด** ควรเลือก workflow type ใด?",
      "options": [
        "Standard Workflow เพราะคิดตาม state transition ซึ่งถูกกว่าเมื่อ workflow สั้นและมี state น้อย",
        "Express Workflow เพราะเหมาะกับงานสั้นปริมาณสูงและคิดตาม execution, duration, memory",
        "Standard Workflow เพราะรับประกัน exactly-once และเหมาะกับ event ที่มีปริมาณสูงมาก",
        "Express Workflow เพราะรันได้นานสูงสุด 1 ปีและมี visual execution history ใน console"
      ],
      "answerIndex": 1,
      "explanation": "**Express** เหมาะกับ **high-volume, short (≤ 5 นาที)** event processing รองรับ execution start rate สูงกว่า Standard มาก และคิดราคาตาม execution + duration + memory · Standard คิดตาม state transition และมี start rate ต่ำกว่า จึงไม่เหมาะกับงานปริมาณสูง · Standard แม้รับประกัน exactly-once แต่ไม่ได้เหมาะกับ event ปริมาณสูงมาก · ข้อ 1 year/visual history เป็นคุณสมบัติของ Standard ไม่ใช่ Express"
    },
    {
      "q": "บริษัทการเงินต้องการ workflow อนุมัติสินเชื่อที่อาจรอคนตรวจสอบหลายวัน ต้องการ audit trail เต็มรูปแบบของทุก state และรับประกันว่าแต่ละ step ทำ **ครั้งเดียวพอดี** ควรเลือก workflow type ใด?",
      "options": [
        "Express Workflow แบบ synchronous ที่รับประกัน exactly-once และเก็บ history ไว้ใน console",
        "Express Workflow แบบ asynchronous ที่รันนานสูงสุด 1 ปีและเก็บ history ใน console",
        "Standard Workflow ที่รันนานสูงสุด 1 ปี มี execution history และ exactly-once",
        "Express Workflow ที่ส่ง log ไป CloudWatch Logs เพื่อใช้เป็น audit trail เต็มรูปแบบ"
      ],
      "answerIndex": 2,
      "explanation": "**Standard**: สูงสุด 1 ปี, **exactly-once**, execution history ใน console สำหรับ audit/debug เหมาะกับ long-running และ human approval · Express จำกัด 5 นาที · Express async = at-least-once, sync = at-most-once ไม่ใช่ exactly-once · Express ไม่มี visual history แบบ Standard ต้องดูจาก CloudWatch Logs"
    },
    {
      "q": "ทีมสร้าง mobile app ที่ต้องการให้ข้อมูลแชตอัปเดตแบบ real-time กับทุกอุปกรณ์ และทำงานต่อได้เมื่อ offline แล้ว sync เมื่อกลับมาออนไลน์ ต้องการเข้าถึงข้อมูลผ่าน **GraphQL** ควรเลือกบริการใด?",
      "options": [
        "Amazon API Gateway REST API ที่ใช้ polling ถี่ ๆ เพื่อดึงข้อมูลใหม่ล่าสุดตามต้องการ",
        "Amazon API Gateway HTTP API ที่ expose Lambda ตัวเดียวเป็น endpoint GraphQL",
        "Amazon API Gateway WebSocket API ที่ให้ Lambda ส่งข้อมูลเข้า connection ของแต่ละ client",
        "AWS AppSync ที่ใช้ GraphQL subscriptions ผ่าน WebSocket และรองรับ offline sync"
      ],
      "answerIndex": 3,
      "explanation": "**AppSync** เป็น managed GraphQL มี **real-time subscriptions (WebSocket)** และ **offline data sync** เหมาะกับ mobile/web · API Gateway REST ไม่มี GraphQL subscription ในตัว ต้อง polling · HTTP API + Lambda ต้องสร้าง GraphQL และ real-time เอง · WebSocket API ส่งข้อมูลเข้า connection ได้ แต่ไม่ใช่ GraphQL และไม่มี offline sync ในตัว"
    },
    {
      "q": "ทีมสร้าง AppSync API ที่ต้องรองรับทั้งผู้ใช้แอปที่ล็อกอินผ่าน Cognito และ service ภายในที่เรียกด้วย IAM credentials **ใน API เดียวกัน** ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง multiple authorization modes โดยใช้ AMAZON_COGNITO_USER_POOLS เป็นหลักและเพิ่ม AWS_IAM",
        "สร้าง AppSync API สองตัวแยกกัน เพราะ API หนึ่งตัวตั้ง authorization mode ได้เพียงแบบเดียวเท่านั้น",
        "ใช้ API_KEY อย่างเดียวและให้ทั้งผู้ใช้แอปกับ service ภายในส่ง key เดียวกันมาในทุก request",
        "ใช้ OPENID_CONNECT อย่างเดียวและให้ service ภายในขอ token จาก IdP ภายนอก"
      ],
      "answerIndex": 0,
      "explanation": "AppSync รองรับ **multiple authorization modes ใน API เดียว** เช่น `AMAZON_COGNITO_USER_POOLS` เป็น primary และ `AWS_IAM` สำหรับ service ภายใน และระบุ mode ระดับ field ด้วย directive เช่น `@aws_iam` ได้ · ไม่จำเป็นต้องแยก API · API_KEY เหมาะ dev/public ไม่ใช่ production ที่ต้องปลอดภัย · OIDC อย่างเดียวไม่เหมาะกับ service ที่ใช้ IAM"
    },
    {
      "q": "ทีมต้องการเปิด AppSync API ให้ทดสอบจาก frontend ในช่วงพัฒนา โดยยังไม่ได้ตั้ง identity provider และ **ไม่ต้องการ setup เพิ่ม** ควรใช้ authorization mode ใด และข้อควรระวังคืออะไร?",
      "options": [
        "AWS_IAM เพราะ frontend ใช้ SigV4 ได้ทันทีโดยยังไม่ต้องมี credentials ของผู้ใช้",
        "API_KEY เหมาะกับ dev/testing หรือ public ชั่วคราว แต่ไม่ควรใช้ใน production",
        "AMAZON_COGNITO_USER_POOLS เพราะใช้งานได้ทันทีโดยยังไม่ต้องมี user pool หรือผู้ใช้",
        "AWS_LAMBDA เพราะไม่ต้องเขียนโค้ด authorizer เพิ่มเลยและตั้งค่าได้ทันที"
      ],
      "answerIndex": 1,
      "explanation": "**API_KEY** เหมาะกับ dev/testing หรือ public ชั่วคราว แต่ไม่ควรใช้ใน production ที่ต้องความปลอดภัยสูง · AWS_IAM ต้องมี credentials ที่ถูกต้องจากผู้เรียก · Cognito User Pools ต้องมี pool และผู้ใช้ก่อน ซึ่งโจทย์ยังไม่ได้ตั้ง · AWS_LAMBDA ต้องเขียน custom authorization logic เอง"
    },
    {
      "q": "ทีมต้องการใช้ domain `api.example.com` กับ AppSync API แทน URL เริ่มต้น และอยู่ใน region ap-southeast-1 ต้องเตรียม certificate อย่างไร?",
      "options": [
        "ขอ ACM certificate ใน ap-southeast-1 เพราะ AppSync API อยู่ region เดียวกับที่ทีมใช้งานอยู่",
        "ขอ ACM certificate ใน us-east-1 แล้วชี้ DNS ไปที่ endpoint เดิมของ AppSync API โดยตรงเลย",
        "ขอ ACM certificate ใน us-east-1 เพราะ AppSync สร้าง CloudFront distribution ให้ แล้วชี้ DNS ไปที่นั้น",
        "ใช้ certificate ที่ import เข้า IAM server certificate store แล้วผูกกับ custom domain ของ AppSync"
      ],
      "answerIndex": 2,
      "explanation": "AppSync custom domain สร้าง **CloudFront distribution** ให้เอง จึงต้องใช้ **ACM certificate ใน us-east-1** และสร้าง DNS record ชี้ไป distribution นั้น · certificate ใน region อื่นใช้ไม่ได้ · ชี้ DNS ไป endpoint เดิมจะไม่ผ่าน distribution ที่ผูก certificate · IAM certificate store ไม่ใช่วิธีที่ AppSync รองรับ"
    },
    {
      "q": "ทีมต้องการ deploy frontend web app (React) จาก Git repository พร้อม CI/CD อัตโนมัติ และเพิ่ม backend แบบ serverless เช่น auth และ storage ได้เร็วโดย **ไม่ตั้ง infrastructure เองทั้งหมด** ควรเลือกอะไร?",
      "options": [
        "AWS Elastic Beanstalk ที่ deploy แอปบน EC2 พร้อม CI/CD จาก Git ในตัวเองได้",
        "AWS CodeDeploy ที่ deploy artifact ไปยัง S3 พร้อมสร้าง auth backend ให้ครบ",
        "AWS CodePipeline ที่ build และ deploy ขึ้น S3 โดยทีมสร้าง Cognito, API และ storage เองทั้งหมด",
        "AWS Amplify ซึ่งมี Hosting พร้อม CI/CD และเชื่อม Cognito, AppSync, S3 ได้"
      ],
      "answerIndex": 3,
      "explanation": "**Amplify** คือชุดเครื่องมือ full-stack web/mobile: **Hosting + CI/CD จาก Git** และ backend ที่เชื่อม **Cognito, AppSync/API Gateway, S3** ได้รวดเร็ว · Elastic Beanstalk เน้นแอปบน EC2/server ไม่ใช่ frontend + serverless backend · CodeDeploy ใช้ deploy artifact ไม่สร้าง backend · CodePipeline เป็นเครื่องมือ CI/CD ทีมต้องสร้าง backend เองทั้งหมด"
    },
    {
      "q": "ทีมใช้ Amplify DataStore ในแอปมือถือที่ผู้ใช้มักอยู่ในที่สัญญาณไม่ดี ต้องการให้แอปอ่านเขียนข้อมูลได้ตลอดแล้ว sync กับ cloud เมื่อออนไลน์ ฝั่ง cloud ใช้บริการใดเป็นตัว sync?",
      "options": [
        "AWS AppSync ซึ่ง DataStore ใช้ sync ข้อมูลระหว่างอุปกรณ์กับ cloud อัตโนมัติ",
        "Amazon Cognito Sync ซึ่งเป็นบริการหลักที่ DataStore ใช้ sync ข้อมูลของผู้ใช้",
        "AWS Step Functions ซึ่ง DataStore ใช้ประสานการ sync ข้อมูลระหว่างอุปกรณ์",
        "Amazon SQS ซึ่ง DataStore ใช้เป็นคิวพักข้อมูลที่เปลี่ยนระหว่างอุปกรณ์ offline"
      ],
      "answerIndex": 0,
      "explanation": "**DataStore** เป็น on-device storage ที่ sync กับ cloud ผ่าน **AppSync** อัตโนมัติและรองรับ offline · Cognito Sync เป็นบริการรุ่นเก่า ไม่ใช่ตัว sync ที่ DataStore ใช้ · Step Functions เป็น workflow ไม่ใช่ตัว sync ข้อมูลแอป · SQS ไม่ใช่กลไกที่ DataStore ใช้"
    },
    {
      "q": "ทีมออกแบบ state machine ที่ต้องเลือกเส้นทางตามค่า `orderTotal` ใน input เช่น ถ้ามากกว่า 10,000 ให้ไปขั้นตอนอนุมัติ ถ้าไม่ถึงให้ไปจัดส่งทันที ต้องการ **ไม่เรียก Lambda เพื่อเช็คเงื่อนไข** ควรใช้ state ใด?",
      "options": [
        "Pass state ที่ใส่ค่า orderTotal ลงใน output แล้วให้ state ถัดไปตัดสินใจเอง",
        "Choice state ที่ใช้ NumericGreaterThan กับ `$.orderTotal` เพื่อเลือก Next",
        "Wait state ที่ตั้ง Timestamp ตามค่า orderTotal เพื่อแยกเส้นทางตามจำนวนเงิน",
        "Task state ที่เรียก Lambda ขนาดเล็กเพื่อเช็คค่า orderTotal แล้วคืนชื่อ state ถัดไป"
      ],
      "answerIndex": 1,
      "explanation": "**Choice** ทำ branching จากเงื่อนไขของ input (เช่น NumericGreaterThan, StringEquals) ได้โดยไม่ต้องเรียก Lambda · Pass ไม่ตัดสินใจ แค่ส่งผ่านหรือ transform · Wait หน่วงเวลา ไม่เลือกเส้นทาง · Task ที่เรียก Lambda เช็คเงื่อนไขขัดกับเงื่อนไขของโจทย์"
    },
    {
      "q": "ทีมต้องการเริ่ม Step Functions execution เมื่อมีไฟล์ใหม่เข้า S3 และเมื่อมี request เข้า API Gateway จุดเริ่มต้นเหล่านี้ใช้ API ใดของ Step Functions ในการเริ่ม workflow?",
      "options": [
        "CreateActivity API ที่สร้าง activity ขึ้นมาเพื่อรับ event จาก API Gateway",
        "SendTaskSuccess API ที่ API Gateway หรือ EventBridge เรียกเพื่อเริ่ม workflow",
        "StartExecution API ที่ถูกเรียกจาก API Gateway หรือ EventBridge เป็น trigger",
        "GetActivityTask API ที่ EventBridge เรียกเพื่อดึง input มาเริ่ม workflow"
      ],
      "answerIndex": 2,
      "explanation": "เริ่ม execution ด้วย **StartExecution** ซึ่งเรียกตรงหรือ trigger จาก **API Gateway/EventBridge** ได้ · CreateActivity ใช้สร้าง activity (worker) ไม่ใช่เริ่ม workflow · SendTaskSuccess ใช้รายงานผล task ที่รออยู่ ไม่ได้เริ่ม execution · GetActivityTask ใช้โดย worker เพื่อรับงานจาก activity"
    },
    {
      "q": "ทีมกำลังพิจารณา Step Functions Standard สำหรับงาน ETL ที่รันครั้งละ 10 วินาที แต่ถูกเรียกหลายพันครั้งต่อวินาที และต้องการลดค่าใช้จ่ายที่คิดตามจำนวน state transition ควรปรับอย่างไร?",
      "options": [
        "เปลี่ยนเป็น Standard Workflow ที่เพิ่ม Parallel state เพื่อลดจำนวน state transition ต่อ execution",
        "คง Standard Workflow ไว้แต่ใช้ Distributed Map รวมงานหลายรายการไว้ใน execution เดียว",
        "เปลี่ยนเป็น Activity task เพื่อให้ worker ภายนอกคิดค่าใช้จ่ายแทน Step Functions",
        "เปลี่ยนเป็น Express Workflow เพราะเหมาะกับงานสั้นปริมาณสูงและคิดตาม execution กับ duration"
      ],
      "answerIndex": 3,
      "explanation": "งานสั้นปริมาณสูง (หลายพันต่อวินาที เกิน start rate ของ Standard) → **Express** ที่ราคาตาม **execution + duration + memory** ไม่ใช่ state transitions · Parallel ไม่ลดจำนวน transition ตามที่ต้องการและไม่แก้ปัญหา rate · Distributed Map ใน Standard ยังคิดตาม state transition · Activity ยังเป็น state ใน Standard และยังนับ transition"
    }
  ],
  "examQuestions": [
    {
      "q": "บริษัท e-commerce แห่งหนึ่งประมวลผลคำสั่งซื้อด้วย Lambda 5 ฟังก์ชันที่ต้องรันเรียงตามลำดับ ปัจจุบันฟังก์ชันแรกเรียกฟังก์ชันถัดไปด้วย SDK ภายในโค้ด ทำให้เมื่อขั้นตอนกลางล้มเหลวทีมต้องไล่ดู log ของหลายฟังก์ชันเพื่อหาว่าหยุดที่ขั้นตอนไหน นอกจากนี้ทีมยังต้อง retry เฉพาะ error ชั่วคราวและอยากเห็นสถานะแต่ละขั้นตอนเป็นภาพ ทีมต้องการเปลี่ยนสถาปัตยกรรมเพื่อ **ลดโค้ด orchestration ที่ต้องดูแลเองให้น้อยที่สุด**",
      "options": [
        "สร้าง Amazon SQS queue คั่นระหว่างทุกฟังก์ชัน แล้วตั้ง event source mapping พร้อม redrive policy ไป DLQ ของแต่ละคิวไว้ด้วย",
        "เก็บสถานะแต่ละขั้นตอนไว้ใน DynamoDB table แล้วให้ทุกฟังก์ชันอ่านสถานะก่อนทำงานและเรียกขั้นตอนถัดไปต่อด้วยตัวเอง",
        "สร้าง state machine ใน AWS Step Functions ที่เรียก Lambda แต่ละตัวเป็น Task state พร้อมกำหนด `Retry` และ `Catch` ในนิยาม",
        "ใช้ Amazon EventBridge rule ต่อเป็นสายให้ฟังก์ชันหนึ่ง publish event เพื่อ trigger ฟังก์ชันถัดไปตามลำดับที่กำหนดไว้ในแต่ละ rule"
      ],
      "answerIndex": 2,
      "explanation": "Step Functions ให้นิยามลำดับ, Retry/Catch และมี visual execution history ใน console โดยไม่ต้องเขียนโค้ดควบคุมลำดับเอง จึงตรงกับ constraint ที่สุด · SQS คั่นแต่ละขั้นตอนช่วยเรื่อง buffering แต่ไม่มีภาพรวมของ workflow ทั้งสาย และยังต้องเขียน logic ส่งต่อ/ติดตามสถานะเองในทุกฟังก์ชัน · DynamoDB เก็บสถานะ ทำให้ทีมต้องเขียนและดูแล state machine เองทั้งหมด ซึ่งเพิ่มโค้ด orchestration แทนที่จะลด · EventBridge chaining ให้ loose coupling แต่ไม่มี retry ตามชนิด error ต่อขั้นตอน และไม่มี execution history แบบเรียงลำดับให้ debug"
    },
    {
      "q": "ทีม data engineering ของบริษัทสื่อออกแบบ workflow ประมวลผลภาพ โดยขั้นตอนแรกอ่านรายการไฟล์ภาพจาก S3 prefix หนึ่งแล้วส่งออกเป็น JSON array ซึ่งจำนวนไฟล์ในแต่ละวันไม่เท่ากัน ตั้งแต่หลักสิบถึงหลักพัน ขั้นตอนถัดไปต้องรัน Lambda เดียวกันกับไฟล์แต่ละไฟล์แบบขนาน และ workflow ถูกเรียกด้วย Standard Workflow อยู่แล้ว ทีมต้องการ state ที่ **รองรับจำนวน item ที่ไม่รู้ล่วงหน้าโดยไม่ต้องแก้นิยามทุกครั้ง**",
      "options": [
        "Parallel state ที่กำหนด branch ไว้ล่วงหน้าตามจำนวนไฟล์ แล้วให้แต่ละ branch เรียก Lambda ตัวเดียวกัน",
        "Choice state ที่ตรวจความยาวของ array แล้วเลือกเส้นทางไป Task state ที่เหมาะกับจำนวนไฟล์นั้น",
        "Task state ที่เรียก Lambda ตัวเดียวและให้ Lambda นั้นวนลูปประมวลผลไฟล์ทั้งหมดใน array ภายในโค้ด",
        "Map state ที่ชี้ `ItemsPath` ไปยัง array นั้น และกำหนด `ItemProcessor` เป็น Task ที่เรียก Lambda"
      ],
      "answerIndex": 3,
      "explanation": "Map state วนรัน sub-workflow เดียวกันกับทุก item ใน array และรองรับจำนวน item ที่เปลี่ยนไปได้ในแต่ละ execution จึงตอบโจทย์นี้ · Parallel state ต้องนิยามจำนวน branch คงที่ใน state machine ทำให้ปรับตามจำนวนไฟล์ไม่ได้ · Choice state เป็นเพียงการเลือกเส้นทางหนึ่งเส้นตามเงื่อนไข ไม่ได้ทำซ้ำกับแต่ละ item · การวนลูปในโค้ด Lambda ตัวเดียวเสี่ยงชน timeout สูงสุด 30 นาที ไม่ได้ขนานแบบ managed และเสียทั้ง retry/visibility ต่อไฟล์ที่ Step Functions ให้"
    },
    {
      "q": "แอปตรวจสอบคำขอสินเชื่อต้องเรียกบริการภายใน 3 ตัวคือ ตรวจสต็อกวงเงิน, ตรวจประวัติเครดิต และคำนวณค่าธรรมเนียม ซึ่งไม่ขึ้นต่อกันและต้องรันพร้อมกันทุกครั้งเพื่อลดเวลารวม จากนั้นต้องรวมผลลัพธ์ทั้งสามเป็นข้อมูลชุดเดียวก่อนส่งต่อให้ขั้นตอนตัดสินใจ ทีมใช้ Step Functions อยู่แล้ว และจำนวนบริการเป็น **3 ตัวคงที่ไม่เปลี่ยน** ต้องการวิธีที่ **เหมาะสมและเรียบง่ายที่สุด**",
      "options": [
        "Parallel state ที่มี 3 branch โดยผลลัพธ์ของทุก branch ถูกรวมเป็น array เป็น output ของ state",
        "Map state ที่วนตาม array ชื่อบริการ 3 ตัวซึ่งกำหนดเป็น input คงที่ และใช้ `MaxConcurrency` ให้เท่ากับ 3",
        "Task state 3 ตัวที่เชื่อมกันด้วย `Next` แล้วใช้ `ResultPath` เก็บผลของแต่ละตัวสะสมไว้ใน input เดียวกัน",
        "Lambda ตัวเดียวที่เรียกบริการทั้ง 3 ด้วย thread แล้วรวมผลเอง โดย Step Functions มีเพียง Task state เดียว"
      ],
      "answerIndex": 0,
      "explanation": "Parallel state รัน branch ที่ต่างกันพร้อมกัน แล้วส่งผลรวมเป็น array เรียงตามลำดับ branch เหมาะกับงานต่างชนิดที่จำนวนคงที่ · Map state เหมาะกับการรัน step ชุดเดียวกันกับแต่ละ item ไม่ใช่ 3 งานที่ต่างกัน จึงต้องแตกเงื่อนไขเพิ่มเอง · Task ต่อกันด้วย Next รันแบบเรียงลำดับ จึงไม่ลดเวลารวมตามที่ต้องการ · Lambda เดียวทำ multithreading ทำให้ย้ายภาระ orchestration ไปไว้ในโค้ด และเสีย retry/catch แยกต่อบริการ"
    },
    {
      "q": "ใน state machine ของระบบแจ้งเตือนขนส่ง Task state หนึ่งเรียก Lambda ที่ต่อ API ของบริษัทขนส่งภายนอก ซึ่งมักล้มเหลวชั่วคราวเนื่องจาก rate limit ทีมต้องการให้ลองใหม่ได้สูงสุด 3 ครั้งโดยเว้นช่วงเพิ่มขึ้นเรื่อย ๆ และถ้ายังไม่สำเร็จให้ย้ายไป state ชื่อ `NotifyFailure` เพื่อส่ง SNS ทีมไม่ต้องการเพิ่ม state ใหม่เพื่อวนลูปเอง จึงต้องเลือก **การตั้งค่าที่ถูกต้องบน Task state เดียว**",
      "options": [
        "กำหนด `Catch` ด้วย `ErrorEquals: [\"States.ALL\"]` และ `Next` เป็น `NotifyFailure` พร้อมตั้ง `BackoffRate` ภายใน Catch",
        "กำหนด `Retry` ด้วย `IntervalSeconds`, `MaxAttempts: 3`, `BackoffRate` แล้วกำหนด `Catch` ให้ `Next` เป็น `NotifyFailure`",
        "กำหนด `Retry` ด้วย `MaxAttempts: 3` และ `BackoffRate` เท่านั้น แล้วให้ state ถัดไปตรวจ error จาก output เพื่อส่ง SNS",
        "เพิ่ม Choice state หลัง Task ที่ตรวจตัวนับรอบแล้ววนกลับ Task เดิมสูงสุด 3 รอบก่อนไป `NotifyFailure`"
      ],
      "answerIndex": 1,
      "explanation": "Retry ทำหน้าที่ลองซ้ำพร้อม backoff ส่วน Catch ทำงานหลัง retry หมดแล้วจึงส่งต่อไป fallback state ดังนั้นต้องใช้คู่กันบน Task เดียว · Catch อย่างเดียวไม่มี retry หรือ backoff เลย (BackoffRate เป็นฟิลด์ของ Retry) จึงไปที่ NotifyFailure ทันทีเมื่อล้มครั้งแรก · Retry อย่างเดียวเมื่อหมดครั้งแล้วจะ fail ทั้ง execution ไม่ได้ไป state ถัดไปเอง ถ้าไม่มี Catch · Choice วนลูปต้องเขียนตัวนับและ backoff เองจึงเพิ่มความซับซ้อนซึ่งทีมไม่ต้องการ"
    },
    {
      "q": "ทีมแพลตฟอร์มชำระเงินตั้ง `Catch` บน Task state ที่เรียกระบบตัดบัตร เพื่อส่ง error ไปยัง state `HandleFailure` ซึ่งต้องใช้ข้อมูลคำสั่งซื้อเดิม เช่น `orderId` และ `amount` ร่วมกับรายละเอียด error เพื่อเขียนลงตารางบันทึก แต่หลังเพิ่ม Catch พบว่า input ที่ `HandleFailure` ได้รับมีเพียง `Error` กับ `Cause` เท่านั้น และข้อมูลคำสั่งซื้อหายไป ต้องแก้โดย **ไม่เปลี่ยน state ปลายทาง**",
      "options": [
        "เพิ่ม `ResultPath: \"$\"` ใน Catch เพื่อให้ error ถูกผนวกเข้าไปกับ input เดิมของ workflow โดยอัตโนมัติ",
        "เพิ่ม `InputPath: \"$.error\"` ใน Task state เพื่อให้ error ถูกส่งต่อพร้อมข้อมูลเดิมของ workflow ไปยัง state ถัดไป",
        "เพิ่ม `ResultPath: \"$.error\"` ใน Catch เพื่อให้ error ถูกแทรกเข้าไปใน input เดิมที่ฟิลด์ `error`",
        "เพิ่ม `OutputPath: \"$.orderId\"` ใน Task state เพื่อคงข้อมูลคำสั่งซื้อไว้ก่อนเกิด error"
      ],
      "answerIndex": 2,
      "explanation": "เมื่อ Catch ไม่ระบุ ResultPath (หรือเป็น `$`) error output จะแทนที่ input ทั้งหมด การตั้ง `$.error` ทำให้ error ถูกใส่เป็นฟิลด์หนึ่งใน input เดิมจึงเก็บ orderId และ amount ไว้ได้ · `ResultPath: \"$\"` เป็นค่า default ที่ทำให้ error ทับ input ทั้งก้อน ซึ่งเป็นสาเหตุของปัญหา · InputPath ใช้กรอง input ก่อนเข้า state ไม่ได้กำหนดว่า error ของ Catch จะไปอยู่ที่ใด · OutputPath กรอง output ของ state เองและไม่มีผลต่อรูปแบบข้อมูลที่ Catch ส่งไป fallback"
    },
    {
      "q": "ทีมสร้าง state machine สำหรับ onboard ลูกค้า โดย Task state หนึ่งเรียก API ของพาร์ตเนอร์ภายนอกผ่าน HTTP endpoint ซึ่งอาจล้มเหลวด้วยหลายสาเหตุ เช่น หมดเวลา, ไม่มีสิทธิ์เรียก หรือ Lambda ส่งข้อผิดพลาดแบบ custom ที่ชื่อเปลี่ยนไปตามเวอร์ชัน ทีมต้องการให้ทุกกรณีตกไปที่ fallback state เดียวสำหรับส่งอีเมลแจ้งทีมซัพพอร์ต และ **ไม่อยากแก้ state machine ทุกครั้งที่มีชื่อ error ใหม่**",
      "options": [
        "ระบุ `ErrorEquals: [\"States.TaskFailed\"]` ใน `Catch` ที่ชี้ไปยัง fallback state",
        "ระบุ `ErrorEquals: [\"States.Timeout\", \"States.Permissions\"]` ใน `Catch` ที่ชี้ไปยัง fallback state",
        "ระบุ `ErrorEquals` เป็นชื่อ error แบบ custom ทุกตัวที่ทีมเคยพบ แล้วอัปเดตรายการเมื่อมี error ใหม่",
        "ระบุ `ErrorEquals: [\"States.ALL\"]` ใน `Catch` ที่ชี้ไปยัง fallback state"
      ],
      "answerIndex": 3,
      "explanation": "`States.ALL` เป็น wildcard ที่จับ error ทุกชนิด จึงรองรับ error ชื่อใหม่โดยไม่ต้องแก้ state machine และควรวางไว้เป็น Catcher สุดท้ายเสมอ · `States.TaskFailed` เป็น wildcard จับ error ของ Task ทุกชนิด **ยกเว้น `States.Timeout`** ซึ่งโจทย์มีกรณีหมดเวลาด้วย จึงไม่ครอบคลุม · การระบุ Timeout กับ Permissions ครอบคลุมเพียงสองประเภท ยังพลาด error แบบ custom จาก Lambda · การไล่ระบุชื่อเองทำให้ต้องแก้นิยามทุกครั้งที่ชื่อเปลี่ยน ซึ่งขัดกับ constraint โดยตรง"
    },
    {
      "q": "บริษัทประกันภัยมี workflow ออกกรมธรรม์ที่ต้องส่งอีเมลขออนุมัติไปยังผู้จัดการ ผู้จัดการจะกดลิงก์ในเว็บซึ่งอาจใช้เวลาหลายวัน เว็บนั้นเรียก API Gateway และ Lambda ที่ทีมเขียนไว้ เมื่อได้รับการอนุมัติ workflow ต้องไปต่อทันที ทีมต้องการหยุด execution ไว้โดย **ไม่ต้องมีส่วนใด poll สถานะ และไม่ต้องกำหนดเวลารอตายตัว**",
      "options": [
        "ใช้ integration pattern `.waitForTaskToken` ส่ง task token ไปในอีเมล แล้วให้ Lambda เรียก `SendTaskSuccess` พร้อม token เมื่อกดอนุมัติ",
        "ใช้ `Wait` state ตั้งเวลา 3 วัน แล้วให้ state ถัดไปตรวจผลการอนุมัติจากตารางใน DynamoDB ที่เว็บอัปเดตไว้ก่อนหน้า",
        "ใช้ pattern Request Response เรียก SNS ส่งอีเมล แล้วให้ Lambda ตัวใหม่ตรวจสถานะการอนุมัติทุก 5 นาทีด้วย EventBridge schedule",
        "ใช้ pattern `.sync` เรียก Lambda ที่ส่งอีเมลและรอจน Lambda ตอบ แล้วให้ Lambda นั้นค้างรอผลอนุมัติจากผู้จัดการต่อไปเรื่อย ๆ"
      ],
      "answerIndex": 0,
      "explanation": "`.waitForTaskToken` หยุด execution จนกว่าจะมี SendTaskSuccess/SendTaskFailure พร้อม token ซึ่งเหมาะกับการรอคนหรือระบบภายนอกที่ใช้เวลาไม่แน่นอน · Wait state หน่วงตามเวลาที่ตั้งไว้และต้องพึ่ง polling จาก DynamoDB จึงขัดกับข้อกำหนดทั้งสองข้อ · Request Response ไปต่อทันทีโดยไม่รอผล และการ poll ด้วย EventBridge เป็นสิ่งที่ไม่ต้องการ · การให้ Lambda ค้างรอผลอนุมัติเป็นหลายวันเป็นไปไม่ได้เพราะ Lambda รันสูงสุด 30 นาที"
    },
    {
      "q": "ทีมวิเคราะห์ข้อมูลมี workflow ที่ต้องส่งงานประมวลผลไปยัง AWS Batch job ซึ่งปกติรัน 20-40 นาที จากนั้นรวมผลลัพธ์จาก S3 ใน state ถัดไป ปัจจุบันทีมเรียก Batch ด้วยการตั้ง Task state แบบค่าเริ่มต้นแล้วเขียน Lambda คอย poll ด้วย `DescribeJobs` ทุก 1 นาทีใน loop แต่ค่าบำรุงรักษาสูง ทีมต้องการเปลี่ยนวิธีเพื่อ **ตัด loop polling ออกโดยใช้ความสามารถของ Step Functions เอง**",
      "options": [
        "เปลี่ยน resource เป็นแบบ `.waitForTaskToken` และให้ container ใน Batch job เรียก `SendTaskSuccess` เองเมื่อเสร็จ",
        "เปลี่ยน resource ของ Task เป็นแบบ Run a Job โดยลงท้ายด้วย `.sync` เช่น `arn:aws:states:::batch:submitJob.sync`",
        "คงรูปแบบ Request Response เดิมแล้วเพิ่ม `TimeoutSeconds` ให้ยาวกว่าเวลารันสูงสุดของ job เพื่อให้ state รอจนเสร็จ",
        "คงรูปแบบ Request Response แล้วเพิ่ม Wait state 40 นาทีก่อนไป state ที่อ่านผลจาก S3"
      ],
      "answerIndex": 1,
      "explanation": "`.sync` ทำให้ Step Functions จัดการ polling/รอสถานะของ Batch job ให้เองและไปต่อเมื่อ job จบ จึงตัด loop ของทีมออกได้ · `.waitForTaskToken` ใช้ได้จริงแต่ต้องแก้ container ให้เรียก API กลับพร้อม token ซึ่งเพิ่มโค้ดและความรับผิดชอบ ไม่ใช่วิธีที่เรียบง่ายที่สุดสำหรับ service ที่รองรับ .sync · Request Response ไปต่อทันทีหลังส่งงานโดยไม่รอ job ต่อให้ตั้ง Timeout ก็ไม่ทำให้รอผล · Wait state ตายตัวเสี่ยงอ่านผลก่อน job เสร็จหรือเสียเวลารอเกินจำเป็น"
    },
    {
      "q": "โรงงานแห่งหนึ่งมีโปรแกรมตรวจสอบคุณภาพรันบนเซิร์ฟเวอร์ใน data center ของตัวเอง ซึ่งไม่เปิด inbound port ใด ๆ จากอินเทอร์เน็ต งานแต่ละชิ้นใช้เวลาหลายชั่วโมง และ workflow บน AWS ต้องหยุดรอจนโปรแกรมนี้ส่งผลกลับ ทีมต้องการให้ตัวโปรแกรมเป็นฝ่าย **เริ่มติดต่อมารับงานเองผ่าน HTTPS ขาออกเท่านั้น**",
      "options": [
        "ให้ Task ใช้ Lambda ที่เชื่อม VPN หรือ Direct Connect เข้าไปเรียกเซิร์ฟเวอร์ของโรงงานเพื่อสั่งงาน",
        "ตั้ง Task state ที่ publish ข้อความเข้า SNS topic โดยมีเซิร์ฟเวอร์ subscribe ผ่าน HTTPS endpoint ที่เปิดรับจากภายนอก",
        "สร้าง Activity ใน Step Functions ให้ worker เรียก `GetActivityTask` เพื่อรับงานแล้วส่งผลด้วย `SendTaskSuccess` พร้อม `taskToken`",
        "ใช้ ECS task แบบ `.sync` ที่ต่อ VPN ไปยังเซิร์ฟเวอร์ของโรงงานเพื่อส่งงานและรอผล"
      ],
      "answerIndex": 2,
      "explanation": "Activity ออกแบบมาให้ worker ที่อยู่ที่ไหนก็ได้ poll งานผ่าน HTTPS ขาออก และรายงานผลด้วย token ได้โดยไม่ต้องเปิด inbound · Lambda ผ่าน VPN เป็นฝ่ายเรียกเข้าไปหาเซิร์ฟเวอร์ และถูกจำกัดที่ 30 นาที จึงรองรับงานหลายชั่วโมงไม่ได้ · SNS HTTPS subscription ต้องให้เซิร์ฟเวอร์เปิดรับ request จากภายนอก ซึ่งขัดกับ constraint เรื่อง inbound · ECS task แบบ .sync ยังต้องมี container ตัวกลางที่ต่อเข้าเซิร์ฟเวอร์เอง เพิ่ม infrastructure และไม่ใช่การให้ worker มา poll งาน"
    },
    {
      "q": "worker ของระบบเรนเดอร์วิดีโอรับงานผ่าน Step Functions Activity และแต่ละงานรันนาน 6 ชั่วโมง ที่ผ่านมามี instance ถูก terminate กลางคันจน workflow ค้างรอเต็ม `TimeoutSeconds` ที่ตั้งไว้ 8 ชั่วโมงถึงจะ fail ทีมต้องการให้ execution **ตรวจพบ worker ที่หายไปภายในไม่กี่นาที** โดยยังคงให้งานปกติใช้เวลาได้เต็ม 6 ชั่วโมง",
      "options": [
        "ลด `TimeoutSeconds` ของ state ลงเหลือ 10 นาที และให้ worker เรียก `SendTaskSuccess` ซ้ำทุก 5 นาทีเพื่อต่ออายุ",
        "ตั้ง `Retry` พร้อม `ErrorEquals` เป็น `States.Timeout` และ `MaxAttempts` ให้เหมาะสมบน state เดิมเพื่อให้ตรวจพบเร็ว",
        "เพิ่ม Catch บน state เดิมโดยตั้ง `States.ALL` ไป fallback state ที่เรียก `DescribeInstances` ตรวจสถานะ worker",
        "กำหนด `HeartbeatSeconds` บน Activity task state และให้ worker เรียก `SendTaskHeartbeat` เป็นระยะระหว่างทำงาน"
      ],
      "answerIndex": 3,
      "explanation": "HeartbeatSeconds ทำให้ state fail เมื่อไม่ได้รับ SendTaskHeartbeat ภายในช่วงที่กำหนด จึงตรวจจับ worker ล่มได้เร็วโดยไม่ต้องรอ TimeoutSeconds ทั้งก้อน · ลด TimeoutSeconds เหลือ 10 นาทีจะทำให้งานปกติ 6 ชั่วโมงถูก fail ก่อนเวลา และ SendTaskSuccess คือการจบงาน ไม่ใช่การต่ออายุ · Retry ทำงานหลังเกิด error แล้วเท่านั้น ถ้าไม่มี heartbeat ก็ยังไม่เกิด error จนกว่าจะหมด Timeout เดิม · Catch เป็นการจัดการหลัง fail ไม่ได้ทำให้ตรวจพบเร็วขึ้น"
    },
    {
      "q": "แพลตฟอร์มโฆษณาออนไลน์รับ event การคลิกประมาณ 300,000 รายการต่อวินาทีในช่วงพีก แต่ละ event ผ่านการ validate, enrich และบันทึกลง DynamoDB ซึ่งใช้เวลารวมไม่เกิน 30 วินาที ทีมไม่มีความต้องการดู execution history แบบ visual ใน console เพราะมี log ใน CloudWatch Logs แล้ว และยอมรับได้ถ้า step ถูกประมวลผลซ้ำเป็นครั้งคราว ทีมต้องการเลือก workflow type ที่ **รองรับอัตราสูงและมีต้นทุนต่อ execution ต่ำที่สุด**",
      "options": [
        "Express Workflow เพราะรองรับ execution rate สูงมาก และคิดค่าบริการตามจำนวน execution, duration และ memory",
        "Standard Workflow เพราะคิดตามจำนวน state transition ซึ่งถูกกว่าเมื่อมีเพียงไม่กี่ state ต่อ execution และรองรับ rate เท่ากัน",
        "Standard Workflow ร่วมกับการขอเพิ่ม quota ของ StartExecution เพื่อให้รองรับ 300,000 ต่อวินาที",
        "Express Workflow เพราะเก็บ execution history ตลอดอายุการใช้งานให้ดูแบบ visual ได้ใน console และรับประกัน exactly-once"
      ],
      "answerIndex": 0,
      "explanation": "Express Workflow ออกแบบมาสำหรับ event ปริมาณสูง (มากกว่า 100,000 ต่อวินาที) งานสั้นไม่เกิน 5 นาที และราคาตาม execution/duration/memory ซึ่งถูกกว่าสำหรับงานสั้นจำนวนมหาศาล · Standard จำกัด execution rate ราว 2,000 ต่อวินาทีและคิดตาม state transition จึงทั้งรับไม่ไหวและแพงในปริมาณนี้ · การขอเพิ่ม quota ของ Standard ไม่ได้ทำให้ถึงระดับเป็นแสนต่อวินาทีและยังแพงกว่า · ข้อความว่า Express มี visual history และ exactly-once เป็นข้อเท็จจริงที่ผิด เพราะ Express ใช้ CloudWatch Logs และ async เป็น at-least-once"
    },
    {
      "q": "ธนาคารแห่งหนึ่งสร้าง workflow อนุมัติสินเชื่อ ซึ่งหลังตรวจเอกสารอัตโนมัติจะหยุดรอเจ้าหน้าที่ตรวจสอบซึ่งอาจใช้เวลา 2-7 วัน ฝ่ายกำกับดูแลกำหนดให้ต้องเก็บประวัติการทำงานของทุก state ไว้ตรวจสอบย้อนหลังและต้องไม่ทำขั้นตอนตัดเงินซ้ำ แม้ปริมาณงานมีเพียงหลายร้อยรายการต่อวัน ทีมต้องเลือก workflow type ที่ **ตรงกับข้อกำหนดด้านระยะเวลาและการรับประกันการทำงาน**",
      "options": [
        "Express Workflow แบบ synchronous เพราะรับประกัน at-most-once และเปิด CloudWatch Logs ระดับ ALL เพื่อเก็บประวัติครบทุก state",
        "Standard Workflow เพราะรันได้สูงสุด 1 ปี มี execution history และรับประกัน exactly-once",
        "Express Workflow แบบ asynchronous เพราะ rate สูงกว่าและส่ง log ครบทุก state ไปยัง CloudWatch Logs เพื่อตรวจสอบย้อนหลัง",
        "Express Workflow ที่ต่อกับ Lambda ซึ่งเขียนสถานะทุก state ลง DynamoDB เพื่อให้รันข้ามสัปดาห์ได้ด้วยตัวเอง"
      ],
      "answerIndex": 1,
      "explanation": "Standard รันได้ถึง 1 ปี รองรับการรอคนหลายวัน มี execution history ใน console และ exactly-once ตามที่กำกับดูแลต้องการ · Express sync ให้ at-most-once และจำกัด 5 นาที จึงรอเจ้าหน้าที่หลายวันไม่ได้ ถึง log ครบก็ไม่ช่วยเรื่องระยะเวลา · Express async เป็น at-least-once ซึ่งอาจทำตัดเงินซ้ำ และก็จำกัด 5 นาทีเช่นกัน · การเก็บสถานะลง DynamoDB เพื่อต่อ Express หลายรอบเป็นการสร้าง orchestration เองและยังไม่มี exactly-once ของ Step Functions"
    },
    {
      "q": "สตาร์ทอัพสร้างแอปแชตสำหรับทีมขาย ผู้ใช้ใช้งานบนมือถือที่สัญญาณขาด ๆ หาย ๆ ต้องเห็นข้อความใหม่ทันทีโดยไม่ต้องรีเฟรช และเขียนข้อความได้แม้ออฟไลน์ แล้ว sync เมื่อกลับมาออนไลน์ ฝั่ง backend ต้องการให้ client ระบุเฉพาะฟิลด์ที่ต้องใช้ในแต่ละหน้าจอเพื่อประหยัด bandwidth และข้อมูลอยู่ใน DynamoDB ทีมไม่อยากดูแลเซิร์ฟเวอร์ WebSocket เอง ต้องการ API layer ที่ **ตอบโจทย์ real-time และ offline ด้วย managed service**",
      "options": [
        "Amazon API Gateway WebSocket API ที่ใช้ Lambda จัดการ `$connect` และ `$default` พร้อมเก็บ connection ID ใน DynamoDB",
        "Amazon API Gateway REST API ที่ใช้ Lambda proxy เชื่อม DynamoDB และเปิด caching เพื่อลด latency ของข้อความใหม่",
        "AWS AppSync ที่ใช้ GraphQL subscriptions ผ่าน WebSocket และ resolver ต่อ DynamoDB โดยตรง",
        "Amazon CloudFront ที่ cache ข้อความล่าสุดไว้ที่ edge location และใช้ Lambda@Edge ดึงข้อมูลเพิ่มจาก DynamoDB เมื่อ cache หมดอายุ"
      ],
      "answerIndex": 2,
      "explanation": "AppSync เป็น managed GraphQL ที่มี subscriptions แบบ real-time ผ่าน WebSocket, ให้ client เลือกฟิลด์เอง, resolver ต่อ DynamoDB ได้ตรง และรองรับ offline sync ผ่าน SDK/Amplify DataStore · API Gateway WebSocket ให้ real-time ได้แต่เป็น REST/message ไม่ใช่ GraphQL, ต้องเขียน Lambda และจัดการ connection ID เอง และไม่มี offline sync ในตัว · REST API เป็น request-response ไม่มี push ถึง client การทำ caching ก็ไม่แก้เรื่องข้อความใหม่แบบทันที · CloudFront/Lambda@Edge เหมาะกับ content delivery ไม่ใช่ real-time push หรือ offline sync"
    },
    {
      "q": "ทีมแพลตฟอร์มภายในบริษัทโลจิสติกส์มี AppSync API สำหรับข้อมูลพัสดุ แอปมือถือของพนักงานส่งของล็อกอินผ่าน Cognito user pool ส่วนระบบ batch ภายในที่รันบน ECS ต้องเรียก mutation บางตัวด้วย IAM role ของ task ทีมไม่ต้องการแยกเป็นสอง API เพราะ schema เดียวกัน และต้องการให้ผู้ใช้แอปเห็นเฉพาะ query ที่อนุญาต ขณะที่ mutation ภายในจำกัดสำหรับ IAM เท่านั้น ต้องตั้งค่า **ใน API เดียวและแยกสิทธิ์ตามชนิดผู้เรียก**",
      "options": [
        "ตั้ง default authorization เป็น `AWS_IAM` อย่างเดียวและให้ผู้ใช้แอปแลก Cognito token เป็น IAM credentials ผ่าน Identity pool ก่อนเรียก",
        "ตั้ง `AWS_LAMBDA` เป็น mode เดียว แล้วให้ authorizer function ตรวจทั้ง Cognito token และ SigV4 signature จาก ECS เอง",
        "ตั้ง `API_KEY` เป็น additional mode และฝัง key เดียวกันไว้ทั้งในแอปมือถือและใน task definition ของ ECS",
        "ตั้ง default authorization เป็น `AMAZON_COGNITO_USER_POOLS` และเพิ่ม `AWS_IAM` เป็น additional mode แล้วใช้ `@aws_iam` กำกับ field ที่เปิดให้ IAM"
      ],
      "answerIndex": 3,
      "explanation": "AppSync รองรับ multiple authorization modes ใน API เดียว โดยตั้ง Cognito เป็น default แล้วเพิ่ม IAM เป็น additional และกำกับสิทธิ์ระดับ field ด้วย directive เช่น `@aws_iam` · การใช้ IAM อย่างเดียวบังคับให้ผู้ใช้แอปต้องผ่าน Identity pool เพิ่ม และสูญเสียการกำหนดสิทธิ์ตาม Cognito group โดยตรง · AWS_LAMBDA ต้องเขียนและดูแล authorizer ตรวจสอบเองซึ่งเพิ่มภาระ และ SigV4 ไม่ใช่รูปแบบที่ authorizer รับมาตรวจให้ · API key ใช้ร่วมกันทุกฝ่ายแยกตัวตนไม่ได้และไม่เหมาะกับ production ที่ต้องการความปลอดภัย"
    },
    {
      "q": "นักพัฒนา frontend ของทีมสตาร์ทอัพกำลังต่อ React app เข้ากับ AppSync API ที่เพิ่งสร้างบน sandbox account ทีมยังไม่ได้สร้าง Cognito user pool หรือตัดสินใจเรื่อง identity provider และต้องการให้ frontend เรียก API ได้ภายในวันนี้ด้วยค่าที่ใส่ใน config ของแอป ข้อมูลที่ใช้เป็นข้อมูลทดสอบทั้งหมดและจะลบทิ้ง ทีมต้องเลือก authorization mode ที่ **เริ่มใช้ได้เร็วที่สุดโดยไม่ต้องตั้ง identity system เพิ่ม** และต้องรู้ข้อจำกัดของ mode นั้นด้วย",
      "options": [
        "`API_KEY` เหมาะกับการทดสอบหรือเปิด public ชั่วคราว แต่ key มีอายุกำหนดได้และไม่ควรใช้ใน production ที่ต้องการความปลอดภัยสูง",
        "`AWS_IAM` เพราะ frontend เซ็นด้วย SigV4 ได้ทันที โดยไม่ต้องมี credentials จาก Cognito Identity pool หรือ role ใด ๆ",
        "`OPENID_CONNECT` เพราะ AppSync ออก JWT ให้แอปเองโดยอัตโนมัติ ไม่ต้องมี OIDC provider ภายนอกมาเกี่ยวข้อง",
        "`AWS_LAMBDA` เพราะ AppSync สร้าง authorizer function เริ่มต้นให้และเปิดรับ request จากทุกแหล่งโดยไม่ต้องเขียนโค้ด"
      ],
      "answerIndex": 0,
      "explanation": "API_KEY ไม่ต้องมี identity provider ใด ๆ ใช้ได้ทันทีผ่าน header `x-api-key` เหมาะกับ dev/test แต่ไม่ระบุตัวผู้ใช้และไม่ควรใช้ใน production · AWS_IAM ต้องมี credentials ที่ลงนามได้ ซึ่งฝั่ง browser ต้องได้จาก Cognito Identity pool หรือ role จึงต้องตั้งระบบ identity เพิ่ม · OPENID_CONNECT ต้องมี OIDC provider ที่ออก token อยู่แล้ว AppSync ไม่ออก JWT เอง · AWS_LAMBDA ต้องให้ทีมเขียนและ deploy authorizer เอง AppSync ไม่ได้สร้างให้"
    },
    {
      "q": "บริษัทท่องเที่ยวสร้าง AppSync API ใน region ap-southeast-1 และต้องการให้แอปเรียกผ่านโดเมนของบริษัทคือ `api.example.com` แทน URL เริ่มต้น โดยโดเมนจัดการอยู่ใน Route 53 ทีมมี ACM certificate สำหรับ `*.example.com` ที่ออกไว้แล้วใน ap-southeast-1 สำหรับ ALB ของเว็บไซต์ และต้องการ **เตรียม certificate และ DNS ให้ custom domain ใช้งานได้ถูกต้อง**",
      "options": [
        "ใช้ certificate เดิมใน ap-southeast-1 ผูกกับ custom domain เพราะ AppSync API อยู่ region เดียวกัน แล้วสร้าง alias ไปยัง API",
        "ขอ ACM certificate ใหม่ใน `us-east-1` เพราะ AppSync สร้าง CloudFront distribution ให้ จากนั้นสร้าง DNS record ชี้ไปยัง distribution นั้น",
        "ขอ ACM certificate ใหม่ใน `us-east-1` แต่สร้าง CNAME ชี้ไปที่ endpoint เริ่มต้นของ AppSync API ใน ap-southeast-1 โดยตรง",
        "import certificate เข้า IAM server certificate store ใน ap-southeast-1 แล้วผูกกับ custom domain ของ AppSync"
      ],
      "answerIndex": 1,
      "explanation": "ตามเอกสาร AppSync custom domain ใช้ CloudFront ที่ AWS จัดการให้ จึงต้องใช้ ACM certificate ใน us-east-1 และสร้าง DNS record ชี้ไปที่ CloudFront distribution domain ที่ได้ · certificate ใน ap-southeast-1 ใช้กับ ALB ได้แต่ CloudFront ไม่ใช้ ACM นอก us-east-1 จึงผูกไม่ได้ · การชี้ DNS ไปที่ endpoint เดิมข้าม distribution จะทำให้ TLS ของโดเมนไม่ตรงกับ certificate และไม่ผ่าน custom domain ที่สร้างไว้ · IAM server certificate store เป็นทางเลือกเก่าของ ELB/CloudFront ไม่ใช่วิธีที่ AppSync ใช้"
    },
    {
      "q": "ทีมเล็ก 3 คนของบริษัทค้าปลีกพัฒนาเว็บแอป React ที่เก็บโค้ดใน Git repository และต้องการให้ทุก push ไป branch `main` build และ deploy ขึ้นโฮสติ้งพร้อมสร้าง preview แยกสำหรับแต่ละ pull request นอกจากนี้ยังต้องเพิ่มระบบล็อกอินด้วย Cognito และที่เก็บไฟล์ผู้ใช้บน S3 อย่างรวดเร็วโดยไม่มีคนดูแลโครงสร้างพื้นฐานโดยเฉพาะ ทีมต้องการบริการที่ **รวม hosting, CI/CD และ backend แบบ serverless ไว้ในที่เดียว**",
      "options": [
        "AWS CodePipeline ที่เชื่อม CodeBuild และ CodeDeploy deploy ไป S3 + CloudFront โดยทีมเขียน CloudFormation สร้าง Cognito และ S3 เอง",
        "AWS Elastic Beanstalk ที่ deploy แอปบน EC2 ด้วย Git integration และเพิ่ม Cognito กับ S3 ผ่านไฟล์ `.ebextensions`",
        "AWS Amplify ซึ่งมี Hosting พร้อม CI/CD จาก Git, PR previews และเชื่อม Cognito, AppSync, S3 ได้",
        "AWS App Runner ที่ build และ deploy จาก repository เป็น container service พร้อม auto scaling"
      ],
      "answerIndex": 2,
      "explanation": "Amplify รวม Hosting, CI/CD จาก Git, preview ต่อ PR และ CLI/Console เพื่อเพิ่ม Cognito/AppSync/S3 โดยไม่ต้องตั้ง infrastructure เองทั้งหมด · CodePipeline+CodeBuild+CodeDeploy ทำได้ แต่ทีมต้องประกอบ pipeline และเขียน IaC เองทั้งหมด ซึ่งเพิ่มภาระ · Elastic Beanstalk เป็น platform ของแอปฝั่ง server บน EC2 ไม่ใช่โฮสติ้ง static SPA และไม่มี preview ต่อ PR · App Runner รัน web service แบบ container ไม่ใช่ static hosting และไม่มี backend อย่าง auth/storage ให้"
    },
    {
      "q": "แอปมือถือสำหรับพนักงานตรวจสอบในพื้นที่ห่างไกลสร้างด้วย Amplify ผู้ใช้จดบันทึกการตรวจสอบได้ตลอดแม้ไม่มีสัญญาณหลายชั่วโมง และข้อมูลต้องไปรวมที่ cloud เมื่อกลับมาออนไลน์ โดยหากแก้ record เดียวกันจากสองเครื่องต้องมีกลไก conflict resolution ทีมใช้ Amplify DataStore เป็น data layer ฝั่ง client และต้องรู้ว่า **บริการ AWS ฝั่ง cloud ที่ DataStore ใช้ sync ข้อมูล** คืออะไร",
      "options": [
        "Amazon Cognito Sync ซึ่งเก็บข้อมูลแบบ key-value ของผู้ใช้และ sync ข้ามอุปกรณ์ผ่าน identity pool ที่ตั้งไว้ใน Cognito",
        "AWS DataSync ซึ่งใช้ agent ย้ายข้อมูลระหว่าง on-premises กับ S3 หรือ EFS ตามกำหนดเวลาที่ตั้งไว้ล่วงหน้า",
        "Amazon DynamoDB Streams ที่ push การเปลี่ยนแปลงของตารางไปยังอุปกรณ์ทุกเครื่องของผู้ใช้โดยตรงโดยไม่ผ่านบริการอื่น",
        "AWS AppSync ซึ่งให้ GraphQL API, subscriptions และ conflict resolution สำหรับการ sync จากอุปกรณ์"
      ],
      "answerIndex": 3,
      "explanation": "Amplify DataStore เก็บข้อมูลบนอุปกรณ์และ sync กับ cloud ผ่าน AppSync (GraphQL API ที่มี subscriptions และ conflict resolution) ซึ่งตรงกับโจทย์ · Cognito Sync เป็นบริการ sync ข้อมูลโปรไฟล์ key-value รุ่นเก่า ไม่ใช่ตัว sync ของ DataStore และไม่มี GraphQL/conflict resolution แบบเดียวกัน · AWS DataSync ใช้ย้ายไฟล์ปริมาณมากระหว่างระบบจัดเก็บ ไม่เกี่ยวกับการ sync ข้อมูลแอปมือถือ · DynamoDB Streams ส่ง change record ให้ consumer ฝั่ง server ไม่สามารถ push ตรงไปยังอุปกรณ์มือถือหรือจัดการ offline ได้"
    },
    {
      "q": "ทีมสร้าง state machine สำหรับตรวจสอบคำสั่งซื้อที่รับ input เป็น JSON เช่น `{\"orderId\":\"A1\",\"orderTotal\":15000}` หากยอดเกิน 10,000 บาทต้องส่งต่อให้ขั้นตอนอนุมัติของผู้จัดการ ถ้าไม่เกินให้ไปจัดส่งทันที ปัจจุบันทีมเขียน Lambda เล็ก ๆ เพียงเพื่อเปรียบเทียบตัวเลขแล้วคืนชื่อเส้นทาง ซึ่งเสียค่า invoke และต้อง deploy แยก ทีมต้องการ **ตัดสินใจเส้นทางภายใน state machine โดยตรงโดยไม่ต้องเรียก Lambda**",
      "options": [
        "Choice state ที่ใช้ rule `NumericGreaterThan` กับ `$.orderTotal` ที่ 10000 และกำหนด `Default` เป็นขั้นตอนจัดส่ง",
        "Pass state ที่ใส่ธง `needApproval` ลงใน output ตามค่า `orderTotal` แล้วให้ state ถัดไปอ่านธงนั้นเพื่อเลือกเส้นทางเอง",
        "Parallel state ที่มีสอง branch คือ approval และ shipping แล้วให้แต่ละ branch ข้ามตัวเองตามค่า `orderTotal`",
        "Wait state ที่ตั้ง `SecondsPath` ตาม `$.orderTotal` เพื่อหน่วงเวลาก่อนเข้าเส้นทางที่เหมาะสม"
      ],
      "answerIndex": 0,
      "explanation": "Choice state ประเมินเงื่อนไขบน input เช่น NumericGreaterThan แล้วเลือก Next ได้เองโดยไม่ต้องใช้ Lambda และใช้ Default รองรับกรณีที่ไม่ตรงเงื่อนไขใดเลย · Pass state ไม่มีความสามารถในการตัดสินใจหรือแตกเส้นทางตามค่า มันแค่ส่งผ่าน/แทรกข้อมูล · Parallel รันทุก branch พร้อมกันเสมอ จึงทำให้ทั้ง approval และ shipping ทำงานทั้งคู่ ไม่ใช่การเลือกทางเดียว · Wait state หน่วงเวลาตาม seconds/timestamp ไม่ได้แยกเส้นทางตามจำนวนเงิน"
    },
    {
      "q": "แผนกการตลาดต้องการให้ workflow ประมวลผลภาพทำงานอัตโนมัติ เมื่อมีไฟล์ใหม่อัปโหลดเข้า S3 bucket และเมื่อแอปภายในเรียก endpoint บน API Gateway ที่ทีมเปิดไว้ ทั้งสองแหล่งต้องเริ่ม execution ใหม่ของ state machine เดียวกันโดยส่งข้อมูล input เข้าไป ทีมสงสัยว่า integration จาก S3 ผ่าน EventBridge และจาก API Gateway ต้องเรียก **Step Functions API ตัวใดเพื่อเริ่ม workflow**",
      "options": [
        "`CreateActivity` ซึ่งทั้งสองแหล่งเรียกเพื่อสร้าง activity ใหม่ให้ worker มารับ event ไปประมวลผล",
        "`StartExecution` ซึ่ง EventBridge rule และ API Gateway service integration เรียกพร้อมส่ง input",
        "`SendTaskSuccess` ซึ่งทั้งสองแหล่งเรียกเพื่อส่งข้อมูลเข้า state machine ที่รออยู่ให้เริ่มทำงาน",
        "`StartSyncExecution` ซึ่ง EventBridge เรียกเพื่อรอผลลัพธ์กลับมาสำหรับทุก Standard Workflow"
      ],
      "answerIndex": 1,
      "explanation": "StartExecution เป็น API สำหรับสร้าง execution ใหม่ของ state machine และเป็นสิ่งที่ EventBridge target และ API Gateway AWS service integration เรียก · CreateActivity สร้าง activity resource สำหรับ worker ภายนอก ไม่ได้ start workflow · SendTaskSuccess ใช้ตอบกลับ task ที่รอ token อยู่แล้ว ใช้เริ่ม execution ใหม่ไม่ได้ · StartSyncExecution ใช้ได้กับ Express Workflow เท่านั้น ไม่รองรับ Standard Workflow จึงใช้เป็นวิธีมาตรฐานของทุก state machine ไม่ได้"
    },
    {
      "q": "บริษัทข้อมูลมีงาน ETL ที่ถูกสั่งจาก IoT gateway ประมาณ 40,000 ครั้งต่อวินาที แต่ละ execution ประกอบด้วย 8 state รันรวมประมาณ 10 วินาทีและไม่ต้องรอคน ปัจจุบันใช้ Standard Workflow และพบว่าค่าใช้จ่ายสูงมากเพราะคิดตาม state transition อีกทั้งชนข้อจำกัดอัตราการเริ่ม execution ทีมไม่ต้องการ execution history ใน console และมี CloudWatch Logs อยู่แล้ว ทีมต้องการ **ลดค่าใช้จ่ายและรองรับอัตรานี้โดยแก้ที่ชนิด workflow**",
      "options": [
        "คง Standard Workflow แล้วรวม 8 state ให้เหลือน้อยลงด้วย Parallel state เพื่อลดจำนวน transition ต่อ execution",
        "คง Standard Workflow แล้วเพิ่ม Wait state ระหว่างขั้นตอนเพื่อกระจายอัตราการเริ่ม execution ให้ต่ำกว่า quota",
        "เปลี่ยนเป็น Express Workflow เพราะเหมาะกับงานสั้นปริมาณสูง และคิดตาม execution, duration และ memory",
        "เปลี่ยนเป็น Activity task เพื่อให้ worker ภายนอกประมวลผลแทน Step Functions ซึ่งทำให้ไม่ถูกคิดตาม transition"
      ],
      "answerIndex": 2,
      "explanation": "Express Workflow รองรับอัตราสูงมากและคิดตาม execution/duration/memory ซึ่งประหยัดกว่าสำหรับงานสั้นไม่เกิน 5 นาทีที่มีปริมาณมหาศาล และเมื่อไม่ต้องการ visual history ก็ไม่เสียอะไร · Parallel state ยังนับ transition ของทุก state ภายใน branch และไม่แก้ปัญหาอัตราการเริ่ม execution · Wait state เพิ่มระยะเวลาต่อ execution และ transition โดยไม่ได้ลดจำนวน execution ที่ต้องเริ่ม · Activity task ยังเป็น state ใน Standard Workflow จึงยังถูกคิดตาม transition และเพิ่มภาระ worker ที่ต้อง poll เอง"
    }
  ]
};

export default topic;
