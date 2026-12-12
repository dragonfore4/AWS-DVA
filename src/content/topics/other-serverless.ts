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
  "examQuestions": [
    {
      "q": "ทีมมี workflow ประมวลผลคำสั่งซื้อที่ต้องเรียก Lambda 5 ตัวตามลำดับ มี retry เมื่อล้มเหลว และต้องการดู execution history แบบ visual สำหรับ debug ต้องการ **ลดโค้ด orchestration ที่เขียนเอง** ควรเลือกอะไร?",
      "options": [
        "Lambda ตัวหนึ่งที่เรียก Lambda ตัวอื่นต่อกันเองพร้อมเขียน retry loop และ error handling ไว้ในโค้ด",
        "Amazon SQS หลายคิวที่ต่อกันเป็นสายโดยแต่ละคิวมี Lambda consumer ของตัวเองรับงานต่อกันไป",
        "AWS Step Functions ที่นิยาม state machine ด้วย Amazon States Language และตั้ง Retry/Catch",
        "AWS AppSync ที่ตั้ง resolver ต่อกันเป็น pipeline เพื่อเรียก Lambda ตามลำดับ"
      ],
      "answerIndex": 2,
      "explanation": "**Step Functions** orchestrate Lambda เป็น **state machine** (ASL) พร้อม Retry/Catch ในตัวและมี visual execution history · Lambda เรียก Lambda เองต้องเขียนและดูแลโค้ด orchestration ขัดโจทย์ · SQS หลายคิวไม่มี visual workflow และจัดการ error ลำบาก · AppSync คือ GraphQL API ไม่ใช่เครื่องมือ workflow"
    },
    {
      "q": "workflow ต้องวนประมวลผลไฟล์ทุกไฟล์ใน array ที่ได้จากขั้นตอนก่อนหน้า โดยจำนวนไฟล์ **เปลี่ยนไปในแต่ละ execution** และต้องประมวลผลแบบขนาน ควรใช้ state type ใดใน Step Functions?",
      "options": [
        "Parallel state ซึ่งรัน branch ที่กำหนดจำนวนคงที่ไว้ล่วงหน้าพร้อมกัน",
        "Choice state ซึ่งเลือกเส้นทางถัดไปตามเงื่อนไขของ input เพียงทางเดียว",
        "Pass state ซึ่งส่ง input ไป output โดยแทรกข้อมูลคงที่เข้าไปเท่านั้น",
        "Map state ซึ่งวนรัน step ชุดเดียวกันกับแต่ละ item ใน array"
      ],
      "answerIndex": 3,
      "explanation": "**Map** = dynamic parallelism จำนวน iteration ขึ้นกับขนาด array ตอนรัน · **Parallel** = branch คงที่ที่รู้จำนวนล่วงหน้า (static) จึงไม่เหมาะกับจำนวนไฟล์ที่เปลี่ยนไป · Choice เป็น branching ไม่วนซ้ำ · Pass ไม่ทำงานจริง แค่ส่งผ่านหรือ transform ข้อมูล"
    },
    {
      "q": "ทีมต้องการ workflow ที่รัน 3 ขั้นตอนที่ไม่ขึ้นต่อกัน (ตรวจสต็อก, ตรวจเครดิต, คำนวณค่าส่ง) พร้อมกันเสมอ แล้วรวมผลเป็น array ก่อนไปขั้นตอนถัดไป จำนวน branch **คงที่ 3 อัน** ควรใช้ state ใด?",
      "options": [
        "Parallel state ที่มี 3 branch แล้วรวมผลเป็น array",
        "Map state ที่วนตาม array ซึ่งสร้างจากชื่อทั้งสามขั้นตอนก่อนเริ่มรัน",
        "Task state สามตัวต่อกันด้วย Next ให้รันเรียงตามลำดับทีละอัน",
        "Wait state สามตัวที่หน่วงเวลาให้แต่ละขั้นตอนรอกันและกันตามที่กำหนด"
      ],
      "answerIndex": 0,
      "explanation": "**Parallel** รัน branch ที่ **กำหนดคงที่** หลายอันพร้อมกันแล้วรวมผลเป็น array ตรงโจทย์ · Map ใช้กับ array ที่จำนวน item ไม่คงที่ แม้ทำได้แต่ซับซ้อนเกินจำเป็น · Task ต่อกันด้วย Next จะรันเรียงลำดับ ไม่ขนาน · Wait แค่หน่วงเวลา ไม่ได้รันงานพร้อมกัน"
    },
    {
      "q": "state หนึ่งใน state machine เรียก Lambda ที่บางครั้งล้มเหลวชั่วคราว ทีมต้องการให้ลองซ้ำสูงสุด 3 ครั้งแบบ exponential backoff และถ้ายังล้มเหลวให้ไป state `NotifyFailure` ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง Catch ไป NotifyFailure อย่างเดียว เพราะ Catch จะ retry ให้อัตโนมัติแบบ backoff ก่อน",
        "ตั้ง Retry พร้อม IntervalSeconds, MaxAttempts และ BackoffRate แล้วตั้ง Catch ไป NotifyFailure",
        "ตั้ง Retry อย่างเดียวพร้อม Next ไป NotifyFailure เพื่อให้รับช่วงต่อเมื่อ retry ครบจำนวนแล้ว",
        "ตั้ง Choice state หลัง Task เพื่อวนกลับมา state เดิมจนครบ 3 ครั้ง"
      ],
      "answerIndex": 1,
      "explanation": "**Retry** ทำงานก่อน (ErrorEquals, IntervalSeconds, MaxAttempts, BackoffRate) และเมื่อ retry หมดแล้วยัง fail **Catch** จะรับช่วงไป fallback state ที่ Next · Catch ไม่ retry ให้ · Retry ไม่มี fallback ไป state อื่นเอง ต้องใช้ Catch · วน Choice กลับเองซับซ้อนและไม่ใช่กลไก error handling ที่ถูกต้อง"
    },
    {
      "q": "ทีมตั้ง Catch ใน state หนึ่งเพื่อส่ง error ไป fallback state แต่พบว่า input เดิมของ workflow หายไปหมด เหลือแต่ข้อมูล error ต้องการ **เก็บ input เดิมไว้** พร้อมใส่ error ที่ `$.error` ควรทำอย่างไร?",
      "options": [
        "ตั้ง ResultPath เป็น `$` ใน Catch เพื่อต่อ error เข้ากับ input เดิม",
        "ตั้ง InputPath เป็น `$.error` ใน state ที่ throw error ออกมา",
        "ตั้ง ResultPath เป็น `$.error` ใน Catch",
        "ตั้ง OutputPath เป็น null ใน Task เพื่อไม่ให้ error ทับ input เดิม"
      ],
      "answerIndex": 2,
      "explanation": "Catch ใช้ **ResultPath** (เช่น `$.error`) กำหนดว่า error ถูกใส่ที่ใดของ input ที่ส่งต่อ ถ้า **ไม่ระบุ error จะแทนที่ input เดิมทั้งหมด** · `$` หมายถึงแทนที่ทั้งก้อน จึงเป็นสาเหตุปัญหาเดิม · InputPath เลือกส่วนของ input ที่ส่งเข้า state ไม่ใช่ที่วาง error · OutputPath null จะทิ้ง output ไม่ได้ช่วยเก็บ input และ error"
    },
    {
      "q": "state machine ต้องการ catch ทุกชนิด error ใน Task ที่เรียก service ภายนอก ไม่ว่าจะเป็น timeout, permission หรือ task failed โดย **ไม่ต้องไล่ระบุชื่อทีละตัว** ควรใช้ค่าใดใน ErrorEquals?",
      "options": [
        "`States.TaskFailed` ซึ่งจับ error ทุกชนิดรวมถึง timeout และ permission",
        "`States.Timeout` ซึ่งจับ error ทุกชนิดที่เกิดจากการหมดเวลาและสิทธิ์",
        "`States.Permissions` ซึ่งจับ error ทุกชนิดที่เกิดจาก Task ล้มเหลวทั่วไป",
        "`States.ALL` ซึ่งจับ error ทุกชนิด"
      ],
      "answerIndex": 3,
      "explanation": "**`States.ALL`** จับทุก error เหมาะกับโจทย์นี้ · `States.TaskFailed` จับเฉพาะ task ที่ล้มเหลว ไม่ครอบคลุม error ชนิดอื่นทั้งหมด · `States.Timeout` จับเฉพาะการหมดเวลา · `States.Permissions` จับเฉพาะปัญหาด้านสิทธิ์"
    },
    {
      "q": "workflow อนุมัติเอกสารต้องหยุดรอให้ผู้จัดการกดอนุมัติผ่านเว็บ ซึ่งอาจใช้เวลาหลายวัน แล้วค่อยไปต่อ ต้องการให้ Step Functions **ไม่ polling** และรอ callback จากระบบภายนอก ควรใช้ pattern ใด?",
      "options": [
        "Wait for Callback ด้วย .waitForTaskToken แล้วให้ระบบเรียก SendTaskSuccess พร้อม token",
        "Wait state ที่ตั้งเวลาหน่วงไว้ 3 วันแล้วไปต่อโดยอัตโนมัติ โดยไม่ต้องรอการกดอนุมัติของผู้ใช้",
        "Request Response ที่เรียก service แล้วไป state ถัดไปทันทีโดยไม่รอผลการอนุมัติของผู้จัดการ",
        "Run a Job (.sync) ที่รอจน job ของ AWS service เสร็จแล้วจึงไปต่อใน workflow"
      ],
      "answerIndex": 0,
      "explanation": "**.waitForTaskToken** ฝัง task token ส่งไปกับงาน แล้วหยุดรอจนระบบภายนอก/คนเรียก **SendTaskSuccess** (หรือ SendTaskFailure) พร้อม token · Wait state หน่วงตามเวลาที่กำหนดแน่นอน ไม่รอ callback · Request Response ไม่รอผล · .sync ใช้รอ job ของ AWS service (เช่น ECS, Batch, Glue) ไม่ใช่การอนุมัติโดยคน"
    },
    {
      "q": "ทีมต้องการเรียก AWS Batch job จาก state machine และให้ workflow **รอจน job เสร็จ** จึงไป state ถัดไป โดยไม่ต้องเขียน polling เอง ควรใช้ integration pattern ใด?",
      "options": [
        "Request Response ซึ่งเป็นค่า default และรอจน job เสร็จก่อนไปต่อ",
        "Run a Job โดยต่อท้าย resource ด้วย .sync",
        "Wait for Callback ด้วย .waitForTaskToken โดย job เรียก SendTaskSuccess เอง",
        "Wait state ที่ตั้งเวลา 1 ชั่วโมงเผื่อให้ job เสร็จก่อนไปต่อ"
      ],
      "answerIndex": 1,
      "explanation": "**Run a Job (.sync)** เรียกแล้ว **รอจน job เสร็จ** (ECS task, Batch, Glue) โดย Step Functions จัดการรอให้ · Request Response (default) เรียกแล้วไปต่อทันทีไม่รอ · .waitForTaskToken ต้องมีผู้เรียก SendTaskSuccess เองซึ่งต้องเขียนโค้ดเพิ่ม · Wait state เดาเวลาแน่นอน อาจนานเกินหรือสั้นไป"
    },
    {
      "q": "worker ที่รันบนเซิร์ฟเวอร์ on-premises ต้องรับงานจาก Step Functions ซึ่งใช้เวลาหลายชั่วโมง แล้วรายงานผลกลับ ต้องการให้ worker เป็นฝ่าย **poll งานเอง** ผ่าน HTTP ควรใช้อะไร?",
      "options": [
        "Task state ที่เรียก Lambda ซึ่งเชื่อมต่อกับ worker ผ่าน VPN เพื่อรอผลลัพธ์นานหลายชั่วโมง",
        "Parallel state ที่มี branch หนึ่งเป็น Wait state เพื่อรอ worker รายงานผลกลับ",
        "Activity task ที่ worker เรียก GetActivityTask แล้วส่ง SendTaskSuccess พร้อม taskToken",
        "Express Workflow ที่ worker ส่งผลกลับภายในเวลา 5 นาทีหลังจากรับงานแล้ว"
      ],
      "answerIndex": 2,
      "explanation": "**Activity** ให้ worker ที่อยู่ที่ไหนก็ได้ (รวม on-prem) **poll ด้วย GetActivityTask** รับ input และ taskToken แล้วรายงานด้วย SendTaskSuccess/Failure · Lambda จำกัดเวลารันและไม่ใช่รูปแบบ poll · Wait state ไม่รับผลจาก worker · Express จำกัด 5 นาที ไม่เหมาะกับงานหลายชั่วโมง"
    },
    {
      "q": "Activity worker ทำงานนานหลายชั่วโมง ทีมต้องการให้ Step Functions **ตรวจพบเร็ว** ถ้า worker ล่มกลางทาง โดยไม่ต้องรอ TimeoutSeconds ทั้งหมดหมด ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง TimeoutSeconds ให้สั้นที่สุดเท่าที่เป็นไปได้เพื่อให้ตรวจพบเร็วขึ้นได้",
        "ให้ worker เรียก SendTaskSuccess ทุกนาทีเพื่อยืนยันว่ายังทำงานอยู่",
        "ตั้ง Retry พร้อม MaxAttempts เป็น 0 เพื่อให้ตรวจพบว่า worker ล่มทันที",
        "ตั้ง HeartbeatSeconds และให้ worker เรียก SendTaskHeartbeat เป็นระยะ"
      ],
      "answerIndex": 3,
      "explanation": "**HeartbeatSeconds + SendTaskHeartbeat** ให้ worker แจ้งว่ายังทำงาน ถ้าเงียบเกินเวลา state จะ fail เร็วโดยไม่ต้องรอ TimeoutSeconds ทั้งหมด · TimeoutSeconds สั้นเกินจะตัดงานที่ยังปกติ · SendTaskSuccess คือการจบงาน ไม่ใช่การบอกว่ายังทำอยู่ · MaxAttempts เป็น 0 แค่ปิด retry ไม่ได้ตรวจ worker ล่ม"
    },
    {
      "q": "ระบบประมวลผลคำสั่งซื้อรับ event หลายแสนครั้งต่อวินาที แต่ละ workflow ใช้เวลาไม่เกิน 1 นาที และไม่ต้องการ audit history แบบ visual ต้องการ **ต้นทุนต่อ execution ต่ำที่สุด** ควรเลือก workflow type ใด?",
      "options": [
        "Express Workflow เพราะรองรับ execution rate สูงมากและคิดตาม execution, duration, memory",
        "Standard Workflow เพราะรองรับ execution rate สูงถึงหลายแสนต่อวินาทีและคิดตาม state transition",
        "Standard Workflow เพราะรับประกัน exactly-once และเหมาะกับ event ที่มีปริมาณสูงมาก",
        "Express Workflow เพราะรันได้นานสูงสุด 1 ปีและมี visual execution history ใน console"
      ],
      "answerIndex": 0,
      "explanation": "**Express** เหมาะกับ **high-volume, short (≤ 5 นาที)** event processing รองรับมากกว่า 100,000 execution/วินาที คิดราคาตาม execution + duration + memory · Standard สูงสุดราว 2,000 execution/วินาที และคิดตาม state transition ซึ่งแพงกว่าสำหรับงานปริมาณสูง · ข้อ 1 year/visual history เป็นคุณสมบัติของ Standard ไม่ใช่ Express"
    },
    {
      "q": "บริษัทการเงินต้องการ workflow อนุมัติสินเชื่อที่อาจรอคนตรวจสอบหลายวัน ต้องการ audit trail เต็มรูปแบบของทุก state และรับประกันว่าแต่ละ step ทำ **ครั้งเดียวพอดี** ควรเลือก workflow type ใด?",
      "options": [
        "Express Workflow แบบ synchronous ที่รับประกัน exactly-once และเก็บ history ไว้ใน console",
        "Standard Workflow ที่รันนานสูงสุด 1 ปี มี execution history และ exactly-once",
        "Express Workflow แบบ asynchronous ที่รันนานสูงสุด 1 ปีและเก็บ history ใน console",
        "Express Workflow ที่ส่ง log ไป CloudWatch Logs เพื่อใช้เป็น audit trail เต็มรูปแบบ"
      ],
      "answerIndex": 1,
      "explanation": "**Standard**: สูงสุด 1 ปี, **exactly-once**, execution history ใน console สำหรับ audit/debug เหมาะกับ long-running และ human approval · Express จำกัด 5 นาที · Express async = at-least-once, sync = at-most-once ไม่ใช่ exactly-once · Express ไม่มี visual history แบบ Standard ต้องดูจาก CloudWatch Logs"
    },
    {
      "q": "ทีมสร้าง mobile app ที่ต้องการให้ข้อมูลแชตอัปเดตแบบ real-time กับทุกอุปกรณ์ และทำงานต่อได้เมื่อ offline แล้ว sync เมื่อกลับมาออนไลน์ ต้องการเข้าถึงข้อมูลผ่าน **GraphQL** ควรเลือกบริการใด?",
      "options": [
        "Amazon API Gateway REST API ที่ใช้ polling ถี่ ๆ เพื่อดึงข้อมูลใหม่ล่าสุดตามต้องการ",
        "Amazon API Gateway HTTP API ที่ expose Lambda ตัวเดียวเป็น endpoint GraphQL",
        "AWS AppSync ที่ใช้ GraphQL subscriptions ผ่าน WebSocket และรองรับ offline sync",
        "AWS Step Functions ที่ส่ง state ใหม่ให้ทุก client ผ่าน execution ที่รันค้างตลอดเวลา"
      ],
      "answerIndex": 2,
      "explanation": "**AppSync** เป็น managed GraphQL มี **real-time subscriptions (WebSocket)** และ **offline data sync** เหมาะกับ mobile/web · API Gateway REST ไม่มี GraphQL subscription ในตัว ต้อง polling · HTTP API + Lambda ต้องสร้าง GraphQL และ real-time เอง · Step Functions เป็น workflow orchestration ไม่ใช่ API สำหรับ client"
    },
    {
      "q": "ทีมสร้าง AppSync API ที่ต้องรองรับทั้งผู้ใช้แอปที่ล็อกอินผ่าน Cognito และ service ภายในที่เรียกด้วย IAM credentials **ใน API เดียวกัน** ควรตั้งค่าอย่างไร?",
      "options": [
        "สร้าง AppSync API สองตัวแยกกัน เพราะ API หนึ่งตัวตั้ง authorization mode ได้เพียงแบบเดียวเท่านั้น",
        "ใช้ API_KEY อย่างเดียวและให้ทั้งผู้ใช้แอปกับ service ภายในส่ง key เดียวกันมาในทุก request",
        "ใช้ OPENID_CONNECT อย่างเดียวและให้ service ภายในขอ token จาก IdP ภายนอก",
        "ตั้ง multiple authorization modes โดยใช้ AMAZON_COGNITO_USER_POOLS เป็นหลักและเพิ่ม AWS_IAM"
      ],
      "answerIndex": 3,
      "explanation": "AppSync รองรับ **multiple authorization modes ใน API เดียว** เช่น `AMAZON_COGNITO_USER_POOLS` เป็น primary และ `AWS_IAM` สำหรับ service ภายใน และระบุ mode ระดับ field ด้วย directive เช่น `@aws_iam` ได้ · ไม่จำเป็นต้องแยก API · API_KEY เหมาะ dev/public ไม่ใช่ production ที่ต้องปลอดภัย · OIDC อย่างเดียวไม่เหมาะกับ service ที่ใช้ IAM"
    },
    {
      "q": "ทีมต้องการเปิด AppSync API ให้ทดสอบจาก frontend ในช่วงพัฒนา โดยยังไม่ได้ตั้ง identity provider และ **ไม่ต้องการ setup เพิ่ม** ควรใช้ authorization mode ใด และข้อควรระวังคืออะไร?",
      "options": [
        "API_KEY เหมาะกับ dev/testing หรือ public access ชั่วคราว ไม่ควรใช้ใน production ที่ต้องปลอดภัยสูง",
        "AWS_IAM เพราะ frontend ใช้ SigV4 ได้ทันทีโดยไม่ต้องมี credentials ใด ๆ ของผู้ใช้ก่อนเลย",
        "AMAZON_COGNITO_USER_POOLS เพราะ AppSync จะสร้าง user pool ใหม่ให้เองอัตโนมัติเมื่อสร้าง API",
        "AWS_LAMBDA เพราะ AppSync จะสร้างโค้ด authorizer ให้เองโดยทีมไม่ต้องเขียนโค้ดใด ๆ เพิ่ม"
      ],
      "answerIndex": 0,
      "explanation": "**API_KEY** เหมาะกับ dev/testing หรือ public ชั่วคราว แต่ไม่ควรใช้ใน production ที่ต้องความปลอดภัยสูง · AWS_IAM ต้องมี credentials ที่ถูกต้องจากผู้เรียก · Cognito User Pools ต้องมี pool และผู้ใช้ก่อน ซึ่งโจทย์ยังไม่ได้ตั้ง · AWS_LAMBDA ต้องเขียน custom authorization logic เอง"
    },
    {
      "q": "ทีมต้องการใช้ domain `api.example.com` กับ AppSync API แทน URL เริ่มต้น และอยู่ใน region ap-southeast-1 ต้องเตรียม certificate อย่างไร?",
      "options": [
        "ขอ ACM certificate ใน ap-southeast-1 เพราะ AppSync API อยู่ region เดียวกับที่ทีมใช้งานอยู่",
        "ขอ ACM certificate ใน us-east-1 เพราะ AppSync สร้าง CloudFront distribution ให้ แล้วชี้ DNS ไปที่ distribution นั้น",
        "ขอ ACM certificate ใน us-east-1 แล้วชี้ DNS ไปที่ endpoint เดิมของ AppSync API โดยตรงเลย",
        "ใช้ certificate ที่ import เข้า IAM server certificate store แล้วผูกกับ custom domain ของ AppSync"
      ],
      "answerIndex": 1,
      "explanation": "AppSync custom domain สร้าง **CloudFront distribution** ให้เอง จึงต้องใช้ **ACM certificate ใน us-east-1** และสร้าง DNS record ชี้ไป distribution นั้น · certificate ใน region อื่นใช้ไม่ได้ · ชี้ DNS ไป endpoint เดิมจะไม่ผ่าน distribution ที่ผูก certificate · IAM certificate store ไม่ใช่วิธีที่ AppSync รองรับ"
    },
    {
      "q": "ทีมต้องการ deploy frontend web app (React) จาก Git repository พร้อม CI/CD อัตโนมัติ และเพิ่ม backend แบบ serverless เช่น auth และ storage ได้เร็วโดย **ไม่ตั้ง infrastructure เองทั้งหมด** ควรเลือกอะไร?",
      "options": [
        "AWS Elastic Beanstalk ที่ deploy แอปบน EC2 พร้อม CI/CD จาก Git ในตัวเองได้",
        "AWS CodeDeploy ที่ deploy artifact ไปยัง S3 พร้อมสร้าง auth backend ให้ครบ",
        "AWS Amplify ซึ่งมี Hosting พร้อม CI/CD และเชื่อม Cognito, AppSync, S3 ได้",
        "AWS Step Functions ที่ orchestrate build, deploy และสร้าง backend ตามขั้นตอนที่ทีมกำหนด"
      ],
      "answerIndex": 2,
      "explanation": "**Amplify** คือชุดเครื่องมือ full-stack web/mobile: **Hosting + CI/CD จาก Git** และ backend ที่เชื่อม **Cognito, AppSync/API Gateway, S3** ได้รวดเร็ว · Elastic Beanstalk เน้นแอปบน EC2/server ไม่ใช่ frontend + serverless backend · CodeDeploy ใช้ deploy artifact ไม่สร้าง backend · Step Functions ไม่ใช่เครื่องมือ hosting หรือ CI/CD"
    },
    {
      "q": "ทีมใช้ Amplify DataStore ในแอปมือถือที่ผู้ใช้มักอยู่ในที่สัญญาณไม่ดี ต้องการให้แอปอ่านเขียนข้อมูลได้ตลอดแล้ว sync กับ cloud เมื่อออนไลน์ ฝั่ง cloud ใช้บริการใดเป็นตัว sync?",
      "options": [
        "Amazon Cognito Sync ซึ่งเป็นบริการหลักที่ DataStore ใช้ sync ข้อมูลของผู้ใช้",
        "AWS Step Functions ซึ่ง DataStore ใช้ประสานการ sync ข้อมูลระหว่างอุปกรณ์",
        "Amazon SQS ซึ่ง DataStore ใช้เป็นคิวพักข้อมูลที่เปลี่ยนระหว่างอุปกรณ์ offline",
        "AWS AppSync ซึ่ง DataStore ใช้ sync ข้อมูลระหว่างอุปกรณ์กับ cloud อัตโนมัติ"
      ],
      "answerIndex": 3,
      "explanation": "**DataStore** เป็น on-device storage ที่ sync กับ cloud ผ่าน **AppSync** อัตโนมัติและรองรับ offline · Cognito Sync เป็นบริการ sync preference ที่ **deprecated** (ใช้ AppSync แทน) · Step Functions เป็น workflow ไม่ใช่ตัว sync ข้อมูลแอป · SQS ไม่ใช่กลไกที่ DataStore ใช้"
    },
    {
      "q": "ทีมออกแบบ state machine ที่ต้องเลือกเส้นทางตามค่า `orderTotal` ใน input เช่น ถ้ามากกว่า 10,000 ให้ไปขั้นตอนอนุมัติ ถ้าไม่ถึงให้ไปจัดส่งทันที ต้องการ **ไม่เรียก Lambda เพื่อเช็คเงื่อนไข** ควรใช้ state ใด?",
      "options": [
        "Choice state ที่ใช้ NumericGreaterThan กับ `$.orderTotal` เพื่อเลือก Next",
        "Pass state ที่ใส่ค่า orderTotal ลงใน output แล้วให้ state ถัดไปตัดสินใจเอง",
        "Wait state ที่ตั้ง Timestamp ตามค่า orderTotal เพื่อแยกเส้นทางตามจำนวนเงิน",
        "Map state ที่วนตาม orderTotal เพื่อส่งแต่ละหน่วยไปยังเส้นทางที่เหมาะสม"
      ],
      "answerIndex": 0,
      "explanation": "**Choice** ทำ branching จากเงื่อนไขของ input (เช่น NumericGreaterThan, StringEquals) ได้โดยไม่ต้องเรียก Lambda · Pass ไม่ตัดสินใจ แค่ส่งผ่านหรือ transform · Wait หน่วงเวลา ไม่เลือกเส้นทาง · Map วนตาม array ไม่ใช่ตัวเลือกเส้นทางตามเงื่อนไข"
    },
    {
      "q": "ทีมต้องการเริ่ม Step Functions execution เมื่อมีไฟล์ใหม่เข้า S3 และเมื่อมี request เข้า API Gateway จุดเริ่มต้นเหล่านี้ใช้ API ใดของ Step Functions ในการเริ่ม workflow?",
      "options": [
        "CreateActivity API ที่สร้าง activity ขึ้นมาเพื่อรับ event จาก API Gateway",
        "StartExecution API ที่ถูกเรียกจาก API Gateway หรือ EventBridge เป็น trigger",
        "SendTaskSuccess API ที่ API Gateway หรือ EventBridge เรียกเพื่อเริ่ม workflow",
        "GetActivityTask API ที่ EventBridge เรียกเพื่อดึง input มาเริ่ม workflow"
      ],
      "answerIndex": 1,
      "explanation": "เริ่ม execution ด้วย **StartExecution** ซึ่งเรียกตรงหรือ trigger จาก **API Gateway/EventBridge** ได้ · CreateActivity ใช้สร้าง activity (worker) ไม่ใช่เริ่ม workflow · SendTaskSuccess ใช้รายงานผล task ที่รออยู่ ไม่ได้เริ่ม execution · GetActivityTask ใช้โดย worker เพื่อรับงานจาก activity"
    },
    {
      "q": "ทีมกำลังพิจารณา Step Functions Standard สำหรับงาน ETL ที่รันครั้งละ 10 วินาที แต่ถูกเรียกหลายหมื่นครั้งต่อวินาที และต้องการลดค่าใช้จ่ายที่คิดตามจำนวน state transition ควรปรับอย่างไร?",
      "options": [
        "เปลี่ยนเป็น Standard Workflow ที่เพิ่ม Parallel state เพื่อลดจำนวน state transition ต่อ execution",
        "คง Standard Workflow ไว้แต่ใช้ Wait state เพื่อลดจำนวน execution ที่เริ่มต่อวินาทีลงมา",
        "เปลี่ยนเป็น Express Workflow เพราะเหมาะกับงานสั้นปริมาณสูงและคิดตาม execution กับ duration",
        "เปลี่ยนเป็น Activity task เพื่อให้ worker ภายนอกคิดค่าใช้จ่ายแทน Step Functions"
      ],
      "answerIndex": 2,
      "explanation": "งานสั้นปริมาณสูง (หลายหมื่นต่อวินาที เกิน ~2,000/วินาทีของ Standard) → **Express** ที่ราคาตาม **execution + duration + memory** ไม่ใช่ state transitions · Parallel ไม่ลดจำนวน transition ตามที่ต้องการและไม่แก้ปัญหา rate · Wait state ไม่ช่วยลดต้นทุน · Activity ยังเป็น state ใน Standard และยังนับ transition"
    }
  ]
};

export default topic;
