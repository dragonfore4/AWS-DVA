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
          "text": "**SNS FIFO topic** ให้ทั้ง **ordering** และ **deduplication** เหมือน SQS FIFO ใช้ **MessageGroupId** และ deduplication id (หรือ content-based dedup) subscriber ที่รักษาลำดับและ dedup ได้ตลอดเส้นทางคือ **SQS FIFO queue** ส่วน **SQS standard queue** ก็ subscribe FIFO topic ได้ (ตั้งแต่ ก.ย. 2023 — เดิมได้เฉพาะ FIFO queue) แต่จะไม่รักษาลำดับและอาจได้ข้อความซ้ำ ทั้งนี้ subscribe Lambda/HTTP/email โดยตรงไม่ได้"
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
        "รับประกัน ordering และ deduplication และใช้ SQS FIFO queue เป็น subscriber เพื่อรักษาลำดับตลอดเส้นทาง",
        "ไม่รองรับ message filtering",
        "ไม่ต้องใช้ MessageGroupId"
      ],
      "answerIndex": 1,
      "explanation": "SNS FIFO topic ให้ ordering และ deduplication เหมือน SQS FIFO และใช้ **SQS FIFO queue** เป็น subscriber เพื่อรักษาลำดับตลอดเส้นทาง (SQS standard queue ก็ subscribe ได้ตั้งแต่ ก.ย. 2023 แต่ไม่รักษาลำดับ; Lambda/HTTP/email subscribe โดยตรงไม่ได้) ต้องใช้ MessageGroupId และ deduplication id/content-based dedup สามารถใช้ message filtering ได้"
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
  ],
  "midQuestions": [
    {
      "q": "ระบบสั่งซื้อออนไลน์ส่ง order ไปยัง SQS standard queue แล้ว worker บน EC2 ประมวลผล ทีมพบว่าบาง order ถูกประมวลผลสองครั้งและลำดับสลับกัน ทีมต้องการให้ **แต่ละ order ของลูกค้าคนเดียวกันเรียงตามลำดับและไม่ซ้ำ** โดยลูกค้าต่างคนยังประมวลผลขนานกันได้ ควรทำอย่างไร?",
      "options": [
        "สร้าง FIFO queue และใช้ customer ID เป็น MessageGroupId",
        "เพิ่ม visibility timeout ของ standard queue ให้ยาวกว่าเวลาประมวลผล",
        "ตั้ง DelaySeconds บน standard queue เพื่อให้ message เรียงตามเวลาที่ส่ง",
        "เปลี่ยนไปใช้ Kinesis Data Streams โดยตั้ง partition key เป็นเลขลูกค้า"
      ],
      "answerIndex": 0,
      "explanation": "**FIFO queue** รับประกันลำดับภายใน **MessageGroupId** เดียวกันและ dedup ให้ ส่วนต่าง group ประมวลผลขนานกันได้ · visibility timeout ลดโอกาสซ้ำแต่ standard ยังเป็น at-least-once และไม่รับประกันลำดับ · DelaySeconds แค่หน่วงการมองเห็น ไม่ใช่การเรียงลำดับ · Kinesis เรียงลำดับได้ใน shard แต่เป็นการเปลี่ยนสถาปัตยกรรมเกินความจำเป็นและไม่ dedup ให้"
    },
    {
      "q": "Producer ส่ง message ไป SQS FIFO queue ซ้ำเมื่อ network timeout เพราะ retry เอง ทำให้ order เดียวกันเข้า queue สองครั้ง ภายในไม่กี่วินาที ทีมต้องการ **กัน message ซ้ำโดยไม่ต้องให้ producer สร้าง ID เอง** ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง DelaySeconds เป็น 900 วินาที เพื่อรอให้ message แรกถูกประมวลผลก่อน",
        "เปิด content-based deduplication บน FIFO queue",
        "เปลี่ยน queue เป็น standard แล้วเปิด long polling เพื่อกัน message ซ้ำ",
        "ตั้ง maxReceiveCount เป็น 1 บน redrive policy เพื่อย้าย message ซ้ำไป DLQ"
      ],
      "answerIndex": 1,
      "explanation": "FIFO queue dedup ภายใน **deduplication interval 5 นาที** โดย **content-based deduplication** ให้ SQS คำนวณ SHA-256 ของ body เป็น dedup ID เอง · DelaySeconds ไม่ dedup ใด ๆ · standard queue เป็น at-least-once ซ้ำได้อยู่แล้ว และ long polling แค่ลด empty response · maxReceiveCount นับการรับ message ซ้ำจาก consumer ไม่ใช่การส่งซ้ำจาก producer"
    },
    {
      "q": "แอปบน EC2 ประมวลผล message จาก SQS แต่บางงานใช้เวลาถึง 90 วินาที ขณะที่ visibility timeout เป็นค่า default ทำให้ message เดิมกลับมา visible และถูกประมวลผลซ้ำโดย worker ตัวอื่น ทีมต้องการหยุดการซ้ำนี้ โดย **ไม่ต้องย้ายเข้า FIFO** ควรทำอย่างไร?",
      "options": [
        "ตั้ง DelaySeconds ของ queue ให้เกิน 90 วินาทีเพื่อให้ message ไม่ซ้ำ",
        "เปิด long polling เป็น 20 วินาทีเพื่อให้ worker รับ message ได้นานขึ้น",
        "เพิ่ม visibility timeout ให้เกินเวลาประมวลผลของงานนั้น",
        "เพิ่ม message retention period เป็น 14 วันเพื่อให้มีเวลาประมวลผลมากขึ้น"
      ],
      "answerIndex": 2,
      "explanation": "Default **visibility timeout 30 วินาที** สั้นกว่างาน 90 วินาที message จึงกลับมา visible ก่อนถูกลบ ต้องเพิ่ม timeout (สูงสุด 12 ชั่วโมง) หรือขยายด้วย **ChangeMessageVisibility** · DelaySeconds ซ่อน message ตั้งแต่ก่อน consume ครั้งแรก ไม่ใช่หลัง receive · long polling ไม่เกี่ยวกับเวลาซ่อน message · retention คือเวลาเก็บใน queue ไม่ใช่เวลาซ่อนหลังรับ"
    },
    {
      "q": "ทีมต้องการให้ message ใหม่ที่เข้า SQS standard queue **ยังไม่ถูก consumer เห็นเป็นเวลา 5 นาที** เพื่อรอให้ระบบอื่นเตรียมข้อมูลให้พร้อมก่อน แล้วค่อยให้ consumer รับไปประมวลผล โดยไม่ต้องแก้โค้ด consumer ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง visibility timeout ของ queue เป็น 300 วินาทีเพื่อซ่อน message ใหม่",
        "ตั้ง ReceiveMessageWaitTimeSeconds เป็น 300 วินาทีเพื่อให้ consumer รอ",
        "ตั้ง message retention period เป็น 300 วินาทีเพื่อให้ message ค่อยปรากฏ",
        "ตั้ง DelaySeconds ของ queue เป็น 300 วินาที (delay queue)"
      ],
      "answerIndex": 3,
      "explanation": "**Delay queue (DelaySeconds)** ซ่อน message ตั้งแต่ถูกส่งเข้า queue สูงสุด **15 นาที** · visibility timeout ซ่อน message **หลังจาก consumer รับไปแล้ว** ไม่มีผลกับ message ใหม่ · long polling wait time สูงสุดแค่ 20 วินาที และเป็นการรอ message ไม่ใช่การหน่วง · retention คือเวลาที่ queue เก็บ message ก่อนลบทิ้ง ตั้ง 300 วินาทีจะทำให้ message หายไป"
    },
    {
      "q": "บริการแจ้งเตือนของบริษัท poll SQS ทุก 1 วินาทีแม้ช่วงดึกที่แทบไม่มี message ทำให้เสียค่า API request จำนวนมากกับ empty responses ทีมต้องการ **ลดค่าใช้จ่ายและจำนวน empty receive** โดยไม่เปลี่ยน queue ควรทำอย่างไร?",
      "options": [
        "เปิด long polling โดยตั้ง ReceiveMessageWaitTimeSeconds เป็น 20 วินาที",
        "ตั้ง DelaySeconds เป็น 15 นาทีเพื่อลดจำนวน message ที่ต้อง poll ในช่วงดึก",
        "ลด visibility timeout เป็น 0 วินาทีเพื่อให้ message ว่างถูกรับไปได้เร็วขึ้น",
        "เปลี่ยนจาก standard queue เป็น FIFO queue เพื่อลดจำนวน empty response"
      ],
      "answerIndex": 0,
      "explanation": "**Long polling** (wait time 1–20 วินาที) ให้ ReceiveMessage รอจนมี message หรือครบเวลา ลด empty responses และค่า API · short polling (WaitTimeSeconds = 0) return ทันทีแม้ไม่มี message · DelaySeconds หน่วง message ไม่ได้ลดการ poll · visibility timeout 0 ทำให้ message ซ้ำเร็วขึ้น · FIFO ไม่ลด empty response"
    },
    {
      "q": "Lambda ประมวลผล message จาก SQS standard queue (ผ่าน event source mapping) บาง message เป็น poison message ที่ fail ซ้ำ ๆ ทีมต้องการย้ายไป queue อื่นหลังลองแล้ว 3 ครั้งเพื่อวิเคราะห์ภายหลัง และให้ **ย้ายกลับ source queue ได้เมื่อแก้โค้ดแล้ว** ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง DLQ แบบ FIFO บน source queue ด้วย maxReceiveCount = 3 แล้วใช้ redrive",
        "ตั้ง DLQ แบบ standard บน source queue ด้วย maxReceiveCount = 3 แล้วใช้ redrive",
        "ตั้ง on-failure destination ของ Lambda ไปยัง SQS queue ที่ใช้เก็บ message เสีย",
        "ตั้ง MaximumRetryAttempts เป็น 3 บน event source mapping ของ SQS queue"
      ],
      "answerIndex": 1,
      "explanation": "DLQ และ **redrive policy (maxReceiveCount)** ตั้งที่ **SQS source queue** และ DLQ ของ standard queue ต้องเป็น **standard** (ของ FIFO ต้องเป็น FIFO) จากนั้นใช้ redrive ส่งกลับ source ได้ · DLQ แบบ FIFO ใช้กับ source ที่เป็น standard ไม่ได้ · on-failure destination ของ Lambda ใช้กับ async invocation ไม่ใช่ SQS event source · MaximumRetryAttempts เป็นค่าของ stream source"
    },
    {
      "q": "Lambda มี timeout 60 วินาทีและอ่าน SQS queue ที่ตั้ง visibility timeout ไว้ 30 วินาที ทีมพบว่า message ถูก Lambda ประมวลผลซ้ำหลายครั้งโดยที่ function ไม่มี error ทีมต้องการแก้ปัญหานี้ตามคำแนะนำ **โดยไม่ลด timeout ของ function** ควรทำอย่างไร?",
      "options": [
        "ตั้ง visibility timeout ของ queue ให้เท่ากับ timeout ของ function (60 วินาที) พอดี",
        "ตั้ง DelaySeconds เป็น 360 วินาทีเพื่อให้ function ประมวลผลได้ครบก่อน",
        "ตั้ง visibility timeout ของ queue อย่างน้อย 6 เท่าของ timeout function",
        "ลด batch size ของ event source mapping เหลือ 1 เพื่อไม่ให้ message ซ้ำ"
      ],
      "answerIndex": 2,
      "explanation": "visibility timeout ของ queue ควรเป็น **อย่างน้อย 6 เท่าของ timeout function** (บวก batch window) เพราะ Lambda อาจ retry และ message ต้องไม่กลับมา visible ระหว่างประมวลผล · ตั้งเท่ากับ timeout ไม่มี buffer สำหรับ retry · DelaySeconds ซ่อนแค่ตอนเข้า queue · batch size ไม่ได้แก้ที่ visibility timeout สั้นกว่า timeout ของ function"
    },
    {
      "q": "แอปต้องส่ง payload ของเอกสารขนาด 50 MB ผ่าน SQS ไปให้ worker ประมวลผล ทีมใช้ Java และต้องการ **ยังคงใช้ SQS เป็น queue** โดยแก้โค้ดให้น้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "ตั้ง maximum message size ของ queue เป็น 50 MB ผ่าน SetQueueAttributes",
        "ใช้ SendMessageBatch แบ่ง payload เป็น 10 ส่วนใน call เดียวกันแล้วรวมฝั่ง worker",
        "เปลี่ยนไปใช้ SNS topic เพื่อส่ง payload 50 MB ถึง worker โดยตรง",
        "ใช้ SQS Extended Client Library เก็บ payload ใน S3 แล้วส่ง reference ผ่าน queue"
      ],
      "answerIndex": 3,
      "explanation": "SQS รับ message ได้ **สูงสุด 1 MiB** (เดิม 256 KB ก่อนขยายเมื่อ ส.ค. 2025) payload ใหญ่กว่านั้นใช้ **SQS Extended Client Library (Java)** เก็บ payload ใน **S3** (รองรับถึง 2 GB) แล้วส่ง reference · ตั้ง max size เกิน 1 MiB ไม่ได้ · batch จำกัดที่ 10 message และขนาดรวมก็ยังติด limit · SNS รับ message ปกติ 256 KiB (เพิ่มได้ถึง 1 MiB ด้วย MaximumMessageSize) จึงรับ 50 MB ไม่ได้"
    },
    {
      "q": "S3 bucket ในบัญชีเดียวกันต้องส่ง event `ObjectCreated` เข้า SQS queue ที่เข้ารหัสด้วย SSE-KMS แบบ customer managed key ทีมตั้ง queue policy อนุญาต `s3.amazonaws.com` ส่ง `sqs:SendMessage` แล้ว แต่ event ยังไม่เข้า queue ควรแก้ที่ใด?",
      "options": [
        "เพิ่มสิทธิ์ kms:GenerateDataKey และ kms:Decrypt ให้ S3 ใน key policy",
        "เพิ่ม IAM role ให้ S3 bucket assume เพื่อส่ง message เข้า queue",
        "เปลี่ยน queue เป็น FIFO เพราะ S3 event ต้องการ ordering ในการส่งเข้า queue",
        "เปิด long polling บน queue เพื่อให้รับ event ที่มาจาก S3 ได้ครบ"
      ],
      "answerIndex": 0,
      "explanation": "queue ที่ใช้ **SSE-KMS ด้วย customer managed key** ผู้ส่ง (เช่น S3, SNS) ต้องมีสิทธิ์ใช้ key (`kms:GenerateDataKey`, `kms:Decrypt`) ใน key policy ไม่เช่นนั้นส่งไม่ได้แม้ queue policy อนุญาต · การให้ S3 ส่งเข้า SQS ใช้ resource-based policy ไม่ใช่ IAM role · S3 event notification ส่งเข้า SQS FIFO queue ไม่ได้ จึงไม่ใช่ทางแก้ · long polling เป็นฝั่ง consumer"
    },
    {
      "q": "บริษัท A มี SQS queue ใน account 111122223333 และต้องการให้ IAM role `producer` ของ account 999988887777 ส่ง message เข้า queue นี้ได้ ทีมต้องการ **อนุญาตเฉพาะ role นั้นและ action `sqs:SendMessage` เท่านั้น** ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง IAM policy ใน account 999988887777 อย่างเดียวโดยไม่แก้ queue policy ของ queue ใน account 111122223333",
        "ตั้ง queue policy ให้ role `producer` ทำ `sqs:SendMessage` และให้ IAM policy ของ role อนุญาต action เดียวกัน",
        "ตั้ง queue policy ให้ Principal เป็น `*` แล้วจำกัดสิทธิ์ด้วย IAM role ฝั่ง producer",
        "สร้าง queue ใหม่ใน account 999988887777 แล้วใช้ SNS ส่งข้ามไปที่ queue เดิม"
      ],
      "answerIndex": 1,
      "explanation": "**Cross-account access** ต้องใช้ **resource-based policy (SQS access policy)** ที่ระบุ principal ของอีก account และ action ที่อนุญาต โดยฝั่ง role ต้องมี IAM policy อนุญาตด้วย · IAM policy ฝั่งเดียวไม่พอสำหรับ cross-account · Principal `*` เปิดกว้างเกินและขัด least privilege · การสร้าง queue ใหม่พร้อม SNS เพิ่มความซับซ้อนโดยไม่จำเป็น"
    },
    {
      "q": "ทีมต้องการให้ order service publish event ครั้งเดียว แล้ว inventory, billing และ email service ได้รับ event เหมือนกันและ **message ไม่หายแม้ service ใดล่ม ณ ตอนนั้น** พร้อม retry และ DLQ ต่อ service ได้ ควรออกแบบอย่างไร?",
      "options": [
        "Publish ไป SNS topic แล้วให้แต่ละ service subscribe ผ่าน HTTP endpoint โดยตรง",
        "ส่งเข้า SQS queue เดียวแล้วให้ทั้งสาม service ช่วยกัน poll จาก queue นั้น",
        "Publish ไป SNS topic แล้วให้แต่ละ service มี SQS queue ของตัวเอง subscribe",
        "ให้ order service เรียก API ของแต่ละ service แบบ synchronous ตามลำดับ"
      ],
      "answerIndex": 2,
      "explanation": "**SNS + SQS fan-out** ทำให้แต่ละ queue ได้สำเนา message ของตัวเอง persist ใน SQS retry/DLQ ได้ และเพิ่ม subscriber ภายหลังโดยไม่แตะ producer · HTTP endpoint ที่ล่มจะพลาด message เมื่อ retry หมด · queue เดียวทำให้ message ถูก **หนึ่ง consumer เท่านั้น** ไม่ใช่ทุก service · synchronous coupling ทำให้ service ล่มลามมาถึง producer"
    },
    {
      "q": "SNS topic ถูกตั้งให้ส่ง message ไปยัง SQS queue ใน account เดียวกัน แต่ queue ไม่ได้รับ message เลย ทีมตรวจพบว่า subscription ถูกสร้างแล้ว และทีมต้องการ **อนุญาตเฉพาะ topic นี้ส่งเข้า queue ได้** ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม IAM role ให้ SNS service assume เพื่อส่ง message เข้า queue",
        "เปิด content-based deduplication บน queue เพื่อให้รับ message จาก topic ได้",
        "เพิ่ม filter policy บน subscription เพื่อให้ message ถูกส่งเข้า queue ได้",
        "เพิ่ม SQS access policy ให้ SNS ส่งเข้าได้ โดยจำกัด aws:SourceArn เป็น topic"
      ],
      "answerIndex": 3,
      "explanation": "SNS ส่งลง SQS ได้เมื่อ **SQS access policy (resource-based)** อนุญาต `sns.amazonaws.com` และใช้ **`aws:SourceArn`** จำกัดเฉพาะ topic เพื่อกัน confused deputy · IAM role ที่ SNS ไม่ใช่วิธีให้สิทธิ์นี้ · content-based dedup เกี่ยวกับ FIFO ไม่ใช่สิทธิ์ส่ง · filter policy ใช้เลือก message ที่จะรับ ไม่ใช่การให้สิทธิ์"
    },
    {
      "q": "Topic เดียวของระบบ e-commerce รับ event ทุกสถานะของ order (`placed`, `shipped`, `cancelled`) ทีม shipping ต้องการรับเฉพาะ `placed` และ `shipped` ผ่าน SQS queue ของตัวเอง ทีมต้องการ **ไม่สร้าง topic เพิ่มและไม่แก้โค้ด publisher** ควรทำอย่างไร?",
      "options": [
        "ตั้ง filter policy บน subscription ให้รับเฉพาะ order_status ที่ต้องการ",
        "สร้าง SNS topic แยกสำหรับแต่ละสถานะแล้วให้ publisher ส่งแยกตามสถานะ",
        "ให้ queue รับ message ทั้งหมดแล้วให้ consumer ลบสถานะ cancelled ออกเอง",
        "เปลี่ยน topic เป็น FIFO topic เพื่อให้กรอง message ตามสถานะได้"
      ],
      "answerIndex": 0,
      "explanation": "**SNS message filtering** ใช้ **filter policy** ระดับ subscription กรองตาม message attributes (หรือ body เมื่อตั้ง FilterPolicyScope เป็น MessageBody) โดยใช้ topic เดียวได้ · หลาย topic ต้องแก้ publisher และจัดการยากกว่า · กรองฝั่ง consumer เสีย throughput และเก็บ message ที่ไม่ต้องการ · FIFO topic ให้ ordering/dedup ไม่ได้ให้การกรอง"
    },
    {
      "q": "ระบบธนาคารต้องส่ง event การโอนเงินจาก SNS ไปยัง SQS โดยต้องการ **ลำดับตามบัญชีและไม่มีข้อความซ้ำ** ตลอดเส้นทางตั้งแต่ topic จนถึง queue ควรเลือกชนิด topic และ subscriber อย่างไร?",
      "options": [
        "SNS FIFO topic ที่ subscribe ด้วย Lambda function โดยใช้ account ID เป็น MessageGroupId",
        "SNS FIFO topic ที่ subscribe ด้วย SQS FIFO queue โดยใช้ account ID เป็น MessageGroupId",
        "SNS FIFO topic ที่ subscribe ด้วย SQS FIFO queue โดยให้แต่ละ message ใช้ UUID สุ่มเป็น MessageGroupId",
        "SNS FIFO topic ที่ subscribe ด้วย SQS standard queue พร้อมเปิด content-based dedup"
      ],
      "answerIndex": 1,
      "explanation": "**SNS FIFO topic** ให้ ordering + dedup โดยใช้ MessageGroupId และต้อง subscribe ด้วย **SQS FIFO queue** จึงรักษาลำดับและไม่ซ้ำได้ตลอดเส้นทาง · MessageGroupId สุ่มทำให้ message ของบัญชีเดียวกันอยู่คนละ group จึงไม่รับประกันลำดับต่อบัญชี · standard topic ไม่รับประกันลำดับและไม่ dedup ให้ แม้ปลายทางเป็น FIFO · SQS standard queue subscribe FIFO topic ได้ (ตั้งแต่ ก.ย. 2023) แต่ไม่รักษาลำดับและอาจได้ข้อความซ้ำ จึงไม่ตรงเงื่อนไข"
    },
    {
      "q": "ทีมมี Kinesis Data Stream 4 shard ที่ producer ใช้ partition key เป็น `deviceType` ซึ่งมีแค่ 3 ค่า ทีมเพิ่ม shard เป็น 8 แล้วแต่ยังเจอ `ProvisionedThroughputExceededException` อยู่ที่ shard เดิม ๆ ทีมต้องการแก้ปัญหา **โดยไม่เพิ่ม shard อีก** ควรทำอย่างไร?",
      "options": [
        "เปิด enhanced fan-out ให้ producer เพื่อเพิ่ม throughput ฝั่งเขียนต่อ shard",
        "เพิ่ม retention period เป็น 7 วันเพื่อให้ shard มีที่เก็บ record มากขึ้น",
        "เปลี่ยน partition key เป็นค่าหลากหลายสูง เช่น deviceId",
        "เปลี่ยนจาก PutRecord เป็น PutRecords เพื่อส่งหลาย record ไปยัง shard ต่าง ๆ"
      ],
      "answerIndex": 2,
      "explanation": "partition key ที่มีค่าน้อย (3 ค่า) ทำให้เกิด **hot shard** record กองที่ shard ไม่กี่ตัวแม้เพิ่ม shard ต้องใช้ key ที่ **กระจายสูง** · enhanced fan-out ช่วยฝั่ง **อ่าน** ไม่ใช่ฝั่งเขียน · retention ไม่เกี่ยวกับ throughput (แต่ละ shard เขียนได้ 1 MB/s หรือ 1,000 records/s) · PutRecords ลด call แต่ record ที่ key เดียวกันก็ยังไป shard เดิม"
    },
    {
      "q": "ทีมมี Kinesis Data Stream ที่ consumer application 1 ตัวอ่านอยู่ เมื่อเพิ่ม consumer application ตัวที่ 2 และ 3 บน stream เดียวกันเพื่อทำ analytics ต่างกัน พบว่าทุกตัวอ่านช้าลงและเจอ throttle ที่ `GetRecords` ทีมต้องการให้ **แต่ละ consumer ได้ throughput เต็มของตัวเอง** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม retention period เป็น 365 วันเพื่อให้ consumer อ่านได้ทัน",
        "เปลี่ยนจาก Kinesis Data Streams เป็น Amazon Data Firehose ไปยัง S3",
        "เปลี่ยน stream เป็น on-demand mode เพื่อเพิ่ม read throughput ต่อ consumer",
        "ลงทะเบียนแต่ละ consumer ให้ใช้ enhanced fan-out"
      ],
      "answerIndex": 3,
      "explanation": "แบบ shared/classic read ได้ **2 MB/s ต่อ shard รวมทุก consumer** และ `GetRecords` 5 calls/s ต่อ shard จึงแย่งกัน · **Enhanced fan-out** ให้แต่ละ consumer ที่ลงทะเบียนได้ **2 MB/s ต่อ shard ต่อ consumer** แบบ push (SubscribeToShard) · retention ไม่เพิ่ม read throughput · Firehose ไม่รองรับ consumer แบบ custom หลายตัวและไม่เก็บ/replay · on-demand mode จัดการ capacity เขียน/shard ไม่ได้แก้การแย่ง read"
    },
    {
      "q": "ทีมต้องการโหลดข้อมูล clickstream จาก web app เข้า S3 แบบ near-real-time เพื่อให้ analyst query ด้วย Athena พร้อมแปลงเป็น Parquet ก่อนเก็บ ทีมไม่ต้องการบริหาร shard หรือเขียน consumer เอง **ค่าใช้จ่ายด้านการดูแลน้อยที่สุด** ควรใช้อะไร?",
      "options": [
        "Amazon Data Firehose ส่งเข้า S3 พร้อมเปิด record format conversion",
        "Kinesis Data Streams ร่วมกับ KCL consumer บน EC2 ที่เขียนไฟล์ Parquet ลง S3",
        "Kinesis Data Streams ร่วมกับ Lambda consumer ที่เขียนไฟล์ Parquet ลง S3",
        "Amazon Managed Service for Apache Flink ที่อ่านจาก Firehose แล้วเขียนลง S3"
      ],
      "answerIndex": 0,
      "explanation": "**Amazon Data Firehose** (เดิม Kinesis Data Firehose) โหลดข้อมูลไป S3/Redshift/OpenSearch แบบ **near-real-time** fully managed ไม่ต้องจัดการ shard และแปลงเป็น Parquet/ORC ได้ · Data Streams + KCL/Lambda ต้องจัดการ shard และเขียน consumer เอง · Managed Flink **อ่านจาก Firehose โดยตรงไม่ได้** (source คือ Kinesis Data Streams และ MSK)"
    },
    {
      "q": "ทีมต้องการวิเคราะห์ stream ข้อมูลธุรกรรมแบบ real-time เพื่อนับจำนวนธุรกรรมต่อ 1 นาที (tumbling window) และตรวจจับความผิดปกติ ข้อมูลไหลเข้ามาที่ Kinesis Data Streams แล้ว ทีมต้องการใช้ **SQL/Flink โดยไม่ต้องจัดการ server** ควรใช้บริการใด?",
      "options": [
        "Amazon Data Firehose ส่งเข้า S3 แล้วใช้ Athena query ตาม window ทุกนาที",
        "Amazon Managed Service for Apache Flink อ่านจาก Kinesis Data Streams",
        "Lambda ที่อ่าน stream ผ่าน ParallelizationFactor แล้วเก็บ state ไว้ใน memory",
        "SQS FIFO queue ที่รับข้อมูลจาก stream แล้วให้ EC2 ประมวลผลต่อ"
      ],
      "answerIndex": 1,
      "explanation": "**Managed Service for Apache Flink** (เดิม Kinesis Data Analytics) ประมวลผล stream แบบ real-time ด้วย Flink/SQL รองรับ window aggregation และ AWS จัดการ compute ให้ · Firehose + Athena เป็น near-real-time แบบ batch ไม่ใช่ window query ต่อเนื่อง · Lambda เก็บ state ข้าม invocation ไม่ได้ น่าเชื่อถือ · SQS + EC2 ต้องบริหาร server เองและ SQS ไม่ใช่ stream analytics"
    },
    {
      "q": "Lambda อ่าน Kinesis Data Stream 2 shard แต่ processing ช้ากว่าอัตราที่ record เข้ามา ทำให้ iterator age เพิ่มขึ้นเรื่อย ๆ ทีมต้องการเพิ่มความขนานในการประมวลผล **โดยไม่ต้อง reshard** และยังต้องรักษาลำดับของ record ใน partition key เดียวกัน ควรตั้งค่าอย่างไร?",
      "options": [
        "เปลี่ยนไปใช้ SQS standard queue คั่นกลางเพื่อให้ Lambda scale ได้ไม่จำกัด",
        "ตั้ง MaximumRetryAttempts เป็น 0 เพื่อให้ batch ที่ช้าถูกข้ามไป",
        "เพิ่ม ParallelizationFactor บน event source mapping ของ stream",
        "เพิ่ม provisioned concurrency ของ Lambda เป็นเท่าตัวของจำนวน shard"
      ],
      "answerIndex": 2,
      "explanation": "**ParallelizationFactor** ให้ Lambda ประมวลผลได้ถึง **10 batch พร้อมกันต่อ shard** และยังเรียงลำดับ record ต่อ partition key · SQS standard ไม่รับประกันลำดับ และเป็นการเปลี่ยนสถาปัตยกรรม · MaximumRetryAttempts = 0 ทำให้ข้าม batch และข้อมูลหาย ไม่ได้เพิ่มความขนาน · provisioned concurrency ลด cold start แต่ concurrency ต่อ shard ยังเป็น 1 batch ตาม default"
    },
    {
      "q": "ทีมมี Kinesis Data Stream แบบ provisioned ที่มี shard เย็นหลายตัวช่วงนอกเวลาทำการ ทำให้จ่ายเงินต่อ shard โดยไม่จำเป็น แต่ยังต้องรักษา stream เดิมไว้และต้องการ **ลดจำนวน shard โดยไม่สูญเสียข้อมูลที่มีอยู่** ควรทำอย่างไร?",
      "options": [
        "ทำ shard split กับ shard ที่ traffic ต่ำเพื่อลดภาระต่อ shard",
        "ลบ stream แล้วสร้างใหม่ด้วยจำนวน shard ที่น้อยลงเพื่อลดค่าใช้จ่าย",
        "ลด retention period เหลือ 24 ชั่วโมงเพื่อให้จำนวน shard ลดลงอัตโนมัติ",
        "ทำ shard merge กับ shard ที่ traffic ต่ำที่อยู่ติดกัน"
      ],
      "answerIndex": 3,
      "explanation": "**Shard merge** รวม shard เย็น (cold) ลดค่าใช้จ่ายต่อ shard ส่วน **split** ใช้กับ shard ร้อน (hot) เพื่อเพิ่ม capacity · split เพิ่มจำนวน shard ทำให้จ่ายแพงขึ้น · ลบ stream ทำให้ข้อมูลใน stream หายและ consumer ต้องปรับ · retention ไม่เกี่ยวกับจำนวน shard"
    },
    {
      "q": "แอปต้องส่ง log event 5,000 รายการต่อวินาทีเข้า SQS queue ทีมพบว่าค่าใช้จ่ายจาก API request สูง และการ DeleteMessage ทีละตัวทำให้ throughput ไม่พอ ทีมต้องการ **ลดจำนวน API call และค่าใช้จ่าย** โดยไม่เปลี่ยนบริการ ควรทำอย่างไร?",
      "options": [
        "ใช้ SendMessageBatch และ DeleteMessageBatch ครั้งละสูงสุด 10 message",
        "ตั้ง MaxNumberOfMessages เป็น 100 บน ReceiveMessage เพื่อรับครั้งละมาก ๆ",
        "ใช้ PurgeQueue เป็นระยะเพื่อล้าง message ที่ประมวลผลแล้วทั้งหมดในครั้งเดียว",
        "เปลี่ยนเป็น FIFO queue เพราะ throughput ต่อ API call สูงกว่า standard"
      ],
      "answerIndex": 0,
      "explanation": "**SendMessageBatch / DeleteMessageBatch** รวมได้สูงสุด **10 ข้อความ** ต่อ call ลดจำนวน API call และค่าใช้จ่าย · `MaxNumberOfMessages` สูงสุดคือ **10** (default 1) ตั้ง 100 ไม่ได้ · PurgeQueue ลบทุก message รวมที่ยังไม่ประมวลผล ใช้ตอน test · FIFO throughput จำกัดกว่า standard ไม่ใช่ตัวเลือกที่เพิ่ม throughput"
    },
    {
      "q": "ทีมต้องการ scale Auto Scaling group ของ worker ตามจำนวนงานที่ค้างใน SQS queue เพื่อให้ประมวลผลงานค้างทันในช่วง peak โดย **ไม่เขียนโค้ดเพิ่มเอง** ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง CloudWatch alarm บน NumberOfMessagesSent ที่ trigger scaling policy ของ ASG",
        "ตั้ง CloudWatch alarm บน ApproximateNumberOfMessagesVisible ผูก scaling policy",
        "ตั้ง EventBridge schedule rule เพิ่มจำนวน instance ทุกชั่วโมงในช่วง peak",
        "ตั้ง SNS topic ที่ publish ทุก message แล้วให้ ASG subscribe เพื่อเพิ่ม instance"
      ],
      "answerIndex": 1,
      "explanation": "scale ASG ตามความยาว queue คือส่ง **ApproximateNumberOfMessagesVisible** (หรือต่อ instance) ไปยัง **CloudWatch alarm** แล้วผูกกับ **scaling policy** ของ ASG · NumberOfMessagesSent วัดอัตราส่ง ไม่ใช่งานที่ค้างอยู่ · schedule rule ไม่ตอบสนองโหลดจริง · SNS ไม่ใช่กลไก trigger scaling ของ ASG โดยตรง"
    },
    {
      "q": "ทีมมี S3 bucket ที่ต้องส่ง event `ObjectCreated` ไปยัง SQS queue ของ 3 ทีมที่แตกต่างกัน ทุกทีมต้องได้ event เหมือนกันสำหรับ prefix `uploads/` แต่ S3 ไม่ยอมให้ตั้ง notification สามตัวซ้อนกันที่ event และ prefix เดียวกัน ทีมต้องการแก้ด้วย S3 event notification โดยไม่เขียนโค้ดเพิ่ม ควรออกแบบอย่างไร?",
      "options": [
        "สร้าง S3 bucket สามใบแล้วให้ replicate object ไปทุกใบก่อนส่ง event เข้าแต่ละ queue",
        "ตั้ง notification เข้า SQS queue เดียวแล้วให้ทีมอื่นดึง message ไป poll ซ้ำจาก queue นั้น",
        "ส่ง S3 event เข้า SNS topic เดียว แล้วให้ 3 SQS queue subscribe topic นั้น",
        "ตั้ง S3 event notification ไปที่ Lambda ที่เขียนโค้ดส่ง message ซ้ำเข้า queue ทั้งสามตัว"
      ],
      "answerIndex": 2,
      "explanation": "S3 **ซ้ำ event + prefix เดียวกันไม่ได้** ใช้ **SNS fan-out**: S3 ส่งเข้า topic เดียว แล้ว topic แยกไปหลาย SQS queue · bucket สามใบเพิ่มต้นทุนและความซับซ้อนโดยไม่จำเป็น · queue เดียว message ถูก consumer เพียงตัวเดียวรับไป ทีมอื่นจะไม่ได้ event เหมือนกัน · Lambda forward ได้แต่ต้องเขียนและดูแลโค้ดเอง ขัดเงื่อนไขไม่เขียนโค้ดเพิ่ม"
    },
    {
      "q": "แอปบน Lambda อ่านจาก SQS standard queue ที่ทีม **ยังไม่ได้ตั้งค่า concurrency ใด ๆ** ทีมพบว่าช่วง peak Lambda scale เร็วจนท่วม database ที่มี connection จำกัด ทีมต้องการ **จำกัดจำนวน Lambda ที่อ่านจาก queue นี้พร้อมกัน** โดยไม่กระทบ function อื่นในบัญชี ควรตั้งอะไร?",
      "options": [
        "ตั้ง reserved concurrency บนทุก function ในบัญชีเพื่อจำกัดการ scale ทั้งหมด",
        "ลด visibility timeout ของ queue เพื่อให้ message ถูกส่งให้ Lambda ช้าลง",
        "เปลี่ยน queue เป็น FIFO เพราะ FIFO จำกัด concurrency ตามจำนวน message group เสมอ",
        "ตั้ง maximum concurrency บน event source mapping ของ SQS queue นี้"
      ],
      "answerIndex": 3,
      "explanation": "**Maximum concurrency** บน event source mapping จำกัดจำนวน invoke พร้อมกันจาก SQS queue นั้นได้โดยเฉพาะ (standard queue เริ่ม 5 batch แล้ว scale เพิ่มตามอัตราที่กำหนด) · reserved concurrency บนทุก function กระทบ function อื่นและเกินความจำเป็น · visibility timeout ไม่ได้ควบคุม concurrency · FIFO scale ตามจำนวน message group ที่ active ซึ่งเป็นการเปลี่ยน queue และไม่ได้จำกัดตามต้องการ"
    }
  ],
  "examQuestions": [
    {
      "q": "ระบบสั่งซื้อออนไลน์ของร้านค้าส่ง order ไปยัง SQS standard queue แล้ว worker บน EC2 Auto Scaling group ประมวลผล ทีมพบว่า order บางรายการถูกประมวลผลสองครั้งและบางครั้งลำดับของ order จากลูกค้าคนเดียวกันสลับกัน (เช่น แก้ไขก่อนสร้าง) ทีมต้องการให้ **order ของลูกค้าแต่ละคนเรียงตามลำดับและไม่ซ้ำ** โดยลูกค้าคนละคนยังประมวลผลขนานกันได้เต็มที่ ควรทำอย่างไร?",
      "options": [
        "สร้าง FIFO queue และใช้ค่าคงที่เดียวกันเป็น MessageGroupId ของทุก message",
        "เพิ่ม visibility timeout ของ standard queue ให้ยาวกว่าเวลาประมวลผลของ worker",
        "เปลี่ยนไปใช้ Kinesis Data Streams ที่ตั้ง partition key เป็นหมายเลขลูกค้า",
        "สร้าง FIFO queue และใช้ customer ID เป็น MessageGroupId"
      ],
      "answerIndex": 3,
      "explanation": "FIFO queue รับประกันลำดับภายใน message group และ exactly-once processing (dedup) ใช้ customer ID เป็น group จึงเรียงต่อลูกค้าและต่างลูกค้าขนานกันได้ · group ID เดียวกันทั้งหมดทำให้ลำดับรวมทั้ง queue และประมวลผลได้ทีละ message ซึ่งเสียความขนาน · visibility timeout ช่วยลดซ้ำจากการประมวลผลไม่ทันแต่ standard queue ไม่รับประกันลำดับและยัง at-least-once · Kinesis เรียงตาม shard ได้ แต่เป็นการเปลี่ยนสถาปัตยกรรมและต้องจัดการ shard/consumer ซึ่งเกินความจำเป็น"
    },
    {
      "q": "Producer ของระบบ checkout ส่ง message ไป SQS FIFO queue และ retry เองเมื่อ network timeout ทำให้ order เดียวกันเข้า queue สองครั้งภายในไม่กี่วินาที บาง order ถูกหักเงินซ้ำ ทีมไม่ต้องการแก้โค้ด producer ให้สร้าง deduplication ID เอง และ body ของ message เหมือนกันทุกครั้งที่ retry ควรตั้งค่าอย่างไร **เพื่อกัน message ซ้ำ**?",
      "options": [
        "เปิด content-based deduplication บน FIFO queue",
        "ตั้ง DelaySeconds บน queue เป็น 900 วินาที เพื่อให้ message แรกถูกประมวลผลก่อน",
        "เปลี่ยน queue เป็น standard queue และเปิด long polling เพื่อให้ consumer เห็นซ้ำน้อยลง",
        "ตั้ง maxReceiveCount เป็น 1 บน redrive policy เพื่อย้าย message ซ้ำไป DLQ"
      ],
      "answerIndex": 0,
      "explanation": "content-based deduplication ให้ SQS สร้าง dedup ID จาก SHA-256 ของ body ภายในช่วง 5 นาที message ที่ซ้ำจะถูกทิ้งโดยไม่ต้องแก้ producer · DelaySeconds แค่หน่วงการมองเห็น ไม่ได้ตัด message ซ้ำ · standard queue ไม่มี deduplication และ long polling เกี่ยวกับการรับ ไม่ใช่การส่ง · maxReceiveCount นับการรับของ message เดียวกัน ไม่ใช่การตรวจ message สองตัวที่เนื้อหาเหมือนกัน"
    },
    {
      "q": "แอปบน EC2 ของบริษัทประมวลผลภาพประมวลผล message จาก SQS standard queue บางงานใช้เวลาถึง 90 วินาที ขณะที่ visibility timeout เป็นค่า default (30 วินาที) ทำให้ message เดิมกลับมา visible และถูก worker ตัวอื่นรับไปประมวลผลซ้ำ ทีมต้องการหยุดการซ้ำนี้ **โดยไม่ต้องย้ายไป FIFO** ควรทำอย่างไร?",
      "options": [
        "ตั้ง DelaySeconds ของ queue ให้เกิน 90 วินาที เพื่อไม่ให้ message ซ้ำ",
        "เพิ่ม visibility timeout ให้เกินเวลาประมวลผลของงานที่นานที่สุด",
        "เปิด long polling เป็น 20 วินาที เพื่อให้ worker เก็บ message ไว้ได้นานขึ้น",
        "เพิ่ม message retention period เป็น 14 วัน เพื่อให้มีเวลาประมวลผลมากขึ้น"
      ],
      "answerIndex": 1,
      "explanation": "visibility timeout คือช่วงที่ message ที่ถูกรับแล้วถูกซ่อนจาก consumer อื่น ต้องยาวกว่าเวลาประมวลผล (หรือเรียก ChangeMessageVisibility ขยายระหว่างทำงาน) · DelaySeconds หน่วง message ใหม่ตอนเข้า queue ไม่มีผลกับ message ที่ถูกรับแล้ว · long polling ลด empty receive เท่านั้น ไม่ได้ซ่อน message · retention period กำหนดอายุ message ใน queue ไม่เกี่ยวกับการรับซ้ำ"
    },
    {
      "q": "ระบบ onboarding ของบริษัท HR ต้องการให้ message ใหม่ที่ถูกส่งเข้า SQS standard queue **ยังไม่ถูก consumer เห็นเป็นเวลา 5 นาที** เพื่อรอให้ระบบ provisioning อื่นเตรียมข้อมูลให้พร้อมก่อน แล้วค่อยให้ consumer รับไปประมวลผล ข้อกำหนดนี้ใช้กับ message ทุกตัวใน queue ทีมไม่ต้องการแก้โค้ดของ consumer หรือ producer ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง visibility timeout ของ queue เป็น 300 วินาที",
        "ตั้ง ReceiveMessageWaitTimeSeconds ของ queue เป็น 300 วินาที",
        "ตั้ง DelaySeconds ของ queue เป็น 300 วินาที (delay queue)",
        "ตั้ง message retention period ของ queue เป็น 300 วินาที"
      ],
      "answerIndex": 2,
      "explanation": "Delay queue (DelaySeconds สูงสุด 15 นาที) ซ่อน message ใหม่จาก consumer ตามเวลาที่กำหนดทุก message โดยไม่ต้องแก้โค้ด · visibility timeout มีผลหลังจาก message ถูกรับแล้ว ไม่ใช่ตอนเข้า queue · ReceiveMessageWaitTimeSeconds (long polling) สูงสุด 20 วินาที และกำหนดเวลารอ message ของ request ไม่ใช่การซ่อน message · retention period 300 วินาทีจะลบ message ทิ้ง (ขั้นต่ำจริงคือ 60 วินาที) แทนที่จะหน่วงการมองเห็น"
    },
    {
      "q": "บริการแจ้งเตือนของบริษัทอีคอมเมิร์ซ poll SQS standard queue ทุก 1 วินาทีด้วย short polling แม้ช่วงดึกที่แทบไม่มี message ทำให้เสียค่า API request จำนวนมากไปกับ empty responses ทีมต้องการ **ลดค่าใช้จ่ายและจำนวน empty receive** โดยไม่เปลี่ยนชนิดของ queue และไม่เปลี่ยนจำนวน consumer ควรทำอย่างไร?",
      "options": [
        "ตั้ง DelaySeconds ของ queue เป็น 15 นาที เพื่อลดจำนวน message ที่ต้อง poll",
        "ตั้ง visibility timeout เป็น 0 วินาที เพื่อให้ message ว่างถูกรับไปได้เร็วขึ้น",
        "เปลี่ยนจาก standard queue เป็น FIFO queue เพื่อลดจำนวน empty response",
        "เปิด long polling โดยตั้ง ReceiveMessageWaitTimeSeconds เป็น 20 วินาที"
      ],
      "answerIndex": 3,
      "explanation": "long polling ให้ ReceiveMessage รอจนมี message หรือครบเวลา (สูงสุด 20 วินาที) จึงลด empty response และจำนวน request · DelaySeconds หน่วง message ใหม่ ทำให้ได้ message ช้าลงและไม่ได้ลดจำนวน poll · visibility timeout 0 ทำให้ message ที่รับไปแล้วกลับมา visible ทันที เกิดการประมวลผลซ้ำ · FIFO ไม่ได้ลด empty response และเปลี่ยนชนิด queue ขัดกับข้อกำหนด"
    },
    {
      "q": "Lambda ของบริษัทชำระเงินประมวลผล message จาก SQS standard queue ผ่าน event source mapping บาง message เป็น poison message ที่ fail ซ้ำ ๆ ทำให้ batch ถูกลองใหม่และ queue ติดขัด ทีมต้องการย้ายไป queue อื่นหลังลองแล้ว 5 ครั้งเพื่อวิเคราะห์ภายหลัง และต้อง **ย้ายกลับ source queue ได้เมื่อแก้โค้ดแล้ว** ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง DLQ แบบ standard บน source queue ด้วย maxReceiveCount = 5 แล้วใช้ DLQ redrive",
        "ตั้ง DLQ แบบ FIFO บน source queue ด้วย maxReceiveCount = 5 แล้วใช้ DLQ redrive",
        "ตั้ง on-failure destination ของ Lambda ไปยัง SQS queue ที่ใช้เก็บ message เสีย",
        "ตั้ง DLQ บน Lambda function เองด้วย dead-letter config ไปยัง SQS queue"
      ],
      "answerIndex": 0,
      "explanation": "redrive policy บน source queue (maxReceiveCount = 5 ซึ่งตรงกับคำแนะนำของ AWS ให้ตั้งอย่างน้อย 5 เพื่อเผื่อ retry จาก throttling) ย้าย message ที่รับเกินกำหนดไป DLQ ซึ่งต้องเป็น queue ชนิดเดียวกับ source (standard ↔ standard) และใช้ DLQ redrive ส่งกลับ source ได้ · DLQ แบบ FIFO ใช้กับ standard source ไม่ได้ · on-failure destination ไม่ใช่วิธีมาตรฐานสำหรับ SQS event source (ใช้ DLQ ของ queue) และไม่มีฟีเจอร์ redrive กลับ · DLQ ที่ตั้งบน function ใช้กับ async invocation เท่านั้น ไม่ครอบคลุม SQS polling ที่ Lambda เรียกแบบ sync"
    },
    {
      "q": "ฟังก์ชัน Lambda ของบริษัท logistics มี timeout 60 วินาทีและอ่าน SQS standard queue ที่ตั้ง visibility timeout ไว้ 30 วินาที ทีมพบว่า message ถูกประมวลผลซ้ำหลายครั้งโดยที่ function ไม่มี error และ message ยังไม่ครบ retry ทีมต้องการแก้ตาม **คำแนะนำของ AWS โดยไม่ลด timeout ของ function** ควรทำอย่างไร?",
      "options": [
        "ตั้ง visibility timeout ให้เท่ากับ timeout ของ function (60 วินาที) พอดี",
        "ตั้ง visibility timeout ของ queue อย่างน้อย 6 เท่าของ timeout ของ function",
        "ตั้ง DelaySeconds เป็น 360 วินาที เพื่อให้ function ประมวลผลได้ครบก่อน",
        "ลด batch size ของ event source mapping เหลือ 1 เพื่อไม่ให้ message ซ้ำ"
      ],
      "answerIndex": 1,
      "explanation": "เอกสาร AWS แนะนำให้ตั้ง visibility timeout ของ source queue อย่างน้อย 6 เท่าของ function timeout (เผื่อ retry และ batch window) · เท่ากับ timeout พอดีไม่เผื่อ retry จึงยังเสี่ยง message กลับมา visible ก่อนประมวลผลเสร็จ · DelaySeconds หน่วงตอนเข้า queue ไม่มีผลกับ message ที่ถูกรับแล้ว · batch size 1 ไม่เปลี่ยนความจริงที่ visibility timeout สั้นกว่าเวลาทำงาน"
    },
    {
      "q": "แอป Java ของบริษัทสำนักงานกฎหมายต้องส่งเอกสารขนาด 50 MB ผ่าน SQS ไปให้ worker ประมวลผล ปัจจุบัน SQS รับ message ได้สูงสุด 1 MiB ทีมต้องการ **ยังคงใช้ SQS เป็น queue** และแก้โค้ดให้น้อยที่สุด โดยไม่ย้ายระบบไปบริการอื่น ควรทำอย่างไร?",
      "options": [
        "ตั้ง maximum message size ของ queue เป็น 50 MB ผ่าน SetQueueAttributes",
        "ใช้ SendMessageBatch แบ่ง payload เป็น 10 ส่วนใน call เดียวกันแล้วรวมฝั่ง worker",
        "ใช้ SQS Extended Client Library เก็บ payload ใน S3 แล้วส่ง reference ผ่าน queue",
        "ส่ง payload ผ่าน SNS topic ที่ subscribe โดย SQS queue ของ worker"
      ],
      "answerIndex": 2,
      "explanation": "SQS Extended Client Library (Java) เก็บ payload ใน S3 (สูงสุด 2 GB) และส่งเฉพาะ reference ผ่าน queue จึงแก้โค้ดน้อย · MaximumMessageSize ตั้งได้สูงสุด 1 MiB (1,048,576 bytes) เกินไม่ได้ · SendMessageBatch รวมทั้ง batch ไม่เกิน 1 MiB เช่นกัน จึงไม่เพิ่มพื้นที่และต้องเขียนรวมเอง · ขีดจำกัดขนาด message ของ SNS ก็ยังเล็กกว่า 50 MB มาก"
    },
    {
      "q": "S3 bucket ในบัญชีเดียวกันต้องส่ง event `ObjectCreated` เข้า SQS queue ที่เข้ารหัสด้วย SSE-KMS แบบ customer managed key ทีมตั้ง queue policy อนุญาต `s3.amazonaws.com` ส่ง `sqs:SendMessage` แล้ว (มี aws:SourceArn ของ bucket) และ notification configuration ของ bucket ถูกต้อง แต่ event ยังไม่เข้า queue ควรแก้ที่ใด?",
      "options": [
        "สร้าง IAM role ให้ S3 bucket assume เพื่อส่ง message เข้า queue",
        "เพิ่ม statement ใน queue policy ให้ S3 ทำ `sqs:ReceiveMessage` บน queue",
        "เปลี่ยน queue เป็น FIFO เพราะ S3 event ต้องการ ordering ในการส่งเข้า queue",
        "เพิ่มสิทธิ์ `kms:GenerateDataKey` และ `kms:Decrypt` ให้ S3 service ใน key policy ของ KMS key"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อ queue เข้ารหัสด้วย customer managed key ผู้ส่งต้องใช้ key เข้ารหัส message ได้ ดังนั้น key policy ต้องอนุญาต S3 (`s3.amazonaws.com`) ใช้ `kms:GenerateDataKey` และ `kms:Decrypt` · S3 ส่ง event โดยใช้ resource policy ของ queue ไม่ใช้ IAM role ที่ assume · SendMessage คือ action ที่ถูกต้องอยู่แล้ว ReceiveMessage เป็นของ consumer · S3 event notification ใช้ได้กับ standard queue เท่านั้น ไม่ได้รองรับ FIFO"
    },
    {
      "q": "บริษัท A มี SQS queue ใน account 111122223333 และต้องการให้ IAM role `producer` ใน account 999988887777 ส่ง message เข้า queue นี้ได้ โดย **อนุญาตเฉพาะ role นั้นและเฉพาะ action `sqs:SendMessage`** ตาม least privilege และไม่ต้องการสร้างทรัพยากรเพิ่มใน account เจ้าของ queue ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง queue policy ให้ Principal เป็น role `producer` ทำ `sqs:SendMessage` และเพิ่ม IAM policy ใน account ของ role",
        "ตั้ง IAM policy ใน account 999988887777 อย่างเดียวโดยไม่แก้ queue policy ของ queue",
        "ตั้ง queue policy ให้ Principal เป็น `*` แล้วจำกัดสิทธิ์ด้วย IAM role ฝั่ง producer",
        "สร้าง IAM user ใน account 111122223333 แล้วให้ producer ใช้ access key ของ user นั้น"
      ],
      "answerIndex": 0,
      "explanation": "การเข้าถึงข้าม account ต้องได้รับอนุญาตทั้งสองฝั่ง: resource policy ของ queue ระบุ Principal ของ role และ IAM policy ของ role อนุญาตการเรียก · IAM policy ฝั่ง producer อย่างเดียวไม่พอสำหรับ cross-account เพราะฝั่ง queue ไม่ได้อนุญาต · Principal `*` เปิดให้ทุก account ส่งได้ ขัด least privilege แม้มี IAM จำกัดฝั่ง producer ก็ไม่ควบคุมคนอื่น · IAM user + access key แบบ long-lived เพิ่มภาระและความเสี่ยงโดยไม่จำเป็น"
    },
    {
      "q": "ระบบ order ของร้านค้าออนไลน์ต้องการให้ order service publish event ครั้งเดียว แล้ว inventory, billing และ email service ได้รับ event เหมือนกัน และ **message ไม่หายแม้ service ใดล่มอยู่ตอนนั้น** แต่ละ service ต้อง retry และมี DLQ ของตัวเองได้ และต้องไม่ผูกกับ endpoint ของ service อื่น ควรออกแบบอย่างไร?",
      "options": [
        "Publish ไป SNS topic แล้วให้แต่ละ service subscribe ผ่าน HTTPS endpoint โดยตรง",
        "Publish ไป SNS topic แล้วให้แต่ละ service มี SQS queue ของตัวเอง subscribe",
        "ส่งเข้า SQS queue เดียวแล้วให้ทั้งสาม service ช่วยกัน poll จาก queue นั้น",
        "ให้ order service เรียก API Gateway ของแต่ละ service แบบ synchronous ตามลำดับ"
      ],
      "answerIndex": 1,
      "explanation": "SNS fan-out ไป SQS ต่อ service ทำให้ทุก service ได้ event เหมือนกัน และ message ถูกเก็บใน queue จนกว่า service จะพร้อม พร้อม DLQ/retry แยกกัน · HTTPS subscription ผูกกับ endpoint ของ service อื่นและไม่มี buffer ถาวรแบบคิว (ต้องพึ่ง retry policy/DLQ ของ SNS) · queue เดียวทำให้แต่ละ message ถูก service เดียวรับไป ไม่ใช่ทุก service · เรียกแบบ synchronous ผูก availability กับทุก service และไม่มี buffer"
    },
    {
      "q": "SNS topic ของระบบแจ้งเตือนถูกตั้งให้ส่ง message ไปยัง SQS queue ใน account เดียวกัน แต่ queue ไม่ได้รับ message เลย ทีมตรวจพบว่า subscription ถูกสร้างและยืนยันแล้ว queue ไม่ได้เข้ารหัส KMS และทีมต้องการ **อนุญาตเฉพาะ topic นี้ส่งเข้า queue ได้** ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม IAM role ให้ SNS service assume เพื่อส่ง message เข้า queue",
        "เปิด content-based deduplication บน queue เพื่อให้รับ message จาก topic ได้",
        "เพิ่ม SQS access policy ให้ `sns.amazonaws.com` ส่งเข้าได้ โดยจำกัด `aws:SourceArn` เป็น topic นี้",
        "เพิ่ม filter policy บน subscription ให้ผ่านทุก message ไปยัง queue"
      ],
      "answerIndex": 2,
      "explanation": "SQS ต้องมี resource (access) policy ที่อนุญาต `sqs:SendMessage` จาก SNS และใส่ `aws:SourceArn` เป็น topic เพื่อจำกัดเฉพาะ topic นี้ · SNS ไม่ได้ assume IAM role เพื่อส่งเข้า SQS · content-based dedup เป็นฟีเจอร์ของ FIFO ไม่เกี่ยวกับสิทธิ์ · filter policy ใช้กรอง message ไม่ใช่ให้สิทธิ์ และถ้าไม่ตั้งก็ส่งทุกข้อความอยู่แล้ว"
    },
    {
      "q": "Topic เดียวของระบบ e-commerce รับ event ทุกสถานะของ order (`placed`, `shipped`, `cancelled`) ทีม shipping ต้องการรับเฉพาะ `placed` และ `shipped` ผ่าน SQS queue ของตัวเอง ส่วนทีมอื่นยังรับทุกสถานะ ทีมต้องการ **ไม่สร้าง topic เพิ่มและไม่แก้โค้ด publisher** ซึ่งตอนนี้ส่ง attribute `order_status` มากับทุก message ควรทำอย่างไร?",
      "options": [
        "สร้าง SNS topic แยกสำหรับแต่ละสถานะแล้วให้ publisher ส่งแยกตามสถานะ",
        "ให้ queue ของทีม shipping รับทั้งหมดแล้วให้ consumer ทิ้งสถานะ cancelled เอง",
        "ตั้ง filter policy ที่ topic ระดับ publisher ให้ใช้กับทุก subscription พร้อมกัน",
        "ตั้ง filter policy บน subscription ของ queue ทีม shipping ให้รับเฉพาะ order_status ที่ต้องการ"
      ],
      "answerIndex": 3,
      "explanation": "filter policy ผูกกับ subscription จึงกรองเฉพาะ message ที่ตรงเงื่อนไขของแต่ละ subscriber โดยไม่ต้องแก้ publisher หรือสร้าง topic เพิ่ม · topic แยกต่อสถานะต้องแก้ publisher และเพิ่มทรัพยากร · ให้ consumer ทิ้งเองยังเสียค่า SQS/ประมวลผลของ message ที่ไม่ต้องการ · filter policy ไม่ได้ตั้งที่ topic แต่ตั้งต่อ subscription ทำให้ทีมอื่นยังได้ทุกสถานะ"
    },
    {
      "q": "ระบบธนาคารต้องส่ง event การโอนเงินจาก SNS ไปยัง SQS โดยต้องการให้ **ลำดับตามบัญชีและไม่มีข้อความซ้ำ** ตลอดเส้นทางตั้งแต่ topic จนถึง queue ผู้บริโภคเป็นแอปบน EC2 ที่ poll queue ควรเลือกชนิด topic และ subscriber อย่างไร?",
      "options": [
        "SNS FIFO topic ที่ subscribe ด้วย SQS FIFO queue โดยใช้ account ID เป็น MessageGroupId",
        "SNS FIFO topic ที่ subscribe ด้วย SQS FIFO queue โดยใช้ UUID แบบสุ่มเป็น MessageGroupId",
        "SNS standard topic ที่ subscribe ด้วย SQS FIFO queue โดยใช้ account ID เป็น group",
        "SNS standard topic ที่ subscribe ด้วย SQS standard queue แล้วให้ consumer เรียงตาม timestamp ของ message"
      ],
      "answerIndex": 0,
      "explanation": "SNS FIFO topic รักษาลำดับตาม MessageGroupId และ dedup แล้วส่งต่อให้ SQS FIFO queue ที่รักษาลำดับต่อเนื่อง จึงเรียงต่อบัญชีตลอดเส้นทาง · UUID แบบสุ่มเป็น group ทำให้ message ของบัญชีเดียวกันอยู่คนละ group จึงไม่มีลำดับต่อบัญชี · SNS standard topic ใช้กับ SQS FIFO queue เป็น subscriber ไม่ได้ ส่วนเฉพาะ FIFO topic เท่านั้นที่ส่งให้ FIFO queue รักษาลำดับและ dedup ได้ · standard topic + standard queue ส่งซ้ำแบบ at-least-once และ timestamp ฝั่ง consumer ไม่รับประกันลำดับ/ไม่ซ้ำตลอดเส้นทาง"
    },
    {
      "q": "ทีมของบริษัท ad-tech มี Kinesis Data Stream 4 shard ที่ producer ใช้ partition key เป็น `deviceType` ซึ่งมีค่าเพียง 3 แบบ ทีมเพิ่ม shard เป็น 8 แล้วแต่ยังเจอ `ProvisionedThroughputExceededException` ที่ shard เดิม ๆ อยู่ ทีมต้องการแก้ปัญหา **โดยไม่เพิ่ม shard อีก** ควรทำอย่างไร?",
      "options": [
        "เปิด enhanced fan-out ให้ producer เพื่อเพิ่ม throughput ฝั่งเขียนต่อ shard",
        "เปลี่ยน partition key เป็นค่าที่มีความหลากหลายสูง เช่น deviceId",
        "เพิ่ม retention period เป็น 7 วัน เพื่อให้ shard มีที่เก็บ record มากขึ้น",
        "เปลี่ยนจาก PutRecord เป็น PutRecords เพื่อส่งหลาย record ไป shard ต่าง ๆ"
      ],
      "answerIndex": 1,
      "explanation": "record ที่มี partition key เดียวกันไปลง shard เดียวกัน key ที่มีแค่ 3 ค่าทำให้เกิด hot shard ต้องใช้ key ที่กระจายสูง (deviceId) · enhanced fan-out เพิ่ม throughput ฝั่ง **อ่าน** ของ consumer ไม่เกี่ยวกับการเขียน · retention กำหนดระยะเวลาเก็บ ไม่เพิ่มอัตราเขียน (1 MB/s ต่อ shard) · PutRecords ลด round trip แต่ record ยังถูก hash ตาม partition key ไปที่ shard เดิม"
    },
    {
      "q": "บริษัทวิเคราะห์ข้อมูลมี Kinesis Data Stream ที่ consumer application ตัวหนึ่งอ่านอยู่ เมื่อเพิ่ม consumer application ตัวที่ 2 และ 3 บน stream เดียวกัน (ใช้ shared throughput แบบ `GetRecords`) เพื่อทำ analytics ที่ต่างกัน พบว่าทุกตัวอ่านช้าลงและเจอ throttle ทีมต้องการให้ **แต่ละ consumer ได้ throughput เต็มของตัวเอง** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม retention period เป็น 365 วัน เพื่อให้ consumer อ่านได้ทัน",
        "เปลี่ยนจาก Kinesis Data Streams เป็น Amazon Data Firehose ไปยัง S3",
        "ลงทะเบียนแต่ละ consumer ให้ใช้ enhanced fan-out",
        "เปลี่ยน stream เป็น on-demand mode เพื่อเพิ่ม read throughput ต่อ consumer"
      ],
      "answerIndex": 2,
      "explanation": "shared throughput คือ 2 MB/s ต่อ shard ที่แบ่งกันทุก consumer ส่วน enhanced fan-out ให้แต่ละ consumer ได้ 2 MB/s ต่อ shard แบบ push ผ่าน SubscribeToShard · retention ไม่เกี่ยวกับ throughput ในการอ่าน · Firehose ส่งไปปลายทางเดียวและไม่เหมาะกับหลาย consumer ที่ทำ analytics ต่างกัน · on-demand ปรับจำนวน shard แต่ยังแบ่ง read throughput ต่อ shard แบบ shared ให้ consumer ที่ไม่ได้ใช้ enhanced fan-out"
    },
    {
      "q": "ทีมการตลาดของบริษัทสื่อต้องการโหลดข้อมูล clickstream จาก web app เข้า S3 แบบ near-real-time เพื่อให้ analyst query ด้วย Athena โดยแปลงเป็น Parquet ก่อนเก็บ ทีมมีวิศวกรจำกัด ไม่ต้องการบริหาร shard หรือเขียน consumer เอง และ latency ระดับหนึ่งนาทีรับได้ ควรเลือกวิธีที่ **ดูแลน้อยที่สุด** คืออะไร?",
      "options": [
        "Kinesis Data Streams ร่วมกับ KCL consumer บน EC2 ที่เขียนไฟล์ Parquet ลง S3",
        "Kinesis Data Streams ร่วมกับ Lambda consumer ที่เขียนไฟล์ Parquet ลง S3",
        "Amazon Managed Service for Apache Flink ที่อ่านจาก stream แล้วเขียนไฟล์ Parquet ลง S3",
        "Amazon Data Firehose ส่งเข้า S3 พร้อมเปิด record format conversion"
      ],
      "answerIndex": 3,
      "explanation": "Firehose เป็น fully managed ไม่ต้องจัดการ shard/consumer มีการ buffer และแปลง record เป็น Parquet/ORC ให้เองก่อนส่ง S3 · KCL บน EC2 ต้องดูแลเครื่อง/scale/checkpoint เอง · Lambda consumer ต้องเขียนโค้ดแปลง Parquet, จัดการ batch และ stream/shard เอง · Managed Flink ทำได้แต่ต้องพัฒนาแอป Flink และเป็นเครื่องมือเกินความจำเป็นสำหรับการโหลดอย่างง่าย"
    },
    {
      "q": "ทีมความเสี่ยงของบริษัทบัตรเครดิตต้องการวิเคราะห์ stream ข้อมูลธุรกรรมแบบ real-time เพื่อนับจำนวนธุรกรรมต่อ 1 นาที (tumbling window) พร้อม sliding window หลายขนาด, join กับ stream อื่น และตรวจจับความผิดปกติด้วย SQL ข้อมูลไหลเข้า Kinesis Data Streams อยู่แล้ว ทีมคุ้นเคยกับ SQL และ Flink และ **ไม่ต้องการจัดการ server** ควรใช้บริการใด?",
      "options": [
        "Amazon Managed Service for Apache Flink อ่านจาก Kinesis Data Streams",
        "Amazon Data Firehose ส่งเข้า S3 แล้วใช้ Athena query ตาม window ทุกนาที",
        "Lambda ที่อ่าน stream ผ่าน ParallelizationFactor และเก็บ state ไว้ใน memory",
        "SQS FIFO queue ที่รับข้อมูลจาก stream แล้วให้ EC2 ประมวลผลต่อ"
      ],
      "answerIndex": 0,
      "explanation": "Managed Service for Apache Flink รัน SQL/Flink บน stream แบบ managed รองรับ windowing (tumbling/sliding) และ state ที่ทนทาน · Firehose + Athena เป็น batch ที่มี latency สูงและ window ไม่ real-time · Lambda tumbling window รองรับ state ได้เพียง 1 MB ต่อ shard และไม่มี sliding window, SQL หรือฟังก์ชันตรวจจับความผิดปกติในตัว · SQS FIFO + EC2 ต้องดูแลเครื่อง/scale เอง และ SQS ไม่ได้เชื่อมกับ Kinesis โดยตรง"
    },
    {
      "q": "Lambda ของบริษัท IoT อ่าน Kinesis Data Stream 2 shard แต่ประมวลผลช้ากว่าอัตราที่ record เข้ามา ทำให้ iterator age เพิ่มขึ้นเรื่อย ๆ ทีมต้องการเพิ่มความขนานในการประมวลผล **โดยไม่ต้อง reshard** และยังต้องรักษาลำดับ record ของ partition key เดียวกันไว้ ควรตั้งค่าอย่างไร?",
      "options": [
        "สร้าง SQS standard queue คั่นกลางเพื่อให้ Lambda scale ได้ไม่จำกัด",
        "เพิ่ม ParallelizationFactor บน event source mapping ของ stream",
        "ตั้ง MaximumRetryAttempts เป็น 0 เพื่อให้ batch ที่ช้าถูกข้ามไป",
        "เพิ่ม provisioned concurrency ของ Lambda เป็นเท่าตัวของจำนวน shard"
      ],
      "answerIndex": 1,
      "explanation": "ParallelizationFactor (1-10) ให้ Lambda ประมวลผลหลาย batch พร้อมกันต่อ shard โดย record ที่มี partition key เดียวกันยังเรียงตามลำดับ · SQS standard ไม่รับประกันลำดับและต้องมี producer เพิ่ม · MaximumRetryAttempts 0 ทำให้ข้ามข้อมูลที่ล้มเหลวและไม่ได้เพิ่มความขนาน · provisioned concurrency ลด cold start แต่ concurrency ต่อ shard ยังเป็น 1 batch ถ้าไม่เพิ่ม ParallelizationFactor"
    },
    {
      "q": "ทีมสตรีมมิงมี Kinesis Data Stream แบบ provisioned ที่มี shard เย็นหลายตัวนอกเวลาทำการ ทำให้จ่ายเงินต่อ shard-hour โดยไม่จำเป็น ทีมยังต้องใช้ stream เดิมต่อและมีข้อมูลที่ยังไม่หมดอายุอยู่ จึงต้องการ **ลดจำนวน shard โดยไม่สูญเสียข้อมูลที่มีอยู่** ควรทำอย่างไร?",
      "options": [
        "ทำ shard split กับ shard ที่ traffic ต่ำเพื่อลดภาระต่อ shard",
        "ลบ stream แล้วสร้างใหม่ด้วยจำนวน shard ที่น้อยลง",
        "ทำ shard merge กับสอง shard ที่อยู่ติดกันและมี traffic ต่ำ",
        "ลด retention period เหลือ 24 ชั่วโมง เพื่อให้จำนวน shard ลดลงอัตโนมัติ"
      ],
      "answerIndex": 2,
      "explanation": "MergeShards รวม shard ที่อยู่ติดกัน (hash key range ต่อกัน) สองตัวเป็นหนึ่งเดียว จึงลดจำนวน shard และค่าใช้จ่ายโดยข้อมูลเดิมยังอ่านได้ · split เพิ่มจำนวน shard ทำให้ค่าใช้จ่ายสูงขึ้น · ลบ stream ทำให้ข้อมูลที่ยังไม่หมดอายุหายไป · retention ไม่เกี่ยวกับจำนวน shard"
    },
    {
      "q": "แอปของบริษัท logging ต้องส่ง log event 5,000 รายการต่อวินาทีเข้า SQS standard queue ทีมพบว่าค่าใช้จ่ายจากจำนวน API request สูง และการ DeleteMessage ทีละตัวทำให้ throughput ฝั่ง consumer ไม่พอ ทีมต้องการ **ลดจำนวน API call และค่าใช้จ่าย** โดยไม่เปลี่ยนบริการ ควรทำอย่างไร?",
      "options": [
        "ตั้ง MaxNumberOfMessages เป็น 100 บน ReceiveMessage เพื่อรับครั้งละมาก ๆ",
        "ใช้ PurgeQueue เป็นระยะเพื่อล้าง message ที่ประมวลผลแล้วทั้งหมดในครั้งเดียว",
        "เปลี่ยนเป็น FIFO queue เพราะ throughput ต่อ API call สูงกว่า standard",
        "ใช้ SendMessageBatch และ DeleteMessageBatch ครั้งละสูงสุด 10 message"
      ],
      "answerIndex": 3,
      "explanation": "Batch API (SendMessageBatch/DeleteMessageBatch) รวมสูงสุด 10 message ต่อ request จึงลดจำนวน request และค่าใช้จ่ายลงหลายเท่า · MaxNumberOfMessages สูงสุด 10 ต่อ ReceiveMessage ตั้ง 100 ไม่ได้ และไม่ช่วยลด DeleteMessage · PurgeQueue ลบ message ทั้งหมดรวมที่ยังไม่ประมวลผลและไม่ใช่การยืนยันว่างานเสร็จ · FIFO มี throughput ต่อ API ต่ำกว่า standard (ถ้าไม่ใช้ high throughput mode)"
    },
    {
      "q": "ทีมของบริษัทแปลงวิดีโอต้องการ scale Auto Scaling group ของ EC2 worker ตามจำนวนงานที่ค้างใน SQS queue เพื่อให้ประมวลผลงานค้างทันในช่วง peak โดยจำนวนงานไม่คงที่ตามเวลา ทีมต้องการ **ไม่เขียนโค้ดหรือ Lambda เพิ่มเอง** ควรตั้งค่าอย่างไร?",
      "options": [
        "สร้าง CloudWatch alarm บน ApproximateNumberOfMessagesVisible ของ queue แล้วผูกกับ scaling policy ของ ASG",
        "สร้าง CloudWatch alarm บน NumberOfMessagesSent ของ queue แล้วผูกกับ scaling policy ของ ASG",
        "ตั้ง EventBridge schedule เพิ่มจำนวน instance ทุกชั่วโมงในช่วง peak",
        "ตั้ง SNS topic ที่ publish ทุก message แล้วให้ ASG subscribe เพื่อเพิ่ม instance"
      ],
      "answerIndex": 0,
      "explanation": "metric `ApproximateNumberOfMessagesVisible` (หรือ backlog per instance) สะท้อนงานที่ค้าง การผูก alarm/target tracking กับ ASG scale ตามโหลดจริง · NumberOfMessagesSent นับ message ที่ส่งเข้า ไม่ใช่งานที่ค้าง จึงไม่บอกว่า worker ตามทันหรือไม่ · schedule ไม่ตอบสนองต่อปริมาณจริง · ASG ไม่ได้ subscribe SNS เพื่อ scale และจะเป็น message ต่อ instance ซึ่งไม่ใช่กลไกของ ASG"
    },
    {
      "q": "ทีมมี S3 bucket ที่ต้องส่ง event `ObjectCreated` ไปยัง SQS queue ของ 3 ทีมที่แตกต่างกัน ทุกทีมต้องได้ event เหมือนกันสำหรับ prefix `uploads/` แต่ S3 ไม่อนุญาตให้ตั้ง notification หลายตัวที่ event type และ prefix ที่ทับซ้อนกันไปยัง destination ต่างกัน ทีมต้องการให้ทุกทีมรับ event ได้แยกกันโดยไม่กระทบกัน ควรออกแบบอย่างไร?",
      "options": [
        "สร้าง S3 bucket สามใบแล้วให้ replicate object ไปทุกใบก่อนส่ง event เข้าแต่ละ queue",
        "ส่ง S3 event เข้า SNS topic เดียว แล้วให้ 3 SQS queue subscribe topic นั้น",
        "ตั้ง notification เข้า SQS queue เดียวแล้วให้ทุกทีมช่วยกัน poll จาก queue นั้น",
        "ตั้ง notification สามตัวที่ prefix `uploads/` เดียวกันแต่ต่าง event type เช่น Put, Post, Copy ให้แต่ละคิวรับคนละแบบ"
      ],
      "answerIndex": 1,
      "explanation": "SNS fan-out: S3 ส่งเข้า topic เดียว แล้ว topic กระจายสำเนาไปยังแต่ละ SQS queue ของแต่ละทีม จึงรับ event เหมือนกันแยกกัน · หลาย bucket + replication เพิ่มต้นทุนและความซับซ้อนโดยไม่จำเป็น · queue เดียวทำให้แต่ละ message ถูกทีมเดียวรับไป ไม่ใช่ทุกทีม · ตัวเลือกสุดท้ายทำให้แต่ละคิวได้ event แค่บางชนิด ไม่ครบเหมือนกันทุกทีม"
    },
    {
      "q": "แอปบน Lambda ของบริษัทอีคอมเมิร์ซอ่านจาก SQS standard queue ผ่าน event source mapping ช่วง peak Lambda scale เร็วจนท่วม database ที่รองรับ connection จำกัด ทีมต้องการ **จำกัดจำนวน Lambda ที่อ่านจาก queue นี้พร้อมกัน** โดยไม่กระทบ function อื่นในบัญชีและไม่เสีย message ที่ถูก throttle ควรตั้งอะไร?",
      "options": [
        "ตั้ง reserved concurrency ให้ function ที่อ่าน queue นี้เป็นค่าต่ำ",
        "ลด visibility timeout ของ queue เพื่อให้ message ถูกส่งให้ Lambda ช้าลง",
        "ตั้ง maximum concurrency บน event source mapping ของ SQS queue นี้",
        "เปลี่ยน queue เป็น FIFO เพราะ FIFO จำกัด concurrency ตามจำนวน message group"
      ],
      "answerIndex": 2,
      "explanation": "Maximum concurrency บน event source mapping ของ SQS จำกัดจำนวน concurrent invocation จาก queue นั้นโดยเฉพาะ และ message ที่ยังไม่ถูกรับจะรอใน queue ไม่ถูกทิ้ง · reserved concurrency ที่ต่ำกว่าการใช้งานทำให้ poller ถูก throttle ได้ ทำให้ message กลับ visible และอาจไปถึง DLQ ตาม maxReceiveCount · visibility timeout ไม่ควบคุมอัตราการส่งให้ Lambda · FIFO จำกัดตาม message group ซึ่งเปลี่ยนสถาปัตยกรรมโดยไม่จำเป็นและไม่ใช่การกำหนดเพดานตรง ๆ"
    }
  ]
};

export default topic;
