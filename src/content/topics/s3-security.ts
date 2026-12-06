import type { Topic } from "../types";

const topic: Topic = {
  "slug": "s3-security",
  "no": "11",
  "title": "Amazon S3 Security",
  "subtitle": "เจาะลึก Encryption, CORS, MFA Delete, Pre-Signed URLs, Access Points และ Object Lambda สำหรับ DVA-C02",
  "category": "storage",
  "icon": "Lock",
  "summary": "หัวข้อ Amazon S3 Security เป็นส่วนสำคัญที่ออกสอบบ่อยใน DVA-C02 (Security ครอบคลุมประมาณ 26% ของข้อสอบ) ครอบคลุมตั้งแต่ 4 วิธีการเข้ารหัส (SSE-S3, SSE-KMS, DSSE-KMS, SSE-C และ Client-Side Encryption), การบังคับเข้ารหัสด้วย bucket policy, S3 CORS, MFA Delete, Access Logs, Pre-Signed URLs, Access Points ไปจนถึง S3 Object Lambda จุดที่ออกสอบมักเป็น scenario ที่ถามว่าควรเลือกวิธีเข้ารหัสแบบไหน, header ที่ต้องส่ง, และความแตกต่างระหว่างแต่ละกลไก",
  "readMin": 22,
  "sections": [
    {
      "id": "encryption-overview",
      "no": "01",
      "title": "ภาพรวม S3 Encryption (4 วิธี + Client-Side)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Amazon S3 รองรับการเข้ารหัส object ได้หลายวิธี โดยแบ่งเป็น **Server-Side Encryption (SSE)** ที่ S3 เข้ารหัสให้ฝั่ง server และ **Client-Side Encryption** ที่ client เข้ารหัสเองก่อนส่งขึ้น S3 จุดที่ต้องจำคือ ตั้งแต่เดือนมกราคม 2023 เป็นต้นมา S3 จะเข้ารหัส object ใหม่ทุกชิ้นด้วย **SSE-S3 เป็นค่า default** โดยอัตโนมัติ"
        },
        {
          "type": "bulletList",
          "items": [
            "**SSE-S3** — S3-Managed Keys: S3 จัดการ key ให้เองด้วย **AES-256** (ค่า default ปัจจุบัน)",
            "**SSE-KMS** — AWS KMS-Managed Keys: ควบคุม key เองและ audit การใช้งานผ่าน **CloudTrail**",
            "**DSSE-KMS** — Dual-layer Server-Side Encryption with KMS: เข้ารหัส 2 ชั้น",
            "**SSE-C** — Customer-Provided Keys: ลูกค้าส่ง encryption key มาเองในแต่ละ request",
            "**Client-Side Encryption** — เข้ารหัสฝั่ง client เองก่อน upload (ใช้ Amazon S3 Client-Side Encryption Library)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ถามว่า \"วิธีไหนเป็น default encryption ของ S3\" คำตอบคือ **SSE-S3 (AES-256)** ถ้าถามว่า \"วิธีไหน audit ได้ว่าใครเรียกใช้ key เมื่อไหร่\" คำตอบคือ **SSE-KMS** (เพราะมี CloudTrail trail การเรียก KMS)",
          "title": "Tip ข้อสอบ"
        }
      ]
    },
    {
      "id": "sse-types-detail",
      "no": "02",
      "title": "เจาะลึก SSE-S3, SSE-KMS, DSSE-KMS",
      "blocks": [
        {
          "type": "subCard",
          "title": "SSE-S3 (Amazon S3-Managed Keys)",
          "desc": "เข้ารหัสฝั่ง server ด้วย key ที่ **Amazon S3 จัดการให้ทั้งหมด** (AES-256) เป็นค่า **default** ของทุก bucket ระบุผ่าน header `x-amz-server-side-encryption: AES256` ไม่ต้องดูแล key เอง แต่ก็ควบคุม/audit การใช้ key ไม่ได้"
        },
        {
          "type": "subCard",
          "title": "SSE-KMS (AWS KMS-Managed Keys)",
          "desc": "เข้ารหัสด้วย **AWS KMS key** ทำให้ควบคุมสิทธิ์ผ่าน key policy และ **audit ผ่าน CloudTrail** ได้ ระบุ header `aws:kms` ข้อควรระวัง: ทุกครั้งที่ upload/download จะเรียก **KMS API** ซึ่งมี quota และอาจโดน throttling"
        },
        {
          "type": "subCard",
          "title": "S3 Bucket Key (ลดการเรียก KMS)",
          "desc": "ฟีเจอร์ที่ให้ S3 สร้าง **bucket-level key** ไว้เข้ารหัส object ภายใน ลดจำนวนการเรียก **KMS API** ได้ถึง ~99% ช่วยลดค่าใช้จ่ายและปัญหา throttling เมื่อใช้ SSE-KMS กับ object จำนวนมาก"
        },
        {
          "type": "subCard",
          "title": "DSSE-KMS (Dual-layer)",
          "desc": "**Dual-layer** server-side encryption ด้วย KMS — เข้ารหัสข้อมูลสองชั้นเพื่อให้ตรงตามข้อกำหนด compliance ที่เข้มงวด (เช่นงานภาครัฐ)"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์บอกว่า S3 application เจอ **ThrottlingException หรือ 503 Slow Down** เวลาเข้าถึง object ที่เข้ารหัสด้วย KMS จำนวนมาก อย่าเพิ่งตอบว่าให้เปลี่ยนเป็น SSE-S3 ทันที คำตอบที่ถูกต้องตามคอร์สคือ **เปิด S3 Bucket Key** เพื่อลดการเรียก KMS API หรือขอเพิ่ม KMS quota",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "sse-c-client-side",
      "no": "03",
      "title": "SSE-C และ Client-Side Encryption",
      "blocks": [
        {
          "type": "subCard",
          "title": "SSE-C (Customer-Provided Keys)",
          "desc": "ลูกค้า **ส่ง encryption key มาเองในทุก request** (S3 ไม่เก็บ key) S3 ใช้ key เข้ารหัส/ถอดรหัสแล้วทิ้งทันที **บังคับใช้ HTTPS** และต้องแนบ key มากับทุกครั้งที่อ่าน/เขียน"
        },
        {
          "type": "subCard",
          "title": "Client-Side Encryption",
          "desc": "เข้ารหัสข้อมูล**ที่ฝั่ง client ก่อน**อัปโหลดขึ้น S3 (S3 เห็นเป็น ciphertext ล้วน) ลูกค้าจัดการ key และการเข้ารหัส/ถอดรหัสเองทั้งหมด"
        },
        {
          "type": "comparison",
          "headers": [
            "วิธี",
            "ใครจัดการ Key",
            "Header / ตำแหน่งเข้ารหัส",
            "จุดเด่น"
          ],
          "rows": [
            [
              "SSE-S3",
              "AWS (S3)",
              "x-amz-server-side-encryption: AES256",
              "default, ง่ายที่สุด"
            ],
            [
              "SSE-KMS",
              "ลูกค้า + KMS",
              "aws:kms",
              "control + audit ผ่าน CloudTrail"
            ],
            [
              "DSSE-KMS",
              "ลูกค้า + KMS",
              "aws:kms:dsse",
              "เข้ารหัส 2 ชั้น (compliance)"
            ],
            [
              "SSE-C",
              "ลูกค้า (ส่งมาเอง)",
              "key ใน HTTP header ต้อง HTTPS",
              "S3 ไม่เก็บ key"
            ],
            [
              "Client-Side",
              "ลูกค้า (ฝั่ง client)",
              "เข้ารหัสก่อน upload",
              "S3 ไม่เห็นข้อมูลจริง"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "คีย์เวิร์ดแยกข้อ: \"S3 must not store the key\" + \"HTTPS required\" + \"key in every request\" = **SSE-C** ส่วน \"encrypt before sending / S3 never sees plaintext\" = **Client-Side Encryption**",
          "title": "Tip ข้อสอบ"
        }
      ]
    },
    {
      "id": "default-encryption-enforce",
      "no": "04",
      "title": "Default Encryption & การบังคับเข้ารหัสด้วย Bucket Policy",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เราสามารถตั้ง **Default Encryption** ที่ระดับ bucket ได้ ซึ่งจะเข้ารหัส object ใหม่อัตโนมัติ แต่ถ้าต้องการ **บังคับ (enforce)** ให้ทุก object ต้องเข้ารหัสด้วยวิธีที่กำหนด หรือป้องกันไม่ให้ upload object ที่ไม่เข้ารหัส ต้องใช้ **Bucket Policy**"
        },
        {
          "type": "bulletList",
          "items": [
            "**ลำดับการประเมิน:** Bucket Policy ถูกประเมิน **ก่อน** Default Encryption setting",
            "ใช้ policy แบบ **Deny PutObject** ถ้า header การเข้ารหัสไม่ตรงเงื่อนไข",
            "เงื่อนไขใช้ key เช่น `s3:x-amz-server-side-encryption` หรือ `s3:x-amz-server-side-encryption-aws-kms-key-id`",
            "บังคับ SSE-C ได้ด้วยการเช็ค `s3:x-amz-server-side-encryption-customer-algorithm`"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "ถ้าต้องการบังคับ SSE-S3 ให้เปลี่ยนค่าเงื่อนไขเป็น `\"AES256\"` หรือถ้าต้องการ deny request ที่ไม่ระบุ header เลย สามารถใช้ `Null` condition กับ key `s3:x-amz-server-side-encryption` ได้",
          "title": "หมายเหตุ"
        }
      ]
    },
    {
      "id": "s3-cors",
      "no": "05",
      "title": "S3 CORS (Cross-Origin Resource Sharing)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CORS** เป็นกลไกความปลอดภัยของ web browser ที่อนุญาตให้ request ไปยัง origin อื่นได้ตามที่กำหนด **Origin** ประกอบด้วย scheme (protocol) + host (domain) + port การร้องขอข้าม origin (cross-origin) จะถูก browser บล็อกเว้นแต่ origin ปลายทางจะอนุญาตผ่าน CORS headers"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้า web app ที่ origin หนึ่งเรียก file จาก S3 ที่อีก origin หนึ่ง ต้องตั้งค่า **CORS ที่ S3 bucket ปลายทาง** (cross-origin bucket)",
            "Browser จะส่ง **preflight OPTIONS request** เพื่อถามก่อนว่า origin นี้ได้รับอนุญาตไหม",
            "S3 ตอบกลับด้วย header เช่น **Access-Control-Allow-Origin**, **Access-Control-Allow-Methods**",
            "ตั้งค่า CORS เป็น **JSON** (รูปแบบใหม่) หรือ XML (รูปแบบเดิม)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "เมื่อโจทย์บอกว่า web app บน bucket A เรียก asset จาก bucket B แล้วเจอ error \"CORS\" ในเบราว์เซอร์ คำตอบที่ถูกคือ **ไปตั้งค่า CORS ที่ bucket B (bucket ปลายทาง)** ไม่ใช่ bucket A และค่า AllowedOrigins ต้องตรงกับ origin ของ bucket A (รวม scheme/protocol ด้วย เช่น https:// ต้องตรง)",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "mfa-delete-access-logs",
      "no": "06",
      "title": "S3 MFA Delete & S3 Access Logs",
      "blocks": [
        {
          "type": "subCard",
          "title": "S3 MFA Delete",
          "desc": "บังคับใส่รหัส **MFA** เมื่อจะ **ลบ object version ถาวร** หรือปิด versioning เพื่อกันการลบโดยไม่ตั้งใจ/ประสงค์ร้าย ต้องเปิด **versioning** ก่อน และเปิด/ปิดได้เฉพาะ **root account** ผ่าน **CLI** เท่านั้น"
        },
        {
          "type": "subCard",
          "title": "S3 Access Logs",
          "desc": "บันทึก log ทุก request ที่เข้าถึง bucket ไปเก็บใน **bucket ปลายทางอีกใบ** (ห้ามชี้กลับ bucket เดิมเพราะจะเกิด loop) ใช้สำหรับ audit และวิเคราะห์การเข้าถึง"
        },
        {
          "type": "bulletList",
          "items": [
            "Access Logs ส่งแบบ **best-effort** — ส่วนใหญ่มาถึงภายในไม่กี่ชั่วโมง แต่ **ไม่รับประกันว่าครบหรือตรงเวลา** (อาจล่าช้า ซ้ำ หรือไม่มาเลย) จึงไม่ใช่ audit trail ที่สมบูรณ์ — ถ้าต้องการบันทึก API call ครบถ้วนให้ใช้ **CloudTrail data events**",
            "ปลายทางแบบ S3: **bucket ต้องอยู่ Region และ account เดียวกับ source bucket**, log เป็น text แบบ space-delimited, **ไม่มีค่าบริการส่ง log** จ่ายเฉพาะค่า storage ของไฟล์ log (query ได้ด้วย **Athena**)",
            "ปัจจุบันเลือกส่งไป **CloudWatch Logs** ได้ด้วย (structured JSON, query ด้วย Logs Insights, เข้ารหัสด้วย KMS ได้, รวมข้าม account/Region ได้) แต่คิดค่า ingestion ตามเรท CloudWatch vended logs",
            "การเปิด/เปลี่ยน logging ใช้เวลาสักพักกว่าจะมีผลเต็มที่ (ประมาณ 1 ชั่วโมง)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "MFA Delete **ตั้งค่าได้ผ่าน CLI เท่านั้น** และ **เฉพาะ root user** ถ้าโจทย์บอกว่า IAM admin ใช้ Console เปิด MFA Delete ไม่ได้ นั่นคือพฤติกรรมปกติ ไม่ใช่ bug และอย่าลืมว่าต้อง **เปิด Versioning ก่อน**",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "presigned-urls",
      "no": "07",
      "title": "S3 Pre-Signed URLs",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Pre-Signed URL** คือ URL ชั่วคราวที่สร้างขึ้นเพื่อให้ผู้รับ download หรือ upload object ได้โดย **สืบทอดสิทธิ์ (permissions) ของผู้สร้าง URL** มีอายุจำกัด (expiration) ใช้สำหรับให้สิทธิ์ชั่วคราวแก่ผู้ที่ไม่มี AWS credentials"
        },
        {
          "type": "bulletList",
          "items": [
            "ผู้ที่ได้ pre-signed URL จะมี **สิทธิ์เท่ากับ IAM principal ที่สร้าง URL** สำหรับ GET หรือ PUT นั้น",
            "กำหนด **expiration** ได้: ผ่าน **S3 Console** = 1 นาที ถึง 12 ชั่วโมง, ผ่าน **CLI/SDK** = สูงสุด **168 ชั่วโมง (7 วัน)**",
            "Use case: ให้เฉพาะ user ที่ login แล้วดาวน์โหลดไฟล์จาก bucket ที่ private, ให้ user อัปโหลดไฟล์ไปยัง path ที่กำหนด, ให้ดาวน์โหลด premium content ชั่วคราว",
            "สร้างได้ด้วย **AWS SDK หรือ CLI**"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เมื่อโจทย์ต้องการให้ผู้ใช้ที่ไม่มี AWS account ดาวน์โหลด/อัปโหลด object แบบ private ชั่วคราว และให้ใช้สิทธิ์ของ application/user ที่สร้าง URL คำตอบคือ **Pre-Signed URL** จำตัวเลขสำคัญ: CLI/SDK สร้างได้ยาวสุด **7 วัน (168 ชม.)**",
          "title": "Tip ข้อสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**CLI**: `aws s3 presign s3://bucket/key` ค่า default หมดอายุ **3600 วินาที (1 ชม.)** ปรับด้วย **`--expires-in`** ได้สูงสุด **604800 วินาที (7 วัน)**",
            "presigned URL ใช้สิทธิ์ของ **ผู้ที่สร้าง URL** (ถ้าสิทธิ์ของผู้สร้างถูกเพิกถอน URL ก็ใช้ไม่ได้)"
          ]
        }
      ]
    },
    {
      "id": "access-points",
      "no": "08",
      "title": "S3 Access Points",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**S3 Access Points** ช่วยให้จัดการ access control ของ bucket ขนาดใหญ่ที่มีหลาย use case ได้ง่ายขึ้น แทนที่จะมี bucket policy เดียวที่ซับซ้อนมาก เราสร้าง access point แยกตาม use case โดยแต่ละ access point มี **DNS name และ policy ของตัวเอง**"
        },
        {
          "type": "bulletList",
          "items": [
            "แต่ละ access point มี **own access point policy** (คล้าย bucket policy) จัดการง่ายในระดับขนาดใหญ่",
            "ตัวอย่าง: access point หนึ่งให้สิทธิ์ R/W ที่ prefix /finance อีกอันให้ R/W ที่ /sales",
            "มี **DNS name เฉพาะ** (Internet origin หรือ VPC origin)",
            "**VPC Origin:** จำกัดให้เข้าถึง access point ได้จากภายใน VPC เท่านั้น ต้องสร้าง **VPC Endpoint** เพื่อเข้าถึง และ VPC Endpoint Policy ต้องอนุญาตการเข้าถึง target bucket + access point"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Access Point ช่วยให้ security policy เรียบง่ายขึ้น เราย้าย logic การให้สิทธิ์ที่ซับซ้อนจาก bucket policy เดียวไปยัง access point policy หลายๆ ตัว แต่ละตัวดูแล use case ของตัวเอง",
          "title": "หมายเหตุ"
        }
      ]
    },
    {
      "id": "object-lambda",
      "no": "09",
      "title": "S3 Object Lambda",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**S3 Object Lambda** ใช้ **AWS Lambda function** เพื่อ **แปลงข้อมูลของ object ตอนที่ถูกเรียก (GET/HEAD/LIST)** ก่อนส่งกลับไปยัง application โดยใช้ข้อมูลจริงเพียงชุดเดียวใน S3 แต่ให้แต่ละ application เห็นมุมมองข้อมูลที่ต่างกันได้ ทำงานร่วมกับ **S3 Access Point** เสมอ"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องสร้าง **S3 Access Point** ก่อน แล้วสร้าง **Object Lambda Access Point** ที่ชี้ไปยัง access point นั้น",
            "Use case: **redact** ข้อมูลส่วนบุคคล (PII) สำหรับ analytics, **convert** รูปแบบไฟล์ (XML→JSON), **resize/watermark** รูปภาพแบบ on-the-fly, เติมข้อมูลจากฐานข้อมูลอื่น",
            "ข้อดี: ไม่ต้องเก็บข้อมูลหลายชุด (single source of truth) ลดการทำ derivative copies"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "สถานะ service (พ.ย. 2025)",
          "body": "AWS แจ้งว่าตั้งแต่ **7 พฤศจิกายน 2025** S3 Object Lambda เปิดให้เฉพาะ **ลูกค้าเดิมที่ใช้อยู่แล้ว** (และ APN partner บางราย) ลูกค้าใหม่เปิดใช้ไม่ได้ — แต่ยังเป็นหัวข้อในคอร์ส/ข้อสอบ ให้จำ concept: Lambda แปลงข้อมูลตอน GET/LIST/HEAD ผ่าน **Object Lambda Access Point** ที่ผูกกับ supporting access point (ตรวจสอบจาก docs.aws.amazon.com/AmazonS3/latest/userguide/transforming-objects.html)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์บอกว่า \"ต้องการให้ analytics app เห็นข้อมูลที่ลบ PII ออก แต่ marketing app เห็นข้อมูลเต็ม โดยใช้ object เดียวกัน ไม่อยากทำสำเนาหลายชุด\" คำตอบคือ **S3 Object Lambda** (ใช้ Lambda redact ตอน GET) อย่าสับสนกับ Access Point ธรรมดา ซึ่งแค่จัดการ access ไม่ได้แปลงข้อมูล",
          "title": "Tip ข้อสอบ"
        }
      ]
    },
    {
      "id": "object-lock-vault-lock",
      "no": "10",
      "title": "S3 Object Lock & Glacier Vault Lock (WORM)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**WORM (Write Once Read Many)** คือรูปแบบการเก็บข้อมูลที่เขียนครั้งเดียวแล้ว **ห้ามแก้ไข/ลบ** ภายในระยะเวลาที่กำหนด ใช้สำหรับงาน compliance และกันข้อมูลถูกลบโดยไม่ตั้งใจหรือโดย ransomware ใน S3 มี 2 กลไกหลักคือ **S3 Object Lock** และ **S3 Glacier Vault Lock**"
        },
        {
          "type": "heading",
          "text": "S3 Object Lock"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้อง **เปิด Versioning** ก่อนจึงจะใช้ Object Lock ได้ (lock ทำงานระดับ **object version**)",
            "ป้องกันไม่ให้ **object version** ถูกลบหรือเขียนทับภายในช่วงเวลาที่กำหนด",
            "**Retention mode: Compliance** — ไม่มีใครลบหรือเขียนทับ version ได้ **รวมถึง root user** ด้วย, เปลี่ยน retention mode ไม่ได้ และ **ลดระยะเวลา retention ไม่ได้**",
            "**Retention mode: Governance** — user ทั่วไปลบ/เขียนทับ/เปลี่ยน lock ไม่ได้ แต่ user ที่มี IAM permission พิเศษ **`s3:BypassGovernanceRetention`** (และส่ง header `x-amz-bypass-governance-retention:true`) สามารถ override ได้",
            "**Retention Period** — ป้องกัน object ตามระยะเวลาที่กำหนด (ขยายเวลาได้ แต่ใน Compliance mode ลดเวลาไม่ได้)",
            "**Legal Hold** — ป้องกัน object **แบบไม่มีกำหนดเวลา (indefinite)** โดยไม่ขึ้นกับ retention period ใส่/ถอดได้โดย user ที่มี permission **`s3:PutObjectLegalHold`**"
          ]
        },
        {
          "type": "heading",
          "text": "S3 Glacier Vault Lock"
        },
        {
          "type": "paragraph",
          "text": "**Glacier Vault Lock** ใช้กำหนด **Vault Lock Policy** (เช่น ห้ามลบ archive ที่อายุน้อยกว่า 365 วัน) บน Glacier vault เมื่อ **lock policy แล้ว policy จะไม่สามารถแก้ไขหรือลบได้อีก (immutable)** โดยใครก็ตาม เหมาะกับ compliance และการเก็บข้อมูลระยะยาว (data retention) ขั้นตอนคือ initiate lock (ได้ lock ID และมีเวลา 24 ชั่วโมงทดสอบ) แล้ว complete lock"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "Compliance mode",
            "Governance mode",
            "Legal Hold"
          ],
          "rows": [
            [
              "ใครลบ/เขียนทับได้",
              "ไม่มีใครเลย (รวม root)",
              "เฉพาะผู้มี `s3:BypassGovernanceRetention`",
              "ไม่มีใครจนกว่าจะถอด legal hold"
            ],
            [
              "ระยะเวลา",
              "ตาม retention period",
              "ตาม retention period",
              "ไม่มีกำหนด (indefinite)"
            ],
            [
              "ลดเวลา/เปลี่ยน mode",
              "ไม่ได้",
              "ได้ (ถ้ามีสิทธิ์ bypass)",
              "ถอดได้ด้วย `s3:PutObjectLegalHold`"
            ],
            [
              "Use case",
              "กฎหมาย/regulation เข้มงวด",
              "ทดสอบ retention ก่อน หรือให้ admin ยกเว้นได้",
              "คดีความ/การสอบสวนที่ไม่รู้วันจบ"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "ถ้าโจทย์บอกว่า **\"ห้ามใครลบได้เลยแม้แต่ root\"** -> **Compliance mode**; ถ้า **\"admin บางคนต้อง override ได้\"** -> **Governance mode**; ถ้า **\"ไม่รู้ว่าต้องเก็บนานเท่าไร\"** -> **Legal Hold**; ถ้าเป็น **Glacier vault + policy ที่แก้ไม่ได้อีก** -> **Glacier Vault Lock** และอย่าลืมว่า Object Lock ต้อง **เปิด Versioning** เสมอ"
        }
      ]
    },
    {
      "id": "exam-summary",
      "no": "11",
      "title": "สรุปประเด็นออกสอบ (Exam Cram)",
      "blocks": [
        {
          "type": "heading",
          "text": "Keywords ที่ต้องจำเพื่อแยกคำตอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Default + ง่ายสุด** = SSE-S3 (AES256)",
            "**ต้องการ audit ใครใช้ key / control key** = SSE-KMS",
            "**KMS throttling / 503 SlowDown** = เปิด S3 Bucket Key",
            "**compliance double encryption** = DSSE-KMS",
            "**ลูกค้าส่ง key เองทุก request + HTTPS** = SSE-C",
            "**ให้สิทธิ์ชั่วคราว download/upload ใช้ permission ผู้สร้าง** = Pre-Signed URL (CLI/SDK ได้สูงสุด 7 วัน)",
            "**Browser cross-origin error เรียกไฟล์จากอีก bucket** = ตั้ง CORS ที่ bucket ปลายทาง",
            "**ป้องกันลบถาวร + ปิด versioning** = MFA Delete (root + CLI เท่านั้น, ต้องเปิด versioning ก่อน)",
            "**จัดการ access หลาย use case บน bucket ใหญ่ + VPC only** = S3 Access Points",
            "**แปลง/redact/resize ข้อมูลตอน GET** = S3 Object Lambda"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "อย่าสับสน: bucket policy ถูกประเมินก่อน default encryption; CORS ตั้งที่ bucket ปลายทาง (ไม่ใช่ต้นทาง); MFA Delete ใช้ root + CLI เท่านั้น; SSE-C บังคับ HTTPS และทำผ่าน Console ไม่ได้; Object Lambda ต้องมี Access Point เสมอ",
          "title": "กับดักที่เจอบ่อย"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทต้องการตรวจสอบ (audit) ได้ว่าใครเรียกใช้ encryption key เพื่อถอดรหัส object ใน S3 เมื่อไหร่ และต้องการควบคุม key rotation เอง ควรใช้วิธีเข้ารหัสแบบใด",
      "options": [
        "SSE-S3",
        "SSE-KMS",
        "SSE-C",
        "Client-Side Encryption"
      ],
      "answerIndex": 1,
      "explanation": "SSE-KMS ใช้ AWS KMS จัดการ key ทำให้สามารถควบคุม key และ audit การเรียกใช้ key ได้ผ่าน CloudTrail (เห็น GenerateDataKey/Decrypt) ส่วน SSE-S3 ไม่ให้ control/audit ระดับนี้"
    },
    {
      "q": "Application เก็บ object เข้ารหัสด้วย SSE-KMS และมี traffic การ GET/PUT สูงมาก เริ่มเจอ error ThrottlingException จาก KMS ควรแก้ไขอย่างไรให้กระทบน้อยที่สุด",
      "options": [
        "เปิด S3 Bucket Key เพื่อลดจำนวนการเรียก KMS API",
        "เปลี่ยนทุก object เป็น SSE-C",
        "ปิดการเข้ารหัสทั้งหมด",
        "ย้าย bucket ไป region อื่น"
      ],
      "answerIndex": 0,
      "explanation": "S3 Bucket Key ลดจำนวนการเรียก KMS API ได้ถึงราว 99% โดย S3 สร้าง bucket-level key ลด API call ที่ทำให้เกิด throttling โดยไม่ต้องเปลี่ยนวิธีเข้ารหัส"
    },
    {
      "q": "ลูกค้าต้องการให้ S3 ไม่จัดเก็บ encryption key เลย และจะส่ง key มาเองในทุก request ข้อใดถูกต้องเกี่ยวกับ SSE-C",
      "options": [
        "ต้องใช้ HTTPS เสมอ เพราะส่ง key ไปกับ request",
        "ตั้งค่าได้ผ่าน S3 Console ได้ง่าย",
        "S3 จะเก็บ key ไว้ใน KMS",
        "ไม่จำเป็นต้องส่ง key เมื่อ GET object"
      ],
      "answerIndex": 0,
      "explanation": "SSE-C ลูกค้าส่ง key มาเองในทุก request (ทั้ง PUT และ GET) S3 ใช้แล้วทิ้งไม่จัดเก็บ และต้องใช้ HTTPS เสมอเพราะส่ง key ไปกับ request ทำผ่าน Console ไม่ได้ ต้องใช้ CLI/SDK"
    },
    {
      "q": "Web application ที่ host บน https://app.example.com พยายามโหลดไฟล์ JavaScript จาก S3 bucket อีกตัว แต่ browser แสดง CORS error ควรแก้ไขที่ใด",
      "options": [
        "ตั้งค่า CORS ที่ bucket ของ app.example.com",
        "ตั้งค่า CORS ที่ S3 bucket ปลายทางที่เก็บไฟล์ JavaScript",
        "ปิด HTTPS ที่ทั้งสอง bucket",
        "เพิ่ม IAM role ให้ browser"
      ],
      "answerIndex": 1,
      "explanation": "CORS ต้องตั้งที่ bucket ปลายทาง (cross-origin bucket ที่เก็บ resource) โดยระบุ AllowedOrigins ให้ตรงกับ origin ต้นทาง (รวม scheme https) เพื่อให้ S3 ตอบ Access-Control-Allow-Origin กลับมา"
    },
    {
      "q": "ต้องการบังคับให้ทุก object ที่ upload เข้า bucket ต้องเข้ารหัสด้วย SSE-KMS เท่านั้น ถ้าไม่ระบุให้ปฏิเสธ ควรทำอย่างไร",
      "options": [
        "เปิด Default Encryption อย่างเดียวก็พอ",
        "เปิด Versioning",
        "ใช้ MFA Delete",
        "ใช้ Bucket Policy ที่ Deny s3:PutObject เมื่อ header การเข้ารหัสไม่เท่ากับ aws:kms"
      ],
      "answerIndex": 3,
      "explanation": "Default Encryption แค่เข้ารหัสให้อัตโนมัติแต่ไม่บังคับ/ปฏิเสธ การ enforce ที่แท้จริงทำด้วย Bucket Policy แบบ Deny PutObject เมื่อ condition s3:x-amz-server-side-encryption ไม่ตรง โดย Bucket Policy ถูกประเมินก่อน Default Encryption"
    },
    {
      "q": "ต้องการให้ผู้ใช้ที่ไม่มี AWS credentials สามารถ download ไฟล์ private จาก S3 ได้ชั่วคราวเป็นเวลา 2 ชั่วโมง โดยใช้สิทธิ์ของ application ควรใช้สิ่งใด",
      "options": [
        "เปิด bucket เป็น public",
        "ส่ง IAM access key ให้ผู้ใช้",
        "S3 Access Point แบบ public",
        "S3 Pre-Signed URL ที่กำหนด expiration"
      ],
      "answerIndex": 3,
      "explanation": "Pre-Signed URL ให้สิทธิ์ชั่วคราวตามสิทธิ์ของผู้สร้าง URL และกำหนด expiration ได้ เหมาะกับการให้ผู้ใช้ที่ไม่มี credentials ดาวน์โหลด object แบบ private โดยไม่ต้องเปิด public"
    },
    {
      "q": "ระยะเวลาหมดอายุสูงสุดของ S3 Pre-Signed URL ที่สร้างผ่าน AWS SDK/CLI คือเท่าใด",
      "options": [
        "7 วัน (168 ชั่วโมง)",
        "1 ชั่วโมง",
        "12 ชั่วโมง",
        "30 วัน"
      ],
      "answerIndex": 0,
      "explanation": "Pre-Signed URL ที่สร้างผ่าน CLI/SDK ตั้ง expiration ได้สูงสุด 168 ชั่วโมง (7 วัน) ส่วนที่สร้างผ่าน S3 Console จะได้ระหว่าง 1 นาที ถึง 12 ชั่วโมงเท่านั้น"
    },
    {
      "q": "ข้อใดเป็นข้อกำหนดของการเปิดใช้งาน S3 MFA Delete",
      "options": [
        "เปิดได้โดย IAM user ใดก็ได้ผ่าน Console",
        "ต้องเปิด Versioning ก่อน และเปิดได้เฉพาะ root account ผ่าน CLI",
        "ไม่ต้องเปิด Versioning",
        "ใช้กับ bucket ที่ไม่มี object เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "MFA Delete ต้องเปิด Versioning ก่อน และตั้งค่าได้เฉพาะ root account (bucket owner) ผ่าน CLI เท่านั้น ไม่สามารถทำผ่าน Console หรือโดย IAM user ทั่วไป ใช้ป้องกันการลบ version ถาวรและการปิด versioning"
    },
    {
      "q": "องค์กรต้องการให้ analytics team เห็นข้อมูลที่ถูกลบ PII ออก ขณะที่ team อื่นเห็นข้อมูลเต็ม โดยใช้ object เดียวกันใน S3 และไม่ต้องการเก็บสำเนาหลายชุด ควรใช้บริการใด",
      "options": [
        "S3 Access Point ธรรมดา",
        "S3 Replication",
        "S3 Object Lambda",
        "CloudFront"
      ],
      "answerIndex": 2,
      "explanation": "S3 Object Lambda ใช้ Lambda แปลงข้อมูลตอน GET (เช่น redact PII) ทำให้แต่ละ application เห็นมุมมองข้อมูลต่างกันจาก object เดียวกัน โดยไม่ต้องเก็บสำเนาหลายชุด Access Point ธรรมดาแค่จัดการ access ไม่แปลงข้อมูล"
    },
    {
      "q": "Bucket ขนาดใหญ่มีหลาย use case (finance, sales) ต้องการให้แต่ละทีมมี policy การเข้าถึงเฉพาะ prefix ของตน และบางทีมเข้าถึงได้จาก VPC เท่านั้น ควรใช้สิ่งใด",
      "options": [
        "Bucket Policy เดียวที่ซับซ้อน",
        "S3 Access Points ที่มี policy และ origin (VPC) ของแต่ละตัว",
        "หลาย bucket แยกกัน",
        "IAM group เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "S3 Access Points ออกแบบมาเพื่อจัดการ access ของ bucket ใหญ่หลาย use case โดยแต่ละ access point มี policy และ DNS name ของตัวเอง สามารถตั้งเป็น VPC origin เพื่อจำกัดการเข้าถึงจากภายใน VPC ได้"
    },
    {
      "q": "header ใดที่ต้องระบุเมื่อต้องการ upload object โดยใช้ SSE-S3 อย่างชัดเจน",
      "options": [
        "x-amz-server-side-encryption: aws:kms",
        "x-amz-server-side-encryption: aws:kms:dsse",
        "x-amz-server-side-encryption-customer-algorithm: AES256",
        "x-amz-server-side-encryption: AES256"
      ],
      "answerIndex": 3,
      "explanation": "SSE-S3 ใช้ AES-256 โดย header คือ x-amz-server-side-encryption: AES256 ส่วน aws:kms = SSE-KMS, aws:kms:dsse = DSSE-KMS และ customer-algorithm ใช้กับ SSE-C"
    },
    {
      "q": "บริษัทมีข้อกำหนด compliance ที่ต้องการเข้ารหัสข้อมูลแบบสองชั้น (double-layer) โดยใช้ KMS ควรใช้วิธีใด",
      "options": [
        "SSE-S3",
        "DSSE-KMS",
        "SSE-C",
        "Client-Side Encryption"
      ],
      "answerIndex": 1,
      "explanation": "DSSE-KMS (Dual-layer Server-Side Encryption with KMS) เข้ารหัสข้อมูลสองชั้นด้วย KMS เหมาะกับงานที่มีข้อกำหนด compliance สูง โดยใช้ header x-amz-server-side-encryption: aws:kms:dsse"
    },
    {
      "q": "เมื่อตั้งค่า S3 Access Logs ควรตั้ง target bucket (bucket ที่เก็บ log) อย่างไร",
      "options": [
        "ตั้งเป็น bucket อื่น เพื่อหลีกเลี่ยง logging loop",
        "ตั้งเป็น bucket เดียวกับ bucket ที่กำลัง monitor",
        "ห้ามอยู่ใน region เดียวกัน",
        "ต้องเปิด public access"
      ],
      "answerIndex": 0,
      "explanation": "ต้องตั้ง target bucket เป็น bucket อื่น (คนละ bucket กับที่ monitor) เพราะถ้าตั้งเป็น bucket เดียวกัน การเขียน log จะสร้าง request ที่ถูก log ซ้ำไม่รู้จบ เกิด logging loop"
    },
    {
      "q": "ข้อใดอธิบาย Client-Side Encryption ได้ถูกต้องที่สุด",
      "options": [
        "Client เข้ารหัสข้อมูลเองก่อน upload และ S3 ไม่เห็น plaintext",
        "S3 เข้ารหัสข้อมูลให้ฝั่ง server หลังรับ object",
        "ต้องใช้ KMS key policy เสมอ",
        "เปิดผ่าน bucket default encryption"
      ],
      "answerIndex": 0,
      "explanation": "Client-Side Encryption คือ client เข้ารหัสข้อมูลเองก่อนส่งขึ้น S3 และถอดรหัสเองหลังดึงลงมา S3 ไม่เคยเห็นข้อมูล plaintext และไม่รู้ว่า object ถูกเข้ารหัส ลูกค้าจัดการ key เองทั้งหมด"
    },
    {
      "q": "Pre-Signed URL ที่สร้างโดย IAM user ที่มีสิทธิ์ GetObject จะให้ผู้รับ URL ทำอะไรได้",
      "options": [
        "Download object นั้นได้ตามสิทธิ์ของผู้สร้าง URL ภายในเวลาที่กำหนด",
        "ลบ object ใน bucket",
        "เปลี่ยน bucket policy",
        "เข้าถึงทุก object ใน account"
      ],
      "answerIndex": 0,
      "explanation": "Pre-Signed URL สืบทอดสิทธิ์ของผู้สร้าง URL สำหรับ operation นั้น (เช่น GetObject) ผู้รับจึง download object ที่ระบุได้ภายใน expiration เท่านั้น ไม่ได้สิทธิ์อื่นเกินกว่าที่ระบุใน URL"
    },
    {
      "q": "เมื่อต้องการเข้าถึง S3 Access Point ที่ตั้งค่าเป็น VPC origin จาก resource ภายใน VPC ต้องมีสิ่งใด",
      "options": [
        "Internet Gateway",
        "NAT Gateway เท่านั้น",
        "VPC Endpoint ที่มี policy อนุญาตการเข้าถึง bucket และ access point",
        "Public IP บน access point"
      ],
      "answerIndex": 2,
      "explanation": "Access Point แบบ VPC origin เข้าถึงได้เฉพาะภายใน VPC ผ่าน VPC Endpoint โดย VPC Endpoint Policy ต้องอนุญาตการเข้าถึงทั้ง target bucket และ access point จึงจะใช้งานได้"
    },
    {
      "q": "ลำดับการประเมินระหว่าง Bucket Policy และ Default Encryption setting เป็นอย่างไรเมื่อ object ถูก upload",
      "options": [
        "Default Encryption ถูกประเมินก่อน Bucket Policy",
        "Bucket Policy ถูกประเมินก่อน Default Encryption",
        "ทั้งคู่ถูกประเมินพร้อมกันเสมอ",
        "ไม่มีการประเมินทั้งคู่"
      ],
      "answerIndex": 1,
      "explanation": "Bucket Policy ถูกประเมินก่อน Default Encryption setting ดังนั้นถ้า policy Deny request ที่ไม่ระบุ header เข้ารหัส request นั้นจะถูกปฏิเสธก่อนที่ default encryption จะมามีบทบาท"
    },
    {
      "q": "ตั้งแต่เดือนมกราคม 2023 S3 เข้ารหัส object ใหม่ทุกชิ้นด้วยวิธีใดเป็นค่า default",
      "options": [
        "SSE-KMS",
        "SSE-C",
        "SSE-S3 (AES-256)",
        "ไม่เข้ารหัสเลยเว้นแต่จะระบุ"
      ],
      "answerIndex": 2,
      "explanation": "ตั้งแต่ ม.ค. 2023 S3 เข้ารหัส object ใหม่ทุกชิ้นด้วย SSE-S3 (AES-256) โดยอัตโนมัติเป็นค่า default โดยไม่มีค่าใช้จ่ายเพิ่มและไม่กระทบ performance"
    },
    {
      "q": "browser ส่ง request แบบใดก่อนทำ cross-origin request จริงเพื่อตรวจว่า origin ได้รับอนุญาตหรือไม่",
      "options": [
        "HEAD request",
        "DELETE request",
        "Preflight OPTIONS request",
        "CONNECT request"
      ],
      "answerIndex": 2,
      "explanation": "ใน CORS browser จะส่ง preflight OPTIONS request ก่อนเพื่อถามว่า origin/method/header นั้นได้รับอนุญาตหรือไม่ ถ้า S3 ตอบ Access-Control-Allow-* ที่เหมาะสม browser จึงจะส่ง request จริงต่อไป"
    },
    {
      "q": "use case ใดเหมาะสมที่สุดสำหรับ S3 Object Lambda",
      "options": [
        "จำกัดการเข้าถึง bucket จาก VPC เท่านั้น",
        "เข้ารหัส object สองชั้นด้วย KMS",
        "Resize หรือ watermark รูปภาพแบบ on-the-fly ตอน GET โดยไม่เก็บสำเนา",
        "บังคับ MFA ก่อนลบ object"
      ],
      "answerIndex": 2,
      "explanation": "S3 Object Lambda เหมาะกับการแปลงข้อมูลตอน GET เช่น resize/watermark รูปภาพ, redact PII, แปลงรูปแบบไฟล์ โดยใช้ object ต้นฉบับชุดเดียวไม่ต้องเก็บสำเนา derivative ส่วนตัวเลือกอื่นเป็นหน้าที่ของ Access Point VPC, DSSE-KMS, และ MFA Delete"
    },
    {
      "q": "บริษัทการเงินต้องเก็บ statement ลูกค้าใน S3 เป็นเวลา 7 ปีตามกฎหมาย โดยกำหนดว่า ไม่มีใครลบหรือแก้ไขได้ระหว่างนั้น แม้แต่ root user ของบัญชี ควรตั้งค่าอย่างไร",
      "options": [
        "เปิด Versioning + S3 Object Lock แบบ Compliance mode retention 7 ปี",
        "เปิด MFA Delete บน bucket",
        "เปิด Versioning + S3 Object Lock แบบ Governance mode retention 7 ปี",
        "ใช้ bucket policy Deny s3:DeleteObject ทุก principal"
      ],
      "answerIndex": 0,
      "explanation": "**Compliance mode** ป้องกันไม่ให้ใครลบ/เขียนทับ object version ได้ **รวมถึง root** และลดเวลา retention ไม่ได้ จึงตรงโจทย์ (Object Lock ต้องเปิด Versioning ก่อน) Governance mode ยังให้ผู้ที่มี `s3:BypassGovernanceRetention` override ได้; MFA Delete แค่บังคับ MFA ซึ่ง root ยังลบได้; bucket policy สามารถถูกแก้ไขโดย admin/root ได้ภายหลังจึงไม่ใช่ WORM จริง"
    },
    {
      "q": "ทีมกฎหมายแจ้งว่า object บางชิ้นใน S3 เกี่ยวข้องกับคดีความที่ยังไม่รู้ว่าจะจบเมื่อไร ต้องป้องกันไม่ให้ object เหล่านี้ถูกลบจนกว่าทีมกฎหมายจะแจ้งยกเลิก โดย bucket เปิด Object Lock ไว้แล้ว ควรทำอย่างไร",
      "options": [
        "ใส่ Legal Hold บน object version นั้น โดยผู้ใช้ที่มีสิทธิ์ s3:PutObjectLegalHold",
        "ตั้ง retention period แบบ Compliance mode 100 ปี",
        "ย้าย object ไป S3 Glacier Deep Archive",
        "เปิด S3 Access Logs เพื่อติดตามการลบ"
      ],
      "answerIndex": 0,
      "explanation": "**Legal Hold** ป้องกัน object แบบ **ไม่มีกำหนดเวลา** และไม่ขึ้นกับ retention period ถอดออกได้เมื่อคดีจบโดยผู้มีสิทธิ์ `s3:PutObjectLegalHold` การตั้ง Compliance 100 ปีจะลดเวลาลงไม่ได้เมื่อคดีจบ; Glacier Deep Archive เป็นแค่ storage class ไม่ได้กันการลบ; Access Logs แค่บันทึก ไม่ได้ป้องกัน"
    },
    {
      "q": "องค์กรเก็บ archive ระยะยาวใน S3 Glacier vault และต้องการบังคับ policy 'ห้ามลบ archive ที่อายุน้อยกว่า 5 ปี' ที่ไม่มีใครแก้ไขหรือลบ policy นี้ได้ในอนาคตเพื่อผ่าน audit ควรใช้อะไร",
      "options": [
        "Glacier Vault Lock policy แล้ว complete lock",
        "IAM policy ที่ Deny glacier:DeleteArchive",
        "S3 Lifecycle rule",
        "Glacier Vault Access Policy ทั่วไป"
      ],
      "answerIndex": 0,
      "explanation": "**Glacier Vault Lock** เมื่อ lock policy แล้ว (initiate + complete ภายใน 24 ชม.) policy จะ **immutable** ไม่มีใครแก้ไขหรือลบได้ เหมาะกับ compliance IAM policy และ Vault Access Policy ทั่วไปยังถูก admin แก้ไขได้ภายหลัง; Lifecycle rule ใช้ย้าย/หมดอายุ object ไม่ได้ป้องกันการลบ"
    },
    {
      "q": "ทีมเปิด S3 Server Access Logging ให้ bucket ข้อมูลลูกค้า แล้วพบว่าบาง request ไม่ปรากฏใน log ที่ส่งไป target bucket ข้อใดอธิบายได้ถูกต้องที่สุด",
      "options": [
        "Access Logs ส่งแบบ best-effort จึงไม่รับประกันว่าจะมีครบทุก request และอาจล่าช้าได้",
        "ต้องเปิด versioning บน target bucket จึงจะได้ log ครบ",
        "เป็นเพราะ target bucket อยู่คนละ Region จึงทำให้ log บางส่วนหาย แต่ถ้า Region เดียวกันจะครบ 100%",
        "Access Logs บันทึกเฉพาะ request ที่ล้มเหลว (4xx/5xx)"
      ],
      "answerIndex": 0,
      "explanation": "S3 Server Access Logs delivery เป็นแบบ **best-effort** — ส่วนใหญ่ถึงภายในไม่กี่ชั่วโมงแต่ไม่รับประกันความครบถ้วนหรือเวลา (target bucket ต้องอยู่ Region เดียวกันเป็นเงื่อนไขการตั้งค่าอยู่แล้ว) ถ้าต้องการ audit ครบถ้วนให้ใช้ CloudTrail data events"
    }
  ]
};

export default topic;
