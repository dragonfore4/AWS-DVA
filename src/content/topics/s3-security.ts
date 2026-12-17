import type { Topic } from "../types";

const topic: Topic = {
  "slug": "s3-security",
  "no": "11",
  "title": "Amazon S3 Security",
  "subtitle": "เจาะลึก Encryption, CORS, MFA Delete, Pre-Signed URLs, Access Points และ Object Lambda สำหรับ DVA-C03",
  "category": "storage",
  "icon": "Lock",
  "summary": "หัวข้อ Amazon S3 Security เป็นส่วนสำคัญที่ออกสอบบ่อยใน DVA-C03 (Security ครอบคลุมประมาณ 26% ของข้อสอบ) ครอบคลุมตั้งแต่ 4 วิธีการเข้ารหัส (SSE-S3, SSE-KMS, DSSE-KMS, SSE-C และ Client-Side Encryption), การบังคับเข้ารหัสด้วย bucket policy, S3 CORS, MFA Delete, Access Logs, Pre-Signed URLs, Access Points ไปจนถึง S3 Object Lambda จุดที่ออกสอบมักเป็น scenario ที่ถามว่าควรเลือกวิธีเข้ารหัสแบบไหน, header ที่ต้องส่ง, และความแตกต่างระหว่างแต่ละกลไก",
  "readMin": 22,
  "sections": [
    {
      "id": "encryption-overview",
      "no": "01",
      "title": "ภาพรวม S3 Encryption (4 วิธี + Client-Side)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Amazon S3 เข้ารหัส object (ไฟล์ที่เก็บใน S3) ได้ 2 แนวทาง คือให้ S3 ทำให้ หรือเราทำเองก่อนส่ง (**encryption** = แปลงข้อมูลให้อ่านไม่ออกถ้าไม่มี key)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Server-Side Encryption (SSE):** S3 เข้ารหัสให้ฝั่ง server",
            "**Client-Side Encryption:** client เข้ารหัสเองก่อนส่งขึ้น S3",
            "**จำไว้สอบ:** S3 เข้ารหัส object ใหม่ทุกชิ้นด้วย **SSE-S3 เป็นค่า default** อัตโนมัติ (ตั้งแต่ ม.ค. 2023)"
          ]
        },
        {
          "type": "paragraph",
          "text": "ภายใต้ SSE มี 4 รูปแบบ ต่างกันที่ว่าใครถือ key (**KMS** = บริการจัดการ key ของ AWS, **CloudTrail** = บันทึกว่าใครเรียก API อะไร), ส่วน Client-Side อยู่นอก SSE:"
        },
        {
          "type": "bulletList",
          "items": [
            "**SSE-S3** — S3-Managed Keys: S3 จัดการ key ให้เองด้วย **AES-256** (ค่า default ปัจจุบัน)",
            "**SSE-KMS** — AWS KMS-Managed Keys: ควบคุม key เองและ audit การใช้งานผ่าน **CloudTrail**",
            "**DSSE-KMS** — Dual-layer Server-Side Encryption with KMS: เข้ารหัส 2 ชั้น",
            "**SSE-C** — Customer-Provided Keys: ลูกค้าส่ง encryption key มาเองในแต่ละ request",
            "**Client-Side Encryption** — เข้ารหัสฝั่ง client เองก่อน upload (ใช้ **Amazon S3 Encryption Client** — คอร์สเรียกว่า Client-Side Encryption Library)"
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
          "desc": "เข้ารหัสด้วย **AWS KMS key** ควบคุมสิทธิ์ผ่าน key policy และ **audit ผ่าน CloudTrail** ได้ ระบุ header `aws:kms`"
        },
        {
          "type": "paragraph",
          "text": "SSE-KMS ให้ควบคุมและ audit ได้ แต่แลกกับการที่ S3 ต้องคุยกับ KMS บ่อย ซึ่งทำให้เกิดข้อจำกัดด้านความเร็ว:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ข้อควรระวัง:** ทุกครั้งที่ upload/download จะเรียก **KMS API**",
            "KMS API มี quota และอาจโดน throttling (การจำกัดความเร็ว request)"
          ]
        },
        {
          "type": "subCard",
          "title": "S3 Bucket Key (ลดการเรียก KMS)",
          "desc": "S3 สร้าง **bucket-level key** ไว้ใช้แทนการขอ key จาก KMS ทีละ object ผลคือเรียก **KMS API** น้อยลงได้ถึง ~99% ลดค่าใช้จ่ายและลดปัญหา throttling เมื่อใช้ SSE-KMS กับ object จำนวนมาก"
        },
        {
          "type": "subCard",
          "title": "KMS request quota ต่อ Region",
          "desc": "การเรียก KMS ของ SSE-KMS นับเข้า **quota ต่อ Region** ที่ใช้ร่วมกัน (quota = เพดานจำนวน request ต่อวินาที ที่ AWS ตั้งไว้) รายละเอียดด้านล่าง"
        },
        {
          "type": "bulletList",
          "items": [
            "upload ที่ใช้ SSE-KMS เรียก `GenerateDataKey` (ขอ data key มาเข้ารหัส) และ download เรียก `Decrypt` (ถอดรหัส data key)",
            "quota ตามเอกสาร KMS คือ **5,500, 10,000 หรือ 50,000 req/s แล้วแต่ Region**",
            "ถ้าเกินจะโดน throttle ขอเพิ่ม quota ได้ผ่าน **Service Quotas**",
            "สไลด์คอร์สเก่ายังเขียน 30,000"
          ]
        },
        {
          "type": "subCard",
          "title": "DSSE-KMS (Dual-layer)",
          "desc": "เข้ารหัสข้อมูล **สองชั้น** เพื่อตอบ compliance ที่เข้มงวด (เช่นงานภาครัฐ) ใช้ header `aws:kms:dsse`"
        },
        {
          "type": "paragraph",
          "text": "DSSE-KMS เข้ารหัสสองรอบ ได้ความปลอดภัยเพิ่มแต่ช้าและแพงขึ้น:"
        },
        {
          "type": "bulletList",
          "items": [
            "ชั้นแรก: ใช้ data key จาก **KMS**",
            "ชั้นที่สอง: เข้ารหัสซ้ำด้วย AES-256 key ที่ **S3 จัดการ**",
            "ข้อแลกเปลี่ยน: **latency สูงขึ้นเล็กน้อยและแพงกว่า SSE-KMS**"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "โจทย์: เจอ **ThrottlingException หรือ 503 Slow Down** เวลาเข้าถึง object ที่เข้ารหัสด้วย KMS จำนวนมาก · ตอบ: **เปิด S3 Bucket Key** เพื่อลดการเรียก KMS API หรือขอเพิ่ม KMS quota · อย่าเพิ่งตอบว่าให้เปลี่ยนเป็น SSE-S3",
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
          "desc": "ลูกค้า **ส่ง key มาเองในทุก request** (S3 ไม่เก็บ key) S3 ใช้ key เข้ารหัสหรือถอดรหัสแล้วทิ้งทันที ต้องใช้ **HTTPS** เท่านั้น และต้องแนบ key ทุกครั้งที่อ่านหรือเขียน"
        },
        {
          "type": "subCard",
          "title": "Client-Side Encryption",
          "desc": "เข้ารหัสข้อมูล**ที่ฝั่ง client ก่อน**อัปโหลดขึ้น S3 (S3 เห็นเป็น ciphertext = ข้อมูลที่เข้ารหัสแล้วล้วน) ลูกค้าจัดการ key และการเข้ารหัส/ถอดรหัสเองทั้งหมด"
        },
        {
          "type": "paragraph",
          "text": "ตารางสรุปทั้ง 5 วิธีเทียบกันว่าใครจัดการ key และใช้ header อะไร (**header** = ข้อมูลกำกับที่แนบมากับ HTTP request):"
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
          "text": "**Default Encryption** ระดับ bucket จะเข้ารหัส object ใหม่ให้อัตโนมัติ แต่ถ้าอยาก **บังคับ (enforce)** เช่น ต้องใช้ KMS เท่านั้น หรือห้าม upload object ที่ไม่เข้ารหัส ต้องใช้ **Bucket Policy**"
        },
        {
          "type": "paragraph",
          "text": "**Bucket Policy** = กฎ JSON ที่ผูกกับ bucket ใช้ปฏิเสธ (**Deny**) request ที่ไม่ตรงเงื่อนไข ก่อนที่ S3 จะรับ object เข้าไป วิธีทำและเรื่อง HTTPS มีดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ลำดับการประเมิน:** Bucket Policy ถูกประเมิน **ก่อน** Default Encryption setting",
            "ใช้ policy แบบ **Deny PutObject** ถ้า header การเข้ารหัสไม่ตรงเงื่อนไข",
            "เงื่อนไขใช้ key เช่น `s3:x-amz-server-side-encryption` หรือ `s3:x-amz-server-side-encryption-aws-kms-key-id`",
            "บังคับ SSE-C ได้ด้วยการเช็ค `s3:x-amz-server-side-encryption-customer-algorithm`",
            "**บังคับ HTTPS:** ใช้ bucket policy แบบ **Deny** เมื่อ condition `aws:SecureTransport` เป็น `false` (ปฏิเสธ request ที่มาทาง HTTP)",
            "เหตุผล: ทาง HTTP ข้อมูลไม่ถูกเข้ารหัสระหว่างทาง ส่วน HTTPS (TLS) ป้องกันการดักฟังและแก้ traffic"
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
          "text": "**CORS** เป็นกลไกของ web browser ที่ควบคุมว่าหน้าเว็บหนึ่งเรียกไปยังเว็บอื่นได้หรือไม่ (ป้องกันเว็บแปลกปลอมแอบดึงข้อมูลของเรา) เริ่มจากรู้ก่อนว่า origin คืออะไร:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Origin** = scheme (protocol) + host (domain) + port เช่น `https://www.example.com` (port 443 โดยปริยาย)",
            "ถ้า request ไปคนละ origin (cross-origin) browser จะบล็อก",
            "ยกเว้น origin ปลายทางอนุญาตผ่าน CORS headers"
          ]
        },
        {
          "type": "paragraph",
          "text": "เมื่อหน้าเว็บของเราดึงไฟล์จาก S3 ข้าม origin ต้องตั้งค่าที่ฝั่ง S3 ให้ยอมรับ ขั้นตอนมีดังนี้:"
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
          "body": "โจทย์: web app บน bucket A เรียก asset จาก bucket B แล้วเจอ error \"CORS\" ในเบราว์เซอร์ -> ตอบ: **ตั้งค่า CORS ที่ bucket B (bucket ปลายทาง)** ไม่ใช่ bucket A",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "paragraph",
          "text": "ข้อควรระวังตอนเขียน CORS rule (`AllowedOrigins` คือรายชื่อ origin ที่อนุญาต):"
        },
        {
          "type": "bulletList",
          "items": [
            "AllowedOrigins ต้องตรงกับ origin ของ bucket A (รวม scheme/protocol เช่น https:// ต้องตรง)"
          ]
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
          "desc": "บังคับใส่รหัส **MFA** (Multi-Factor Authentication = รหัสยืนยันตัวตนเพิ่มเติมจากอุปกรณ์) ก่อนจะ **ลบ object version ถาวร** หรือปิด versioning เพื่อกันการลบโดยไม่ตั้งใจหรือประสงค์ร้าย"
        },
        {
          "type": "paragraph",
          "text": "**Versioning** = S3 เก็บ object ทุกเวอร์ชันไว้ ไม่เขียนทับ MFA Delete ป้องกันการลบเวอร์ชันเหล่านั้น เงื่อนไขและพฤติกรรมมีดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**เงื่อนไขการเปิด:** ต้องเปิด **versioning** ก่อน",
            "ทำได้เฉพาะ **root account** และผ่าน **CLI/API** เท่านั้น (Console ทำไม่ได้)",
            "**เมื่อเปิดแล้ว ต้องใช้ MFA ตอน:** **ลบ version ถาวร** และ **เปลี่ยนสถานะ versioning**",
            "การเปิด versioning เองไม่ต้องใช้ MFA",
            "ใช้ร่วมกับ **lifecycle configuration ไม่ได้**"
          ]
        },
        {
          "type": "subCard",
          "title": "S3 Access Logs",
          "desc": "บันทึก log ทุก request ที่เข้าถึง bucket ไปเก็บใน **bucket ปลายทางอีกใบ** (ห้ามชี้กลับ bucket เดิมเพราะจะเกิด loop) ใช้สำหรับ audit และวิเคราะห์การเข้าถึง"
        },
        {
          "type": "paragraph",
          "text": "Access Logs เหมาะกับการวิเคราะห์การใช้งานคร่าวๆ แต่ไม่ใช่หลักฐาน audit ที่เชื่อถือได้เต็มที่ รายละเอียดด้านล่าง:"
        },
        {
          "type": "bulletList",
          "items": [
            "Access Logs ส่งแบบ **best-effort** ส่วนใหญ่มาถึงภายในไม่กี่ชั่วโมง แต่ **ไม่รับประกันว่าครบหรือตรงเวลา** (อาจช้า ซ้ำ หรือไม่มาเลย)",
            "จึงไม่ใช่ audit trail ที่สมบูรณ์ ถ้าต้องการบันทึก API call ครบทุกอัน ให้ใช้ **CloudTrail data events**",
            "ปลายทางแบบ S3: **bucket ต้องอยู่ Region และ account เดียวกับ source bucket**, log เป็น text แบบ space-delimited, **ไม่มีค่าบริการส่ง log** จ่ายเฉพาะค่า storage ของไฟล์ log (query ได้ด้วย **Athena**)",
            "ปัจจุบันเลือกส่งไป **CloudWatch Logs** ได้ด้วย (structured JSON, query ด้วย Logs Insights, เข้ารหัสด้วย KMS ได้, รวมข้าม account/Region ได้) แต่คิดค่า ingestion ตามเรท CloudWatch vended logs",
            "การเปิด/เปลี่ยน logging ใช้เวลาสักพักกว่าจะมีผลเต็มที่ (ประมาณ 1 ชั่วโมง)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "MFA Delete **ตั้งค่าได้ผ่าน CLI เท่านั้น** และ **เฉพาะ root user** · IAM admin ใช้ Console เปิดไม่ได้ = พฤติกรรมปกติ ไม่ใช่ bug · ต้อง **เปิด Versioning ก่อน**",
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
          "text": "**Pre-Signed URL** คือลิงก์ชั่วคราวที่ให้ผู้รับ download หรือ upload object ได้ โดยใช้ **สิทธิ์ของผู้สร้างลิงก์** ลิงก์มีอายุจำกัด"
        },
        {
          "type": "bulletList",
          "items": [
            "**ใช้เมื่อ:** ให้สิทธิ์ชั่วคราวแก่คนที่ไม่มี AWS credentials",
            "ตัวอย่าง: ผู้ใช้เว็บที่ login แล้วกดดาวน์โหลดไฟล์ private"
          ]
        },
        {
          "type": "heading",
          "text": "สิทธิ์ อายุลิงก์ และ use case"
        },
        {
          "type": "paragraph",
          "text": "**IAM principal** = user หรือ role ที่เป็นเจ้าของสิทธิ์ ลิงก์ที่สร้างจึงเป็นเหมือนการยืมสิทธิ์ของคนสร้างไปชั่วคราว:"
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
          "type": "paragraph",
          "text": "วิธีสร้างด้วย CLI และข้อควรระวังเรื่องสิทธิ์ของผู้สร้าง:"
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
          "text": "**S3 Access Points** ช่วยจัดการสิทธิ์ของ bucket ใหญ่ที่ทีมต่างๆ ใช้ร่วมกัน แทนที่จะรวมทุกกฎไว้ใน bucket policy เดียวที่ซับซ้อน ให้สร้าง access point แยกตามงาน (เหมือนประตูเข้า bucket หลายบาน) แต่ละอันมี **DNS name และ policy ของตัวเอง**"
        },
        {
          "type": "paragraph",
          "text": "รายละเอียดการใช้งาน (**VPC** = เครือข่ายส่วนตัวของเราใน AWS):"
        },
        {
          "type": "bulletList",
          "items": [
            "แต่ละ access point มี **own access point policy** (คล้าย bucket policy) จัดการง่ายในระดับขนาดใหญ่",
            "ตัวอย่าง: access point หนึ่งให้สิทธิ์ R/W ที่ prefix /finance อีกอันให้ R/W ที่ /sales",
            "มี **DNS name เฉพาะ** (Internet origin หรือ VPC origin)",
            "**VPC Origin:** จำกัดให้เข้า access point ได้จากภายใน VPC เท่านั้น",
            "ฝั่ง VPC ต้องสร้าง **VPC Endpoint** และ VPC Endpoint Policy ต้องอนุญาตทั้ง target bucket และ access point"
          ]
        },
        {
          "type": "heading",
          "text": "เข้าถึง S3 แบบ private: Gateway Endpoint vs Interface Endpoint (PrivateLink)"
        },
        {
          "type": "paragraph",
          "text": "**VPC endpoint** (ทางเชื่อมส่วนตัวจาก VPC ไปยัง service) ทำให้ traffic ไป S3 วิ่งในเครือข่าย AWS เท่านั้น S3 มี endpoint 2 แบบ (เทียบกันในตารางด้านล่าง)"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้าไม่มี endpoint: app ใน private subnet ต้องออก internet เพื่อคุยกับ S3",
            "ตรวจสอบจาก docs.aws.amazon.com/AmazonS3/latest/userguide/privatelink-interface-endpoints.html"
          ]
        },
        {
          "type": "paragraph",
          "text": "สองแบบต่างกันที่วิธีเชื่อม (route table = ตารางเส้นทางของ VPC, ENI = การ์ดเครือข่ายเสมือนที่มี IP ส่วนตัว, VPN/Direct Connect = สายเชื่อมจาก on-premises เข้า AWS):"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "Gateway endpoint",
            "Interface endpoint (AWS PrivateLink)"
          ],
          "rows": [
            [
              "วิธีทำงาน",
              "เพิ่มเส้นทางใน route table",
              "สร้าง ENI ที่มี private IP ใน VPC"
            ],
            [
              "DNS name",
              "ใช้ชื่อ S3 เดิม",
              "ต้องใช้ DNS name เฉพาะของ endpoint"
            ],
            [
              "เรียกจาก on-premises",
              "ไม่ได้",
              "ได้ (ผ่าน VPN/Direct Connect)"
            ],
            [
              "เรียกจาก VPC ต่าง Region",
              "ไม่ได้",
              "ได้ (ผ่าน VPC peering หรือ Transit Gateway)"
            ],
            [
              "ค่าใช้จ่าย",
              "ฟรี",
              "คิดเงิน"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ \"EC2 ใน VPC เข้าถึง S3 โดยไม่ผ่าน internet และถูกที่สุด\" -> **Gateway endpoint** ส่วนโจทย์ที่ต้องให้ **on-premises** เรียก S3 ผ่าน private IP -> **Interface endpoint**",
          "title": "Tip สอบ"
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
          "text": "**S3 Object Lambda** ใช้ **AWS Lambda function** เพื่อ **แปลงข้อมูลของ object ตอนที่ถูกเรียก (GET/HEAD/LIST)** ก่อนส่งกลับไปยัง application"
        },
        {
          "type": "paragraph",
          "text": "จุดเด่นคือไม่ต้องทำสำเนาข้อมูลหลายชุดให้แต่ละแอป:"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ข้อมูลจริงเพียงชุดเดียวใน S3",
            "แต่ละ application เห็นมุมมองข้อมูลที่ต่างกันได้",
            "ทำงานร่วมกับ **S3 Access Point** เสมอ"
          ]
        },
        {
          "type": "heading",
          "text": "วิธีตั้งและ use case"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องสร้าง **S3 Access Point** ก่อน แล้วสร้าง **Object Lambda Access Point** ที่ชี้ไปยัง access point นั้น",
            "Use case: **redact** (ปิดบัง/ตัดออก) ข้อมูลส่วนบุคคล (PII) สำหรับ analytics, **convert** รูปแบบไฟล์ (XML→JSON), **resize/watermark** รูปภาพแบบ on-the-fly, เติมข้อมูลจากฐานข้อมูลอื่น",
            "ข้อดี: ไม่ต้องเก็บข้อมูลหลายชุด (single source of truth) ลดการทำ derivative copies"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "สถานะ service (พ.ย. 2025)",
          "body": "**จำไว้สอบ:** Lambda แปลงข้อมูลตอน GET/LIST/HEAD ผ่าน **Object Lambda Access Point** ที่ผูกกับ supporting access point (ยังเป็นหัวข้อในคอร์ส/ข้อสอบ)"
        },
        {
          "type": "paragraph",
          "text": "ข้อควรรู้ด้านสถานะ: ตอนนี้ service นี้ไม่รับลูกค้าใหม่แล้ว แต่ยังออกสอบได้"
        },
        {
          "type": "bulletList",
          "items": [
            "สถานะ: เปิดให้เฉพาะ **ลูกค้าเดิมที่ใช้อยู่แล้ว** (และ APN partner บางราย) ลูกค้าใหม่เปิดใช้ไม่ได้",
            "มีผลตั้งแต่ **7 พฤศจิกายน 2025**",
            "ตรวจสอบจาก docs.aws.amazon.com/AmazonS3/latest/userguide/transforming-objects.html"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์: \"analytics app เห็นข้อมูลที่ลบ PII ออก แต่ marketing app เห็นข้อมูลเต็ม จาก object เดียวกัน ไม่ทำสำเนา\" -> **S3 Object Lambda** (redact ตอน GET) · Access Point ธรรมดาแค่จัดการ access ไม่ได้แปลงข้อมูล",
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
          "type": "heading",
          "text": "กับดักที่เจอบ่อย: อย่าสับสน 5 เรื่องนี้"
        },
        {
          "type": "paragraph",
          "text": "5 ข้อนี้คือจุดที่ผู้สอบมักตอบผิด เพราะคำตอบที่ดูสมเหตุสมผลกลับสลับข้างหรือสลับวิธี:"
        },
        {
          "type": "bulletList",
          "items": [
            "bucket policy ถูกประเมินก่อน default encryption",
            "CORS ตั้งที่ bucket ปลายทาง (ไม่ใช่ต้นทาง)",
            "MFA Delete ใช้ root + CLI เท่านั้น",
            "SSE-C บังคับ HTTPS และทำผ่าน Console ไม่ได้",
            "Object Lambda ต้องมี Access Point เสมอ"
          ]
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
  "midQuestions": [
    {
      "q": "บริษัทเก็บรายงานการเงินใน S3 และฝ่าย compliance ต้องการ **ตรวจสอบย้อนหลังได้ว่าใครเรียกใช้ key ถอดรหัสเมื่อไหร่** รวมทั้งควบคุมสิทธิ์การใช้ key ผ่าน key policy ได้เอง ควรเลือกวิธีเข้ารหัสแบบใดโดยตั้งค่าน้อยที่สุด?",
      "options": [
        "SSE-S3 (AES-256) ซึ่งเป็นค่า default แล้วเปิด S3 server access logs เพื่อดูการใช้งาน",
        "SSE-KMS ด้วย KMS key ที่ระบุเอง แล้วดู trail การเรียก KMS ใน CloudTrail",
        "SSE-C โดยให้ application ส่ง key มากับทุก request พร้อมบันทึก log เอง",
        "Client-Side Encryption ด้วย key ที่เก็บในระบบภายในของบริษัท"
      ],
      "answerIndex": 1,
      "explanation": "**SSE-KMS** ทำให้ทุกการใช้ key ถูกบันทึกผ่าน **CloudTrail** และควบคุมสิทธิ์ด้วย key policy/IAM ได้ โดยตั้งค่าแค่ระบุ KMS key · SSE-S3 AWS จัดการ key ทั้งหมด จึงควบคุมและ audit การใช้ key ไม่ได้ · SSE-C ต้องส่ง key เองทุก request และ S3 ไม่มี trail ของ key ให้ · Client-Side ต้องสร้างและดูแลการเข้ารหัสเองทั้งหมด ซึ่งมากกว่าที่จำเป็น"
    },
    {
      "q": "แอปประมวลผลภาพถ่ายดาวเทียมอ่าน object จำนวนหลายล้านชิ้นจาก bucket ที่ใช้ SSE-KMS และเริ่มได้รับ ThrottlingException จาก KMS ทีมต้องการแก้ปัญหา **โดยยังคงใช้ KMS key ของตัวเองเพื่อ audit ไว้** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนไปใช้ SSE-S3 เพื่อไม่ต้องเรียก KMS อีกต่อไป",
        "เปลี่ยนเป็น DSSE-KMS เพื่อกระจายโหลดไปยัง key สองชั้น",
        "เปิด S3 Bucket Key เพื่อลดจำนวนการเรียก KMS API จาก S3",
        "เพิ่ม retry พร้อม exponential backoff ใน application เพียงอย่างเดียว"
      ],
      "answerIndex": 2,
      "explanation": "**S3 Bucket Key** ให้ S3 ใช้ bucket-level key ภายใน ลดการเรียก KMS ได้สูงสุดประมาณ 99% ทั้งค่าใช้จ่ายและ throttling โดยยังเป็น SSE-KMS อยู่ · SSE-S3 แก้ throttling ได้แต่เสียการควบคุมและ audit key ซึ่งผิดเงื่อนไข · DSSE-KMS เป็นการเข้ารหัสสองชั้น ไม่ได้ออกแบบมาเพื่อลดภาระ KMS · backoff แค่ลดอาการชั่วคราว ไม่ได้ลดจำนวน request ไป KMS"
    },
    {
      "q": "หน่วยงานรัฐแห่งหนึ่งมีข้อกำหนดด้านความปลอดภัยให้ข้อมูลใน S3 ต้อง **เข้ารหัสสองชั้นด้วย KMS key** (dual-layer) ทีมต้องการใช้ฟีเจอร์ที่ S3 รองรับอยู่แล้วโดยไม่ต้องเขียน library เข้ารหัสเอง ควรเลือกอะไร?",
      "options": [
        "SSE-KMS พร้อมเปิด S3 Bucket Key เพื่อเพิ่มชั้นการเข้ารหัสอีกหนึ่งชั้น",
        "SSE-KMS ด้วย multi-Region key เพื่อให้ได้การเข้ารหัสสองชั้น",
        "SSE-S3 ร่วมกับ SSE-KMS โดยส่ง header ทั้งสองในคำขอเดียว",
        "DSSE-KMS โดยระบุ header `x-amz-server-side-encryption: aws:kms:dsse`"
      ],
      "answerIndex": 3,
      "explanation": "**DSSE-KMS** (`aws:kms:dsse`) เข้ารหัสข้อมูล 2 ชั้นด้วย KMS เพื่อตอบ compliance ที่เข้มงวด · SSE-KMS ชั้นเดียว Bucket Key แค่ลดการเรียก KMS ไม่ได้เพิ่มชั้นเข้ารหัส · multi-Region key เกี่ยวกับการใช้ key ข้าม Region ไม่ใช่การเพิ่มชั้น · ระบุ SSE ได้เพียงแบบเดียวต่อ request ไม่ซ้อนกันได้"
    },
    {
      "q": "ทีม security ต้องการ **บังคับให้ทุกการ upload เข้า bucket ต้องแนบ header SSE-KMS** และปฏิเสธ PutObject ที่ไม่ได้ระบุการเข้ารหัสเลย ปัจจุบันตั้ง default encryption ของ bucket เป็น SSE-S3 ไว้แล้ว ควรทำอย่างไรเพื่อให้ **ห้าม upload ที่ไม่ตรงเงื่อนไข**?",
      "options": [
        "bucket policy Deny PutObject เมื่อ s3:x-amz-server-side-encryption ไม่เท่ากับ aws:kms",
        "เปลี่ยน default encryption ของ bucket เป็น SSE-KMS เพราะจะปฏิเสธ object ที่ไม่เข้ารหัส",
        "แนบ IAM policy ที่ Allow เฉพาะ s3:PutObject ให้ user ทุกคนของบริษัทเป็นรายบุคคล",
        "ตั้ง AWS Config rule ตรวจว่า bucket เปิดใช้การเข้ารหัสแบบ SSE-KMS"
      ],
      "answerIndex": 0,
      "explanation": "การ **บังคับ** ต้องใช้ **bucket policy** แบบ Deny PutObject พร้อม condition บน `s3:x-amz-server-side-encryption` (bucket policy ถูกประเมินก่อน default encryption) · Default encryption แค่เข้ารหัสให้อัตโนมัติ ไม่ได้ปฏิเสธ request ใด ๆ · IAM policy แบบ Allow ไม่ได้ตรวจ header การเข้ารหัส · AWS Config เป็นการตรวจจับภายหลัง ไม่ได้ปฏิเสธ request"
    },
    {
      "q": "นักพัฒนาต้องการเข้ารหัส object ฝั่ง server โดย **S3 ต้องไม่เก็บ encryption key ไว้เลย** และทีมจะส่ง key ของตัวเองมากับทุกการอ่านและเขียน ควรใช้วิธีใด และมีข้อกำหนดการเชื่อมต่ออะไรที่ต้องทำตาม?",
      "options": [
        "SSE-KMS โดยนำเข้า key ของทีมเป็น imported key material แล้วเรียกผ่าน HTTP หรือ HTTPS ก็ได้",
        "SSE-C โดยส่ง key ใน HTTP header และต้องเรียกผ่าน HTTPS เท่านั้น",
        "Client-Side Encryption โดยส่ง key ใน header ให้ S3 ถอดรหัสให้ตอน GET",
        "SSE-S3 โดยระบุ key ของทีมใน header `x-amz-server-side-encryption-customer-key`"
      ],
      "answerIndex": 1,
      "explanation": "**SSE-C**: S3 ใช้ key ที่ส่งมาในแต่ละ request เข้ารหัส/ถอดรหัสแล้วทิ้ง ไม่เก็บ key และ **บังคับ HTTPS** (ใช้ผ่าน Console ไม่ได้) · SSE-KMS เก็บ key ใน KMS ซึ่งไม่ตรงข้อกำหนดว่า S3 ต้องไม่เก็บ key · Client-Side เข้ารหัสที่ client เอง S3 ไม่ได้ถอดรหัสให้ · SSE-S3 ใช้ key ที่ S3 จัดการเอง ไม่รับ customer key"
    },
    {
      "q": "บริษัทด้านสุขภาพต้องการให้ข้อมูลผู้ป่วย **ถูกเข้ารหัสที่เครื่อง client ก่อนส่งออกจากเครือข่าย** เพื่อให้ S3 และ AWS ไม่เคยเห็น plaintext เลย โดยทีมยังต้องจัดการ key เอง ควรใช้วิธีใด?",
      "options": [
        "SSE-KMS ด้วย customer managed key ที่เปิด key rotation อัตโนมัติทุกปี",
        "SSE-C ที่ส่ง key มากับ request ผ่าน HTTPS ทุกครั้งที่อ่านหรือเขียน object",
        "Client-Side Encryption ด้วย Amazon S3 Client-Side Encryption Library ก่อน upload",
        "DSSE-KMS เพื่อให้ข้อมูลถูกเข้ารหัสสองชั้นตอนอยู่บน S3 ภายใน Region"
      ],
      "answerIndex": 2,
      "explanation": "**Client-Side Encryption** เข้ารหัสก่อนอัปโหลด S3 เห็นเป็น ciphertext ล้วน และลูกค้าจัดการ key เอง · SSE-KMS เข้ารหัสที่ฝั่ง S3 หลังข้อมูลถึง service แล้ว S3 จึงเห็น plaintext ชั่วขณะ · SSE-C ก็ส่ง plaintext ไปให้ S3 เข้ารหัส (แค่ key มาจากลูกค้า) · DSSE-KMS เป็น server-side เช่นกัน"
    },
    {
      "q": "แอป single-page บนโดเมน `https://app.example.com` (โฮสต์ใน bucket A) ใช้ JavaScript ดึงไฟล์ฟอนต์จาก bucket B ซึ่งเป็น static host อีกตัว browser ขึ้น error CORS ทีมต้องแก้ปัญหาโดย **เปลี่ยนเฉพาะที่จำเป็น** ควรทำที่ไหน?",
      "options": [
        "ตั้ง CORS configuration ที่ bucket A ให้ AllowedOrigins เป็น domain ของ bucket B",
        "เปิด Block Public Access ออกที่ bucket B เพราะ error นี้เกิดจากสิทธิ์สาธารณะ",
        "เพิ่ม bucket policy ที่ bucket B ให้ Principal * อ่าน object ได้",
        "ตั้ง CORS ที่ bucket B ให้ AllowedOrigins เป็น `https://app.example.com`"
      ],
      "answerIndex": 3,
      "explanation": "CORS ต้องตั้งที่ **bucket ปลายทาง (B)** โดย AllowedOrigins ต้องตรงกับ origin ของต้นทางรวม scheme (https://) browser จะส่ง preflight OPTIONS มาถาม · ตั้งที่ bucket A ผิดฝั่ง เพราะ A ไม่ใช่ผู้ตอบ header · Block Public Access ไม่เกี่ยวกับ CORS header · public read policy ให้สิทธิ์อ่านแต่ไม่ได้ทำให้ตอบ Access-Control-Allow-Origin"
    },
    {
      "q": "องค์กรต้องการป้องกันการลบ object version แบบถาวรโดยไม่ได้ตั้งใจใน bucket สำคัญ โดยให้ **ต้องใส่รหัส MFA ทุกครั้งที่ลบ version ถาวร** admin ที่เป็น IAM user ที่มี AdministratorAccess พยายามเปิดใน Console แล้วทำไม่ได้ ควรทำอย่างไร?",
      "options": [
        "เปิด Versioning ก่อน แล้วใช้ root account เปิด MFA Delete ผ่าน CLI",
        "ให้ IAM admin เปิด MFA Delete ผ่าน Console หลังแนบ policy iam:EnableMFADevice",
        "ให้ IAM role ที่มี AdministratorAccess และใช้ MFA แล้วเปิด MFA Delete ผ่าน CLI",
        "ใช้ root account เปิด MFA Delete ผ่าน Console โดยไม่ต้องเปิด Versioning"
      ],
      "answerIndex": 0,
      "explanation": "**MFA Delete** ต้องเปิด **Versioning** ก่อน และตั้งค่าได้เฉพาะ **root account ผ่าน CLI/API** เท่านั้น จึงเป็นพฤติกรรมปกติที่ IAM admin ทำใน Console ไม่ได้ · policy เพิ่มให้ IAM user ไม่ช่วยเพราะเงื่อนไขคือ root · IAM role ต่อให้เป็น admin ก็เปิด MFA Delete ไม่ได้ · Console เปิด MFA Delete ไม่ได้ และต้องมี Versioning"
    },
    {
      "q": "ทีม audit ต้องการ log ของ request ทุกครั้งที่เข้า bucket `customer-data` เพื่อวิเคราะห์ด้วย Athena โดย **ไม่มีค่าบริการส่ง log** (จ่ายเฉพาะ storage) และตั้งค่าอย่างถูกต้อง ควรเลือกอย่างไร?",
      "options": [
        "เปิด S3 server access logging โดยให้ log เขียนกลับเข้า bucket `customer-data` เอง",
        "เปิด S3 server access logging ส่งไป bucket อีกใบใน Region และ account เดียวกัน",
        "ส่ง access log ไป bucket ใน Region อื่นเพื่อความทนทานต่อ disaster",
        "เปิดใช้ CloudTrail data events ซึ่งไม่มีค่าใช้จ่ายและบันทึกทุก request แบบ guaranteed"
      ],
      "answerIndex": 1,
      "explanation": "Access logs ไป S3 ได้ **ไม่มีค่าส่ง log** จ่ายแค่ storage และ bucket ปลายทางต้องอยู่ **Region/account เดียวกัน** query ด้วย Athena ได้ · ชี้กลับ bucket เดิมไม่แนะนำ เพราะ log ที่เขียนเองจะสร้าง log ต่อเนื่อง · ปลายทางแบบ S3 bucket ข้าม Region ไม่รองรับ · CloudTrail data events คิดค่าบริการ ไม่ใช่ทางเลือกที่ไม่มีค่าใช้จ่าย"
    },
    {
      "q": "ผู้ตรวจสอบพบว่า server access logs ของ bucket บางครั้งไม่มี request บางรายการ แต่บริษัทมีข้อกำหนดให้ **บันทึก API call ต่อ object ครบถ้วนไม่ตกหล่น** เพื่อใช้เป็นหลักฐานทางกฎหมาย ควรใช้อะไร?",
      "options": [
        "คงใช้ S3 server access logs และเพิ่มความถี่การส่งมอบ log เป็นทุก 5 นาที",
        "ใช้ S3 Storage Lens ระดับ activity metrics เพื่อดูทุก API call ต่อ object",
        "เปิด CloudTrail data events สำหรับ S3 object-level API calls",
        "เปิด CloudTrail management events เพื่อบันทึกการอ่านและเขียนของ object"
      ],
      "answerIndex": 2,
      "explanation": "Server access logs ส่งแบบ **best-effort** ไม่รับประกันความครบถ้วนหรือเวลา จึงไม่ใช่ audit trail สมบูรณ์ ต้องใช้ **CloudTrail data events** ซึ่งออกแบบสำหรับ object-level API · ไม่มีการตั้งความถี่ส่ง log แบบรับประกันได้ · Storage Lens เป็น metrics รวม ไม่ใช่บันทึกรายคำขอ · management events ไม่รวม object-level API (ต้องเปิด data events)"
    },
    {
      "q": "เว็บไซต์ขายคอร์สออนไลน์ (ไม่ได้ใช้ CloudFront) เก็บวิดีโอใน bucket ที่ private ผู้ใช้ที่ล็อกอินและชำระเงินแล้วต้องดาวน์โหลดได้ภายใน 30 นาที ลูกค้าไม่มี AWS account ทีมต้องการให้ backend ออก URL ชั่วคราวโดยไม่ต้องเปิด bucket เป็น public ควรทำอย่างไร?",
      "options": [
        "สร้าง IAM user ให้ลูกค้าแต่ละคนแล้วแจก access key สำหรับ GetObject",
        "ตั้ง bucket policy อนุญาตเฉพาะ IP address ของลูกค้าแต่ละคน",
        "เปิด bucket เป็น public read แล้วซ่อน URL ไว้หลังหน้า login",
        "ให้ backend สร้าง pre-signed URL ด้วย SDK พร้อมกำหนดอายุ 30 นาที"
      ],
      "answerIndex": 3,
      "explanation": "**Pre-signed URL** ให้สิทธิ์ชั่วคราวแก่ผู้ไม่มี AWS credentials โดยสืบทอดสิทธิ์ของผู้สร้าง URL และกำหนดอายุได้ · IAM user ต่อลูกค้าไม่ scale และเพิ่มภาระจัดการ credentials · IP ของลูกค้าเปลี่ยนได้และไม่เหมาะเป็นกลไกควบคุมสิทธิ์ · public read ทำให้ใครที่รู้ URL ก็โหลดได้ตลอด ผิดหลัก private"
    },
    {
      "q": "นักพัฒนาต้องสร้าง pre-signed URL สำหรับดาวน์โหลดรายงานที่ **ใช้ได้นาน 5 วัน** ด้วย AWS CLI โดยใช้ credentials ของ IAM user และไม่เกินข้อจำกัดของ S3 ควรใช้คำสั่งใด?",
      "options": [
        "`aws s3 presign s3://reports/q4.pdf --expires-in 432000`",
        "`aws s3 presign s3://reports/q4.pdf --expires-in 5` เพราะหน่วยของค่านี้คือวัน",
        "`aws s3 presign s3://reports/q4.pdf --expires-in 1209600` เพื่อให้มีเวลาเผื่อเป็นสองเท่า",
        "`aws s3 presign s3://reports/q4.pdf` เพราะ default หมดอายุที่ 7 วันอยู่แล้ว"
      ],
      "answerIndex": 0,
      "explanation": "CLI/SDK ตั้งอายุได้สูงสุด **604800 วินาที (7 วัน)**; 5 วัน = **432000 วินาที** ผ่าน `--expires-in` · หน่วยของ `--expires-in` คือ **วินาที** ค่า 5 จึงหมดอายุใน 5 วินาที · 1209600 (14 วัน) เกินเพดาน 7 วัน · ค่า default ของ CLI คือ 3600 วินาที (1 ชั่วโมง) ไม่ใช่ 7 วัน"
    },
    {
      "q": "พนักงานคนหนึ่งสร้าง pre-signed URL ด้วย IAM user ของตน แล้วส่งให้พาร์ทเนอร์ ต่อมาองค์กรเพิกถอนสิทธิ์ s3:GetObject ของ IAM user นั้นก่อน URL หมดอายุ พาร์ทเนอร์ยังใช้ URL เดิมได้หรือไม่?",
      "options": [
        "ได้ เพราะสิทธิ์ถูก embed ใน URL ตั้งแต่ตอนสร้างและคงอยู่จนกว่าจะหมดอายุ",
        "ไม่ได้ เพราะ URL ใช้สิทธิ์ของผู้สร้าง เมื่อสิทธิ์ถูกเพิกถอน URL ก็ใช้ไม่ได้ด้วย",
        "ได้ เพราะ S3 ตรวจเฉพาะลายเซ็นกับเวลา ไม่ตรวจสิทธิ์ของผู้สร้างอีก",
        "ไม่ได้ เฉพาะกรณีที่ลบ IAM user ทิ้ง ส่วนการถอนสิทธิ์ไม่กระทบ URL"
      ],
      "answerIndex": 1,
      "explanation": "ผู้ถือ pre-signed URL มี **สิทธิ์เท่ากับ principal ที่สร้าง URL** ณ เวลาที่ใช้ ถ้าสิทธิ์ถูกเพิกถอน URL จึงใช้ไม่ได้ทันที · ตัวเลือกที่ว่าสิทธิ์ถูกฝังไว้ถาวรผิด เพราะ S3 ประเมินสิทธิ์ของผู้สร้างตอนใช้ · S3 ไม่ได้ตรวจแค่ลายเซ็น · การถอนสิทธิ์ก็กระทบ URL ไม่ใช่เฉพาะการลบ user"
    },
    {
      "q": "bucket ขนาดใหญ่ของบริษัทถูกใช้ร่วมกันโดยทีม finance (อ่าน/เขียน prefix `/finance`) ทีม sales (อ่าน/เขียน prefix `/sales`) และ bucket policy เดียวยาวและแก้ยากมาก ทีมต้องการ **แยกการจัดการสิทธิ์ตาม use case** โดยไม่ต้องแตก bucket ออกเป็นหลายใบ ควรใช้อะไร?",
      "options": [
        "สร้าง S3 Object Lambda Access Point ให้แต่ละทีมเพื่อกรอง prefix ที่ไม่เกี่ยวข้อง",
        "สร้าง S3 Multi-Region Access Point แล้วแยกสิทธิ์ตามทีม",
        "สร้าง S3 Access Point แยกตามทีม โดยแต่ละอันมี access point policy ของตัวเอง",
        "ตั้ง Object Ownership เป็น Bucket owner preferred ให้แต่ละทีม"
      ],
      "answerIndex": 2,
      "explanation": "**S3 Access Points** ให้แต่ละ use case มี DNS name และ **access point policy** ของตัวเอง ลดความซับซ้อนของ bucket policy เดียว · Object Lambda ใช้แปลงข้อมูลตอน GET ไม่ใช่วิธีหลักในการแยกสิทธิ์ · Multi-Region Access Point ใช้กระจาย request ไปหลาย Region ไม่ใช่แยกสิทธิ์ตามทีม · Object Ownership ควบคุมความเป็นเจ้าของ object/ACL ไม่ใช่สิทธิ์ตามทีม"
    },
    {
      "q": "ทีม data ต้องการให้ access point ของ bucket ถูกเข้าถึง **ได้จากภายใน VPC เท่านั้น** ไม่ให้เข้าผ่าน internet ควรตั้งค่าอย่างไร?",
      "options": [
        "access point แบบ Internet origin แล้วเพิ่ม security group จำกัด IP ของ VPC",
        "access point แบบ Internet origin แล้วเปิด NAT Gateway ให้เฉพาะ subnet ของทีม",
        "access point แบบ VPC origin โดยไม่ต้องมี VPC endpoint เพราะ route ผ่าน IGW ได้",
        "access point แบบ VPC origin ผ่าน VPC endpoint ที่ policy อนุญาต bucket และ access point"
      ],
      "answerIndex": 3,
      "explanation": "**VPC origin** จำกัดให้เข้า access point ได้จากภายใน VPC เท่านั้น ต้องสร้าง **VPC Endpoint** และ endpoint policy ต้องอนุญาตทั้ง target bucket และ access point · Internet origin เปิดทาง internet อยู่แล้ว และ security group ไม่ได้ผูกกับ access point · NAT Gateway เป็นเส้นทางออก internet ไม่ใช่การจำกัด origin · VPC origin ต้องมี VPC endpoint จึงจะเข้าถึงได้"
    },
    {
      "q": "บริษัทมีไฟล์ลูกค้าใน S3 ชุดเดียว ทีม analytics ต้องเห็นข้อมูลที่ **ลบ PII ออกแล้ว** ส่วนทีม marketing ต้องเห็นข้อมูลเต็ม ผู้บริหารไม่ต้องการเก็บสำเนาข้อมูลหลายชุด ควรใช้อะไร?",
      "options": [
        "S3 Object Lambda ที่ใช้ Lambda redact PII ตอน GET ผ่าน Object Lambda Access Point",
        "เปิด S3 Replication ไป bucket ที่สอง แล้วใช้ Lambda ลบ PII ในสำเนา",
        "ใช้ S3 Access Point แยกสองอัน ให้ analytics เข้าได้เฉพาะบาง prefix ของ bucket",
        "เปิด SSE-KMS แล้วให้ analytics ไม่มีสิทธิ์ใช้ key ถอดรหัสส่วนที่มี PII"
      ],
      "answerIndex": 0,
      "explanation": "**S3 Object Lambda** แปลงข้อมูลตอน GET/HEAD/LIST โดยมี object ต้นฉบับชุดเดียว (single source of truth) ให้แต่ละแอปเห็นมุมมองต่างกัน (หมายเหตุ: ตั้งแต่ พ.ย. 2025 เปิดให้เฉพาะลูกค้าที่ใช้อยู่แล้ว แต่ยังเป็นเนื้อหาที่ออกข้อสอบได้) · Replication สร้างสำเนาซ้ำ ซึ่งผู้บริหารไม่ต้องการ · Access Point ธรรมดาจัดการสิทธิ์ตาม prefix ไม่แปลงเนื้อหาใน object · KMS ควบคุมได้แค่ถอดรหัสทั้งไฟล์หรือไม่ ไม่ redact เฉพาะบางฟิลด์"
    },
    {
      "q": "นักพัฒนาต้องสร้าง S3 Object Lambda เพื่อแปลง XML เป็น JSON ตอนอ่านไฟล์ แต่ไม่แน่ใจว่าต้องเตรียมอะไรก่อน ข้อใดเป็นลำดับที่ถูกต้องในการตั้งค่า?",
      "options": [
        "สร้าง Object Lambda Access Point ชี้ตรงไปที่ bucket โดยไม่ต้องมี access point อื่น",
        "สร้าง Access Point แล้วสร้าง Object Lambda Access Point ผูก Lambda เข้ากับ access point นั้น",
        "เปิด S3 Event Notification เรียก Lambda ทุกครั้งที่มี GET แล้วเขียนทับ object",
        "ใช้ Lambda@Edge ที่ origin response ของ CloudFront หน้า bucket เพื่อแปลง XML เป็น JSON"
      ],
      "answerIndex": 1,
      "explanation": "Object Lambda ทำงานร่วมกับ **S3 Access Point เสมอ**: ต้องมี supporting access point ก่อน แล้วสร้าง **Object Lambda Access Point** ผูกกับ Lambda · ชี้ตรงไป bucket โดยไม่มี access point ไม่ได้ · S3 Event Notification ไม่ถูกเรียกตอน GET และการเขียนทับ object ทำลายข้อมูลต้นฉบับ · Lambda@Edge ใช้ได้กับ CloudFront แต่ไม่ใช่ขั้นตอนตั้งค่า S3 Object Lambda ตามที่ถาม"
    },
    {
      "q": "แอปเรียก PutObject โดยแนบ header `x-amz-server-side-encryption: AES256` แต่ bucket policy มี Deny เมื่อ `s3:x-amz-server-side-encryption` ไม่เท่ากับ `aws:kms` และ default encryption ของ bucket เป็น SSE-S3 ผลลัพธ์จะเป็นอย่างไร?",
      "options": [
        "สำเร็จ เพราะ default encryption ถูกประเมินก่อน bucket policy และเข้ารหัสให้อยู่แล้ว",
        "สำเร็จ แต่ S3 จะแก้ header ของ request ให้เป็น aws:kms ตาม policy อัตโนมัติ",
        "request ถูกปฏิเสธ เพราะ bucket policy ถูกประเมินก่อนและ header ไม่ตรงเงื่อนไข",
        "ถูกปฏิเสธเฉพาะเมื่อ upload ผ่าน Console ส่วน SDK หรือ CLI ยังผ่านได้ตามปกติ"
      ],
      "answerIndex": 2,
      "explanation": "**Bucket policy ถูกประเมินก่อน default encryption** และ Deny ที่ condition ไม่ตรง (AES256 ≠ aws:kms) จะชนะ request จึงถูกปฏิเสธ · default encryption ไม่ได้ถูกประเมินก่อน policy · S3 ไม่แก้ header ของ request ให้ตาม policy · เงื่อนไข Deny ใช้กับทุกช่องทางที่ส่ง header นี้ ไม่ได้ขึ้นกับ Console หรือ SDK"
    },
    {
      "q": "ทีมต้องการ **เห็นภาพชัดว่า object ที่ upload ใหม่โดยไม่ระบุการเข้ารหัสเลย** หลังเดือนมกราคม 2023 จะถูกเข้ารหัสอย่างไรใน bucket ที่ไม่ได้ตั้ง default encryption เอง และยังไม่มี bucket policy ใด ๆ ผลลัพธ์ที่ถูกต้องคือข้อใด?",
      "options": [
        "เก็บแบบไม่เข้ารหัสจนกว่าจะตั้ง default encryption ที่ระดับ bucket",
        "ถูกเข้ารหัสด้วย SSE-KMS โดยใช้ AWS managed key `aws/s3` อัตโนมัติ",
        "ถูกปฏิเสธการ upload เพราะ S3 บังคับให้ระบุ header เข้ารหัสทุกครั้ง",
        "ถูกเข้ารหัสด้วย SSE-S3 (AES-256) อัตโนมัติเป็นค่า default"
      ],
      "answerIndex": 3,
      "explanation": "ตั้งแต่ ม.ค. 2023 S3 เข้ารหัส object ใหม่ทุกชิ้นด้วย **SSE-S3 (AES-256) เป็นค่า default** โดยอัตโนมัติ · ไม่มีกรณี object ไม่เข้ารหัสอีกแล้ว · SSE-KMS ไม่ใช่ default ต้องตั้งเอง · S3 ไม่ปฏิเสธ upload ที่ไม่มี header เข้ารหัส (จะปฏิเสธได้ก็ต่อเมื่อมี bucket policy Deny)"
    },
    {
      "q": "บริษัทต้องการ deny PutObject ทุกรายการที่ **ไม่ระบุ header การเข้ารหัสมาเลย** (ไม่มี `x-amz-server-side-encryption`) โดยไม่สนใจว่าเป็นวิธีใด ควรเขียน condition ใน bucket policy อย่างไร?",
      "options": [
        "ใช้ `Null` condition กับ key `s3:x-amz-server-side-encryption` เป็น `true` ใน statement แบบ Deny",
        "ใช้ `StringNotEquals` กับ `s3:x-amz-server-side-encryption` เป็น `AES256` ใน statement แบบ Deny",
        "ใช้ `Bool` condition กับ `aws:SecureTransport` เป็น `false` ใน statement แบบ Deny",
        "ใช้ `StringEquals` กับ `s3:x-amz-server-side-encryption-customer-algorithm` เป็น `AES256` ใน statement แบบ Deny"
      ],
      "answerIndex": 0,
      "explanation": "`Null` condition กับ `s3:x-amz-server-side-encryption` เป็น true จะตรงเมื่อ **ไม่มี header นี้เลย** จึง Deny request ที่ไม่ระบุการเข้ารหัส · StringNotEquals AES256 จะบังคับ SSE-S3 อย่างเดียวและปฏิเสธ aws:kms ด้วย ไม่ตรงโจทย์ · aws:SecureTransport ตรวจ HTTPS ไม่ใช่การเข้ารหัส · customer-algorithm ใช้บังคับ SSE-C เท่านั้น"
    }
  ],
  "examQuestions": [
    {
      "q": "An asset management company stores financial reports in the `fin-reports` bucket, which currently uses SSE-S3 by default. Internal auditors need to know retroactively **who used the decryption key and when**, and the security team wants to control key usage through its own key policy. S3 must continue to perform the encryption and decryption. Which solution requires the **LEAST configuration**?",
      "options": [
        "SSE-KMS with a customer managed key, and use AWS CloudTrail to audit key usage",
        "SSE-S3 with S3 server access logging enabled on the bucket to see who requested decryption and when",
        "SSE-C, with the application sending the key on every request and recording key usage in its own database",
        "Client-side encryption with a key stored in the company's HSM, with key usage logged on the application side"
      ],
      "answerIndex": 0,
      "explanation": "**SSE-KMS** logs every use of the key in **CloudTrail** and controls permissions through the key policy and IAM, and the only setup is to specify the KMS key for the bucket · SSE-S3 has S3 manage the keys entirely, so key usage cannot be controlled or audited (server access logs record requests, not key usage) · SSE-C requires sending the key on every request and S3 provides no key trail, so you must build your own logging · Client-side encryption requires building and maintaining all the encryption yourself, which is more than necessary, and S3 would not perform the encryption"
    },
    {
      "q": "A startup's satellite imagery analysis application reads millions of objects from a bucket that uses SSE-KMS with a customer managed key, and it begins receiving `ThrottlingException` errors from AWS KMS during batch jobs. The compliance team confirms that the company's **KMS key must still be used and must remain auditable through CloudTrail**. The team wants to reduce throttling by making the change on the S3 side as much as possible. What should the team do?",
      "options": [
        "Change the bucket's default encryption to SSE-S3 so that reads no longer need to call KMS",
        "Enable an S3 Bucket Key on the bucket so that S3 reduces the number of KMS API calls",
        "Switch to DSSE-KMS so that S3 spreads calls across two layers of data keys and reduces the load on each key",
        "Increase the retries with exponential backoff in the application's SDK for longer, without changing any bucket settings"
      ],
      "answerIndex": 1,
      "explanation": "An **S3 Bucket Key** lets S3 use a bucket-level key internally, which reduces KMS calls by about 99% (both cost and throttling) while remaining auditable SSE-KMS (another option is to request a KMS quota increase) · SSE-S3 would resolve throttling but loses control and auditing of the key, which violates the requirement · DSSE-KMS does not support S3 Bucket Keys, so it does not reduce KMS calls · Backoff helps with transient symptoms but does not reduce the number of requests to KMS"
    },
    {
      "q": "A government agency must comply with a security standard that requires data stored in S3 to be encrypted in **two independent layers** by using keys from AWS KMS. The development team does not want to write client-side encryption libraries and wants S3 to do all of the work through a header specified at upload time. What should the team choose?",
      "options": [
        "SSE-KMS with an S3 Bucket Key enabled so that S3 encrypts at both the bucket level and the object level in two layers",
        "SSE-C, sending two keys with each request so that S3 encrypts with both keys in sequence",
        "DSSE-KMS, by specifying the header `x-amz-server-side-encryption: aws:kms:dsse`",
        "SSE-S3 combined with the bucket's default encryption so that objects are encrypted by both settings"
      ],
      "answerIndex": 2,
      "explanation": "**DSSE-KMS** (`aws:kms:dsse`) encrypts data in 2 layers by using KMS to meet strict compliance requirements, and S3 does all of it through a header · SSE-KMS is single-layer encryption, and a Bucket Key only reduces KMS calls and does not add an encryption layer · SSE-C accepts only one key per request and is not dual-layer · SSE-S3 specified through both the header and default encryption is still single-layer encryption"
    },
    {
      "q": "An e-commerce company's security team wants the `orders-archive` bucket to **deny every PutObject that does not specify SSE-KMS**. Multiple teams and accounts upload to this bucket by using a variety of tools. The bucket's default encryption is currently SSE-S3, and the team wants enforcement on the S3 side so that it does not have to modify every application. What should the team do?",
      "options": [
        "Change the bucket's default encryption to SSE-KMS so that S3 rejects objects that do not specify an encryption header",
        "Attach an IAM policy with an encryption condition individually to every company user and role that writes to this bucket",
        "Enable S3 Object Lock in compliance mode so that S3 rejects objects that do not meet the required encryption",
        "Add a bucket policy that denies `s3:PutObject` when `s3:x-amz-server-side-encryption` is not equal to `aws:kms`"
      ],
      "answerIndex": 3,
      "explanation": "**Enforcement** is done with a **bucket policy** that denies PutObject with a condition on `s3:x-amz-server-side-encryption`, which covers every principal, including those in other accounts · Default encryption only encrypts by default and does not reject any request · An IAM policy would need to be updated for every identity and does not cover principals in other accounts · Object Lock protects against deletion and overwrites and does not enforce encryption"
    },
    {
      "q": "An insurance company's development team wants to encrypt objects on the server side, but **S3 must never store the encryption key**, and the team does not want to use KMS because internal policy requires the key to remain only in the company's HSM. The application will send the key with every read and write. Which connection requirement applies, and which method should the team choose?",
      "options": [
        "SSE-C, sending the key in an HTTP header on every request, and calls must use HTTPS only",
        "SSE-KMS, importing the company's key as imported key material, and calling over either HTTP or HTTPS",
        "Client-side encryption, sending the key in a header so that S3 decrypts the object on GET when users request it",
        "SSE-S3, specifying the company's key in the `x-amz-server-side-encryption-customer-key` header at upload time"
      ],
      "answerIndex": 0,
      "explanation": "**SSE-C**: S3 uses the key sent with each request to encrypt or decrypt and then discards it without storing it, and it **requires HTTPS** (it cannot be used through the Console) · SSE-KMS stores key material in KMS, which violates the requirement that the key stay only in the company's HSM, and an imported key still resides in KMS · Client-side encryption is performed by the client itself, and S3 does not decrypt for you · SSE-S3 uses keys that S3 manages itself and does not accept customer keys (the `customer-key` header belongs to SSE-C) · Note: since April 2026, SSE-C is disabled by default for new buckets (and for existing buckets that have no SSE-C objects) and must be enabled through PutBucketEncryption (BlockedEncryptionTypes = NONE) before use"
    },
    {
      "q": "A healthcare company must upload patient test results to Amazon S3 with the requirement that **data must be encrypted on the client machine before it leaves the internal network**, so that S3 and AWS never see plaintext, and the team must manage all the keys itself. All connections already use HTTPS. Which method should the company use?",
      "options": [
        "SSE-KMS with a customer managed key that has automatic key rotation enabled and HTTPS enforced by a bucket policy",
        "Client-side encryption with the Amazon S3 Client-Side Encryption Library before upload",
        "SSE-C, sending the company's key with every request over HTTPS so that S3 encrypts the data and discards the key immediately",
        "DSSE-KMS so that data is encrypted in two layers as soon as it reaches S3, before it is written to disk in each AZ"
      ],
      "answerIndex": 1,
      "explanation": "**Client-side encryption** encrypts before upload, so S3 sees only ciphertext and the customer manages the keys · SSE-KMS encrypts after the data reaches S3 (S3 receives plaintext over TLS) · SSE-C sends plaintext to S3, which encrypts it with the key the customer sends, so S3 still sees plaintext momentarily · DSSE-KMS is also server-side, so it does not meet the requirement that S3 must never see plaintext"
    },
    {
      "q": "A company's single-page web application is hosted at `https://app.example.com` as a static website in bucket A. When its JavaScript tries to `fetch` a font file from bucket B (another static website that already has public read enabled), the browser shows a CORS error in the console. The team wants to fix the problem by **changing only what is necessary**. Where should the team make the change?",
      "options": [
        "Add a CORS configuration on bucket A with AllowedOrigins set to the domain of bucket B so that the browser allows the request",
        "Add a bucket policy on bucket B that allows `s3:GetObject` for bucket A so that A can fetch the file from B directly",
        "Add a CORS configuration on bucket B with AllowedOrigins set to `https://app.example.com`",
        "Turn off Block Public Access for the entire account, because this error occurs when B is not fully public"
      ],
      "answerIndex": 2,
      "explanation": "CORS must be configured on the **destination bucket (B)**, which is the one that returns `Access-Control-Allow-Origin`. AllowedOrigins must match the origin of the requester, including the scheme (`https://`), and the browser sends a preflight `OPTIONS` request first · Configuring A is the wrong side, because A does not return the header · A bucket policy grants read permissions to an identity and is unrelated to CORS (and the bucket does not fetch the file, the user's browser does) · B is already public, so the problem is not Block Public Access"
    },
    {
      "q": "An organization wants to prevent accidental permanent deletion of object versions in the `legal-docs` bucket and **require MFA confirmation every time a version is permanently deleted**. An IAM user administrator with `AdministratorAccess` fails to enable this feature through the Console, and the bucket does not yet have versioning enabled. What should the organization do to meet the requirement?",
      "options": [
        "Have an IAM admin enable MFA Delete through the Console after attaching a policy that additionally allows `iam:EnableMFADevice`",
        "Enable Object Lock in governance mode so that S3 automatically enforces MFA when deleting versions",
        "Have the root user enable MFA Delete through the Console without enabling versioning, because it is a separate option",
        "Enable versioning, and have the root user enable MFA Delete through the CLI"
      ],
      "answerIndex": 3,
      "explanation": "**MFA Delete** requires **versioning** to be enabled first and can be configured only by the **root user through the CLI or API**, so it is expected that an IAM admin cannot do it in the Console · Adding a policy to an IAM user does not help, because the requirement is the root user · Object Lock is a different mechanism and does not enable MFA Delete · The Console cannot enable MFA Delete, and MFA Delete is tied to versioning, so versioning must be enabled first"
    },
    {
      "q": "An audit team at a fintech company wants logs of requests to the `customer-data` bucket so that it can analyze access patterns with Amazon Athena. The team wants **no charge for log delivery** (paying only for storage) and wants log delivery configured correctly according to S3 requirements. Another bucket already exists in the same account and Region. What should the team choose?",
      "options": [
        "Enable S3 server access logging and send the logs to another bucket in the same account and Region",
        "Enable S3 server access logging and write the logs back into the `customer-data` bucket itself to reduce the number of buckets",
        "Enable S3 server access logging and send the logs to a bucket in another Region for greater disaster resilience",
        "Enable CloudTrail data events for S3, which record requests completely and have zero log delivery cost"
      ],
      "answerIndex": 0,
      "explanation": "Server access logs delivered to S3 have **no log delivery charge** (you pay only for storage), the destination bucket must be in the **same Region and account**, and the logs can be queried with Athena · Pointing back at the same bucket creates a logging loop (logs generating more logs) · A cross-Region destination is not supported · CloudTrail data events are charged by event count and are used when completeness is required, which does not meet the no-delivery-charge requirement"
    },
    {
      "q": "A company's auditor finds that the server access logs of the `contracts` bucket are missing some requests during certain periods, while a legal requirement calls for **complete, gap-free evidence of object-level API calls**. The team tried changing the destination of the server access logs to CloudWatch Logs but is still unsure. What should the team use as the primary evidence?",
      "options": [
        "Continue using server access logs and configure log delivery every 5 minutes so that nothing is lost",
        "Enable CloudTrail data events for S3 object-level API calls",
        "Use server access logs delivered to CloudWatch Logs and read them with Logs Insights, which guarantees completeness",
        "Enable S3 Versioning and MFA Delete to obtain a complete access history for every version of each object"
      ],
      "answerIndex": 1,
      "explanation": "Server access logs are delivered on a **best-effort** basis with no guarantee of completeness or timing, so they are not a complete audit trail. Use **CloudTrail data events** to record object-level API calls · There is no setting for guaranteed log delivery frequency · Changing the destination to CloudWatch Logs changes the format and querying but not the best-effort nature · Versioning and MFA Delete retain object history but do not record who called which API"
    },
    {
      "q": "An online course platform stores lesson videos in a private bucket. Customers who are logged in and have paid must be able to download a file for 30 minutes after purchase. Customers do not have AWS accounts, and the team wants the access to be tied to the **IAM role of the backend that generates the URL**, without making the bucket public and without distributing credentials to customers. What should the team do?",
      "options": [
        "Create an IAM user for each customer with a policy that allows `s3:GetObject` only on the purchased file, and send the access key to the customer",
        "Make the bucket public read and keep the URL behind a login page so that only paying users see the download link",
        "Have the backend generate a pre-signed URL with the SDK, set to expire in 30 minutes, and send it to the customer",
        "Have customers call `sts:AssumeRole` with their own federated accounts to receive temporary credentials for a download role"
      ],
      "answerIndex": 2,
      "explanation": "A **pre-signed URL** grants temporary access to people without AWS credentials by inheriting the permissions of the principal that generated the URL, and you can set its expiration · An IAM user per customer does not scale and adds the burden of managing and rotating credentials · Public read lets anyone who knows the URL download indefinitely, which violates the private requirement · AssumeRole requires a trusted identity, which customers without an AWS account or a linked IdP do not have, and it adds significant complexity"
    },
    {
      "q": "A developer at a consulting company must create a download link for the report `q4.pdf` in the `reports` bucket that customers can use for **5 days**. The link will be generated with the AWS CLI from a machine that uses a regular IAM user, and it must not exceed S3 limits. Which command is correct?",
      "options": [
        "`aws s3 presign s3://reports/q4.pdf --expires-in 5`, because the value of this option is specified in days",
        "`aws s3 presign s3://reports/q4.pdf --expires-in 1209600`, to allow double the time that is needed",
        "`aws s3 presign s3://reports/q4.pdf`, because the default value for this command already expires at 7 days",
        "`aws s3 presign s3://reports/q4.pdf --expires-in 432000`"
      ],
      "answerIndex": 3,
      "explanation": "The CLI and SDKs allow a pre-signed URL lifetime of at most **604800 seconds (7 days)**, and 5 days = **432000 seconds** through `--expires-in` · The unit of `--expires-in` is **seconds**, so a value of 5 expires in 5 seconds · 1209600 (14 days) exceeds the 7-day ceiling · The CLI default is 3600 seconds (1 hour), not 7 days"
    },
    {
      "q": "A sales employee generates a pre-signed URL with their own IAM user to send a proposal file to a partner. The URL is set to expire in 7 days. On day 2, an administrator revokes the `s3:GetObject` permission of that IAM user because the employee changed departments. The partner opens the original URL on day 3, before it has expired. What is the result?",
      "options": [
        "Access is denied, because the URL uses the creator's permissions, and once those permissions are revoked, the URL no longer works",
        "Access succeeds, because the permissions are embedded in the URL when it is created and remain until the URL expires",
        "Access succeeds, because S3 checks only the signature and expiration time and does not check the creator's current permissions",
        "Access is denied only if the IAM user is deleted, while revoking permissions does not affect the URL"
      ],
      "answerIndex": 0,
      "explanation": "A holder of a pre-signed URL has the **same permissions as the principal that generated the URL** at the time of use. If those permissions are revoked or the user is deleted, the URL stops working immediately · Permissions are not permanently embedded in the URL · S3 evaluates the creator's permissions at the time of use and does not check only the signature and time · Revoking permissions has the same effect as deleting the user, not only deletion"
    },
    {
      "q": "A company's large bucket is shared by the finance team (read/write on the `finance/` prefix), the sales team (read/write on the `sales/` prefix), and an analytics pipeline (read-only on the whole bucket). The single bucket policy is hundreds of lines long and hard to change. The team wants to **manage permissions separately for each use case** without splitting the bucket into multiple buckets, and wants each team to have its own access endpoint. What should the team use?",
      "options": [
        "Create an S3 Object Lambda Access Point for each team to filter out unrelated prefixes before returning data to the team",
        "Create an S3 Access Point for each team, each with its own access point policy",
        "Create a single S3 Multi-Region Access Point and write sub-policies for each team within that access point's policy",
        "Issue pre-signed URLs that expire in 7 days to everyone on each team instead of defining policies at the bucket level"
      ],
      "answerIndex": 1,
      "explanation": "**S3 Access Points** give each use case its own DNS name and **access point policy**, which reduces the complexity of a single bucket policy · Object Lambda transforms data on GET and is not the primary way to separate permissions (and it still requires a supporting access point) · A Multi-Region Access Point is for access across multiple Regions, so it does not fit a single bucket that needs separated permissions · Pre-signed URLs are temporary per-file permissions and are not suitable as a permanent permission management system"
    },
    {
      "q": "An insurance company's data team has a pipeline in a VPC that must read the `claims-data` bucket, and the security policy requires that **the bucket's access point be reachable only from within the VPC and never through the internet**. The pipeline's subnets are currently private and have no NAT gateway. How should the team configure this?",
      "options": [
        "Create an access point with an Internet origin and add a security group that restricts access to the VPC's IP addresses only",
        "Create an access point with an Internet origin and enable a NAT gateway only for the pipeline's subnets to reach the internet",
        "Create an access point with a VPC network origin and access it through a VPC endpoint whose endpoint policy allows the bucket and the access point",
        "Create an access point with a VPC origin and let the pipeline access it through an internet gateway without creating a VPC endpoint"
      ],
      "answerIndex": 2,
      "explanation": "A **VPC origin** restricts access to the access point to within the VPC only, and you must create a **VPC endpoint** whose endpoint policy allows both the target bucket and the access point · An Internet origin already opens the internet path, and security groups are not associated with access points · A NAT gateway is a path out to the internet and is not a way to restrict access · A VPC origin must be reached through a VPC endpoint, not an internet gateway"
    },
    {
      "q": "An e-commerce company stores a single customer data CSV file in Amazon S3. The analytics team must see the data with **PII (names and phone numbers) removed**, while the marketing team must see the full data. Executives do not want multiple copies of the data, to reduce the risk of data leaks and storage costs, and want both teams to read from the same original object. What should the company use?",
      "options": [
        "Enable S3 Replication to a second bucket and use Lambda to remove PII in the copy so that analytics reads from that bucket",
        "Create two S3 Access Points, with the analytics access point restricted to a prefix that contains no personal data",
        "Write a bucket policy that lets the analytics team read only the non-PII columns of the same CSV file",
        "S3 Object Lambda, using a Lambda function to redact PII on GET through an Object Lambda Access Point"
      ],
      "answerIndex": 3,
      "explanation": "**S3 Object Lambda** transforms data on GET, HEAD, and LIST while keeping a single original object (single source of truth), so each application sees a different view · Replication creates duplicate copies, which the executives do not want · A regular Access Point manages permissions by prefix and does not transform content inside files · A bucket policy controls permissions at the object or prefix level, not at the column level inside a file (note: Object Lambda has been available only to existing customers since November 2025, but it is still an exam topic)"
    },
    {
      "q": "A developer at a media company must create an S3 Object Lambda to convert XML files to JSON when an application reads them. The `media-xml` bucket already exists, and the Lambda function has already been written. The team is unsure of the order in which to prepare the resources. Which setup order is correct?",
      "options": [
        "Create an S3 Access Point first, and then create an Object Lambda Access Point that points to that access point along with the Lambda function",
        "Create an Object Lambda Access Point that points directly at the bucket along with the Lambda function, with no other access point needed first",
        "Configure an S3 Event Notification to invoke Lambda on every GET and have Lambda write the JSON over the original object",
        "Create a CloudFront Function on the bucket's origin request to convert XML to JSON before it is sent to the application"
      ],
      "answerIndex": 0,
      "explanation": "Object Lambda **always works with an S3 Access Point**: a supporting access point must exist first, and then you create an **Object Lambda Access Point** that is associated with the Lambda function · It cannot point directly at a bucket without an access point · S3 Event Notifications have no event for GET, and overwriting the object destroys the original data · A CloudFront Function runs at the edge, has no network access, and is not how S3 Object Lambda transforms data"
    },
    {
      "q": "A company has a bucket policy that denies `s3:PutObject` when `s3:x-amz-server-side-encryption` is not equal to `aws:kms`, and the bucket's default encryption is set to SSE-S3. A legacy application calls `PutObject` with the header `x-amz-server-side-encryption: AES256`. After deployment, the administrator expects that default encryption will let the request pass. What is the result of the request?",
      "options": [
        "It succeeds, because default encryption is evaluated before the bucket policy and the object is already encrypted with SSE-S3",
        "It is denied, because the bucket policy is evaluated first and the `AES256` header does not match the `aws:kms` condition",
        "It succeeds, with S3 automatically changing the request header to `aws:kms` to match the policy before saving the object",
        "It is denied only when uploading through the Console, while the SDK and CLI can still succeed because the policy checks only the Console's header"
      ],
      "answerIndex": 1,
      "explanation": "The **bucket policy is evaluated before default encryption**, and a Deny whose condition matches (`AES256` ≠ `aws:kms`) causes the request to be denied · Default encryption is not evaluated before the policy and does not override a Deny · S3 does not modify request headers to conform to a policy · The Deny condition applies to every channel that sends this header, regardless of the Console, SDK, or CLI"
    },
    {
      "q": "A company's product team creates a new bucket in 2026 without setting default encryption, without any bucket policy, and without specifying an encryption header in the uploading application. A compliance auditor asks in what encryption state the uploaded objects are stored, according to the current behavior of S3 that the team must record in its documentation. What is the correct answer?",
      "options": [
        "They are stored unencrypted until the team manually sets default encryption at the bucket level",
        "They are encrypted with SSE-KMS using the AWS managed key `aws/s3`, which S3 creates when the bucket is created",
        "They are automatically encrypted with SSE-S3 (AES-256) by default, since January 2023",
        "The upload is rejected, because S3 requires every PutObject to explicitly specify an encryption header"
      ],
      "answerIndex": 2,
      "explanation": "Since January 2023, S3 automatically encrypts every new object with **SSE-S3 (AES-256) as the default**, so there is no case in which a new object is unencrypted · SSE-KMS is not the default and must be configured or specified in the request · S3 does not reject uploads that lack an encryption header (it rejects them only when a bucket policy Deny applies)"
    },
    {
      "q": "A company's security team wants the `shared-drop` bucket to deny PutObject requests that **do not send any encryption header at all**, regardless of the method the sender chooses (both SSE-S3 and SSE-KMS are acceptable, as long as one is specified). How should the condition in the Deny statement of the bucket policy be written to meet this requirement?",
      "options": [
        "Use `StringNotEquals` on the key `s3:x-amz-server-side-encryption` with the value `AES256`",
        "Use a `Bool` condition on the key `aws:SecureTransport` set to `false` to deny requests that are not encrypted in transit",
        "Use `StringEquals` on the key `s3:x-amz-server-side-encryption-customer-algorithm` with the value `AES256`",
        "Use a `Null` condition on the key `s3:x-amz-server-side-encryption` set to `true`"
      ],
      "answerIndex": 3,
      "explanation": "A `Null` condition on `s3:x-amz-server-side-encryption` set to `true` matches when **the header is absent**, so it denies requests that specify no encryption and accepts both AES256 and aws:kms · `StringNotEquals AES256` would enforce SSE-S3 only and would also deny SSE-KMS, which does not fit the requirement · `aws:SecureTransport` checks for HTTPS, not object encryption · `customer-algorithm` is an SSE-C key and does not cover the case where no header is present"
    }
  ]
};

export default topic;
