import type { Topic } from "../types";

const topic: Topic = {
  "slug": "advanced-s3",
  "no": "10",
  "title": "Advanced Amazon S3",
  "subtitle": "เจาะลึก Lifecycle Rules, Event Notifications, Performance, Tags & Metadata สำหรับ DVA-C02",
  "category": "storage",
  "icon": "Box",
  "summary": "หัวข้อ Advanced Amazon S3 รวมเรื่องที่ออกสอบบ่อยใน DVA-C02 ได้แก่ S3 Lifecycle Rules (transition + expiration, noncurrent versions, incomplete multipart, scope ด้วย prefix/tags) คู่กับ Storage Class Analysis ที่ช่วยแนะนำ, S3 Event Notifications (trigger SNS/SQS/Lambda หรือส่งเข้า EventBridge พร้อมเรื่อง resource policy และ latency), S3 Performance (baseline 3,500 PUT / 5,500 GET ต่อ prefix, multipart upload, Transfer Acceleration, byte-range fetches) และ Object Tags & user-defined Metadata เน้นจำตัวเลข limit ให้แม่นและแยกแยะว่าเมื่อไรใช้เครื่องมือไหน",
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
            "รองรับอย่างน้อย **5,500 requests/s** สำหรับ **GET/HEAD** ต่อ prefix",
            "**ไม่มี limit ของจำนวน prefix** ใน bucket การกระจาย object ข้ามหลาย prefix เพิ่ม throughput แบบ horizontal",
            "prefix คือ path ระหว่างชื่อ bucket กับชื่อไฟล์ เช่น object key folder1/sub1/file => prefix คือ /folder1/sub1/"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ตัวเลข 3,500/5,500 เป็น **ต่อ prefix ต่อวินาที** ไม่ใช่ต่อ bucket ถ้าต้องการ throughput สูงขึ้น ให้กระจาย object ข้ามหลาย prefix อย่าจำสลับ PUT กับ GET (PUT = 3,500, GET = 5,500)",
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
        "3,500 PUT/COPY/POST/DELETE และ 5,500 GET/HEAD ต่อ prefix",
        "10,000 PUT และ 20,000 GET ต่อ prefix"
      ],
      "answerIndex": 2,
      "explanation": "S3 รองรับอย่างน้อย 3,500 request/s สำหรับ PUT/COPY/POST/DELETE และ 5,500 request/s สำหรับ GET/HEAD ต่อ prefix ต่อวินาที การใช้หลาย prefix ช่วยเพิ่ม throughput ได้แบบ horizontal"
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
  ]
};

export default topic;
