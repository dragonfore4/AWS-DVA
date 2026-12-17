import type { Topic } from "../types";

const topic: Topic = {
  "slug": "advanced-s3",
  "no": "10",
  "title": "Advanced Amazon S3",
  "subtitle": "เจาะลึก Lifecycle Rules, Event Notifications, Performance, Tags & Metadata สำหรับ DVA-C03",
  "category": "storage",
  "icon": "Box",
  "summary": "หัวข้อ Advanced Amazon S3 รวมเรื่องที่ออกสอบบ่อยใน DVA-C03 ได้แก่ S3 Lifecycle Rules (transition + expiration, noncurrent versions, incomplete multipart, scope ด้วย prefix/tags) คู่กับ Storage Class Analysis ที่ช่วยแนะนำ, S3 Event Notifications (trigger SNS/SQS/Lambda หรือส่งเข้า EventBridge พร้อมเรื่อง resource policy และ latency), S3 Performance (baseline 3,500 PUT / 11,000 GET ต่อ prefix (GET เดิม 5,500), multipart upload, Transfer Acceleration, byte-range fetches) และ Object Tags & user-defined Metadata เน้นจำตัวเลข limit ให้แม่นและแยกแยะว่าเมื่อไรใช้เครื่องมือไหน",
  "readMin": 18,
  "sections": [
    {
      "id": "overview",
      "no": "01",
      "title": "ภาพรวม Advanced S3 และสิ่งที่ออกสอบ",
      "blocks": [
        {
          "type": "paragraph",
          "text": "หัวข้อ **Advanced Amazon S3** ใน DVA-C03 ไม่ได้เน้นพื้นฐานการสร้าง bucket"
        },
        {
          "type": "bulletList",
          "items": [
            "เน้นการ **optimize cost, performance และ event-driven architecture**",
            "ข้อสอบมักเป็น scenario ให้เลือกเครื่องมือที่ถูกต้อง",
            "ถาม **ตัวเลข limit** ที่ต้องจำให้แม่น"
          ]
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
          "body": "โจทย์มักให้ keyword ให้จับคู่กับเครื่องมือ จับ keyword ให้แม่นจะตอบได้เร็ว ตัวอย่างการจับคู่ดูรายการข้างล่าง",
          "title": "กลยุทธ์การอ่าน"
        },
        {
          "type": "bulletList",
          "items": [
            "\"ลดค่าใช้จ่ายอัตโนมัติตามอายุ\" => Lifecycle",
            "\"ใกล้ผู้ใช้ทั่วโลก/เร่ง upload ข้ามทวีป\" => Transfer Acceleration",
            "\"trigger เมื่อมี object ใหม่\" => Event Notifications"
          ]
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
          "desc": "สั่งให้ **ลบ object** เมื่อถึงอายุที่กำหนด เช่น ลบ access logs หลัง 365 วัน · ลบได้ด้วยว่า **noncurrent versions** (เวอร์ชันเก่าเมื่อเปิด Versioning) และ **incomplete multipart uploads** ที่ค้างอยู่"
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
          "text": "**S3 Event Notifications** แจ้งเมื่อมีเหตุการณ์กับ object (เช่น ถูกสร้าง ถูกลบ หรือถูก restore) เพื่อ trigger งานต่อ เช่น อัปโหลดรูปแล้วให้ Lambda สร้าง thumbnail ส่งไปได้ที่ **SNS, SQS, Lambda** หรือส่งเข้า **EventBridge**"
        },
        {
          "type": "bulletList",
          "items": [
            "event types ที่พบบ่อย: **s3:ObjectCreated:*** (Put/Post/Copy/CompleteMultipartUpload), **s3:ObjectRemoved:***, **s3:ObjectRestore:***, **s3:Replication:***",
            "ปลายทางต้องมี **resource-based policy** ที่อนุญาตให้ S3 เรียกได้ (ไม่ใช่ IAM role): SQS access policy, SNS topic policy หรือ Lambda resource policy",
            "กรอง event ด้วย prefix/suffix ได้ เช่น เฉพาะไฟล์ .jpg ในโฟลเดอร์ images/",
            "ใช้ **SNS fan-out** ส่ง event เดียวไปหลาย SQS queue ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "จุดที่ข้อสอบชอบถามเรื่องการส่ง event คือ S3 ส่ง event ไม่ทันทีเสมอไป และไม่รับประกันว่าส่งครั้งเดียว (รายละเอียดข้างล่าง) ถ้าต้องการความน่าเชื่อถือสูงกว่าให้ใช้ EventBridge",
          "title": "กับดักข้อสอบ - Delivery & Latency"
        },
        {
          "type": "bulletList",
          "items": [
            "ส่งภายใน **ไม่กี่วินาที** เป็นส่วนใหญ่ แต่บางครั้งอาจนานถึง **นาที**",
            "ปกติส่ง **หนึ่งครั้งต่อ event** แต่ไม่รับประกัน (อาจซ้ำได้)",
            "ถ้าโจทย์เน้นความน่าเชื่อถือ, replay หรือหลาย destination ให้เลือก **EventBridge**"
          ]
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
          "text": "S3 scale เองอัตโนมัติและเร็วมาก แต่ต้องจำ **baseline ต่อ prefix** (prefix = ส่วน path ก่อนชื่อไฟล์) ให้แม่น เพราะออกสอบบ่อย"
        },
        {
          "type": "bulletList",
          "items": [
            "รองรับอย่างน้อย **3,500 requests/s** สำหรับ **PUT/COPY/POST/DELETE** ต่อ prefix",
            "รองรับอย่างน้อย **11,000 requests/s** สำหรับ **GET/HEAD** ต่อ prefix (**เดิม 5,500** ข้อสอบเก่ายังอาจใช้ค่านี้)",
            "**ไม่มี limit ของจำนวน prefix** ใน bucket การกระจาย object ข้ามหลาย prefix เพิ่ม throughput แบบ horizontal",
            "prefix คือ path ระหว่างชื่อ bucket กับชื่อไฟล์ เช่น object key folder1/sub1/file => prefix คือ /folder1/sub1/",
            "ตัวอย่างคำนวณ: GET กระจายเท่าๆ กันข้าม **4 prefix** = 4 x 11,000 = **44,000 GET/s** (สไลด์เก่าใช้ 4 x 5,500 = 22,000)",
            "ตัวเลขเหล่านี้คือ baseline ขั้นต่ำ S3 จะ scale เพิ่มให้เองเมื่อ traffic โต",
            "latency ของ S3 อยู่ราว **100-200 ms** สำหรับ small object / first-byte (ตามเอกสาร)",
            "ถ้าต้องการ single-digit ms ให้ดู S3 Express One Zone"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ตัวเลข 3,500 (PUT) / 11,000 (GET; เดิม 5,500) เป็น **ต่อ prefix ต่อวินาที** ไม่ใช่ต่อ bucket ถ้าต้องการ throughput สูงขึ้น ให้กระจาย object ข้ามหลาย prefix อย่าจำสลับ PUT กับ GET (PUT = 3,500, GET = 11,000 — เดิม 5,500)",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "heading",
          "text": "เรื่องที่กระทบ throughput และ event เพิ่มเติม"
        },
        {
          "type": "paragraph",
          "text": "**SSE-KMS** (เข้ารหัส object ด้วยกุญแจใน AWS KMS) ทำให้ทุก upload/download ต้องเรียก KMS ด้วย จึงมีผลต่อความเร็ว:"
        },
        {
          "type": "bulletList",
          "items": [
            "**SSE-KMS กับ throughput**: upload เรียก **`GenerateDataKey`** และ download เรียก **`Decrypt`** สองอย่างนี้ **นับเข้า KMS request quota ต่อ Region**",
            "ถ้า traffic สูงอาจโดน throttle แก้ด้วย **S3 Bucket Keys** (ให้ S3 ใช้ key ระดับ bucket ลดจำนวนครั้งที่เรียก KMS) หรือขอเพิ่ม quota",
            "**S3 Select / Glacier Select**: ใช้ SQL กรองแถว/คอลัมน์ฝั่ง server เพื่อลดข้อมูลที่ส่ง แต่ **ปิดรับลูกค้าใหม่แล้ว** (ลูกค้าเดิมยังใช้ได้) ปัจจุบันแนะนำ Athena หรือดึงทั้ง object",
            "**เปิด versioning** ถ้าต้องการให้ **ทุกการเขียนมี event** (ถ้าไม่เปิด versioning แล้วเขียน key เดียวกันพร้อมกัน อาจได้ event ครั้งเดียว)"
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
          "desc": "แบ่งไฟล์เป็นหลาย part แล้ว upload พร้อมกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**แนะนำ** เมื่อไฟล์ > 100MB",
            "**บังคับ** เมื่อไฟล์ > 5GB (เพราะ single PUT ได้สูงสุด 5GB)",
            "ข้อดี: เร็วขึ้น และ part ที่ fail ส่งใหม่เฉพาะ part นั้นได้",
            "ควรตั้ง Lifecycle rule ลบ part ที่ค้างไม่ครบ"
          ]
        },
        {
          "type": "subCard",
          "title": "S3 Transfer Acceleration",
          "desc": "เร่งการ **upload/download** โดยผ่าน **AWS edge location** ใกล้ผู้ใช้"
        },
        {
          "type": "bulletList",
          "items": [
            "ผู้ใช้ส่งไฟล์ไปที่ edge location ใกล้ตัวก่อน แล้ว AWS ส่งต่อผ่าน private network ไปถึง bucket",
            "เหมาะกับการรับส่งข้าม region/ทวีป (เช่น ผู้ใช้ออสเตรเลีย upload ไป bucket ในสหรัฐฯ)",
            "ใช้ร่วมกับ multipart upload ได้"
          ]
        },
        {
          "type": "subCard",
          "title": "Byte-Range Fetches",
          "desc": "ใช้ HTTP Range header ขอเฉพาะช่วง byte ที่ต้องการ ประโยชน์ 3 อย่าง: **download แบบขนาน** ให้เร็วขึ้น, retry เฉพาะช่วงที่ fail, และดึงแค่ส่วนหัวของไฟล์ (เช่น header/metadata) โดยไม่ต้องโหลดทั้งไฟล์"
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
          "desc": "key-value สูงสุด **10 tags** ต่อ object แก้ไขได้ตลอด ใช้ 3 อย่าง"
        },
        {
          "type": "bulletList",
          "items": [
            "filter ใน **Lifecycle Rules**",
            "คุมสิทธิ์ละเอียดด้วยเงื่อนไข tag ใน IAM/bucket policy (เช่น เข้าได้เฉพาะ object ที่มี tag ที่กำหนด)",
            "จัดกลุ่มใน **Storage Class Analysis**"
          ]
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
      "q": "An e-commerce company stores load balancer access logs in the `lb-logs` bucket under the `logs/` prefix. The FinOps team wants logs to move to Standard-IA at 60 days, move to S3 Glacier Flexible Retrieval at 180 days, and be deleted at 365 days. The team has few engineers and wants a solution that is **configured once, with no additional code or pipelines to maintain**. Which solution should the team use?",
      "options": [
        "An S3 Lifecycle rule filtered by the `logs/` prefix that defines both transition and expiration actions",
        "S3 Event Notifications to a Lambda function that checks object age, calls `CopyObject` to change the storage class, and deletes objects that have expired",
        "S3 Intelligent-Tiering with the Archive Access tiers enabled, which moves and deletes objects automatically according to the specified ages",
        "S3 Storage Class Analysis with the filter set to `logs/` so that S3 moves and deletes objects automatically based on the analysis results"
      ],
      "answerIndex": 0,
      "explanation": "A **Lifecycle rule** supports both **transition** (by age) and **expiration**, can filter by prefix or tag, and requires no code · Event Notifications with Lambda can work but require you to write and maintain code, which violates the requirement · Intelligent-Tiering moves tiers based on access behavior rather than specified ages, and it does not delete objects · Storage Class Analysis is a recommendation report and does not move or delete objects"
    },
    {
      "q": "An online contract application enables versioning on the `contracts` bucket. Users edit the same files repeatedly, and noncurrent versions accumulate, so storage costs rise every month. The legal department confirms that the latest version must always be kept, but versions that were replaced more than 30 days ago do not need to be kept. The team wants to reduce storage costs **without affecting the current files**. What should the team do?",
      "options": [
        "Configure a lifecycle rule that applies an expiration action to the current version of objects after 30 days",
        "Configure a lifecycle rule that uses noncurrent version expiration 30 days after the version becomes noncurrent",
        "Suspend versioning on the bucket so that S3 deletes versions older than 30 days automatically during its processing cycle",
        "Enable S3 Storage Class Analysis on the bucket to delete noncurrent versions that have not been accessed for more than 30 days"
      ],
      "answerIndex": 1,
      "explanation": "Lifecycle has separate actions for **noncurrent versions** (age is counted from the time the version was replaced) that do not affect the current version · Expiring the current version creates a delete marker for the current file, which violates the requirement to keep the latest file · **Suspending versioning does not delete existing versions**, so storage costs do not decrease · Storage Class Analysis is only a recommendation report and does not delete objects"
    },
    {
      "q": "A video streaming team uploads large files to the `raw-video` bucket from mobile devices whose connections often drop in the middle of an upload. At the end of the month, the team finds that the S3 bill is higher than expected, even though Storage Lens and object listings show a very small total size for the visible objects, and the bucket does not use versioning. What is the MOST likely cause, and what is the correct fix?",
      "options": [
        "Noncurrent versions have accumulated from repeated uploads, so configure a lifecycle rule to delete noncurrent versions after a number of days",
        "A large number of delete markers remain in the bucket, so configure a lifecycle rule to remove all expired object delete markers",
        "Parts of incomplete multipart uploads remain, so configure a lifecycle rule to delete incomplete multipart uploads after a number of days",
        "Objects were transitioned to Glacier before the minimum storage duration, so cancel all lifecycle transitions on the bucket to avoid early deletion charges"
      ],
      "answerIndex": 2,
      "explanation": "Parts of an **incomplete multipart upload** still incur storage charges but do not appear in normal object listings. Fix this with the lifecycle action **AbortIncompleteMultipartUpload** (specify the number of days) · The bucket does not use versioning, so noncurrent versions and delete markers cannot accumulate · Glacier early deletion fees apply to existing objects and would not cause the visible size to be unusually small"
    },
    {
      "q": "A media company has millions of news photos in S3 Standard. The engineering team wonders when to configure a lifecycle transition to Standard-IA to realize real savings. The team does not want to move objects without data and wants to make the decision itself after reading a report, filtering only the `archive/` prefix. Which tool should the team use?",
      "options": [
        "Configure a lifecycle transition to Standard-IA on the `archive/` prefix immediately and compare costs at the end of the month",
        "Enable S3 Event Notifications of type `s3:ObjectAccessed` to count accesses to each object and send them to Lambda",
        "Move all objects in `archive/` to S3 Intelligent-Tiering and read the report from the tier that S3 selects for each object",
        "Enable S3 Storage Class Analysis on the `archive/` prefix and review the access pattern report before defining the lifecycle rule"
      ],
      "answerIndex": 3,
      "explanation": "**Storage Class Analysis** analyzes access patterns and recommends when to transition between **Standard and Standard-IA** (it can filter by prefix or tag, produces a daily CSV report, and takes about 24-48 hours to start showing results) · Moving first and checking later is not a data-driven decision and incurs retrieval fees · There is no event type that reports object reads for counting frequency · Intelligent-Tiering moves objects automatically, which conflicts with the requirement to make the decision itself"
    },
    {
      "q": "A photo-sharing team wants a Lambda function to create a thumbnail as soon as a new `.jpg` image is uploaded to the `uploads/` prefix only (`.png` files and other prefixes must not trigger it). The Lambda function and the bucket are in the same account and Region. The team wants the **LEAST configuration without writing its own event-filtering code**. What should the team do?",
      "options": [
        "Configure an S3 Event Notification of type `s3:ObjectCreated:*` with the prefix `uploads/` and the suffix `.jpg`, sent directly to Lambda",
        "Configure a lifecycle rule on the `uploads/` prefix to invoke Lambda when an object reaches 1 day of age after creation",
        "Configure S3 Replication to a temporary bucket and have that bucket invoke Lambda through a replication event",
        "Send all bucket events to SQS and have Lambda poll the queue and filter by file extension in code before creating the thumbnail"
      ],
      "answerIndex": 0,
      "explanation": "**Event Notifications** send `s3:ObjectCreated:*` events directly to Lambda and can filter by prefix and suffix natively, with no filtering code · Lifecycle is not event-driven (it runs as a batch process) and does not trigger Lambda · Replication copies objects to another bucket and is an unnecessary indirect path · Sending events to SQS and filtering in code adds components and code that are not needed, because the filter can be applied in S3"
    },
    {
      "q": "A team configures an S3 Event Notification to send `s3:ObjectCreated:*` events from the `orders-in` bucket to the SQS queue `orders-queue` in the same account and Region. Saving the notification configuration is rejected with a message that S3 cannot validate the destination, even though the person configuring it has full IAM permissions in both S3 and SQS. What is missing?",
      "options": [
        "An IAM role attached to the `orders-in` bucket that grants `sqs:SendMessage` to S3 so that it can write to the queue",
        "An SQS access policy that allows the service principal `s3.amazonaws.com` to perform `sqs:SendMessage`, with a condition on the source bucket",
        "SSE-KMS enabled on the queue with a key that grants permissions to the person configuring it so that S3 can validate the destination",
        "Versioning enabled on the `orders-in` bucket first, because event notifications must reference the version ID of the object"
      ],
      "answerIndex": 1,
      "explanation": "The destination needs a **resource-based policy** that lets the S3 service principal call it, such as an **SQS access policy** (`sqs:SendMessage`), which should include `aws:SourceArn` or `aws:SourceAccount` for least privilege (SNS uses a topic policy, and Lambda uses a resource policy) · S3 notifications do not use an IAM role attached to the bucket · KMS concerns queue encryption and is not the cause of this error · Versioning is not a requirement for notifications"
    },
    {
      "q": "A retail company's accounting team wants `s3:ObjectCreated:*` events from the `ledger-in` bucket to be delivered to an SQS FIFO queue so that workers process them in order by document group without duplicates. The team tries to configure an S3 Event Notification that targets the FIFO queue directly, but the configuration fails. What should the team do **without writing code or maintaining additional Lambda functions**?",
      "options": [
        "Configure an S3 Event Notification to an SNS FIFO topic and subscribe the SQS FIFO queue to it to preserve message order",
        "Configure an S3 Event Notification to a Lambda function that calls SendMessage on the FIFO queue with a MessageGroupId for each event",
        "Enable event delivery to EventBridge on the bucket and create a rule that targets the SQS FIFO queue with a message group ID",
        "Configure an S3 Event Notification to an SNS standard topic and subscribe the SQS FIFO queue to it so that events are ordered by group"
      ],
      "answerIndex": 2,
      "explanation": "S3 cannot send events directly to an SQS FIFO queue, but **EventBridge** can use an SQS FIFO queue as a target (set the message group ID on the target) without any code · An SNS FIFO topic is not a supported S3 Event Notification destination (only standard topics are supported) · Lambda works but requires writing and maintaining code, which violates the requirement · An SNS standard topic cannot deliver to an SQS FIFO queue subscriber"
    },
    {
      "q": "A fintech company wants an event when a file is created in a bucket, filtered by conditions more detailed than prefix and suffix, such as an object size over 10 MB. The event must be sent to both Step Functions and Amazon Data Firehose at the same time, and it must be archived so that it can be replayed later if a consumer makes an error. The team does not want to write its own event fan-out code. What should the team use?",
      "options": [
        "S3 Event Notifications to an SNS topic, with Step Functions and Firehose subscribed using a filter policy based on file size",
        "S3 Event Notifications to a Lambda function that filters by file size, then calls Step Functions and Firehose and stores the events in DynamoDB",
        "S3 Event Notifications to SQS with a redrive policy to a DLQ so that failed messages can be replayed back to the main queue",
        "Enable event delivery from the bucket to Amazon EventBridge and create rules that filter by object size, with archive and replay"
      ],
      "answerIndex": 3,
      "explanation": "**EventBridge** filters with detailed JSON rules (such as `size`), sends a single event to multiple targets, and has built-in **archive and replay** · SNS has no protocol that delivers directly to Step Functions, and archive and replay exist only for FIFO topics (which S3 cannot send events to), so it does not meet the need · Lambda with DynamoDB works but requires writing and maintaining code, which violates the requirement · An SQS DLQ and redrive handle messages that failed processing and are not a way to replay S3 events as required"
    },
    {
      "q": "An order-processing system receives S3 Event Notifications through Lambda. The team notices that events sometimes arrive minutes late and sometimes arrive twice for a single object, which causes duplicate stock deductions. The business needs more reliable delivery and the ability to replay events from a period when the system was down, **without moving the bucket**. What should the team change?",
      "options": [
        "Switch to delivering events through EventBridge, which supports reliable delivery and archive and replay, and make the consumer idempotent",
        "Add reserved concurrency to Lambda so that events are processed faster and S3 does not send duplicates during high traffic",
        "Enable S3 Transfer Acceleration on the bucket so that event notifications are sent out of S3 faster and more reliably",
        "Change the destination from Lambda to an SQS Standard queue, because SQS guarantees exactly-once delivery of events from S3"
      ],
      "answerIndex": 0,
      "explanation": "S3 Event Notifications are delivered **at least once** (duplicates are possible) and can be delayed by minutes. For reliability and replay, use **EventBridge** and design the consumer to be **idempotent** · Reserved concurrency adjusts how Lambda runs and does not control duplicate delivery from S3 · Transfer Acceleration speeds up uploads and downloads and is unrelated to notifications · SQS Standard is at-least-once, not exactly-once, and does not fix the source of the event delivery"
    },
    {
      "q": "An IoT company's ingestion application writes small files to a single bucket under a single prefix, `telemetry/`, at 10,000 PUTs per second, and it intermittently receives HTTP 503 Slow Down errors. The bucket does not use KMS, and retries are already configured. The team wants to reach the target throughput **without requesting a quota increase from AWS Support**. What should the team do?",
      "options": [
        "Keep all objects under a single prefix but use longer, more random key names, because longer keys increase the request rate per prefix",
        "Spread objects across multiple prefixes, because each prefix supports at least 3,500 requests per second and the number of prefixes is unlimited",
        "Move the data to an S3 Express One Zone directory bucket, because a general purpose bucket is limited to 3,500 PUTs per second for the entire bucket",
        "Enable Transfer Acceleration on the bucket to increase the request rate per prefix through the AWS edge network"
      ],
      "answerIndex": 1,
      "explanation": "The baseline is **3,500 requests per second per prefix** for PUT/COPY/POST/DELETE (GET/HEAD is 11,000 requests per second per prefix), and the **number of prefixes is unlimited**, so spreading across multiple prefixes scales throughput horizontally (10,000 ÷ 3,500 ≈ at least 3 prefixes) · Key length or randomness does not raise the per-prefix limit · The limit is per prefix, not per bucket, and moving to S3 Express One Zone is an unnecessary architecture change · Transfer Acceleration improves transfer speed over long distances and not the request rate per prefix"
    },
    {
      "q": "An advertising company's analytics team runs a Spark job that reads small objects under the `events/2026/` path with about 40,000 GET requests per second and starts receiving 503 Slow Down errors. The team wants to plan the minimum number of prefixes to support this load, based on the baseline for GET/HEAD that AWS currently documents. Which figure is correct, and how many prefixes are needed at a minimum?",
      "options": [
        "At least 3,500 requests per second per prefix, so at least 12 prefixes are required",
        "At least 11,000 requests per second per bucket, so the data must be separated into at least 4 buckets",
        "At least 11,000 requests per second per prefix, so at least 4 prefixes are required",
        "At least 5,500 requests per second per prefix, so at least 8 prefixes are required"
      ],
      "answerIndex": 2,
      "explanation": "GET/HEAD supports **at least 11,000 requests per second per prefix** (**previously 5,500**, which older exam questions may still use) · 40,000 ÷ 11,000 ≈ 3.6, so at least **4 prefixes** are needed · 3,500 is the value for PUT/COPY/POST/DELETE, not GET · The figure applies per prefix, not per bucket, so separate buckets are not required · 5,500 is the previous value that the lesson notes has changed (using it would give 8 prefixes, which overestimates the need)"
    },
    {
      "q": "A medical imaging company uses an SSE-KMS bucket with a customer managed key and hundreds of millions of existing objects. Last week, the team enabled an S3 Bucket Key at the bucket level to reduce KMS request costs, but reads of existing objects still generate the same number of KMS requests, while newly uploaded objects now generate fewer. What should the team do so that existing objects benefit **while continuing to use the company's existing KMS key**?",
      "options": [
        "Save the bucket's default encryption setting again so that S3 re-encrypts existing objects with the Bucket Key in the background",
        "Wait for S3 to propagate the Bucket Key setting to every object, which takes about 24 hours after it is enabled",
        "Configure a lifecycle rule to move existing objects to Standard-IA so that S3 generates new data keys through the Bucket Key during the transition",
        "Use an S3 Batch Operations Copy job to rewrite the existing objects into the bucket so that they are re-encrypted with the Bucket Key"
      ],
      "answerIndex": 3,
      "explanation": "A Bucket Key applies only to **newly written** objects. Existing objects must be rewritten, for example with `CopyObject` through **S3 Batch Operations** (Copy), to be re-encrypted with the Bucket Key while still using the same key · Saving default encryption again changes the setting only for new objects and does not re-encrypt existing ones · There is no retroactive propagation over time, and existing objects do not change on their own · A lifecycle transition changes the storage class but does not re-encrypt"
    },
    {
      "q": "A media company's branch office in Germany must upload 20 GB raw video files to a bucket in us-east-1 every day. The office currently uses `PutObject` through the standard endpoint, which takes so long that uploads fail midway. The team wants the fastest option that uses both parallel part uploads and reduced intercontinental distance effects, **without moving the bucket to another Region**. What should the team do?",
      "options": [
        "Enable S3 Transfer Acceleration on the bucket and upload using multipart upload through the accelerate endpoint",
        "Enable S3 Transfer Acceleration on the bucket and keep using a single `PutObject` through the accelerate endpoint",
        "Configure Cross-Region Replication from a bucket in Germany to us-east-1 and have the branch upload to a nearby bucket",
        "Upload using multipart upload through the standard endpoint and use byte-range fetches to specify the range of each part to send"
      ],
      "answerIndex": 0,
      "explanation": "Files larger than 5 GB **must use multipart upload** (parts can be sent in parallel), and **Transfer Acceleration** sends data through an edge location near the sender and then over the AWS backbone. The two can be used together · A single `PutObject` supports at most 5 GB, even with Acceleration · CRR copies data after it lands in the source bucket, does not speed up the intercontinental upload, and requires an additional bucket · Byte-range fetches are a **download** technique, not an upload technique"
    },
    {
      "q": "A university's research data download application must pull a 50 GB file from Amazon S3 to a processing server in the same Region. The application currently uses a single GET and often fails midway, forcing it to restart from the beginning. The team wants faster retrieval by fetching multiple ranges at the same time, and if any range fails, only that range should be retried. Which technique should the team use?",
      "options": [
        "Use the multipart upload API to re-upload the file to the bucket in smaller parts and then download each part in order",
        "Use byte-range fetches with the HTTP `Range` header to fetch multiple ranges in parallel",
        "Enable S3 Transfer Acceleration on the bucket so that S3 splits the file into pieces and retries failed pieces on the service side",
        "Configure a lifecycle transition to Standard-IA so that S3 reduces read load and increases bandwidth per request"
      ],
      "answerIndex": 1,
      "explanation": "**Byte-range fetches** use the `Range` header to fetch specific byte ranges in parallel and retry only the ranges that failed · Multipart upload is an upload-side technique and would require an unnecessary re-upload · Transfer Acceleration speeds up transfers through edge locations but does not split ranges for the client to retry individually (and helps little within the same Region) · Lifecycle changes the storage class and does not increase download throughput"
    },
    {
      "q": "A data platform team needs to attach key-value pairs such as `project=alpha` and `team=ml` to each object so that it can (1) filter lifecycle rules to only the objects of that project, and (2) write IAM or bucket policies that allow users to access only objects with matching tags. The values must also be changeable later without copying the object again. What should the team use?",
      "options": [
        "User-defined metadata using the `x-amz-meta-project` header at upload time, referenced in lifecycle rules and policy conditions",
        "System-defined metadata such as `Content-Type`, set to the project name and used as a condition in policies",
        "Object tags, which support up to 10 tags per object and can be changed at any time",
        "An object ACL with the grantee set to the project name, with lifecycle rules reading the ACL value to filter objects"
      ],
      "answerIndex": 2,
      "explanation": "**Object tags** (up to 10 per object) can filter lifecycle rules, support fine-grained access control through tag conditions in IAM and bucket policies, and can be changed without copying the object · User-defined metadata cannot be used as a lifecycle or policy filter, and changing metadata values requires copying the object · System metadata is managed by S3 and is not suitable for storing business data · ACLs are for granting permissions, not for storing key-value pairs for filtering"
    },
    {
      "q": "A developer writes boto3 code that uploads a file and stores a customer ID as user-defined metadata with `Metadata={'CustomerId': 'ACME-01'}`, and then reads it back with `head_object` to compare the value. The team wants to know what header is actually sent and what form the key takes when it is read back, so that the comparison code is correct. Which statement is correct?",
      "options": [
        "It is sent as a header that begins with `x-amz-tagging-`, and S3 returns the key in the same case that was sent, such as `CustomerId`",
        "It is sent as a header that begins with `x-amz-meta-`, and S3 returns the key in all uppercase, such as `CUSTOMERID`",
        "It is sent with any header name you choose, because S3 stores every header of the request as object metadata",
        "It is sent as a header that begins with `x-amz-meta-`, and S3 returns the key in lowercase, such as `customerid`"
      ],
      "answerIndex": 3,
      "explanation": "User-defined metadata must begin with **`x-amz-meta-`**, and S3 stores and returns the key in **lowercase** (the SDK adds the prefix), so comparisons should be done in lowercase · `x-amz-tagging` belongs to object tags, not metadata, and S3 does not preserve the case of the key · S3 does not convert keys to uppercase · Headers that do not use the specified prefix are not stored as user-defined metadata"
    },
    {
      "q": "A consulting company has a bucket with hundreds of millions of objects, and each file was uploaded with the user-defined metadata `x-amz-meta-customer=ACME`. The accounting team needs a list of all objects belonging to customer ACME for a monthly report and does not want to scan each file individually, which is slow and incurs high request charges. Which approach should the team use?",
      "options": [
        "Keep a metadata index in DynamoDB through S3 events and Lambda, or enable S3 Metadata and query it with Athena",
        "Call `ListObjectsV2` with the parameter `metadata-filter=customer:ACME` so that S3 filters by metadata on the service side",
        "Use S3 Select on the entire bucket with the SQL statement `WHERE customer='ACME'` to search across all objects at once",
        "Enable Storage Class Analysis and filter the report by the `x-amz-meta-customer` value to get a list of all ACME objects for the monthly report"
      ],
      "answerIndex": 0,
      "explanation": "S3 **does not support searching or filtering by user-defined metadata directly**, so an external index is needed, such as **DynamoDB** (written at upload time), or enable **S3 Metadata**, which keeps user-defined metadata and tags in a table that you can query with Athena · `ListObjectsV2` has no parameter to filter by metadata (it can filter only by prefix) · S3 Select works on the contents of a single object at a time (and is no longer open to new customers) · Storage Class Analysis analyzes access patterns and is unrelated to metadata values (note: S3 Inventory does not include user-defined metadata in its reports, so it cannot be used alone to filter by `x-amz-meta-customer`)"
    },
    {
      "q": "A team builds a document archiving system with a lifecycle rule that moves files to S3 Glacier Flexible Retrieval as soon as they reach 1 day of age. A downstream workflow waits for a signal that the transition has completed so that it can start an audit job immediately. In practice, the workflow starts several hours to a day late, and the delay is inconsistent. The team suspects a misconfiguration. Which statement correctly describes lifecycle behavior?",
      "options": [
        "Lifecycle transitions objects the moment they reach 1 day of age, so the delay must come from Glacier being slow to accept objects",
        "Lifecycle is not event-driven and runs as a batch process, so it is not time-precise and should not be used to start work that needs immediacy",
        "Lifecycle processes objects exactly when they reach 1 day from the upload time, so a delay means the rule was configured on the wrong prefix",
        "Lifecycle acts immediately only on objects with a tag that matches the rule, while other objects wait for a monthly cycle before they move"
      ],
      "answerIndex": 1,
      "explanation": "Lifecycle is **not event-driven**. AWS processes it as a batch, so actions are not immediate and can be delayed by up to a day. If you need an action right after an event, use **S3 Event Notifications** rather than lifecycle · There is no guarantee that objects move the moment the time elapses, and the delay is not a problem on the Glacier side · Inconsistent delay is behavior of lifecycle itself and not a wrong prefix, because even a correct rule runs in batch cycles · Rules can apply to a whole bucket, a prefix, or a tag, not only to tagged objects"
    },
    {
      "q": "An insurance company's application calls `PutObject` to overwrite the key `status/policy-123.json` many times in quick succession from multiple workers, in a bucket without versioning enabled. The audit system must receive an event for every write, but the team finds that at times it receives fewer events than the actual number of writes. The notification configuration is correct and the destination reports no errors. What should the team change so that **every write generates an event**?",
      "options": [
        "Change the destination to an SQS FIFO queue so that S3 sends events for every write without loss and in order",
        "Make the prefix filter more granular for each policy so that S3 splits writes into sub-events for each key",
        "Enable versioning on the bucket so that every write is a separate version and generates its own event",
        "Enable S3 Transfer Acceleration so that S3 sequences concurrent writes and sends events for every request"
      ],
      "answerIndex": 2,
      "explanation": "Concurrent writes to the same key in a bucket **without versioning** may produce only a single event, so you must **enable versioning** for every write to generate an event · SQS FIFO affects how the destination receives messages and does not change how many events S3 generates · A prefix filter reduces the set of events and does not increase their number · Transfer Acceleration relates to transfer speed, not event generation"
    }
  ]
};

export default topic;
