import type { Topic } from "../types";

const topic: Topic = {
  "slug": "other-serverless",
  "no": "25",
  "title": "Other Serverless — Step Functions, AppSync & Amplify",
  "subtitle": "Step Functions, AppSync และ Amplify สำหรับ DVA-C03",
  "category": "integration",
  "icon": "Layers",
  "summary": "สรุปบริการ serverless อื่นๆ ที่ออกสอบ DVA-C03 โดยเน้น AWS Step Functions (state machine, Amazon States Language, state types, error handling, Standard vs Express, Wait for Task Token) ซึ่งออกสอบบ่อยที่สุด พร้อม AWS AppSync (managed GraphQL) และ AWS Amplify (full-stack development).",
  "readMin": 22,
  "sections": [
    {
      "id": "overview",
      "no": "01",
      "title": "ภาพรวม: Serverless Orchestration & Frontend",
      "blocks": [
        {
          "type": "paragraph",
          "text": "หัวข้อนี้รวม 3 บริการ serverless ที่ออกสอบใน DVA-C03. **Step Functions** (orchestrate workflow) ออกสอบบ่อยที่สุด. **AppSync** (managed GraphQL) และ **Amplify** (full-stack development) ออกสอบน้อยกว่า แต่ก็ควรรู้คอนเซ็ปต์หลัก"
        },
        {
          "type": "paragraph",
          "text": "สามบริการนี้แก้ปัญหาคนละเรื่อง ดูสรุปสั้น ๆ ก่อนลงรายละเอียด (GraphQL = ภาษา query ที่ให้ client ระบุเองว่าต้องการข้อมูลฟิลด์ไหน)"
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
          "text": "**AWS Step Functions** ใช้ร้อยหลายขั้นตอนเข้าเป็น **workflow** เดียว (เช่น รับออเดอร์ -> ตัดเงิน -> ส่งของ)"
        },
        {
          "type": "paragraph",
          "text": "**state** = หนึ่งขั้นตอนใน workflow และ **state machine** คือชุดของ state ที่ต่อกันเป็นลำดับ ลักษณะของมันคือ"
        },
        {
          "type": "bulletList",
          "items": [
            "แต่ละ workflow เรียกว่า **state machine** ดูเป็น flow diagram ใน console ได้",
            "นิยามเขียนด้วย **Amazon States Language (ASL)** ซึ่งเป็น **JSON**",
            "เรียก service อย่าง Lambda, ECS, DynamoDB, SNS, SQS ได้",
            "มี error handling, retry, parallel ให้ในตัว"
          ]
        },
        {
          "type": "heading",
          "text": "การรัน state machine (execution)"
        },
        {
          "type": "paragraph",
          "text": "ถ้า state machine คือแบบแปลน execution คือการรันแบบแปลนนั้นจริงหนึ่งรอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "เริ่ม execution ด้วย **StartExecution** API หรือ trigger จาก API Gateway, EventBridge",
            "แต่ละ run คือ **execution** หนึ่งครั้ง มี input/output เป็น JSON",
            "มองเห็น **visual workflow** และ execution history สำหรับ audit/debug (เด่นใน Standard)",
            "ใช้ **IAM role** ของ state machine เป็นสิทธิ์ตอนเรียก service อื่น (ต้องให้ role มีสิทธิ์เอง)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "State machine ต้องมี **StartAt** ระบุ state แรก และทุก state ต้องมี **Next** (state ถัดไป) หรือ **End: true** (จบ workflow) (ยกเว้น terminal states เช่น Succeed/Fail/Choice)"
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
          "desc": "ทำงานจริง 1 หน่วย — เรียก Lambda, AWS service integration (เรียก service อื่นของ AWS ตรง ๆ จาก workflow) หรือ Activity (worker ภายนอก ดูหัวข้อ 06). เป็น state ที่ใช้บ่อยที่สุด"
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
          "type": "heading",
          "text": "Retry และ Catch คืออะไร"
        },
        {
          "type": "bulletList",
          "items": [
            "**Retry** — ลอง state เดิมซ้ำเมื่อเกิด error. ตั้งค่าได้: **ErrorEquals** (error ชนิดไหน), **IntervalSeconds** (รอก่อนลองครั้งแรกกี่วินาที), **MaxAttempts** (ลองสูงสุดกี่ครั้ง), **BackoffRate** (ตัวคูณเวลารอ เช่น 2 = รอนานขึ้นเท่าตัวทุกรอบ)",
            "**Catch** — ถ้า retry จนหมดแล้วยัง fail ให้ไปที่ state สำรอง (fallback). ตั้งค่า **ErrorEquals** (error ชนิดไหน) และ **Next** (state ที่จะไป)",
            "Error names พิเศษ: **States.ALL** (จับทุก error), **States.Timeout**, **States.TaskFailed**, **States.Permissions**"
          ]
        },
        {
          "type": "heading",
          "text": "รายละเอียดและ timeout ที่ต้องรู้"
        },
        {
          "type": "paragraph",
          "text": "รายการนี้ลงลึกค่าเริ่มต้นของ Retry/Catch การเก็บข้อมูล error และการตั้งเวลา timeout/heartbeat (heartbeat = สัญญาณบอกว่า worker ยังทำงานอยู่)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Retry (รายละเอียด)**: ประเมินจากบนลงล่าง **MaxAttempts default = 3** และ **0 = ไม่ retry เลย** ตั้ง IntervalSeconds, BackoffRate ได้",
            "**Catch (รายละเอียด)**: ทำงานหลัง retry หมดแล้ว",
            "ใช้ **ResultPath** (เช่น `$.error`) บอกว่าจะใส่ข้อมูล error ไว้ตรงไหนของ input ที่ส่งให้ state ถัดไป",
            "ถ้าไม่ระบุ error จะ **แทนที่ input เดิมทั้งหมด** (input เดิมหาย)",
            "ตั้ง `$.error` เพื่อเก็บ input เดิมไว้คู่กับ error",
            "**Activity Task**: ใช้ **HeartbeatSeconds** + `SendTaskHeartbeat` ให้ worker แจ้งว่ายังทำงานอยู่ ถ้าไม่ส่ง heartbeat ตามเวลา state จะ fail",
            "**TimeoutSeconds** (Task state): เวลาสูงสุดที่ task รันได้ เกินแล้ว fail ด้วย `States.Timeout`.",
            "**HeartbeatSeconds ต้องน้อยกว่า TimeoutSeconds**",
            "Activity และการรอ `.sync` / `.waitForTaskToken` (สองรูปแบบรอผลที่อธิบายในหัวข้อ 05) **ไม่มี default timeout** (รอได้จน execution หมดอายุ) จึงควรตั้งเองเพื่อกัน workflow ค้าง",
            "**States.Permissions** = Task fail เพราะสิทธิ์ไม่พอ (execution role ขาด permission). ต่างจาก `States.TaskFailed` (error ทั่วไปของ task ยกเว้น Timeout) และ `States.Timeout` (เกินเวลา)"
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
          "text": "Step Functions เชื่อมต่อ service อื่นได้ 3 รูปแบบ (integration patterns) ต่างกันที่ว่า workflow จะรอผลงานหรือไม่ ซึ่งสำคัญมากในข้อสอบ"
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
          "text": "**Wait for Task Token** ใช้เมื่อต้อง pause รอ external system/human เป็นเวลานาน: Step Functions สร้าง **task token** (เหมือนเลขคิว) ส่งไปพร้อมงาน"
        },
        {
          "type": "paragraph",
          "text": "ผู้ทำงานภายนอกใช้ token นี้ส่งผลกลับ ผ่าน API 3 ตัวต่อไปนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "เมื่อผู้ทำงานเสร็จ เรียก **SendTaskSuccess** พร้อม token เพื่อให้ workflow ไปต่อ",
            "ถ้าล้มเหลว เรียก **SendTaskFailure**",
            "ระหว่างรอใช้ **SendTaskHeartbeat** บอกว่ายังทำงานอยู่ (กัน timeout)",
            "ตัวอย่าง: ส่ง token ไปกับข้อความใน SQS แล้วรอให้คนหรือระบบภายนอกอนุมัติ"
          ]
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
          "text": "**Activity** ใช้เมื่องานต้องทำโดย **worker ที่รันที่ไหนก็ได้** (EC2, ECS, มือถือ หรือ on-premises) ขอแค่ต่อ HTTP ได้ ไม่จำเป็นต้องเป็น Lambda. workflow จะหยุดรอที่ activity task จนกว่า worker จะมา poll (มาถามหา) งาน"
        },
        {
          "type": "paragraph",
          "text": "ลำดับการทำงานของ activity ตั้งแต่สร้าง รับงาน จนถึงส่งผลกลับ และเรื่อง timeout ที่ต้องระวัง"
        },
        {
          "type": "bulletList",
          "items": [
            "**CreateActivity** สร้าง activity และได้ **activity ARN** กลับมา (ใช้ ARN นี้ใน activity task state ของ state machine)",
            "Worker เรียก **GetActivityTask** (ส่ง activity ARN) เพื่อรับ `input` และ **taskToken** (ตัวระบุ task หนึ่งงาน)",
            "เมื่อเสร็จ worker เรียก **SendTaskSuccess** หรือ **SendTaskFailure** พร้อม taskToken เพื่อให้ workflow ไปต่อหรือ fail",
            "ตั้ง **TimeoutSeconds** เป็นเวลารวมสูงสุดของ task.",
            "worker ต้องเรียก **SendTaskHeartbeat** ให้ทันภายใน **HeartbeatSeconds** เพื่อบอกว่ายังทำงานอยู่ ถ้าเงียบเกินเวลา ระบบถือว่า fail (ExecutionTimedOut)",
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
          "text": "**AWS AppSync** เป็น managed service สำหรับสร้าง **GraphQL** API (client ระบุเองว่าอยากได้ field ไหน)"
        },
        {
          "type": "paragraph",
          "text": "องค์ประกอบหลักของ AppSync API (query = อ่านข้อมูล, mutation = แก้ข้อมูล, subscription = รับข้อมูลใหม่แบบ real-time)"
        },
        {
          "type": "bulletList",
          "items": [
            "**schema:** นิยาม type/query/mutation/subscription",
            "**resolvers:** ผูกแต่ละ field เข้ากับ data source",
            "**จุดเด่น:** **real-time subscriptions** ผ่าน WebSocket และ **offline data sync**",
            "เหมาะกับ mobile/web app"
          ]
        },
        {
          "type": "heading",
          "text": "Data sources และความสามารถ real-time"
        },
        {
          "type": "paragraph",
          "text": "data source คือที่ที่ resolver ไปดึง/เขียนข้อมูลจริง"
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
          "type": "paragraph",
          "text": "AppSync ต้องกำหนดว่าใครเรียก API ได้ (authorization mode) ตารางนี้บอกว่าแต่ละแบบเหมาะกับกรณีไหน"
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
          "type": "heading",
          "text": "Real-time, Custom domain และค่าใน API/CLI"
        },
        {
          "type": "bulletList",
          "items": [
            "**Real-time**: ใช้ **WebSocket** (หรือ **MQTT over WebSocket**) สำหรับ subscription",
            "**Custom domain**: AppSync สร้าง **CloudFront distribution** ให้เอง ต้องมี certificate **ACM (AWS Certificate Manager) ใน `us-east-1`** และสร้าง DNS record ชี้ไป distribution นั้น"
          ]
        },
        {
          "type": "paragraph",
          "text": "ชื่อ mode ตามตารางด้านบนเมื่อเขียนใน API/CLI และ directive ที่ใช้กำหนดสิทธิ์ราย field"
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
          "text": "**AWS Amplify** เป็นชุดเครื่องมือสร้าง **web/mobile app** แบบ full-stack. เปรียบเหมือน **Elastic Beanstalk สำหรับ frontend + serverless backend**. ตั้ง auth, API, storage และ deploy ได้เร็ว"
        },
        {
          "type": "paragraph",
          "text": "Amplify รวมหลายความสามารถ ส่วนที่ออกสอบอยู่ที่ Hosting (deploy จาก Git) และเครื่องมือฝั่ง backend (CI/CD = ขั้นตอน build และ deploy อัตโนมัติ)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Amplify Hosting** — host frontend พร้อม **CI/CD** อัตโนมัติจาก Git repository (build & deploy). มี custom domain, redirect/custom headers และ password protection ให้",
            "**Branch deployments** — connect Git branch ใดๆ เข้ากับ Amplify แล้วแต่ละ branch จะได้ deployment และ URL ของตัวเอง (เช่น `main` = production, `develop` = ให้ทีมทดสอบ)",
            "ตั้ง **branch autodetection** ให้ connect branch ใหม่ที่ตรงกับ pattern (เช่น `release*`) อัตโนมัติได้",
            "**Pull request previews** — เมื่อเปิด PR (GitHub/GitLab) Amplify deploy ไปที่ preview URL ให้ตรวจก่อน merge และเลิกใช้ URL เมื่อ PR ถูกปิด",
            "**E2E testing** — ใส่ขั้น `test` ใน `amplify.yml` เพื่อรัน end-to-end test ด้วย **Cypress** (เครื่องมือทดสอบเว็บแบบเปิดเบราว์เซอร์จริง) ตอน build จับ regression ก่อนขึ้น production (ตอนนี้รองรับ Cypress เท่านั้น)",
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
      "q": "An e-commerce company processes orders with five AWS Lambda functions that must run in sequence. Currently, the first function invokes the next one by using the SDK inside its code. When an intermediate step fails, the team must search the logs of several functions to find where the processing stopped. The team also needs to retry only transient errors and wants to see the status of each step visually. The team wants to change the architecture to **minimize the orchestration code that the team must maintain**. Which solution will meet these requirements?",
      "options": [
        "Place an Amazon SQS queue between each pair of functions, and configure an event source mapping with a redrive policy to a dead-letter queue (DLQ) for each queue.",
        "Store the status of each step in an Amazon DynamoDB table. Have every function read the status before it runs and then invoke the next step itself.",
        "Create a state machine in AWS Step Functions that invokes each Lambda function as a Task state, and define `Retry` and `Catch` in the definition.",
        "Chain the functions by using Amazon EventBridge rules. Have each function publish an event that triggers the next function in the order defined in each rule."
      ],
      "answerIndex": 2,
      "explanation": "Step Functions lets you define the sequence and Retry/Catch, and it provides a visual execution history in the console without any custom sequencing code, so it best meets the constraint · An SQS queue between steps provides buffering but gives no overview of the whole workflow, and every function still needs custom logic to pass work along and track status · Storing status in DynamoDB means the team must write and maintain the entire state machine itself, which adds orchestration code instead of reducing it · EventBridge chaining provides loose coupling but has no per-step retry by error type and no ordered execution history for debugging"
    },
    {
      "q": "A data engineering team at a media company is designing an image-processing workflow. The first step reads a list of image files under an S3 prefix and outputs it as a JSON array. The number of files varies from day to day, from tens to thousands. The next step must run the same Lambda function on each file in parallel. The workflow is already started as a Standard Workflow. The team needs a state that **handles an unknown number of items without changing the definition each time**. Which state should the team use?",
      "options": [
        "A Parallel state with a predefined branch for each file, where every branch invokes the same Lambda function.",
        "A Choice state that checks the length of the array and routes to a Task state suited to that number of files.",
        "A single Task state that invokes one Lambda function, which loops through all files in the array in its own code.",
        "A Map state with `ItemsPath` pointing to the array and an `ItemProcessor` defined as a Task that invokes the Lambda function."
      ],
      "answerIndex": 3,
      "explanation": "A Map state runs the same sub-workflow for every item in the array and supports a different number of items in each execution, which fits this requirement · A Parallel state requires a fixed number of branches in the state machine definition, so it cannot adapt to the number of files · A Choice state only selects one path based on a condition and does not repeat work for each item · Looping inside a single Lambda function risks hitting the maximum timeout (the source states 30 minutes), is not managed parallelism, and loses the per-file retry and visibility that Step Functions provides"
    },
    {
      "q": "A loan application service must call three internal services: a credit-limit check, a credit-history check, and a fee calculation. The calls are independent and must run at the same time on every request to reduce total latency. The three results must then be combined into a single data set before they are passed to a decision step. The team already uses Step Functions, and the number of services is **fixed at three and will not change**. Which solution is the MOST appropriate and simplest?",
      "options": [
        "A Parallel state with three branches, where the results of all branches are combined into an array as the output of the state.",
        "A Map state that iterates over a fixed input array of the three service names, with `MaxConcurrency` set to 3.",
        "Three Task states connected with `Next`, using `ResultPath` to accumulate each result in the same input.",
        "A single Lambda function that calls all three services by using threads and combines the results, with only one Task state in Step Functions."
      ],
      "answerIndex": 0,
      "explanation": "A Parallel state runs different branches at the same time and returns the combined results as an array in branch order, which suits a fixed number of different tasks · A Map state is designed to run the same steps on each item, not three different tasks, so extra conditional logic would be needed · Tasks chained with Next run sequentially, so they do not reduce total time as required · A single multithreaded Lambda function moves the orchestration burden into code and loses per-service retry/catch"
    },
    {
      "q": "In a state machine for a shipment notification system, a Task state invokes a Lambda function that calls an external carrier API. The API often fails transiently because of rate limiting. The team wants up to 3 retries with increasing intervals. If the call still fails, the workflow must move to a state named `NotifyFailure` to send an Amazon SNS notification. The team does not want to add new states to create a retry loop. The team must choose the **correct configuration on a single Task state**. Which configuration meets these requirements?",
      "options": [
        "Define `Catch` with `ErrorEquals: [\"States.ALL\"]` and `Next` set to `NotifyFailure`, and set `BackoffRate` inside the Catch.",
        "Define `Retry` with `IntervalSeconds`, `MaxAttempts: 3`, and `BackoffRate`, and define `Catch` with `Next` set to `NotifyFailure`.",
        "Define `Retry` with only `MaxAttempts: 3` and `BackoffRate`, and have the next state check the output for errors before sending the SNS notification.",
        "Add a Choice state after the Task that checks a counter and loops back to the same Task up to 3 times before going to `NotifyFailure`."
      ],
      "answerIndex": 1,
      "explanation": "Retry performs the retries with backoff, and Catch runs after retries are exhausted to route to a fallback state, so both are needed together on a single Task · Catch alone has no retry or backoff (BackoffRate is a field of Retry), so it goes to NotifyFailure immediately on the first failure · Retry alone fails the whole execution when attempts are exhausted and does not move to another state without a Catch · A Choice-based loop requires a hand-written counter and backoff, adding the complexity the team wants to avoid"
    },
    {
      "q": "A payments platform team configures a `Catch` on a Task state that calls a card-charging system. The Catch sends errors to a `HandleFailure` state, which needs the original order data, such as `orderId` and `amount`, together with the error details to write to a log table. After the Catch was added, the input that `HandleFailure` receives contains only `Error` and `Cause`, and the order data is missing. The team must fix this **without changing the destination state**. Which solution will meet these requirements?",
      "options": [
        "Add `ResultPath: \"$\"` to the Catch so that the error is automatically appended to the original workflow input.",
        "Add `InputPath: \"$.error\"` to the Task state so that the error is passed along with the original workflow data to the next state.",
        "Add `ResultPath: \"$.error\"` to the Catch so that the error is inserted into the original input in the `error` field.",
        "Add `OutputPath: \"$.orderId\"` to the Task state to keep the order data from before the error occurred."
      ],
      "answerIndex": 2,
      "explanation": "When a Catch does not specify ResultPath (or uses `$`), the error output replaces the entire input; setting `$.error` places the error as a field inside the original input, so orderId and amount are preserved · `ResultPath: \"$\"` is the default behavior that overwrites the whole input with the error, which is the cause of the problem · InputPath filters the input before it enters the state and does not control where the Catch error is placed · OutputPath filters the state's own output and has no effect on the data shape that the Catch sends to the fallback"
    },
    {
      "q": "A team builds a state machine to onboard customers. A Task state calls a partner's API through an HTTP endpoint. The call can fail for many reasons, such as a timeout, missing permissions, or a custom error from a Lambda function whose name changes between versions. The team wants every failure to go to a single fallback state that emails the support team, and the team **does not want to modify the state machine each time a new error name appears**. Which solution will meet these requirements?",
      "options": [
        "Specify `ErrorEquals: [\"States.TaskFailed\"]` in a `Catch` that points to the fallback state.",
        "Specify `ErrorEquals: [\"States.Timeout\", \"States.Permissions\"]` in a `Catch` that points to the fallback state.",
        "Specify `ErrorEquals` as every custom error name the team has encountered, and update the list when new errors appear.",
        "Specify `ErrorEquals: [\"States.ALL\"]` in a `Catch` that points to the fallback state."
      ],
      "answerIndex": 3,
      "explanation": "`States.ALL` is a wildcard that matches every error, so it handles errors with new names without modifying the state machine, and it should always be the last catcher · `States.TaskFailed` is a wildcard that matches all Task errors **except `States.Timeout`**, and this scenario includes timeouts, so it is not sufficient · Listing Timeout and Permissions covers only two types and still misses custom Lambda errors · Listing names manually requires editing the definition whenever a name changes, which directly violates the constraint"
    },
    {
      "q": "An insurance company has a policy-issuing workflow that must email an approval request to a manager. The manager clicks a link on a web page, which can take several days. The page calls an API Gateway endpoint backed by a Lambda function that the team wrote. When approval is granted, the workflow must continue immediately. The team wants to pause the execution **without any component polling for status and without a fixed wait time**. Which solution will meet these requirements?",
      "options": [
        "Use the `.waitForTaskToken` integration pattern, include the task token in the email, and have the Lambda function call `SendTaskSuccess` with the token when the manager approves.",
        "Use a `Wait` state set to 3 days, and have the next state check the approval result in a DynamoDB table that the web page updated earlier.",
        "Use the Request Response pattern to call Amazon SNS to send the email, and have a new Lambda function check the approval status every 5 minutes by using an EventBridge schedule.",
        "Use the `.sync` pattern to invoke a Lambda function that sends the email and waits for the function to respond, and have that function keep waiting for the manager's approval."
      ],
      "answerIndex": 0,
      "explanation": "`.waitForTaskToken` pauses the execution until SendTaskSuccess/SendTaskFailure is called with the token, which suits waiting for a person or external system for an unpredictable time · A Wait state delays for a set time and depends on polling a DynamoDB table, which violates both requirements · Request Response continues immediately without waiting for a result, and polling with EventBridge is exactly what the team wants to avoid · Having a Lambda function wait for days is impossible because Lambda can run for at most 30 minutes"
    },
    {
      "q": "An analytics team has a workflow that submits a processing job to AWS Batch, which normally runs for 20 to 40 minutes. A later state then combines the results from Amazon S3. Currently the team invokes Batch by using a default Task state and a Lambda function that polls `DescribeJobs` every minute in a loop, but the maintenance cost is high. The team wants to change the approach to **remove the polling loop by using Step Functions' own capabilities**. Which solution will meet these requirements?",
      "options": [
        "Change the resource to the `.waitForTaskToken` pattern, and have the container in the Batch job call `SendTaskSuccess` itself when it finishes.",
        "Change the Task resource to the Run a Job pattern, which ends in `.sync`, such as `arn:aws:states:::batch:submitJob.sync`.",
        "Keep the Request Response pattern and increase `TimeoutSeconds` beyond the maximum job run time so that the state waits until the job finishes.",
        "Keep the Request Response pattern and add a 40-minute Wait state before the state that reads the results from S3."
      ],
      "answerIndex": 1,
      "explanation": "`.sync` makes Step Functions handle the polling and waiting for the Batch job status and continue when the job completes, which removes the team's loop · `.waitForTaskToken` works but requires changing the container to call back with the token, which adds code and responsibility and is not the simplest option for a service that supports .sync · Request Response continues immediately after submitting the job without waiting, and setting a timeout does not make it wait for the result · A fixed Wait state risks reading results before the job finishes or waiting longer than necessary"
    },
    {
      "q": "A factory runs a quality-inspection program on servers in its own data center, which does not open any inbound ports from the internet. Each job takes several hours, and a workflow on AWS must pause until the program returns its result. The team wants the program itself to **initiate contact to pick up work over outbound HTTPS only**. Which solution will meet these requirements?",
      "options": [
        "Use a Task with a Lambda function that connects through a VPN or AWS Direct Connect to call the factory server and dispatch the work.",
        "Configure a Task state that publishes a message to an Amazon SNS topic, with the server subscribed through an HTTPS endpoint that accepts requests from the internet.",
        "Create an Activity in Step Functions, have the worker call `GetActivityTask` to receive work, and return the result with `SendTaskSuccess` and the `taskToken`.",
        "Use an ECS task with the `.sync` pattern that connects through a VPN to the factory server to send the work and wait for the result."
      ],
      "answerIndex": 2,
      "explanation": "An Activity is designed so that a worker located anywhere can poll for work over outbound HTTPS and report results by using a token, without opening any inbound access · A Lambda function over VPN is the one calling into the server, and it is limited to 30 minutes, so it cannot support multi-hour jobs · An SNS HTTPS subscription requires the server to accept requests from outside, which violates the inbound constraint · An ECS task with .sync still needs an intermediary container that connects to the server, adds infrastructure, and does not let the worker poll for work"
    },
    {
      "q": "Workers in a video rendering system receive jobs through a Step Functions Activity, and each job runs for 6 hours. In the past, some instances were terminated mid-job, and the workflow waited until the full `TimeoutSeconds` of 8 hours expired before failing. The team wants the execution to **detect a lost worker within a few minutes** while still allowing normal jobs to run for the full 6 hours. Which solution will meet these requirements?",
      "options": [
        "Reduce the state's `TimeoutSeconds` to 10 minutes, and have the worker call `SendTaskSuccess` repeatedly every 5 minutes to extend it.",
        "Set `Retry` with `ErrorEquals` of `States.Timeout` and an appropriate `MaxAttempts` on the existing state so that failures are detected sooner.",
        "Add a Catch with `States.ALL` on the existing state that routes to a fallback state that calls `DescribeInstances` to check the worker status.",
        "Set `HeartbeatSeconds` on the Activity Task state, and have the worker call `SendTaskHeartbeat` periodically while it works."
      ],
      "answerIndex": 3,
      "explanation": "HeartbeatSeconds makes the state fail when no SendTaskHeartbeat is received within the configured interval, so a crashed worker is detected quickly without waiting for the full TimeoutSeconds · Reducing TimeoutSeconds to 10 minutes would fail normal 6-hour jobs prematurely, and SendTaskSuccess completes the task rather than extending it · Retry runs only after an error occurs, and without a heartbeat no error occurs until the original timeout expires · Catch handles a failure after it happens and does not make detection faster"
    },
    {
      "q": "An online advertising platform receives click events at about 300,000 per second at peak. Each event is validated, enriched, and written to Amazon DynamoDB, and the whole process takes no more than 30 seconds. The team does not need a visual execution history in the console because it already has logs in Amazon CloudWatch Logs, and it can tolerate occasional duplicate processing of a step. The team must choose the workflow type that **supports the high rate at the lowest cost per execution**. Which workflow type meets these requirements?",
      "options": [
        "Express Workflow, because it supports a very high execution rate and is billed by the number of executions, duration, and memory.",
        "Standard Workflow, because it is billed per state transition, which is cheaper with only a few states per execution, and it supports the same rate.",
        "Standard Workflow with a quota increase request for StartExecution so that it can support 300,000 per second.",
        "Express Workflow, because it keeps the execution history for the lifetime of the workflow with a visual view in the console and guarantees exactly-once execution."
      ],
      "answerIndex": 0,
      "explanation": "Express Workflow is designed for high-volume events (more than 100,000 per second) and short executions of up to 5 minutes, and it is priced by execution/duration/memory, which is cheaper for huge numbers of short executions · Standard limits the execution rate to roughly 2,000 per second and is billed per state transition, so it can neither handle nor afford this volume · Requesting a higher Standard quota does not reach hundreds of thousands per second and would still cost more · The claim that Express has a visual history and exactly-once execution is factually wrong, because Express uses CloudWatch Logs and asynchronous Express is at-least-once"
    },
    {
      "q": "A bank builds a loan-approval workflow. After automated document checks, the workflow pauses for a human officer to review, which can take 2 to 7 days. Regulators require that the execution history of every state be retained for later audit and that the funds-transfer step must not run twice. The volume is only a few hundred requests per day. The team must choose the workflow type that **matches the duration and execution-guarantee requirements**. Which workflow type meets these requirements?",
      "options": [
        "Synchronous Express Workflow, because it guarantees at-most-once execution, with CloudWatch Logs set to level ALL to capture every state.",
        "Standard Workflow, because it can run for up to 1 year, keeps an execution history, and guarantees exactly-once execution.",
        "Asynchronous Express Workflow, because it has a higher rate and sends logs for every state to CloudWatch Logs for later audit.",
        "Express Workflow integrated with Lambda, which writes the status of each state to DynamoDB so that it can run across weeks on its own."
      ],
      "answerIndex": 1,
      "explanation": "Standard runs for up to 1 year, supports waiting for people for several days, provides an execution history in the console, and offers the exactly-once execution that regulators require · Synchronous Express provides at-most-once and is limited to 5 minutes, so it cannot wait days for an officer, and complete logs do not fix the duration problem · Asynchronous Express is at-least-once, which could cause a duplicate funds transfer, and it is also limited to 5 minutes · Persisting state in DynamoDB to chain Express runs builds custom orchestration and still lacks Step Functions' exactly-once guarantee"
    },
    {
      "q": "A startup builds a chat app for sales teams. Users are on mobile devices with intermittent connectivity. They must see new messages immediately without refreshing, and they must be able to write messages while offline and have them sync when they come back online. On the backend, the client should request only the fields needed for each screen to save bandwidth, and the data is stored in Amazon DynamoDB. The team does not want to manage its own WebSocket servers. The team needs an API layer that **meets the real-time and offline requirements as a managed service**. Which solution will meet these requirements?",
      "options": [
        "Amazon API Gateway WebSocket API with Lambda functions handling `$connect` and `$default`, and connection IDs stored in DynamoDB.",
        "Amazon API Gateway REST API with a Lambda proxy integration to DynamoDB and caching enabled to reduce latency for new messages.",
        "AWS AppSync with GraphQL subscriptions over WebSocket and resolvers that connect directly to DynamoDB.",
        "Amazon CloudFront caching the latest messages at edge locations, with Lambda@Edge fetching more data from DynamoDB when the cache expires."
      ],
      "answerIndex": 2,
      "explanation": "AppSync is a managed GraphQL service with real-time subscriptions over WebSocket, lets clients select their own fields, connects resolvers directly to DynamoDB, and supports offline sync through its SDK/Amplify DataStore · API Gateway WebSocket provides real-time messaging but is not GraphQL, requires writing Lambda code and managing connection IDs, and has no built-in offline sync · A REST API is request-response with no push to clients, and caching does not deliver new messages instantly · CloudFront/Lambda@Edge is for content delivery, not real-time push or offline sync"
    },
    {
      "q": "An internal platform team at a logistics company has an AWS AppSync API for parcel data. The delivery staff's mobile app signs in through an Amazon Cognito user pool. An internal batch system running on Amazon ECS must call certain mutations by using the task's IAM role. The team does not want two separate APIs because the schema is the same. App users must see only the permitted queries, while the internal mutations must be limited to IAM callers. The team must configure this **in a single API and separate permissions by caller type**. Which solution will meet these requirements?",
      "options": [
        "Set the default authorization to `AWS_IAM` only, and have app users exchange their Cognito token for IAM credentials through an identity pool before calling.",
        "Set `AWS_LAMBDA` as the only mode, and have the authorizer function validate both the Cognito token and the SigV4 signature from ECS itself.",
        "Set `API_KEY` as an additional mode, and embed the same key in both the mobile app and the ECS task definition.",
        "Set the default authorization to `AMAZON_COGNITO_USER_POOLS`, add `AWS_IAM` as an additional mode, and annotate the fields that IAM may access with `@aws_iam`."
      ],
      "answerIndex": 3,
      "explanation": "AppSync supports multiple authorization modes in one API: set Cognito as the default, add IAM as an additional mode, and control access at the field level with directives such as `@aws_iam` · Using IAM only forces app users through an identity pool and loses direct Cognito group-based authorization · AWS_LAMBDA requires writing and maintaining a custom authorizer, which adds overhead, and SigV4 is not a format that a Lambda authorizer receives for validation · A shared API key cannot distinguish callers and is not suitable for production security"
    },
    {
      "q": "A frontend developer at a startup is connecting a React app to a newly created AppSync API in a sandbox account. The team has not yet created a Cognito user pool or chosen an identity provider, and it wants the frontend to call the API today by using values placed in the app's configuration. All data is test data and will be deleted. The team must choose the authorization mode that **can be used the fastest without setting up any additional identity system**, and it must also understand the limitations of that mode. Which option meets these requirements?",
      "options": [
        "`API_KEY`, which is suitable for testing or temporary public access, but the key has a configurable expiration and should not be used in production that requires strong security.",
        "`AWS_IAM`, because the frontend can sign requests with SigV4 immediately, without credentials from a Cognito identity pool or any role.",
        "`OPENID_CONNECT`, because AppSync automatically issues JWTs to the app itself, with no external OIDC provider involved.",
        "`AWS_LAMBDA`, because AppSync creates a default authorizer function and accepts requests from any source without writing any code."
      ],
      "answerIndex": 0,
      "explanation": "API_KEY requires no identity provider and works immediately through the `x-api-key` header, which suits dev/test, but it does not identify users and should not be used in production · AWS_IAM requires signing credentials, which a browser must obtain from a Cognito identity pool or role, so an additional identity setup is needed · OPENID_CONNECT requires an existing OIDC provider that issues tokens, and AppSync does not issue JWTs itself · AWS_LAMBDA requires the team to write and deploy its own authorizer, which AppSync does not create"
    },
    {
      "q": "A travel company creates an AppSync API in the ap-southeast-1 Region and wants apps to call it through the company's domain, `api.example.com`, instead of the default URL. The domain is managed in Amazon Route 53. The team already has an ACM certificate for `*.example.com` issued in ap-southeast-1 for the website's Application Load Balancer. The team needs to **prepare the certificate and DNS so that the custom domain works correctly**. Which solution will meet these requirements?",
      "options": [
        "Use the existing certificate in ap-southeast-1 for the custom domain because the AppSync API is in the same Region, and create an alias to the API.",
        "Request a new ACM certificate in `us-east-1` because AppSync creates a CloudFront distribution, and then create a DNS record that points to that distribution.",
        "Request a new ACM certificate in `us-east-1`, but create a CNAME that points directly to the default endpoint of the AppSync API in ap-southeast-1.",
        "Import a certificate into the IAM server certificate store in ap-southeast-1 and associate it with the AppSync custom domain."
      ],
      "answerIndex": 1,
      "explanation": "According to the AppSync documentation, a custom domain uses a CloudFront distribution that AWS manages, so the ACM certificate must be in us-east-1 and the DNS record must point to the CloudFront distribution domain name that is returned · A certificate in ap-southeast-1 works with an ALB, but CloudFront does not use ACM certificates outside us-east-1, so it cannot be associated · Pointing DNS at the original endpoint bypasses the distribution, so the TLS certificate would not match the domain and the custom domain that was created would not be used · The IAM server certificate store is a legacy option for ELB/CloudFront and is not the method AppSync uses"
    },
    {
      "q": "A three-person team at a retail company develops a React web app stored in a Git repository. The team wants every push to the `main` branch to be built and deployed to hosting, with a separate preview for each pull request. The team also needs to quickly add Amazon Cognito sign-in and S3 storage for user files without a dedicated infrastructure team. The team wants a service that **combines hosting, CI/CD, and a serverless backend in one place**. Which service meets these requirements?",
      "options": [
        "AWS CodePipeline with CodeBuild and CodeDeploy deploying to S3 and CloudFront, with the team writing CloudFormation to create Cognito and S3 itself.",
        "AWS Elastic Beanstalk deploying the app on EC2 with Git integration, adding Cognito and S3 through `.ebextensions` files.",
        "AWS Amplify, which provides Hosting with Git-based CI/CD and pull request previews and integrates with Cognito, AppSync, and S3.",
        "AWS App Runner building and deploying from the repository as a container service with automatic scaling."
      ],
      "answerIndex": 2,
      "explanation": "Amplify combines Hosting, Git-based CI/CD, per-PR previews, and a CLI/console to add Cognito/AppSync/S3 without setting up all the infrastructure yourself · CodePipeline with CodeBuild and CodeDeploy can work, but the team must assemble the pipeline and write all the IaC itself, which adds overhead · Elastic Beanstalk is a platform for server-side apps on EC2, not static SPA hosting, and it has no per-PR previews · App Runner runs container-based web services, not static hosting, and provides no backend such as auth or storage"
    },
    {
      "q": "A mobile app for field inspectors in remote areas is built with Amplify. Users record inspection notes for hours without any signal, and the data must be consolidated in the cloud when they return online. If the same record is edited from two devices, a conflict resolution mechanism is required. The team uses Amplify DataStore as the client-side data layer and needs to know **which AWS cloud service DataStore uses to sync data**. Which service is it?",
      "options": [
        "Amazon Cognito Sync, which stores per-user key-value data and syncs it across devices through the identity pool configured in Cognito.",
        "AWS DataSync, which uses an agent to move data between on-premises storage and Amazon S3 or Amazon EFS on a predefined schedule.",
        "Amazon DynamoDB Streams, which pushes table changes directly to all of a user's devices without going through any other service.",
        "AWS AppSync, which provides the GraphQL API, subscriptions, and conflict resolution for syncing from devices."
      ],
      "answerIndex": 3,
      "explanation": "Amplify DataStore stores data on the device and syncs with the cloud through AppSync (a GraphQL API with subscriptions and conflict resolution), which matches the scenario · Cognito Sync is a legacy service for syncing key-value profile data, is not what DataStore uses to sync, and lacks the same GraphQL and conflict resolution · AWS DataSync moves large volumes of files between storage systems and is unrelated to syncing mobile app data · DynamoDB Streams delivers change records to server-side consumers and cannot push directly to mobile devices or handle offline scenarios"
    },
    {
      "q": "A team builds a state machine that validates orders. The input is JSON such as `{\"orderId\":\"A1\",\"orderTotal\":15000}`. If the total exceeds 10,000 baht, the order must go to a manager approval step. Otherwise, it must go straight to shipping. Currently the team writes a small Lambda function solely to compare the number and return a path name, which incurs invocation costs and requires a separate deployment. The team wants to **decide the path inside the state machine itself without invoking Lambda**. Which solution will meet these requirements?",
      "options": [
        "A Choice state with a `NumericGreaterThan` rule on `$.orderTotal` set to 10000, and `Default` set to the shipping step.",
        "A Pass state that adds a `needApproval` flag to the output based on `orderTotal`, and a next state that reads the flag to choose the path itself.",
        "A Parallel state with two branches, approval and shipping, where each branch skips itself based on the value of `orderTotal`.",
        "A Wait state with `SecondsPath` set from `$.orderTotal` to delay before entering the appropriate path."
      ],
      "answerIndex": 0,
      "explanation": "A Choice state evaluates conditions on the input, such as NumericGreaterThan, and selects Next by itself without Lambda, and Default handles the case where no condition matches · A Pass state cannot make decisions or branch on values; it only passes or injects data · A Parallel state always runs all branches at the same time, so both approval and shipping would run, rather than selecting a single path · A Wait state delays by seconds or timestamp and does not route by amount"
    },
    {
      "q": "A marketing department wants an image-processing workflow to run automatically when a new file is uploaded to an S3 bucket and when an internal app calls an endpoint on an API Gateway that the team exposes. Both sources must start a new execution of the same state machine and pass input data. The team wants to know **which Step Functions API** the integration from S3 through Amazon EventBridge and the integration from API Gateway must call to start the workflow. Which API is it?",
      "options": [
        "`CreateActivity`, which both sources call to create a new activity for a worker to pick up the event and process it.",
        "`StartExecution`, which the EventBridge rule and the API Gateway service integration call with the input.",
        "`SendTaskSuccess`, which both sources call to send data to a waiting state machine so that it starts working.",
        "`StartSyncExecution`, which EventBridge calls to wait for the result for every Standard Workflow."
      ],
      "answerIndex": 1,
      "explanation": "StartExecution is the API that creates a new execution of a state machine, and it is what EventBridge targets and API Gateway AWS service integrations call · CreateActivity creates an activity resource for external workers and does not start a workflow · SendTaskSuccess is used to respond to a task that is already waiting for a token, and it cannot start a new execution · StartSyncExecution works only with Express Workflows and does not support Standard Workflows, so it cannot be the standard method for every state machine"
    },
    {
      "q": "A data company has an ETL job triggered by IoT gateways about 40,000 times per second. Each execution has 8 states, runs for about 10 seconds in total, and does not wait for a person. The company currently uses a Standard Workflow and finds the cost very high because it is billed per state transition, and it also hits the execution start rate limit. The team does not need an execution history in the console and already has CloudWatch Logs. The team wants to **reduce cost and support this rate by changing the workflow type**. Which solution will meet these requirements?",
      "options": [
        "Keep the Standard Workflow and consolidate the 8 states into fewer states by using a Parallel state to reduce the number of transitions per execution.",
        "Keep the Standard Workflow and add Wait states between steps to spread the execution start rate below the quota.",
        "Change to an Express Workflow, because it suits high-volume short-running work and is billed by execution, duration, and memory.",
        "Change to an Activity task so that external workers process the work instead of Step Functions, which avoids transition charges."
      ],
      "answerIndex": 2,
      "explanation": "Express Workflow supports a very high rate and is billed by execution/duration/memory, which is cheaper for huge volumes of short executions of up to 5 minutes, and since a visual history is not needed, nothing is lost · A Parallel state still counts transitions for every state in its branches and does not solve the execution start rate problem · Wait states increase the duration and transitions of each execution without reducing the number of executions that must start · An Activity task is still a state in a Standard Workflow, so it is still billed per transition and adds the burden of workers that must poll"
    }
  ]
};

export default topic;
