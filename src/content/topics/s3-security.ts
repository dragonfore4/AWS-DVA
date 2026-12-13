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
      "id": "exam-summary",
      "no": "10",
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
  ],
  "examQuestions": [
    {
      "q": "บริษัทเก็บรายงานการเงินใน S3 และฝ่าย compliance ต้องการ **ตรวจสอบย้อนหลังได้ว่าใครเรียกใช้ key ถอดรหัสเมื่อไหร่** รวมทั้งควบคุมสิทธิ์การใช้ key ผ่าน key policy ได้เอง ควรเลือกวิธีเข้ารหัสแบบใดโดยตั้งค่าน้อยที่สุด?",
      "options": [
        "SSE-KMS ด้วย KMS key ที่ระบุเอง แล้วดู trail การเรียก KMS ใน CloudTrail",
        "SSE-S3 (AES-256) ซึ่งเป็นค่า default แล้วเปิด S3 server access logs เพื่อดูการใช้งาน",
        "SSE-C โดยให้ application ส่ง key มากับทุก request พร้อมบันทึก log เอง",
        "Client-Side Encryption ด้วย key ที่เก็บในระบบภายในของบริษัท"
      ],
      "answerIndex": 0,
      "explanation": "**SSE-KMS** ทำให้ทุกการใช้ key ถูกบันทึกผ่าน **CloudTrail** และควบคุมสิทธิ์ด้วย key policy/IAM ได้ โดยตั้งค่าแค่ระบุ KMS key · SSE-S3 AWS จัดการ key ทั้งหมด จึงควบคุมและ audit การใช้ key ไม่ได้ · SSE-C ต้องส่ง key เองทุก request และ S3 ไม่มี trail ของ key ให้ · Client-Side ต้องสร้างและดูแลการเข้ารหัสเองทั้งหมด ซึ่งมากกว่าที่จำเป็น"
    },
    {
      "q": "แอปประมวลผลภาพถ่ายดาวเทียมอ่าน object จำนวนหลายล้านชิ้นจาก bucket ที่ใช้ SSE-KMS และเริ่มได้รับ `ThrottlingException` / 503 Slow Down จาก KMS ทีมต้องการแก้ปัญหา **โดยยังคงใช้ KMS key ของตัวเองเพื่อ audit ไว้** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนไปใช้ SSE-S3 เพื่อไม่ต้องเรียก KMS อีกต่อไป",
        "เปิด S3 Bucket Key เพื่อลดจำนวนการเรียก KMS API จาก S3",
        "เปลี่ยนเป็น DSSE-KMS เพื่อกระจายโหลดไปยัง key สองชั้น",
        "เพิ่ม retry พร้อม exponential backoff ใน application เพียงอย่างเดียว"
      ],
      "answerIndex": 1,
      "explanation": "**S3 Bucket Key** ให้ S3 ใช้ bucket-level key ภายใน ลดการเรียก KMS ได้ราว 99% ทั้งค่าใช้จ่ายและ throttling โดยยังเป็น SSE-KMS อยู่ · SSE-S3 แก้ throttling ได้แต่เสียการควบคุมและ audit key ซึ่งผิดเงื่อนไข · DSSE-KMS เรียก KMS มากกว่าเดิม ไม่ได้ลดภาระ · backoff แค่ลดอาการชั่วคราว ไม่ได้ลดจำนวน request ไป KMS"
    },
    {
      "q": "หน่วยงานรัฐแห่งหนึ่งมีข้อกำหนดด้านความปลอดภัยให้ข้อมูลใน S3 ต้อง **เข้ารหัสสองชั้นด้วย KMS key** (dual-layer) ทีมต้องการใช้ฟีเจอร์ที่ S3 รองรับอยู่แล้วโดยไม่ต้องเขียน library เข้ารหัสเอง ควรเลือกอะไร?",
      "options": [
        "SSE-KMS พร้อมเปิด S3 Bucket Key เพื่อเพิ่มชั้นการเข้ารหัสอีกหนึ่งชั้น",
        "SSE-C ที่ส่ง key สองชุดมาในแต่ละ request เพื่อให้เข้ารหัสสองครั้ง",
        "DSSE-KMS โดยระบุ header `x-amz-server-side-encryption: aws:kms:dsse`",
        "SSE-S3 ร่วมกับ default encryption ของ bucket ซึ่งเข้ารหัสซ้ำสองรอบ"
      ],
      "answerIndex": 2,
      "explanation": "**DSSE-KMS** (`aws:kms:dsse`) เข้ารหัสข้อมูล 2 ชั้นด้วย KMS เพื่อตอบ compliance ที่เข้มงวด · SSE-KMS ชั้นเดียว Bucket Key แค่ลดการเรียก KMS ไม่ได้เพิ่มชั้นเข้ารหัส · SSE-C รับ key เพียงหนึ่งชุดต่อ request และไม่ใช่ dual-layer · SSE-S3 กับ default encryption เป็นการเข้ารหัสชั้นเดียว ไม่ใช่การซ้อนสองชั้น"
    },
    {
      "q": "ทีม security ต้องการ **บังคับให้ทุกการ upload เข้า bucket ต้องแนบ header SSE-KMS** และปฏิเสธ PutObject ที่ไม่ได้ระบุการเข้ารหัสเลย ปัจจุบันตั้ง default encryption ของ bucket เป็น SSE-S3 ไว้แล้ว ควรทำอย่างไรเพื่อให้ **ห้าม upload ที่ไม่ตรงเงื่อนไข**?",
      "options": [
        "เปลี่ยน default encryption ของ bucket เป็น SSE-KMS เพราะจะปฏิเสธ object ที่ไม่เข้ารหัส",
        "แนบ IAM policy ที่ Allow เฉพาะ s3:PutObject ให้ user ทุกคนของบริษัทเป็นรายบุคคล",
        "เปิด S3 Versioning เพื่อให้ object ที่ไม่เข้ารหัสถูกแทนที่ภายหลังได้",
        "เพิ่ม bucket policy แบบ Deny s3:PutObject เมื่อ `s3:x-amz-server-side-encryption` ไม่เท่ากับ `aws:kms`"
      ],
      "answerIndex": 3,
      "explanation": "การ **บังคับ** ต้องใช้ **bucket policy** แบบ Deny PutObject พร้อม condition บน `s3:x-amz-server-side-encryption` (bucket policy ถูกประเมินก่อน default encryption) · Default encryption แค่เข้ารหัสให้อัตโนมัติ ไม่ได้ปฏิเสธ request ใด ๆ · IAM policy แบบ Allow ไม่ได้ตรวจ header การเข้ารหัส · Versioning เป็นเรื่องเก็บหลายเวอร์ชัน ไม่เกี่ยวกับการบังคับเข้ารหัส"
    },
    {
      "q": "นักพัฒนาต้องการเข้ารหัส object ฝั่ง server โดย **S3 ต้องไม่เก็บ encryption key ไว้เลย** และทีมจะส่ง key ของตัวเองมากับทุกการอ่านและเขียน ควรใช้วิธีใด และมีข้อกำหนดการเชื่อมต่ออะไรที่ต้องทำตาม?",
      "options": [
        "SSE-C โดยส่ง key ใน HTTP header และต้องเรียกผ่าน HTTPS เท่านั้น",
        "SSE-KMS โดยนำเข้า key ของทีมเป็น imported key material แล้วเรียกผ่าน HTTP หรือ HTTPS ก็ได้",
        "Client-Side Encryption โดยส่ง key ใน header ให้ S3 ถอดรหัสให้ตอน GET",
        "SSE-S3 โดยระบุ key ของทีมใน header `x-amz-server-side-encryption-customer-key`"
      ],
      "answerIndex": 0,
      "explanation": "**SSE-C**: S3 ใช้ key ที่ส่งมาในแต่ละ request เข้ารหัส/ถอดรหัสแล้วทิ้ง ไม่เก็บ key และ **บังคับ HTTPS** (ใช้ผ่าน Console ไม่ได้) · SSE-KMS เก็บ key ใน KMS ซึ่งไม่ตรงข้อกำหนดว่า S3 ต้องไม่เก็บ key · Client-Side เข้ารหัสที่ client เอง S3 ไม่ได้ถอดรหัสให้ · SSE-S3 ใช้ key ที่ S3 จัดการเอง ไม่รับ customer key"
    },
    {
      "q": "บริษัทด้านสุขภาพต้องการให้ข้อมูลผู้ป่วย **ถูกเข้ารหัสที่เครื่อง client ก่อนส่งออกจากเครือข่าย** เพื่อให้ S3 และ AWS ไม่เคยเห็น plaintext เลย โดยทีมยังต้องจัดการ key เอง ควรใช้วิธีใด?",
      "options": [
        "SSE-KMS ด้วย customer managed key ที่เปิด key rotation อัตโนมัติทุกปี",
        "Client-Side Encryption ด้วย Amazon S3 Client-Side Encryption Library ก่อน upload",
        "SSE-C ที่ส่ง key มากับ request ผ่าน HTTPS ทุกครั้งที่อ่านหรือเขียน object",
        "DSSE-KMS เพื่อให้ข้อมูลถูกเข้ารหัสสองชั้นตอนอยู่บน S3 ภายใน Region"
      ],
      "answerIndex": 1,
      "explanation": "**Client-Side Encryption** เข้ารหัสก่อนอัปโหลด S3 เห็นเป็น ciphertext ล้วน และลูกค้าจัดการ key เอง · SSE-KMS เข้ารหัสที่ฝั่ง S3 หลังข้อมูลถึง service แล้ว S3 จึงเห็น plaintext ชั่วขณะ · SSE-C ก็ส่ง plaintext ไปให้ S3 เข้ารหัส (แค่ key มาจากลูกค้า) · DSSE-KMS เป็น server-side เช่นกัน"
    },
    {
      "q": "แอป single-page บนโดเมน `https://app.example.com` (โฮสต์ใน bucket A) ใช้ JavaScript ดึงไฟล์ฟอนต์จาก bucket B ซึ่งเป็น static host อีกตัว browser ขึ้น error CORS ทีมต้องแก้ปัญหาโดย **เปลี่ยนเฉพาะที่จำเป็น** ควรทำที่ไหน?",
      "options": [
        "ตั้ง CORS configuration ที่ bucket A ให้ AllowedOrigins เป็น domain ของ bucket B",
        "เปิด Block Public Access ออกที่ bucket B เพราะ error นี้เกิดจากสิทธิ์สาธารณะ",
        "ตั้ง CORS ที่ bucket B ให้ AllowedOrigins เป็น `https://app.example.com`",
        "เพิ่ม bucket policy ที่ bucket A เพื่ออนุญาต s3:GetObject ให้ bucket B"
      ],
      "answerIndex": 2,
      "explanation": "CORS ต้องตั้งที่ **bucket ปลายทาง (B)** โดย AllowedOrigins ต้องตรงกับ origin ของต้นทางรวม scheme (https://) browser จะส่ง preflight OPTIONS มาถาม · ตั้งที่ bucket A ผิดฝั่ง เพราะ A ไม่ใช่ผู้ตอบ header · Block Public Access ไม่เกี่ยวกับ CORS header · bucket policy ที่ A ไม่มีผลต่อการตอบ Access-Control-Allow-Origin ของ B"
    },
    {
      "q": "องค์กรต้องการป้องกันการลบ object version แบบถาวรโดยไม่ได้ตั้งใจใน bucket สำคัญ โดยให้ **ต้องใส่รหัส MFA ทุกครั้งที่ลบ version ถาวร** admin ที่เป็น IAM user ที่มี AdministratorAccess พยายามเปิดใน Console แล้วทำไม่ได้ ควรทำอย่างไร?",
      "options": [
        "ให้ IAM admin เปิด MFA Delete ผ่าน Console หลังแนบ policy iam:EnableMFADevice",
        "เปิด Object Lock แบบ governance mode แล้ว MFA Delete จะเปิดให้อัตโนมัติ",
        "ใช้ root account เปิด MFA Delete ผ่าน Console โดยไม่ต้องเปิด Versioning",
        "เปิด Versioning ก่อน แล้วใช้ root account เปิด MFA Delete ผ่าน CLI"
      ],
      "answerIndex": 3,
      "explanation": "**MFA Delete** ต้องเปิด **Versioning** ก่อน และตั้งค่าได้เฉพาะ **root account ผ่าน CLI** เท่านั้น จึงเป็นพฤติกรรมปกติที่ IAM admin ทำใน Console ไม่ได้ · policy เพิ่มให้ IAM user ไม่ช่วยเพราะเงื่อนไขคือ root · Object Lock เป็นกลไกคนละตัว ไม่ได้เปิด MFA Delete ให้ · Console เปิด MFA Delete ไม่ได้ และต้องมี Versioning"
    },
    {
      "q": "ทีม audit ต้องการ log ของ request ทุกครั้งที่เข้า bucket `customer-data` เพื่อวิเคราะห์ด้วย Athena โดย **ไม่มีค่าบริการส่ง log** (จ่ายเฉพาะ storage) และตั้งค่าอย่างถูกต้อง ควรเลือกอย่างไร?",
      "options": [
        "เปิด S3 server access logging ส่งไป bucket อีกใบใน Region และ account เดียวกัน",
        "เปิด S3 server access logging โดยให้ log เขียนกลับเข้า bucket `customer-data` เอง",
        "ส่ง access log ไป bucket ใน Region อื่นเพื่อความทนทานต่อ disaster",
        "เปิดใช้ CloudTrail data events ซึ่งไม่มีค่าใช้จ่ายและบันทึกทุก request แบบ guaranteed"
      ],
      "answerIndex": 0,
      "explanation": "Access logs ไป S3 ได้ **ไม่มีค่าส่ง log** จ่ายแค่ storage และ bucket ปลายทางต้องอยู่ **Region/account เดียวกัน** query ด้วย Athena ได้ · ชี้กลับ bucket เดิมจะเกิด loop ของ log · ข้าม Region ไม่รองรับสำหรับปลายทาง S3 · CloudTrail data events คิดค่าบริการ และเป็นตัวเลือกเมื่อต้องการความครบถ้วน ไม่ใช่ทางเลือกที่ไม่มีค่าใช้จ่าย"
    },
    {
      "q": "ผู้ตรวจสอบพบว่า server access logs ของ bucket บางครั้งไม่มี request บางรายการ แต่บริษัทมีข้อกำหนดให้ **บันทึก API call ต่อ object ครบถ้วนไม่ตกหล่น** เพื่อใช้เป็นหลักฐานทางกฎหมาย ควรใช้อะไร?",
      "options": [
        "คงใช้ S3 server access logs และเพิ่มความถี่การส่งมอบ log เป็นทุก 5 นาที",
        "เปิด CloudTrail data events สำหรับ S3 object-level API calls",
        "ส่ง server access logs ไป CloudWatch Logs แทนเพื่อให้ได้ log ครบกว่า",
        "เปิด S3 Versioning เพื่อให้เห็นประวัติการเข้าถึงทุกเวอร์ชัน"
      ],
      "answerIndex": 1,
      "explanation": "Server access logs ส่งแบบ **best-effort** ไม่รับประกันความครบถ้วนหรือเวลา จึงไม่ใช่ audit trail สมบูรณ์ ต้องใช้ **CloudTrail data events** · ไม่มีการตั้งความถี่ส่ง log แบบรับประกันได้ · การเปลี่ยนปลายทางเป็น CloudWatch Logs เปลี่ยนรูปแบบ ไม่ได้เปลี่ยนลักษณะ best-effort · Versioning เก็บเวอร์ชันของ object ไม่ได้บันทึกการเข้าถึง"
    },
    {
      "q": "เว็บไซต์ขายคอร์สออนไลน์เก็บวิดีโอใน bucket ที่ private ผู้ใช้ที่ล็อกอินและชำระเงินแล้วต้องดาวน์โหลดได้ภายใน 30 นาที ลูกค้าไม่มี AWS account ทีมต้องการให้ **ใช้สิทธิ์ของ backend ที่สร้าง URL** โดยไม่ต้องเปิด bucket เป็น public ควรทำอย่างไร?",
      "options": [
        "สร้าง IAM user ให้ลูกค้าแต่ละคนแล้วแจก access key สำหรับ GetObject",
        "เปิด bucket เป็น public read แล้วซ่อน URL ไว้หลังหน้า login",
        "ให้ backend สร้าง pre-signed URL ด้วย SDK พร้อมกำหนดอายุ 30 นาที",
        "ให้ลูกค้าเรียก AssumeRole ด้วยบัญชีของตัวเองเพื่อเข้า bucket"
      ],
      "answerIndex": 2,
      "explanation": "**Pre-signed URL** ให้สิทธิ์ชั่วคราวแก่ผู้ไม่มี AWS credentials โดยสืบทอดสิทธิ์ของผู้สร้าง URL และกำหนดอายุได้ · IAM user ต่อลูกค้าไม่ scale และเพิ่มภาระจัดการ credentials · public read ทำให้ใครที่รู้ URL ก็โหลดได้ตลอด ผิดหลัก private · ลูกค้าไม่มี AWS account จึง AssumeRole ไม่ได้"
    },
    {
      "q": "นักพัฒนาต้องสร้าง pre-signed URL สำหรับดาวน์โหลดรายงานที่ **ใช้ได้นาน 5 วัน** โดยสร้างด้วย AWS CLI และไม่เกินข้อจำกัดของ S3 ควรใช้คำสั่งใด?",
      "options": [
        "`aws s3 presign s3://reports/q4.pdf --expires-in 5` เพราะหน่วยของค่านี้คือวัน",
        "`aws s3 presign s3://reports/q4.pdf --expires-in 1209600` เพื่อให้มีเวลาเผื่อเป็นสองเท่า",
        "`aws s3 presign s3://reports/q4.pdf` เพราะ default หมดอายุที่ 7 วันอยู่แล้ว",
        "`aws s3 presign s3://reports/q4.pdf --expires-in 432000`"
      ],
      "answerIndex": 3,
      "explanation": "CLI/SDK ตั้งอายุได้สูงสุด **604800 วินาที (7 วัน)**; 5 วัน = **432000 วินาที** ผ่าน `--expires-in` · หน่วยของ `--expires-in` คือ **วินาที** ค่า 5 จึงหมดอายุใน 5 วินาที · 1209600 (14 วัน) เกินเพดาน 7 วัน · ค่า default ของ CLI คือ 3600 วินาที (1 ชั่วโมง) ไม่ใช่ 7 วัน"
    },
    {
      "q": "พนักงานคนหนึ่งสร้าง pre-signed URL ด้วย IAM user ของตน แล้วส่งให้พาร์ทเนอร์ ต่อมาองค์กรเพิกถอนสิทธิ์ s3:GetObject ของ IAM user นั้นก่อน URL หมดอายุ พาร์ทเนอร์ยังใช้ URL เดิมได้หรือไม่?",
      "options": [
        "ไม่ได้ เพราะ URL ใช้สิทธิ์ของผู้สร้าง เมื่อสิทธิ์ถูกเพิกถอน URL ก็ใช้ไม่ได้ด้วย",
        "ได้ เพราะสิทธิ์ถูก embed ใน URL ตั้งแต่ตอนสร้างและคงอยู่จนกว่าจะหมดอายุ",
        "ได้ เพราะ S3 ตรวจเฉพาะลายเซ็นกับเวลา ไม่ตรวจสิทธิ์ของผู้สร้างอีก",
        "ไม่ได้ เฉพาะกรณีที่ลบ IAM user ทิ้ง ส่วนการถอนสิทธิ์ไม่กระทบ URL"
      ],
      "answerIndex": 0,
      "explanation": "ผู้ถือ pre-signed URL มี **สิทธิ์เท่ากับ principal ที่สร้าง URL** ณ เวลาที่ใช้ ถ้าสิทธิ์ถูกเพิกถอน URL จึงใช้ไม่ได้ทันที · ตัวเลือกที่ว่าสิทธิ์ถูกฝังไว้ถาวรผิด เพราะ S3 ประเมินสิทธิ์ของผู้สร้างตอนใช้ · S3 ไม่ได้ตรวจแค่ลายเซ็น · การถอนสิทธิ์ก็กระทบ URL ไม่ใช่เฉพาะการลบ user"
    },
    {
      "q": "bucket ขนาดใหญ่ของบริษัทถูกใช้ร่วมกันโดยทีม finance (อ่าน/เขียน prefix `/finance`) ทีม sales (อ่าน/เขียน prefix `/sales`) และ bucket policy เดียวยาวและแก้ยากมาก ทีมต้องการ **แยกการจัดการสิทธิ์ตาม use case** โดยไม่ต้องแตก bucket ออกเป็นหลายใบ ควรใช้อะไร?",
      "options": [
        "สร้าง S3 Object Lambda Access Point ให้แต่ละทีมเพื่อกรอง prefix ที่ไม่เกี่ยวข้อง",
        "สร้าง S3 Access Point แยกตามทีม โดยแต่ละอันมี access point policy ของตัวเอง",
        "ใช้ pre-signed URL ที่หมดอายุ 7 วันแจกให้ทุกทีมแทน policy",
        "เปิด S3 server access logs แล้วใช้ log กำหนดสิทธิ์ของแต่ละทีม"
      ],
      "answerIndex": 1,
      "explanation": "**S3 Access Points** ให้แต่ละ use case มี DNS name และ **access point policy** ของตัวเอง ลดความซับซ้อนของ bucket policy เดียว · Object Lambda ใช้แปลงข้อมูลตอน GET ไม่ใช่วิธีหลักในการแยกสิทธิ์ และยังต้องมี access point รองรับอยู่ดี · pre-signed URL เป็นสิทธิ์ชั่วคราวรายไฟล์ ไม่เหมาะเป็นระบบจัดการสิทธิ์ทีม · access logs เป็นการบันทึก ไม่ได้ควบคุมสิทธิ์"
    },
    {
      "q": "ทีม data ต้องการให้ access point ของ bucket ถูกเข้าถึง **ได้จากภายใน VPC เท่านั้น** ไม่ให้เข้าผ่าน internet ควรตั้งค่าอย่างไร?",
      "options": [
        "สร้าง access point แบบ Internet origin แล้วเพิ่ม security group จำกัด IP ของ VPC",
        "สร้าง access point แบบ Internet origin แล้วเปิด NAT Gateway ให้เฉพาะ subnet ของทีม",
        "สร้าง access point แบบ VPC origin และเข้าถึงผ่าน VPC endpoint ที่ endpoint policy อนุญาต bucket และ access point",
        "สร้าง VPC origin access point โดยไม่ต้องมี VPC endpoint เพราะ route ผ่าน IGW ได้"
      ],
      "answerIndex": 2,
      "explanation": "**VPC origin** จำกัดให้เข้า access point ได้จากภายใน VPC เท่านั้น ต้องสร้าง **VPC Endpoint** และ endpoint policy ต้องอนุญาตทั้ง target bucket และ access point · Internet origin เปิดทาง internet อยู่แล้ว และ security group ไม่ได้ผูกกับ access point · NAT Gateway เป็นเส้นทางออก internet ไม่ใช่การจำกัด origin · VPC origin ต้องมี VPC endpoint จึงจะเข้าถึงได้"
    },
    {
      "q": "บริษัทมีไฟล์ลูกค้าใน S3 ชุดเดียว ทีม analytics ต้องเห็นข้อมูลที่ **ลบ PII ออกแล้ว** ส่วนทีม marketing ต้องเห็นข้อมูลเต็ม ผู้บริหารไม่ต้องการเก็บสำเนาข้อมูลหลายชุด ควรใช้อะไร?",
      "options": [
        "เปิด S3 Replication ไป bucket ที่สอง แล้วใช้ Lambda ลบ PII ในสำเนา",
        "ใช้ S3 Access Point แยกสองอัน ให้ analytics เข้าได้เฉพาะบาง prefix ของ bucket",
        "เปิด SSE-KMS แล้วให้ analytics ไม่มีสิทธิ์ใช้ key ถอดรหัสส่วนที่มี PII",
        "S3 Object Lambda ที่ใช้ Lambda redact PII ตอน GET ผ่าน Object Lambda Access Point"
      ],
      "answerIndex": 3,
      "explanation": "**S3 Object Lambda** แปลงข้อมูลตอน GET/HEAD/LIST โดยมี object ต้นฉบับชุดเดียว (single source of truth) ให้แต่ละแอปเห็นมุมมองต่างกัน · Replication สร้างสำเนาซ้ำ ซึ่งผู้บริหารไม่ต้องการ · Access Point ธรรมดาจัดการสิทธิ์ตาม prefix ไม่แปลงเนื้อหาใน object · KMS ควบคุมได้แค่ถอดรหัสทั้งไฟล์หรือไม่ ไม่ redact เฉพาะบางฟิลด์"
    },
    {
      "q": "นักพัฒนาต้องสร้าง S3 Object Lambda เพื่อแปลง XML เป็น JSON ตอนอ่านไฟล์ แต่ไม่แน่ใจว่าต้องเตรียมอะไรก่อน ข้อใดเป็นลำดับที่ถูกต้องในการตั้งค่า?",
      "options": [
        "สร้าง S3 Access Point ก่อน แล้วสร้าง Object Lambda Access Point ชี้ไปที่ access point นั้นพร้อม Lambda function",
        "สร้าง Object Lambda Access Point ชี้ตรงไปที่ bucket โดยไม่ต้องมี access point อื่น",
        "เปิด S3 Event Notification เรียก Lambda ทุกครั้งที่มี GET แล้วเขียนทับ object",
        "สร้าง CloudFront function ที่ origin ของ bucket เพื่อแปลง XML เป็น JSON"
      ],
      "answerIndex": 0,
      "explanation": "Object Lambda ทำงานร่วมกับ **S3 Access Point เสมอ**: ต้องมี supporting access point ก่อน แล้วสร้าง **Object Lambda Access Point** ผูกกับ Lambda · ชี้ตรงไป bucket โดยไม่มี access point ไม่ได้ · S3 Event Notification ไม่ถูกเรียกตอน GET และการเขียนทับ object ทำลายข้อมูลต้นฉบับ · CloudFront function ไม่ใช่ฟีเจอร์ของ S3 และไม่ได้ทำงานระดับ object ใน bucket"
    },
    {
      "q": "แอปเรียก PutObject โดยแนบ header `x-amz-server-side-encryption: AES256` แต่ bucket policy มี Deny เมื่อ `s3:x-amz-server-side-encryption` ไม่เท่ากับ `aws:kms` และ default encryption ของ bucket เป็น SSE-S3 ผลลัพธ์จะเป็นอย่างไร?",
      "options": [
        "สำเร็จ เพราะ default encryption ถูกประเมินก่อน bucket policy และเข้ารหัสให้อยู่แล้ว",
        "request ถูกปฏิเสธ เพราะ bucket policy ถูกประเมินก่อนและ header ไม่ตรงเงื่อนไข",
        "สำเร็จ แต่ S3 จะแก้ header ของ request ให้เป็น aws:kms ตาม policy อัตโนมัติ",
        "ถูกปฏิเสธเฉพาะเมื่อ upload ผ่าน Console ส่วน SDK หรือ CLI ยังผ่านได้ตามปกติ"
      ],
      "answerIndex": 1,
      "explanation": "**Bucket policy ถูกประเมินก่อน default encryption** และ Deny ที่ condition ไม่ตรง (AES256 ≠ aws:kms) จะชนะ request จึงถูกปฏิเสธ · default encryption ไม่ได้ถูกประเมินก่อน policy · S3 ไม่แก้ header ของ request ให้ตาม policy · เงื่อนไข Deny ใช้กับทุกช่องทางที่ส่ง header นี้ ไม่ได้ขึ้นกับ Console หรือ SDK"
    },
    {
      "q": "ทีมต้องการ **เห็นภาพชัดว่า object ที่ upload ใหม่โดยไม่ระบุการเข้ารหัสเลย** หลังเดือนมกราคม 2023 จะถูกเข้ารหัสอย่างไรใน bucket ที่ไม่ได้ตั้ง default encryption เอง และยังไม่มี bucket policy ใด ๆ ผลลัพธ์ที่ถูกต้องคือข้อใด?",
      "options": [
        "เก็บแบบไม่เข้ารหัสจนกว่าจะตั้ง default encryption ที่ระดับ bucket",
        "ถูกเข้ารหัสด้วย SSE-KMS โดยใช้ AWS managed key `aws/s3` อัตโนมัติ",
        "ถูกเข้ารหัสด้วย SSE-S3 (AES-256) อัตโนมัติเป็นค่า default",
        "ถูกปฏิเสธการ upload เพราะ S3 บังคับให้ระบุ header เข้ารหัสทุกครั้ง"
      ],
      "answerIndex": 2,
      "explanation": "ตั้งแต่ ม.ค. 2023 S3 เข้ารหัส object ใหม่ทุกชิ้นด้วย **SSE-S3 (AES-256) เป็นค่า default** โดยอัตโนมัติ · ไม่มีกรณี object ไม่เข้ารหัสอีกแล้ว · SSE-KMS ไม่ใช่ default ต้องตั้งเอง · S3 ไม่ปฏิเสธ upload ที่ไม่มี header เข้ารหัส (จะปฏิเสธได้ก็ต่อเมื่อมี bucket policy Deny)"
    },
    {
      "q": "บริษัทต้องการ deny PutObject ทุกรายการที่ **ไม่ระบุ header การเข้ารหัสมาเลย** (ไม่มี `x-amz-server-side-encryption`) โดยไม่สนใจว่าเป็นวิธีใด ควรเขียน condition ใน bucket policy อย่างไร?",
      "options": [
        "ใช้ `StringNotEquals` กับ `s3:x-amz-server-side-encryption` เป็น `AES256` ใน statement แบบ Deny",
        "ใช้ `Bool` condition กับ `aws:SecureTransport` เป็น `false` ใน statement แบบ Deny",
        "ใช้ `StringEquals` กับ `s3:x-amz-server-side-encryption-customer-algorithm` เป็น `AES256` ใน statement แบบ Deny",
        "ใช้ `Null` condition กับ key `s3:x-amz-server-side-encryption` เป็น `true` ใน statement แบบ Deny"
      ],
      "answerIndex": 3,
      "explanation": "`Null` condition กับ `s3:x-amz-server-side-encryption` เป็น true จะตรงเมื่อ **ไม่มี header นี้เลย** จึง Deny request ที่ไม่ระบุการเข้ารหัส · StringNotEquals AES256 จะบังคับ SSE-S3 อย่างเดียวและปฏิเสธ aws:kms ด้วย ไม่ตรงโจทย์ · aws:SecureTransport ตรวจ HTTPS ไม่ใช่การเข้ารหัส · customer-algorithm ใช้บังคับ SSE-C เท่านั้น"
    }
  ]
};

export default topic;
