import type { Topic } from "../types";

const topic: Topic = {
  "slug": "cli-sdk",
  "no": "09",
  "title": "AWS Fundamentals: CLI, SDK & IAM",
  "subtitle": "CLI Profiles, SDK, IMDS, Credentials Chain, Exponential Backoff และ SigV4 สำหรับ DVA-C02",
  "category": "foundations",
  "icon": "KeyRound",
  "summary": "หัวข้อนี้ครอบคลุมพื้นฐานสำคัญของการพัฒนาบน AWS ที่ออกสอบ DVA-C02 บ่อย ได้แก่ EC2 Instance Metadata Service (IMDS) สำหรับดึง IAM role credentials โดยไม่ต้องเก็บ access key, IMDSv1 vs IMDSv2 (token-based), การจัดการ AWS CLI named profiles และ MFA ผ่าน STS, ภาพรวม AWS SDK, ลำดับ Default Credentials Provider Chain (env vars ก่อน profile ก่อน instance role), กลยุทธ์ Exponential Backoff + jitter เมื่อเจอ throttling/5xx, Service Quotas และการลงนาม request ด้วย Signature v4 (SigV4) จุดที่ออกสอบเน้นคือลำดับ credentials chain, เงื่อนไขการ retry (5xx/throttling retry แต่ 4xx ไม่ retry), token-based IMDSv2 และความเข้าใจว่า SDK/CLI ทำ SigV4 signing ให้อัตโนมัติ",
  "readMin": 22,
  "sections": [
    {
      "id": "imds",
      "no": "01",
      "title": "EC2 Instance Metadata Service (IMDS)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**EC2 Instance Metadata Service (IMDS)** ให้ EC2 instance เรียกดูข้อมูลของตัวเองได้โดยไม่ต้องใช้ IAM permission ใดๆ เข้าถึงผ่าน URL พิเศษ (**link-local address**) ที่ **http://169.254.169.254/latest/meta-data** ซึ่งเข้าถึงได้จากภายใน instance เท่านั้น เข้าจากภายนอกไม่ได้"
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
          "body": "กับดักข้อสอบ: IMDS ดึง **temporary credentials** ของ IAM Role ได้ แต่**ดึง IAM policy ที่ผูกกับ role ไม่ได้** และ credentials เหล่านี้ rotate อัตโนมัติ ห้ามเข้าใจผิดว่าเป็น access key ถาวร"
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
          "text": "AWS แนะนำให้ใช้ **IMDSv2** ซึ่งปลอดภัยกว่าด้วยการเป็น **token-based** ต้องขอ **session token** ก่อนแล้วจึงนำไปใช้ใน request เพื่อป้องกันการโจมตีแบบ **SSRF (Server-Side Request Forgery)**"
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
          "text": "**Named Profiles** ช่วยให้จัดการหลายชุด credentials/หลายบัญชีบนเครื่องเดียวได้ โดยเก็บใน 2 ไฟล์: **~/.aws/credentials** (เก็บ access key) และ **~/.aws/config** (เก็บ region/output) แล้วเลือกใช้ผ่าน flag **--profile**"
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
          "text": "เมื่อ policy บังคับ **MFA** สำหรับการเรียก API ต้องขอ **temporary credentials** ที่ผ่าน MFA ก่อน โดยใช้คำสั่ง **aws sts get-session-token** พร้อมระบุ MFA device และ token code"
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
          "text": "**AWS SDK (Software Development Kit)** คือชุดเครื่องมือสำหรับเรียก **AWS API** จากภายในโค้ดแอปพลิเคชันแบบ **programmatic** แทนการคลิกใน Console หรือพิมพ์คำสั่ง CLI ทำให้แอปสามารถสร้าง, อ่าน, จัดการ resource บน AWS ได้โดยตรง"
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
          "text": "เมื่อ SDK/CLI ต้องการ credentials มันจะค้นหาตาม **ลำดับ (chain)** ที่กำหนดไว้ และ**ใช้ชุดแรกที่เจอ** การเข้าใจลำดับนี้สำคัญมากเพราะเป็นกับดักข้อสอบยอดนิยม"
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
          "body": "กับดักข้อสอบสุดคลาสสิก: ถ้า EC2 instance มี IAM Role attached แต่มี **environment variables** ตั้ง credentials ของ IAM user ไว้ด้วย -> SDK จะใช้ **environment variables ก่อน** (ลำดับสูงกว่า) ไม่ใช่ instance role! ถ้า env vars สิทธิ์ไม่พอจะเจอ AccessDenied ทั้งที่ role มีสิทธิ์"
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
          "text": "เมื่อ API call ล้มเหลวด้วย **throttling** (เช่น ProvisionedThroughputExceededException, ThrottlingException) หรือ **5xx Server Error** ควร retry ด้วย **Exponential Backoff** คือเพิ่มเวลา wait แบบ**ทวีคูณ** ในแต่ละครั้งที่ retry (เช่น 1s, 2s, 4s, 8s...) พร้อมเพิ่ม **jitter** (ค่า random) เพื่อกระจาย load"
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
          "type": "bulletList",
          "items": [
            "**SDK ทำ exponential backoff ให้อัตโนมัติ** สำหรับ throttling และ 5xx (built-in retry) ปรับ max attempts ได้",
            "ถ้าเรียก API โดยตรง (ไม่ผ่าน SDK) ต้อง implement backoff + jitter เอง",
            "**4xx client errors ทั่วไปไม่ควร retry** เพราะ retry ไปก็ผิดเหมือนเดิม (ยกเว้น throttling)",
            "**jitter** ช่วยกัน thundering herd (client หลายตัว retry พร้อมกัน)",
            "ถ้าชน limit จริงต่อเนื่อง -> ขอ **Service Limit Increase** ผ่าน **Service Quotas** console/API"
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
          "text": "**AWS Signature v4 (SigV4)** คือกระบวนการ **ลงนาม (sign)** HTTP request ด้วย AWS credentials ทุกครั้งที่เรียก AWS API จุดประสงค์คือพิสูจน์ **ตัวตน (authentication)** ของผู้เรียก และยืนยันว่า request **ไม่ถูกแก้ไขระหว่างทาง (integrity)**"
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
  "examQuestions": [
    {
      "q": "แอปบน EC2 ต้องการ IAM role credentials ชั่วคราวเพื่อเรียก S3 โดยไม่ฝัง access key ในโค้ด developer ต้องเรียกข้อมูลจากที่ใดภายใน instance เพื่อดึง credentials เหล่านี้?",
      "options": [
        "เรียก IMDS ที่ 169.254.169.254 path iam/security-credentials/<role-name>",
        "เรียก IMDS ที่ 169.254.169.254 path latest/user-data เพื่ออ่าน credentials ของ role",
        "เรียก endpoint สาธารณะของ IAM จาก instance โดยใช้ access key ถาวรของ admin",
        "เรียก IMDS ที่ 169.254.169.254 path iam/policy เพื่ออ่าน policy ของ role"
      ],
      "answerIndex": 0,
      "explanation": "IMDS ผ่าน link-local address `169.254.169.254` คืน **temporary credentials** ของ role ที่ path `iam/security-credentials/<role-name>` และ rotate อัตโนมัติ · `user-data` เก็บ bootstrap script ไม่ใช่ credentials · การใช้ access key ถาวรขัดกับโจทย์ที่ห้ามฝัง key · IMDS **ไม่คืน IAM policy** ที่ผูกกับ role มาให้ดู"
    },
    {
      "q": "ทีม security พบว่าแอปบน EC2 มีช่องโหว่ SSRF ที่ให้ผู้โจมตีทำให้เซิร์ฟเวอร์ส่ง GET ไปยัง metadata endpoint ได้ ต้องการลดความเสี่ยงการขโมย credentials ของ role โดยยังให้แอปใช้ metadata ได้ ควรทำอย่างไร?",
      "options": [
        "ย้ายไปใช้ HTTPS กับ IMDSv1 เพื่อให้ GET ตรง ๆ ปลอดภัยขึ้นอย่างมาก",
        "บังคับใช้ IMDSv2 ที่ต้อง PUT ขอ session token ก่อนแล้วใช้ใน GET",
        "เปลี่ยน URL ของ IMDS เป็นที่อยู่อื่นแทน 169.254.169.254 ของ link-local",
        "ถอด role แล้วฝัง access key ลง environment variable ของ instance แทน"
      ],
      "answerIndex": 1,
      "explanation": "**IMDSv2** เป็น token-based: ต้อง **PUT** ขอ token (มี TTL) แล้วส่ง header `X-aws-ec2-metadata-token` ใน GET ป้องกัน SSRF ได้ · IMDSv1 ยังเป็น GET ตรง ๆ และความต่างไม่ใช่เรื่อง HTTPS (ทั้งสองใช้ HTTP) · URL เดียวกัน 169.254.169.254 เปลี่ยนไม่ได้ · ฝัง access key ลด security และเสี่ยงรั่วมากกว่า"
    },
    {
      "q": "developer ใช้ AWS CLI จัดการสองบัญชี และต้องการเก็บ credentials ของบัญชี prod ไว้ใน profile ชื่อ prod-account พร้อม region คนละค่ากับ default ในไฟล์ `~/.aws/config` ควรเขียนหัวข้อ profile อย่างไร?",
      "options": [
        "เขียนเป็น [prod-account] ในไฟล์ config เหมือนไฟล์ credentials",
        "เขียนเป็น [profile prod-account] ในไฟล์ credentials",
        "เขียนเป็น [profile prod-account] ในไฟล์ config",
        "เขียนเป็น [default prod-account] ในไฟล์ config"
      ],
      "answerIndex": 2,
      "explanation": "ใน `~/.aws/config` profile ที่ไม่ใช่ default ต้องมีคำว่า **profile** นำหน้า (`[profile name]`) ส่วนใน `~/.aws/credentials` ใช้แค่ `[name]` · การเขียน [prod-account] ใน config จะไม่ถูกจับเป็น profile · ใน credentials ไม่ใช้คำว่า profile · ไม่มีรูปแบบ [default prod-account]"
    },
    {
      "q": "policy ขององค์กรบังคับให้ IAM user ต้องผ่าน MFA ก่อนเรียก API ผ่าน CLI developer ต้องได้ temporary credentials ที่ผ่านการยืนยัน MFA แล้ว ควรเรียกคำสั่งใดและต้องตั้งค่าอะไรเพิ่มหลังได้ผลลัพธ์?",
      "options": [
        "aws iam create-access-key แล้วใช้ access key ที่ได้โดยไม่ต้องมี SessionToken",
        "aws sts decode-authorization-message แล้วนำ token ที่ถอดรหัสได้ไปตั้งใน CLI",
        "aws configure --profile mfa แล้วกรอก MFA code ลงในช่อง secret access key",
        "aws sts get-session-token ด้วย --serial-number และ --token-code แล้วใช้ SessionToken"
      ],
      "answerIndex": 3,
      "explanation": "`aws sts get-session-token` รับ `--serial-number` (ARN ของ MFA device) และ `--token-code` คืน temporary credentials (AccessKeyId ขึ้นต้น **ASIA**) ที่ต้องใช้ร่วมกับ **SessionToken** · create-access-key ได้ long-term key ที่ไม่ผ่าน MFA · decode-authorization-message ใช้ถอดรหัสข้อความ error ไม่ใช่ขอ credentials · aws configure ไม่ได้ทำ MFA exchange"
    },
    {
      "q": "developer รัน `aws ec2 run-instances --dry-run` แล้วได้ error ชื่อ DryRunOperation ทีมต้องการเข้าใจว่าผลนี้หมายถึงอะไรเกี่ยวกับสิทธิ์ของผู้ใช้?",
      "options": [
        "ผู้ใช้มีสิทธิ์รันคำสั่งนั้น แต่ AWS ไม่ทำจริงเพราะ --dry-run",
        "ผู้ใช้ไม่มีสิทธิ์ และคำสั่งจริงจะล้มเหลวด้วย UnauthorizedOperation แน่นอน",
        "instance ถูกสร้างจริงไปแล้วแต่ยังรอการยืนยันขั้นสุดท้ายจากระบบ",
        "คำสั่งมี syntax ผิด จึงไม่สามารถประเมินสิทธิ์ของผู้ใช้ได้เลย"
      ],
      "answerIndex": 0,
      "explanation": "`--dry-run` ทดสอบสิทธิ์โดยไม่ลงมือทำจริง: ถ้ามีสิทธิ์จะได้ **DryRunOperation** ถ้าไม่มีสิทธิ์จะได้ **UnauthorizedOperation** · กรณีไม่มีสิทธิ์คือ error อีกตัวหนึ่ง ไม่ใช่ DryRunOperation · ไม่มีการสร้าง instance จริง · ถ้า syntax ผิดจะได้ error ประเภทพารามิเตอร์ ไม่ใช่ DryRunOperation"
    },
    {
      "q": "developer ได้รับ error ที่มีข้อความเข้ารหัสยาวหลังถูก AccessDenied จากคำสั่ง EC2 และต้องการรู้ว่า policy ใดเป็นตัวปฏิเสธ โดยใช้ CLI ควรใช้คำสั่งใด?",
      "options": [
        "aws sts get-session-token --encoded-message <msg> เพื่อดู policy ที่ปฏิเสธ",
        "aws sts decode-authorization-message --encoded-message <msg>",
        "aws ec2 run-instances --dry-run เพื่อถอดรหัสข้อความ error ที่เกิดขึ้นแล้ว",
        "aws iam get-policy --policy-arn <msg> เพื่ออ่านข้อความที่เข้ารหัสไว้"
      ],
      "answerIndex": 1,
      "explanation": "`aws sts decode-authorization-message` ถอดรหัสข้อความ error เพื่อดูว่าถูกปฏิเสธเพราะอะไร และผู้เรียกต้องมี `sts:DecodeAuthorizationMessage` · get-session-token ขอ credentials ไม่มี option นี้ · --dry-run ใช้ทดสอบสิทธิ์ก่อนทำ ไม่ถอดรหัสข้อความที่เกิดขึ้นแล้ว · iam get-policy รับ ARN ไม่ใช่ข้อความเข้ารหัส"
    },
    {
      "q": "แอปบน EC2 มี IAM role แนบอยู่ และ role มีสิทธิ์ s3:PutObject แต่ทีมเผลอตั้ง environment variable AWS_ACCESS_KEY_ID/AWS_SECRET_ACCESS_KEY ของ IAM user ที่มีสิทธิ์อ่านอย่างเดียวไว้ด้วย แล้วแอปได้ AccessDenied ตอนเขียน S3 เพราะอะไร?",
      "options": [
        "SDK ใช้ instance profile ก่อนเสมอ จึงต้องมี policy conflict ใน role",
        "SDK ใช้ ~/.aws/credentials ก่อน environment variables ตามลำดับของ chain",
        "SDK ใช้ env variables ก่อน instance profile ตาม provider chain",
        "IMDS ปิดตัวเองเมื่อมี environment variables ตั้งไว้ จึงใช้ role ไม่ได้"
      ],
      "answerIndex": 2,
      "explanation": "ลำดับ provider chain: command line → **environment variables** → CLI credentials/config file → container credentials → **EC2 instance profile (ลำดับสุดท้าย)** SDK ใช้ชุดแรกที่เจอ จึงใช้ IAM user ที่อ่านได้อย่างเดียว · instance profile ไม่ใช่อันดับแรก · config file อยู่หลัง env vars · IMDS ไม่ได้ปิดตัวเอง แค่ไม่ถูกใช้เพราะเจอ credentials ก่อนแล้ว"
    },
    {
      "q": "ทีมต้องการให้แอปบน ECS และ EC2 เข้าถึง DynamoDB อย่างปลอดภัยที่สุด โดยลดความเสี่ยงเรื่อง secret ค้างในระบบและไม่ต้อง rotate key เอง ควรทำอย่างไร?",
      "options": [
        "เก็บ access key ของ IAM user ไว้ใน environment variables ของ container",
        "เก็บ access key ไว้ใน ~/.aws/credentials บนทุก instance ที่รันแอป",
        "ฝัง access key ลงในโค้ดและเข้ารหัสด้วย base64 ก่อน commit เข้า repo",
        "ใช้ task role และ instance profile ที่ให้ temporary credentials rotate เอง"
      ],
      "answerIndex": 3,
      "explanation": "**IAM role** ให้ temporary credentials ที่ rotate อัตโนมัติ ไม่มี secret ค้างบนระบบ จึงปลอดภัยสุด · access key ใน env vars หรือไฟล์เป็น long-term secret ที่ต้อง rotate เองและเสี่ยงรั่ว · base64 ไม่ใช่การเข้ารหัส และ key ในโค้ดเสี่ยงหลุดไปกับ source"
    },
    {
      "q": "แอปเรียก DynamoDB ได้รับ ProvisionedThroughputExceededException เป็นครั้งคราวในช่วง burst และ client หลายตัว retry ทันทีพร้อมกัน ทำให้เกิด throttle ซ้ำ ควรปรับ logic การ retry อย่างไร?",
      "options": [
        "retry ด้วย exponential backoff พร้อมเพิ่ม jitter",
        "retry ทันทีและถี่ขึ้นเรื่อย ๆ จนกว่าจะสำเร็จ",
        "ตั้งช่วงรอ retry เท่ากันทุกครั้งให้ทุก client",
        "ไม่ retry เลยและให้ผู้ใช้ส่งคำขอใหม่เอง"
      ],
      "answerIndex": 0,
      "explanation": "throttling ควร retry ด้วย **exponential backoff** (รอเพิ่มแบบทวีคูณ) และเพิ่ม **jitter** เพื่อกัน thundering herd · retry ทันทีรัว ๆ ทำให้ throttle หนักขึ้น · ช่วงรอคงที่ทำให้ client ชนกันพร้อมกันอีก · ไม่ retry ทิ้งภาระให้ผู้ใช้ทั้งที่ SDK มี built-in retry ให้"
    },
    {
      "q": "แอปได้รับ error 403 AccessDenied และ 400 Bad Request จาก API call หลายครั้ง ทีมกำลังพิจารณาเพิ่มลอจิก retry เพื่อให้ request สำเร็จ ควรตัดสินใจอย่างไรกับ error ประเภทนี้?",
      "options": [
        "retry ด้วย exponential backoff เพราะทุก 4xx เป็น transient error ได้",
        "ไม่ควร retry 4xx ทั่วไปเพราะเป็นความผิดฝั่ง client",
        "retry ทันทีสามครั้งเพราะ AccessDenied มักหายเองเมื่อรอสักครู่",
        "ย้ายไปใช้ Service Quotas เพื่อเพิ่ม limit ของ API ที่ถูกปฏิเสธ"
      ],
      "answerIndex": 1,
      "explanation": "**4xx client errors ทั่วไปไม่ควร retry** เพราะผิดที่ request หรือสิทธิ์ ซึ่ง retry แล้วก็ผิดเหมือนเดิม (ยกเว้น throttling) · 4xx ไม่ได้เป็น transient ทั้งหมด · AccessDenied ไม่หายเอง ต้องแก้ policy · Service Quotas ใช้ขอเพิ่ม limit กรณีชนจริง ไม่ใช่แก้ 400/403"
    },
    {
      "q": "แอปเรียก API ที่คืน 503 Service Unavailable เป็นครั้งคราว ทีมใช้ AWS SDK และไม่ได้เขียน retry เอง ผลที่ควรเกิดขึ้นคืออะไร?",
      "options": [
        "SDK ไม่ retry ให้เลย ต้อง implement backoff เองทุกครั้งที่เรียก API",
        "SDK retry ทันทีโดยไม่มี backoff เพื่อให้ได้ผลลัพธ์เร็วที่สุดเท่าที่ทำได้",
        "SDK retry ให้เองด้วย exponential backoff สำหรับ 5xx และ throttling",
        "SDK retry เฉพาะ error 4xx ทุกชนิดเท่านั้น ส่วน 5xx จะไม่ retry"
      ],
      "answerIndex": 2,
      "explanation": "AWS SDK มี **built-in retry พร้อม exponential backoff** สำหรับ throttling และ 5xx และปรับ max attempts ได้ · ต้อง implement เองเฉพาะเมื่อเรียก API โดยตรงไม่ผ่าน SDK · SDK ไม่ retry แบบไม่มี backoff · 4xx ทั่วไปไม่ถูก retry เพราะ retry ไปก็ไม่หาย"
    },
    {
      "q": "developer ต้องเรียก AWS API จากสคริปต์ที่ใช้ curl และต้องพิสูจน์ตัวตนพร้อมยืนยันว่า request ไม่ถูกแก้ไขระหว่างทาง โดยไม่มี SDK หรือ CLI ให้ใช้ ควรทำอย่างไร?",
      "options": [
        "ส่ง access key และ secret key ใน query string แบบ plain text ตรง ๆ",
        "เข้ารหัส request ด้วย HTTPS อย่างเดียวแล้วไม่ต้อง sign เพิ่มเติม",
        "ส่ง request ไปที่ IMDS เพื่อให้ IMDS ช่วย sign ให้แทนแอป",
        "Sign request ด้วย SigV4 ผ่าน Authorization header หรือ query string"
      ],
      "answerIndex": 3,
      "explanation": "**SigV4** ลงนาม request ด้วย credentials เพื่อพิสูจน์ตัวตนและ integrity ส่งผ่าน **Authorization header** หรือ **query string** (เช่น `X-Amz-Signature` ใน pre-signed URL) จำเป็นเมื่อเรียกด้วย raw HTTP · การส่ง secret key เปิดเผยความลับ · HTTPS ป้องกันการดักฟังแต่ AWS ยังต้องการ signature · IMDS ไม่ sign request ให้"
    },
    {
      "q": "ทีมถามว่า AWS CLI ที่ใช้สร้าง resource ทุกวันถูกสร้างบน SDK ภาษาใด และต้องการทราบเพื่อกำหนดแนวทาง debug พฤติกรรม credentials ของ CLI ข้อใดถูกต้อง?",
      "options": [
        "AWS CLI สร้างบน SDK for Python (boto3)",
        "AWS CLI สร้างบน AWS SDK for Java เป็นหลัก",
        "AWS CLI สร้างบน AWS SDK for JavaScript เป็นหลัก",
        "AWS CLI สร้างบน AWS SDK for Go เป็นหลัก"
      ],
      "answerIndex": 0,
      "explanation": "ข้อเท็จจริงที่ออกสอบ: **AWS CLI สร้างบน AWS SDK for Python (boto3)** จึงใช้ credentials provider chain ในแนวเดียวกับ SDK · Java, JavaScript และ Go เป็น SDK ที่มีอยู่จริงแต่ไม่ใช่ฐานของ CLI"
    },
    {
      "q": "ทีมใช้ SDK ใน Lambda เรียก DynamoDB อย่างหนัก และยังเจอ throttle แม้ใช้ backoff แล้ว เพราะ load ปกติเกิน limit ที่ account ได้รับ ทีมควรทำอะไรเป็นขั้นต่อไป?",
      "options": [
        "เพิ่มจำนวนครั้ง retry เป็นไม่จำกัดโดยไม่เปลี่ยน limit",
        "ขอเพิ่ม limit ผ่าน Service Quotas",
        "เปลี่ยน SDK เป็นภาษาอื่นที่ retry ได้เร็วกว่าเดิม",
        "ปิด built-in retry ของ SDK เพื่อไม่ให้ซ้ำซ้อน"
      ],
      "answerIndex": 1,
      "explanation": "ถ้าชน limit จริงอย่างต่อเนื่อง ให้ขอ **Service Limit Increase** ผ่าน **Service Quotas** console/API · retry ไม่จำกัดไม่ทำให้ limit เพิ่ม · เปลี่ยนภาษา SDK ไม่ใช่แก้ที่ quota · ปิด retry ทำให้ error มากขึ้นเมื่อ transient throttle"
    },
    {
      "q": "บริษัทมี EC2 หลายเครื่องในหลายบัญชี developer ต้องการสลับไปมาระหว่างบัญชีด้วย CLI โดยเก็บ credentials ของแต่ละบัญชีแยกกันบนเครื่องเดียว และเลือกใช้เมื่อรันคำสั่งได้ ควรใช้กลไกใด?",
      "options": [
        "ตั้ง environment variables ใหม่ทุกครั้งโดยไม่ใช้ไฟล์ใด ๆ เลย",
        "แก้ [default] ในไฟล์ credentials ทุกครั้งที่ต้องสลับบัญชีใช้งาน",
        "Named profiles ใน credentials/config แล้วเลือกด้วย --profile",
        "ฝัง credentials ของทุกบัญชีเข้าไปใน URL ของ IMDS ของ instance"
      ],
      "answerIndex": 2,
      "explanation": "**Named Profiles** เก็บหลายชุด credentials/config บนเครื่องเดียวและเลือกด้วย `--profile` · การแก้ default ทุกครั้งเสี่ยงใช้บัญชีผิดและไม่สะดวก · ตั้ง env vars ซ้ำก็ได้แต่ไม่ใช่กลไกที่ออกแบบสำหรับเรื่องนี้ · IMDS เป็นของ instance ไม่เกี่ยวกับการสลับบัญชี"
    },
    {
      "q": "ทีมได้รับ error ว่า credentials ไม่ถูกต้อง หลังนำ AccessKeyId ที่ขึ้นต้นด้วย ASIA จาก STS ไปใส่ใน environment variable ทั้งที่ access key และ secret key ถูกต้อง สิ่งที่ขาดไปน่าจะเป็นอะไร?",
      "options": [
        "AWS_REGION ที่ต้องตรงกับ Region ของ STS endpoint",
        "AWS_MFA_DEVICE ที่ระบุ ARN ของ MFA device ของผู้ใช้",
        "AWS_PROFILE ที่ชี้ไปยัง profile ชื่อ default ในเครื่อง",
        "AWS_SESSION_TOKEN ที่มาพร้อม temporary credentials"
      ],
      "answerIndex": 3,
      "explanation": "temporary credentials จาก STS (AccessKeyId ขึ้นต้น **ASIA**) ต้องใช้ร่วมกับ **SessionToken** เสมอ ถ้าลืมตั้ง `AWS_SESSION_TOKEN` จะ error แม้ key ถูกต้อง · region ไม่ใช่สาเหตุของ credentials ไม่ถูกต้องโดยตรง · ไม่มี environment variable มาตรฐานชื่อ AWS_MFA_DEVICE · AWS_PROFILE ไม่ได้แทน session token"
    },
    {
      "q": "ทีมต้องการให้แอปบน EC2 ที่มี IAM role แนบอยู่ ใช้ credentials ของ role จริง ๆ แต่ในเครื่องเคยรัน `aws configure` ใส่ access key ของ IAM user ไว้ใน ~/.aws/credentials ด้วย และไม่มี environment variables ตั้งไว้ credentials ชุดใดจะถูกใช้?",
      "options": [
        "credentials ใน ~/.aws/credentials เพราะอยู่ก่อน instance profile ใน chain",
        "credentials ของ instance profile เพราะ role ถูก attach กับ instance",
        "credentials ที่ SDK สุ่มเลือกจากสองแหล่งทุกครั้งที่เรียก",
        "ไม่มี credentials ใดถูกใช้เพราะเกิด conflict ระหว่างสองแหล่ง"
      ],
      "answerIndex": 0,
      "explanation": "provider chain: command line → env vars → **CLI credentials/config file** → container → **instance profile (สุดท้าย)** SDK ใช้ชุดแรกที่เจอ จึงใช้ไฟล์ก่อน role · instance profile มีลำดับต่ำสุด · SDK ไม่สุ่ม · ไม่มี conflict เพราะใช้ชุดแรกที่เจอแล้วหยุด"
    },
    {
      "q": "developer ต้องการดูว่า EC2 instance ที่ตัวเองรันอยู่มี instance-id อะไร โดยไม่ต้องมี IAM permission ใด ๆ และไม่ต้องเรียก EC2 API ควรทำอย่างไร?",
      "options": [
        "เรียก IMDS จากเครื่องภายนอก instance โดยใช้ public IP ของ instance",
        "เรียก IMDS ที่ 169.254.169.254 path latest/meta-data/instance-id จากภายใน instance",
        "เรียก ec2:DescribeInstances ซึ่งต้องมี IAM permission ก่อน",
        "อ่านจาก latest/user-data ซึ่งเก็บ instance-id ไว้เสมอ"
      ],
      "answerIndex": 1,
      "explanation": "**IMDS** ให้ instance เรียกดูข้อมูลของตัวเอง (instance-id, hostname, AMI id ฯลฯ) ได้โดย **ไม่ต้องใช้ IAM permission** ผ่าน link-local `169.254.169.254` ซึ่งเข้าได้จากภายใน instance เท่านั้น · จากภายนอกเข้าไม่ได้ · DescribeInstances ต้องมี IAM permission · user-data เก็บ bootstrap script ที่ผู้ใช้ใส่ ไม่ใช่ instance-id"
    },
    {
      "q": "ทีมใช้ `aws s3 ls` แล้วเห็นผลต่างกันเมื่อรันบนเครื่องเดียวกันสองครั้ง ครั้งแรกใช้ `--profile prod-account` อีกครั้งไม่ระบุ profile และ environment ตั้ง AWS_ACCESS_KEY_ID ของบัญชี dev ไว้ ลำดับใดถูกใช้ในครั้งแรก?",
      "options": [
        "environment variable ซึ่งมีลำดับสูงกว่า command line option",
        "instance profile เพราะเป็นแหล่งที่ปลอดภัยที่สุดจึงมาก่อน",
        "--profile ซึ่งเป็น command line option มีลำดับสูงสุดใน chain",
        "~/.aws/credentials ที่ถูกใช้เสมอเพราะเป็นไฟล์ที่ผู้ใช้เก็บเอง"
      ],
      "answerIndex": 2,
      "explanation": "ลำดับ chain เริ่มจาก **command line options** (`--profile`, `--region`) ก่อน environment variables จึงใช้ prod-account ในครั้งแรก ส่วนครั้งที่สองที่ไม่ระบุ จะใช้ env vars ของ dev · env vars อยู่ต่ำกว่า command line · instance profile อยู่ลำดับสุดท้าย ไม่ใช่เพราะปลอดภัยที่สุด · ไฟล์ credentials อยู่หลัง env vars"
    },
    {
      "q": "แอป Python ใช้ boto3 บน EC2 ใน private subnet ไม่มี internet และถูก throttle เป็นครั้งคราวจาก service หนึ่ง ทีมต้องการให้โค้ด retry อัตโนมัติแบบเหมาะสมที่สุดโดย **เขียนโค้ดเพิ่มน้อยที่สุด** ควรทำอย่างไร?",
      "options": [
        "เขียนลูป retry แบบ sleep คงที่ 1 วินาทีรอบตัวเองรอบ API call",
        "เรียก API ด้วย raw HTTP ที่ sign ด้วย SigV4 และ implement backoff เอง",
        "สร้าง Lambda แยกที่ retry ทุก error รวมถึง 4xx",
        "ใช้ boto3 ตามปกติ และปรับ max retry attempts ของ SDK หากจำเป็น"
      ],
      "answerIndex": 3,
      "explanation": "SDK มี **retry พร้อม exponential backoff ในตัว** สำหรับ throttling และ 5xx และปรับ max attempts ได้ จึงเขียนโค้ดเพิ่มน้อยที่สุด · ลูป sleep คงที่ไม่มี backoff/jitter · raw HTTP ต้อง sign และ implement backoff เองทั้งหมด · retry ทุก error รวม 4xx ผิดหลัก เพราะ 4xx ทั่วไปไม่ควร retry"
    }
  ]
};

export default topic;
