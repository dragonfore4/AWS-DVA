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
  "examQuestions": [
    {
      "q": "บริษัทกำลังสร้าง bucket สำหรับเก็บ log ของแอปและทีมพยายามตั้งชื่อ `Company_Logs_2026` แต่สร้างไม่สำเร็จ สาเหตุที่ตรงกับกฎการตั้งชื่อ bucket ของ S3 มากที่สุดคืออะไร?",
      "options": [
        "ชื่อ bucket ต้องไม่ซ้ำกันภายใน account เดียวกันเท่านั้น",
        "ชื่อ bucket ต้องยาวเกิน 63 ตัวอักษรจึงจะสร้างได้",
        "ชื่อ bucket ต้องขึ้นต้นด้วย s3- เสมอจึงจะถูกต้อง",
        "ชื่อมีตัวพิมพ์ใหญ่และ underscore ซึ่งไม่อนุญาต"
      ],
      "answerIndex": 3,
      "explanation": "ชื่อ bucket ต้องเป็นตัวพิมพ์เล็ก/ตัวเลข ไม่มี underscore ยาว 3-63 ตัวอักษร และ **globally unique** ในทุก account ทุก region · ชื่อซ้ำเฉพาะใน account ไม่ใช่เงื่อนไขที่ถูก (ต้องไม่ซ้ำทั้งโลก) · ความยาวต้องไม่เกิน 63 ไม่ใช่เกิน · ไม่มีกฎให้ขึ้นต้นด้วย s3-"
    },
    {
      "q": "ทีมต้อง upload ไฟล์ backup ขนาด 8 GB ไปยัง S3 ด้วย SDK แบบ single PUT request แต่ล้มเหลวทุกครั้ง ทั้งที่ขนาด object สูงสุดที่ S3 รองรับคือ 5 TB ควรแก้อย่างไร?",
      "options": [
        "ใช้ multipart upload เพราะ single PUT รองรับได้สูงสุด 5 GB",
        "เพิ่ม timeout ของ SDK เพราะ single PUT รองรับ object ได้ถึง 5 TB",
        "เปิด versioning บน bucket เพื่อให้ PUT ไฟล์ใหญ่ได้",
        "แบ่งไฟล์เป็น 2 object ที่ key เดียวกันแล้ว PUT ซ้อนกัน"
      ],
      "answerIndex": 0,
      "explanation": "object ใหญ่สุดคือ **5 TB** แต่ **single PUT ได้สูงสุด 5 GB** ไฟล์ที่ใหญ่กว่านั้น **ต้องใช้ multipart upload** · timeout ไม่แก้ข้อจำกัดขนาด · versioning ไม่เกี่ยวกับขนาดที่ PUT ได้ · การ PUT key เดียวกันซ้อนกันคือการเขียนทับ ไม่ใช่การต่อไฟล์"
    },
    {
      "q": "ผู้ใช้ PUT object ทับ key เดิมแล้ว GET ทันทีจากอีกเครื่องหนึ่ง ทีมกังวลว่าอาจได้ข้อมูลเก่าตามตำราเก่าที่บอกว่า overwrite เป็น eventual consistency ปัจจุบัน S3 ทำงานอย่างไร?",
      "options": [
        "PUT object ใหม่เป็น strong แต่ overwrite และ DELETE ยังเป็น eventual consistency",
        "ให้ strong read-after-write consistency สำหรับ PUT และ DELETE ทุก Region",
        "ทุกการเขียนเป็น eventual consistency ในทุก Region ตามโมเดลเดิมของ S3",
        "ต้องเปิด versioning ก่อนจึงจะได้ strong consistency ของการอ่านหลังเขียน"
      ],
      "answerIndex": 1,
      "explanation": "S3 ให้ **strong read-after-write consistency** สำหรับ PUT และ DELETE (รวม overwrite และ list) ในทุก Region ตั้งแต่ ธ.ค. 2020 · โมเดลเดิมที่ overwrite/delete เป็น eventual consistency เป็นข้อมูลเก่า · ไม่ได้เป็น eventual ทุกการเขียน · ไม่ต้องเปิด versioning เพื่อให้ได้ strong consistency"
    },
    {
      "q": "บริษัทต้องให้ account อื่นของพันธมิตรอ่าน object ใน bucket ได้ โดยไม่ต้องสร้าง IAM user ใน account ของเรา และต้องระบุ Principal ของ account นั้น ควรใช้กลไกใด?",
      "options": [
        "IAM policy ที่แนบกับ IAM user ใน account ของเราเท่านั้นเลย",
        "Object ACL ที่เปิดให้ทุกคนบนอินเทอร์เน็ตอ่าน object ได้เลย",
        "Bucket policy ที่ระบุ Principal เป็น account ของพันธมิตร",
        "Block Public Access ที่ตั้งค่าให้อนุญาตเฉพาะ account ของพันธมิตร"
      ],
      "answerIndex": 2,
      "explanation": "**Bucket policy** เป็น resource-based ระบุ Principal ได้ จึงเหมาะกับ cross-account และ public access · IAM policy เป็น identity-based ใช้ได้เฉพาะ identity ใน account นั้น ไม่ระบุ Principal · Object ACL เปิดให้ทุกคนเกินความจำเป็น (และมักปิดใช้งาน) · Block Public Access เป็นตัวบล็อก ไม่ใช่ตัวให้สิทธิ์ cross-account"
    },
    {
      "q": "ทีมตั้ง bucket policy ให้ `Principal: *` อ่าน `s3:GetObject` แล้ว แต่ผู้ใช้อินเทอร์เน็ตยังได้ 403 Forbidden ทั้งที่ policy ถูกต้อง ทีมควรตรวจสิ่งใดต่อไป?",
      "options": [
        "เปิด versioning ที่ bucket เพื่อให้ public policy มีผลทันที",
        "เปลี่ยน storage class ของ object เป็น Standard ทุกตัวใน bucket",
        "เปิด Transfer Acceleration ให้ bucket เพื่อให้ผู้ใช้เข้าถึงได้",
        "ปิดหรือปรับ Block Public Access ของ bucket และ account"
      ],
      "answerIndex": 3,
      "explanation": "**Block Public Access** override นโยบายอื่น และเปิดเป็น default จึงต้องปิด/ปรับก่อน public policy ถึงจะมีผล · versioning ไม่เกี่ยวกับสิทธิ์ · storage class ไม่ได้ควบคุมการเข้าถึงแบบ public · Transfer Acceleration เป็นเรื่องความเร็ว ไม่ใช่สิทธิ์"
    },
    {
      "q": "ทีมเปิด static website hosting บน S3 พร้อมระบุ index document แล้ว แต่เปิดเว็บแล้วได้ 403 Forbidden ทั้งที่ไฟล์ index.html อยู่ใน bucket จริง สาเหตุที่พบบ่อยที่สุดคืออะไร?",
      "options": [
        "ยังไม่ได้ตั้ง public read policy และ Block Public Access ยังเปิดอยู่",
        "bucket ยังไม่ได้เปิด versioning จึงอ่านไฟล์ผ่านเว็บไม่ได้เลย",
        "ชื่อ bucket ยาวเกินไปจึงสร้าง website endpoint ไม่สำเร็จ",
        "ต้องเปลี่ยน storage class เป็น One Zone-IA ก่อนใช้ website hosting"
      ],
      "answerIndex": 0,
      "explanation": "static website ต้องให้ **public read ผ่าน bucket policy** (s3:GetObject) และ **ปิด Block Public Access** ไม่เช่นนั้นจะได้ **403** · versioning ไม่เกี่ยวกับการเปิดเว็บ · ถ้าชื่อไม่ถูกกฎก็สร้าง bucket ไม่ได้ตั้งแต่ต้น · storage class ไม่ใช่เงื่อนไขของ website hosting"
    },
    {
      "q": "ผู้ใช้เผลอลบไฟล์ report.pdf ใน bucket ที่เปิด versioning ไว้ และต้องการ **กู้ไฟล์กลับมาให้เป็นเวอร์ชันปัจจุบัน** โดยเร็วที่สุด ควรทำอย่างไร?",
      "options": [
        "restore จาก S3 Glacier ที่ replicate ไว้อัตโนมัติ",
        "ลบ delete marker ของ object นั้น",
        "เปิด versioning ใหม่อีกครั้งเพื่อให้ไฟล์กลับมา",
        "upload ไฟล์เดียวกันใหม่แล้วลบ version id เดิม"
      ],
      "answerIndex": 1,
      "explanation": "การ DELETE โดยไม่ระบุ version จะสร้าง **delete marker** (version เดิมยังอยู่) การ **ลบ delete marker** ทำให้ object กลับมา · ไม่มี Glacier replication อัตโนมัติ · versioning เปิดอยู่แล้ว ไม่ต้องเปิดใหม่ · upload ใหม่เป็นวิธีอ้อมและไม่จำเป็น"
    },
    {
      "q": "ทีมต้องลบ **ถาวร** เฉพาะ version หนึ่งของ object ที่มี sensitive data ใน bucket ที่เปิด versioning การเรียก DELETE ธรรมดาแล้วข้อมูลยังอยู่ในระบบ จะต้องทำอย่างไร?",
      "options": [
        "DELETE object โดยไม่ระบุ version id อีกครั้ง",
        "suspend versioning ของ bucket แล้วค่อย DELETE object",
        "DELETE object โดยระบุ version id ของ version นั้น",
        "ตั้ง lifecycle ย้าย version นั้นไป Glacier Deep Archive"
      ],
      "answerIndex": 2,
      "explanation": "การลบถาวรต้อง **DELETE โดยระบุ version id** ของ version ที่ต้องการ (ต้องมีสิทธิ์ `s3:DeleteObjectVersion`) · DELETE โดยไม่ระบุ version id แค่สร้าง **delete marker** ข้อมูล version เดิมยังอยู่ · **suspend versioning ไม่ลบ version เดิม** · lifecycle ย้ายไป Deep Archive ยังเก็บข้อมูลไว้ ไม่ใช่การลบ"
    },
    {
      "q": "ทีมตั้ง Cross-Region Replication จาก bucket ใน us-east-1 ไป eu-west-1 แต่ตั้งค่าไม่สำเร็จ ทั้งที่ IAM role ถูกต้องแล้ว และเปิด versioning ที่ destination ไว้แล้ว สิ่งที่น่าจะขาดคืออะไร?",
      "options": [
        "ต้องเปิด Transfer Acceleration ที่ทั้งสอง bucket",
        "ต้องตั้ง storage class ของ destination เป็น Glacier ก่อน",
        "ต้องปิด Block Public Access ของ destination bucket",
        "ยังไม่ได้เปิด versioning ที่ source bucket"
      ],
      "answerIndex": 3,
      "explanation": "replication ต้อง **เปิด versioning ทั้ง source และ destination** (เปิดแค่ destination ไม่พอ) · Transfer Acceleration ไม่เกี่ยวกับ replication · storage class ของ destination ไม่ใช่ข้อกำหนด · Block Public Access ไม่เกี่ยวกับการ replicate"
    },
    {
      "q": "เปิด replication ไปแล้ว แต่ใน source bucket มี object เก่า 2 TB ที่ upload ก่อนตั้งค่า ทีมต้องการให้ object เก่าไปปรากฏที่ destination ด้วย ควรทำอย่างไร?",
      "options": [
        "ใช้ S3 Batch Replication กับ object ที่มีอยู่เดิม",
        "รอให้ replication ทยอย sync object เก่าเองอัตโนมัติ",
        "ปิดแล้วเปิด replication rule ใหม่เพื่อให้ทำย้อนหลัง",
        "ตั้ง lifecycle rule ให้ copy object เก่าไป destination"
      ],
      "answerIndex": 0,
      "explanation": "หลังเปิด replication จะ replicate เฉพาะ **object ใหม่** ส่วน object เดิมต้องใช้ **S3 Batch Replication** · replication ไม่ sync ของเก่าให้เอง · การเปิดปิดใหม่ไม่ย้อนหลัง · lifecycle rule ทำ transition/expiration ภายใน bucket ไม่ได้ copy ไป bucket อื่น"
    },
    {
      "q": "ทีมตั้ง replication bucket1 → bucket2 และ bucket2 → bucket3 แล้วเขียน object ใหม่ลง bucket1 แต่ไม่พบ object นั้นใน bucket3 ทีมควรเข้าใจอย่างไร?",
      "options": [
        "รอสักครู่ เพราะ bucket2 จะส่งต่อ object ไป bucket3 ให้ตามลำดับ",
        "ตั้ง replication จาก bucket1 ไป bucket3 โดยตรง เพราะไม่มี chaining",
        "เปิด versioning ที่ bucket3 แล้ว object จาก bucket1 จะตามมาเอง",
        "เปลี่ยน bucket2 → bucket3 เป็น SRR เพราะ SRR ส่งต่อ object ได้"
      ],
      "answerIndex": 1,
      "explanation": "S3 replication **ไม่มี chaining** object ที่มาจาก replication จะไม่ถูก replicate ต่อ จึงต้องตั้ง **bucket1 → bucket3 โดยตรง** · การรอไม่ช่วย เพราะ bucket2 ไม่ส่งต่อ object ที่ replicate มา · versioning เป็นข้อกำหนดของ replication แต่ไม่ทำให้เกิด chaining · SRR ก็ไม่ chain เช่นเดียวกับ CRR"
    },
    {
      "q": "ทีม ops ต้องการรวม log จากหลาย bucket ใน Region เดียวกันมาไว้ที่ bucket กลาง โดยอัตโนมัติและไม่ต้องข้าม Region ควรใช้อะไร?",
      "options": [
        "S3 Cross-Region Replication (CRR)",
        "S3 Transfer Acceleration",
        "S3 Same-Region Replication (SRR)",
        "S3 Intelligent-Tiering"
      ],
      "answerIndex": 2,
      "explanation": "**SRR** replicate ภายใน Region เดียวกัน เหมาะกับ log aggregation และ sync ระหว่าง prod/test account · CRR ใช้ข้าม Region (latency, compliance, DR) ซึ่งเกินความต้องการ · Transfer Acceleration เร่งการส่งข้อมูลไป bucket ไม่ได้รวม bucket · Intelligent-Tiering ย้าย tier ภายใน bucket ไม่ได้ copy ไป bucket อื่น"
    },
    {
      "q": "ทีมทำ replication จาก bucket A ไป B และเปิด delete marker replication แล้วสงสัยว่าถ้าผู้ใช้ลบ object ด้วยการระบุ version id ที่ A ผลที่ B จะเป็นอย่างไร?",
      "options": [
        "version นั้นถูกลบถาวรที่ B ด้วยเสมอเพื่อให้ข้อมูลตรงกัน",
        "version นั้นถูกย้ายไป Glacier ที่ B อัตโนมัติ",
        "B จะสร้าง delete marker ให้แทนการลบถาวร",
        "การลบถาวรแบบระบุ version id จะไม่ถูก replicate ไปที่ B"
      ],
      "answerIndex": 3,
      "explanation": "delete marker replication เป็น optional ส่วน **การลบแบบระบุ version id ไม่ถูก replicate** เพื่อกันการลบข้อมูลพร้อมกันสองฝั่ง · ไม่ได้ลบถาวรที่ B · ไม่มีการย้ายไป Glacier อัตโนมัติ · delete marker เป็นผลของการลบที่ไม่ระบุ version ไม่ใช่การลบแบบระบุ version id"
    },
    {
      "q": "บริษัทเก็บข้อมูล compliance archive ที่เข้าถึงปีละครั้ง ยอมรอ retrieval ได้ 12-48 ชั่วโมง และต้องการ **ค่า storage ต่ำที่สุด** ควรเลือก storage class ใด?",
      "options": [
        "S3 Glacier Deep Archive",
        "S3 Glacier Instant Retrieval",
        "S3 Glacier Flexible Retrieval",
        "S3 One Zone-IA"
      ],
      "answerIndex": 0,
      "explanation": "**Deep Archive** ถูกที่สุดสำหรับ long-term archive retrieval Standard 12 ชม./Bulk 48 ชม. minimum 180 วัน · Glacier Instant Retrieval เข้าถึงระดับ ms แพงกว่า ไม่จำเป็น · Glacier Flexible Retrieval แพงกว่า Deep Archive · One Zone-IA เก็บ AZ เดียวไม่เหมาะกับ compliance archive และไม่ใช่ราคาต่ำสุด"
    },
    {
      "q": "ทีมเก็บภาพถ่ายทางการแพทย์ที่ถูกเรียกดูประมาณไตรมาสละครั้ง แต่เมื่อเรียกต้องแสดงผลให้แพทย์ทันทีภายในระดับมิลลิวินาที และต้องการค่า storage ต่ำ ควรเลือก class ใด?",
      "options": [
        "S3 Glacier Flexible Retrieval",
        "S3 Glacier Instant Retrieval",
        "S3 Glacier Deep Archive",
        "S3 Standard-IA"
      ],
      "answerIndex": 1,
      "explanation": "**Glacier Instant Retrieval** เป็น archive ราคาถูกที่เข้าถึงแบบ millisecond เหมาะข้อมูลที่เข้าถึงราวไตรมาสละครั้ง (minimum 90 วัน) · Flexible Retrieval ต้อง restore ก่อนใช้ · Deep Archive ต้องรอ 12-48 ชม. · Standard-IA เข้าถึงเร็วแต่ storage แพงกว่าสำหรับข้อมูลที่เข้าถึงน้อยมาก"
    },
    {
      "q": "แอปสร้าง thumbnail จากรูปต้นฉบับใน Standard และเก็บ thumbnail ไว้ที่ S3 ซึ่งเข้าถึงไม่บ่อย แต่สร้างใหม่จากต้นฉบับได้เสมอ ทีมต้องการ **ลดค่า storage** โดยยอมรับการเก็บใน AZ เดียวได้ ควรเลือก class ใด?",
      "options": [
        "S3 Standard-IA",
        "S3 Glacier Flexible Retrieval",
        "S3 One Zone-IA",
        "S3 Glacier Deep Archive"
      ],
      "answerIndex": 2,
      "explanation": "**One Zone-IA** เก็บใน AZ เดียว ถูกกว่า Standard-IA เหมาะกับข้อมูลที่ **re-creatable** เช่น thumbnail (minimum 30 วัน เข้าถึงแบบ ms) · Standard-IA เก็บหลาย AZ แพงกว่าโดยไม่จำเป็น · Glacier Flexible Retrieval ต้อง restore ก่อนเข้าถึงซึ่งไม่เหมาะกับ thumbnail · Deep Archive รอเป็นชั่วโมง ไม่เหมาะกับการเรียกใช้งานจริง"
    },
    {
      "q": "ทีม data ไม่ทราบ access pattern ของ object จำนวนมาก บางตัวถูกเปิดบ่อยบางตัวไม่เคยถูกเปิด ต้องการให้ S3 ย้าย tier ให้อัตโนมัติโดย **ไม่มี retrieval fee** และไม่ต้องจัดการ lifecycle เอง ควรเลือกอะไร?",
      "options": [
        "S3 Standard-IA พร้อมกำหนด lifecycle เอง",
        "S3 One Zone-IA เพื่อลด storage cost",
        "S3 Glacier Flexible Retrieval พร้อม Bulk retrieval",
        "S3 Intelligent-Tiering"
      ],
      "answerIndex": 3,
      "explanation": "**Intelligent-Tiering** ย้าย object ระหว่าง tier ตาม usage อัตโนมัติ มี monitoring fee ต่อ object แต่ **ไม่มี retrieval fee** เหมาะเมื่อ pattern ไม่แน่นอน · Standard-IA มี retrieval fee และต้องจัดการเอง · One Zone-IA เสี่ยงข้อมูลหายถ้า AZ พัง · Glacier ต้อง restore และเหมาะกับ archive ไม่ใช่ข้อมูลที่เข้าถึงสุ่ม"
    },
    {
      "q": "ทีมกำลังเลือก storage class และต้องการเปรียบเทียบความทนทานของข้อมูลระหว่าง S3 Standard กับ S3 Glacier Deep Archive เพื่อใช้ตัดสินใจเรื่องความเสี่ยงการสูญหาย ข้อใดถูกต้อง?",
      "options": [
        "ทุก class มี durability 11 nines (99.999999999%) เท่ากัน",
        "Standard มี durability สูงกว่า Deep Archive เพราะเข้าถึงบ่อยกว่ามาก",
        "Deep Archive มี durability สูงกว่า Standard เพราะเก็บข้อมูลนานกว่า",
        "Glacier ทุกแบบมี durability ต่ำกว่า Standard เพราะต้อง restore ก่อน"
      ],
      "answerIndex": 0,
      "explanation": "ทุก class มี **durability 11 nines เท่ากัน** ต่างกันที่ availability, ราคา, minimum duration และ retrieval time · ความถี่การเข้าถึงไม่เกี่ยวกับ durability · ระยะเวลาเก็บก็ไม่เกี่ยว · Glacier ต้อง restore ก่อนอ่าน แต่ไม่ได้ทำให้ durability ต่ำลง"
    },
    {
      "q": "ทีมต้องการ IAM policy ให้ผู้ใช้ทำ API call ต่อ S3 ได้ตามบทบาทของตน แต่ bucket policy ของ account เดียวกันมี explicit Deny ต่อ principal นั้น ผลคืออะไร?",
      "options": [
        "ผู้ใช้เข้าถึงได้ เพราะ IAM policy Allow มีลำดับสูงกว่า",
        "ผู้ใช้ถูกปฏิเสธ เพราะ explicit Deny ชนะ Allow ทั้งหมด",
        "ผู้ใช้เข้าถึงได้เฉพาะ object ที่ไม่ถูกเข้ารหัส",
        "ผลขึ้นกับว่า policy ใดถูกสร้างก่อนกัน"
      ],
      "answerIndex": 1,
      "explanation": "การประเมินสิทธิ์: อนุญาตได้ถ้า IAM หรือ resource policy อนุญาต **และไม่มี explicit DENY** explicit Deny จึงชนะเสมอ · IAM Allow ไม่ override Deny · การเข้ารหัสไม่เกี่ยวกับการตัดสินสิทธิ์ · ลำดับเวลาที่สร้าง policy ไม่มีผลต่อการประเมิน"
    },
    {
      "q": "บริษัทต้องการบังคับให้ทุก object ที่ upload เข้า bucket ต้องเข้ารหัส และต้องการกลไกฝั่ง S3 ที่ตรวจตอน PUT โดยไม่ต้องแก้ทุกแอป ควรใช้อะไร?",
      "options": [
        "IAM policy ต่อ user ทุกคนให้ใช้ SSE โดยไม่มี bucket policy ร่วมด้วย",
        "Block Public Access ตั้งเป็นเปิดทุกตัวเลือกที่มีทั้งหมดของ bucket",
        "Bucket policy ที่ Deny PutObject ซึ่งไม่ระบุ encryption header",
        "Object ACL ที่ตั้งทุก object ให้เป็น private หลังจาก upload เสร็จ"
      ],
      "answerIndex": 2,
      "explanation": "**Bucket policy** ใช้บังคับ encryption ตอน upload ได้ด้วย Deny เมื่อไม่ตรงเงื่อนไข ครอบคลุมทุก principal ที่เขียนเข้า bucket · IAM policy ต่อ user ต้องแก้ทุก identity และ account อื่นไม่ถูกบังคับ · Block Public Access ควบคุมการเข้าถึงสาธารณะ ไม่ใช่การเข้ารหัส · ACL ควบคุมสิทธิ์ ไม่ใช่การเข้ารหัส"
    }
  ]
};

export default topic;
