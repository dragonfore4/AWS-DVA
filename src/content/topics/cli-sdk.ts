import type { Topic } from "../types";

const topic: Topic = {
  "slug": "cli-sdk",
  "no": "09",
  "title": "AWS Fundamentals: CLI, SDK & IAM",
  "subtitle": "CLI Profiles, SDK, IMDS, Credentials Chain, Exponential Backoff และ SigV4 สำหรับ DVA-C03",
  "category": "foundations",
  "icon": "KeyRound",
  "summary": "หัวข้อนี้ครอบคลุมพื้นฐานสำคัญของการพัฒนาบน AWS ที่ออกสอบ DVA-C03 บ่อย ได้แก่ EC2 Instance Metadata Service (IMDS) สำหรับดึง IAM role credentials โดยไม่ต้องเก็บ access key, IMDSv1 vs IMDSv2 (token-based), การจัดการ AWS CLI named profiles และ MFA ผ่าน STS, ภาพรวม AWS SDK, ลำดับ Default Credentials Provider Chain (env vars ก่อน profile ก่อน instance role), กลยุทธ์ Exponential Backoff + jitter เมื่อเจอ throttling/5xx, Service Quotas และการลงนาม request ด้วย Signature v4 (SigV4) จุดที่ออกสอบเน้นคือลำดับ credentials chain, เงื่อนไขการ retry (5xx/throttling retry แต่ 4xx ไม่ retry), token-based IMDSv2 และความเข้าใจว่า SDK/CLI ทำ SigV4 signing ให้อัตโนมัติ",
  "readMin": 22,
  "sections": [
    {
      "id": "imds",
      "no": "01",
      "title": "EC2 Instance Metadata Service (IMDS)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**EC2 Instance Metadata Service (IMDS)** ให้ EC2 instance \"ถามข้อมูลของตัวเอง\" ได้ เช่น instance-id หรือ AZ โดยไม่ต้องมี IAM permission"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ URL พิเศษ (**link-local address** = IP ที่ใช้ได้เฉพาะภายในเครื่อง/เครือข่ายท้องถิ่น) คือ **http://169.254.169.254/latest/meta-data**",
            "URL นี้เปิดได้จากภายใน instance เท่านั้น เข้าจากภายนอกไม่ได้"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**/latest/meta-data/** - ข้อมูล instance เช่น instance-id, hostname, AMI id, security groups",
            "**/latest/user-data** - ข้อมูล user data ที่ใส่ตอน launch (เช่น bootstrap script)",
            "**/latest/meta-data/iam/security-credentials/<role-name>** - ดึง **IAM Role credentials**",
            "สิ่งที่สำคัญที่สุดสำหรับ developer: ดึง **IAM role credentials ได้โดยไม่ต้องใส่ access key** ในโค้ดเลย"
          ]
        },
        {
          "type": "code",
          "text": "# IMDSv1 - เรียกตรงๆ (legacy)\ncurl http://169.254.169.254/latest/meta-data/\n\n# ดึงชื่อ role ที่ attach อยู่\ncurl http://169.254.169.254/latest/meta-data/iam/security-credentials/\n\n# ดึง temporary credentials ของ role นั้น (คืนค่าเป็น JSON: AccessKeyId, SecretAccessKey, Token)\ncurl http://169.254.169.254/latest/meta-data/iam/security-credentials/MyEC2Role",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดักข้อสอบ: IMDS ให้ **temporary credentials** ของ role ได้ แต่**ดู IAM policy ของ role ไม่ได้**. credentials ชุดนี้เปลี่ยนเองอัตโนมัติ (rotate) ไม่ใช่ access key ถาวร"
        }
      ]
    },
    {
      "id": "imds-versions",
      "no": "02",
      "title": "IMDSv1 vs IMDSv2 (Token-based)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "AWS แนะนำให้ใช้ **IMDSv2** เพราะปลอดภัยกว่า. IMDSv2 เป็น **token-based**: ต้องขอ **session token** ก่อน แล้วค่อยเอา token ไปแนบในทุก request. วิธีนี้กันการโจมตีแบบ **SSRF** (หลอกให้แอปบน instance ยิง request ไปหา IMDS แทนผู้โจมตี)"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "IMDSv1",
            "IMDSv2"
          ],
          "rows": [
            [
              "วิธีเรียก",
              "GET ตรงๆ ได้เลย",
              "ต้อง PUT ขอ token ก่อน แล้วใช้ token ใน GET"
            ],
            [
              "Token",
              "ไม่ต้องใช้",
              "ต้องมี session token (มี TTL)"
            ],
            [
              "ความปลอดภัย",
              "ต่ำกว่า เสี่ยง SSRF",
              "สูงกว่า ป้องกัน SSRF ได้"
            ],
            [
              "URL",
              "169.254.169.254",
              "169.254.169.254 (เดียวกัน)"
            ],
            [
              "Protocol",
              "HTTP",
              "HTTP (เหมือนกัน)"
            ]
          ]
        },
        {
          "type": "code",
          "text": "# IMDSv2 - Step 1: ขอ token (PUT) พร้อมกำหนด TTL\nTOKEN=$(curl -X PUT \"http://169.254.169.254/latest/api/token\" \\\n  -H \"X-aws-ec2-metadata-token-ttl-seconds: 21600\")\n\n# IMDSv2 - Step 2: ใช้ token ใน GET request ทุกครั้ง\ncurl http://169.254.169.254/latest/meta-data/profile \\\n  -H \"X-aws-ec2-metadata-token: $TOKEN\"",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำข้อสอบ: IMDSv2 = **PUT เพื่อขอ token ก่อน** -> ใช้ token (header X-aws-ec2-metadata-token) ใน GET ความแตกต่างไม่ใช่ HTTPS หรือ URL แต่เป็น token-based เพื่อกัน SSRF"
        }
      ]
    },
    {
      "id": "cli-profiles",
      "no": "03",
      "title": "AWS CLI Named Profiles",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Named Profiles** ช่วยให้ใช้หลายบัญชี/หลายชุด credentials บนเครื่องเดียว. ข้อมูลเก็บใน 2 ไฟล์: **~/.aws/credentials** (access key) และ **~/.aws/config** (region/output). เวลาใช้ ให้เลือก profile ด้วย flag **--profile**"
        },
        {
          "type": "code",
          "text": "# ~/.aws/credentials\n[default]\naws_access_key_id = AKIA_DEFAULT_XXXX\naws_secret_access_key = wJalrXUtnXXXX\n\n[prod-account]\naws_access_key_id = AKIA_PROD_XXXX\naws_secret_access_key = abc123XXXX\n\n# ~/.aws/config\n[default]\nregion = us-east-1\noutput = json\n\n# หมายเหตุ: profile ที่ไม่ใช่ default ต้องขึ้นต้นด้วยคำว่า profile\n[profile prod-account]\nregion = ap-southeast-1\noutput = json",
          "lang": "ini"
        },
        {
          "type": "code",
          "text": "# ใช้ profile เฉพาะ\naws s3 ls --profile prod-account\n\n# ตั้งค่า profile ใหม่แบบ interactive\naws configure --profile prod-account",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "จุดที่คนพลาด: ในไฟล์ ~/.aws/config สำหรับ profile ที่ไม่ใช่ default ต้องเขียนหัวข้อเป็น [profile name] (มีคำว่า profile นำหน้า) แต่ในไฟล์ ~/.aws/credentials ใช้แค่ [name]"
        }
      ]
    },
    {
      "id": "cli-mfa",
      "no": "04",
      "title": "AWS CLI with MFA",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ถ้า policy บังคับ **MFA** ตอนเรียก API เราต้องขอ **temporary credentials** ที่ผ่าน MFA ก่อน. ใช้คำสั่ง **aws sts get-session-token** แล้วใส่ MFA device กับรหัส 6 หลัก"
        },
        {
          "type": "code",
          "text": "aws sts get-session-token \\\n  --serial-number arn:aws:iam::123456789012:mfa/my-user \\\n  --token-code 123456 \\\n  --duration-seconds 3600\n\n# ผลลัพธ์ที่ได้ (นำไปตั้งเป็น temporary credentials):\n# {\n#   \"Credentials\": {\n#     \"AccessKeyId\": \"ASIA...\",\n#     \"SecretAccessKey\": \"...\",\n#     \"SessionToken\": \"...\",      <-- ต้องใช้ SessionToken ด้วย\n#     \"Expiration\": \"2026-06-09T...\"\n#   }\n# }",
          "lang": "bash"
        },
        {
          "type": "bulletList",
          "items": [
            "**--serial-number** = ARN ของ MFA device (หรือ serial number สำหรับ hardware token)",
            "**--token-code** = รหัส 6 หลักจากแอป MFA (เช่น Google Authenticator)",
            "ผลลัพธ์มี **SessionToken** ที่ต้องใส่ด้วยเสมอเมื่อใช้ temporary credentials",
            "temporary credentials เริ่มต้นด้วย **ASIA** (ต่างจาก long-term key ที่ขึ้นต้น AKIA)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เกร็ดสอบ: temporary credentials จาก STS จะมี **SessionToken** เสมอ ถ้าลืมตั้ง AWS_SESSION_TOKEN จะเจอ error แม้ access key ถูกต้อง"
        }
      ]
    },
    {
      "id": "sdk-overview",
      "no": "05",
      "title": "AWS SDK Overview - เรียก API แบบ Programmatic",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS SDK (Software Development Kit)** คือชุด library สำหรับเรียก **AWS API** จากในโค้ดของแอป แทนการคลิกใน Console หรือพิมพ์ CLI. เช่น โค้ด Python เรียก `put_item` เพื่อเขียนข้อมูลลง DynamoDB ได้เลย"
        },
        {
          "type": "bulletList",
          "items": [
            "มีให้ใช้**หลายภาษา**: Java, Python (**boto3**), JavaScript/Node.js, .NET, Go, Ruby, PHP, C++",
            "ต้องระบุ **default region** เสมอ (ถ้าไม่ระบุบางภาษาจะ default เป็น us-east-1)",
            "ต้องจัดการ **credentials** เพื่อให้ SDK รู้ว่าใครเป็นผู้เรียก (มักผ่าน credentials provider chain)",
            "**AWS CLI สร้างขึ้นบน AWS SDK for Python (boto3)** - นี่คือเกร็ดที่ออกสอบได้"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "ใช้ SDK เมื่อต้องการฝังการเรียก AWS API ลงในแอปพลิเคชันของคุณ ส่วน CLI เหมาะกับงาน scripting/automation บน command line"
        }
      ]
    },
    {
      "id": "credentials-chain",
      "no": "06",
      "title": "Default Credentials Provider Chain",
      "blocks": [
        {
          "type": "paragraph",
          "text": "SDK/CLI หา credentials ตาม **ลำดับ (chain)** ที่ตายตัว แล้ว**ใช้ชุดแรกที่เจอ** (ชุดหลังจากนั้นไม่ถูกดู). ลำดับนี้เป็นกับดักข้อสอบยอดนิยม ต้องจำให้ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "1. **Command line options** (เช่น --region, --profile) [สำหรับ CLI]",
            "2. **Environment variables** - AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_SESSION_TOKEN",
            "3. **CLI credentials/config file** - ~/.aws/credentials และ ~/.aws/config",
            "4. **Container credentials** - สำหรับ ECS tasks (task role)",
            "5. **EC2 Instance Profile credentials** - ผ่าน IMDS (ลำดับสุดท้าย)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดักข้อสอบสุดคลาสสิก: EC2 มี IAM Role และมี **environment variables** (ตัวแปรสภาพแวดล้อมของเครื่อง) ของ IAM user ตั้งไว้ด้วย — ใช้ชุดไหน? คำตอบอยู่ในรายการข้างล่าง"
        },
        {
          "type": "bulletList",
          "items": [
            "SDK จะใช้ **environment variables ก่อน** เพราะอยู่ลำดับสูงกว่า instance role",
            "ถ้า env vars สิทธิ์ไม่พอ จะได้ AccessDenied ทั้งที่ role มีสิทธิ์"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "แนวทางที่ปลอดภัยที่สุดบน EC2/ECS/Lambda คือ **ใช้ IAM Roles** อย่าใส่ access key ใน env vars หรือไฟล์ เพราะ role ให้ temporary credentials ที่ rotate อัตโนมัติและไม่มี secret ค้างในระบบ"
        }
      ]
    },
    {
      "id": "backoff-retries",
      "no": "07",
      "title": "Exponential Backoff, Retries & Service Quotas",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ถ้า API call ล้มเหลวเพราะ **throttling** (ถูกจำกัดอัตราเรียก เช่น ThrottlingException) หรือ **5xx Server Error** ให้ retry ด้วย **Exponential Backoff**"
        },
        {
          "type": "bulletList",
          "items": [
            "**Exponential Backoff** = retry โดยเว้นระยะรอ แปลว่ารอนานขึ้นเท่าตัวทุกครั้ง (เช่น 1s, 2s, 4s, 8s...)",
            "เพิ่ม **jitter** (เวลาสุ่มเล็กน้อย) เพื่อไม่ให้ client ทุกตัว retry พร้อมกัน"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "ประเภท Error",
            "ตัวอย่าง",
            "ควร Retry?"
          ],
          "rows": [
            [
              "4xx Client Error",
              "400 Bad Request, 403 AccessDenied",
              "ไม่ retry (แก้ที่ฝั่ง client)"
            ],
            [
              "Throttling (มักเป็น 4xx)",
              "ThrottlingException, ProvisionedThroughputExceeded",
              "retry ด้วย exponential backoff"
            ],
            [
              "5xx Server Error",
              "500, 503 Service Unavailable",
              "retry ด้วย exponential backoff"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "ส่วนนี้สรุปว่า ใครเป็นคนทำ backoff, error แบบไหนไม่ควร retry และถ้าชน limit จริงต้องทำอย่างไร:"
        },
        {
          "type": "bulletList",
          "items": [
            "**SDK ทำ exponential backoff ให้อัตโนมัติ** สำหรับ throttling และ 5xx (built-in retry) ปรับ max attempts ได้",
            "ถ้าเรียก API โดยตรง (ไม่ผ่าน SDK) ต้อง implement backoff + jitter เอง",
            "**4xx client errors ทั่วไปไม่ควร retry** เพราะ retry ไปก็ผิดเหมือนเดิม (ยกเว้น throttling)",
            "**jitter** ช่วยกัน thundering herd (client หลายตัว retry พร้อมกัน)",
            "error เกิดเป็นครั้งคราว (intermittent) -> ใช้ exponential backoff",
            "error เกิดต่อเนื่องเพราะชน limit จริง (consistent) -> ขอเพิ่ม limit ผ่าน **Service Quotas** console/API",
            "**Service Quotas** แจ้งเตือนก่อนชน quota ได้",
            "วิธีง่าย: หน้า Service Quotas มีปุ่มสร้าง **CloudWatch alarm** ให้",
            "วิธีสร้างเอง: ใช้ usage metric ด้วย metric math `m1/SERVICE_QUOTA(m1)*100` แล้วตั้ง alarm เมื่อเกิน 80% (ส่งเข้า SNS)",
            "เป้าหมาย: รู้ล่วงหน้าว่าต้องขอเพิ่ม quota หรือปิด resource ที่ไม่ใช้ (เช่น Lambda concurrent executions)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดักข้อสอบ: อย่าเลือกคำตอบที่ retry ทุก error รวมถึง 4xx หรือ retry ทันทีรัวๆ คำตอบที่ถูกคือ exponential backoff + jitter เฉพาะ throttling/5xx เท่านั้น"
        }
      ]
    },
    {
      "id": "sigv4",
      "no": "08",
      "title": "AWS Signature Version 4 (SigV4)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Signature v4 (SigV4)** คือการ **ลงนาม (sign)** HTTP request ด้วย AWS credentials ทุกครั้งที่เรียก AWS API. ทำเพื่อ 2 อย่าง: พิสูจน์ว่าใครเป็นคนเรียก (**authentication**) และยืนยันว่า request **ไม่ถูกแก้ระหว่างทาง** (**integrity**)"
        },
        {
          "type": "bulletList",
          "items": [
            "ทำไมต้อง sign: เพื่อให้ AWS รู้ว่าใครเป็นคนเรียกและป้องกันการปลอมแปลง request",
            "**ใช้ AWS CLI หรือ SDK -> SigV4 signing ทำให้อัตโนมัติ** (transparent) ไม่ต้อง sign เอง",
            "ส่ง signature ได้ 2 ทาง: ผ่าน **Authorization HTTP header** หรือผ่าน **query string** (เช่น X-Amz-Signature ใน S3 pre-signed URL)",
            "จำเป็นต้อง sign เอง**เฉพาะกรณีเรียก API ด้วย raw HTTP** (เช่น curl, Postman) โดยไม่ผ่าน SDK/CLI"
          ]
        },
        {
          "type": "code",
          "text": "# ตัวอย่าง SigV4 ผ่าน Authorization header\nAuthorization: AWS4-HMAC-SHA256\n  Credential=AKIAIOSFODNN7EXAMPLE/20260609/us-east-1/s3/aws4_request,\n  SignedHeaders=host;range;x-amz-date,\n  Signature=fe5f80f77d5fa3beca038a248ff027d0445342fe2855ddc963176630326f1024\n\n# หรือผ่าน query string (S3 pre-signed URL)\n# https://bucket.s3.amazonaws.com/key?X-Amz-Algorithm=AWS4-HMAC-SHA256\n#   &X-Amz-Credential=...&X-Amz-Signature=...",
          "lang": "http"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เกร็ดสอบ: ถ้าโจทย์ถามว่าจะเรียก AWS API จาก HTTP client ทั่วไป (ไม่ใช่ SDK) ต้องทำอะไร -> คำตอบคือ **sign request ด้วย SigV4** ส่วนเมื่อใช้ SDK/CLI การ sign เป็นอัตโนมัติอยู่แล้ว"
        }
      ]
    },
    {
      "id": "cli-dry-run",
      "no": "09",
      "title": "CLI: --dry-run & ตรวจสอบสิทธิ์",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เมื่อคำสั่ง CLI ล้มเหลวด้วยปัญหาสิทธิ์ มีเครื่องมือ 3 อย่างช่วยตรวจ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**`--dry-run`** (เช่น `aws ec2 run-instances --dry-run`): ทดสอบว่า **มีสิทธิ์** ทำคำสั่งนั้นหรือไม่ **โดยไม่ลงมือทำจริง** — ถ้ามีสิทธิ์จะได้ error **`DryRunOperation`**, ถ้าไม่มีสิทธิ์ได้ **`UnauthorizedOperation`**",
            "**`aws sts decode-authorization-message --encoded-message <msg>`**: ถอดรหัสข้อความ error ที่ถูกเข้ารหัส เพื่อดูว่าถูกปฏิเสธเพราะ policy ใด (ต้องมีสิทธิ์ `sts:DecodeAuthorizationMessage`)",
            "**IAM Policy Simulator**: ทดสอบผลของ policy ก่อนนำไปใช้จริง"
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "แอปพลิเคชันรันบน EC2 instance และต้องเรียกใช้ AWS API (เช่น S3) วิธีที่เป็น best practice ที่สุดในการจัดการ credentials คืออะไร?",
      "options": [
        "Hardcode access key และ secret key ไว้ในโค้ด",
        "เก็บ access key ในไฟล์ environment variable บน instance",
        "Attach IAM Role เข้ากับ EC2 instance แล้วให้ SDK ดึง temporary credentials ผ่าน IMDS",
        "สร้าง IAM user ใหม่สำหรับแต่ละ instance แล้วใส่ key ลงใน ~/.aws/credentials"
      ],
      "answerIndex": 2,
      "explanation": "Best practice คือ Attach IAM Role เข้ากับ EC2 instance โดยตรง SDK/CLI จะดึง temporary credentials อัตโนมัติผ่าน EC2 Instance Metadata Service (IMDS) ที่ http://169.254.169.254 โดยไม่ต้องเก็บ access key ใดๆ บน instance ซึ่งปลอดภัยที่สุดและ credentials หมุนเวียน (rotate) อัตโนมัติ"
    },
    {
      "q": "URL ที่ใช้สำหรับเข้าถึง EC2 Instance Metadata Service (IMDS) คือข้อใด?",
      "options": [
        "http://127.0.0.1/latest/meta-data",
        "https://metadata.aws.amazon.com/latest",
        "http://10.0.0.1/latest/meta-data",
        "http://169.254.169.254/latest/meta-data"
      ],
      "answerIndex": 3,
      "explanation": "IMDS เข้าถึงได้ที่ link-local address http://169.254.169.254/latest/meta-data เป็น IP พิเศษที่เข้าถึงได้จากภายใน instance เท่านั้น ไม่สามารถเข้าถึงจากภายนอกได้ ส่วน /latest/user-data ใช้ดึง user data"
    },
    {
      "q": "ความแตกต่างหลักระหว่าง IMDSv1 และ IMDSv2 คืออะไร?",
      "options": [
        "IMDSv2 ใช้ HTTPS ส่วน IMDSv1 ใช้ HTTP",
        "IMDSv1 รองรับ IPv6 ส่วน IMDSv2 ไม่รองรับ",
        "IMDSv2 เป็น token-based (ต้อง PUT เพื่อขอ session token ก่อน แล้วใช้ token ใน GET request) เพื่อป้องกัน SSRF",
        "IMDSv2 ใช้ URL ต่างกันคือ http://169.254.169.253"
      ],
      "answerIndex": 2,
      "explanation": "IMDSv2 มีความปลอดภัยมากกว่าโดยใช้ token-based approach ต้องเรียก PUT request เพื่อขอ session token ก่อน (พร้อมระบุ TTL ผ่าน header X-aws-ec2-metadata-token-ttl-seconds) แล้วจึงใช้ token นั้นใน GET request ทุกครั้ง ช่วยป้องกันการโจมตีแบบ SSRF (Server-Side Request Forgery) ทั้งสองเวอร์ชันใช้ HTTP และ URL เดียวกัน"
    },
    {
      "q": "ลำดับของ Default Credentials Provider Chain ใน AWS SDK for Java เริ่มต้นค้นหา credentials จากที่ใดก่อน?",
      "options": [
        "IAM Role ของ EC2 instance ผ่าน IMDS",
        "Java system properties (aws.accessKeyId)",
        "ไฟล์ ~/.aws/credentials (default profile)",
        "Environment variables (AWS_ACCESS_KEY_ID)"
      ],
      "answerIndex": 3,
      "explanation": "ใน AWS SDK for Java ลำดับ credentials provider chain คือ: 1) Java system properties, 2) Environment variables (AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY), 3) ไฟล์ credentials profile, 4) Amazon ECS container credentials, 5) EC2 Instance Profile (IMDS) อย่างไรก็ตาม ในบริบทกว้างของ CLI/SDK environment variables มาก่อน profile และ instance role เสมอ (ในตัวเลือกที่ให้มา env vars มาก่อน)"
    },
    {
      "q": "Developer รันแอปบน EC2 ที่มี IAM Role attached แต่ก็ตั้งค่า environment variables AWS_ACCESS_KEY_ID และ AWS_SECRET_ACCESS_KEY ของ IAM user ที่มีสิทธิ์น้อยไว้ด้วย แอปจะใช้ credentials ชุดใด?",
      "options": [
        "IAM Role ของ EC2 instance เพราะปลอดภัยกว่า",
        "ผสมสิทธิ์ทั้งสองชุดเข้าด้วยกัน",
        "แอปจะ error เพราะมี credentials ขัดแย้งกัน",
        "Environment variables เพราะอยู่ลำดับสูงกว่าใน credentials provider chain"
      ],
      "answerIndex": 3,
      "explanation": "ตาม Default Credentials Provider Chain, environment variables มีลำดับความสำคัญสูงกว่า EC2 Instance Role (IMDS) ดังนั้นแอปจะใช้ credentials จาก environment variables เป็นกับดักข้อสอบยอดนิยม คำตอบคือมันใช้ env vars ไม่ใช่ instance role และอาจทำให้เกิด AccessDenied ถ้า env vars นั้นสิทธิ์ไม่พอ"
    },
    {
      "q": "แอปพลิเคชันที่เขียนกับ DynamoDB ได้รับ error 'ProvisionedThroughputExceededException' (throttling) แนวทางที่ถูกต้องที่สุดในการจัดการคืออะไร?",
      "options": [
        "Retry ทันทีติดต่อกันให้เร็วที่สุดจนกว่าจะสำเร็จ",
        "หยุดส่ง request ทั้งหมดและ fail แอปทันที",
        "เปลี่ยนไปใช้ access key อื่นแล้ว retry",
        "ใช้ Exponential Backoff พร้อม jitter ในการ retry"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อเจอ throttling เช่น ProvisionedThroughputExceededException ควรใช้ Exponential Backoff (เพิ่มเวลา wait แบบทวีคูณระหว่างการ retry แต่ละครั้ง) พร้อมเพิ่ม jitter (random) เพื่อกระจาย load การ retry ทันทีรัวๆ จะยิ่งทำให้ throttling หนักขึ้น SDK ส่วนใหญ่ทำ exponential backoff ให้อัตโนมัติสำหรับ throttling errors"
    },
    {
      "q": "ในการทำ retry กับ AWS API errors ข้อใดถูกต้องเกี่ยวกับ Exponential Backoff?",
      "options": [
        "ควร retry ทั้ง 4xx client errors และ 5xx server errors เสมอ",
        "ควร retry เฉพาะ 5xx server errors และ throttling แต่ไม่ retry 4xx client errors (ยกเว้น throttling)",
        "ควร retry เฉพาะ 4xx errors เท่านั้น",
        "ไม่ควร retry error ใดๆ เลยเพราะจะทำให้ load เพิ่ม"
      ],
      "answerIndex": 1,
      "explanation": "ควรทำ Exponential Backoff/retry สำหรับ 5xx Server Errors และ throttling errors (เช่น ThrottlingException) แต่ไม่ควร retry 4xx Client Errors ทั่วไป (เช่น 400 Bad Request, 403 AccessDenied) เพราะเป็นความผิดพลาดของฝั่ง client ที่ retry ไปก็ไม่สำเร็จ ข้อยกเว้นคือ throttling ที่แม้เป็น 4xx แต่ควร retry"
    },
    {
      "q": "Developer ต้องการใช้ AWS CLI กับหลายบัญชี/หลาย credentials บนเครื่องเดียว วิธีที่เหมาะสมคือ?",
      "options": [
        "ติดตั้ง AWS CLI หลายเวอร์ชันแยกกัน",
        "ใช้ Named Profiles ในไฟล์ ~/.aws/config และ ~/.aws/credentials แล้วระบุ --profile",
        "แก้ environment variable ทุกครั้งที่สลับบัญชี",
        "ต้องใช้คนละเครื่องสำหรับแต่ละบัญชี"
      ],
      "answerIndex": 1,
      "explanation": "AWS CLI รองรับ Named Profiles โดยกำหนดได้ในไฟล์ ~/.aws/credentials (เก็บ key) และ ~/.aws/config (เก็บ region/output) จากนั้นใช้ flag --profile <name> เพื่อเลือก profile ที่ต้องการในแต่ละคำสั่ง ทำให้จัดการหลายบัญชีบนเครื่องเดียวได้สะดวก"
    },
    {
      "q": "องค์กรบังคับใช้ MFA สำหรับการเรียก API ผ่าน CLI Developer ต้องทำอย่างไรเพื่อรับ temporary credentials ที่ผ่าน MFA?",
      "options": [
        "เพิ่ม MFA code ลงในไฟล์ ~/.aws/credentials โดยตรง",
        "ใช้ aws configure แล้วใส่ MFA code แทน secret key",
        "เรียก aws sts get-session-token พร้อมระบุ --serial-number (MFA ARN) และ --token-code",
        "MFA ใช้ได้เฉพาะ Console ไม่รองรับ CLI"
      ],
      "answerIndex": 2,
      "explanation": "ใช้คำสั่ง aws sts get-session-token โดยระบุ --serial-number (ARN ของ MFA device) และ --token-code (รหัส 6 หลักจาก MFA) STS จะคืน temporary credentials (AccessKeyId, SecretAccessKey, SessionToken) ที่ผ่าน MFA แล้ว นำไปใช้เรียก API ต่อได้"
    },
    {
      "q": "AWS Signature Version 4 (SigV4) ทำหน้าที่อะไรในการเรียก AWS API?",
      "options": [
        "เข้ารหัส request body ทั้งหมดด้วย AES-256",
        "บีบอัด request เพื่อลด bandwidth",
        "ลงนาม (sign) request ด้วย credentials เพื่อพิสูจน์ตัวตนและความถูกต้องของ request",
        "แปลง request เป็น GraphQL format"
      ],
      "answerIndex": 2,
      "explanation": "SigV4 เป็นกระบวนการลงนาม (signing) HTTP request ด้วย AWS credentials เพื่อให้ AWS ตรวจสอบได้ว่า request มาจากผู้ที่มีสิทธิ์จริง (authentication) และ request ไม่ถูกแก้ไขระหว่างทาง (integrity) เมื่อใช้ AWS CLI หรือ SDK การ sign นี้จะทำให้อัตโนมัติ"
    },
    {
      "q": "เมื่อใช้ AWS CLI หรือ SDK การลงนาม SigV4 ถูกดำเนินการอย่างไร?",
      "options": [
        "Developer ต้องคำนวณ signature ด้วยมือทุกครั้ง",
        "ต้องเรียก API endpoint แยกเพื่อขอ signature ก่อน",
        "SigV4 ทำเฉพาะตอนใช้ Console เท่านั้น",
        "CLI/SDK ทำการ sign request ด้วย SigV4 ให้โดยอัตโนมัติ"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อใช้ AWS CLI หรือ AWS SDK กระบวนการ SigV4 signing ถูกทำให้อัตโนมัติ (transparent) Developer ไม่ต้องคำนวณ signature เอง การ sign ด้วยมือจำเป็นเฉพาะกรณีเรียก HTTP request โดยตรงโดยไม่ผ่าน SDK/CLI"
    },
    {
      "q": "การส่ง SigV4 signature ไปกับ HTTP request ทำได้ผ่านช่องทางใด?",
      "options": [
        "ผ่าน request body เป็น JSON เท่านั้น",
        "ผ่าน Authorization HTTP header หรือ query string parameters เท่านั้น",
        "ผ่าน cookie เท่านั้น",
        "ผ่าน DNS TXT record"
      ],
      "answerIndex": 1,
      "explanation": "SigV4 signature สามารถส่งได้ 2 ทางคือ ผ่าน Authorization HTTP header (วิธีที่ใช้บ่อย) หรือผ่าน query string parameters (เช่น X-Amz-Signature ในกรณี S3 pre-signed URL) ทั้งสองวิธีระบุ credentials, signature และ signed headers"
    },
    {
      "q": "แอปเรียก API บ่อยมากจนชน Service Quota (เช่น API rate limit) ทำให้เกิด throttling อย่างต่อเนื่อง วิธีแก้ระยะยาวที่ถูกต้องคือ?",
      "options": [
        "สร้าง AWS account ใหม่หลายๆ บัญชีเพื่อกระจาย request",
        "เปลี่ยนไปใช้ region ที่ไม่มี limit",
        "ปิด throttling ใน IAM policy",
        "ขอ Service Limit Increase (Service Quota increase) ผ่าน Service Quotas console/API"
      ],
      "answerIndex": 3,
      "explanation": "หากชน Service Quota จริงๆ และ exponential backoff ไม่พอ ควรขอ Service Limit Increase ผ่าน Service Quotas console หรือ API เพื่อเพิ่ม quota ที่ต้องการ AWS มี default quotas สำหรับแต่ละ service ที่สามารถร้องขอเพิ่มได้"
    },
    {
      "q": "ข้อใดอธิบาย AWS SDK ได้ถูกต้องที่สุด?",
      "options": [
        "SDK ใช้สำหรับเรียก AWS API แบบ programmatic มีหลายภาษา (Java, Python, JS, .NET ฯลฯ) และต้องจัดการ credentials + default region",
        "SDK มีให้ใช้เฉพาะภาษา Python (boto3) เท่านั้น",
        "SDK เป็นเครื่องมือ command-line เหมือน CLI ทุกประการ",
        "SDK ไม่จำเป็นต้องตั้ง region เพราะใช้ region เดียวทั่วโลก"
      ],
      "answerIndex": 0,
      "explanation": "AWS SDK (Software Development Kit) ใช้สำหรับเรียก AWS API แบบ programmatic ภายในโค้ดแอปพลิเคชัน มีให้หลายภาษา เช่น Java, Python (boto3), JavaScript, .NET, Go, Ruby ฯลฯ Developer ต้องจัดการ credentials (มักผ่าน credentials chain) และต้องระบุ default region (AWS CLI เองก็สร้างบน SDK)"
    },
    {
      "q": "Developer ต้องการดึง IAM Role credentials ที่ attach กับ EC2 ผ่าน IMDS path ใด?",
      "options": [
        "/latest/meta-data/credentials/iam",
        "/latest/meta-data/iam/security-credentials/<role-name>",
        "/latest/user-data/iam-role",
        "/latest/meta-data/role/access-key"
      ],
      "answerIndex": 1,
      "explanation": "credentials ของ IAM Role ที่ attach กับ EC2 ดึงได้ที่ path http://169.254.169.254/latest/meta-data/iam/security-credentials/<role-name> ซึ่งจะคืน temporary credentials (AccessKeyId, SecretAccessKey, Token) แบบ JSON ที่หมุนเวียนอัตโนมัติ"
    },
    {
      "q": "การเพิ่ม jitter (random delay) ในกลยุทธ์ Exponential Backoff มีประโยชน์อย่างไร?",
      "options": [
        "ทำให้ request เร็วขึ้น",
        "ลดขนาด payload ของ request",
        "ป้องกันไม่ให้ client หลายตัว retry พร้อมกัน (thundering herd) ซึ่งจะกระจาย load ออกไป",
        "ทำให้ signature ปลอดภัยขึ้น"
      ],
      "answerIndex": 2,
      "explanation": "jitter คือการเพิ่มค่า random เข้าไปในช่วงเวลา backoff เพื่อป้องกันปัญหา thundering herd ที่ client จำนวนมาก retry พร้อมกันในจังหวะเดียวกันหลังจากถูก throttle ทำให้ load กระจายตัวออกไปและไม่ทำให้ service ถูกถล่มซ้ำ"
    },
    {
      "q": "กรณีใดที่ Developer จำเป็นต้องทำ SigV4 signing เองด้วยมือ (manually)?",
      "options": [
        "เมื่อเรียก AWS API ผ่าน HTTP request โดยตรง (เช่น curl/Postman) โดยไม่ผ่าน SDK/CLI",
        "เมื่อใช้ AWS CLI เรียก S3",
        "เมื่อใช้ boto3 SDK เรียก DynamoDB",
        "ทุกครั้งที่เรียก API ไม่ว่าวิธีใด"
      ],
      "answerIndex": 0,
      "explanation": "การ sign ด้วย SigV4 เองจำเป็นเฉพาะเมื่อเรียก AWS API ผ่าน raw HTTP request เช่น curl หรือ Postman โดยไม่ใช้ SDK/CLI เพราะ SDK/CLI ทำ signing ให้อัตโนมัติอยู่แล้ว"
    },
    {
      "q": "ในไฟล์ AWS CLI configuration การตั้งค่า region และ output format โดยทั่วไปอยู่ในไฟล์ใด และ access keys อยู่ในไฟล์ใด?",
      "options": [
        "ทั้งสองอย่างอยู่ในไฟล์เดียวคือ ~/.aws/config",
        "region/output อยู่ใน ~/.aws/config ส่วน keys อยู่ใน ~/.aws/credentials",
        "ทั้งสองอย่างอยู่ใน ~/.aws/credentials",
        "region อยู่ใน environment variable เท่านั้น ไม่มีไฟล์"
      ],
      "answerIndex": 1,
      "explanation": "โดยทั่วไป ~/.aws/config เก็บการตั้งค่าเช่น region และ output format ส่วน ~/.aws/credentials เก็บ aws_access_key_id และ aws_secret_access_key การแยกไฟล์ช่วยให้จัดการ profile ได้ชัดเจน (สำหรับ non-default profile ใน config ต้องขึ้นต้นด้วย [profile name])"
    },
    {
      "q": "แอปบน EC2 ใช้ IMDSv2 ต้องทำขั้นตอนใดก่อนจะ GET ดึง metadata?",
      "options": [
        "ส่ง GET request พร้อม access key ใน header",
        "Login ผ่าน Console ก่อน",
        "เรียก STS get-session-token ก่อน",
        "ส่ง PUT request เพื่อขอ session token (ระบุ TTL) ก่อน แล้วใช้ token นั้นใน GET request ผ่าน header X-aws-ec2-metadata-token"
      ],
      "answerIndex": 3,
      "explanation": "IMDSv2 เป็น token-based: ขั้นแรกต้องส่ง PUT request ไปที่ /latest/api/token พร้อม header X-aws-ec2-metadata-token-ttl-seconds เพื่อขอ session token จากนั้นนำ token ที่ได้ใส่ใน header X-aws-ec2-metadata-token ของ GET request ทุกครั้งที่ดึง metadata"
    },
    {
      "q": "แอปได้รับ error 'ThrottlingException' จาก AWS service ขณะที่ใช้ AWS SDK แต่ไม่ได้ตั้งค่า retry เพิ่มเติม จะเกิดอะไรขึ้น?",
      "options": [
        "SDK ไม่ทำอะไรเลย ต้อง retry เองทั้งหมด",
        "SDK มี exponential backoff สำหรับ throttling/server errors ในตัวอยู่แล้วในระดับหนึ่ง (built-in retry)",
        "แอปจะ crash ทันที",
        "SDK จะเปลี่ยน region อัตโนมัติ"
      ],
      "answerIndex": 1,
      "explanation": "AWS SDK ส่วนใหญ่มี exponential backoff และ retry logic built-in สำหรับ throttling errors และ 5xx server errors อยู่แล้ว Developer สามารถปรับ max retry attempts ได้ แต่สำหรับการเรียก API ทั่วไป retry จะถูกจัดการให้อัตโนมัติในระดับหนึ่ง"
    },
    {
      "q": "รัน aws ec2 run-instances --dry-run แล้วได้ error DryRunOperation หมายความว่าอย่างไร?",
      "options": [
        "ผู้ใช้ไม่มีสิทธิ์ทำคำสั่งนั้น",
        "instance ถูกสร้างขึ้นแล้ว",
        "คำสั่งผิดรูปแบบ",
        "ผู้ใช้มีสิทธิ์ทำคำสั่งนั้น และคำสั่งจะสำเร็จถ้ารันจริง"
      ],
      "answerIndex": 3,
      "explanation": "`--dry-run` ตรวจสิทธิ์โดยไม่ทำจริง **DryRunOperation** = มีสิทธิ์ (คำขอจะสำเร็จ) ส่ง **UnauthorizedOperation** = ไม่มีสิทธิ์"
    }
  ],
  "midQuestions": [
    {
      "q": "แอปบน EC2 ต้องการ IAM role credentials ชั่วคราวเพื่อเรียก S3 โดยไม่ฝัง access key ในโค้ด developer ต้องเรียกข้อมูลจากที่ใดภายใน instance เพื่อดึง credentials เหล่านี้?",
      "options": [
        "เรียก IMDS ที่ 169.254.169.254 path latest/user-data เพื่ออ่าน credentials ของ role",
        "เรียก IMDS ที่ 169.254.169.254 path iam/security-credentials/<role-name>",
        "เรียก endpoint สาธารณะของ IAM จาก instance โดยใช้ access key ถาวรของ admin",
        "เรียก IMDS ที่ 169.254.169.254 path iam/policy เพื่ออ่าน policy ของ role"
      ],
      "answerIndex": 1,
      "explanation": "IMDS ผ่าน link-local address `169.254.169.254` คืน **temporary credentials** ของ role ที่ path `iam/security-credentials/<role-name>` และ rotate อัตโนมัติ · `user-data` เก็บ bootstrap script ไม่ใช่ credentials · การใช้ access key ถาวรขัดกับโจทย์ที่ห้ามฝัง key · IMDS **ไม่คืน IAM policy** ที่ผูกกับ role มาให้ดู"
    },
    {
      "q": "ทีม security พบว่าแอปบน EC2 มีช่องโหว่ SSRF ที่ให้ผู้โจมตีทำให้เซิร์ฟเวอร์ส่ง GET ไปยัง metadata endpoint ได้ ต้องการลดความเสี่ยงการขโมย credentials ของ role โดยยังให้แอปใช้ metadata ได้ ควรทำอย่างไร?",
      "options": [
        "ย้ายไปใช้ HTTPS กับ IMDSv1 เพื่อให้ GET ตรง ๆ ปลอดภัยขึ้นอย่างมาก",
        "ตั้ง hop limit ของ IMDS เป็น 64 เพื่อให้ request จากภายนอก instance ถูกปฏิเสธ",
        "บังคับใช้ IMDSv2 ที่ต้อง PUT ขอ session token ก่อนแล้วใช้ใน GET",
        "ถอด role แล้วฝัง access key ลง environment variable ของ instance แทน"
      ],
      "answerIndex": 2,
      "explanation": "**IMDSv2** เป็น token-based: ต้อง **PUT** ขอ token (มี TTL) แล้วส่ง header `X-aws-ec2-metadata-token` ใน GET ป้องกัน SSRF ได้ · IMDSv1 ยังเป็น GET ตรง ๆ และความต่างไม่ใช่เรื่อง HTTPS (ทั้งสองใช้ HTTP) · hop limit กำหนดจำนวน hop ที่ response ผ่านได้ ไม่ได้ป้องกัน SSRF จาก process ในเครื่อง · ฝัง access key ลด security และเสี่ยงรั่วมากกว่า"
    },
    {
      "q": "developer ใช้ AWS CLI จัดการสองบัญชี และต้องการเก็บ credentials ของบัญชี prod ไว้ใน profile ชื่อ prod-account พร้อม region คนละค่ากับ default ในไฟล์ `~/.aws/config` ควรเขียนหัวข้อ profile อย่างไร?",
      "options": [
        "เขียนเป็น [prod-account] ในไฟล์ config เหมือนไฟล์ credentials",
        "เขียนเป็น [profile prod-account] ในไฟล์ credentials",
        "เขียนเป็น [default prod-account] ในไฟล์ config",
        "เขียนเป็น [profile prod-account] ในไฟล์ config"
      ],
      "answerIndex": 3,
      "explanation": "ใน `~/.aws/config` profile ที่ไม่ใช่ default ต้องมีคำว่า **profile** นำหน้า (`[profile name]`) ส่วนใน `~/.aws/credentials` ใช้แค่ `[name]` · การเขียน [prod-account] ใน config จะไม่ถูกจับเป็น profile · ใน credentials ไม่ใช้คำว่า profile · ไม่มีรูปแบบ [default prod-account]"
    },
    {
      "q": "policy ขององค์กรบังคับให้ IAM user ต้องผ่าน MFA ก่อนเรียก API ผ่าน CLI developer ต้องได้ temporary credentials ที่ผ่านการยืนยัน MFA แล้ว ควรเรียกคำสั่งใดและต้องตั้งค่าอะไรเพิ่มหลังได้ผลลัพธ์?",
      "options": [
        "aws sts get-session-token ด้วย --serial-number และ --token-code แล้วใช้ SessionToken",
        "aws iam create-access-key แล้วใช้ access key ที่ได้โดยไม่ต้องมี SessionToken",
        "aws sts decode-authorization-message แล้วนำ token ที่ถอดรหัสได้ไปตั้งใน CLI",
        "aws configure --profile mfa แล้วกรอก MFA code ลงในช่อง secret access key"
      ],
      "answerIndex": 0,
      "explanation": "`aws sts get-session-token` รับ `--serial-number` (ARN ของ MFA device) และ `--token-code` คืน temporary credentials (AccessKeyId ขึ้นต้น **ASIA**) ที่ต้องใช้ร่วมกับ **SessionToken** · create-access-key ได้ long-term key ที่ไม่ผ่าน MFA · decode-authorization-message ใช้ถอดรหัสข้อความ error ไม่ใช่ขอ credentials · aws configure ไม่ได้ทำ MFA exchange"
    },
    {
      "q": "developer รัน `aws ec2 run-instances --dry-run` แล้วได้ error ชื่อ DryRunOperation ทีมต้องการเข้าใจว่าผลนี้หมายถึงอะไรเกี่ยวกับสิทธิ์ของผู้ใช้?",
      "options": [
        "ผู้ใช้ไม่มีสิทธิ์ และคำสั่งจริงจะล้มเหลวด้วย UnauthorizedOperation แน่นอน",
        "ผู้ใช้มีสิทธิ์รันคำสั่งนั้น แต่ AWS ไม่ทำจริงเพราะ --dry-run",
        "instance ถูกสร้างจริงไปแล้วแต่ยังรอการยืนยันขั้นสุดท้ายจากระบบ",
        "คำสั่งมี syntax ผิด จึงไม่สามารถประเมินสิทธิ์ของผู้ใช้ได้เลย"
      ],
      "answerIndex": 1,
      "explanation": "`--dry-run` ทดสอบสิทธิ์โดยไม่ลงมือทำจริง: ถ้ามีสิทธิ์จะได้ **DryRunOperation** ถ้าไม่มีสิทธิ์จะได้ **UnauthorizedOperation** · กรณีไม่มีสิทธิ์คือ error อีกตัวหนึ่ง ไม่ใช่ DryRunOperation · ไม่มีการสร้าง instance จริง · ถ้า syntax ผิดจะได้ error ประเภทพารามิเตอร์ ไม่ใช่ DryRunOperation"
    },
    {
      "q": "developer ได้รับ error ที่มีข้อความเข้ารหัสยาวหลังถูก AccessDenied จากคำสั่ง EC2 และต้องการรู้ว่า policy ใดเป็นตัวปฏิเสธ โดยใช้ CLI ควรใช้คำสั่งใด?",
      "options": [
        "aws sts get-session-token --encoded-message <msg> เพื่อดู policy ที่ปฏิเสธ",
        "aws ec2 run-instances --dry-run เพื่อถอดรหัสข้อความ error ที่เกิดขึ้นแล้ว",
        "aws sts decode-authorization-message --encoded-message <msg>",
        "aws iam get-policy --policy-arn <msg> เพื่ออ่านข้อความที่เข้ารหัสไว้"
      ],
      "answerIndex": 2,
      "explanation": "`aws sts decode-authorization-message` ถอดรหัสข้อความ error เพื่อดูว่าถูกปฏิเสธเพราะอะไร และผู้เรียกต้องมี `sts:DecodeAuthorizationMessage` · get-session-token ขอ credentials ไม่มี option นี้ · --dry-run ใช้ทดสอบสิทธิ์ก่อนทำ ไม่ถอดรหัสข้อความที่เกิดขึ้นแล้ว · iam get-policy รับ ARN ไม่ใช่ข้อความเข้ารหัส"
    },
    {
      "q": "แอปบน EC2 มี IAM role แนบอยู่ และ role มีสิทธิ์ s3:PutObject แต่ทีมเผลอตั้ง environment variable AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY ของ IAM user ที่มีสิทธิ์อ่านอย่างเดียวไว้ด้วย แล้วแอปได้ AccessDenied ตอนเขียน S3 เพราะอะไร?",
      "options": [
        "SDK ใช้ instance profile ก่อนเสมอ จึงต้องมี policy conflict ใน role",
        "SDK ใช้ ~/.aws/credentials ก่อน environment variables ตามลำดับของ chain",
        "IMDS ปิดตัวเองเมื่อมี environment variables ตั้งไว้ จึงใช้ role ไม่ได้",
        "SDK ใช้ env variables ก่อน instance profile ตาม provider chain"
      ],
      "answerIndex": 3,
      "explanation": "ลำดับ provider chain: command line → **environment variables** → CLI credentials/config file → container credentials → **EC2 instance profile (ลำดับสุดท้าย)** SDK ใช้ชุดแรกที่เจอ จึงใช้ IAM user ที่อ่านได้อย่างเดียว · instance profile ไม่ใช่อันดับแรก · config file อยู่หลัง env vars · IMDS ไม่ได้ปิดตัวเอง แค่ไม่ถูกใช้เพราะเจอ credentials ก่อนแล้ว"
    },
    {
      "q": "ทีมต้องการให้แอปบน ECS และ EC2 เข้าถึง DynamoDB อย่างปลอดภัยที่สุด โดยลดความเสี่ยงเรื่อง secret ค้างในระบบและไม่ต้อง rotate key เอง ควรทำอย่างไร?",
      "options": [
        "ใช้ task role และ instance profile ที่ให้ temporary credentials rotate เอง",
        "เก็บ access key ของ IAM user ไว้ใน environment variables ของ container",
        "เก็บ access key ไว้ใน ~/.aws/credentials บนทุก instance ที่รันแอป",
        "ฝัง access key ลงในโค้ดและเข้ารหัสด้วย base64 ก่อน commit เข้า repo"
      ],
      "answerIndex": 0,
      "explanation": "**IAM role** ให้ temporary credentials ที่ rotate อัตโนมัติ ไม่มี secret ค้างบนระบบ จึงปลอดภัยสุด · access key ใน env vars หรือไฟล์เป็น long-term secret ที่ต้อง rotate เองและเสี่ยงรั่ว · base64 ไม่ใช่การเข้ารหัส และ key ในโค้ดเสี่ยงหลุดไปกับ source"
    },
    {
      "q": "แอปเรียก DynamoDB ได้รับ ProvisionedThroughputExceededException เป็นครั้งคราวในช่วง burst และ client หลายตัว retry ทันทีพร้อมกัน ทำให้เกิด throttle ซ้ำ ควรปรับ logic การ retry อย่างไร?",
      "options": [
        "retry ทันทีและถี่ขึ้นเรื่อย ๆ จนกว่าจะสำเร็จ",
        "retry ด้วย exponential backoff พร้อมเพิ่ม jitter",
        "ตั้งช่วงรอ retry เท่ากันทุกครั้งให้ทุก client",
        "ไม่ retry เลยและให้ผู้ใช้ส่งคำขอใหม่เอง"
      ],
      "answerIndex": 1,
      "explanation": "throttling ควร retry ด้วย **exponential backoff** (รอเพิ่มแบบทวีคูณ) และเพิ่ม **jitter** เพื่อกัน thundering herd · retry ทันทีรัว ๆ ทำให้ throttle หนักขึ้น · ช่วงรอคงที่ทำให้ client ชนกันพร้อมกันอีก · ไม่ retry ทิ้งภาระให้ผู้ใช้ทั้งที่ SDK มี built-in retry ให้"
    },
    {
      "q": "แอปได้รับ error 403 AccessDenied และ 400 Bad Request จาก API call หลายครั้ง ทีมกำลังพิจารณาเพิ่มลอจิก retry เพื่อให้ request สำเร็จ ควรตัดสินใจอย่างไรกับ error ประเภทนี้?",
      "options": [
        "retry ด้วย exponential backoff เพราะทุก 4xx เป็น transient error ได้",
        "retry ทันทีสามครั้งเพราะ AccessDenied มักหายเองเมื่อรอสักครู่",
        "ไม่ควร retry 4xx ทั่วไปเพราะเป็นความผิดฝั่ง client",
        "ย้ายไปใช้ Service Quotas เพื่อเพิ่ม limit ของ API ที่ถูกปฏิเสธ"
      ],
      "answerIndex": 2,
      "explanation": "**4xx client errors ทั่วไปไม่ควร retry** เพราะผิดที่ request หรือสิทธิ์ ซึ่ง retry แล้วก็ผิดเหมือนเดิม (ยกเว้น throttling) · 4xx ไม่ได้เป็น transient ทั้งหมด · AccessDenied ไม่หายเอง ต้องแก้ policy · Service Quotas ใช้ขอเพิ่ม limit กรณีชนจริง ไม่ใช่แก้ 400/403"
    },
    {
      "q": "แอปเรียก API ที่คืน 503 Service Unavailable เป็นครั้งคราว ทีมใช้ AWS SDK และไม่ได้เขียน retry เอง ผลที่ควรเกิดขึ้นคืออะไร?",
      "options": [
        "SDK ไม่ retry ให้เลย ต้อง implement backoff เองทุกครั้งที่เรียก API",
        "SDK retry ทันทีโดยไม่มี backoff เพื่อให้ได้ผลลัพธ์เร็วที่สุดเท่าที่ทำได้",
        "SDK retry เฉพาะ error 4xx ทุกชนิดเท่านั้น ส่วน 5xx จะไม่ retry",
        "SDK retry ให้เองด้วย exponential backoff สำหรับ 5xx และ throttling"
      ],
      "answerIndex": 3,
      "explanation": "AWS SDK มี **built-in retry พร้อม exponential backoff** สำหรับ throttling และ 5xx และปรับ max attempts ได้ · ต้อง implement เองเฉพาะเมื่อเรียก API โดยตรงไม่ผ่าน SDK · SDK ไม่ retry แบบไม่มี backoff · 4xx ทั่วไปไม่ถูก retry เพราะ retry ไปก็ไม่หาย"
    },
    {
      "q": "developer ต้องเรียก AWS API จากสคริปต์ที่ใช้ curl และต้องพิสูจน์ตัวตนพร้อมยืนยันว่า request ไม่ถูกแก้ไขระหว่างทาง โดยไม่มี SDK หรือ CLI ให้ใช้ ควรทำอย่างไร?",
      "options": [
        "Sign request ด้วย SigV4 ผ่าน Authorization header หรือ query string",
        "ส่ง access key และ secret key ใน query string แบบ plain text ตรง ๆ",
        "เข้ารหัส request ด้วย HTTPS อย่างเดียวแล้วไม่ต้อง sign เพิ่มเติม",
        "ส่ง request ไปที่ IMDS เพื่อให้ IMDS ช่วย sign ให้แทนแอป"
      ],
      "answerIndex": 0,
      "explanation": "**SigV4** ลงนาม request ด้วย credentials เพื่อพิสูจน์ตัวตนและ integrity ส่งผ่าน **Authorization header** หรือ **query string** (เช่น `X-Amz-Signature` ใน pre-signed URL) จำเป็นเมื่อเรียกด้วย raw HTTP · การส่ง secret key เปิดเผยความลับ · HTTPS ป้องกันการดักฟังแต่ AWS ยังต้องการ signature · IMDS ไม่ sign request ให้"
    },
    {
      "q": "ทีมถามว่า AWS CLI ที่ใช้สร้าง resource ทุกวันถูกสร้างบน SDK ภาษาใด และต้องการทราบเพื่อกำหนดแนวทาง debug พฤติกรรม credentials ของ CLI ข้อใดถูกต้อง?",
      "options": [
        "AWS CLI สร้างบน AWS SDK for Java เป็นหลัก",
        "AWS CLI เขียนด้วย Python บนไลบรารี botocore ซึ่งเป็นแกนเดียวกับ boto3",
        "AWS CLI สร้างบน AWS SDK for JavaScript เป็นหลัก",
        "AWS CLI สร้างบน AWS SDK for Go เป็นหลัก"
      ],
      "answerIndex": 1,
      "explanation": "ข้อเท็จจริงที่ออกสอบ: **AWS CLI เขียนด้วย Python บนไลบรารี botocore (แกนเดียวกับ AWS SDK for Python หรือ boto3)** จึงใช้ credentials provider chain ในแนวเดียวกับ SDK · Java, JavaScript และ Go เป็น SDK ที่มีอยู่จริงแต่ไม่ใช่ฐานของ CLI"
    },
    {
      "q": "ทีมใช้ SDK ใน Lambda เรียก AWS API ของบริการหนึ่งอย่างหนัก และยังเจอ throttle แม้ใช้ backoff แล้ว เพราะ load ปกติเกินโควตา API ของ account ที่ขอปรับเพิ่มได้ ทีมควรทำอะไรเป็นขั้นต่อไป?",
      "options": [
        "เพิ่มจำนวนครั้ง retry เป็นไม่จำกัดโดยไม่เปลี่ยน limit",
        "เปลี่ยน SDK เป็นภาษาอื่นที่ retry ได้เร็วกว่าเดิม",
        "ขอเพิ่ม limit ผ่าน Service Quotas",
        "ปิด built-in retry ของ SDK เพื่อไม่ให้ซ้ำซ้อน"
      ],
      "answerIndex": 2,
      "explanation": "ถ้าชน limit จริงอย่างต่อเนื่อง ให้ขอ **Service Limit Increase** ผ่าน **Service Quotas** console/API · retry ไม่จำกัดไม่ทำให้ limit เพิ่ม · เปลี่ยนภาษา SDK ไม่ใช่แก้ที่ quota · ปิด retry ทำให้ error มากขึ้นเมื่อ transient throttle"
    },
    {
      "q": "บริษัทมี EC2 หลายเครื่องในหลายบัญชี developer ต้องการสลับไปมาระหว่างบัญชีด้วย CLI โดยเก็บ credentials ของแต่ละบัญชีแยกกันบนเครื่องเดียว และเลือกใช้เมื่อรันคำสั่งได้ ควรใช้กลไกใด?",
      "options": [
        "ตั้ง environment variables ใหม่ทุกครั้งโดยไม่ใช้ไฟล์ใด ๆ เลย",
        "แก้ [default] ในไฟล์ credentials ทุกครั้งที่ต้องสลับบัญชีใช้งาน",
        "ฝัง credentials ของทุกบัญชีเข้าไปใน URL ของ IMDS ของ instance",
        "Named profiles ใน credentials/config แล้วเลือกด้วย --profile"
      ],
      "answerIndex": 3,
      "explanation": "**Named Profiles** เก็บหลายชุด credentials/config บนเครื่องเดียวและเลือกด้วย `--profile` · การแก้ default ทุกครั้งเสี่ยงใช้บัญชีผิดและไม่สะดวก · ตั้ง env vars ซ้ำก็ได้แต่ไม่ใช่กลไกที่ออกแบบสำหรับเรื่องนี้ · IMDS เป็นของ instance ไม่เกี่ยวกับการสลับบัญชี"
    },
    {
      "q": "ทีมได้รับ error ว่า credentials ไม่ถูกต้อง หลังนำ AccessKeyId ที่ขึ้นต้นด้วย ASIA จาก STS ไปใส่ใน environment variable ทั้งที่ access key และ secret key ถูกต้อง สิ่งที่ขาดไปน่าจะเป็นอะไร?",
      "options": [
        "AWS_SESSION_TOKEN ที่มาพร้อม temporary credentials",
        "AWS_REGION ที่ต้องตรงกับ Region ของ STS endpoint",
        "AWS_MFA_DEVICE ที่ระบุ ARN ของ MFA device ของผู้ใช้",
        "AWS_PROFILE ที่ชี้ไปยัง profile ชื่อ default ในเครื่อง"
      ],
      "answerIndex": 0,
      "explanation": "temporary credentials จาก STS (AccessKeyId ขึ้นต้น **ASIA**) ต้องใช้ร่วมกับ **SessionToken** เสมอ ถ้าลืมตั้ง `AWS_SESSION_TOKEN` จะ error แม้ key ถูกต้อง · region ไม่ใช่สาเหตุของ credentials ไม่ถูกต้องโดยตรง · ไม่มี environment variable มาตรฐานชื่อ AWS_MFA_DEVICE · AWS_PROFILE ไม่ได้แทน session token"
    },
    {
      "q": "ทีมต้องการให้แอปบน EC2 ที่มี IAM role แนบอยู่ ใช้ credentials ของ role จริง ๆ แต่ในเครื่องเคยรัน `aws configure` ใส่ access key ของ IAM user ไว้ใน ~/.aws/credentials ด้วย และไม่มี environment variables ตั้งไว้ credentials ชุดใดจะถูกใช้?",
      "options": [
        "credentials ของ instance profile เพราะ role ถูก attach กับ instance",
        "credentials ใน ~/.aws/credentials เพราะอยู่ก่อน instance profile ใน chain",
        "credentials ที่ SDK สุ่มเลือกจากสองแหล่งทุกครั้งที่เรียก",
        "ไม่มี credentials ใดถูกใช้เพราะเกิด conflict ระหว่างสองแหล่ง"
      ],
      "answerIndex": 1,
      "explanation": "provider chain: command line → env vars → **CLI credentials/config file** → container → **instance profile (สุดท้าย)** SDK ใช้ชุดแรกที่เจอ จึงใช้ไฟล์ก่อน role · instance profile มีลำดับต่ำสุด · SDK ไม่สุ่ม · ไม่มี conflict เพราะใช้ชุดแรกที่เจอแล้วหยุด"
    },
    {
      "q": "developer ต้องการดูว่า EC2 instance ที่ตัวเองรันอยู่มี instance-id อะไร โดยไม่ต้องมี IAM permission ใด ๆ และไม่ต้องเรียก EC2 API ควรทำอย่างไร?",
      "options": [
        "เรียก IMDS จากเครื่องภายนอก instance โดยใช้ public IP ของ instance",
        "เรียก ec2:DescribeInstances ซึ่งต้องมี IAM permission ก่อน",
        "เรียก IMDS ที่ 169.254.169.254 path latest/meta-data/instance-id จากภายใน instance",
        "อ่านจาก latest/user-data ซึ่งเก็บ instance-id ไว้เสมอ"
      ],
      "answerIndex": 2,
      "explanation": "**IMDS** ให้ instance เรียกดูข้อมูลของตัวเอง (instance-id, hostname, AMI id ฯลฯ) ได้โดย **ไม่ต้องใช้ IAM permission** ผ่าน link-local `169.254.169.254` ซึ่งเข้าได้จากภายใน instance เท่านั้น · จากภายนอกเข้าไม่ได้ · DescribeInstances ต้องมี IAM permission · user-data เก็บ bootstrap script ที่ผู้ใช้ใส่ ไม่ใช่ instance-id"
    },
    {
      "q": "ทีมใช้ `aws s3 ls` แล้วเห็นผลต่างกันเมื่อรันบนเครื่องเดียวกันสองครั้ง ครั้งแรกใช้ `--profile prod-account` อีกครั้งไม่ระบุ profile และ environment ตั้ง AWS_ACCESS_KEY_ID ของบัญชี dev ไว้ ลำดับใดถูกใช้ในครั้งแรก?",
      "options": [
        "environment variable ซึ่งมีลำดับสูงกว่า command line option",
        "instance profile เพราะเป็นแหล่งที่ปลอดภัยที่สุดจึงมาก่อน",
        "~/.aws/credentials ที่ถูกใช้เสมอเพราะเป็นไฟล์ที่ผู้ใช้เก็บเอง",
        "--profile ซึ่งเป็น command line option มีลำดับสูงสุดใน chain"
      ],
      "answerIndex": 3,
      "explanation": "ลำดับ chain เริ่มจาก **command line options** (`--profile`, `--region`) ก่อน environment variables จึงใช้ prod-account ในครั้งแรก ส่วนครั้งที่สองที่ไม่ระบุ จะใช้ env vars ของ dev · env vars อยู่ต่ำกว่า command line · instance profile อยู่ลำดับสุดท้าย ไม่ใช่เพราะปลอดภัยที่สุด · ไฟล์ credentials อยู่หลัง env vars"
    },
    {
      "q": "แอป Python ใช้ boto3 บน EC2 ใน private subnet ไม่มี internet และถูก throttle เป็นครั้งคราวจาก service หนึ่ง ทีมต้องการให้โค้ด retry อัตโนมัติแบบเหมาะสมที่สุดโดย **เขียนโค้ดเพิ่มน้อยที่สุด** ควรทำอย่างไร?",
      "options": [
        "ใช้ boto3 ตามปกติ และปรับ max retry attempts ของ SDK หากจำเป็น",
        "เขียนลูป retry แบบ sleep คงที่ 1 วินาทีรอบตัวเองรอบ API call",
        "เรียก API ด้วย raw HTTP ที่ sign ด้วย SigV4 และ implement backoff เอง",
        "สร้าง Lambda แยกที่ retry ทุก error รวมถึง 4xx"
      ],
      "answerIndex": 0,
      "explanation": "SDK มี **retry พร้อม exponential backoff ในตัว** สำหรับ throttling และ 5xx และปรับ max attempts ได้ จึงเขียนโค้ดเพิ่มน้อยที่สุด · ลูป sleep คงที่ไม่มี backoff/jitter · raw HTTP ต้อง sign และ implement backoff เองทั้งหมด · retry ทุก error รวม 4xx ผิดหลัก เพราะ 4xx ทั่วไปไม่ควร retry"
    }
  ],
  "examQuestions": [
    {
      "q": "A company runs a Java application on an Amazon EC2 instance in a private subnet. The application must read from and write to an Amazon S3 bucket. A developer embedded an IAM user's access key in the application's configuration file, and the key was recently discovered in an internal repository. The security team requires that long-term keys no longer be used and that the application use temporary credentials from the IAM role attached to the instance instead. While implementing the change, the team wants to use `curl` from inside the instance to verify that the role credentials are available. Which IMDS path should the team call?",
      "options": [
        "`http://169.254.169.254/latest/meta-data/iam/security-credentials/<role-name>`",
        "`http://169.254.169.254/latest/user-data` to read credentials embedded when the instance was launched",
        "`http://169.254.169.254/latest/meta-data/iam/info` to read the role's AccessKeyId and SecretAccessKey",
        "`http://169.254.169.254/latest/dynamic/instance-identity/document` to read the instance's temporary credentials"
      ],
      "answerIndex": 0,
      "explanation": "The temporary credentials of the role attached to the instance are available at `meta-data/iam/security-credentials/<role-name>`, which returns the AccessKeyId, SecretAccessKey, and Token along with the expiration time · `user-data` holds the script used at boot, not the role's credentials · `meta-data/iam/info` returns only information such as the instance profile ARN and contains no keys · `dynamic/instance-identity/document` returns identity details of the instance, such as the instance ID and Region, and contains no credentials"
    },
    {
      "q": "A security team finds that a web application on Amazon EC2 has a server-side request forgery (SSRF) vulnerability. An attacker can make the server send an HTTP GET request to any URL from inside the instance and read the response. The attacker could steal the IAM role's credentials through the metadata endpoint. The application currently calls IMDS to retrieve its Region and instance ID as part of normal operation. The team wants to reduce this risk while the application continues to use instance metadata. What should the team do?",
      "options": [
        "Disable IMDS entirely and have the application read the Region and instance ID from AWS Systems Manager Parameter Store",
        "Configure the instance to require IMDSv2, which requires a PUT request for a session token that is then sent in a header on GET requests",
        "Restrict the instance's security group so that outbound traffic to `169.254.169.254` is allowed only on port 80",
        "Switch to HTTPS for the IMDS endpoint to encrypt responses between the instance and the metadata service"
      ],
      "answerIndex": 1,
      "explanation": "IMDSv2 requires a PUT request to obtain a session token before the token can be used on GET requests. An SSRF vulnerability that can issue only simple GET requests therefore cannot retrieve the credentials, and the application can still use metadata · Disabling IMDS also makes the role credentials from the instance profile unavailable and requires substantial code changes · Security groups do not filter traffic to the link-local metadata address, which is local to the instance, and port 80 is already the port IMDS uses, so this does not help · IMDS does not support HTTPS, and an SSRF request originating from the instance would still receive the same response"
    },
    {
      "q": "A developer uses the AWS CLI to manage two accounts, dev and prod. The `[default]` profile is currently set to the dev account in both `~/.aws/credentials` and `~/.aws/config`. The developer must now add the prod account as a profile named `prod-account` with the Region `ap-southeast-1`, which differs from the default. The profile must be usable with `--profile prod-account`. How should the profile section be written in the `config` file?",
      "options": [
        "Write it as `[prod-account]` and set `region` under that section in the config file",
        "Write it as `[profile prod-account]` and set `region` under that section in the credentials file",
        "Write it as `[profile prod-account]` and set `region` under that section in the config file",
        "Write it as `[default.prod-account]` and set `region` under that section in the config file"
      ],
      "answerIndex": 2,
      "explanation": "In `~/.aws/config`, every named profile except `[default]` must use the `profile` prefix, so the section must be `[profile prod-account]` · `[prod-account]` is the format used in the `credentials` file, which does not use the `profile` prefix; in config the CLI will not recognize it as the intended profile · Putting `[profile ...]` in the credentials file does not match that file's format · `[default.prod-account]` is not syntax that the AWS CLI supports for a named profile"
    },
    {
      "q": "A company policy requires developers' IAM policies to include a condition that `aws:MultiFactorAuthPresent` is true before they can call APIs that modify resources. A developer uses an IAM user with a virtual MFA device and runs `aws ec2 terminate-instances`, but receives AccessDenied even though the access key is valid. The developer must call the API through the CLI correctly. What should the developer do?",
      "options": [
        "Call `aws sts assume-role` with the user's existing access key without specifying MFA, then use the role's credentials",
        "Call `aws iam enable-mfa-device` before every command so that the user's MFA status is active in that session",
        "Run `aws configure` and enter the MFA code in the secret access key field so that the CLI sends MFA with every request",
        "Call `aws sts get-session-token` with `--serial-number` and `--token-code`, then use the returned access key, secret, and session token for CLI calls"
      ],
      "answerIndex": 3,
      "explanation": "`sts get-session-token` accepts the MFA serial number and token code and returns temporary credentials that are MFA-authenticated (with `aws:MultiFactorAuthPresent`); all three of AccessKeyId, SecretAccessKey, and SessionToken must be used · An `assume-role` call that does not pass MFA does not produce an MFA-authenticated session and fails the policy condition unless the role or trust policy is tied to MFA · `enable-mfa-device` registers a device and does not authenticate a session · `aws configure` has no field for an MFA code; it accepts only the key, secret, Region, and output format"
    },
    {
      "q": "A developer wants to verify that their IAM role has permission to create Amazon EC2 instances before deploying a script to production. The developer runs `aws ec2 run-instances --dry-run ...` and receives an error named `DryRunOperation` with the message that the request would have succeeded, but the DryRun flag is set. Team members disagree about what this result means. What does the result mean?",
      "options": [
        "The caller has permission to run the command, but AWS does not create an instance because of `--dry-run`",
        "The caller lacks permission, and the real command would fail with `UnauthorizedOperation` when run without `--dry-run`",
        "The command passed permission and parameter checks, but an instance was actually created and is awaiting later cleanup",
        "The caller has permission, but some parameters are invalid and must be fixed before running the real command again"
      ],
      "answerIndex": 0,
      "explanation": "`--dry-run` makes AWS check permissions without performing the action. If the caller has permission, AWS responds with `DryRunOperation`; if not, it responds with `UnauthorizedOperation`. So DryRunOperation means the permission check passed · UnauthorizedOperation is the result when permission is missing, not DryRunOperation · A dry run does not create real resources, so there is no instance to clean up · Parameter errors return a different error type, such as a validation error, not DryRunOperation"
    },
    {
      "q": "A developer runs `aws ec2 start-instances` through the CLI with an IAM user and receives a long error: `UnauthorizedOperation: You are not authorized to perform this operation. Encoded authorization failure message: 3f9Ab...`. The team wants to determine which policy and action caused the denial, using only the CLI. The developer's user already has the `sts:DecodeAuthorizationMessage` permission. Which command should the team use?",
      "options": [
        "`aws iam simulate-principal-policy --policy-source-arn <user-arn> --action-names <message>`",
        "`aws sts decode-authorization-message --encoded-message <message>`",
        "`aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=<message>`",
        "`aws iam get-account-authorization-details --filter User`, then search the output for the message"
      ],
      "answerIndex": 1,
      "explanation": "`sts decode-authorization-message` decodes the encoded message in the error to show which action, resource, and policy caused the denial, which matches the requirement · `simulate-principal-policy` simulates policy evaluation for the specified actions; it is not a tool for decoding error messages, and `--action-names` does not accept an encoded message · CloudTrail lookup searches by event name, not by an encoded message value · `get-account-authorization-details` retrieves a large amount of account-wide policy data but does not decode the message or indicate which policy denied this request"
    },
    {
      "q": "A Node.js application on Amazon EC2 uses an IAM role with `s3:PutObject` permission attached through an instance profile. While debugging last week, the team exported the `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` of an IAM user that has read-only access to Amazon S3 in the machine's shell profile. The application is now run by systemd, which loads that environment, and writes to S3 fail with `AccessDenied` even though the role has full permissions. What is the cause?",
      "options": [
        "The SDK retrieves credentials from the instance profile first and then merges the permissions with the IAM user from the environment variables as an intersection",
        "IMDS rejects requests from the instance when it detects environment variables that set long-term credentials in the same process",
        "The SDK uses credentials from environment variables first, according to the default credential provider chain, so it does not use the role's credentials",
        "The SDK uses `~/.aws/credentials` before environment variables according to the default chain order, so that file must be removed first"
      ],
      "answerIndex": 2,
      "explanation": "The default credential provider chain checks environment variables before other sources, such as the shared credentials file and the instance profile. When keys are found in the environment, they are used immediately and the role is never reached, which results in read-only permissions · The SDK does not merge or intersect permissions from multiple sources; it uses a single set of credentials from the first source found in the order · IMDS has no mechanism to reject requests because of environment variables; the metadata service has nothing to do with settings in the application's process · The correct order is environment variables before the `~/.aws/credentials` file, so that file is not the one taking precedence"
    },
    {
      "q": "A company runs microservices on Amazon ECS (on both Fargate and the EC2 launch type) and on several other EC2 instances, all of which must call Amazon DynamoDB. The security team has found that IAM user access keys are rotated inconsistently and remain stored in many places. Management wants access to DynamoDB to be **as secure as possible**, to reduce the risk of lingering secrets, and to eliminate manual key rotation. What should the company do?",
      "options": [
        "Create a dedicated IAM user for each service, store the access keys in AWS Secrets Manager, and enable automatic rotation every 30 days",
        "Store the IAM user access keys in AWS Systems Manager Parameter Store as SecureString parameters and have the applications retrieve them at startup",
        "Use a single shared IAM user for all services, limit permissions with a permissions boundary, and enable key rotation reminders",
        "Use IAM roles through ECS task roles and EC2 instance profiles to obtain automatically rotated temporary credentials"
      ],
      "answerIndex": 3,
      "explanation": "IAM roles provide temporary credentials that AWS rotates and delivers through task roles or instance profiles, so there is no long-term secret to store or leak and no manual rotation · Secrets Manager rotation reduces rotation effort, but the keys are still long-term access keys that must be stored and loaded into the system, so this is less secure than a role · Parameter Store SecureString encrypts the value, but the key remains permanent data with no automatic rotation · A shared IAM user violates least privilege, and a permissions boundary does not make the key temporary"
    },
    {
      "q": "A Python application on Amazon EC2 uses boto3 to write items to a provisioned-capacity Amazon DynamoDB table. When hundreds of customer batch jobs start at the same time at midnight, `ProvisionedThroughputExceededException` errors occur intermittently. The current code retries immediately every 100 milliseconds, which causes all clients to retry at the same moment over and over, resulting in a low success rate. The team wants to adjust the retry logic in the most appropriate way. What should the team do?",
      "options": [
        "Retry with exponential backoff and add random jitter to the wait time",
        "Retry with exponential backoff but use the same wait time for every client so that retry timing is predictable",
        "Retry at a fixed interval of 1 second each time with a limit on the number of attempts, to avoid increasing the load on DynamoDB",
        "Permanently double the table's write capacity and add no further retry logic to the application"
      ],
      "answerIndex": 0,
      "explanation": "Exponential backoff lengthens the wait between attempts, and jitter randomizes the timing to spread clients out so they do not retry simultaneously (the thundering herd problem), which is the cause of this issue · Backoff without jitter still brings clients that started together back at the same time on every round · A fixed interval does not increase the wait and still causes repeated collisions, so it does not reduce throttling during a burst · Permanently increasing capacity is wasteful for a short burst, and throttling can still occur whenever a burst exceeds capacity if there is no good retry logic"
    },
    {
      "q": "An application that calls several AWS APIs repeatedly logs 403 `AccessDenied` and 400 `ValidationException` errors from certain calls, caused by incorrect policies and malformed parameters. The team is adding exponential backoff retry logic around every call so that requests succeed. The team lead must decide which types of errors to retry so that the design is correct. What should the lead decide?",
      "options": [
        "Retry all 4xx errors with exponential backoff because a recently fixed policy may take time to propagate before taking effect",
        "Do not retry 403 and 400 because they are client-side errors, but retry throttling errors and 5xx errors with backoff",
        "Retry only 403 errors with backoff because permissions are eventually consistent, but do not retry 400 or 5xx errors",
        "Do not retry in any case and have users resubmit the operation, to prevent the application from creating duplicate requests"
      ],
      "answerIndex": 1,
      "explanation": "General 4xx errors such as 400 and 403 result from an incorrect request or permissions, and retrying does not change the outcome, so they should not be retried; throttling and 5xx errors are temporary problems that should be retried with backoff · Although IAM is somewhat eventually consistent, retrying all 4xx errors adds load for permanent errors and hides bugs · Retrying only 403 is an overgeneralization and also fails to cover throttling · Never retrying causes temporary 5xx and throttling errors to fail unnecessarily"
    },
    {
      "q": "A team has a Java application on Amazon EC2 that calls AWS service APIs through the AWS SDK for Java. The team has not written any retry logic and has not configured the client beyond the defaults. Occasionally the service responds with `503 Service Unavailable` for short periods. The QA team is unsure whether to add their own retry code and asks how the application will behave on these 503 responses without any code changes. What is the behavior?",
      "options": [
        "The SDK returns the error to the application immediately without retrying, because retries must be enabled through configuration first",
        "The SDK retries immediately and repeatedly until the request succeeds, because a 503 indicates the service is now ready to accept new requests",
        "The SDK automatically retries 5xx and throttling errors with exponential backoff, up to a default number of attempts",
        "The SDK retries only throttling-related 4xx errors and skips 5xx errors, because a 5xx means the service is permanently down"
      ],
      "answerIndex": 2,
      "explanation": "The AWS SDK has built-in retries with exponential backoff for throttling and 5xx errors, up to a default number of attempts (configurable), with no code required · Disabling retries must be done explicitly, which is not the default · Immediate repeated retries would add to the load on the service, which the SDK does not do · 5xx errors are a primary target of retries, not an exception, and throttling errors that are 4xx are also retried, so the option that skips 5xx is incorrect"
    },
    {
      "q": "A platform team must call the API of a new AWS service from an embedded device that runs a plain shell script and has only `curl` and `openssl`; the AWS CLI and SDKs cannot be installed. The device already has temporary IAM credentials. The security team requires that requests be authenticated and verifiably unmodified in transit. What should the team do?",
      "options": [
        "Send the access key and secret key in an `Authorization` header using Basic authentication over HTTPS so the service can verify them",
        "Send the request over HTTPS and attach only the `X-Amz-Security-Token` header without signing, because TLS already prevents modification",
        "Send the request to the instance's IMDS so that IMDS signs the request, then forward it to the API",
        "Sign the request with Signature Version 4 and include the signature in the `Authorization` header or query string"
      ],
      "answerIndex": 3,
      "explanation": "Calling AWS APIs directly requires signing with Signature Version 4, which uses the secret key to create a signature over the request to authenticate the caller and prevent tampering; it can be placed in the `Authorization` header or the query string · AWS does not accept Basic authentication with a raw key and secret, and sending the secret is insecure · TLS encrypts the transport, but AWS still requires a signature to identify the caller, and the security token is only a component of temporary credentials · IMDS provides metadata and credentials; it does not sign requests"
    },
    {
      "q": "A DevOps team is writing a guideline for debugging AWS CLI behavior, such as credential lookup and unusual retries. The guideline should explain which language SDK the CLI is built on, so that engineers can apply their knowledge of the credential provider chain and retry behavior of the same SDK. Which statement is correct?",
      "options": [
        "The AWS CLI is built on the AWS SDK for Python (boto3/botocore), so it uses a similar credential provider chain",
        "The AWS CLI is built on the AWS SDK for Java, so a JVM must be installed on the machine to run the CLI",
        "The AWS CLI is built on the AWS SDK for JavaScript, so it is distributed through npm and requires Node.js on the machine",
        "The AWS CLI is built on the AWS SDK for Go, so it is a single binary with no external language runtime dependency"
      ],
      "answerIndex": 0,
      "explanation": "The AWS CLI (v1 and v2) is built on the SDK for Python (boto3/botocore), so the CLI's credential lookup order and retry behavior are consistent with other AWS SDKs that use the same provider chain · The CLI does not require a JVM because it is not built on the SDK for Java · Node.js is not required because it is not built on the SDK for JavaScript and is not primarily distributed through npm · The SDK for Go is not the basis of the CLI, even though CLI v2 is distributed as an installer that bundles its own runtime"
    },
    {
      "q": "An e-commerce team's AWS Lambda application writes a large volume of items to an on-demand Amazon DynamoDB table during campaigns. The team already uses an AWS SDK configured with retries and backoff, but still sees continuous `ThrottlingException` errors. The team observes that the system's normal load constantly exceeds the account's quota in that Region, not just during short bursts. What should the team do next?",
      "options": [
        "Increase the SDK's maximum retry count to a higher value so that requests are retried until they always succeed",
        "Request an increase to the relevant quota through Service Quotas",
        "Disable the SDK's built-in retries and write custom retry logic in the Lambda function with a tuned backoff",
        "Switch to larger batch writes per call to reduce the number of requests per second sent to the API"
      ],
      "answerIndex": 1,
      "explanation": "When normal load exceeds the account quota, retries do not help because the limit is simply lower than the demand, so the quota must be increased through Service Quotas · Increasing retries only makes requests wait longer while still exceeding the limit · Custom retry logic does not change the ceiling, and the SDK's built-in retries already do the same thing · Batch writes can reduce the number of calls in some cases, but throttling caused by an account quota still depends on the number of items or units written, so it does not address the root cause"
    },
    {
      "q": "A developer at a consulting firm works with three customer AWS accounts from a single laptop and switches between accounts several times a day when calling the CLI. The developer wants to keep the credentials and Region for each account separate, avoid editing files or re-exporting variables each time, and select the account each time a command is run. Which mechanism should the developer use?",
      "options": [
        "Store the credentials of all accounts in the same `[default]` section as multiple values and let the CLI choose randomly at run time",
        "Export `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` again in the shell each time the account needs to change",
        "Named profiles in `~/.aws/credentials` and `~/.aws/config`, selected with `--profile` or `AWS_PROFILE`",
        "Edit the `[default]` values in the credentials file each time the account must be switched, and restore them when the work is done"
      ],
      "answerIndex": 2,
      "explanation": "Named profiles keep credentials and Region separate for each account and can be selected per command with `--profile` or per session with `AWS_PROFILE`, with no need to edit files repeatedly · `[default]` holds only one set of values, and the CLI does not randomly choose among multiple values · Re-exporting environment variables each time works but risks using the wrong account and is repetitive work, which contradicts the requirement to avoid re-exporting · Editing the default each time risks running commands against the wrong account and requires constant file edits"
    },
    {
      "q": "A developer requests temporary credentials from AWS STS and copies the `AccessKeyId`, which begins with `ASIA...`, and the `SecretAccessKey` into `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` in the environment of a CI script. When running `aws s3 ls`, the developer receives the error `The security token included in the request is invalid`, even though the key and secret are correct and have not expired. What value is missing?",
      "options": [
        "`AWS_DEFAULT_REGION`, which must match the Region of the STS endpoint that issued the credentials",
        "`AWS_ROLE_ARN`, which specifies the role that issued the credentials so the CLI can assume it again",
        "`AWS_CA_BUNDLE`, so that the CLI trusts the certificate of the STS endpoint that issued the credentials",
        "`AWS_SESSION_TOKEN`, which is issued together with temporary credentials"
      ],
      "answerIndex": 3,
      "explanation": "An access key beginning with ASIA is a temporary credential, which must always be sent together with a session token. If `AWS_SESSION_TOKEN` is not set, the request is rejected because the token is invalid · `AWS_DEFAULT_REGION` affects the target service's Region and is not part of validating the token · `AWS_ROLE_ARN` is used in web identity and assume-role flows and does not fix credentials that were already issued · `AWS_CA_BUNDLE` relates to TLS certificate trust and would produce an SSL error, not an invalid security token error"
    },
    {
      "q": "An application on Amazon EC2 has an IAM role with permission to write to Amazon S3 attached. The ops team previously ran `aws configure` on this machine using the access key of an IAM user with read-only access, which created a `~/.aws/credentials` file. No environment variables are currently set, and the application runs as the same user that ran `aws configure`. When the application writes to S3, it receives AccessDenied. The team wants to know which credentials are being used.",
      "options": [
        "The credentials in `~/.aws/credentials`, because they come before the instance profile in the provider chain order",
        "The instance profile credentials, because the role attached to the instance always has the highest priority",
        "The instance profile credentials, because IMDS detects that the credentials file contains long-term keys and skips it",
        "No credentials are used, because the SDK finds two sources and stops to prevent a conflict"
      ],
      "answerIndex": 0,
      "explanation": "The provider chain checks sources in order: command line/environment variables, the shared credentials/config file, and then container credentials and the instance profile. The `~/.aws/credentials` file comes before the instance profile, so it is used, resulting in read-only permissions · The instance profile is at the end of the chain order, not the top · IMDS does not inspect or skip local files; the order is behavior of the SDK itself · The SDK does not stop when multiple sources exist, because it uses the first set found in order; the fix is to remove the file"
    },
    {
      "q": "A developer logged in to an Amazon EC2 instance needs to find the instance ID of the machine they are running on so it can be written to a script's log. The instance's IAM role has no permissions other than `s3:GetObject`. The team does not want to add permissions and does not want to call the EC2 API. What should the developer do?",
      "options": [
        "Call `ec2:DescribeInstances` with an SDK, filtering by the machine's private IP address",
        "Call `http://169.254.169.254/latest/meta-data/instance-id` from inside the instance",
        "Read the instance ID from `http://169.254.169.254/latest/user-data`, where EC2 automatically provides it",
        "Call `http://169.254.169.254/latest/meta-data/instance-id` from an external machine using the instance's public IP address"
      ],
      "answerIndex": 1,
      "explanation": "The instance metadata service is reachable from inside the instance at the link-local address 169.254.169.254 without any IAM permission and without calling the EC2 API · `ec2:DescribeInstances` requires permission, which this role does not have, and it is an EC2 API call, which violates the requirement · `user-data` is a script or data defined by the user at launch and does not automatically contain the instance ID · IMDS is link-local and cannot be reached from outside using a public IP"
    },
    {
      "q": "A team runs `aws s3 ls --profile prod-account` on a build machine where `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` for the dev account are already set in the environment. The `~/.aws/credentials` file contains both `[default]` and `[prod-account]`, and the machine also has an instance profile attached. The team wants to know which credentials will be used when this command runs.",
      "options": [
        "The dev account credentials from the environment variables, because environment variables have higher precedence than command line options",
        "The credentials of `[default]` in `~/.aws/credentials`, because the CLI always uses default when environment variables are set",
        "The credentials of the `prod-account` profile, because `--profile` is a command line option, which has the highest precedence",
        "The instance profile credentials, because they are the source AWS recommends and come before local files"
      ],
      "answerIndex": 2,
      "explanation": "Command line options such as `--profile` have the highest precedence in the AWS CLI, so the `prod-account` profile is used even though environment variables are set · Environment variables have lower precedence than command line options and come before the config files, so they are used when `--profile` is not specified · `[default]` is used when no profile is specified and no higher-precedence source is present, not when environment variables are set · The instance profile is at the end of the order; although it is the recommended approach for security, that does not mean it has the highest precedence in the chain"
    },
    {
      "q": "A team develops a Python application on Amazon EC2 in a private subnet that accesses AWS services through VPC endpoints and has no internet gateway. The application calls an AWS service and is occasionally throttled during short bursts. The team wants retries to happen automatically and appropriately, with the **least additional code**, and without changing the network architecture. What should the team do?",
      "options": [
        "Write a custom retry decorator that sleeps for a fixed 1 second and wrap every API call in the application with it",
        "Create a separate Lambda function that calls the API on the application's behalf and retries every error it receives, whether 4xx or 5xx",
        "Call the API over HTTP directly, sign requests with SigV4, and implement exponential backoff in the application code",
        "Use boto3 as usual, which has built-in retries with exponential backoff, and adjust the maximum retry attempts if necessary"
      ],
      "answerIndex": 3,
      "explanation": "boto3 already provides retries with exponential backoff for throttling and 5xx errors, and the number of attempts or the retry mode can be adjusted through configuration, so it requires the least additional code · A fixed 1-second sleep is not backoff, multiple clients will collide repeatedly, and it is code the team must maintain · A separate Lambda function adds complexity and cost, and retries 4xx errors that should not be retried · Calling HTTP directly with SigV4 requires the most code to write and maintain, and discards capabilities the SDK already provides"
    }
  ]
};

export default topic;
