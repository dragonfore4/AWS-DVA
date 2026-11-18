import type { Topic } from "../types";

const topic: Topic = {
  "slug": "security-encryption",
  "no": "27",
  "title": "Security & Encryption",
  "subtitle": "Security & Encryption",
  "category": "security",
  "icon": "Lock",
  "summary": "KMS, envelope encryption, key policies, Parameter Store vs Secrets Manager, rotation, ACM, CloudHSM",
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
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ต้องการ **control การ rotation เอง / ปรับ key policy / import key material เอง / audit ละเอียด** ให้เลือก **Customer Managed Key**. ถ้าโจทย์แค่ต้องการ encryption พื้นฐานไม่ต้องการ control ให้ใช้ AWS Managed Key (ฟรี)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "envelope-encryption",
      "no": "03",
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
      "id": "key-policies-grants",
      "no": "04",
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
      "id": "key-rotation-multiregion",
      "no": "05",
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
            "**Imported key material / Asymmetric keys**: ต้องหมุนแบบ manual (สร้าง key ใหม่ + เปลี่ยน alias) เพราะ automatic rotation รองรับเฉพาะ symmetric ที่ KMS สร้างเอง",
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
      "id": "kms-quotas-throttling",
      "no": "06",
      "title": "KMS Request Quotas & Throttling",
      "blocks": [
        {
          "type": "paragraph",
          "text": "KMS มี **shared request quota** ต่อ region ต่อ account สำหรับ cryptographic operations เมื่อเกิน quota จะได้ error **ThrottlingException** สถานการณ์นี้พบบ่อยตอนหลายบริการ decrypt พร้อมกันจำนวนมาก"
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
      "id": "ssm-parameter-store",
      "no": "07",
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
      "no": "08",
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
      "no": "09",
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
      "id": "acm",
      "no": "11",
      "title": "AWS Certificate Manager (ACM)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**ACM** ใช้จัดการ **TLS/SSL certificate** สำหรับ encryption in-flight (HTTPS) **ออก public certificate ฟรี** และ **auto-renew** ให้ จุดที่ออกสอบคือ certificate ของ ACM ใช้กับ service ไหนได้บ้าง และ region constraint"
        },
        {
          "type": "bulletList",
          "items": [
            "Integrate กับ **ELB (ALB/NLB), CloudFront, API Gateway** — terminate TLS ที่ระดับ load balancer/edge",
            "**Public certificate ฟรี** และ AWS จัดการ renewal อัตโนมัติ (ลดความเสี่ยง cert หมดอายุ)",
            "รองรับ **import** certificate จากภายนอกได้ แต่ตัวที่ import เอง **ไม่ auto-renew** ต้อง renew เอง",
            "รองรับ **ACM Private CA** สำหรับออก private certificate ภายในองค์กร"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ACM เป็น **regional service** ต้องสร้าง cert ใน region เดียวกับ resource ที่จะใช้. แต่สำหรับ **CloudFront** certificate ต้องอยู่ใน **us-east-1 (N. Virginia)** เท่านั้น เป็นกับดักที่เจอบ่อย. นอกจากนี้ **ACM ใช้กับ EC2 โดยตรงไม่ได้** ต้องผ่าน ELB/CloudFront",
          "title": "กับดักข้อสอบ: ACM + CloudFront ต้องอยู่ us-east-1"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ต้องการ **HTTPS บน ALB/CloudFront/API Gateway แบบ managed + auto-renew + ฟรี** ให้ตอบ **ACM public certificate**. ถ้าต้องการ private internal CA ให้ตอบ **ACM Private CA**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "kms-s3-extras",
      "title": "KMS & S3: ข้อควรรู้เพิ่มเติม",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "**ECC key** ใช้ได้เฉพาะ **sign / verify** (ไม่ใช้ encrypt/decrypt) ส่วน **RSA** ใช้ encrypt/decrypt หรือ sign/verify อย่างใดอย่างหนึ่งต่อ key",
            "บังคับ **HTTPS** กับ S3 ด้วย bucket policy condition **`aws:SecureTransport: false` -> Deny**",
            "EC2/Lambda ที่อ่าน object แบบ **SSE-KMS** ต้องมีสิทธิ์ **s3:GetObject** และ **kms:Decrypt** บน key ด้วย",
            "เข้ารหัส **CloudWatch Logs log group** ด้วย KMS ผ่าน `associate-kms-key`"
          ]
        }
      ],
      "no": "12"
    }
  ],
  "questions": [
    {
      "q": "แอปต้องเข้ารหัสไฟล์ขนาด 500 MB ก่อนเก็บลง S3 โดยใช้ KMS key. วิธีใดถูกต้องที่สุด?",
      "options": [
        "เรียก KMS Encrypt API ส่งทั้งไฟล์เข้าไปเข้ารหัสโดยตรง",
        "ใช้ GenerateDataKey เพื่อรับ data key แล้วเข้ารหัสไฟล์ฝั่ง client (envelope encryption)",
        "เก็บ KMS key ไว้ใน Parameter Store แล้วใช้เข้ารหัสฝั่ง client",
        "Disable automatic rotation แล้วเรียก Encrypt หลายครั้ง"
      ],
      "answerIndex": 1,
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
        "Disable the key",
        "ลบ alias ที่ชี้ไปยัง key"
      ],
      "answerIndex": 2,
      "explanation": "Disable key หยุดใช้งานได้ทันทีและ enable กลับมาได้ภายหลัง. KMS ไม่อนุญาตลบทันที (ต้อง schedule 7-30 วัน) ดังนั้น A ช้าและ B เป็นไปไม่ได้. การลบ alias ไม่ได้หยุดการใช้ key เพราะยังเรียกผ่าน key ID/ARN ได้."
    },
    {
      "q": "Application เรียก KMS Decrypt ถี่มากภายใต้โหลดสูงจนได้ ThrottlingException บ่อย ทางเลือกใดช่วยลดปัญหาได้ดีที่สุดเชิงสถาปัตยกรรม?",
      "options": [
        "เปลี่ยนไปใช้ asymmetric key แทน symmetric key",
        "ใช้ Data Key Caching ใน AWS Encryption SDK เพื่อลดจำนวน KMS API calls",
        "เปลี่ยน key เป็น Multi-Region Key",
        "ตั้ง automatic key rotation ให้ถี่ขึ้น"
      ],
      "answerIndex": 1,
      "explanation": "Data Key Caching reuse data key เดิม ลดจำนวน call ไปที่ KMS โดยตรง จึงลด throttling และต้นทุน (อาจรวมกับ exponential backoff และขอเพิ่ม quota). A/C/D ไม่เกี่ยวกับการลด request rate ไปที่ KMS."
    },
    {
      "q": "ต้องการ automatic rotation ของ RDS database credentials ทุก 30 วัน โดยไม่ต้องเขียน rotation logic เอง ควรใช้บริการใด?",
      "options": [
        "SSM Parameter Store SecureString",
        "AWS Secrets Manager",
        "KMS Customer Managed Key rotation",
        "ACM Private CA"
      ],
      "answerIndex": 1,
      "explanation": "Secrets Manager มี automatic rotation ผ่าน Lambda และมี native integration กับ RDS พร้อม rotation template ให้ จึงไม่ต้องเขียน logic เอง. Parameter Store ไม่มี rotation ในตัว. KMS rotation หมุน encryption key ไม่ใช่ DB credential. ACM เป็นเรื่อง TLS certificate."
    },
    {
      "q": "โจทย์: ต้องเก็บ application config และ secret จำนวนมาก เน้น cost-effective ที่สุด และ 'ไม่ต้องการ' automatic rotation. ควรใช้อะไร?",
      "options": [
        "AWS Secrets Manager เพราะปลอดภัยที่สุด",
        "SSM Parameter Store (SecureString) เพราะถูกกว่าและไม่ต้องการ rotation",
        "CloudHSM",
        "เก็บใน environment variable ของ Lambda แบบ plaintext"
      ],
      "answerIndex": 1,
      "explanation": "เมื่อเน้นต้นทุนและไม่ต้องการ rotation, Parameter Store SecureString ถูกกว่า Secrets Manager มาก (Standard tier ฟรี) และเข้ารหัสด้วย KMS. A เป็นกับดัก cost. C แพงและ overkill. D ไม่ปลอดภัย."
    },
    {
      "q": "การดึงค่า SecureString จาก Parameter Store แล้วได้ค่าที่ยังเป็น ciphertext เกิดจากสาเหตุใด?",
      "options": [
        "ไม่ได้ใส่ flag --with-decryption ตอน get-parameter",
        "Parameter อยู่ใน Advanced tier",
        "Parameter ถูกเก็บเป็น StringList",
        "KMS key ถูก disable เกิน 30 วัน"
      ],
      "answerIndex": 0,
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
        "AWS KMS AWS Managed Key",
        "AWS KMS Customer Managed Key",
        "AWS CloudHSM",
        "SSM Parameter Store Advanced tier"
      ],
      "answerIndex": 2,
      "explanation": "CloudHSM เป็น single-tenant dedicated HSM (FIPS 140-2 Level 3) ที่ลูกค้า control key เองทั้งหมด AWS เข้าไม่ถึง. KMS เป็น multi-tenant managed (AWS ดูแล infrastructure). Parameter Store ไม่ใช่ HSM."
    },
    {
      "q": "ต้องการให้ CloudFront ใช้ HTTPS ด้วย custom domain certificate ที่ออกโดย ACM ต้องสร้าง certificate ใน region ใด?",
      "options": [
        "region เดียวกับ S3 origin",
        "us-east-1 (N. Virginia)",
        "region ใดก็ได้ที่ใกล้ผู้ใช้ที่สุด",
        "ap-southeast-1 เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "ACM certificate ที่จะใช้กับ CloudFront ต้องอยู่ใน us-east-1 เสมอ (เป็นกับดักข้อสอบที่พบบ่อย) เพราะ CloudFront เป็น global service ที่ดึง cert จาก us-east-1. region อื่นใช้ไม่ได้กับ CloudFront."
    },
    {
      "q": "ข้อใดอธิบาย Key Policy ของ KMS ได้ถูกต้องที่สุด?",
      "options": [
        "IAM policy เพียงอย่างเดียวสามารถให้สิทธิ์ใช้ key ได้แม้ key policy จะปฏิเสธ",
        "ถ้าไม่มี key policy ที่อนุญาต จะไม่มีใครเข้าถึง key ได้เลย",
        "Key policy ใช้ได้เฉพาะ symmetric key เท่านั้น",
        "Key policy เป็น identity-based policy ที่ติดกับ user"
      ],
      "answerIndex": 1,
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
        "เพิ่ม IAM inline policy ให้ root",
        "ใช้ KMS Grants",
        "เปลี่ยนเป็น asymmetric key",
        "Schedule key deletion"
      ],
      "answerIndex": 1,
      "explanation": "KMS Grants ให้ delegate การใช้ key แบบ temporary/programmatic ได้โดยไม่ต้องแก้ key policy และ revoke/retire ได้เมื่อเลิกใช้ เหมาะกับ AWS services ที่ต้อง encrypt/decrypt แทนเรา."
    },
    {
      "q": "เมื่อ Customer Managed Key ถูกหมุน (automatic rotation) ข้อใดถูกต้อง?",
      "options": [
        "Key ID และ ARN เปลี่ยนใหม่ ต้องอัปเดต reference ทุกที่",
        "ciphertext เก่าถอดไม่ได้อีกต่อไป",
        "Key ID และ ARN เดิมไม่เปลี่ยน และ ciphertext เก่ายังถอดได้",
        "ต้อง re-encrypt ข้อมูลทั้งหมดด้วยตนเองทันที"
      ],
      "answerIndex": 2,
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
        "Data Key Caching ของ AWS Encryption SDK พร้อมตั้ง max age/max messages/max bytes",
        "Disable automatic rotation",
        "เพิ่มขนาด key เป็น AES-512"
      ],
      "answerIndex": 1,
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
        "Plaintext data key และ encrypted data key",
        "เฉพาะ plaintext data key",
        "Public key และ private key"
      ],
      "answerIndex": 1,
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
        "Deny เมื่อ aws:SecureTransport เป็น false",
        "Allow เมื่อ aws:MultiFactorAuthPresent",
        "เปิด Versioning",
        "เปิด Transfer Acceleration"
      ],
      "answerIndex": 0,
      "explanation": "Condition **aws:SecureTransport** = false ใช้ตรวจว่า request ไม่ได้ผ่าน TLS ใช้คู่กับ Deny เพื่อบังคับ HTTPS"
    }
  ]
};

export default topic;
