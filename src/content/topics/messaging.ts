import type { Topic } from "../types";

const topic: Topic = {
  "slug": "messaging",
  "no": "16",
  "title": "Integration & Messaging — SQS, SNS, Kinesis",
  "subtitle": "SQS, SNS, Kinesis decoupling & messaging",
  "category": "integration",
  "icon": "MessageSquare",
  "summary": "Decouple ด้วย SQS, fan-out ด้วย SNS, stream ด้วย Kinesis พร้อมกับดักข้อสอบ DVA-C02",
  "readMin": 11,
  "sections": [
    {
      "id": "decoupling-concept",
      "no": "01",
      "title": "แนวคิด Decoupling และภาพรวม Integration Services",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ในระบบกระจาย (distributed system) เราไม่อยากให้ service ต่างๆ เรียกกันแบบ **synchronous** ตรงๆ เพราะถ้า service ปลายทางช้าหรือล่ม จะลามมาทำให้ต้นทางพังตาม **Decoupling** คือการแยก application components ออกจากกันเพื่อให้แต่ละส่วน scale และล้มเหลวได้อย่างอิสระ AWS มี 3 บริการหลักสำหรับเรื่องนี้: **SQS** (queue), **SNS** (pub/sub), และ **Kinesis** (streaming)"
        },
        {
          "type": "bulletList",
          "items": [
            "**SQS (Simple Queue Service)** — message queue model: producer ส่ง message เข้า queue, consumer ดึง (pull) ไปประมวลผลแล้วลบทิ้ง",
            "**SNS (Simple Notification Service)** — pub/sub model: publish ครั้งเดียว ส่งถึง subscribers หลายตัวพร้อมกัน (push)",
            "**Kinesis** — real-time big data streaming: ingest ข้อมูลปริมาณมหาศาล, อ่านซ้ำ/replay ได้ตาม retention"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำคีย์เวิร์ดเลือกบริการ: เจอคำว่า decouple/buffer/async processing คิดถึง **SQS**; เจอ fan-out/notify many/pub-sub คิดถึง **SNS**; เจอ streaming/real-time analytics/replay/ordering ข้อมูลจำนวนมาก คิดถึง **Kinesis**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "sqs-core",
      "no": "02",
      "title": "SQS Core — Standard vs FIFO",
      "blocks": [
        {
          "type": "paragraph",
          "text": "SQS เป็น fully managed queue ที่ producer ใช้ **SendMessage** ส่ง message เข้า queue และ consumer ใช้ **ReceiveMessage** ดึงไปประมวลผล จากนั้นต้องเรียก **DeleteMessage** เพื่อยืนยันว่าประมวลผลเสร็จ (ถ้าไม่ลบ message จะกลับมาให้ดึงใหม่) SQS มี 2 ประเภทหลัก"
        },
        {
          "type": "subCard",
          "title": "Standard Queue",
          "desc": "Throughput แทบไม่จำกัด (nearly unlimited), เป็น **at-least-once delivery** (อาจมี duplicate), และ **best-effort ordering** (ลำดับอาจสลับได้) เหมาะกับงานทั่วไปที่ต้องการ throughput สูงและ consumer เป็น idempotent"
        },
        {
          "type": "subCard",
          "title": "FIFO Queue",
          "desc": "รับประกัน **ordering** ตามลำดับการส่งภายใน message group และ **exactly-once processing** ผ่าน deduplication ชื่อ queue ต้องลงท้ายด้วย **.fifo** มี throughput จำกัดกว่า (300 msg/s หรือ 3,000 msg/s เมื่อ batch, สูงขึ้นได้ด้วย high throughput mode)"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "Standard",
            "FIFO"
          ],
          "rows": [
            [
              "Ordering",
              "Best-effort",
              "รับประกันตาม message group"
            ],
            [
              "Delivery",
              "At-least-once (อาจซ้ำ)",
              "Exactly-once (มี dedup)"
            ],
            [
              "Throughput",
              "แทบไม่จำกัด",
              "จำกัด (300/3000 msg/s, high-throughput mode สูงกว่า)"
            ],
            [
              "ชื่อ queue",
              "ปกติ",
              "ต้องลงท้าย .fifo"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "อย่าสับสน: **Standard queue ไม่รับประกันลำดับและอาจส่งซ้ำ** ถ้าโจทย์ต้องการ strict ordering หรือ no-duplicate ต้องเลือก **FIFO** เสมอ และระวังเรื่อง throughput ของ FIFO ที่ต่ำกว่า Standard",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**CreateQueue**: ตั้ง **`MessageRetentionPeriod`** ได้ **60 วินาที – 14 วัน** (default **4 วัน**) และ **`FifoQueue`** (เปลี่ยน standard <-> FIFO ภายหลังไม่ได้)",
            "**DeleteQueue**: ลบ queue **พร้อมข้อความทั้งหมด** ต้อง **รอ 60 วินาที** ก่อนสร้าง queue ชื่อเดิมใหม่"
          ]
        }
      ]
    },
    {
      "id": "sqs-access-policy",
      "no": "03",
      "title": "SQS Queue Access Policy (Resource-based Policy)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**SQS Access Policy** คือ **resource-based policy** (JSON) ที่ผูกกับ queue เหมือน S3 bucket policy ใช้ในสามกรณีหลัก: (1) **cross-account access** ให้ account อื่นส่ง/รับ message, (2) ให้ **AWS service** (S3, SNS, EventBridge) เขียน message เข้า queue, และ (3) จำกัดเงื่อนไข เช่น IP หรือ `aws:SourceArn` ถ้า user/role อยู่ **account เดียวกับ queue** ใช้แค่ IAM policy ก็พอ ไม่ต้องมี queue policy"
        },
        {
          "type": "heading",
          "text": "ตัวอย่าง: ให้ S3 bucket ส่ง event เข้า queue"
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Principal\": { \"Service\": \"s3.amazonaws.com\" },\n    \"Action\": \"sqs:SendMessage\",\n    \"Resource\": \"arn:aws:sqs:us-east-1:111122223333:MyQueue\",\n    \"Condition\": {\n      \"ArnLike\": { \"aws:SourceArn\": \"arn:aws:s3:::my-bucket\" },\n      \"StringEquals\": { \"aws:SourceAccount\": \"111122223333\" }\n    }\n  }]\n}"
        },
        {
          "type": "heading",
          "text": "ตัวอย่าง: Cross-account"
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Principal\": { \"AWS\": \"arn:aws:iam::999988887777:role/producer\" },\n    \"Action\": [\"sqs:SendMessage\", \"sqs:ReceiveMessage\"],\n    \"Resource\": \"arn:aws:sqs:us-east-1:111122223333:MyQueue\"\n  }]\n}"
        },
        {
          "type": "bulletList",
          "items": [
            "**`aws:SourceArn` / `aws:SourceAccount`** ใช้ป้องกัน confused deputy — อนุญาตเฉพาะ bucket/topic ที่ระบุเท่านั้น ไม่ใช่ทั้ง service",
            "ตั้ง/แก้ policy ผ่าน console หรือ `SetQueueAttributes` (attribute `Policy`) / `AddPermission`",
            "**Cross-account ใช้ไม่ได้กับบาง action** เช่น `CreateQueue`, `DeleteQueue`, `ListQueues`, `SetQueueAttributes`, `AddPermission`, `RemovePermission`, `TagQueue` (ต้องทำด้วย principal ใน account เจ้าของ queue)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: queue เข้ารหัสด้วย SSE-KMS",
          "body": "ถ้า queue ใช้ **SSE-KMS ด้วย customer managed key** ผู้ส่ง (เช่น S3, SNS หรือ producer ต่าง account) ต้องมีสิทธิ์ใช้ KMS key ด้วย (`kms:GenerateDataKey`, `kms:Decrypt` ใน key policy) ไม่เช่นนั้นจะส่งไม่ได้แม้ queue policy จะอนุญาตแล้ว"
        }
      ]
    },
    {
      "id": "sqs-visibility-retention",
      "no": "04",
      "title": "Visibility Timeout, Retention และ Delay Queue",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เมื่อ consumer ดึง message ไป SQS จะซ่อน message นั้นชั่วคราวไม่ให้ consumer อื่นเห็น ระยะเวลานี้คือ **visibility timeout** (ค่า default 30 วินาที, ตั้งได้ 0 วินาที ถึง 12 ชั่วโมง) ถ้า consumer ประมวลผลเสร็จและลบ message ก่อนหมดเวลา ก็จบ แต่ถ้าหมดเวลาก่อน message จะกลับมา visible และอาจถูกประมวลผลซ้ำ"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้าประมวลผลนานกว่า timeout ให้เรียก **ChangeMessageVisibility** เพื่อขยายเวลา",
            "**Message retention** — เก็บ message ใน queue ค่า default **4 วัน** ปรับได้ตั้งแต่ 60 วินาที ถึง **14 วัน**; เกินกว่านี้ message ถูกลบทิ้ง",
            "**Delay queue / DelaySeconds** — ซ่อน message ใหม่ตั้งแต่แรกก่อนให้ consumer เห็น สูงสุด **15 นาที (900 วินาที)**"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "แยกให้ออก: **Delay queue** ซ่อน message ตั้งแต่เพิ่งส่งเข้ามา (ก่อน consume ครั้งแรก) ส่วน **visibility timeout** ซ่อน message หลังจากที่ consumer รับไปแล้ว ข้อสอบชอบสลับสองอันนี้ และ FIFO ตั้ง per-message delay ไม่ได้ (ได้แค่ระดับ queue)",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "sqs-dlq-polling",
      "no": "05",
      "title": "DLQ, Redrive Policy และ Long vs Short Polling",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Dead Letter Queue (DLQ)** คือ queue สำรองที่รับ message ซึ่งประมวลผลล้มเหลวซ้ำหลายครั้ง โดยตั้ง **redrive policy** ที่ source queue กำหนด **maxReceiveCount** เมื่อ ReceiveCount ของ message เกินค่านี้ SQS จะย้าย message ไป DLQ เพื่อแยกออกมาวิเคราะห์ ภายหลังใช้ **redrive feature** ส่งกลับ source queue ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**DLQ ของ FIFO queue ต้องเป็น FIFO** และ DLQ ของ Standard queue ต้องเป็น **Standard**",
            "ควรตั้ง retention ของ DLQ ให้นาน (เช่น 14 วัน) เพื่อมีเวลา debug",
            "**Long polling** — consumer รอจนมี message หรือครบ wait time (ReceiveMessageWaitTimeSeconds 1-20 วินาที, สูงสุด 20s) ลด empty responses และลด API cost",
            "**Short polling** — return ทันที (WaitTimeSeconds = 0) แม้ไม่มี message ทำให้ API call ถี่และเปลือง"
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"deadLetterTargetArn\": \"arn:aws:sqs:us-east-1:111122223333:MyDLQ\",\n  \"maxReceiveCount\": 5\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เจอโจทย์ว่า \"ลด empty receives / ลดค่าใช้จ่ายในการ poll\" ตอบ **Long polling** เสมอ และจำว่า max wait time ของ long polling คือ **20 วินาที**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "sqs-large-fifo",
      "no": "06",
      "title": "Message Size, Extended Client และ FIFO Dedup/Group",
      "blocks": [
        {
          "type": "paragraph",
          "text": "SQS message มีขนาดสูงสุด **1 MiB** (AWS ขยายจาก **256 KB** เป็น 1 MiB เมื่อ ส.ค. 2025 ทั้ง Standard และ FIFO และ Lambda event source mapping รองรับ 1 MiB แล้ว — **ข้อสอบ/เนื้อหาเก่าอาจยังบอก 256 KB**) ถ้าต้องส่ง payload ใหญ่กว่านั้น คำตอบยังคงเป็น **SQS Extended Client Library** (Java) ที่เก็บ payload จริงไว้ใน **S3** แล้วส่งเฉพาะ reference/metadata ผ่าน queue (รองรับได้ถึง **2 GB**)"
        },
        {
          "type": "heading",
          "text": "FIFO Deduplication และ Message Group"
        },
        {
          "type": "bulletList",
          "items": [
            "**MessageDeduplicationId** — ระบุ id เพื่อ dedup; ภายใน **deduplication interval 5 นาที** message ที่มี id เดียวกันจะถูกมองว่าซ้ำและถูกทิ้ง",
            "**Content-based deduplication** — ทางเลือกที่ให้ SQS คำนวณ SHA-256 hash ของ body เป็น dedup id อัตโนมัติ",
            "**MessageGroupId** — จัดกลุ่ม message ที่ต้องเรียงลำดับร่วมกัน; group เดียวกันเรียงตามลำดับ, ต่าง group ประมวลผลขนานกันได้ (เพิ่ม parallelism)"
          ]
        },
        {
          "type": "code",
          "text": "aws sqs send-message \\\n  --queue-url https://sqs.us-east-1.amazonaws.com/1111/orders.fifo \\\n  --message-body '{\"orderId\":\"A123\"}' \\\n  --message-group-id \"customer-42\" \\\n  --message-deduplication-id \"A123-create\"",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**SNS ยังจำกัด message ไว้ที่ 256 KB** ส่วน SQS ปัจจุบันคือ **1 MiB** (ข้อสอบเก่าอาจถือว่าทั้งคู่เป็น 256 KB เท่ากัน) อย่าตอบว่า SNS ไม่มี limit สำหรับ payload ใหญ่เกิน limit ให้คิดถึง **Extended Client + S3** (มีทั้งของ SQS และ SNS, สูงสุด 2 GB)",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "sns-fanout",
      "no": "07",
      "title": "SNS — Topics, Subscriptions และ Fan-out",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**SNS** เป็น pub/sub: producer **publish** message ไปยัง **topic** ครั้งเดียว แล้ว SNS **push** ไปยังทุก **subscription** ที่ subscribe กับ topic นั้น subscriber อาจเป็น SQS, Lambda, HTTP/S endpoint, email, SMS, mobile push หนึ่ง topic รองรับ subscriptions จำนวนมาก"
        },
        {
          "type": "heading",
          "text": "Fan-out Pattern: SNS + SQS"
        },
        {
          "type": "paragraph",
          "text": "แทนที่จะให้ producer ส่งตรงไปทุก queue เอง ให้ publish ไป **SNS topic** ครั้งเดียว แล้วให้หลาย **SQS queue** subscribe เข้ากับ topic แต่ละ queue จะได้สำเนา message ของตัวเอง ข้อดีคือ message **persist** อยู่ใน SQS (ไม่หายถ้า consumer ล่ม), retry/DLQ ได้, และเพิ่ม subscriber ใหม่ภายหลังได้โดยไม่แตะ producer"
        },
        {
          "type": "code",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Principal\": { \"Service\": \"sns.amazonaws.com\" },\n    \"Action\": \"sqs:SendMessage\",\n    \"Resource\": \"arn:aws:sqs:us-east-1:1111:MyQueue\",\n    \"Condition\": {\n      \"ArnEquals\": { \"aws:SourceArn\": \"arn:aws:sns:us-east-1:1111:MyTopic\" }\n    }\n  }]\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "การให้ SNS ส่งลง SQS ได้ต้องตั้ง **SQS access policy (resource-based policy)** ที่อนุญาต SNS service เป็น principal (ดูตัวอย่างด้านบน) ไม่ใช่การใส่ IAM role ที่ SNS โดยเฉพาะกรณี cross-account นี่เป็นจุดที่ข้อสอบชอบหลอก",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "sns-fifo-filtering",
      "no": "08",
      "title": "SNS FIFO Topics และ Message Filtering",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**SNS FIFO topic** ให้ทั้ง **ordering** และ **deduplication** เหมือน SQS FIFO ใช้ **MessageGroupId** และ deduplication id (หรือ content-based dedup) แต่มีข้อจำกัดสำคัญคือ subscribe ได้เฉพาะ **SQS FIFO queue** เท่านั้น (ไม่รองรับ Lambda/HTTP/email โดยตรง)"
        },
        {
          "type": "heading",
          "text": "Message Filtering"
        },
        {
          "type": "paragraph",
          "text": "แต่ละ subscription สามารถมี **filter policy** (JSON) เพื่อรับเฉพาะ message ที่ตรงเงื่อนไข โดย default ตรวจจาก **message attributes** (ตั้ง FilterPolicyScope เป็น MessageBody เพื่อตรวจ body ได้) ช่วยให้ใช้ topic เดียวแต่แยกการรับของแต่ละ subscriber แทนการสร้างหลาย topic"
        },
        {
          "type": "code",
          "text": "{\n  \"order_status\": [\"placed\", \"shipped\"],\n  \"region\": [{ \"prefix\": \"ap-\" }]\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์: \"subscriber แต่ละตัวต้องการรับเฉพาะ message บางประเภทจาก topic เดียว\" ตอบ **SNS message filtering ด้วย filter policy** อย่าไปตอบสร้างหลาย topic ซึ่งจัดการยากกว่า",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "kinesis-data-streams",
      "no": "09",
      "title": "Kinesis Data Streams — Shards, Capacity, Consumers",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Kinesis Data Streams** ใช้ ingest streaming data ปริมาณมหาศาลแบบ real-time ข้อมูลถูกแบ่งเป็น **shards** producer ส่ง record พร้อม **partition key** ซึ่งถูก hash เพื่อกำหนด shard ปลายทาง record ที่มี partition key เดียวกันจะไปอยู่ shard เดียวกันและรักษา **ordering** ภายใน shard นั้น (เรียงด้วย sequence number ที่ Kinesis กำหนดให้)"
        },
        {
          "type": "bulletList",
          "items": [
            "แต่ละ shard เขียนได้ **1 MB/s หรือ 1,000 records/s**, อ่าน (classic) **2 MB/s** แชร์กันทุก consumer",
            "เกิน limit จะเจอ **ProvisionedThroughputExceededException** แก้ด้วย partition key ที่กระจายดี และ/หรือ resharding",
            "**Retention** — default **24 ชั่วโมง**, ขยายได้สูงสุด **365 วัน**; consumer **replay** ข้อมูลได้",
            "**Enhanced fan-out** — consumer แต่ละตัวได้ dedicated **2 MB/s ต่อ shard** ผ่าน HTTP/2 push (SubscribeToShard) ไม่ต้องแย่ง throughput กัน เหมาะกับ consumer หลายตัว latency ต่ำ"
          ]
        },
        {
          "type": "heading",
          "text": "Shared (Classic) Fan-out vs Enhanced Fan-out"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "Shared / Classic fan-out",
            "Enhanced fan-out"
          ],
          "rows": [
            [
              "Read throughput",
              "**2 MB/s ต่อ shard รวมกันทุก consumer** (3 consumers ≈ 666 KB/s ต่อตัว)",
              "**2 MB/s ต่อ shard ต่อ consumer** (dedicated ไม่แย่งกัน)"
            ],
            [
              "รูปแบบการอ่าน",
              "Pull — consumer poll ด้วย `GetRecords` (HTTP)",
              "Push — Kinesis ส่งให้ผ่าน `SubscribeToShard` (HTTP/2)"
            ],
            [
              "API limit",
              "`GetRecords` ได้ **5 calls/s ต่อ shard** (รวมทุก consumer)",
              "ไม่ต้อง poll; ต้อง register consumer ก่อน (`RegisterStreamConsumer`) — default สูงสุด 20 consumers ต่อ stream"
            ],
            [
              "Latency",
              "~**200 ms** (consumer เดียว) เพิ่มเป็น ~1,000 ms เมื่อมี 5 consumers",
              "~**70 ms** แม้มีหลาย consumer"
            ],
            [
              "ค่าใช้จ่าย",
              "ถูกกว่า (ไม่มีค่าเพิ่ม)",
              "มีค่า data retrieval + consumer-shard hour เพิ่ม"
            ]
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **Shared/Classic** เมื่อ consumer น้อย (เช่น 1–3 ตัว), รับ latency ~200 ms ได้ และต้องการประหยัด",
            "ใช้ **Enhanced fan-out** เมื่อมี **consumer หลาย application อ่าน stream เดียวกัน**, ต้องการ **latency ต่ำ** หรือ consumer แย่ง throughput กันจนอ่านไม่ทัน",
            "**KCL 2.x ขึ้นไป** ใช้ enhanced fan-out ได้โดยอัตโนมัติ และ **Lambda event source mapping** ตั้งให้ใช้ EFO consumer ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: เพิ่ม consumer แล้วอ่านช้าลง",
          "body": "ถ้าโจทย์บอกว่า **เพิ่ม consumer application ตัวใหม่แล้ว consumer เดิมอ่านช้าลง / เจอ ReadProvisionedThroughputExceeded** แปลว่ากำลังแย่ง 2 MB/s และ 5 GetRecords/s ต่อ shard กันอยู่ → คำตอบคือ **Enhanced fan-out** ไม่ใช่เพิ่ม retention หรือเปลี่ยนไป Firehose"
        },
        {
          "type": "subCard",
          "title": "Provisioned vs On-demand mode",
          "desc": "**Provisioned** — กำหนด/ปรับจำนวน shard เอง จ่ายต่อ shard เหมาะกับโหลดที่คาดเดาได้ ส่วน **On-demand** — Kinesis scale capacity อัตโนมัติตาม throughput ไม่ต้องบริหาร shard จ่ายตามการใช้งาน เหมาะกับโหลดที่คาดเดายาก"
        },
        {
          "type": "subCard",
          "title": "KCL (Kinesis Client Library)",
          "desc": "ไลบรารีฝั่ง consumer ที่จัดการ **shard assignment**, **checkpointing** ความคืบหน้า (เก็บ state ใน **DynamoDB** table), และ **load balancing** ระหว่างหลาย worker instances ทำให้ scale การอ่านได้ง่าย"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ProvisionedThroughputExceededException มักเกิดจาก **hot shard** (partition key กระจุกตัว) ไม่ใช่แค่ shard น้อยไป ถ้าโจทย์บอกว่าเพิ่ม shard แล้วยังเจอปัญหา ให้คิดถึงการกระจาย partition key ให้หลากหลายขึ้นด้วย",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "kinesis-firehose",
      "no": "10",
      "title": "Amazon Data Firehose",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Data Firehose** (ชื่อเดิม Kinesis Data Firehose — ข้อสอบเก่าอาจใช้ชื่อนี้) เป็น fully managed service สำหรับโหลด streaming data ไปยังปลายทางแบบ **near-real-time** (ไม่ใช่ real-time แท้) เพราะมี buffering ตาม **buffer size** หรือ **buffer interval** ไม่ต้องบริหาร shard และ **ไม่เก็บข้อมูลถาวร** (no storage/replay ต่างจาก Data Streams)"
        },
        {
          "type": "bulletList",
          "items": [
            "Destinations: **Amazon S3**, **Amazon Redshift** (ผ่าน S3), **Amazon OpenSearch**, **Splunk**, และ HTTP endpoints/third-party",
            "รองรับ data transformation ด้วย **Lambda** และแปลงรูปแบบ (เช่น เป็น Parquet/ORC) ก่อนเขียนลง S3",
            "จ่ายตามปริมาณข้อมูลที่ส่ง (pay-as-you-go) ไม่มี provisioning capacity"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "Data Streams",
            "Data Firehose"
          ],
          "rows": [
            [
              "ลักษณะ",
              "Real-time, manage shards",
              "Near-real-time, fully managed"
            ],
            [
              "Storage/Replay",
              "เก็บตาม retention, replay ได้",
              "ไม่เก็บ, ส่งไป destination เลย"
            ],
            [
              "Consumer",
              "custom (KCL/Lambda ฯลฯ)",
              "destination ที่กำหนด (S3/Redshift/OpenSearch...)"
            ],
            [
              "Scaling",
              "shard / on-demand",
              "auto, ไม่มี shard"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เจอคำว่า \"load streaming data into S3/Redshift/OpenSearch แบบ near-real-time โดยไม่อยากบริหารโครงสร้าง\" ตอบ **Firehose** ทันที ถ้าต้องการ custom processing / replay / multiple consumers ให้เลือก **Data Streams**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "managed-flink",
      "no": "11",
      "title": "Amazon Managed Service for Apache Flink",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Managed Service for Apache Flink** (ชื่อเดิม **Kinesis Data Analytics** — เปลี่ยนชื่อเมื่อ ส.ค. 2023 ข้อสอบเก่าอาจใช้ชื่อเดิม) คือบริการ fully managed สำหรับ **real-time stream processing** ด้วย framework **Apache Flink** ใช้วิเคราะห์/แปลงข้อมูลที่ไหลเข้ามาแบบต่อเนื่อง เช่น aggregation ตาม time window, anomaly detection, join stream แบบ real-time"
        },
        {
          "type": "bulletList",
          "items": [
            "เขียน application ด้วย **Java, Scala, Python** หรือ **SQL** (Flink SQL / Table API); มี **Studio notebooks** (Apache Zeppelin) สำหรับ query แบบ interactive",
            "**Sources** หลัก: **Kinesis Data Streams** และ **Amazon MSK** (Kafka) — **อ่านจาก Firehose โดยตรงไม่ได้**",
            "**Sinks**: Kinesis Data Streams, Amazon Data Firehose, S3, OpenSearch, DynamoDB ฯลฯ ผ่าน Flink connectors",
            "AWS จัดการ compute ให้ (provision + **auto scaling** ตาม KPU), มี **checkpoints/snapshots** เพื่อ fault tolerance แบบ exactly-once state, จ่ายตามที่ใช้",
            "แอป **Kinesis Data Analytics for SQL** แบบเก่าถูก deprecate แล้ว — งานใหม่ให้ใช้ Managed Service for Apache Flink"
          ]
        },
        {
          "type": "code",
          "text": "-- Flink SQL: นับ order ต่อ 1 นาทีแบบ real-time จาก Kinesis stream\nSELECT\n  TUMBLE_START(order_time, INTERVAL '1' MINUTE) AS window_start,\n  COUNT(*) AS order_count\nFROM orders_stream\nGROUP BY TUMBLE(order_time, INTERVAL '1' MINUTE);",
          "lang": "sql"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "แยกบทบาท 3 ตัวให้ออก: **Data Streams = ingest + เก็บ + replay**, **Managed Service for Apache Flink = ประมวลผล/วิเคราะห์ stream แบบ real-time (window, aggregation)**, **Data Firehose = โหลดข้อมูลไปปลายทาง (S3/Redshift/OpenSearch) แบบ near-real-time** ถ้าโจทย์บอก \"real-time analytics ด้วย SQL/Flink บน Kinesis หรือ MSK\" → ตอบ **Managed Service for Apache Flink**"
        }
      ]
    },
    {
      "id": "ordering-comparison",
      "no": "12",
      "title": "Ordering และตารางเปรียบเทียบ SQS vs SNS vs Kinesis",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เรื่อง **ordering** เป็นจุดตัดสินใจสำคัญ: **SQS FIFO** เรียงตาม message group, **SNS FIFO** เรียงตาม message group (ต้องคู่กับ SQS FIFO), และ **Kinesis** เรียงภายใน shard ตาม partition key ส่วน SQS Standard และ SNS Standard ไม่รับประกันลำดับ"
        },
        {
          "type": "comparison",
          "headers": [
            "มุมมอง",
            "SQS",
            "SNS",
            "Kinesis Data Streams"
          ],
          "rows": [
            [
              "รูปแบบ",
              "Queue (pull/consume แล้วลบ)",
              "Pub/Sub (push, fan-out)",
              "Streaming (อ่านซ้ำได้)"
            ],
            [
              "Consumers",
              "หลายตัวแชร์ queue, message ถูก 1 consumer",
              "หลาย subscribers ได้สำเนา",
              "หลาย consumers อ่าน record ชุดเดียวกัน"
            ],
            [
              "Persistence",
              "ลบหลัง consume",
              "ไม่เก็บ (push ทันที)",
              "เก็บตาม retention (24h-365d)"
            ],
            [
              "Ordering",
              "FIFO เท่านั้น",
              "FIFO เท่านั้น",
              "ภายใน shard ตาม partition key"
            ],
            [
              "Use case",
              "Decouple/buffer งาน async",
              "Notify many / fan-out",
              "Big data streaming/analytics/replay"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำสรุปสั้น: **SQS = decouple + buffer**, **SNS = fan-out/notify many**, **Kinesis = real-time streaming + replay + ordering ปริมาณมาก** ถ้าต้องการ fan-out ที่ message ไม่หายและ retry ได้ ใช้ **SNS + SQS** ร่วมกัน",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "api-details",
      "title": "Batch APIs & Kinesis Producer/Consumer Details",
      "blocks": [
        {
          "type": "heading",
          "text": "SQS"
        },
        {
          "type": "bulletList",
          "items": [
            "**SendMessageBatch / DeleteMessageBatch / ChangeMessageVisibilityBatch**: ส่งหลายข้อความใน call เดียว (สูงสุด **10 ข้อความ**) ลดจำนวน API call และค่าใช้จ่าย",
            "**PurgeQueue**: ลบข้อความทั้งหมดใน queue (ใช้ตอน test)",
            "**ReceiveMessage**: `MaxNumberOfMessages` default 1 สูงสุด 10"
          ]
        },
        {
          "type": "heading",
          "text": "Kinesis Data Streams"
        },
        {
          "type": "bulletList",
          "items": [
            "**PutRecords** ส่งหลาย record ต่อ call เพื่อเพิ่ม throughput และ **KPL (Kinesis Producer Library)** ช่วย batch/retry/aggregate ฝั่ง producer",
            "**Lambda เป็น consumer**: ประมวลผลได้ถึง **10 batch พร้อมกันต่อ shard** ด้วย **ParallelizationFactor** (ลำดับของ record ยังคงต่อ partition key)",
            "**Shard split / merge**: split shard ที่ร้อน (hot) เพิ่ม capacity, merge shard ที่เย็น (cold) ลดค่าใช้จ่าย"
          ]
        }
      ],
      "no": "13"
    },
    {
      "id": "messaging-security-scaling",
      "title": "Security, Scaling & Publishers",
      "blocks": [
        {
          "type": "heading",
          "text": "Security (SQS / SNS / Kinesis)"
        },
        {
          "type": "bulletList",
          "items": [
            "**In-flight**: ใช้ **HTTPS**  |  **At-rest**: **SSE-SQS** หรือ **SSE-KMS** (SQS/SNS) และ **KMS** (Kinesis)  |  **Client-side encryption** ทำเองได้",
            "**Access control**: **IAM policy** และ **resource-based policy** (เช่น SQS access policy สำหรับ **cross-account** หรือให้ SNS/S3 ส่งข้อความเข้า queue)",
            "**Kinesis** รองรับ **VPC endpoint** เพื่อไม่ต้องออก internet"
          ]
        },
        {
          "type": "heading",
          "text": "SQS + ASG"
        },
        {
          "type": "bulletList",
          "items": [
            "Scale ASG ตามความยาว queue: ส่ง **`ApproximateNumberOfMessages`** (หรือต่อ instance) -> **CloudWatch alarm** -> **scaling policy** ของ ASG"
          ]
        },
        {
          "type": "heading",
          "text": "Lambda กับ SQS"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้ง **visibility timeout ของ queue = อย่างน้อย 6 เท่าของ timeout ฟังก์ชัน** (บวก batch window)",
            "**Standard queue**: Lambda เริ่ม **5 batch พร้อมกัน** แล้วเพิ่มได้ถึง **300 concurrent invokes ต่อนาที** สูงสุด **1,250** (ใช้ **provisioned mode** ถ้าต้องมากกว่านั้น) และตั้ง **Maximum concurrency** จำกัดได้  |  **FIFO**: scale ตามจำนวน **message group** ที่ active"
          ]
        },
        {
          "type": "heading",
          "text": "SNS publishers & S3 events"
        },
        {
          "type": "bulletList",
          "items": [
            "ผู้ publish เข้า SNS ได้ เช่น **CloudWatch alarm, ASG, S3, CloudFormation, AWS Budgets**",
            "ส่ง **S3 event ไปหลาย queue** ได้ด้วย **SNS fan-out** (S3 ส่งเข้า topic เดียว แล้ว topic แยกไปหลาย SQS) เพราะ S3 event rule ซ้ำ event+prefix เดียวกันไม่ได้",
            "**SNS mobile push**: ใช้ platform application + endpoint (GCM/FCM, APNS, ADM)"
          ]
        }
      ],
      "no": "14"
    }
  ],
  "questions": [
    {
      "q": "แอปพลิเคชันส่ง message ไปยัง SQS Standard queue ทีมพบว่าบาง message ถูกประมวลผลซ้ำสองครั้ง สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?",
      "options": [
        "SQS Standard รับประกัน exactly-once delivery จึงเป็นบั๊กของแอป",
        "Visibility timeout ตั้งไว้นานเกินไปทำให้ส่งซ้ำ",
        "Message retention หมดอายุทำให้ส่งใหม่",
        "SQS Standard เป็น at-least-once delivery จึงอาจส่ง message ซ้ำได้ในบางครั้ง"
      ],
      "answerIndex": 3,
      "explanation": "SQS Standard queue ให้การรับประกันแบบ at-least-once delivery หมายความว่า message อาจถูกส่ง (และประมวลผล) มากกว่าหนึ่งครั้งได้ ดังนั้น consumer ต้องออกแบบให้ idempotent ข้อ A ผิดเพราะมีแต่ FIFO queue ที่ให้ exactly-once processing ข้อ C/D ไม่เกี่ยวกับการ duplicate โดยตรง"
    },
    {
      "q": "Consumer ดึง message จาก SQS มาประมวลผลแต่ใช้เวลานานกว่า visibility timeout ที่ตั้งไว้ จะเกิดอะไรขึ้น?",
      "options": [
        "Message จะกลับมาปรากฏใน queue และ consumer อื่นอาจดึงไปประมวลผลซ้ำ",
        "Message จะถูกลบออกจาก queue โดยอัตโนมัติ",
        "Message จะถูกย้ายไป DLQ ทันที",
        "SQS จะ extend timeout ให้อัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "เมื่อ visibility timeout หมดก่อนที่ consumer จะ DeleteMessage สำเร็จ message จะกลับมา visible อีกครั้งและ consumer ตัวอื่นสามารถรับไปประมวลผลได้ (double processing) วิธีแก้คือเรียก ChangeMessageVisibility เพื่อขยายเวลา หรือตั้ง timeout ให้เหมาะสม"
    },
    {
      "q": "ต้องการให้ consumer ลด empty responses และลดจำนวน API call เมื่อ poll SQS ควรใช้วิธีใด?",
      "options": [
        "เปิด Short polling โดยตั้ง WaitTimeSeconds = 0",
        "เปิด Long polling โดยตั้ง ReceiveMessageWaitTimeSeconds 1-20 วินาที",
        "เพิ่มจำนวน shard",
        "ลด visibility timeout ให้เป็น 0"
      ],
      "answerIndex": 1,
      "explanation": "Long polling (ReceiveMessageWaitTimeSeconds ระหว่าง 1-20 วินาที ค่าสูงสุด 20s) ทำให้ SQS รอจนกว่าจะมี message หรือครบเวลา ช่วยลด empty responses และลด API calls/ค่าใช้จ่าย ขณะที่ short polling (WaitTimeSeconds=0) จะ return ทันทีแม้ไม่มี message"
    },
    {
      "q": "ระบบต้องการให้ order processing ทำตามลำดับที่ลูกค้าส่งเข้ามาอย่างเคร่งครัด และไม่มี message ซ้ำ ควรใช้บริการใด?",
      "options": [
        "SQS Standard queue",
        "SQS FIFO queue",
        "SNS Standard topic",
        "Amazon Data Firehose"
      ],
      "answerIndex": 1,
      "explanation": "SQS FIFO queue รับประกัน ordering (First-In-First-Out) ภายใน message group และ exactly-once processing ผ่าน deduplication ข้อ A ไม่รับประกันลำดับ ข้อ C SNS Standard ก็ไม่รับประกันลำดับ ข้อ D Firehose ไม่ใช่ queue สำหรับ consumer แบบนี้"
    },
    {
      "q": "FIFO queue ใช้พารามิเตอร์ใดเพื่อรับประกันว่า message ภายในกลุ่มเดียวกันจะถูกประมวลผลตามลำดับและกระจายโหลดข้ามหลายกลุ่มได้?",
      "options": [
        "MessageGroupId",
        "MessageDeduplicationId",
        "ReceiptHandle",
        "PartitionKey"
      ],
      "answerIndex": 0,
      "explanation": "MessageGroupId ใช้จัดกลุ่ม message ที่ต้องเรียงลำดับร่วมกันใน FIFO queue message ที่มี group id เดียวกันจะถูกส่งตามลำดับ ส่วนต่าง group สามารถประมวลผลพร้อมกันได้ MessageDeduplicationId ใช้สำหรับ dedup ไม่ใช่ ordering"
    },
    {
      "q": "ต้องส่ง message ขนาด 5 MB ผ่าน SQS ควรทำอย่างไรเนื่องจาก SQS มีข้อจำกัดขนาด message?",
      "options": [
        "ใช้ SQS Extended Client Library เก็บ payload ใน S3 และส่ง reference ผ่าน SQS",
        "บีบอัด message ให้เหลือต่ำกว่า limit เสมอ",
        "แบ่งเป็นหลาย queue",
        "เปลี่ยนไปใช้ SNS ซึ่งไม่มี limit"
      ],
      "answerIndex": 0,
      "explanation": "SQS message มีขนาดสูงสุด 1 MiB (เดิม 256 KB — ข้อสอบเก่าอาจใช้ตัวเลขนี้) หากต้องส่ง payload ใหญ่กว่านั้นให้ใช้ SQS Extended Client Library (Java) ที่เก็บ payload จริงใน S3 (สูงสุด 2 GB) และส่งเฉพาะ metadata/reference ผ่าน queue ข้อ A บีบอัดไม่ได้รับประกันว่าจะเล็กพอเสมอ ข้อ D SNS มี limit 256 KB"
    },
    {
      "q": "DLQ (Dead Letter Queue) ใน SQS ทำงานอย่างไร?",
      "options": [
        "ย้าย message ไป DLQ เมื่อ ReceiveCount เกินค่า maxReceiveCount ที่กำหนดใน redrive policy",
        "ลบ message ที่ประมวลผลล้มเหลวทิ้งทันที",
        "ส่ง message ที่ล้มเหลวกลับไปยัง producer",
        "เก็บเฉพาะ message ที่ประมวลผลสำเร็จ"
      ],
      "answerIndex": 0,
      "explanation": "DLQ ใช้รับ message ที่ถูกรับซ้ำจน ReceiveCount เกิน maxReceiveCount ที่กำหนดใน redrive policy ของ source queue ช่วยแยก message ที่มีปัญหาออกมาวิเคราะห์ ภายหลังใช้ redrive feature ส่งกลับ source queue ได้ สำคัญ: DLQ ของ FIFO ต้องเป็น FIFO และ Standard ต้องเป็น Standard"
    },
    {
      "q": "ต้องการให้ message ที่เพิ่งส่งเข้า SQS ยังไม่ถูก consumer มองเห็นเป็นเวลา 30 วินาที ควรใช้ฟีเจอร์ใด?",
      "options": [
        "Visibility timeout",
        "Message retention period",
        "Long polling",
        "Delay queue (DelaySeconds)"
      ],
      "answerIndex": 3,
      "explanation": "Delay queue / DelaySeconds ทำให้ message ใหม่ถูกซ่อนจาก consumer ตามเวลาที่กำหนด (สูงสุด 15 นาที / 900 วินาที) ต่างจาก visibility timeout ที่มีผลหลังจาก consumer รับ message แล้ว ใน Standard queue สามารถ override per-message ได้ ส่วน FIFO ตั้ง per-message delay ไม่ได้ (ตั้งระดับ queue เท่านั้น)"
    },
    {
      "q": "สถาปัตยกรรมต้องการให้ event หนึ่งถูกส่งไปประมวลผลโดยหลายระบบพร้อมกัน (fan-out) แต่ละระบบมี queue ของตัวเองและไม่สูญหาย ควรออกแบบอย่างไร?",
      "options": [
        "ส่งตรงจาก producer ไปยังทุก SQS queue เอง",
        "ใช้ Amazon Data Firehose ส่งไปหลาย destination",
        "ใช้ SNS topic เป็น fan-out แล้ว subscribe หลาย SQS queue เข้ากับ topic",
        "ใช้ SQS หนึ่ง queue แล้วให้ consumer ทุกตัวอ่านพร้อมกัน"
      ],
      "answerIndex": 2,
      "explanation": "Fan-out pattern ที่แนะนำคือ SNS + SQS: ส่ง message ไป SNS topic ครั้งเดียว แล้วให้หลาย SQS queue subscribe เข้ากับ topic แต่ละ queue ได้สำเนาของ message ทำให้ระบบ decouple และ message ไม่สูญหาย (persistent ใน SQS) ข้อ D ผิดเพราะ SQS message ถูกลบหลัง consume ตัวเดียว"
    },
    {
      "q": "ในการทำ SNS + SQS fan-out ข้าม account ต้องตั้งค่าอะไรเพื่อให้ SNS ส่ง message ลง SQS ได้?",
      "options": [
        "IAM role บน SNS เท่านั้น",
        "เปิด encryption บน SQS",
        "เปลี่ยน SQS เป็น FIFO",
        "SQS Access Policy (resource-based policy) ที่อนุญาตให้ SNS topic ส่ง message ได้"
      ],
      "answerIndex": 3,
      "explanation": "ต้องตั้ง SQS access policy (resource-based) ที่อนุญาต principal เป็น SNS service และ Condition ตรวจ aws:SourceArn = topic ARN เพื่อให้ topic ส่ง message ลง queue ได้ โดยเฉพาะกรณีข้าม account นี่เป็น resource policy ไม่ใช่ IAM role ฝั่ง SNS"
    },
    {
      "q": "ต้องการให้ subscriber แต่ละตัวรับเฉพาะ message บางประเภทจาก SNS topic เดียวกัน (เช่น order ที่ state = placed เท่านั้น) ควรใช้ฟีเจอร์ใด?",
      "options": [
        "สร้าง topic แยกตามทุกประเภท",
        "ใช้ Kinesis partition key",
        "SNS message filtering ด้วย filter policy บน subscription",
        "ใช้ SQS message group id"
      ],
      "answerIndex": 2,
      "explanation": "SNS message filtering ให้กำหนด filter policy (JSON) บนแต่ละ subscription เพื่อให้ subscriber รับเฉพาะ message ที่ตรงเงื่อนไขตาม message attributes (หรือ message body) ช่วยลดความซับซ้อนแทนการสร้างหลาย topic"
    },
    {
      "q": "Kinesis Data Streams ใช้สิ่งใดในการกำหนดว่า record จะถูกส่งไปยัง shard ใด และรับประกัน ordering ภายใน shard?",
      "options": [
        "MessageGroupId",
        "Sequence number ที่ producer กำหนดเอง",
        "Partition key",
        "Shard iterator"
      ],
      "answerIndex": 2,
      "explanation": "Partition key ถูก hash เพื่อกำหนด shard ปลายทาง record ที่มี partition key เดียวกันจะไปอยู่ shard เดียวกันและรักษา ordering ภายใน shard นั้น Sequence number ถูกกำหนดโดย Kinesis ไม่ใช่ producer และใช้เรียงลำดับภายใน shard"
    },
    {
      "q": "แอปมี consumer หลายตัวอ่านจาก Kinesis Data Stream เดียวกันและต้องการ throughput อ่านสูง 2 MB/s ต่อ consumer ต่อ shard โดยไม่แย่ง throughput กัน ควรใช้อะไร?",
      "options": [
        "Classic/shared fan-out ปกติ",
        "เพิ่ม retention period",
        "Enhanced fan-out (dedicated 2 MB/s per consumer per shard ผ่าน HTTP/2 push)",
        "ใช้ Amazon Data Firehose แทน"
      ],
      "answerIndex": 2,
      "explanation": "Enhanced fan-out ให้ throughput อ่านแบบ dedicated 2 MB/s ต่อ consumer ต่อ shard ผ่าน HTTP/2 push (SubscribeToShard) จึงไม่ต้องแชร์ 2 MB/s กับ consumer อื่น เหมาะกับ consumer จำนวนมากที่ต้อง latency ต่ำ ส่วน classic fan-out จะแชร์ 2 MB/s ต่อ shard ร่วมกันทุก consumer"
    },
    {
      "q": "Kinesis Data Streams ในโหมด provisioned แต่ละ shard มี write throughput สูงสุดเท่าใด?",
      "options": [
        "1 MB/s หรือ 1,000 records/s",
        "2 MB/s หรือ 2,000 records/s",
        "5 MB/s หรือ 5,000 records/s",
        "10 MB/s หรือ 10,000 records/s"
      ],
      "answerIndex": 0,
      "explanation": "แต่ละ shard ใน provisioned mode รองรับการเขียน 1 MB/s หรือ 1,000 records/s และการอ่าน (classic) 2 MB/s ถ้าเขียนเกินจะเจอ ProvisionedThroughputExceededException ต้องเพิ่ม shard (resharding) หรือเปลี่ยนไป on-demand"
    },
    {
      "q": "ทีมไม่อยากบริหารจัดการจำนวน shard เองและโหลดคาดเดายาก ควรเลือก capacity mode ใดของ Kinesis Data Streams?",
      "options": [
        "Provisioned mode และตั้ง shard จำนวนมากเผื่อไว้",
        "ใช้ Firehose เพราะไม่มี shard",
        "ใช้ SQS แทน",
        "On-demand mode ที่ scale อัตโนมัติตาม throughput"
      ],
      "answerIndex": 3,
      "explanation": "On-demand mode ทำให้ Kinesis Data Streams ปรับ capacity อัตโนมัติตามปริมาณ traffic โดยไม่ต้องบริหาร shard เอง เหมาะกับ workload ที่คาดเดายาก จ่ายตามการใช้งาน ส่วน provisioned ต้องกำหนด/ปรับ shard เอง"
    },
    {
      "q": "Amazon Data Firehose มีลักษณะการส่งข้อมูลแบบใด และส่งไปที่ใดได้บ้าง?",
      "options": [
        "Real-time (millisecond) ส่งได้เฉพาะ Lambda",
        "Real-time ส่งได้เฉพาะ DynamoDB",
        "Near-real-time ส่งได้เฉพาะ S3 เท่านั้น",
        "Near-real-time (buffered) ส่งไป S3, Redshift, OpenSearch, และ destinations อื่นๆ"
      ],
      "answerIndex": 3,
      "explanation": "Amazon Data Firehose เป็น near-real-time (buffered ตาม buffer size หรือ buffer interval) แบบ fully managed ส่งข้อมูลไป destinations เช่น S3, Amazon Redshift, Amazon OpenSearch, Splunk และ HTTP endpoint อื่นๆ ไม่ต้องบริหาร shard และไม่เก็บข้อมูลถาวร (ต่างจาก Data Streams)"
    },
    {
      "q": "ความแตกต่างหลักด้านการเก็บข้อมูลระหว่าง Kinesis Data Streams กับ SQS คืออะไร?",
      "options": [
        "ทั้งคู่ลบ message หลัง consume เหมือนกัน",
        "SQS เก็บได้นานกว่า Kinesis เสมอ",
        "Kinesis ไม่สามารถ replay ข้อมูลได้",
        "Kinesis เก็บ data ตาม retention (อ่านซ้ำได้/replay) ส่วน SQS ลบ message หลัง consume สำเร็จ"
      ],
      "answerIndex": 3,
      "explanation": "Kinesis Data Streams เก็บ records ตาม retention period (ค่าเริ่มต้น 24 ชั่วโมง ขยายได้สูงสุด 365 วัน) และ consumer สามารถอ่านซ้ำ/replay ได้ ส่วน SQS เมื่อ consumer ลบ message แล้วจะหายไป ไม่สามารถ replay เป็นจุดสำคัญในการเลือกใช้งาน"
    },
    {
      "q": "FIFO queue ตั้งค่า content-based deduplication ไว้ ถ้าส่ง message ที่มีเนื้อหาเหมือนกันสองครั้งภายใน 5 นาที จะเกิดอะไรขึ้น?",
      "options": [
        "ทั้งสอง message จะถูกส่งและประมวลผลทั้งคู่",
        "Message ที่สองจะถูกมองว่าซ้ำและไม่ถูกส่งซ้ำภายใน deduplication interval 5 นาที",
        "Message ทั้งคู่ถูกย้ายไป DLQ",
        "Queue จะ reject ทั้งสอง message"
      ],
      "answerIndex": 1,
      "explanation": "FIFO deduplication ใช้ MessageDeduplicationId (หรือ hash ของ body เมื่อเปิด content-based dedup) ภายใน deduplication interval 5 นาที message ที่มี dedup id เดียวกันจะถูกมองว่าซ้ำและถูกทิ้งไป ทำให้ได้ exactly-once processing"
    },
    {
      "q": "เลือกข้อที่ถูกต้องเกี่ยวกับ message retention ของ SQS",
      "options": [
        "ค่าเริ่มต้น 1 ชั่วโมง ปรับได้สูงสุด 7 วัน",
        "ค่าเริ่มต้น 14 วัน คงที่ปรับไม่ได้",
        "ค่าเริ่มต้น 24 ชั่วโมง ปรับได้สูงสุด 365 วัน",
        "ค่าเริ่มต้น 4 วัน ปรับได้ตั้งแต่ 60 วินาที ถึง 14 วัน"
      ],
      "answerIndex": 3,
      "explanation": "SQS message retention period ค่าเริ่มต้นคือ 4 วัน และสามารถปรับได้ตั้งแต่ 60 วินาที (1 นาที) จนถึง 14 วัน หาก message อยู่เกิน retention โดยไม่ถูก consume จะถูกลบทิ้ง ข้อ D คือค่าของ Kinesis ไม่ใช่ SQS"
    },
    {
      "q": "กำลังออกแบบ pipeline ที่ต้องการ ingest streaming data จำนวนมหาศาล, รองรับ multiple consumers อ่านข้อมูลชุดเดียวกันได้, และต้อง replay ข้อมูลย้อนหลังได้ ควรเลือกบริการใด?",
      "options": [
        "Kinesis Data Streams",
        "SQS Standard queue",
        "SNS topic",
        "SQS FIFO queue"
      ],
      "answerIndex": 0,
      "explanation": "Kinesis Data Streams เหมาะกับ big data streaming ingestion, รองรับ multiple consumers อ่าน record ชุดเดียวกัน (โดยเฉพาะกับ enhanced fan-out) และ replay ได้ตาม retention SQS เป็น message queue ที่ message หายหลัง consume และ SNS เป็น pub/sub ไม่เก็บ data ให้ replay"
    },
    {
      "q": "KCL (Kinesis Client Library) ช่วยจัดการอะไรให้ consumer application?",
      "options": [
        "บีบอัดข้อมูลก่อนส่งเข้า stream",
        "แปลง record เป็นรูปแบบ Parquet",
        "จัดการ IAM policy ให้อัตโนมัติ",
        "จัดการ shard assignment, checkpointing progress (ใน DynamoDB), และ load balancing ระหว่าง consumer instances"
      ],
      "answerIndex": 3,
      "explanation": "KCL ช่วยให้ consumer application อ่านจาก Data Streams โดยจัดการ shard discovery/assignment, การ checkpoint ความคืบหน้า (เก็บ state ใน DynamoDB table), และทำ load balancing เมื่อมีหลาย worker instances ทำให้ scale การอ่านได้ง่ายขึ้น"
    },
    {
      "q": "ข้อใดอธิบาย SNS FIFO topic ได้ถูกต้อง?",
      "options": [
        "subscribe อะไรก็ได้รวมถึง Lambda และ HTTP",
        "รับประกัน ordering และ deduplication และ subscribe ได้เฉพาะ SQS FIFO queue เท่านั้น",
        "ไม่รองรับ message filtering",
        "ไม่ต้องใช้ MessageGroupId"
      ],
      "answerIndex": 1,
      "explanation": "SNS FIFO topic ให้ ordering และ deduplication เหมือน SQS FIFO และต้อง subscribe ด้วย SQS FIFO queue เท่านั้น (endpoint type อื่นไม่รองรับ) ต้องใช้ MessageGroupId และ deduplication id/content-based dedup สามารถใช้ message filtering ได้"
    },
    {
      "q": "Producer เขียนข้อมูลเข้า shard เดิมเร็วเกินไปจนเจอ ProvisionedThroughputExceededException แนวทางแก้ที่เหมาะสมที่สุดคือ?",
      "options": [
        "ลด retention period",
        "กระจาย partition key ให้หลากหลายขึ้นและ/หรือเพิ่มจำนวน shard (หรือใช้ on-demand)",
        "เปลี่ยนไปใช้ short polling",
        "เพิ่ม visibility timeout"
      ],
      "answerIndex": 1,
      "explanation": "ProvisionedThroughputExceededException เกิดจาก hot shard (partition key กระจุก) หรือเกิน limit 1 MB/s ต่อ shard แก้โดยใช้ partition key ที่กระจายดีขึ้นเพื่อไม่ให้กระจุกใน shard เดียว และ/หรือเพิ่มจำนวน shard (resharding) หรือเปลี่ยนเป็น on-demand mode ส่วน retention/polling/visibility ไม่เกี่ยวกับ write throughput"
    },
    {
      "q": "Kinesis Data Stream มี consumer application 2 ตัวอ่านอยู่แบบปกติ เมื่อทีมเพิ่ม consumer ตัวที่ 3 และ 4 พบว่า consumer ทุกตัวอ่านช้าลงและ latency สูงขึ้นมาก ทั้งที่ write throughput ไม่ได้เพิ่ม ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม retention period เป็น 7 วัน",
        "เปลี่ยน producer ไปเขียนลง Amazon Data Firehose แทน",
        "เปลี่ยน consumer ให้ใช้ Enhanced fan-out เพื่อได้ dedicated 2 MB/s ต่อ shard ต่อ consumer ผ่าน SubscribeToShard",
        "ให้ consumer เรียก GetRecords ถี่ขึ้น"
      ],
      "answerIndex": 2,
      "explanation": "แบบ shared/classic ทุก consumer แชร์ 2 MB/s และ GetRecords 5 calls/s ต่อ shard ร่วมกัน ยิ่งเพิ่ม consumer ยิ่งแย่งกัน (latency ~200 ms ขึ้นไปถึง ~1,000 ms) **Enhanced fan-out** ให้แต่ละ consumer มี 2 MB/s ของตัวเองแบบ push (~70 ms). Retention ไม่เกี่ยวกับ read throughput. Firehose ไม่รองรับ consumer แบบ custom หลายตัว. การเรียก GetRecords ถี่ขึ้นจะยิ่งชน limit 5 calls/s และเจอ throttling."
    },
    {
      "q": "ข้อใดเปรียบเทียบ Kinesis Data Streams แบบ shared (classic) consumer กับ enhanced fan-out consumer ได้ถูกต้อง?",
      "options": [
        "Shared แชร์ 2 MB/s ต่อ shard ทุก consumer ผ่าน GetRecords (latency ~200 ms) ส่วน enhanced fan-out ได้ 2 MB/s ต่อ shard ต่อ consumer ผ่าน HTTP/2 push (~70 ms) แต่มีค่าใช้จ่ายเพิ่ม",
        "Shared ใช้ SubscribeToShard แบบ push ส่วน enhanced fan-out ใช้ GetRecords แบบ pull",
        "ทั้งสองแบบได้ 2 MB/s ต่อ consumer ต่อ shard เท่ากัน ต่างกันแค่ราคา",
        "Enhanced fan-out ไม่มีค่าใช้จ่ายเพิ่มและ latency สูงกว่า shared"
      ],
      "answerIndex": 0,
      "explanation": "Shared/classic เป็น pull ผ่าน GetRecords แชร์ 2 MB/s ต่อ shard (และ 5 calls/s) latency เฉลี่ย ~200 ms ส่วน **enhanced fan-out** เป็น push ผ่าน SubscribeToShard (HTTP/2) ได้ 2 MB/s ต่อ shard ต่อ consumer latency ~70 ms แต่คิดค่า data retrieval และ consumer-shard hour เพิ่ม ข้อ A สลับกัน ข้อ B ผิดเพราะ shared ต้องแบ่ง 2 MB/s กัน ข้อ C ผิดทั้งเรื่องราคาและ latency"
    },
    {
      "q": "บริษัทต้องการคำนวณยอดขายรวมทุก 1 นาที (tumbling window) และตรวจจับความผิดปกติแบบ real-time จากข้อมูลที่ไหลเข้า Kinesis Data Streams โดยเขียนด้วย SQL หรือ Java และไม่อยากดูแล cluster เอง ควรใช้บริการใด?",
      "options": [
        "Amazon Data Firehose",
        "Amazon SQS FIFO",
        "Amazon Managed Service for Apache Flink",
        "Amazon SNS พร้อม message filtering"
      ],
      "answerIndex": 2,
      "explanation": "**Managed Service for Apache Flink** (ชื่อเดิม Kinesis Data Analytics) เป็น fully managed real-time stream processing ด้วย Apache Flink รองรับ Java/Scala/Python/SQL ทำ windowed aggregation และ anomaly detection บน Kinesis Data Streams/MSK ได้ Firehose แค่ buffer แล้วโหลดไป destination (แปลงด้วย Lambda ได้แต่ไม่ใช่ stateful windowed analytics) ส่วน SQS/SNS เป็น messaging ไม่ใช่ stream analytics"
    },
    {
      "q": "ทีมอ่านเอกสารเก่าที่แนะนำให้ใช้ \"Kinesis Data Analytics\" อ่านข้อมูลจาก Amazon MSK เพื่อทำ real-time analytics ปัจจุบันบริการนี้คืออะไร และข้อใดถูกต้อง?",
      "options": [
        "ถูกรวมเข้ากับ Amazon Data Firehose และอ่านได้เฉพาะจาก Firehose",
        "เปลี่ยนชื่อเป็น Amazon Managed Service for Apache Flink อ่านจาก Kinesis Data Streams และ Amazon MSK ได้ และเขียนผลไป sink เช่น S3 หรือ Data Firehose",
        "ถูกยกเลิกไปแล้วโดยไม่มีบริการทดแทน ต้องรัน Flink บน EC2 เอง",
        "เปลี่ยนชื่อเป็น Amazon Kinesis Video Streams"
      ],
      "answerIndex": 1,
      "explanation": "Kinesis Data Analytics ถูกเปลี่ยนชื่อเป็น **Amazon Managed Service for Apache Flink** (ส.ค. 2023) source หลักคือ Kinesis Data Streams และ Amazon MSK และส่งผลไป sink เช่น Kinesis Data Streams, Data Firehose, S3, OpenSearch ได้ ข้อ A ผิดเพราะ Firehose ไม่ใช่ source ของ Flink และเป็นคนละบริการ ข้อ C ผิดเพราะยังมีบริการแบบ managed (ที่ deprecate คือแอปแบบ SQL เก่า) ข้อ D Video Streams เป็นบริการ stream วิดีโอ"
    },
    {
      "q": "Lambda อ่านจาก Kinesis Data Streams และ consumer ช้ากว่า producer ต้องการเพิ่มความเร็วโดยยังรักษาลำดับต่อ partition key ควรทำอย่างไร?",
      "options": [
        "เพิ่ม ParallelizationFactor ของ event source mapping",
        "เปลี่ยนเป็น SQS Standard",
        "ปิด enhanced fan-out",
        "ลด retention"
      ],
      "answerIndex": 0,
      "explanation": "**ParallelizationFactor** (1–10) ให้ Lambda ประมวลผลหลาย batch ต่อ shard พร้อมกัน โดย record ที่ partition key เดียวกันยังคงลำดับ"
    },
    {
      "q": "แอปใช้ Lambda อ่านจาก SQS standard queue แล้วเจอข้อความถูกประมวลผลซ้ำเพราะ visibility timeout สั้นกว่าเวลาประมวลผล ควรตั้ง visibility timeout อย่างไร?",
      "options": [
        "อย่างน้อย 6 เท่าของ timeout ของ Lambda function",
        "เท่ากับ timeout ของ Lambda พอดี",
        "30 วินาทีเสมอ",
        "0 วินาที"
      ],
      "answerIndex": 0,
      "explanation": "AWS แนะนำ **visibility timeout ≥ 6 เท่าของ function timeout** (บวก batch window) เพื่อให้มีเวลา retry เมื่อโดน throttle โดยข้อความไม่กลับมาเร็วเกินไป"
    },
    {
      "q": "S3 bucket ถูกตั้ง event notification ให้ส่งไปยัง SQS queue ใน account เดียวกัน แต่การตั้งค่าล้มเหลวด้วย permission error สิ่งที่ต้องแก้คืออะไร?",
      "options": [
        "เพิ่ม IAM role ให้ S3 bucket assume เพื่อเรียก SQS",
        "เพิ่ม SQS access policy (resource-based) ให้ principal s3.amazonaws.com ทำ sqs:SendMessage โดยจำกัด aws:SourceArn เป็น bucket นั้น",
        "เปลี่ยน queue เป็น FIFO",
        "เปิด long polling"
      ],
      "answerIndex": 1,
      "explanation": "การให้ AWS service เขียนเข้า SQS ต้องใช้ **SQS access policy (resource-based policy)** ที่ระบุ service principal และควรใส่ `aws:SourceArn`/`aws:SourceAccount` ป้องกัน confused deputy; IAM role ฝั่ง S3 ไม่ใช่วิธีที่ใช้; FIFO ไม่เกี่ยว (และ S3 ส่งเข้า FIFO ไม่ได้); long polling เกี่ยวกับฝั่ง consumer. ถ้า queue ใช้ SSE-KMS แบบ CMK ต้องให้สิทธิ์ KMS ด้วย."
    },
    {
      "q": "ต้องการให้ SQS queue ใหม่เก็บข้อความไว้นานที่สุดเท่าที่ทำได้ ควรตั้ง MessageRetentionPeriod เป็นเท่าไร?",
      "options": [
        "14 วัน (1,209,600 วินาที)",
        "4 วัน (ค่า default)",
        "7 วัน",
        "365 วัน"
      ],
      "answerIndex": 0,
      "explanation": "`MessageRetentionPeriod` ตั้งได้ **60 วินาที ถึง 14 วัน** (ค่า default **4 วัน**) ส่วน 365 วันเป็น retention สูงสุดของ Kinesis Data Streams"
    }
  ]
};

export default topic;
