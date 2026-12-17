import type { Topic } from "../types";

const topic: Topic = {
  "slug": "security-encryption",
  "no": "27",
  "title": "Security & Encryption",
  "subtitle": "Security & Encryption",
  "category": "security",
  "icon": "Lock",
  "summary": "KMS, envelope encryption, Bucket Key, key policies, Parameter Store vs Secrets Manager, CloudFormation dynamic references, CloudHSM, Nitro Enclaves",
  "readMin": 11,
  "sections": [
    {
      "id": "encryption-basics",
      "no": "01",
      "title": "พื้นฐาน Encryption (In-flight vs At-rest)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ก่อนเข้าเรื่อง **KMS** ต้องเข้าใจสองโหมดของการเข้ารหัสก่อน คือ **Encryption in flight (in transit)** กับ **Encryption at rest** เพราะข้อสอบ DVA-C03 มักถามว่าจะป้องกันข้อมูลในสถานการณ์ไหนด้วยวิธีใด"
        },
        {
          "type": "subCard",
          "title": "Encryption in flight (TLS/SSL)",
          "desc": "เข้ารหัสข้อมูลขณะเดินทางบนเครือข่าย ใช้ **TLS certificate** (มักออกโดย **ACM** = AWS Certificate Manager บริการออก/ต่ออายุ certificate) ป้องกัน MITM attack (man-in-the-middle = คนแอบดัก/แก้ข้อมูลระหว่างทาง) ตัวอย่างคือ HTTPS endpoint ข้อมูลถูกเข้ารหัสก่อนส่ง และถอดรหัสหลังรับ"
        },
        {
          "type": "subCard",
          "title": "Server-side encryption at rest",
          "desc": "ข้อมูลถูกเข้ารหัสหลังจาก server ได้รับ และเก็บในรูปเข้ารหัสบน disk เซิร์ฟเวอร์ต้องเข้าถึง key ได้เพื่อถอดรหัสก่อนส่งกลับให้ client เช่น **S3 SSE-KMS**, EBS encryption"
        },
        {
          "type": "subCard",
          "title": "Client-side encryption",
          "desc": "Client เข้ารหัสข้อมูลเองก่อนส่งขึ้นไปเก็บ และถอดรหัสเองตอนดึงออกมา server ไม่จำเป็นต้องรู้ algorithm หรือ key ใช้ **Amazon S3 Encryption Client / Encryption SDK** ได้"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำว่า **ACM** = certificate สำหรับ in-flight (TLS), **KMS** = key สำหรับ at-rest (server-side). ถ้าโจทย์พูดถึง HTTPS/TLS ให้นึกถึง ACM ก่อน; ถ้าพูดถึงเข้ารหัสข้อมูลที่เก็บบน S3/EBS/RDS ให้นึกถึง KMS",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "รายละเอียดของ **ACM** (public/private certificate, auto-renew, CloudFront ต้องใช้ us-east-1) อยู่ในหัวข้อ **Other Services** ท้ายคอร์ส",
          "title": "อ้างอิง: ACM"
        }
      ]
    },
    {
      "id": "kms-fundamentals",
      "no": "02",
      "title": "AWS KMS Fundamentals & Key Types",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS KMS (Key Management Service)** คือบริการจัดการ encryption key แบบ centralized โดย AWS ดูแลความปลอดภัยและ availability ให้"
        },
        {
          "type": "paragraph",
          "text": "KMS key คือกุญแจหลักที่ใช้เข้ารหัส/ถอดรหัส และ KMS คุมมันไว้ในระบบของ AWS เสมอ หลักการทำงานมี 3 ข้อ"
        },
        {
          "type": "bulletList",
          "items": [
            "**KMS keys (เดิมเรียก CMK) ไม่เคยถูกนำออกจาก KMS**",
            "ทุกการเข้ารหัสต้องเรียก API ของ KMS",
            "ทุก request ถูกบันทึกใน **CloudTrail** (บริการบันทึกว่าใครเรียก API อะไร) จึงตรวจสอบย้อนหลัง (audit) ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Symmetric vs Asymmetric keys"
        },
        {
          "type": "subCard",
          "title": "Symmetric KMS keys (AES-256)",
          "desc": "ใช้ key เดียวกันทั้ง encrypt และ decrypt. เป็น default ของบริการ AWS ส่วนใหญ่. คุณ **เห็นตัว key แบบ plaintext ไม่ได้** ต้องเรียกผ่าน KMS API เท่านั้น (Encrypt, Decrypt, GenerateDataKey)"
        },
        {
          "type": "subCard",
          "title": "Asymmetric KMS keys (RSA / ECC)",
          "desc": "เป็นคู่ **public key (encrypt/verify) + private key (decrypt/sign)** ใช้ encrypt/decrypt หรือ sign/verify"
        },
        {
          "type": "paragraph",
          "text": "จุดต่างจาก symmetric คือใครก็เอา public key ไปเข้ารหัสได้ แต่ถอดรหัสได้เฉพาะคนที่มี private key"
        },
        {
          "type": "bulletList",
          "items": [
            "**public key โหลดไปใช้ได้**, ส่วน private key อยู่ใน KMS ตลอด",
            "**ใช้เมื่อ:** คนนอก AWS ต้องเข้ารหัสข้อมูลแต่เรียก KMS API ไม่ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Encrypt API ของ KMS เข้ารหัสได้สูงสุด **4 KB (4096 bytes)** ต่อ call เท่านั้น ถ้าข้อมูลใหญ่กว่า 4 KB ต้องใช้ **Envelope Encryption** ผ่าน GenerateDataKey",
          "title": "ขนาดข้อมูลสูงสุดของ KMS API"
        },
        {
          "type": "heading",
          "text": "ประเภทการเป็นเจ้าของ Key"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเภท",
            "ใครจัดการ",
            "key rotation",
            "มองเห็น/ปรับ policy ได้ไหม",
            "ค่าใช้จ่าย"
          ],
          "rows": [
            [
              "AWS Owned Keys",
              "AWS ทั้งหมด (ใช้ร่วมหลาย account)",
              "AWS จัดการ",
              "ไม่เห็นในบัญชีคุณ",
              "ฟรี"
            ],
            [
              "AWS Managed Keys (aws/<service>)",
              "AWS สร้างให้ตอนใช้บริการ เช่น aws/s3, aws/rds",
              "หมุนอัตโนมัติทุก 1 ปี (เปิดให้อยู่แล้ว)",
              "เห็นได้ แต่ปรับ policy ไม่ได้",
              "ฟรี (จ่ายเฉพาะ API calls)"
            ],
            [
              "Customer Managed Keys (CMK)",
              "คุณสร้างและจัดการเอง",
              "ตั้ง automatic rotation ได้ (default ทุก 1 ปี) หรือ on-demand",
              "ปรับ key policy ได้เต็มที่",
              "$1/เดือน/key + API calls"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "ข้อควรระวังเรื่องชนิด asymmetric key ว่าอัลกอริทึมไหนทำอะไรได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**ECC key** ใช้ได้เฉพาะ **sign / verify** (ไม่ใช้ encrypt/decrypt) ส่วน **RSA** ใช้ encrypt/decrypt หรือ sign/verify อย่างใดอย่างหนึ่งต่อ key"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ต้องการ **control การ rotation เอง / ปรับ key policy / import key material เอง / audit ละเอียด** ให้เลือก **Customer Managed Key**. ถ้าโจทย์แค่ต้องการ encryption พื้นฐานไม่ต้องการ control ให้ใช้ AWS Managed Key (ฟรี)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "key-rotation-multiregion",
      "no": "03",
      "title": "Key Rotation, Multi-Region & Deletion",
      "blocks": [
        {
          "type": "heading",
          "text": "Automatic Key Rotation"
        },
        {
          "type": "paragraph",
          "text": "**Key rotation** = เปลี่ยนตัวกุญแจ (key material) เป็นชุดใหม่เป็นระยะ เพื่อลดความเสี่ยงหาก key รั่ว แต่ละชนิดของ key หมุนได้ต่างกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**AWS Managed Keys**: หมุนอัตโนมัติทุก **1 ปี** (เปิดอยู่แล้ว แก้ไม่ได้)",
            "**Customer Managed Keys**: เปิด automatic rotation ได้เอง default **ทุก 1 ปี** และตั้ง custom period ได้ (90–2560 วัน) รวมทั้งหมุนแบบ **on-demand** ได้",
            "**Imported key material**: เปิด automatic rotation ไม่ได้",
            "Imported key แบบ symmetric หมุนได้ด้วย **on-demand rotation** (นำเข้า key material ชุดใหม่แล้วเรียก `RotateKeyOnDemand`, key ID เดิม)",
            "Imported key หมุนแบบ manual ได้ด้วย (สร้าง key ใหม่ + เปลี่ยน alias)",
            "**Asymmetric keys**: หมุนได้แบบ manual เท่านั้น",
            "ตอนหมุน key, **key ID และ ARN เดิมไม่เปลี่ยน** KMS เก็บ backing key (key material ชุดเก่า) เก่าไว้ถอด ciphertext (ข้อมูลที่เข้ารหัสแล้ว) เดิมได้"
          ]
        },
        {
          "type": "heading",
          "text": "Multi-Region Keys"
        },
        {
          "type": "paragraph",
          "text": "**Multi-Region Keys** คือชุด key ที่กระจายอยู่ใน primary region และ replica ในหลาย region"
        },
        {
          "type": "bulletList",
          "items": [
            "ทุกตัวมี **key ID เดียวกัน (มี prefix mrk-)** และ **key material เดียวกัน**",
            "ciphertext ที่ encrypt ใน region หนึ่ง decrypt ได้ใน region อื่น โดยไม่ต้องเรียก cross-region API",
            "**ใช้เมื่อ:** **Global DynamoDB tables, Global Aurora, disaster recovery**",
            "**จำไว้สอบ:** key เหล่านี้ถูก manage แยกอิสระแต่ละ region (policy/grant แยกกันได้)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "อย่าเข้าใจผิดว่าเป็น key เดียวที่อยู่ทุกที่ — มันคือชุด key ที่ replicate key material ให้เหมือนกัน แต่ละ replica เป็น key อิสระที่ manage แยกได้ AWS แนะนำใช้เมื่อจำเป็นจริง (เช่น cross-region DR) เท่านั้น",
          "title": "Multi-Region keys ไม่ใช่ global key"
        },
        {
          "type": "heading",
          "text": "Disable & Delete Key"
        },
        {
          "type": "paragraph",
          "text": "การลบ key อันตรายมากเพราะข้อมูลที่เข้ารหัสไว้จะเปิดไม่ได้อีก KMS จึงมีทั้งการปิดชั่วคราว (disable) และการลบแบบรอเวลา"
        },
        {
          "type": "bulletList",
          "items": [
            "**Disable** key ได้ทันที (กลับมา enable ภายหลังได้)",
            "**Schedule deletion**: ต้องตั้ง **waiting period 7–30 วัน** (default 30 วัน) ระหว่างนี้ยกเลิกได้",
            "ลบ key แล้ว = **ข้อมูลที่เข้ารหัสด้วย key นั้นถอดไม่ได้ตลอดกาล** จึงมี waiting period บังคับเป็น safety net",
            "Multi-region replica key ลบได้เร็วกว่า (waiting period สั้นได้) แต่ primary จะลบไม่ได้ถ้ายังมี replica อยู่"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ข้อสอบชอบหลอกว่า 'delete key ทันที' — **KMS ไม่อนุญาตลบทันที** ต้อง schedule deletion 7–30 วันเสมอ ถ้าต้องการ 'หยุดใช้ทันที' คำตอบที่ถูกคือ **Disable the key** ไม่ใช่ delete",
          "title": "กับดักข้อสอบ: ลบ key ทันทีไม่ได้"
        }
      ]
    },
    {
      "id": "envelope-encryption",
      "no": "04",
      "title": "Envelope Encryption & Data Keys",
      "blocks": [
        {
          "type": "paragraph",
          "text": "KMS Encrypt API รับข้อมูลได้แค่ **4 KB**. ถ้าจะเข้ารหัสไฟล์ใหญ่ (เช่น 1 GB) ต้องใช้ **Envelope Encryption** ขั้นตอนสั้นๆ ดังนี้ (**Data Key** = กุญแจชั่วคราวที่ใช้เข้ารหัสไฟล์จริง ส่วน KMS key ใช้เข้ารหัส Data Key อีกที)"
        },
        {
          "type": "bulletList",
          "items": [
            "ขอ **Data Key** จาก KMS",
            "ใช้ Data Key เข้ารหัสไฟล์เองที่ฝั่ง client",
            "เก็บ Data Key ที่ถูกเข้ารหัสแล้วไว้คู่กับไฟล์"
          ]
        },
        {
          "type": "heading",
          "text": "GenerateDataKey flow (Encrypt ข้อมูลใหญ่)"
        },
        {
          "type": "paragraph",
          "text": "ลำดับด้านล่างคือรายละเอียดของสามขั้นด้านบน ตั้งแต่ขอ key, เข้ารหัส ไปจนถึงถอดรหัสทีหลัง"
        },
        {
          "type": "bulletList",
          "items": [
            "เรียก **GenerateDataKey** API → KMS คืนมา 2 อย่าง: **Plaintext Data Key (DEK)** และ **Encrypted Data Key**",
            "ใช้ Plaintext Data Key เข้ารหัสไฟล์ใหญ่ที่ฝั่ง client (เร็ว ไม่ติดลิมิต 4 KB)",
            "ทิ้ง Plaintext Data Key ออกจาก memory ทันทีหลังใช้เสร็จ",
            "เก็บ **Encrypted Data Key** ฝังไว้กับ ciphertext (envelope)",
            "ตอนถอดรหัส: เรียก **Decrypt** บน Encrypted Data Key เพื่อได้ Plaintext Data Key กลับมา แล้วใช้ถอดไฟล์"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "มี API พี่น้องชื่อ **GenerateDataKeyWithoutPlaintext** ที่คืนเฉพาะ Encrypted Data Key (ไม่คืน plaintext) เหมาะกับกรณีที่ยังไม่ต้องใช้ key ทันที จะ decrypt ตอนหลังเมื่อจำเป็น",
          "title": "GenerateDataKeyWithoutPlaintext"
        },
        {
          "type": "heading",
          "text": "AWS Encryption SDK & Data Key Caching"
        },
        {
          "type": "paragraph",
          "text": "**AWS Encryption SDK** เป็น library ที่ทำ envelope encryption ให้อัตโนมัติ (มีทั้ง Java, Python, C, JavaScript และ CLI)"
        },
        {
          "type": "paragraph",
          "text": "SDK นี้ช่วยให้ไม่ต้องเขียน flow ด้านบนเอง และมีฟีเจอร์ลดการเรียก KMS"
        },
        {
          "type": "bulletList",
          "items": [
            "ฟีเจอร์เด่นคือ **Data Key Caching**: เก็บ data key เดิมไว้ใช้ซ้ำ แทนการขอใหม่จาก KMS ทุกครั้ง",
            "**ข้อดี:** **เรียก KMS น้อยลง** (ถูกลงและไม่ค่อยโดน throttle)",
            "**ข้อเสีย:** security ลดลงเล็กน้อย เพราะ key ถูกใช้ซ้ำ",
            "ตั้งค่าผ่าน **LocalCryptoMaterialsCache** (max age, max bytes, max messages)"
          ]
        },
        {
          "type": "code",
          "text": "# Envelope encryption ด้วย AWS CLI\n# 1) สร้าง data key (ได้ทั้ง plaintext และ ciphertext blob)\naws kms generate-data-key \\\n  --key-id alias/my-cmk \\\n  --key-spec AES_256\n\n# 2) เข้ารหัสข้อมูลเล็ก (<=4KB) ตรงๆ ด้วย KMS\naws kms encrypt \\\n  --key-id alias/my-cmk \\\n  --plaintext fileb://secret.txt \\\n  --output text --query CiphertextBlob | base64 --decode > secret.enc\n\n# 3) ถอดรหัส\naws kms decrypt \\\n  --ciphertext-blob fileb://secret.enc \\\n  --output text --query Plaintext | base64 --decode",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เจอคำว่า **ข้อมูลใหญ่กว่า 4 KB / encrypt ไฟล์ขนาดใหญ่** ให้ตอบ **GenerateDataKey + Envelope Encryption** ทันที. เจอคำว่า **ลดจำนวน KMS calls / ลด throttling / ลดต้นทุน** ให้ตอบ **Data Key Caching ใน Encryption SDK**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "encryption-sdk-cli",
      "no": "05",
      "title": "AWS Encryption SDK CLI",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Encryption CLI** คือ command-line เครื่องมือของ **AWS Encryption SDK** (สร้างบน Encryption SDK for Python รองรับ Linux/macOS/Windows)"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้เข้ารหัส/ถอดรหัสไฟล์ใน shell หรือ script โดยไม่ต้องเขียนโค้ด",
            "ใช้ **envelope encryption** ให้อัตโนมัติ (ขอ data key จาก KMS แล้วเข้ารหัสไฟล์ฝั่ง client)",
            "ข้อมูลที่เข้ารหัสด้วย SDK ภาษาหนึ่งถอดด้วย CLI ได้ เพราะทุก implementation interoperable (ทำงานร่วมกันได้)"
          ]
        },
        {
          "type": "paragraph",
          "text": "วิธีติดตั้งและใช้งาน CLI ตัวนี้ มีรายละเอียดดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "ติดตั้งด้วย `pip install aws-encryption-sdk-cli` (คำสั่งคือ `aws-encryption-cli`)",
            "ระบุ KMS key ผ่าน `--wrapping-keys key=<key ARN>` และเลือก `--encrypt` / `--decrypt`",
            "รองรับ **encryption context** (additional authenticated data = ข้อมูลคู่ key-value ที่ผูกกับ ciphertext ต้องส่งให้ตรงตอนถอดรหัส) ด้วย `--encryption-context` เพื่อผูก metadata เข้ากับ ciphertext",
            "ผลลัพธ์เป็น **encrypted message** เดียวที่รวม ciphertext + encrypted data key (ถอดได้โดยไม่ต้องเก็บ data key แยก)",
            "CLI เวอร์ชันก่อน 4.0.0 อยู่ในช่วง end-of-support ควรใช้เวอร์ชันล่าสุด"
          ]
        },
        {
          "type": "code",
          "text": "# เข้ารหัสไฟล์ด้วย Encryption CLI (envelope encryption อัตโนมัติ)\naws-encryption-cli --encrypt \\\n  --input hello.txt \\\n  --wrapping-keys key=arn:aws:kms:ap-southeast-1:111122223333:key/abcd-1234 \\\n  --encryption-context purpose=demo \\\n  --metadata-output ~/metadata \\\n  --output .\n\n# ถอดรหัส\naws-encryption-cli --decrypt \\\n  --input hello.txt.encrypted \\\n  --wrapping-keys key=arn:aws:kms:ap-southeast-1:111122223333:key/abcd-1234 \\\n  --metadata-output ~/metadata \\\n  --output .",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ต้อง **เข้ารหัสไฟล์ขนาดใหญ่จาก shell/script โดยไม่เขียน envelope encryption เอง** ให้ตอบ **AWS Encryption SDK / Encryption CLI**. ถ้าเป็นข้อมูลเล็กกว่า 4 KB ใช้ `aws kms encrypt` ตรงๆ ได้",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "kms-quotas-throttling",
      "no": "06",
      "title": "KMS Request Quotas & Throttling",
      "blocks": [
        {
          "type": "paragraph",
          "text": "KMS มี **shared request quota** (โควตาที่ใช้ร่วมกัน) ต่อ region ต่อ account สำหรับ cryptographic operations (Encrypt, Decrypt, GenerateDataKey, ReEncrypt ฯลฯ ของ symmetric key รวมกัน) ตัวเลขที่ต้องจำ:"
        },
        {
          "type": "heading",
          "text": "ตัวเลข quota"
        },
        {
          "type": "bulletList",
          "items": [
            "symmetric default ปัจจุบัน: **10,000 req/s**",
            "บาง region สูงกว่า: 20,000 ใน ap-southeast-1, us-east-2 ฯลฯ และ **100,000** ใน us-east-1, us-west-2, eu-west-1",
            "RSA / ECC asymmetric: **1,000 req/s**",
            "เมื่อเกิน quota จะได้ error **ThrottlingException**",
            "นับรวม request ที่ AWS service เรียกแทนคุณ (เช่น S3 SSE-KMS); cross-account นับที่บัญชีผู้เรียก"
          ]
        },
        {
          "type": "heading",
          "text": "ถ้าโดน throttle (ถูกจำกัดอัตราเรียก) ต้องทำอย่างไร"
        },
        {
          "type": "bulletList",
          "items": [
            "เมื่อโดน throttle จะได้ **ThrottlingException** — วิธีแก้คือใช้ **exponential backoff** retry (ลองใหม่โดยรอนานขึ้นเรื่อย ๆ ในแต่ละครั้ง)",
            "ถ้าโดน throttle เป็นประจำ สามารถ **ขอเพิ่ม quota ผ่าน Service Quotas / Support ticket**",
            "ทางแก้เชิงสถาปัตยกรรมที่ดีที่สุดสำหรับ workload ที่ encrypt/decrypt ถี่มากๆ คือ **Data Key Caching** (ลดจำนวน call ไปที่ KMS โดยตรง)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เจอ scenario **'GenerateDataKey/Decrypt โดน ThrottlingException ภายใต้โหลดสูง'** สองคำตอบที่ถูกบ่อยคือ (1) **implement exponential backoff** และ (2) **request a quota increase** หรือใช้ **Data Key Caching** ลดจำนวน calls",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "subCard",
          "title": "GenerateRandom",
          "desc": "API `GenerateRandom` ของ KMS คืน **random byte string ที่ปลอดภัยเชิง cryptography**"
        },
        {
          "type": "paragraph",
          "text": "ใช้เมื่อต้องการตัวเลขสุ่มคุณภาพสูง (เช่น สร้าง salt/key เอง) รายละเอียดการเรียก"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องระบุ `NumberOfBytes` 1-1024",
            "โดยปกติสร้างใน KMS แต่ระบุ `CustomKeyStoreId` เพื่อให้สร้างใน **CloudHSM cluster** ของ custom key store ได้ (ต้องอยู่สถานะ CONNECTED)"
          ]
        }
      ]
    },
    {
      "id": "kms-lambda",
      "no": "07",
      "title": "KMS กับ Lambda",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Lambda เก็บ **environment variables** แบบเข้ารหัสด้วย KMS เสมอ (server-side encryption at rest) และมีทางเลือกเข้ารหัสฝั่ง client เพิ่มเพื่อป้องกันระหว่างส่ง (in transit)"
        },
        {
          "type": "subCard",
          "title": "Encryption at rest (default)",
          "desc": "ใช้ **AWS managed key (aws/lambda)** ที่ Lambda สร้างให้ในบัญชีคุณ ฟรี และไม่ต้องตั้ง permission เพิ่ม ถ้าต้องการคุมเอง (rotation, ใครดู env var ได้) ให้ใช้ **Customer managed key** ผ่าน `--kms-key-arn`"
        },
        {
          "type": "subCard",
          "title": "Encryption helpers (in transit)",
          "desc": "เปิด **Enable helpers for encryption in transit** ในคอนโซล เพื่อให้ค่า env var ถูกเข้ารหัสฝั่ง client ด้วย CMK ก่อน แล้ว **โค้ดของคุณต้อง decrypt เอง** ด้วย KMS Decrypt ดังนั้น **execution role ต้องมี `kms:Decrypt`**"
        },
        {
          "type": "paragraph",
          "text": "ข้อจำกัดและสิทธิ์ที่ต้องมีเมื่อใช้ KMS กับ Lambda (execution role = IAM role ที่ function ใช้ตอนรัน)"
        },
        {
          "type": "bulletList",
          "items": [
            "ขนาด env var รวมทุกตัวไม่เกิน **4 KB**",
            "ตอนตั้ง CMK บน function ผู้ตั้งค่าต้องมี `kms:CreateGrant` และ `kms:Encrypt` (Lambda สร้าง grant ใช้ key ให้)",
            "ผู้ใช้ที่ไม่มี `kms:Decrypt` ยังจัดการ function ได้ แต่ **ดูค่า env var ไม่ได้**",
            "Lambda ที่อ่าน SSM SecureString หรือ S3 object แบบ SSE-KMS ก็ต้องให้ execution role มี `kms:Decrypt` บน key นั้น"
          ]
        },
        {
          "type": "code",
          "text": "aws lambda update-function-configuration \\\n  --function-name my-function \\\n  --kms-key-arn arn:aws:kms:ap-southeast-1:111122223333:key/abcd-1234",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "AWS แนะนำให้เก็บ **database credentials / API key ใน Secrets Manager** แทน env var เพราะแม้เข้ารหัสแล้ว คนที่มีสิทธิ์ decrypt ก็ยังเห็นค่าในคอนโซล. โจทย์ \"ซ่อนค่า env var จากผู้ใช้บางคน\" → Deny `kms:Decrypt` บน key ที่ใช้",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "s3-bucket-key",
      "no": "08",
      "title": "S3 Bucket Key",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ปกติ **SSE-KMS** ทำให้ S3 ต้องเรียก KMS (`GenerateDataKey`/`Decrypt`) **ทุก object ทุก request**. ถ้ามีหลายล้าน object จะแพงและเสี่ยงโดน throttle. **S3 Bucket Key** แก้ปัญหานี้ดังนี้ (SSE-KMS = ให้ S3 เข้ารหัส object ด้วย key ใน KMS)"
        },
        {
          "type": "bulletList",
          "items": [
            "S3 ขอ **bucket-level key** อายุสั้นจาก KMS มาครั้งเดียว",
            "แล้วใช้สร้าง data key ของแต่ละ object เอง",
            "ลดการเรียก KMS ได้ **สูงสุด ~99%**"
          ]
        },
        {
          "type": "heading",
          "text": "วิธีเปิดและข้อควรระวัง"
        },
        {
          "type": "bulletList",
          "items": [
            "เปิดได้ระดับ bucket (`BucketKeyEnabled: true` ใน default encryption / CloudFormation) หรือระดับ object ด้วย header `x-amz-server-side-encryption-bucket-key-enabled`",
            "ใช้กับ **object ใหม่เท่านั้น** — object เดิมต้อง `CopyObject` ใหม่จึงจะใช้ Bucket Key",
            "**ไม่รองรับ DSSE-KMS** (การเข้ารหัสสองชั้นด้วย KMS)",
            "Encryption context เปลี่ยนจาก **object ARN เป็น bucket ARN** — policy ที่ผูกกับ object ARN ต้องแก้ และ CloudTrail จะบันทึก bucket ARN พร้อม event น้อยลง",
            "ใช้ร่วมกับ SRR/CRR ได้ (Same-Region / Cross-Region Replication = การ replicate object ไป bucket อื่น)"
          ]
        },
        {
          "type": "heading",
          "text": "เรื่องที่เกี่ยวข้องกับ SSE-KMS (ไม่ใช่ Bucket Key โดยตรง)"
        },
        {
          "type": "paragraph",
          "text": "สองข้อนี้เป็นกฎสิทธิ์และความปลอดภัยที่มักถามคู่กับ SSE-KMS"
        },
        {
          "type": "bulletList",
          "items": [
            "บังคับ HTTPS ด้วย bucket policy: **Deny** เมื่อ `aws:SecureTransport` = `false`",
            "อ่าน object ที่เป็น SSE-KMS ต้องมีทั้ง `s3:GetObject` และ `kms:Decrypt` บน key"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ \"**S3 SSE-KMS ค่า KMS request สูง / โดน throttle ตอนมีหลายล้าน object**\" → เปิด **S3 Bucket Key** (ไม่ต้องแก้โค้ด client)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "key-policies-grants",
      "no": "09",
      "title": "Key Policies, IAM & Grants",
      "blocks": [
        {
          "type": "paragraph",
          "text": "KMS ต่างจาก service อื่น: สิทธิ์เข้าถึง key ถูกคุมด้วย **Key Policy** เป็นหลัก (resource-based policy ที่ติดกับตัว key). **ถ้า Key Policy ไม่อนุญาต ก็ไม่มีใครใช้ key ได้ แม้เป็น root**. สรุป: key policy คือด่านตรวจหลักของ KMS"
        },
        {
          "type": "subCard",
          "title": "Default Key Policy",
          "desc": "ถ้าไม่ระบุเอง AWS ใส่ default policy ให้ที่อนุญาต **root user ของ account เข้าถึงเต็มที่** ซึ่งหมายความว่า IAM policy ในบัญชีนั้นจะถูกใช้ควบคุมการเข้าถึง key ได้ตามปกติ"
        },
        {
          "type": "subCard",
          "title": "Custom Key Policy",
          "desc": "คุณกำหนดเองว่าใคร (users/roles) ทำอะไรได้ จำเป็นมากสำหรับ **cross-account access** — ต้องระบุ external account/role ใน key policy ของ key เจ้าของ แล้วฝั่งนั้นค่อยให้ IAM policy กับ user ของตัวเอง"
        },
        {
          "type": "subCard",
          "title": "Grants",
          "desc": "**KMS Grants** ให้สิทธิ์แบบ temporary/programmatic โดยไม่ต้องแก้ key policy"
        },
        {
          "type": "paragraph",
          "text": "Grant คล้ายบัตรผ่านชั่วคราวที่ออกให้ใครสักคนใช้ key โดยไม่ต้องแก้ key policy"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ delegate การใช้ key ให้ principal อื่นได้",
            "เหมาะกับ AWS services ที่ต้อง encrypt/decrypt แทนคุณ",
            "ลบ grant ได้เมื่อไม่ต้องการแล้ว (RetireGrant / RevokeGrant)"
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"Sid\": \"Allow use of the key cross-account\",\n  \"Effect\": \"Allow\",\n  \"Principal\": {\n    \"AWS\": \"arn:aws:iam::111122223333:role/AppRole\"\n  },\n  \"Action\": [\n    \"kms:Encrypt\",\n    \"kms:Decrypt\",\n    \"kms:GenerateDataKey\",\n    \"kms:DescribeKey\"\n  ],\n  \"Resource\": \"*\"\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "แชร์ **encrypted EBS snapshot / RDS snapshot ข้าม account** ต้องเข้ารหัสด้วย **Customer Managed Key** (AWS Managed Key แชร์ไม่ได้). และต้องเพิ่มสิทธิ์ใน key policy ให้ target account ใช้ key ได้ มิฉะนั้นปลายทางจะ copy/ใช้ snapshot ไม่ได้",
          "title": "กับดักข้อสอบ: Cross-account snapshot/AMI"
        }
      ]
    },
    {
      "id": "cloudhsm",
      "no": "10",
      "title": "AWS CloudHSM",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CloudHSM** ต่างจาก KMS ตรงที่ AWS จัดหา **hardware (dedicated HSM device)** ให้ แต่ **คุณจัดการ encryption key เองทั้งหมด**"
        },
        {
          "type": "paragraph",
          "text": "HSM (Hardware Security Module) = อุปกรณ์ฮาร์ดแวร์เฉพาะสำหรับเก็บ key ลักษณะสำคัญของ CloudHSM"
        },
        {
          "type": "bulletList",
          "items": [
            "AWS ไม่มีสิทธิ์เข้าถึง key เลย",
            "เป็น **single-tenant** (ใช้ได้คนเดียวไม่ปนกับลูกค้าอื่น), **FIPS 140-2 Level 3** (มาตรฐานความปลอดภัยฮาร์ดแวร์)",
            "**ใช้เมื่อ:** องค์กรต้องการ control key เต็มที่หรือมีข้อกำหนด compliance เข้มงวด"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "ปัจจัย",
            "AWS KMS",
            "CloudHSM"
          ],
          "rows": [
            [
              "Tenancy",
              "Multi-tenant (managed service)",
              "Single-tenant dedicated HSM"
            ],
            [
              "ใครถือ key",
              "AWS managed (คุณไม่เห็น plaintext)",
              "คุณ control เองทั้งหมด (AWS เข้าไม่ถึง)"
            ],
            [
              "Key types",
              "Symmetric + Asymmetric (RSA/ECC)",
              "Symmetric + Asymmetric + SSL/TLS offload"
            ],
            [
              "Access",
              "AWS API",
              "PKCS#11, JCE, CNG (industry SDK)"
            ],
            [
              "เหมาะกับ",
              "งานทั่วไปบน AWS",
              "compliance เข้ม / ควบคุม key เอง / cross-account แชร์ key"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "KMS เชื่อมกับ CloudHSM ได้ผ่าน **Custom Key Store** ทำให้ใช้ KMS API ตามปกติแต่ key material ถูกเก็บใน CloudHSM ของคุณเอง — ได้ทั้งความสะดวกของ KMS และ control ของ HSM",
          "title": "Custom Key Store"
        }
      ]
    },
    {
      "id": "ssm-parameter-store",
      "no": "11",
      "title": "SSM Parameter Store",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**SSM Parameter Store** (Systems Manager Parameter Store) เป็นที่เก็บ configuration และ secrets แบบ serverless (ไม่ต้องดูแล server). จุดเด่น: มี **versioning**, จัดกลุ่มด้วย **path** (เหมือนโฟลเดอร์), เข้ารหัสด้วย **KMS** ได้ (SecureString) และถูกกว่า Secrets Manager มาก"
        },
        {
          "type": "heading",
          "text": "Parameter Types"
        },
        {
          "type": "subCard",
          "title": "String / StringList",
          "desc": "**String** เก็บค่าข้อความธรรมดา, **StringList** เก็บหลายค่าคั่นด้วย comma — ทั้งคู่ **ไม่เข้ารหัส**"
        },
        {
          "type": "subCard",
          "title": "SecureString",
          "desc": "ค่าถูกเข้ารหัสด้วย **KMS** เหมาะกับ password, API key, license — ตอนอ่านต้องส่ง `--with-decryption` และ caller ต้องมีสิทธิ์ใช้ KMS key ที่เกี่ยวข้อง"
        },
        {
          "type": "heading",
          "text": "Standard vs Advanced Tier"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "Standard Tier",
            "Advanced Tier"
          ],
          "rows": [
            [
              "จำนวน parameter/account/region",
              "10,000",
              "100,000"
            ],
            [
              "ขนาดสูงสุดต่อ parameter",
              "4 KB",
              "8 KB"
            ],
            [
              "Parameter policies (`Expiration` / `ExpirationNotification` / `NoChangeNotification`)",
              "ไม่มี",
              "มี"
            ],
            [
              "ค่าใช้จ่าย",
              "ฟรี (storage)",
              "มีค่าใช้จ่ายต่อ parameter"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Hierarchy, Path & Public Parameters"
        },
        {
          "type": "paragraph",
          "text": "ตั้งชื่อ parameter เป็น path แบบโฟลเดอร์ จะช่วยดึงเป็นกลุ่มและคุมสิทธิ์ตาม path ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "จัดเป็น path เช่น `/my-app/dev/db-url`, `/my-app/prod/db-password` แล้วใช้ **GetParametersByPath** ดึงทั้ง branch ได้ทีเดียว",
            "เข้าถึงได้ผ่าน IAM โดยกำหนด policy ตาม path",
            "**Public parameters** เช่น AMI ล่าสุดของ Amazon Linux: `/aws/service/ami-amazon-linux-latest/...` ใช้ใน CloudFormation/automation ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Version, Label & Tag"
        },
        {
          "type": "paragraph",
          "text": "สามอย่างนี้สับสนง่าย: version = เลขลำดับที่ระบบให้, label = ชื่อเล่นของ version, tag = ป้ายติดทั้ง parameter"
        },
        {
          "type": "bulletList",
          "items": [
            "ทุกครั้งที่แก้ค่า parameter จะได้ **version** ใหม่ (1, 2, 3...) อ้างถึงด้วย `name:version` เช่น `/myapp/ami:2`",
            "**Label** = ชื่อเล่นที่ชี้ไปที่ version หนึ่ง เช่น `prod` ชี้ไป version 2. อ้างถึงด้วย `name:label` เช่น `/myapp/ami:prod`",
            "1 version มี label ได้สูงสุด **10 อัน**, ย้าย label ไป version อื่นได้ (label เดียวกันชี้ได้แค่ version เดียวของ parameter นั้น)",
            "**สร้าง label ตอนสร้าง parameter ไม่ได้** ต้องสร้าง parameter ก่อน แล้วค่อยติด label ที่ version (คำสั่ง `label-parameter-version`)",
            "**Tag** ต่างจาก label: tag ติดที่ parameter ทั้งตัว ใช้จัดกลุ่ม, คุมสิทธิ์ด้วย IAM และดูค่าใช้จ่าย (cost allocation)"
          ]
        },
        {
          "type": "code",
          "text": "# CloudFormation อ้างอิง SSM Parameter (dynamic reference)\nResources:\n  MyInstance:\n    Type: AWS::EC2::Instance\n    Properties:\n      # ดึง AMI ล่าสุดจาก public parameter\n      ImageId: '{{resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64}}'\n      # ดึง secure password (ssm-secure)\n      KeyName: '{{resolve:ssm:/my-app/prod/keyname:1}}'\n\n# CLI ตัวอย่าง\n# เขียน SecureString\n# aws ssm put-parameter --name /my-app/prod/db-password \\\n#   --value 'P@ssw0rd' --type SecureString --key-id alias/my-cmk\n# อ่านพร้อม decrypt\n# aws ssm get-parameter --name /my-app/prod/db-password --with-decryption",
          "lang": "yaml"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "การดึง **SecureString** ผ่าน `get-parameter` ถ้าไม่ใส่ `--with-decryption` จะได้ค่าที่ยังเข้ารหัสอยู่ (ciphertext) และ principal ต้องมีสิทธิ์ **kms:Decrypt** บน key ที่ใช้ มิฉะนั้น AccessDenied",
          "title": "กับดักข้อสอบ: with-decryption"
        }
      ]
    },
    {
      "id": "secrets-manager",
      "no": "12",
      "title": "AWS Secrets Manager & Rotation",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Secrets Manager** ทำมาเพื่อเก็บ secrets โดยเฉพาะ. จุดขายหลัก: **automatic rotation** (เปลี่ยน secret เองทุก X วันผ่าน **Lambda**) และ **เชื่อมกับ RDS / Redshift / DocumentDB โดยตรง**. secret ถูกเข้ารหัสด้วย **KMS เสมอ (บังคับ)**"
        },
        {
          "type": "heading",
          "text": "Rotation, การเข้ารหัส และ replication"
        },
        {
          "type": "paragraph",
          "text": "รายการนี้รวมความสามารถหลักของ Secrets Manager ตามลำดับ: rotation, การผูกกับ RDS, replication ข้าม region และ master password ที่ RDS ดูแลให้ (RDS = ฐานข้อมูล relational ที่ AWS จัดการ)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Automatic rotation**: ตั้งให้เปลี่ยน secret ทุก N วัน. Secrets Manager เรียก **Lambda** ให้สร้าง credential ใหม่ แล้วอัปเดตทั้งใน secret และใน database",
            "**Native integration กับ RDS/Aurora**: มี Lambda rotation template ให้เลย ไม่ต้องเขียน rotation logic เอง",
            "เข้ารหัสด้วย **KMS** อัตโนมัติ (ใช้ aws/secretsmanager หรือ CMK ของคุณ)",
            "**Multi-region replication** ของ secret รองรับ (สำหรับ DR / global apps)",
            "replica แก้ไขแยกจาก primary ไม่ได้ (ยกเว้น KMS key)",
            "**promote replica เป็น standalone secret** ได้ เพื่อใช้เป็น DR เมื่อ primary ใช้ไม่ได้ หรือเพื่อเปิด rotation ให้ replica",
            "หลัง promote จะไม่ sync จาก primary อีก และต้องแก้ app ให้ชี้ไป secret ใหม่",
            "**RDS-managed master password**: ใส่ `--manage-master-user-password` (API: `ManageMasterUserPassword`) ตอน create/modify DB instance",
            "RDS จะสร้างและดูแล master password ใน Secrets Manager ตลอด lifecycle เอง",
            "เลือกเข้ารหัสด้วย customer managed key ได้"
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"SecretId\": \"prod/myapp/db\",\n  \"RotationLambdaARN\": \"arn:aws:lambda:ap-southeast-1:111122223333:function:SecretsManagerRDSRotation\",\n  \"RotationRules\": {\n    \"AutomaticallyAfterDays\": 30\n  }\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เจอคำว่า **automatic rotation ของ database credentials โดยไม่ต้องเขียน code เอง / ผูกกับ RDS** ให้ตอบ **Secrets Manager** ทันที. Parameter Store ไม่มี rotation ในตัว (ต้องไป trigger เองผ่าน Lambda + EventBridge)",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "ถ้า Lambda/EC2 อยู่ใน **private subnet** (ไม่มี internet) แต่ต้องเรียก Secrets Manager หรือ KMS ให้สร้าง **interface VPC endpoint** (ขับเคลื่อนด้วย **AWS PrivateLink**)",
          "title": "เรียก Secrets Manager / KMS แบบ private (PrivateLink)"
        },
        {
          "type": "paragraph",
          "text": "interface VPC endpoint ช่วยให้เรียก service ของ AWS ได้จากภายใน VPC (เครือข่ายส่วนตัวของคุณ) โดยไม่ต้องออก internet ข้อดีคือ"
        },
        {
          "type": "bulletList",
          "items": [
            "traffic วิ่งในเครือข่าย AWS ไม่ออก internet",
            "ไม่ต้องมี NAT/internet gateway (ทางออก internet ของ VPC) และ instance ไม่ต้องมี public IP",
            "ชื่อ service เช่น `com.amazonaws.<region>.secretsmanager`",
            "ใส่ **endpoint policy** เพื่อจำกัดว่าใครทำอะไรผ่าน endpoint นี้ได้"
          ]
        }
      ]
    },
    {
      "id": "secrets-vs-parameter",
      "no": "13",
      "title": "Secrets Manager vs Parameter Store",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นี่คือหัวข้อที่ออกสอบบ่อยที่สุดในกลุ่มนี้ ต้องเลือกได้ว่าเมื่อไหร่ใช้ตัวไหน โดยดูที่ **rotation, cost และ integration**"
        },
        {
          "type": "comparison",
          "headers": [
            "ปัจจัย",
            "Secrets Manager",
            "Parameter Store (SecureString)"
          ],
          "rows": [
            [
              "Automatic rotation",
              "มี (built-in ผ่าน Lambda, native กับ RDS)",
              "ไม่มี built-in (ต้องทำเองด้วย Lambda + EventBridge)"
            ],
            [
              "ราคา",
              "แพงกว่า (จ่ายต่อ secret/เดือน + API calls)",
              "ถูกกว่า (Standard tier ฟรี)"
            ],
            [
              "การเข้ารหัส",
              "KMS เสมอ",
              "KMS เฉพาะ SecureString"
            ],
            [
              "Native RDS/Redshift integration",
              "มี",
              "ไม่มี"
            ],
            [
              "Cross-account / replication",
              "รองรับ",
              "จำกัดกว่า"
            ],
            [
              "เหมาะกับ",
              "DB credentials, secrets ที่ต้อง rotate",
              "config ทั่วไป, feature flags, secrets แบบประหยัด"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "หลักการตัดสินใจง่ายๆ: ต้องการ **rotation อัตโนมัติ + integrate RDS** → **Secrets Manager**. แค่เก็บ config/secret ราคาประหยัด ไม่ต้อง rotate → **Parameter Store SecureString**",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "**จำไว้สอบ:** **Parameter Store สามารถอ้างอิง secret ที่อยู่ใน Secrets Manager ได้** ผ่าน path `/aws/reference/secretsmanager/<secret-name>`"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์เน้น **ลดต้นทุน (cost-effective)** และ **ไม่ได้พูดถึง rotation** มักจะหลอกให้เลือก Secrets Manager — คำตอบที่ถูกคือ **Parameter Store** เพราะถูกกว่า. แต่ถ้ามีคำว่า rotation/RDS เมื่อไหร่ ให้กลับไป Secrets Manager",
          "title": "กับดักข้อสอบ: เน้นประหยัดต้นทุน"
        }
      ]
    },
    {
      "id": "cfn-secrets-ssm",
      "no": "14",
      "title": "CloudFormation กับ Secrets Manager & SSM (Dynamic References)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "อย่าเขียน password ลงใน template ตรงๆ. ให้ใช้ **dynamic references** `{{resolve:...}}` แทน. CloudFormation จะไปดึงค่าจริงตอน create/update stack ทำให้ไม่มี secret อยู่ใน template"
        },
        {
          "type": "comparison",
          "headers": [
            "รูปแบบ",
            "ใช้ดึงอะไร",
            "Syntax"
          ],
          "rows": [
            [
              "`ssm`",
              "Parameter Store แบบ String / StringList (plaintext)",
              "`{{resolve:ssm:parameter-name:version}}`"
            ],
            [
              "`ssm-secure`",
              "Parameter Store แบบ SecureString",
              "`{{resolve:ssm-secure:parameter-name:version}}`"
            ],
            [
              "`secretsmanager`",
              "ค่าจาก Secrets Manager",
              "`{{resolve:secretsmanager:secret-id:SecretString:json-key:version-stage:version-id}}`"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "กฎและข้อจำกัดของ dynamic references"
        },
        {
          "type": "paragraph",
          "text": "ใช้ได้ไม่ทุกที่ และมีเรื่อง version/rotation ที่ต้องระวัง ดูรายการต่อไปนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**version** ของ ssm / ssm-secure ไม่ระบุ = ใช้เวอร์ชันล่าสุดทุกครั้งที่ create/update stack",
            "`secretsmanager` ถ้าไม่ระบุ version-stage/version-id จะใช้ **AWSCURRENT** (staging label ที่ชี้ไปค่า secret ปัจจุบัน) (แนะนำให้ไม่ระบุเพื่อให้ rotation ทำงาน); ดึง secret ข้าม account ต้องใช้ **full ARN**",
            "ใช้ได้สูงสุด **60 dynamic references ต่อ template**",
            "`ssm-secure` ใช้ได้เฉพาะ property ที่รองรับ เช่น `AWS::RDS::DBInstance` `MasterUserPassword`, `AWS::IAM::User` `LoginProfile.Password`",
            "ไม่รองรับใน **EC2 UserData / AWS::CloudFormation::Init** และไม่ใช้กับ **custom resource** สำหรับค่า secure",
            "เปลี่ยนค่า secret ใน Secrets Manager อย่างเดียว **ไม่ทำให้ CloudFormation ดึงค่าใหม่** ต้อง update resource ที่อ้างอิงใน stack"
          ]
        },
        {
          "type": "code",
          "text": "Resources:\n  MyDB:\n    Type: AWS::RDS::DBInstance\n    Properties:\n      Engine: mysql\n      DBInstanceClass: db.t3.micro\n      AllocatedStorage: '20'\n      MasterUsername: '{{resolve:secretsmanager:prod/myapp/db:SecretString:username}}'\n      MasterUserPassword: '{{resolve:secretsmanager:prod/myapp/db:SecretString:password}}'\n  MyUser:\n    Type: AWS::IAM::User\n    Properties:\n      LoginProfile:\n        Password: '{{resolve:ssm-secure:IAMUserPassword:10}}'\n  # สร้าง secret อัตโนมัติ: AWS::SecretsManager::Secret (GenerateSecretString)\n  # + AWS::SecretsManager::SecretTargetAttachment ผูกกับ RDS",
          "lang": "yaml"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ \"**ไม่ต้องการให้ DB password ปรากฏใน CloudFormation template**\" → ใช้ **dynamic reference** (`secretsmanager` หรือ `ssm-secure`) · หรือให้ `AWS::SecretsManager::Secret` สร้างเองด้วย `GenerateSecretString` · ไม่ใช่ `NoEcho` อย่างเดียว",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "cloudwatch-logs-encryption",
      "no": "15",
      "title": "CloudWatch Logs Encryption",
      "blocks": [
        {
          "type": "paragraph",
          "text": "CloudWatch Logs เข้ารหัส log data at rest เสมอด้วย AES-256-GCM (default) และถ้าต้องการใช้ **KMS key ของคุณเอง** ให้ผูก key กับ **log group** (ทำที่ระดับ log group ไม่ใช่ทั้ง account)"
        },
        {
          "type": "heading",
          "text": "ผูก KMS key กับ log group"
        },
        {
          "type": "paragraph",
          "text": "วิธีผูก key และเงื่อนไขที่ต้องทำตาม (log group = กลุ่มของ log stream ใน CloudWatch Logs)"
        },
        {
          "type": "bulletList",
          "items": [
            "ผูกตอนสร้าง: `aws logs create-log-group --log-group-name my-lg --kms-key-id <key-arn>`",
            "ผูกกับ log group ที่มีอยู่: `aws logs associate-kms-key --log-group-name my-lg --kms-key-id <key-arn>` (**ทำผ่านคอนโซลกับ log group เดิมไม่ได้** ต้องใช้ CLI/API) และถอดด้วย `disassociate-kms-key`",
            "ต้องแก้ **key policy** ให้ service principal `logs.<region>.amazonaws.com` ใช้ `kms:Encrypt`, `Decrypt`, `ReEncrypt*`, `GenerateDataKey*`, `Describe*` ได้ (จำกัดด้วย encryption context `kms:EncryptionContext:aws:logs:arn`)",
            "รองรับเฉพาะ **symmetric KMS key**",
            "การ associate/disassociate มีผลภายในประมาณ 5 นาที ข้อมูลที่ ingest (ส่งเข้ามาเก็บ) ใหม่เท่านั้นที่ใช้ key ใหม่ ส่วนข้อมูลเก่ายังเข้ารหัสด้วย key เดิม",
            "ถ้า **disable/ลบ key หรือเพิกถอนสิทธิ์** จะอ่าน log ที่เข้ารหัสด้วย key นั้นไม่ได้"
          ]
        },
        {
          "type": "heading",
          "text": "ซ่อนข้อมูลส่วนตัวใน log (Data Protection Policy)"
        },
        {
          "type": "paragraph",
          "text": "log ของแอปอาจมี PII (เช่น อีเมล, เลขบัตรเครดิต) หรือ PHI (ข้อมูลสุขภาพ) หลุดมาโดยไม่ตั้งใจ. **CloudWatch Logs data protection policy** ช่วยตรวจและ **mask** (ปิดบังเป็นเครื่องหมาย) ข้อมูลเหล่านี้ให้อัตโนมัติ"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้ง policy ได้ที่ **log group** หนึ่งกลุ่ม หรือที่ระดับ **account** (ครอบคลุมทุก log group รวมที่สร้างใหม่ในอนาคต)",
            "ใช้ **managed data identifiers** (ตัวตรวจแบบสำเร็จรูป เช่น อีเมล, เลขบัตรเครดิต) เลือกได้ว่าจะ audit (รายงานว่าเจอ) และ/หรือ mask",
            "ตรวจและ mask ตอน **ingest** เท่านั้น: log ที่เข้ามาก่อนตั้ง policy จะไม่ถูก mask",
            "ข้อมูลที่ถูก mask จะถูกซ่อนทุกจุดที่ดึงออก เช่น Logs Insights, metric filter, subscription filter",
            "คนที่เห็นค่าจริงได้ต้องมีสิทธิ์ IAM **`logs:Unmask`**"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "Associate KMS key แล้ว log ยัง ingest ไม่ได้/อ่านไม่ได้ มักเกิดจาก **key policy ไม่ได้อนุญาต `logs.<region>.amazonaws.com`** ไม่ใช่เรื่อง IAM ของ Lambda",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "codebuild-security",
      "no": "16",
      "title": "CodeBuild Security",
      "blocks": [
        {
          "type": "paragraph",
          "text": "CodeBuild มีประเด็น security ที่ออกสอบ 3 เรื่อง คือ **การเข้ารหัส**, **การเก็บ secret ใน build** และ **สิทธิ์ของ service role**"
        },
        {
          "type": "paragraph",
          "text": "CodeBuild คือบริการ build/test โค้ดของ AWS และ buildspec คือไฟล์ที่เขียนขั้นตอน build รายการนี้เรียงจากการเข้ารหัส ไปการเก็บ secret และสิทธิ์"
        },
        {
          "type": "bulletList",
          "items": [
            "**Encryption at rest**: build artifact, cache, log และ output เข้ารหัสด้วย KMS เป็นค่า default (**AWS managed key สำหรับ S3**)",
            "ระบุ **customer managed key** ได้ตอนสร้าง project (`--encryption-key`) และ service role ต้องมีสิทธิ์ใช้ key นั้น",
            "รหัส key เก็บใน env var `CODEBUILD_KMS_KEY_ID`",
            "**Encryption in transit**: ทุก communication ใช้ TLS",
            "**ห้ามเก็บ secret เป็น plaintext environment variable** (เห็นได้ในคอนโซล/CLI) ให้ใช้ buildspec `env` mapping แบบ `parameter-store` หรือ `secrets-manager` แทน",
            "ค่าจาก Parameter Store / Secrets Manager จะถูก **mask ใน build log** (match เฉพาะค่าที่ตรงเป๊ะ)",
            "**CodeBuild service role** ต้องมี `ssm:GetParameters` (Parameter Store) หรือ `secretsmanager:GetSecretValue` (Secrets Manager) และ `kms:Decrypt` ถ้า SecureString ใช้ CMK"
          ]
        },
        {
          "type": "code",
          "text": "version: 0.2\nenv:\n  variables:\n    STAGE: prod              # plaintext - ห้ามใส่ secret\n  parameter-store:\n    DB_HOST: /myapp/prod/db-host\n  secrets-manager:\n    DB_PASSWORD: prod/myapp/db:password   # secret-id:json-key:version-stage:version-id\nphases:\n  build:\n    commands:\n      - ./run-integration-tests.sh",
          "lang": "yaml"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ \"CodeBuild ต้องใช้ DB password/API key โดยไม่เปิดเผยใน project config\" → **buildspec `secrets-manager` / `parameter-store`** + ให้ service role มีสิทธิ์อ่าน. คำตอบ plaintext env var เป็นกับดัก",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "nitro-enclaves",
      "no": "17",
      "title": "AWS Nitro Enclaves",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Nitro Enclaves** คือฟีเจอร์ของ **EC2** ที่แยก VM เล็กๆ ปิดตาย (**enclave**) ออกจาก instance หลัก (parent) ไว้ประมวลผลข้อมูลอ่อนไหวมาก เช่น PII, private key. แม้แต่ root/admin ของ parent ก็เข้าไปดูข้อมูลใน enclave ไม่ได้"
        },
        {
          "type": "paragraph",
          "text": "enclave ถูกออกแบบให้ปิดตายที่สุด และพิสูจน์ตัวตนต่อ KMS ได้ ลักษณะสำคัญ"
        },
        {
          "type": "bulletList",
          "items": [
            "Enclave **ไม่มี persistent storage, ไม่มี interactive access (SSH ไม่ได้), ไม่มี external networking** — สื่อสารกับ parent instance ผ่าน **local vsock** เท่านั้น",
            "ใช้ Nitro Hypervisor แยก vCPU และ memory ออกจาก parent instance",
            "มี **cryptographic attestation** (เอกสารยืนยันตัวตนของ enclave ที่ลงนามโดยระบบ) พิสูจน์ว่าใน enclave รันโค้ดที่ได้รับอนุญาต (ตรวจ measurement เช่น PCR)",
            "**ผสานกับ KMS**: ตั้ง key policy ด้วย condition key เช่น `kms:RecipientAttestation:ImageSha384` / `kms:RecipientAttestation:PCR0` เพื่อให้ **เฉพาะ enclave ที่ตรง measurement** เท่านั้น decrypt ได้",
            "ไม่มีค่าใช้จ่ายเพิ่ม (จ่ายแค่ EC2 ปกติ) สร้างได้สูงสุด 4 enclave ต่อ parent instance"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ \"ประมวลผลข้อมูลลับสุดยอดใน EC2 โดยไม่ให้ผู้ดูแล instance/แม้แต่ root เห็น + ใช้ attestation กับ KMS\" → **Nitro Enclaves**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "แอปต้องเข้ารหัสไฟล์ขนาด 500 MB ก่อนเก็บลง S3 โดยใช้ KMS key. วิธีใดถูกต้องที่สุด?",
      "options": [
        "เรียก KMS Encrypt API ส่งทั้งไฟล์เข้าไปเข้ารหัสโดยตรง",
        "เก็บ KMS key ไว้ใน Parameter Store แล้วใช้เข้ารหัสฝั่ง client",
        "Disable automatic rotation แล้วเรียก Encrypt หลายครั้ง",
        "ใช้ GenerateDataKey เพื่อรับ data key แล้วเข้ารหัสไฟล์ฝั่ง client (envelope encryption)"
      ],
      "answerIndex": 3,
      "explanation": "KMS Encrypt API จำกัดที่ 4 KB ต่อ call ไฟล์ 500 MB จึงต้องใช้ envelope encryption ผ่าน GenerateDataKey: รับ plaintext data key มาเข้ารหัสไฟล์ฝั่ง client แล้วเก็บ encrypted data key คู่กับ ciphertext. ตัวเลือก A ผิดเพราะเกิน 4 KB. C ผิดเพราะ KMS key ไม่เคย export ออกมาได้. D ไม่เกี่ยวกับการแก้ปัญหาขนาด."
    },
    {
      "q": "ทีมต้องการแชร์ encrypted EBS snapshot ไปยังอีก AWS account ได้สำเร็จ ต้องทำอย่างไร?",
      "options": [
        "เข้ารหัส snapshot ด้วย AWS Managed Key (aws/ebs) แล้วแชร์ได้เลย",
        "เข้ารหัสด้วย Customer Managed Key และเพิ่มสิทธิ์ใน key policy ให้ target account ใช้ key ได้",
        "ปิด encryption ของ snapshot ชั่วคราวก่อนแชร์",
        "ใช้ CloudHSM custom key store เท่านั้นจึงจะแชร์ได้"
      ],
      "answerIndex": 1,
      "explanation": "AWS Managed Keys แชร์ข้าม account ไม่ได้ จึงต้องใช้ Customer Managed Key (CMK) และเพิ่มสิทธิ์ kms ใน key policy ให้ target account/role ใช้ key เพื่อ decrypt snapshot ได้. A ผิดเพราะ aws/ebs แชร์ไม่ได้. C เป็นไปไม่ได้ (decrypt แล้ว re-encrypt เป็นอีกเรื่อง). D ไม่จำเป็น."
    },
    {
      "q": "ต้องการ 'หยุดใช้งาน KMS key ทันที' แต่ยังเก็บไว้กลับมาใช้ได้ภายหลัง ควรทำอย่างไร?",
      "options": [
        "Schedule key deletion ด้วย waiting period 7 วัน",
        "ลบ key ทันทีผ่าน DeleteKey API",
        "ลบ alias ที่ชี้ไปยัง key",
        "Disable the key"
      ],
      "answerIndex": 3,
      "explanation": "Disable key หยุดใช้งานได้ทันทีและ enable กลับมาได้ภายหลัง. KMS ไม่อนุญาตลบทันที (ต้อง schedule 7-30 วัน) ดังนั้น A ช้าและ B เป็นไปไม่ได้. การลบ alias ไม่ได้หยุดการใช้ key เพราะยังเรียกผ่าน key ID/ARN ได้."
    },
    {
      "q": "Application เรียก KMS Decrypt ถี่มากภายใต้โหลดสูงจนได้ ThrottlingException บ่อย ทางเลือกใดช่วยลดปัญหาได้ดีที่สุดเชิงสถาปัตยกรรม?",
      "options": [
        "เปลี่ยนไปใช้ asymmetric key แทน symmetric key",
        "เปลี่ยน key เป็น Multi-Region Key",
        "ใช้ Data Key Caching ใน AWS Encryption SDK เพื่อลดจำนวน KMS API calls",
        "ตั้ง automatic key rotation ให้ถี่ขึ้น"
      ],
      "answerIndex": 2,
      "explanation": "Data Key Caching reuse data key เดิม ลดจำนวน call ไปที่ KMS โดยตรง จึงลด throttling และต้นทุน (อาจรวมกับ exponential backoff และขอเพิ่ม quota). A/C/D ไม่เกี่ยวกับการลด request rate ไปที่ KMS."
    },
    {
      "q": "ต้องการ automatic rotation ของ RDS database credentials ทุก 30 วัน โดยไม่ต้องเขียน rotation logic เอง ควรใช้บริการใด?",
      "options": [
        "SSM Parameter Store SecureString",
        "KMS Customer Managed Key rotation",
        "ACM Private CA",
        "AWS Secrets Manager"
      ],
      "answerIndex": 3,
      "explanation": "Secrets Manager มี automatic rotation ผ่าน Lambda และมี native integration กับ RDS พร้อม rotation template ให้ จึงไม่ต้องเขียน logic เอง. Parameter Store ไม่มี rotation ในตัว. KMS rotation หมุน encryption key ไม่ใช่ DB credential. ACM เป็นเรื่อง TLS certificate."
    },
    {
      "q": "โจทย์: ต้องเก็บ application config และ secret จำนวนมาก เน้น cost-effective ที่สุด และ 'ไม่ต้องการ' automatic rotation. ควรใช้อะไร?",
      "options": [
        "SSM Parameter Store (SecureString) เพราะถูกกว่าและไม่ต้องการ rotation",
        "AWS Secrets Manager เพราะปลอดภัยที่สุด",
        "CloudHSM",
        "เก็บใน environment variable ของ Lambda แบบ plaintext"
      ],
      "answerIndex": 0,
      "explanation": "เมื่อเน้นต้นทุนและไม่ต้องการ rotation, Parameter Store SecureString ถูกกว่า Secrets Manager มาก (Standard tier ฟรี) และเข้ารหัสด้วย KMS. A เป็นกับดัก cost. C แพงและ overkill. D ไม่ปลอดภัย."
    },
    {
      "q": "การดึงค่า SecureString จาก Parameter Store แล้วได้ค่าที่ยังเป็น ciphertext เกิดจากสาเหตุใด?",
      "options": [
        "Parameter อยู่ใน Advanced tier",
        "Parameter ถูกเก็บเป็น StringList",
        "ไม่ได้ใส่ flag --with-decryption ตอน get-parameter",
        "KMS key ถูก disable เกิน 30 วัน"
      ],
      "answerIndex": 2,
      "explanation": "การอ่าน SecureString ต้องระบุ --with-decryption และ caller ต้องมีสิทธิ์ kms:Decrypt มิฉะนั้นจะได้ ciphertext กลับมา (หรือ AccessDenied). tier และชนิด parameter อื่นไม่เกี่ยว."
    },
    {
      "q": "ผู้ใช้ภายนอกที่อยู่นอก AWS และไม่สามารถเรียก KMS API ได้ ต้องการเข้ารหัสข้อมูลส่งกลับมาให้คุณถอดรหัส ควรใช้ key แบบใด?",
      "options": [
        "Symmetric KMS key และแจก plaintext key ให้ผู้ใช้",
        "Asymmetric KMS key โดยแจก public key ให้ผู้ใช้ encrypt และคุณถอดด้วย private key ใน KMS",
        "AWS Owned Key",
        "Multi-Region symmetric key"
      ],
      "answerIndex": 1,
      "explanation": "Asymmetric KMS key สามารถ download public key ออกไปให้ผู้ใช้ภายนอกที่เรียก KMS API ไม่ได้ ใช้เข้ารหัส ส่วน private key ยังอยู่ใน KMS ใช้ decrypt. A ผิดเพราะ symmetric key plaintext export ไม่ได้. C/D ไม่แก้ปัญหา external ที่เรียก API ไม่ได้."
    },
    {
      "q": "องค์กรมีข้อกำหนด compliance ที่ AWS 'ห้ามเข้าถึง encryption key เลย' และต้องการ FIPS 140-2 Level 3 ควรเลือกบริการใด?",
      "options": [
        "AWS CloudHSM",
        "AWS KMS AWS Managed Key",
        "AWS KMS Customer Managed Key",
        "SSM Parameter Store Advanced tier"
      ],
      "answerIndex": 0,
      "explanation": "CloudHSM เป็น single-tenant dedicated HSM (FIPS 140-2 Level 3) ที่ลูกค้า control key เองทั้งหมด AWS เข้าไม่ถึง. KMS เป็น multi-tenant managed (AWS ดูแล infrastructure). Parameter Store ไม่ใช่ HSM."
    },
    {
      "q": "ต้องการให้ CloudFront ใช้ HTTPS ด้วย custom domain certificate ที่ออกโดย ACM ต้องสร้าง certificate ใน region ใด?",
      "options": [
        "region เดียวกับ S3 origin",
        "region ใดก็ได้ที่ใกล้ผู้ใช้ที่สุด",
        "us-east-1 (N. Virginia)",
        "ap-southeast-1 เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "ACM certificate ที่จะใช้กับ CloudFront ต้องอยู่ใน us-east-1 เสมอ (เป็นกับดักข้อสอบที่พบบ่อย) เพราะ CloudFront เป็น global service ที่ดึง cert จาก us-east-1. region อื่นใช้ไม่ได้กับ CloudFront."
    },
    {
      "q": "ข้อใดอธิบาย Key Policy ของ KMS ได้ถูกต้องที่สุด?",
      "options": [
        "ถ้าไม่มี key policy ที่อนุญาต จะไม่มีใครเข้าถึง key ได้เลย",
        "IAM policy เพียงอย่างเดียวสามารถให้สิทธิ์ใช้ key ได้แม้ key policy จะปฏิเสธ",
        "Key policy ใช้ได้เฉพาะ symmetric key เท่านั้น",
        "Key policy เป็น identity-based policy ที่ติดกับ user"
      ],
      "answerIndex": 0,
      "explanation": "Key policy เป็น resource-based policy ที่เป็น gatekeeper หลักของ KMS หากไม่อนุญาตจะไม่มีใครเข้าถึง key ได้ (default policy เปิดให้ root/IAM ของ account ใช้ได้). A ผิดเพราะ IAM อย่างเดียวไม่พอถ้า key policy ไม่เปิดทางให้ใช้ IAM. C/D อธิบายผิด."
    },
    {
      "q": "ต้องการให้ ciphertext ที่เข้ารหัสใน ap-southeast-1 สามารถ decrypt ได้ใน us-east-1 โดยไม่ต้องเรียก cross-region API สำหรับ Global DynamoDB DR ควรใช้อะไร?",
      "options": [
        "Multi-Region KMS Keys",
        "Automatic key rotation",
        "AWS Owned Key",
        "Grants ข้าม region"
      ],
      "answerIndex": 0,
      "explanation": "Multi-Region Keys มี key material เดียวกันใน primary และ replica แต่ละ region (key ID prefix mrk-) ทำให้ ciphertext ถอดได้ข้าม region โดยไม่ต้องเรียก cross-region. เหมาะกับ Global DynamoDB/Aurora และ DR. ตัวเลือกอื่นไม่ทำให้ ciphertext portable ข้าม region."
    },
    {
      "q": "ต้องการ delegate สิทธิ์ใช้ KMS key ให้ AWS service ใช้แทนแบบชั่วคราว/programmatic โดยไม่อยากแก้ key policy ทุกครั้ง ควรใช้อะไร?",
      "options": [
        "ใช้ KMS Grants",
        "เพิ่ม IAM inline policy ให้ root",
        "เปลี่ยนเป็น asymmetric key",
        "Schedule key deletion"
      ],
      "answerIndex": 0,
      "explanation": "KMS Grants ให้ delegate การใช้ key แบบ temporary/programmatic ได้โดยไม่ต้องแก้ key policy และ revoke/retire ได้เมื่อเลิกใช้ เหมาะกับ AWS services ที่ต้อง encrypt/decrypt แทนเรา."
    },
    {
      "q": "เมื่อ Customer Managed Key ถูกหมุน (automatic rotation) ข้อใดถูกต้อง?",
      "options": [
        "Key ID และ ARN เดิมไม่เปลี่ยน และ ciphertext เก่ายังถอดได้",
        "Key ID และ ARN เปลี่ยนใหม่ ต้องอัปเดต reference ทุกที่",
        "ciphertext เก่าถอดไม่ได้อีกต่อไป",
        "ต้อง re-encrypt ข้อมูลทั้งหมดด้วยตนเองทันที"
      ],
      "answerIndex": 0,
      "explanation": "Automatic rotation สร้าง backing key ใหม่แต่ key ID/ARN เดิมไม่เปลี่ยน และ KMS เก็บ backing key เก่าไว้เพื่อถอด ciphertext เดิม จึงไม่ต้อง re-encrypt และ reference ไม่ต้องแก้."
    },
    {
      "q": "Parameter Store Standard tier มีขีดจำกัดขนาดต่อ parameter เท่าใด และ Advanced tier เท่าใด?",
      "options": [
        "Standard 4 KB, Advanced 8 KB",
        "Standard 8 KB, Advanced 16 KB",
        "Standard 1 KB, Advanced 4 KB",
        "ทั้งคู่ 4 KB เท่ากัน"
      ],
      "answerIndex": 0,
      "explanation": "Standard tier จำกัด 4 KB ต่อ parameter (สูงสุด 10,000 parameters) ส่วน Advanced tier จำกัด 8 KB (สูงสุด 100,000 parameters) และมี parameter policies (เช่น expiration). ค่าเหล่านี้เป็นค่าทางการของ AWS."
    },
    {
      "q": "อยากให้แอปอ้างอิง secret ที่อยู่ใน Secrets Manager ผ่าน Parameter Store API ที่มีอยู่แล้ว ทำได้อย่างไร?",
      "options": [
        "ทำไม่ได้ ต้องเขียน code เรียก Secrets Manager API โดยตรงเท่านั้น",
        "ใช้ path /aws/reference/secretsmanager/<secret-name> กับ GetParameter",
        "Copy secret ลง Parameter Store ด้วยมือทุกครั้งที่ rotate",
        "ใช้ alias ของ KMS key เป็น parameter name"
      ],
      "answerIndex": 1,
      "explanation": "Parameter Store รองรับการอ้างอิง secret ใน Secrets Manager ผ่าน path พิเศษ /aws/reference/secretsmanager/<secret-name> ทำให้ code ที่ใช้ Parameter Store API อยู่แล้วเข้าถึง secret ได้โดยไม่ต้อง copy เอง. A ผิดเพราะมี integration นี้อยู่."
    },
    {
      "q": "schedule deletion ของ KMS key มี waiting period ในช่วงใด?",
      "options": [
        "1-3 วัน",
        "7-30 วัน",
        "30-90 วัน",
        "ลบได้ทันทีไม่มี waiting period"
      ],
      "answerIndex": 1,
      "explanation": "KMS บังคับ waiting period 7-30 วัน (default 30) ก่อนลบจริง เป็น safety net เพราะลบ key แล้วข้อมูลที่เข้ารหัสด้วย key นั้นจะถอดไม่ได้ตลอดกาล ระหว่างรอสามารถยกเลิกได้."
    },
    {
      "q": "ALB ต้องการ terminate HTTPS ด้วย public certificate ที่ auto-renew และไม่มีค่าใช้จ่ายสำหรับ public cert ควรใช้บริการใด?",
      "options": [
        "ติดตั้ง certificate ที่ซื้อมาเองลงบน EC2 โดยตรง",
        "ACM public certificate ผูกกับ ALB",
        "CloudHSM ออก TLS certificate",
        "KMS asymmetric key เป็น TLS certificate"
      ],
      "answerIndex": 1,
      "explanation": "ACM ออก public certificate ฟรีและ auto-renew ผูกกับ ALB/CloudFront/API Gateway ได้โดยตรง. ACM ใช้กับ EC2 ตรงๆ ไม่ได้จึงต้องผ่าน ELB. KMS key ไม่ใช่ TLS certificate."
    },
    {
      "q": "อยากลดจำนวน KMS API calls ขณะ encrypt ข้อความจำนวนมหาศาล แต่ยอมรับ trade-off ด้าน security เล็กน้อยได้ ควรใช้อะไร?",
      "options": [
        "GenerateDataKeyWithoutPlaintext ทุกครั้ง",
        "Disable automatic rotation",
        "Data Key Caching ของ AWS Encryption SDK พร้อมตั้ง max age/max messages/max bytes",
        "เพิ่มขนาด key เป็น AES-512"
      ],
      "answerIndex": 2,
      "explanation": "Data Key Caching ใน Encryption SDK reuse data key ผ่าน LocalCryptoMaterialsCache (ตั้ง max age, max messages, max bytes ได้) ลดจำนวน GenerateDataKey calls แลกกับ security ที่ลดลงเล็กน้อย. AES-512 ไม่มีใน KMS (เป็น AES-256). ตัวเลือกอื่นไม่ลด call."
    },
    {
      "q": "ข้อใดอธิบายความแตกต่างระหว่าง AWS Managed Key กับ Customer Managed Key ได้ถูกต้อง?",
      "options": [
        "AWS Managed Key ปรับ key policy ได้เต็มที่ ส่วน Customer Managed Key ปรับไม่ได้",
        "AWS Managed Key มีค่าใช้จ่าย $1/เดือน ส่วน Customer Managed Key ฟรี",
        "AWS Managed Key หมุนอัตโนมัติทุก 1 ปี (แก้ไม่ได้) ส่วน Customer Managed Key ตั้ง rotation และ policy เองได้",
        "ทั้งสองตัวลูกค้า import key material เองได้"
      ],
      "answerIndex": 2,
      "explanation": "AWS Managed Key (aws/<service>) หมุนทุก 1 ปีอัตโนมัติและแก้ policy ไม่ได้และฟรี; Customer Managed Key ตั้ง rotation/policy เองได้และคิด ~$1/เดือน/key รวมถึง import key material ได้. ตัวเลือกอื่นสลับข้อเท็จจริง."
    },
    {
      "q": "Encryption SDK GenerateDataKey คืนค่าอะไรกลับมาบ้าง?",
      "options": [
        "เฉพาะ encrypted data key",
        "เฉพาะ plaintext data key",
        "Plaintext data key และ encrypted data key",
        "Public key และ private key"
      ],
      "answerIndex": 2,
      "explanation": "GenerateDataKey คืน plaintext data key (ใช้ encrypt ฝั่ง client ทันที) และ encrypted data key (เก็บคู่ ciphertext). หากต้องการเฉพาะ encrypted ให้ใช้ GenerateDataKeyWithoutPlaintext. ตัวเลือก public/private เป็นเรื่อง asymmetric key ไม่ใช่ data key."
    },
    {
      "q": "ทีมต้องการ audit ทุกครั้งที่มีการเรียกใช้ KMS key เพื่อ compliance ควรใช้บริการใด?",
      "options": [
        "Amazon CloudWatch Logs Insights เท่านั้น",
        "AWS CloudTrail",
        "VPC Flow Logs",
        "AWS Config rule เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "ทุก KMS API request ถูกบันทึกใน CloudTrail (เช่น Decrypt, GenerateDataKey, Encrypt) ทำให้ audit ได้ว่าใครใช้ key เมื่อใด. VPC Flow Logs เป็น network traffic ไม่ใช่ API. Config ดู configuration ไม่ใช่ usage log."
    },
    {
      "q": "ต้องการดึง AMI ล่าสุดของ Amazon Linux มาใช้ใน CloudFormation template แบบไม่ hardcode AMI ID ควรใช้อะไร?",
      "options": [
        "Secrets Manager secret reference",
        "SSM Public Parameter ผ่าน dynamic reference {{resolve:ssm:/aws/service/ami-amazon-linux-latest/...}}",
        "KMS data key",
        "ACM certificate ARN"
      ],
      "answerIndex": 1,
      "explanation": "AWS เผยแพร่ public parameters เช่น /aws/service/ami-amazon-linux-latest/... ใน SSM Parameter Store ใช้ผ่าน dynamic reference ใน CloudFormation เพื่อดึง AMI ล่าสุดโดยไม่ hardcode. ตัวเลือกอื่นไม่เกี่ยวกับ AMI lookup."
    },
    {
      "q": "ต้องการให้ S3 bucket ปฏิเสธทุก request ที่ไม่ใช้ HTTPS ควรตั้งอะไรใน bucket policy?",
      "options": [
        "Allow เมื่อ aws:MultiFactorAuthPresent",
        "Deny เมื่อ aws:SecureTransport เป็น false",
        "เปิด Versioning",
        "เปิด Transfer Acceleration"
      ],
      "answerIndex": 1,
      "explanation": "Condition **aws:SecureTransport** = false ใช้ตรวจว่า request ไม่ได้ผ่าน TLS ใช้คู่กับ Deny เพื่อบังคับ HTTPS"
    },
    {
      "q": "Bucket S3 เก็บ object หลายล้านชิ้นด้วย SSE-KMS และค่าใช้จ่าย KMS request สูง รวมถึงโดน throttle ควรทำอย่างไรโดยไม่แก้โค้ด client?",
      "options": [
        "เปลี่ยนไปใช้ SSE-C",
        "เปิด S3 Bucket Key บน bucket",
        "เปลี่ยนเป็น DSSE-KMS",
        "เพิ่ม Lambda cache ผลการ decrypt"
      ],
      "answerIndex": 1,
      "explanation": "S3 Bucket Key ใช้ bucket-level key อายุสั้นสร้าง data key ของ object แทนการเรียก KMS ทุก request ลดค่า KMS request ได้สูงสุดประมาณ 99% ไม่ต้องแก้ client. DSSE-KMS ไม่รองรับ Bucket Key. Object เดิมต้อง CopyObject ใหม่จึงจะใช้ Bucket Key."
    },
    {
      "q": "ต้องการสร้าง RDS ด้วย CloudFormation โดยไม่ให้ password ปรากฏใน template และใช้ค่าจาก Secrets Manager วิธีใดถูกต้อง?",
      "options": [
        "Parameter ที่ตั้ง NoEcho แล้วพิมพ์ password ตอน deploy",
        "Dynamic reference {{resolve:secretsmanager:secret-id:SecretString:password}} ใน MasterUserPassword",
        "Hardcode password ใน UserData",
        "ใช้ Fn::ImportValue ดึง password จาก stack อื่น"
      ],
      "answerIndex": 1,
      "explanation": "Dynamic reference แบบ secretsmanager (หรือ ssm-secure สำหรับ SecureString) ให้ CloudFormation ดึงค่าตอน create/update stack โดยไม่เก็บค่าใน template. ถ้าไม่ระบุ version-stage จะใช้ AWSCURRENT. ใช้ได้สูงสุด 60 references ต่อ template."
    },
    {
      "q": "หลัง associate KMS key กับ CloudWatch Logs log group แล้ว log ingest ไม่สำเร็จ สาเหตุที่น่าจะเป็นที่สุดคืออะไร?",
      "options": [
        "Log group ต้องสร้างใหม่เท่านั้น ใช้ KMS ไม่ได้",
        "Key policy ไม่อนุญาต service principal logs.<region>.amazonaws.com",
        "ต้องใช้ asymmetric key",
        "ต้องเปิด Bucket Key"
      ],
      "answerIndex": 1,
      "explanation": "CloudWatch Logs ต้องมีสิทธิ์ใช้ key ผ่าน key policy สำหรับ principal logs.<region>.amazonaws.com (Encrypt, Decrypt, GenerateDataKey* ฯลฯ) และรองรับเฉพาะ symmetric key. ผูกกับ log group เดิมได้ด้วย aws logs associate-kms-key."
    },
    {
      "q": "CodeBuild ต้องใช้ database password ระหว่าง build โดยไม่เปิดเผยค่าใน project settings ควรกำหนดอย่างไร?",
      "options": [
        "ใส่ใน env variables แบบ PLAINTEXT ของ project",
        "ใช้ buildspec env secrets-manager (หรือ parameter-store) และให้ service role มีสิทธิ์อ่าน",
        "ฝังใน buildspec.yml ใน repo",
        "เก็บไว้ใน S3 artifact"
      ],
      "answerIndex": 1,
      "explanation": "plaintext env var มองเห็นได้ในคอนโซลและ CLI. ควรอ้างอิง Secrets Manager/Parameter Store ใน buildspec ซึ่งค่าจะถูก mask ใน log และ CodeBuild service role ต้องมี secretsmanager:GetSecretValue หรือ ssm:GetParameters (และ kms:Decrypt ถ้าใช้ CMK)."
    },
    {
      "q": "ต้องประมวลผลข้อมูล PII บน EC2 โดยแม้แต่ root ของ instance ก็เข้าถึงไม่ได้ และให้ KMS decrypt เฉพาะโค้ดที่ผ่าน attestation ควรใช้อะไร?",
      "options": [
        "AWS CloudHSM",
        "AWS Nitro Enclaves",
        "Security Group แบบเข้มงวด",
        "EBS encryption"
      ],
      "answerIndex": 1,
      "explanation": "Nitro Enclaves เป็น isolated VM ไม่มี storage/network/SSH สื่อสารกับ parent ผ่าน vsock และมี cryptographic attestation ที่ใช้กับ KMS key policy condition (kms:RecipientAttestation:*) ได้."
    },
    {
      "q": "Lambda function ใช้ encryption helpers สำหรับ environment variable (encryption in transit) ต้องให้สิทธิ์อะไรกับ execution role เพื่อให้โค้ด decrypt ค่าได้?",
      "options": [
        "kms:Decrypt บน key ที่ใช้เข้ารหัส",
        "kms:CreateKey",
        "s3:GetObject",
        "iam:PassRole"
      ],
      "answerIndex": 0,
      "explanation": "ค่า env var ที่เข้ารหัสฝั่ง client ด้วย CMK ต้องถูก decrypt ในโค้ดด้วย KMS Decrypt ดังนั้น execution role ต้องมี kms:Decrypt บน key นั้น."
    }
  ],
  "midQuestions": [
    {
      "q": "ทีมต้องเข้ารหัสไฟล์วิดีโอขนาด 1 GB ที่ฝั่ง application ก่อนอัปโหลด โดยใช้ KMS key ที่ไม่ถูก export ออกจาก KMS และพบว่าเรียก `kms encrypt` ตรง ๆ ไม่ได้ ต้องการวิธีที่ **ถูกต้องตามหลัก KMS** ควรทำอย่างไร?",
      "options": [
        "เรียก GenerateDataKey แล้วใช้ plaintext data key เข้ารหัสไฟล์ในเครื่อง และเก็บ encrypted data key ไว้คู่กัน",
        "แบ่งไฟล์เป็นชิ้นละ 4 KB แล้วเรียก Encrypt ของ KMS ทีละชิ้นด้วย symmetric key ตัวเดียวกันทั้งหมด",
        "เรียก Encrypt ของ KMS กับ asymmetric RSA key เพราะรองรับข้อมูลขนาดใหญ่กว่า symmetric key มาก",
        "export plaintext key material ออกจาก KMS แล้วเข้ารหัสไฟล์ในเครื่องด้วย key นั้นโดยตรงทั้งไฟล์"
      ],
      "answerIndex": 0,
      "explanation": "Encrypt API จำกัด **4 KB** ต่อ call ข้อมูลใหญ่ต้องใช้ **envelope encryption**: GenerateDataKey ได้ plaintext + encrypted data key, เข้ารหัสไฟล์ในเครื่อง ทิ้ง plaintext key และเก็บ encrypted key ไว้กับ ciphertext · แบ่งทีละ 4 KB ทำได้ในทางทฤษฎีแต่ช้ามากและเรียก KMS จำนวนมหาศาล · RSA ยิ่งรับข้อมูลได้น้อยกว่า · KMS key ไม่ถูก export ออกจาก KMS"
    },
    {
      "q": "หลังเข้ารหัสไฟล์ด้วย envelope encryption ทีมเก็บเฉพาะ ciphertext และ encrypted data key ลง S3 ต่อมาต้องการถอดรหัสไฟล์ที่เครื่องอื่น ขั้นตอนใด **ถูกต้อง**?",
      "options": [
        "เรียก KMS Decrypt กับ ciphertext ของไฟล์ทั้งก้อนโดยส่งขนาด 1 GB ผ่าน API call เดียว",
        "เรียก KMS Decrypt กับ encrypted data key เพื่อได้ plaintext data key แล้วถอดไฟล์ในเครื่อง",
        "เรียก GenerateDataKey ใหม่ แล้วใช้ plaintext data key ตัวใหม่ถอดรหัสไฟล์เดิมได้ทันทีเลย",
        "ดึง plaintext data key เดิมจาก CloudTrail log ของ KMS มาใช้ถอดรหัสไฟล์ในเครื่องใหม่"
      ],
      "answerIndex": 1,
      "explanation": "ตอนถอดรหัสให้เรียก **Decrypt บน Encrypted Data Key** เพื่อได้ plaintext data key กลับมา แล้วถอดไฟล์ในเครื่อง · ส่งไฟล์ทั้งก้อนให้ KMS ไม่ได้เพราะติดเพดาน 4 KB · GenerateDataKey ให้ key ใหม่ ซึ่งไม่ตรงกับ key ที่ใช้เข้ารหัสไฟล์เดิม · CloudTrail บันทึก API call ไม่เก็บ plaintext key"
    },
    {
      "q": "แอปที่เข้ารหัสข้อความขนาดเล็กจำนวนมากด้วย AWS Encryption SDK เจอ ThrottlingException จาก KMS ตอนโหลดสูง ทีมต้องการ **ลดจำนวน KMS API calls** โดยยอมแลกความปลอดภัยเล็กน้อย ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนไปเรียก GenerateDataKeyWithoutPlaintext ทุกครั้ง ซึ่งไม่ต้องเรียก KMS ซ้ำอีก",
        "เปลี่ยนเป็น AWS owned key ซึ่งไม่นับ request ใน shared quota ของ KMS ต่อ region ของบัญชี",
        "เปิด Data Key Caching ใน Encryption SDK ด้วย LocalCryptoMaterialsCache เพื่อ reuse data key",
        "สร้าง symmetric KMS key เพิ่มอีกหลายตัวเพื่อกระจาย request ให้แต่ละ key"
      ],
      "answerIndex": 2,
      "explanation": "**Data Key Caching** (LocalCryptoMaterialsCache ตั้ง max age/bytes/messages) reuse data key จึงลดจำนวน call ไป KMS ได้ แลกกับ security ที่ลดลงเล็กน้อย · GenerateDataKeyWithoutPlaintext ยังต้องเรียก KMS ทุกครั้ง จึงไม่ได้ลด call · AWS owned key ใช้เองใน application ไม่ได้ · การสร้าง key เพิ่มไม่ได้ลดจำนวน call ไป KMS และเพิ่มภาระจัดการ"
    },
    {
      "q": "บริษัทมี S3 bucket ที่ใช้ SSE-KMS และมีหลายล้าน object ทีมพบว่าค่าใช้จ่าย KMS request สูงและโดน throttle ต้องการ **ลดการเรียก KMS** โดยไม่แก้โค้ดฝั่ง client ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน default encryption เป็น SSE-S3 สำหรับ object ที่อัปโหลดใหม่",
        "เปลี่ยนเป็น DSSE-KMS พร้อมเปิด Bucket Key เพื่อลดการเรียก KMS ให้มากที่สุดเท่าที่ทำได้",
        "เปลี่ยนไปใช้ client-side encryption ด้วย Encryption SDK โดยเปิด Data Key Caching ในทุก client",
        "เปิด S3 Bucket Key ที่ระดับ bucket ให้ S3 ใช้ bucket-level key สร้าง data key ราย object"
      ],
      "answerIndex": 3,
      "explanation": "**S3 Bucket Key** ให้ S3 ขอ bucket-level key อายุสั้นจาก KMS แล้วสร้าง data key ของแต่ละ object เอง ลดการเรียก KMS ได้สูงสุด ~99% โดยไม่แก้โค้ด client · SSE-S3 เลิกใช้ KMS key ซึ่งเปลี่ยนข้อกำหนดเดิม · **DSSE-KMS ไม่รองรับ Bucket Key** · client-side encryption ต้องแก้โค้ดทุก client"
    },
    {
      "q": "ทีมเปิด S3 Bucket Key บน bucket ที่มี object SSE-KMS เก่าอยู่จำนวนมาก แล้วพบว่า object เดิมยังเรียก KMS เหมือนเดิม ต้องการให้ object เดิมใช้ Bucket Key ด้วย ควรทำอย่างไร?",
      "options": [
        "ใช้ CopyObject ทับ object เดิมให้เข้ารหัสใหม่ภายใต้การตั้งค่า Bucket Key",
        "รอให้ S3 แปลง object เดิมเป็น Bucket Key อัตโนมัติตามรอบ lifecycle ประจำสัปดาห์ของ bucket",
        "ปิดแล้วเปิด Bucket Key ใหม่อีกครั้ง เพื่อให้ S3 ใช้กับ object เดิมทั้งหมดได้ทันทีเลย",
        "เปลี่ยน key policy ให้ S3 ใช้ bucket ARN เป็น encryption context กับ object เดิมทั้งหมด"
      ],
      "answerIndex": 0,
      "explanation": "Bucket Key มีผลกับ **object ใหม่เท่านั้น** object เดิมต้อง **CopyObject** ใหม่จึงจะใช้ Bucket Key · ไม่มีการแปลงอัตโนมัติตาม lifecycle · การปิด/เปิดไม่ย้อนหลังไปยัง object เดิม · encryption context เปลี่ยนจาก object ARN เป็น bucket ARN เมื่อใช้ Bucket Key แต่แก้ policy ไม่ได้ทำให้ object เดิมถูกเข้ารหัสใหม่"
    },
    {
      "q": "ทีมความปลอดภัยต้องการ **หยุดการใช้งาน** KMS key ที่สงสัยว่าถูกใช้ผิดปกติทันที แต่ยังไม่แน่ใจว่าจะมีข้อมูลที่ต้องถอดรหัสด้วย key นี้อีกหรือไม่ และต้องการ **กู้คืนกลับมาใช้ได้** ถ้าจำเป็น ควรทำอย่างไร?",
      "options": [
        "Schedule key deletion ด้วย waiting period 7 วัน แล้วกู้ข้อมูลที่เข้ารหัสไว้กลับมาได้หลังครบกำหนด",
        "Disable key ซึ่งมีผลทันทีและ enable กลับมาได้ภายหลัง",
        "Delete key ทันทีผ่าน console เพราะลบแล้วสามารถกู้คืนได้ภายใน 30 วันหลังลบ",
        "Revoke grants ทั้งหมดของ key นั้น แล้วคง key policy เดิมไว้"
      ],
      "answerIndex": 1,
      "explanation": "**Disable** key มีผลทันทีและ enable กลับได้ · schedule deletion ต้องรอ waiting period **7–30 วัน** และเมื่อลบแล้วข้อมูลถอดรหัสไม่ได้ตลอดกาล กู้กลับไม่ได้ · การ revoke grants ไม่หยุดการใช้งานที่ได้สิทธิ์จาก key policy หรือ IAM policy · rotation ไม่ยกเลิก backing key เก่า เพราะ KMS เก็บไว้ถอด ciphertext เดิม"
    },
    {
      "q": "บริษัทใช้ customer managed symmetric key ที่ KMS สร้างเอง และต้องการเปิด automatic rotation โดย **ไม่ต้องแก้ application** ที่อ้างอิง key ID และ ARN เดิม ผลหลังหมุน key เป็นอย่างไร?",
      "options": [
        "ได้ key ID ใหม่ทุกครั้งที่หมุน ต้องอัปเดต application ให้ชี้ key ใหม่ทุกรอบ",
        "ciphertext เดิมถูก re-encrypt อัตโนมัติด้วย key ใหม่ และ backing key เก่าถูกลบ",
        "key ID และ ARN เดิมไม่เปลี่ยน และ KMS เก็บ backing key เก่าไว้ถอด ciphertext เดิม",
        "ต้องสร้าง alias ใหม่ทุกครั้งที่หมุน เพื่อให้ application ใช้ key material ล่าสุดได้"
      ],
      "answerIndex": 2,
      "explanation": "เมื่อหมุน key **key ID และ ARN เดิมไม่เปลี่ยน** และ KMS เก็บ **backing key เก่า** ไว้ถอด ciphertext เดิม จึงไม่ต้องแก้ application · ID ไม่เปลี่ยน ข้อที่ว่าได้ ID ใหม่จึงผิด · KMS ไม่ re-encrypt ข้อมูลเดิมและไม่ลบ backing key เก่า · การสร้าง alias ใหม่เป็นขั้นตอนของ manual rotation (สร้าง key ใหม่) ไม่ใช่ automatic rotation"
    },
    {
      "q": "ทีมนำเข้า key material ของตัวเองเข้า KMS (imported key material) และต้องการหมุน key เป็นระยะ จะ **เลือกวิธีหมุน key อย่างไร** ถึงจะถูกต้อง?",
      "options": [
        "เปิด automatic rotation ของ KMS ซึ่งหมุน imported key material ทุก 1 ปีให้อัตโนมัติ",
        "ตั้ง automatic rotation แบบ custom period 90 วัน ซึ่งรองรับ imported key material",
        "เรียก on-demand rotation โดยไม่นำเข้าอะไรเพิ่ม ให้ KMS สร้าง key material ใหม่แทน",
        "นำเข้า key material ชุดใหม่แล้วเรียก on-demand rotation (หรือหมุนแบบ manual)"
      ],
      "answerIndex": 3,
      "explanation": "symmetric key ที่ใช้ **imported key material** หมุนได้ด้วย **on-demand rotation**: นำเข้า key material ชุดใหม่ (สถานะ `PENDING_ROTATION`) แล้วเรียก `RotateKeyOnDemand` โดย key ID เดิมไม่เปลี่ยน หรือหมุนแบบ **manual** (สร้าง key ใหม่ + เปลี่ยน alias) · automatic rotation ใช้กับ imported key material ไม่ได้ · custom period (90–2560 วัน) ก็เป็นส่วนหนึ่งของ automatic rotation จึงใช้ไม่ได้เช่นกัน · on-demand rotation ของ imported key ไม่ได้ให้ KMS สร้าง material เอง ต้องนำเข้าชุดใหม่ก่อน"
    },
    {
      "q": "บริษัทใช้ DynamoDB global tables ใน 2 region และต้องการเข้ารหัสด้วย KMS key ที่ ciphertext เข้ารหัสใน region หนึ่ง **ถอดรหัสได้ใน region อื่นโดยไม่ต้องเรียก API ข้าม region** ควรใช้อะไร?",
      "options": [
        "KMS Multi-Region Key ที่ key ID เดียวกัน (prefix mrk-) และ key material เหมือนกันทุก replica",
        "สร้าง customer managed key ใน region เดียวแล้วให้ทุก region เรียกข้าม region ไปใช้ key นั้น",
        "สร้าง key แยกกันในแต่ละ region โดยตั้ง alias ชื่อเดียวกันเพื่อให้ถอดรหัสข้ามกันได้ทุกที่",
        "ใช้ AWS managed key ของแต่ละ region ซึ่งมี key material เหมือนกันในทุก region ที่ใช้งาน"
      ],
      "answerIndex": 0,
      "explanation": "**Multi-Region Keys** (prefix `mrk-`) เป็นชุด key ที่ key ID เดียวกัน และ **key material เดียวกัน** ในแต่ละ region จึงถอดรหัสข้าม region ได้โดยไม่เรียก cross-region API เหมาะกับ global tables/DR · เรียกข้าม region คือสิ่งที่โจทย์ต้องการเลี่ยง · alias ชื่อเดียวกันแต่ key material ต่างกัน ถอดไม่ได้ · AWS managed key ของแต่ละ region ไม่ได้แชร์ key material"
    },
    {
      "q": "ทีมต้องการให้ partner นอก AWS ที่ **เรียก KMS API ไม่ได้** เข้ารหัสข้อมูลส่งให้ทีม โดยให้ทีมเท่านั้นที่ถอดรหัสได้ด้วย private key ที่อยู่ใน KMS ควรใช้ key ชนิดใด?",
      "options": [
        "Symmetric KMS key โดยแจก plaintext key ที่ export ออกมาให้ partner ใช้เข้ารหัส",
        "Asymmetric KMS key (RSA) โดยแจก public key ที่ download ได้ให้ partner",
        "Asymmetric KMS key (ECC) โดยแจก public key ให้ partner เพื่อเข้ารหัสข้อมูล",
        "AWS managed key ของ S3 โดยให้ partner ใช้ผ่าน S3 SSE-KMS ของ bucket ทีม"
      ],
      "answerIndex": 1,
      "explanation": "**Asymmetric RSA key** มี public key ที่ **download ได้** ให้ partner นอก AWS เข้ารหัส ส่วน private key อยู่ใน KMS และใช้ถอดรหัส · symmetric key ไม่มี plaintext ให้ export · **ECC ใช้ได้เฉพาะ sign/verify** ไม่ใช่ encrypt/decrypt · AWS managed key ปรับ policy ไม่ได้และ partner ต้องเข้า S3 ซึ่งไม่ตรงโจทย์"
    },
    {
      "q": "บริษัทต้องการควบคุม key policy, ตั้งรอบ rotation เอง และ audit การใช้ key อย่างละเอียดใน CloudTrail สำหรับการเข้ารหัสข้อมูลใน RDS ขณะที่ **ยอมจ่ายค่า key รายเดือนได้** ควรเลือก key ประเภทใด?",
      "options": [
        "AWS managed key (aws/rds) ซึ่งปรับ key policy ได้ตามต้องการ",
        "AWS owned key ซึ่งแสดงอยู่ในบัญชีและใช้ audit ผ่าน CloudTrail ได้ละเอียด",
        "Customer managed key ที่ปรับ key policy และตั้งค่า rotation ได้เต็มที่",
        "AWS managed key ที่เปิด automatic rotation ทุก 90 วันตามนโยบายของบริษัท"
      ],
      "answerIndex": 2,
      "explanation": "**Customer managed key** ปรับ key policy ได้เต็มที่ ตั้ง automatic/on-demand rotation และ audit ละเอียด (มีค่า key ต่อเดือน) · **AWS managed key** เห็นได้แต่ปรับ policy ไม่ได้ และหมุนอัตโนมัติทุก 1 ปีแก้ไม่ได้ · AWS owned key ไม่เห็นในบัญชีคุณ · ตั้ง rotation 90 วันกับ AWS managed key ไม่ได้"
    },
    {
      "q": "ทีมในบัญชี A ต้องการแชร์ encrypted EBS snapshot ให้บัญชี B copy และใช้งานได้ ขณะนี้ snapshot เข้ารหัสด้วย key `aws/ebs` ต้องการแก้ให้แชร์ข้ามบัญชีได้ **โดยทำให้บัญชี B ใช้ key ได้ด้วย** ควรทำอย่างไร?",
      "options": [
        "คง AWS managed key `aws/ebs` ไว้ และแก้ key policy ของมันให้อนุญาตบัญชี B",
        "แก้ key policy ให้ root ของบัญชีเท่านั้นใช้ key ได้ แล้วให้ IAM policy ของ principal Allow ซ้ำ",
        "เข้ารหัสด้วย customer managed key แล้วแชร์ snapshot ให้บัญชี B โดยไม่แก้ key policy",
        "เข้ารหัสด้วย customer managed key แล้วเพิ่มบัญชี B ใน key policy ให้ใช้ key ได้"
      ],
      "answerIndex": 3,
      "explanation": "snapshot ที่จะแชร์ข้ามบัญชีต้องเข้ารหัสด้วย **customer managed key** แล้วเพิ่ม target account ใน **key policy** (และให้ principal ฝั่ง B มีสิทธิ์ใช้ key) · AWS managed key **แชร์ไม่ได้** และแก้ key policy ไม่ได้ · IAM policy ฝั่ง B อย่างเดียวไม่พอ ต้องมี key policy ฝั่งเจ้าของ key ด้วย · แชร์ snapshot โดยไม่ให้บัญชี B ใช้ key ได้ จะ copy/ใช้ไม่ได้"
    },
    {
      "q": "ผู้ดูแล key ในบัญชี A มี IAM policy อนุญาต `kms:Decrypt` แล้ว แต่ key policy ไม่มี statement ที่ให้ root ของบัญชีหรือ principal นี้ใช้ key และถูกปฏิเสธ ข้อใดอธิบายสาเหตุได้ **ถูกต้อง**?",
      "options": [
        "KMS ควบคุมด้วย key policy เป็นหลัก ถ้า key policy ไม่อนุญาต IAM policy อย่างเดียวไม่พอ",
        "KMS ประเมินเฉพาะ IAM policy ดังนั้นต้องมี explicit Allow ซ้ำใน IAM policy ของ root ด้วย",
        "KMS ต้องการ grant ทุกครั้ง ดังนั้น IAM policy จึงไม่มีผลถ้ายังไม่มี grant ให้ principal",
        "KMS ต้องมี explicit Allow ใน SCP ของ Organizations ก่อน IAM policy จึงจะมีผล"
      ],
      "answerIndex": 0,
      "explanation": "**Key policy** เป็น gatekeeper หลักของ KMS — ถ้า key policy ไม่อนุญาต จะไม่มีใครเข้าถึง key ได้ แม้ IAM policy จะ Allow (default key policy ให้ root ของ account ซึ่งทำให้ IAM policy ใช้ควบคุมได้) · KMS ไม่ได้ดูเฉพาะ IAM policy · grant เป็นอีกกลไกหนึ่ง ไม่ใช่ข้อบังคับ · SCP เป็นเพดานสิทธิ์ ไม่ได้ให้สิทธิ์ และไม่ใช่สาเหตุในโจทย์นี้"
    },
    {
      "q": "บริษัทมี AWS service ที่ต้อง encrypt/decrypt แทนผู้ใช้เป็นช่วงสั้น ๆ ทีมต้องการ **มอบสิทธิ์ใช้ key แบบชั่วคราว** ให้ service โดยไม่แก้ key policy และเพิกถอนได้ภายหลัง ควรใช้อะไร?",
      "options": [
        "แก้ key policy เพิ่ม principal ของ service แล้วลบ statement นั้นออกเมื่อใช้งานเสร็จเรียบร้อย",
        "KMS Grants ที่ delegate การใช้ key และเพิกถอนได้ด้วย RetireGrant หรือ RevokeGrant",
        "สร้าง IAM user ใหม่ให้ service แล้วหมุน access key ของ user นั้นทุกครั้งที่มีการใช้งาน key",
        "ใช้ Multi-Region Key replica ที่ให้ service ใช้ได้ชั่วคราวผ่าน key ID ซึ่งต่างจาก key หลัก"
      ],
      "answerIndex": 1,
      "explanation": "**Grants** ให้สิทธิ์แบบ temporary/programmatic ให้ principal อื่นใช้ key ได้ **โดยไม่ต้องแก้ key policy** และลบด้วย RetireGrant/RevokeGrant · การแก้ key policy ขัดโจทย์ที่ไม่ต้องแก้ · IAM user + access key เป็นวิธีที่ไม่จำเป็นและไม่ใช่กลไกของ KMS · Multi-Region Key ใช้เพื่อ replicate key ข้าม region ไม่ใช่ให้สิทธิ์ชั่วคราว"
    },
    {
      "q": "นักพัฒนาตั้ง Lambda function ให้ใช้ customer managed key กับ environment variables และต้องการ **ซ่อนค่า env var** จากผู้ใช้บางคนที่ยังจัดการ function ได้ แต่ไม่ควรเห็นค่า ควรทำอย่างไร?",
      "options": [
        "Deny `lambda:GetFunctionConfiguration` ให้ผู้ใช้กลุ่มนั้น ซึ่งยังทำให้จัดการ function ต่อได้",
        "Deny `kms:Encrypt` บน key นั้นให้ผู้ใช้กลุ่มนั้น เพื่อไม่ให้เห็นค่า env var",
        "Deny `kms:Decrypt` บน key นั้นให้ผู้ใช้กลุ่มดังกล่าว",
        "เปิด encryption helpers ให้ env var ทุกตัวเพื่อซ่อนค่าจากผู้ใช้ที่ไม่มีสิทธิ์"
      ],
      "answerIndex": 2,
      "explanation": "ผู้ใช้ที่ **ไม่มี `kms:Decrypt`** ยังจัดการ function ได้ แต่ **ดูค่า env var ไม่ได้** จึง Deny `kms:Decrypt` บน CMK ที่ใช้ · Deny GetFunctionConfiguration ทำให้จัดการ function ไม่ได้ ซึ่งขัดโจทย์ · `kms:Encrypt` เกี่ยวกับการเข้ารหัสไม่ใช่การอ่านค่า · encryption helpers เป็นการเข้ารหัสฝั่ง client ที่โค้ดต้อง decrypt เอง ไม่ได้ซ่อนค่าจากผู้ใช้"
    },
    {
      "q": "ทีมเปิด Lambda encryption helpers สำหรับ environment variable `DB_PASSWORD` เพื่อเข้ารหัสฝั่ง client ด้วย CMK แต่เมื่อ deploy แล้ว โค้ดได้ค่าเป็น ciphertext และเรียก decrypt แล้ว AccessDenied สิ่งที่ **ต้องแก้** คืออะไร?",
      "options": [
        "ให้ผู้ deploy มี `kms:Decrypt` เพราะ Lambda จะ decrypt ให้โค้ดโดยอัตโนมัติตอนเริ่มรัน",
        "เปลี่ยนไปใช้ AWS managed key `aws/lambda` เพราะ helpers ทำงานได้เฉพาะกับ key นี้",
        "ย้ายค่าไปไว้ใน env var ที่ไม่เข้ารหัส เพราะ encryption helpers ไม่รองรับ DB_PASSWORD",
        "ให้ execution role ของ function มี `kms:Decrypt` บน CMK แล้วให้โค้ด decrypt ค่าเอง"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อเปิด **encryption helpers** ค่าถูกเข้ารหัสฝั่ง client และ **โค้ดต้อง decrypt เอง** ด้วย KMS Decrypt จึงต้องให้ **execution role** มี `kms:Decrypt` · Lambda ไม่ decrypt ให้เองสำหรับ helpers · helpers ใช้ CMK ไม่ใช่ aws/lambda · ย้ายไป plaintext ลดความปลอดภัย และทางที่ AWS แนะนำคือ Secrets Manager"
    },
    {
      "q": "ทีมต้องการเก็บ database password ของ RDS ที่ต้อง **หมุนอัตโนมัติทุก 30 วัน** โดยไม่เขียน logic rotation เอง และเชื่อมกับ RDS ได้โดยตรง ควรเลือกอะไร?",
      "options": [
        "AWS Secrets Manager ที่ใช้ Lambda rotation template สำหรับ RDS ที่มีให้",
        "SSM Parameter Store SecureString แบบ Advanced tier ที่ตั้ง rotation ในตัวทุก 30 วัน",
        "SSM Parameter Store Standard tier พร้อม parameter policy ที่ตั้ง expiration ทุก 30 วัน",
        "Lambda environment variables ที่เข้ารหัสด้วย CMK และอัปเดตค่าโดยโค้ดของทีมเอง"
      ],
      "answerIndex": 0,
      "explanation": "**Secrets Manager** มี **automatic rotation** ผ่าน Lambda และ **native integration กับ RDS/Aurora** พร้อม rotation template ไม่ต้องเขียน logic เอง · Parameter Store **ไม่มี rotation ในตัว** (ต้องทำเองด้วย Lambda + EventBridge) แม้ Advanced tier มี parameter policy แค่ TTL/expiration · Standard tier ไม่มี parameter policies · env var ต้องเขียนกลไก rotation เองทั้งหมด"
    },
    {
      "q": "ทีมมี application config และ API key จำนวนมาก (หลายพันค่า) ที่ไม่ต้องหมุน และต้องการเก็บแบบเข้ารหัสด้วย KMS บางค่า โดยเน้น **ค่าใช้จ่ายต่ำที่สุด** ควรเลือกอะไร?",
      "options": [
        "Secrets Manager สำหรับทุกค่า เพราะเข้ารหัสด้วย KMS เสมอและคิดราคาถูกกว่า Parameter Store",
        "SSM Parameter Store ใช้ SecureString สำหรับค่าลับ และ String สำหรับ config ทั่วไป",
        "Lambda environment variables ทุกค่า เพราะรวมได้ไม่จำกัดขนาดและไม่มีค่าใช้จ่ายเพิ่ม",
        "Secrets Manager กับ rotation ทุก 30 วัน เพราะเป็นวิธีที่ถูกที่สุดสำหรับ API key ทั้งหมด"
      ],
      "answerIndex": 1,
      "explanation": "โจทย์เน้น **cost** และ **ไม่ต้อง rotate** → **Parameter Store** (Standard tier ฟรีที่ storage) ใช้ **SecureString** เข้ารหัสด้วย KMS สำหรับค่าลับ · Secrets Manager แพงกว่า (จ่ายต่อ secret/เดือน) และเป็นกับดักเมื่อไม่มีเรื่อง rotation · env var จำกัดรวม **4 KB** ใส่หลายพันค่าไม่ได้ · rotation ที่ไม่ต้องการไม่ใช่เหตุผลเลือก Secrets Manager"
    },
    {
      "q": "นักพัฒนาอ่าน SecureString ที่เข้ารหัสด้วย customer managed key ด้วย `aws ssm get-parameter --name /my-app/prod/db-password` แล้วได้ค่าเป็น ciphertext ต้องการได้ค่าจริง และต้องแน่ใจว่า role มีสิทธิ์ครบ ควรทำอย่างไร?",
      "options": [
        "เพิ่ม `--with-decryption` โดยไม่ต้องให้สิทธิ์ KMS เพราะ SSM decrypt ด้วยสิทธิ์ของตัวเอง",
        "เปลี่ยนเป็น `get-parameters-by-path` เพราะคืนค่า plaintext ของ SecureString โดยอัตโนมัติ",
        "เพิ่ม `--with-decryption` และให้ principal มี `kms:Decrypt` บน CMK ที่ใช้เข้ารหัสค่านั้น",
        "เปลี่ยน parameter เป็นชนิด String เพื่อให้ได้ค่าจริง โดย KMS ยังเข้ารหัสไว้ตามเดิม"
      ],
      "answerIndex": 2,
      "explanation": "SecureString ต้องส่ง **`--with-decryption`** และ caller ต้องมีสิทธิ์ **`kms:Decrypt`** บน key ที่ใช้ ไม่งั้น AccessDenied · SSM ไม่ได้ decrypt ด้วยสิทธิ์ตัวเองแทน caller · GetParametersByPath ไม่ใช่ทางลัดและก็ต้องใช้ WithDecryption เช่นกัน · ชนิด String ไม่เข้ารหัส จึงเปลี่ยนแล้วค่าไม่ปลอดภัย"
    },
    {
      "q": "ทีมต้องการดึงค่า config ทั้งหมดของแอปสภาพแวดล้อม prod จาก Parameter Store ที่จัดไว้เป็น `/my-app/prod/...` ในการเรียกครั้งเดียว และคุมสิทธิ์ด้วย IAM ตาม path ควรใช้ API ใด?",
      "options": [
        "GetParameter ทีละตัวต่อ key แล้ววนลูปในโค้ดเพื่อรวมค่าทั้งหมดเข้าด้วยกัน",
        "DescribeParameters กับ filter path เพื่อรับค่า plaintext ของทุก parameter กลับมา",
        "GetParameterHistory กับ path `/my-app/prod/` เพื่อดึงทุกค่าปัจจุบันในครั้งเดียว",
        "GetParametersByPath กับ path `/my-app/prod/` เพื่อดึงทั้ง branch"
      ],
      "answerIndex": 3,
      "explanation": "**GetParametersByPath** ดึงทั้ง branch ของ hierarchy ได้ในครั้งเดียว และ IAM กำหนด policy ตาม path ได้ · GetParameter ต้องเรียกทีละตัวซึ่งขัดโจทย์ที่ต้องการครั้งเดียว · DescribeParameters คืน metadata ไม่ใช่ค่า · GetParameterHistory คืนประวัติ version ของ parameter เดียว ไม่ใช่ค่าของทั้ง path"
    },
    {
      "q": "ทีมสร้าง CloudFormation template สำหรับ RDS และต้องการให้ master password **ไม่ปรากฏใน template** โดย password อยู่ใน Secrets Manager แล้ว และใช้ version ที่หมุนล่าสุด ควรเขียนอย่างไร?",
      "options": [
        "ใช้ dynamic reference `{{resolve:secretsmanager:...}}` ใน property ของ password",
        "ใช้ dynamic reference `{{resolve:ssm:...}}` ชี้ไปที่ secret ใน Secrets Manager",
        "ประกาศ parameter แบบ `NoEcho: true` แล้วพิมพ์ password ตอนสร้าง stack",
        "ใส่ password เป็น plaintext ใน template แล้วจำกัดสิทธิ์อ่าน S3 bucket ของ template"
      ],
      "answerIndex": 0,
      "explanation": "**dynamic reference `{{resolve:secretsmanager:...}}`** ดึงค่าตอน create/update stack โดยไม่เก็บค่าใน template และใช้ version `AWSCURRENT` (ล่าสุด) ถ้าไม่ระบุ · `{{resolve:ssm:...}}` ใช้กับ Parameter Store ไม่ใช่ Secrets Manager · `NoEcho` แค่ซ่อนการแสดงผล แต่ค่ายังต้องถูกส่งเข้ามาเองทุกครั้ง · plaintext ใน template คือสิ่งที่โจทย์ห้าม"
    },
    {
      "q": "ทีมใช้ CloudFormation เพื่อสร้าง IAM user และต้องการตั้ง LoginProfile password จาก Parameter Store SecureString ที่ version 10 โดยค่า **ไม่ถูกเก็บใน template** ควรเลือก dynamic reference แบบใด?",
      "options": [
        "`{{resolve:ssm:IAMUserPassword:10}}` เพราะใช้ได้กับ SecureString ทุก property",
        "`{{resolve:ssm-secure:IAMUserPassword:10}}` เพราะ SecureString ใช้ ssm-secure",
        "`{{resolve:secretsmanager:IAMUserPassword:10}}` เพราะ version ระบุแบบเดียวกัน",
        "`{{resolve:ssm-secure:IAMUserPassword}}` เพราะระบุ version ไม่ได้กับ ssm-secure"
      ],
      "answerIndex": 1,
      "explanation": "**`ssm-secure`** ใช้กับ Parameter Store **SecureString** (`{{resolve:ssm-secure:name:version}}`) และรองรับ property เช่น `AWS::IAM::User` LoginProfile.Password · `ssm` ใช้กับ String/StringList (plaintext) · `secretsmanager` ใช้กับ Secrets Manager ซึ่งโจทย์ไม่ได้เก็บไว้ที่นั่น · ssm-secure ระบุ version ได้ ถ้าไม่ระบุจะใช้ล่าสุดทุกครั้ง"
    },
    {
      "q": "CodeBuild project ต้องใช้ database password ระหว่าง integration test และทีมไม่ต้องการให้ค่า password ถูกเปิดเผยในหน้า project config หรือ CLI ที่ใครดูก็เห็น ควรทำอย่างไร?",
      "options": [
        "ใส่ password เป็น plaintext environment variable ใน CodeBuild project",
        "ประกาศ password ไว้ในส่วน `variables` ของ buildspec โดยตรง",
        "ใช้ buildspec `env` mapping แบบ `secrets-manager` และให้ service role มีสิทธิ์อ่าน secret",
        "เก็บ password ในไฟล์ `.env` ใน repository แล้วให้ build อ่านไฟล์นั้น"
      ],
      "answerIndex": 2,
      "explanation": "ใช้ buildspec `env` แบบ **`secrets-manager`** (หรือ `parameter-store`) และให้ **service role** มี `secretsmanager:GetSecretValue` (และ `kms:Decrypt` ถ้าจำเป็น) ค่าจะถูก mask ใน build log · plaintext env var เห็นได้ในคอนโซล/CLI เป็นกับดัก · `variables` ใน buildspec เก็บค่า plaintext · ไฟล์ใน repo ทำให้ secret อยู่ใน source control ซึ่งไม่ปลอดภัย"
    },
    {
      "q": "ทีมต้องการเข้ารหัส CloudWatch Logs ของ log group ที่สร้างไว้แล้วด้วย customer managed KMS key โดยไม่สร้าง log group ใหม่ ควรทำอย่างไร?",
      "options": [
        "ใช้ `aws logs create-log-group --kms-key-id` กับ log group เดิม",
        "เปิด KMS encryption ในหน้า Logs settings ระดับ account ให้ทุก log group",
        "ให้ Lambda execution role มีสิทธิ์ `kms:Encrypt` บน key แล้ว log จะถูกเข้ารหัส",
        "ใช้ `aws logs associate-kms-key` และอนุญาต `logs.<region>.amazonaws.com` ใน key policy"
      ],
      "answerIndex": 3,
      "explanation": "กับ **log group เดิม** ใช้ CLI/API **`associate-kms-key`** และ key policy ต้องอนุญาต service principal **`logs.<region>.amazonaws.com`** ด้วย (symmetric key เท่านั้น) · การผูกทำที่ระดับ log group ไม่ใช่ทั้ง account · `create-log-group --kms-key-id` ใช้ตอนสร้างใหม่เท่านั้น · สิทธิ์ของ Lambda ไม่ได้ทำให้ log ถูกเข้ารหัสด้วย key นี้"
    },
    {
      "q": "ทีมประมวลผลข้อมูลลับสุดยอดบน EC2 และต้องการให้ **แม้แต่ root ของ parent instance** ก็อ่านข้อมูลที่กำลังประมวลผลไม่ได้ และให้ KMS ถอดรหัสให้เฉพาะโค้ดที่ผ่าน attestation ควรเลือกอะไร?",
      "options": [
        "AWS Nitro Enclaves ที่ใช้ attestation และ condition `kms:RecipientAttestation` ใน key policy",
        "EC2 Dedicated Host ที่จำกัด host ให้ทีมใช้เพียงผู้เดียวแล้วตั้ง key policy ตาม instance ID",
        "AWS CloudHSM ที่เก็บ key ไว้ใน HSM ของทีมเอง แล้วให้ instance เรียกใช้ผ่าน PKCS#11",
        "KMS Grants ที่ให้ instance profile ใช้ key ได้เฉพาะตอนประมวลผลข้อมูลลับ"
      ],
      "answerIndex": 0,
      "explanation": "**Nitro Enclaves** แยก VM ที่ไม่มี SSH/persistent storage/network ภายนอก แม้ root ของ parent เข้าไม่ได้ และมี **cryptographic attestation** ให้ KMS key policy ตรวจด้วย `kms:RecipientAttestation:*` · Dedicated Host แยกฮาร์ดแวร์แต่ root ใน instance ยังเห็นข้อมูล · CloudHSM คุม key ไม่ได้แยกการประมวลผล · Grants ให้สิทธิ์ใช้ key ไม่ได้ซ่อนข้อมูลจาก root"
    },
    {
      "q": "องค์กรที่มีข้อกำหนด compliance เข้มต้องการ HSM แบบ **single-tenant** ที่ AWS ไม่มีสิทธิ์เข้าถึง key เลย โดยให้ AWS ดูแลฮาร์ดแวร์ HSM ใน data center ของ AWS และยังอยากใช้ KMS API ตามปกติสำหรับบริการอื่นด้วย ควรออกแบบอย่างไร?",
      "options": [
        "ใช้ customer managed key ปกติของ KMS เพราะ key material อยู่ใน HSM ของทีมอยู่แล้ว",
        "ใช้ CloudHSM เป็น backing ของ KMS Custom Key Store เพื่อเก็บ key material ใน HSM ของตนเอง",
        "ใช้ AWS managed key (`aws/...`) ซึ่งเป็น single-tenant และ AWS เข้าถึง key ไม่ได้",
        "ใช้ KMS External Key Store (XKS) กับ HSM ใน data center ของบริษัทเอง"
      ],
      "answerIndex": 1,
      "explanation": "**CloudHSM** เป็น dedicated single-tenant HSM ที่ทีมคุม key เอง และเชื่อมกับ KMS ผ่าน **Custom Key Store** ได้ ทำให้ใช้ KMS API เดิมแต่ key material อยู่ใน HSM ของเรา · customer managed key ปกติ key material ไม่ได้อยู่ใน HSM ของทีม · AWS managed key ทีมไม่ได้ควบคุม · XKS ใช้ HSM นอก AWS ซึ่งทีมต้องดูแลฮาร์ดแวร์เอง ขัดโจทย์"
    },
    {
      "q": "ทีมสร้าง HTTPS endpoint สาธารณะที่เบราว์เซอร์ทั่วไปเชื่อถือ ให้ลูกค้า และต้องการป้องกันข้อมูลระหว่างทางจาก man-in-the-middle พร้อมให้ certificate ต่ออายุอัตโนมัติ **โดยไม่จัดการ key เอง** ควรเลือกบริการใดสำหรับ certificate?",
      "options": [
        "AWS KMS สำหรับออก TLS certificate ซึ่งใช้เข้ารหัส in-flight ได้โดยตรง",
        "AWS Secrets Manager เพื่อเก็บ certificate พร้อม rotation ให้ลูกค้าที่เชื่อมต่อ",
        "AWS Certificate Manager (ACM) สำหรับ TLS certificate ที่ใช้เข้ารหัส in-flight",
        "AWS Private CA สำหรับออก certificate ให้ endpoint"
      ],
      "answerIndex": 2,
      "explanation": "**ACM** = certificate สำหรับ **in-flight (TLS)** และต่ออายุอัตโนมัติได้ · **KMS** คือ key สำหรับ at-rest (server-side) ไม่ได้ออก TLS certificate · Secrets Manager เก็บ secret ไม่ใช่ CA ที่ออก certificate · AWS Private CA ออก certificate ภายในองค์กรซึ่งเบราว์เซอร์สาธารณะไม่เชื่อถือ และมีค่าใช้จ่ายเพิ่ม"
    }
  ],
  "examQuestions": [
    {
      "q": "A media company must encrypt 1 GB video files on the application side before uploading them to S3, using a symmetric KMS key that never leaves KMS. The team tried calling `aws kms encrypt` with the whole file and the request failed. They need an approach that is **correct according to KMS principles** and still uses the same key as the protecting key. What should they do?",
      "options": [
        "Split the file into pieces of no more than 4 KB, call KMS `Encrypt` on each piece with the same key, and concatenate the ciphertext.",
        "Call `Encrypt` with an asymmetric RSA KMS key, because RSA keys support much larger plaintext than symmetric keys.",
        "Call `GenerateDataKeyWithoutPlaintext` and use the encrypted data key it returns to encrypt the file locally.",
        "Call `GenerateDataKey`, use the plaintext data key to encrypt the file locally, delete the plaintext key, and store the encrypted data key alongside the ciphertext."
      ],
      "answerIndex": 3,
      "explanation": "Envelope encryption: `GenerateDataKey` returns a plaintext data key to encrypt the large file locally and an encrypted data key stored with the file, so the original KMS key protects the data key · Splitting into 4 KB pieces is theoretically possible but means millions of KMS calls that are slow, expensive, and prone to throttling, which is not the correct approach · RSA keys support even smaller plaintext (depending on key size), not larger · `GenerateDataKeyWithoutPlaintext` does not return a plaintext key, so it cannot be used to encrypt the file now"
    },
    {
      "q": "A team encrypted large data files with envelope encryption and stored only the ciphertext and the encrypted data key in S3, while the plaintext data key was deleted at encryption time. They now need to decrypt a file on another worker machine that already has permission to use that KMS key. Which step is **correct**?",
      "options": [
        "Call KMS `Decrypt` with the encrypted data key to obtain the plaintext data key, then decrypt the file locally.",
        "Send the ciphertext of the entire file to KMS `Decrypt` in a single API call and receive the plaintext back.",
        "Call `GenerateDataKey` again with the same key and use the new plaintext data key to decrypt the original file.",
        "Call `ReEncrypt` on the file's ciphertext to switch to a new data key, then decrypt with that key."
      ],
      "answerIndex": 0,
      "explanation": "Decrypt the encrypted data key with `Decrypt` (KMS knows from metadata which KMS key was used), then use the plaintext data key to decrypt the file on the client side · Sending the whole file exceeds the API's 4 KB limit, and the file was not encrypted directly with the KMS key · A new `GenerateDataKey` returns a new key that does not match the key that encrypted the original file · `ReEncrypt` works on ciphertext that KMS produced (small), not on file ciphertext encrypted with a data key"
    },
    {
      "q": "An IoT team's application uses the AWS Encryption SDK to encrypt hundreds of thousands of small messages per minute, and every message requests a new data key from KMS, causing a `ThrottlingException` under high load and high KMS request costs. The team wants to **reduce the number of KMS API calls**, accepting slightly reduced security, without changing the key it uses. What should it do?",
      "options": [
        "Switch to calling `GenerateDataKeyWithoutPlaintext` every time and store the encrypted data keys for later use so that Decrypt calls are not needed.",
        "Enable Data Key Caching in the Encryption SDK with a caching CMM to reuse data keys within the configured age and usage limits.",
        "Create several more symmetric KMS keys and spread requests across the keys, because the quota is counted separately per key.",
        "Switch to an AWS managed key for the service so that requests do not count toward the customer managed key quota."
      ],
      "answerIndex": 1,
      "explanation": "Data Key Caching reuses data keys across multiple messages, reducing `GenerateDataKey` calls to KMS in exchange for the risk that one key encrypts more data · `GenerateDataKeyWithoutPlaintext` still calls KMS every time and does not provide a plaintext key for encryption · The KMS request quota is shared per Region per account (for symmetric operations) and is not counted separately per key · Using an AWS managed key counts requests against the same quota"
    },
    {
      "q": "A company's media platform stores hundreds of millions of objects in a single S3 bucket with SSE-KMS enabled using a customer managed key. The team finds very high KMS request costs and intermittent throttling when batch jobs read large numbers of files. The team wants to **reduce KMS calls** without changing client-side code and while keeping the same KMS key. What should it do?",
      "options": [
        "Change the bucket's default encryption to SSE-S3 and keep the original KMS key for objects uploaded earlier.",
        "Switch to client-side encryption with the AWS Encryption SDK and enable Data Key Caching in every client that accesses the bucket.",
        "Enable an S3 Bucket Key at the bucket level so that S3 uses a short-lived bucket-level key to generate per-object data keys.",
        "Add a key policy that lets `s3.amazonaws.com` use the key directly and create a KMS grant for S3 to reduce policy evaluation on every request."
      ],
      "answerIndex": 2,
      "explanation": "An S3 Bucket Key lets S3 request a bucket-level key from KMS and generate per-object data keys itself, greatly reducing KMS calls without any client changes · SSE-S3 abandons KMS, which drops the requirement to keep the original key and to audit through KMS · Client-side encryption requires changing the code of every client, which conflicts with the requirement · Grants and key policies define permissions and do not reduce the number of requests to KMS"
    },
    {
      "q": "A data team enabled S3 Bucket Key on a bucket that uses SSE-KMS and already holds more than 50 million existing objects. A week later they find that KMS request costs for reading old objects have barely dropped, while newly uploaded objects have dropped significantly. The team wants the existing objects to benefit from the Bucket Key too. What should it do?",
      "options": [
        "Create an S3 Lifecycle rule that transitions the existing objects to a new storage class so that S3 automatically applies the Bucket Key to them.",
        "Turn the Bucket Key off and on again at the bucket level so that S3 scans and adjusts the existing objects to use the bucket-level key.",
        "Change the KMS key policy to add an encryption context set to the bucket ARN for all existing objects.",
        "Use `CopyObject` (for example, an S3 Batch Operations Copy) to copy the existing objects over themselves so that they are re-encrypted under the Bucket Key setting."
      ],
      "answerIndex": 3,
      "explanation": "A Bucket Key applies to objects encrypted after it is enabled, so existing objects must be rewritten, for example by `CopyObject` over themselves (done at scale with S3 Batch Operations), before they use the Bucket Key · A lifecycle transition changes the storage class and does not re-encrypt · Toggling it off and on does not retroactively modify existing objects · An encryption context is data that accompanies encryption and does not convert existing objects to use a Bucket Key"
    },
    {
      "q": "A security team suspects that a customer managed KMS key is being used abnormally by an unknown principal and wants to **stop the key from being used immediately**. It is still unsure whether any objects or snapshots must still be decrypted with this key, and it wants to be **able to turn the key back on**, avoiding the key deletion process entirely (such as Pending deletion), if checks show that it is needed. What should it do?",
      "options": [
        "Disable the key, which takes effect immediately and can be re-enabled later.",
        "Schedule key deletion with the minimum 7-day waiting period, then cancel the deletion if the key is found to be still needed during that window.",
        "Delete the key immediately through the console and restore it from the backup that KMS keeps for 30 days after deletion.",
        "Enable on-demand rotation of the key so that the existing key material is retired and the unknown principal can no longer use the key."
      ],
      "answerIndex": 0,
      "explanation": "Disabling makes the key unusable for encryption and decryption immediately and can be reversed with enable, which matches the need to stop it at once but recover it · Scheduling deletion has a 7-30 day waiting period during which the key is in Pending deletion and also unusable, and when the deletion is canceled the key returns to the Disabled state and must be enabled again; this option is aimed at deletion, not a temporary stop · KMS cannot delete a key immediately and has no backup to restore from · Rotation does not retire the existing key material; KMS keeps it to decrypt existing ciphertext"
    },
    {
      "q": "A company has several applications that call a customer managed symmetric key whose key material KMS generates itself, referencing it by a key ID and ARN embedded in code and configuration. The compliance team wants to enable automatic rotation and requires that **no application be modified** after rotation is enabled. What happens?",
      "options": [
        "The key gets a new ARN each rotation cycle, so applications must be updated afterward to point to the latest ARN every time.",
        "The key ID and ARN stay the same, and KMS retains the old backing keys to decrypt existing ciphertext.",
        "KMS automatically re-encrypts all existing ciphertext under the new key material and then deletes the old backing keys.",
        "A new alias must be created pointing to the rotated key each time, and the applications must switch to referencing that alias instead."
      ],
      "answerIndex": 1,
      "explanation": "Automatic rotation adds new key material under the same key ID/ARN, and KMS keeps the old key material to decrypt existing ciphertext, so no application changes are needed · The ARN does not change with automatic rotation · KMS does not re-encrypt existing data or remove old backing keys that are still needed for decryption · A new alias is unnecessary because the existing key ID/ARN still works"
    },
    {
      "q": "A bank's compliance team imported its own key material (imported key material) into a symmetric KMS key to control the key's origin, and its policy requires keys to be rotated periodically. The team knows that automatic rotation cannot be enabled for this type of key and must **choose the correct way to rotate the key** while still using the same key ID. What should it do?",
      "options": [
        "Enable automatic rotation with a custom 90-day period, which supports keys that use imported key material.",
        "Invoke on-demand rotation without importing anything additional so that KMS generates new key material within the existing key itself.",
        "Import a new set of key material (`ImportKeyMaterial`) and invoke on-demand rotation to keep the same key ID.",
        "Delete the existing key material with `DeleteImportedKeyMaterial` and re-import the same material so that it counts as a rotation."
      ],
      "answerIndex": 2,
      "explanation": "Imported key material cannot use automatic rotation; you must import new key material and use on-demand rotation (same key ID), while manual rotation (creating a new key and switching an alias) is also possible but changes the key ID · Automatic rotation, including a custom period, is not supported for this key type · KMS cannot generate new key material for an imported key because the material comes from outside · Deleting and re-importing the same material means the same material, not a rotation"
    },
    {
      "q": "A company encrypts customer data on the application side with the AWS Encryption SDK and stores the ciphertext in 2 Regions for DR. Ciphertext encrypted in one Region must be **decryptable in the other Region without making cross-Region API calls**. The team wants to reduce latency and avoid re-encrypting on failover. What should it use?",
      "options": [
        "Create a customer managed key in the primary Region and have the other Region call KMS across Regions to use the original key.",
        "Create separate keys in each Region and give them the same alias name so that the application selects the key by Region automatically.",
        "Use the service's AWS managed key in each Region, which AWS makes identical in key material across Regions.",
        "A KMS Multi-Region key, which has the same key ID (prefix `mrk-`) and the same key material in every replica."
      ],
      "answerIndex": 3,
      "explanation": "A Multi-Region key is a set of keys with the same key ID and key material in the primary and replicas, so ciphertext can be decrypted in the other Region without cross-Region calls · Cross-Region calls work but violate the requirement and add latency and dependency · Separate keys in different Regions with the same alias have different key material and cannot decrypt each other's ciphertext · AWS managed keys are separate per Region with different key material and are not multi-Region keys"
    },
    {
      "q": "An integration team must receive confidential data files from an external partner who uses on-premises systems and **cannot call the KMS API**. The partner must encrypt the files they send so that only the team can decrypt them, using a private key that never leaves KMS. Which type of key should it use?",
      "options": [
        "An asymmetric KMS key (RSA) for encrypt/decrypt, distributing the downloaded public key to the partner.",
        "A symmetric KMS key, exporting the key material wrapped with a wrapping key for the partner to use to encrypt files.",
        "An asymmetric KMS key (ECC), distributing the public key to the partner to encrypt data sent back.",
        "A symmetric KMS key with a grant for the partner's IAM role to call `Encrypt` through an exposed KMS endpoint."
      ],
      "answerIndex": 0,
      "explanation": "Asymmetric RSA key: the public key can be downloaded and distributed so the partner encrypts outside AWS, while the private key stays in KMS and decrypts with `Decrypt` · A symmetric key's key material cannot be exported · ECC keys are used for sign/verify (and key agreement), not for encrypting/decrypting data · Granting the partner access to call KMS conflicts with the requirement that the partner cannot call KMS APIs"
    },
    {
      "q": "A company must encrypt the RDS database of its payment system and wants to control the key policy itself, set its own rotation schedule, and audit key usage in detail in CloudTrail for auditors. The team accepts the monthly key charge because compliance matters more than cost. Which type of key should it choose?",
      "options": [
        "An AWS managed key (`aws/rds`), whose key policy can be adjusted and whose rotation can be set to less than 1 year.",
        "A customer managed key, with fully adjustable key policy and rotation settings.",
        "An AWS owned key, which is visible in the account and has detailed CloudTrail events of key usage to review.",
        "An AWS managed key (`aws/rds`) with on-demand rotation enabled every 90 days according to company policy."
      ],
      "answerIndex": 1,
      "explanation": "A customer managed key gives full control of key policy, rotation (including a custom period), and CloudTrail auditing, in exchange for the monthly key charge · An AWS managed key's key policy cannot be edited and it rotates on a fixed 1-year schedule · An AWS owned key does not appear in the account and has no CloudTrail for auditing · On-demand rotation is not supported for AWS managed keys"
    },
    {
      "q": "The infrastructure team in account A must share an encrypted EBS snapshot with account B, which will copy it to create a volume. The snapshot is currently encrypted with the AWS managed key `aws/ebs`, and account B cannot copy it. The team must fix this so it can be shared across accounts, **making sure account B can also use the key**. What should it do?",
      "options": [
        "Keep the AWS managed key `aws/ebs` and edit its key policy to add account B as a principal.",
        "Edit the customer managed key's key policy so that only the root of account A can use the key, and let account B use it through its own IAM policy.",
        "Encrypt with a customer managed key and add account B to the key policy so it can use the key (and share the snapshot).",
        "Create an unencrypted snapshot and share it with account B so that B re-encrypts it with its own key."
      ],
      "answerIndex": 2,
      "explanation": "An AWS managed key cannot be shared across accounts and its key policy cannot be edited, so a customer managed key must be used with account B allowed in the key policy · The policy of `aws/ebs` cannot be edited · If the key policy grants only account A's root, account B's own IAM policy is not enough, because KMS requires the key policy to allow access · Making a new unencrypted snapshot violates the encryption requirement and is not a fix for key access"
    },
    {
      "q": "A data team administrator has an IAM policy that allows `kms:Decrypt` on a KMS key, but calling Decrypt returns AccessDenied. Investigation shows that the key's key policy was edited so that it has no statement that lets the account's root or this principal use the key, and there is no explicit Deny. Which option explains the cause **correctly**?",
      "options": [
        "KMS evaluates only IAM policies, so the Allow must also be added to the root user's IAM policy.",
        "KMS requires a grant every time for principals that are not root, so an IAM policy has no effect until a grant exists.",
        "KMS denies the request because the key policy lacks the `aws:SourceVpce` condition, which is required when calling from the same account.",
        "KMS uses the key policy as the primary control, so if the key policy does not allow the account's root or this principal, an IAM policy alone is not enough."
      ],
      "answerIndex": 3,
      "explanation": "The key policy is the gatekeeper of a KMS key; if no statement enables the account's root (or the principal), IAM policies are not considered · KMS does not use IAM policies alone · A grant is an alternative way to delegate permissions, not a requirement · `aws:SourceVpce` is not a mandatory KMS condition"
    },
    {
      "q": "A company has an internal service that needs an AWS service to encrypt and decrypt data on behalf of users for a short time during a workflow. The team wants to **grant permission to use the key temporarily** to the service without modifying the key policy that the security team controls, and it must be possible to revoke the permission immediately when the work is finished. What should it use?",
      "options": [
        "KMS Grants, which delegate use of the key to a principal and can be revoked with `RetireGrant` or `RevokeGrant`.",
        "Add a statement for the service principal to the key policy and remove it when the work is done.",
        "Create a new IAM role for the service with a `kms:*` policy on the key, and delete the role when the work is done.",
        "Set up a Multi-Region replica key for that service so that it can use the key temporarily without affecting the primary key."
      ],
      "answerIndex": 0,
      "explanation": "KMS Grants provide programmatic, temporary permissions without changing the key policy and can be revoked with RetireGrant/RevokeGrant · Editing the key policy violates the requirement not to modify it and changes a policy that the security team controls · Creating a role with `kms:*` grants more than necessary and adds maintenance work · A replica key does not provide temporary permissions; it is just a copy of the key in another Region"
    },
    {
      "q": "A payment team's Lambda function uses a customer managed KMS key to encrypt environment variables that hold sensitive configuration values. The team wants to **hide the env var values** from a group of administrators who must still be able to update the function's code and other configuration, but who should not see the env var values in the console or CLI. What should it do?",
      "options": [
        "Deny `lambda:GetFunctionConfiguration` for that group so that they can still call `UpdateFunctionCode` as before.",
        "Deny `kms:Decrypt` on that key for that group of administrators.",
        "Deny `kms:Encrypt` on that key for that group so that they cannot change or read the env var values.",
        "Enable encryption helpers for every env var so that values are encrypted on the client side from the time the administrators set them."
      ],
      "answerIndex": 1,
      "explanation": "Env var values are encrypted with a KMS key, and the console/CLI need `kms:Decrypt` to display them, so denying Decrypt hides the values while the rest of the function can still be managed · Denying `GetFunctionConfiguration` prevents administrators from seeing any configuration and disrupts the management tasks they need to perform · Denying Encrypt does not affect reading values · Encryption helpers do not hide values from people who have Decrypt permission"
    },
    {
      "q": "A team enabled Lambda encryption helpers (in transit) for the env var `DB_PASSWORD`, so the value is encrypted on the client side with a customer managed key, and deployed. The function code receives `DB_PASSWORD` as ciphertext, and when the code calls `kms:Decrypt` it gets AccessDenied. What **must be fixed**?",
      "options": [
        "Give the person who deploys the function `kms:Decrypt`, because the Lambda runtime automatically decrypts the value for the code at startup.",
        "Change the key to the AWS managed key `aws/lambda`, because encryption helpers work only with that key.",
        "Give the function's execution role `kms:Decrypt` on that key and have the code call Decrypt on the env var value itself.",
        "Add `kms:Decrypt` to the function's resource policy for `lambda.amazonaws.com` instead of changing the execution role."
      ],
      "answerIndex": 2,
      "explanation": "With encryption helpers the value is encrypted on the client side before deployment and the code must decrypt it itself, so the execution role needs `kms:Decrypt` on the key · Lambda does not decrypt this value automatically, and the deployer's permissions are irrelevant at runtime · Helpers work with customer managed keys and are not limited to `aws/lambda` · A function's resource policy defines who can invoke the function, not the permissions the function uses to call KMS"
    },
    {
      "q": "A team must store the master password of an RDS MySQL database used by multiple Lambda functions and must **rotate it automatically every 30 days** without writing its own rotation logic. The rotation must integrate directly with RDS to update the password in the database as well. What should it choose?",
      "options": [
        "SSM Parameter Store SecureString in the Advanced tier with a built-in rotation schedule set to every 30 days.",
        "SSM Parameter Store with an Expiration parameter policy and an EventBridge rule that triggers the team's own Lambda to rotate the value.",
        "Lambda environment variables encrypted with a CMK and an EventBridge Scheduler that calls a function every 30 days to update the value.",
        "AWS Secrets Manager with automatic rotation configured using the Lambda rotation template for RDS that AWS provides."
      ],
      "answerIndex": 3,
      "explanation": "Secrets Manager has automatic rotation through Lambda and a template for RDS that updates both the secret and the database, so no custom logic is needed · Parameter Store Advanced tier has no built-in rotation · An Expiration parameter policy deletes the parameter when the time elapses, while ExpirationNotification only sends a notification, so neither rotates the value and custom logic is still needed, which violates the requirement · Env vars plus a scheduler require writing and maintaining all the logic yourself"
    },
    {
      "q": "A team has thousands of application config values and API keys shared across multiple services. These values do not need automatic rotation, some must be encrypted with KMS and others are plain config. The team wants to store them in an organized hierarchy and pick the **lowest-cost service**. What should it choose?",
      "options": [
        "SSM Parameter Store, using SecureString for secrets and String for general config.",
        "AWS Secrets Manager for every value, because it always encrypts with KMS and has a rotation service ready for every secret.",
        "Lambda environment variables on each function, to avoid extra API calls and because they can be encrypted with KMS natively.",
        "AWS AppConfig, storing config as profiles with feature flags and deployment strategies for every value."
      ],
      "answerIndex": 0,
      "explanation": "Parameter Store has low cost (the Standard tier is free), supports String and SecureString (KMS), and organizes a hierarchy with paths, so it suits large amounts of config/secrets that do not need rotation · Secrets Manager charges per secret, so it is much more expensive with thousands of values, and rotation would go unused · Env vars are tied to each function, so managing thousands of values across services is hard and they are not shared · AppConfig is designed for controlled config deployment and is not a low-cost secret store"
    },
    {
      "q": "A backend team developer runs `aws ssm get-parameter --name /my-app/prod/db-password` to retrieve a SecureString value and gets unreadable ciphertext. The parameter is encrypted with a customer managed KMS key, and the role in use already has `ssm:GetParameter` permission. He wants to **get the actual password as plaintext**. What should he do?",
      "options": [
        "Add `--with-decryption` without granting any KMS permission, because SSM decrypts using the service's own permissions.",
        "Add `--with-decryption` and give the principal `kms:Decrypt` on the KMS key that encrypts the parameter.",
        "Switch to `aws ssm get-parameters-by-path`, which returns the plaintext of SecureString values automatically.",
        "Give the role `ssm:GetParameterHistory` and `kms:Encrypt` on the key so that it gets the latest value as plaintext."
      ],
      "answerIndex": 1,
      "explanation": "A SecureString returns ciphertext unless `--with-decryption` is used, and when it is used the caller needs `kms:Decrypt` on the key · SSM does not decrypt with its own permissions on behalf of the caller · `get-parameters-by-path` also requires `--with-decryption` · GetParameterHistory does not return decrypted values without the flag, and Encrypt does not help with decryption"
    },
    {
      "q": "A platform team's application stores all production config in SSM Parameter Store under the path `/my-app/prod/` (dozens of String and SecureString values). The team wants to retrieve the whole set at startup with the fewest calls, and to control access with IAM tied to the same path. Which API should it use?",
      "options": [
        "`GetParameters`, passing a list of parameter names hardcoded in the code every time it starts.",
        "`DescribeParameters` with a path filter to receive the values of all parameters in one call.",
        "`GetParametersByPath` with the path `/my-app/prod/`, using Recursive and WithDecryption.",
        "`GetParameterHistory` with the path `/my-app/prod/` to fetch the current values of every parameter under that path."
      ],
      "answerIndex": 2,
      "explanation": "`GetParametersByPath` retrieves an entire hierarchy with pagination (up to 10 items per page) and IAM can control access by path, unlike `GetParameters`, which requires naming each parameter and accepts up to 10 names per call, so adding new config requires a code change · `DescribeParameters` returns metadata, not values · `GetParameterHistory` works on a single parameter and returns history, not the values of an entire path"
    },
    {
      "q": "A DevOps team uses CloudFormation to create an RDS MySQL instance and wants the master password to **not appear in the template** or in the stack parameters. The password is already stored and rotated in AWS Secrets Manager, and the team wants the stack to retrieve the current version on create/update. How should it write this?",
      "options": [
        "Use the dynamic reference `{{resolve:ssm:...}}` pointing at the secret's name in Secrets Manager.",
        "Declare a parameter with `NoEcho: true` and have the deployer type the password when creating and updating the stack.",
        "Use `Fn::ImportValue` to import a value that another stack exports, in which the password is stored as an output of that stack.",
        "Use the dynamic reference `{{resolve:secretsmanager:...}}` in the master password property."
      ],
      "answerIndex": 3,
      "explanation": "The dynamic reference `{{resolve:secretsmanager:...}}` makes CloudFormation retrieve the secret value at deploy time without storing it in the template · `{{resolve:ssm:...}}` is for Parameter Store, not Secrets Manager · `NoEcho` only masks the value in displays, requires a person to type it, and is not linked to a secret that rotates · An output that exports the password exposes the secret in the stack, and a cross-stack reference is not a way to store secrets"
    },
    {
      "q": "A team uses CloudFormation to create an IAM user for a legacy system and must set the `LoginProfile` password from a SecureString value in Parameter Store named `IAMUserPassword`, pinning **version 10** and keeping the value out of the template. Which form of dynamic reference should it choose?",
      "options": [
        "`{{resolve:ssm-secure:IAMUserPassword:10}}`, because a SecureString requires ssm-secure and a version can be specified.",
        "`{{resolve:ssm:IAMUserPassword:10}}`, because `ssm` works with every parameter type including SecureString.",
        "`{{resolve:secretsmanager:IAMUserPassword:10}}`, because Secrets Manager specifies versions with a number in the same way.",
        "`{{resolve:ssm-secure:IAMUserPassword}}`, because `ssm-secure` does not support specifying a version."
      ],
      "answerIndex": 0,
      "explanation": "A SecureString requires `ssm-secure` and a version number can be appended · `ssm` is for String and StringList and does not decrypt SecureString · `secretsmanager` is for secrets in Secrets Manager, which is not where this value is stored, and its versions use stage/ID rather than a number like this · `ssm-secure` supports versions, so it does not need to be omitted"
    },
    {
      "q": "A QA team's CodeBuild project needs a database password during integration tests, and the password is stored in AWS Secrets Manager. The team wants the value to **not be exposed** on the project configuration page or in the output of the CLI `batch-get-projects`, which anyone with permission to read the project can see, and wants the build service role to read the value itself **without writing a script to fetch it**. How should it be configured?",
      "options": [
        "Define a plaintext project environment variable and enter the password in the value field.",
        "Use the `secrets-manager` section of the buildspec `env` to map the secret to an env var, and give the service role permission to read the secret.",
        "Define the value in `env.variables` of the buildspec committed in the repository so that the build reads it as an environment variable.",
        "Store the password in an S3 bucket encrypted with SSE-KMS and have the build download the file when the build phase starts."
      ],
      "answerIndex": 1,
      "explanation": "`env.secrets-manager` (or `parameter-store`) in the buildspec retrieves the value from Secrets Manager at build time without storing it in the configuration, using a service role with permission to read the secret · A plaintext env var is visible in the project config/CLI · `env.variables` is plaintext and lives in source control · Storing a file in S3 requires writing a download script and managing it yourself, which violates the requirement, and it is not the standard CodeBuild mechanism for secrets"
    },
    {
      "q": "A security team wants to encrypt the CloudWatch Logs of an existing log group with a customer managed KMS key to meet compliance, but finds there is no option in the console to change the key on the existing log group. The team uses this log group with several Lambda functions that continually send logs. What should it do?",
      "options": [
        "Use `aws logs create-log-group --kms-key-id` with the existing log group's name to overwrite the encryption setting.",
        "Enable KMS encryption on the account-level settings page so that every log group is automatically encrypted with that key.",
        "Use `aws logs associate-kms-key` on the existing log group and allow `logs.<region>.amazonaws.com` in the key policy.",
        "Give the Lambda execution role `kms:GenerateDataKey` on the key, and the function's logs will be encrypted immediately."
      ],
      "answerIndex": 2,
      "explanation": "KMS encryption is associated at the log group level, and an existing log group can use `associate-kms-key`, with the key policy allowing the CloudWatch Logs service principal for that Region · `create-log-group` with an existing name fails because the group already exists · There is no account-level setting that applies to every log group · The Lambda execution role's permissions do not determine encryption, because the CloudWatch Logs service is the one that uses the key"
    },
    {
      "q": "A team processes confidential customer data on EC2 and wants **even the root user of the parent instance** to be unable to read the data being processed. It also wants KMS to decrypt data only for code that passes attestation as an authorized image. What should it choose?",
      "options": [
        "An EC2 Dedicated Host that restricts the physical host to the team alone, with a key policy condition based on the instance ID.",
        "AWS CloudHSM that stores the key in the team's HSM, with the instance using it through PKCS#11 to protect the key from root.",
        "KMS grants that let the instance profile use the key only during processing and revoke it immediately when the job finishes.",
        "AWS Nitro Enclaves, using cryptographic attestation and the `kms:RecipientAttestation:ImageSha384` condition in the key policy."
      ],
      "answerIndex": 3,
      "explanation": "Nitro Enclaves are isolated VMs with no network or persistent storage that even the parent's root cannot access, and KMS verifies attestation through the condition key `kms:RecipientAttestation:ImageSha384` (or `PCR<n>`) · A Dedicated Host isolates hardware, but the instance's root can still read the application's memory · CloudHSM protects keys but does not protect data being processed in the instance from root · Grants limit the time a key can be used but do not isolate processing or attest code"
    },
    {
      "q": "A financial organization with strict compliance requirements needs a **single-tenant** HSM to which AWS has no access to the key material at all, while still allowing other AWS services such as S3 and EBS to keep using the KMS API as usual to encrypt with keys stored in that HSM. How should it be designed?",
      "options": [
        "Use CloudHSM as the backing for a KMS custom key store, keeping key material in the organization's own HSM.",
        "Use a standard KMS customer managed key, because its key material is already stored in a single-tenant HSM in the customer's account.",
        "Use AWS managed keys (`aws/s3`, `aws/ebs`), which AWS creates in a dedicated HSM for the account and to which AWS has no access to the key.",
        "Use CloudHSM on its own only, with S3 and EBS using client-side encryption through PKCS#11 instead of KMS."
      ],
      "answerIndex": 0,
      "explanation": "A KMS custom key store backed by CloudHSM keeps key material in the customer's single-tenant HSM while still being called through the KMS API so AWS services can use it · A standard KMS key is stored in a multi-tenant HSM that AWS operates · AWS managed keys are managed by AWS and are not single-tenant for the customer · Using CloudHSM alone means AWS services cannot use server-side encryption with that key"
    },
    {
      "q": "A team is building an HTTPS endpoint for customers to call an API through an Application Load Balancer. It wants to protect data in transit from man-in-the-middle attacks and have the certificate renew automatically, **without managing private keys itself**, and has no internal PKI team. Which service should it choose for the certificate?",
      "options": [
        "AWS KMS to create an asymmetric key pair and use the public key to issue a certificate for the ALB to use in its HTTPS listener.",
        "AWS Certificate Manager (ACM) for a public TLS certificate bound to the ALB listener, which renews automatically.",
        "AWS Secrets Manager to store the certificate and private key with rotation, and then import it into the ALB manually.",
        "AWS CloudHSM to hold the certificate's private key, with the ALB offloading the TLS handshake to the team's HSM."
      ],
      "answerIndex": 1,
      "explanation": "ACM issues and automatically renews TLS certificates and binds them to an ALB/CloudFront without private key management · KMS does not issue TLS certificates (it is not a CA) and does not make an ALB use a key in the TLS handshake · Secrets Manager can store a certificate but does not issue or renew it, and it must be imported manually · CloudHSM requires managing an HSM/PKI yourself, which violates the requirement"
    }
  ]
};

export default topic;
