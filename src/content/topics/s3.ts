import type { Topic } from "../types";

const topic: Topic = {
  "slug": "s3",
  "no": "08",
  "title": "Amazon S3",
  "subtitle": "Object Storage หลักของ AWS: Buckets, Security, Versioning, Replication และ Storage Classes สำหรับสอบ DVA-C02",
  "category": "storage",
  "icon": "Box",
  "summary": "Amazon S3 (Simple Storage Service) เป็นบริการ object storage หลักของ AWS ที่ออกข้อสอบบ่อยมากใน DVA-C02 เนื้อหานี้ครอบคลุมพื้นฐาน bucket/object, ระบบความปลอดภัยด้วย Bucket Policy และ Block Public Access, Static Website Hosting, Versioning เพื่อป้องกันการลบ/เขียนทับ, Replication (CRR/SRR), และ Storage Classes ทั้ง 7 แบบพร้อม durability, availability, use case และ retrieval ที่ต้องจำให้แม่น",
  "readMin": 22,
  "sections": [
    {
      "id": "s3-overview",
      "no": "01",
      "title": "S3 Overview: Buckets และ Objects",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon S3 (Simple Storage Service)** เป็นบริการ **object storage** ที่ออกแบบให้เก็บข้อมูลได้แบบไม่จำกัด (infinitely scaling) เป็นหนึ่งใน building block หลักของ AWS ใช้ทำ backup, disaster recovery, data lake, static website, media hosting และอื่นๆ"
        },
        {
          "type": "heading",
          "text": "Buckets"
        },
        {
          "type": "bulletList",
          "items": [
            "ข้อมูลถูกเก็บใน **buckets** (เปรียบเสมือน top-level directory)",
            "ชื่อ bucket ต้อง **globally unique** (ไม่ซ้ำกับใครในทุก account ทุก region ทั่วโลก)",
            "Bucket ถูกสร้างที่ระดับ **region** (region-level) แม้ชื่อจะ global",
            "กฎการตั้งชื่อ: ไม่มีตัวพิมพ์ใหญ่, ไม่มี underscore, ยาว 3-63 ตัวอักษร, ไม่ใช่ IP, ขึ้นต้นด้วยตัวอักษรพิมพ์เล็กหรือตัวเลข"
          ]
        },
        {
          "type": "heading",
          "text": "Objects และ Keys"
        },
        {
          "type": "bulletList",
          "items": [
            "**Objects** (ไฟล์) มี **key** ซึ่งก็คือ **FULL path** เช่น s3://my-bucket/folder1/file.txt โดย key = folder1/file.txt",
            "key ประกอบด้วย **prefix** (folder1/) + **object name** (file.txt)",
            "S3 ไม่มี directory จริง เป็น flat structure เพียงแต่ UI ทำให้ดูเหมือนมี folder",
            "object value คือ content ของไฟล์ ขนาดสูงสุด **5TB (5,000GB)**",
            "ถ้าไฟล์ **> 5GB ต้องใช้ multipart upload** (single PUT รองรับได้สูงสุด 5GB)",
            "มี metadata, tags และ version id (ถ้าเปิด versioning)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ขนาด object สูงสุดคือ **5TB** แต่การ upload ครั้งเดียว (single operation) ทำได้สูงสุด **5GB** ดังนั้นไฟล์ที่ใหญ่กว่า 5GB **ต้อง** ใช้ multipart upload อย่าสับสนตัวเลขสองตัวนี้",
          "title": "กับดักข้อสอบ: 5GB vs 5TB"
        }
      ]
    },
    {
      "id": "s3-consistency",
      "no": "02",
      "title": "S3 Consistency Model",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "ปัจจุบัน S3 ให้ **strong read-after-write consistency** สำหรับ **PUT และ DELETE** ในทุก Region ทั้งการเขียน object ใหม่ การ overwrite และการลบ รวมถึง list ก็ strongly consistent",
            "ตัวอย่าง: PUT object แล้ว GET ทันที จะได้ข้อมูลล่าสุดเสมอ ไม่ต้องกังวล stale read",
            "**หมายเหตุ**: โน้ตและตำราเก่าบอกว่า overwrite/delete เป็น eventual consistency — นั่นคือโมเดลเดิม (ก่อน ธ.ค. 2020)"
          ]
        }
      ]
    },
    {
      "id": "s3-security",
      "no": "03",
      "title": "S3 Security: IAM, Bucket Policy และ Block Public Access",
      "blocks": [
        {
          "type": "paragraph",
          "text": "S3 ควบคุมการเข้าถึงได้หลายระดับ ทั้งระดับ user (IAM-based) และระดับ resource (resource-based) การเข้าใจความแตกต่างเป็นหัวใจของข้อสอบ DVA-C02"
        },
        {
          "type": "heading",
          "text": "ประเภทของ Security"
        },
        {
          "type": "bulletList",
          "items": [
            "**User-based (IAM Policies):** กำหนดว่า IAM user/role ทำ API call อะไรได้บ้าง",
            "**Resource-based (Bucket Policy):** กฎระดับ bucket เขียนเป็น JSON ใช้ทำ cross-account และ public access",
            "**Object ACL / Bucket ACL:** การควบคุมระดับ object/bucket (ปัจจุบันมักปิดใช้งาน)"
          ]
        },
        {
          "type": "paragraph",
          "text": "หลักการประเมินสิทธิ์: IAM principal เข้าถึง object ได้ ถ้า **IAM policy อนุญาต** หรือ **resource policy อนุญาต** และ **ไม่มี explicit DENY**"
        },
        {
          "type": "subCard",
          "title": "S3 Bucket Policy",
          "desc": "เป็น **resource-based JSON policy** มีองค์ประกอบหลัก: **Resource** (bucket/object ที่ใช้กับ), **Effect** (Allow/Deny), **Action** (ชุด API เช่น s3:GetObject), **Principal** (account/user ที่ใช้กับ) ใช้สำหรับ: ให้ public access, บังคับ encryption ตอน upload, และให้สิทธิ์ cross-account"
        },
        {
          "type": "code",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"PublicReadGetObject\",\n      \"Effect\": \"Allow\",\n      \"Principal\": \"*\",\n      \"Action\": \"s3:GetObject\",\n      \"Resource\": \"arn:aws:s3:::my-bucket/*\"\n    }\n  ]\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**Block Public Access** เป็นการตั้งค่าเพิ่ม (ระดับ account และ bucket) ที่ **override** ทุกนโยบาย ถูกเปิดเป็น default แม้ตั้ง Bucket Policy เป็น public แล้วแต่ถ้า Block Public Access ยังเปิดอยู่ จะเข้าถึงไม่ได้ ต้อง **ปิด Block Public Access** ก่อน ออกข้อสอบบ่อยมาก",
          "title": "กับดักข้อสอบ: Block Public Access"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "IAM Policy",
            "Bucket Policy"
          ],
          "rows": [
            [
              "ประเภท",
              "Identity-based",
              "Resource-based"
            ],
            [
              "แนบกับ",
              "user / group / role",
              "bucket"
            ],
            [
              "ระบุ Principal",
              "ไม่ระบุ (เป็นของ identity นั้น)",
              "ต้องระบุ Principal"
            ],
            [
              "Cross-account",
              "ทำได้ยุ่งยาก",
              "เหมาะที่สุด (ระบุ ARN account อื่น)"
            ],
            [
              "Public/anonymous",
              "ทำไม่ได้",
              "ทำได้ (Principal: *)"
            ]
          ]
        }
      ]
    },
    {
      "id": "static-website",
      "no": "04",
      "title": "S3 Static Website Hosting",
      "blocks": [
        {
          "type": "paragraph",
          "text": "S3 สามารถ host **static website** (HTML/CSS/JS รูปภาพ) และเข้าถึงผ่าน HTTP ได้โดยตรง โดยไม่ต้องมี server"
        },
        {
          "type": "bulletList",
          "items": [
            "เปิด feature **Static Website Hosting** และระบุ **index document** (เช่น index.html) และ error document",
            "Website endpoint จะอยู่ในรูปแบบ (ขึ้นกับ region) เช่น: bucket-name.s3-website-region.amazonaws.com หรือ bucket-name.s3-website.region.amazonaws.com",
            "ต้องตั้งค่า bucket ให้ **public read** ผ่าน Bucket Policy (s3:GetObject) มิฉะนั้นจะได้ **403 Forbidden**",
            "ต้องปิด Block Public Access ด้วย"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าเปิด static website แล้วเจอ **403 Forbidden** ให้ตรวจสอบว่าได้ตั้ง **Bucket Policy เป็น public read** และปิด Block Public Access แล้วหรือยัง นี่คือสาเหตุที่พบบ่อยที่สุดในข้อสอบ",
          "title": "Tip สอบ: 403 Forbidden"
        }
      ]
    },
    {
      "id": "versioning",
      "no": "05",
      "title": "S3 Versioning",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Versioning** ช่วยเก็บหลายเวอร์ชันของ object เดียวกันใน bucket ป้องกันการลบโดยไม่ตั้งใจและการเขียนทับ (overwrite)"
        },
        {
          "type": "bulletList",
          "items": [
            "เปิดที่ระดับ **bucket** (bucket-level setting)",
            "object เดียวกันที่อัปโหลดทับจะได้ **version id** ใหม่ ส่วนตัวเก่ายังอยู่",
            "ป้องกัน **accidental delete:** การลบจะสร้าง **delete marker** ไม่ลบจริง สามารถกู้คืนได้",
            "ไฟล์ที่มีอยู่ก่อนเปิด versioning จะมี version id เป็น **null**",
            "สามารถ **suspend** versioning ได้ โดย **version เดิมที่มีอยู่จะไม่ถูกลบ**"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "การลบแบบไม่ระบุ version (DELETE object ปกติ) จะสร้าง **delete marker** ทำให้ object ดูเหมือนหายไป แต่ version เดิมยังอยู่ การลบ delete marker จะกู้ object กลับมา ส่วนการลบถาวรต้องระบุ **version id** ที่ต้องการลบเฉพาะเจาะจง",
          "title": "หมายเหตุ: Delete Marker"
        },
        {
          "type": "code",
          "text": "# เปิด versioning\naws s3api put-bucket-versioning \\\n  --bucket my-bucket \\\n  --versioning-configuration Status=Enabled\n\n# แสดงทุก version ของ object\naws s3api list-object-versions --bucket my-bucket\n\n# ลบถาวรเฉพาะ version (permanent delete)\naws s3api delete-object \\\n  --bucket my-bucket --key file.txt \\\n  --version-id <VERSION_ID>",
          "lang": "bash"
        }
      ]
    },
    {
      "id": "replication",
      "no": "06",
      "title": "S3 Replication: CRR และ SRR",
      "blocks": [
        {
          "type": "paragraph",
          "text": "S3 Replication คัดลอก object ระหว่าง bucket โดยอัตโนมัติแบบ **asynchronous** มีสองแบบตาม region"
        },
        {
          "type": "subCard",
          "title": "CRR (Cross-Region Replication)",
          "desc": "Replicate ข้าม **region** เหมาะกับ: ลด **latency** ให้ผู้ใช้ในภูมิภาคอื่น, **compliance** ข้อกำหนดต้องเก็บข้ามภูมิภาค, **disaster recovery**, และ replication ข้าม account"
        },
        {
          "type": "subCard",
          "title": "SRR (Same-Region Replication)",
          "desc": "Replicate ภายใน **region เดียวกัน** เหมาะกับ: รวม log จากหลาย bucket (log aggregation), sync ระหว่าง production และ test account, และ live replication ระหว่าง account"
        },
        {
          "type": "heading",
          "text": "ข้อกำหนดและพฤติกรรมสำคัญ"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องเปิด **Versioning ทั้ง source และ destination bucket**",
            "ต้องให้สิทธิ์ **IAM permissions** แก่ S3 ในการ replicate (proper IAM role)",
            "Replication เป็นแบบ **asynchronous**",
            "หลังเปิด replication จะ replicate เฉพาะ **object ใหม่** ที่เขียนเข้ามา (object เก่าต้องใช้ S3 Batch Replication เพื่อ replicate ย้อนหลัง)",
            "**ไม่มี chaining:** ถ้า bucket1 -> bucket2 และ bucket2 -> bucket3 object จาก bucket1 จะ **ไม่ถูก replicate ต่อ** ไป bucket3"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "การ replicate **delete marker เป็น optional** (เปิด Delete marker replication เอง) ส่วนการลบแบบระบุ version id (permanent delete) จะ **ไม่ถูก replicate** เพื่อป้องกันการลบข้อมูลพร้อมกันทั้งสองฝั่ง",
          "title": "หมายเหตุ: Delete Markers"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ข้อสอบชอบหลอกว่าเปิด versioning แค่ source ก็พอ — **ผิด** ต้องเปิด versioning **ทั้ง source และ destination** มิฉะนั้น replication ตั้งค่าไม่ได้",
          "title": "กับดักข้อสอบ: Versioning ทั้งสองฝั่ง"
        }
      ]
    },
    {
      "id": "storage-classes",
      "no": "07",
      "title": "S3 Storage Classes ทั้งหมด",
      "blocks": [
        {
          "type": "paragraph",
          "text": "S3 มี storage class หลายแบบเพื่อ balance ระหว่างราคาและการเข้าถึง ทุก class มี **durability เท่ากันที่ 99.999999999% (11 nines)** ต่างกันที่ availability, ราคา, minimum duration และ retrieval time"
        },
        {
          "type": "subCard",
          "title": "S3 Standard - General Purpose",
          "desc": "Availability **99.99%** เข้าถึงบ่อย latency ต่ำ throughput สูง ไม่มี retrieval fee เหมาะกับ big data analytics, mobile/gaming, content distribution"
        },
        {
          "type": "subCard",
          "title": "S3 Standard-IA (Infrequent Access)",
          "desc": "Availability **99.9%** เข้าถึงไม่บ่อยแต่ต้องเร็วเมื่อต้องการ ราคา storage ถูกกว่า Standard แต่มี retrieval fee, minimum **30 วัน** เหมาะกับ disaster recovery, backups"
        },
        {
          "type": "subCard",
          "title": "S3 One Zone-IA",
          "desc": "Availability **99.5%** เก็บใน **AZ เดียว** ถ้า AZ พังข้อมูลหาย ราคาถูกกว่า Standard-IA, minimum **30 วัน** เหมาะกับ secondary backup หรือข้อมูลที่ **สร้างใหม่ได้** (re-creatable เช่น thumbnail)"
        },
        {
          "type": "subCard",
          "title": "S3 Glacier Instant Retrieval",
          "desc": "Archive ราคาถูก แต่เข้าถึงแบบ **millisecond** ทันที เหมาะข้อมูลที่เข้าถึงราว **ไตรมาสละครั้ง**, minimum storage **90 วัน**"
        },
        {
          "type": "subCard",
          "title": "S3 Glacier Flexible Retrieval",
          "desc": "(เดิมชื่อ S3 Glacier) Archive ต้อง **restore** ก่อนใช้ มี 3 ระดับ: **Expedited (1-5 นาที), Standard (3-5 ชม.), Bulk (5-12 ชม. ฟรี)**, minimum **90 วัน**"
        },
        {
          "type": "subCard",
          "title": "S3 Glacier Deep Archive",
          "desc": "ราคา **ถูกที่สุด** สำหรับ long-term archive, retrieval: **Standard 12 ชม., Bulk 48 ชม.**, minimum storage **180 วัน** เหมาะกับ compliance archive ที่แทบไม่เข้าถึง"
        },
        {
          "type": "subCard",
          "title": "S3 Intelligent-Tiering",
          "desc": "ย้าย object ระหว่าง tier **อัตโนมัติ** ตาม usage pattern มีค่า **monitoring fee เล็กน้อยต่อ object** แต่ **ไม่มี retrieval fee** เหมาะเมื่อ **access pattern ไม่แน่นอน** ไม่ต้องบริหาร lifecycle เอง"
        },
        {
          "type": "comparison",
          "headers": [
            "Storage Class",
            "Availability",
            "Min Duration",
            "Retrieval"
          ],
          "rows": [
            [
              "Standard",
              "99.99%",
              "-",
              "ทันที (ms)"
            ],
            [
              "Standard-IA",
              "99.9%",
              "30 วัน",
              "ทันที (ms)"
            ],
            [
              "One Zone-IA",
              "99.5%",
              "30 วัน",
              "ทันที (ms)"
            ],
            [
              "Glacier Instant Retrieval",
              "99.9%",
              "90 วัน",
              "ทันที (ms)"
            ],
            [
              "Glacier Flexible",
              "99.99%",
              "90 วัน",
              "1 นาที - 12 ชม."
            ],
            [
              "Glacier Deep Archive",
              "99.99%",
              "180 วัน",
              "12 - 48 ชม."
            ],
            [
              "Intelligent-Tiering",
              "99.9%",
              "-",
              "auto / ขึ้นกับ tier"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ข้อสอบมักให้ scenario แล้วถามว่าควรใช้ class ไหน จับคีย์เวิร์ด: **ถูกที่สุด + archive นานๆ = Deep Archive**, **archive แต่ต้องเร็ว = Glacier Instant Retrieval**, **access pattern ไม่แน่นอน = Intelligent-Tiering**, **re-creatable / ยอม AZ เดียว = One Zone-IA**",
          "title": "Tip สอบ: เลือก Storage Class"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ชื่อ bucket ใน S3 มีข้อจำกัดเรื่องความ unique ระดับใด?",
      "options": [
        "Globally unique ทั่วทุก account และทุก region",
        "Unique เฉพาะภายใน AWS account",
        "Unique เฉพาะภายใน region",
        "Unique เฉพาะภายใน availability zone"
      ],
      "answerIndex": 0,
      "explanation": "ชื่อ bucket ต้อง **globally unique** ทั่วทั้งระบบ S3 ของทุก account และทุก region แม้ว่าตัว bucket จะถูกสร้างในระดับ region ก็ตาม จึงจะมีชื่อซ้ำกันไม่ได้เลย"
    },
    {
      "q": "object ใน S3 มีขนาดสูงสุดเท่าใด และเมื่อใดที่ต้องใช้ multipart upload?",
      "options": [
        "สูงสุด 5GB ต้อง multipart ถ้า >100MB",
        "สูงสุด 5TB ต้อง multipart ถ้า >100MB",
        "สูงสุด 5TB ต้อง multipart ถ้า >5GB",
        "สูงสุด 1TB ต้อง multipart ถ้า >5GB"
      ],
      "answerIndex": 2,
      "explanation": "object สูงสุด **5TB** ต่อ object การ upload แบบครั้งเดียวรองรับสูงสุด 5GB ดังนั้นถ้าไฟล์ **>5GB ต้องใช้ multipart upload** (AWS แนะนำให้ใช้ multipart เมื่อไฟล์ >100MB เพื่อประสิทธิภาพ แต่ \"ต้องใช้\" จริงๆ คือเมื่อ >5GB)"
    },
    {
      "q": "ทีมต้องการให้ object ทั้งหมดใน bucket อ่านได้แบบ public สำหรับเว็บไซต์ วิธีที่เหมาะสมที่สุดคืออะไร?",
      "options": [
        "ใช้ Bucket Policy อนุญาต s3:GetObject กับ Principal เป็น *",
        "สร้าง IAM policy แนบกับ anonymous user",
        "เปิด Versioning",
        "แนบ IAM role ให้กับ bucket"
      ],
      "answerIndex": 0,
      "explanation": "การทำ public access ใช้ **Bucket Policy** ซึ่งเป็น resource-based policy โดยตั้ง **Principal: \"*\"** และ Action **s3:GetObject** บน Resource ของ bucket ส่วน IAM policy ใช้กับ identity ไม่สามารถผูกกับ anonymous user ได้ และต้องปิด Block Public Access ด้วย"
    },
    {
      "q": "แม้ตั้ง Bucket Policy เป็น public แล้ว แต่ object ยังเข้าไม่ได้ สาเหตุที่เป็นไปได้มากที่สุดคือ?",
      "options": [
        "bucket ไม่ได้เปิด versioning",
        "object อยู่ใน Glacier",
        "ชื่อ bucket ไม่ globally unique",
        "Block Public Access ยังเปิดอยู่"
      ],
      "answerIndex": 3,
      "explanation": "**Block Public Access** เป็นการตั้งค่าระดับ account/bucket ที่ override นโยบายอื่น ถ้ายังเปิดอยู่ จะบล็อกการเข้าถึง public ทั้งหมดแม้ Bucket Policy จะอนุญาต ต้อง **ปิด Block Public Access** ก่อน"
    },
    {
      "q": "เมื่อเปิด Versioning บน bucket แล้วทำการลบ object ด้วยคำสั่ง delete ปกติ จะเกิดอะไรขึ้น?",
      "options": [
        "object ถูกลบถาวรทันที",
        "version ทั้งหมดถูกลบ",
        "S3 สร้าง delete marker และ object ยังกู้คืนได้",
        "ระบบปฏิเสธคำสั่งลบ"
      ],
      "answerIndex": 2,
      "explanation": "เมื่อเปิด Versioning การลบแบบไม่ระบุ version id จะสร้าง **delete marker** ทับ object ทำให้ดูเหมือนถูกลบ แต่ version เดิมยังคงอยู่และ **กู้คืนได้** โดยลบ delete marker ออก การลบถาวรต้องระบุ version id"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับการ suspend versioning?",
      "options": [
        "version เดิมที่มีอยู่ก่อนหน้าจะถูกลบทิ้ง",
        "version เดิมยังคงอยู่ ไม่ถูกลบ",
        "ไม่สามารถ suspend ได้เมื่อเปิดแล้ว",
        "bucket จะถูกแปลงกลับเป็นไม่มี version id"
      ],
      "answerIndex": 1,
      "explanation": "การ **suspend versioning** จะหยุดสร้าง version ใหม่ แต่ **version เดิมที่มีอยู่ก่อนหน้ายังคงอยู่ไม่ถูกลบ** เพียงแต่ object ที่อัปโหลดหลังจากนั้นจะไม่ถูก version (ใช้ version id เป็น null)"
    },
    {
      "q": "ข้อกำหนดสำคัญสำหรับการตั้งค่า S3 Replication (CRR/SRR) คืออะไร?",
      "options": [
        "ต้องเปิด Versioning ทั้ง bucket ต้นทางและปลายทาง",
        "ต้องเปิด Versioning เฉพาะ bucket ต้นทาง",
        "ต้องอยู่ region เดียวกันเท่านั้น",
        "ต้องใช้ storage class เดียวกัน"
      ],
      "answerIndex": 0,
      "explanation": "S3 Replication ทั้ง **CRR (cross-region)** และ **SRR (same-region)** ต้องเปิด **Versioning ทั้งสองฝั่ง** (source และ destination) และต้องให้สิทธิ์ IAM แก่ S3 ในการ replicate การ replicate เป็นแบบ **asynchronous**"
    },
    {
      "q": "S3 Replication ทำงานแบบ chain ได้หรือไม่ (bucket1 -> bucket2 -> bucket3)?",
      "options": [
        "ไม่ได้ ไม่มีการ chaining",
        "ได้ ทุก object จะถูก replicate ต่อเนื่อง",
        "ได้ เฉพาะเมื่อใช้ CRR",
        "ได้ เฉพาะเมื่อเปิด delete marker replication"
      ],
      "answerIndex": 0,
      "explanation": "S3 Replication **ไม่มี chaining** กล่าวคือถ้า bucket1 replicate ไป bucket2 และ bucket2 replicate ไป bucket3 object ที่ replicate มาจาก bucket1 จะ **ไม่ถูก replicate ต่อ** ไป bucket3 (replicate เฉพาะ object ที่เขียนลง bucket2 โดยตรง)"
    },
    {
      "q": "Storage class ใดมี availability ต่ำที่สุดและเหมาะกับข้อมูลที่สร้างใหม่ได้ (re-creatable)?",
      "options": [
        "S3 One Zone-IA",
        "S3 Standard",
        "S3 Standard-IA",
        "S3 Glacier Deep Archive"
      ],
      "answerIndex": 0,
      "explanation": "**S3 One Zone-IA** เก็บข้อมูลใน AZ เดียว มี availability 99.5% (ต่ำกว่า Standard-IA ที่ 99.9%) ถ้า AZ พังข้อมูลหาย จึงเหมาะกับข้อมูลที่ **สร้างใหม่ได้** เช่น secondary backup หรือ thumbnail"
    },
    {
      "q": "object durability ของ S3 ทุก storage class คือเท่าใด?",
      "options": [
        "99.999999999% (11 nines)",
        "99.9% (3 nines)",
        "99.99% (4 nines)",
        "100%"
      ],
      "answerIndex": 0,
      "explanation": "S3 ออกแบบให้มี **durability 99.999999999% (11 nines)** เท่ากันในทุก storage class หมายความว่าหากเก็บ 10 ล้าน object อาจสูญเสียเฉลี่ย 1 object ทุก 10,000 ปี (durability ต่างจาก availability)"
    },
    {
      "q": "ลูกค้าต้องการเก็บ archive ที่เข้าถึงน้อยมากและต้องการต้นทุนต่ำที่สุด ยอมรับเวลา retrieval หลายชั่วโมงได้ ควรใช้ storage class ใด?",
      "options": [
        "S3 Standard-IA",
        "S3 Glacier Instant Retrieval",
        "S3 Glacier Deep Archive",
        "S3 Intelligent-Tiering"
      ],
      "answerIndex": 2,
      "explanation": "**S3 Glacier Deep Archive** มีต้นทุนเก็บข้อมูลต่ำที่สุด เหมาะกับ archive ระยะยาว (เก็บขั้นต่ำ 180 วัน) retrieval ใช้เวลาเป็นชั่วโมง (Standard 12 ชม., Bulk 48 ชม.) เหมาะกับข้อมูลที่แทบไม่ถูกเข้าถึง"
    },
    {
      "q": "Glacier class ใดให้ retrieval แบบ millisecond ทันที เหมาะกับข้อมูล archive ที่ต้องเข้าถึงเป็นบางครั้งแบบเร็ว?",
      "options": [
        "S3 Glacier Flexible Retrieval",
        "S3 Glacier Deep Archive",
        "S3 Glacier Instant Retrieval",
        "S3 One Zone-IA"
      ],
      "answerIndex": 2,
      "explanation": "**S3 Glacier Instant Retrieval** ให้การเข้าถึงแบบ **millisecond** เหมือน Standard แต่ราคาเก็บถูกกว่า เหมาะกับข้อมูลที่เข้าถึงไตรมาสละครั้ง เก็บขั้นต่ำ 90 วัน ส่วน Flexible และ Deep Archive ต้อง restore ใช้เวลานาน"
    },
    {
      "q": "S3 Intelligent-Tiering เหมาะกับสถานการณ์ใดมากที่สุด?",
      "options": [
        "ข้อมูลที่ access pattern เปลี่ยนแปลง/ไม่แน่นอนและต้องการ auto-optimize",
        "ข้อมูลที่รู้ pattern การเข้าถึงแน่นอน",
        "ข้อมูลที่ต้องการ retrieval ฟรีตลอด",
        "ข้อมูล archive ระยะยาวอย่างเดียว"
      ],
      "answerIndex": 0,
      "explanation": "**S3 Intelligent-Tiering** ย้าย object ระหว่าง tier โดยอัตโนมัติตาม usage pattern โดยคิดค่า monitoring เล็กน้อยต่อ object และ **ไม่มีค่า retrieval** เหมาะเมื่อ **access pattern ไม่แน่นอน** ไม่ต้องบริหารจัดการ lifecycle เอง"
    },
    {
      "q": "การให้สิทธิ์ข้าม account (cross-account access) ให้ account อื่นอ่าน object ใน bucket ทำได้โดยวิธีใด?",
      "options": [
        "IAM policy ของ account ปลายทางเท่านั้น",
        "เปิด versioning ทั้งสอง account",
        "ตั้ง Block Public Access เป็น on",
        "Bucket Policy ที่ระบุ Principal เป็น ARN ของ account อื่น"
      ],
      "answerIndex": 3,
      "explanation": "การทำ **cross-account access** ใช้ **Bucket Policy** (resource-based) โดยระบุ **Principal** เป็น ARN ของ account หรือ role อีกฝั่ง bucket policy เป็นเครื่องมือหลักสำหรับ cross-account เพราะสามารถระบุ principal จากภายนอกได้"
    },
    {
      "q": "สำหรับ S3 Static Website Hosting URL ของเว็บไซต์จะอยู่ในรูปแบบใดและต้องการอะไร?",
      "options": [
        "ต้องเปิด versioning และตั้งค่า private",
        "ต้องใช้ Glacier เป็น storage class",
        "endpoint รูปแบบ website และต้องตั้ง bucket เป็น public read",
        "ต้องเปิด replication ไป region อื่น"
      ],
      "answerIndex": 2,
      "explanation": "S3 Static Website Hosting ให้ **website endpoint** เฉพาะ และต้องตั้ง **bucket policy เป็น public read** (s3:GetObject) พร้อมปิด Block Public Access มิฉะนั้นจะได้ **403 Forbidden** ต้องระบุ index document ด้วย"
    },
    {
      "q": "การ replicate delete marker ใน S3 Replication มีลักษณะอย่างไร?",
      "options": [
        "บังคับ replicate เสมอ",
        "ไม่สามารถ replicate ได้เลย",
        "replicate เฉพาะ CRR",
        "เป็น optional ต้องเปิดใช้เอง"
      ],
      "answerIndex": 3,
      "explanation": "การ replicate **delete marker เป็น optional** (Delete marker replication) ต้องเปิดใช้เอง ส่วนการลบที่ระบุ version id เจาะจง (permanent delete) จะ **ไม่ถูก replicate** เพื่อความปลอดภัยของข้อมูล"
    },
    {
      "q": "object ที่เก็บใน Standard-IA และ One Zone-IA มีข้อกำหนดเรื่องระยะเวลาเก็บขั้นต่ำ (minimum storage duration) อย่างไร?",
      "options": [
        "ไม่มีขั้นต่ำ",
        "90 วัน",
        "30 วัน",
        "180 วัน"
      ],
      "answerIndex": 2,
      "explanation": "**Standard-IA และ One Zone-IA** มี minimum storage duration **30 วัน** (ส่วน Glacier Instant Retrieval 90 วัน, Flexible 90 วัน, Deep Archive 180 วัน) หากลบก่อนกำหนดจะถูกคิดค่าใช้จ่ายตามเวลาขั้นต่ำ"
    },
    {
      "q": "object key ใน S3 หมายถึงอะไร?",
      "options": [
        "รหัสเข้ารหัสของ object",
        "version id ของ object",
        "FULL path ของ object (prefix + object name)",
        "ชื่อ region ที่เก็บ"
      ],
      "answerIndex": 2,
      "explanation": "**object key** คือ **full path** ของ object เช่น folder1/folder2/file.txt โดย S3 ไม่มี directory จริงแต่ใช้ key เป็น flat structure key ประกอบด้วย prefix + object name"
    },
    {
      "q": "กรณีใช้ทั้ง IAM policy และ Bucket Policy การประเมินสิทธิ์เป็นอย่างไร (ภายใน account เดียว)?",
      "options": [
        "ต้องอนุญาตทั้งสองนโยบายพร้อมกัน",
        "Bucket Policy เท่านั้นที่มีผล",
        "IAM policy เท่านั้นที่มีผล",
        "union ของสิทธิ์ และ explicit DENY ใดๆ จะ override ทั้งหมด"
      ],
      "answerIndex": 3,
      "explanation": "ภายใน account เดียว สิทธิ์ที่ได้คือ **union** ของ IAM และ Bucket Policy คือ allow จากตัวใดตัวหนึ่งก็พอ แต่ถ้ามี **explicit DENY** ที่ใดที่หนึ่งจะ override การ allow ทั้งหมดเสมอ"
    },
    {
      "q": "ต้องการ replicate ข้อมูลไปยัง bucket ในภูมิภาคอื่นเพื่อลด latency ให้ผู้ใช้ปลายทางและ compliance ควรใช้ feature ใด?",
      "options": [
        "SRR (Same-Region Replication)",
        "Versioning suspend",
        "S3 Transfer Acceleration",
        "CRR (Cross-Region Replication)"
      ],
      "answerIndex": 3,
      "explanation": "**CRR (Cross-Region Replication)** ใช้ replicate ข้าม region เหมาะกับลด latency ให้ผู้ใช้ในภูมิภาคอื่น, compliance, และ disaster recovery ส่วน SRR ใช้ภายใน region เดียวกัน (เช่น log aggregation, prod/test)"
    },
    {
      "q": "ข้อใดอธิบายความสอดคล้องของข้อมูล (consistency) ของ S3 ในปัจจุบันได้ถูกต้อง?",
      "options": [
        "eventual consistency สำหรับ PUT ที่ overwrite และ DELETE",
        "strong read-after-write สำหรับ PUT และ DELETE ในทุก Region",
        "strong consistency เฉพาะ object ใหม่",
        "strongly consistent เฉพาะเมื่อเปิด versioning"
      ],
      "answerIndex": 1,
      "explanation": "S3 ให้ **strong read-after-write consistency** สำหรับทั้ง PUT และ DELETE (รวม overwrite) ในทุก Region โดยไม่ต้องตั้งค่าอะไร"
    }
  ],
  "midQuestions": [
    {
      "q": "บริษัทกำลังสร้าง bucket สำหรับเก็บ log ของแอปและทีมพยายามตั้งชื่อ `Company_Logs_2026` แต่สร้างไม่สำเร็จ สาเหตุที่ตรงกับกฎการตั้งชื่อ bucket ของ S3 มากที่สุดคืออะไร?",
      "options": [
        "ชื่อมีตัวพิมพ์ใหญ่และ underscore ซึ่งไม่อนุญาต",
        "ชื่อ bucket ต้องไม่ซ้ำกันภายใน account เดียวกันเท่านั้น",
        "ชื่อ bucket ต้องมีจุด (.) อย่างน้อยหนึ่งตัวจึงจะใช้ DNS ได้",
        "ชื่อ bucket ต้องขึ้นต้นด้วยรหัส Region ที่สร้างเสมอ"
      ],
      "answerIndex": 0,
      "explanation": "ชื่อ bucket ต้องเป็นตัวพิมพ์เล็ก/ตัวเลข/ขีดกลาง (ไม่มี underscore) ยาว 3-63 ตัวอักษร และ **globally unique** · ชื่อซ้ำเฉพาะใน account ไม่ใช่เงื่อนไขที่ถูก (ต้องไม่ซ้ำกับ bucket ของคนอื่นด้วย) · ไม่มีกฎให้ต้องมีจุด (จุดใช้ได้แต่มีข้อควรระวังกับ HTTPS) · ไม่มีกฎให้ขึ้นต้นด้วยรหัส Region"
    },
    {
      "q": "ทีมต้อง upload ไฟล์ backup ขนาด 8 GB ไปยัง S3 ด้วย SDK แบบ single PUT request แต่ล้มเหลวทุกครั้ง ทั้งที่ขนาด object สูงสุดที่ S3 รองรับคือ 5 TB ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม timeout ของ SDK เพราะ single PUT รองรับ object ได้ถึง 5 TB",
        "ใช้ multipart upload เพราะ single PUT รองรับได้สูงสุด 5 GB",
        "เปิด Transfer Acceleration ที่ bucket เพื่อยกเพดาน single PUT ขึ้นเป็น 5 TB",
        "ส่ง single PUT แบบแบ่งช่วงด้วย Range header หลายคำขอเข้า key เดียวกัน"
      ],
      "answerIndex": 1,
      "explanation": "object ใหญ่สุดคือ **5 TB** แต่ **single PUT ได้สูงสุด 5 GB** ไฟล์ที่ใหญ่กว่านั้น **ต้องใช้ multipart upload** · timeout ไม่แก้ข้อจำกัดขนาด · Transfer Acceleration เร่งความเร็วแต่ไม่เปลี่ยนเพดานของ single PUT · PutObject ไม่รองรับการแบ่งช่วงด้วย Range header (Range ใช้กับการ GET)"
    },
    {
      "q": "ผู้ใช้ PUT object ทับ key เดิมแล้ว GET ทันทีจากอีกเครื่องหนึ่ง ทีมกังวลว่าอาจได้ข้อมูลเก่าตามตำราเก่าที่บอกว่า overwrite เป็น eventual consistency ปัจจุบัน S3 ทำงานอย่างไร?",
      "options": [
        "PUT object ใหม่เป็น strong แต่ overwrite และ DELETE ยังเป็น eventual consistency",
        "ทุกการเขียนเป็น eventual consistency ในทุก Region ตามโมเดลเดิมของ S3",
        "ให้ strong read-after-write consistency สำหรับ PUT และ DELETE ทุก Region",
        "ต้องเปิด versioning ก่อนจึงจะได้ strong consistency ของการอ่านหลังเขียน"
      ],
      "answerIndex": 2,
      "explanation": "S3 ให้ **strong read-after-write consistency** สำหรับ PUT และ DELETE (รวม overwrite และ list) ในทุก Region ตั้งแต่ ธ.ค. 2020 · โมเดลเดิมที่ overwrite/delete เป็น eventual consistency เป็นข้อมูลเก่า · ไม่ได้เป็น eventual ทุกการเขียน · ไม่ต้องเปิด versioning เพื่อให้ได้ strong consistency"
    },
    {
      "q": "บริษัทต้องให้ account อื่นของพันธมิตรอ่าน object ใน bucket ได้ โดยไม่ต้องสร้าง IAM user หรือ IAM role ใน account ของเรา และต้องระบุ Principal ของ account นั้นฝั่ง bucket ควรใช้กลไกใด?",
      "options": [
        "IAM policy แบบ identity-based ใน account ของพันธมิตรเพียงอย่างเดียว",
        "Object ACL แบบ public-read ที่ตั้งกับ object ที่ต้องการแชร์",
        "IAM Access Analyzer ที่สร้างสิทธิ์ให้ account ของพันธมิตรโดยอัตโนมัติ",
        "Bucket policy ที่ระบุ Principal เป็น account ของพันธมิตร"
      ],
      "answerIndex": 3,
      "explanation": "**Bucket policy** เป็น resource-based ระบุ Principal ได้ จึงเหมาะกับ cross-account · cross-account ต้องมีการอนุญาตทางฝั่ง resource ด้วย IAM policy ฝั่งพันธมิตรเพียงอย่างเดียวไม่พอ · Object ACL แบบ public-read เปิดให้ทุกคนเกินความจำเป็น (และ ACL มักถูกปิดใช้งาน) · IAM Access Analyzer วิเคราะห์/ตรวจสอบสิทธิ์ ไม่ได้ให้สิทธิ์"
    },
    {
      "q": "ทีมตั้ง bucket policy ให้ `Principal: *` อ่าน `s3:GetObject` แล้ว แต่ผู้ใช้อินเทอร์เน็ตยังได้ 403 Forbidden ทั้งที่ policy ถูกต้อง ทีมควรตรวจสิ่งใดต่อไป?",
      "options": [
        "ปิดหรือปรับ Block Public Access ของ bucket และ account",
        "เปิด static website hosting ที่ bucket เพื่อให้ public policy มีผล",
        "ตั้ง Object Ownership เป็น Bucket owner enforced ให้ object ทุกตัว",
        "เพิ่ม ACL แบบ public-read ให้ object ทีละตัวที่ต้องการเปิด"
      ],
      "answerIndex": 0,
      "explanation": "**Block Public Access** override นโยบายอื่น และเปิดเป็น default จึงต้องปิด/ปรับก่อน public policy ถึงจะมีผล · static website hosting ไม่ได้ข้าม Block Public Access · Object Ownership ควบคุมความเป็นเจ้าของ object/ACL ไม่ใช่การเปิด public · ACL แบบ public-read ก็ถูก Block Public Access บล็อกเช่นกัน"
    },
    {
      "q": "ทีมเปิด static website hosting บน S3 พร้อมระบุ index document แล้ว แต่เปิดเว็บแล้วได้ 403 Forbidden ทั้งที่ไฟล์ index.html อยู่ใน bucket จริง สาเหตุที่พบบ่อยที่สุดคืออะไร?",
      "options": [
        "ยังไม่ได้ตั้ง error document จึงเปิดเว็บไม่ได้",
        "ยังไม่ได้ตั้ง public read policy และ Block Public Access ยังเปิดอยู่",
        "ยังไม่ได้ตั้ง CORS configuration ให้ bucket",
        "ผู้ใช้ต้องเรียกผ่าน HTTPS เพราะ website endpoint รับเฉพาะ HTTPS"
      ],
      "answerIndex": 1,
      "explanation": "static website ต้องให้ **public read ผ่าน bucket policy** (s3:GetObject) และ **ปิด Block Public Access** ไม่เช่นนั้นจะได้ **403** · error document เป็นตัวเลือกเสริม ไม่ได้บังคับ · CORS เกี่ยวกับการเรียกข้ามโดเมนจาก browser ไม่ใช่สิทธิ์อ่านไฟล์ · website endpoint รองรับเฉพาะ HTTP ไม่ใช่ HTTPS"
    },
    {
      "q": "ผู้ใช้เผลอลบไฟล์ report.pdf ใน bucket ที่เปิด versioning ไว้ และต้องการกู้ไฟล์ให้กลับมาเป็นเวอร์ชันปัจจุบัน **โดยไม่สร้าง version ใหม่** ควรทำอย่างไร?",
      "options": [
        "เรียก RestoreObject เพื่อเรียกคืน version ก่อนหน้า",
        "ส่ง DELETE ซ้ำโดยไม่ระบุ version id ที่ key เดิม",
        "ลบ delete marker ของ object นั้น",
        "suspend versioning แล้ว PUT ไฟล์เดิมกลับเข้าไปที่ key เดิม"
      ],
      "answerIndex": 2,
      "explanation": "การ DELETE โดยไม่ระบุ version จะสร้าง **delete marker** (version เดิมยังอยู่) การ **ลบ delete marker** (ระบุ version id ของมัน) ทำให้ object กลับมาโดยไม่สร้าง version ใหม่ · RestoreObject ใช้กับ object ใน Glacier ไม่ใช่การกู้จาก delete marker · DELETE ซ้ำจะสร้าง delete marker เพิ่ม · suspend แล้ว PUT สร้าง version ใหม่ (null version) ไม่ใช่การกู้ของเดิม"
    },
    {
      "q": "ทีมต้องลบ **ถาวร** เฉพาะ version หนึ่งของ object ที่มี sensitive data ใน bucket ที่เปิด versioning การเรียก DELETE ธรรมดาแล้วข้อมูลยังอยู่ในระบบ จะต้องทำอย่างไร?",
      "options": [
        "DELETE object โดยไม่ระบุ version id อีกครั้ง",
        "suspend versioning ของ bucket แล้วค่อย DELETE object",
        "ตั้ง lifecycle ย้าย version นั้นไป Glacier Deep Archive",
        "DELETE object โดยระบุ version id ของ version นั้น"
      ],
      "answerIndex": 3,
      "explanation": "การลบถาวรต้อง **DELETE โดยระบุ version id** ของ version ที่ต้องการ (ต้องมีสิทธิ์ `s3:DeleteObjectVersion`) · DELETE โดยไม่ระบุ version id แค่สร้าง **delete marker** ข้อมูล version เดิมยังอยู่ · **suspend versioning ไม่ลบ version เดิม** · lifecycle ย้ายไป Deep Archive ยังเก็บข้อมูลไว้ ไม่ใช่การลบ"
    },
    {
      "q": "ทีมตั้ง Cross-Region Replication จาก bucket ใน us-east-1 ไป eu-west-1 แต่ตั้งค่าไม่สำเร็จ ทั้งที่ IAM role ถูกต้องแล้ว และเปิด versioning ที่ destination ไว้แล้ว สิ่งที่น่าจะขาดคืออะไร?",
      "options": [
        "ยังไม่ได้เปิด versioning ที่ source bucket",
        "ต้องเปิด SSE-KMS ที่ destination bucket",
        "ต้องเปิด Object Lock ที่ทั้งสอง bucket",
        "ต้องปิด Block Public Access ของ destination bucket"
      ],
      "answerIndex": 0,
      "explanation": "replication ต้อง **เปิด versioning ทั้ง source และ destination** (เปิดแค่ destination ไม่พอ) · SSE-KMS ที่ destination ไม่ใช่ข้อกำหนดของ replication · Object Lock ไม่ใช่ข้อกำหนด · Block Public Access ไม่เกี่ยวกับการ replicate"
    },
    {
      "q": "เปิด replication ไปแล้ว แต่ใน source bucket มี object เก่า 2 TB ที่ upload ก่อนตั้งค่า ทีมต้องการให้ object เก่าไปปรากฏที่ destination ด้วย ควรทำอย่างไร?",
      "options": [
        "รอให้ replication ทยอย sync object เก่าเองอัตโนมัติ",
        "ใช้ S3 Batch Replication กับ object ที่มีอยู่เดิม",
        "ปิดแล้วเปิด replication rule ใหม่เพื่อให้ทำย้อนหลัง",
        "เปิด S3 Replication Time Control (RTC) เพื่อ replicate object เดิมด้วย"
      ],
      "answerIndex": 1,
      "explanation": "หลังเปิด replication จะ replicate เฉพาะ **object ใหม่** ส่วน object เดิมต้องใช้ **S3 Batch Replication** · replication ไม่ sync ของเก่าให้เอง · การเปิดปิดใหม่ไม่ย้อนหลัง · RTC เป็นการรับประกันเวลา replicate ของ object ใหม่ ไม่ได้ครอบคลุม object เดิม"
    },
    {
      "q": "ทีมตั้ง replication bucket1 → bucket2 และ bucket2 → bucket3 แล้วเขียน object ใหม่ลง bucket1 แต่ไม่พบ object นั้นใน bucket3 ทีมควรเข้าใจอย่างไร?",
      "options": [
        "รอสักครู่ เพราะ bucket2 จะส่งต่อ object ไป bucket3 ให้ตามลำดับ",
        "เปิด replica modification sync ที่ bucket2 เพื่อให้ส่งต่อ",
        "ตั้ง replication จาก bucket1 ไป bucket3 โดยตรง เพราะไม่มี chaining",
        "เปลี่ยน bucket2 → bucket3 เป็น SRR เพราะ SRR ส่งต่อ object ได้"
      ],
      "answerIndex": 2,
      "explanation": "S3 replication **ไม่มี chaining** object ที่มาจาก replication จะไม่ถูก replicate ต่อ จึงต้องตั้ง **bucket1 → bucket3 โดยตรง** · การรอไม่ช่วย เพราะ bucket2 ไม่ส่งต่อ object ที่ replicate มา · replica modification sync ซิงก์การแก้ metadata กลับไปที่ source ไม่ใช่การส่งต่อ · SRR ก็ไม่ chain เช่นเดียวกับ CRR"
    },
    {
      "q": "ทีม ops ต้องการรวม log จากหลาย bucket ใน Region เดียวกันมาไว้ที่ bucket กลาง โดยอัตโนมัติและไม่ต้องข้าม Region ควรใช้อะไร?",
      "options": [
        "S3 Cross-Region Replication (CRR)",
        "S3 Transfer Acceleration",
        "S3 Intelligent-Tiering",
        "S3 Same-Region Replication (SRR)"
      ],
      "answerIndex": 3,
      "explanation": "**SRR** replicate ภายใน Region เดียวกัน เหมาะกับ log aggregation และ sync ระหว่าง prod/test account · CRR ใช้ข้าม Region (latency, compliance, DR) ซึ่งเกินความต้องการ · Transfer Acceleration เร่งการส่งข้อมูลไป bucket ไม่ได้รวม bucket · Intelligent-Tiering ย้าย tier ภายใน bucket ไม่ได้ copy ไป bucket อื่น"
    },
    {
      "q": "ทีมทำ replication จาก bucket A ไป B และเปิด delete marker replication แล้วสงสัยว่าถ้าผู้ใช้ลบ object ด้วยการระบุ version id ที่ A ผลที่ B จะเป็นอย่างไร?",
      "options": [
        "การลบถาวรแบบระบุ version id จะไม่ถูก replicate ไปที่ B",
        "version นั้นถูกลบถาวรที่ B ด้วยเสมอเพื่อให้ข้อมูลตรงกัน",
        "B จะลบ version ที่ตรงกันถาวรหลังหน่วงเวลาตามค่า RTC",
        "B จะสร้าง delete marker ให้แทนการลบถาวร"
      ],
      "answerIndex": 0,
      "explanation": "delete marker replication เป็น optional ส่วน **การลบแบบระบุ version id ไม่ถูก replicate** เพื่อกันการลบข้อมูลพร้อมกันสองฝั่ง · ไม่ได้ลบถาวรที่ B · RTC ไม่เกี่ยวกับการ replicate การลบแบบระบุ version · delete marker เป็นผลของการลบที่ไม่ระบุ version ไม่ใช่การลบแบบระบุ version id"
    },
    {
      "q": "บริษัทเก็บข้อมูล compliance archive ที่เข้าถึงปีละครั้ง ยอมรอ retrieval ได้ 12-48 ชั่วโมง และต้องการ **ค่า storage ต่ำที่สุด** ควรเลือก storage class ใด?",
      "options": [
        "S3 Glacier Instant Retrieval",
        "S3 Glacier Deep Archive",
        "S3 Glacier Flexible Retrieval",
        "S3 Standard-IA"
      ],
      "answerIndex": 1,
      "explanation": "**Deep Archive** ถูกที่สุดสำหรับ long-term archive retrieval ภายใน 12 ชม. (Standard) หรือ 48 ชม. (Bulk) minimum 180 วัน · Glacier Instant Retrieval เข้าถึงระดับ ms แพงกว่า ไม่จำเป็น · Glacier Flexible Retrieval แพงกว่า Deep Archive · Standard-IA ออกแบบสำหรับข้อมูลที่เข้าถึงไม่บ่อยแต่ต้องการเร็ว ค่า storage สูงกว่า archive มาก"
    },
    {
      "q": "ทีมเก็บภาพถ่ายทางการแพทย์ที่ถูกเรียกดูประมาณไตรมาสละครั้ง แต่เมื่อเรียกต้องแสดงผลให้แพทย์ทันทีภายในระดับมิลลิวินาที และต้องการค่า storage ต่ำ ควรเลือก class ใด?",
      "options": [
        "S3 Glacier Flexible Retrieval",
        "S3 Glacier Deep Archive",
        "S3 Glacier Instant Retrieval",
        "S3 Standard-IA"
      ],
      "answerIndex": 2,
      "explanation": "**Glacier Instant Retrieval** เป็น archive ราคาถูกที่เข้าถึงแบบ millisecond เหมาะข้อมูลที่เข้าถึงราวไตรมาสละครั้ง (minimum 90 วัน) · Flexible Retrieval ต้อง restore ก่อนใช้ · Deep Archive ต้องรอ 12-48 ชม. · Standard-IA เข้าถึงเร็วแต่ storage แพงกว่าสำหรับข้อมูลที่เข้าถึงน้อยมาก"
    },
    {
      "q": "แอปสร้าง thumbnail จากรูปต้นฉบับใน Standard และเก็บ thumbnail ไว้ที่ S3 ซึ่งเข้าถึงไม่บ่อย แต่สร้างใหม่จากต้นฉบับได้เสมอ ทีมต้องการ **ลดค่า storage** โดยยอมรับการเก็บใน AZ เดียวได้ ควรเลือก class ใด?",
      "options": [
        "S3 Standard-IA",
        "S3 Glacier Flexible Retrieval",
        "S3 Glacier Deep Archive",
        "S3 One Zone-IA"
      ],
      "answerIndex": 3,
      "explanation": "**One Zone-IA** เก็บใน AZ เดียว ถูกกว่า Standard-IA เหมาะกับข้อมูลที่ **re-creatable** เช่น thumbnail (minimum 30 วัน เข้าถึงแบบ ms) · Standard-IA เก็บหลาย AZ แพงกว่าโดยไม่จำเป็น · Glacier Flexible Retrieval ต้อง restore ก่อนเข้าถึงซึ่งไม่เหมาะกับ thumbnail · Deep Archive รอเป็นชั่วโมง ไม่เหมาะกับการเรียกใช้งานจริง"
    },
    {
      "q": "ทีม data ไม่ทราบ access pattern ของ object จำนวนมาก บางตัวถูกเปิดบ่อยบางตัวไม่เคยถูกเปิด ต้องการให้ S3 ย้าย tier ให้อัตโนมัติโดย **ไม่มี retrieval fee** และไม่ต้องจัดการ lifecycle เอง ควรเลือกอะไร?",
      "options": [
        "S3 Intelligent-Tiering",
        "S3 Standard-IA พร้อมกำหนด lifecycle เอง",
        "S3 One Zone-IA เพื่อลด storage cost",
        "S3 Glacier Flexible Retrieval พร้อม Bulk retrieval"
      ],
      "answerIndex": 0,
      "explanation": "**Intelligent-Tiering** ย้าย object ระหว่าง tier ตาม usage อัตโนมัติ มี monitoring fee ต่อ object แต่ **ไม่มี retrieval fee** เหมาะเมื่อ pattern ไม่แน่นอน · Standard-IA มี retrieval fee และต้องจัดการเอง · One Zone-IA เสี่ยงข้อมูลหายถ้า AZ พัง · Glacier ต้อง restore และเหมาะกับ archive ไม่ใช่ข้อมูลที่เข้าถึงสุ่ม"
    },
    {
      "q": "ทีมกำลังเลือก storage class และต้องการเปรียบเทียบความทนทานของข้อมูลระหว่าง S3 Standard กับ S3 Glacier Deep Archive เพื่อใช้ตัดสินใจเรื่องความเสี่ยงการสูญหาย ข้อใดถูกต้อง?",
      "options": [
        "Standard มี durability สูงกว่า Deep Archive เพราะเข้าถึงบ่อยกว่ามาก",
        "ทั้งสอง class ออกแบบให้มี durability 11 nines เท่ากัน",
        "Deep Archive มี durability สูงกว่า Standard เพราะเก็บข้อมูลนานกว่า",
        "Glacier ทุกแบบมี durability ต่ำกว่า Standard เพราะต้อง restore ก่อน"
      ],
      "answerIndex": 1,
      "explanation": "ทั้ง Standard และ Deep Archive ออกแบบให้มี **durability 11 nines เท่ากัน** ต่างกันที่ availability, ราคา, minimum duration และ retrieval time · ความถี่การเข้าถึงไม่เกี่ยวกับ durability · ระยะเวลาเก็บก็ไม่เกี่ยว · Glacier ต้อง restore ก่อนอ่าน แต่ไม่ได้ทำให้ durability ต่ำลง"
    },
    {
      "q": "ทีมต้องการ IAM policy ให้ผู้ใช้ทำ API call ต่อ S3 ได้ตามบทบาทของตน แต่ bucket policy ของ account เดียวกันมี explicit Deny ต่อ principal นั้น ผลคืออะไร?",
      "options": [
        "ผู้ใช้เข้าถึงได้ เพราะ IAM policy Allow มีลำดับสูงกว่า",
        "ผู้ใช้เข้าถึงได้ เพราะใน account เดียวกัน Allow จาก IAM เพียงพอ และ Deny ใช้เฉพาะ cross-account",
        "ผู้ใช้ถูกปฏิเสธ เพราะ explicit Deny ชนะ Allow ทั้งหมด",
        "ผู้ใช้เข้าถึงได้ถ้า permissions boundary ของผู้ใช้อนุญาตการกระทำนั้น"
      ],
      "answerIndex": 2,
      "explanation": "การประเมินสิทธิ์: อนุญาตได้ถ้ามี Allow และ **ไม่มี explicit Deny** จาก policy ใด ๆ ที่เกี่ยวข้อง explicit Deny จึงชนะเสมอ · IAM Allow ไม่ override Deny · Deny ใช้ได้ทั้ง same-account และ cross-account · permissions boundary เป็นเพียงเพดานสิทธิ์ ไม่ลบ explicit Deny"
    },
    {
      "q": "บริษัทต้องการบังคับให้ทุก PutObject เข้า bucket ต้องระบุการเข้ารหัสมากับ request และปฏิเสธ request ที่ไม่ระบุ โดยไม่ต้องแก้ทุกแอป ควรใช้อะไร?",
      "options": [
        "ตั้ง default encryption ของ bucket เป็น SSE-KMS",
        "IAM policy ต่อ user ทุกคนให้ใช้ SSE โดยไม่มี bucket policy ร่วมด้วย",
        "AWS Config rule ที่ตรวจว่า bucket เปิดใช้การเข้ารหัส",
        "Bucket policy ที่ Deny PutObject ซึ่งไม่ระบุ encryption header"
      ],
      "answerIndex": 3,
      "explanation": "**Bucket policy** ใช้บังคับ encryption ตอน upload ได้ด้วย Deny เมื่อไม่ตรงเงื่อนไข ครอบคลุมทุก principal ที่เขียนเข้า bucket · default encryption เข้ารหัสให้อัตโนมัติ แต่ไม่ปฏิเสธ request ที่ไม่ระบุ header · IAM policy ต่อ user ต้องแก้ทุก identity และ principal จาก account อื่นไม่ถูกบังคับ · AWS Config เป็นการตรวจจับภายหลัง ไม่ได้ปฏิเสธ request"
    }
  ],
  "examQuestions": [
    {
      "q": "บริษัทขนส่งแห่งหนึ่งใช้ Terraform สร้างโครงสร้างพื้นฐานให้แอปติดตามพัสดุ ซึ่งมี EC2 เขียน log ลง S3 ทีมตั้งชื่อ bucket ว่า `Company_Logs_2026` ใน Region ap-southeast-1 แต่การสร้างล้มเหลวด้วย `InvalidBucketName` ทั้งที่ชื่อสั้นเพียง 17 ตัวอักษร และไม่มี bucket ชื่อนี้ใน account ของบริษัทเลย ควรแก้ไขอย่างไรให้ถูกต้องตามกฎของ S3 **โดยเปลี่ยนน้อยที่สุด**?",
      "options": [
        "คงชื่อเดิมไว้แล้วสร้าง bucket ผ่าน S3 Access Point alias เพื่อให้ใช้ตัวพิมพ์ใหญ่และ underscore ในชื่อได้",
        "ขอเพิ่ม service quota จำนวน bucket ต่อ account แล้วลองสร้างด้วยชื่อเดิมอีกครั้งในภายหลังจากอนุมัติ",
        "ย้ายการสร้าง bucket ไปที่ Region อื่นที่รองรับชื่อแบบผสมตัวพิมพ์ใหญ่เพราะกฎการตั้งชื่อขึ้นกับ Region",
        "ใช้ตัวพิมพ์เล็กและเปลี่ยน underscore เป็น hyphen เช่น `company-logs-2026` แล้วตรวจว่าไม่ซ้ำกับชื่อของ account อื่นทั่วโลก"
      ],
      "answerIndex": 3,
      "explanation": "ชื่อ bucket ต้องเป็นตัวพิมพ์เล็ก ตัวเลข และ hyphen ยาว 3-63 ตัวอักษร และต้อง **globally unique** ทุก account ทุก Region จึงเปลี่ยนชื่อเป็น `company-logs-2026` · Access Point alias เป็นชื่อเสริมของ access point ไม่ได้ปลดข้อจำกัดชื่อ bucket · quota เกี่ยวกับจำนวน bucket ไม่เกี่ยวกับรูปแบบชื่อและความยาวไม่ใช่ปัญหา · กฎการตั้งชื่อใช้เหมือนกันทุก Region ย้าย Region ไม่ช่วย"
    },
    {
      "q": "ทีม data engineering ของบริษัทประกันภัยเขียนสคริปต์ Python (boto3) ส่งไฟล์ backup ฐานข้อมูลขนาด 8 GB ขึ้น S3 ด้วย `PutObject` ครั้งเดียวจาก EC2 ในคืนวันศุกร์ แต่สคริปต์ล้มเหลวทุกครั้งแม้ network เสถียรและ IAM policy มี `s3:PutObject` เต็มรูปแบบ ทีมทราบว่า S3 เก็บ object ได้ใหญ่สุด 5 TB จึงสงสัยว่าทำไมจึงล้มเหลว ควรแก้ไขอย่างไร?",
      "options": [
        "เปลี่ยนไปอัปโหลดแบบแบ่งส่วน (multipart upload) เพราะ `PutObject` ครั้งเดียวรองรับได้ไม่เกิน 5 GB",
        "เพิ่ม read timeout และจำนวน retry ของ SDK เพราะ `PutObject` ครั้งเดียวรองรับ object ได้ถึง 5 TB เหมือนขนาดสูงสุด",
        "เปิด versioning ที่ bucket ปลายทางเพื่อให้ S3 แบ่งไฟล์ขนาดใหญ่ออกเป็นหลาย version ระหว่างการอัปโหลด",
        "แบ่งไฟล์เป็นสองส่วนแล้ว `PutObject` ลง key เดียวกันทีละส่วน เพื่อให้ S3 ต่อเนื้อหาเข้าด้วยกันให้เอง"
      ],
      "answerIndex": 0,
      "explanation": "ขนาด object สูงสุดคือ **5 TB** แต่ `PutObject` ครั้งเดียวทำได้ไม่เกิน **5 GB** ไฟล์ 8 GB จึง **ต้องใช้ multipart upload** (SDK ระดับสูงอย่าง `upload_file` ทำให้อัตโนมัติ) · timeout/retry ไม่ปลดเพดาน 5 GB · versioning ไม่ได้แบ่งไฟล์และไม่เกี่ยวกับขนาดที่ PUT ได้ · PUT key เดิมซ้ำคือการเขียนทับ ไม่ใช่การต่อไฟล์"
    },
    {
      "q": "แอปแชร์เอกสารของสตาร์ทอัพหนึ่งให้ผู้ใช้เขียนทับไฟล์ `profile.json` บน S3 จาก API server ตัวหนึ่ง แล้วมี worker อีกเครื่องใน Region เดียวกัน GET ไฟล์เดิมทันทีหลังได้รับแจ้ง นักพัฒนาอาวุโสเตือนตามตำราเก่าว่าอาจอ่านได้ข้อมูลก่อนหน้าและเสนอให้เพิ่ม sleep 5 วินาทีก่อน GET ทุกครั้ง โดยไม่ต้องการเปลี่ยน architecture ข้อใดอธิบายพฤติกรรมปัจจุบันของ S3 ได้ถูกต้อง?",
      "options": [
        "ต้อง sleep เพราะ PUT object ใหม่เท่านั้นที่ strong ส่วนการเขียนทับ key เดิมยังเป็น eventual consistency",
        "ไม่ต้อง sleep เพราะ S3 ให้ strong read-after-write consistency กับทั้ง PUT ทับและ DELETE",
        "ต้องเปิด versioning ก่อน เพราะ strong consistency จะมีผลเฉพาะ bucket ที่เก็บหลาย version ของ object",
        "ไม่ต้อง sleep เฉพาะเมื่อ worker อยู่ใน AZ เดียวกับ API server เพราะ consistency ผูกกับ AZ ที่เขียน"
      ],
      "answerIndex": 1,
      "explanation": "ตั้งแต่ ธ.ค. 2020 S3 ให้ **strong read-after-write consistency** กับ PUT (รวม overwrite) และ DELETE รวมถึง LIST ในทุก Region โดยไม่คิดเงินเพิ่ม จึงไม่ต้อง sleep · โมเดลที่ overwrite/delete เป็น eventual เป็นของเก่า · ไม่ต้องเปิด versioning เพื่อให้ได้ strong consistency · ความสอดคล้องไม่ผูกกับ AZ ของผู้เขียนหรือผู้อ่าน"
    },
    {
      "q": "บริษัทซอฟต์แวร์ต้องให้ account AWS ของบริษัทพันธมิตร (account ID 222233334444) อ่านไฟล์รายงานใน bucket `partner-reports` ได้ ฝ่าย security ไม่อนุญาตให้สร้าง IAM user หรือแจก access key ให้พันธมิตร และต้องการให้การให้สิทธิ์ถูกกำหนดที่ฝั่ง bucket เอง โดยให้สิทธิ์เพียง `s3:GetObject` และ **ไม่เปิด public** วิธีใดตรงตามเงื่อนไข?",
      "options": [
        "แนบ IAM policy ที่ Allow `s3:GetObject` ให้ IAM role ใน account ของบริษัท แล้วให้พันธมิตรใช้ role นั้นผ่านการแชร์ credential",
        "ตั้ง Object ACL ของทุกไฟล์ให้ `AllUsers` อ่านได้ แล้วจำกัดการเข้าถึงด้วย IP ของสำนักงานพันธมิตร",
        "เพิ่ม bucket policy ที่ Allow `s3:GetObject` โดยระบุ Principal เป็น account 222233334444",
        "ปรับ Block Public Access ของ bucket ให้ Allow เฉพาะ account 222233334444 เพื่ออนุญาตการอ่านข้ามบัญชี"
      ],
      "answerIndex": 2,
      "explanation": "**Bucket policy** เป็น resource-based policy ที่ระบุ Principal เป็น account อื่นได้ จึงเหมาะกับ cross-account โดยไม่ต้องสร้าง user (ฝั่งพันธมิตรต้องมี IAM policy ของตัวเองด้วยหากเป็น IAM principal) · การแชร์ credential ของ role ขัดกับข้อห้ามแจก key และไม่ใช่การกำหนดที่ bucket · ACL ให้ AllUsers คือเปิด public ซึ่งผิดเงื่อนไข · Block Public Access เป็นตัวบล็อกสิทธิ์สาธารณะ ไม่ใช่กลไกให้สิทธิ์ข้ามบัญชี"
    },
    {
      "q": "ทีมเว็บของร้านค้าออนไลน์เก็บรูปสินค้าไว้ใน bucket `shop-assets` และเขียน bucket policy ที่ Allow `s3:GetObject` ให้ `Principal: *` บน `arn:aws:s3:::shop-assets/*` ตรวจ syntax แล้วถูกต้อง แต่เมื่อเปิด URL ของรูปจากอินเทอร์เน็ตกลับได้ 403 Forbidden ทั้งที่ object ไม่ได้เข้ารหัสด้วย KMS และ owner ของ object เป็น account เดียวกัน ทีมควรตรวจอะไรต่อไป?",
      "options": [
        "ตรวจ storage class ของ object ว่าเป็น Standard-IA หรือ Glacier ซึ่งทำให้ public policy ใช้ไม่ได้กับ object นั้น",
        "ตรวจว่า bucket เปิด Transfer Acceleration หรือยัง เพราะ endpoint ปกติไม่รองรับการอ่านจากอินเทอร์เน็ตแบบ public",
        "ตรวจว่า bucket เปิด versioning แล้วหรือไม่ เพราะ public policy ผูกกับ version id ของ object ที่ถูกอ่าน",
        "ตั้งค่า Block Public Access ของ bucket และของ account ว่ายังบล็อก bucket policy แบบ public อยู่หรือไม่"
      ],
      "answerIndex": 3,
      "explanation": "**Block Public Access** (ระดับ bucket และ account) เปิดเป็น default และ override นโยบาย public ทั้งหมด ต้องปิด/ปรับก่อน policy ถึงจะมีผล · storage class ไม่กระทบสิทธิ์ (Glacier ต้อง restore คนละอาการ) · Transfer Acceleration เป็นเรื่อง endpoint/ความเร็ว ไม่เกี่ยวกับสิทธิ์ · versioning ไม่เป็นเงื่อนไขให้ policy ทำงาน"
    },
    {
      "q": "ทีมการตลาดของบริษัทแห่งหนึ่งเปิด Static Website Hosting บน bucket `promo-site` พร้อมกำหนด index document เป็น `index.html` และอัปโหลดไฟล์ครบแล้ว แต่เปิด website endpoint ได้เพียงหน้า 403 Forbidden ไฟล์ทุกไฟล์ถูกอัปโหลดโดย account เดียวกับเจ้าของ bucket และชื่อ bucket ถูกต้องตามกฎ ทีมควรทำสิ่งใดเพื่อให้เว็บเปิดได้ **โดยตรงจาก S3**?",
      "options": [
        "ปิด Block Public Access แล้วเพิ่ม bucket policy ที่ Allow `s3:GetObject` ให้ `Principal: *`",
        "เปลี่ยน storage class ของ `index.html` เป็น One Zone-IA เพราะ website endpoint อ่านได้เฉพาะ class ที่เก็บ AZ เดียว",
        "เปิด versioning ของ bucket แล้วอัปโหลด `index.html` ใหม่เพื่อให้มี version id ที่ website endpoint อ้างอิงได้",
        "เพิ่ม IAM policy ที่ Allow `s3:GetObject` ให้ role ของ EC2 ทุกตัวใน account เพื่อให้ endpoint ดึงไฟล์มาแสดงได้"
      ],
      "answerIndex": 0,
      "explanation": "Static website endpoint เข้าถึงแบบ anonymous จึงต้อง **public read ผ่าน bucket policy** (`s3:GetObject`) และ **ปิด Block Public Access** ไม่เช่นนั้นจะได้ 403 · storage class ไม่ใช่เงื่อนไขของ website hosting · versioning ไม่เกี่ยวกับการเปิดเว็บ · IAM policy ของ role ไม่มีผลกับผู้เข้าชมที่ไม่ได้ authenticate"
    },
    {
      "q": "ในบริษัทตัวแทนอสังหาริมทรัพย์ พนักงานเผลอลบไฟล์ `report.pdf` จาก bucket ที่เปิด versioning ไว้ ด้วยปุ่ม Delete ใน console โดยไม่ได้เลือก version ใดเป็นพิเศษ ไฟล์ไม่ปรากฏในรายการ object แต่ทีมต้องการให้กลับมาเป็นเวอร์ชันปัจจุบันเดิม **เร็วที่สุดและโดยไม่ต้องอัปโหลดซ้ำ** ควรทำอย่างไร?",
      "options": [
        "ลบ version id ล่าสุดที่ไม่ใช่ delete marker ของ `report.pdf` เพื่อให้ S3 ถอยกลับไปใช้ version ก่อนหน้านั้น",
        "ลบ delete marker ของ `report.pdf` เพื่อให้ version ก่อนหน้ากลับมาเป็น current",
        "ใช้ S3 Batch Replication คัดลอก `report.pdf` จาก bucket สำรองกลับมาที่ bucket ต้นทาง",
        "suspend versioning แล้วเปิดใหม่อีกครั้ง เพื่อให้ S3 สร้าง version ปัจจุบันจากข้อมูลล่าสุดที่เก็บอยู่"
      ],
      "answerIndex": 1,
      "explanation": "DELETE โดยไม่ระบุ version จะสร้าง **delete marker** (version เดิมยังอยู่) การ **ลบ delete marker** ทำให้ version ก่อนหน้ากลับมาเป็น current ทันทีโดยไม่ต้องอัปโหลดใหม่ · การลบ version จริงของไฟล์เป็นการลบข้อมูลถาวรและไม่ใช่วิธีกู้ · Batch Replication ต้องมี replication/bucket สำรองอยู่ก่อนและเกินความจำเป็น · suspend/enable versioning ไม่ย้อน object ที่มี delete marker"
    },
    {
      "q": "ทีมกฎหมายของบริษัทฟินเทคแจ้งว่าไฟล์ `kyc-2024.csv` เวอร์ชันหนึ่งใน bucket ที่เปิด versioning มีข้อมูลบัตรประชาชนที่อัปโหลดผิดพลาด ต้อง **ลบ version นั้นออกจาก S3 อย่างถาวร** วิศวกรลองเรียก `aws s3 rm s3://kyc/kyc-2024.csv` แล้ว แต่ข้อมูลเวอร์ชันนั้นยังเรียกคืนได้ ควรใช้วิธีใดต่อไป?",
      "options": [
        "เรียก `aws s3 rm` ซ้ำอีกครั้งจนกว่า delete marker ตัวที่สองจะลบข้อมูลของ version เดิมออกจากระบบ",
        "suspend versioning ของ bucket แล้วเรียก `aws s3 rm` อีกครั้งเพื่อให้การลบมีผลกับทุก version เดิม",
        "เรียก `delete-object` โดยระบุ `--version-id` ของ version นั้น ด้วยสิทธิ์ `s3:DeleteObjectVersion`",
        "ตั้ง lifecycle rule ให้ transition version นั้นไป S3 Glacier Deep Archive เพื่อให้ถูกเข้ารหัสและเข้าถึงไม่ได้"
      ],
      "answerIndex": 2,
      "explanation": "การลบถาวรต้อง **DELETE โดยระบุ version id** (ต้องมี `s3:DeleteObjectVersion`) · การลบโดยไม่ระบุ version แค่สร้าง delete marker ซ้อนเพิ่ม ข้อมูลเดิมยังอยู่ · **suspend versioning ไม่ลบ version เดิม** · lifecycle ย้ายไป Deep Archive ยังเก็บข้อมูลไว้และต้องจ่ายค่าเก็บ ไม่ใช่การลบ"
    },
    {
      "q": "ทีม DevOps ของแพลตฟอร์มสตรีมมิงต้องการ replicate ข้อมูลจาก bucket `media-us` ใน us-east-1 ไปยัง `media-eu` ใน eu-west-1 เพื่อรองรับ DR ได้สร้าง destination bucket และเปิด versioning ที่ destination แล้ว สร้าง IAM role ที่ S3 assume ได้ตามคู่มือ แต่เมื่อกดบันทึก replication rule ที่ source กลับถูกปฏิเสธ ทั้งที่ทั้งสอง bucket อยู่ใน account เดียวกัน ควรแก้อย่างไร?",
      "options": [
        "เปิด Transfer Acceleration ที่ทั้งสอง bucket เพื่อให้ replication ใช้เส้นทาง backbone ระหว่าง Region ได้",
        "ปิด Block Public Access ของ destination bucket เพราะ S3 ไม่ replicate ไปยัง bucket ที่ถูกล็อก public",
        "เปลี่ยน storage class ที่ destination เป็น Standard-IA ก่อน เพราะ replication rule ต้องระบุ class ที่รองรับ",
        "เปิด versioning ที่ source bucket ด้วย เพราะ replication ต้องเปิดทั้งสองฝั่ง"
      ],
      "answerIndex": 3,
      "explanation": "Replication ต้อง **เปิด versioning ทั้ง source และ destination** (เปิดแค่ destination ไม่พอ) · Transfer Acceleration เป็นฟีเจอร์เร่ง transfer ไม่ใช่ข้อกำหนดของ replication · Block Public Access ไม่เกี่ยวกับการ replicate (ปกติ destination ควรเป็น private) · destination storage class เป็นตัวเลือกเสริมไม่ใช่เงื่อนไขบังคับ"
    },
    {
      "q": "บริษัทสื่อเปิด Cross-Region Replication เมื่อวานนี้เพื่อทำ DR และตรวจพบว่า object ใหม่ถูกคัดลอกไปปลายทางแล้ว แต่ไฟล์วิดีโอเดิมรวม 2 TB ที่อัปโหลดก่อนเปิด rule ไม่ปรากฏที่ destination ทีมต้องการให้ไฟล์เดิมทั้งหมดไปอยู่ที่ destination ด้วย **โดยไม่ต้องเขียนสคริปต์คัดลอกเอง** ควรทำอย่างไร?",
      "options": [
        "สร้าง S3 Batch Replication job เพื่อ replicate object ที่มีอยู่เดิมตาม replication rule",
        "รอให้ replication ทยอย sync object เดิมในเบื้องหลังจนครบ ซึ่งปกติจะเสร็จภายในไม่กี่วันหลังเปิด rule",
        "ลบแล้วสร้าง replication rule ใหม่ด้วยตัวเลือกเดียวกัน เพื่อให้ S3 ประเมิน object เดิมทั้งหมดอีกครั้ง",
        "ตั้ง lifecycle rule ที่ source ให้ transition object เดิมไปยัง destination bucket ในอีก Region หนึ่ง"
      ],
      "answerIndex": 0,
      "explanation": "Replication หลังเปิด rule ครอบคลุมเฉพาะ **object ใหม่** ส่วน object เดิมต้องใช้ **S3 Batch Replication** · replication ไม่ sync ของเก่าให้เองไม่ว่ารอนานแค่ไหน · การลบแล้วสร้าง rule ใหม่ก็ไม่ย้อนหลัง · lifecycle ทำได้แค่ transition/expiration ภายใน bucket เดียวกัน ไม่ copy ข้าม bucket"
    },
    {
      "q": "ทีม platform ตั้ง replication ไว้สองต่อ คือ `bucket1` (us-east-1) → `bucket2` (eu-west-1) และ `bucket2` → `bucket3` (ap-southeast-1) โดยทุก bucket เปิด versioning และมี IAM role ถูกต้อง เมื่อเขียน object ใหม่ลง `bucket1` พบว่าถูก replicate ไป `bucket2` แต่ไม่ปรากฏที่ `bucket3` เลย ทีมต้องการให้ object จากต้นทางไปถึง `bucket3` ด้วย ควรปรับอย่างไร?",
      "options": [
        "เปิด Delete marker replication ที่ rule ของ `bucket2` เพื่อให้ object ที่มาจาก replication ถูกส่งต่อไป `bucket3` ได้",
        "เพิ่ม replication rule จาก `bucket1` ไป `bucket3` โดยตรง",
        "เปลี่ยน rule `bucket2` → `bucket3` เป็น Same-Region Replication เพื่อให้รองรับ object ที่ได้มาจากการ replicate",
        "เพิ่ม KMS key ของ `bucket3` ใน role ของ `bucket2` เพราะ object ที่ replicate มาถูกเข้ารหัสไว้และส่งต่อไม่ได้"
      ],
      "answerIndex": 1,
      "explanation": "S3 replication **ไม่มี chaining** object ที่ถูกสร้างจากการ replicate จะไม่ถูกส่งต่อ จึงต้องตั้ง **`bucket1` → `bucket3` โดยตรง** · delete marker replication เกี่ยวกับการส่ง delete marker ไม่ใช่การส่งต่อ object · SRR/CRR ก็ไม่ chain เหมือนกัน การเปลี่ยนชนิดไม่ช่วย · KMS เป็นปัญหาของ object ที่เข้ารหัสแต่ไม่ใช่สาเหตุที่ไม่ส่งต่อ"
    },
    {
      "q": "บริษัทอีคอมเมิร์ซมี bucket เก็บ access log แยกตามแต่ละบริการ 8 ใบใน Region ap-southeast-1 ทีม security ต้องการรวม log ทั้งหมดมาไว้ที่ bucket กลางใบเดียวใน Region เดียวกันโดยอัตโนมัติสำหรับวิเคราะห์ด้วย Athena และไม่มีข้อกำหนดเรื่องการเก็บข้าม Region ควรใช้ฟีเจอร์ใดที่ **ตรงที่สุดและไม่เกินความต้องการ**?",
      "options": [
        "S3 Cross-Region Replication (CRR) ไปยัง bucket กลางที่อยู่อีก Region หนึ่งเพื่อเพิ่มความทนทาน",
        "S3 Transfer Acceleration ที่ bucket กลางเพื่อให้ทุกบริการเขียน log ไปรวมกันที่จุดเดียวได้เร็วขึ้น",
        "S3 Same-Region Replication (SRR) จากทุก bucket ไปยัง bucket กลาง",
        "S3 Intelligent-Tiering บน bucket ต้นทางเพื่อให้ S3 ย้าย object ไปรวมไว้ใน bucket กลางโดยอัตโนมัติ"
      ],
      "answerIndex": 2,
      "explanation": "**SRR** replicate ภายใน Region เดียวกัน เหมาะกับ log aggregation และไม่มีค่าส่งข้อมูลข้าม Region · CRR ข้าม Region เกินความต้องการและมีค่า data transfer ข้าม Region · Transfer Acceleration เร่งการส่งเข้า bucket เดียวไม่ได้รวม bucket · Intelligent-Tiering ย้าย tier ภายใน bucket เดียว ไม่คัดลอกไป bucket อื่น"
    },
    {
      "q": "ทีมคอมพลายแอนซ์ตั้ง replication จาก bucket A ไป bucket B และเปิด delete marker replication ไว้ ต่อมาผู้ดูแลลบ object เวอร์ชันหนึ่งที่ A แบบระบุ `versionId` เพื่อกำจัดข้อมูลที่ไม่ควรเก็บ แล้วสงสัยว่าเวอร์ชันเดียวกันที่ B จะเป็นอย่างไร เพราะไม่ต้องการให้การลบผิดพลาดที่ต้นทางลามไปถึงปลายทาง ผลที่ B เป็นข้อใด?",
      "options": [
        "version ที่ B ถูกลบถาวรตามไปด้วย เพราะเปิด delete marker replication ไว้จึงทำให้ B ตรงกับ A เสมอ",
        "version ที่ B ถูกแทนที่ด้วย delete marker เพื่อให้ object ดูเหมือนถูกลบแต่ยังกู้คืนข้อมูลเดิมได้",
        "version ที่ B ถูกย้ายไป S3 Glacier Deep Archive โดยอัตโนมัติเพื่อเก็บสำเนาไว้ตามนโยบาย replication",
        "version ที่ B ยังอยู่ เพราะการลบแบบระบุ version id ไม่ถูก replicate"
      ],
      "answerIndex": 3,
      "explanation": "Delete marker replication เป็นตัวเลือก (optional) ส่วน **การลบแบบระบุ version id จะไม่ถูก replicate** เพื่อกันไม่ให้การลบถาวรลามไปอีกฝั่ง จึง version ที่ B ยังอยู่ · delete marker replication ไม่ได้ครอบคลุมการลบแบบระบุ version · B ไม่สร้าง delete marker จากการลบแบบระบุ version (delete marker เกิดจากการลบที่ไม่ระบุ version) · ไม่มีการย้ายเข้า Glacier อัตโนมัติ"
    },
    {
      "q": "บริษัทธนาคารต้องเก็บเอกสาร compliance ตามกฎหมายไว้ 7 ปี เข้าถึงเฉลี่ยปีละหนึ่งครั้งเพื่อการตรวจสอบ ยอมรอการ retrieval ได้ข้ามคืนถึงสองวัน และต้องการค่า storage **ต่ำที่สุดเท่าที่เป็นไปได้** โดยข้อมูลต้องกระจายหลาย AZ ควรเลือก storage class ใด?",
      "options": [
        "S3 Glacier Deep Archive",
        "S3 Glacier Flexible Retrieval ร่วมกับ Bulk retrieval เมื่อต้องการเปิดเอกสารเพื่อตรวจสอบประจำปี",
        "S3 Glacier Instant Retrieval ซึ่งเป็น archive class ที่เก็บหลาย AZ และราคาถูกกว่า Standard-IA",
        "S3 One Zone-IA ซึ่งมีราคา storage ต่ำกว่า Standard-IA และเข้าถึงได้ทันทีเมื่อต้องตรวจสอบ"
      ],
      "answerIndex": 0,
      "explanation": "**Deep Archive** ถูกที่สุดสำหรับ long-term archive (Standard 12 ชม. / Bulk 48 ชม., minimum 180 วัน) ตรงกับที่ยอมรอได้ · Flexible Retrieval ราคา storage สูงกว่า Deep Archive · Glacier Instant Retrieval รองรับการเข้าถึงระดับ ms ซึ่งไม่จำเป็นและแพงกว่า · One Zone-IA เก็บ AZ เดียว ขัดกับข้อกำหนดหลาย AZ และไม่ใช่ราคาต่ำสุด"
    },
    {
      "q": "โรงพยาบาลเก็บภาพ X-ray เก่าใน S3 ซึ่งแพทย์เปิดดูประมาณไตรมาสละครั้งเพื่อเปรียบเทียบอาการผู้ป่วย เมื่อเปิดดูแล้วต้องแสดงภาพให้แพทย์ได้ทันทีในระดับมิลลิวินาที โดยไม่รอ restore และทีมการเงินต้องการลดค่า storage ลงจาก Standard ให้มากที่สุดภายใต้เงื่อนไขนี้ ควรเลือก storage class ใด?",
      "options": [
        "S3 Glacier Flexible Retrieval ด้วย Expedited retrieval ที่ใช้เวลาไม่กี่นาทีเมื่อแพทย์ร้องขอ",
        "S3 Glacier Instant Retrieval",
        "S3 Glacier Deep Archive ร่วมกับการ restore ล่วงหน้าไว้ก่อนวันที่แพทย์นัดตรวจผู้ป่วยแต่ละราย",
        "S3 Standard-IA ซึ่งเข้าถึงทันทีและเหมาะกับข้อมูลที่ถูกเรียกไม่บ่อยแต่ต้องการเร็วเมื่อเรียก"
      ],
      "answerIndex": 1,
      "explanation": "**Glacier Instant Retrieval** เป็น archive ราคาถูกที่เข้าถึงระดับ ms เหมาะกับข้อมูลที่เข้าถึงราวไตรมาสละครั้ง (minimum 90 วัน) · Flexible Retrieval แม้เลือก Expedited ก็ยังต้อง restore ก่อนอ่านและไม่ใช่ ms · Deep Archive ต้องรอ 12-48 ชม. การ restore ล่วงหน้าเพิ่มภาระและไม่ตรงโจทย์ · Standard-IA เข้าถึงทันทีเช่นกันแต่ค่า storage สูงกว่า Instant Retrieval สำหรับข้อมูลที่เข้าถึงน้อยมาก"
    },
    {
      "q": "แอปแกลเลอรีรูปภาพเก็บภาพต้นฉบับใน S3 Standard และสร้าง thumbnail 3 ขนาดจากภาพต้นฉบับด้วย Lambda thumbnail เหล่านี้ถูกเปิดนานๆ ครั้ง แต่เมื่อเปิดต้องแสดงทันที และหากหายไปจากการที่ AZ พังก็สามารถสร้างใหม่จากต้นฉบับได้ ทีมต้องการ **ค่า storage ต่ำที่สุด** สำหรับ thumbnail โดยยังเข้าถึงแบบ ms ควรเลือก class ใด?",
      "options": [
        "S3 Standard-IA ซึ่งเก็บหลาย AZ และมีค่า storage ต่ำกว่า Standard สำหรับข้อมูลที่เข้าถึงไม่บ่อย",
        "S3 Glacier Flexible Retrieval เพราะ thumbnail สร้างใหม่ได้จึงยอมรอ restore เมื่อต้องการใช้งาน",
        "S3 One Zone-IA",
        "S3 Glacier Deep Archive เพื่อให้ค่า storage ถูกที่สุดโดยสร้าง thumbnail ใหม่ทุกครั้งที่ผู้ใช้เปิดดู"
      ],
      "answerIndex": 2,
      "explanation": "**One Zone-IA** เก็บ AZ เดียว ถูกกว่า Standard-IA และเข้าถึงแบบ ms เหมาะกับข้อมูล **re-creatable** อย่าง thumbnail (minimum 30 วัน) · Standard-IA เก็บหลาย AZ จึงแพงกว่าโดยไม่จำเป็นเมื่อสร้างใหม่ได้ · Glacier Flexible Retrieval ต้อง restore ก่อนอ่าน จึงทำให้ไม่แสดงทันที · Deep Archive รอเป็นชั่วโมงและขัดกับข้อกำหนดแสดงทันที"
    },
    {
      "q": "ทีม data platform ของบริษัทค้าปลีกมี object หลายล้านชิ้นใน S3 ซึ่งบางส่วนถูกอ่านทุกวันและบางส่วนไม่ถูกแตะเป็นเดือนแบบคาดเดาไม่ได้ ทีมไม่ต้องการวิเคราะห์ access pattern เอง ไม่ต้องการดูแล lifecycle rule และต้องการหลีกเลี่ยงค่า retrieval ที่คาดการณ์ไม่ได้เมื่อมีการอ่านย้อนหลัง ควรเลือกอะไร?",
      "options": [
        "S3 Standard-IA พร้อม lifecycle rule ที่ transition ทุก object หลังอายุ 30 วันตามค่ามาตรฐาน",
        "S3 One Zone-IA เพื่อลดค่า storage ของทุก object ให้ต่ำลงโดยไม่ต้องกำหนด rule เพิ่มเติม",
        "S3 Glacier Flexible Retrieval ซึ่งราคา storage ต่ำและเลือก Bulk retrieval ได้เมื่อต้องอ่านข้อมูล",
        "S3 Intelligent-Tiering ที่ย้าย object ระหว่าง access tier ให้อัตโนมัติ"
      ],
      "answerIndex": 3,
      "explanation": "**Intelligent-Tiering** ย้าย tier อัตโนมัติตามการใช้งาน มี monitoring fee ต่อ object แต่ **ไม่มี retrieval fee** และไม่ต้องจัดการ lifecycle · Standard-IA มี retrieval fee ต่อ GB ซึ่งแพงเมื่ออ่านบ่อยและต้องกำหนด rule เอง · One Zone-IA มี retrieval fee และข้อมูลหายถ้า AZ พัง · Glacier Flexible Retrieval ต้อง restore ก่อนอ่านซึ่งไม่เหมาะกับข้อมูลที่ถูกอ่านสุ่ม"
    },
    {
      "q": "สถาปนิกของบริษัทแห่งหนึ่งกำลังประเมินความเสี่ยงการสูญหายของข้อมูลเพื่อเลือกระหว่าง S3 Standard สำหรับข้อมูลที่ใช้งานบ่อย กับ S3 Glacier Deep Archive สำหรับ archive 10 ปี ผู้บริหารกังวลว่า class ที่ราคาถูกกว่าหมายถึงความทนทานของข้อมูลต่ำกว่า ข้อใดถูกต้องเกี่ยวกับ durability ของสอง class นี้?",
      "options": [
        "ทั้งสอง class มี durability 99.999999999% (11 nines) เท่ากัน ความต่างอยู่ที่ราคาและการเข้าถึง",
        "Standard มี durability สูงกว่า Deep Archive เพราะถูกเข้าถึงบ่อยจึงมีการตรวจสอบและซ่อมแซมข้อมูลมากกว่า",
        "Deep Archive มี durability สูงกว่า Standard เพราะ S3 เก็บข้อมูลที่เข้าถึงน้อยไว้หลาย Region เป็นค่าเริ่มต้น",
        "ทั้งสอง class มี durability เท่ากันเฉพาะเมื่อเปิด versioning หรือ replication ไว้ที่ bucket นั้นก่อน"
      ],
      "answerIndex": 0,
      "explanation": "ทุก storage class (ยกเว้นกรณี One Zone ที่ข้อมูลหายถ้า AZ ล่ม) ออกแบบให้ **durability 11 nines เท่ากัน** ต่างที่ availability, ราคา, minimum duration และเวลา retrieval · ความถี่การเข้าถึงไม่ส่งผลต่อ durability · Deep Archive ไม่ได้เก็บข้าม Region โดยปริยาย · durability ไม่ขึ้นกับการเปิด versioning หรือ replication (สองอย่างนี้เพิ่ม resilience ต่อการลบ/ล่มของ Region)"
    },
    {
      "q": "วิศวกรของบริษัทหนึ่งแนบ IAM policy ที่ Allow `s3:*` บน bucket `finance-data` ให้ role ของนักวิเคราะห์ แต่ผู้ดูแล bucket ได้เพิ่ม statement ใน bucket policy ของ account เดียวกันที่ Deny `s3:GetObject` ต่อ role นี้เมื่อไม่ได้เข้ามาจาก VPC endpoint ที่กำหนด นักวิเคราะห์เรียก GET จากแล็ปท็อปผ่านอินเทอร์เน็ต ผลลัพธ์เป็นอย่างไร?",
      "options": [
        "สำเร็จ เพราะ IAM policy ผูกกับ identity ที่เฉพาะเจาะจงกว่าจึงมีลำดับสูงกว่า bucket policy ซึ่งผูกกับ resource",
        "ถูกปฏิเสธ เพราะ explicit Deny ใน bucket policy ชนะ Allow ใน IAM policy เสมอ",
        "สำเร็จ เพราะทั้งสอง policy อยู่ใน account เดียวกัน S3 จึงประเมินเฉพาะ IAM policy และข้าม bucket policy",
        "ผลขึ้นกับว่า policy ใดถูกสร้างหรือแก้ไขล่าสุด โดย policy ที่ใหม่กว่าจะถูกนำมาใช้ตัดสินแทนอีกฝ่าย"
      ],
      "answerIndex": 1,
      "explanation": "การประเมินสิทธิ์: ถ้ามี **explicit Deny** จาก policy ใดก็ตามที่เกี่ยวข้อง คำขอจะถูกปฏิเสธเสมอ (Deny ชนะ Allow) ไม่ว่า policy ใดสร้างก่อนหลัง · ไม่มีลำดับความสำคัญเพราะเป็น identity-based หรือ resource-based · same-account ก็ต้องประเมินทั้ง IAM และ bucket policy รวมกัน · เวลาที่สร้างไม่มีผลต่อการประเมิน"
    },
    {
      "q": "บริษัทด้านสุขภาพมีหลายทีมและพันธมิตรเรียก API ของ bucket `patient-docs` ด้วย SDK, CLI และเครื่องมือภายนอก ซึ่งบางตัวยังตั้งค่าให้เรียกผ่าน HTTP ฝ่าย compliance ต้องการให้ **ทุก request ที่ไม่ได้ใช้ TLS ถูกปฏิเสธ** ที่ระดับ S3 เอง โดยไม่ต้องแก้ทุกแอปหรือทุก IAM policy ควรทำอย่างไร?",
      "options": [
        "เปิด default encryption เป็น SSE-S3 ที่ bucket เพื่อให้ S3 ปฏิเสธ request ที่ส่งข้อมูลมาโดยไม่เข้ารหัสระหว่างทาง",
        "เพิ่ม VPC endpoint policy ที่ Deny เมื่อไม่ใช้ TLS แล้วให้ทุกแอปและพันธมิตรเรียกผ่าน endpoint นั้น",
        "เพิ่ม bucket policy ที่ Deny `s3:*` เมื่อ condition `aws:SecureTransport` เป็น false",
        "เปิด Block Public Access ทั้ง 4 ตัวเลือกที่ bucket เพื่อให้ S3 ปฏิเสธ request ที่ไม่ผ่าน HTTPS"
      ],
      "answerIndex": 2,
      "explanation": "**Bucket policy** แบบ Deny + condition `aws:SecureTransport` = false ใช้บังคับ HTTPS กับทุก principal และทุกช่องทางโดยไม่ต้องแก้แต่ละแอป · default encryption เข้ารหัสข้อมูล at rest ไม่เกี่ยวกับ TLS ระหว่างทาง · VPC endpoint policy คุมเฉพาะ traffic ที่ผ่าน endpoint นั้น ไม่ครอบคลุมพันธมิตรที่เรียกจากภายนอก · Block Public Access คุม public access ไม่ได้บังคับ HTTPS"
    }
  ]
};

export default topic;
