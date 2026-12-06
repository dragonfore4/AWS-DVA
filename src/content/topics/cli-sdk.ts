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
      ],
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
  ]
};

export default topic;
