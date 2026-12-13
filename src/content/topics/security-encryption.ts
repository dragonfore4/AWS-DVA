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
          "text": "ก่อนเข้าเรื่อง **KMS** ต้องเข้าใจสองโหมดของการเข้ารหัสก่อน คือ **Encryption in flight (in transit)** กับ **Encryption at rest** เพราะข้อสอบ DVA-C02 มักถามว่าจะป้องกันข้อมูลในสถานการณ์ไหนด้วยวิธีใด"
        },
        {
          "type": "subCard",
          "title": "Encryption in flight (TLS/SSL)",
          "desc": "เข้ารหัสข้อมูลขณะเดินทางบนเครือข่าย ใช้ **TLS certificate** (มักออกโดย **ACM**) ป้องกัน MITM attack ตัวอย่างคือ HTTPS endpoint ข้อมูลถูกเข้ารหัสก่อนส่ง และถอดรหัสหลังรับ"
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
          "text": "**AWS KMS (Key Management Service)** คือบริการจัดการ encryption key แบบ centralized โดย AWS ดูแลความปลอดภัยและ availability ให้ จุดสำคัญคือ **KMS keys (เดิมเรียก CMK) ไม่เคยถูก export ออกจาก KMS** ทุกการเข้ารหัสต้องเรียก API ของ KMS และทุก request ถูก log ใน **CloudTrail** ทำให้ audit ได้"
        },
        {
          "type": "heading",
          "text": "Symmetric vs Asymmetric keys"
        },
        {
          "type": "subCard",
          "title": "Symmetric KMS keys (AES-256)",
          "desc": "ใช้ key เดียวกันทั้ง encrypt และ decrypt เป็น default ของบริการ AWS ส่วนใหญ่ คุณ **ไม่มีทางเข้าถึงตัว key แบบ plaintext** ต้องเรียกผ่าน KMS API เท่านั้น (Encrypt, Decrypt, GenerateDataKey)"
        },
        {
          "type": "subCard",
          "title": "Asymmetric KMS keys (RSA / ECC)",
          "desc": "เป็นคู่ **public key (encrypt/verify) + private key (decrypt/sign)** ใช้สำหรับ encrypt/decrypt หรือ sign/verify **public key download ได้** เหมาะกับกรณีที่ผู้ใช้ภายนอกอยู่นอก AWS และเรียก KMS API ไม่ได้ ส่วน private key ยังอยู่ใน KMS"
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
          "type": "bulletList",
          "items": [
            "**AWS Managed Keys**: หมุนอัตโนมัติทุก **1 ปี** (เปิดอยู่แล้ว แก้ไม่ได้)",
            "**Customer Managed Keys**: เปิด automatic rotation ได้เอง default **ทุก 1 ปี** และตั้ง custom period ได้ (90–2560 วัน) รวมทั้งหมุนแบบ **on-demand** ได้",
            "**Imported key material**: เปิด automatic rotation ไม่ได้ แต่ symmetric key หมุนได้ด้วย **on-demand rotation** (นำเข้า key material ชุดใหม่แล้วเรียก `RotateKeyOnDemand`, key ID เดิม) หรือหมุนแบบ manual (สร้าง key ใหม่ + เปลี่ยน alias) · **Asymmetric keys**: หมุนได้แบบ manual เท่านั้น",
            "ตอนหมุน key, **key ID และ ARN เดิมไม่เปลี่ยน** KMS เก็บ backing key เก่าไว้ถอด ciphertext เดิมได้"
          ]
        },
        {
          "type": "heading",
          "text": "Multi-Region Keys"
        },
        {
          "type": "paragraph",
          "text": "**Multi-Region Keys** คือชุด key ที่มี **key ID เดียวกัน (มี prefix mrk-)** ใน primary region และ replica ในหลาย region โดยทุกตัวมี **key material เดียวกัน** ทำให้ ciphertext ที่ encrypt ใน region หนึ่ง decrypt ได้ใน region อื่นโดยไม่ต้องเรียก cross-region API เหมาะกับ **Global DynamoDB tables, Global Aurora, disaster recovery** สำคัญ: key เหล่านี้ถูก manage แยกอิสระแต่ละ region (policy/grant แยกกันได้)"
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
          "text": "เพราะ KMS Encrypt API จำกัดที่ **4 KB** การเข้ารหัสไฟล์ใหญ่ (เช่น 1 GB) ต้องใช้ **Envelope Encryption** คือใช้ KMS สร้าง **Data Key** แล้วเอา Data Key ไปเข้ารหัสข้อมูลจริงที่ฝั่ง client เอง ส่วน Data Key ที่ encrypted แล้วก็เก็บคู่ไปกับ ciphertext"
        },
        {
          "type": "heading",
          "text": "GenerateDataKey flow (Encrypt ข้อมูลใหญ่)"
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
          "text": "**AWS Encryption SDK** เป็น library ที่ทำ envelope encryption ให้อัตโนมัติ (มีทั้ง Java, Python, C, JavaScript และ CLI) ฟีเจอร์เด่นคือ **Data Key Caching** ที่ reuse data key เดิมแทนการเรียก GenerateNewDataKey ทุกครั้ง — ช่วย **ลดจำนวน KMS API calls (ลดค่าใช้จ่ายและเลี่ยง throttling)** แลกกับ security ที่ลดลงเล็กน้อย ควบคุมด้วย **LocalCryptoMaterialsCache** (ตั้ง max age, max bytes, max messages)"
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
          "text": "**AWS Encryption CLI** คือ command-line เครื่องมือของ **AWS Encryption SDK** (สร้างบน Encryption SDK for Python รองรับ Linux/macOS/Windows) ใช้เข้ารหัส/ถอดรหัสไฟล์ใน shell หรือ script โดยไม่ต้องเขียนโค้ด และใช้ **envelope encryption** ให้อัตโนมัติ (ขอ data key จาก KMS แล้วเข้ารหัสไฟล์ฝั่ง client) ข้อมูลที่เข้ารหัสด้วย SDK ภาษาหนึ่งถอดด้วย CLI ได้ เพราะทุก implementation interoperable"
        },
        {
          "type": "bulletList",
          "items": [
            "ติดตั้งด้วย `pip install aws-encryption-sdk-cli` (คำสั่งคือ `aws-encryption-cli`)",
            "ระบุ KMS key ผ่าน `--wrapping-keys key=<key ARN>` และเลือก `--encrypt` / `--decrypt`",
            "รองรับ **encryption context** (additional authenticated data) ด้วย `--encryption-context` เพื่อผูก metadata เข้ากับ ciphertext",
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
          "text": "KMS มี **shared request quota** ต่อ region ต่อ account สำหรับ cryptographic operations (Encrypt, Decrypt, GenerateDataKey, ReEncrypt ฯลฯ ของ symmetric key รวมกัน) ค่า default ปัจจุบันคือ **10,000 req/s** (20,000 ใน ap-southeast-1, us-east-2 ฯลฯ และ **100,000** ใน us-east-1, us-west-2, eu-west-1) ส่วน RSA / ECC asymmetric ตั้งไว้ **1,000 req/s** เมื่อเกิน quota จะได้ error **ThrottlingException** (นับรวม request ที่ AWS service เรียกแทนคุณ เช่น S3 SSE-KMS; cross-account นับที่บัญชีผู้เรียก)"
        },
        {
          "type": "bulletList",
          "items": [
            "เมื่อโดน throttle จะได้ **ThrottlingException** — วิธีแก้คือใช้ **exponential backoff** retry",
            "ถ้าโดน throttle เป็นประจำ สามารถ **ขอเพิ่ม quota ผ่าน Service Quotas / Support ticket**",
            "ทางแก้เชิงสถาปัตยกรรมที่ดีที่สุดสำหรับ workload ที่ encrypt/decrypt ถี่มากๆ คือ **Data Key Caching** (ลดจำนวน call ไปที่ KMS โดยตรง)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เจอ scenario **'GenerateDataKey/Decrypt โดน ThrottlingException ภายใต้โหลดสูง'** สองคำตอบที่ถูกบ่อยคือ (1) **implement exponential backoff** และ (2) **request a quota increase** หรือใช้ **Data Key Caching** ลดจำนวน calls",
          "title": "Tips สำหรับการสอบ"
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
          "body": "AWS แนะนำให้เก็บ **database credentials / API key ใน Secrets Manager** แทน env var (แม้เข้ารหัสแล้ว ค่ายังเห็นได้ในคอนโซลสำหรับคนที่มีสิทธิ์ decrypt). เจอโจทย์ \"ซ่อนค่า env var จากผู้ใช้บางคน\" ให้ Deny `kms:Decrypt` บน key ที่ใช้",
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
          "text": "**SSE-KMS** ปกติ S3 ต้องเรียก KMS (`GenerateDataKey`/`Decrypt`) **ทุก object ทุก request** ทำให้ค่าใช้จ่ายสูงและเสี่ยงโดน throttle เมื่อมีหลายล้าน object **S3 Bucket Key** แก้ปัญหานี้โดยให้ S3 ขอ **bucket-level key** อายุสั้นจาก KMS มาเก็บชั่วคราว แล้วใช้สร้าง data key ของแต่ละ object เอง ลดการเรียก KMS ได้ **สูงสุด ~99%**"
        },
        {
          "type": "bulletList",
          "items": [
            "เปิดได้ระดับ bucket (`BucketKeyEnabled: true` ใน default encryption / CloudFormation) หรือระดับ object ด้วย header `x-amz-server-side-encryption-bucket-key-enabled`",
            "ใช้กับ **object ใหม่เท่านั้น** — object เดิมต้อง `CopyObject` ใหม่จึงจะใช้ Bucket Key",
            "**ไม่รองรับ DSSE-KMS**",
            "Encryption context เปลี่ยนจาก **object ARN เป็น bucket ARN** — policy ที่ผูกกับ object ARN ต้องแก้ และ CloudTrail จะบันทึก bucket ARN พร้อม event น้อยลง",
            "ใช้ร่วมกับ SRR/CRR ได้"
          ]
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
          "text": "ต่างจาก service อื่น การเข้าถึง KMS key ถูกควบคุมด้วย **Key Policy** เป็นหลัก (resource-based policy ที่ติดกับตัว key) — **ถ้าไม่มี Key Policy ที่อนุญาต จะไม่มีใครเข้าถึง key ได้เลย แม้จะเป็น root** ดังนั้น key policy คือ gatekeeper ตัวจริงของ KMS"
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
          "desc": "**KMS Grants** ให้สิทธิ์แบบ temporary/programmatic delegate การใช้ key ให้ principal อื่นได้ โดยไม่ต้องแก้ key policy เหมาะกับ AWS services ที่ต้อง encrypt/decrypt แทนคุณ ลบ grant ได้เมื่อไม่ต้องการแล้ว (RetireGrant / RevokeGrant)"
        },
        {
          "type": "code",
          "text": "{\n  \"Sid\": \"Allow use of the key cross-account\",\n  \"Effect\": \"Allow\",\n  \"Principal\": {\n    \"AWS\": \"arn:aws:iam::111122223333:role/AppRole\"\n  },\n  \"Action\": [\n    \"kms:Encrypt\",\n    \"kms:Decrypt\",\n    \"kms:GenerateDataKey\",\n    \"kms:DescribeKey\"\n  ],\n  \"Resource\": \"*\"\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าจะ **แชร์ encrypted EBS snapshot / RDS snapshot ข้าม account** อย่าลืมว่าต้องเข้ารหัสด้วย **Customer Managed Key** (ไม่ใช่ AWS Managed Key เพราะ AWS Managed Key แชร์ไม่ได้) แล้วเพิ่มสิทธิ์ใน key policy ให้ target account ใช้ key ได้ มิฉะนั้นปลายทางจะ copy/ใช้ snapshot ไม่ได้",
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
          "text": "**CloudHSM** ต่างจาก KMS ตรงที่ AWS จัดหา **hardware (dedicated HSM device)** ให้ แต่ **คุณจัดการ encryption key เองทั้งหมด** AWS ไม่มีสิทธิ์เข้าถึง key เลย เป็น **single-tenant, FIPS 140-2 Level 3** เหมาะกับองค์กรที่ต้องการ control key เต็มที่หรือมีข้อกำหนด compliance เข้มงวด"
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
          "text": "**SSM Parameter Store** เป็นที่เก็บ configuration และ secrets แบบ serverless มี **versioning**, จัด **hierarchy ด้วย path** และ integrate กับ **KMS** สำหรับ encryption (SecureString) ราคาถูกกว่า Secrets Manager มาก"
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
              "Parameter policies (TTL/expiration)",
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
          "type": "bulletList",
          "items": [
            "จัดเป็น path เช่น `/my-app/dev/db-url`, `/my-app/prod/db-password` แล้วใช้ **GetParametersByPath** ดึงทั้ง branch ได้ทีเดียว",
            "เข้าถึงได้ผ่าน IAM โดยกำหนด policy ตาม path",
            "**Public parameters** เช่น AMI ล่าสุดของ Amazon Linux: `/aws/service/ami-amazon-linux-latest/...` ใช้ใน CloudFormation/automation ได้"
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
          "text": "**AWS Secrets Manager** ออกแบบมาเพื่อเก็บ secrets โดยเฉพาะ จุดขายหลักคือ **automatic rotation** ทุก X วันผ่าน **Lambda function** และ **integrate กับ RDS / Redshift / DocumentDB โดยตรง** secrets ถูกเข้ารหัสด้วย **KMS เสมอ (บังคับ)**"
        },
        {
          "type": "bulletList",
          "items": [
            "**Automatic rotation**: ตั้งให้หมุน secret ทุก N วัน Secrets Manager เรียก **Lambda** ที่ทำหน้าที่สร้าง credential ใหม่และอัปเดตทั้งใน secret และใน database",
            "**Native integration กับ RDS/Aurora**: มี Lambda rotation template ให้เลย ไม่ต้องเขียน rotation logic เอง",
            "เข้ารหัสด้วย **KMS** อัตโนมัติ (ใช้ aws/secretsmanager หรือ CMK ของคุณ)",
            "Multi-region replication ของ secret รองรับ (สำหรับ DR / global apps)"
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
          "body": "หลักการตัดสินใจง่ายๆ: ต้องการ **rotation อัตโนมัติ + integrate RDS** → **Secrets Manager**. แค่เก็บ config/secret ราคาประหยัด ไม่ต้อง rotate → **Parameter Store SecureString**. ที่สำคัญ **Parameter Store สามารถอ้างอิง secret ที่อยู่ใน Secrets Manager ได้** ผ่าน path `/aws/reference/secretsmanager/<secret-name>`",
          "title": "Tips สำหรับการสอบ"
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
          "text": "อย่าใส่ password ลงใน template หรือ parameter ตรงๆ ให้ใช้ **dynamic references** `{{resolve:...}}` ซึ่ง CloudFormation จะดึงค่าจริงตอน create/update stack (ไม่เก็บค่า secret ไว้ใน template)"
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
          "type": "bulletList",
          "items": [
            "**version** ของ ssm / ssm-secure ไม่ระบุ = ใช้เวอร์ชันล่าสุดทุกครั้งที่ create/update stack",
            "`secretsmanager` ถ้าไม่ระบุ version-stage/version-id จะใช้ **AWSCURRENT** (แนะนำให้ไม่ระบุเพื่อให้ rotation ทำงาน); ดึง secret ข้าม account ต้องใช้ **full ARN**",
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
          "body": "โจทย์ \"**ไม่ต้องการให้ DB password ปรากฏใน CloudFormation template**\" → ใช้ **dynamic reference** (`secretsmanager` หรือ `ssm-secure`) หรือให้ `AWS::SecretsManager::Secret` สร้าง password เองด้วย `GenerateSecretString`. ไม่ใช่ `NoEcho` อย่างเดียว",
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
          "type": "bulletList",
          "items": [
            "ผูกตอนสร้าง: `aws logs create-log-group --log-group-name my-lg --kms-key-id <key-arn>`",
            "ผูกกับ log group ที่มีอยู่: `aws logs associate-kms-key --log-group-name my-lg --kms-key-id <key-arn>` (**ทำผ่านคอนโซลกับ log group เดิมไม่ได้** ต้องใช้ CLI/API) และถอดด้วย `disassociate-kms-key`",
            "ต้องแก้ **key policy** ให้ service principal `logs.<region>.amazonaws.com` ใช้ `kms:Encrypt`, `Decrypt`, `ReEncrypt*`, `GenerateDataKey*`, `Describe*` ได้ (จำกัดด้วย encryption context `kms:EncryptionContext:aws:logs:arn`)",
            "รองรับเฉพาะ **symmetric KMS key**",
            "การ associate/disassociate มีผลภายในประมาณ 5 นาที ข้อมูลที่ ingest ใหม่เท่านั้นที่ใช้ key ใหม่ ส่วนข้อมูลเก่ายังเข้ารหัสด้วย key เดิม",
            "ถ้า **disable/ลบ key หรือเพิกถอนสิทธิ์** จะอ่าน log ที่เข้ารหัสด้วย key นั้นไม่ได้"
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
          "type": "bulletList",
          "items": [
            "**Encryption at rest**: build artifact, cache, log และ output เข้ารหัสด้วย KMS เป็นค่า default (**AWS managed key สำหรับ S3**) หรือระบุ **customer managed key** ตอนสร้าง project (`--encryption-key`) และ service role ต้องมีสิทธิ์ใช้ key นั้น; รหัส key เก็บใน env var `CODEBUILD_KMS_KEY_ID`",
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
          "text": "**AWS Nitro Enclaves** คือฟีเจอร์ของ **EC2** ที่แยก **isolated virtual machine (enclave)** ออกจาก parent instance เพื่อประมวลผลข้อมูลอ่อนไหวมาก (เช่น PII, private key) โดยแม้แต่ root/admin ของ parent instance ก็เข้าถึงข้อมูลใน enclave ไม่ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "Enclave **ไม่มี persistent storage, ไม่มี interactive access (SSH ไม่ได้), ไม่มี external networking** — สื่อสารกับ parent instance ผ่าน **local vsock** เท่านั้น",
            "ใช้ Nitro Hypervisor แยก vCPU และ memory ออกจาก parent instance",
            "มี **cryptographic attestation** พิสูจน์ว่าใน enclave รันโค้ดที่ได้รับอนุญาต (ตรวจ measurement เช่น PCR)",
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
      "q": "บริษัทผลิตสื่อต้องเข้ารหัสไฟล์วิดีโอขนาด 1 GB ที่ฝั่ง application ก่อนอัปโหลดขึ้น S3 โดยต้องใช้ symmetric KMS key ที่ไม่ถูก export ออกจาก KMS ทีมลองเรียก `aws kms encrypt` กับไฟล์ทั้งก้อนแล้ว request ล้มเหลว และต้องการแนวทางที่ **ถูกต้องตามหลักการของ KMS** ที่ยังคงใช้ key เดิมเป็นตัวปกป้อง ควรทำอย่างไร?",
      "options": [
        "แบ่งไฟล์เป็นชิ้นละไม่เกิน 4 KB แล้วเรียก `Encrypt` ของ KMS ทีละชิ้นด้วย key เดิมแล้วต่อ ciphertext เข้าด้วยกัน",
        "เรียก `Encrypt` กับ asymmetric RSA KMS key เพราะ RSA key รองรับ plaintext ขนาดใหญ่กว่า symmetric key มาก",
        "เรียก `GenerateDataKeyWithoutPlaintext` แล้วนำ encrypted data key ที่ได้ไปเข้ารหัสไฟล์ในเครื่องโดยตรง",
        "เรียก `GenerateDataKey` แล้วใช้ plaintext data key เข้ารหัสไฟล์ในเครื่อง ลบ plaintext ทิ้ง และเก็บ encrypted data key ไว้คู่กับ ciphertext"
      ],
      "answerIndex": 3,
      "explanation": "Envelope encryption: `GenerateDataKey` คืน plaintext data key ไว้เข้ารหัสไฟล์ใหญ่ในเครื่อง และ encrypted data key ที่เก็บคู่กับไฟล์ ใช้ KMS key เดิมปกป้อง data key · แบ่งชิ้น 4 KB ทำได้ในทางทฤษฎีแต่เรียก KMS นับล้านครั้ง ช้า แพง และเสี่ยง throttle ซึ่งไม่ใช่หลักที่ถูกต้อง · RSA key ยิ่งรองรับ plaintext เล็กกว่า (ขึ้นกับขนาด key) ไม่ใช่ใหญ่กว่า · `GenerateDataKeyWithoutPlaintext` ไม่คืน plaintext key จึงนำมาเข้ารหัสไฟล์ตอนนี้ไม่ได้"
    },
    {
      "q": "ทีมเข้ารหัสไฟล์ข้อมูลขนาดใหญ่ด้วย envelope encryption แล้วเก็บเฉพาะ ciphertext กับ encrypted data key ไว้ใน S3 ส่วน plaintext data key ถูกลบทิ้งตั้งแต่ตอนเข้ารหัส ต่อมาต้องถอดรหัสไฟล์ที่เครื่อง worker อีกเครื่องที่มีสิทธิ์ใช้ KMS key นั้นแล้ว ขั้นตอนใด **ถูกต้อง**?",
      "options": [
        "เรียก `Decrypt` ของ KMS กับ encrypted data key เพื่อได้ plaintext data key แล้วถอดรหัสไฟล์ในเครื่อง",
        "ส่ง ciphertext ของไฟล์ทั้งก้อนไปที่ `Decrypt` ของ KMS ผ่าน API call เดียวแล้วรับ plaintext กลับมา",
        "เรียก `GenerateDataKey` ใหม่ด้วย key เดิม แล้วใช้ plaintext data key ตัวใหม่ถอดรหัสไฟล์เดิม",
        "เรียก `ReEncrypt` กับ ciphertext ของไฟล์เพื่อเปลี่ยนเป็น data key ใหม่ แล้วถอดด้วย key ที่ได้"
      ],
      "answerIndex": 0,
      "explanation": "ถอดรหัส encrypted data key ด้วย `Decrypt` (KMS รู้จาก metadata ว่าใช้ KMS key ตัวใด) แล้วใช้ plaintext data key ถอดไฟล์ฝั่ง client · ส่งไฟล์ทั้งก้อนเกินขีดจำกัด 4 KB ของ API และไฟล์ไม่ได้ถูก encrypt ด้วย KMS key ตรง ๆ · `GenerateDataKey` ใหม่ได้ key ใหม่ที่ไม่ตรงกับ key ที่ใช้เข้ารหัสไฟล์เดิม · `ReEncrypt` ทำงานกับ ciphertext ที่ KMS สร้าง (ขนาดเล็ก) ไม่ใช่ไฟล์ ciphertext ที่เข้ารหัสด้วย data key"
    },
    {
      "q": "แอปของทีม IoT ใช้ AWS Encryption SDK เข้ารหัสข้อความขนาดเล็กหลายแสนข้อความต่อนาที โดยทุกข้อความขอ data key ใหม่จาก KMS ทำให้เจอ `ThrottlingException` ตอนโหลดสูงและค่า KMS request สูง ทีมต้องการ **ลดจำนวน KMS API calls** ยอมแลกกับความปลอดภัยที่ลดลงเล็กน้อย โดยไม่เปลี่ยน key ที่ใช้ ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนมาเรียก `GenerateDataKeyWithoutPlaintext` ทุกครั้ง แล้วเก็บ encrypted data key ไว้ใช้ภายหลังเพื่อไม่ต้องเรียก Decrypt",
        "เปิด Data Key Caching ใน Encryption SDK ด้วย caching CMM เพื่อ reuse data key ภายในเพดานอายุและจำนวนครั้งที่กำหนด",
        "สร้าง symmetric KMS key เพิ่มอีกหลายตัวแล้วกระจาย request ไปแต่ละ key เพราะ quota นับแยกต่อ key",
        "เปลี่ยนไปใช้ AWS managed key ของ service เพื่อให้ request ไม่นับรวมใน quota ของ customer managed key"
      ],
      "answerIndex": 1,
      "explanation": "Data Key Caching reuse data key ข้ามหลายข้อความ ลดการเรียก `GenerateDataKey` ไปยัง KMS แลกกับความเสี่ยงที่ key เดียวเข้ารหัสข้อมูลมากขึ้น · `GenerateDataKeyWithoutPlaintext` ก็ยังเรียก KMS ทุกครั้งและไม่ให้ plaintext key ไว้เข้ารหัส · request quota ของ KMS เป็นแบบ shared ต่อ region ต่อ account (สำหรับ symmetric operations) ไม่ได้นับแยกต่อ key · การใช้ AWS managed key ก็นับ request ใน quota เดียวกัน"
    },
    {
      "q": "แพลตฟอร์ม media ของบริษัทเก็บ object หลายร้อยล้านชิ้นใน S3 bucket เดียวที่เปิด SSE-KMS ด้วย customer managed key ทีมพบว่าค่า KMS request สูงมากและมี throttling เป็นช่วง ๆ ตอน batch job อ่านไฟล์จำนวนมาก ทีมต้องการ **ลดการเรียก KMS** โดยไม่แก้โค้ดฝั่ง client และคง KMS key เดิมไว้ ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน default encryption ของ bucket เป็น SSE-S3 และคง KMS key เดิมไว้สำหรับ object ที่อัปโหลดก่อนหน้า",
        "เปลี่ยนเป็น client-side encryption ด้วย AWS Encryption SDK พร้อมเปิด Data Key Caching ในทุก client ที่เข้าถึง bucket",
        "เปิด S3 Bucket Key ที่ระดับ bucket เพื่อให้ S3 ใช้ bucket-level key อายุสั้นสร้าง data key ราย object",
        "เพิ่ม key policy ให้ `s3.amazonaws.com` ใช้ key ได้โดยตรง แล้วสร้าง KMS grant ให้ S3 เพื่อลดการประเมิน policy ทุกครั้ง"
      ],
      "answerIndex": 2,
      "explanation": "S3 Bucket Key ให้ S3 ขอ bucket-level key จาก KMS แล้วสร้าง data key ราย object เอง ลดการเรียก KMS ได้มาก โดยไม่ต้องแก้ client · SSE-S3 เลิกใช้ KMS ซึ่งทิ้ง requirement เรื่อง key เดิมและ audit ผ่าน KMS · client-side encryption ต้องแก้โค้ดทุก client ขัดโจทย์ · grant/key policy กำหนดสิทธิ์ ไม่ได้ลดจำนวน request ไปยัง KMS"
    },
    {
      "q": "ทีม data เปิดใช้ S3 Bucket Key บน bucket ที่ใช้ SSE-KMS ซึ่งมี object เดิมกว่า 50 ล้านชิ้นอยู่แล้ว หลังเปิดสัปดาห์ถัดมาพบว่าค่า KMS request สำหรับการอ่าน object เก่าแทบไม่ลดลง ส่วน object ที่อัปโหลดใหม่ลดลงมาก ทีมต้องการให้ object เดิมใช้ประโยชน์จาก Bucket Key ด้วย ควรทำอย่างไร?",
      "options": [
        "สร้าง S3 Lifecycle rule ให้แปลง object เดิมเป็น storage class ใหม่เพื่อให้ S3 ใช้ Bucket Key กับ object นั้นอัตโนมัติ",
        "ปิดแล้วเปิด Bucket Key ที่ระดับ bucket อีกครั้ง เพื่อให้ S3 สแกนและปรับ object เดิมให้ใช้ bucket-level key",
        "เปลี่ยน key policy ของ KMS key ให้เพิ่ม encryption context เป็น bucket ARN สำหรับ object เดิมทั้งหมด",
        "ใช้ `CopyObject` (เช่น S3 Batch Operations Copy) คัดลอก object เดิมทับตัวเองเพื่อให้เข้ารหัสใหม่ภายใต้การตั้งค่า Bucket Key"
      ],
      "answerIndex": 3,
      "explanation": "Bucket Key มีผลกับ object ที่เข้ารหัสหลังเปิด ส่วน object เดิมต้องเขียนใหม่ เช่น `CopyObject` ทับตัวเอง (ทำจำนวนมากด้วย S3 Batch Operations) จึงจะใช้ Bucket Key · lifecycle transition เปลี่ยน storage class ไม่ได้เข้ารหัสใหม่ · สลับเปิด/ปิดไม่ได้ย้อนกลับไปแก้ object เดิม · encryption context เป็นข้อมูลประกอบการเข้ารหัสและไม่แปลง object เดิมไปใช้ Bucket Key"
    },
    {
      "q": "ทีม security สงสัยว่า customer managed KMS key ตัวหนึ่งถูกใช้งานผิดปกติจาก principal ที่ไม่รู้จัก จึงต้องการ **หยุดการใช้งาน key ทันที** แต่ยังไม่แน่ใจว่ามี object หรือ snapshot ที่ต้องถอดรหัสด้วย key นี้อีกหรือไม่ และต้องการ **เปิดกลับมาใช้ได้** โดยหลีกเลี่ยงการเข้าสู่กระบวนการลบ key (เช่น Pending deletion) ทั้งหมด ถ้าตรวจสอบแล้วพบว่าจำเป็น ควรทำอย่างไร?",
      "options": [
        "Disable key ซึ่งมีผลทันที และสามารถ enable กลับมาใช้ภายหลังได้",
        "Schedule key deletion ด้วย waiting period ขั้นต่ำ 7 วัน แล้วยกเลิกการลบถ้าพบว่ายังต้องใช้ key ภายในช่วงนั้น",
        "ลบ key ทันทีผ่าน console แล้วกู้คืนจาก backup ที่ KMS เก็บไว้ให้ 30 วันหลังลบ",
        "เปิด on-demand rotation ของ key เพื่อให้ key material เดิมถูกยกเลิกและ principal ที่ไม่รู้จักใช้ key ไม่ได้"
      ],
      "answerIndex": 0,
      "explanation": "Disable ทำให้ key ใช้เข้ารหัส/ถอดรหัสไม่ได้ทันทีและ enable กลับได้ จึงตรงกับความต้องการหยุดทันทีแต่กู้คืนได้ · schedule deletion มีช่วงรอ 7-30 วัน ระหว่างนั้น key อยู่ในสถานะ Pending deletion ใช้งานไม่ได้เช่นกัน และเมื่อยกเลิกการลบ key กลับมาอยู่สถานะ Disabled ต้อง enable เองอีกครั้ง เป้าหมายของตัวเลือกนี้คือการลบ ไม่ใช่การหยุดชั่วคราว · KMS ลบ key ทันทีไม่ได้และไม่มี backup ให้กู้ · rotation ไม่ทำให้ key material เดิมถูกยกเลิก KMS เก็บไว้ถอด ciphertext เดิมต่อ"
    },
    {
      "q": "บริษัทมี application หลายตัวที่เรียก customer managed symmetric key ที่ KMS สร้าง key material ให้เอง โดยอ้างอิงด้วย key ID และ ARN ที่ฝังอยู่ในโค้ดและ config ทีม compliance ต้องการเปิด automatic rotation และกำหนดว่า **ห้ามแก้ application** หลังเปิด rotation ผลที่เกิดขึ้นเป็นอย่างไร?",
      "options": [
        "key ได้ ARN ใหม่ทุกรอบการหมุน จึงต้องอัปเดต application ให้ชี้ ARN ล่าสุดภายหลังทุกครั้ง",
        "key ID และ ARN เดิมไม่เปลี่ยน และ KMS เก็บ backing key เก่าไว้เพื่อถอด ciphertext เดิม",
        "KMS re-encrypt ciphertext เดิมทั้งหมดด้วย key material ใหม่โดยอัตโนมัติ แล้วลบ backing key เก่าออก",
        "ต้องสร้าง alias ใหม่ชี้ไปยัง key ที่หมุนแล้วทุกครั้ง แล้วให้ application เปลี่ยนไปอ้างอิง alias นั้นแทน"
      ],
      "answerIndex": 1,
      "explanation": "Automatic rotation เพิ่ม key material ใหม่ภายใต้ key ID/ARN เดิม KMS เก็บ key material เก่าไว้ถอด ciphertext เดิมได้ จึงไม่ต้องแก้ application · ARN ไม่เปลี่ยนเมื่อหมุนอัตโนมัติ · KMS ไม่ re-encrypt ข้อมูลเดิมและไม่ลด backing key เก่าที่ยังต้องใช้ถอดรหัส · ไม่จำเป็นต้องสร้าง alias ใหม่ เพราะ key ID/ARN เดิมยังใช้ได้"
    },
    {
      "q": "ทีม compliance ของธนาคารนำเข้า key material ของตัวเอง (imported key material) เข้า symmetric KMS key เพื่อควบคุม origin ของ key และมีนโยบายให้หมุน key เป็นระยะ ทีมรู้ว่า key ประเภทนี้เปิด automatic rotation ไม่ได้ และต้อง **เลือกวิธีหมุน key ที่ถูกต้อง** โดยยังใช้ key ID เดิมได้ ควรทำอย่างไร?",
      "options": [
        "เปิด automatic rotation แบบ custom period 90 วัน ซึ่งรองรับ key ที่ใช้ imported key material",
        "เรียก on-demand rotation โดยไม่นำเข้าอะไรเพิ่ม เพื่อให้ KMS สร้าง key material ใหม่ภายใน key เดิมให้เอง",
        "นำเข้า key material ชุดใหม่ (`ImportKeyMaterial`) แล้วเรียก on-demand rotation เพื่อคง key ID เดิม",
        "ลบ key material เดิมด้วย `DeleteImportedKeyMaterial` แล้วนำเข้าชุดเดิมซ้ำเพื่อให้ถือว่าเป็นการหมุน"
      ],
      "answerIndex": 2,
      "explanation": "Imported key material เปิด automatic rotation ไม่ได้ ต้องนำเข้า key material ใหม่แล้วใช้ on-demand rotation (key ID เดิม) ส่วนการหมุนแบบ manual (สร้าง key ใหม่ + เปลี่ยน alias) ทำได้เช่นกันแต่ key ID จะเปลี่ยน · automatic rotation รวมถึง custom period ไม่รองรับ key ประเภทนี้ · KMS สร้าง key material ใหม่ให้ imported key เองไม่ได้ เพราะ material มาจากภายนอก · ลบแล้วนำเข้าชุดเดิมคือ material เดิม ไม่ใช่การหมุน"
    },
    {
      "q": "บริษัทเข้ารหัสข้อมูลลูกค้าด้วย AWS Encryption SDK ที่ฝั่ง application แล้วเก็บ ciphertext ไว้ใน 2 region เพื่อ DR ciphertext ที่เข้ารหัสใน region หนึ่งต้อง **ถอดรหัสได้ใน region อื่นโดยไม่ต้องเรียก API ข้าม region** ทีมต้องการลด latency และไม่ต้อง re-encrypt เมื่อ failover ควรใช้อะไร?",
      "options": [
        "สร้าง customer managed key ใน region หลักแล้วให้ region อื่นเรียก KMS ข้าม region มาใช้ key เดิม",
        "สร้าง key แยกกันในแต่ละ region แล้วตั้ง alias ชื่อเดียวกัน เพื่อให้แอปเลือก key ตาม region อัตโนมัติ",
        "ใช้ AWS managed key ของบริการในแต่ละ region ซึ่ง AWS ทำให้ key material เหมือนกันทุก region",
        "KMS Multi-Region key ที่มี key ID เดียวกัน (prefix `mrk-`) และ key material เหมือนกันในทุก replica"
      ],
      "answerIndex": 3,
      "explanation": "Multi-Region key คือชุด key ที่ key ID เดียวกันและ key material เดียวกันใน primary กับ replica ทำให้ ciphertext ถอดรหัสได้ในอีก region โดยไม่เรียกข้าม region · เรียกข้าม region ใช้ได้แต่ขัดข้อกำหนดและเพิ่ม latency/dependency · key แยก region ที่ใช้ alias ชื่อเดียวกันมี key material ต่างกัน ถอดรหัสข้ามกันไม่ได้ · AWS managed key ของแต่ละ region แยกกัน key material ต่างกันและไม่ใช่ multi-Region key"
    },
    {
      "q": "ทีม integration ต้องรับไฟล์ข้อมูลลับจาก partner ภายนอกที่ใช้ระบบ on-premises และ **เรียก KMS API ไม่ได้** partner ต้องเข้ารหัสไฟล์ส่งให้ทีม โดยให้ทีมเท่านั้นที่ถอดรหัสได้ด้วย private key ที่ไม่ถูก export ออกจาก KMS ควรใช้ key ชนิดใด?",
      "options": [
        "Asymmetric KMS key (RSA) สำหรับ encrypt/decrypt โดยแจก public key ที่ download ออกมาให้ partner",
        "Symmetric KMS key โดย export key material ในรูปที่ห่อด้วย wrapping key ให้ partner ใช้เข้ารหัสเอง",
        "Asymmetric KMS key (ECC) โดยแจก public key ให้ partner เพื่อเข้ารหัสข้อมูลส่งกลับมา",
        "Symmetric KMS key พร้อมสร้าง grant ให้ IAM role ของ partner เรียก `Encrypt` ผ่าน KMS endpoint ที่เปิดไว้"
      ],
      "answerIndex": 0,
      "explanation": "Asymmetric RSA key: public key ดาวน์โหลดแจกได้ partner เข้ารหัสนอก AWS ส่วน private key อยู่ใน KMS ถอดรหัสด้วย `Decrypt` ได้ · symmetric key ไม่สามารถ export key material ได้ · ECC key ใช้ sign/verify (และ key agreement) ไม่ใช่ encrypt/decrypt ข้อมูล · grant ให้ partner เรียก KMS ขัดข้อกำหนดว่า partner เรียก KMS API ไม่ได้"
    },
    {
      "q": "บริษัทต้องเข้ารหัสฐานข้อมูล RDS ของระบบ payment และต้องการควบคุม key policy เอง ตั้งรอบ rotation เอง และ audit การใช้ key อย่างละเอียดใน CloudTrail สำหรับ auditor ทีมยอมรับค่าบริการ key รายเดือนได้ เพราะ compliance สำคัญกว่าค่าใช้จ่าย ควรเลือก key ประเภทใด?",
      "options": [
        "AWS managed key (`aws/rds`) ซึ่งปรับ key policy และตั้งรอบ rotation ให้สั้นกว่า 1 ปีได้",
        "Customer managed key ที่ปรับ key policy และตั้งค่า rotation ได้เต็มที่",
        "AWS owned key ซึ่งแสดงอยู่ในบัญชีและมี CloudTrail event การใช้ key ให้ตรวจสอบได้ละเอียด",
        "AWS managed key (`aws/rds`) ที่เปิด on-demand rotation ทุก 90 วันตามนโยบายบริษัท"
      ],
      "answerIndex": 1,
      "explanation": "Customer managed key ให้ควบคุม key policy, rotation (รวมถึง custom period) และ audit ใน CloudTrail ได้ครบ แลกกับค่า key รายเดือน · AWS managed key แก้ key policy ไม่ได้และหมุนทุก 1 ปีตายตัว · AWS owned key ไม่ปรากฏในบัญชีและไม่มี CloudTrail ให้ audit · on-demand rotation ไม่รองรับ AWS managed key"
    },
    {
      "q": "ทีม infra ในบัญชี A ต้องแชร์ encrypted EBS snapshot ให้บัญชี B copy ไปสร้าง volume ใช้งาน ปัจจุบัน snapshot เข้ารหัสด้วย AWS managed key `aws/ebs` และบัญชี B ทำ copy ไม่ได้ ทีมต้องแก้ให้แชร์ข้ามบัญชีได้ **โดยทำให้บัญชี B ใช้ key ได้ด้วย** ควรทำอย่างไร?",
      "options": [
        "คง AWS managed key `aws/ebs` ไว้ แล้วแก้ key policy ของมันให้เพิ่มบัญชี B เป็น principal",
        "แก้ key policy ของ customer managed key ให้ root ของบัญชี A เท่านั้นใช้ key ได้ แล้วให้บัญชี B ใช้ผ่าน IAM policy ของตน",
        "เข้ารหัสด้วย customer managed key แล้วเพิ่มบัญชี B ใน key policy ให้ใช้ key ได้ (และแชร์ snapshot)",
        "สร้าง snapshot แบบไม่เข้ารหัสแล้วแชร์ให้บัญชี B เพื่อให้ B เข้ารหัสใหม่ด้วย key ของตัวเอง"
      ],
      "answerIndex": 2,
      "explanation": "AWS managed key แชร์ข้าม account ไม่ได้และแก้ key policy ไม่ได้ ต้องใช้ customer managed key แล้วอนุญาตบัญชี B ใน key policy · แก้ policy ของ `aws/ebs` ทำไม่ได้ · ถ้า key policy ให้ root บัญชี A อย่างเดียว บัญชี B ได้เพียง IAM policy ของตัวเองไม่พอ เพราะ KMS ต้องให้ key policy อนุญาต · การทำ snapshot ใหม่แบบไม่เข้ารหัสละเมิดข้อกำหนดการเข้ารหัสและไม่ใช่การแก้ key access"
    },
    {
      "q": "ผู้ดูแลระบบของทีม data มี IAM policy ที่อนุญาต `kms:Decrypt` บน KMS key ตัวหนึ่งแล้ว แต่เมื่อเรียก Decrypt กลับได้ AccessDenied ตรวจพบว่า key policy ของ key นี้ถูกแก้ให้ไม่มี statement ที่ให้ root ของบัญชีหรือ principal นี้ใช้ key เลย และไม่มี explicit Deny ใด ข้อใดอธิบายสาเหตุได้ **ถูกต้อง**?",
      "options": [
        "KMS ประเมินเฉพาะ IAM policy ดังนั้นต้องเพิ่ม Allow ซ้ำใน IAM policy ของ root user ด้วย",
        "KMS ต้องการ grant ทุกครั้งสำหรับ principal ที่ไม่ใช่ root ดังนั้น IAM policy จะไม่มีผลถ้ายังไม่มี grant",
        "KMS ปฏิเสธเพราะ key policy ขาด condition `aws:SourceVpce` ซึ่งจำเป็นเมื่อเรียกจากบัญชีเดียวกัน",
        "KMS ใช้ key policy เป็นตัวควบคุมหลัก ถ้า key policy ไม่อนุญาต root ของบัญชีหรือ principal นี้ IAM policy อย่างเดียวไม่พอ"
      ],
      "answerIndex": 3,
      "explanation": "Key policy เป็น gatekeeper ของ KMS key ถ้าไม่มี statement ที่เปิดให้ root ของบัญชี (หรือ principal) IAM policy จะไม่ถูกนำมาพิจารณา · KMS ไม่ได้ใช้เฉพาะ IAM policy · grant เป็นทางเลือกในการมอบสิทธิ์ ไม่ใช่ข้อบังคับ · `aws:SourceVpce` ไม่ใช่เงื่อนไขบังคับของ KMS"
    },
    {
      "q": "บริษัทมีบริการภายในที่ต้องให้ AWS service ตัวหนึ่ง encrypt และ decrypt ข้อมูลแทนผู้ใช้เป็นช่วงสั้น ๆ ระหว่าง workflow ทีมต้องการ **มอบสิทธิ์ใช้ key แบบชั่วคราว** ให้ service โดยไม่ต้องแก้ key policy ที่ควบคุมโดยทีม security และต้องเพิกถอนสิทธิ์ได้ทันทีที่งานเสร็จ ควรใช้อะไร?",
      "options": [
        "KMS Grants ที่ delegate การใช้ key ให้ principal และเพิกถอนได้ด้วย `RetireGrant` หรือ `RevokeGrant`",
        "เพิ่ม statement ให้ service principal ใน key policy แล้วลบออกเมื่อใช้งานเสร็จ",
        "สร้าง IAM role ใหม่ให้ service และแนบ policy `kms:*` บน key นั้น แล้วลบ role เมื่อเสร็จงาน",
        "ตั้งค่า Multi-Region replica key สำหรับ service นั้นเพื่อให้ใช้ key ชั่วคราวโดยไม่กระทบ key หลัก"
      ],
      "answerIndex": 0,
      "explanation": "KMS Grants ให้สิทธิ์แบบ programmatic/ชั่วคราวโดยไม่แก้ key policy และเพิกถอนได้ด้วย RetireGrant/RevokeGrant · การแก้ key policy ขัดข้อกำหนดว่าไม่แก้ และเป็นการเปลี่ยน policy ที่ทีม security ควบคุม · สร้าง role พร้อม `kms:*` เกินสิทธิ์จำเป็นและเพิ่มงานดูแล · replica key ไม่ได้ช่วยให้สิทธิ์ชั่วคราว เป็นแค่สำเนา key ใน region อื่น"
    },
    {
      "q": "Lambda function ของทีม payment ใช้ customer managed KMS key เข้ารหัส environment variables ที่เก็บค่า configuration ละเอียดอ่อน ทีมต้องการ **ซ่อนค่า env var** จากผู้ดูแลกลุ่มหนึ่งที่ต้องยังอัปเดต code และ configuration อื่นของ function ได้ แต่ไม่ควรเห็นค่า env var ในคอนโซลหรือ CLI ควรทำอย่างไร?",
      "options": [
        "Deny `lambda:GetFunctionConfiguration` ให้ผู้ดูแลกลุ่มนั้น เพื่อให้ยังเรียก `UpdateFunctionCode` ได้ตามเดิม",
        "Deny `kms:Decrypt` บน key นั้นให้ผู้ดูแลกลุ่มดังกล่าว",
        "Deny `kms:Encrypt` บน key นั้นให้ผู้ดูแลกลุ่มดังกล่าว เพื่อไม่ให้เปลี่ยนหรืออ่านค่า env var",
        "เปิด encryption helpers สำหรับ env var ทุกตัว เพื่อให้ค่าถูกเข้ารหัสฝั่ง client ตั้งแต่ตอนที่ผู้ดูแลตั้งค่า"
      ],
      "answerIndex": 1,
      "explanation": "ค่า env var ถูกเข้ารหัสด้วย KMS key และคอนโซล/CLI ต้องใช้ `kms:Decrypt` เพื่อแสดงค่า การ Deny Decrypt จึงซ่อนค่าได้ โดยยังจัดการ function อื่นได้ · Deny `GetFunctionConfiguration` ทำให้ผู้ดูแลมองไม่เห็น configuration ทั้งหมดและกระทบการจัดการ function ที่ต้องทำ · Deny Encrypt ไม่กระทบการอ่านค่า · encryption helpers ไม่ได้ซ่อนค่าจากคนที่มีสิทธิ์ Decrypt"
    },
    {
      "q": "ทีมเปิด Lambda encryption helpers (in-transit) สำหรับ env var `DB_PASSWORD` ให้ค่าถูกเข้ารหัสฝั่ง client ด้วย customer managed key แล้ว deploy แต่โค้ดของ function ได้ค่า `DB_PASSWORD` เป็น ciphertext และเมื่อเรียก `kms:Decrypt` ในโค้ดกลับได้ AccessDenied สิ่งที่ **ต้องแก้** คืออะไร?",
      "options": [
        "ให้ผู้ deploy function มี `kms:Decrypt` เพราะ Lambda runtime จะ decrypt ให้โค้ดโดยอัตโนมัติตอนเริ่มรัน",
        "เปลี่ยน key เป็น AWS managed key `aws/lambda` เพราะ encryption helpers ทำงานกับ key นี้เท่านั้น",
        "ให้ execution role ของ function มี `kms:Decrypt` บน key นั้น แล้วให้โค้ดเรียก Decrypt กับค่า env var ด้วยตัวเอง",
        "เพิ่ม `kms:Decrypt` ใน resource policy ของ function ให้ `lambda.amazonaws.com` แทนการแก้ execution role"
      ],
      "answerIndex": 2,
      "explanation": "ด้วย encryption helpers ค่าถูกเข้ารหัสฝั่ง client ก่อน deploy โค้ดต้อง decrypt เอง จึงต้องให้ execution role มี `kms:Decrypt` บน key · Lambda ไม่ decrypt ค่านี้ให้อัตโนมัติ และสิทธิ์ของผู้ deploy ไม่เกี่ยวกับตอนรัน · helpers ใช้กับ customer managed key ได้ ไม่ได้จำกัดเฉพาะ `aws/lambda` · resource policy ของ function กำหนดว่าใครเรียก function ได้ ไม่ใช่สิทธิ์ที่ function ใช้เรียก KMS"
    },
    {
      "q": "ทีมต้องเก็บ master password ของฐานข้อมูล RDS MySQL ที่ใช้โดยหลาย Lambda function และต้อง **หมุนค่าอัตโนมัติทุก 30 วัน** โดยไม่เขียน logic rotation เอง และต้องเชื่อมกับ RDS โดยตรงเพื่ออัปเดต password ที่ฐานข้อมูลด้วย ควรเลือกอะไร?",
      "options": [
        "SSM Parameter Store SecureString แบบ Advanced tier ที่ตั้ง rotation schedule ทุก 30 วันในตัว",
        "SSM Parameter Store พร้อม parameter policy แบบ Expiration และ EventBridge rule ที่ trigger Lambda ของทีมเพื่อหมุนค่า",
        "Lambda environment variables ที่เข้ารหัสด้วย CMK แล้วใช้ EventBridge Scheduler เรียก function ทุก 30 วันเพื่ออัปเดตค่า",
        "AWS Secrets Manager ที่ตั้ง automatic rotation ด้วย Lambda rotation template สำหรับ RDS ที่ AWS มีให้"
      ],
      "answerIndex": 3,
      "explanation": "Secrets Manager มี automatic rotation ผ่าน Lambda และมี template สำหรับ RDS ที่อัปเดตทั้ง secret และฐานข้อมูลให้ จึงไม่ต้องเขียน logic เอง · Parameter Store Advanced tier ไม่มี rotation ในตัว · parameter policy แบบ Expiration จะลบ parameter เมื่อครบเวลา ส่วน ExpirationNotification แค่แจ้งเตือน ไม่มีการหมุนค่าให้ ต้องเขียน logic เอง ขัดโจทย์ · env var + scheduler ต้องเขียนและดูแล logic เองทั้งหมด"
    },
    {
      "q": "ทีมมี application config และ API key หลายพันค่าที่ใช้ร่วมกันหลายบริการ โดยค่าเหล่านี้ไม่ต้องหมุนอัตโนมัติ บางค่าต้องเข้ารหัสด้วย KMS บางค่าเป็น config ธรรมดา ทีมต้องการเก็บแบบจัดระเบียบเป็นลำดับชั้นและเลือก **บริการที่ค่าใช้จ่ายต่ำที่สุด** ควรเลือกอะไร?",
      "options": [
        "SSM Parameter Store ใช้ SecureString สำหรับค่าลับและ String สำหรับ config ทั่วไป",
        "AWS Secrets Manager ทุกค่า เพราะเข้ารหัสด้วย KMS เสมอและมีบริการ rotation พร้อมใช้งานสำหรับทุก secret",
        "Lambda environment variables ของแต่ละ function เพื่อไม่ต้องเรียก API เพิ่ม และเข้ารหัสด้วย KMS ได้ในตัว",
        "AWS AppConfig ที่เก็บ config เป็น profile พร้อม feature flags และ deployment strategy สำหรับทุกค่า"
      ],
      "answerIndex": 0,
      "explanation": "Parameter Store คิดค่าใช้จ่ายต่ำ (Standard tier ฟรี) รองรับ String และ SecureString (KMS) และจัด hierarchy ด้วย path จึงเหมาะกับ config/secret จำนวนมากที่ไม่ต้อง rotate · Secrets Manager คิดค่าต่อ secret จึงแพงกว่าอย่างมากเมื่อมีหลายพันค่า และ rotation ไม่ได้ใช้ · env var ผูกกับแต่ละ function จัดการหลายพันค่าข้ามบริการยากและไม่แชร์ · AppConfig ออกแบบเพื่อ deploy config แบบควบคุม ไม่ใช่ที่เก็บ secret ราคาประหยัด"
    },
    {
      "q": "developer ของทีม backend รัน `aws ssm get-parameter --name /my-app/prod/db-password` เพื่อดึงค่า SecureString แล้วได้ค่าเป็น ciphertext ที่อ่านไม่ออก parameter นี้เข้ารหัสด้วย customer managed KMS key และ role ที่ใช้อยู่มีสิทธิ์ `ssm:GetParameter` แล้ว เขาต้องการ **ได้ค่ารหัสผ่านจริงแบบ plaintext** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม `--with-decryption` ได้เลยโดยไม่ต้องให้สิทธิ์ KMS เพราะ SSM จะ decrypt ด้วยสิทธิ์ของ service เอง",
        "เพิ่ม `--with-decryption` และให้ principal มี `kms:Decrypt` บน KMS key ที่ใช้เข้ารหัส parameter",
        "เปลี่ยนไปใช้ `aws ssm get-parameters-by-path` ซึ่งคืนค่า plaintext ของ SecureString โดยอัตโนมัติ",
        "ให้ role มี `ssm:GetParameterHistory` และ `kms:Encrypt` บน key เพื่อให้ได้ค่าล่าสุดแบบ plaintext"
      ],
      "answerIndex": 1,
      "explanation": "SecureString จะคืน ciphertext ถ้าไม่ใส่ `--with-decryption` และเมื่อใส่ caller ต้องมี `kms:Decrypt` บน key ที่ใช้ด้วย · SSM ไม่ decrypt ด้วยสิทธิ์ของตัวเองแทน caller · `get-parameters-by-path` ก็ต้องระบุ `--with-decryption` เช่นกัน · GetParameterHistory ไม่คืนค่าที่ถอดรหัสโดยไม่มี flag และ Encrypt ไม่ช่วยถอดรหัส"
    },
    {
      "q": "แอปของทีม platform เก็บ config ทั้งหมดของ production ใน SSM Parameter Store ภายใต้ path `/my-app/prod/` (หลายสิบค่าทั้ง String และ SecureString) ทีมต้องการดึงทั้งชุดตอน startup ด้วยการเรียกน้อยที่สุด และคุมสิทธิ์ด้วย IAM ที่ผูกกับ path เดียวกัน ควรใช้ API ใด?",
      "options": [
        "`GetParameters` โดยส่งรายชื่อ parameter ที่ hardcode ไว้ในโค้ดทุกครั้งที่เริ่มทำงาน",
        "`DescribeParameters` กับ filter ตาม path เพื่อรับค่าของทุก parameter กลับมาในครั้งเดียว",
        "`GetParametersByPath` กับ path `/my-app/prod/` แบบ Recursive และ WithDecryption",
        "`GetParameterHistory` กับ path `/my-app/prod/` เพื่อดึงค่าปัจจุบันของทุก parameter ที่อยู่ใต้ path นั้น"
      ],
      "answerIndex": 2,
      "explanation": "`GetParametersByPath` ดึงทั้ง hierarchy โดยแบ่งหน้า (สูงสุด 10 รายการต่อหน้า) และ IAM คุมสิทธิ์ตาม path ได้ ต่างจาก `GetParameters` ที่ต้องระบุชื่อเองและรับได้สูงสุด 10 ชื่อต่อ call ทำให้เพิ่ม config ใหม่ต้องแก้โค้ด · `DescribeParameters` คืน metadata ไม่ใช่ค่า · `GetParameterHistory` ทำงานกับ parameter เดียวและคืนประวัติ ไม่ใช่ค่าของทั้ง path"
    },
    {
      "q": "ทีม DevOps ใช้ CloudFormation สร้าง RDS MySQL instance และต้องการให้ master password **ไม่ปรากฏใน template** หรือ parameter ของ stack password ถูกเก็บและหมุนอยู่ใน AWS Secrets Manager อยู่แล้ว และทีมต้องการให้ stack ดึง version ปัจจุบันตอน create/update ควรเขียนอย่างไร?",
      "options": [
        "ใช้ dynamic reference `{{resolve:ssm:...}}` โดยชี้ไปที่ชื่อ secret ใน Secrets Manager",
        "ประกาศ parameter แบบ `NoEcho: true` แล้วให้ผู้ deploy พิมพ์ password ตอนสร้างและอัปเดต stack",
        "ใช้ `Fn::ImportValue` ดึงค่าที่ stack อื่น export ไว้ ซึ่งมี password เก็บเป็น output ของ stack นั้น",
        "ใช้ dynamic reference `{{resolve:secretsmanager:...}}` ใน property ของ master password"
      ],
      "answerIndex": 3,
      "explanation": "Dynamic reference `{{resolve:secretsmanager:...}}` ให้ CloudFormation ดึงค่า secret ตอน deploy โดยไม่เก็บค่าใน template · `{{resolve:ssm:...}}` ใช้กับ Parameter Store ไม่ใช่ Secrets Manager · `NoEcho` เพียงซ่อนค่าในการแสดงผล ต้องให้คนพิมพ์และไม่ผูกกับ secret ที่หมุนอยู่ · output ที่ export ค่า password เปิดเผย secret ใน stack และ cross-stack reference ไม่ใช่วิธีเก็บ secret"
    },
    {
      "q": "ทีมใช้ CloudFormation สร้าง IAM user สำหรับระบบ legacy และต้องตั้ง `LoginProfile` password จากค่า SecureString ใน Parameter Store ที่ชื่อ `IAMUserPassword` โดยต้องล็อก **version 10** ไว้ และไม่ให้ค่าถูกเก็บใน template ควรเลือก dynamic reference แบบใด?",
      "options": [
        "`{{resolve:ssm-secure:IAMUserPassword:10}}` เพราะ SecureString ต้องใช้ ssm-secure และระบุ version ได้",
        "`{{resolve:ssm:IAMUserPassword:10}}` เพราะ `ssm` ใช้ได้กับ parameter ทุกชนิดรวมถึง SecureString",
        "`{{resolve:secretsmanager:IAMUserPassword:10}}` เพราะ Secrets Manager ระบุ version เป็นตัวเลขแบบเดียวกัน",
        "`{{resolve:ssm-secure:IAMUserPassword}}` เพราะ `ssm-secure` ไม่รองรับการระบุ version"
      ],
      "answerIndex": 0,
      "explanation": "SecureString ต้องใช้ `ssm-secure` และสามารถระบุเลข version ต่อท้ายได้ · `ssm` ใช้กับ String และ StringList ไม่ถอดรหัส SecureString · `secretsmanager` ใช้กับ secret ใน Secrets Manager ซึ่งค่านี้ไม่ได้อยู่ที่นั่นและ version ของมันใช้ stage/ID ไม่ใช่เลขตามนี้ · `ssm-secure` รองรับ version จึงไม่ต้องละเว้น"
    },
    {
      "q": "CodeBuild project ของทีม QA ต้องใช้ database password ระหว่างรัน integration test โดย password เก็บอยู่ใน AWS Secrets Manager ทีมต้องการให้ค่า **ไม่ถูกเปิดเผย** ในหน้า project config หรือผลของ CLI `batch-get-projects` ที่ใครมีสิทธิ์อ่าน project ก็เห็น และให้ build service role เป็นฝ่ายอ่านค่าเอง **โดยไม่ต้องเขียนสคริปต์ดึงค่าเอง** ควรตั้งค่าอย่างไร?",
      "options": [
        "กำหนด environment variable ของ project ชนิด plaintext แล้วใส่ password ในช่อง value",
        "ใช้ buildspec `env` ส่วน `secrets-manager` map secret เป็น env var และให้ service role มีสิทธิ์อ่าน secret",
        "กำหนดค่าใน `env.variables` ของ buildspec ที่ commit อยู่ใน repository ให้ build อ่านเป็น environment variable",
        "เก็บ password ใน S3 bucket ที่เข้ารหัส SSE-KMS แล้วให้ build ดาวน์โหลดไฟล์มาอ่านตอนเริ่ม phase build"
      ],
      "answerIndex": 1,
      "explanation": "`env.secrets-manager` (หรือ `parameter-store`) ใน buildspec ดึงค่าจาก Secrets Manager ตอน build โดยไม่เก็บค่าใน config ผ่าน service role ที่มีสิทธิ์อ่าน secret · plaintext env var มองเห็นได้ใน project config/CLI · `env.variables` เป็น plaintext และอยู่ใน source control · เก็บไฟล์ใน S3 ต้องเขียนสคริปต์ดาวน์โหลดและจัดการเอง ขัดข้อกำหนด และไม่ใช่ mechanism มาตรฐานของ CodeBuild สำหรับ secret"
    },
    {
      "q": "ทีม security ต้องการเข้ารหัส CloudWatch Logs ของ log group ที่มีอยู่แล้วด้วย customer managed KMS key เพื่อให้ตรงกับ compliance แต่พบว่าไม่มีตัวเลือกเปลี่ยน key ใน log group เดิมผ่าน console ทีมใช้ log group นี้กับ Lambda หลายตัวที่ส่ง log อยู่ตลอด ควรทำอย่างไร?",
      "options": [
        "ใช้ `aws logs create-log-group --kms-key-id` กับชื่อ log group เดิม เพื่อเขียนทับการตั้งค่าเข้ารหัส",
        "เปิดการเข้ารหัสด้วย KMS ที่หน้า settings ระดับ account เพื่อให้ทุก log group ถูกเข้ารหัสอัตโนมัติด้วย key นั้น",
        "ใช้ `aws logs associate-kms-key` กับ log group เดิม และอนุญาต `logs.<region>.amazonaws.com` ใน key policy",
        "ให้ execution role ของ Lambda มี `kms:GenerateDataKey` บน key แล้ว log ของ function จะถูกเข้ารหัสทันที"
      ],
      "answerIndex": 2,
      "explanation": "การเข้ารหัสด้วย KMS ผูกที่ระดับ log group และ log group เดิมใช้ `associate-kms-key` ได้ โดย key policy ต้องอนุญาต CloudWatch Logs service principal ของ region นั้น · `create-log-group` กับชื่อเดิมล้มเหลวเพราะมีอยู่แล้ว · ไม่มีการตั้งค่าระดับ account ให้ทุก log group · สิทธิ์ของ Lambda execution role ไม่ได้กำหนดการเข้ารหัส เพราะ CloudWatch Logs service เป็นผู้ใช้ key"
    },
    {
      "q": "ทีมประมวลผลข้อมูลลับของลูกค้าบน EC2 และต้องการให้ **แม้แต่ root ของ parent instance** ก็อ่านข้อมูลที่กำลังประมวลผลไม่ได้ และต้องการให้ KMS ถอดรหัสข้อมูลให้เฉพาะโค้ดที่ผ่านการ attestation ว่าเป็นอิมเมจที่ได้รับอนุญาต ควรเลือกอะไร?",
      "options": [
        "EC2 Dedicated Host ที่จำกัด physical host ให้ทีมใช้ผู้เดียว แล้วตั้ง condition ใน key policy ตาม instance ID",
        "AWS CloudHSM ที่เก็บ key ใน HSM ของทีม แล้วให้ instance เรียกใช้ผ่าน PKCS#11 เพื่อป้องกัน key จาก root",
        "KMS grants ที่ให้ instance profile ใช้ key ได้เฉพาะในช่วงประมวลผล แล้วเพิกถอนทันทีเมื่อเสร็จงาน",
        "AWS Nitro Enclaves ที่ใช้ cryptographic attestation และ condition `kms:RecipientAttestation:ImageSha384` ใน key policy"
      ],
      "answerIndex": 3,
      "explanation": "Nitro Enclaves แยก VM ที่ไม่มี network/storage ถาวรและแม้แต่ root ของ parent ก็เข้าไม่ได้ และ KMS ตรวจ attestation ผ่าน condition key `kms:RecipientAttestation:ImageSha384` (หรือ `PCR<n>`) · Dedicated Host แยกฮาร์ดแวร์ แต่ root ของ instance ยังอ่านหน่วยความจำของแอปได้ · CloudHSM ปกป้อง key แต่ไม่ได้ปกป้องข้อมูลที่ประมวลผลใน instance จาก root · grants จำกัดเวลาใช้ key แต่ไม่ได้แยกการประมวลผลหรือ attest โค้ด"
    },
    {
      "q": "องค์กรการเงินที่มีข้อกำหนด compliance เข้มต้องการ HSM แบบ **single-tenant** ที่ AWS ไม่มีสิทธิ์เข้าถึง key material เลย แต่ต้องการให้บริการ AWS อื่น เช่น S3 และ EBS ยังคงใช้ KMS API ตามปกติในการเข้ารหัสโดยใช้ key ที่อยู่ใน HSM ดังกล่าว ควรออกแบบอย่างไร?",
      "options": [
        "ใช้ CloudHSM เป็น backing ของ KMS custom key store เพื่อเก็บ key material ใน HSM ของตนเอง",
        "ใช้ customer managed key ปกติของ KMS เพราะ key material ถูกเก็บไว้ใน single-tenant HSM ของบัญชีลูกค้าอยู่แล้ว",
        "ใช้ AWS managed key (`aws/s3`, `aws/ebs`) ซึ่ง AWS สร้างไว้ใน HSM เฉพาะของบัญชีและ AWS เข้าถึง key ไม่ได้",
        "ใช้ CloudHSM แยกต่างหากเท่านั้น โดยให้ S3 และ EBS ใช้ client-side encryption ผ่าน PKCS#11 แทน KMS"
      ],
      "answerIndex": 0,
      "explanation": "KMS custom key store ที่มี CloudHSM เป็น backing ให้ key material อยู่ใน HSM single-tenant ของลูกค้า แต่ยังเรียกผ่าน KMS API ให้บริการ AWS ใช้ได้ · KMS key ปกติเก็บใน HSM แบบ multi-tenant ที่ AWS ดูแล · AWS managed key ถูกจัดการโดย AWS ไม่ใช่ single-tenant ของลูกค้า · แยก CloudHSM อย่างเดียวทำให้บริการ AWS ใช้ server-side encryption กับ key นั้นไม่ได้"
    },
    {
      "q": "ทีมสร้าง HTTPS endpoint ให้ลูกค้าเรียก API ผ่าน Application Load Balancer และต้องการป้องกันข้อมูลระหว่างทางจาก man-in-the-middle พร้อมให้ certificate ต่ออายุอัตโนมัติ **โดยไม่ต้องจัดการ private key เอง** ทีมไม่มีทีมที่ดูแล PKI ภายใน ควรเลือกบริการใดสำหรับ certificate?",
      "options": [
        "AWS KMS สร้าง asymmetric key pair แล้วนำ public key มาออก certificate ให้ ALB ใช้ใน HTTPS listener",
        "AWS Certificate Manager (ACM) สำหรับ public TLS certificate ที่ผูกกับ ALB listener และต่ออายุอัตโนมัติ",
        "AWS Secrets Manager เก็บ certificate และ private key พร้อม rotation แล้ว import เข้า ALB ด้วยตัวเอง",
        "AWS CloudHSM ที่เก็บ private key ของ certificate และ ALB offload TLS handshake ไปยัง HSM ของทีม"
      ],
      "answerIndex": 1,
      "explanation": "ACM ออกและต่ออายุ TLS certificate ให้โดยอัตโนมัติและผูกกับ ALB/CloudFront ได้โดยไม่ต้องจัดการ private key · KMS ไม่ออก TLS certificate (ไม่ใช่ CA) และไม่ได้ทำให้ ALB ใช้ key ใน TLS handshake · Secrets Manager เก็บ certificate ได้แต่ไม่ได้ออก/ต่ออายุ certificate ให้ และต้อง import เอง · CloudHSM ต้องดูแล HSM/PKI เองซึ่งขัดข้อกำหนด"
    }
  ]
};

export default topic;
