import type { Topic } from "../types";

const topic: Topic = {
  "slug": "lambda",
  "no": "18",
  "title": "AWS Lambda",
  "subtitle": "Serverless functions",
  "category": "compute",
  "icon": "Zap",
  "summary": "Lambda: runtimes, triggers, invocation, ALB/Function URL, concurrency, cold start/SnapStart, versions/aliases/CodeDeploy, VPC/EFS, limits, best practices",
  "readMin": 11,
  "sections": [
    {
      "id": "lambda-fundamentals",
      "no": "01",
      "title": "พื้นฐาน Lambda (Serverless Functions)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Lambda** คือบริการ **serverless** ที่รันโค้ดเป็นฟังก์ชันแบบ event-driven (ทำงานเมื่อมี event เข้ามา) โดยไม่ต้องจัดการ server เอง"
        },
        {
          "type": "paragraph",
          "text": "ข้อดีหลักคือเรามีหน้าที่เขียนโค้ดอย่างเดียว งานดูแลเครื่องเป็นของ AWS"
        },
        {
          "type": "bulletList",
          "items": [
            "เราเขียนแค่โค้ด Lambda จัดการ provisioning (จัดเตรียมเครื่อง), scaling (ขยายตาม load), patching (อัปเดตระบบ) และ availability (ให้บริการได้ต่อเนื่อง) ให้ทั้งหมด",
            "**scale อัตโนมัติ**: เพิ่ม instance ตาม load",
            "**จ่ายตามการใช้งานจริง** (pay per use): ไม่มีค่าใช้จ่ายเมื่อไม่มี request"
          ]
        },
        {
          "type": "paragraph",
          "text": "ลักษณะ 4 อย่างของ Lambda ที่ใช้ตัดสินว่างานแบบไหนเหมาะกับมัน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Event-driven**: ฟังก์ชันถูก trigger (ตัวกระตุ้นให้ฟังก์ชันเริ่มทำงาน) โดย event จากบริการอื่น เช่น S3, API Gateway, DynamoDB Streams",
            "**Stateless**: แต่ละ invocation เป็นอิสระ ห้ามพึ่ง state ค้างใน memory ระหว่าง invocation (invocation = การเรียกฟังก์ชัน 1 ครั้ง; ยกเว้น execution context reuse คือการที่ environment เดิมถูกใช้ซ้ำ ซึ่งไม่การันตี)",
            "**Short-lived**: รันสูงสุด **30 นาที (1,800 วินาที)** ต่อ invocation (**เดิม 15 นาที / 900 วินาที** — ข้อสอบ/เนื้อหาเก่ายังใช้ 15 นาที) ไม่เหมาะกับงานยาว ๆ (งานยาวใช้ ECS/Fargate/Batch)",
            "**Integrated**: ผสานกับบริการ AWS เกือบทุกตัวเป็น trigger หรือ destination"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "ดูคำสำคัญในโจทย์ แล้วเลือกระหว่าง **Lambda** กับ **ECS/Fargate/EC2** (ECS/Fargate = บริการรัน container, EC2 = เครื่องเสมือนที่เราดูแลเอง) · **เลือก Lambda:** โจทย์เน้น 'no server management', 'cost only when running', 'event-driven', 'auto-scaling instantly' · **พิจารณา ECS/Fargate/EC2 แทน:** ต้องรันนานเกิน 15–30 นาที, ต้องการ control OS, หรือ workload ทำงานต่อเนื่องตลอดเวลา",
          "title": "Lambda vs EC2/Fargate"
        }
      ]
    },
    {
      "id": "triggers-invocation",
      "no": "02",
      "title": "Triggers & Invocation Types (Sync / Async / Event Source Mapping)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "การ invoke Lambda แบ่งเป็น **3 รูปแบบ** ซึ่งเป็นหัวข้อที่ออกสอบบ่อยมาก ต้องแยกให้ออกว่าแต่ละ trigger เป็นแบบไหน เพราะพฤติกรรม retry และ error handling ต่างกัน"
        },
        {
          "type": "subCard",
          "title": "1) Synchronous Invocation",
          "desc": "Caller รอผลลัพธ์ทันที (request-response) ถ้า error ฝั่ง caller ต้อง retry เอง"
        },
        {
          "type": "paragraph",
          "text": "บริการที่เรียก Lambda แบบ sync (API Gateway = ประตูรับ HTTP request เข้า API):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Trigger หลัก:** **API Gateway, Application Load Balancer (ALB), Cognito, Lambda function URLs**",
            "**เรียกตรง:** CLI/SDK, Step Functions",
            "**อื่น ๆ:** **Amazon Data Firehose** (เรียก Lambda เพื่อแปลงข้อมูลก่อนส่งต่อ), **Amazon Lex, S3 Batch, VPC Lattice**"
          ]
        },
        {
          "type": "subCard",
          "title": "2) Asynchronous Invocation",
          "desc": "Event เข้า internal queue ของ Lambda แล้ว return ทันที (caller ไม่รอผล)"
        },
        {
          "type": "paragraph",
          "text": "แบบ async เหมาะกับงานที่ไม่ต้องรอผล เช่น ประมวลผลไฟล์หลังอัปโหลด Lambda จัดการ retry ให้เอง (รายละเอียดอยู่ด้านล่าง):"
        },
        {
          "type": "bulletList",
          "items": [
            "Lambda **retry อัตโนมัติ 2 ครั้ง** (รวม 3 ครั้ง)",
            "ส่ง failure ไปที่ **DLQ** หรือ **Destinations** ได้",
            "**ตัวอย่าง trigger:** **S3, SNS, EventBridge, CloudWatch Logs, CodeCommit, CodePipeline, CloudFormation, AWS Config, SES, IoT**"
          ]
        },
        {
          "type": "subCard",
          "title": "3) Event Source Mapping (Poll-based)",
          "desc": "Lambda **poll** record จาก stream/queue เอง แล้วเรียกฟังก์ชันแบบ synchronous (เป็น batch) ใช้กับ **Kinesis Data Streams, DynamoDB Streams, SQS (standard & FIFO), Amazon MQ, Kafka/MSK** การ retry ขึ้นกับชนิด source"
        },
        {
          "type": "heading",
          "text": "Async invocation: ถ้า function error จะเกิดอะไรขึ้น"
        },
        {
          "type": "paragraph",
          "text": "ตอนเรียกแบบ async Lambda เก็บ event ไว้ในคิวภายในก่อน แล้วค่อยรันฟังก์ชัน ถ้าฟังก์ชัน error Lambda จะ **ลองรันใหม่ (retry)** ให้เอง เราปรับพฤติกรรมนี้ได้ด้วยค่าตั้ง 2 ตัว"
        },
        {
          "type": "bulletList",
          "items": [
            "**retry อัตโนมัติ:** ถ้าฟังก์ชัน error จะ retry อีก **2 ครั้ง** (รอ **1 นาที** แล้วรออีก **2 นาที**)",
            "**`MaximumRetryAttempts`** = จำนวนครั้งที่ retry ตั้งได้ **0–2**",
            "**`MaximumEventAgeInSeconds`** = event อยู่ในคิวได้นานสุดเท่าไร ตั้งได้สูงสุด **6 ชม.** เกินแล้ว event ถูกทิ้ง"
          ]
        },
        {
          "type": "paragraph",
          "text": "event ที่ล้มเหลวหรือหมดอายุจะ **ถูกทิ้ง** เว้นแต่เราตั้งที่เก็บไว้ คือ **DLQ** (คิวสำหรับเก็บ event ที่ล้มเหลว) หรือ **on-failure destination** (ปลายทางที่ส่ง event ล้มเหลวไปให้) ดูรายละเอียดในหัวข้อเรื่อง DLQ และ Destinations ด้านล่าง"
        },
        {
          "type": "bulletList",
          "items": [
            "**ถ้าถูก throttle** (Lambda ตอบ error 429 คือขอเกินโควต้า concurrency) **หรือเจอ 5xx** (error ฝั่ง service) Lambda จะ retry ต่อได้นานถึง **6 ชม.** โดยเว้นช่วงห่างขึ้นเรื่อย ๆ (สูงสุด 5 นาที)",
            "**idempotent** = ฟังก์ชันที่รันซ้ำกี่ครั้งผลก็เหมือนเดิม (เช่น เขียนทับค่าเดิม ไม่ใช่บวกเพิ่มทุกครั้ง) ต้องออกแบบแบบนี้ เพราะ event เดียวอาจถูกเรียกมากกว่า 1 ครั้งจากการ retry"
          ]
        },
        {
          "type": "heading",
          "text": "ตัวอย่าง trigger แบบ async ที่ควรรู้"
        },
        {
          "type": "bulletList",
          "items": [
            "**S3 -> Lambda:** ถ้า bucket **ไม่เปิด versioning** การเขียน key เดียวกันหลายครั้งพร้อมกันอาจได้ event เพียงครั้งเดียว",
            "**Schedule:** ใช้ **EventBridge rule แบบ cron/rate** (ตั้งเวลารันซ้ำ เช่น ทุก 5 นาที) ทำเป็น serverless cron ได้ (EventBridge เดิมชื่อ CloudWatch Events)",
            "**CodePipeline -> Lambda:** เรียกฟังก์ชันเป็นหนึ่งขั้น (action) ใน pipeline ได้ (เป็น async) ฟังก์ชันต้องรายงานผลกลับให้ CodePipeline เองว่าสำเร็จหรือล้มเหลว"
          ]
        },
        {
          "type": "heading",
          "text": "Service ที่เรียกแบบ sync จะรอไม่นาน"
        },
        {
          "type": "paragraph",
          "text": "เมื่อ service อื่นเรียก Lambda แบบ sync เขารอผลแค่ช่วงหนึ่งแล้วเลิกรอ แต่ **ฟังก์ชันไม่ได้หยุดตาม** ยังรันต่อจนจบ และยังถูกคิดเงินตามเวลาที่รันจริง"
        },
        {
          "type": "bulletList",
          "items": [
            "**API Gateway REST API** รอ **29 วินาที** (default)",
            "**API Gateway HTTP API** รอสูงสุด **30 วินาที**",
            "**Cognito user pool trigger** รอ **5 วินาที**"
          ]
        }
      ]
    },
    {
      "id": "lambda-alb",
      "no": "03",
      "title": "Lambda & Application Load Balancer",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**ALB** ใช้ Lambda เป็น **target** ได้ (target type = `lambda`) เพื่อเปิด Lambda เป็น HTTP/HTTPS endpoint ผ่าน listener rule (path/header-based routing)"
        },
        {
          "type": "paragraph",
          "text": "ลำดับการทำงาน: ผู้ใช้ส่ง HTTP request -> **ALB แปลงเป็น JSON event** -> เรียกฟังก์ชันแบบ **synchronous** (รอผล) -> ฟังก์ชันตอบเป็น JSON -> **ALB แปลงกลับเป็น HTTP response** ส่งให้ผู้ใช้"
        },
        {
          "type": "heading",
          "text": "ตั้งค่าให้ ALB เรียก Lambda ได้"
        },
        {
          "type": "paragraph",
          "text": "ALB ต้องได้รับสิทธิ์ก่อนจึงเรียกฟังก์ชันได้ โดยเพิ่มสิทธิ์ใน **resource-based policy** (นโยบายที่ผูกกับตัวฟังก์ชันเอง บอกว่า \"ใครเรียกฟังก์ชันนี้ได้\")"
        },
        {
          "type": "bulletList",
          "items": [
            "**principal** (ผู้ที่ได้รับสิทธิ์) คือ `elasticloadbalancing.amazonaws.com` ทำ action `lambda:InvokeFunction`",
            "จำกัดด้วย `--source-arn` เป็น ARN ของ **target group** เพื่อให้เฉพาะ target group นี้เรียกได้",
            "ถ้าตั้งผ่าน console ระบบเพิ่มสิทธิ์ให้เอง แต่ถ้าใช้ CLI ต้องรัน `aws lambda add-permission` เอง"
          ]
        },
        {
          "type": "heading",
          "text": "ข้อจำกัดที่ต้องจำ"
        },
        {
          "type": "bulletList",
          "items": [
            "**1 target group = 1 function**",
            "function กับ target group ต้องอยู่ใน **account และ Region เดียวกัน**",
            "แนะนำให้ลงทะเบียนด้วย **alias ARN** (alias = ชื่อเรียกที่ชี้ไปยัง version หนึ่งของฟังก์ชัน)",
            "ขนาด body ของ request และ response สูงสุด **1 MB** (น้อยกว่า 6 MB ของ Lambda แบบ sync)",
            "**ไม่รองรับ WebSocket**",
            "**Health check ปิดเป็น default** สำหรับ Lambda target group เปิดได้เพื่อทำ DNS failover กับ Route 53 (health check ที่เปิดคิดเงินเหมือนมีการเรียก Lambda)"
          ]
        },
        {
          "type": "heading",
          "text": "รูปแบบ event ที่ได้รับ และ response ที่ต้องตอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**event ที่ฟังก์ชันได้รับ** มี `requestContext.elb.targetGroupArn` (target group ที่เรียกมา), `httpMethod` (GET/POST ฯลฯ), `path`, `queryStringParameters`, `headers`, `body`, `isBase64Encoded`",
            "**response ที่ฟังก์ชันต้องตอบ** ต้องมี `statusCode`, `statusDescription`, `isBase64Encoded`, `headers` และ `body`",
            "ถ้าจะส่งข้อมูล binary ให้แปลงเป็น Base64 และตั้ง `isBase64Encoded: true`"
          ]
        },
        {
          "type": "heading",
          "text": "Multi-value headers"
        },
        {
          "type": "paragraph",
          "text": "บางครั้ง client ส่ง key เดียวกันหลายค่า เช่น `?name=foo&name=bar`"
        },
        {
          "type": "bulletList",
          "items": [
            "**ไม่เปิด multi-value headers:** ALB ส่งให้ Lambda แค่ **ค่าสุดท้าย** (`bar`)",
            "**เปิด** attribute `lambda.multi_value_headers.enabled` ที่ target group: ค่าจะมาเป็น **array** (`[\"foo\",\"bar\"]`) ใน `multiValueHeaders` / `multiValueQueryStringParameters`",
            "เมื่อเปิดแล้ว response ต้องใช้ `multiValueHeaders` แทน `headers`"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "",
            "ปิด (default)",
            "เปิด multi-value"
          ],
          "rows": [
            [
              "Request headers",
              "`headers` (string, ค่าสุดท้าย)",
              "`multiValueHeaders` (array)"
            ],
            [
              "Query string",
              "`queryStringParameters`",
              "`multiValueQueryStringParameters`"
            ],
            [
              "Response headers",
              "`headers`",
              "`multiValueHeaders`"
            ]
          ]
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"statusCode\": 200,\n  \"statusDescription\": \"200 OK\",\n  \"isBase64Encoded\": false,\n  \"headers\": { \"Content-Type\": \"text/html\" },\n  \"body\": \"<h1>Hello from Lambda!</h1>\"\n}"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ALB → Lambda = **sync invocation** (error คืนให้ ALB/ client ทันที ไม่มี auto retry แบบ async) และถ้าโจทย์ถามว่าทำไมหลาย query value หายเหลือค่าเดียว → ต้อง **เปิด multi-value headers**"
        }
      ]
    },
    {
      "id": "event-source-mapping-detail",
      "no": "04",
      "title": "Event Source Mapping เจาะลึก (Streams vs Queues)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Event Source Mapping (ESM) มีพฤติกรรมต่างกันระหว่าง **stream-based** (Kinesis, DynamoDB Streams) กับ **queue-based** (SQS) ซึ่งเป็นจุดที่ข้อสอบชอบหลอก"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "Kinesis / DynamoDB Streams",
            "SQS"
          ],
          "rows": [
            [
              "การประมวลผล",
              "อ่านตาม shard, ordered ภายใน shard",
              "ไม่มีลำดับ (FIFO รักษาลำดับ per group)"
            ],
            [
              "Retry บน error",
              "retry ทั้ง batch จนสำเร็จหรือ record หมดอายุ (blocked!)",
              "record กลับเข้า queue หลัง visibility timeout"
            ],
            [
              "Concurrency",
              "1 Lambda ต่อ shard (เพิ่มด้วย parallelization factor สูงสุด 10)",
              "scale ตาม batch / queue depth"
            ],
            [
              "Error handling",
              "ใช้ on-failure destination, bisect batch, max retry/age",
              "ใช้ **DLQ ที่ตั้งบน SQS เอง** (ไม่ใช่ Lambda DLQ)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**ตั้ง DLQ บน SQS queue เอง (redrive policy = กฎบน queue ที่บอกว่า message ที่ล้มเหลวเกินกี่ครั้งให้ย้ายไป DLQ)** ไม่ใช่บน Lambda",
          "title": "กับดัก: SQS DLQ ตั้งที่ไหน"
        },
        {
          "type": "paragraph",
          "text": "เหตุผลคือ Lambda DLQ เป็นของโหมด async เท่านั้น ส่วน SQS เป็นฝ่ายที่ Lambda ไป poll เอง:"
        },
        {
          "type": "bulletList",
          "items": [
            "Lambda DLQ/Destinations ใช้กับ **asynchronous invocation** เท่านั้น",
            "SQS เป็น event source mapping จึงไม่ใช้ DLQ ของ Lambda",
            "ข้อสอบชอบใช้ตัวลวงให้ตั้ง DLQ ที่ Lambda"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "**Poison pill** = record เสียที่ประมวลผลไม่ผ่านซ้ำ ๆ ใน Kinesis/DynamoDB Streams มัน **block ทั้ง shard** (Lambda retry batch เดิมไปเรื่อย ๆ จนกว่า record จะหมดอายุ) วิธีแก้ดูด้านล่าง",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "วิธีแก้ poison pill ใน stream คือชุดตั้งค่า 4 ตัวนี้ (ใช้ร่วมกันได้):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Bisect Batch on Function Error** — เมื่อ error ให้ **แบ่ง batch ครึ่งแล้วลองใหม่ทีละครึ่ง** เพื่อหา record ที่เสีย",
            "**Maximum Retry Attempts** — จำกัดจำนวนครั้งที่ retry ก่อนทิ้ง batch",
            "**Maximum Record Age** — ทิ้ง record ที่เก่ากว่าเวลาที่กำหนด",
            "**on-failure destination (SQS/SNS)** — ส่ง batch ที่ถูกทิ้งไปเก็บไว้ตรวจสอบทีหลัง"
          ]
        },
        {
          "type": "heading",
          "text": "ตั้งค่า batch และความเร็ว: Stream (Kinesis / DynamoDB Streams)"
        },
        {
          "type": "bulletList",
          "items": [
            "**`MaximumBatchingWindowInSeconds`** = รอสะสม record ได้นานสุดกี่วินาทีก่อนเรียกฟังก์ชัน ช่วยเมื่อ traffic น้อย จะได้ไม่เรียกฟังก์ชันถี่เกินไป",
            "**`ParallelizationFactor`** = ให้ shard เดียวประมวลผลหลาย batch พร้อมกัน สูงสุด **10 batch ต่อ shard** (ปกติ 1 shard = 1 batch)",
            "ลำดับของ record ยังคงรักษาไว้ **ต่อ partition key** (record ที่ key เดียวกันยังเรียงตามเดิม)"
          ]
        },
        {
          "type": "heading",
          "text": "ตั้งค่า concurrency: SQS"
        },
        {
          "type": "paragraph",
          "text": "**Concurrency** = จำนวนฟังก์ชันที่รันพร้อมกัน ถ้า queue มี message เยอะ Lambda จะเพิ่มจำนวนที่รันพร้อมกันให้เอง"
        },
        {
          "type": "bulletList",
          "items": [
            "**SQS standard queue:** เริ่มที่ **5 batch พร้อมกัน** แล้วเพิ่มได้อีกสูงสุด **300 concurrent invokes ต่อนาที**",
            "เพดานต่อ event source mapping 1 ตัว (ค่า default) คือ **1,250** invocation พร้อมกัน ถ้าต้องการมากกว่านี้ให้ใช้ **provisioned mode** (โหมดจองความจุไว้ล่วงหน้า)",
            "**Maximum concurrency** (ตั้งได้ **2–1,000**) = เพดานที่เราตั้งเองให้ queue นี้ ใช้เมื่อไม่อยากให้ queue เดียวกินโควต้า concurrency ของทั้ง account หรือของฟังก์ชันจนหมด",
            "Maximum concurrency **ใช้ร่วมกับ provisioned mode ไม่ได้**"
          ]
        },
        {
          "type": "heading",
          "text": "SQS FIFO + Lambda"
        },
        {
          "type": "bulletList",
          "items": [
            "FIFO queue แบ่ง message เป็นกลุ่มด้วย **message group ID** (message ใน group เดียวกันต้องเรียงลำดับ)",
            "Lambda รันพร้อมกันได้ **ไม่เกินจำนวน group** หรือค่า Maximum concurrency แล้วแต่ค่าไหนต่ำกว่า เช่น มี 6 group ตั้ง max 10 ก็รันพร้อมกันได้แค่ 6",
            "ถ้า batch มี error จะ retry message ของ group นั้นจนจบก่อน จึงรับ message ถัดไปของ group เดียวกัน (เพื่อรักษาลำดับ)"
          ]
        },
        {
          "type": "heading",
          "text": "Metric ที่ใช้ดูสุขภาพ (CloudWatch)"
        },
        {
          "type": "bulletList",
          "items": [
            "`Invocations` (จำนวนครั้งที่ถูกเรียก), `Duration` (เวลาที่ใช้), `Errors` (จำนวน error), `Throttles` (ครั้งที่ถูกปฏิเสธเพราะเกินโควต้า)",
            "`ConcurrentExecutions` (จำนวนที่รันพร้อมกัน), `AsyncDeliveryFailures` (ส่ง event ไป destination/DLQ ไม่สำเร็จ)",
            "**`IteratorAge`** = อายุของ record ล่าสุดที่เพิ่งอ่าน ใช้กับ stream ยิ่งสูงแปลว่าฟังก์ชัน **ประมวลผลตามไม่ทัน** ข้อมูลใหม่ที่เข้ามา"
          ]
        },
        {
          "type": "heading",
          "text": "Event filtering: ให้ฟังก์ชันรับเฉพาะ record ที่ต้องการ"
        },
        {
          "type": "paragraph",
          "text": "ตั้ง **filter criteria** ที่ event source mapping เพื่อให้ Lambda เรียกฟังก์ชันเฉพาะ record ที่ตรงเงื่อนไข ช่วยลดจำนวนครั้งที่เรียกและลดค่าใช้จ่าย"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ได้กับ **SQS, Kinesis, DynamoDB Streams, Amazon MQ, MSK และ self-managed Kafka**",
            "เขียน filter ด้วย syntax เดียวกับ **EventBridge event pattern**",
            "มีได้ **5 filter ต่อ mapping** (ขอเพิ่มได้ถึง 10)",
            "ถ้ามีหลาย filter จะเป็น **OR** คือ record ตรงอันใดอันหนึ่งก็ถูกส่งให้ฟังก์ชัน"
          ]
        },
        {
          "type": "heading",
          "text": "record ที่ไม่ตรง filter ไปไหน"
        },
        {
          "type": "bulletList",
          "items": [
            "**SQS:** Lambda ลบ message นั้นทิ้งให้เอง",
            "**Kinesis / DynamoDB Streams:** iterator ข้าม record นั้นไป (record ยังอยู่ใน stream จนหมดอายุตาม retention)"
          ]
        },
        {
          "type": "paragraph",
          "text": "ชื่อ field ที่ filter ต้องอ้างถึงต่างกันตามต้นทาง ใส่ผิดจะไม่ตรงเงื่อนไข:"
        },
        {
          "type": "bulletList",
          "items": [
            "**SQS** ใช้ `body`",
            "**Kinesis** ใช้ `data`",
            "**DynamoDB Streams** ใช้ `dynamodb`"
          ]
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "# ให้ฟังก์ชันทำงานเฉพาะ record ที่ eventName = INSERT (DynamoDB Streams)\naws lambda update-event-source-mapping \\\n  --uuid <esm-uuid> \\\n  --filter-criteria '{\"Filters\":[{\"Pattern\":\"{\\\"eventName\\\":[\\\"INSERT\\\"]}\"}]}'"
        }
      ]
    },
    {
      "id": "partial-batch-response",
      "no": "05",
      "title": "Partial Batch Response & Error Handling ของ Event Source Mapping",
      "blocks": [
        {
          "type": "paragraph",
          "text": "โดยปกติ Lambda อ่านข้อมูลจาก **SQS, Kinesis หรือ DynamoDB Streams** เป็น batch (เช่น 10 รายการ) ปัญหาคือ Lambda ตัดสินผลทีละ batch ไม่ใช่ทีละรายการ"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้ามี **แค่ 1 รายการ fail (throw error = โยน exception ออกจากฟังก์ชัน) จะนับว่าทั้ง batch fail**",
            "Lambda retry ทั้งก้อน",
            "ผลคือรายการที่สำเร็จไปแล้วถูกทำซ้ำ (duplicate)",
            "ใน stream อาจทำให้ shard ติดค้างไปเรื่อย ๆ"
          ]
        },
        {
          "type": "heading",
          "text": "Partial Batch Response (ReportBatchItemFailures)"
        },
        {
          "type": "paragraph",
          "text": "**Partial Batch Response** ให้ฟังก์ชันบอก Lambda ว่า record ไหนใน batch ที่ fail จริง ๆ Lambda จะ retry เฉพาะรายการนั้น ไม่ต้องทำซ้ำทั้งก้อน"
        },
        {
          "type": "bulletList",
          "items": [
            "เปิดโดยใส่ `ReportBatchItemFailures` ใน **FunctionResponseTypes** ของ event source mapping (ESM = ตัวตั้งค่าที่ให้ Lambda poll stream/queue)",
            "ฟังก์ชันต้อง **return** object `batchItemFailures` ที่มีรายการ `itemIdentifier` ของ record ที่ fail (ไม่ใช่ throw exception)",
            "**SQS**: `itemIdentifier` = `messageId` — Lambda ลบเฉพาะ message ที่สำเร็จ ส่วนที่ fail กลับเข้า queue หลัง visibility timeout",
            "**Kinesis / DynamoDB Streams**: `itemIdentifier` = **sequence number** — Lambda checkpoint (จำตำแหน่งที่อ่านสำเร็จแล้ว) ถึง record ก่อนหน้า แล้ว retry ตั้งแต่ record ที่ fail (sequence number ต่ำสุด) เป็นต้นไป",
            "ถ้า return `batchItemFailures` เป็น list ว่าง = ทั้ง batch สำเร็จ; ถ้าฟังก์ชัน **throw exception** หรือ itemIdentifier ไม่ถูกต้อง = **ทั้ง batch fail**",
            "ถ้า **ไม่เปิด** ReportBatchItemFailures ต่อให้ return batchItemFailures มา Lambda ก็จะไม่สนใจ"
          ]
        },
        {
          "type": "code",
          "lang": "python",
          "text": "# ESM ต้องตั้ง FunctionResponseTypes = [\"ReportBatchItemFailures\"]\ndef handler(event, context):\n    failures = []\n    for record in event[\"Records\"]:\n        try:\n            process(record)\n        except Exception:\n            # SQS ใช้ messageId, Kinesis ใช้ kinesis.sequenceNumber\n            # DynamoDB Streams ใช้ dynamodb.SequenceNumber\n            failures.append({\"itemIdentifier\": record[\"messageId\"]})\n    return {\"batchItemFailures\": failures}"
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "aws lambda update-event-source-mapping \\\n  --uuid <esm-uuid> \\\n  --function-response-types ReportBatchItemFailures"
        },
        {
          "type": "heading",
          "text": "ตัวเลือก error handling สำหรับ Streams (Kinesis / DynamoDB Streams)"
        },
        {
          "type": "comparison",
          "headers": [
            "Setting",
            "ทำอะไร",
            "หมายเหตุ"
          ],
          "rows": [
            [
              "**BisectBatchOnFunctionError**",
              "เมื่อ error แบ่ง batch เป็น 2 ส่วนแล้ว retry แยกกัน เพื่อแยก poison record ออก",
              "stream เท่านั้น (ไม่มีใน SQS)"
            ],
            [
              "**MaximumRetryAttempts**",
              "จำนวนครั้ง retry สูงสุดก่อนทิ้ง batch",
              "default -1 = retry ไม่จำกัดจน record หมดอายุ (สูงสุด 10,000)"
            ],
            [
              "**MaximumRecordAgeInSeconds**",
              "ทิ้ง record ที่เก่ากว่าค่าที่กำหนด",
              "default -1 = ไม่จำกัด (ตาม retention ของ stream)"
            ],
            [
              "**On-failure destination**",
              "ส่งข้อมูลของ batch ที่ถูกทิ้งไปเก็บ",
              "SQS queue, SNS topic, S3 bucket หรือ Kafka topic (SQS/SNS เก็บแค่ metadata ของ batch ส่วน **S3 เก็บ invocation record เต็ม**)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: whole batch retry",
          "body": "โจทย์: **message ที่ประมวลผลสำเร็จแล้วถูกประมวลผลซ้ำ** เมื่อมีบาง message ใน batch fail (SQS + Lambda) · **คำตอบ:** เปิด **ReportBatchItemFailures** แล้ว return `batchItemFailures` · ลด batch size เหลือ 1 ก็แก้ได้ แต่เสีย throughput/ค่าใช้จ่าย · เพิ่ม visibility timeout (เวลาที่ message ถูกซ่อนจาก consumer อื่น) ไม่ได้แก้ปัญหา duplicate"
        },
        {
          "type": "heading",
          "text": "Tips: รวม settings สำหรับ stream"
        },
        {
          "type": "paragraph",
          "text": "Poison pill (record เสียที่ประมวลผลไม่ผ่านซ้ำ ๆ) ใน Kinesis/DynamoDB Streams ทำให้ shard ติด ให้ใช้ชุดตั้งค่าต่อไปนี้ร่วมกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**ReportBatchItemFailures**",
            "**BisectBatchOnFunctionError**",
            "จำกัด **MaximumRetryAttempts/MaximumRecordAgeInSeconds**",
            "ตั้ง **on-failure destination** เพื่อเก็บ batch ที่ถูกทิ้งไว้ตรวจสอบ",
            "ส่วน SQS ใช้ **DLQ บน SQS queue (redrive policy)**"
          ]
        }
      ]
    },
    {
      "id": "lambda-event-context",
      "no": "06",
      "title": "Event Object, Context Object & Execution Context",
      "blocks": [
        {
          "type": "paragraph",
          "text": "handler ของ Lambda รับ argument หลัก 2 ตัวจาก runtime: **event** (ข้อมูลที่ trigger ส่งมา) และ **context** (ข้อมูลเกี่ยวกับ invocation/function/environment)"
        },
        {
          "type": "subCard",
          "title": "Event object",
          "desc": "เป็นข้อมูล **JSON** ที่ผู้เรียกส่งมาให้ฟังก์ชัน หน้าตาขึ้นกับต้นทาง"
        },
        {
          "type": "paragraph",
          "text": "หน้าตาของ event ต่างกันตามบริการต้นทาง ฟังก์ชันต้องอ่าน field ให้ตรงกับต้นทางนั้น เช่น"
        },
        {
          "type": "bulletList",
          "items": [
            "S3 ส่ง `Records[].s3.bucket/object`",
            "SQS ส่ง `Records[]` ที่มี `body`, `messageId`, `receiptHandle`",
            "API Gateway/ALB ส่ง HTTP request (`httpMethod`, `path`, `headers`, `body`)",
            "ถ้าเรียกตรงจะส่ง JSON อะไรก็ได้ runtime จะแปลงเป็น object/dict ให้เอง"
          ]
        },
        {
          "type": "subCard",
          "title": "Context object",
          "desc": "ให้ข้อมูลของ invocation นี้"
        },
        {
          "type": "paragraph",
          "text": "ใช้ context เมื่อต้องการ debug (หา request ID ในล็อก) หรืออยากรู้ว่าเหลือเวลาก่อน timeout เท่าไร (ชื่อ property ด้านล่างเป็นของ Python):"
        },
        {
          "type": "bulletList",
          "items": [
            "**`aws_request_id`**: ID ของ request",
            "**`function_name`**, **`function_version`**, **`memory_limit_in_mb`**",
            "**`invoked_function_arn`**: บอกว่าเรียกผ่าน version/alias ไหน",
            "**`log_group_name`**, **`log_stream_name`**",
            "method **`get_remaining_time_in_millis()`**: บอกว่าเหลือเวลาก่อน timeout กี่ ms",
            "`identity` / `client_context`: สำหรับแอป mobile (Cognito identity, ข้อมูล client app)"
          ]
        },
        {
          "type": "code",
          "lang": "python",
          "text": "import time\n\ndef lambda_handler(event, context):\n    print(\"Request ID:\", context.aws_request_id)\n    print(\"Memory MB:\", context.memory_limit_in_mb)\n    print(\"Log stream:\", context.log_stream_name)\n    # เหลือเวลาก่อน timeout (ms) — ใช้ตัดสินใจหยุดงานก่อนโดน kill\n    if context.get_remaining_time_in_millis() < 5000:\n        return {\"status\": \"partial\"}\n    return {\"status\": \"ok\"}"
        },
        {
          "type": "heading",
          "text": "Execution context reuse"
        },
        {
          "type": "paragraph",
          "text": "**Execution environment** คือสภาพแวดล้อมที่ Lambda สร้างขึ้นมารันฟังก์ชัน หลัง invoke จบ Lambda มักเก็บไว้ใช้ต่อ เราจึงวางโค้ดให้ใช้ประโยชน์จากการ reuse นี้ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**โค้ดนอก handler** (init phase) รันครั้งเดียวต่อ execution environment — สร้าง **SDK client, DB connection, โหลด config/model** ไว้ตรงนี้เพื่อ reuse ข้าม invocation (warm start) และลด latency/ค่าใช้จ่าย",
            "**/tmp** อยู่ข้าม invocation ใน environment เดียวกันได้ (cache ไฟล์) แต่ **ไม่การันตี** และห้ามเก็บข้อมูลผู้ใช้/ความลับข้าม request",
            "ใช้ **keep-alive** กับ HTTP/DB connection เพราะ Lambda ตัด idle connection; ใน handler ให้ตรวจ connection ยังใช้ได้",
            "ห้าม **recursive invocation** (function เรียกตัวเอง/วนผ่าน S3-SQS ฯลฯ) — ถ้าเกิด ให้ตั้ง **reserved concurrency = 0** (จองโควต้า 0 = ไม่ให้รันเลย ดูหัวข้อ Concurrency) ทันทีเพื่อหยุด"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "connection/client ที่สร้าง **ใน handler** จะถูกสร้างใหม่ทุก invocation ทำให้ช้าและอาจ DB connection ท่วม — คำตอบที่ถูกคือย้ายไปไว้ **นอก handler**"
        }
      ]
    },
    {
      "id": "destinations-dlq",
      "no": "07",
      "title": "Destinations & DLQ (Async Invocation)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "สำหรับ **asynchronous invocation** (S3, SNS, EventBridge ฯลฯ) และ event source mapping ของ stream (on-failure) เราส่งผลลัพธ์ไปยังปลายทางได้ด้วย **Destinations** หรือ **DLQ**"
        },
        {
          "type": "heading",
          "text": "Destinations vs DLQ (async only)"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "Lambda Destinations",
            "DLQ (Dead Letter Queue)"
          ],
          "rows": [
            [
              "ใช้กับ",
              "async invocation + event source mapping (stream)",
              "async invocation (และ ESM ผ่าน destination)"
            ],
            [
              "ปลายทางได้",
              "SQS, SNS, Lambda, EventBridge",
              "SQS, SNS เท่านั้น"
            ],
            [
              "บันทึก success ได้ไหม",
              "ได้ (onSuccess + onFailure)",
              "ไม่ได้ (failure เท่านั้น)"
            ],
            [
              "แนวทาง AWS",
              "**แนะนำให้ใช้ (ใหม่กว่า, ข้อมูลครบกว่า)**",
              "วิธีเดิม"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Async retry: Lambda ลองใหม่เมื่อไรบ้าง"
        },
        {
          "type": "paragraph",
          "text": "ก่อนที่ event จะถูกส่งไป Destinations หรือ DLQ Lambda จะ retry ให้ก่อน มี 2 กรณีที่พฤติกรรมต่างกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**Async retry แบบที่ 1** — ถ้า function **error/timeout**: retry อีก 2 ครั้ง (รอ 1 นาที แล้วรอ 2 นาที)",
            "**Async retry แบบที่ 2** — ถ้า **ถูก throttle (429) หรือ system error (5xx)**",
            "Lambda ส่ง event กลับเข้าคิวแล้วลองใหม่ได้นานสูงสุด **6 ชั่วโมง** (ปรับด้วย `MaximumEventAgeInSeconds`)",
            "ช่วงรอเพิ่มขึ้นเรื่อย ๆ จาก **1 วินาที ถึงสูงสุด 5 นาที**",
            "event อาจถูกส่งซ้ำได้ (คิวเป็น eventually consistent = ข้อมูลอาจยังไม่ตรงกันทันที) จึงต้องเขียน function ให้ **idempotent** (รันซ้ำกี่ครั้งผลก็เหมือนเดิม)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "AWS แนะนำ **Destinations** มากกว่า DLQ เพราะรองรับ **onSuccess** ด้วย, ปลายทางหลากหลายกว่า (รวม EventBridge/Lambda) และมี metadata เกี่ยวกับ execution ครบกว่า ถ้าโจทย์ถาม 'best practice' ให้เลือก Destinations",
          "title": "Tips: Destinations ใหม่กว่า DLQ"
        }
      ]
    },
    {
      "id": "iam-security",
      "no": "08",
      "title": "IAM Execution Role, Resource-based Policy & Env Encryption",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Lambda มี permission สองด้านที่ต้องแยกให้ออก: **Execution Role** (สิ่งที่ฟังก์ชันทำได้กับบริการอื่น) และ **Resource-based Policy** (ใครได้รับอนุญาตให้ invoke ฟังก์ชัน)"
        },
        {
          "type": "subCard",
          "title": "Execution Role (IAM Role)",
          "desc": "Role ที่ Lambda assume เพื่อเข้าถึงบริการ AWS อื่น เช่น เขียน log ลง CloudWatch (ต้องมี **AWSLambdaBasicExecutionRole**), อ่าน DynamoDB Stream, เข้าถึง S3 ใช้สำหรับ **outbound** จากฟังก์ชัน"
        },
        {
          "type": "paragraph",
          "text": "AWS มี managed policy สำเร็จรูปให้แนบกับ execution role ตามงานที่ฟังก์ชันทำ ชื่อพวกนี้ออกสอบบ่อย:"
        },
        {
          "type": "bulletList",
          "items": [
            "**`AWSLambdaBasicExecutionRole`**: เขียน log ลง CloudWatch Logs (`logs:CreateLogGroup`, `CreateLogStream`, `PutLogEvents`)",
            "**`AWSLambdaVPCAccessExecutionRole`**: สิทธิ์ของ BasicExecution บวกสิทธิ์จัดการ ENI สำหรับฟังก์ชันที่อยู่ใน VPC",
            "**`AWSLambdaSQSQueueExecutionRole`**: `sqs:ReceiveMessage`, `sqs:DeleteMessage`, `sqs:GetQueueAttributes` + เขียน CloudWatch Logs สำหรับ event source mapping จาก SQS",
            "**`AWSLambdaKinesisExecutionRole`**: อ่านจาก Kinesis Data Streams (เช่น `kinesis:GetRecords`, `GetShardIterator`, `DescribeStream`, `ListShards`) + เขียน CloudWatch Logs",
            "**`AWSLambdaDynamoDBExecutionRole`**: อ่าน DynamoDB Streams (`dynamodb:GetRecords`, `GetShardIterator`, `DescribeStream`, `ListStreams`) + เขียน CloudWatch Logs"
          ]
        },
        {
          "type": "subCard",
          "title": "Resource-based Policy",
          "desc": "นโยบายที่ติดกับฟังก์ชันเอง กำหนดว่า **บริการ/บัญชีอื่นใด invoke ฟังก์ชันได้** เช่น เมื่อ S3 หรือ API Gateway จะ trigger Lambda ต้องมี resource-based policy อนุญาต (ใช้ `lambda:InvokeFunction` ผ่าน principal ของบริการนั้น)"
        },
        {
          "type": "code",
          "text": "# เพิ่ม permission ให้ API Gateway invoke Lambda (resource-based policy)\naws lambda add-permission \\\n  --function-name my-function \\\n  --statement-id apigw-invoke \\\n  --action lambda:InvokeFunction \\\n  --principal apigateway.amazonaws.com \\\n  --source-arn \"arn:aws:execute-api:us-east-1:123456789012:abcd1234/*/GET/items\"",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เมื่อใช้ **event source mapping** (Kinesis/DynamoDB Streams/SQS) Lambda เป็นฝ่าย poll (ไปดึงข้อมูลมาเอง) จึงให้สิทธิ์ผ่าน **execution role** (เช่น `dynamodb:GetRecords`, `sqs:ReceiveMessage`) ไม่ใช่ resource-based policy · trigger แบบ push (บริการต้นทางเป็นฝ่ายเรียก Lambda เช่น S3/SNS/API GW) ใช้ **resource-based policy**",
          "title": "Tips: Streams ต้องใช้ Execution Role"
        }
      ]
    },
    {
      "id": "configuration",
      "no": "09",
      "title": "Configuration: Memory, CPU, Timeout, /tmp, Env Vars",
      "blocks": [
        {
          "type": "paragraph",
          "text": "การตั้งค่า Lambda ที่ต้องจำตัวเลขให้แม่น เพราะออกสอบตรง ๆ บ่อย"
        },
        {
          "type": "heading",
          "text": "ทรัพยากรและเวลา"
        },
        {
          "type": "bulletList",
          "items": [
            "**Memory: 128 MB ถึง 10,240 MB (10 GB)** ปรับเป็น step ละ 1 MB",
            "**CPU เพิ่มขึ้นตาม memory โดยอัตโนมัติ** (proportional) — ที่ ~1,769 MB ได้ 1 vCPU เต็ม ถ้าฟังก์ชัน CPU-bound ให้ **เพิ่ม memory เพื่อเพิ่ม CPU**",
            "**Timeout: default 3 วินาที, สูงสุด 1,800 วินาที (30 นาที)** — เดิมสูงสุด 900 วินาที (15 นาที) ซึ่งข้อสอบเก่ามักยังอ้างถึง",
            "**/tmp ephemeral storage: default 512 MB, ปรับได้สูงสุด 10,240 MB (10 GB)** ข้อมูลใน /tmp อยู่แค่ชั่วคราว (อาจ reuse ข้าม invocation แต่ไม่การันตี)"
          ]
        },
        {
          "type": "heading",
          "text": "Environment variables"
        },
        {
          "type": "paragraph",
          "text": "**Environment variables** คือค่าตั้งต้น (ชื่อ bucket, ชื่อตาราง ฯลฯ) ที่ส่งเข้าฟังก์ชันโดยไม่ต้องแก้โค้ด แต่ความลับไม่ควรเก็บตรงนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**Environment variables** ใช้ส่ง config เข้าฟังก์ชันโดยไม่ต้องแก้โค้ด",
            "ค่าเหล่านี้ถูกเข้ารหัส at rest (เข้ารหัสตอนเก็บ) ด้วย default KMS key (บริการจัดการ key เข้ารหัส) อยู่แล้ว ถ้าอยากคุมเองให้ใช้ **customer managed key (CMK)** และเข้ารหัสฝั่ง client เพิ่มได้"
          ]
        },
        {
          "type": "heading",
          "text": "ความลับและ config ที่เปลี่ยนบ่อย"
        },
        {
          "type": "paragraph",
          "text": "ถ้าค่าเป็นความลับหรือเปลี่ยนบ่อย อย่าใส่เป็น plaintext ใน env var ให้เก็บที่อื่นแล้วให้ฟังก์ชันไปอ่านตอนรัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**ค่า config ที่เปลี่ยนบ่อย หรือความลับ**: อย่าใส่เป็น plaintext ใน env var",
            "ความลับ: เก็บใน **Secrets Manager / Parameter Store**",
            "feature flag (สวิตช์เปิด/ปิดฟีเจอร์) และ config ที่เปลี่ยนได้โดยไม่ deploy ใหม่: ใช้ **AWS AppConfig**",
            "ให้ฟังก์ชันไปอ่านตอนรัน",
            "เพื่อไม่ให้ต้องเรียก API ทุกครั้ง ให้แนบ **extension (เป็น layer)** (extension = โปรแกรมเสริมที่รันคู่ฟังก์ชัน; layer = แพ็กเกจไฟล์ที่แนบเพิ่มให้ฟังก์ชัน)",
            "**AWS Parameters and Secrets Lambda Extension**: อ่าน Secrets Manager/Parameter Store ผ่าน `http://localhost:2773` และ cache ไว้ **300 วินาที** เป็น default",
            "**AWS AppConfig Agent extension**: cache config/feature flag ลดจำนวน API call",
            "ถ้า secret ถูก rotate บ่อย ให้ลด cache TTL ด้วย env var `SECRETS_MANAGER_TTL` (ค่า 0–300 วินาที) ไม่เช่นนั้นฟังก์ชันอาจใช้ค่าเก่าได้นานสูงสุด 5 นาที"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์บอกฟังก์ชันรันช้าเพราะ CPU-bound (เช่น คำนวณหนัก, compress) คำตอบที่ถูกคือ **เพิ่ม memory** เพราะ CPU/Network จะ scale ตาม memory บางครั้งเพิ่ม memory แล้วฟังก์ชันเสร็จเร็วขึ้นจน **ค่าใช้จ่ายรวมลดลง** ด้วย",
          "title": "Tips สำหรับการสอบ: เพิ่ม CPU = เพิ่ม Memory"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "/tmp เป็น **ephemeral** ห้ามใช้เก็บ state ถาวรหรือแชร์ข้ามฟังก์ชัน ถ้าต้องการ shared persistent storage ให้ใช้ **Amazon EFS** (mount ผ่าน VPC); ถ้าเก็บไฟล์ object ให้ใช้ **S3**",
          "title": "กับดัก: เก็บไฟล์ใหญ่ / state ถาวร"
        }
      ]
    },
    {
      "id": "lambda-monitoring-xray",
      "no": "10",
      "title": "Monitoring & X-Ray ของ Lambda",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Lambda ผูกกับเครื่องมือ monitoring ของ AWS 3 ตัว คือ CloudWatch Logs (ดูข้อความที่ฟังก์ชันพิมพ์), CloudWatch Metrics (ดูตัวเลขสถิติ) และ X-Ray (ดูเส้นทางของ request)"
        },
        {
          "type": "heading",
          "text": "CloudWatch Logs และ Metrics"
        },
        {
          "type": "bulletList",
          "items": [
            "**CloudWatch Logs**: ทุก function ส่ง log เข้า log group (กลุ่มเก็บ log) `/aws/lambda/<function-name>` อัตโนมัติ",
            "ต้องมี `AWSLambdaBasicExecutionRole` (logs:CreateLogGroup/CreateLogStream/PutLogEvents)",
            "log มีบรรทัด `START`, `END` และ `REPORT` (Duration, Billed Duration, Memory Size, **Max Memory Used**, Init Duration)",
            "**CloudWatch Metrics** ในตัว: `Invocations`, `Errors`, `Duration`, `Throttles`, `ConcurrentExecutions`, `IteratorAge` (สำหรับ stream), `DeadLetterErrors`, `AsyncEventAge` — ส่ง custom metric แบบไม่เพิ่ม latency ด้วย **EMF** (Embedded Metric Format = พิมพ์ log เป็น JSON รูปแบบพิเศษ แล้ว CloudWatch แปลงเป็น metric ให้)"
          ]
        },
        {
          "type": "heading",
          "text": "X-Ray (distributed tracing)"
        },
        {
          "type": "paragraph",
          "text": "**X-Ray** ใช้ติดตามว่า request 1 ครั้งผ่านบริการไหนบ้างและช้าตรงไหน ใช้หาคอขวดข้ามหลายบริการ"
        },
        {
          "type": "bulletList",
          "items": [
            "**X-Ray**: เปิด **Active tracing** แล้ว Lambda ส่ง segment (ข้อมูลช่วงเวลาของ 1 บริการใน trace) ให้เอง **ไม่ต้องรัน daemon**",
            "CLI: `aws lambda update-function-configuration --tracing-config Mode=Active`",
            "CloudFormation: `TracingConfig: Mode: Active` · SAM: `Tracing: Active`",
            "ต้องมีสิทธิ์ `xray:PutTraceSegments` และ `xray:PutTelemetryRecords` (managed policy `AWSXRayDaemonWriteAccess`; console เพิ่มให้อัตโนมัติ)",
            "โหมด tracing มี `Active` กับ `PassThrough` (default: แค่ส่งต่อ trace header ไม่ส่ง trace เอง) — ปรับ **sampling rate ของ Lambda ไม่ได้** (1 request/วินาที + 5%)",
            "ถ้าต้องการ subsegment/annotation ของ downstream call ต้อง instrument โค้ดด้วย **X-Ray SDK/ADOT** เพิ่ม",
            "env var ที่ X-Ray ใช้ใน Lambda: `_X_AMZN_TRACE_ID`, `AWS_XRAY_CONTEXT_MISSING`, `AWS_XRAY_DAEMON_ADDRESS` (Lambda ตั้งให้เอง)"
          ]
        },
        {
          "type": "heading",
          "text": "Lambda Insights"
        },
        {
          "type": "paragraph",
          "text": "**Lambda Insights** เป็นส่วนเสริมของ CloudWatch ที่เก็บ metric ระดับระบบละเอียดกว่า metric พื้นฐาน"
        },
        {
          "type": "bulletList",
          "items": [
            "**CloudWatch Lambda Insights**: เปิดโดยแนบ **Lambda Insights extension (layer)**",
            "ได้ metric ระดับระบบ (CPU, memory, disk, network) และข้อมูล diagnostic เช่น **cold start**",
            "ส่ง performance log event 1 ก้อนต่อ invocation ไปที่ log group `/aws/lambda-insights`",
            "แปลงเป็น metric ด้วย embedded metric format"
          ]
        },
        {
          "type": "heading",
          "text": "ปกปิดข้อมูลอ่อนไหวใน log"
        },
        {
          "type": "paragraph",
          "text": "ถ้าฟังก์ชันเผลอพิมพ์ข้อมูลส่วนตัวลง log ผู้ที่เปิดอ่าน log จะเห็นข้อมูลนั้น จึงมีกลไก mask (ปิดบังค่า) ให้ที่ log group"
        },
        {
          "type": "bulletList",
          "items": [
            "**ปกปิดข้อมูลอ่อนไหวใน log (PII/PHI)** (PII = ข้อมูลระบุตัวบุคคล, PHI = ข้อมูลสุขภาพ): ถ้า log มีเลขบัตร อีเมล หรือข้อมูลสุขภาพ ให้ใช้ **CloudWatch Logs data protection policy** ที่ log group (`/aws/lambda/<function>`)",
            "เลือก managed data identifier เช่น PII, PHI, credentials, financial แล้วค่าที่ตรงจะถูก **mask** ตอนอ่าน",
            "คนที่ต้องเห็นค่าจริงต้องมีสิทธิ์ **`logs:Unmask`** · policy ทำงานกับ log ที่เข้ามา **หลังตั้งค่า** เท่านั้น (log เก่าไม่ถูก mask) · ดีที่สุดคืออย่า log ข้อมูลอ่อนไหวตั้งแต่ในโค้ด"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "Lambda ไม่ส่ง trace ไป X-Ray → (1) เปิด Active tracing หรือยัง (2) execution role มีสิทธิ์ X-Ray ไหม (3) ถ้าอยากเห็น downstream call ต้องใช้ SDK"
        }
      ]
    },
    {
      "id": "vpc-edge-data",
      "no": "11",
      "title": "Lambda in VPC, RDS Proxy, EFS & Lambda@Edge",
      "blocks": [
        {
          "type": "paragraph",
          "text": "โดย default Lambda รันใน VPC (เครือข่ายส่วนตัวเสมือน) ของ AWS เอง จึงออก internet ได้ แต่เข้า resource ใน VPC ของเราไม่ได้"
        },
        {
          "type": "heading",
          "text": "ให้ Lambda เข้า resource ใน VPC ของเรา"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้าต้องต่อ **RDS/ElastiCache/private resource** ให้ตั้งค่า Lambda ให้รันใน **VPC ของเรา**",
            "ระบุ subnet (ช่วง IP ในเครือข่าย) และ security group (ไฟร์วอลล์ระดับ resource)",
            "Lambda จะสร้าง **ENI** (การ์ดเครือข่ายเสมือน) ใน subnet นั้น"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "Lambda ใน VPC ของเรา จะ **เสีย default internet access** ถ้าต้องเรียก internet/public AWS API: วางใน **private subnet + NAT Gateway** (NAT Gateway = ตัวกลางให้ resource ใน private subnet ออก internet ได้) · public subnet + IGW (Internet Gateway) ใช้ไม่ได้กับ Lambda เพราะ ENI ไม่มี public IP · หรือใช้ **VPC Endpoints** สำหรับเข้าถึงบริการ AWS โดยไม่ออก internet",
          "title": "กับดัก: Lambda ใน VPC ไม่มี internet"
        },
        {
          "type": "subCard",
          "title": "RDS Proxy",
          "desc": "**RDS Proxy** คือตัวกลางที่ **เก็บ connection ไว้เป็น pool แล้วแบ่งกันใช้** เพื่อไม่ให้ DB ล้ม"
        },
        {
          "type": "paragraph",
          "text": "RDS Proxy แก้ปัญหาที่ Lambda จำนวนมากเปิด connection หาฐานข้อมูล (RDS) พร้อมกันจนฐานข้อมูลรับไม่ไหว"
        },
        {
          "type": "bulletList",
          "items": [
            "ปัญหา: Lambda scale ได้เร็วมาก ถ้ามี 500 instance ต่างคนต่างเปิด connection หา DB ก็จะท่วม (เรียกว่า connection storm)",
            "รองรับ **IAM authentication** และ failover เร็วขึ้น",
            "ต้องเรียกผ่าน **VPC** (RDS Proxy ไม่เปิด public)"
          ]
        },
        {
          "type": "subCard",
          "title": "Interface VPC endpoint (AWS PrivateLink) สำหรับ Lambda",
          "desc": "ใช้เมื่อ EC2 หรือ app ใน private subnet ต้อง **เรียก Lambda API** (เช่น `Invoke`) โดยไม่ผ่าน internet/NAT"
        },
        {
          "type": "paragraph",
          "text": "**VPC endpoint** = ทางเข้าส่วนตัวไปยังบริการ AWS จากใน VPC โดยไม่ผ่าน internet สำหรับ Lambda ตั้งได้ดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้าง **interface VPC endpoint** ชื่อ `com.amazonaws.<region>.lambda` (ขับเคลื่อนด้วย **AWS PrivateLink**)",
            "เปิด private DNS ไว้ traffic จะอยู่ใน network ของ AWS ตลอดทาง",
            "ติดตั้ง **endpoint policy** เพื่อจำกัดว่าใครเรียกฟังก์ชันไหนได้",
            "มีค่าใช้จ่ายของ PrivateLink ตามชั่วโมงและปริมาณข้อมูล",
            "**จำไว้สอบ:** endpoint นี้ใช้กับ **Lambda API** ไม่ใช่ **Function URL** (Function URL เรียกผ่าน public internet เท่านั้น)"
          ]
        },
        {
          "type": "subCard",
          "title": "Amazon EFS",
          "desc": "Mount EFS เข้า Lambda เพื่อใช้เป็น **file system ที่ข้อมูลไม่หาย และแชร์ได้หลายฟังก์ชัน** (ผ่าน EFS Access Point)"
        },
        {
          "type": "paragraph",
          "text": "**EFS** (Elastic File System) คือ file system กลางบน network ที่หลายฟังก์ชันอ่านเขียนร่วมกันได้ รายละเอียดอยู่ในหัวข้อ Lambda File Systems Mounting ถัดไป ข้อควรรู้เบื้องต้น:"
        },
        {
          "type": "bulletList",
          "items": [
            "ฟังก์ชันต้องอยู่ใน **VPC** เดียวกัน",
            "เหมาะกับ ML model ขนาดใหญ่หรือข้อมูลที่หลายฟังก์ชันใช้ร่วมกัน",
            "ระวังเรื่อง connection burst limit ของ EFS"
          ]
        },
        {
          "type": "subCard",
          "title": "Lambda@Edge",
          "desc": "รันฟังก์ชันที่ **CloudFront edge locations** ใกล้ผู้ใช้ เพื่อแก้/ปรับ request-response"
        },
        {
          "type": "paragraph",
          "text": "**CloudFront** คือ CDN ของ AWS (เครือข่ายกระจายเนื้อหาไปไว้ใกล้ผู้ใช้) Lambda@Edge ให้เราแทรกโค้ดเข้าไปในเส้นทางของ request ผ่าน CloudFront"
        },
        {
          "type": "bulletList",
          "items": [
            "แทรกได้ 4 จุด: **Viewer Request, Origin Request, Origin Response, Viewer Response** (viewer = ฝั่งผู้ใช้ที่ส่ง request มา, origin = เซิร์ฟเวอร์ต้นทางที่เก็บเนื้อหาจริง)",
            "เหมาะกับ A/B testing, header manipulation, auth ที่ edge",
            "สำหรับงานเบา ๆ ที่ edge ดู **CloudFront Functions**"
          ]
        },
        {
          "type": "paragraph",
          "text": "สองตัวนี้ทำงานที่ edge เหมือนกันและข้อสอบชอบให้เลือก ต่างกันที่ CloudFront Functions เบาและเร็วกว่ามากแต่ทำได้น้อยกว่า:"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "CloudFront Functions",
            "Lambda@Edge"
          ],
          "rows": [
            [
              "ภาษา",
              "JavaScript เท่านั้น",
              "Node.js และ Python"
            ],
            [
              "Trigger",
              "Viewer Request / Viewer Response",
              "Viewer + Origin Request / Response (ครบ 4 จุด)"
            ],
            [
              "ระยะเวลา",
              "ต่ำกว่า 1 ms (sub-millisecond)",
              "ระดับวินาที (docs ปัจจุบันระบุสูงสุด 30 วินาที)"
            ],
            [
              "Network / file system / request body",
              "เรียก network ได้ 1 ครั้งต่อ invocation (ไป origin ใน distribution เดียวกัน), ไม่มี file system, อ่าน body ไม่ได้",
              "เรียก network ปลายทางใดก็ได้, ใช้ file system และอ่าน request body ได้"
            ],
            [
              "ขนาด code",
              "10 KB",
              "50 MB"
            ],
            [
              "Use case",
              "cache key normalization, แก้ header, URL redirect/rewrite, ตรวจ JWT แบบเบา",
              "งานที่ใช้เวลานาน ต้องใช้ third-party library/AWS SDK, หลาย network call หรือต้องอ่าน body"
            ]
          ]
        }
      ]
    },
    {
      "id": "cold-start-snapstart",
      "no": "12",
      "title": "Cold Start, SnapStart & Lambda Layers",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Cold start** เกิดเมื่อ Lambda สร้าง execution environment ใหม่: โหลดโค้ด + รัน init code (นอก handler) ทำให้ invocation แรกช้า การ invoke ถัด ๆ ที่ reuse environment เดิมเรียก **warm start** ซึ่งเร็วกว่ามาก"
        },
        {
          "type": "heading",
          "text": "วิธีลด Cold Start"
        },
        {
          "type": "paragraph",
          "text": "ถ้า invocation แรกช้าเกินไป มี 2 ตัวเลือกหลักที่ AWS ให้ (provisioned concurrency = จองเครื่องอุ่นไว้ก่อน, SnapStart = เริ่มจาก snapshot) และมีวิธีเสริมเรื่องโค้ด:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Provisioned Concurrency** — เตรียม environment warm ไว้ล่วงหน้า (ใช้ได้ทุก runtime, มีค่าใช้จ่าย)",
            "**SnapStart** — ถ่าย snapshot ของ environment ที่ init แล้วตอน publish version แล้ว resume จาก snapshot (**ไม่มีค่าใช้จ่ายเพิ่มสำหรับ Java**), ปัจจุบันรองรับ **Java 11+, Python 3.12+, .NET 8+**",
            "ลดขนาด dependencies / ย้าย init code ออกนอก hot path",
            "เลือก runtime ที่ init เร็ว"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**SnapStart** (ถ่าย snapshot ของ environment ที่ init เสร็จแล้วไว้ใช้ซ้ำ) ใช้ได้ไม่ครบทุกกรณี ดูข้อจำกัดด้านล่าง",
          "title": "กับดัก: SnapStart ใช้กับอะไรไม่ได้"
        },
        {
          "type": "paragraph",
          "text": "ข้อจำกัดของ SnapStart ที่ข้อสอบชอบถาม:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ใช้ร่วมกับ Provisioned Concurrency ไม่ได้**",
            "ใช้กับ **EFS, ephemeral storage > 512 MB, container image ไม่ได้**",
            "ต้องเป็น **published version/alias** เท่านั้น (ใช้กับ $LATEST ไม่ได้)",
            "ระวังปัญหา **uniqueness** (random seed/connection ถูก snapshot ค้างไว้)"
          ]
        },
        {
          "type": "heading",
          "text": "Lambda Layers"
        },
        {
          "type": "paragraph",
          "text": "**Lambda Layers** ใช้แยก dependencies / libraries / custom runtime ออกจากโค้ดฟังก์ชัน เพื่อ **reuse ข้ามหลายฟังก์ชัน** และทำให้ deployment package เล็กลง ใช้ได้สูงสุด **5 layers ต่อฟังก์ชัน** และนับรวมในลิมิต **250 MB unzipped**"
        }
      ]
    },
    {
      "id": "lambda-filesystems",
      "no": "13",
      "title": "Lambda File Systems Mounting (EFS)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นอกจาก **/tmp** (ephemeral, สูงสุด 10 GB, ต่อ environment) Lambda mount **Amazon EFS** เป็น **shared persistent file system** ให้หลาย function/invocation ใช้ร่วมกันได้"
        },
        {
          "type": "paragraph",
          "text": "นอกจาก EFS ยังมีตัวเลือกใหม่อีกตัว:"
        },
        {
          "type": "bulletList",
          "items": [
            "ปัจจุบัน Lambda รองรับ **Amazon S3 Files** เป็นอีกทางเลือก",
            "function หนึ่งใช้ได้อย่างใดอย่างหนึ่งเท่านั้น ไม่ใช่ทั้งคู่"
          ]
        },
        {
          "type": "heading",
          "text": "สิ่งที่ต้องตั้งเพื่อ mount EFS"
        },
        {
          "type": "paragraph",
          "text": "การ mount EFS ต้องเตรียมเครือข่ายและสิทธิ์ให้ครบ ขาดข้อใดฟังก์ชันจะต่อ file system ไม่ได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "function ต้อง **เชื่อมต่อ VPC** เดียวกับ EFS mount target (ระบุ subnets + security group); security group ต้องเปิด **NFS port 2049**",
            "ต้องผ่าน **EFS Access Point** (จุดเข้าที่กำหนดว่า function เห็นโฟลเดอร์ไหนและใช้สิทธิ์ใคร) — กำหนด path, POSIX user/group ID ที่ function ใช้",
            "**Local mount path** ต้องขึ้นต้นด้วย **`/mnt/`** (เช่น `/mnt/data`)",
            "**Execution role** ต้องมี `elasticfilesystem:ClientMount` (และ `ClientWrite` ถ้าเขียน — รวมใน managed policy `AmazonElasticFileSystemClientReadWriteAccess`) และสิทธิ์ VPC (`AWSLambdaVPCAccessExecutionRole`)",
            "สร้าง mount target (จุดเชื่อมต่อ EFS ใน subnet) ในทุก AZ ที่ function ใช้ (แนะนำอย่างน้อย 2 AZ)",
            "ใช้เมื่อ: ไฟล์/ML model **ใหญ่เกิน package limit**, ต้อง **แชร์ข้อมูลข้าม function/invocation**, ต้องเก็บข้อมูลถาวรเกิน /tmp — ระวัง connection limit/throughput ของ EFS และค่า EFS"
          ]
        },
        {
          "type": "paragraph",
          "text": "เทียบ /tmp กับ EFS เพื่อเลือกที่เก็บไฟล์ให้ตรงโจทย์:"
        },
        {
          "type": "comparison",
          "headers": [
            "",
            "/tmp",
            "EFS"
          ],
          "rows": [
            [
              "ความคงทน",
              "ชั่วคราว (ต่อ execution environment)",
              "ถาวร"
            ],
            [
              "แชร์ข้าม function",
              "ไม่ได้",
              "**ได้**"
            ],
            [
              "ขนาด",
              "512 MB – 10 GB",
              "แทบไม่จำกัด (scale อัตโนมัติ)"
            ],
            [
              "ต้องใช้ VPC",
              "ไม่",
              "**ใช่**"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ 'หลาย Lambda ต้องใช้ไฟล์ร่วมกันแบบ read/write' → **EFS ผ่าน Access Point + Lambda ใน VPC**; 'cache ชั่วคราวในฟังก์ชันเดียว' → **/tmp**"
        }
      ]
    },
    {
      "id": "concurrency-throttling",
      "no": "14",
      "title": "Concurrency: Reserved, Provisioned & Throttling",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Concurrency** = จำนวน execution ที่รันพร้อมกัน ณ ขณะหนึ่ง ต่อ region ทุกบัญชีมี **default account concurrency limit = 1,000** (ขอเพิ่มได้ผ่าน support) ถ้าเกิน limit จะถูก **throttle** (error 429 `TooManyRequestsException`)"
        },
        {
          "type": "subCard",
          "title": "Reserved Concurrency",
          "desc": "จองโควต้า concurrency ให้ฟังก์ชันหนึ่ง ๆ — รับประกันว่ามีให้ใช้ และ **จำกัดเพดานสูงสุด** ของฟังก์ชันนั้นด้วย ป้องกันไม่ให้ฟังก์ชันเดียวกินโควต้าทั้งบัญชี (ดึงมาจาก unreserved pool ของบัญชี ไม่มีค่าใช้จ่ายเพิ่ม)"
        },
        {
          "type": "subCard",
          "title": "Provisioned Concurrency",
          "desc": "เตรียม execution environment ให้ **warm พร้อมใช้ล่วงหน้า** กำจัด cold start ได้"
        },
        {
          "type": "paragraph",
          "text": "ผลของ Provisioned Concurrency และข้อควรรู้:"
        },
        {
          "type": "bulletList",
          "items": [
            "latency ระดับ double-digit ms เหมาะกับ workload ที่ต้องการ latency คงที่",
            "**มีค่าใช้จ่ายเพิ่ม**",
            "ตั้งบน alias/version ได้ และใช้ Application Auto Scaling ปรับได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "throttle (Lambda ปฏิเสธเพราะ concurrency เต็ม) ให้ผลต่างกันตามชนิด invocation ดูด้านล่าง ระวังโจทย์ที่ถามว่า event หายไหม",
          "title": "กับดัก: throttle เพราะ async vs sync"
        },
        {
          "type": "paragraph",
          "text": "เมื่อ concurrency เต็ม ผลที่เกิดขึ้นขึ้นกับว่าถูกเรียกแบบไหน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**synchronous**: คืน error 429 ให้ caller ทันที",
            "**asynchronous**: Lambda retry ให้และเข้าคิว (สูงสุด ~6 ชั่วโมง) ก่อนทิ้งไป",
            "**event source mapping (stream)**: จะรอแล้วลองใหม่",
            "ระวังโจทย์ที่บอกว่า throttle แล้ว 'event หาย' — async มี retry"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าต้องการ **หยุดฟังก์ชันชั่วคราว** (เช่น สงสัยมี bug) ตั้ง **reserved concurrency = 0** จะ throttle ทุก invocation ทันที เป็นวิธี 'kill switch' ที่ออกสอบบ่อย",
          "title": "Tips: ตั้ง Reserved = 0 เพื่อหยุดฟังก์ชัน"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: ฟังก์ชันหนึ่ง throttle ทำให้ฟังก์ชันอื่นล้มได้",
          "body": "concurrency limit เป็นของ **ทั้งบัญชีต่อ Region** (default 1,000) ฟังก์ชันทั้งหมดใช้ pool เดียวกัน ฟังก์ชันหนึ่งใช้เยอะจะแย่งโควต้าของตัวอื่น"
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่างผลกระทบ และวิธีป้องกัน:"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้า Function A (เรียกจาก ALB) ใช้ concurrency จนเต็ม Function B (เรียกจาก API Gateway) ก็ถูก **throttle ไปด้วย** (starve)",
            "วิธีป้องกัน: ตั้ง **Reserved Concurrency** ให้ฟังก์ชันสำคัญ (reserve ได้ไม่เกิน unreserved ลบ 100)",
            "จำกัดเพดานฟังก์ชันที่อาจกินโควต้า"
          ]
        }
      ]
    },
    {
      "id": "lambda-external-dependencies",
      "no": "15",
      "title": "External Dependencies & Packaging",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ถ้าโค้ดใช้ library นอก runtime (เช่น `node_modules`, pip packages, JAR) ต้อง **รวมไว้ใน deployment package** เพราะ Lambda มีเฉพาะ standard library ของ runtime และ AWS SDK (บางภาษา)"
        },
        {
          "type": "paragraph",
          "text": "มี 3 วิธีแพ็กโค้ดพร้อม dependency (dependency = library ที่โค้ดเรียกใช้) และมีข้อควรระวังเรื่อง native code:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Zip**: ติดตั้ง dependency ลงโฟลเดอร์เดียวกับโค้ด (`npm install`, `pip install -t .`) แล้ว zip ทั้งหมด — **เกิน 50 MB** ให้ upload ผ่าน **S3** และรวม unzipped ไม่เกิน **250 MB**",
            "**Lambda Layers**: แยก dependency/library ใช้ร่วมหลาย function (สูงสุด 5 layers ต่อ function, นับรวม 250 MB)",
            "**Container image**: dependency ใหญ่หรือ build pipeline แบบ Docker (สูงสุด 10 GB, เก็บใน ECR)",
            "library ที่มี **native code** (ส่วนที่คอมไพล์เป็นโค้ดเครื่อง ผูกกับ OS/CPU) ต้อง build ให้ตรง **OS/architecture ของ Lambda** (Amazon Linux; `x86_64` หรือ `arm64`) — build บน Mac/Windows แล้วอัปโหลดตรง ๆ มักพัง; ใช้ Docker/SAM `sam build --use-container`",
            "ลดขนาด package (tree shaking, ลบ dev dependencies) เพื่อลด cold start; **AWS SDK** ใน managed runtime ใช้ที่ติดมาได้ แต่ถ้าต้องการเวอร์ชันเฉพาะให้ bundle เอง"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "'function ล้มเพราะหา module ไม่เจอ (ImportModuleError / Cannot find module)' → dependency ไม่ได้อยู่ใน package/layer หรือโครงสร้างโฟลเดอร์ของ layer ผิด (เช่น Node.js ต้องอยู่ใต้ `nodejs/node_modules`, Python ใต้ `python/`)"
        }
      ]
    },
    {
      "id": "lambda-cloudformation",
      "no": "16",
      "title": "Lambda & CloudFormation",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นิยาม function ด้วย resource `AWS::Lambda::Function` โดยกำหนด `Code` ได้ 3 แบบ:"
        },
        {
          "type": "paragraph",
          "text": "**CloudFormation** คือบริการที่สร้าง resource จากไฟล์ template (เขียนเป็น YAML/JSON) ส่วน `Code` บอกว่าโค้ดฟังก์ชันมาจากไหน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Inline (`Code.ZipFile`)**: เฉพาะ **Node.js และ Python** โค้ดสั้น ๆ **ไม่มี dependency นอก**",
            "CloudFormation zip เป็นไฟล์ `index` ให้ — handler ต้องขึ้นต้น `index.`; ขนาดไม่เกิน 4 MB",
            "module `cfn-response` ใช้ได้เฉพาะ inline เพื่อตอบ custom resource",
            "**จาก S3**: `S3Bucket` + `S3Key` (+ `S3ObjectVersion`) — bucket ต้องอยู่ **Region เดียวกับ function**",
            "**Container image**: `ImageUri` ชี้ไป ECR"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: อัปเดตโค้ดจาก S3",
          "body": "CloudFormation **ไม่ตรวจจับว่า object ใน S3 เปลี่ยน** ถ้า `S3Bucket`/`S3Key`/`S3ObjectVersion` ในเทมเพลตไม่เปลี่ยน stack update (การอัปเดตชุด resource) จะไม่ deploy โค้ดใหม่ แม้ไฟล์ใน S3 จะถูกเขียนทับ"
        },
        {
          "type": "paragraph",
          "text": "วิธีแก้ให้ CloudFormation เห็นว่ามีโค้ดใหม่:"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้า `S3Bucket`/`S3Key`/`S3ObjectVersion` ในเทมเพลตไม่เปลี่ยน stack update จะไม่ deploy โค้ดใหม่",
            "**วิธีแก้:** เปลี่ยน key (เช่น ใส่ version/hash ในชื่อไฟล์) หรือเปิด bucket versioning แล้วเปลี่ยน `S3ObjectVersion`",
            "ถ้าใช้ SAM/`aws cloudformation package` จะ upload และแก้ key ให้เอง"
          ]
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "Resources:\n  MyFunction:\n    Type: AWS::Lambda::Function\n    Properties:\n      Runtime: python3.12\n      Handler: index.handler\n      Role: !GetAtt LambdaRole.Arn\n      Code:\n        ZipFile: |\n          def handler(event, context):\n              return \"hello\""
        },
        {
          "type": "paragraph",
          "text": "จากตัวอย่างข้างบน สรุป property ที่ต้องมี และทางลัดผ่าน **SAM** (Serverless Application Model = ส่วนต่อยอดของ CloudFormation ที่เขียน serverless ให้สั้นลง):"
        },
        {
          "type": "bulletList",
          "items": [
            "`AWS::Lambda::Function` ต้องระบุ `Role` (execution role ARN), `Runtime`, `Handler`, `Code`; ใช้ `!GetAtt Role.Arn`",
            "ตั้ง **TracingConfig**, **Environment**, **VpcConfig**, **Layers**, **ReservedConcurrentExecutions** ได้ใน resource เดียวกัน",
            "**SAM** (`AWS::Serverless::Function`) ย่อให้สั้นกว่า และ `AutoPublishAlias` + `DeploymentPreference` ผูก CodeDeploy ให้"
          ]
        }
      ]
    },
    {
      "id": "runtimes-deployment",
      "no": "17",
      "title": "Runtimes, Container Images & Deployment Package",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Lambda รองรับ **managed runtimes** หลายภาษา ได้แก่ **Node.js, Python, Java, .NET (C#), Ruby, Go**"
        },
        {
          "type": "paragraph",
          "text": "**Runtime** คือสภาพแวดล้อมภาษาที่รันโค้ดเรา นอกจาก runtime สำเร็จรูปแล้วยังมี 2 ทางเลือกเพิ่ม:"
        },
        {
          "type": "bulletList",
          "items": [
            "รองรับ **Custom Runtime** ผ่าน **Lambda Runtime API** (เช่น Rust, PHP) โดย bootstrap เองได้",
            "deploy เป็น **Container Image** ได้สูงสุด **10 GB** (ต้อง implement Lambda Runtime API ใน image)"
          ]
        },
        {
          "type": "heading",
          "text": "Deployment Package Limits ที่ต้องจำ"
        },
        {
          "type": "paragraph",
          "text": "**Deployment package** คือไฟล์โค้ด (และ dependency) ที่เรา upload ให้ Lambda ขนาดที่ยอมรับขึ้นกับวิธี upload:"
        },
        {
          "type": "bulletList",
          "items": [
            "**50 MB** = ขนาด zip ที่ upload โดยตรง (direct upload)",
            "**250 MB** = ขนาดหลัง unzip รวม layers (ไฟล์โค้ด + dependencies + layers)",
            "**Container image** สูงสุด **10 GB** เก็บใน Amazon ECR",
            "ถ้าไฟล์เกิน 50 MB ต้อง upload ผ่าน **Amazon S3** ก่อน"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "รูปแบบ",
            "Size Limit",
            "ใช้เมื่อ"
          ],
          "rows": [
            [
              "Zip direct upload",
              "50 MB",
              "โค้ดเล็ก deploy ตรงผ่าน console/CLI"
            ],
            [
              "Zip via S3",
              "250 MB (unzipped)",
              "โค้ด + dependencies ขนาดกลาง"
            ],
            [
              "Container image (ECR)",
              "10 GB",
              "dependency ใหญ่, ML model, ใช้ Docker workflow เดิม"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ข้อสอบชอบถามแยก **50 MB (zip ที่ upload ตรง)** กับ **250 MB (รวม unzipped + layers)** อย่าสับสน ถ้าเจอ deployment package โตเกิน 50 MB คำตอบที่ถูกมักเป็น 'upload ผ่าน S3' หรือใช้ **container image (10 GB)** ถ้าโตมาก",
          "title": "กับดักข้อสอบ: 50 vs 250 MB"
        },
        {
          "type": "heading",
          "text": "Container Image: Base Image & Local Testing (RIE)"
        },
        {
          "type": "paragraph",
          "text": "**Container image** = ฟังก์ชันที่แพ็กเป็น Docker image base image คือ image ตั้งต้นที่เราต่อยอด ซึ่งมีให้เลือกหลายแบบ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**AWS base image** มี language runtime, **Runtime Interface Client (RIC)** ที่คุยกับ Lambda Runtime API และ **Runtime Interface Emulator (RIE)** สำหรับทดสอบในเครื่องอยู่แล้ว",
            "**OS-only base image** (เช่น `provided:al2023`) ไม่มี runtime ใช้กับภาษา compiled (Go, Rust) หรือ custom runtime ต้องใส่ RIC เอง",
            "ถ้าใช้ **non-AWS base image** (เช่น Alpine/Debian) ต้องติดตั้ง RIC ใน image เอง และจะทดสอบในเครื่องต้องฝัง RIE ใน image หรือดาวน์โหลดมาติดตั้งบนเครื่อง",
            "**RIE** คือตัวจำลองสภาพแวดล้อม Lambda สำหรับทดสอบ image ในเครื่อง",
            "รัน container แล้ว map port เช่น `-p 9000:8080`",
            "จะได้ endpoint `localhost:9000/2015-03-31/functions/function/invocations` ให้ POST event เข้าไปเรียก handler ได้โดยไม่ต้อง deploy"
          ]
        },
        {
          "type": "heading",
          "text": "ตัวอย่าง Dockerfile & การ push ขึ้น ECR"
        },
        {
          "type": "code",
          "lang": "dockerfile",
          "text": "# ใช้ AWS base image (มี Runtime Interface Client + RIE มาแล้ว)\nFROM public.ecr.aws/lambda/python:3.12\n\n# copy ไฟล์ไปที่ LAMBDA_TASK_ROOT (ตัวแปรที่ Lambda กำหนดให้)\nCOPY requirements.txt ${LAMBDA_TASK_ROOT}\nRUN pip install -r requirements.txt\nCOPY lambda_function.py ${LAMBDA_TASK_ROOT}\n\n# ชื่อ handler: <ไฟล์>.<ฟังก์ชัน>\nCMD [ \"lambda_function.handler\" ]"
        },
        {
          "type": "paragraph",
          "text": "**ECR** (Elastic Container Registry) คือที่เก็บ Docker image ของ AWS ขั้นตอน deploy และข้อควรระวังเรื่อง tag:"
        },
        {
          "type": "bulletList",
          "items": [
            "ขั้นตอน: `docker build` → login ECR ด้วย `aws ecr get-login-password | docker login ...` → `docker tag` → `docker push` → `aws lambda create-function --package-type Image --code ImageUri=<repositoryUri>:<tag>`",
            "**ECR repository ต้องอยู่ Region เดียวกับฟังก์ชัน** (ใช้ image ข้าม account ได้ ถ้าอยู่ Region เดียวกันและตั้ง permission ครบทั้งสองฝั่ง)",
            "image ต้องเป็น **Linux** และ build ให้ **หนึ่ง architecture** (x86_64 หรือ arm64) — ไม่รองรับ multi-architecture image",
            "Lambda **ผูก image ตาม digest** ตอน deploy: ถ้าเรา push image ใหม่ด้วย tag เดิม (เช่น `latest`) ฟังก์ชัน **ไม่อัปเดตเอง** ต้องสั่ง `aws lambda update-function-code --image-uri ...` อีกครั้ง",
            "**ECR lifecycle policy** (กฎที่ตั้งไว้ให้ ECR ลบ image เก่าเอง) ใช้ลบ image เก่าอัตโนมัติ (ภายใน 24 ชม. หลังเข้าเงื่อนไข)",
            "ตัวอย่าง: ลบ untagged image, เก็บแค่ N image ล่าสุด (`imageCountMoreThan`) หรือลบที่เก่ากว่า N วัน (`sinceImagePushed`)",
            "rule ที่ `priority` เลขน้อยกว่าทำงานก่อน",
            "ควรใช้ **preview** ตรวจก่อนเปิดใช้จริง",
            "ให้ใช้ tag ที่ระบุเวอร์ชันได้ (เช่น git commit หรือเลข build) แทน `latest` อย่างเดียว เพื่อรู้ว่าฟังก์ชันใช้ image ตัวไหน และย้อนกลับได้"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "ดูเพิ่ม",
          "body": "การ deploy ผ่าน CloudFormation (inline / S3 / ImageUri) อยู่ในหัวข้อ 'Lambda & CloudFormation' และ Function URL อยู่ในหัวข้อ 'Lambda Function URL'"
        }
      ]
    },
    {
      "id": "versions-aliases",
      "no": "18",
      "title": "Versions & Aliases",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Versions** = snapshot ของโค้ด+config ที่ immutable (แก้ไม่ได้) เมื่อ publish จะได้เลขเวอร์ชัน (1,2,3...)"
        },
        {
          "type": "paragraph",
          "text": "ใช้ version เก็บโค้ดที่ปล่อยแล้วให้คงที่ และใช้ alias เป็นชื่อเรียกที่ย้ายชี้ได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**$LATEST** เป็น version ที่แก้ไขได้ (mutable)",
            "**Aliases** = pointer ชี้ไปยัง version (เช่น `prod`, `dev`)",
            "alias ช่วยทำ **canary / weighted deployment** ได้ (canary = ปล่อย version ใหม่ให้ traffic ส่วนน้อยก่อน, weighted = แบ่ง traffic ตามสัดส่วนที่กำหนด)"
          ]
        },
        {
          "type": "code",
          "text": "# Canary deployment: alias prod ส่ง 90% ไป v1, 10% ไป v2\naws lambda update-alias \\\n  --function-name my-function \\\n  --name prod \\\n  --function-version 1 \\\n  --routing-config '{\"AdditionalVersionWeights\": {\"2\": 0.1}}'",
          "lang": "bash"
        },
        {
          "type": "paragraph",
          "text": "ข้อจำกัดของ alias ที่ต้องจำ และการเอาไปใช้คู่กับ CodeDeploy:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Alias ชี้ไป $LATEST ไม่ได้** และ alias ไม่สามารถชี้ไปยัง alias อื่น (no alias chaining)",
            "**Weighted alias** ใช้กับ traffic shifting (canary/linear) มักใช้คู่ **CodeDeploy** เพื่อ shift อัตโนมัติพร้อม rollback ตาม CloudWatch Alarm"
          ]
        }
      ]
    },
    {
      "id": "lambda-codedeploy",
      "no": "19",
      "title": "Lambda & CodeDeploy (Traffic Shifting)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodeDeploy** ทำ **blue/green deployment ของ Lambda** โดยเลื่อน traffic ของ **alias** จาก version เก่าไป version ใหม่ตาม **deployment configuration**"
        },
        {
          "type": "paragraph",
          "text": "blue/green = มี version เก่า (blue) กับใหม่ (green) อยู่คู่กัน แล้วค่อยย้าย traffic ไปทีละน้อย ถ้าพังก็ย้ายกลับได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**rollback อัตโนมัติ** เมื่อ CloudWatch Alarm ทำงานหรือ hook ตรวจสอบล้มเหลว",
            "ระหว่าง shift alias ชี้ 2 version พร้อมกันด้วย weighted routing"
          ]
        },
        {
          "type": "paragraph",
          "text": "**Deployment configuration** กำหนดว่าจะย้าย traffic เร็วแค่ไหน มี 3 รูปแบบ ชื่อ config ในข้อสอบสร้างจากรูปแบบ + เปอร์เซ็นต์ + เวลา:"
        },
        {
          "type": "comparison",
          "headers": [
            "รูปแบบ",
            "ความหมาย",
            "ตัวอย่าง predefined config"
          ],
          "rows": [
            [
              "**Canary**",
              "shift % แรกครั้งเดียว รอ แล้ว shift ที่เหลือทั้งหมด",
              "`LambdaCanary10Percent5Minutes` (และ 10/15/30 นาที)"
            ],
            [
              "**Linear**",
              "shift เท่า ๆ กันทุก interval จนครบ",
              "`LambdaLinear10PercentEvery1Minute` (2/3/10 นาที)"
            ],
            [
              "**AllAtOnce**",
              "shift 100% ทันที",
              "`LambdaAllAtOnce`"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "AppSpec สำหรับ Lambda"
        },
        {
          "type": "paragraph",
          "text": "**AppSpec** คือไฟล์ที่บอก CodeDeploy ว่าจะ deploy ฟังก์ชันไหน จาก version ไหนไป version ไหน และ hook ที่ใช้ตรวจ:"
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "version: 0.0\nResources:\n  - myFunction:\n      Type: AWS::Lambda::Function\n      Properties:\n        Name: my-function\n        Alias: live\n        CurrentVersion: \"1\"\n        TargetVersion: \"2\"\nHooks:\n  - BeforeAllowTraffic: PreTrafficCheckFn\n  - AfterAllowTraffic: PostTrafficCheckFn"
        },
        {
          "type": "bulletList",
          "items": [
            "**Hooks** (ฟังก์ชันตรวจสอบที่ CodeDeploy เรียกก่อน/หลังย้าย traffic) ของ Lambda มีแค่ 2 จุด",
            "**`BeforeAllowTraffic`**: ทดสอบ version ใหม่ก่อน shift",
            "**`AfterAllowTraffic`**: ตรวจหลัง shift ครบ",
            "hook เป็น Lambda function ที่ต้องรายงานผล `Succeeded`/`Failed` กลับด้วย `PutLifecycleEventHookExecutionStatus` ภายใน **1 ชั่วโมง** ไม่งั้นนับว่าล้มเหลว",
            "**Rollback**: ผูก **CloudWatch Alarm** กับ deployment group — alarm เข้า ALARM ระหว่าง shift → CodeDeploy ดึง traffic กลับ version เดิม",
            "**SAM**: ใส่ `AutoPublishAlias: live` และ `DeploymentPreference: { Type: Canary10Percent5Minutes, Alarms: [...], Hooks: { PreTraffic: ..., PostTraffic: ... } }` แล้ว SAM สร้าง CodeDeploy application/deployment group ให้",
            "ใช้ได้เฉพาะกับ **alias** (เพราะ shift traffic ที่ alias) — แนวคิดเดียวกับ weighted alias ที่ตั้งเองด้วย `--routing-config`"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "'deploy Lambda version ใหม่ให้ 10% ก่อนแล้วค่อยทั้งหมด พร้อม rollback เมื่อมี error' → **CodeDeploy canary + CloudWatch alarm** (SAM `DeploymentPreference`); ต้องการทดสอบก่อนรับ traffic → hook `BeforeAllowTraffic`"
        }
      ]
    },
    {
      "id": "lambda-function-url",
      "no": "20",
      "title": "Lambda Function URL",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Function URL** คือ **HTTPS endpoint** ของฟังก์ชันโดยตรง ไม่ต้องมี API Gateway/ALB"
        },
        {
          "type": "paragraph",
          "text": "ลักษณะของ Function URL (เหมาะกับงานง่าย ๆ ที่ไม่อยากตั้ง API Gateway):"
        },
        {
          "type": "bulletList",
          "items": [
            "หน้าตาเป็น `https://<url-id>.lambda-url.<region>.on.aws` (รองรับ IPv4/IPv6)",
            "URL **ไม่เปลี่ยน** จนกว่าจะลบ",
            "ผูกได้กับ **alias** หรือ **`$LATEST`** เท่านั้น (ผูกกับ version เลขไม่ได้)",
            "เรียกได้ **ผ่าน public internet เท่านั้น** (ไม่รองรับ PrivateLink)"
          ]
        },
        {
          "type": "paragraph",
          "text": "**Auth type** กำหนดว่าใครเรียก URL ได้ มี 2 แบบ ต่างกันที่แบบ `NONE` เปิดสาธารณะ ส่วน `AWS_IAM` ต้องเซ็นชื่อด้วยสิทธิ์ IAM:"
        },
        {
          "type": "comparison",
          "headers": [
            "Auth type",
            "ความหมาย",
            "สิ่งที่ต้องมี"
          ],
          "rows": [
            [
              "**`NONE`**",
              "public — ใครก็เรียกได้",
              "**resource-based policy** ที่อนุญาต principal `*` ทำ `lambda:InvokeFunctionUrl` (console ใส่ให้) — ถ้าลบ URL ต้องลบ policy เอง"
            ],
            [
              "**`AWS_IAM`**",
              "ต้อง **sign request ด้วย SigV4**",
              "IAM principal ที่มี `lambda:InvokeFunctionUrl` (identity-based หรือ resource-based policy; cross-account ต้องมี resource-based policy)"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "CORS, การสร้าง และโหมดการเรียก"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้ง **CORS** (อนุญาตให้เว็บคนละโดเมนเรียกได้) ที่ function URL ได้ เช่น `AllowOrigins`, `AllowMethods`, `AllowHeaders`, `ExposeHeaders`, `AllowCredentials`, `MaxAge`",
            "อย่าตั้งซ้ำทั้งที่ URL และในโค้ด เพราะ header จะซ้ำ ให้ตั้งที่ URL ที่เดียว",
            "สร้างด้วย CLI: `aws lambda create-function-url-config --function-name my-fn --auth-type AWS_IAM [--qualifier prod]` หรือ CloudFormation `AWS::Lambda::Url`",
            "เป็น sync invocation; โหมด invoke: `BUFFERED` (default) หรือ `RESPONSE_STREAM` (streaming response)"
          ]
        },
        {
          "type": "heading",
          "text": "การจำกัดปริมาณ (Throttle)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Throttle**: ใช้ **reserved concurrency** จำกัด — RPS (request ต่อวินาที) สูงสุด = **10 × reserved concurrency**; เกินจะได้ HTTP **429**; ตั้ง reserved concurrency = 0 เพื่อ **ปิด URL ฉุกเฉิน**"
          ]
        },
        {
          "type": "heading",
          "text": "ให้เข้าผ่าน CloudFront เท่านั้น"
        },
        {
          "type": "paragraph",
          "text": "ถ้าไม่อยากให้ใครเรียก function URL ตรง ๆ ให้วาง CloudFront หน้า URL แล้วล็อกให้ CloudFront เป็นทางเดียว:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ให้เข้าผ่าน CloudFront เท่านั้น**: ตั้ง function URL เป็น `AWS_IAM`",
            "สร้าง **Origin Access Control (OAC)** (การตั้งค่าให้ CloudFront พิสูจน์ตัวตนกับ origin) แบบ origin type **Lambda** ใน CloudFront — CloudFront จะ **เซ็นทุก request ด้วย SigV4** (วิธีเซ็นชื่อ request ของ AWS) ให้",
            "add-permission ให้ principal `cloudfront.amazonaws.com` โดยจำกัดด้วย `--source-arn` ของ distribution นั้น",
            "คนที่เรียก function URL ตรง ๆ จะถูกปฏิเสธ",
            "ถ้า client ส่ง **POST/PUT** ผ่าน CloudFront + OAC ต้องคำนวณ SHA256 ของ body และใส่ใน header **`x-amz-content-sha256`** (Lambda ไม่รองรับ unsigned payload)"
          ]
        },
        {
          "type": "heading",
          "text": "สิทธิ์ที่ต้องครบ และเทียบกับ API Gateway"
        },
        {
          "type": "bulletList",
          "items": [
            "function URL ที่สร้างใหม่ต้องมีสิทธิ์ทั้ง `lambda:InvokeFunctionUrl` และ `lambda:InvokeFunction` (ตามที่ docs ระบุตั้งแต่ ต.ค. 2025) — ถ้าสิทธิ์ไม่ครบจะได้ **403 Forbidden** แม้ใช้ auth type `NONE`",
            "เมื่อเทียบกับ API Gateway: function URL **ถูก/ง่ายกว่า** แต่ไม่มี API keys, usage plans, request validation, WAF integration ในตัว, custom domain ตรง ๆ (ต้องผ่าน CloudFront) ฯลฯ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "'ต้องการ HTTPS endpoint ให้ Lambda เร็วที่สุด ไม่ต้องการฟีเจอร์ API Gateway' → **Function URL**; ต้องการจำกัดเฉพาะ IAM → `AWS_IAM`; webhook สาธารณะ → `NONE`"
        }
      ]
    },
    {
      "id": "pricing",
      "no": "21",
      "title": "Limits & Pricing (ตัวเลขที่ต้องจำ)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Lambda คิดเงินจาก **(1) จำนวน request** และ **(2) duration x memory** (GB-seconds) ปัดขึ้นทีละ 1 ms"
        },
        {
          "type": "paragraph",
          "text": "GB-seconds = หน่วยวัดการใช้ที่เอา memory (GB) คูณเวลาที่รัน (วินาที) ถ้าเสร็จเร็วหรือใช้ memory น้อยก็ถูกลง"
        },
        {
          "type": "bulletList",
          "items": [
            "**free tier**: 1 ล้าน request/เดือน และ 400,000 GB-seconds/เดือน",
            "ฟังก์ชันที่จัดสรร memory มากจะคิดเงินต่อ ms แพงกว่า แต่ถ้ารันเสร็จเร็วลงอาจถูกลงรวม"
          ]
        },
        {
          "type": "heading",
          "text": "ตัวเลขสำคัญแบบสรุป"
        },
        {
          "type": "bulletList",
          "items": [
            "**Memory**: 128 MB – 10,240 MB (10 GB)",
            "**Timeout**: max 1,800 วินาที (30 นาที; เดิม 900 วินาที/15 นาที), default 3 วินาที",
            "**/tmp ephemeral**: 512 MB default – 10,240 MB max",
            "**Deployment package**: 50 MB (zip direct) / 250 MB (unzipped + layers) / 10 GB (container image)",
            "**Layers**: สูงสุด 5 ต่อฟังก์ชัน",
            "**Concurrency**: default 1,000 ต่อ region/account",
            "**Async retry**: 2 ครั้ง (รวม 3); event อยู่ในคิวสูงสุด ~6 ชั่วโมง",
            "**Environment variables**: รวมทุกตัวสูงสุด 4 KB"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำให้แม่น: **30 นาที (เดิม 15) / 10 GB memory / 10 GB tmp / 10 GB container / 50-250 MB package / 1000 concurrency / async retry 2 ครั้ง** ตัวเลขเหล่านี้ออกสอบตรง ๆ และเป็นตัวลวงให้สลับกันบ่อยที่สุด",
          "title": "Tips สรุปก่อนสอบ"
        },
        {
          "type": "heading",
          "text": "Limits เพิ่มเติม (ตรวจกับ docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html)"
        },
        {
          "type": "comparison",
          "headers": [
            "รายการ",
            "ค่า"
          ],
          "rows": [
            [
              "Invocation payload (sync) request/response",
              "**6 MB** ต่อ request และ response (streamed response ได้ถึง 200 MB)"
            ],
            [
              "Invocation payload (async)",
              "**1 MB**"
            ],
            [
              "Environment variables รวม",
              "**4 KB**"
            ],
            [
              "Resource-based policy ของ function",
              "**20 KB**"
            ],
            [
              "Layers ต่อ function",
              "**5**"
            ],
            [
              "Deployment package",
              "zip 50 MB (upload ตรง) / 250 MB unzipped รวม layers / container image 10 GB"
            ],
            [
              "/tmp",
              "512 MB – 10,240 MB"
            ],
            [
              "Concurrent executions (default ต่อ Region)",
              "**1,000** (ขอเพิ่มได้ — เป็น soft limit)"
            ],
            [
              "Concurrency scaling rate",
              "**1,000 execution environments ทุก 10 วินาที ต่อ function** (หรือ 10,000 requests/s ทุก 10 วินาที)"
            ],
            [
              "Requests/s (sync)",
              "ประมาณ **10 เท่าของ concurrency limit** (1,000 → 10,000 rps)"
            ],
            [
              "File descriptors / processes+threads",
              "1,024 / 1,024"
            ],
            [
              "Control-plane API",
              "GetFunction 100 req/s; GetPolicy 15 req/s; API อื่น ๆ รวม 15 req/s"
            ],
            [
              "Account storage (zip + layers)",
              "300 GB (unzipped) ต่อ Region; ขอเพิ่มไม่ได้"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดัก: ค่าที่ AWS เปลี่ยน",
          "body": "docs ปัจจุบันระบุ timeout สูงสุด **30 นาที** (เดิม 15 นาที) ถ้าโจทย์มีตัวเลือกทั้ง 15 และ 30 นาทีให้ดูบริบท/เวอร์ชันของข้อสอบ — ตัวเลือก 5 นาที หรือ memory 3,008 MB เป็นค่าเก่ามากและผิดเสมอ"
        },
        {
          "type": "heading",
          "text": "ข้อควรจำอื่น ๆ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Throttle** ที่ได้คือ `TooManyRequestsException` (HTTP **429**)",
            "Lambda ใน **VPC** ต้องมี **`AWSLambdaVPCAccessExecutionRole`**"
          ]
        }
      ]
    },
    {
      "id": "lambda-best-practices",
      "no": "22",
      "title": "Lambda Best Practices",
      "blocks": [
        {
          "type": "heading",
          "text": "โค้ดและการตั้งค่า"
        },
        {
          "type": "paragraph",
          "text": "ข้อแนะนำจาก AWS ที่ออกสอบบ่อย แต่ละข้อมีเหตุผลอยู่ในหัวข้อก่อนหน้า (เช่น execution context reuse, idempotent, reserved concurrency):"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้าง **SDK client / DB connection นอก handler** เพื่อ reuse execution environment; cache static asset ใน `/tmp`; ใช้ keep-alive",
            "**ห้าม recursive invocation**; ถ้าเกิดให้ตั้ง reserved concurrency = 0 ทันที",
            "เขียนโค้ดแบบ **idempotent** (async และ event source mapping เป็น at-least-once)",
            "ใช้ **environment variables** ส่ง parameter (ชื่อ bucket, table) แทน hard-code; เก็บความลับใน **Secrets Manager/Parameter Store** หรือเข้ารหัสด้วย KMS ไม่ใช่ plaintext",
            "ทดสอบเลือก **memory ที่เหมาะสม** (CPU scale ตาม memory) — ใช้ **AWS Lambda Power Tuning** และดู `Max Memory Used` ใน REPORT log",
            "ใช้ **least-privilege execution role**; ไม่ใช้ non-public/undocumented API",
            "ลบ function ที่ไม่ใช้; ทำ **load test** เพื่อกำหนด timeout ที่เหมาะสม"
          ]
        },
        {
          "type": "heading",
          "text": "Scalability และ downstream"
        },
        {
          "type": "paragraph",
          "text": "Lambda scale ได้เร็วกว่าระบบที่มันเรียกต่อ (downstream เช่น ฐานข้อมูล) จึงต้องป้องกันไม่ให้ระบบเหล่านั้นล้ม:"
        },
        {
          "type": "bulletList",
          "items": [
            "รู้ throughput ของ **upstream/downstream** (เช่น RDS) — จำกัดด้วย **reserved concurrency**, ใช้ **RDS Proxy** กับฐานข้อมูล",
            "**SQS event source**: visibility timeout ของ queue ≥ function timeout (แนะนำ 6 เท่า) และตั้ง DLQ ที่ queue",
            "**Stream (Kinesis/DynamoDB)**: เปิด **partial batch response** (`ReportBatchItemFailures`), ปรับ batch size/batching window, เฝ้า **`IteratorAge`**, เพิ่ม shard เพื่อเพิ่ม parallelism",
            "สร้าง **throttle tolerance**: timeout + retry + exponential backoff with jitter (รอนานขึ้นเรื่อย ๆ ก่อน retry พร้อมสุ่มเวลาเล็กน้อยไม่ให้ทุกตัวยิงพร้อมกัน); ใช้ **provisioned concurrency** ลด cold start",
            "ใช้ **Destinations** มากกว่า DLQ สำหรับ async; ใช้ **EMF** ส่ง custom metric แทนเรียก `PutMetricData` ใน handler; ใช้ structured JSON logging (Powertools)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ 'ลด cost/latency' ของ Lambda ที่ต่อ DB: ย้าย connection นอก handler + RDS Proxy; 'CPU-bound ช้า' → เพิ่ม memory; 'หยุดฟังก์ชันที่วนซ้ำ' → reserved concurrency = 0"
        }
      ]
    },
    {
      "id": "lambda-extensions-testing",
      "no": "23",
      "title": "Lambda Extensions & Test Events",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Lambda extension** คือโปรแกรมเสริมที่รันคู่กับฟังก์ชันใน execution environment เดียวกัน ใช้ต่อกับเครื่องมือ monitoring, security หรือ cache config โดยไม่ต้องแก้โค้ดฟังก์ชัน"
        },
        {
          "type": "heading",
          "text": "ชนิด วิธีติดตั้ง และ lifecycle ของ extension"
        },
        {
          "type": "bulletList",
          "items": [
            "**วิธีติดตั้ง**: แนบเป็น **layer** (ฟังก์ชันแบบ zip) หรือใส่ใน container image — ไฟล์ extension อยู่ที่ `/opt/extensions/`",
            "**Internal extension**: รันเป็น thread ในโปรเซสเดียวกับ runtime",
            "**External extension**: รันเป็นโปรเซสแยก จึงเขียนคนละภาษากับฟังก์ชันได้",
            "external **ทำงานต่อได้หลังฟังก์ชันตอบกลับแล้ว** (Lambda ไม่รอ external extension ก่อนส่ง response ให้ผู้เรียก)",
            "extension **ใช้ CPU, memory, /tmp และ IAM role ร่วมกับฟังก์ชัน** จึงกินเวลา init และเพิ่ม duration ได้ · ขนาดนับรวมในลิมิต **250 MB** (unzipped) · ลงทะเบียนได้สูงสุด **10 extension** ต่อฟังก์ชัน",
            "**Lifecycle**: `Init` (extension init → runtime init → function init) → `Invoke` → `Shutdown`",
            "ตอน `Shutdown` มีเวลาเก็บกวาดจำกัด: **0 ms** (ไม่มี extension), **500 ms** (internal), **2,000 ms** (external)",
            "ถ้าเกินจะถูก `SIGKILL` (ถูกบังคับปิดทันที)",
            "**ตัวอย่างที่ใช้บ่อย**: AWS Parameters and Secrets extension, AWS AppConfig Agent, CloudWatch Lambda Insights และ extension ของ partner (เช่น Datadog, Dynatrace, New Relic)",
            "metric `PostRuntimeExtensionsDuration` บอกเวลาที่ extension ใช้หลังฟังก์ชันทำงานเสร็จ"
          ]
        },
        {
          "type": "heading",
          "text": "Test events: ตัวอย่าง input สำหรับทดสอบ"
        },
        {
          "type": "paragraph",
          "text": "**Test event** คือ JSON ตัวอย่างที่เราบันทึกไว้ใช้กดทดสอบฟังก์ชันใน console (แท็บ Test)"
        },
        {
          "type": "bulletList",
          "items": [
            "เช่น เก็บ request ของ `POST /orders` จาก API Gateway ไว้ แล้วกด Test ได้เลยโดยไม่ต้อง deploy ผ่าน API จริง",
            "console เรียกฟังก์ชันแบบ synchronous"
          ]
        },
        {
          "type": "paragraph",
          "text": "test event มี 2 แบบ ต่างกันที่ว่าใครเห็นได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Private test event**: เห็นเฉพาะผู้สร้าง เก็บได้สูงสุด **10 อันต่อฟังก์ชัน** ไม่ต้องมีสิทธิ์เพิ่ม",
            "**Shareable test event**: แชร์กับ user อื่นใน account เดียวกัน เก็บเป็น schema ใน **EventBridge schema registry** ชื่อ `lambda-testevent-schemas` ผู้ใช้ต้องมีสิทธิ์ `schemas:*` ที่เกี่ยวข้อง",
            "ใช้ shareable test event กับ SAM ได้ด้วยคำสั่ง `sam remote test-event`",
            "ถ้าลบฟังก์ชัน schema ของ shareable test event **ไม่ถูกลบตาม** ต้องไปลบใน EventBridge เอง"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ 'ต้องการให้ทั้งทีมใช้ test event เดียวกัน' → **shareable test event** (เก็บใน EventBridge schema registry) · 'เพิ่ม monitoring/cache config โดยไม่แก้โค้ด' → **Lambda extension (layer)**"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทมีฟังก์ชัน Lambda ที่ทำงานหนักด้าน CPU (image processing) และทำงานช้า ทีมต้องการให้เร็วขึ้น วิธีใดเหมาะสมที่สุด?",
      "options": [
        "เพิ่ม memory ที่จัดสรรให้ฟังก์ชัน",
        "เพิ่มค่า timeout ของฟังก์ชัน",
        "เปิดใช้ X-Ray tracing",
        "ย้ายฟังก์ชันไปอยู่ใน VPC"
      ],
      "answerIndex": 0,
      "explanation": "Lambda จัดสรร CPU/Network แปรผันตาม memory การเพิ่ม memory จึงเพิ่ม CPU ทำให้งาน CPU-bound เสร็จเร็วขึ้น (และบางครั้งค่าใช้จ่ายรวมลดลง) การเพิ่ม timeout แค่ยอมให้รันนานขึ้นไม่ได้ทำให้เร็วขึ้น; X-Ray ใช้ trace ไม่ได้เพิ่มประสิทธิภาพ; VPC ไม่เกี่ยวกับ CPU."
    },
    {
      "q": "ฟังก์ชัน Lambda ถูก trigger โดย Amazon S3 (asynchronous) บางครั้งประมวลผลล้มเหลว ทีมต้องการเก็บ event ที่ fail ไว้ตรวจสอบภายหลัง ควรตั้งค่าอะไร?",
      "options": [
        "กำหนด Dead Letter Queue (DLQ) หรือ on-failure Destination บน Lambda",
        "ตั้ง redrive policy บน S3 bucket",
        "เพิ่ม reserved concurrency",
        "เปิด Provisioned Concurrency"
      ],
      "answerIndex": 0,
      "explanation": "S3 invoke Lambda แบบ asynchronous ซึ่งรองรับ DLQ และ Destinations (onFailure) สำหรับเก็บ event ที่ fail หลัง retry; S3 ไม่มี redrive policy; reserved concurrency และ provisioned concurrency ไม่เกี่ยวกับการเก็บ event ที่ fail."
    },
    {
      "q": "ระบบใช้ SQS standard queue เป็น event source mapping ของ Lambda ต้องการให้ message ที่ประมวลผลไม่สำเร็จหลายครั้งไปเก็บที่อื่น ควรทำอย่างไร?",
      "options": [
        "ตั้ง Lambda Destinations แบบ onFailure",
        "เพิ่ม maximum retry attempts ที่ Lambda",
        "ตั้ง DLQ และ redrive policy ที่ SQS queue เอง",
        "ตั้ง Lambda DLQ"
      ],
      "answerIndex": 2,
      "explanation": "เมื่อใช้ SQS + Lambda (event source mapping) การจัดการ message ที่ fail ต้องตั้ง DLQ + redrive policy บน SQS queue เอง ส่วน Lambda DLQ/Destinations ใช้กับ asynchronous invocation ไม่ใช่ SQS event source mapping จึงเป็นตัวลวงที่พบบ่อย."
    },
    {
      "q": "ฟังก์ชัน Lambda เขียนด้วย Java มี cold start สูงเพราะ framework โหลดนาน ทีมต้องการลด latency โดยไม่เพิ่มค่าใช้จ่ายมาก ควรใช้อะไร?",
      "options": [
        "Provisioned Concurrency เต็มทุก instance",
        "เพิ่ม timeout เป็น 15 นาที",
        "Lambda SnapStart",
        "เปลี่ยนไปใช้ container image"
      ],
      "answerIndex": 2,
      "explanation": "SnapStart รองรับ Java 11+ (รวม Python 3.12+, .NET 8+) ลด cold start โดยถ่าย snapshot ของ environment ที่ init แล้ว และสำหรับ Java ไม่มีค่าใช้จ่าย runtime เพิ่ม; Provisioned Concurrency ลด cold start ได้แต่มีค่าใช้จ่ายต่อเนื่องสูง; timeout ไม่เกี่ยวกับ cold start; container image ไม่ได้แก้ cold start และ SnapStart ใช้กับ container ไม่ได้."
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับการใช้ SnapStart ร่วมกับฟีเจอร์อื่น?",
      "options": [
        "SnapStart ใช้ร่วมกับ Provisioned Concurrency ได้",
        "SnapStart ใช้กับ $LATEST ได้โดยตรง",
        "SnapStart ใช้ร่วมกับ Provisioned Concurrency ไม่ได้ และต้องเป็น published version/alias",
        "SnapStart ใช้ได้กับ container image"
      ],
      "answerIndex": 2,
      "explanation": "SnapStart ใช้ร่วมกับ Provisioned Concurrency ไม่ได้, ใช้กับ $LATEST ไม่ได้ (ต้องเป็น published version หรือ alias ที่ชี้ไป version), และไม่รองรับ container image, EFS หรือ ephemeral storage เกิน 512 MB."
    },
    {
      "q": "deployment package ของ Lambda (zip) มีขนาด 120 MB ทีมพยายาม upload ผ่าน console โดยตรงแต่ล้มเหลว ควรทำอย่างไร?",
      "options": [
        "Upload package ไปยัง Amazon S3 แล้วชี้ Lambda ไปที่ S3 object",
        "ลดขนาดให้ต่ำกว่า 250 MB แล้ว upload ตรง",
        "เปิด Lambda Layers เพื่อขยายลิมิตเป็น 500 MB",
        "เปลี่ยน region ที่มีลิมิตสูงกว่า"
      ],
      "answerIndex": 0,
      "explanation": "การ upload zip โดยตรงจำกัดที่ 50 MB ถ้าใหญ่กว่านั้นต้อง upload ผ่าน S3 (รองรับถึง 250 MB unzipped); 250 MB เป็นลิมิตหลัง unzip ไม่ใช่ zip ที่ upload ตรง; Layers ไม่ขยายลิมิตรวม; ลิมิตเท่ากันทุก region."
    },
    {
      "q": "ฟังก์ชัน Lambda ต้องเข้าถึง Amazon RDS ที่อยู่ใน private subnet ภายใน VPC แต่ปัจจุบันเชื่อมต่อไม่ได้ ควรทำอย่างไร?",
      "options": [
        "เพิ่ม resource-based policy ให้ RDS",
        "Config Lambda ให้รันใน VPC โดยระบุ subnet และ security group ที่เข้าถึง RDS ได้",
        "เปิด public access ของ RDS",
        "เพิ่ม memory ของ Lambda"
      ],
      "answerIndex": 1,
      "explanation": "เพื่อเข้าถึง resource ใน private VPC ต้อง config Lambda ให้รันใน VPC นั้น (ระบุ subnet + security group) Lambda จะสร้าง ENI ใน subnet; resource-based policy เกี่ยวกับใคร invoke Lambda ไม่ใช่ outbound; เปิด public RDS ไม่ปลอดภัยและไม่ใช่แนวทางที่ถูก."
    },
    {
      "q": "หลังจากวาง Lambda ใน VPC แล้ว ฟังก์ชันไม่สามารถเรียก external API บน internet ได้ ควรแก้อย่างไร?",
      "options": [
        "วาง Lambda ใน public subnet พร้อม Internet Gateway",
        "เพิ่ม Elastic IP ให้ ENI ของ Lambda",
        "ปิดการใช้งาน VPC",
        "วาง Lambda ใน private subnet และ route ออกผ่าน NAT Gateway"
      ],
      "answerIndex": 3,
      "explanation": "Lambda ใน VPC ไม่มี public IP บน ENI การวางใน public subnet + IGW จึงไม่ช่วย ต้องวางใน private subnet แล้ว route traffic ออก internet ผ่าน NAT Gateway; Elastic IP ผูกกับ ENI ของ Lambda ไม่ได้; การปิด VPC จะเสียการเข้าถึง private resource."
    },
    {
      "q": "ทีมต้องการป้องกันไม่ให้ฟังก์ชัน Lambda หนึ่งใช้ concurrency จนกินโควต้าของฟังก์ชันอื่นทั้งบัญชี ควรตั้งค่าอะไร?",
      "options": [
        "Provisioned Concurrency",
        "Reserved Concurrency",
        "เพิ่ม account concurrency limit",
        "เปิด DLQ"
      ],
      "answerIndex": 1,
      "explanation": "Reserved Concurrency จองและจำกัดเพดาน concurrency ของฟังก์ชันนั้น ป้องกันไม่ให้กินโควต้าทั้งบัญชี และรับประกันว่ามีให้ใช้; Provisioned Concurrency เตรียม environment warm ไม่ได้จำกัดเพดานในเชิงป้องกันบัญชี; เพิ่ม account limit ไม่แก้ปัญหาการแย่งโควต้า."
    },
    {
      "q": "ระบบ web API ที่ใช้ Lambda ต้องการ latency ที่คงที่ ไม่มี cold start ในช่วง traffic peak ที่คาดการณ์ได้ ควรใช้อะไร?",
      "options": [
        "Reserved Concurrency",
        "เพิ่ม /tmp storage",
        "Provisioned Concurrency",
        "ใช้ Lambda Layers"
      ],
      "answerIndex": 2,
      "explanation": "Provisioned Concurrency เตรียม execution environment ไว้ warm ล่วงหน้า ทำให้ไม่มี cold start และ latency คงที่ระดับ double-digit ms เหมาะกับ traffic ที่คาดการณ์ได้; Reserved Concurrency แค่จองโควต้าแต่ยังเกิด cold start; /tmp และ Layers ไม่เกี่ยว."
    },
    {
      "q": "ทีมต้องการ deploy เวอร์ชันใหม่ของ Lambda โดยค่อย ๆ ส่ง traffic ไปเวอร์ชันใหม่ 10% และที่เหลือไปเวอร์ชันเก่า เพื่อทดสอบก่อน rollout เต็ม ควรใช้อะไร?",
      "options": [
        "แก้โค้ดใน $LATEST โดยตรง",
        "สร้าง alias แบบ weighted (routing config) ชี้ไปสองเวอร์ชัน",
        "ใช้ Lambda Layers",
        "สร้างฟังก์ชันใหม่แยกกัน"
      ],
      "answerIndex": 1,
      "explanation": "Alias รองรับ weighted routing (canary/linear) ส่ง traffic ตามสัดส่วนไปยังสอง version ได้ เช่น 90/10 มักใช้คู่ CodeDeploy เพื่อ shift อัตโนมัติ; $LATEST แก้ได้แต่ไม่รองรับ traffic splitting; Layers และฟังก์ชันแยกไม่ตอบโจทย์ canary."
    },
    {
      "q": "ข้อใดอธิบาย Execution Role ของ Lambda ได้ถูกต้อง?",
      "options": [
        "นโยบายที่กำหนดว่าใครสามารถ invoke ฟังก์ชันได้",
        "Key ที่ใช้เข้ารหัส environment variables",
        "IAM Role ที่ Lambda assume เพื่อเข้าถึงบริการ AWS อื่น เช่น เขียน log หรืออ่าน DynamoDB Stream",
        "นโยบายที่ผูกกับ S3 bucket"
      ],
      "answerIndex": 2,
      "explanation": "Execution Role เป็น IAM Role ที่ Lambda assume เพื่อทำ outbound action กับบริการอื่น (เช่น CloudWatch Logs, DynamoDB Streams); นโยบายว่าใคร invoke ได้คือ resource-based policy; การเข้ารหัส env var ใช้ KMS key."
    },
    {
      "q": "Lambda ประมวลผล record จาก Kinesis Data Stream แต่มี record เสีย (poison pill) ทำให้ batch fail ซ้ำ ๆ และ block การประมวลผล shard ทั้งหมด ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม account concurrency limit",
        "ตั้ง reserved concurrency = 0",
        "ตั้ง Bisect Batch on Function Error และ on-failure destination",
        "เปลี่ยนไปใช้ resource-based policy"
      ],
      "answerIndex": 2,
      "explanation": "สำหรับ stream-based ESM record เสียจะ block ทั้ง shard จน record หมดอายุ แก้ด้วย Bisect Batch on Function Error (แบ่ง batch เพื่อแยก record เสีย), Maximum Retry Attempts/Record Age และส่งของเสียไป on-failure destination (SQS/SNS/S3/Kafka); concurrency ไม่ใช่สาเหตุ; reserved=0 จะหยุดทั้งฟังก์ชัน."
    },
    {
      "q": "ทีมสงสัยว่าฟังก์ชัน Lambda มี bug ร้ายแรงและต้องการหยุดการ invoke ทันทีโดยไม่ลบฟังก์ชัน ควรทำอย่างไร?",
      "options": [
        "ลบ execution role",
        "ตั้ง reserved concurrency เป็น 0",
        "ตั้ง timeout เป็น 0",
        "ลด memory เป็น 128 MB"
      ],
      "answerIndex": 1,
      "explanation": "การตั้ง reserved concurrency = 0 จะ throttle ทุก invocation ทันที เป็น kill switch ที่ปลอดภัยและกลับคืนได้ง่าย; ลบ execution role อาจทำให้ config พังและไม่ใช่วิธีมาตรฐาน; timeout ตั้ง 0 ไม่ได้; ลด memory ไม่หยุด invocation."
    },
    {
      "q": "ฟังก์ชัน Lambda จำนวนมาก scale พร้อมกันจนเปิด connection ไปยัง RDS มากเกินไป (connection exhaustion) ควรใช้บริการใด?",
      "options": [
        "Amazon ElastiCache",
        "DynamoDB Accelerator (DAX)",
        "RDS Proxy",
        "EFS Access Point"
      ],
      "answerIndex": 2,
      "explanation": "RDS Proxy pool และ reuse database connection ลดปัญหา connection storm จาก Lambda ที่ scale เร็ว รองรับ IAM auth และ failover เร็วขึ้น; ElastiCache เป็น cache layer ไม่จัดการ connection pool ของ RDS; DAX ใช้กับ DynamoDB; EFS เป็น file system."
    },
    {
      "q": "ข้อใดคือลิมิตที่ถูกต้องของ Lambda?",
      "options": [
        "Timeout สูงสุด 5 นาที, memory สูงสุด 3 GB",
        "Timeout สูงสุด 30 นาที (1,800 วินาที), memory สูงสุด 10 GB (10,240 MB)",
        "Timeout สูงสุด 15 นาที, memory สูงสุด 3,008 MB",
        "Timeout สูงสุด 60 นาที, memory สูงสุด 10 GB"
      ],
      "answerIndex": 1,
      "explanation": "ปัจจุบัน docs ระบุ Lambda timeout สูงสุด **1,800 วินาที (30 นาที)** (เดิม 900 วินาที/15 นาที — ข้อสอบเก่าอาจยังใช้ 15 นาที) และ memory สูงสุด 10,240 MB (10 GB); 5 นาที, 3,008 MB เป็นค่าเก่ามาก และ 60 นาทีไม่มีจริง."
    },
    {
      "q": "ทีมต้องการ share library code (เช่น utility, SDK เวอร์ชันเฉพาะ) ระหว่างหลายฟังก์ชัน Lambda เพื่อลดขนาด package และ reuse ควรใช้อะไร?",
      "options": [
        "Container image",
        "Environment variables",
        "EFS",
        "Lambda Layers"
      ],
      "answerIndex": 3,
      "explanation": "Lambda Layers ออกแบบมาเพื่อ package dependencies/libraries แยกจากโค้ดและ reuse ข้ามหลายฟังก์ชัน (สูงสุด 5 layers ต่อฟังก์ชัน นับรวมลิมิต 250 MB); container image ก็ทำได้แต่ไม่ใช่วิธี reuse แบบ layer; env var เก็บ config; EFS สำหรับไฟล์ runtime."
    },
    {
      "q": "ฟังก์ชัน Lambda ถูก invoke แบบ asynchronous ผ่าน SNS และเกิด throttle ชั่วคราว ข้อใดเกิดขึ้น?",
      "options": [
        "Lambda retry event ให้อัตโนมัติและเก็บในคิวภายใน (สูงสุดราว 6 ชั่วโมง) ก่อนจะทิ้ง",
        "Event ถูกทิ้งทันทีและ caller ได้ error 429",
        "Event ถูกส่งไป $LATEST โดยตรง",
        "Lambda เพิ่ม account concurrency limit ให้อัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "Asynchronous invocation มี internal queue และ retry: เมื่อ throttle Lambda จะ retry และเก็บ event ไว้ (สูงสุดราว 6 ชั่วโมง) ก่อนทิ้งหรือส่งไป DLQ/Destination; ส่วน synchronous ต่างหากที่คืน 429 ให้ caller ทันที; Lambda ไม่เพิ่ม limit เอง."
    },
    {
      "q": "ฟังก์ชัน Lambda ต้องการ shared persistent file system ที่หลายฟังก์ชันเข้าถึงไฟล์ ML model ขนาดใหญ่ร่วมกันได้ ควรใช้อะไร?",
      "options": [
        "เก็บไฟล์ใน /tmp ephemeral storage",
        "Mount Amazon EFS ผ่าน VPC (ใช้ EFS Access Point)",
        "เก็บใน environment variables",
        "ใช้ Lambda Layers ขนาด 10 GB"
      ],
      "answerIndex": 1,
      "explanation": "EFS ให้ shared persistent file system ที่หลายฟังก์ชัน mount ร่วมกันได้ (ต้องอยู่ใน VPC เดียวกันและใช้ Access Point); /tmp เป็น ephemeral ต่อ environment ไม่ share; env var จำกัด 4 KB; Layers จำกัด 250 MB unzipped และไม่ใช่ shared writable filesystem."
    },
    {
      "q": "ทีมต้องการ run โค้ดเพื่อปรับแต่ง HTTP header ของ request ที่ CloudFront edge ใกล้ผู้ใช้ทั่วโลก ควรใช้อะไร?",
      "options": [
        "Lambda ใน VPC",
        "Lambda@Edge ผูกกับ CloudFront",
        "API Gateway edge-optimized",
        "Provisioned Concurrency"
      ],
      "answerIndex": 1,
      "explanation": "Lambda@Edge รันที่ CloudFront edge locations และเข้าแทรกได้ที่ Viewer/Origin Request และ Response เหมาะกับการปรับ header, A/B testing, auth ที่ edge; Lambda ใน VPC รันใน region ไม่ใช่ edge; API Gateway edge-optimized แค่ route ผ่าน edge ไม่ได้รันโค้ดที่ edge; Provisioned Concurrency ไม่เกี่ยวกับ edge."
    },
    {
      "q": "เมื่อ S3 ต้อง trigger Lambda function ระบบต้องมีการตั้งค่าด้าน permission อย่างไรจึงจะทำงานได้?",
      "options": [
        "Lambda execution role ต้องมี s3:PutObject",
        "S3 bucket policy ต้องอนุญาต lambda:InvokeFunction",
        "ต้องเปิด VPC endpoint สำหรับ S3",
        "ต้องมี resource-based policy บน Lambda อนุญาตให้ principal s3.amazonaws.com invoke ฟังก์ชัน"
      ],
      "answerIndex": 3,
      "explanation": "S3 invoke Lambda แบบ push (asynchronous) จึงต้องมี resource-based policy บน Lambda อนุญาต principal ของ S3 (s3.amazonaws.com) ให้ lambda:InvokeFunction; execution role เป็นสิ่งที่ Lambda ทำกับบริการอื่น ไม่ใช่การให้ S3 เรียก; การตั้งสิทธิ์อยู่ฝั่ง Lambda ไม่ใช่ bucket policy สำหรับ invoke."
    },
    {
      "q": "ทีมต้องการ deployment package ที่มี dependency ขนาดใหญ่มาก (เช่น ML libraries หลาย GB) ที่เกินลิมิต zip ปกติ ควรใช้รูปแบบ deploy ใด?",
      "options": [
        "Zip upload ผ่าน S3",
        "Lambda Layers หลายชั้น",
        "เพิ่ม /tmp เป็น 10 GB",
        "Container image (สูงสุด 10 GB) เก็บใน Amazon ECR"
      ],
      "answerIndex": 3,
      "explanation": "Container image รองรับขนาดสูงสุด 10 GB เหมาะกับ dependency ใหญ่อย่าง ML libraries เก็บใน ECR; zip ผ่าน S3 จำกัด 250 MB unzipped; Layers รวมก็ยังอยู่ใน 250 MB; /tmp เป็น runtime storage ไม่ใช่ที่เก็บ deployment package."
    },
    {
      "q": "ข้อใดอธิบายความแตกต่างระหว่าง Lambda Destinations กับ DLQ ได้ถูกต้องที่สุด?",
      "options": [
        "DLQ รองรับ onSuccess ได้ แต่ Destinations ไม่ได้",
        "Destinations รองรับทั้ง onSuccess และ onFailure และส่งไป SQS/SNS/Lambda/EventBridge ได้ ขณะที่ DLQ เก็บได้แค่ failure ไป SQS/SNS",
        "ทั้งสองใช้ได้กับ synchronous invocation เท่านั้น",
        "DLQ เป็นวิธีที่ AWS แนะนำมากกว่า Destinations"
      ],
      "answerIndex": 1,
      "explanation": "Destinations ใหม่กว่าและรองรับทั้ง onSuccess/onFailure ปลายทางได้ SQS, SNS, Lambda, EventBridge ขณะที่ DLQ เก็บเฉพาะ failure ไป SQS/SNS เท่านั้น; ทั้งคู่ใช้กับ asynchronous (Destinations ใช้กับ ESM stream ได้ด้วย) ไม่ใช่ synchronous; AWS แนะนำ Destinations มากกว่า."
    },
    {
      "q": "ฟังก์ชัน Lambda เก็บข้อมูล secret ใน environment variables ทีม security ต้องการให้มั่นใจว่าเข้ารหัสและควบคุมการเข้าถึง key ได้เอง ควรทำอย่างไร?",
      "options": [
        "ใช้ KMS เข้ารหัส environment variables (เลือก customer managed key เพื่อควบคุมเอง)",
        "ไม่ต้องทำอะไร เพราะ env var ไม่เคยถูกเข้ารหัส",
        "เก็บ secret ใน /tmp แทน",
        "ใส่ secret ใน Lambda Layers"
      ],
      "answerIndex": 0,
      "explanation": "Lambda เข้ารหัส environment variables at rest ด้วย KMS อยู่แล้ว (default key) และเลือกใช้ customer managed CMK เพื่อควบคุม key policy และ encryption helper ฝั่ง client ได้ สำหรับ secret ที่ sensitive แนะนำ Secrets Manager/Parameter Store ร่วมด้วย; /tmp และ Layers ไม่ใช่ที่เก็บ secret ที่ปลอดภัย."
    },
    {
      "q": "API Gateway เรียก Lambda แบบ synchronous และฟังก์ชันเกิด throttle เพราะ concurrency เต็ม ผู้ใช้จะได้รับอะไร และควรเข้าใจอย่างไร?",
      "options": [
        "Lambda retry ให้อัตโนมัติและผู้ใช้ไม่เห็น error",
        "Event ถูกส่งไป DLQ อัตโนมัติ",
        "ผู้ใช้ได้ error (เช่น 429/502) เพราะ synchronous ไม่มี retry queue ภายในของ Lambda — caller ต้องจัดการ retry เอง",
        "Lambda เพิ่ม concurrency limit ให้อัตโนมัติ"
      ],
      "answerIndex": 2,
      "explanation": "Synchronous invocation (API Gateway) เมื่อ throttle จะคืน error ให้ caller ทันที (เช่น 429 TooManyRequestsException ที่ API GW อาจ map เป็น 502/429) ไม่มี internal retry queue เหมือน asynchronous; caller/client ต้องจัดการ retry เอง; DLQ ใช้กับ async; Lambda ไม่เพิ่ม limit เอง."
    },
    {
      "q": "ฟังก์ชัน Lambda ประมวลผล SQS standard queue ด้วย batch size 10 เมื่อมี 1 message ใน batch ประมวลผลไม่สำเร็จ ทีมพบว่าอีก 9 message ที่สำเร็จแล้วถูกประมวลผลซ้ำ วิธีแก้ที่เหมาะสมที่สุดคือข้อใด?",
      "options": [
        "เพิ่ม visibility timeout ของ queue ให้ยาวขึ้น",
        "เปิด ReportBatchItemFailures ใน event source mapping และให้ฟังก์ชัน return batchItemFailures ที่มี messageId ของ message ที่ fail",
        "ตั้ง DLQ บน Lambda function สำหรับ asynchronous invocation",
        "เปลี่ยนเป็น FIFO queue"
      ],
      "answerIndex": 1,
      "explanation": "Partial batch response (ReportBatchItemFailures) ทำให้ Lambda ลบเฉพาะ message ที่สำเร็จ และคืนเฉพาะ message ที่ fail กลับเข้า queue การเพิ่ม visibility timeout แค่ยืดเวลาก่อน retry แต่ทั้ง batch ยังถูกประมวลผลซ้ำ (ข้อ A ผิด) Lambda DLQ ใช้กับ asynchronous invocation ไม่ใช่ SQS event source mapping (ข้อ B ผิด) FIFO รักษาลำดับแต่ไม่แก้ปัญหา whole-batch retry (ข้อ D ผิด)"
    },
    {
      "q": "Lambda อ่าน Kinesis Data Stream และมี record ผิดรูปแบบ (poison pill) ทำให้ shard ติดอยู่และ retry วนซ้ำนานหลายชั่วโมง ทีมต้องการแยก record เสียออก ไม่ให้ block record อื่น และเก็บข้อมูล batch ที่ถูกทิ้งไว้ตรวจสอบ ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง redrive policy (DLQ) บน Kinesis stream",
        "เพิ่ม Reserved Concurrency ของฟังก์ชัน",
        "เพิ่ม retention ของ Kinesis stream เป็น 7 วัน",
        "เปิด BisectBatchOnFunctionError, กำหนด MaximumRetryAttempts และตั้ง on-failure destination เป็น SQS queue"
      ],
      "answerIndex": 3,
      "explanation": "BisectBatchOnFunctionError แบ่ง batch เพื่อแยก poison record, MaximumRetryAttempts จำกัดการ retry ไม่ให้ block shard นานเกินไป และ on-failure destination (SQS/SNS/S3/Kafka) เก็บข้อมูลของ batch ที่ถูกทิ้ง Kinesis ไม่มี redrive policy/DLQ แบบ SQS (ข้อ B ผิด) Reserved Concurrency ไม่ช่วยเพราะ record เดิมยัง fail ซ้ำ (ข้อ C ผิด) การเพิ่ม retention ยิ่งทำให้ retry วนนานขึ้น (ข้อ D ผิด)"
    },
    {
      "q": "Developer เปิด ReportBatchItemFailures บน DynamoDB Streams event source mapping แล้ว ในโค้ดเมื่อเจอ record ที่ fail ฟังก์ชันกลับ throw exception ออกมา ผลลัพธ์จะเป็นอย่างไร?",
      "options": [
        "Lambda retry เฉพาะ record ที่ทำให้เกิด exception",
        "Lambda ข้าม record นั้นไปและ checkpoint ต่อ",
        "Record ถูกส่งไป DLQ ของ DynamoDB table อัตโนมัติ",
        "Lambda ถือว่าทั้ง batch fail และ retry ทั้ง batch"
      ],
      "answerIndex": 3,
      "explanation": "Partial batch response ทำงานเมื่อฟังก์ชัน return object batchItemFailures ที่มี itemIdentifier (sequence number) เท่านั้น ถ้า throw exception Lambda จะไม่รู้ว่า record ใด fail จึงถือว่าทั้ง batch fail (ข้อ A และ C ผิด) DynamoDB table ไม่มี DLQ — ต้องใช้ on-failure destination ของ event source mapping (ข้อ D ผิด)"
    },
    {
      "q": "ต้องการลด latency ของ Lambda ที่ต่อ database ทุกครั้งที่ถูกเรียก ควรสร้าง connection ที่ใด?",
      "options": [
        "ภายใน handler ทุกครั้ง",
        "ใน /tmp ทุก invocation",
        "นอก handler function",
        "ไม่ต้อง connect"
      ],
      "answerIndex": 2,
      "explanation": "ตัวแปรนอก handler ถูก **reuse ใน execution context เดิม** จึงไม่ต้องสร้าง connection ใหม่ทุก invocation (ถ้า environment ยังอุ่นอยู่)"
    },
    {
      "q": "ALB ส่ง request ที่มี query string ?id=1&id=2 ไปยัง Lambda แต่ฟังก์ชันได้รับ id เพียงค่าเดียว (2) ต้องแก้อย่างไร?",
      "options": [
        "เพิ่ม reserved concurrency",
        "เปิด attribute multi-value headers ที่ target group (lambda.multi_value_headers.enabled) และอ่าน multiValueQueryStringParameters",
        "ใช้ Function URL แทน",
        "เพิ่ม memory ของฟังก์ชัน"
      ],
      "answerIndex": 1,
      "explanation": "ถ้าไม่เปิด multi-value headers ALB ส่งเฉพาะค่าสุดท้าย เมื่อเปิดแล้ว event จะมี `multiValueQueryStringParameters`/`multiValueHeaders` เป็น array และ response ต้องใช้ `multiValueHeaders` ด้วย."
    },
    {
      "q": "ต้องการทราบว่าเหลือเวลาก่อน Lambda timeout กี่มิลลิวินาที ควรเรียกอะไรใน handler?",
      "options": [
        "event.remainingTime",
        "context.get_remaining_time_in_millis()",
        "os.environ['AWS_LAMBDA_TIMEOUT']",
        "CloudWatch GetMetricData"
      ],
      "answerIndex": 1,
      "explanation": "**context object** มี `get_remaining_time_in_millis()` (และ property เช่น `aws_request_id`, `function_name`, `memory_limit_in_mb`, `log_group_name`); event เป็นข้อมูลจาก trigger."
    },
    {
      "q": "ทีมต้องการ HTTPS endpoint สำหรับ Lambda ที่เรียกได้เฉพาะ IAM principal ที่ sign request ด้วย SigV4 โดยไม่ใช้ API Gateway ควรทำอย่างไร?",
      "options": [
        "ตั้ง Function URL ด้วย AuthType NONE",
        "ตั้ง Function URL ด้วย AuthType AWS_IAM และให้ principal มีสิทธิ์ lambda:InvokeFunctionUrl",
        "ใช้ ALB แบบ internet-facing โดยไม่มี auth",
        "เปิด Active tracing"
      ],
      "answerIndex": 1,
      "explanation": "Function URL แบบ `AWS_IAM` ต้องเรียกด้วย SigV4 และต้องมี `lambda:InvokeFunctionUrl`; `NONE` เป็น public. อย่าสับสนกับ throttle ที่ใช้ reserved concurrency (RPS = 10 × reserved concurrency)."
    },
    {
      "q": "หลาย Lambda function ต้องอ่าน/เขียนไฟล์ ML model ขนาดหลาย GB ร่วมกันแบบถาวร ควรเลือกอะไร?",
      "options": [
        "เก็บใน /tmp",
        "ใส่ใน Lambda layer",
        "Mount Amazon EFS ผ่าน Access Point (function อยู่ใน VPC เดียวกัน)",
        "ใส่ใน environment variable"
      ],
      "answerIndex": 2,
      "explanation": "EFS ให้ shared persistent storage โดย function ต้องอยู่ใน VPC และ mount path ต้องขึ้นต้น /mnt/; /tmp ไม่แชร์และไม่ถาวร, layer ถูกจำกัด 250 MB รวม, env var 4 KB."
    },
    {
      "q": "ทีมใช้ CloudFormation deploy Lambda จาก S3 อัปโหลดโค้ดใหม่ทับ key เดิมแล้ว update stack แต่โค้ดไม่เปลี่ยน สาเหตุและวิธีแก้คือ?",
      "options": [
        "Lambda cache โค้ดไว้ 24 ชั่วโมง",
        "CloudFormation ไม่ตรวจจับการเปลี่ยนแปลงของ object ใน S3 ต้องเปลี่ยน S3Key หรือเปิด versioning แล้วเปลี่ยน S3ObjectVersion",
        "ต้องเพิ่ม reserved concurrency",
        "ต้องลบ stack ทุกครั้ง"
      ],
      "answerIndex": 1,
      "explanation": "ถ้าค่า S3Bucket/S3Key/S3ObjectVersion ในเทมเพลตไม่เปลี่ยน CloudFormation มองว่าไม่มี change จึงไม่ update function."
    },
    {
      "q": "ต้องการ deploy Lambda version ใหม่โดยส่ง traffic 10% ก่อน 5 นาทีแล้วค่อยที่เหลือ และ rollback อัตโนมัติถ้า CloudWatch alarm ทำงาน ควรใช้อะไร?",
      "options": [
        "CodeDeploy deployment config LambdaCanary10Percent5Minutes บน alias พร้อม alarm",
        "Route 53 weighted routing",
        "ALB slow start",
        "Lambda reserved concurrency"
      ],
      "answerIndex": 0,
      "explanation": "CodeDeploy สำหรับ Lambda shift traffic ของ alias แบบ canary/linear/all-at-once พร้อม hooks (`BeforeAllowTraffic`, `AfterAllowTraffic`) และ rollback ตาม CloudWatch alarm; SAM ทำผ่าน `DeploymentPreference`."
    },
    {
      "q": "Lambda ใน payload แบบ synchronous รองรับ request และ response ขนาดสูงสุดเท่าใด?",
      "options": [
        "256 KB",
        "1 MB",
        "6 MB",
        "20 MB"
      ],
      "answerIndex": 2,
      "explanation": "Sync invocation payload สูงสุด **6 MB** ทั้ง request และ response (async = 1 MB; ALB target = 1 MB; streamed response ได้ถึง 200 MB)."
    },
    {
      "q": "เปิด Active tracing ให้ Lambda แล้ว แต่ไม่เห็น trace ใน X-Ray สิ่งแรกที่ต้องตรวจคืออะไร?",
      "options": [
        "ต้องติดตั้ง X-Ray daemon ใน Lambda",
        "execution role มีสิทธิ์ xray:PutTraceSegments และ xray:PutTelemetryRecords หรือไม่",
        "เปลี่ยน sampling rate ของ Lambda ใน console",
        "ย้าย function เข้า VPC"
      ],
      "answerIndex": 1,
      "explanation": "Lambda จัดการ daemon เอง (ไม่ต้องติดตั้ง) และปรับ sampling rate ไม่ได้; ต้องมีสิทธิ์ X-Ray ใน execution role (AWSXRayDaemonWriteAccess)."
    },
    {
      "q": "Lambda 2 ฟังก์ชันในบัญชีเดียวกัน Region เดียวกัน: ฟังก์ชัน A มี traffic พุ่งจนใช้ concurrency เกือบเต็ม แล้วฟังก์ชัน B ที่สำคัญเริ่มถูก throttle ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม memory ของฟังก์ชัน B",
        "เปิด Active Tracing",
        "ตั้ง Reserved Concurrency ให้ฟังก์ชัน B (และจำกัดเพดานของ A)",
        "ย้ายฟังก์ชัน B เข้า VPC"
      ],
      "answerIndex": 2,
      "explanation": "concurrency limit ใช้ร่วมกันทั้งบัญชีต่อ Region จึงมีฟังก์ชันหนึ่งกิน quota ของอีกฟังก์ชันได้ **Reserved Concurrency** รับประกันโควต้าให้ B และจำกัดเพดานของ A"
    }
  ],
  "midQuestions": [
    {
      "q": "บริษัทมีฟังก์ชัน Lambda (Python, memory 512 MB) ที่ resize รูปภาพจาก S3 แต่ละครั้งใช้เวลา ~40 วินาทีเพราะคำนวณหนัก CPU ทีมต้องการลดเวลาประมวลผลให้มากที่สุดโดย **ไม่แก้โค้ด** ควรทำอย่างไร?",
      "options": [
        "เปิด Provisioned Concurrency เพื่อให้ execution environment พร้อมเสมอ",
        "เพิ่ม timeout ของฟังก์ชันเป็น 30 นาที เพื่อให้มีเวลาประมวลผลพอ",
        "ย้ายฟังก์ชันเข้า VPC เพื่อให้ใช้ network ภายในที่เร็วกว่า",
        "เพิ่ม memory ของฟังก์ชัน เพราะ Lambda จัดสรร CPU ตามสัดส่วน memory"
      ],
      "answerIndex": 3,
      "explanation": "Lambda **จัดสรร CPU ตาม memory** (ประมาณ 1,769 MB = 1 vCPU) งาน CPU-bound จึงเร็วขึ้นเมื่อเพิ่ม memory โดยไม่ต้องแก้โค้ด · Provisioned Concurrency ลดแค่ cold start ไม่ได้เพิ่ม CPU · เพิ่ม timeout (สูงสุด 30 นาที) แค่ไม่ให้ตาย แต่ไม่ได้ทำให้เร็วขึ้น · การเข้า VPC ไม่เพิ่มพลังประมวลผลและอาจเพิ่ม latency"
    },
    {
      "q": "ฟังก์ชัน Lambda ถูก invoke แบบ asynchronous จาก S3 event notification บางครั้งโค้ด throw error ทีมต้องการเก็บ **ทั้ง event ต้นฉบับและรายละเอียด error/stack ของการเรียก** ไว้ให้ระบบอื่นประมวลผลต่อ โดยตั้งค่าน้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "ตั้ง on-failure destination ของ async invocation ไปยัง SQS queue",
        "ตั้ง Dead Letter Queue (DLQ) แบบ SQS บนฟังก์ชันเพื่อเก็บ event ที่ล้มเหลว",
        "ตั้ง redrive policy บน S3 event notification ไปยัง SQS queue",
        "เปิด CloudWatch Logs subscription filter ส่ง error log ไปยัง SQS"
      ],
      "answerIndex": 0,
      "explanation": "**Destinations** ส่ง invocation record ที่มีทั้ง payload ต้นฉบับ **และ** ข้อมูล response/error ของ function ไปยัง SQS/SNS/Lambda/EventBridge/S3 · DLQ เก็บแค่ event ต้นฉบับ (ไม่มีรายละเอียดผลการเรียก) · S3 notification ไม่มี redrive policy · subscription filter ส่ง log line ไม่ใช่ event ต้นฉบับ และต้องประกอบเอง"
    },
    {
      "q": "Lambda อ่านจาก SQS standard queue ผ่าน event source mapping บาง message ประมวลผลไม่สำเร็จซ้ำ ๆ และวนกลับเข้า queue ตลอด ทีมต้องการย้าย message ที่ล้มเหลวเกิน 5 ครั้งไปเก็บที่อื่นเพื่อตรวจสอบ ควรตั้งค่าที่ไหน?",
      "options": [
        "ตั้ง on-failure destination บน async invocation config ของ Lambda",
        "ตั้ง DLQ และ redrive policy (maxReceiveCount 5) บน SQS queue",
        "ตั้ง Dead Letter Queue บน Lambda function configuration ไปยัง SQS",
        "ตั้ง MaximumRetryAttempts เป็น 5 บน event source mapping ของ SQS"
      ],
      "answerIndex": 1,
      "explanation": "กับ **SQS event source** ต้องตั้ง DLQ ที่ **ตัว SQS queue** (redrive policy + maxReceiveCount) · DLQ/destination ฝั่ง Lambda ใช้กับ **async invocation** เท่านั้น ไม่ทำงานกับ event source mapping ของ SQS · `MaximumRetryAttempts` เป็นพารามิเตอร์ของ stream (Kinesis/DynamoDB) ไม่ใช่ SQS"
    },
    {
      "q": "API ที่เขียนด้วย Java บน Lambda มี cold start 6–8 วินาทีเพราะ Spring framework โหลดนาน traffic ไม่สม่ำเสมอ ทีมต้องการลด cold start ให้ได้มากที่สุดโดย **มีค่าใช้จ่ายเพิ่มน้อยที่สุด** ควรใช้อะไร?",
      "options": [
        "เปิด Provisioned Concurrency ตาม peak traffic ตลอด 24 ชั่วโมง",
        "เพิ่ม memory เป็น 10,240 MB เพื่อให้ init เร็วขึ้น",
        "เปิด Lambda SnapStart บน published version ของฟังก์ชัน",
        "ตั้ง EventBridge ping ฟังก์ชันทุก 5 นาทีเพื่อให้ warm"
      ],
      "answerIndex": 2,
      "explanation": "**SnapStart** snapshot execution environment หลัง init แล้วกลับมาใช้ ลด cold start ของ Java ได้มากและแทบไม่มีค่าใช้จ่ายเพิ่ม · Provisioned Concurrency ลดได้ดีแต่ **คิดเงินตลอดเวลา** ที่ตั้งไว้ · เพิ่ม memory ช่วยบ้างแต่ไม่แก้ framework init และแพงขึ้น · ping อุ่นได้แค่ environment เดียว ไม่ช่วยเมื่อ scale"
    },
    {
      "q": "ทีมต้องการเปิด SnapStart ให้ฟังก์ชัน Java ที่ปัจจุบันตั้ง Provisioned Concurrency, mount EFS และใช้ ephemeral storage 2 GB แล้วเรียกผ่าน `$LATEST` ข้อใดเป็นสิ่งที่ **ต้องเปลี่ยน** ก่อนจึงจะใช้ SnapStart ได้?",
      "options": [
        "เปลี่ยนเฉพาะการเรียกจาก $LATEST เป็น alias เพราะส่วนอื่นใช้ร่วมกับ SnapStart ได้",
        "ย้ายฟังก์ชันไปเป็น container image เพราะ SnapStart รองรับเฉพาะ image เท่านั้น",
        "เอา EFS ออกอย่างเดียว เพราะ Provisioned Concurrency และ /tmp 2 GB ใช้ร่วมได้",
        "เอา Provisioned Concurrency และ EFS ออก ลด /tmp เหลือ 512 MB และเรียกผ่าน version"
      ],
      "answerIndex": 3,
      "explanation": "SnapStart **ไม่รองรับ** Provisioned Concurrency, Amazon EFS และ ephemeral storage **มากกว่า 512 MB** และใช้ได้เฉพาะ **published version / alias ที่ชี้ version** (ไม่ใช่ $LATEST) · การเปลี่ยนแค่ $LATEST เป็น alias ไม่พอ เพราะ Provisioned Concurrency, EFS และ /tmp 2 GB ยังใช้ร่วมไม่ได้ · SnapStart รองรับทั้ง .zip และ container image ไม่ได้ \"เฉพาะ image\" การย้ายไป image จึงไม่ใช่เงื่อนไขและไม่แก้ข้อจำกัดข้างต้น · Provisioned Concurrency ก็ต้องเอาออกด้วย ไม่ใช่แค่ EFS"
    },
    {
      "q": "Developer สร้าง deployment package แบบ .zip ขนาด 120 MB (ยังไม่แตกไฟล์ ~210 MB) และ upload ผ่าน Lambda console ไม่สำเร็จ ต้องการ deploy โดย **คงเป็น .zip ก้อนเดียว ไม่เปลี่ยนรูปแบบ packaging และไม่แยกโค้ดเป็นหลายส่วน** ควรทำอย่างไร?",
      "options": [
        "อัปโหลด .zip ไป S3 แล้วอ้าง S3 bucket/key ตอนสร้างหรืออัปเดตฟังก์ชัน",
        "แบ่ง package เป็น 3 Lambda Layer ขนาดละ 40 MB แล้ว upload ผ่าน console",
        "แปลงเป็น container image ขนาดไม่เกิน 10 GB แล้ว push ไป ECR",
        "ขอเพิ่ม quota deployment package size ผ่าน Service Quotas"
      ],
      "answerIndex": 0,
      "explanation": "upload ตรงได้ไม่เกิน **50 MB (zipped)** แต่ผ่าน **S3** ได้ตราบใดที่ unzipped ไม่เกิน **250 MB** (นับรวม layers) ซึ่ง 210 MB ยังผ่าน · Layer ทำให้ต้องแยกโค้ดเป็นหลายส่วน (ขัดเงื่อนไข) และยังนับรวม 250 MB · container image ใช้ได้แต่ **เปลี่ยนรูปแบบ packaging** ซึ่งโจทย์ห้าม · ขนาด package เป็น hard limit ขอเพิ่มไม่ได้"
    },
    {
      "q": "ฟังก์ชัน Lambda ต้อง query Amazon RDS ใน private subnet และต้องเรียก API ภายนอกบน internet ด้วย ทีมนำฟังก์ชันเข้า VPC แล้วพบว่าต่อ RDS ได้แต่เรียก internet ไม่ได้ ควรแก้อย่างไร?",
      "options": [
        "วางฟังก์ชันใน public subnet ที่มี route 0.0.0.0/0 ไปยัง Internet Gateway",
        "วางฟังก์ชันใน private subnet ที่ route ออกผ่าน NAT Gateway",
        "เปิด auto-assign public IPv4 ให้ ENI ของ Lambda ใน subnet เดิม",
        "สร้าง interface VPC endpoint (PrivateLink) สำหรับ API ภายนอกนั้น"
      ],
      "answerIndex": 1,
      "explanation": "Lambda ใน VPC **ไม่ได้รับ public IP** แม้อยู่ใน public subnet ต้องออก internet ผ่าน **NAT Gateway** จาก private subnet · public subnet + IGW ไม่ช่วยเพราะ ENI ไม่มี public IP · ตั้ง public IP ให้ ENI ของ Lambda ไม่ได้ · VPC endpoint ใช้กับ AWS service/PrivateLink ไม่ใช่ API ทั่วไปบน internet"
    },
    {
      "q": "บัญชีมีหลายฟังก์ชัน Lambda ฟังก์ชัน `report-batch` ทำงานกลางคืนและบางครั้ง scale สูงจนฟังก์ชัน `checkout-api` ถูก throttle ทีมต้องการ **รับประกัน** ว่า `checkout-api` มี concurrency อย่างน้อย 300 ตลอดเวลาโดย **ไม่มีค่าใช้จ่ายเพิ่ม** ควรทำอย่างไร?",
      "options": [
        "ตั้ง Provisioned Concurrency = 300 ให้ checkout-api",
        "ขอเพิ่ม account concurrency limit ของ Region เป็น 2,000",
        "ตั้ง Reserved Concurrency = 300 ให้ checkout-api",
        "ตั้ง maximum concurrency = 300 บน event source mapping ของ report-batch"
      ],
      "answerIndex": 2,
      "explanation": "**Reserved Concurrency** จองโควต้าให้ฟังก์ชัน (ฟังก์ชันอื่นแย่งไม่ได้) และ **ไม่มีค่าใช้จ่าย** · Provisioned Concurrency ก็กันได้แต่ **คิดเงินตลอด** และทำเพื่อลด cold start · เพิ่ม account limit ไม่ได้รับประกัน checkout-api เพราะ report-batch ยังกินได้หมด · maximum concurrency บน ESM ใช้กับ SQS source และไม่ได้จองอะไรให้ checkout-api"
    },
    {
      "q": "API สำหรับขายตั๋วบน Lambda เปิดขายทุกวันเวลา 10:00 ซึ่ง traffic พุ่ง 50 เท่าในไม่กี่วินาที ผู้ใช้บ่นว่า request แรก ๆ ช้ามาก ทีมต้องการ latency คงที่ช่วงนั้นโดยจ่ายเฉพาะช่วงเวลาที่ต้องการ ควรทำอย่างไร?",
      "options": [
        "ตั้ง Reserved Concurrency ให้สูงพอสำหรับ peak ตลอดทั้งวันโดยไม่มีค่าใช้จ่าย",
        "เปิด SnapStart และตั้ง Provisioned Concurrency เพิ่มบน published version เดียวกัน",
        "เพิ่ม memory เป็นสองเท่าช่วงก่อน 10:00 ด้วย EventBridge Scheduler และ Lambda API",
        "ตั้ง Provisioned Concurrency บน alias และใช้ scheduled scaling ก่อน 10:00"
      ],
      "answerIndex": 3,
      "explanation": "**Provisioned Concurrency** เตรียม environment ให้อุ่นไว้ล่วงหน้า (ไม่มี cold start) และ **scheduled scaling** ของ Application Auto Scaling ทำให้จ่ายเฉพาะช่วงที่ตั้ง · Reserved Concurrency จองโควต้าแต่ **ไม่ได้อุ่น** environment · SnapStart **ใช้ร่วมกับ** Provisioned Concurrency **ไม่ได้** · เพิ่ม memory ไม่ได้กำจัด cold start"
    },
    {
      "q": "ทีมต้องการ deploy version ใหม่ของ Lambda ที่ถูกเรียกผ่าน alias `prod` โดยส่ง traffic 10% ไป version ใหม่ก่อน แล้วค่อยเพิ่มเองด้วยมือหลังดู metric **โดยไม่ใช้บริการอื่นเพิ่ม** ควรทำอย่างไร?",
      "options": [
        "ตั้ง weighted alias ให้ prod ชี้ version เดิม 90% และ version ใหม่ 10%",
        "ชี้ alias prod ไปที่ $LATEST แล้วตั้ง weight 10% ให้ version ใหม่",
        "ใช้ CodeDeploy deployment config LambdaCanary10Percent5Minutes กับ prod",
        "สร้าง alias ใหม่ชื่อ canary แล้วให้ client 10% เรียก alias นั้นเอง"
      ],
      "answerIndex": 0,
      "explanation": "**Weighted alias** (routing config) แบ่ง traffic ระหว่าง **2 published version** ได้โดยตรง ปรับ weight เองได้ · alias ที่ใช้ routing **ชี้ไป $LATEST ไม่ได้** ต้องเป็น published version · CodeDeploy ทำได้แต่โจทย์ต้องการ **ไม่ใช้บริการเพิ่ม** และต้องการปรับเอง · ให้ client เลือก alias เองไม่ใช่การแบ่ง traffic ฝั่ง server"
    },
    {
      "q": "ฟังก์ชัน Lambda ต้องอ่าน object จาก S3 bucket และเขียนลง DynamoDB table ส่วน S3 ต้องเรียกฟังก์ชันนี้เมื่อมี object ใหม่ ข้อใดตั้งค่า permission ได้ **ถูกต้องและ least privilege** ที่สุด?",
      "options": [
        "Execution role: ให้ S3 เรียก lambda:InvokeFunction · Resource policy: s3:GetObject และ dynamodb:PutItem",
        "Execution role: s3:GetObject และ dynamodb:PutItem · Resource policy: ให้ s3.amazonaws.com เรียก lambda:InvokeFunction",
        "Execution role: AmazonS3FullAccess และ AmazonDynamoDBFullAccess · Resource policy: ไม่ต้องตั้ง",
        "Execution role: s3:GetObject และ dynamodb:PutItem · Resource policy: ไม่ต้องตั้งเพราะ S3 ใช้ role นี้เรียก"
      ],
      "answerIndex": 1,
      "explanation": "**Execution role** = สิ่งที่ฟังก์ชัน *ทำได้* (อ่าน S3, เขียน DynamoDB) ส่วน **resource-based policy** = *ใคร* เรียกฟังก์ชันได้ (S3 ต้องได้ `lambda:InvokeFunction`) · การสลับสองอย่างนี้ผิดบทบาท · FullAccess ไม่ใช่ least privilege และไม่ได้ให้ S3 สิทธิ์เรียกฟังก์ชัน"
    },
    {
      "q": "Lambda อ่าน Kinesis Data Stream (batch size 100) มี record ผิดรูปแบบหนึ่งตัวทำให้ batch fail และ retry วนซ้ำ shard นั้นติดอยู่หลายชั่วโมง ทีมต้องการให้ระบบ **แยก record เสียออกเอง** ให้ record ดีถูกประมวลผลต่อ และเก็บข้อมูลของ record ที่ถูกทิ้ง ควรตั้งค่าใดบน event source mapping?",
      "options": [
        "เปิด enhanced fan-out ให้ consumer ของ Lambda และเพิ่ม retention ของ stream เป็น 7 วัน",
        "ลด batch size เหลือ 1 และเพิ่ม ParallelizationFactor เป็น 10 เพื่อให้ record อื่นไม่ถูก block",
        "เปิด BisectBatchOnFunctionError, จำกัด MaximumRetryAttempts และตั้ง on-failure destination",
        "ตั้ง MaximumRetryAttempts เป็น -1 (retry ไม่จำกัด) และเพิ่ม ParallelizationFactor เป็น 10"
      ],
      "answerIndex": 2,
      "explanation": "**BisectBatchOnFunctionError** แบ่ง batch ครึ่ง ๆ จนหา record เสียเจอ, **MaximumRetryAttempts/MaximumRecordAgeInSeconds** จำกัดการ retry และ **on-failure destination** เก็บ metadata ของ batch ที่ทิ้ง · enhanced fan-out/retention ไม่แก้การติดที่ record เสีย (retention ยาวขึ้นยิ่งเก็บ record เสียไว้นานขึ้น) · batch size 1 ลด throughput มากและยังติดที่ record เสีย · retry ไม่จำกัด (-1) ทำให้ shard ติดต่อไปไม่สิ้นสุด และ ParallelizationFactor ไม่ข้าม record ที่ล้มเหลว"
    },
    {
      "q": "ทีม security แจ้งว่าฟังก์ชัน Lambda ตัวหนึ่งอาจมีช่องโหว่และต้องการ **หยุดการทำงานทันที** แต่ยังต้องเก็บโค้ด configuration และ trigger ทั้งหมดไว้เพื่อสืบสวน ควรทำอย่างไร?",
      "options": [
        "ลบ execution role ของฟังก์ชันเพื่อไม่ให้เรียก AWS service ได้",
        "ตั้ง timeout ของฟังก์ชันเป็น 1 วินาที",
        "ลบ resource-based policy ของฟังก์ชันออกทั้งหมด",
        "ตั้ง Reserved Concurrency ของฟังก์ชันเป็น 0"
      ],
      "answerIndex": 3,
      "explanation": "**Reserved Concurrency = 0** throttle ทุก invocation ทันที (เป็น kill switch) โดยไม่แตะโค้ด, config หรือ trigger · ลบ execution role ฟังก์ชันยังรันได้แค่ error และทำลายหลักฐาน config · timeout 1 วินาทียังรันโค้ดได้ · ลบ resource policy หยุดได้เฉพาะ trigger ที่ใช้ policy แต่ event source mapping (SQS/Kinesis) ยังเรียกได้"
    },
    {
      "q": "ฟังก์ชัน Lambda ที่ถูกเรียกผ่าน API Gateway scale ถึง 800 concurrency ช่วง peak และ Amazon RDS for MySQL เริ่มปฏิเสธ connection (too many connections) ทีมต้องการแก้โดย **เปลี่ยนโค้ดน้อยที่สุด** ควรทำอย่างไร?",
      "options": [
        "วาง Amazon RDS Proxy หน้า RDS แล้วให้ฟังก์ชันต่อผ่าน endpoint ของ proxy",
        "ตั้ง Reserved Concurrency ของฟังก์ชันเป็น 50 เพื่อจำกัดจำนวน connection",
        "เพิ่ม instance class ของ RDS ให้ใหญ่ขึ้นเพื่อรับ max_connections มากขึ้น",
        "ย้ายการสร้าง connection เข้าไปใน handler และปิด connection ทุกครั้งที่จบ"
      ],
      "answerIndex": 0,
      "explanation": "**RDS Proxy** pool และ share connection ระหว่าง invocation จำนวนมาก แก้ connection exhaustion โดยแค่เปลี่ยน endpoint · จำกัด concurrency 50 ทำให้ API ถูก throttle · ขยาย instance แค่ยืดปัญหาและแพงขึ้น · เปิด/ปิด connection ทุกครั้งยิ่งช้าและยังเปิดพร้อมกันได้ 800 connection"
    },
    {
      "q": "ทีมกำลังออกแบบงาน batch บน Lambda ที่ต้องรันนานสุด 25 นาที ใช้ memory 8 GB และเขียนไฟล์ชั่วคราว 6 GB ลง /tmp ก่อนเริ่ม ต้องการยืนยันว่า limit **ปัจจุบัน** ของ Lambda รองรับได้ ข้อใดเป็นค่าสูงสุดที่ถูกต้องทั้งหมด?",
      "options": [
        "Timeout สูงสุด 900 วินาที, memory สูงสุด 3,008 MB, /tmp สูงสุด 512 MB",
        "Timeout สูงสุด 1,800 วินาที, memory สูงสุด 10,240 MB, /tmp สูงสุด 10,240 MB",
        "Timeout สูงสุด 1,800 วินาที, memory สูงสุด 10,240 MB, /tmp สูงสุด 512 MB",
        "Timeout สูงสุด 900 วินาที, memory สูงสุด 10,240 MB, /tmp สูงสุด 10,240 MB"
      ],
      "answerIndex": 1,
      "explanation": "ค่าปัจจุบัน: **timeout สูงสุด 1,800 วินาที (30 นาที)** (เดิม 900 วินาที / 15 นาที ซึ่งข้อสอบเก่ายังอาจใช้), **memory 128–10,240 MB** และ **/tmp 512–10,240 MB** จึงรองรับงาน 25 นาที / 8 GB / 6 GB ได้ · 3,008 MB และ /tmp สูงสุด 512 MB เป็นค่าเก่า · ข้อที่ผสมค่าเก่ากับค่าใหม่จึงผิด"
    },
    {
      "q": "10 ฟังก์ชัน Lambda (ทั้งหมดเป็น .zip, Python) ใช้ library ภายในชุดเดียวกันขนาด 30 MB ทีมต้องการ **ลดขนาด deployment package ของแต่ละฟังก์ชัน** และอัปเดต library ครั้งเดียวแล้วนำไปใช้ได้ทุกฟังก์ชัน ควรทำอย่างไร?",
      "options": [
        "เก็บ library ไว้ใน Amazon EFS แล้ว mount เข้าทุกฟังก์ชันผ่าน VPC",
        "ดาวน์โหลด library จาก S3 เข้า /tmp ของแต่ละฟังก์ชันตอน init ทุกครั้ง",
        "สร้าง Lambda Layer ของ library แล้วแนบ layer version นั้นกับทุกฟังก์ชัน",
        "แปลงทุกฟังก์ชันเป็น container image ที่มี library อยู่ใน base image"
      ],
      "answerIndex": 2,
      "explanation": "**Layers** แยก dependency ออกจาก package (แนบได้สูงสุด **5 layers**, รวม unzipped ไม่เกิน 250 MB) และเลือก layer version ที่จะใช้ได้ · EFS ใช้ได้แต่ต้องเข้า VPC เพิ่ม latency และซับซ้อนเกินจำเป็น · ดาวน์โหลดเข้า /tmp ทุก cold start ช้าและต้องเขียนโค้ดเพิ่ม · container image ใช้ layer ไม่ได้ และเปลี่ยนรูปแบบ deploy ทั้งหมด"
    },
    {
      "q": "Amazon SNS invoke ฟังก์ชัน Lambda แบบ asynchronous ช่วงหนึ่งฟังก์ชันถูก throttle เพราะ concurrency เต็ม ทีมกังวลว่า event จะหาย ข้อใดอธิบายพฤติกรรมของ Lambda ได้ถูกต้อง?",
      "options": [
        "Lambda คืน 429 ให้ SNS ทันที และ event หายถ้า SNS ไม่ได้ตั้ง delivery retry policy",
        "Lambda retry event ที่ถูก throttle 2 ครั้ง ห่างกัน 1 และ 2 นาที แล้วทิ้ง event",
        "Lambda เขียน event ลง DLQ ทันทีที่ถูก throttle โดยไม่ retry ซ้ำอีกเลย",
        "Lambda เก็บ event ไว้ในคิวและ retry เองได้นานสูงสุด 6 ชั่วโมงก่อนทิ้ง"
      ],
      "answerIndex": 3,
      "explanation": "สำหรับ **async** Lambda เป็นเจ้าของคิว: เมื่อ **throttle (429) หรือ 5xx** จะ retry ต่อได้ **ถึง 6 ชั่วโมง** (ช่วงห่างเพิ่มแบบ exponential สูงสุด 5 นาที) · การ retry **2 ครั้ง (1 และ 2 นาที)** เป็นกรณี **function error** ไม่ใช่ throttle · DLQ ได้รับ event หลัง retry หมดเท่านั้น"
    },
    {
      "q": "หลายฟังก์ชัน Lambda ต้องโหลดไฟล์ ML model ขนาด 4 GB ที่อัปเดตสัปดาห์ละครั้ง และต้องเห็นไฟล์เดียวกันพร้อมกันทุกฟังก์ชันโดยไม่ต้องดาวน์โหลดทุก cold start ควรเลือกวิธีใด?",
      "options": [
        "เก็บ model บน Amazon EFS แล้ว mount ผ่าน EFS Access Point",
        "ใส่ model ไว้ใน Lambda Layer แล้วแนบ layer นั้นกับทุกฟังก์ชัน",
        "ดาวน์โหลด model จาก S3 เข้า /tmp ขนาด 10,240 MB ตอน init",
        "ใส่ model ใน environment variable แบบ base64 ที่เข้ารหัสด้วย KMS"
      ],
      "answerIndex": 0,
      "explanation": "**EFS** เป็น shared persistent file system ที่หลายฟังก์ชัน mount พร้อมกันได้ และอัปเดตไฟล์ครั้งเดียวทุกฟังก์ชันเห็น (ต้องอยู่ใน VPC และใช้ Access Point) · Layer รวม unzipped ได้ไม่เกิน **250 MB** · /tmp ต้องดาวน์โหลดใหม่ทุก cold start และไม่แชร์ข้ามฟังก์ชัน · env vars รวมได้แค่ **4 KB**"
    },
    {
      "q": "บริษัทต้องการเพิ่ม security header ให้ทุก response ของเว็บที่ส่งผ่าน CloudFront โดยค่า header ต้อง **คำนวณจาก cookie ของผู้ใช้ด้วยโค้ดสั้น ๆ** ผู้ใช้อยู่ทั่วโลก งานนี้ต้องทำที่ edge ด้วย latency ต่ำสุดและราคาถูกที่สุด ควรใช้อะไร?",
      "options": [
        "Lambda@Edge ที่ origin request event",
        "CloudFront Functions ที่ viewer response event",
        "CloudFront response headers policy ที่กำหนดค่า header แบบตายตัวต่อ behavior",
        "Lambda@Edge ที่ viewer response event"
      ],
      "answerIndex": 1,
      "explanation": "งานแก้ header ด้วยโค้ดสั้น ๆ ที่ viewer response คือ use case ของ **CloudFront Functions** (sub-millisecond, ราคาต่ำสุด, ทำงานที่ edge location) · Lambda@Edge origin request ไม่แตะ response ที่ส่งให้ viewer · response headers policy ใส่ได้เฉพาะค่าที่กำหนดตายตัว คำนวณจาก cookie ไม่ได้ · Lambda@Edge viewer response ทำได้แต่แพงและช้ากว่า CloudFront Functions"
    },
    {
      "q": "ทีมใช้ Lambda (.zip) ที่ต้องพึ่ง ML library รวมขนาดหลัง unzip ประมาณ 3 GB และต้องใช้ OS package พิเศษ ต้องการ deploy บน Lambda โดย **ไม่ต้องแยกโค้ดออกเป็นหลายส่วน** ควรใช้รูปแบบใด?",
      "options": [
        "อัปโหลด .zip ไป S3 เพราะ limit ผ่าน S3 คือ 10 GB",
        "แบ่ง dependency เป็น 5 Lambda Layer ขนาดละ 600 MB",
        "Package เป็น container image (สูงสุด 10 GB) เก็บใน Amazon ECR",
        "เก็บ library ใน /tmp ที่ขยายเป็น 10,240 MB แล้วติดตั้งตอน init"
      ],
      "answerIndex": 2,
      "explanation": "**Container image** รองรับได้ถึง **10 GB** (uncompressed รวมทุก layer) และติดตั้ง OS package ได้ · .zip ผ่าน S3 ยังติด **250 MB unzipped** · Layer ทั้งหมดก็รวมอยู่ใน 250 MB เดียวกัน · ติดตั้งลง /tmp ทุก cold start ช้ามาก"
    },
    {
      "q": "ฟังก์ชัน Lambda ถูก invoke แบบ asynchronous ทีมต้องการส่งผลลัพธ์ของการทำงานที่ **สำเร็จ** ไปยัง EventBridge และส่งที่ **ล้มเหลว** ไปยัง SQS โดยไม่แก้โค้ด ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง DLQ เป็น SQS แล้วให้โค้ดส่ง event สำเร็จไป EventBridge เองด้วย SDK",
        "ตั้ง DLQ สองชุด: DLQ สำเร็จไป EventBridge และ DLQ ล้มเหลวไป SQS queue",
        "ตั้ง on-failure destination เป็น EventBridge แล้วใช้ rule กรองผลที่สำเร็จออกมา",
        "ตั้ง on-success destination เป็น EventBridge และ on-failure เป็น SQS"
      ],
      "answerIndex": 3,
      "explanation": "**Destinations** มีทั้ง **onSuccess และ onFailure** ส่งไป SQS/SNS/Lambda/EventBridge (และ S3 สำหรับ on-failure) โดยไม่ต้องแก้โค้ด · **DLQ รองรับเฉพาะกรณีล้มเหลว** และไปได้แค่ SQS/SNS · on-failure destination ไม่ได้รับผลที่สำเร็จ"
    },
    {
      "q": "ฟังก์ชัน Lambda เก็บ API key ของบริการภายนอกไว้ใน environment variable ทีม security ต้องการให้ **ควบคุมได้เองว่าใครถอดรหัสได้** และ audit การถอดรหัสใน CloudTrail โดยยังให้ console ไม่แสดงค่า plaintext ควรทำอย่างไร?",
      "options": [
        "เข้ารหัส env var ด้วย customer managed KMS key (encryption helpers) และให้โค้ด decrypt",
        "ใช้ค่า default เพราะ env var เข้ารหัส at rest ด้วย AWS managed key และ audit ได้อยู่แล้ว",
        "เก็บ API key แบบ base64 ใน env var และจำกัดสิทธิ์ lambda:GetFunctionConfiguration ของผู้ใช้",
        "เก็บ API key ไว้ใน Lambda Layer แล้วจำกัดสิทธิ์ lambda:GetLayerVersion ของผู้ใช้"
      ],
      "answerIndex": 0,
      "explanation": "**Customer managed KMS key + encryption helpers** ทำให้ค่าถูกเข้ารหัสฝั่ง client, ผู้ที่ไม่มีสิทธิ์ `kms:Decrypt` บน key อ่านไม่ได้ และทุกการถอดรหัสบันทึกใน CloudTrail · ค่า default เข้ารหัส at rest แต่ใครดู config ได้ก็เห็น plaintext · base64 ไม่ใช่การเข้ารหัส · Layer ไม่ได้เข้ารหัสแยกและไม่มี audit การถอดรหัสต่อค่า (ทางเลือกที่ดีอีกทางคือ Secrets Manager)"
    },
    {
      "q": "API Gateway (REST, Lambda proxy) เรียก Lambda แบบ synchronous ช่วง traffic พุ่งฟังก์ชันถูก throttle ข้อใดอธิบายสิ่งที่ผู้ใช้ได้รับและวิธีจัดการได้ถูกต้อง?",
      "options": [
        "Lambda เก็บ request ไว้ในคิวภายในและตอบกลับเมื่อมี concurrency ว่างภายใน 6 ชั่วโมง",
        "Client ได้ error กลับทันที และควร retry เองด้วย exponential backoff",
        "API Gateway จะ retry ไปยัง Lambda ให้อัตโนมัติ 2 ครั้ง ห่างกัน 1 และ 2 นาทีก่อนคืน error",
        "request ที่ถูก throttle จะถูกส่งไปยัง DLQ ของฟังก์ชันโดยอัตโนมัติเพื่อให้ประมวลผลภายหลัง"
      ],
      "answerIndex": 1,
      "explanation": "**Synchronous** invocation ไม่มีคิวภายใน: ถูก throttle จะได้ error กลับไปทันที (`TooManyRequestsException` 429 ซึ่ง API Gateway อาจแสดงเป็น 429/5xx) ผู้เรียกต้อง **retry ด้วย exponential backoff** · คิว 6 ชั่วโมงเป็นของ **async** · API Gateway ไม่ retry ให้ · DLQ ใช้กับ async เท่านั้น"
    },
    {
      "q": "Lambda ประมวลผล SQS standard queue (batch size 10) เมื่อ message หนึ่งใน batch ล้มเหลว ทั้ง batch กลับเข้า queue ทำให้ 9 message ที่สำเร็จแล้วถูกประมวลผลซ้ำ ทีมต้องการให้ **เฉพาะ message ที่ล้มเหลว** กลับเข้า queue ควรทำอย่างไร?",
      "options": [
        "ลด batch size ของ event source mapping เหลือ 1 เพื่อไม่ให้มี message อื่นร่วม batch",
        "ตั้ง DLQ พร้อม maxReceiveCount = 1 บน queue เพื่อแยก message ที่ล้มเหลวออก",
        "เปิด ReportBatchItemFailures และคืน batchItemFailures ของ message ที่ล้มเหลว",
        "เปลี่ยนเป็น FIFO queue เพื่อให้ Lambda ข้ามเฉพาะ message ที่ล้มเหลวไปประมวลผลต่อ"
      ],
      "answerIndex": 2,
      "explanation": "**Partial batch response** (`ReportBatchItemFailures` + คืน `batchItemFailures` พร้อม `itemIdentifier`) ทำให้เฉพาะ message ที่ระบุกลับเข้า queue · batch size 1 ได้ผลแต่ throughput และต้นทุนแย่มาก · DLQ ที่ maxReceiveCount = 1 ย้าย message ที่ล้มเหลวออกจาก queue ไปเลย ไม่ได้ให้กลับเข้า queue และ 9 message ที่สำเร็จก็ยังถูกประมวลผลซ้ำ · FIFO ไม่ข้าม message ที่ล้มเหลว (กลับทำให้ message group ติด)"
    },
    {
      "q": "Developer เปิด ReportBatchItemFailures บน DynamoDB Streams event source mapping แล้ว แต่ในโค้ดเมื่อพบ record ที่ล้มเหลว ฟังก์ชันกลับ throw exception ออกมาแทนการคืนค่า Lambda จะทำอย่างไร?",
      "options": [
        "retry เฉพาะ record ที่ทำให้เกิด exception เพราะเปิด ReportBatchItemFailures แล้ว",
        "ข้าม record ที่ล้มเหลวแล้วเลื่อน checkpoint ไปต่อทันที",
        "ส่ง record ที่ล้มเหลวไป on-failure destination ทันทีโดยไม่ retry",
        "ถือว่าทั้ง batch ล้มเหลวและ retry ทั้ง batch ตามการตั้งค่า retry ของ stream"
      ],
      "answerIndex": 3,
      "explanation": "partial batch response ทำงานเมื่อฟังก์ชัน **คืนค่า** `batchItemFailures` เท่านั้น ถ้า **throw exception** Lambda ถือว่า **ทั้ง batch ล้มเหลว** และ retry ทั้ง batch · ไม่มีการข้าม record เอง · on-failure destination ใช้เมื่อ retry/อายุ record หมดตามที่ตั้งไว้"
    },
    {
      "q": "ฟังก์ชัน Lambda ถูกเรียกหลายพันครั้งต่อนาที และทุกครั้งสร้าง database client และโหลด config 2 MB จาก S3 ใหม่ ทำให้ latency สูง ทีมต้องการลด latency **โดยไม่เพิ่มค่าใช้จ่าย** ควรแก้โค้ดอย่างไร?",
      "options": [
        "ย้ายการสร้าง client และโหลด config ไปไว้นอก handler",
        "ย้ายการสร้าง client เข้า handler และปิดทุกครั้งเพื่อไม่ให้ connection ค้าง",
        "เปิด Provisioned Concurrency เพื่อไม่ต้องโหลด config ซ้ำในแต่ละ invocation",
        "ย้าย config 2 MB ไปเก็บใน environment variable แทนการโหลดจาก S3"
      ],
      "answerIndex": 0,
      "explanation": "โค้ด **นอก handler** รันครั้งเดียวต่อ execution environment แล้วถูก **reuse** ข้าม invocation จึงลด latency โดยไม่มีค่าใช้จ่ายเพิ่ม · สร้าง/ปิดใน handler ทุกครั้งคือปัญหาเดิม · Provisioned Concurrency มีค่าใช้จ่ายเพิ่ม · env vars รวมได้แค่ **4 KB** ใส่ config 2 MB ไม่ได้"
    },
    {
      "q": "Application Load Balancer ส่ง request `GET /items?id=1&id=2` ไปยัง Lambda target แต่ฟังก์ชันได้รับ `id` เพียงค่าเดียวคือ `2` ทีมต้องการได้รับทุกค่าเป็น array ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนไปใช้ API Gateway HTTP API เพราะ ALB ส่ง query string ที่ซ้ำกันไม่ได้",
        "เปิด multi-value headers บน target group แล้วอ่าน multiValueQueryStringParameters",
        "ส่งค่า id เป็น path parameter แทน query string ผ่าน listener rule ของ ALB",
        "ใช้ listener rule แบบ query-string condition เพื่อ forward แยกแต่ละค่า id ไปยัง target group"
      ],
      "answerIndex": 1,
      "explanation": "ถ้า **ไม่เปิด multi-value headers** ALB จะใช้ค่า **สุดท้าย** ของ key ที่ซ้ำ เมื่อเปิด (attribute ของ target group) event จะมี `multiValueHeaders` และ `multiValueQueryStringParameters` เป็น array · เปลี่ยนเป็น API Gateway ไม่จำเป็น · listener rule ไม่สามารถแปลง query string เป็น path parameter หรือแยกค่าซ้ำให้ function ได้ · query-string condition ใช้เลือก target group ตามเงื่อนไข ไม่ได้ทำให้ function ได้รับทุกค่า"
    },
    {
      "q": "ฟังก์ชัน Lambda ประมวลผลไฟล์ทีละก้อนในลูปและบางครั้งถูก timeout กลางทาง ทีมต้องการให้โค้ด **หยุดและบันทึก progress อย่างปลอดภัย** ก่อนหมดเวลา ควรใช้ข้อมูลใด?",
      "options": [
        "อ่านค่า timeout จาก environment variable AWS_LAMBDA_FUNCTION_TIMEOUT แล้วนับเวลาเอง",
        "อ่าน event.requestContext.timeEpoch แล้วเทียบกับเวลาปัจจุบัน",
        "เรียก context.getRemainingTimeInMillis() ในลูปแล้วหยุดเมื่อเหลือเวลาน้อยกว่าเกณฑ์",
        "ตั้ง CloudWatch alarm ที่ metric Duration เพื่อส่งสัญญาณให้โค้ดหยุด"
      ],
      "answerIndex": 2,
      "explanation": "**context object** บอกข้อมูลขณะรัน เช่น `getRemainingTimeInMillis()` (Node.js/Java) หรือ `get_remaining_time_in_millis()` (Python) ใช้ตัดสินใจหยุดก่อน timeout · ไม่มี env var ที่เก็บค่า timeout ให้แบบนั้น · `requestContext.timeEpoch` เป็นของ event จาก API Gateway ไม่ใช่ทุก trigger · alarm ไม่ส่งสัญญาณเข้าโค้ดที่กำลังรัน"
    },
    {
      "q": "ทีมต้องการ HTTPS endpoint ให้ฟังก์ชัน Lambda ที่เรียกได้ **เฉพาะ IAM principal ในบัญชี** ซึ่ง sign request ด้วย SigV4 และไม่ต้องการ feature อื่นของ API Gateway เลย ควรทำอย่างไรด้วยค่าใช้จ่ายและงานน้อยที่สุด?",
      "options": [
        "สร้าง Function URL แบบ AuthType NONE แล้วตรวจลายเซ็น SigV4 เองในโค้ด",
        "สร้าง API Gateway REST API พร้อม IAM authorization, stage และ usage plan",
        "วางฟังก์ชันหลัง ALB แล้วใช้ listener rule แบบ authenticate-cognito",
        "สร้าง Function URL แบบ AuthType AWS_IAM และให้ principal มีสิทธิ์เรียก"
      ],
      "answerIndex": 3,
      "explanation": "**Function URL** เป็น HTTPS endpoint ฟรีของ Lambda; **AuthType `AWS_IAM`** บังคับให้ request ต้อง sign ด้วย SigV4 และ principal ต้องมีสิทธิ์ `lambda:InvokeFunctionUrl` (docs ระบุว่า function URL ใหม่ตั้งแต่ ต.ค. 2025 ต้องมี `lambda:InvokeFunction` ด้วย) · AuthType NONE เปิดสาธารณะและต้องตรวจเอง · API Gateway ทำได้แต่เกินความจำเป็นและมีค่าใช้จ่าย · ALB + Cognito ใช้กับผู้ใช้ปลายทางไม่ใช่ IAM principal"
    },
    {
      "q": "ทีม deploy Lambda ด้วย CloudFormation โดยชี้ `Code.S3Bucket` และ `Code.S3Key` ไปที่ไฟล์ .zip พวกเขาอัปโหลดโค้ดใหม่ทับ key เดิมแล้วรัน update stack แต่ฟังก์ชันยังใช้โค้ดเก่า ควรแก้อย่างไร?",
      "options": [
        "เปิด versioning ของ bucket แล้วเปลี่ยน S3ObjectVersion (หรือ S3Key) ทุกครั้งที่ deploy",
        "เพิ่ม DependsOn ระหว่าง function กับ S3 bucket เพื่อบังคับให้ CloudFormation อ่านไฟล์ใหม่",
        "เปลี่ยนไปใช้ Code.ZipFile ที่ชี้ URL ของไฟล์ใน S3 เพื่อให้ดึงไฟล์ล่าสุดทุกครั้ง",
        "ตั้ง UpdateReplacePolicy: Retain บน function เพื่อให้ CloudFormation ดึงไฟล์ล่าสุดจาก S3"
      ],
      "answerIndex": 0,
      "explanation": "CloudFormation **ไม่ตรวจเนื้อหาของ S3 object** ถ้า property ใน template ไม่เปลี่ยน จะไม่ update function ต้องเปลี่ยน **`S3ObjectVersion`** (bucket ต้องเปิด versioning) หรือ `S3Key` · DependsOn กำหนดลำดับสร้าง ไม่ได้ตรวจการเปลี่ยนไฟล์ · `ZipFile` ใช้กับโค้ด inline ไม่ใช่ URL · UpdateReplacePolicy ควบคุมการเก็บ resource เดิมเมื่อถูกแทนที่ ไม่เกี่ยวกับการอ่านโค้ดใหม่"
    },
    {
      "q": "ทีมต้องการ deploy Lambda version ใหม่ผ่าน alias `live` โดยส่ง traffic 10% ไป version ใหม่เป็นเวลา 5 นาทีแล้วค่อยย้ายที่เหลือทั้งหมด และ **rollback อัตโนมัติ** ถ้า CloudWatch alarm ของ error rate ทำงาน ควรใช้อะไร?",
      "options": [
        "CodeDeploy config LambdaLinear10PercentEvery1Minute พร้อม CloudWatch alarm",
        "CodeDeploy config LambdaCanary10Percent5Minutes พร้อม CloudWatch alarm",
        "Weighted alias 10% แล้วใช้ EventBridge Scheduler เปลี่ยนเป็น 100% หลัง 5 นาที",
        "CodeDeploy config LambdaAllAtOnce พร้อม BeforeAllowTraffic hook ตรวจ error"
      ],
      "answerIndex": 1,
      "explanation": "**Canary 10% 5 นาที** = ส่ง 10% ก่อน แล้ว **ย้ายที่เหลือทั้งหมดครั้งเดียว** หลัง 5 นาที และ CodeDeploy **rollback อัตโนมัติ** เมื่อ alarm ทำงาน · **Linear** ค่อย ๆ เพิ่มทีละ 10% ซึ่งไม่ตรงโจทย์ · weighted alias + scheduler ไม่มี rollback อัตโนมัติ · AllAtOnce ส่งทั้งหมดทันที"
    },
    {
      "q": "Client เรียก Lambda แบบ synchronous ผ่าน SDK เพื่อส่ง JSON payload ขนาด 8 MB และได้ error ว่า request ใหญ่เกิน ทีมต้องการให้ระบบรับข้อมูลขนาดนี้ได้โดยเปลี่ยนน้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนเป็น asynchronous invocation เพราะ async รับ payload ได้ใหญ่กว่า",
        "ขอเพิ่ม quota invocation payload ของ Lambda ผ่าน Service Quotas console",
        "ให้ client อัปโหลดข้อมูลไป S3 แล้วส่งแค่ bucket/key ให้ Lambda",
        "บีบอัด payload ด้วย gzip เพราะ Lambda นับขนาดหลังแตกไฟล์ที่ 6 MB"
      ],
      "answerIndex": 2,
      "explanation": "payload **synchronous สูงสุด 6 MB** (request และ response) และ **asynchronous สูงสุด 1 MB** ข้อมูลใหญ่ให้ส่งผ่าน **S3** แล้วส่งแค่ reference · async **เล็กกว่า** sync · payload limit เป็น hard limit · limit นับขนาดที่ส่งจริง บีบอัดช่วยได้ไม่แน่นอนและต้องแก้ทั้งสองฝั่ง"
    },
    {
      "q": "ทีมเปิด Active tracing ให้ Lambda แล้ว แต่ไม่เห็น trace ใน X-Ray console เลย ฟังก์ชันทำงานปกติ สาเหตุที่ **น่าจะเป็นที่สุด** คืออะไร?",
      "options": [
        "ยังไม่ได้ติดตั้ง X-Ray daemon ไว้ใน deployment package ของฟังก์ชัน",
        "ต้องนำฟังก์ชันเข้า VPC ก่อน เพราะ X-Ray daemon ทำงานได้เฉพาะใน VPC",
        "sampling rule ของ Lambda ถูกตั้งไว้ 0% ต้องแก้ให้เป็น 100% ใน console",
        "Execution role ไม่มีสิทธิ์ xray:PutTraceSegments และ PutTelemetryRecords"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อเปิด Active tracing Lambda **รัน daemon ให้เอง** แต่ execution role ต้องมีสิทธิ์เขียน trace (policy **`AWSXRayDaemonWriteAccess`**) · ไม่ต้องติดตั้ง daemon เอง · X-Ray ไม่ต้องอยู่ใน VPC · sampling ของ Lambda **ปรับเองไม่ได้** (1 req/s + 5%)"
    },
    {
      "q": "บัญชีมี account concurrency limit 1,000 ทีมตั้ง Reserved Concurrency ให้ฟังก์ชัน A = 400 และฟังก์ชัน B = 400 ฟังก์ชันอื่นอีก 20 ตัวไม่ได้ตั้งค่า ข้อใดถูกต้อง?",
      "options": [
        "ฟังก์ชันอื่นทั้ง 20 ตัวใช้ร่วมกันได้สูงสุด 200 แม้ A และ B ใช้ไม่เต็ม",
        "ฟังก์ชันอื่นยืม concurrency ส่วนที่ A และ B ไม่ได้ใช้ได้ เพราะ reserved เป็นแค่เพดาน",
        "ฟังก์ชันอื่นแต่ละตัวได้ concurrency สูงสุด 1,000 เพราะ limit นับแยกต่อฟังก์ชัน",
        "ตั้งค่านี้ไม่ได้ เพราะ Reserved Concurrency รวมกันต้องไม่เกินครึ่งของ account limit"
      ],
      "answerIndex": 0,
      "explanation": "**Reserved Concurrency** จองไว้ให้ฟังก์ชันนั้น **เท่านั้น** ฟังก์ชันอื่นแตะไม่ได้แม้ไม่ได้ใช้ จึงเหลือ unreserved **1,000 − 800 = 200** ให้ฟังก์ชันอื่นใช้ร่วมกัน · limit เป็น **ต่อบัญชีต่อ Region** ไม่ใช่ต่อฟังก์ชัน · reserve รวมได้ถึง unreserved ลบ 100 (ต้องเหลืออย่างน้อย 100 ให้ฟังก์ชันอื่น) จึงตั้ง 800 ได้"
    },
    {
      "q": "Lambda ที่ถูกเรียกผ่าน SQS ทำงานนานสุด 2 นาทีต่อ batch ทีมพบว่า message ถูกประมวลผลซ้ำบ่อยแม้ฟังก์ชันสำเร็จ ค่า visibility timeout ของ queue คือ 30 วินาที ควรแก้อย่างไร?",
      "options": [
        "ลด timeout ของฟังก์ชันให้ต่ำกว่า 30 วินาทีเพื่อให้ทันก่อน message กลับมา",
        "ตั้ง visibility timeout ของ queue อย่างน้อย 6 เท่าของ function timeout",
        "เปิด long polling ด้วย WaitTimeSeconds = 20 บน queue เพื่อลด message ซ้ำ",
        "เพิ่ม batch size ของ event source mapping เป็น 10,000 พร้อม batch window"
      ],
      "answerIndex": 1,
      "explanation": "ถ้า **visibility timeout สั้นกว่าเวลาประมวลผล** message จะกลับมาให้เห็นอีกก่อนที่ฟังก์ชันจะลบ จึงถูกประมวลผลซ้ำ AWS แนะนำ **visibility timeout ≥ 6 เท่าของ function timeout** (บวก batch window) · ลด timeout ทำให้งานไม่เสร็จ · long polling ลด empty receive ไม่ได้แก้ปัญหานี้ · batch ใหญ่ขึ้นยิ่งใช้เวลานาน"
    },
    {
      "q": "ทีมต้องการให้ฟังก์ชัน Lambda ที่อ่าน Kinesis Data Stream (มี 4 shard) ประมวลผลเร็วขึ้น เพราะ IteratorAge เพิ่มขึ้นเรื่อย ๆ แต่ต้อง **คงลำดับ record ภายใน partition key เดิม** ควรทำอย่างไรโดยไม่เปลี่ยนจำนวน shard?",
      "options": [
        "เปลี่ยน event source จาก Kinesis เป็น SQS standard queue ที่ scale ได้ดีกว่า",
        "ตั้ง Reserved Concurrency ของฟังก์ชันเป็น 400 เพื่อให้ประมวลผลพร้อมกันมากขึ้น",
        "เพิ่ม ParallelizationFactor ของ event source mapping (สูงสุด 10)",
        "เปิด enhanced fan-out ให้ consumer ของ Lambda และลด batch size เหลือ 1 record"
      ],
      "answerIndex": 2,
      "explanation": "**ParallelizationFactor** ให้ Lambda ประมวลผลได้ถึง **10 batch พร้อมกันต่อ shard** โดย record ของ partition key เดียวกันยังเรียงลำดับ · SQS standard ไม่รับประกันลำดับ · Reserved Concurrency ไม่ช่วยเพราะ ESM ประมวลผล 1 batch ต่อ shard โดยค่าเริ่มต้น · enhanced fan-out เพิ่ม throughput การอ่านแต่ batch size 1 ทำให้ช้าลง"
    },
    {
      "q": "ทีมใช้ X-Ray SDK ที่ตั้งค่าเองภายในฟังก์ชัน Lambda (เปิด Active tracing แล้ว) และต้องการให้ SDK ส่ง segment ไปยัง daemon ที่ Lambda รันให้ โดยไม่ hard-code ที่อยู่ไว้ในโค้ด ควรอ่านที่อยู่ของ daemon จากที่ใด?",
      "options": [
        "Environment variable _X_AMZN_TRACE_ID ที่ Lambda ใช้เก็บ IP ของ daemon",
        "Environment variable AWS_XRAY_CONTEXT_MISSING ที่เก็บ endpoint ของ daemon",
        "ค่า daemon address ที่อยู่ใน context object ซึ่งส่งเข้ามาใน handler",
        "Environment variable AWS_XRAY_DAEMON_ADDRESS (รูปแบบ IP:PORT)"
      ],
      "answerIndex": 3,
      "explanation": "Lambda ตั้ง **`AWS_XRAY_DAEMON_ADDRESS`** (IP:PORT ของ daemon) ให้อัตโนมัติ · **`_X_AMZN_TRACE_ID`** คือ tracing header (เปลี่ยนทุก invocation) · **`AWS_XRAY_CONTEXT_MISSING`** กำหนดพฤติกรรมเมื่อไม่มี context (ค่า `LOG_ERROR`) · context object ไม่มี daemon address"
    },
    {
      "q": "Lambda 2 ฟังก์ชันอยู่บัญชีและ Region เดียวกัน: ฟังก์ชัน A (เรียกจาก ALB) มี traffic พุ่งจนใช้ concurrency เกือบเต็ม แล้วฟังก์ชัน B (เรียกจาก API Gateway) ที่สำคัญเริ่มถูก throttle ควรแก้อย่างไรให้ B ไม่ได้รับผลกระทบ?",
      "options": [
        "ตั้ง Reserved Concurrency ให้ B และใช้ Reserved Concurrency จำกัดเพดานของ A",
        "ตั้ง Provisioned Concurrency ให้ฟังก์ชัน A เพื่อลดเวลาที่ A ใช้ต่อ request",
        "เปิด throttling ที่ API Gateway stage ของ B เพื่อจำกัด request ที่เข้ามา",
        "เพิ่ม memory ของฟังก์ชัน A เพื่อให้ประมวลผลเสร็จเร็วขึ้นและใช้ concurrency น้อยลง"
      ],
      "answerIndex": 0,
      "explanation": "concurrency limit ใช้ร่วมกัน **ทั้งบัญชีต่อ Region** ฟังก์ชันหนึ่งจึงกินโควต้าจนอีกฟังก์ชันถูก throttle ได้ **Reserved Concurrency** รับประกันโควต้าให้ B และใช้จำกัดเพดานของ A · Provisioned Concurrency ของ A ไม่ได้ลดการใช้ concurrency · throttling ของ API Gateway จำกัด B เองไม่ได้ช่วย · เพิ่ม memory อาจลดเวลารันแต่ไม่รับประกันโควต้าให้ B เมื่อ traffic ของ A พุ่ง"
    },
    {
      "q": "ฟังก์ชัน Lambda เขียนข้อมูลชั่วคราวขนาด 3 GB ลง `/tmp` ระหว่างประมวลผลวิดีโอ และล้มเหลวเพราะพื้นที่ไม่พอ ทีมต้องการแก้โดย **ไม่เพิ่มบริการอื่น** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม memory ของฟังก์ชันเป็น 10,240 MB เพราะขนาด /tmp ขยายตาม memory",
        "ปรับ ephemeral storage (/tmp) ของฟังก์ชันให้มากกว่า 3 GB",
        "mount Amazon EFS เข้าฟังก์ชันแล้วเปลี่ยนให้เขียนไฟล์ชั่วคราวลง EFS แทน",
        "สร้าง Lambda Layer ขนาด 3 GB แล้ววางไฟล์ชั่วคราวไว้ที่ /opt ของฟังก์ชัน"
      ],
      "answerIndex": 1,
      "explanation": "**Ephemeral storage (/tmp)** ตั้งได้ **512–10,240 MB** แยกจาก memory · memory **ไม่ได้** เพิ่ม /tmp · EFS ใช้ได้แต่ **เพิ่มบริการ** และต้องเข้า VPC ขัดกับโจทย์ · Layer เป็นโค้ด/library แบบอ่านอย่างเดียว (รวมไม่เกิน 250 MB) ไม่ใช่พื้นที่เขียนไฟล์ชั่วคราว"
    },
    {
      "q": "ทีมต้องการเก็บ log ของ Lambda ไว้ใน CloudWatch Logs แต่หลังสร้างฟังก์ชันด้วย IAM role ที่สร้างเอง ไม่มี log group ใดถูกสร้างเลย ทั้งที่ฟังก์ชันรันสำเร็จ สาเหตุคืออะไร?",
      "options": [
        "ต้องเปิด CloudWatch Logs integration ใน monitoring configuration ของฟังก์ชันก่อน",
        "ฟังก์ชันต้องอยู่ใน VPC ที่มี interface endpoint ของ CloudWatch Logs ก่อนส่ง log",
        "Execution role ไม่มีสิทธิ์เขียน log ไป CloudWatch Logs (CreateLogStream, PutLogEvents)",
        "ต้องตั้ง LoggingConfig ของฟังก์ชันเป็นรูปแบบ JSON ก่อนจึงจะส่ง log"
      ],
      "answerIndex": 2,
      "explanation": "Lambda ส่ง log ไป CloudWatch Logs **อัตโนมัติ** แต่ execution role ต้องมีสิทธิ์สร้าง log group/stream และเขียน log (managed policy **`AWSLambdaBasicExecutionRole`**) ไม่มีสิทธิ์จึงไม่เกิด log group · ไม่มีสวิตช์ integration แยก · ฟังก์ชันนอก VPC ส่ง log ได้ปกติ · รูปแบบ log (text/JSON) ไม่เกี่ยวกับการส่ง log"
    }
  ],
  "examQuestions": [
    {
      "q": "A media company runs a Lambda function (Python 3.12, 512 MB memory) that is triggered by S3 to resize and watermark high-resolution images. Each image takes about 40 seconds to process. The Duration in the logs is almost entirely in-code computation with no I/O waiting, and Max Memory Used is about 180 MB. The team does not want to change the code or add new services. Which change will reduce the processing time per image with the **simplest configuration change**?",
      "options": [
        "Increase ephemeral storage (/tmp) from 512 MB to 10,240 MB",
        "Configure Provisioned Concurrency on the alias that the function uses",
        "Increase the function's memory to several thousand MB",
        "Increase the function timeout from 60 seconds to 300 seconds"
      ],
      "answerIndex": 2,
      "explanation": "Lambda allocates CPU **in proportion to memory** (about 1 vCPU at 1,769 MB), so CPU-bound work runs faster when memory is increased even though the function actually uses only 180 MB · Ephemeral storage is disk space and does not add CPU · Provisioned Concurrency reduces only cold starts, which are not the cause of the 40 seconds spent in the code · A longer timeout only prevents the function from being cut off, and each image still takes the same time"
    },
    {
      "q": "An insurance company's document upload system uses S3 event notifications to invoke a Lambda function that processes PDF files. When the code encounters a corrupt file, it throws an exception on every retry attempt. The team wants to keep **both the original event and the response payload/functionError of the failed invocation** in a queue so the support team can investigate. They do not want to change the function code and want the simplest configuration. What should they do?",
      "options": [
        "Configure a Dead Letter Queue (SQS) in the Lambda function's settings and have the support team read from that queue directly",
        "Configure a dead-letter queue on an SQS queue that receives the S3 events and set a redrive policy on that queue",
        "Configure a CloudWatch Logs subscription filter that sends error logs to an SQS queue",
        "Configure an on-failure destination in the function's asynchronous invocation settings that points to an SQS queue"
      ],
      "answerIndex": 3,
      "explanation": "The **on-failure destination** of an async invocation sends an invocation record that contains the original event **together with** the error/response information to SQS/SNS/Lambda/EventBridge/S3, with no code changes · The function's DLQ stores the original event with only short ErrorCode/ErrorMessage attributes, without the response payload or full invocation details · A DLQ on a queue works only when a queue sits in front of the function, but here S3 invokes Lambda directly, so there is no queue to attach a redrive policy to and the architecture would have to change · A subscription filter captures only log lines, so the event would have to be reassembled manually"
    },
    {
      "q": "An online food-ordering application uses an SQS standard queue to deliver orders to a Lambda function through an event source mapping. Some orders are malformed and cause the function to throw an error every time. These messages return to the queue and are retried repeatedly until CloudWatch accumulates a large number of errors. The team wants messages that have been received and failed 5 times to be moved to a separate queue for later inspection, without changing the code. Where should they configure this?",
      "options": [
        "Configure a redrive policy with maxReceiveCount = 5 on the source queue that points to a dead-letter queue",
        "Configure a Dead Letter Queue in the Lambda function's settings that points to a new SQS queue",
        "Configure an on-failure destination in the function's async invocation config that points to a new SQS queue",
        "Set MaximumRetryAttempts = 5 on the queue's event source mapping so that every failed batch stops being retried after that many attempts"
      ],
      "answerIndex": 0,
      "explanation": "When **SQS is the event source**, moving failed messages must be configured **on the queue itself** (redrive policy + `maxReceiveCount` pointing to a DLQ), because Lambda polls the queue · The function-level DLQ and destinations apply only to **async invocation** and have no effect on an SQS event source mapping · `MaximumRetryAttempts` is a parameter of stream-based event source mappings (Kinesis/DynamoDB) and is not supported for SQS"
    },
    {
      "q": "A logistics company has a REST API on Lambda written in Java 17 with Spring. Cold starts take 6-8 seconds, so users who arrive during low-traffic periods often hit client timeouts. Daily traffic is uneven, with quiet periods lasting several hours. The function does not use EFS and uses the default /tmp size. The team wants to reduce cold starts as much as possible with the **LEAST additional cost**. What should they do?",
      "options": [
        "Configure Provisioned Concurrency equal to the daily peak, 24 hours a day",
        "Enable SnapStart and invoke the function through a published version or alias",
        "Increase the function's memory to 10,240 MB so the init phase gets more CPU",
        "Create an EventBridge rule that invokes the function every 5 minutes to keep the environment warm"
      ],
      "answerIndex": 1,
      "explanation": "**SnapStart** takes a snapshot of the environment after initialization when a version is published and resumes from that snapshot, which greatly reduces Java cold starts, and for Java there is no additional charge · Provisioned Concurrency reduces cold starts but is **billed continuously** for the configured amount at all times · More memory speeds up init somewhat but does not fix Spring's long load time, and the price per ms is higher · Pinging keeps only one environment warm and does not help when many environments scale out at once"
    },
    {
      "q": "A platform team has a Java Lambda function configured as follows: it is invoked through `$LATEST` directly, has Provisioned Concurrency of 10, mounts Amazon EFS to read lookup files, and has 2 GB of ephemeral storage. The team wants to enable SnapStart for this function and wants to change **only what is necessary**. Which set of changes is correct?",
      "options": [
        "Remove only EFS and invoke through a published version so that SnapStart works normally",
        "Remove Provisioned Concurrency and EFS and invoke through a published version",
        "Remove Provisioned Concurrency and EFS, reduce /tmp to 512 MB, and invoke through a published version",
        "Remove Provisioned Concurrency and invoke through an alias that points to a published version"
      ],
      "answerIndex": 2,
      "explanation": "SnapStart **does not support** Provisioned Concurrency, Amazon EFS, or ephemeral storage **larger than 512 MB**, and it works only with a **published version or an alias that points to a version** (not `$LATEST`), so all 4 changes are required · The option that removes only EFS still leaves Provisioned Concurrency and 2 GB of /tmp · The option that removes Provisioned Concurrency and EFS but keeps 2 GB of /tmp still cannot enable SnapStart · The option that removes only Provisioned Concurrency is still blocked by EFS and 2 GB of /tmp"
    },
    {
      "q": "A fintech developer builds a .zip deployment package for a Node.js function that includes its dependencies. The package is 120 MB (about 210 MB unzipped). Uploading it through the Lambda console fails. The team wants to continue deploying **in the existing .zip format** without removing any dependencies. What should they do?",
      "options": [
        "Split the dependencies into 3 equally sized Lambda layers and upload the code through the console",
        "Request an increase to the deployment package quota through Service Quotas before uploading through the console",
        "Compress the file to under 50 MB using an algorithm with higher compression than standard zip",
        "Upload the .zip file to S3 and specify the bucket and key when creating or updating the function"
      ],
      "answerIndex": 3,
      "explanation": "Direct upload through the API/console is limited to **50 MB (zipped)**, but uploading through **S3** is allowed as long as the unzipped size (including layers) does not exceed **250 MB**, and 210 MB qualifies · Splitting into layers does not help because layers count toward the same 250 MB, and a code package uploaded through the console must still be 50 MB or less · The package size is a hard limit that cannot be raised through Service Quotas · The zip format that Lambda supports must be used, and the unzipped size would remain the same"
    },
    {
      "q": "A hotel-booking system's Lambda function must query an Amazon RDS database in a private subnet and also call a third-party payment API on the internet. The team placed the function in the same VPC as RDS, selecting a subnet whose route table has `0.0.0.0/0` to an Internet Gateway and with auto-assign public IPv4 enabled. The function can connect to RDS, but calls to the external API time out. How should they fix this **securely without changing access to RDS**?",
      "options": [
        "Move the function to a private subnet with a `0.0.0.0/0` route to a NAT Gateway in a public subnet",
        "Assign an Elastic IP to the function's ENI in the existing subnet and open the security group outbound rules",
        "Add an outbound rule to 0.0.0.0/0 on port 443 in the function's security group and keep the existing subnet",
        "Create a gateway VPC endpoint for the third-party provider's payment API"
      ],
      "answerIndex": 0,
      "explanation": "A Lambda ENI in a VPC **does not receive a public IP** even in a public subnet, and you cannot assign an Elastic IP to it yourself, so internet access must go through a **NAT Gateway** from a private subnet · An Elastic IP cannot be attached to a Lambda ENI · Security group outbound rules are not the problem, because the route still has no usable path out · VPC endpoints are for AWS services/PrivateLink, not arbitrary third-party APIs"
    },
    {
      "q": "An e-commerce company's AWS account has 25 Lambda functions in a single Region. The `report-batch` function runs overnight and sometimes scales so high that it consumes the account's shared concurrency quota, causing the `checkout-api` payment function to be throttled. The team needs to **guarantee that `checkout-api` always has at least 300 concurrent executions available** at no additional cost. What should they do?",
      "options": [
        "Set Provisioned Concurrency to 300 on the alias that checkout-api uses",
        "Set Reserved Concurrency to 300 on the checkout-api function",
        "Request an increase of the Region's account concurrency limit from 1,000 to 3,000",
        "Set maximum concurrency to 100 on the report-batch event source mapping"
      ],
      "answerIndex": 1,
      "explanation": "**Reserved Concurrency** sets aside part of the account quota for that function exclusively, so other functions cannot take it, and it has **no charge** · Provisioned Concurrency also guarantees capacity but is **billed continuously** and is meant to reduce cold starts · Raising the account limit does not guarantee a share for checkout-api, because report-batch can still consume the entire new quota · Maximum concurrency on an event source mapping limits only the configured SQS source, and report-batch may also be invoked by other triggers, so it does not guarantee capacity for checkout-api"
    },
    {
      "q": "A concert ticketing platform uses an API on Lambda (Python). Sales open every day at 10:00, and traffic spikes 50 times within a few seconds. During the first minute, the earliest requests are very slow because of cold starts, while traffic is very low the rest of the day. The team wants consistent latency at sales open and wants to **pay for readiness only when it is needed**. What should they do?",
      "options": [
        "Configure Reserved Concurrency equal to the expected peak and keep it all day so that ready environments are available at all times",
        "Configure Provisioned Concurrency equal to the expected peak and keep it all day",
        "Configure Provisioned Concurrency on an alias and use Application Auto Scaling scheduled scaling to increase it before 10:00 and decrease it afterward",
        "Double the function's memory by using EventBridge Scheduler to call the Lambda API before 10:00"
      ],
      "answerIndex": 2,
      "explanation": "**Provisioned Concurrency** prepares initialized environments in advance (no cold start), and Application Auto Scaling **scheduled scaling** raises and lowers it on a schedule, so you pay only for the periods you need · Reserved Concurrency reserves quota but **does not pre-warm environments**, so cold starts still occur · Keeping Provisioned Concurrency on all day solves cold starts but costs more than necessary · Increasing memory does not eliminate the cold start of the first requests"
    },
    {
      "q": "A telecom company's notification app team invokes a Lambda function through the alias `prod`. They want to release a new version by first sending 10% of traffic to it and then increasing the share manually after reviewing CloudWatch metrics. The team has no deployment pipeline and does not want automatic rollback. Which approach requires the **LEAST configuration**?",
      "options": [
        "Configure the routing configuration of alias prod to point to `$LATEST` and send 10% to the new version, then adjust the share based on observed results",
        "Create a new alias named canary that points to the new version and have about 10% of clients invoke that alias themselves",
        "Create a CodeDeploy application with the LambdaCanary10Percent5Minutes deployment configuration",
        "Configure the routing configuration of alias prod to point mainly to the existing version and send 10% to the new version"
      ],
      "answerIndex": 3,
      "explanation": "A **weighted alias** (routing configuration) splits traffic between **2 published versions** within a single alias, and you can adjust the weight manually as needed · An alias with routing **cannot point to `$LATEST`**; it must be a published version · Letting clients choose an alias is not server-side traffic splitting and requires client changes · CodeDeploy can do canary deployments but requires additional application/deployment group setup, and the requirement does not call for automatic traffic shifting"
    },
    {
      "q": "A team builds an OCR system with a Lambda function that must read files from an S3 bucket and write results to the DynamoDB table `ocr-results`. S3 must also invoke the function when a new file arrives in the same bucket. The security team requires **least privilege** and prohibits full-access managed policies. Which permission configuration is correct?",
      "options": [
        "Execution role: s3:GetObject on the bucket and dynamodb:PutItem on the table · Resource-based policy: allow s3.amazonaws.com to call lambda:InvokeFunction from that bucket's ARN",
        "Execution role: s3:GetObject, dynamodb:PutItem, and lambda:InvokeFunction · Resource-based policy: not required",
        "Execution role: s3:GetObject and dynamodb:PutItem · Resource-based policy: not required, because S3 uses the function's execution role when triggering",
        "Execution role: s3:GetObject and dynamodb:PutItem · S3 bucket policy: allow lambda.amazonaws.com to call s3:GetObject"
      ],
      "answerIndex": 0,
      "explanation": "The **execution role** defines what the function *can do* (read S3, write DynamoDB), while the **function's resource-based policy** defines *who can invoke the function*, so S3 needs `lambda:InvokeFunction` (scoped with the bucket's `SourceArn`) · Adding lambda:InvokeFunction to the execution role does not grant S3 any permission because that role belongs to the function · S3 does not use the function's execution role, so a resource policy is required · A bucket policy covers the file-read side, not S3's permission to invoke the function, and it is unnecessary when the execution role already has the permission"
    },
    {
      "q": "A factory IoT system sends data into a Kinesis data stream (4 shards), and Lambda reads from it with a batch size of 100. One day, a single malformed record caused the function to throw an error, the entire batch was retried repeatedly, the shard stopped making progress for several hours, and IteratorAge spiked. The team wants the system to **isolate the bad record automatically**, continue processing the good records, and keep information about the discarded batch for investigation. Which settings should they configure on the event source mapping?",
      "options": [
        "Increase the Kinesis stream retention to 7 days and increase ParallelizationFactor to 10",
        "Enable BisectBatchOnFunctionError, limit MaximumRetryAttempts, and configure an on-failure destination",
        "Reduce the batch size to 1 and configure an on-failure destination to SQS without limiting retries, to avoid reprocessing messages that already succeeded",
        "Configure a DLQ in the Lambda function configuration and set MaximumRecordAgeInSeconds to -1"
      ],
      "answerIndex": 1,
      "explanation": "**BisectBatchOnFunctionError** repeatedly splits the batch in half until the bad record is isolated, **MaximumRetryAttempts / MaximumRecordAgeInSeconds** limit retries so the shard is not blocked for long, and the **on-failure destination** stores metadata about the discarded batch · Retention and ParallelizationFactor do not fix a bad record that makes the batch fail repeatedly · A batch size of 1 reduces throughput and, without limiting retries, the shard still gets stuck on the bad record · The function's DLQ applies to async invocation, not streams, and MaximumRecordAgeInSeconds = -1 means unlimited retries, which makes the shard blockage worse"
    },
    {
      "q": "A company's security team discovers that the Lambda function `legacy-export`, which is invoked by S3 events, an SQS event source mapping, and API Gateway, may have a vulnerability that is being actively exploited. They need to **stop the function from running immediately** while keeping the code, configuration, and all triggers intact for investigation, without changing the code and in a way that is easy to restore afterward. What should they do?",
      "options": [
        "Remove the function's resource-based policy entirely so that the function can no longer be invoked",
        "Delete the function's execution role so that it cannot call any AWS service",
        "Set the function's Reserved Concurrency to 0 to throttle all invocations",
        "Reduce the function timeout to 1 second and reduce memory to 128 MB"
      ],
      "answerIndex": 2,
      "explanation": "**Reserved Concurrency = 0** throttles every invocation immediately regardless of the trigger, without touching the code, configuration, or triggers, and can be reversed by setting the value back · Removing the resource-based policy blocks only triggers that depend on that policy (such as S3), but the SQS event source mapping uses the execution role's permissions and can still invoke the function · Deleting the execution role leaves the function invocable and still running code, it just cannot call AWS, and it risks destroying configuration evidence · A 1-second timeout still lets the attacker's code run"
    },
    {
      "q": "An online banking application uses API Gateway to invoke a Lambda function that connects directly to Amazon RDS for MySQL and opens a new connection on every invocation. At peak, the function scales to about 800 concurrent executions and RDS begins returning `Too many connections`. The team wants to fix this with the **LEAST code changes** and must still support this 800 concurrency. What should they do?",
      "options": [
        "Set the function's Reserved Concurrency below the RDS max_connections to limit the number of simultaneously open connections",
        "Increase the RDS instance class to raise max_connections",
        "Move the connection-creation code outside the handler so that it is reused across invocations",
        "Create an Amazon RDS Proxy and change the function to connect through the proxy endpoint"
      ],
      "answerIndex": 3,
      "explanation": "**RDS Proxy** provides connection pooling and multiplexing so many invocations share connections, which fixes connection exhaustion by changing only the endpoint · Limiting Reserved Concurrency would throttle some requests, which conflicts with supporting 800 concurrency · A larger instance class only delays the problem and costs more · Moving the connection outside the handler allows reuse only within a single environment, but 800 environments would still open 800 connections at once, and it requires code changes"
    },
    {
      "q": "A data team designs a Lambda batch job that must run continuously for about 25 minutes, use 8 GB of memory, and write about 6 GB of temporary files to /tmp before processing. The team relies on old training material and is unsure about quotas. They want to confirm that Lambda currently supports this workload without switching to another service. Which option states the maximum values of timeout, memory, and ephemeral storage correctly?",
      "options": [
        "Timeout 1,800 seconds, memory 10,240 MB, ephemeral storage 10,240 MB",
        "Timeout 900 seconds, memory 10,240 MB, ephemeral storage 10,240 MB",
        "Timeout 1,800 seconds, memory 10,240 MB, ephemeral storage 512 MB",
        "Timeout 1,800 seconds, memory 3,008 MB, ephemeral storage 10,240 MB"
      ],
      "answerIndex": 0,
      "explanation": "The current maximum timeout is **1,800 seconds (30 minutes)** (previously 900 seconds, which older exam material may still cite), memory is **128-10,240 MB**, and ephemeral storage `/tmp` is **512-10,240 MB**, so the 25-minute / 8 GB / 6 GB workload is supported · The set with 900 seconds is the old value and cannot support a 25-minute job · /tmp of 512 MB is the default, not the maximum, and cannot hold 6 GB · Memory of 3,008 MB was the historical maximum before it was raised to 10,240 MB"
    },
    {
      "q": "A company has 10 Lambda functions (.zip, Python 3.12) that use the same internal shared library of 30 MB. Currently each function bundles this library in its own package, which makes packages large and requires redeploying every function whenever the library changes. The team wants to **reduce the package size of each function** and be able to update the library in one place and then choose to adopt it, without moving to a VPC. What should they do?",
      "options": [
        "Store the library on Amazon EFS and mount it in every function",
        "Package the library as a Lambda layer and attach that layer version to every function",
        "Store the library in S3 and have each function download it to /tmp during initialization at startup",
        "Convert every function to a container image that uses a shared base image"
      ],
      "answerIndex": 1,
      "explanation": "**Layers** separate dependencies from the function package (up to **5 layers** can be attached, with a total unzipped size of no more than 250 MB), and you choose which layer version to use · EFS requires the function to be in a VPC, which conflicts with the requirement and adds complexity · Downloading to /tmp on every cold start is slow and requires extra code · Container images change the entire deployment model, and Lambda layers cannot be used with container images"
    },
    {
      "q": "A retailer's notification system uses an Amazon SNS topic to invoke a Lambda function asynchronously. During a promotion, so many events arrive that the function uses all of its concurrency and some invocations are throttled (429). The team is worried that events will be lost, and no DLQ or destination is configured. Which statement correctly describes what Lambda does with throttled events?",
      "options": [
        "Lambda retries the throttled event 2 times, 1 minute and 2 minutes apart, and then discards it",
        "Lambda returns 429 to SNS, which retries according to the topic's delivery policy, and the event may be lost when the retries are exhausted",
        "Lambda holds the event in an internal queue and retries on its own for up to 6 hours before discarding it",
        "Lambda discards throttled events immediately because no DLQ or destination is configured"
      ],
      "answerIndex": 2,
      "explanation": "For **async invocation**, Lambda owns an internal queue. When it encounters **throttling (429) or 5xx errors**, it keeps retrying with exponentially increasing intervals (up to 5 minutes) for up to **6 hours** (adjustable with `MaximumEventAgeInSeconds`) · The 2 retries at 1 and 2 minutes apply to **function errors**, not throttling · SNS has already received a success response because Lambda accepted the event into its internal queue, and Lambda does not return 429 to SNS · The absence of a DLQ matters only after retries are exhausted and does not cause immediate discarding"
    },
    {
      "q": "An insurance company's ML team has several Lambda functions that must read the same 4 GB ML model file. The file is updated once a week. All functions must see the latest version of the file at the same time, immediately, without downloading the file on every cold start. The functions are already in a VPC. Where should the file be stored?",
      "options": [
        "Put the model in a Lambda layer, then update the layer version and attach it to every function each week",
        "Store the model in S3 and have every function download it during init to /tmp expanded to 10,240 MB",
        "Compress the model and include it in the container image of every function, rebuilt each week",
        "Store the model on Amazon EFS and mount it in every function through an EFS access point"
      ],
      "answerIndex": 3,
      "explanation": "**Amazon EFS** is a shared file system that many functions can mount simultaneously. Updating the file in one place makes it visible to all functions immediately, with no download on cold start (the function must be in a VPC and use an access point) · Layers allow a total unzipped size of no more than **250 MB**, so 4 GB does not fit, and every function would need its layer version updated · /tmp must be downloaded again on each cold start and is not shared across functions · Container images can hold up to 10 GB, but every function must be rebuilt and redeployed whenever the model changes, which does not meet the requirement for all functions to see the new file immediately"
    },
    {
      "q": "An online news company uses Amazon CloudFront to distribute its website to readers worldwide. The security team wants to add response headers such as `Strict-Transport-Security` and `X-Content-Type-Options` to **every response** sent to users. All of the logic is adding fixed header values, requires no calls to external services, and must run at edge locations with the lowest latency and **LOWEST cost**. What should they use?",
      "options": [
        "CloudFront Functions on the viewer response event",
        "Lambda@Edge on the viewer response event",
        "Lambda@Edge on the origin response event",
        "CloudFront Functions on the viewer request event"
      ],
      "answerIndex": 0,
      "explanation": "Simple header modification on every response sent to users is the use case for **CloudFront Functions** on the **viewer response** event (sub-millisecond startup, lowest price, runs at edge locations) · Lambda@Edge on viewer response can do this too but is slower and more expensive, which conflicts with the cost constraint · Lambda@Edge on origin response runs before the response is cached at the edge, so it affects only responses from the origin and does not always cover responses served from cache, and it costs more · The viewer request event runs before a response exists, so it cannot add response headers"
    },
    {
      "q": "A data science team must deploy a Lambda function that depends on several ML libraries totaling about 3 GB after installation and requires OS packages that are not in the managed runtime (installed with `yum`). The team does not want to split the code into multiple functions or move to another compute service, and must continue to deploy through Lambda. Which packaging format should they use?",
      "options": [
        "Upload a .zip file to S3, because uploading through S3 supports packages up to 10 GB",
        "Package the function as a container image and store it in Amazon ECR",
        "Split the dependencies into 5 equally sized Lambda layers (about 600 MB each)",
        "Install the libraries into /tmp expanded to 10,240 MB during init on every cold start"
      ],
      "answerIndex": 1,
      "explanation": "A **container image** supports sizes up to **10 GB** (uncompressed, across all image layers) and OS packages can be installed in the Dockerfile, which a .zip cannot do · A .zip uploaded through S3 is still capped at **250 MB unzipped** · All layers count toward the same 250 MB limit, so even 5 layers cannot hold 3 GB · Installing into /tmp on every cold start is very slow and does not provide permanently installed OS packages"
    },
    {
      "q": "A Lambda function that processes orders is invoked asynchronously by Amazon SNS. The team wants the **result of successful invocations** to be sent to an Amazon EventBridge event bus for the analytics system to consume, and the **result of invocations that fail after retries are exhausted** to be sent to an SQS queue for investigation, without changing the function code. How should they configure this?",
      "options": [
        "Configure a DLQ to SQS and an on-failure destination to EventBridge, then filter successful results with a rule",
        "Configure an on-failure destination to SQS and use an EventBridge rule on CloudWatch Logs to capture successful logs",
        "Configure an on-success destination to EventBridge and an on-failure destination to SQS in the async invocation config",
        "Configure two DLQs, one to EventBridge for successes and one to SQS for failures, specifying the destination queue and bus"
      ],
      "answerIndex": 2,
      "explanation": "**Destinations** for async invocation support separate **on-success and on-failure** targets, sending to SQS/SNS/Lambda/EventBridge (and S3 for on-failure) with no code changes · A DLQ handles only failures and can target only SQS/SNS, so it cannot receive successful results · An on-failure destination never receives results of successful invocations, so filtering with a rule has no data to filter · Capturing successes from logs is an indirect approach and does not deliver the original event"
    },
    {
      "q": "A SaaS company's Lambda function stores a third-party API key in an environment variable. The security team wants **each team to control who can decrypt this value**, with decryption audited in CloudTrail, and the value stored in the configuration must **always be ciphertext, so that even someone with `kms:Decrypt` permission cannot see the plaintext in the console or in `GetFunctionConfiguration`**. The team does not want to move to another secret-storage service yet. What should they do?",
      "options": [
        "Use the default environment variable encryption with the AWS managed key that Lambda manages, with no additional configuration",
        "Store the value as base64 in the environment variable and restrict the lambda:GetFunctionConfiguration permission",
        "Encrypt the value with a customer managed KMS key at rest only, by selecting the key in Lambda, with no code changes",
        "Encrypt the value with a customer managed KMS key using the encryption helpers in the console, and have the code call KMS decrypt"
      ],
      "answerIndex": 3,
      "explanation": "A **customer managed KMS key + encryption helpers** encrypts the value on the client side before it is stored, so the value in the configuration is always ciphertext. Even someone with `kms:Decrypt` sees only ciphertext, and every decrypt is logged in CloudTrail, but the code must call decrypt itself · Default encryption with an AWS managed key is handled by Lambda, which decrypts when displaying the value, so anyone who can view the configuration sees plaintext, and you cannot control the key policy · Base64 is not encryption · At-rest encryption with a customer managed key still lets Lambda decrypt for display, so those with `kms:Decrypt` see plaintext, whereas a value encrypted client-side with the encryption helper stays ciphertext and must be decrypted in code (Secrets Manager or Parameter Store is also a good alternative)"
    },
    {
      "q": "A delivery company's mobile app calls API Gateway (REST API, Lambda proxy integration), which invokes a Lambda function synchronously. During a flash sale, the function uses all of its concurrency and is throttled, and some users receive errors. The team needs to understand how throttled requests are handled in order to design the client side. Which statement is correct and describes the appropriate way to handle it?",
      "options": [
        "The request is rejected immediately and the client receives an error, so the client should retry with exponential backoff",
        "Lambda holds the request in an internal queue and processes it when concurrency becomes available, so no action is needed",
        "API Gateway automatically retries the Lambda invocation 2 times, 1 and 2 minutes apart, before returning an error",
        "Throttled requests are sent to the function's DLQ so they can be processed later"
      ],
      "answerIndex": 0,
      "explanation": "**Synchronous invocation** has no internal queue. When throttled, the caller immediately gets an error (429 `TooManyRequestsException`), so the caller must **retry with exponential backoff** itself · Queuing and retries for up to 6 hours are behaviors of **async** invocation · The 2 retries at 1 and 2 minutes belong to async invocation on function errors, and API Gateway does not retry Lambda for you · DLQs apply only to async invocation and do not accept sync requests"
    },
    {
      "q": "An online store's order-processing system uses an SQS standard queue to deliver messages to Lambda through an event source mapping (batch size 10). When one message in a batch fails, the entire batch is returned to the queue, so the other 9 messages that already succeeded are processed again and create duplicate records in the database. The team wants **only the failed messages** to return to the queue while keeping a batch size of 10. What should they do?",
      "options": [
        "Reduce the event source mapping batch size to 1 so that each batch contains a single message",
        "Enable ReportBatchItemFailures on the event source mapping and have the function return batchItemFailures for the failed messages",
        "Configure a dead-letter queue on the source queue with maxReceiveCount = 1 to isolate failed messages",
        "Change the source queue to a FIFO queue and also enable content-based deduplication"
      ],
      "answerIndex": 1,
      "explanation": "A **partial batch response** (`ReportBatchItemFailures` + returning `batchItemFailures` with `itemIdentifier`) returns only the specified messages to the queue, and the successful ones are deleted · A batch size of 1 would work but conflicts with the requirement to keep a batch size of 10 and greatly increases the number of invocations · A DLQ with maxReceiveCount = 1 moves failed messages out of the queue permanently instead of retrying them, and the other successful messages are still retried with the whole batch in that round · FIFO + deduplication reduces duplicates at publish time but does not change batch failure behavior"
    },
    {
      "q": "A development team enabled ReportBatchItemFailures on a DynamoDB Streams event source mapping so that Lambda retries only the records that fail. However, in the code, when the function encounters a record it cannot process, it throws an exception out of the handler instead of returning a response containing `batchItemFailures`. How will Lambda handle that batch?",
      "options": [
        "It retries only the record that caused the exception, because ReportBatchItemFailures is enabled as configured",
        "It skips the failed record and immediately advances the checkpoint to the next record",
        "It treats the entire batch as failed and retries the entire batch according to the event source mapping's retry settings",
        "It sends the failed record to the on-failure destination immediately without retrying"
      ],
      "answerIndex": 2,
      "explanation": "A partial batch response works only when the function **returns** a value containing `batchItemFailures`. With an **unhandled exception**, Lambda treats the **entire batch as failed** and retries the whole batch according to the stream's settings · There is no mechanism to identify which record failed from an exception alone · Lambda does not skip records on its own, because that would cause data loss · The on-failure destination is used when retries are exhausted or the record age exceeds the configured limit, not as soon as an exception occurs"
    },
    {
      "q": "An advertising company's Lambda function is invoked thousands of times per minute. Every invocation creates a new database client and downloads a 2 MB config file from S3 to transform before use, which raises average Duration and S3 request costs. The config changes infrequently. The team wants to reduce latency and cost **without adding new services or new monthly costs**. What should they do?",
      "options": [
        "Configure Provisioned Concurrency so every environment loads the config in advance",
        "Move the 2 MB config content into the function's environment variables",
        "Increase the function's memory to 3,008 MB so the config downloads and transforms faster",
        "Move client creation and config loading outside the handler so they are reused across invocations"
      ],
      "answerIndex": 3,
      "explanation": "Code **outside the handler** (init phase) runs once per execution environment and is **reused** by every subsequent invocation, which reduces both latency and the number of S3 requests at no extra cost · Provisioned Concurrency adds cost and does not change the fact that code inside the handler still downloads on every invocation · Environment variables are limited to **4 KB** in total, so 2 MB does not fit · More memory speeds things up somewhat but still reloads every time and costs more per ms"
    },
    {
      "q": "An insurance company's legacy web application sits behind an Application Load Balancer that has a Lambda target group. When a user requests `GET /items?id=1&id=2&id=3`, the function receives only one value for the `id` query parameter, which is `3`. The team wants the function to receive **all values of `id` as an array** while continuing to use the existing ALB. What should they do?",
      "options": [
        "Enable multi-value headers on the target group and read multiValueQueryStringParameters",
        "Enable stickiness on the target group so ALB sends repeated requests to the same Lambda function",
        "Configure the ALB listener rule to forward the entire query string through the X-Forwarded-For header",
        "Enable Lambda proxy integration with payload format version 2.0 on the target group"
      ],
      "answerIndex": 0,
      "explanation": "If **multi-value headers are not enabled** on the target group, ALB sends only the **last** value of a repeated key. When enabled, the event includes `multiValueQueryStringParameters` and `multiValueHeaders` as arrays · Stickiness binds a session to a target and is unrelated to parameters · `X-Forwarded-For` holds the client's IP, not the query string · Payload format version 2.0 belongs to API Gateway HTTP APIs and is not an ALB option"
    },
    {
      "q": "A logistics company's Lambda function reads a data file in chunks in a loop and writes the results to DynamoDB. With large files, the function sometimes approaches its 5-minute timeout and is cut off midway, so progress is not saved. The team wants the code to **check the remaining time while running** and stop safely by saving a checkpoint before time runs out, without adding any new service. What should they use?",
      "options": [
        "Read the environment variable `AWS_LAMBDA_FUNCTION_TIMEOUT` and track the time in the code manually",
        "Call `context.getRemainingTimeInMillis()` in the loop and stop when the remaining time falls below a set threshold",
        "Configure a CloudWatch alarm on the `Duration` metric that invokes another function to stop the execution",
        "Read `requestContext.timeEpoch` from the event and compare it with the current time"
      ],
      "answerIndex": 1,
      "explanation": "The **context object** provides runtime information such as `getRemainingTimeInMillis()` (Node.js/Java) or `get_remaining_time_in_millis()` (Python), which can be used to decide to stop before being cut off · There is no standard environment variable with that name that stores the timeout (only ones such as `AWS_LAMBDA_FUNCTION_MEMORY_SIZE`) · A Duration alarm notifies after the fact and cannot signal code that is currently running · `requestContext.timeEpoch` exists only in events from API Gateway and is the time the request arrived, not the time remaining before the timeout"
    },
    {
      "q": "An internal platform team wants to expose an HTTPS endpoint for a Lambda function so that other services in the same account can call it over HTTP, allowing **only IAM principals that sign requests with SigV4**. They do not need API keys, usage plans, custom domains, or any other API Gateway features, and they want the approach with the least setup and cost. What should they do?",
      "options": [
        "Create a Function URL with AuthType NONE and validate the SigV4 signature yourself in the function code",
        "Create an API Gateway regional REST API with IAM authorization",
        "Create a Function URL with AuthType AWS_IAM and grant the principals the lambda:InvokeFunctionUrl and lambda:InvokeFunction permissions",
        "Use an Application Load Balancer with a Lambda target and a security group that restricts access to the services' IP addresses"
      ],
      "answerIndex": 2,
      "explanation": "A **Function URL** is an HTTPS endpoint with no additional charge, and **AuthType `AWS_IAM`** requires requests to be signed with SigV4, provided the principal has the `lambda:InvokeFunctionUrl` and `lambda:InvokeFunction` permissions (Function URLs created since Oct 2025 require both permissions) · AuthType NONE is publicly open, and validating SigV4 in your own code is complex and error-prone · API Gateway works but adds a service, per-request cost, and more configuration than necessary · ALB has an hourly charge, and restricting by IP is not authentication with an IAM principal"
    },
    {
      "q": "A DevOps team manages a Lambda function with CloudFormation. The `Code` property specifies `S3Bucket` and `S3Key` pointing to `app/function.zip` in a bucket that does not have versioning enabled. After changing the code, they upload the new file over the same key and run `aws cloudformation deploy`, which reports `No changes to deploy`, and the function still runs the old code. The team wants the next deployment to actually update the code. How should they fix this?",
      "options": [
        "Add a `DependsOn` between the function and the bucket so CloudFormation reads the new file first",
        "Put the S3 object's URL in the `Code.ZipFile` property instead of S3Bucket/S3Key",
        "Enable termination protection on the stack and deploy again",
        "Enable versioning on the bucket and pass a new S3ObjectVersion, or use a new S3Key name on every deployment"
      ],
      "answerIndex": 3,
      "explanation": "CloudFormation **does not inspect the contents of the S3 object**. If the properties in the template do not change, it sees no change, so you must change `S3ObjectVersion` (the bucket must have versioning enabled) or change `S3Key` to a different value every time · `DependsOn` controls creation order and does not detect file changes · `ZipFile` is for inline code only and does not accept a URL · Termination protection prevents stack deletion and is unrelated to change detection"
    },
    {
      "q": "A bank's product team invokes a Lambda function through the alias `live` and wants to deploy a new version by sending 10% of traffic to it for 5 minutes. If the error-rate CloudWatch alarm does not fire, all remaining traffic should shift to the new version; if the alarm fires, the deployment should **roll back automatically** to the previous version. Which option should they use?",
      "options": [
        "AWS CodeDeploy with the LambdaCanary10Percent5Minutes deployment configuration and a CloudWatch alarm",
        "AWS CodeDeploy with the LambdaLinear10PercentEvery1Minute deployment configuration and a CloudWatch alarm",
        "AWS CodeDeploy with the LambdaAllAtOnce deployment configuration and a BeforeAllowTraffic hook",
        "A weighted alias at 10% with EventBridge Scheduler adjusting it to 100% after 5 minutes"
      ],
      "answerIndex": 0,
      "explanation": "**Canary 10% 5 minutes** sends 10% first and then **shifts all remaining traffic at once** after 5 minutes, and CodeDeploy **rolls back automatically** when the alarm fires · **Linear** adds 10% every 1 minute until reaching 100%, which is not waiting 5 minutes and then shifting everything · AllAtOnce sends all traffic immediately, and the pre-traffic hook can validate but this is not a canary · A weighted alias + scheduler can change the weight on a schedule but has no automatic alarm-based rollback"
    },
    {
      "q": "A healthcare company invokes a Lambda function synchronously through the AWS SDK from a server-side application to send JSON test results of about 8 MB per request, and receives an error that the request payload is too large. The team does not want to move to containers or another compute service and wants the system to accept data of this size with the **LEAST architectural change**. What should they do?",
      "options": [
        "Switch to asynchronous invocation, because async supports larger payloads than sync",
        "Have the client upload the data to S3 and pass only the bucket and key to Lambda, which reads the object itself",
        "Request an increase of the invocation payload quota through the Service Quotas console",
        "Compress the payload with gzip and increase the function's memory so it can decompress it"
      ],
      "answerIndex": 1,
      "explanation": "The payload limit for **synchronous invocation is 6 MB** (request and response), and for **asynchronous invocation it is 1 MB**, so large data should be sent through **S3** with only a reference passed to the function · Async accepts less than sync, so it does not solve the problem · The payload limit is a hard limit that cannot be raised · Compression may or may not shrink the data enough, requires changes on both sides, is not the approach AWS recommends for large data, and memory is unrelated to the request limit"
    },
    {
      "q": "A development team enabled Active tracing on a Lambda function written in Node.js through CloudFormation (`TracingConfig: Mode: Active`). The function is invoked through API Gateway and works normally, and neither the function nor its CloudWatch logs show errors, but no traces for this function appear in the X-Ray console. The function is not in a VPC, and its execution role was created by the team and has only permissions to write logs. What is the **MOST likely** cause?",
      "options": [
        "The X-Ray daemon has not been installed in the function's deployment package",
        "A sampling rule must be configured in the X-Ray console to cover this function before traces will appear",
        "The execution role lacks the xray:PutTraceSegments and xray:PutTelemetryRecords permissions",
        "The function must be invoked through an alias that points to a published version for traces to be sent"
      ],
      "answerIndex": 2,
      "explanation": "When Active tracing is enabled, Lambda **runs the X-Ray daemon for you**, but the execution role must have permission to write traces (if enabled through the console, Lambda adds this automatically, but when enabled through IaC/API you must add it yourself), such as the managed policy **`AWSXRayDaemonWriteAccess`**, which a self-created role meant for writing logs usually lacks · You do not need to install the daemon yourself · Lambda sampling uses system-defined values (1 request/second + 5%) and you cannot adjust the rule yourself, and nothing needs to be configured before traces appear · Active tracing works with `$LATEST` as well, so an alias is not required"
    },
    {
      "q": "A company's AWS account has an account concurrency limit of 1,000 in a single Region. The team sets Reserved Concurrency of 400 for function A and 400 for function B, and does not configure anything for the other 20 functions. At one point, A and B have low traffic and use fewer than 50 concurrent executions each, while the other functions see a large traffic spike. Which statement correctly describes what happens?",
      "options": [
        "The other 20 functions can borrow the concurrency that A and B are not using, because reserved concurrency is only an upper bound",
        "Each of the other functions can use up to 1,000 individually, because the limit is counted per function",
        "The other 20 functions can use a combined maximum of 100, because AWS holds back 450 each for A and B",
        "The other 20 functions can use a combined maximum of 200 concurrent executions, even though A and B are not using their full reservations"
      ],
      "answerIndex": 3,
      "explanation": "**Reserved Concurrency** is set aside for that function only, and other functions cannot use it even when the reserving function is idle, so the unreserved pool is **1,000 − 800 = 200**, shared by the other functions · Reserved concurrency is not a borrowable ceiling; the reserved portion is always removed from the shared pool · The account limit is **per account per Region**, not per function · AWS does not hold back more than what you configure; it only enforces that at least 100 remain unreserved, and here 200 remain, so 400+400 can be configured"
    },
    {
      "q": "A retailer's order-intake system has Lambda read from an SQS standard queue through an event source mapping. Each batch takes up to about 2 minutes to process, the function timeout is set to 3 minutes, and the queue's visibility timeout is set to 30 seconds. The team finds that many messages are processed more than once even though the function succeeds. How should they fix this according to AWS recommendations?",
      "options": [
        "Set the queue's visibility timeout to at least 6 times the function timeout",
        "Reduce the function timeout to 30 seconds to match the queue's current visibility timeout",
        "Enable long polling by setting ReceiveMessageWaitTimeSeconds = 20 on the queue",
        "Increase the queue's delivery delay to 5 minutes so messages reach the function later"
      ],
      "answerIndex": 0,
      "explanation": "If the **visibility timeout is shorter than the processing time**, the message becomes visible to other consumers again before the function deletes it, so it is processed twice. AWS recommends setting the **visibility timeout to at least 6 times the function timeout** (plus the batch window) to allow for retries caused by throttling · Reducing the function timeout to 30 seconds would cut off a 2-minute batch and cause repeated failures · Long polling reduces empty polls and cost, and has nothing to do with messages returning · Delivery delay postpones the first time a message becomes visible and does not prevent it from becoming visible again during processing"
    },
    {
      "q": "An automotive company's telemetry system sends data into a Kinesis data stream with 4 shards using the vehicle ID as the partition key, and a Lambda function processes it through an event source mapping. The IteratorAge metric keeps increasing because the function cannot keep up. The team must preserve **record ordering for the same vehicle ID** and wants to speed up processing **without changing the number of shards**. What should they do?",
      "options": [
        "Increase the function's Reserved Concurrency to 400",
        "Increase the event source mapping's ParallelizationFactor (maximum 10)",
        "Enable enhanced fan-out for the Lambda consumer without changing any other settings",
        "Increase the batch size to 10,000 and set the maximum batching window to 300 seconds"
      ],
      "answerIndex": 1,
      "explanation": "**ParallelizationFactor** lets Lambda process up to **10 concurrent batches per shard**, while records with the same partition key are still processed in order · Reserved Concurrency only reserves a quota ceiling, but the event source mapping still processes 1 batch per shard by default, so it is not faster · Enhanced fan-out increases read throughput for multiple consumers but does not increase the number of batches the function processes concurrently per shard · A larger batch and a batching window increase IteratorAge further, because records wait to accumulate and each invocation takes longer"
    },
    {
      "q": "A development team writes Lambda function code using the X-Ray SDK with its own segment setup (Active tracing is enabled) to create subsegments around DynamoDB calls. They want the SDK to send segments to the X-Ray daemon that Lambda provides, **without hard-coding the IP or port in the code**. Where should the daemon's address be read from?",
      "options": [
        "The environment variable _X_AMZN_TRACE_ID, which Lambda sets on every invocation",
        "The environment variable AWS_XRAY_CONTEXT_MISSING, which holds the daemon's endpoint",
        "The environment variable AWS_XRAY_DAEMON_ADDRESS in the format IP:PORT",
        "The context object passed to the handler, which has a property containing the daemon's address"
      ],
      "answerIndex": 2,
      "explanation": "Lambda automatically sets **`AWS_XRAY_DAEMON_ADDRESS`** (the daemon's `IP:PORT`), and the X-Ray SDK reads it to send segments · **`_X_AMZN_TRACE_ID`** is the tracing header of the current request (it changes with every invocation), not an address · **`AWS_XRAY_CONTEXT_MISSING`** controls behavior when there is no segment context (values such as `LOG_ERROR`), not an endpoint · The context object has no property for the daemon's address"
    },
    {
      "q": "In the same account and Region, function A is invoked by an Application Load Balancer for internal reporting, and function B is invoked by API Gateway and handles customer payments. At one point A has a traffic spike that consumes almost all of the account's concurrency quota, and B starts being throttled. The team wants to **protect B from being affected by A** without reducing B's traffic. What should they do?",
      "options": [
        "Set Provisioned Concurrency on function A equal to the maximum concurrency that A has ever used",
        "Configure a throttling rate limit on the API Gateway stage that invokes B",
        "Move function A into a VPC and a subnet separate from B",
        "Set Reserved Concurrency for B and set Reserved Concurrency as a ceiling for A"
      ],
      "answerIndex": 3,
      "explanation": "The concurrency limit is shared **across the whole account per Region**, so one function can consume the quota until another is throttled. **Reserved Concurrency** for B guarantees quota for B, and the setting on A acts as a ceiling that prevents A from consuming more than its limit · Provisioned Concurrency reduces cold starts, does not cap or separate the quota A uses, and incurs cost · Throttling at API Gateway limits B's own requests, which further reduces the traffic B receives · Placing functions in a VPC/subnet does not separate concurrency quota"
    },
    {
      "q": "A video company's Lambda function converts files by downloading the source video of about 3 GB from S3 into `/tmp` before passing it to an encoder. In production, the function fails with the error `No space left on device`. The function's memory is set to 4,096 MB and actual usage is about 2 GB. The team wants to fix this by **changing only this function's configuration** and without adding new services. What should they do?",
      "options": [
        "Increase the function's ephemeral storage to more than 3 GB (configurable up to 10,240 MB)",
        "Increase the function's memory to 10,240 MB so that /tmp space grows with it",
        "Mount Amazon EFS on the function and write the temporary files to EFS",
        "Attach a Lambda layer that contains a writable folder for 3 GB of temporary files"
      ],
      "answerIndex": 0,
      "explanation": "**Ephemeral storage (`/tmp`)** is configurable from **512-10,240 MB** as a setting separate from the function's memory, so it can be fixed immediately without adding a service · Memory does not make /tmp larger (they are set independently) · EFS would work but requires adding a service and moving the function into a VPC, which goes beyond what is needed · A layer holds read-only code/libraries, cannot be written to, and has a total size limit of 250 MB"
    },
    {
      "q": "A new developer creates a Lambda function with CloudFormation, defining the execution role with a correct trust policy for `lambda.amazonaws.com` and attaching a policy that allows only `s3:GetObject`. The function is not in a VPC and runs successfully every time it is tested, but the log group `/aws/lambda/<function-name>` does not appear in CloudWatch Logs at all. What is the cause?",
      "options": [
        "The CloudWatch Logs integration option must be enabled in the function's monitoring settings first",
        "The execution role lacks the logs:CreateLogGroup, logs:CreateLogStream, and logs:PutLogEvents permissions",
        "The role's trust policy must also include logs.amazonaws.com as a principal",
        "The function must have X-Ray Active tracing enabled in order to send logs"
      ],
      "answerIndex": 1,
      "explanation": "Lambda sends logs to CloudWatch Logs **automatically**, but it requires an execution role with the `logs:CreateLogGroup`, `logs:CreateLogStream`, and `logs:PutLogEvents` permissions (such as the managed policy **`AWSLambdaBasicExecutionRole`**), and this role has only S3 access · There is no separate integration switch to turn on · The trust policy defines who can assume the role (the Lambda service), which is already correct and is unrelated to writing logs · X-Ray is unrelated to logs"
    }
  ]
};

export default topic;
