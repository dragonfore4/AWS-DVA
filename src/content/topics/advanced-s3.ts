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
  "midQuestions": [
    {
      "q": "บริษัทเก็บ access logs ใน bucket และต้องการให้ย้ายไป Standard-IA หลัง 60 วัน ไป Glacier Flexible Retrieval หลัง 180 วัน และลบทิ้งหลัง 365 วัน โดย **อัตโนมัติและไม่ต้องเขียนโค้ด** ควรใช้อะไร?",
      "options": [
        "S3 Event Notifications ที่ trigger Lambda เพื่อย้ายและลบ object ให้",
        "S3 Lifecycle rule ที่มีทั้ง transition และ expiration actions",
        "S3 Storage Class Analysis ที่ย้าย object ไปยัง class ใหม่ให้เอง",
        "S3 Intelligent-Tiering ที่ลบ object ให้เมื่อครบ 365 วันโดยอัตโนมัติ"
      ],
      "answerIndex": 1,
      "explanation": "**Lifecycle rules** มี **transition** (ย้าย class ตามอายุ) และ **expiration** (ลบ) ตั้งได้ด้วย prefix/tag โดยไม่ต้องเขียนโค้ด · Event Notifications + Lambda ต้องเขียนโค้ดและจัดการเอง · Storage Class Analysis เป็นแค่รายงานคำแนะนำ ไม่ได้ย้ายให้ · Intelligent-Tiering ย้าย tier ตาม usage ไม่ลบตามอายุ"
    },
    {
      "q": "bucket ที่เปิด versioning มี object ถูกเขียนทับบ่อย ทำให้ noncurrent versions สะสมและค่า storage สูงขึ้น ทีมต้องการลบ version เก่าที่อายุเกิน 30 วัน โดยไม่แตะ version ปัจจุบัน ควรทำอย่างไร?",
      "options": [
        "ตั้ง lifecycle expiration ให้ current version หลังจากครบ 30 วันเช่นกัน",
        "suspend versioning เพื่อให้ S3 ลบ version เก่าออกให้เองอัตโนมัติ",
        "ตั้ง lifecycle expiration ให้ noncurrent versions หลัง 30 วัน",
        "ตั้ง lifecycle ด้วย ExpiredObjectDeleteMarker เพื่อลบ version เก่า"
      ],
      "answerIndex": 2,
      "explanation": "Lifecycle rule ใช้กับ **noncurrent (previous) versions** แยกจาก current version ได้ (ต้องเปิด versioning) · expire current version จะกระทบ object ปัจจุบัน · **suspend versioning ไม่ลบ version เดิม** · ExpiredObjectDeleteMarker ใช้ลบ delete marker ที่ไม่มี version เหลือ ไม่ได้ลบ noncurrent versions"
    },
    {
      "q": "ทีมพบว่า bucket (ไม่ได้เปิด versioning) มีค่า storage สูงเกินคาด ทั้งที่ object ที่เห็นมีขนาดรวมน้อย และมีงาน upload ไฟล์ใหญ่ที่ล้มเหลวกลางทางบ่อย สาเหตุที่เป็นไปได้ และวิธีแก้คืออะไร?",
      "options": [
        "object ใน Standard-IA ถูกคิดขนาดขั้นต่ำต่อ object จึงให้ย้ายกลับ Standard",
        "Inventory report รายวันสะสมใน bucket จึงให้ปิด S3 Inventory",
        "มี noncurrent versions สะสม จึงให้ตั้ง lifecycle ลบ noncurrent versions",
        "มี incomplete multipart uploads ค้าง ตั้ง lifecycle ลบ parts ที่ค้างนาน"
      ],
      "answerIndex": 3,
      "explanation": "**incomplete multipart uploads** ที่ค้างอยู่ยังเสียค่า storage ซ่อนอยู่ แก้ด้วย lifecycle rule ลบส่วนที่ค้างเกินจำนวนวัน · Storage Class Analysis ไม่ลบ object และไม่เกี่ยวกับ Glacier · ปิด multipart upload ทำให้อัปโหลดไฟล์ใหญ่ไม่ได้ · tags ไม่คิดค่า storage ตามจำนวนที่เกินและมีลิมิต 10 ต่อ object"
    },
    {
      "q": "ทีมต้องรู้ว่าควรตั้ง lifecycle transition จาก Standard ไป Standard-IA เมื่อใด โดยดูจาก access pattern จริงของ object และไม่ต้องการให้ระบบย้ายเอง ควรใช้เครื่องมือใด?",
      "options": [
        "S3 Storage Class Analysis ซึ่งให้รายงานรายวันเป็นคำแนะนำ",
        "S3 Lifecycle rule ที่ย้ายทันทีหลังเปิดใช้งานโดยไม่ต้องวิเคราะห์",
        "S3 Event Notifications ที่แจ้งเมื่อ object ถูกเข้าถึงน้อย",
        "S3 Intelligent-Tiering ที่ย้ายและวิเคราะห์ให้เอง"
      ],
      "answerIndex": 0,
      "explanation": "**Storage Class Analysis** วิเคราะห์ access pattern และแนะนำ transition ระหว่าง **Standard กับ Standard-IA** เท่านั้น (ไม่ครอบคลุม One Zone-IA/Glacier) ผลเป็นรายงาน CSV รายวัน และต้องรอประมาณ 24-48 ชม. · Lifecycle rule ย้ายจริงแต่ไม่ได้วิเคราะห์ · Event Notifications ไม่มี event แจ้งความถี่การเข้าถึง · Intelligent-Tiering ย้ายเองซึ่งขัดกับโจทย์"
    },
    {
      "q": "หลัง upload รูปภาพเข้า bucket ทีมต้องการให้ Lambda สร้าง thumbnail **เฉพาะไฟล์ .jpg ใน prefix images/** ทันทีที่ object ถูกสร้าง โดยตั้งค่าน้อยที่สุด ควรใช้อะไร?",
      "options": [
        "S3 Batch Operations job ที่เรียก Lambda ทุกชั่วโมงเพื่อประมวลผล object ใหม่",
        "S3 Event Notification ชนิด s3:ObjectCreated:* พร้อม prefix/suffix filter ไป Lambda",
        "EventBridge scheduled rule ที่ list bucket ทุกนาทีแล้วเรียก Lambda",
        "CloudWatch Logs subscription filter จาก server access logs ไปยัง Lambda"
      ],
      "answerIndex": 1,
      "explanation": "**Event Notifications** ส่ง event เมื่อ object ถูกสร้าง (`s3:ObjectCreated:*`) ไป SNS/SQS/Lambda และกรองด้วย prefix/suffix ได้ · Batch Operations และ scheduled rule ทำงานตามรอบ ไม่ทันที และตั้งค่ามากกว่า · server access logs ส่งแบบ best-effort ใช้เป็นตัวกระตุ้นแบบทันทีไม่ได้"
    },
    {
      "q": "ทีมตั้ง S3 Event Notification ไปยัง SQS queue ใน account เดียวกัน แต่ S3 ส่งไม่สำเร็จ ทั้งที่ตั้งค่า event type ถูกต้องแล้ว สิ่งที่น่าจะขาดคืออะไร?",
      "options": [
        "IAM role ของ S3 ที่ผูกกับ bucket เพื่อเขียนลง SQS queue ปลายทาง",
        "VPC endpoint ของ SQS ใน VPC เดียวกับ bucket",
        "SQS access policy ที่อนุญาต S3 service principal ส่ง message",
        "SQS visibility timeout ที่ยาวกว่าเวลาประมวลผล"
      ],
      "answerIndex": 2,
      "explanation": "destination ต้องมี **resource-based policy** ที่ให้ S3 service principal เรียกได้ เช่น **SQS access policy**, SNS topic policy, Lambda resource policy · S3 notification ไม่ใช้ IAM role แบบที่ระบุ · bucket ไม่ได้อยู่ใน VPC จึงไม่เกี่ยวกับ VPC endpoint · visibility timeout มีผลหลังรับข้อความแล้ว ไม่ใช่การส่งเข้า queue"
    },
    {
      "q": "ทีมต้องการส่ง S3 event เดียวไปยัง SQS queue หลายตัวพร้อมกัน เพื่อให้หลาย consumer ประมวลผลแยกกัน โดยใช้ destination แบบ S3 Event Notifications ที่มีอยู่เดิม ควรออกแบบอย่างไร?",
      "options": [
        "ตั้ง notification ซ้ำกันสองรายการบน prefix และ event type เดียวกัน",
        "ตั้ง S3 Replication ไปหลาย bucket เพื่อให้แต่ละ consumer มี event ของตัวเอง",
        "ส่ง event ไป SQS queue เดียวแล้วให้ consumer หลายตัว poll พร้อมกัน",
        "ส่ง event ไป SNS topic แล้ว fan-out ไปยัง SQS queue หลายตัว"
      ],
      "answerIndex": 3,
      "explanation": "ใช้ **SNS fan-out** ส่ง event เดียวไปหลาย SQS queue ได้ · notification configuration ที่ทับซ้อนบน prefix/event เดียวกันไม่อนุญาต · Replication ส่ง object ไป bucket อื่น ไม่ใช่การกระจาย event · queue เดียวที่มีหลาย consumer แต่ละข้อความถูกประมวลผลโดย consumer เพียงตัวเดียว ไม่ใช่แยกกันทุกตัว"
    },
    {
      "q": "บริษัทต้องการ S3 events ที่ต้อง **filter ละเอียดตาม metadata/object size, ส่งไปยังหลาย AWS service และ archive/replay event ย้อนหลังได้** ควรเลือกอะไร?",
      "options": [
        "ส่ง S3 events เข้า Amazon EventBridge",
        "S3 Event Notifications ไปยัง SNS เพียงอย่างเดียว",
        "S3 Event Notifications ไปยัง Lambda พร้อม prefix/suffix filter",
        "S3 Event Notifications ไปยัง SQS แล้วตั้ง DLQ"
      ],
      "answerIndex": 0,
      "explanation": "**EventBridge** รองรับ advanced JSON filtering (รวมถึง object size), ส่งไปหลาย target, **archive และ replay** · Event Notifications ปกติส่งได้เฉพาะ SNS/SQS/Lambda และกรองได้แค่ prefix/suffix พื้นฐาน · ไม่มี archive/replay · DLQ ของ SQS ช่วยจัดการ message ที่ประมวลผลไม่สำเร็จ ไม่ใช่การ replay event ของ S3"
    },
    {
      "q": "ทีมสังเกตว่า S3 Event Notification บางครั้งมาซ้ำหรือช้านานถึงระดับนาที และต้องการความน่าเชื่อถือสูงขึ้นพร้อมความสามารถ replay ควรทำอย่างไร?",
      "options": [
        "ส่ง event ไป SNS FIFO topic เพื่อให้เรียงลำดับและไม่ซ้ำ",
        "ย้ายไปใช้ EventBridge ที่มี reliable delivery และ archive/replay",
        "ส่ง event ไป SQS FIFO queue เพื่อตัดข้อความซ้ำ",
        "เปิด S3 Replication Time Control เพื่อให้ event ถูกส่งภายใน 15 นาที"
      ],
      "answerIndex": 1,
      "explanation": "S3 Event Notifications ส่งแบบ at-least-once (ซ้ำได้) ลำดับไม่รับประกัน และอาจล่าช้า ถ้าโจทย์เน้นความน่าเชื่อถือ/replay ให้ใช้ **EventBridge** · SNS FIFO และ SQS FIFO ไม่รองรับเป็นปลายทางของ S3 Event Notifications · RTC เกี่ยวกับเวลา replicate object ไม่ใช่การส่ง event"
    },
    {
      "q": "แอปต้องเขียน object จำนวนมากเข้า prefix เดียวใน bucket ด้วยอัตรา 10,000 PUT ต่อวินาที และโดน throttle ทีมต้องเพิ่ม throughput ให้ได้ตามเป้า ควรทำอย่างไร?",
      "options": [
        "ขอเพิ่ม request rate quota ของ bucket ผ่าน Service Quotas",
        "ย้ายไปใช้ prefix เดียวที่ยาวขึ้นเพราะ prefix ยาวช่วยเพิ่ม limit",
        "กระจาย object ไปหลาย prefix เพราะแต่ละ prefix รับ PUT ได้ 3,500/s",
        "เปิด Transfer Acceleration เพื่อเพิ่ม request rate"
      ],
      "answerIndex": 2,
      "explanation": "baseline ต่อ prefix คือ **3,500 req/s** สำหรับ PUT/COPY/POST/DELETE และ **11,000 req/s** สำหรับ GET/HEAD (เดิม 5,500) และ S3 scale ตามจำนวน prefix จึงกระจายหลาย prefix เพื่อเพิ่ม throughput · request rate ของ bucket ไม่ได้ปรับผ่าน Service Quotas · prefix ที่ยาวขึ้นไม่เพิ่ม limit ต่อ prefix · Transfer Acceleration เร่งระยะทาง ไม่ได้เพิ่ม request rate"
    },
    {
      "q": "ทีม analytics อ่าน object จาก prefix เดียวด้วย GET อัตรา 40,000 ครั้งต่อวินาที และเริ่มโดน 503 Slow Down ทีมต้องทราบตัวเลข baseline ของ GET/HEAD ต่อ prefix เพื่อวางแผนจำนวน prefix ข้อใดถูกต้อง?",
      "options": [
        "อย่างน้อย 3,500 requests ต่อวินาทีต่อ prefix",
        "อย่างน้อย 11,000 requests ต่อวินาทีต่อ bucket",
        "อย่างน้อย 3,500 requests ต่อวินาทีต่อ bucket",
        "อย่างน้อย 11,000 requests ต่อวินาทีต่อ prefix"
      ],
      "answerIndex": 3,
      "explanation": "GET/HEAD = **11,000/s ต่อ partitioned prefix** (**เดิม 5,500** — ข้อสอบเก่ายังอาจใช้ค่านี้) ส่วน PUT/COPY/POST/DELETE = **3,500/s ต่อ prefix** ตัวเลขเป็นต่อ **prefix** ไม่ใช่ต่อ bucket · 3,500 คือค่าของการเขียน ไม่ใช่ GET · ตัวเลขทั้งคู่ไม่ใช่ต่อ bucket ดังนั้นต้องกระจายหลาย prefix (40,000 ÷ 11,000 ≈ 4 prefix)"
    },
    {
      "q": "แอปอัปโหลด object จำนวนมากด้วย SSE-KMS และเริ่มพบ throttling จาก KMS ในช่วง traffic สูง ทั้งที่ S3 เองยังไม่ถึง baseline ทีมต้องใช้ KMS key ของตัวเองต่อไป และต้องการลดการเรียก KMS ควรทำอย่างไร?",
      "options": [
        "เปิด S3 Bucket Keys ที่ bucket",
        "เปลี่ยนไปใช้ SSE-S3 เพื่อไม่ต้องเรียก KMS อีกต่อไป",
        "เปลี่ยนเป็น DSSE-KMS เพื่อกระจายโหลดไปยัง key สองชั้น",
        "เพิ่มจำนวน prefix เพื่อลดการเรียก GenerateDataKey ต่อวินาที"
      ],
      "answerIndex": 0,
      "explanation": "SSE-KMS เรียก **GenerateDataKey** ตอน upload และ **Decrypt** ตอน download ซึ่งนับเข้า **KMS request quota** แก้ด้วย **S3 Bucket Keys** ที่ลดจำนวนการเรียก KMS โดยยังใช้ key เดิม · SSE-S3 ไม่เรียก KMS แต่ไม่ตรงเงื่อนไขว่าต้องใช้ key ของตัวเอง · DSSE-KMS เป็นการเข้ารหัสสองชั้น ไม่ได้ออกแบบมาเพื่อลดการเรียก KMS · การเพิ่ม prefix ไม่ลดจำนวนการเรียก KMS"
    },
    {
      "q": "ทีมต้อง upload ไฟล์วิดีโอ 20 GB จากสำนักงานในยุโรปไปยัง bucket ใน us-east-1 ให้เร็วที่สุด โดยเน้นทั้งการแบ่งส่งแบบขนานและลดผลกระทบจากระยะทาง ควรทำอย่างไร?",
      "options": [
        "ใช้ single PUT ร่วมกับ S3 Transfer Acceleration",
        "ใช้ multipart upload ร่วมกับ S3 Transfer Acceleration",
        "ใช้ byte-range fetches แบบขนานเพื่อส่งไฟล์",
        "ใช้ multipart upload เพียงอย่างเดียวโดยไม่เปิด Transfer Acceleration"
      ],
      "answerIndex": 1,
      "explanation": "ไฟล์ >5 GB **ต้องใช้ multipart upload** (แนะนำเมื่อ >100 MB) ซึ่ง upload แบบขนาน และ **Transfer Acceleration** ส่งผ่าน edge location ที่ใกล้แล้ววิ่งบน AWS network ใช้ร่วมกันได้ · single PUT รองรับได้ไม่เกิน 5 GB · byte-range fetches ใช้ตอน **download** ไม่ใช่ upload · multipart อย่างเดียวช่วยเรื่องขนานแต่ไม่ลดผลกระทบจากระยะทาง"
    },
    {
      "q": "ผู้ใช้ต้อง download ไฟล์ 50 GB จาก S3 ให้เร็วขึ้นโดยแบ่งดึงหลายส่วนพร้อมกัน และถ้าส่วนใดล้มเหลวให้ retry เฉพาะส่วนนั้น ควรใช้เทคนิคใด?",
      "options": [
        "Multipart upload แบบขนาน",
        "S3 Transfer Acceleration เท่านั้นโดยไม่แบ่งส่วน",
        "Byte-range fetches ด้วย HTTP Range header",
        "S3 Select เพื่อดึงข้อมูลเป็นช่วง ๆ"
      ],
      "answerIndex": 2,
      "explanation": "**Byte-range fetches** ใช้ Range header ดึงเฉพาะช่วง byte แบบขนาน และ retry เฉพาะส่วนที่ล้มเหลวได้ · Multipart upload เป็นเทคนิคฝั่ง **upload** · Transfer Acceleration เร่งผ่าน edge แต่ไม่ได้แบ่งส่วนให้ retry รายส่วน · S3 Select กรองเนื้อหาด้วย SQL ไม่ใช่การแบ่งดาวน์โหลดไฟล์ทั้งก้อน"
    },
    {
      "q": "ทีมต้องแนบข้อมูลเพิ่มเติม (เช่น project=alpha) เพื่อ **กรอง lifecycle rule และควบคุมสิทธิ์แบบ fine-grained ผ่าน IAM/bucket policy** ของ object แต่ละตัว ควรใช้อะไร?",
      "options": [
        "User-defined metadata ที่ขึ้นต้นด้วย x-amz-meta-",
        "System metadata เช่น Content-Type",
        "Bucket tags ของ bucket ที่เก็บ object",
        "Object tags (key-value สูงสุด 10 ต่อ object)"
      ],
      "answerIndex": 3,
      "explanation": "**Object Tags** (สูงสุด 10 ต่อ object แก้ไขได้ตลอด) ใช้ filter ใน lifecycle และ fine-grained access control ผ่าน tag condition · user-defined metadata เก็บข้อมูลเสริมกับ object แต่ไม่ใช่กลไก filter ของ lifecycle/policy · system metadata S3 จัดการเอง · bucket tags ติดกับ bucket ไม่ใช่รายตัว object"
    },
    {
      "q": "developer ต้องส่ง header เพื่อเก็บ user-defined metadata ตอน upload object ด้วย SDK ควรตั้งชื่อ header ให้ตรงกับรูปแบบใด และ S3 เก็บ key เป็นอย่างไร?",
      "options": [
        "ขึ้นต้นด้วย x-amz-meta- และ S3 เก็บ key เป็นตัวพิมพ์เล็ก",
        "ขึ้นต้นด้วย x-amz-meta- และ S3 เก็บ key ตามตัวพิมพ์ที่ส่งมา",
        "ขึ้นต้นด้วย x-amz-metadata- และ S3 เก็บ key เป็นตัวพิมพ์เล็ก",
        "ขึ้นต้นด้วย x-amz-tag- และ S3 เก็บ key เป็นตัวพิมพ์เล็ก"
      ],
      "answerIndex": 0,
      "explanation": "user-defined metadata ต้องขึ้นต้นด้วย **x-amz-meta-** และ S3 เก็บ key เป็น **lowercase** · การเก็บ key ตามตัวพิมพ์ที่ส่งมาไม่ตรงกับพฤติกรรมจริง · x-amz-metadata- ไม่ใช่ prefix ที่ถูกต้อง · x-amz-tag- ไม่ใช่ prefix ของ metadata"
    },
    {
      "q": "ทีมต้องค้นหา object ทั้งหมดที่มี user-defined metadata x-amz-meta-customer=ACME ใน bucket ขนาดใหญ่ และ S3 ไม่มี search ตาม metadata โดยตรง วิธีที่เหมาะสมคืออะไร?",
      "options": [
        "ใช้ S3 Inventory กับ Athena เพื่อกรองตามค่า x-amz-meta-customer",
        "เก็บ index ของ metadata ไว้ใน DynamoDB ตอน upload",
        "ใช้ S3 Select ค้นหา metadata ข้ามทั้ง bucket ในครั้งเดียว",
        "ใช้ LIST API กรองด้วย prefix ที่เป็นค่า metadata"
      ],
      "answerIndex": 1,
      "explanation": "S3 **ไม่รองรับการค้นหาตาม metadata โดยตรง** ต้องสร้าง index ภายนอก (เช่น **DynamoDB** ที่เขียนตอน upload) · S3 Inventory ไม่มีฟิลด์ user-defined metadata ให้เลือกในรายงาน จึงกรองด้วยค่านี้ไม่ได้ · S3 Select กรองข้อมูลภายใน object เดียว ไม่ใช่การค้นข้าม bucket · LIST กรองได้ตาม key prefix เท่านั้น ไม่ดูค่า metadata"
    },
    {
      "q": "ทีมตั้ง lifecycle rule ให้ย้าย object ไป Glacier ทันทีที่ object ถูกสร้างครบ 1 วัน และคาดหวังว่าการย้ายจะเกิดขึ้นตรงเวลาแบบ real-time แล้วใช้ผลต่อใน workflow ทันที ข้อใดคือความเข้าใจที่ถูกต้องเกี่ยวกับ lifecycle?",
      "options": [
        "Lifecycle transition เกิดทันทีเมื่อครบเวลาที่กำหนดทุกครั้งเสมอ",
        "Lifecycle รับประกันการย้ายภายใน 24 ชั่วโมงหลังครบกำหนดตาม SLA",
        "Lifecycle ไม่ใช่ event-driven ประมวลผลแบบ asynchronous อาจล่าช้าได้",
        "การย้ายของ lifecycle จะสร้าง event ObjectCreated ให้ workflow ต่อได้ทันที"
      ],
      "answerIndex": 2,
      "explanation": "Lifecycle **ไม่ใช่ event-driven** AWS ประมวลผลแบบ asynchronous จึงไม่เกิดทันที ถ้าต้อง action ทันทีหลังเกิด event ให้ใช้ **S3 Event Notifications** · ไม่ได้ทันทีทุกครั้ง · ไม่มี SLA เวลาย้ายแบบที่ระบุ · การ transition ไม่ใช่การสร้าง object ใหม่ จึงไม่ใช่ event ObjectCreated (มี event type เฉพาะคือ s3:LifecycleTransition)"
    },
    {
      "q": "แอปเรียก S3 ที่ bucket ไม่ได้เปิด versioning เขียน key เดียวกันหลายครั้งพร้อมกัน ทีมต้องการให้ **ทุกการเขียนสร้าง event notification** ตามแต่ละครั้ง ควรปรับอย่างไร?",
      "options": [
        "ตั้ง prefix filter ให้ละเอียดขึ้น",
        "เปลี่ยน destination จาก SQS เป็น Lambda โดยตรง",
        "เพิ่ม event type s3:ObjectCreated:CompleteMultipartUpload",
        "เปิด versioning บน bucket"
      ],
      "answerIndex": 3,
      "explanation": "การเขียน key เดียวกันพร้อมกันบน bucket ที่ **ไม่ได้เปิด versioning** อาจได้ event เพียงครั้งเดียว จึงต้อง **เปิด versioning** เพื่อให้ทุกการเขียนสร้าง event · prefix filter กรองเฉพาะบาง key ไม่ได้แก้เรื่องนี้ · การเปลี่ยน destination ไม่เปลี่ยนจำนวน event ที่ S3 ส่ง · การเพิ่ม event type ไม่ทำให้การเขียนซ้อนกันแต่ละครั้งสร้าง event"
    }
  ],
  "examQuestions": [
    {
      "q": "บริษัทอีคอมเมิร์ซเก็บ access log ของ load balancer ไว้ใน bucket `lb-logs` ภายใต้ prefix `logs/` ทีม FinOps ต้องการให้ log ย้ายไป Standard-IA เมื่ออายุ 60 วัน ไป Glacier Flexible Retrieval เมื่ออายุ 180 วัน และถูกลบเมื่อครบ 365 วัน โดยทีมมีวิศวกรน้อยและต้องการ **ตั้งค่าครั้งเดียวโดยไม่ต้องดูแลโค้ดหรือ pipeline เพิ่ม** ควรใช้อะไร?",
      "options": [
        "S3 Lifecycle rule ที่กรองด้วย prefix `logs/` และกำหนดทั้ง transition และ expiration action",
        "S3 Event Notifications ไปยัง Lambda ที่ตรวจอายุไฟล์ แล้วเรียก `CopyObject` เปลี่ยน class และลบไฟล์ที่ครบกำหนด",
        "S3 Intelligent-Tiering พร้อมเปิด Archive Access tiers ซึ่งจะย้ายและลบ object ตามช่วงอายุที่กำหนดให้เอง",
        "S3 Storage Class Analysis ที่กำหนด filter เป็น `logs/` เพื่อให้ S3 ย้ายและลบ object ตามผลวิเคราะห์โดยอัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "**Lifecycle rule** รองรับทั้ง **transition** (ตามอายุ) และ **expiration** กรองด้วย prefix/tag ได้ และไม่ต้องมีโค้ด · Event Notifications + Lambda ทำได้แต่ต้องเขียนและดูแลโค้ดเอง ซึ่งขัดกับเงื่อนไข · Intelligent-Tiering ย้าย tier ตามพฤติกรรมการเข้าถึง ไม่ใช่ตามอายุที่กำหนด และไม่ลบ object · Storage Class Analysis เป็นรายงานคำแนะนำ ไม่ได้ย้ายหรือลบ object ให้"
    },
    {
      "q": "แอปเอกสารสัญญาออนไลน์เปิด versioning บน bucket `contracts` และผู้ใช้แก้ไขไฟล์เดิมซ้ำบ่อย ทำให้ noncurrent version สะสมจนค่า storage พุ่งขึ้นทุกเดือน ฝ่ายกฎหมายยืนยันว่าต้องเก็บ version ล่าสุดไว้เสมอ แต่ version ที่ถูกแทนที่แล้วเกิน 30 วันไม่ต้องเก็บ ทีมต้องการลดค่า storage **โดยไม่กระทบไฟล์ปัจจุบัน** ควรทำอย่างไร?",
      "options": [
        "ตั้ง lifecycle rule ที่ใช้ expiration action กับ current version ของ object หลังอายุ 30 วัน",
        "ตั้ง lifecycle rule ที่ใช้ noncurrent version expiration หลังจาก version นั้นไม่เป็น current ครบ 30 วัน",
        "suspend versioning ของ bucket เพื่อให้ S3 ลบ version เก่าที่เกิน 30 วันออกให้เองในรอบประมวลผล",
        "เปิด S3 Storage Class Analysis บน bucket เพื่อให้ลบ noncurrent version ที่ไม่ถูกเข้าถึงเกิน 30 วัน"
      ],
      "answerIndex": 1,
      "explanation": "Lifecycle มี action แยกสำหรับ **noncurrent versions** (นับอายุจากตอนที่ version นั้นถูกแทนที่) ซึ่งไม่กระทบ current version · expiration ของ current version จะสร้าง delete marker ให้ไฟล์ปัจจุบัน ขัดกับข้อกำหนดเก็บไฟล์ล่าสุด · **suspend versioning ไม่ลบ version เดิม** ค่า storage จึงไม่ลด · Storage Class Analysis เป็นเพียงรายงานคำแนะนำ ไม่ลบ object"
    },
    {
      "q": "ทีมแอปสตรีมวิดีโออัปโหลดไฟล์ขนาดใหญ่เข้า bucket `raw-video` ผ่านมือถือซึ่งสัญญาณขาดบ่อยกลางการอัปโหลด ปลายเดือนทีมพบว่าบิล S3 สูงกว่าที่คาด ทั้งที่ Storage Lens และ list object แสดงขนาดรวมของ object ที่เห็นน้อยมาก และไม่มี versioning ใน bucket นี้ สาเหตุที่น่าจะเป็นที่สุด และวิธีแก้ที่ถูกต้องคืออะไร?",
      "options": [
        "มี noncurrent version สะสมจากการอัปโหลดซ้ำ จึงตั้ง lifecycle ให้ลบ noncurrent version หลังจากเกินจำนวนวัน",
        "มี delete marker ค้างจำนวนมากใน bucket จึงตั้ง lifecycle ให้ลบ expired object delete marker ทิ้งทั้งหมด",
        "มี part ของ multipart upload ที่ไม่สมบูรณ์ค้างอยู่ จึงตั้ง lifecycle ให้ลบ incomplete multipart upload เมื่อเกินจำนวนวัน",
        "มี object ที่ transition ไป Glacier ก่อนครบ minimum duration จึงยกเลิก lifecycle transition ทั้งหมดของ bucket เพื่อเลี่ยงค่า early deletion"
      ],
      "answerIndex": 2,
      "explanation": "Part ของ **incomplete multipart upload** ยังคิดค่า storage แต่ไม่ปรากฏในรายการ object ปกติ แก้ด้วย lifecycle action **AbortIncompleteMultipartUpload** (ระบุจำนวนวัน) · bucket ไม่เปิด versioning จึงไม่มี noncurrent version หรือ delete marker สะสม · ค่าธรรมเนียม early deletion ของ Glacier เกิดกับ object ที่มีอยู่ ไม่ได้ทำให้ขนาดที่มองเห็นน้อยผิดปกติ"
    },
    {
      "q": "บริษัทสื่อมีรูปข่าวหลายล้านไฟล์ใน S3 Standard ทีมวิศวกรรมสงสัยว่าควรกำหนด lifecycle transition ไป Standard-IA เมื่อใดจึงจะประหยัดจริง แต่ไม่ต้องการย้าย object โดยไม่มีข้อมูล และต้องการให้เป็นฝ่ายตัดสินใจเองเมื่ออ่านรายงานแล้ว โดยกรองเฉพาะ prefix `archive/` ควรใช้เครื่องมือใด?",
      "options": [
        "ตั้ง lifecycle transition ไป Standard-IA ทันทีที่ prefix `archive/` แล้วค่อยดู cost เปรียบเทียบหลังสิ้นเดือน",
        "เปิด S3 Event Notifications ประเภท `s3:ObjectAccessed` เพื่อนับจำนวนการเข้าถึงของแต่ละ object ส่งเข้า Lambda",
        "ย้าย object ทั้งหมดใน `archive/` ไป S3 Intelligent-Tiering แล้วอ่านรายงานจาก tier ที่ S3 เลือกให้แต่ละ object",
        "เปิด S3 Storage Class Analysis บน prefix `archive/` เพื่อดูรายงาน access pattern ก่อนกำหนด lifecycle"
      ],
      "answerIndex": 3,
      "explanation": "**Storage Class Analysis** วิเคราะห์ access pattern และแนะนำเวลาที่เหมาะในการ transition ระหว่าง **Standard กับ Standard-IA** (กรองด้วย prefix/tag ได้ รายงานเป็น CSV รายวัน ใช้เวลาราว 24-48 ชม. กว่าจะเริ่มเห็นผล) · ย้ายก่อนแล้วดูทีหลังไม่ใช่การตัดสินใจจากข้อมูล และมี retrieval fee · ไม่มี event type ที่แจ้งการอ่าน object แบบนับความถี่ · Intelligent-Tiering ย้ายให้เองซึ่งขัดกับความต้องการเป็นผู้ตัดสินใจ"
    },
    {
      "q": "ทีมแอปแชร์รูปต้องการให้ Lambda สร้าง thumbnail ทันทีที่มีรูป `.jpg` ใหม่ถูกอัปโหลดเข้า prefix `uploads/` เท่านั้น (ไฟล์ `.png` และ prefix อื่นต้องไม่ trigger) ปัจจุบัน Lambda และ bucket อยู่ใน account และ Region เดียวกัน ทีมต้องการ **ตั้งค่าน้อยที่สุดโดยไม่ต้องเขียนโค้ดคัดกรอง event เอง** ควรทำอย่างไร?",
      "options": [
        "ตั้ง S3 Event Notification ชนิด `s3:ObjectCreated:*` พร้อม prefix `uploads/` และ suffix `.jpg` ส่งตรงไป Lambda",
        "ตั้ง lifecycle rule บน prefix `uploads/` ให้เรียก Lambda เมื่อ object มีอายุครบ 1 วันหลังถูกสร้างขึ้น",
        "ตั้ง S3 Replication ไปยัง bucket ชั่วคราวแล้วให้ bucket นั้นเรียก Lambda ผ่าน event ของ replication",
        "ส่งทุก event ของ bucket ไป SQS แล้วให้ Lambda poll คิวและกรองนามสกุลไฟล์ในโค้ดก่อนสร้าง thumbnail"
      ],
      "answerIndex": 0,
      "explanation": "**Event Notifications** ส่ง event `s3:ObjectCreated:*` ตรงไป Lambda และกรอง prefix/suffix ได้ในตัวโดยไม่ต้องมีโค้ดกรอง · Lifecycle ไม่ใช่ event-driven (ประมวลผลแบบ batch) และไม่ trigger Lambda · Replication ย้ายสำเนาไป bucket อื่นและเป็นเส้นทางอ้อมเกินจำเป็น · ส่งเข้า SQS แล้วกรองในโค้ดเพิ่ม component และโค้ดที่ไม่จำเป็น เพราะ filter ทำได้ที่ S3"
    },
    {
      "q": "ทีมตั้ง S3 Event Notification ให้ส่ง event `s3:ObjectCreated:*` จาก bucket `orders-in` ไปยัง SQS queue `orders-queue` ซึ่งอยู่ใน account และ Region เดียวกัน การบันทึก notification configuration ถูกปฏิเสธด้วยข้อความว่า S3 ไม่สามารถ validate destination ได้ แม้ว่าผู้ตั้งค่ามี IAM permission เต็มรูปแบบทั้งใน S3 และ SQS สิ่งที่ขาดคืออะไร?",
      "options": [
        "IAM role ที่ผูกกับ bucket `orders-in` ซึ่งให้สิทธิ์ `sqs:SendMessage` แก่ S3 เพื่อเขียนลงคิว",
        "SQS access policy ที่อนุญาต service principal `s3.amazonaws.com` ให้ `sqs:SendMessage` โดยมี condition ของ source bucket",
        "การเปิด SSE-KMS บน queue ด้วย key ที่ให้สิทธิ์ผู้ตั้งค่า เพื่อให้ S3 ตรวจสอบ destination ได้",
        "การเปิด versioning บน bucket `orders-in` ก่อน เพราะ event notification ต้องอ้างอิง version id ของ object"
      ],
      "answerIndex": 1,
      "explanation": "Destination ต้องมี **resource-based policy** ที่ให้ S3 service principal เรียกได้ เช่น **SQS access policy** (`sqs:SendMessage`) ซึ่งควรใส่ `aws:SourceArn`/`aws:SourceAccount` เพื่อ least privilege (SNS ใช้ topic policy, Lambda ใช้ resource policy) · S3 notification ไม่ใช้ IAM role ที่ผูกกับ bucket · KMS เป็นเรื่องการเข้ารหัสของ queue ไม่ใช่สาเหตุของข้อผิดพลาดนี้ · versioning ไม่ใช่เงื่อนไขของ notification"
    },
    {
      "q": "ทีมบัญชีของบริษัทค้าปลีกต้องการให้ event `s3:ObjectCreated:*` ของ bucket `ledger-in` ถูกส่งเข้า SQS FIFO queue เพื่อให้ worker ประมวลผลเรียงตามกลุ่มเอกสารและไม่ซ้ำ ทีมลองตั้ง S3 Event Notification ชี้ไปที่ FIFO queue ตรง ๆ แต่ตั้งค่าไม่ได้ ควรทำอย่างไร **โดยไม่ต้องเขียนโค้ดหรือดูแล Lambda เพิ่ม**?",
      "options": [
        "ตั้ง S3 Event Notification ไป SNS FIFO topic แล้วให้ SQS FIFO queue subscribe เพื่อรักษาลำดับของ message",
        "ตั้ง S3 Event Notification ไป Lambda ที่เรียก SendMessage ลง FIFO queue พร้อมกำหนด MessageGroupId ให้แต่ละ event",
        "เปิดการส่ง event ไป EventBridge ที่ bucket แล้วสร้าง rule ส่งไป SQS FIFO queue พร้อมกำหนด message group ID",
        "ตั้ง S3 Event Notification ไป SNS standard topic แล้วให้ SQS FIFO queue subscribe เพื่อให้ event เรียงตามกลุ่ม"
      ],
      "answerIndex": 2,
      "explanation": "S3 ส่ง event เข้า SQS FIFO ตรง ๆ ไม่ได้ แต่ **EventBridge** ใช้ SQS FIFO เป็น target ได้ (กำหนด message group ID ใน target) โดยไม่ต้องมีโค้ด · SNS FIFO topic ไม่ใช่ปลายทางที่ S3 Event Notification รองรับ (รองรับเฉพาะ standard topic) · Lambda ทำได้แต่ต้องเขียนและดูแลโค้ด ขัดกับเงื่อนไข · SNS standard topic ส่งให้ SQS FIFO queue เป็น subscriber ไม่ได้"
    },
    {
      "q": "บริษัทฟินเทคต้องการ event เมื่อไฟล์ถูกสร้างใน bucket โดยกรองจากเงื่อนไขละเอียดกว่า prefix/suffix เช่นขนาด object ที่เกิน 10 MB ส่งต่อไปยังทั้ง Step Functions และ Kinesis Data Firehose พร้อมกัน และต้อง archive event ไว้เพื่อ replay ย้อนหลังเมื่อเกิดข้อผิดพลาดใน consumer ทีมไม่ต้องการเขียนโค้ดกระจาย event เอง ควรใช้อะไร?",
      "options": [
        "S3 Event Notifications ไป SNS topic แล้ว subscribe Step Functions และ Firehose พร้อม filter policy ตามขนาดไฟล์",
        "S3 Event Notifications ไป Lambda ที่คัดกรองขนาดไฟล์แล้วเรียก Step Functions และ Firehose ต่อ พร้อมเก็บ event ลง DynamoDB",
        "S3 Event Notifications ไป SQS แล้วกำหนด redrive policy ไป DLQ เพื่อให้ replay message ที่ล้มเหลวกลับเข้าคิวหลัก",
        "เปิดการส่ง event จาก bucket เข้า Amazon EventBridge แล้วสร้าง rule กรองตาม object size พร้อม archive และ replay"
      ],
      "answerIndex": 3,
      "explanation": "**EventBridge** กรองด้วย JSON rule ละเอียด (เช่น `size`), ส่งไปหลาย target จาก event เดียว และมี **archive/replay** ในตัว · SNS ไม่มี protocol ส่งตรงเข้า Step Functions และ archive/replay มีเฉพาะ FIFO topic (ซึ่ง S3 ส่ง event เข้าไม่ได้) จึงไม่ตอบโจทย์ · Lambda + DynamoDB ได้ผลแต่ต้องเขียนและดูแลโค้ดเอง ขัดกับเงื่อนไข · DLQ/redrive ของ SQS ช่วยกับ message ที่ประมวลผลไม่สำเร็จ ไม่ใช่การ replay event ของ S3 ตามต้องการ"
    },
    {
      "q": "ระบบประมวลผลใบสั่งซื้อรับ S3 Event Notification ผ่าน Lambda ทีมสังเกตว่า event บางครั้งมาถึงช้าเป็นนาที และบางครั้งมาซ้ำสองครั้งสำหรับ object เดียว ซึ่งทำให้เกิดการตัดสต็อกซ้ำ ฝ่ายธุรกิจต้องการความน่าเชื่อถือในการส่งที่สูงขึ้น และต้องสามารถ replay event ของช่วงที่ระบบล่มได้ **โดยไม่ต้องย้าย bucket** ควรปรับอย่างไร?",
      "options": [
        "เปลี่ยนไปส่ง event ผ่าน EventBridge ที่รองรับ reliable delivery และ archive/replay แล้วทำ consumer ให้ idempotent",
        "เพิ่ม reserved concurrency ให้ Lambda เพื่อให้ event ถูกประมวลผลเร็วขึ้นและไม่เกิดการส่งซ้ำจาก S3 ในช่วงที่มี traffic สูง",
        "เปิด S3 Transfer Acceleration ที่ bucket เพื่อให้ event notification ถูกส่งออกจาก S3 ไวและแน่นอนขึ้น",
        "เปลี่ยน destination จาก Lambda เป็น SQS Standard queue เพราะ SQS รับประกันการส่ง event จาก S3 แบบ exactly-once ได้"
      ],
      "answerIndex": 0,
      "explanation": "S3 Event Notifications ส่ง **อย่างน้อยหนึ่งครั้ง** (ซ้ำได้) และอาจช้าถึงระดับนาที ถ้าต้องการความน่าเชื่อถือ/replay ให้ใช้ **EventBridge** และออกแบบ consumer ให้ **idempotent** · reserved concurrency ปรับการทำงานของ Lambda ไม่ได้ควบคุมการส่งซ้ำจาก S3 · Transfer Acceleration เร่ง upload/download ไม่เกี่ยวกับ notification · SQS Standard เป็น at-least-once ไม่ใช่ exactly-once และไม่ได้แก้ที่ต้นทางการส่ง event"
    },
    {
      "q": "แอป ingestion ของบริษัท IoT เขียนไฟล์ขนาดเล็กเข้า bucket เดียวใน prefix เดียว `telemetry/` ด้วยอัตรา 10,000 PUT ต่อวินาที และเริ่มได้รับ HTTP 503 Slow Down เป็นระยะ ทั้งที่ bucket ไม่ได้ใช้ KMS และตั้ง retry แล้ว ทีมต้องการเพิ่ม throughput ให้ได้ตามเป้า **โดยไม่ต้องขอเพิ่ม quota จาก AWS Support** ควรทำอย่างไร?",
      "options": [
        "เก็บทุก object ใน prefix เดียวแต่ให้ชื่อ key ยาวและสุ่มมากขึ้น เพราะ key ที่ยาวช่วยเพิ่ม request rate ต่อ prefix",
        "กระจาย object ไปหลาย prefix เพราะแต่ละ prefix รองรับ PUT อย่างน้อย 3,500 requests/s และไม่จำกัดจำนวน prefix",
        "ย้ายข้อมูลไปไว้ใน S3 Express One Zone directory bucket เพราะ general purpose bucket จำกัด 3,500 PUT/s ต่อ bucket ทั้งใบ",
        "เปิด Transfer Acceleration ที่ bucket เพื่อเพิ่ม request rate ต่อ prefix ผ่านเครือข่าย edge ของ AWS"
      ],
      "answerIndex": 1,
      "explanation": "baseline คือ **3,500 req/s ต่อ prefix** สำหรับ PUT/COPY/POST/DELETE (GET/HEAD คือ 11,000 req/s ต่อ prefix) และ **ไม่จำกัดจำนวน prefix** จึงกระจายหลาย prefix เพื่อเพิ่ม throughput แบบ horizontal ได้ (10,000 ÷ 3,500 ≈ 3 prefix ขึ้นไป) · ความยาวหรือความสุ่มของ key ไม่เพิ่ม limit ต่อ prefix · limit เป็นต่อ prefix ไม่ใช่ต่อ bucket และการย้ายไป S3 Express One Zone เป็นการเปลี่ยน architecture เกินจำเป็น · Transfer Acceleration เพิ่มความเร็วการรับส่งข้ามระยะทาง ไม่ใช่ request rate ต่อ prefix"
    },
    {
      "q": "ทีม analytics ของบริษัทโฆษณาใช้ Spark job อ่าน object ขนาดเล็กจากบริเวณ `events/2026/` ด้วย GET ราว 40,000 ครั้งต่อวินาที และเริ่มเจอ 503 Slow Down ทีมต้องการวางแผนจำนวน prefix ขั้นต่ำเพื่อให้รองรับโหลดนี้ โดยอ้างอิง baseline สำหรับ GET/HEAD ที่ AWS ระบุปัจจุบัน ตัวเลขใดถูกต้อง และต้องแบ่งอย่างน้อยกี่ prefix?",
      "options": [
        "อย่างน้อย 3,500 requests/s ต่อ prefix จึงต้องแบ่งอย่างน้อย 12 prefix",
        "อย่างน้อย 11,000 requests/s ต่อ bucket จึงต้องแยกข้อมูลไปไว้ในอย่างน้อย 4 bucket",
        "อย่างน้อย 11,000 requests/s ต่อ prefix จึงต้องแบ่งอย่างน้อย 4 prefix",
        "อย่างน้อย 5,500 requests/s ต่อ prefix จึงต้องแบ่งอย่างน้อย 8 prefix"
      ],
      "answerIndex": 2,
      "explanation": "GET/HEAD = **อย่างน้อย 11,000 req/s ต่อ prefix** (**เดิม 5,500** ข้อสอบเก่าอาจใช้ค่านี้) · 40,000 ÷ 11,000 ≈ 3.6 จึงต้องอย่างน้อย **4 prefix** · 3,500 คือค่าของ PUT/COPY/POST/DELETE ไม่ใช่ GET · ตัวเลขเป็นต่อ prefix ไม่ใช่ต่อ bucket ไม่จำเป็นต้องแยก bucket · 5,500 เป็นค่าเดิมที่ lesson ระบุว่าเปลี่ยนแล้ว (ถ้าใช้ค่านี้จะได้ 8 prefix ซึ่งเป็นการประเมินสูงเกินจริง)"
    },
    {
      "q": "บริษัทประมวลผลภาพทางการแพทย์ใช้ bucket แบบ SSE-KMS ด้วย customer managed key ที่มี object เดิมหลายร้อยล้านชิ้น ทีมเปิด S3 Bucket Key ที่ระดับ bucket เมื่อสัปดาห์ก่อนเพื่อลดค่า KMS request แต่พบว่าการอ่าน object เดิมยังสร้าง KMS request เท่าเดิม ส่วน object ที่อัปโหลดใหม่ลดลงแล้ว ควรทำอย่างไรให้ object เดิมได้ประโยชน์ **โดยยังคงใช้ KMS key เดิมของบริษัท**?",
      "options": [
        "บันทึกค่า default encryption ของ bucket ซ้ำอีกครั้งเพื่อให้ S3 เข้ารหัส object เดิมใหม่ด้วย Bucket Key เบื้องหลัง",
        "รอให้ S3 เผยแพร่การตั้งค่า Bucket Key ไปยัง object ทุกชิ้นซึ่งใช้เวลาประมาณ 24 ชั่วโมงหลังเปิดใช้งาน",
        "ตั้ง lifecycle rule ย้าย object เดิมไป Standard-IA เพื่อให้ S3 สร้าง data key ใหม่ผ่าน Bucket Key ระหว่างการย้าย",
        "ใช้ S3 Batch Operations แบบ Copy เขียน object เดิมกลับเข้า bucket เพื่อให้ใช้ Bucket Key ตอนเข้ารหัสใหม่"
      ],
      "answerIndex": 3,
      "explanation": "Bucket Key มีผลกับ object ที่ **เขียนใหม่** เท่านั้น object ที่มีอยู่แล้วต้องถูกเขียนซ้ำ เช่น `CopyObject` ผ่าน **S3 Batch Operations** (Copy) ให้เข้ารหัสใหม่ด้วย Bucket Key โดยยังใช้ key เดิม · การบันทึก default encryption ซ้ำเปลี่ยนแค่ค่าสำหรับ object ใหม่ ไม่ re-encrypt ของเดิม · ไม่มีการเผยแพร่ย้อนหลังตามเวลา object เดิมจะไม่เปลี่ยนเอง · lifecycle transition ย้าย storage class แต่ไม่เข้ารหัสใหม่"
    },
    {
      "q": "สำนักงานสาขาในเยอรมนีของบริษัทผลิตสื่อต้องอัปโหลดไฟล์วิดีโอดิบขนาด 20 GB ไปยัง bucket ใน us-east-1 ทุกวัน ปัจจุบันใช้ `PutObject` ผ่าน endpoint ปกติและใช้เวลานานมากจนล้มเหลวกลางทาง ทีมต้องการให้เร็วที่สุดโดยอาศัยทั้งการส่งเป็นชิ้นแบบขนานและลดผลกระทบจากระยะทางระหว่างทวีป โดย **ไม่ย้าย bucket ไป Region อื่น** ควรทำอย่างไร?",
      "options": [
        "เปิด S3 Transfer Acceleration ที่ bucket แล้วอัปโหลดแบบ multipart ผ่าน accelerate endpoint",
        "เปิด S3 Transfer Acceleration ที่ bucket แล้วคงใช้ `PutObject` ครั้งเดียวผ่าน accelerate endpoint",
        "ตั้ง Cross-Region Replication จาก bucket ในเยอรมนีไป us-east-1 แล้วให้สาขาอัปโหลดเข้า bucket ใกล้ตัว",
        "อัปโหลดแบบ multipart ผ่าน endpoint ปกติ โดยใช้ byte-range fetches กำหนดช่วงของแต่ละ part ที่จะส่ง"
      ],
      "answerIndex": 0,
      "explanation": "ไฟล์ >5 GB **ต้องใช้ multipart upload** (ส่ง part แบบขนาน) และ **Transfer Acceleration** ส่งผ่าน edge location ใกล้ผู้ส่งแล้ววิ่งบน AWS backbone ใช้ร่วมกันได้ · `PutObject` ครั้งเดียวรองรับไม่เกิน 5 GB ต่อให้ใช้ Acceleration · CRR คัดลอกหลังข้อมูลเข้า bucket ต้นทางแล้ว ไม่ได้เร่งการอัปโหลดข้ามทวีป และต้องมี bucket เพิ่ม · byte-range fetches เป็นเทคนิค **download** ไม่ใช่ upload"
    },
    {
      "q": "แอปดาวน์โหลดข้อมูลวิจัยของมหาวิทยาลัยต้องดึงไฟล์ 50 GB จาก S3 ลงเซิร์ฟเวอร์ประมวลผลภายใน Region เดียวกัน ปัจจุบันใช้ GET ครั้งเดียวและมักล้มเหลวกลางทางทำให้ต้องเริ่มใหม่ทั้งหมด ทีมต้องการให้ดึงได้เร็วขึ้นด้วยการดึงหลายช่วงพร้อมกัน และถ้าช่วงใดล้มเหลวให้ retry เฉพาะช่วงนั้นเท่านั้น ควรใช้เทคนิคใด?",
      "options": [
        "ใช้ multipart upload API ส่งไฟล์ซ้ำเข้า bucket ขนาดเล็กลงเป็น part แล้วดึงแต่ละ part ตามลำดับ",
        "ใช้ byte-range fetches ด้วย HTTP `Range` header ดึงหลายช่วงขนานกัน",
        "เปิด S3 Transfer Acceleration ที่ bucket เพื่อให้ S3 แบ่งไฟล์เป็นชิ้นและ retry ชิ้นที่ล้มเหลวเองในฝั่ง service",
        "ตั้ง lifecycle transition ไป Standard-IA เพื่อให้ S3 ลดภาระการอ่านและเพิ่ม bandwidth ต่อ request"
      ],
      "answerIndex": 1,
      "explanation": "**Byte-range fetches** ใช้ `Range` header ดึงเฉพาะช่วง byte แบบขนาน และ retry เฉพาะช่วงที่ล้มเหลวได้ · multipart upload เป็นเทคนิคฝั่ง upload และต้องอัปโหลดซ้ำเกินความจำเป็น · Transfer Acceleration เร่งผ่าน edge แต่ไม่ได้แบ่งช่วงให้ client retry รายช่วง (และไม่ช่วยมากเมื่อทำงานใน Region เดียวกัน) · lifecycle เปลี่ยน class ไม่ได้เพิ่ม throughput ของการ download"
    },
    {
      "q": "ทีมแพลตฟอร์มข้อมูลต้องแนบคู่ key-value เช่น `project=alpha` และ `team=ml` ให้ object แต่ละตัว เพื่อใช้ (1) กรอง lifecycle rule เฉพาะ object ของ project นั้น และ (2) เขียน IAM/bucket policy ให้ผู้ใช้เข้าถึงได้เฉพาะ object ที่มี tag ตรงกัน และต้องแก้ค่าได้ภายหลังโดยไม่ต้องคัดลอก object ใหม่ ควรใช้อะไร?",
      "options": [
        "User-defined metadata ที่ใช้ header `x-amz-meta-project` ตอน upload แล้วอ้างอิงใน lifecycle และ policy condition",
        "System-defined metadata เช่น `Content-Type` โดยกำหนดค่าให้แทนชื่อ project แล้วใช้เป็นเงื่อนไขใน policy",
        "Object tags ซึ่งมีได้สูงสุด 10 tag ต่อ object และเปลี่ยนแก้ได้ตลอด",
        "Object ACL ที่กำหนด grantee เป็นชื่อ project แล้วให้ lifecycle rule อ่านค่าจาก ACL เพื่อกรอง object"
      ],
      "answerIndex": 2,
      "explanation": "**Object tags** (สูงสุด 10 ต่อ object) ใช้กรอง lifecycle, ทำ fine-grained access control ผ่าน tag condition ใน IAM/bucket policy และเปลี่ยนแก้ได้โดยไม่ต้อง copy object · user-defined metadata ใช้ไม่ได้เป็นตัวกรองของ lifecycle/policy และการแก้ค่า metadata ต้อง copy object ใหม่ · system metadata S3 จัดการเอง ไม่เหมาะเก็บข้อมูลธุรกิจ · ACL ใช้ให้สิทธิ์ ไม่ใช่เก็บ key-value สำหรับกรอง"
    },
    {
      "q": "นักพัฒนาเขียนโค้ด boto3 อัปโหลดไฟล์พร้อมเก็บรหัสลูกค้าไว้ในรูป user-defined metadata ด้วย `Metadata={'CustomerId': 'ACME-01'}` แล้วอ่านกลับด้วย `head_object` เพื่อเทียบค่า ทีมต้องการทราบว่า header ที่ส่งไปจริงเป็นรูปแบบใด และคีย์ที่อ่านกลับมาจะเป็นอย่างไร เพื่อกำหนดโค้ดเปรียบเทียบค่าให้ถูกต้อง ข้อใดถูกต้อง?",
      "options": [
        "ส่งเป็น header ที่ขึ้นต้นด้วย `x-amz-tagging-` และ S3 คืน key ตามตัวพิมพ์ที่ส่งไป เช่น `CustomerId`",
        "ส่งเป็น header ที่ขึ้นต้นด้วย `x-amz-meta-` และ S3 คืน key เป็นตัวพิมพ์ใหญ่ทั้งหมด เช่น `CUSTOMERID`",
        "ส่งเป็นชื่อ header ใดก็ได้ตามต้องการ เพราะ S3 บันทึก header ทุกตัวของ request เป็น metadata ของ object",
        "ส่งเป็น header ที่ขึ้นต้นด้วย `x-amz-meta-` และ S3 คืน key เป็นตัวพิมพ์เล็ก เช่น `customerid`"
      ],
      "answerIndex": 3,
      "explanation": "user-defined metadata ต้องขึ้นต้นด้วย **`x-amz-meta-`** และ S3 เก็บ/คืน key เป็น **ตัวพิมพ์เล็ก** (SDK จะเติม prefix ให้) จึงควรเทียบแบบ lowercase · `x-amz-tagging` เป็นของ object tags ไม่ใช่ metadata และ S3 ไม่รักษา case ของ key · S3 ไม่แปลง key เป็นตัวพิมพ์ใหญ่ · header ที่ไม่ได้ใช้ prefix ที่กำหนดจะไม่ถูกเก็บเป็น user-defined metadata"
    },
    {
      "q": "บริษัทที่ปรึกษามี bucket ขนาดหลายร้อยล้าน object โดยแต่ละไฟล์ถูกอัปโหลดพร้อม user-defined metadata `x-amz-meta-customer=ACME` ทีมบัญชีต้องการรายการ object ทั้งหมดของลูกค้า ACME เพื่อออกรายงานรายเดือน และไม่ต้องการสแกนเนื้อหาไฟล์ทีละตัวด้วยตนเอง ซึ่งช้าและเสียค่า request สูง ควรใช้แนวทางใด?",
      "options": [
        "เก็บ index ของ metadata ไว้ใน DynamoDB ผ่าน S3 event กับ Lambda หรือเปิด S3 Metadata แล้ว query ด้วย Athena",
        "เรียก `ListObjectsV2` พร้อม parameter `metadata-filter=customer:ACME` เพื่อให้ S3 กรองตาม metadata ที่ฝั่ง service",
        "ใช้ S3 Select กับ bucket ทั้งใบด้วยคำสั่ง SQL `WHERE customer='ACME'` เพื่อค้นหาข้ามทุก object ในครั้งเดียว",
        "เปิด Storage Class Analysis แล้วกรองรายงานด้วยค่า `x-amz-meta-customer` เพื่อให้ได้รายชื่อ object ของ ACME ทั้งหมดในรายงานรายเดือน"
      ],
      "answerIndex": 0,
      "explanation": "S3 **ไม่รองรับการค้นหา/กรองตาม user-defined metadata โดยตรง** จึงต้องมี index ภายนอก เช่น **DynamoDB** (เขียนตอน upload) หรือเปิด **S3 Metadata** ที่ตารางเก็บ user-defined metadata และ tag ไว้ให้ query ด้วย Athena · `ListObjectsV2` ไม่มี parameter กรองตาม metadata (กรองได้แค่ prefix) · S3 Select ทำงานกับเนื้อหาภายใน object เดียวต่อครั้ง (และปิดรับลูกค้าใหม่แล้ว) · Storage Class Analysis วิเคราะห์ access pattern ไม่เกี่ยวกับค่า metadata (หมายเหตุ: S3 Inventory ไม่มี user-defined metadata ในรายงาน จึงใช้ตัวเดียวกรองตาม `x-amz-meta-customer` ไม่ได้)"
    },
    {
      "q": "ทีมสร้างระบบเก็บเอกสารที่ตั้ง lifecycle ให้ย้ายไฟล์ไป Glacier Flexible Retrieval ทันทีเมื่อครบ 1 วัน และมี workflow ถัดไปที่รอรับสัญญาณเมื่อการย้ายเสร็จเพื่อเริ่มงาน audit ทันที ในทางปฏิบัติ workflow เริ่มช้าไปหลายชั่วโมงถึงวันและไม่คงที่ ทีมสงสัยว่าตั้งค่าผิด ข้อใดอธิบายพฤติกรรมของ lifecycle ได้ถูกต้อง?",
      "options": [
        "Lifecycle ย้ายทันทีที่ object ครบ 1 วัน ดังนั้นความล่าช้าต้องมาจาก Glacier ที่รับ object ช้า",
        "Lifecycle ไม่ใช่ event-driven ประมวลผลแบบ batch จึงไม่ตรงเวลาและไม่ควรใช้เป็นตัวเริ่มงานที่ต้องการความทันที",
        "Lifecycle ประมวลผลทันทีที่ object ครบ 1 วันนับจากเวลาอัปโหลดพอดี ถ้าช้าแสดงว่าตั้ง rule ที่ prefix ผิดจากที่ตั้งใจ",
        "Lifecycle ทำงานทันทีเฉพาะ object ที่ติด tag ตรงกับ rule ส่วน object ทั่วไปจะรอให้ครบรอบเดือนจึงย้าย"
      ],
      "answerIndex": 1,
      "explanation": "Lifecycle **ไม่ใช่ event-driven** AWS ประมวลผลแบบ batch จึงไม่ทันทีและอาจเลื่อนไปเป็นวัน หากต้องการ action ทันทีหลังเหตุการณ์ใดให้ใช้ **S3 Event Notifications** ไม่ใช่ lifecycle · ไม่มีการันตีว่าย้ายทันทีที่ครบเวลา และไม่ใช่ปัญหาที่ฝั่ง Glacier · ความล่าช้าแบบไม่คงที่เป็นพฤติกรรมของ lifecycle เอง ไม่ใช่ว่า rule ผิด prefix เพราะ rule ตรงตามที่ตั้งก็ยังมีรอบประมวลผลแบบ batch · rule ใช้ได้กับทั้ง bucket, prefix หรือ tag ไม่ได้เฉพาะ object ที่ติด tag"
    },
    {
      "q": "แอปของบริษัทประกันเรียก `PutObject` เขียนทับ key `status/policy-123.json` หลายครั้งในเวลาไล่เลี่ยกันโดยหลาย worker ใน bucket ที่ไม่ได้เปิด versioning ระบบ audit ต้องรับ event ครบทุกการเขียน แต่ทีมพบว่าบางช่วงได้ event น้อยกว่าจำนวนการเขียนจริง โดยที่ notification config ถูกต้อง ไม่มี error จาก destination ควรปรับอย่างไรให้ **ทุกการเขียนสร้าง event**?",
      "options": [
        "เปลี่ยน destination เป็น SQS FIFO queue เพื่อให้ S3 ส่ง event ของทุกการเขียนโดยไม่ตกหล่นและเรียงลำดับ",
        "ตั้ง prefix filter ให้ละเอียดขึ้นเป็นรายนโยบายเพื่อให้ S3 แยกการเขียนเป็น event ย่อยต่อ key",
        "เปิด versioning บน bucket เพื่อให้ทุกการเขียนเป็น version แยกและสร้าง event ของตัวเอง",
        "เปิด S3 Transfer Acceleration เพื่อให้ S3 จัดลำดับการเขียนพร้อมกันและส่ง event ของทุกคำขอครบถ้วน"
      ],
      "answerIndex": 2,
      "explanation": "การเขียน key เดียวกันพร้อมกันบน bucket ที่ **ไม่เปิด versioning** อาจได้ event เพียงครั้งเดียว จึงต้อง **เปิด versioning** เพื่อให้ทุกการเขียนสร้าง event · SQS FIFO เกี่ยวกับการรับ message ฝั่ง destination ไม่เปลี่ยนจำนวน event ที่ S3 สร้าง · prefix filter ใช้ลดชุด event ไม่ใช่เพิ่มจำนวน · Transfer Acceleration เกี่ยวกับความเร็วการรับส่ง ไม่ใช่การสร้าง event"
    }
  ]
};

export default topic;
