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
          "text": "**AWS Lambda** คือบริการ **serverless** ที่รันโค้ดเป็นฟังก์ชันแบบ event-driven โดยไม่ต้องจัดการ server เอง เราเขียนแค่โค้ด Lambda จัดการ provisioning, scaling, patching และ availability ให้ทั้งหมด จุดเด่นคือ **scale อัตโนมัติ** (เพิ่ม instance ตาม load) และ **จ่ายตามการใช้งานจริง** (pay per use) ไม่มีค่าใช้จ่ายเมื่อไม่มี request"
        },
        {
          "type": "bulletList",
          "items": [
            "**Event-driven**: ฟังก์ชันถูก trigger โดย event จากบริการอื่น เช่น S3, API Gateway, DynamoDB Streams",
            "**Stateless**: แต่ละ invocation เป็นอิสระ ห้ามพึ่ง state ค้างใน memory ระหว่าง invocation (ยกเว้น execution context reuse ที่ไม่การันตี)",
            "**Short-lived**: รันสูงสุด **30 นาที (1,800 วินาที)** ต่อ invocation (**เดิม 15 นาที / 900 วินาที** — ข้อสอบ/เนื้อหาเก่ายังใช้ 15 นาที) ไม่เหมาะกับงานยาว ๆ (งานยาวใช้ ECS/Fargate/Batch)",
            "**Integrated**: ผสานกับบริการ AWS เกือบทุกตัวเป็น trigger หรือ destination"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "ถ้าโจทย์เน้น 'no server management', 'cost only when running', 'event-driven', 'auto-scaling instantly' ให้เลือก **Lambda** แต่ถ้าโจทย์ต้องรันนานเกิน 15–30 นาที, ต้องการ control OS, หรือ workload ทำงานต่อเนื่องตลอดเวลา ให้พิจารณา **ECS/Fargate/EC2** แทน",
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
          "desc": "Caller รอผลลัพธ์ทันที (request-response) error ถูกส่งกลับให้ caller จัดการ retry เอง ตัวอย่าง trigger: **API Gateway, Application Load Balancer (ALB), Cognito, Lambda function URLs, การเรียกผ่าน CLI/SDK โดยตรง, Step Functions**"
        },
        {
          "type": "subCard",
          "title": "2) Asynchronous Invocation",
          "desc": "Event เข้า internal queue ของ Lambda แล้ว return ทันที (caller ไม่รอผล) Lambda **retry อัตโนมัติ 2 ครั้ง** (รวม 3 ครั้ง) ส่ง failure ไปที่ **DLQ** หรือ **Destinations** ได้ ตัวอย่าง trigger: **S3, SNS, EventBridge, CloudWatch Events/Logs**"
        },
        {
          "type": "subCard",
          "title": "3) Event Source Mapping (Poll-based)",
          "desc": "Lambda **poll** record จาก stream/queue เอง แล้วเรียกฟังก์ชันแบบ synchronous (เป็น batch) ใช้กับ **Kinesis Data Streams, DynamoDB Streams, SQS (standard & FIFO), Amazon MQ, Kafka/MSK** การ retry ขึ้นกับชนิด source"
        },
        {
          "type": "heading",
          "text": "Async invocation: Retry, Event Age & S3 events"
        },
        {
          "type": "bulletList",
          "items": [
            "**Async**: ถ้า function error จะ **retry อีก 2 ครั้ง** (รอ **1 นาที** แล้ว **2 นาที**) ตั้ง **`MaximumRetryAttempts` (0–2)** และ **`MaximumEventAgeInSeconds` (สูงสุด 6 ชม.)** ได้ — event ที่หมดอายุ/ล้มเหลวจะถูกทิ้ง เว้นแต่ตั้ง **DLQ หรือ on-failure destination**",
            "กรณี **throttle (429) หรือ 5xx** Lambda จะ retry ต่อได้ถึง **6 ชม.** โดยเพิ่มช่วงเวลา (สูงสุด 5 นาที)",
            "เพราะอาจถูกเรียกซ้ำ ต้องออกแบบให้ **idempotent**",
            "**S3 -> Lambda**: ถ้า bucket **ไม่เปิด versioning** การเขียน key เดียวกันพร้อมกันอาจได้ event เพียงครั้งเดียว",
            "**Schedule**: **EventBridge (CloudWatch Events) rule แบบ cron/rate** ทำ serverless cron ได้"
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
          "text": "**ALB** ใช้ Lambda เป็น **target** ได้ (target type = `lambda`) เพื่อเปิด Lambda เป็น HTTP/HTTPS endpoint ผ่าน listener rule (path/header-based routing) ALB เรียกฟังก์ชันแบบ **synchronous** โดยแปลง HTTP request เป็น JSON event และแปลง JSON response กลับเป็น HTTP response"
        },
        {
          "type": "bulletList",
          "items": [
            "**ต้องให้ ELB invoke ได้**: เพิ่ม statement ใน **resource-based policy** ของ function ให้ principal `elasticloadbalancing.amazonaws.com` (`lambda:InvokeFunction`, จำกัดด้วย `--source-arn` target group) — console ทำให้อัตโนมัติ แต่ CLI ต้อง `aws lambda add-permission` เอง",
            "**1 target group = 1 function**; function กับ target group ต้องอยู่ **account และ Region เดียวกัน**; แนะนำลงทะเบียนด้วย **alias ARN**",
            "ขนาด body ของ request และ response สูงสุด **1 MB** (น้อยกว่า 6 MB ของ Lambda sync) และ **ไม่รองรับ WebSocket**",
            "event มี `requestContext.elb.targetGroupArn`, `httpMethod`, `path`, `queryStringParameters`, `headers`, `body`, `isBase64Encoded`",
            "**response ต้องมี** `statusCode`, `statusDescription`, `isBase64Encoded`, `headers` และ `body` (ถ้าส่ง binary ให้ Base64 และตั้ง `isBase64Encoded: true`)",
            "**Health check ปิดเป็น default** สำหรับ Lambda target group — เปิดได้เพื่อทำ DNS failover กับ Route 53 (คิดเงินเหมือนเรียก Lambda)"
          ]
        },
        {
          "type": "heading",
          "text": "Multi-value headers"
        },
        {
          "type": "paragraph",
          "text": "ถ้า client ส่ง header/query string key เดียวกันหลายค่า (เช่น `?name=foo&name=bar`) และ **ไม่ได้เปิด multi-value headers** ALB จะส่งเฉพาะ **ค่าสุดท้าย** เมื่อเปิด attribute `lambda.multi_value_headers.enabled` ที่ target group event จะใช้ `multiValueHeaders` / `multiValueQueryStringParameters` เป็น **array** และ response ก็ต้องใช้ `multiValueHeaders` แทน `headers`"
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
          "body": "เมื่อใช้ **SQS + Lambda** การตั้ง **DLQ ต้องตั้งบน SQS queue เอง (redrive policy)** ไม่ใช่บน Lambda เพราะ Lambda DLQ/Destinations ใช้กับ **asynchronous invocation** เท่านั้น ส่วน SQS เป็น event source mapping ข้อสอบชอบใช้ตัวลวงให้ตั้ง DLQ ที่ Lambda",
          "title": "กับดัก: SQS DLQ ตั้งที่ไหน"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Stream-based (Kinesis/DynamoDB) ถ้า record poison pill จะ **block ทั้ง shard** จน record หมดอายุ แก้ด้วย **Bisect Batch on Function Error**, **Maximum Retry Attempts**, **Maximum Record Age** และส่งของเสียไป **on-failure destination (SQS/SNS)**",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Stream (Kinesis/DynamoDB Streams)**: ตั้ง **`MaximumBatchingWindowInSeconds`** รอสะสม record เมื่อ traffic ต่ำ และ **`ParallelizationFactor`** (สูงสุด 10 batch ต่อ shard) ลำดับยังคงต่อ partition key",
            "**Monitoring ที่ควรรู้**: `Invocations`, `Duration`, `Errors`, `Throttles`, `ConcurrentExecutions`, `AsyncDeliveryFailures`, **`IteratorAge`** (stream ช้ากว่าความจริงเท่าไร)"
          ]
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
          "text": "โดยปกติเมื่อ Lambda ประมวลผล batch จาก **SQS, Kinesis หรือ DynamoDB Streams** แล้ว **มี record เดียว fail (throw error) ทั้ง batch จะถือว่า fail** และถูก retry ทั้งหมด — record ที่สำเร็จไปแล้วก็จะถูกประมวลผลซ้ำ (duplicate) และใน stream อาจ block shard ไปเรื่อย ๆ"
        },
        {
          "type": "heading",
          "text": "Partial Batch Response (ReportBatchItemFailures)"
        },
        {
          "type": "bulletList",
          "items": [
            "เปิดโดยใส่ `ReportBatchItemFailures` ใน **FunctionResponseTypes** ของ event source mapping",
            "ฟังก์ชันต้อง **return** object `batchItemFailures` ที่มีรายการ `itemIdentifier` ของ record ที่ fail (ไม่ใช่ throw exception)",
            "**SQS**: `itemIdentifier` = `messageId` — Lambda ลบเฉพาะ message ที่สำเร็จ ส่วนที่ fail กลับเข้า queue หลัง visibility timeout",
            "**Kinesis / DynamoDB Streams**: `itemIdentifier` = **sequence number** — Lambda checkpoint ถึง record ก่อนหน้า แล้ว retry ตั้งแต่ record ที่ fail (sequence number ต่ำสุด) เป็นต้นไป",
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
          "body": "โจทย์ที่บอกว่า **message ที่ประมวลผลสำเร็จแล้วถูกประมวลผลซ้ำ** เมื่อมีบาง message ใน batch fail (SQS + Lambda) -> คำตอบคือเปิด **ReportBatchItemFailures** แล้ว return `batchItemFailures` การลด batch size เหลือ 1 ก็แก้ได้แต่เสีย throughput/ค่าใช้จ่าย และการเพิ่ม visibility timeout ไม่ได้แก้ปัญหา duplicate"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips: รวม settings สำหรับ stream",
          "body": "Poison pill ใน Kinesis/DynamoDB Streams ทำให้ shard ติด -> ใช้ **ReportBatchItemFailures** + **BisectBatchOnFunctionError** + จำกัด **MaximumRetryAttempts/MaximumRecordAgeInSeconds** + ตั้ง **on-failure destination** เพื่อเก็บ batch ที่ถูกทิ้งไว้ตรวจสอบ ส่วน SQS ใช้ **DLQ บน SQS queue (redrive policy)**"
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
          "desc": "เป็น **JSON** ที่ผู้เรียกกำหนดโครงสร้าง — ต่างกันตามต้นทาง เช่น S3 ส่ง `Records[].s3.bucket/object`, SQS ส่ง `Records[]` ที่มี `body`, `messageId`, `receiptHandle`, API Gateway/ALB ส่ง HTTP request (`httpMethod`, `path`, `headers`, `body`) ถ้า invoke ตรงก็ส่ง JSON อะไรก็ได้ และ runtime แปลงเป็น object/dict ให้"
        },
        {
          "type": "subCard",
          "title": "Context object",
          "desc": "ให้ข้อมูลของ invocation เช่น **`aws_request_id`** (ID ของ request), **`function_name`**, **`function_version`**, **`invoked_function_arn`** (บอกว่าเรียกผ่าน version/alias ไหน), **`memory_limit_in_mb`**, **`log_group_name`**, **`log_stream_name`**, method **`get_remaining_time_in_millis()`** (เหลือเวลาก่อน timeout กี่ ms) และ `identity` / `client_context` สำหรับ mobile (Cognito identity, client app info)"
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
          "type": "bulletList",
          "items": [
            "**โค้ดนอก handler** (init phase) รันครั้งเดียวต่อ execution environment — สร้าง **SDK client, DB connection, โหลด config/model** ไว้ตรงนี้เพื่อ reuse ข้าม invocation (warm start) และลด latency/ค่าใช้จ่าย",
            "**/tmp** อยู่ข้าม invocation ใน environment เดียวกันได้ (cache ไฟล์) แต่ **ไม่การันตี** และห้ามเก็บข้อมูลผู้ใช้/ความลับข้าม request",
            "ใช้ **keep-alive** กับ HTTP/DB connection เพราะ Lambda ตัด idle connection; ใน handler ให้ตรวจ connection ยังใช้ได้",
            "ห้าม **recursive invocation** (function เรียกตัวเอง/วนผ่าน S3-SQS ฯลฯ) — ถ้าเกิด ให้ตั้ง **reserved concurrency = 0** ทันทีเพื่อหยุด"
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
          "body": "เมื่อใช้ **event source mapping** (Kinesis/DynamoDB Streams/SQS) Lambda เป็นฝ่าย poll เอง จึงต้องให้สิทธิ์ผ่าน **execution role** (เช่น `dynamodb:GetRecords`, `sqs:ReceiveMessage`) ไม่ใช่ resource-based policy ส่วน trigger แบบ push (S3/SNS/API GW) ใช้ **resource-based policy**",
          "title": "Tips: Streams ต้องใช้ Execution Role"
        }
      ]
    },
    {
      "id": "code-signing",
      "no": "09",
      "title": "Lambda Code Signing (AWS Signer)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Lambda Code Signing** ช่วยให้มั่นใจว่ามีเฉพาะ **โค้ดที่ผ่านการ sign จาก publisher ที่เชื่อถือได้ และไม่ถูกแก้ไข** เท่านั้นที่ถูก deploy ขึ้น Lambda ได้ ใช้ร่วมกับ **AWS Signer** ซึ่งเป็นบริการ code signing แบบ fully managed"
        },
        {
          "type": "bulletList",
          "items": [
            "**Signing Profile** (ใน AWS Signer): กำหนดตัวตนของ publisher และอายุ signature ใช้ sign ไฟล์ .zip (Signer อ่าน zip จาก S3 bucket ที่เปิด versioning แล้วเขียนไฟล์ที่ sign แล้วไป S3)",
            "**Code Signing Configuration (CSC)**: resource ฝั่ง Lambda ที่ระบุ **allowed publishers** (signing profile ที่อนุญาต) และ **policy** เมื่อตรวจไม่ผ่าน แล้วนำ CSC ไป attach กับฟังก์ชัน",
            "Lambda ตรวจ signature **ตอน deploy** (CreateFunction / UpdateFunctionCode) ไม่ใช่ตอน invoke",
            "การตรวจ: **Integrity** (โค้ดไม่ถูกแก้หลัง sign), **Expiry** (signature ยังไม่หมดอายุ), **Mismatch** (sign โดย profile ที่อนุญาต), **Revocation** (signing profile/job ไม่ถูก revoke)",
            "ถ้าฟังก์ชันมี CSC แล้ว **Layers** ที่ใช้ก็ต้องถูก sign โดย allowed publisher ด้วย",
            "ใช้ได้กับ **.zip deployment package เท่านั้น** — **container image ไม่รองรับ** Lambda code signing (ต้อง sign image ฝั่ง ECR แทน)",
            "บังคับใช้ทั้งองค์กรได้ด้วย IAM condition key `lambda:CodeSigningConfigArn` เพื่อบังคับให้ทุกฟังก์ชันต้องมี CSC"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "UntrustedArtifactOnDeployment",
            "Warn",
            "Enforce"
          ],
          "rows": [
            [
              "เมื่อ signature ตรวจไม่ผ่าน (expired / mismatch / revoked)",
              "**ยัง deploy ได้** แต่บันทึก CloudWatch metric + CloudTrail log",
              "**block การ deploy**"
            ],
            [
              "เหมาะกับ",
              "ช่วงทดลอง/ค่อย ๆ เริ่มใช้",
              "production ที่ต้องการความปลอดภัยเต็มที่"
            ],
            [
              "Integrity check fail (โค้ดถูกแก้)",
              "block เสมอ",
              "block เสมอ"
            ]
          ]
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "# 1) สร้าง signing profile ใน AWS Signer\naws signer put-signing-profile \\\n  --profile-name MyLambdaProfile \\\n  --platform-id AWSLambda-SHA384-ECDSA\n\n# 2) สร้าง code signing config (Enforce)\naws lambda create-code-signing-config \\\n  --allowed-publishers SigningProfileVersionArns=<profile-version-arn> \\\n  --code-signing-policies UntrustedArtifactOnDeployment=Enforce\n\n# 3) attach CSC กับฟังก์ชัน\naws lambda put-function-code-signing-config \\\n  --function-name my-function \\\n  --code-signing-config-arn <csc-arn>"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: Warn ไม่ได้ block",
          "body": "ถ้าโจทย์ต้องการ **ป้องกันไม่ให้ deploy โค้ดที่ไม่ได้ sign หรือ sign โดยคนอื่น** ต้องตั้ง policy เป็น **Enforce** — **Warn** แค่ log/metric แต่ยัง deploy สำเร็จ และถ้าฟังก์ชันเป็น **container image** จะใช้ Lambda code signing ไม่ได้"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips: คำสำคัญในโจทย์",
          "body": "**trusted code**, **verify ว่าโค้ดไม่ถูกแก้ไข**, **เฉพาะ publisher ที่อนุมัติ** -> **AWS Signer + Code Signing Configuration** ไม่ใช่ KMS (KMS ใช้เข้ารหัส env vars) และไม่ใช่ resource-based policy (ควบคุมว่าใคร invoke ได้)"
        }
      ]
    },
    {
      "id": "configuration",
      "no": "10",
      "title": "Configuration: Memory, CPU, Timeout, /tmp, Env Vars",
      "blocks": [
        {
          "type": "paragraph",
          "text": "การตั้งค่า Lambda ที่ต้องจำตัวเลขให้แม่น เพราะออกสอบตรง ๆ บ่อย"
        },
        {
          "type": "bulletList",
          "items": [
            "**Memory: 128 MB ถึง 10,240 MB (10 GB)** ปรับเป็น step ละ 1 MB",
            "**CPU เพิ่มขึ้นตาม memory โดยอัตโนมัติ** (proportional) — ที่ ~1,769 MB ได้ 1 vCPU เต็ม ถ้าฟังก์ชัน CPU-bound ให้ **เพิ่ม memory เพื่อเพิ่ม CPU**",
            "**Timeout: default 3 วินาที, สูงสุด 1,800 วินาที (30 นาที)** — เดิมสูงสุด 900 วินาที (15 นาที) ซึ่งข้อสอบเก่ามักยังอ้างถึง",
            "**/tmp ephemeral storage: default 512 MB, ปรับได้สูงสุด 10,240 MB (10 GB)** ข้อมูลใน /tmp อยู่แค่ชั่วคราว (อาจ reuse ข้าม invocation แต่ไม่การันตี)",
            "**Environment variables** ใช้ส่ง config เข้าฟังก์ชัน เข้ารหัสด้วย **KMS** ได้ (at rest เข้ารหัสด้วย default KMS key อยู่แล้ว; encrypt ฝั่ง client/CMK เพิ่มได้)"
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
      "no": "11",
      "title": "Monitoring & X-Ray ของ Lambda",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "**CloudWatch Logs**: ทุก function ส่ง log เข้า log group `/aws/lambda/<function-name>` อัตโนมัติ (ต้องมี `AWSLambdaBasicExecutionRole` — logs:CreateLogGroup/CreateLogStream/PutLogEvents) พร้อมบรรทัด `START`, `END` และ `REPORT` (Duration, Billed Duration, Memory Size, **Max Memory Used**, Init Duration)",
            "**CloudWatch Metrics** ในตัว: `Invocations`, `Errors`, `Duration`, `Throttles`, `ConcurrentExecutions`, `IteratorAge` (สำหรับ stream), `DeadLetterErrors`, `AsyncEventAge` — ส่ง custom metric แบบไม่เพิ่ม latency ด้วย **EMF**",
            "**X-Ray**: เปิด **Active tracing** (`aws lambda update-function-configuration --tracing-config Mode=Active` หรือ `TracingConfig: Mode: Active` ใน CloudFormation, `Tracing: Active` ใน SAM) แล้ว Lambda ส่ง segment ให้เอง **ไม่ต้องรัน daemon** — ต้องมีสิทธิ์ `xray:PutTraceSegments` และ `xray:PutTelemetryRecords` (managed policy `AWSXRayDaemonWriteAccess`; console เพิ่มให้อัตโนมัติ)",
            "โหมด tracing มี `Active` กับ `PassThrough` (default: แค่ส่งต่อ trace header ไม่ส่ง trace เอง) — ปรับ **sampling rate ของ Lambda ไม่ได้** (1 request/วินาที + 5%)",
            "ถ้าต้องการ subsegment/annotation ของ downstream call ต้อง instrument โค้ดด้วย **X-Ray SDK/ADOT** เพิ่ม",
            "env var ที่ X-Ray ใช้ใน Lambda: `_X_AMZN_TRACE_ID`, `AWS_XRAY_CONTEXT_MISSING`, `AWS_XRAY_DAEMON_ADDRESS` (Lambda ตั้งให้เอง)"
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
      "no": "12",
      "title": "Lambda in VPC, RDS Proxy, EFS & Lambda@Edge",
      "blocks": [
        {
          "type": "paragraph",
          "text": "โดย default Lambda รันใน VPC ที่ AWS จัดการ (เข้าถึง internet ได้ แต่เข้าถึง resource ใน private VPC ของเราไม่ได้) ถ้าต้องเข้าถึง **RDS/ElastiCache/private resource** ต้อง config ให้ Lambda รันใน **VPC ของเรา** (ระบุ subnet + security group) Lambda จะสร้าง **ENI** ใน subnet นั้น"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "เมื่อวาง Lambda ใน VPC ของเรา มันจะ **เสีย default internet access** ถ้าต้องเรียก internet/public AWS API ต้องวางใน **private subnet + NAT Gateway** (public subnet + IGW ใช้ไม่ได้กับ Lambda เพราะ ENI ไม่มี public IP) หรือใช้ **VPC Endpoints** สำหรับเข้าถึงบริการ AWS โดยไม่ออก internet",
          "title": "กับดัก: Lambda ใน VPC ไม่มี internet"
        },
        {
          "type": "subCard",
          "title": "RDS Proxy",
          "desc": "Lambda scale เร็วมากจนเปิด DB connection ท่วม (connection storm) **RDS Proxy** ช่วย **pool และ reuse connection** ลดภาระ DB, รองรับ **IAM authentication** และเพิ่ม failover เร็วขึ้น ต้องเข้าถึงผ่าน **VPC** (RDS Proxy ไม่ public)"
        },
        {
          "type": "subCard",
          "title": "Amazon EFS",
          "desc": "Mount EFS เข้า Lambda เพื่อ **shared persistent file system** (ผ่าน EFS Access Point) ต้องอยู่ใน **VPC** เดียวกัน เหมาะกับ ML model ขนาดใหญ่หรือ data ที่หลายฟังก์ชันใช้ร่วม ระวัง connection burst limit ของ EFS"
        },
        {
          "type": "subCard",
          "title": "Lambda@Edge",
          "desc": "รันฟังก์ชันที่ **CloudFront edge locations** ใกล้ผู้ใช้ ใช้แก้/ปรับ request-response 4 จุด: **Viewer Request, Origin Request, Origin Response, Viewer Response** เหมาะกับ A/B testing, header manipulation, auth ที่ edge (สำหรับงานเบา ๆ ที่ edge ดู **CloudFront Functions**)"
        }
      ]
    },
    {
      "id": "cold-start-snapstart",
      "no": "13",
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
          "body": "**SnapStart ใช้ร่วมกับ Provisioned Concurrency ไม่ได้**, ใช้กับ **EFS, ephemeral storage > 512 MB, container image ไม่ได้** และต้องเป็น **published version/alias** เท่านั้น (ใช้กับ $LATEST ไม่ได้) นอกจากนี้ระวังปัญหา **uniqueness** (random seed/connection ถูก snapshot ค้างไว้)",
          "title": "กับดัก: SnapStart ใช้กับอะไรไม่ได้"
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
      "no": "14",
      "title": "Lambda File Systems Mounting (EFS)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นอกจาก **/tmp** (ephemeral, สูงสุด 10 GB, ต่อ environment) Lambda mount **Amazon EFS** เป็น **shared persistent file system** ให้หลาย function/invocation ใช้ร่วมกันได้ (ปัจจุบัน Lambda รองรับ **Amazon S3 Files** เป็นอีกทางเลือก แต่ function หนึ่งใช้ได้อย่างใดอย่างหนึ่งเท่านั้น ไม่ใช่ทั้งคู่)"
        },
        {
          "type": "bulletList",
          "items": [
            "function ต้อง **เชื่อมต่อ VPC** เดียวกับ EFS mount target (ระบุ subnets + security group); security group ต้องเปิด **NFS port 2049**",
            "ต้องผ่าน **EFS Access Point** — กำหนด path, POSIX user/group ID ที่ function ใช้",
            "**Local mount path** ต้องขึ้นต้นด้วย **`/mnt/`** (เช่น `/mnt/data`)",
            "**Execution role** ต้องมี `elasticfilesystem:ClientMount` (และ `ClientWrite` ถ้าเขียน — รวมใน managed policy `AmazonElasticFileSystemClientReadWriteAccess`) และสิทธิ์ VPC (`AWSLambdaVPCAccessExecutionRole`)",
            "สร้าง mount target ในทุก AZ ที่ function ใช้ (แนะนำอย่างน้อย 2 AZ)",
            "ใช้เมื่อ: ไฟล์/ML model **ใหญ่เกิน package limit**, ต้อง **แชร์ข้อมูลข้าม function/invocation**, ต้องเก็บข้อมูลถาวรเกิน /tmp — ระวัง connection limit/throughput ของ EFS และค่า EFS"
          ]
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
      "no": "15",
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
          "desc": "เตรียม execution environment ให้ **warm พร้อมใช้ล่วงหน้า** กำจัด cold start ได้ (latency ระดับ double-digit ms) เหมาะกับ workload ที่ต้องการ latency คงที่ — **มีค่าใช้จ่ายเพิ่ม** ตั้งบน alias/version ได้ และใช้ Application Auto Scaling ปรับได้"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "เมื่อ throttle เกิดขึ้น: **synchronous** จะคืน error 429 ให้ caller ทันที, ส่วน **asynchronous** Lambda จะ retry ให้และเข้าคิว (สูงสุด ~6 ชั่วโมง) ก่อนทิ้งไป **event source mapping (stream)** จะรอแล้วลองใหม่ ระวังโจทย์ที่บอกว่า throttle แล้ว 'event หาย' — async มี retry",
          "title": "กับดัก: throttle เพราะ async vs sync"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าต้องการ **หยุดฟังก์ชันชั่วคราว** (เช่น สงสัยมี bug) ตั้ง **reserved concurrency = 0** จะ throttle ทุก invocation ทันที เป็นวิธี 'kill switch' ที่ออกสอบบ่อย",
          "title": "Tips: ตั้ง Reserved = 0 เพื่อหยุดฟังก์ชัน"
        }
      ]
    },
    {
      "id": "lambda-external-dependencies",
      "no": "16",
      "title": "External Dependencies & Packaging",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ถ้าโค้ดใช้ library นอก runtime (เช่น `node_modules`, pip packages, JAR) ต้อง **รวมไว้ใน deployment package** เพราะ Lambda มีเฉพาะ standard library ของ runtime และ AWS SDK (บางภาษา)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Zip**: ติดตั้ง dependency ลงโฟลเดอร์เดียวกับโค้ด (`npm install`, `pip install -t .`) แล้ว zip ทั้งหมด — **เกิน 50 MB** ให้ upload ผ่าน **S3** และรวม unzipped ไม่เกิน **250 MB**",
            "**Lambda Layers**: แยก dependency/library ใช้ร่วมหลาย function (สูงสุด 5 layers ต่อ function, นับรวม 250 MB)",
            "**Container image**: dependency ใหญ่หรือ build pipeline แบบ Docker (สูงสุด 10 GB, เก็บใน ECR)",
            "library ที่มี **native code** ต้อง build ให้ตรง **OS/architecture ของ Lambda** (Amazon Linux; `x86_64` หรือ `arm64`) — build บน Mac/Windows แล้วอัปโหลดตรง ๆ มักพัง; ใช้ Docker/SAM `sam build --use-container`",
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
      "no": "17",
      "title": "Lambda & CloudFormation",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นิยาม function ด้วย resource `AWS::Lambda::Function` โดยกำหนด `Code` ได้ 3 แบบ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Inline (`Code.ZipFile`)**: เฉพาะ **Node.js และ Python** โค้ดสั้น ๆ **ไม่มี dependency นอก** (CloudFormation zip เป็นไฟล์ `index` ให้ — handler ต้องขึ้นต้น `index.`; ขนาดไม่เกิน 4 MB) และ module `cfn-response` ใช้ได้เฉพาะ inline เพื่อตอบ custom resource",
            "**จาก S3**: `S3Bucket` + `S3Key` (+ `S3ObjectVersion`) — bucket ต้องอยู่ **Region เดียวกับ function**",
            "**Container image**: `ImageUri` ชี้ไป ECR"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: อัปเดตโค้ดจาก S3",
          "body": "CloudFormation **ไม่ตรวจจับว่า object ใน S3 เปลี่ยน** ถ้า `S3Bucket`/`S3Key`/`S3ObjectVersion` ในเทมเพลตไม่เปลี่ยน stack update จะไม่ deploy โค้ดใหม่ → ต้อง **เปลี่ยน key (เช่น ใส่ version/hash ในชื่อไฟล์) หรือเปิด bucket versioning แล้วเปลี่ยน `S3ObjectVersion`** (ถ้าใช้ SAM/`aws cloudformation package` จะ upload และแก้ key ให้เอง)"
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "Resources:\n  MyFunction:\n    Type: AWS::Lambda::Function\n    Properties:\n      Runtime: python3.12\n      Handler: index.handler\n      Role: !GetAtt LambdaRole.Arn\n      Code:\n        ZipFile: |\n          def handler(event, context):\n              return \"hello\""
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
      "no": "18",
      "title": "Runtimes, Container Images & Deployment Package",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Lambda รองรับ **managed runtimes** หลายภาษา ได้แก่ **Node.js, Python, Java, .NET (C#), Ruby, Go** และยังรองรับ **Custom Runtime** ผ่าน **Lambda Runtime API** (เช่น Rust, PHP) โดย bootstrap เองได้ นอกจากนี้ยัง deploy เป็น **Container Image** ได้สูงสุด **10 GB** (ต้อง implement Lambda Runtime API ใน image)"
        },
        {
          "type": "heading",
          "text": "Deployment Package Limits ที่ต้องจำ"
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
          "type": "callout",
          "variant": "note",
          "title": "ดูเพิ่ม",
          "body": "การ deploy ผ่าน CloudFormation (inline / S3 / ImageUri) อยู่ในหัวข้อ 'Lambda & CloudFormation' และ Function URL อยู่ในหัวข้อ 'Lambda Function URL'"
        }
      ]
    },
    {
      "id": "versions-aliases",
      "no": "19",
      "title": "Versions & Aliases",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Versions** = snapshot ของโค้ด+config ที่ immutable เมื่อ publish จะได้เลขเวอร์ชัน (1,2,3...) ส่วน **$LATEST** เป็น version ที่แก้ไขได้ (mutable) **Aliases** = pointer ชี้ไปยัง version (เช่น `prod`, `dev`) ช่วยทำ **canary / weighted deployment** ได้"
        },
        {
          "type": "code",
          "text": "# Canary deployment: alias prod ส่ง 90% ไป v1, 10% ไป v2\naws lambda update-alias \\\n  --function-name my-function \\\n  --name prod \\\n  --function-version 1 \\\n  --routing-config '{\"AdditionalVersionWeights\": {\"2\": 0.1}}'",
          "lang": "bash"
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
      "no": "20",
      "title": "Lambda & CodeDeploy (Traffic Shifting)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodeDeploy** ทำ **blue/green deployment ของ Lambda** โดยเลื่อน traffic ของ **alias** จาก version เก่าไป version ใหม่ตาม **deployment configuration** และ **rollback อัตโนมัติ** เมื่อ CloudWatch Alarm ทำงานหรือ hook ตรวจสอบล้มเหลว — alias ชี้ 2 version พร้อมกันด้วย weighted routing ระหว่าง shift"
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
          "type": "code",
          "lang": "yaml",
          "text": "version: 0.0\nResources:\n  - myFunction:\n      Type: AWS::Lambda::Function\n      Properties:\n        Name: my-function\n        Alias: live\n        CurrentVersion: \"1\"\n        TargetVersion: \"2\"\nHooks:\n  - BeforeAllowTraffic: PreTrafficCheckFn\n  - AfterAllowTraffic: PostTrafficCheckFn"
        },
        {
          "type": "bulletList",
          "items": [
            "**Hooks** ของ Lambda มีแค่ 2 จุด: **`BeforeAllowTraffic`** (ทดสอบ version ใหม่ก่อน shift) และ **`AfterAllowTraffic`** (ตรวจหลัง shift ครบ) — hook เป็น Lambda function ที่ต้องรายงานผล `Succeeded`/`Failed` กลับด้วย `PutLifecycleEventHookExecutionStatus` ภายใน **1 ชั่วโมง** ไม่งั้นนับว่าล้มเหลว",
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
      "no": "21",
      "title": "Lambda Function URL",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Function URL** คือ dedicated **HTTPS endpoint** ที่ผูกกับ function โดยตรง ไม่ต้องใช้ API Gateway/ALB รูปแบบ `https://<url-id>.lambda-url.<region>.on.aws` และ URL **ไม่เปลี่ยน** ตราบที่ยังไม่ลบ (dual-stack IPv4/IPv6) ผูกได้กับ **alias** หรือ **`$LATEST`** เท่านั้น (ไม่ใช่ version เลขอื่น) เรียกได้ **ผ่าน public internet เท่านั้น** (ไม่รองรับ PrivateLink)"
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
          "type": "bulletList",
          "items": [
            "ตั้ง **CORS** ที่ function URL ได้ (`AllowOrigins`, `AllowMethods`, `AllowHeaders`, `ExposeHeaders`, `AllowCredentials`, `MaxAge`) — ถ้าตั้งทั้งที่ URL และส่ง header เองในโค้ดอาจได้ header ซ้ำ ควรตั้งที่ URL ที่เดียว",
            "สร้างด้วย CLI: `aws lambda create-function-url-config --function-name my-fn --auth-type AWS_IAM [--qualifier prod]` หรือ CloudFormation `AWS::Lambda::Url`",
            "เป็น sync invocation; โหมด invoke: `BUFFERED` (default) หรือ `RESPONSE_STREAM` (streaming response)",
            "**Throttle**: ใช้ **reserved concurrency** จำกัด — RPS สูงสุด = **10 × reserved concurrency**; เกินจะได้ HTTP **429**; ตั้ง reserved concurrency = 0 เพื่อ **ปิด URL ฉุกเฉิน**",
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
      "no": "22",
      "title": "Limits & Pricing (ตัวเลขที่ต้องจำ)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Lambda คิดเงินจาก **(1) จำนวน request** และ **(2) duration x memory** (GB-seconds) ปัดขึ้นทีละ 1 ms มี **free tier**: 1 ล้าน request/เดือน และ 400,000 GB-seconds/เดือน — ฟังก์ชันที่จัดสรร memory มากจะคิดเงินต่อ ms แพงกว่า แต่ถ้ารันเสร็จเร็วลงอาจถูกลงรวม"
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
      "no": "23",
      "title": "Lambda Best Practices",
      "blocks": [
        {
          "type": "heading",
          "text": "โค้ดและการตั้งค่า"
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
          "type": "bulletList",
          "items": [
            "รู้ throughput ของ **upstream/downstream** (เช่น RDS) — จำกัดด้วย **reserved concurrency**, ใช้ **RDS Proxy** กับฐานข้อมูล",
            "**SQS event source**: visibility timeout ของ queue ≥ function timeout (แนะนำ 6 เท่า) และตั้ง DLQ ที่ queue",
            "**Stream (Kinesis/DynamoDB)**: เปิด **partial batch response** (`ReportBatchItemFailures`), ปรับ batch size/batching window, เฝ้า **`IteratorAge`**, เพิ่ม shard เพื่อเพิ่ม parallelism",
            "สร้าง **throttle tolerance**: timeout + retry + exponential backoff with jitter; ใช้ **provisioned concurrency** ลด cold start",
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
      "q": "ทีม security ต้องการให้มั่นใจว่าฟังก์ชัน Lambda (deploy เป็น .zip) จะ deploy ได้เฉพาะโค้ดที่ sign โดย publisher ที่อนุมัติ และต้อง **ปฏิเสธการ deploy** ถ้า signature ไม่ถูกต้อง ควรทำอย่างไร?",
      "options": [
        "สร้าง signing profile ใน AWS Signer แล้วสร้าง code signing configuration ที่ระบุ profile นั้นเป็น allowed publisher พร้อม policy Enforce และ attach กับฟังก์ชัน",
        "เข้ารหัส deployment package ด้วย KMS customer managed key",
        "เพิ่ม resource-based policy ที่อนุญาตเฉพาะ IAM role ของทีม CI/CD",
        "สร้าง code signing configuration โดยตั้ง policy เป็น Warn"
      ],
      "answerIndex": 0,
      "explanation": "AWS Signer + Code Signing Configuration ที่ตั้ง UntrustedArtifactOnDeployment = Enforce จะ block การ deploy โค้ดที่ไม่ได้ sign หรือ sign ไม่ตรง allowed publisher KMS ใช้เข้ารหัส ไม่ได้ verify ว่าใครเป็นผู้ publish (ข้อ A ผิด) resource-based policy ควบคุมว่าใคร invoke ฟังก์ชันได้ ไม่ใช่การตรวจโค้ด (ข้อ B ผิด) Warn แค่บันทึก log/metric แต่ยัง deploy สำเร็จ (ข้อ C ผิด)"
    },
    {
      "q": "บริษัทตั้ง code signing configuration แบบ Warn บนฟังก์ชัน Lambda แล้ว developer deploy โค้ดที่ signature หมดอายุ จะเกิดอะไรขึ้น?",
      "options": [
        "Deploy ล้มเหลวทันที",
        "Deploy สำเร็จ แต่ฟังก์ชันจะ invoke ไม่ได้จนกว่าจะ sign ใหม่",
        "Lambda sign โค้ดใหม่ให้อัตโนมัติ",
        "Deploy สำเร็จ แต่ Lambda บันทึก CloudWatch metric และ CloudTrail log แจ้งเตือน"
      ],
      "answerIndex": 3,
      "explanation": "โหมด Warn อนุญาตให้ deploy โค้ดที่ signature หมดอายุ/ไม่ตรง/ถูก revoke ได้ แต่สร้าง CloudWatch metric และ CloudTrail log ไว้ตรวจสอบ ถ้าต้องการ block ต้องใช้ Enforce (ข้อ B ผิด สำหรับ Warn) การตรวจ signature เกิดตอน deploy ไม่ใช่ตอน invoke (ข้อ C ผิด) และ Lambda ไม่ sign โค้ดให้ — ต้อง sign ผ่าน AWS Signer เอง (ข้อ D ผิด)"
    },
    {
      "q": "ทีมต้องการเปิด Lambda code signing ให้ทุกฟังก์ชันในบัญชี แต่มีบางฟังก์ชัน deploy เป็น container image จาก Amazon ECR ข้อใดถูกต้อง?",
      "options": [
        "Lambda code signing รองรับเฉพาะ .zip deployment package — ฟังก์ชันที่เป็น container image ไม่รองรับวิธีนี้",
        "Code signing configuration ใช้ได้กับ container image เหมือน .zip ทุกประการ",
        "ต้องแปลง container image เป็น Lambda Layer ก่อนจึงจะ sign ได้",
        "Container image จะถูก sign อัตโนมัติเมื่อ push เข้า ECR"
      ],
      "answerIndex": 0,
      "explanation": "Lambda code signing (AWS Signer + code signing configuration) รองรับเฉพาะฟังก์ชันและ layers ที่เป็น .zip archive ไม่รองรับ container image (ข้อ A ผิด) การแปลงเป็น Layer ไม่ใช่วิธีที่ถูกต้องและ layer ก็ไม่ใช่ container image (ข้อ B ผิด) ECR ไม่ได้ sign image ให้อัตโนมัติ — ต้องตั้ง image signing แยกเอง (ข้อ D ผิด)"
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
    }
  ]
};

export default topic;
