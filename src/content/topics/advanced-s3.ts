import type { Topic } from "../types";

const topic: Topic = {
  "slug": "advanced-s3",
  "no": "10",
  "title": "Advanced Amazon S3",
  "subtitle": "เจาะลึก Lifecycle Rules, Event Notifications, Performance, Tags & Metadata สำหรับ DVA-C02",
  "category": "storage",
  "icon": "Box",
  "summary": "หัวข้อ Advanced Amazon S3 รวมเรื่องที่ออกสอบบ่อยใน DVA-C02 ได้แก่ S3 Lifecycle Rules (transition + expiration, noncurrent versions, incomplete multipart, scope ด้วย prefix/tags) คู่กับ Storage Class Analysis ที่ช่วยแนะนำ, S3 Event Notifications (trigger SNS/SQS/Lambda หรือส่งเข้า EventBridge พร้อมเรื่อง resource policy และ latency), S3 Performance (baseline 3,500 PUT / 11,000 GET ต่อ prefix (GET เดิม 5,500), multipart upload, Transfer Acceleration, byte-range fetches) และ Object Tags & user-defined Metadata เน้นจำตัวเลข limit ให้แม่นและแยกแยะว่าเมื่อไรใช้เครื่องมือไหน",
  "readMin": 18,
  "sections": [
    {
      "id": "overview",
      "no": "01",
      "title": "ภาพรวม Advanced S3 และสิ่งที่ออกสอบ",
      "blocks": [
        {
          "type": "paragraph",
          "text": "หัวข้อ **Advanced Amazon S3** ใน DVA-C02 ไม่ได้เน้นพื้นฐานการสร้าง bucket แต่เน้นการ **optimize cost, performance และ event-driven architecture** ข้อสอบมักเป็น scenario ให้เลือกเครื่องมือที่ถูกต้อง และถาม **ตัวเลข limit** ที่ต้องจำให้แม่น"
        },
        {
          "type": "bulletList",
          "items": [
            "**S3 Lifecycle Rules** + **Storage Class Analysis** เพื่อ optimize cost ตามอายุและ access pattern",
            "**S3 Event Notifications** เพื่อ trigger SNS/SQS/Lambda หรือส่งเข้า **EventBridge**",
            "**S3 Performance** เช่น baseline throughput, multipart upload, Transfer Acceleration, byte-range fetches",
            "**Object Tags & Metadata** สำหรับ filter, access control และเก็บข้อมูลเสริม"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์มักให้ keyword เช่น \"ลดค่าใช้จ่ายอัตโนมัติตามอายุ\" => Lifecycle, \"ใกล้ผู้ใช้ทั่วโลก/เร่ง upload ข้ามทวีป\" => Transfer Acceleration, \"trigger เมื่อมี object ใหม่\" => Event Notifications. จับ keyword ให้แม่นจะตอบได้เร็ว",
          "title": "กลยุทธ์การอ่าน"
        }
      ]
    },
    {
      "id": "lifecycle-rules",
      "no": "02",
      "title": "S3 Lifecycle Rules",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**S3 Lifecycle Rules** ใช้จัดการ object อัตโนมัติตามอายุ เพื่อประหยัดค่าใช้จ่าย แบ่งเป็น 2 ประเภท action หลัก"
        },
        {
          "type": "subCard",
          "title": "Transition Actions",
          "desc": "กำหนดให้ย้าย object ไปยัง **storage class** อื่นเมื่อถึงอายุที่กำหนด เช่น ย้ายไป Standard-IA หลัง 60 วัน, ย้ายไป Glacier Flexible Retrieval หลัง 180 วัน เหมาะกับข้อมูลที่ถูกเข้าถึงน้อยลงเมื่อเวลาผ่านไป"
        },
        {
          "type": "subCard",
          "title": "Expiration Actions",
          "desc": "กำหนดให้ **ลบ object** เมื่อถึงอายุที่กำหนด เช่น ลบ access logs หลัง 365 วัน และยังสามารถลบ **noncurrent versions** (เวอร์ชันเก่าเมื่อเปิด Versioning) และลบ **incomplete multipart uploads** ที่ค้างอยู่"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้กับ **noncurrent (previous) versions** ได้แยกจาก current version (ต้องเปิด Versioning)",
            "ลบ **incomplete multipart uploads** ที่ค้างเกินจำนวนวันที่กำหนด เพื่อลด cost ที่มองไม่เห็น",
            "กำหนด **scope** ได้ด้วย **prefix** (เช่น logs/) และ/หรือ **object tags** หรือทั้ง bucket",
            "หนึ่ง bucket มีได้หลาย rule และแต่ละ rule มีได้ทั้ง transition และ expiration"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "Lifecycle **transition** ไม่ใช่ event-driven และไม่ได้เกิดทันที AWS ประมวลผลแบบ batch (อาจใช้เวลาถึงระดับวัน) ถ้าโจทย์ต้องการ action ทันทีหลังเกิด event ให้ใช้ **S3 Event Notifications** ไม่ใช่ Lifecycle",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "storage-class-analysis",
      "no": "03",
      "title": "S3 Storage Class Analysis",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**S3 Storage Class Analysis** ช่วยวิเคราะห์ **access pattern** เพื่อแนะนำว่าเมื่อใดควรย้าย object จาก **Standard** ไป **Standard-IA** โดยให้รายงานเป็น CSV รายวัน ใช้ประกอบการตั้ง Lifecycle Rules"
        },
        {
          "type": "bulletList",
          "items": [
            "แนะนำเฉพาะการ transition ระหว่าง **Standard และ Standard-IA** เท่านั้น",
            "**ไม่ครอบคลุม** One-Zone-IA และ Glacier classes",
            "เป็นแค่ **คำแนะนำ (recommendation)** ไม่ได้ย้าย object ให้เอง ต้องใช้ Lifecycle Rules ทำจริง",
            "อัปเดตรายงานรายวัน ปกติเห็นผลหลังเปิดใช้ราว 24-48 ชั่วโมง"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ถาม \"จะรู้ได้อย่างไรว่าควรตั้ง Lifecycle transition เมื่อไร\" คำตอบคือ **Storage Class Analysis** ถ้าโจทย์ถาม \"ทำการย้ายจริงอัตโนมัติ\" คำตอบคือ **Lifecycle Rules**",
          "title": "Tip สอบ"
        }
      ]
    },
    {
      "id": "event-notifications",
      "no": "04",
      "title": "S3 Event Notifications",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**S3 Event Notifications** ส่งเหตุการณ์เมื่อเกิด event บน object เช่น object ถูกสร้าง ลบ หรือ restore เพื่อ trigger งานต่อ รองรับ destination ได้แก่ **SNS, SQS, Lambda** และส่งเข้า **EventBridge**"
        },
        {
          "type": "bulletList",
          "items": [
            "event types ที่พบบ่อย: **s3:ObjectCreated:*** (Put/Post/Copy/CompleteMultipartUpload), **s3:ObjectRemoved:***, **s3:ObjectRestore:***, **s3:Replication:***",
            "ต้องตั้ง **resource (resource-based) policy** ให้ S3 service principal เรียก destination ได้ เช่น SQS access policy, SNS topic policy, Lambda resource policy",
            "กรอง event ด้วย prefix/suffix ได้ (เช่น เฉพาะ .jpg ในโฟลเดอร์ images/)",
            "ใช้ **SNS fan-out** ส่ง event เดียวไปหลาย SQS queue ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "S3 Event Notifications โดยทั่วไปส่งภายใน **ไม่กี่วินาที** แต่บางครั้งอาจนานถึงระดับ **นาที** และปกติส่ง notification **หนึ่งครั้งต่อ event แต่ไม่รับประกัน** (อาจซ้ำได้) ถ้าโจทย์เน้นความน่าเชื่อถือ/replay/หลาย destination ให้เลือก **EventBridge**",
          "title": "กับดักข้อสอบ - Delivery & Latency"
        }
      ]
    },
    {
      "id": "eventbridge",
      "no": "05",
      "title": "S3 Events เข้า Amazon EventBridge",
      "blocks": [
        {
          "type": "paragraph",
          "text": "การส่ง S3 events เข้า **Amazon EventBridge** ให้ความสามารถขั้นสูงเหนือกว่าการส่งตรงไป SNS/SQS/Lambda เหมาะเมื่อต้องการ **advanced filtering และหลาย destination**"
        },
        {
          "type": "bulletList",
          "items": [
            "**Advanced filtering** ด้วย JSON rules (กรองตาม metadata, object size ฯลฯ)",
            "ส่งไปได้มากกว่า **18 AWS service destinations**",
            "รองรับ **Archive และ Replay** ของ event",
            "มี capabilities เช่น reliable delivery, multiple destinations จาก event เดียว"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "Direct (SNS/SQS/Lambda)",
            "EventBridge"
          ],
          "rows": [
            [
              "Destinations",
              "SNS, SQS, Lambda เท่านั้น",
              "18+ AWS services"
            ],
            [
              "Filtering",
              "prefix/suffix พื้นฐาน",
              "Advanced JSON filtering"
            ],
            [
              "Archive / Replay",
              "ไม่มี",
              "มี"
            ],
            [
              "Fan-out หลายปลายทาง",
              "ต้องผ่าน SNS",
              "รองรับในตัว"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "keyword \"filter แบบละเอียด\", \"ส่งไปหลาย service\", \"archive/replay events\" => เลือก **EventBridge** เสมอ",
          "title": "Tip สอบ"
        }
      ]
    },
    {
      "id": "performance",
      "no": "06",
      "title": "S3 Performance (Baseline & Throughput)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "S3 scale อัตโนมัติและให้ throughput สูงมาก แต่ต้องจำ **baseline ต่อ prefix** ให้แม่น เพราะออกสอบบ่อย"
        },
        {
          "type": "bulletList",
          "items": [
            "รองรับอย่างน้อย **3,500 requests/s** สำหรับ **PUT/COPY/POST/DELETE** ต่อ prefix",
            "รองรับอย่างน้อย **11,000 requests/s** สำหรับ **GET/HEAD** ต่อ prefix (**เดิม 5,500** ข้อสอบเก่ายังอาจใช้ค่านี้)",
            "**ไม่มี limit ของจำนวน prefix** ใน bucket การกระจาย object ข้ามหลาย prefix เพิ่ม throughput แบบ horizontal",
            "prefix คือ path ระหว่างชื่อ bucket กับชื่อไฟล์ เช่น object key folder1/sub1/file => prefix คือ /folder1/sub1/"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ตัวเลข 3,500 (PUT) / 11,000 (GET; เดิม 5,500) เป็น **ต่อ prefix ต่อวินาที** ไม่ใช่ต่อ bucket ถ้าต้องการ throughput สูงขึ้น ให้กระจาย object ข้ามหลาย prefix อย่าจำสลับ PUT กับ GET (PUT = 3,500, GET = 11,000 — เดิม 5,500)",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**SSE-KMS กับ throughput**: ทุกครั้งที่ upload เรียก **`GenerateDataKey`** และ download เรียก **`Decrypt`** ซึ่ง **นับเข้า KMS request quota ต่อ Region** — ถ้าทราฟฟิกสูงอาจโดน throttle (แก้ด้วย **S3 Bucket Keys** หรือขอเพิ่ม quota)",
            "**S3 Select / Glacier Select**: ใช้ SQL กรองแถว/คอลัมน์ฝั่ง server ลดข้อมูลที่ส่ง **หมายเหตุ: ปิดรับลูกค้าใหม่แล้ว** (ลูกค้าเดิมยังใช้ได้) ปัจจุบันแนะนำ Athena หรือดึงข้อมูลทั้ง object",
            "**เปิด versioning** ถ้าต้องการให้ **ทุกการเขียนสร้าง event** (การเขียน key เดียวกันพร้อมกันบน bucket ที่ไม่ได้เปิด versioning อาจได้ event เพียงครั้งเดียว)"
          ]
        }
      ]
    },
    {
      "id": "upload-download-optimization",
      "no": "07",
      "title": "Multipart Upload, Transfer Acceleration & Byte-Range Fetches",
      "blocks": [
        {
          "type": "paragraph",
          "text": "3 เทคนิคหลักในการ optimize การรับส่งข้อมูล ซึ่งทำงานคนละบทบาทและออกสอบให้แยกแยะ"
        },
        {
          "type": "subCard",
          "title": "Multipart Upload",
          "desc": "แบ่งไฟล์เป็นหลาย part แล้ว upload แบบขนาน **แนะนำเมื่อไฟล์ > 100MB** และ **จำเป็น (required) เมื่อไฟล์ > 5GB** เพราะ single PUT รองรับสูงสุด 5GB ช่วยเพิ่มความเร็วและ resume ได้ ควรใช้ Lifecycle rule ลบ incomplete parts"
        },
        {
          "type": "subCard",
          "title": "S3 Transfer Acceleration",
          "desc": "เร่งความเร็ว **transfer (upload/download)** โดยส่งผ่าน **AWS edge location** ที่ใกล้ผู้ใช้ที่สุด แล้ววิ่งผ่าน AWS private network ไปยัง bucket region เหมาะกับการรับส่งข้าม region/ทวีป ใช้ร่วมกับ multipart upload ได้"
        },
        {
          "type": "subCard",
          "title": "Byte-Range Fetches",
          "desc": "ใช้ HTTP Range header ดึงเฉพาะช่วง byte ของ object ทำให้ **download แบบขนาน** ได้เร็วขึ้น ใช้ retry เฉพาะส่วนที่ fail หรือดึงเฉพาะส่วนหัวของไฟล์ (เช่น metadata) ได้"
        },
        {
          "type": "comparison",
          "headers": [
            "สถานการณ์",
            "เทคนิคที่ใช้"
          ],
          "rows": [
            [
              "upload ไฟล์ใหญ่ (>100MB, จำเป็น >5GB)",
              "Multipart Upload"
            ],
            [
              "เร่ง upload/download ข้ามทวีป ผู้ใช้ทั่วโลก",
              "S3 Transfer Acceleration"
            ],
            [
              "download ไฟล์ใหญ่แบบขนาน หรือดึงบางส่วน",
              "Byte-Range Fetches"
            ]
          ]
        }
      ]
    },
    {
      "id": "tags-metadata",
      "no": "08",
      "title": "S3 Object Tags & Metadata",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Object Tags** และ **Metadata** ใช้เก็บข้อมูลเสริมของ object แต่มีบทบาทต่างกัน ออกสอบให้แยกความต่าง"
        },
        {
          "type": "subCard",
          "title": "Object Tags",
          "desc": "key-value สูงสุด **10 tags** ต่อ object ใช้ filter ใน **Lifecycle Rules**, **fine-grained access control** ใน IAM/bucket policy (เงื่อนไข tag) และ **Storage Class Analysis** สามารถแก้ไขได้ตลอด"
        },
        {
          "type": "subCard",
          "title": "User-defined Metadata",
          "desc": "ต้องขึ้นต้นด้วย **x-amz-meta-** ตามด้วยชื่อ key (S3 เก็บ key เป็น lowercase) กำหนดตอน upload object เป็น key-value แนบไปกับ object"
        },
        {
          "type": "subCard",
          "title": "System Metadata",
          "desc": "S3 จัดการเอง เช่น Content-Length, Content-Type, Last-Modified, storage class บางส่วนแก้ไขได้บางส่วนแก้ไม่ได้"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำว่า **tags = 10 ตัว ใช้ filter/policy/analytics**, **user metadata = ขึ้นต้น x-amz-meta-**. หากต้องการ \"ค้นหา object ตาม metadata\" S3 ไม่รองรับ search โดยตรง ต้องใช้ index ภายนอก (เช่น DynamoDB) หรือ S3 Inventory + Athena",
          "title": "Tip สอบ"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ทีมต้องการย้ายไฟล์อัตโนมัติไปยัง S3 Glacier Flexible Retrieval หลังจากผ่านไป 90 วัน และลบทิ้งหลังจาก 365 วัน ควรใช้อะไร?",
      "options": [
        "S3 Event Notifications ที่ trigger Lambda",
        "S3 Lifecycle Rules ที่มี transition action และ expiration action",
        "S3 Storage Class Analysis",
        "S3 Cross-Region Replication"
      ],
      "answerIndex": 1,
      "explanation": "S3 Lifecycle Rules รองรับทั้ง transition actions (ย้าย storage class ตามอายุ object) และ expiration actions (ลบ object) ในกฎเดียว เหมาะกับ requirement นี้โดยตรง ไม่ต้องเขียนโค้ดเอง"
    },
    {
      "q": "S3 baseline performance รองรับได้กี่ request ต่อ prefix ต่อวินาที?",
      "options": [
        "100 PUT และ 200 GET ต่อ prefix",
        "1,000 PUT และ 2,000 GET ต่อ prefix",
        "3,500 PUT/COPY/POST/DELETE และ 11,000 GET/HEAD ต่อ prefix",
        "10,000 PUT และ 20,000 GET ต่อ prefix"
      ],
      "answerIndex": 2,
      "explanation": "S3 รองรับอย่างน้อย 3,500 request/s สำหรับ PUT/COPY/POST/DELETE และ **11,000** request/s สำหรับ GET/HEAD ต่อ partitioned prefix (GET **เดิม 5,500** — เพิ่มเป็น 2 เท่าเมื่อ พ.ย. 2026 ข้อสอบเก่ายังอาจใช้ค่าเดิม) การใช้หลาย prefix ช่วยเพิ่ม throughput ได้แบบ horizontal"
    },
    {
      "q": "องค์กรไม่แน่ใจว่าควรตั้งค่า Lifecycle transition เมื่อใด ต้องการคำแนะนำจากการวิเคราะห์ access pattern ระหว่าง Standard และ Standard-IA ควรใช้อะไร?",
      "options": [
        "S3 Storage Class Analysis",
        "S3 Inventory",
        "S3 Lifecycle Rules",
        "AWS Cost Explorer"
      ],
      "answerIndex": 0,
      "explanation": "S3 Storage Class Analysis วิเคราะห์ access pattern เพื่อแนะนำว่าเมื่อใดควรย้าย object จาก Standard ไป Standard-IA โดยให้รายงานรายวันเป็น CSV ใช้ประกอบการตั้ง Lifecycle Rules แต่ไม่ครอบคลุม One-Zone-IA หรือ Glacier"
    },
    {
      "q": "ต้องการ upload ไฟล์ขนาด 8GB เข้า S3 ข้อใดถูกต้อง?",
      "options": [
        "upload แบบ single PUT ปกติได้เลย",
        "ต้องใช้ multipart upload เพราะไฟล์เกิน 5GB",
        "ต้องใช้ S3 Transfer Acceleration เท่านั้น",
        "ต้องแบ่งไฟล์เป็นหลาย bucket"
      ],
      "answerIndex": 1,
      "explanation": "object ขนาดเกิน 5GB จำเป็นต้องใช้ multipart upload (single PUT รองรับสูงสุด 5GB) และ AWS แนะนำให้ใช้ multipart เมื่อไฟล์เกิน 100MB เพื่อ parallelize และเพิ่มความเร็ว"
    },
    {
      "q": "ต้องการ trigger Lambda function ทุกครั้งที่มี object ใหม่ถูกสร้างใน S3 bucket ต้องตั้งค่าอะไรเพิ่มเพื่อให้ทำงาน?",
      "options": [
        "ตั้ง resource-based policy บน Lambda ให้ S3 principal มีสิทธิ invoke",
        "สร้าง IAM role ให้ Lambda เรียก S3",
        "เปิด S3 Versioning",
        "สร้าง VPC Endpoint สำหรับ Lambda"
      ],
      "answerIndex": 0,
      "explanation": "S3 Event Notifications ที่ส่งไป Lambda ต้องให้ Lambda มี resource policy อนุญาตให้ service principal s3.amazonaws.com เรียก lambda:InvokeFunction ได้ เช่นเดียวกับ SNS/SQS ต้องมี resource policy ให้ S3 ส่งข้อความได้"
    },
    {
      "q": "ต้องการ filter S3 event และส่งไปยังหลาย destination พร้อมความสามารถ archive/replay ควรใช้อะไร?",
      "options": [
        "ส่ง event เข้า Amazon EventBridge",
        "ส่ง event ไป SNS แล้ว fan-out ไป SQS",
        "ใช้ S3 Lifecycle Rules",
        "ใช้ S3 Batch Operations"
      ],
      "answerIndex": 0,
      "explanation": "การส่ง S3 events เข้า EventBridge ให้ความสามารถ advanced filtering (JSON rules), ส่งไปได้มากกว่า 18 AWS service destinations พร้อม archive, replay และ reliable delivery ซึ่งเหนือกว่าการส่งตรงไป SNS/SQS/Lambda"
    },
    {
      "q": "ต้องการเร่งความเร็วการ upload ไฟล์จากผู้ใช้ทั่วโลกไปยัง S3 bucket ในภูมิภาคเดียว ควรใช้อะไร?",
      "options": [
        "S3 Multipart upload เท่านั้น",
        "Byte-range fetches",
        "S3 Cross-Region Replication",
        "S3 Transfer Acceleration"
      ],
      "answerIndex": 3,
      "explanation": "S3 Transfer Acceleration ส่งข้อมูลผ่าน AWS edge location ที่ใกล้ผู้ใช้ที่สุด แล้ววิ่งผ่าน AWS private network ไปยัง bucket region ช่วยเร่งการ transfer ข้ามทวีป สามารถใช้ร่วมกับ multipart upload ได้"
    },
    {
      "q": "S3 object tags ใช้ทำอะไรได้บ้าง และจำกัดจำนวนเท่าใด?",
      "options": [
        "สูงสุด 10 tags ใช้ filter ใน lifecycle, IAM policy และ analytics",
        "สูงสุด 50 tags ใช้ได้เฉพาะ billing",
        "ไม่จำกัดจำนวน ใช้ได้เฉพาะ search",
        "สูงสุด 5 tags ใช้เฉพาะ encryption"
      ],
      "answerIndex": 0,
      "explanation": "S3 object สามารถมี tags ได้สูงสุด 10 tags (key-value) ใช้สำหรับ fine-grained access control ใน IAM/bucket policy, filter ใน Lifecycle Rules และ Storage Class Analysis"
    },
    {
      "q": "user-defined metadata ใน S3 ต้องขึ้นต้นด้วย prefix ใด?",
      "options": [
        "x-amz-system-",
        "x-s3-user-",
        "x-amz-meta-",
        "meta-data-"
      ],
      "answerIndex": 2,
      "explanation": "User-defined metadata ต้องขึ้นต้นด้วย x-amz-meta- (ตามด้วยชื่อ key) S3 จะเก็บ key เป็น lowercase ส่วน system metadata เช่น Content-Length, Content-Type จัดการโดย S3"
    },
    {
      "q": "ต้องการดาวน์โหลดไฟล์ขนาดใหญ่ให้เร็วขึ้นโดยดึงข้อมูลแบบขนาน ควรใช้เทคนิคใด?",
      "options": [
        "Multipart upload",
        "S3 Transfer Acceleration",
        "Byte-range fetches",
        "S3 Select"
      ],
      "answerIndex": 2,
      "explanation": "Byte-range fetches ใช้ HTTP Range header ดึงเฉพาะช่วง byte ของ object ทำให้ดาวน์โหลดหลายส่วนแบบขนานได้ เพิ่มความเร็ว และยังใช้ retry เฉพาะส่วนที่ fail หรือดึงเฉพาะส่วนหัวของไฟล์ได้"
    },
    {
      "q": "Lifecycle Rule ข้อใดเกี่ยวกับ S3 Versioning ที่ถูกต้อง?",
      "options": [
        "Lifecycle ใช้ได้กับ current version เท่านั้น",
        "Versioning ต้องปิดก่อนใช้ Lifecycle",
        "สามารถตั้ง transition/expiration แยกสำหรับ noncurrent (previous) versions ได้",
        "Lifecycle จะลบทุก version พร้อมกันเสมอ"
      ],
      "answerIndex": 2,
      "explanation": "Lifecycle Rules แยกการตั้งค่าระหว่าง current version และ noncurrent versions ได้ เช่น move noncurrent versions ไป Glacier หลัง N วัน หรือ permanently delete noncurrent versions หลัง N วัน เพื่อประหยัดพื้นที่"
    },
    {
      "q": "ต้องการให้ S3 ทำความสะอาด multipart upload ที่ค้างไม่สมบูรณ์เพื่อลดค่าใช้จ่ายอัตโนมัติ ควรใช้อะไร?",
      "options": [
        "S3 Event Notifications",
        "S3 Storage Class Analysis",
        "Lifecycle Rule ที่มี abort incomplete multipart upload action",
        "S3 Transfer Acceleration"
      ],
      "answerIndex": 2,
      "explanation": "Lifecycle Rules มี action สำหรับ abort/delete incomplete multipart uploads หลังจากผ่านไปจำนวนวันที่กำหนด ช่วยลบ part ที่ค้างซึ่งยังเสียค่า storage อยู่"
    },
    {
      "q": "องค์กรพบ latency สูงและบางครั้ง S3 event notification ส่งซ้ำ ข้อใดอธิบาย delivery ของ S3 Event Notifications ได้ถูกต้อง?",
      "options": [
        "ส่งแบบ real-time ทันทีและส่งครั้งเดียวเสมอ",
        "โดยทั่วไปส่งภายในไม่กี่วินาทีแต่บางครั้งอาจนานเป็นนาที และโดยปกติส่ง event ครั้งเดียวแต่ไม่รับประกัน",
        "ไม่มี latency เลยและรับประกัน exactly-once",
        "ต้อง poll เองทุกครั้ง"
      ],
      "answerIndex": 1,
      "explanation": "S3 Event Notifications โดยทั่วไปส่งภายในไม่กี่วินาทีแต่บางครั้งอาจใช้เวลานานขึ้นถึงระดับนาที และปกติส่ง notification หนึ่งครั้งต่อ event แต่ไม่ได้รับประกัน หากต้องการความแน่นอนควรพิจารณา EventBridge"
    },
    {
      "q": "ต้องการให้ Lifecycle Rule มีผลเฉพาะ object ที่อยู่ใน path 'logs/' และมี tag 'archive=true' เท่านั้น ทำได้อย่างไร?",
      "options": [
        "ใช้ได้เฉพาะ scope ทั้ง bucket เท่านั้น",
        "ต้องสร้าง bucket แยกสำหรับแต่ละกฎ",
        "ต้องใช้ S3 Select กรองก่อน",
        "กำหนด filter ด้วย prefix และ object tags ในกฎเดียว"
      ],
      "answerIndex": 3,
      "explanation": "Lifecycle Rule สามารถกำหนด scope ได้ด้วย prefix (เช่น logs/), ด้วย object tags หรือทั้ง bucket ทั้งหมด และสามารถรวม prefix กับ tags เข้าด้วยกันในกฎเดียวได้ (AND filter)"
    },
    {
      "q": "event type ใดใน S3 ที่ใช้ตรวจจับการสร้าง object ทุกรูปแบบ (PUT, POST, COPY, multipart complete)?",
      "options": [
        "s3:ObjectRemoved:*",
        "s3:ObjectRestore:*",
        "s3:Replication:*",
        "s3:ObjectCreated:*"
      ],
      "answerIndex": 3,
      "explanation": "s3:ObjectCreated:* ครอบคลุม event การสร้าง object ทุกชนิด รวมถึง Put, Post, Copy และ CompleteMultipartUpload ส่วน s3:ObjectRemoved:* ใช้สำหรับการลบ"
    },
    {
      "q": "แอปต้องการ upload ไฟล์ 150MB ให้เสถียรและเร็วขึ้น คำแนะนำที่ถูกต้องที่สุดคือ?",
      "options": [
        "แนะนำให้ใช้ multipart upload เพราะเกิน 100MB",
        "จำเป็นต้องใช้ multipart upload เพราะเกิน 5GB",
        "ต้องใช้ byte-range fetches",
        "upload ไม่ได้เพราะเกิน limit"
      ],
      "answerIndex": 0,
      "explanation": "AWS แนะนำให้ใช้ multipart upload เมื่อไฟล์เกิน 100MB (ไม่บังคับ) เพื่อ parallelize และเพิ่มความเสถียร ส่วนการบังคับใช้จะเกิดเมื่อไฟล์เกิน 5GB ดังนั้น 150MB อยู่ในช่วงแนะนำ"
    },
    {
      "q": "ต้องการ fan-out ส่ง S3 event เดียวกันไปยังหลาย SQS queue ควรออกแบบอย่างไร?",
      "options": [
        "ตั้ง S3 ส่งตรงไปหลาย queue พร้อมกันในการตั้งค่าเดียว",
        "ใช้ Lifecycle Rule กระจาย event",
        "ส่ง S3 event ไป SNS topic แล้ว subscribe SQS หลายตัวเข้า topic",
        "ใช้ byte-range fetch"
      ],
      "answerIndex": 2,
      "explanation": "S3 ส่ง event ไป SNS topic ได้ จากนั้นใช้ SNS fan-out subscribe หลาย SQS queues (หรือ Lambda) เข้า topic เดียว ทำให้ event เดียวกระจายไปหลาย destination หรือใช้ EventBridge ก็ได้"
    },
    {
      "q": "ข้อใดเกี่ยวกับ S3 Storage Class Analysis ที่ถูกต้อง?",
      "options": [
        "แนะนำการย้ายไปทุก storage class รวม Glacier",
        "ทำการย้าย object ให้อัตโนมัติ",
        "ใช้ได้เฉพาะกับ object ที่มี tag",
        "แนะนำเฉพาะการย้ายจาก Standard ไป Standard-IA ไม่ครอบคลุม One-Zone-IA และ Glacier"
      ],
      "answerIndex": 3,
      "explanation": "S3 Storage Class Analysis ให้คำแนะนำสำหรับการ transition ระหว่าง Standard และ Standard-IA เท่านั้น ไม่ครอบคลุม One-Zone-IA หรือ Glacier และเป็นเพียงการแนะนำ ไม่ได้ย้ายให้เอง (ต้องใช้ Lifecycle Rules ทำจริง)"
    }
  ],
  "examQuestions": [
    {
      "q": "บริษัทเก็บ access logs ใน bucket และต้องการให้ย้ายไป Standard-IA หลัง 60 วัน ไป Glacier Flexible Retrieval หลัง 180 วัน และลบทิ้งหลัง 365 วัน โดย **อัตโนมัติและไม่ต้องเขียนโค้ด** ควรใช้อะไร?",
      "options": [
        "S3 Lifecycle rule ที่มีทั้ง transition และ expiration actions",
        "S3 Event Notifications ที่ trigger Lambda เพื่อย้ายและลบ object ให้",
        "S3 Storage Class Analysis ที่ย้าย object ไปยัง class ใหม่ให้เอง",
        "S3 Intelligent-Tiering ที่ลบ object ให้เมื่อครบ 365 วันโดยอัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "**Lifecycle rules** มี **transition** (ย้าย class ตามอายุ) และ **expiration** (ลบ) ตั้งได้ด้วย prefix/tag โดยไม่ต้องเขียนโค้ด · Event Notifications + Lambda ต้องเขียนโค้ดและจัดการเอง · Storage Class Analysis เป็นแค่รายงานคำแนะนำ ไม่ได้ย้ายให้ · Intelligent-Tiering ย้าย tier ตาม usage ไม่ลบตามอายุ"
    },
    {
      "q": "bucket ที่เปิด versioning มี object ถูกเขียนทับบ่อย ทำให้ noncurrent versions สะสมและค่า storage สูงขึ้น ทีมต้องการลบ version เก่าที่อายุเกิน 30 วัน โดยไม่แตะ version ปัจจุบัน ควรทำอย่างไร?",
      "options": [
        "ตั้ง lifecycle expiration ให้ current version หลังจากครบ 30 วันเช่นกัน",
        "ตั้ง lifecycle expiration ให้ noncurrent versions หลัง 30 วัน",
        "suspend versioning เพื่อให้ S3 ลบ version เก่าออกให้เองอัตโนมัติ",
        "ตั้ง Storage Class Analysis ให้ลบ noncurrent versions อัตโนมัติ"
      ],
      "answerIndex": 1,
      "explanation": "Lifecycle rule ใช้กับ **noncurrent (previous) versions** แยกจาก current version ได้ (ต้องเปิด versioning) · expire current version จะกระทบ object ปัจจุบัน · **suspend versioning ไม่ลบ version เดิม** · Storage Class Analysis แค่ให้คำแนะนำ ไม่ลบ object"
    },
    {
      "q": "ทีมพบว่า bucket มีค่า storage สูงเกินคาด ทั้งที่ object ที่เห็นมีขนาดรวมน้อย และมีงาน upload ไฟล์ใหญ่ที่ล้มเหลวกลางทางบ่อย สาเหตุที่เป็นไปได้ และวิธีแก้คืออะไร?",
      "options": [
        "มี object ใน Glacier ค้างอยู่ จึงตั้ง Storage Class Analysis ให้ลบ",
        "มี noncurrent versions สะสม จึงให้ปิด multipart upload ที่ bucket",
        "มี incomplete multipart uploads ค้าง ตั้ง lifecycle ลบ parts ที่ค้างนาน",
        "มี tags เกิน 10 ต่อ object จึงให้ลดจำนวน tag ลงเพื่อลด cost"
      ],
      "answerIndex": 2,
      "explanation": "**incomplete multipart uploads** ที่ค้างอยู่ยังเสียค่า storage ซ่อนอยู่ แก้ด้วย lifecycle rule ลบส่วนที่ค้างเกินจำนวนวัน · Storage Class Analysis ไม่ลบ object และไม่เกี่ยวกับ Glacier · ปิด multipart upload ทำให้อัปโหลดไฟล์ใหญ่ไม่ได้ · tags ไม่คิดค่า storage ตามจำนวนที่เกินและมีลิมิต 10 ต่อ object"
    },
    {
      "q": "ทีมต้องรู้ว่าควรตั้ง lifecycle transition จาก Standard ไป Standard-IA เมื่อใด โดยดูจาก access pattern จริงของ object และไม่ต้องการให้ระบบย้ายเอง ควรใช้เครื่องมือใด?",
      "options": [
        "S3 Lifecycle rule ที่ย้ายทันทีหลังเปิดใช้งานโดยไม่ต้องวิเคราะห์",
        "S3 Event Notifications ที่แจ้งเมื่อ object ถูกเข้าถึงน้อย",
        "S3 Intelligent-Tiering ที่ย้ายและวิเคราะห์ให้เอง",
        "S3 Storage Class Analysis ซึ่งให้รายงานรายวันเป็นคำแนะนำ"
      ],
      "answerIndex": 3,
      "explanation": "**Storage Class Analysis** วิเคราะห์ access pattern และแนะนำ transition ระหว่าง **Standard กับ Standard-IA** เท่านั้น (ไม่ครอบคลุม One Zone-IA/Glacier) ผลเป็นรายงาน CSV รายวัน และต้องรอประมาณ 24-48 ชม. · Lifecycle rule ย้ายจริงแต่ไม่ได้วิเคราะห์ · Event Notifications ไม่มี event แจ้งความถี่การเข้าถึง · Intelligent-Tiering ย้ายเองซึ่งขัดกับโจทย์"
    },
    {
      "q": "หลัง upload รูปภาพเข้า bucket ทีมต้องการให้ Lambda สร้าง thumbnail **เฉพาะไฟล์ .jpg ใน prefix images/** ทันทีที่ object ถูกสร้าง โดยตั้งค่าน้อยที่สุด ควรใช้อะไร?",
      "options": [
        "S3 Event Notification ชนิด s3:ObjectCreated:* พร้อม prefix/suffix filter ไป Lambda",
        "S3 Lifecycle rule ที่เรียก Lambda เมื่อ object มีอายุครบ 1 วันแล้ว",
        "S3 Storage Class Analysis ที่แจ้ง Lambda เมื่อพบรูปใหม่ใน bucket",
        "S3 Replication ที่ส่ง object ไปยัง Lambda โดยตรงเมื่อมีการสร้าง"
      ],
      "answerIndex": 0,
      "explanation": "**Event Notifications** ส่ง event เมื่อ object ถูกสร้าง (`s3:ObjectCreated:*`) ไป SNS/SQS/Lambda และกรองด้วย prefix/suffix ได้ · Lifecycle ไม่ใช่ event-driven และไม่ได้เกิดทันที (ประมวลผลแบบ batch) · Storage Class Analysis เป็นรายงาน access pattern · Replication ส่งไป bucket อื่น ไม่ใช่ Lambda"
    },
    {
      "q": "ทีมตั้ง S3 Event Notification ไปยัง SQS queue ใน account เดียวกัน แต่ S3 ส่งไม่สำเร็จ ทั้งที่ตั้งค่า event type ถูกต้องแล้ว สิ่งที่น่าจะขาดคืออะไร?",
      "options": [
        "IAM role ของ S3 ที่ผูกกับ bucket เพื่อเขียนลง SQS queue ปลายทาง",
        "SQS access policy ที่อนุญาต S3 service principal ส่ง message",
        "versioning บน queue เพื่อรองรับ event ที่ซ้ำกันจากการเขียนหลายครั้ง",
        "Block Public Access ที่ถูกปิดไว้บน SQS queue ปลายทางของ event"
      ],
      "answerIndex": 1,
      "explanation": "destination ต้องมี **resource-based policy** ที่ให้ S3 service principal เรียกได้ เช่น **SQS access policy**, SNS topic policy, Lambda resource policy · S3 notification ไม่ใช้ IAM role แบบที่ระบุ · SQS ไม่มี versioning · Block Public Access เป็นฟีเจอร์ของ S3 ไม่ใช่ SQS"
    },
    {
      "q": "ทีมต้องการส่ง S3 event เดียวไปยัง SQS queue หลายตัวพร้อมกัน เพื่อให้หลาย consumer ประมวลผลแยกกัน โดยใช้ destination แบบ S3 Event Notifications ที่มีอยู่เดิม ควรออกแบบอย่างไร?",
      "options": [
        "ตั้ง notification ซ้ำกันสองรายการบน prefix และ event type เดียวกัน",
        "ใช้ S3 Select ส่ง event ไปทุก queue",
        "ส่ง event ไป SNS topic แล้ว fan-out ไปยัง SQS queue หลายตัว",
        "เปิด Transfer Acceleration เพื่อให้ event กระจายหลาย queue"
      ],
      "answerIndex": 2,
      "explanation": "ใช้ **SNS fan-out** ส่ง event เดียวไปหลาย SQS queue ได้ · notification configuration ที่ทับซ้อนบน prefix/event เดียวกันไม่อนุญาต · S3 Select เป็นการกรองข้อมูลใน object ไม่ใช่การส่ง event (และปิดรับลูกค้าใหม่แล้ว) · Transfer Acceleration เร่งการ transfer ไม่ใช่การกระจาย event"
    },
    {
      "q": "บริษัทต้องการ S3 events ที่ต้อง **filter ละเอียดตาม metadata/object size, ส่งไปยังหลาย AWS service และ archive/replay event ย้อนหลังได้** ควรเลือกอะไร?",
      "options": [
        "S3 Event Notifications ไปยัง SNS เพียงอย่างเดียว",
        "S3 Event Notifications ไปยัง Lambda พร้อม prefix/suffix filter",
        "S3 Event Notifications ไปยัง SQS แล้วตั้ง DLQ",
        "ส่ง S3 events เข้า Amazon EventBridge"
      ],
      "answerIndex": 3,
      "explanation": "**EventBridge** รองรับ advanced JSON filtering, 18+ destinations, **archive และ replay** และ reliable delivery · Event Notifications ปกติส่งได้เฉพาะ SNS/SQS/Lambda และกรองได้แค่ prefix/suffix พื้นฐาน · ไม่มี archive/replay · DLQ ของ SQS ช่วยจัดการ message ที่ประมวลผลไม่สำเร็จ ไม่ใช่การ replay event ของ S3"
    },
    {
      "q": "ทีมสังเกตว่า S3 Event Notification บางครั้งมาซ้ำหรือช้านานถึงระดับนาที และต้องการความน่าเชื่อถือสูงขึ้นพร้อมความสามารถ replay ควรทำอย่างไร?",
      "options": [
        "ย้ายไปใช้ EventBridge ที่มี reliable delivery และ archive/replay",
        "เปิด Transfer Acceleration เพื่อให้ notification ถูกส่งเร็วขึ้นกว่าเดิม",
        "ตั้ง lifecycle rule เพื่อลบ object ที่ trigger event ซ้ำออกไป",
        "เปลี่ยน storage class ของ object เป็น One Zone-IA ที่ตอบสนองไว"
      ],
      "answerIndex": 0,
      "explanation": "S3 Event Notifications ส่งหนึ่งครั้งต่อ event แต่ **ไม่รับประกัน** (ซ้ำได้) และอาจช้าถึงระดับนาที ถ้าโจทย์เน้นความน่าเชื่อถือ/replay ให้ใช้ **EventBridge** · Transfer Acceleration เร่ง upload/download ไม่เกี่ยวกับการส่ง notification · lifecycle ไม่แก้ event ซ้ำ · storage class ไม่เกี่ยวกับการส่ง event"
    },
    {
      "q": "แอปต้องเขียน object จำนวนมากเข้า prefix เดียวใน bucket ด้วยอัตรา 10,000 PUT ต่อวินาที และโดน throttle ทีมต้องเพิ่ม throughput ให้ได้ตามเป้า ควรทำอย่างไร?",
      "options": [
        "เพิ่ม memory ของ bucket เพราะ throughput ผูกกับ memory ที่จัดสรร",
        "กระจาย object ไปหลาย prefix เพราะแต่ละ prefix รับ PUT ได้ 3,500/s",
        "ย้ายไปใช้ prefix เดียวที่ยาวขึ้นเพราะ prefix ยาวช่วยเพิ่ม limit",
        "เปลี่ยน storage class เป็น S3 Glacier เพื่อเพิ่ม request rate"
      ],
      "answerIndex": 1,
      "explanation": "baseline ต่อ prefix คือ **3,500 req/s** สำหรับ PUT/COPY/POST/DELETE และ **11,000 req/s** สำหรับ GET/HEAD (เดิม 5,500) และ **ไม่มี limit ของจำนวน prefix** จึงกระจายหลาย prefix เพื่อเพิ่ม throughput · bucket ไม่มีค่า memory · prefix ที่ยาวขึ้นไม่เพิ่ม limit ต่อ prefix · Glacier ไม่ได้เพิ่ม request rate"
    },
    {
      "q": "ทีม analytics อ่าน object จาก prefix เดียวด้วย GET อัตรา 40,000 ครั้งต่อวินาที และเริ่มโดน 503 Slow Down ทีมต้องทราบตัวเลข baseline ของ GET/HEAD ต่อ prefix เพื่อวางแผนจำนวน prefix ข้อใดถูกต้อง?",
      "options": [
        "อย่างน้อย 3,500 requests ต่อวินาทีต่อ prefix",
        "อย่างน้อย 11,000 requests ต่อวินาทีต่อ bucket",
        "อย่างน้อย 11,000 requests ต่อวินาทีต่อ prefix",
        "อย่างน้อย 3,500 requests ต่อวินาทีต่อ bucket"
      ],
      "answerIndex": 2,
      "explanation": "GET/HEAD = **11,000/s ต่อ partitioned prefix** (**เดิม 5,500** — ข้อสอบเก่ายังอาจใช้ค่านี้) ส่วน PUT/COPY/POST/DELETE = **3,500/s ต่อ prefix** ตัวเลขเป็นต่อ **prefix** ไม่ใช่ต่อ bucket · 3,500 คือค่าของการเขียน ไม่ใช่ GET · ตัวเลขทั้งคู่ไม่ใช่ต่อ bucket ดังนั้นต้องกระจายหลาย prefix (40,000 ÷ 11,000 ≈ 4 prefix)"
    },
    {
      "q": "แอปอัปโหลด object จำนวนมากด้วย SSE-KMS และเริ่มพบ throttling จาก KMS ในช่วง traffic สูง ทั้งที่ S3 เองยังไม่ถึง baseline ทีมต้องการลดการเรียก KMS ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนไปใช้ S3 Select เพื่อลดการเรียก KMS",
        "เพิ่มจำนวน prefix เพื่อลดการเรียก GenerateDataKey ต่อวินาที",
        "เปิด Transfer Acceleration เพื่อข้ามการเรียก KMS",
        "เปิด S3 Bucket Keys หรือขอเพิ่ม KMS request quota"
      ],
      "answerIndex": 3,
      "explanation": "SSE-KMS เรียก **GenerateDataKey** ตอน upload และ **Decrypt** ตอน download ซึ่งนับเข้า **KMS request quota ต่อ Region** แก้ด้วย **S3 Bucket Keys** หรือขอเพิ่ม quota · S3 Select กรองข้อมูลใน object ไม่เกี่ยวกับ KMS (และปิดรับลูกค้าใหม่แล้ว) · การเพิ่ม prefix ไม่ลดจำนวนการเรียก KMS · Transfer Acceleration ไม่ข้ามการเข้ารหัส"
    },
    {
      "q": "ทีมต้อง upload ไฟล์วิดีโอ 20 GB จากสำนักงานในยุโรปไปยัง bucket ใน us-east-1 ให้เร็วที่สุด โดยเน้นทั้งการแบ่งส่งแบบขนานและลดผลกระทบจากระยะทาง ควรทำอย่างไร?",
      "options": [
        "ขึ้นต้นด้วย x-amz-meta- และ S3 เก็บ key เป็นตัวพิมพ์เล็ก",
        "ขึ้นต้นด้วย x-amz-tag- และ S3 เก็บ key ตามตัวพิมพ์ที่ส่งมา",
        "ขึ้นต้นด้วย x-amz-system- และ S3 เก็บ key เป็นตัวพิมพ์ใหญ่",
        "ไม่มีข้อกำหนดชื่อ header เพราะ S3 เก็บอะไรก็ได้ตามที่ส่งมา"
      ],
      "answerIndex": 0,
      "explanation": "ไฟล์ >5 GB **ต้องใช้ multipart upload** (แนะนำเมื่อ >100 MB) ซึ่ง upload แบบขนาน และ **Transfer Acceleration** ส่งผ่าน edge location ที่ใกล้แล้ววิ่งบน AWS private network ใช้ร่วมกันได้ · single PUT รองรับได้ไม่เกิน 5 GB · byte-range fetches ใช้ตอน **download** ไม่ใช่ upload · S3 Select กรองข้อมูลตอนอ่านไม่เกี่ยวกับการ upload"
    },
    {
      "q": "ผู้ใช้ต้อง download ไฟล์ 50 GB จาก S3 ให้เร็วขึ้นโดยแบ่งดึงหลายส่วนพร้อมกัน และถ้าส่วนใดล้มเหลวให้ retry เฉพาะส่วนนั้น ควรใช้เทคนิคใด?",
      "options": [
        "Multipart upload แบบขนาน",
        "Byte-range fetches ด้วย HTTP Range header",
        "S3 Transfer Acceleration เท่านั้นโดยไม่แบ่งส่วน",
        "S3 Lifecycle transition ไป Standard-IA"
      ],
      "answerIndex": 1,
      "explanation": "**Byte-range fetches** ใช้ Range header ดึงเฉพาะช่วง byte แบบขนาน และ retry เฉพาะส่วนที่ล้มเหลวได้ รวมถึงดึงเฉพาะส่วนหัวไฟล์ · Multipart upload เป็นเทคนิคฝั่ง **upload** · Transfer Acceleration เร่งผ่าน edge แต่ไม่ได้แบ่งส่วนให้ retry รายส่วน · Lifecycle ไม่เกี่ยวกับความเร็ว download"
    },
    {
      "q": "ทีมต้องแนบข้อมูลเพิ่มเติม (เช่น project=alpha) เพื่อ **กรอง lifecycle rule และควบคุมสิทธิ์แบบ fine-grained ผ่าน IAM/bucket policy** ของ object แต่ละตัว ควรใช้อะไร?",
      "options": [
        "User-defined metadata ที่ขึ้นต้นด้วย x-amz-meta-",
        "System metadata เช่น Content-Type",
        "Object tags (key-value สูงสุด 10 ต่อ object)",
        "Object ACL ที่ตั้งชื่อ project ไว้ในข้อความ"
      ],
      "answerIndex": 2,
      "explanation": "**Object Tags** (สูงสุด 10 ต่อ object แก้ไขได้ตลอด) ใช้ filter ใน lifecycle, fine-grained access control ผ่าน tag condition และ Storage Class Analysis · user-defined metadata ใช้เก็บข้อมูลเสริมกับ object แต่ไม่ใช่กลไก filter ของ lifecycle/policy · system metadata S3 จัดการเอง · ACL ไม่ใช่ที่เก็บ tag"
    },
    {
      "q": "developer ต้องส่ง header เพื่อเก็บ user-defined metadata ตอน upload object ด้วย SDK ควรตั้งชื่อ header ให้ตรงกับรูปแบบใด และ S3 เก็บ key เป็นอย่างไร?",
      "options": [
        "ขึ้นต้นด้วย x-amz-tag- และ S3 เก็บ key ตามตัวพิมพ์ที่ส่งมา",
        "ขึ้นต้นด้วย x-amz-system- และ S3 เก็บ key เป็นตัวพิมพ์ใหญ่",
        "ไม่มีข้อกำหนดชื่อ header เพราะ S3 เก็บอะไรก็ได้ตามต้องการ",
        "ขึ้นต้นด้วย x-amz-meta- และ S3 เก็บ key เป็นตัวพิมพ์เล็ก"
      ],
      "answerIndex": 3,
      "explanation": "user-defined metadata ต้องขึ้นต้นด้วย **x-amz-meta-** และ S3 เก็บ key เป็น **lowercase** · x-amz-tag- และ x-amz-system- ไม่ใช่ prefix ของ metadata · S3 ไม่ยอมรับชื่ออะไรก็ได้ ต้องใช้ prefix ที่กำหนด"
    },
    {
      "q": "ทีมต้อง **ค้นหา object ทั้งหมดที่มี metadata x-amz-meta-customer=ACME** ใน bucket ขนาดใหญ่ และ S3 ไม่มี search ตาม metadata โดยตรง วิธีที่เหมาะสมคืออะไร?",
      "options": [
        "เก็บ index ใน DynamoDB หรือใช้ S3 Inventory กับ Athena",
        "ใช้ S3 Select ค้นหา metadata ข้ามทั้ง bucket ในครั้งเดียว",
        "ใช้ Storage Class Analysis เพื่อค้นหาตามค่า metadata ของ object",
        "ใช้ byte-range fetches ดึง metadata ของทุก object แบบขนาน"
      ],
      "answerIndex": 0,
      "explanation": "S3 **ไม่รองรับการค้นหาตาม metadata โดยตรง** ต้องใช้ index ภายนอก (เช่น **DynamoDB**) หรือ **S3 Inventory + Athena** · S3 Select กรองข้อมูลภายใน object เดียว (และปิดรับลูกค้าใหม่แล้ว) · Storage Class Analysis วิเคราะห์ access pattern ไม่ใช่ metadata · byte-range fetch ดึงส่วนของ content ไม่ใช่ค้นหาข้าม bucket"
    },
    {
      "q": "ทีมตั้ง lifecycle rule ให้ย้าย object ไป Glacier ทันทีที่ object ถูกสร้างครบ 1 วัน และคาดหวังว่าการย้ายจะเกิดขึ้นตรงเวลาแบบ real-time แล้วใช้ผลต่อใน workflow ทันที ข้อใดคือความเข้าใจที่ถูกต้องเกี่ยวกับ lifecycle?",
      "options": [
        "Lifecycle transition เกิดทันทีเมื่อครบเวลาที่กำหนดทุกครั้งเสมอ",
        "Lifecycle ไม่ใช่ event-driven ประมวลผลแบบ batch ใช้เวลาถึงหลายวันได้",
        "Lifecycle ส่ง event notification แจ้งทันทีที่ย้ายเสร็จเรียบร้อย",
        "Lifecycle ทำงานเฉพาะกับ object ที่ถูกติด tag เท่านั้นทุกกรณี"
      ],
      "answerIndex": 1,
      "explanation": "Lifecycle **ไม่ใช่ event-driven** AWS ประมวลผลแบบ batch จึงไม่เกิดทันที ถ้าต้อง action ทันทีหลังเกิด event ให้ใช้ **S3 Event Notifications** · ไม่ได้ทันทีทุกครั้ง · ไม่ได้ส่ง event แจ้งโดยอัตโนมัติจาก lifecycle เอง · rule ใช้ได้ทั้ง bucket, prefix หรือ tag ไม่ใช่เฉพาะ tag"
    },
    {
      "q": "แอปเรียก S3 ที่ bucket ไม่ได้เปิด versioning เขียน key เดียวกันหลายครั้งพร้อมกัน ทีมต้องการให้ **ทุกการเขียนสร้าง event notification** ตามแต่ละครั้ง ควรปรับอย่างไร?",
      "options": [
        "ตั้ง prefix filter ให้ละเอียดขึ้น",
        "เปลี่ยน destination เป็น SQS FIFO queue",
        "เปิด versioning บน bucket",
        "เปิด Transfer Acceleration ให้ bucket"
      ],
      "answerIndex": 2,
      "explanation": "การเขียน key เดียวกันพร้อมกันบน bucket ที่ **ไม่ได้เปิด versioning** อาจได้ event เพียงครั้งเดียว จึงต้อง **เปิด versioning** เพื่อให้ทุกการเขียนสร้าง event · prefix filter กรองเฉพาะบาง key ไม่ได้แก้เรื่องนี้ · SQS FIFO ไม่เปลี่ยนจำนวน event ที่ S3 ส่ง · Transfer Acceleration ไม่เกี่ยวกับ event"
    }
  ]
};

export default topic;
