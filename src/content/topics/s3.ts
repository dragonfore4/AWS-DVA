import type { Topic } from "../types";

const topic: Topic = {
  "slug": "s3",
  "no": "08",
  "title": "Amazon S3",
  "subtitle": "Object Storage หลักของ AWS: Buckets, Security, Versioning, Replication และ Storage Classes สำหรับสอบ DVA-C03",
  "category": "storage",
  "icon": "Box",
  "summary": "Amazon S3 (Simple Storage Service) เป็นบริการ object storage หลักของ AWS ที่ออกข้อสอบบ่อยมากใน DVA-C03 เนื้อหานี้ครอบคลุมพื้นฐาน bucket/object, ระบบความปลอดภัยด้วย Bucket Policy และ Block Public Access, Static Website Hosting, Versioning เพื่อป้องกันการลบ/เขียนทับ, Replication (CRR/SRR), และ Storage Classes ทั้ง 7 แบบพร้อม durability, availability, use case และ retrieval ที่ต้องจำให้แม่น",
  "readMin": 22,
  "sections": [
    {
      "id": "s3-overview",
      "no": "01",
      "title": "S3 Overview: Buckets และ Objects",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon S3 (Simple Storage Service)** คือบริการ **object storage** ที่เก็บข้อมูลได้แบบไม่จำกัด (infinitely scaling)"
        },
        {
          "type": "bulletList",
          "items": [
            "เป็นหนึ่งใน building block หลักของ AWS",
            "ใช้ทำ backup, disaster recovery, data lake, static website, media hosting และอื่นๆ"
          ]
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
            "กฎการตั้งชื่อ: ไม่มีตัวพิมพ์ใหญ่, ไม่มี underscore, ยาว 3-63 ตัวอักษร, ไม่ใช่ IP, ขึ้นต้นและลงท้ายด้วยตัวอักษรพิมพ์เล็กหรือตัวเลข",
            "ห้ามชื่อขึ้นต้นด้วย `xn--` และห้ามลงท้ายด้วย `-s3alias` (ส่วนนี้ AWS สงวนไว้ให้ชื่อ alias ของ Access Point)"
          ]
        },
        {
          "type": "subCard",
          "title": "Namespace ของชื่อ bucket: Global vs Account Regional",
          "desc": "ชื่อ bucket มี 2 แบบ: แบบปกติ (**shared global namespace**) กับแบบใหม่ (**account regional namespace**)"
        },
        {
          "type": "bulletList",
          "items": [
            "**แบบปกติ:** ชื่อต้องไม่ซ้ำกับทุกคนทั่วโลก",
            "**แบบ account regional:** ชื่อเป็น `ชื่อที่คุณตั้ง-<account id>-<region>-an` เช่น `my-app-111122223333-us-west-2-an`",
            "account อื่นใช้ชื่อแบบนี้ไม่ได้ จึงไม่ต้องกลัวชื่อชนกัน และใช้ชื่อเดิมซ้ำคนละ region ได้",
            "ต้องใส่ header `x-amz-bucket-namespace: account-regional` ตอนสร้าง",
            "ตรวจสอบจาก docs.aws.amazon.com/AmazonS3/latest/userguide/gpbucketnamespaces.html"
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
            "object value คือ content ของไฟล์ ขนาดสูงสุด **50TB** (อัปเดต ธ.ค. 2025 เดิม 5TB)",
            "ถ้าไฟล์ **> 5GB ต้องใช้ multipart upload** (แบ่งไฟล์เป็นหลายส่วนแล้วอัปโหลดขนานกัน; single PUT รองรับได้สูงสุด 5GB)",
            "มี metadata, tags และ version id (ถ้าเปิด versioning)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "อย่าสับสนเลขสองตัวนี้: ขนาด object สูงสุด **50TB** แต่ upload ครั้งเดียว (single operation) ได้สูงสุด **5GB**",
          "title": "กับดักข้อสอบ: 5GB vs 50TB"
        },
        {
          "type": "bulletList",
          "items": [
            "ไฟล์ที่ใหญ่กว่า 5GB **ต้อง** ใช้ multipart upload (รองรับ 5MB ถึง 50TB)",
            "ขนาด object สูงสุดเดิมคือ 5TB ก่อน ธ.ค. 2025 ข้อสอบบางข้อยังใช้เลขเดิม"
          ]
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
            "ปัจจุบัน S3 เป็น **strong read-after-write consistency** ในทุก Region (เขียนเสร็จแล้วอ่านทันที ได้ข้อมูลล่าสุดเสมอ)",
            "ใช้กับการเขียน object ใหม่ การ overwrite และการลบ รวมถึงการ list ด้วย",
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
          "text": "S3 ควบคุมการเข้าถึงได้หลายระดับ ทั้งระดับ user (IAM-based) และระดับ resource (resource-based) การเข้าใจความแตกต่างเป็นหัวใจของข้อสอบ DVA-C03"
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
            "**Object ACL / Bucket ACL** (Access Control List = รายการสิทธิ์แบบเก่า): การควบคุมระดับ object/bucket (ปัจจุบันมักปิดใช้งาน)"
          ]
        },
        {
          "type": "paragraph",
          "text": "หลักการประเมินสิทธิ์ (IAM principal = user หรือ role ที่เรียก S3): เข้าถึง object ได้ ถ้า **IAM policy อนุญาต** หรือ **resource policy อนุญาต** อย่างใดอย่างหนึ่ง **และต้องไม่มี explicit DENY** ที่ไหนเลย (Deny ชนะเสมอ)"
        },
        {
          "type": "subCard",
          "title": "S3 Bucket Policy",
          "desc": "เป็น **resource-based JSON policy** (policy ที่แนบกับ bucket เอง) มี 4 ส่วนหลัก ดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**Resource** = bucket/object ที่ policy ใช้กับ",
            "**Effect** = Allow หรือ Deny",
            "**Action** = API ที่อนุญาต เช่น s3:GetObject",
            "**Principal** = ใครได้สิทธิ์ เช่น account หรือ user",
            "ใช้ทำ 3 อย่าง: ให้ public access, บังคับ encryption ตอน upload, และให้สิทธิ์ cross-account"
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"PublicReadGetObject\",\n      \"Effect\": \"Allow\",\n      \"Principal\": \"*\",\n      \"Action\": \"s3:GetObject\",\n      \"Resource\": \"arn:aws:s3:::my-bucket/*\"\n    }\n  ]\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**Block Public Access** คือสวิตช์ป้องกันข้อมูลรั่ว และ **override** ทุก policy ออกข้อสอบบ่อยมาก. เปิดอยู่เป็น default ต่อให้ Bucket Policy เขียนให้ public ก็ยังเข้าไม่ได้จนกว่าจะปิดสวิตช์ (รายละเอียดข้างล่าง)",
          "title": "กับดักข้อสอบ: Block Public Access"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้งได้ทั้งระดับ account และ bucket เปิดอยู่เป็น default",
            "ต่อให้ Bucket Policy เขียนให้ public แล้ว ถ้าสวิตช์นี้ยังเปิดอยู่ก็ยังเข้าไม่ได้",
            "ต้อง **ปิด Block Public Access** ก่อน"
          ]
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
            "Website endpoint หน้าตาขึ้นกับ region มี 2 แบบ: `bucket-name.s3-website-region.amazonaws.com` หรือ `bucket-name.s3-website.region.amazonaws.com`",
            "ต้องให้ bucket เป็น **public read** ด้วย Bucket Policy (s3:GetObject) ไม่อย่างนั้นจะได้ **403 Forbidden**",
            "และต้องปิด Block Public Access ด้วย"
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
          "body": "ถ้า DELETE โดยไม่ระบุ version จะได้ **delete marker** (ป้ายบอกว่าลบแล้ว) object จึงดูเหมือนหายไป แต่ version เดิมยังอยู่ · ลบ delete marker ทิ้ง = object กลับมา · ถ้าจะลบถาวร ต้องระบุ **version id** ของ version ที่ต้องการลบ",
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
          "text": "S3 Replication คัดลอก object ระหว่าง bucket โดยอัตโนมัติแบบ **asynchronous** (คัดลอกตามหลัง ไม่ใช่พร้อมกับตอนเขียน) มีสองแบบตาม region"
        },
        {
          "type": "subCard",
          "title": "CRR (Cross-Region Replication)",
          "desc": "Replicate ข้าม **region** เหมาะกับ 4 งาน: ลด **latency** ให้ผู้ใช้ในภูมิภาคอื่น, **compliance** (กฎที่ต้องเก็บข้อมูลหลายภูมิภาค), **disaster recovery** และ replication ข้าม account"
        },
        {
          "type": "subCard",
          "title": "SRR (Same-Region Replication)",
          "desc": "Replicate ภายใน **region เดียวกัน** เหมาะกับ: รวม log จากหลาย bucket มาไว้ที่เดียว (log aggregation) และ copy แบบ live ระหว่าง production กับ test account"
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
            "หลังเปิด replication จะ replicate เฉพาะ **object ใหม่** ที่เขียนเข้ามา",
            "ถ้าอยากได้ object เก่า ให้ใช้ **S3 Batch Replication** (สั่งทำตามต้องการ)",
            "Batch Replication ทำได้ทั้ง object ที่มีอยู่ก่อนเปิด replication และ object ที่เคย **replicate ไม่สำเร็จ** (ตรวจสอบจาก docs.aws.amazon.com/AmazonS3/latest/userguide/s3-batch-replication-batch.html)",
            "**ไม่มี chaining:** object ที่มาจาก bucket1 จะ **ไม่ถูกส่งต่อ** ไป bucket3",
            "ตัวอย่าง: bucket1 replicate ไป bucket2 และ bucket2 replicate ไป bucket3"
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
          "type": "paragraph",
          "text": "Intelligent-Tiering ย้าย object ไปมาระหว่างชั้น (tier) ตามวันที่ไม่มีใครเข้าถึง นักพัฒนาจึงไม่ต้องเขียน lifecycle rule เอง:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Intelligent-Tiering มี access tier อัตโนมัติ 3 ชั้น** (ย้ายให้เอง) เรียงตามนี้:",
            "1) **Frequent Access** = ค่าเริ่มต้นของ object ใหม่",
            "2) **Infrequent Access** = ไม่ถูกเข้าถึงติดต่อกัน **30 วัน**",
            "3) **Archive Instant Access** = ไม่ถูกเข้าถึง **90 วัน** (ทั้งสามชั้นยังอ่านได้ระดับ millisecond)",
            "**tier เสริม (ต้อง activate เอง):** **Archive Access** (อย่างน้อย 90 วัน) และ **Deep Archive Access** (อย่างน้อย 180 วัน) ปรับจำนวนวันได้สูงสุด 730 วัน",
            "สองชั้นเสริมนี้ต้องเรียก `RestoreObject` ก่อนอ่าน จึงเหมาะกับข้อมูลที่ยอมรอได้ (asynchronous) เท่านั้น",
            "object ที่อยู่ใน Infrequent หรือ Archive Instant Access ถูกเข้าถึงอีกครั้ง (เช่น `GetObject`) จะย้ายกลับ **Frequent Access** อัตโนมัติ",
            "**ไม่มี retrieval fee** แต่มี monitoring and automation fee ต่อ object, object ที่เล็กกว่า **128 KB** ไม่ถูก monitor และอยู่ใน Frequent Access เสมอ"
          ]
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
          "type": "bulletList",
          "items": [
            "**ขนาดขั้นต่ำที่คิดเงิน (min billable object size):** **Standard-IA, One Zone-IA และ Glacier Instant Retrieval = 128 KB** (object เล็กกว่านี้ถูกคิดเป็น 128 KB) ส่วน Standard และ Intelligent-Tiering ไม่มีขั้นต่ำ",
            "**Glacier Flexible Retrieval และ Deep Archive:** ไม่มีขั้นต่ำ แต่ทุก object มี metadata เพิ่ม **40 KB** (32 KB คิดราคาของ Glacier class นั้น + 8 KB คิดราคา Standard)",
            "ผลคือไฟล์เล็กจำนวนมากไม่คุ้มที่จะเก็บใน 2 class นี้",
            "**Min storage duration:** ถ้าลบ เขียนทับ หรือย้าย class ก่อนครบ (30 / 90 / 180 วัน ตามตาราง) จะถูกคิดค่าเก็บของวันที่เหลือเพิ่มตามสัดส่วน"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ข้อสอบมักให้ scenario แล้วถามว่าควรใช้ class ไหน ให้จับคีย์เวิร์ดในโจทย์ (ราคา / ความเร็วในการเข้าถึง / pattern การใช้งาน) แล้วจับคู่กับ class ตามรายการข้างล่าง",
          "title": "Tip สอบ: เลือก Storage Class"
        },
        {
          "type": "bulletList",
          "items": [
            "**ถูกที่สุด + archive นานๆ** = Deep Archive",
            "**archive แต่ต้องเร็ว** = Glacier Instant Retrieval",
            "**access pattern ไม่แน่นอน** = Intelligent-Tiering",
            "**re-creatable / ยอม AZ เดียว** = One Zone-IA"
          ]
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
        "สูงสุด 50TB ต้อง multipart ถ้า >100MB",
        "สูงสุด 50TB ต้อง multipart ถ้า >5GB",
        "สูงสุด 1TB ต้อง multipart ถ้า >5GB"
      ],
      "answerIndex": 2,
      "explanation": "object สูงสุด **50TB** ต่อ object (เดิม 5TB ก่อน ธ.ค. 2025) การ upload แบบครั้งเดียวรองรับสูงสุด 5GB ดังนั้นถ้าไฟล์ **>5GB ต้องใช้ multipart upload** (AWS แนะนำให้ใช้ multipart เมื่อไฟล์ >100MB เพื่อประสิทธิภาพ แต่ \"ต้องใช้\" จริงๆ คือเมื่อ >5GB)"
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
      "q": "ทีมต้อง upload ไฟล์ backup ขนาด 8 GB ไปยัง S3 ด้วย SDK แบบ single PUT request แต่ล้มเหลวทุกครั้ง ทั้งที่ขนาด object สูงสุดที่ S3 รองรับคือ 50 TB ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม timeout ของ SDK เพราะ single PUT รองรับ object ได้ถึง 50 TB",
        "ใช้ multipart upload เพราะ single PUT รองรับได้สูงสุด 5 GB",
        "เปิด Transfer Acceleration ที่ bucket เพื่อยกเพดาน single PUT ขึ้นเป็น 50 TB",
        "ส่ง single PUT แบบแบ่งช่วงด้วย Range header หลายคำขอเข้า key เดียวกัน"
      ],
      "answerIndex": 1,
      "explanation": "object ใหญ่สุดคือ **50 TB** (เดิม 5 TB) แต่ **single PUT ได้สูงสุด 5 GB** ไฟล์ที่ใหญ่กว่านั้น **ต้องใช้ multipart upload** · timeout ไม่แก้ข้อจำกัดขนาด · Transfer Acceleration เร่งความเร็วแต่ไม่เปลี่ยนเพดานของ single PUT · PutObject ไม่รองรับการแบ่งช่วงด้วย Range header (Range ใช้กับการ GET)"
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
      "q": "A logistics company uses Terraform to provision infrastructure for a parcel-tracking application. EC2 instances write logs to Amazon S3. The team names the bucket `Company_Logs_2026` in the ap-southeast-1 Region. Creation fails with `InvalidBucketName`, even though the name is only 17 characters long and no bucket with this name exists in the company's account. How should a developer fix this to comply with S3 naming rules with the **LEAST change**?",
      "options": [
        "Keep the original name and create the bucket through an S3 Access Point alias so that uppercase letters and underscores are allowed in the name",
        "Request a service quota increase for the number of buckets per account, and retry creating the bucket with the original name after approval",
        "Create the bucket in a different Region that supports mixed-case names, because bucket naming rules depend on the Region",
        "Use lowercase letters and replace the underscores with hyphens, such as `company-logs-2026`, and confirm that no other AWS account globally already uses the name"
      ],
      "answerIndex": 3,
      "explanation": "Bucket names must contain only lowercase letters, numbers, and hyphens, be 3-63 characters long, and be **globally unique** across all accounts and Regions, so rename the bucket to `company-logs-2026` · An Access Point alias is an additional name for an access point and does not lift the bucket naming restrictions · The quota applies to the number of buckets, not to the name format, and the name length is not the problem · The naming rules are the same in every Region, so changing Regions does not help"
    },
    {
      "q": "A data engineering team at an insurance company runs a Python (boto3) script on an EC2 instance on Friday nights. The script uploads an 8 GB database backup file to Amazon S3 with a single `PutObject` call. The script fails every time, even though the network is stable and the IAM policy grants full `s3:PutObject` permissions. The team knows that S3 supports objects up to 50 TB and cannot understand the failure. What should the team do to resolve the issue?",
      "options": [
        "Switch to a multipart upload, because a single `PutObject` call supports at most 5 GB",
        "Increase the SDK read timeout and retry count, because a single `PutObject` call supports objects up to the 50 TB maximum object size",
        "Enable versioning on the destination bucket so that S3 splits large files into multiple versions during the upload",
        "Split the file into two parts and call `PutObject` on the same key for each part so that S3 concatenates the contents automatically"
      ],
      "answerIndex": 0,
      "explanation": "The maximum object size is **50 TB** (previously 5 TB), but a single `PutObject` call supports at most **5 GB**, so an 8 GB file **must use multipart upload** (high-level SDK methods such as `upload_file` do this automatically) · Timeouts and retries do not raise the 5 GB limit · Versioning does not split files and has no effect on the size that can be uploaded in one PUT · Repeating a PUT to the same key overwrites the object and does not concatenate files"
    },
    {
      "q": "A startup's document-sharing application lets users overwrite a `profile.json` file in Amazon S3 from an API server. Another worker in the same Region issues a GET for the same file immediately after being notified. A senior developer cites older documentation and warns that the worker might read stale data. The developer proposes adding a 5-second sleep before every GET, and the team does not want to change the architecture. Which statement correctly describes the current behavior of S3?",
      "options": [
        "A sleep is needed, because only PUTs of new objects are strongly consistent, while overwrites of an existing key are still eventually consistent",
        "No sleep is needed, because S3 provides strong read-after-write consistency for both overwrite PUTs and DELETEs",
        "Versioning must be enabled first, because strong consistency applies only to buckets that store multiple versions of an object",
        "A sleep is not needed only if the worker runs in the same Availability Zone as the API server, because consistency is tied to the AZ where the write occurred"
      ],
      "answerIndex": 1,
      "explanation": "Since December 2020, S3 provides **strong read-after-write consistency** for PUTs (including overwrites), DELETEs, and LIST operations in all Regions at no additional cost, so no sleep is needed · The model in which overwrites and deletes are eventually consistent is outdated · Versioning is not required to get strong consistency · Consistency is not tied to the AZ of the writer or the reader"
    },
    {
      "q": "A software company must let an AWS account owned by a partner company (account ID 222233334444) read report files in the `partner-reports` bucket. The security team does not allow IAM users to be created or access keys to be distributed to the partner. The team wants the permission to be defined on the bucket itself, to grant only `s3:GetObject`, and to **not make the bucket public**. Which solution meets these requirements?",
      "options": [
        "Attach an IAM policy that allows `s3:GetObject` to an IAM role in the company's account, and have the partner use that role by sharing its credentials",
        "Set the object ACL of every file to allow `AllUsers` to read, and restrict access by using the partner's office IP addresses",
        "Add a bucket policy that allows `s3:GetObject` with the Principal set to account 222233334444",
        "Configure Block Public Access on the bucket to allow only account 222233334444 so that cross-account reads are permitted"
      ],
      "answerIndex": 2,
      "explanation": "A **bucket policy** is a resource-based policy that can specify another account as the Principal, which makes it suitable for cross-account access without creating users (the partner's IAM principals also need their own IAM policy) · Sharing role credentials violates the rule against distributing keys and does not define the permission on the bucket · An ACL granting AllUsers makes the objects public, which violates the requirements · Block Public Access blocks public permissions and is not a mechanism for granting cross-account access"
    },
    {
      "q": "A web team at an online store keeps product images in the `shop-assets` bucket. The team writes a bucket policy that allows `s3:GetObject` with `Principal: *` on `arn:aws:s3:::shop-assets/*`. The policy syntax is valid, but opening an image URL from the internet returns 403 Forbidden. The objects are not encrypted with AWS KMS, and the objects are owned by the same account. What should the team check next?",
      "options": [
        "Check whether the object's storage class is Standard-IA or Glacier, which prevents a public policy from applying to that object",
        "Check whether Transfer Acceleration is enabled on the bucket, because the standard endpoint does not support public reads from the internet",
        "Check whether versioning is enabled on the bucket, because a public policy is tied to the version ID of the object being read",
        "Check whether the bucket-level and account-level Block Public Access settings are still blocking public bucket policies"
      ],
      "answerIndex": 3,
      "explanation": "**Block Public Access** (at the bucket and account levels) is enabled by default and overrides all public policies, so it must be disabled or adjusted before the policy takes effect · Storage class does not affect permissions (Glacier objects that need a restore produce a different error) · Transfer Acceleration affects the endpoint and speed, not permissions · Versioning is not a condition for a policy to work"
    },
    {
      "q": "A company's marketing team enables static website hosting on the `promo-site` bucket and sets the index document to `index.html`. All files are uploaded, but opening the website endpoint returns only a 403 Forbidden page. All files were uploaded by the same account that owns the bucket, and the bucket name is valid. What should the team do to make the website load **directly from Amazon S3**?",
      "options": [
        "Turn off Block Public Access and add a bucket policy that allows `s3:GetObject` with `Principal: *`",
        "Change the storage class of `index.html` to One Zone-IA, because the website endpoint can read only classes that store data in a single AZ",
        "Enable versioning on the bucket and re-upload `index.html` so that the website endpoint has a version ID to reference",
        "Add an IAM policy that allows `s3:GetObject` to every EC2 role in the account so that the endpoint can fetch the files"
      ],
      "answerIndex": 0,
      "explanation": "The static website endpoint is accessed anonymously, so it requires **public read access through a bucket policy** (`s3:GetObject`) and **Block Public Access must be turned off**, otherwise the result is a 403 · Storage class is not a requirement for website hosting · Versioning is unrelated to serving a website · An IAM policy on a role has no effect on unauthenticated visitors"
    },
    {
      "q": "At a real estate agency, an employee accidentally deleted `report.pdf` from a versioning-enabled bucket by choosing Delete in the console without selecting any specific version. The file no longer appears in the object list. The team wants to restore the file as the current version **as quickly as possible and without re-uploading it**. What should the team do?",
      "options": [
        "Delete the latest version ID of `report.pdf` that is not a delete marker so that S3 rolls back to the version before it",
        "Delete the delete marker for `report.pdf` so that the previous version becomes the current version",
        "Use S3 Batch Replication to copy `report.pdf` from a backup bucket back to the source bucket",
        "Suspend versioning and then enable it again so that S3 creates a current version from the most recent stored data"
      ],
      "answerIndex": 1,
      "explanation": "A DELETE without a version ID creates a **delete marker** (the earlier versions remain). **Deleting the delete marker** makes the previous version current again immediately, with no re-upload · Deleting an actual version permanently removes data and is not a recovery method · Batch Replication requires an existing replication setup and backup bucket and is unnecessary here · Suspending and re-enabling versioning does not undo a delete marker"
    },
    {
      "q": "A fintech company's legal team reports that one version of `kyc-2024.csv` in a versioning-enabled bucket contains national ID data that was uploaded by mistake. The version must be **permanently removed from Amazon S3**. An engineer ran `aws s3 rm s3://kyc/kyc-2024.csv`, but the data in that version can still be recovered. What should the engineer do next?",
      "options": [
        "Run `aws s3 rm` again until a second delete marker removes the original version's data from the system",
        "Suspend versioning on the bucket and run `aws s3 rm` again so that the delete applies to all existing versions",
        "Call `delete-object` and specify the `--version-id` of that version, using the `s3:DeleteObjectVersion` permission",
        "Configure a lifecycle rule to transition that version to S3 Glacier Deep Archive so that it is encrypted and inaccessible"
      ],
      "answerIndex": 2,
      "explanation": "A permanent delete requires **DELETE with a version ID** (which needs `s3:DeleteObjectVersion`) · A delete without a version ID only adds another delete marker, and the original data remains · **Suspending versioning does not delete existing versions** · A lifecycle transition to Deep Archive still retains the data and incurs storage charges, so it is not a deletion"
    },
    {
      "q": "A DevOps team at a streaming platform wants to replicate data from the `media-us` bucket in us-east-1 to the `media-eu` bucket in eu-west-1 for disaster recovery. The team created the destination bucket, enabled versioning on the destination, and created an IAM role that S3 can assume, following the documentation. When the team saves the replication rule on the source bucket, it is rejected, even though both buckets are in the same account. How should the team fix this?",
      "options": [
        "Enable Transfer Acceleration on both buckets so that replication can use the inter-Region backbone network",
        "Turn off Block Public Access on the destination bucket, because S3 does not replicate to a bucket that is locked against public access",
        "Change the destination storage class to Standard-IA first, because a replication rule must specify a supported class",
        "Enable versioning on the source bucket as well, because replication requires versioning on both buckets"
      ],
      "answerIndex": 3,
      "explanation": "Replication requires **versioning to be enabled on both the source and the destination** (enabling it only on the destination is not enough) · Transfer Acceleration speeds up transfers and is not a replication requirement · Block Public Access is unrelated to replication (the destination should normally be private) · The destination storage class is an optional setting, not a required condition"
    },
    {
      "q": "A media company enabled Cross-Region Replication yesterday for disaster recovery. New objects are being copied to the destination, but the 2 TB of existing video files that were uploaded before the rule was enabled do not appear in the destination bucket. The team wants all existing files to be copied to the destination **without writing its own copy script**. What should the team do?",
      "options": [
        "Create an S3 Batch Replication job to replicate the existing objects according to the replication rule",
        "Wait for replication to sync the existing objects in the background, which typically completes within a few days after the rule is enabled",
        "Delete the replication rule and create a new one with the same options so that S3 re-evaluates all existing objects",
        "Configure a lifecycle rule on the source to transition the existing objects to the destination bucket in the other Region"
      ],
      "answerIndex": 0,
      "explanation": "After a rule is enabled, replication covers only **new objects**, and existing objects require **S3 Batch Replication** · Replication does not sync existing objects on its own, no matter how long you wait · Deleting and recreating the rule is not retroactive either · Lifecycle can only transition or expire objects within a single bucket and cannot copy across buckets"
    },
    {
      "q": "A platform team configures two replication rules: `bucket1` (us-east-1) to `bucket2` (eu-west-1), and `bucket2` to `bucket3` (ap-southeast-1). All buckets have versioning enabled and valid IAM roles. When a new object is written to `bucket1`, it is replicated to `bucket2` but never appears in `bucket3`. The team wants objects from the source to also reach `bucket3`. What should the team do?",
      "options": [
        "Enable delete marker replication on the `bucket2` rule so that objects that arrived through replication are forwarded to `bucket3`",
        "Add a replication rule directly from `bucket1` to `bucket3`",
        "Change the `bucket2` to `bucket3` rule to Same-Region Replication so that it supports objects that were received through replication",
        "Add the `bucket3` KMS key to the `bucket2` role, because replicated objects are encrypted and cannot be forwarded"
      ],
      "answerIndex": 1,
      "explanation": "S3 replication has **no chaining**: objects created by replication are not replicated again, so the team must configure **`bucket1` to `bucket3` directly** · Delete marker replication concerns copying delete markers, not forwarding objects · SRR and CRR do not chain either, so changing the type does not help · KMS can be an issue for encrypted objects but is not the reason objects are not forwarded"
    },
    {
      "q": "An e-commerce company has 8 buckets in ap-southeast-1, each storing access logs for a different service. The security team wants to automatically consolidate all logs into one central bucket in the same Region for analysis with Amazon Athena. There is no requirement to store data across Regions. Which feature is the **MOST direct fit without exceeding the requirements**?",
      "options": [
        "S3 Cross-Region Replication (CRR) to a central bucket in another Region for additional durability",
        "S3 Transfer Acceleration on the central bucket so that all services can write their logs to a single location faster",
        "S3 Same-Region Replication (SRR) from every bucket to the central bucket",
        "S3 Intelligent-Tiering on the source buckets so that S3 automatically moves objects into the central bucket"
      ],
      "answerIndex": 2,
      "explanation": "**SRR** replicates within the same Region, which suits log aggregation and incurs no cross-Region data transfer charges · CRR crosses Regions, which exceeds the requirement and adds cross-Region data transfer costs · Transfer Acceleration speeds up uploads into a single bucket and does not consolidate buckets · Intelligent-Tiering moves tiers within one bucket and does not copy objects to another bucket"
    },
    {
      "q": "A compliance team configures replication from bucket A to bucket B with delete marker replication enabled. An administrator then deletes one object version in A by specifying its `versionId` to remove data that should not be retained. The team does not want a mistaken delete at the source to propagate to the destination. What happens to the same version in B?",
      "options": [
        "The version in B is permanently deleted as well, because delete marker replication keeps B identical to A",
        "The version in B is replaced with a delete marker so that the object appears deleted but the original data can still be recovered",
        "The version in B is automatically moved to S3 Glacier Deep Archive to keep a copy according to the replication policy",
        "The version in B remains, because deletes that specify a version ID are not replicated"
      ],
      "answerIndex": 3,
      "explanation": "Delete marker replication is optional, and **deletes that specify a version ID are not replicated**, which prevents permanent deletions from propagating, so the version in B remains · Delete marker replication does not cover deletes that specify a version · B does not create a delete marker for a version-specific delete (delete markers result from deletes that do not specify a version) · There is no automatic move to Glacier"
    },
    {
      "q": "A bank must retain compliance documents for 7 years. The documents are accessed about once a year for audits, a retrieval time of 12 to 48 hours is acceptable, and the bank wants the **LOWEST possible storage cost**. The data must be stored across multiple AZs. Which storage class should the bank choose?",
      "options": [
        "S3 Glacier Deep Archive",
        "S3 Glacier Flexible Retrieval with Bulk retrieval when the documents need to be opened for the annual audit",
        "S3 Glacier Instant Retrieval, an archive class that stores data across multiple AZs and costs less than Standard-IA",
        "S3 One Zone-IA, which has a lower storage price than Standard-IA and provides immediate access during audits"
      ],
      "answerIndex": 0,
      "explanation": "**Deep Archive** is the cheapest option for long-term archives (Standard 12 hours / Bulk 48 hours, 180-day minimum) and matches the acceptable wait time · Flexible Retrieval has a higher storage price than Deep Archive · Glacier Instant Retrieval provides millisecond access, which is unnecessary and costs more · One Zone-IA stores data in a single AZ, which violates the multi-AZ requirement, and is not the lowest price"
    },
    {
      "q": "A hospital stores old X-ray images in Amazon S3. Doctors open an image about once a quarter to compare patient conditions. When an image is requested, it must display within milliseconds, with no restore wait. The finance team wants to reduce storage costs as much as possible compared to S3 Standard under this condition. Which storage class should the hospital choose?",
      "options": [
        "S3 Glacier Flexible Retrieval with Expedited retrieval, which takes a few minutes when a doctor makes a request",
        "S3 Glacier Instant Retrieval",
        "S3 Glacier Deep Archive with a restore performed in advance of each patient's scheduled appointment",
        "S3 Standard-IA, which provides immediate access and suits infrequently accessed data that must be retrieved quickly"
      ],
      "answerIndex": 1,
      "explanation": "**Glacier Instant Retrieval** is a low-cost archive class with millisecond access, suited to data accessed about once a quarter (90-day minimum) · Flexible Retrieval, even with Expedited, still requires a restore before reading and does not deliver millisecond access · Deep Archive takes 12-48 hours, and restoring in advance adds operational work and does not fit the requirement · Standard-IA also provides immediate access but has a higher storage cost than Instant Retrieval for rarely accessed data"
    },
    {
      "q": "A photo gallery application stores original images in S3 Standard and uses AWS Lambda to generate 3 thumbnail sizes from each original. The thumbnails are rarely opened, but they must display immediately when requested. If thumbnails are lost because an AZ fails, they can be re-created from the originals. The team wants the **LOWEST storage cost** for the thumbnails while keeping millisecond access. Which storage class should the team choose?",
      "options": [
        "S3 Standard-IA, which stores data across multiple AZs and costs less than Standard for infrequently accessed data",
        "S3 Glacier Flexible Retrieval, because the thumbnails can be regenerated and a restore wait is acceptable when they are needed",
        "S3 One Zone-IA",
        "S3 Glacier Deep Archive for the lowest storage price, regenerating the thumbnail each time a user views it"
      ],
      "answerIndex": 2,
      "explanation": "**One Zone-IA** stores data in a single AZ, costs less than Standard-IA, and provides millisecond access, which suits **re-creatable** data such as thumbnails (30-day minimum) · Standard-IA stores data across multiple AZs and costs more than necessary when the data can be regenerated · Glacier Flexible Retrieval requires a restore before reading, so images would not display immediately · Deep Archive requires waiting hours and conflicts with the requirement to display immediately"
    },
    {
      "q": "A retail company's data platform team has millions of objects in Amazon S3. Some objects are read daily, while others are untouched for months in an unpredictable pattern. The team does not want to analyze access patterns itself, does not want to manage lifecycle rules, and wants to avoid unpredictable retrieval charges when older data is read. Which option should the team choose?",
      "options": [
        "S3 Standard-IA with a lifecycle rule that transitions every object after 30 days, which is the standard setting",
        "S3 One Zone-IA to lower the storage cost of every object without defining any additional rules",
        "S3 Glacier Flexible Retrieval, which has a low storage price and supports Bulk retrieval when data must be read",
        "S3 Intelligent-Tiering, which automatically moves objects between access tiers"
      ],
      "answerIndex": 3,
      "explanation": "**Intelligent-Tiering** moves objects between tiers automatically based on usage, has a per-object monitoring fee but **no retrieval fee**, and requires no lifecycle management · Standard-IA charges a per-GB retrieval fee, which is expensive when data is read often, and requires you to define rules · One Zone-IA charges retrieval fees and loses data if the AZ fails · Glacier Flexible Retrieval requires a restore before reading, which does not suit randomly accessed data"
    },
    {
      "q": "A company's architect is evaluating the risk of data loss while choosing between S3 Standard for frequently used data and S3 Glacier Deep Archive for a 10-year archive. Executives are concerned that a cheaper class means lower data durability. Which statement is correct about the durability of these two classes?",
      "options": [
        "Both classes provide the same 99.999999999% (11 nines) durability, and the differences are in price and access",
        "Standard has higher durability than Deep Archive because frequently accessed data is checked and repaired more often",
        "Deep Archive has higher durability than Standard because S3 stores rarely accessed data in multiple Regions by default",
        "Both classes have the same durability only when versioning or replication is enabled on the bucket"
      ],
      "answerIndex": 0,
      "explanation": "All storage classes are designed for the same **11 nines of durability** (the One Zone classes lose data if the AZ is destroyed), and they differ in availability, price, minimum storage duration, and retrieval time · Access frequency does not affect durability · Deep Archive does not store data across Regions by default · Durability does not depend on versioning or replication (those add resilience against deletion or a Regional outage)"
    },
    {
      "q": "An engineer attaches an IAM policy that allows `s3:*` on the `finance-data` bucket to an analyst's role. The bucket administrator then adds a statement to the bucket policy, in the same account, that denies `s3:GetObject` for this role unless the request comes through a specified VPC endpoint. The analyst makes a GET request from a laptop over the internet. What is the result?",
      "options": [
        "The request succeeds, because the IAM policy is attached to a more specific identity and therefore takes precedence over the resource-based bucket policy",
        "The request is denied, because an explicit Deny in the bucket policy always overrides an Allow in the IAM policy",
        "The request succeeds, because both policies are in the same account, so S3 evaluates only the IAM policy and skips the bucket policy",
        "The result depends on which policy was created or modified most recently, and the newer policy is used instead of the other"
      ],
      "answerIndex": 1,
      "explanation": "In policy evaluation, an **explicit Deny** from any applicable policy always results in the request being denied (Deny overrides Allow), regardless of which policy was created first · There is no precedence based on being identity-based or resource-based · Same-account requests still evaluate IAM and bucket policies together · Creation time has no effect on evaluation"
    },
    {
      "q": "A healthcare company has multiple teams and partners who call the `patient-docs` bucket API by using SDKs, the CLI, and third-party tools, some of which are still configured to use HTTP. The compliance department requires that **every request that does not use TLS be denied** at the S3 level, without modifying every application or every IAM policy. What should the company do?",
      "options": [
        "Enable default encryption with SSE-S3 on the bucket so that S3 rejects requests that send data without encryption in transit",
        "Add a VPC endpoint policy that denies requests that do not use TLS, and have all applications and partners call through that endpoint",
        "Add a bucket policy that denies `s3:*` when the condition `aws:SecureTransport` is false",
        "Enable all 4 Block Public Access options on the bucket so that S3 rejects requests that do not use HTTPS"
      ],
      "answerIndex": 2,
      "explanation": "A **bucket policy** with a Deny and the condition `aws:SecureTransport` = false enforces HTTPS for every principal and every access path without changing each application · Default encryption protects data at rest and has nothing to do with TLS in transit · A VPC endpoint policy controls only traffic through that endpoint and does not cover partners calling from outside · Block Public Access controls public access and does not enforce HTTPS"
    }
  ]
};

export default topic;
