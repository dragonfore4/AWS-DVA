import type { Topic } from "../types";

const topic: Topic = {
  "slug": "advanced-identity",
  "no": "26",
  "title": "Advanced Identity",
  "subtitle": "STS, IAM Policy Evaluation & Directory Services",
  "category": "foundations",
  "icon": "KeyRound",
  "summary": "STS ออก temporary credentials (AssumeRole, MFA, DecodeAuthorizationMessage), ประเมิน IAM + bucket policy ข้าม account, ${aws:username}, iam:PassRole, permission boundary, Directory Service",
  "readMin": 10,
  "sections": [
    {
      "id": "sts-overview",
      "no": "01",
      "title": "AWS STS (Security Token Service) และ API สำคัญ",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS STS (Security Token Service)** คือบริการที่ออก **temporary security credentials** (ชุดกุญแจชั่วคราว) ให้เข้าถึง AWS resources แบบมีเวลาจำกัด"
        },
        {
          "type": "bulletList",
          "items": [
            "**ประกอบด้วย:** Access Key ID + Secret Access Key + **Session Token**",
            "**ใช้ได้กับ:** IAM user, IAM role, federated user และ user จาก identity provider ภายนอก",
            "**หมดอายุเอง** จึงไม่ต้องหมุน (rotate) หรือเพิกถอนด้วยมือ"
          ]
        },
        {
          "type": "paragraph",
          "text": "อายุของ temporary credentials ขึ้นกับ API ที่เรียก ตัวเลขของ **AssumeRole** ที่ต้องจำ:"
        },
        {
          "type": "bulletList",
          "items": [
            "ค่า default คือ **1 ชั่วโมง**",
            "ขอสั้นสุด **15 นาที**",
            "ขอยาวสุดเท่า **Maximum session duration** ของ role ซึ่งตั้งได้สูงสุด **12 ชั่วโมง**",
            "**ข้อยกเว้น (จำไว้สอบ):** **role chaining** (เอา credentials ของ role หนึ่งไป assume อีก role ต่อ เป็นทอดๆ) จำกัดที่ 1 ชั่วโมง"
          ]
        },
        {
          "type": "heading",
          "text": "API ของ STS ที่ต้องรู้สำหรับข้อสอบ"
        },
        {
          "type": "subCard",
          "title": "AssumeRole",
          "desc": "สวมบท (assume) IAM role ภายใน account เดียวกันหรือ **ข้าม account** ได้ temporary credentials ที่มีสิทธิ์ตาม permission policy ของ role นั้น"
        },
        {
          "type": "subCard",
          "title": "AssumeRoleWithSAML",
          "desc": "คืน credentials ให้ผู้ใช้ที่ล็อกอินผ่าน **SAML 2.0** identity provider (เช่น AD FS, Okta) ใช้กับ enterprise federation"
        },
        {
          "type": "subCard",
          "title": "AssumeRoleWithWebIdentity",
          "desc": "คืน credentials ให้ผู้ใช้ที่ล็อกอินผ่าน **web identity / OIDC provider** (เช่น Login with Amazon, Facebook, Google) — AWS **ไม่แนะนำให้เรียกตรงจาก mobile/web app** ให้ใช้ **Cognito Identity Pools** แทน"
        },
        {
          "type": "subCard",
          "title": "GetSessionToken",
          "desc": "สำหรับ IAM user (หรือ root) ขอ temporary credentials มักใช้เมื่อต้องการ **MFA** โดยส่ง MFA serial + token code ไปด้วย"
        },
        {
          "type": "subCard",
          "title": "GetFederationToken",
          "desc": "ออก credentials ให้ **federated user** โดยเรียกจาก IAM user (เช่น proxy/identity broker ของบริษัท) · สิทธิ์ที่ได้ = intersection ของสิทธิ์ IAM user กับ session policy ที่ส่งไป (intersection = เอาเฉพาะส่วนที่ทั้งสองฝั่งอนุญาตตรงกัน)"
        },
        {
          "type": "subCard",
          "title": "GetCallerIdentity",
          "desc": "คืนรายละเอียดของ IAM user/role ที่ใช้เรียก API อยู่ (Account, UserId, Arn) **ไม่ต้องมี permission ใดๆ** ใช้ debug ว่า CLI/SDK กำลังใช้ identity อะไร"
        },
        {
          "type": "subCard",
          "title": "DecodeAuthorizationMessage",
          "desc": "ถอดรหัส **encoded authorization failure message** ที่ AWS ส่งกลับมาเมื่อถูกปฏิเสธการเข้าถึง เพื่อดูรายละเอียดว่าทำไมถูก deny"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ถ้าโจทย์พูดถึง mobile app ที่ให้ผู้ใช้ล็อกอินด้วย Google/Facebook แล้วเข้าถึง S3/DynamoDB โดยตรง คำตอบที่ AWS แนะนำคือ **Cognito Identity Pools** ไม่ใช่การเรียก `AssumeRoleWithWebIdentity` ตรงๆ"
        }
      ]
    },
    {
      "id": "assume-role",
      "no": "02",
      "title": "การใช้ STS เพื่อ Assume Role (Cross-Account)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "รูปแบบที่พบบ่อยที่สุดคือให้ user หรือ application ใน **Account A** เข้าไปจัดการ resources ใน **Account B** โดยไม่ต้องสร้าง IAM user ใหม่ใน Account B"
        },
        {
          "type": "bulletList",
          "items": [
            "**ขั้นที่ 1:** ใน Account B สร้าง IAM role ที่มี **permission policy** (สิทธิ์ที่ต้องการให้ทำได้)",
            "**ขั้นที่ 2:** กำหนด **trust policy** ของ role ให้ principal จาก Account A (เช่น `arn:aws:iam::111111111111:root` หรือ role/user เจาะจง) assume ได้",
            "**ขั้นที่ 3:** ใน Account A ให้สิทธิ์ `sts:AssumeRole` บน ARN ของ role นั้นแก่ user/role ที่จะใช้",
            "**ขั้นที่ 4:** เรียก `sts:AssumeRole` ได้ temporary credentials กลับมา แล้วใช้เรียก API ใน Account B",
            "ระหว่างที่สวมบท role จะ **ใช้สิทธิ์ของ role แทนสิทธิ์เดิม** (ไม่ได้รวมกัน)"
          ]
        },
        {
          "type": "heading",
          "text": "ใช้ role กับ workload ใน AWS และ least privilege"
        },
        {
          "type": "paragraph",
          "text": "นอกจากการสวมบทข้าม account แล้ว หลักเดียวกัน (ใช้ role ไม่ใช้ access key) ใช้กับโค้ดที่รันใน AWS ด้วย:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Workload ใน AWS** (EC2, Lambda, ECS task) ให้ใช้ **IAM role** แล้ว SDK จะได้ temporary credentials เอง ไม่ต้องเก็บ access key ของ IAM user บนเครื่อง/ในโค้ด",
            "**ECS**: ใช้ **task role** (role ที่ผูกกับ task ของ container) แยกต่อ task definition/service (least privilege) ไม่ต้องพึ่งสิทธิ์ของ EC2 instance profile",
            "**ECS บน EC2 ที่ไม่ใช่ ECS-optimized AMI**: ต้องตั้ง agent config เอง — `ECS_ENABLE_TASK_IAM_ROLE=true` สำหรับ bridge/default network mode และ `ECS_ENABLE_TASK_IAM_ROLE_NETWORK_HOST=true` สำหรับ host mode",
            "การเรียกผ่าน role ถูกบันทึกใน **CloudTrail** (มี session name) ใช้ตรวจย้อนหลังได้ว่าใครทำอะไร",
            "**Least privilege**: ให้เฉพาะ action บน resource ที่จำเป็น เลี่ยง `\"Action\": \"*\"` / `\"Resource\": \"*\"` กว้าง ๆ. เริ่มจาก AWS managed policy แล้วค่อยบีบให้แคบลง และใช้ **IAM Access Analyzer** สร้าง policy จาก activity ใน CloudTrail"
          ]
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "# สวมบท role ใน Account B\naws sts assume-role \\\n  --role-arn arn:aws:iam::222222222222:role/CrossAccountS3Admin \\\n  --role-session-name dev-session \\\n  --duration-seconds 3600\n\n# ผลลัพธ์ (ย่อ)\n# {\n#   \"Credentials\": {\n#     \"AccessKeyId\": \"ASIA...\",\n#     \"SecretAccessKey\": \"...\",\n#     \"SessionToken\": \"...\",\n#     \"Expiration\": \"2026-10-04T12:00:00Z\"\n#   },\n#   \"AssumedRoleUser\": { \"Arn\": \"arn:aws:sts::222222222222:assumed-role/CrossAccountS3Admin/dev-session\" }\n# }"
        },
        {
          "type": "code",
          "lang": "json",
          "text": "// Trust policy ของ role ใน Account B\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Principal\": { \"AWS\": \"arn:aws:iam::111111111111:root\" },\n      \"Action\": \"sts:AssumeRole\"\n    }\n  ]\n}"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "ถ้าให้บุคคลภายนอก (third party) assume role ใน account เรา ควรใส่ condition `sts:ExternalId` ใน trust policy เพื่อป้องกันปัญหา **confused deputy** (ผู้ที่ไว้ใจได้ถูกหลอกให้ใช้สิทธิ์ของตัวเองแทนผู้ไม่หวังดี) — `ExternalId` คือรหัสลับเฉพาะลูกค้าแต่ละราย"
        }
      ]
    },
    {
      "id": "sts-mfa",
      "no": "03",
      "title": "STS กับ MFA (GetSessionToken)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ถ้าต้องการให้ API ที่สำคัญ (เช่น ลบ resource, หยุด EC2) ทำได้ **เฉพาะเมื่อ authenticate ด้วย MFA แล้ว** ใช้ `GetSessionToken` คู่กับ condition **`aws:MultiFactorAuthPresent`** ใน IAM policy"
        },
        {
          "type": "bulletList",
          "items": [
            "เรียก `aws sts get-session-token` พร้อม `--serial-number` (ARN ของ MFA device) และ `--token-code` (รหัส 6 หลัก)",
            "จะได้ temporary credentials ที่ **มีข้อมูล MFA ติดไปด้วย** — นำไปตั้งเป็น profile แล้วเรียก API",
            "ใน policy ใช้ `\"Bool\": { \"aws:MultiFactorAuthPresent\": \"true\" }` เพื่อบังคับว่า request ต้องมาจาก session ที่ผ่าน MFA",
            "อายุ credentials ของ GetSessionToken สำหรับ IAM user: **15 นาที – 36 ชั่วโมง** (default 12 ชั่วโมง) ถ้าเป็น root สูงสุด 1 ชั่วโมง"
          ]
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "aws sts get-session-token \\\n  --serial-number arn:aws:iam::123456789012:mfa/alice \\\n  --token-code 123456"
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Action\": [\"ec2:StopInstances\", \"ec2:TerminateInstances\"],\n      \"Resource\": \"*\",\n      \"Condition\": {\n        \"Bool\": { \"aws:MultiFactorAuthPresent\": \"true\" }\n      }\n    }\n  ]\n}"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "credentials แบบ **long-term access key** (ไม่ผ่าน STS) จะไม่มี key `aws:MultiFactorAuthPresent` ใน request เลย · ถ้าเขียน policy แบบ Deny ให้ใช้ `BoolIfExists` (แปลว่า \"เช็คเฉพาะเมื่อ key นี้มีอยู่\") · ไม่เช่นนั้นผลอาจไม่ตรงที่ตั้งใจ"
        }
      ]
    },
    {
      "id": "decode-authorization-message",
      "no": "04",
      "title": "DecodeAuthorizationMessage",
      "blocks": [
        {
          "type": "paragraph",
          "text": "บาง service โดยเฉพาะ **EC2** เมื่อปฏิเสธคำขอจะคืน error `UnauthorizedOperation` (หรือ `AccessDenied`) พร้อม **encoded authorization message** ที่อ่านไม่ออก AWS encode ไว้เพราะข้อความอาจมีข้อมูลที่ไม่ควรให้ผู้เรียกทั่วไปเห็น"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ `aws sts decode-authorization-message --encoded-message <msg>` เพื่อถอดรหัส",
            "ผลลัพธ์บอกว่า request ไหนถูก deny, action/resource อะไร, policy ไหนเกี่ยวข้อง, ถูก **explicit deny** หรือไม่มี Allow",
            "ผู้ถอดรหัสต้องมี permission **`sts:DecodeAuthorizationMessage`**"
          ]
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "aws sts decode-authorization-message \\\n  --encoded-message \"4kXk3...encoded...\" \\\n  --query DecodedMessage --output text | jq ."
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์: \"developer รัน `aws ec2 run-instances` แล้วได้ encoded error message จะดูสาเหตุอย่างไร\" ตอบ **STS DecodeAuthorizationMessage** และต้องให้สิทธิ์ `sts:DecodeAuthorizationMessage`"
        }
      ]
    },
    {
      "id": "policy-evaluation",
      "no": "05",
      "title": "Advanced IAM: Policy Evaluation (IAM + Resource Policy, Cross-Account)",
      "blocks": [
        {
          "type": "callout",
          "variant": "note",
          "title": "ทบทวนจากหัวข้อ IAM",
          "body": "หลักพื้นฐาน **Explicit Deny > Explicit Allow > Implicit Deny** และการรวมหลายชั้น (SCP / permission boundary / identity / resource / session policy) อธิบายไว้แล้วในหัวข้อ **01 IAM** (Policy Evaluation Logic) · ส่วนนี้เน้น **IAM policy คู่กับ resource-based policy** และกรณี **cross-account**"
        },
        {
          "type": "heading",
          "text": "IAM Policy + S3 Bucket Policy (account เดียวกัน)"
        },
        {
          "type": "paragraph",
          "text": "เมื่อ user กับ bucket อยู่ใน **account เดียวกัน** AWS จะเอา IAM policy ของ user และ bucket policy มา **รวมกัน (union)** แล้วประเมินเป็นชุดเดียว มี Allow จากฝั่งใดฝั่งหนึ่งก็พอ ขอแค่ไม่มี explicit Deny ที่ไหนเลย ดูตัวอย่างในตาราง"
        },
        {
          "type": "comparison",
          "headers": [
            "IAM policy ของ user",
            "S3 bucket policy",
            "ผลลัพธ์"
          ],
          "rows": [
            [
              "Allow s3:* บน bucket",
              "ไม่มี statement เกี่ยวกับ user",
              "**Allow** (ได้จาก IAM policy)"
            ],
            [
              "Allow s3:* บน bucket",
              "Explicit Deny user นี้",
              "**Deny** (Deny ในฝั่งใดก็ชนะ)"
            ],
            [
              "ไม่มี statement",
              "Allow user นี้ (ระบุ ARN เป็น Principal)",
              "**Allow** (union กับ bucket policy)"
            ],
            [
              "Explicit Deny",
              "Allow user นี้",
              "**Deny**"
            ],
            [
              "ไม่มี statement",
              "ไม่มี statement",
              "**Deny** (implicit deny)"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "กรณี Cross-Account"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้า principal อยู่ใน **Account A** แต่ resource อยู่ใน **Account B** ต้องได้ Allow จาก **ทั้งสองฝั่ง**: identity policy ใน Account A **และ** resource-based policy ใน Account B (หรือใช้วิธี assume role ใน Account B แทน)",
            "มี Allow ฝั่งเดียว (เช่น IAM policy ใน A อนุญาต แต่ bucket policy ใน B ไม่ได้ระบุ A) → **implicit deny**",
            "Resource-based policy ใช้ได้กับ service ที่รองรับ เช่น S3, SQS, SNS, KMS, Lambda, API Gateway",
            "ข้อดีของ resource-based policy: principal **ยังคงสิทธิ์เดิม** ของตัวเอง ส่วน AssumeRole จะ **สละสิทธิ์เดิม** ชั่วคราวไปใช้สิทธิ์ของ role แทน",
            "Session policy (ส่งตอน AssumeRole) ทำให้สิทธิ์ของ session = สิทธิ์ของ role ∩ session policy"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ลำดับของ statement หรือว่า policy ไหนถูกประเมินก่อน **ไม่มีผล** กับผลลัพธ์ สิ่งที่ต้องดูคือ มี explicit Deny หรือไม่ และ (สำหรับ cross-account) มี Allow ครบทั้งสองฝั่งหรือไม่"
        }
      ]
    },
    {
      "id": "policy-variables",
      "no": "06",
      "title": "Dynamic Policies ด้วย Policy Variables",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**โจทย์:** ให้ user แต่ละคนเข้าถึงได้เฉพาะ \"โฟลเดอร์ของตัวเอง\" ใน S3 (เช่น `my-bucket/home/alice/`)"
        },
        {
          "type": "paragraph",
          "text": "วิธีแก้คือเขียน policy ครั้งเดียวด้วย **policy variable** (ตัวแปรใน policy ที่ AWS แทนค่าตอนประเมิน):"
        },
        {
          "type": "bulletList",
          "items": [
            "ไม่ควรสร้าง policy แยกทีละคน (ไม่ scale)",
            "ให้ใช้ **policy variable** เช่น **`${aws:username}`**",
            "ตัวแปรนี้ถูกแทนค่าด้วยชื่อ user ที่ส่ง request ตอนประเมิน policy"
          ]
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"ListOwnPrefix\",\n      \"Effect\": \"Allow\",\n      \"Action\": \"s3:ListBucket\",\n      \"Resource\": \"arn:aws:s3:::company-bucket\",\n      \"Condition\": {\n        \"StringLike\": { \"s3:prefix\": [\"home/${aws:username}/*\"] }\n      }\n    },\n    {\n      \"Sid\": \"ReadWriteOwnPrefix\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\", \"s3:PutObject\", \"s3:DeleteObject\"],\n      \"Resource\": \"arn:aws:s3:::company-bucket/home/${aws:username}/*\"\n    }\n  ]\n}"
        },
        {
          "type": "paragraph",
          "text": "วิธีนำ policy ตัวอย่างข้างบนไปใช้ และตัวแปรอื่นที่พบบ่อย:"
        },
        {
          "type": "bulletList",
          "items": [
            "แนบ policy เดียวกับ **IAM group** แล้วทุกคนในกลุ่มได้สิทธิ์เฉพาะ prefix ของตัวเอง",
            "ตัวแปรอื่นที่ใช้บ่อย: `${aws:userid}`, `${aws:PrincipalTag/team}`, `${aws:SourceIp}`, `${aws:CurrentTime}`",
            "สำหรับ Cognito Identity Pools ใช้ `${cognito-identity.amazonaws.com:sub}` เพื่อแยกข้อมูลตาม identity ของผู้ใช้",
            "ต้องใช้ `\"Version\": \"2012-10-17\"` เท่านั้น policy variables จึงจะทำงาน (เวอร์ชัน 2008-10-17 ไม่รองรับ)"
          ]
        }
      ]
    },
    {
      "id": "policy-types",
      "no": "07",
      "title": "Inline vs AWS Managed vs Customer Managed Policies",
      "blocks": [
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "AWS Managed",
            "Customer Managed",
            "Inline"
          ],
          "rows": [
            [
              "ใครดูแล",
              "AWS (อัปเดตเมื่อมี service/API ใหม่)",
              "เรา",
              "เรา"
            ],
            [
              "นำไปใช้ซ้ำ",
              "แนบได้หลาย principal",
              "แนบได้หลาย principal",
              "ผูก 1:1 กับ principal เดียว"
            ],
            [
              "Versioning / rollback",
              "มี (AWS จัดการ)",
              "มี เก็บได้สูงสุด 5 versions, rollback ได้",
              "ไม่มี"
            ],
            [
              "ลบ principal แล้ว",
              "policy ยังอยู่",
              "policy ยังอยู่",
              "ถูกลบไปพร้อมกัน"
            ],
            [
              "Central change management",
              "ได้",
              "ได้ (แก้ที่เดียวมีผลทุกที่)",
              "ไม่ได้"
            ],
            [
              "เหมาะกับ",
              "สิทธิ์มาตรฐาน เช่น ReadOnlyAccess",
              "สิทธิ์เฉพาะองค์กร แนะนำเป็นค่าเริ่มต้น",
              "ต้องการความสัมพันธ์แบบ strict 1:1"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Inline policy มีขนาดจำกัด (เช่น user รวมกันได้ราว 2 KB, role ราว 10 KB) ขณะที่ managed policy แต่ละตัวได้ราว 6 KB — ถ้าต้องใช้ซ้ำหรือต้องการ audit ให้เลือก **customer managed policy**"
        }
      ]
    },
    {
      "id": "permission-boundaries",
      "no": "08",
      "title": "Permission Boundaries เชิงลึก",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Permission boundary** คือ **managed policy** (AWS หรือ customer managed) ที่ตั้งเป็น \"เพดาน\" ของสิทธิ์สูงสุดที่ **IAM user หรือ IAM role** จะได้รับจาก identity-based policy — **ใช้กับ IAM group ไม่ได้**"
        },
        {
          "type": "bulletList",
          "items": [
            "Boundary **ไม่ได้ให้สิทธิ์เอง** — effective permissions = **intersection** ของ identity-based policy กับ permission boundary (คือต้องมีทั้งสองฝั่งอนุญาตจึงใช้ได้)",
            "เมื่อรวม guardrail อื่นด้วย: effective = identity policy ∩ permission boundary ∩ SCP (∩ session policy ถ้ามี)",
            "ตัวอย่าง: identity policy ให้ `iam:CreateUser` แต่ boundary อนุญาตแค่ `s3:*` และ `cloudwatch:*` → user **สร้าง IAM user ไม่ได้** เพราะไม่อยู่ใน boundary",
            "Explicit Deny ใน boundary หรือ policy ใดๆ ยังชนะเสมอ"
          ]
        },
        {
          "type": "heading",
          "text": "Use cases"
        },
        {
          "type": "bulletList",
          "items": [
            "**Delegate ความรับผิดชอบให้ non-admin** เช่น ให้ developer สร้าง IAM role ให้ Lambda ของตัวเองได้ แต่บังคับว่า role ที่สร้างต้องแนบ boundary เดียวกัน (ใช้ condition `iam:PermissionsBoundary`) เพื่อกัน **privilege escalation**",
            "ให้ developer จัดการ policy เองได้ โดยไม่สามารถให้สิทธิ์ตัวเองเกินขอบเขต (เช่นทำตัวเองเป็น admin)",
            "จำกัดสิทธิ์ของ user คนใดคนหนึ่งแบบเจาะจง แทนการใช้ SCP ที่มีผลทั้ง account"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "จำสั้นๆ: **SCP = เพดานระดับ account/OU**, **Permission boundary = เพดานระดับ user/role**, **Session policy = เพดานระดับ session** — ทั้งสามจำกัดได้อย่างเดียว ไม่ให้สิทธิ์"
        }
      ]
    },
    {
      "id": "iam-passrole",
      "no": "09",
      "title": "การ Pass Role ให้ AWS Service (iam:PassRole)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**คืออะไร:** การ \"ส่งต่อ\" role ให้ service ใช้ เรียกว่า **pass role** · คนที่ทำต้องมีสิทธิ์ **`iam:PassRole`** บน role นั้น"
        },
        {
          "type": "paragraph",
          "text": "ทำไมต้องมี PassRole: service ต้องการ role เพื่อทำงานแทนเรา และคนเลือก role ให้ service ก็คือเรา:"
        },
        {
          "type": "bulletList",
          "items": [
            "หลาย service ต้องใช้ IAM role ทำงานแทนเรา เช่น EC2 instance profile, Lambda execution role, ECS task role, CodePipeline service role",
            "ตอนสร้างหรือแก้ resource เราเป็นคนเลือก role ส่งให้ service",
            "ตัวอย่าง: ตอนสร้าง Lambda function เราเลือก execution role ให้มัน"
          ]
        },
        {
          "type": "paragraph",
          "text": "สิทธิ์ `iam:PassRole` มีไว้ปิดช่องโหว่ต่อไปนี้ และควรตั้งให้แคบ:"
        },
        {
          "type": "bulletList",
          "items": [
            "`iam:PassRole` ป้องกันการ **privilege escalation** — ถ้าไม่มีสิทธิ์นี้ user ที่มีสิทธิ์น้อยอาจสร้าง EC2 แล้วผูก role ระดับ Admin เพื่อยกระดับสิทธิ์ตัวเอง",
            "มักให้คู่กับ **`iam:GetRole`** เพื่อให้ดูรายละเอียดของ role ได้ (เช่น ใน console)",
            "ควรจำกัด `Resource` เป็น ARN ของ role ที่อนุญาต และใช้ condition `iam:PassedToService` เพื่อบอกว่า pass ได้เฉพาะให้ service ไหน"
          ]
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Action\": [\"ec2:RunInstances\", \"ec2:AssociateIamInstanceProfile\"],\n      \"Resource\": \"*\"\n    },\n    {\n      \"Effect\": \"Allow\",\n      \"Action\": [\"iam:PassRole\", \"iam:GetRole\"],\n      \"Resource\": \"arn:aws:iam::123456789012:role/S3ReadOnlyForEC2\",\n      \"Condition\": {\n        \"StringEquals\": { \"iam:PassedToService\": \"ec2.amazonaws.com\" }\n      }\n    }\n  ]\n}"
        },
        {
          "type": "heading",
          "text": "Pass role ให้ service ใดก็ได้หรือไม่?"
        },
        {
          "type": "paragraph",
          "text": "**ไม่ได้** — role จะถูก pass ให้ service ได้ก็ต่อเมื่อ **trust policy** ของ role อนุญาตให้ service principal นั้น assume"
        },
        {
          "type": "bulletList",
          "items": [
            "role ที่ trust `ec2.amazonaws.com` ใช้กับ Lambda ไม่ได้",
            "ถ้าจะให้ Lambda ใช้ ต้อง trust `lambda.amazonaws.com`"
          ]
        },
        {
          "type": "code",
          "lang": "json",
          "text": "// Trust policy: อนุญาตเฉพาะ EC2\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Principal\": { \"Service\": \"ec2.amazonaws.com\" },\n      \"Action\": \"sts:AssumeRole\"\n    }\n  ]\n}"
        }
      ]
    },
    {
      "id": "directory-services",
      "no": "10",
      "title": "AWS Directory Service",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Microsoft Active Directory (AD)** คือ database ของ objects (user, computer, printer, group) ที่ใช้ใน Windows Server ช่วยจัดการ security แบบรวมศูนย์ **AWS Directory Service** ช่วยนำ AD มาใช้บน AWS ได้ 3 รูปแบบ"
        },
        {
          "type": "subCard",
          "title": "AWS Managed Microsoft AD",
          "desc": "สร้าง **Microsoft AD จริง** บน AWS (AWS ดูแล domain controller ให้) จัดการ user ได้ในตัว รองรับ **MFA** และสร้าง **trust relationship** กับ on-premises AD ได้ ทำให้ user ฝั่งไหนก็ authenticate ได้"
        },
        {
          "type": "subCard",
          "title": "AD Connector",
          "desc": "เป็น **directory gateway (proxy)** ส่งต่อ request ไปยัง **on-premises AD** user ยังจัดการอยู่บน on-premises เท่านั้น ไม่มีการ cache/เก็บข้อมูลบน AWS รองรับ **MFA** (ผ่าน RADIUS)"
        },
        {
          "type": "subCard",
          "title": "Simple AD",
          "desc": "directory ที่ **compatible กับ AD** (พัฒนาจาก Samba 4) ราคาถูก จัดการ user บน AWS เอง **เชื่อมต่อ/trust กับ on-premises AD ไม่ได้** และไม่รองรับ MFA เหมาะเมื่อไม่มี AD on-premises"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "AWS Managed Microsoft AD",
            "AD Connector",
            "Simple AD"
          ],
          "rows": [
            [
              "ลักษณะ",
              "Microsoft AD เต็มรูปแบบบน AWS",
              "Proxy ไปยัง on-prem AD",
              "AD-compatible (Samba) ราคาถูก"
            ],
            [
              "User จัดการที่ไหน",
              "บน AWS (และ on-prem ผ่าน trust)",
              "on-premises เท่านั้น",
              "บน AWS"
            ],
            [
              "Trust กับ on-prem AD",
              "ได้ (forest trust)",
              "ไม่ใช่ trust แต่ proxy ตรง",
              "ไม่ได้"
            ],
            [
              "MFA",
              "รองรับ",
              "รองรับ",
              "ไม่รองรับ"
            ],
            [
              "ใช้เมื่อ",
              "ต้องการ AD จริงบน cloud หรือ hybrid",
              "อยากใช้ AD เดิมโดยไม่ย้ายข้อมูลขึ้น cloud",
              "ไม่มี on-prem AD ต้องการ directory ง่ายๆ"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "ปัจจุบันการจัดการ SSO ให้ workforce ข้ามหลาย account นิยมใช้ **AWS IAM Identity Center** ซึ่งเชื่อมกับ AWS Managed Microsoft AD หรือ on-prem AD (ผ่าน AD Connector) เป็น identity source ได้"
        }
      ]
    },
    {
      "id": "abac-session-tags",
      "no": "11",
      "title": "ABAC & Session Tags",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**ABAC (Attribute-Based Access Control)** คือการให้สิทธิ์ตาม **attribute** ซึ่งใน AWS คือ **tag**"
        },
        {
          "type": "bulletList",
          "items": [
            "**หลักคิด:** ถ้า tag ของคนที่เรียก (principal) ตรงกับ tag ของ resource ก็อนุญาต",
            "**ตัวอย่าง:** user ที่มี tag `project=Star` เปิดได้เฉพาะ EC2 ที่มี tag `project=Star`"
          ]
        },
        {
          "type": "paragraph",
          "text": "เทียบกับวิธีเดิม และสิ่งที่ ABAC ได้เปรียบ:"
        },
        {
          "type": "bulletList",
          "items": [
            "วิธีเดิมคือ **RBAC** (role-based): สร้าง role/policy แยกตามงานหรือทีม พอมี resource ใหม่ต้องไปแก้ policy ทุกครั้ง",
            "ABAC ใช้ policy ชุดเดียวหรือไม่กี่ชุด พอมี resource ใหม่ แค่ใส่ tag ให้ตรง ก็ใช้ได้เลยโดยไม่ต้องแก้ policy",
            "เหมาะกับองค์กรที่โตเร็ว มีทีมและ resource เพิ่มบ่อย",
            "ใน policy ใช้ condition key **`aws:PrincipalTag/<key>`** (tag ของคนเรียก) เทียบกับ **`aws:ResourceTag/<key>`** (tag ของ resource)"
          ]
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Action\": [\"ec2:StartInstances\", \"ec2:StopInstances\"],\n      \"Resource\": \"*\",\n      \"Condition\": {\n        \"StringEquals\": {\n          \"aws:ResourceTag/project\": \"${aws:PrincipalTag/project}\"\n        }\n      }\n    }\n  ]\n}"
        },
        {
          "type": "heading",
          "text": "Session Tags"
        },
        {
          "type": "paragraph",
          "text": "**Session tags** คือ tag ที่เราส่งไปตอน assume role หรือ federate ผ่าน STS tag นี้อยู่เฉพาะใน session นั้น และไปปรากฏเป็น `aws:PrincipalTag` ในทุก request ของ session จึงใช้ทำ ABAC ได้โดยไม่ต้องสร้าง role ใหม่ต่อทีม"
        },
        {
          "type": "bulletList",
          "items": [
            "ส่งได้ตอนเรียก **AssumeRole** (พารามิเตอร์ `Tags` / `--tags`), **AssumeRoleWithSAML** (SAML attribute ชื่อ `PrincipalTag`), **AssumeRoleWithWebIdentity** (claim ใน OIDC token) และ **GetFederationToken**",
            "ต้องมีสิทธิ์ **`sts:TagSession`** ใน trust policy ของ role ไม่งั้น AssumeRole จะล้มเหลว",
            "ส่งได้สูงสุด **50 tags** ต่อ session และแต่ละ key มีได้ค่าเดียว (ไม่รองรับหลายค่า)",
            "ปกติ tag ไม่ถูกส่งต่อเมื่อ assume role ต่อเป็นทอดๆ (role chaining) ถ้าต้องการให้ส่งต่อ ให้ตั้งเป็น **transitive** ด้วย `--transitive-tag-keys`",
            "เปิดดู tag ของ session ได้ใน **CloudTrail**",
            "ส่ง session tags จาก Console ตอน Switch Role ไม่ได้ ต้องใช้ CLI/API"
          ]
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "aws sts assume-role \\\n  --role-arn arn:aws:iam::123456789012:role/TenantRole \\\n  --role-session-name app-a \\\n  --tags Key=tenant,Value=A"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "ตัวอย่าง multi-tenant",
          "body": "แอปหนึ่งตัวรองรับหลายลูกค้า (tenant) โดยใช้ role เดียว · ตอน assume role ใส่ session tag `tenant=A` · เขียน policy ให้อ่านได้เฉพาะ object ที่มี tag `tenant=A` (ใช้ `s3:ExistingObjectTag/tenant` เทียบกับ `${aws:PrincipalTag/tenant}`) · ผล: ลูกค้า B มองไม่เห็นข้อมูลของ A แม้ใช้ role เดียวกัน"
        }
      ]
    },
    {
      "id": "exam-tips",
      "no": "12",
      "title": "สรุป Exam Tips",
      "blocks": [
        {
          "type": "callout",
          "variant": "tip",
          "title": "STS",
          "body": "**Cross-account access** → สร้าง role ในบัญชีปลายทาง ตั้ง trust policy แล้วเรียก `sts:AssumeRole` ได้ temporary credentials (default 1 ชม. สูงสุด 12 ชม. ตาม max session duration ของ role)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "STS APIs",
          "body": "บังคับใช้ MFA กับ API → `GetSessionToken` + condition `aws:MultiFactorAuthPresent` · อยากรู้ว่า CLI ใช้ identity ไหน → `GetCallerIdentity` · ได้ encoded error จาก EC2 → `DecodeAuthorizationMessage` (ต้องมีสิทธิ์ `sts:DecodeAuthorizationMessage`)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Policy Evaluation",
          "body": "Explicit Deny > Explicit Allow > Implicit Deny. ใน account เดียวกัน identity policy กับ resource policy เป็น union ส่วน cross-account ต้อง Allow ทั้งสองฝั่ง. SCP / permission boundary / session policy จำกัดได้อย่างเดียว"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "IAM ขั้นสูง",
          "body": "ทุก user เข้าถึงโฟลเดอร์ของตัวเองด้วย policy เดียว → `${aws:username}` · ให้ service ใช้ role → ผู้ตั้งค่าต้องมี `iam:PassRole` และ trust policy ของ role ต้อง trust service นั้น · ให้สิทธิ์ตาม tag ของคนเรียกกับ tag ของ resource → **ABAC** (`aws:PrincipalTag` เทียบ `aws:ResourceTag`) · ส่ง tag ตอน assume role → session tags (ต้องมี `sts:TagSession`)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Directory Service",
          "body": "Hybrid + trust กับ on-prem → **AWS Managed Microsoft AD**. ใช้ AD เดิมโดย proxy ไม่ย้ายข้อมูล → **AD Connector**. ไม่มี on-prem AD ต้องการของถูก → **Simple AD**"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทมี 2 AWS accounts: Dev (111111111111) และ Prod (222222222222) ทีม developer ใน Dev ต้องอ่านข้อมูลจาก S3 bucket ใน Prod เป็นครั้งคราว วิธีที่ปลอดภัยและเป็น best practice ที่สุดคืออะไร?",
      "options": [
        "สร้าง IAM user ใน Prod แล้วแชร์ access key ให้ developer",
        "สร้าง IAM role ใน Prod ที่มีสิทธิ์อ่าน S3 และ trust account Dev จากนั้นให้ developer เรียก sts:AssumeRole",
        "เปิด S3 bucket เป็น public read",
        "ใช้ root account ของ Prod ร่วมกัน"
      ],
      "answerIndex": 1,
      "explanation": "แนวทางมาตรฐานของ cross-account access คือสร้าง **role ใน account ปลายทาง** ที่มี permission policy และ trust policy ที่อนุญาต account ต้นทาง แล้ว **AssumeRole** เพื่อรับ temporary credentials การแชร์ access key ของ IAM user เป็น long-term credentials เสี่ยงรั่ว, การเปิด public ทำให้ทุกคนอ่านได้ และห้ามใช้ root account เด็ดขาด"
    },
    {
      "q": "Developer รันคำสั่ง `aws ec2 run-instances` แล้วได้ error `UnauthorizedOperation` พร้อมข้อความ encoded ยาวๆ ที่อ่านไม่ออก ควรทำอย่างไรเพื่อดูสาเหตุ?",
      "options": [
        "ใช้ aws sts decode-authorization-message โดยผู้เรียกต้องมีสิทธิ์ sts:DecodeAuthorizationMessage",
        "ใช้ aws kms decrypt ถอดรหัสข้อความ",
        "ใช้ base64 decode",
        "เปิด CloudTrail Insights"
      ],
      "answerIndex": 0,
      "explanation": "ข้อความ authorization failure ที่ถูก encode ต้องถอดด้วย **STS DecodeAuthorizationMessage** และผู้เรียกต้องมีสิทธิ์ `sts:DecodeAuthorizationMessage` ข้อความนี้ไม่ได้เข้ารหัสด้วย KMS ที่เราถอดเองได้ และ base64 decode ธรรมดาอ่านไม่ออก ส่วน CloudTrail Insights ใช้ตรวจจับกิจกรรมผิดปกติ ไม่ใช่ถอดข้อความ"
    },
    {
      "q": "บริษัทมี custom identity broker ที่ authenticate พนักงานกับระบบ LDAP ภายในเอง (ไม่ใช่ SAML) แล้วต้องออก temporary credentials ให้พนักงานเข้าถึง AWS โดย broker รันด้วย IAM user ตัวหนึ่ง STS API ใดเหมาะสม?",
      "options": [
        "AssumeRoleWithSAML",
        "GetFederationToken",
        "GetCallerIdentity",
        "DecodeAuthorizationMessage"
      ],
      "answerIndex": 1,
      "explanation": "**GetFederationToken** ถูกเรียกโดย IAM user (เช่น identity broker) เพื่อออก credentials ให้ federated user โดยสิทธิ์ที่ได้คือ intersection ของสิทธิ์ IAM user กับ session policy ที่ส่งไป AssumeRoleWithSAML ต้องมี SAML assertion จาก IdP ที่รองรับ SAML, GetCallerIdentity แค่บอกว่าเป็นใคร และ DecodeAuthorizationMessage ใช้ถอดข้อความ error"
    },
    {
      "q": "ทีม security ต้องการบังคับว่า user จะเรียก ec2:TerminateInstances ได้ก็ต่อเมื่อ authenticate ด้วย MFA แล้ว ผ่าน AWS CLI ควรใช้วิธีใด?",
      "options": [
        "เพิ่ม condition aws:SecureTransport ใน policy",
        "เปิด MFA ที่ root account",
        "ใช้ GetSessionToken พร้อม MFA code และใส่ condition aws:MultiFactorAuthPresent = true ใน policy",
        "ใช้ GetFederationToken แทน"
      ],
      "answerIndex": 2,
      "explanation": "การบังคับ MFA สำหรับ API ทำโดยให้ user เรียก **GetSessionToken** พร้อม serial number และ token code เพื่อได้ credentials ที่มีข้อมูล MFA แล้วใช้ condition **`aws:MultiFactorAuthPresent`** ใน policy `aws:SecureTransport` เกี่ยวกับ HTTPS, การเปิด MFA ที่ root ไม่ได้มีผลกับ IAM user และ GetFederationToken ไม่ได้รับ MFA"
    },
    {
      "q": "Mobile app ต้องให้ผู้ใช้ล็อกอินด้วย Google แล้วอัปโหลดรูปเข้า S3 โดยตรง AWS แนะนำให้ใช้วิธีใดในการได้มาซึ่ง AWS credentials?",
      "options": [
        "ฝัง IAM access key ไว้ใน app",
        "ใช้ Amazon Cognito Identity Pools",
        "เรียก sts:AssumeRoleWithWebIdentity ตรงจาก app",
        "ใช้ sts:GetSessionToken"
      ],
      "answerIndex": 1,
      "explanation": "แม้ `AssumeRoleWithWebIdentity` จะทำงานได้ แต่ AWS **แนะนำให้ใช้ Cognito Identity Pools** แทน เพราะจัดการ identity provider หลายเจ้า, guest access และ role mapping ให้ การฝัง access key ใน app อันตรายมาก และ GetSessionToken ใช้กับ IAM user ไม่ใช่ผู้ใช้ภายนอก"
    },
    {
      "q": "องค์กรใช้ AD FS (SAML 2.0) เป็น identity provider และต้องการให้พนักงานล็อกอินแล้วได้ temporary credentials ใน AWS STS API ใดที่ใช้ในกรณีนี้?",
      "options": [
        "AssumeRoleWithWebIdentity",
        "AssumeRoleWithSAML",
        "GetFederationToken",
        "GetSessionToken"
      ],
      "answerIndex": 1,
      "explanation": "**AssumeRoleWithSAML** ใช้แลก SAML assertion จาก IdP แบบ SAML 2.0 (เช่น AD FS) เป็น temporary credentials ของ role `AssumeRoleWithWebIdentity` ใช้กับ OIDC/web identity, `GetFederationToken` เรียกโดย IAM user สำหรับ custom identity broker และ `GetSessionToken` สำหรับ IAM user/MFA"
    },
    {
      "q": "IAM role ถูกตั้ง Maximum session duration ไว้ 4 ชั่วโมง ถ้าเรียก AssumeRole โดยไม่ระบุ --duration-seconds credentials ที่ได้จะมีอายุเท่าใด?",
      "options": [
        "15 นาที",
        "1 ชั่วโมง",
        "4 ชั่วโมง",
        "12 ชั่วโมง"
      ],
      "answerIndex": 1,
      "explanation": "ค่า default ของ AssumeRole คือ **1 ชั่วโมง (3600 วินาที)** เสมอ ไม่ว่า max session duration จะตั้งไว้เท่าไร ถ้าต้องการ 4 ชั่วโมงต้องระบุ `--duration-seconds 14400` เอง 15 นาทีคือค่าต่ำสุด และ 12 ชั่วโมงคือเพดานสูงสุดของ max session duration"
    },
    {
      "q": "User ใน Account A มี IAM policy Allow s3:GetObject บน bucket ใน Account B และ bucket policy ของ Account B มี Allow s3:GetObject ให้ principal arn:aws:iam::<Account A>:user/alice ไม่มี Deny ที่ใด ผลคือ?",
      "options": [
        "ถูกปฏิเสธ เพราะ cross-account ต้องใช้ AssumeRole เท่านั้น",
        "ถูกปฏิเสธ เพราะ bucket policy ระบุ principal ข้าม account ไม่ได้",
        "สำเร็จ เพราะได้ Allow ทั้งฝั่ง identity policy และ resource policy",
        "สำเร็จเฉพาะเมื่อเปิด S3 Transfer Acceleration"
      ],
      "answerIndex": 2,
      "explanation": "Cross-account ผ่าน **resource-based policy** ทำได้เมื่อมี Allow **ครบทั้งสองฝั่ง** ในที่นี้ IAM policy ใน A และ bucket policy ใน B อนุญาตทั้งคู่จึงสำเร็จ AssumeRole เป็นอีกทางเลือกแต่ไม่ใช่ทางเดียว bucket policy ระบุ principal ข้าม account ได้ และ Transfer Acceleration เกี่ยวกับความเร็ว ไม่ใช่สิทธิ์"
    },
    {
      "q": "Application ใช้ credentials จาก role A ไป assume role B ต่อ (role chaining) และขอ --duration-seconds 7200 ทั้งที่ role B ตั้ง max session duration ไว้ 8 ชั่วโมง ผลคือ?",
      "options": [
        "ได้ credentials อายุ 2 ชั่วโมง",
        "ได้ credentials อายุ 8 ชั่วโมง",
        "request ล้มเหลว เพราะ role chaining จำกัด session ไว้ที่สูงสุด 1 ชั่วโมง",
        "ได้ credentials อายุ 12 ชั่วโมง"
      ],
      "answerIndex": 2,
      "explanation": "เมื่อทำ **role chaining** (ใช้ credentials ของ role ไป assume role อื่น) session จำกัดสูงสุด **1 ชั่วโมง** โดยไม่สนค่า max session duration ของ role ถ้าขอเกิน 3600 วินาที API จะคืน error ค่า 8 หรือ 12 ชั่วโมงใช้ได้เฉพาะการ assume จาก IAM user/long-term credentials ตามที่ role ตั้งไว้"
    },
    {
      "q": "User ใน Account A มี IAM policy ที่ Allow s3:GetObject บน bucket ใน Account B แต่ bucket policy ของ Account B ไม่ได้ระบุถึง Account A เลย ผลคือ?",
      "options": [
        "สำเร็จ เพราะมี Allow จาก IAM policy",
        "สำเร็จ ถ้า bucket ไม่ได้เปิด Block Public Access",
        "ถูกปฏิเสธ เพราะ S3 ไม่รองรับ cross-account",
        "ถูกปฏิเสธ เพราะ cross-account ต้องมี Allow ทั้ง identity policy และ resource policy"
      ],
      "answerIndex": 3,
      "explanation": "การเข้าถึง **cross-account** ต้องได้ Allow จาก **ทั้งสองฝั่ง** คือ identity policy ของผู้เรียกและ resource policy (หรือ role) ของ account ปลายทาง ในที่นี้ bucket policy ไม่ได้ให้สิทธิ์จึงเป็น implicit deny Block Public Access ไม่เกี่ยวกับการให้สิทธิ์ และ S3 รองรับ cross-account ได้"
    },
    {
      "q": "ต้องการให้ user หลายร้อยคนในกลุ่ม Employees เข้าถึงได้เฉพาะ prefix home/<username>/ ของตัวเองใน bucket เดียวกัน วิธีที่ดีที่สุดคืออะไร?",
      "options": [
        "ใช้ policy เดียวที่มี policy variable ${aws:username} ใน Resource แล้วแนบกับ group",
        "สร้าง inline policy แยกให้ทุก user",
        "สร้าง bucket แยกให้ทุก user",
        "ใช้ S3 ACL ทีละ object"
      ],
      "answerIndex": 0,
      "explanation": "**Policy variable `${aws:username}`** ถูกแทนด้วยชื่อ user ตอนประเมิน ทำให้ policy เดียวใช้ได้กับทุกคนในกลุ่ม scale ได้และดูแลง่าย การสร้าง inline policy หรือ bucket แยกทีละคนไม่ scale และ ACL เป็นวิธีเก่าที่ AWS แนะนำให้ปิด"
    },
    {
      "q": "Admin ให้สิทธิ์ iam:PassRole บน role หนึ่งแก่ developer แต่ต้องการให้ pass role นี้ได้เฉพาะให้ Amazon ECS tasks เท่านั้น ควรเพิ่มอะไรใน policy?",
      "options": [
        "Condition aws:SourceIp",
        "Condition aws:MultiFactorAuthPresent",
        "Condition iam:PassedToService = ecs-tasks.amazonaws.com",
        "Condition s3:prefix"
      ],
      "answerIndex": 2,
      "explanation": "Condition key **`iam:PassedToService`** ระบุว่า role นี้ถูก pass ให้ service ใดได้บ้าง ช่วยจำกัดตาม least privilege ส่วน `aws:SourceIp` จำกัด IP, `aws:MultiFactorAuthPresent` ตรวจ MFA และ `s3:prefix` ใช้กับการ list S3 ไม่เกี่ยวกับการ pass role"
    },
    {
      "q": "เมื่อลบ IAM role ออก policy ประเภทใดที่ถูกลบไปพร้อมกับ role ด้วย?",
      "options": [
        "AWS managed policy ที่แนบอยู่",
        "Customer managed policy ที่แนบอยู่",
        "Inline policy ของ role",
        "Permission boundary ของ role"
      ],
      "answerIndex": 2,
      "explanation": "**Inline policy** มีความสัมพันธ์แบบ strict 1:1 กับ principal จึงถูกลบไปพร้อม role ส่วน managed policy (ทั้ง AWS และ customer managed) เป็น object อิสระที่ยังคงอยู่หลังจาก detach/ลบ role และ permission boundary ก็เป็น managed policy เช่นกัน"
    },
    {
      "q": "Developer พยายามสร้าง EC2 instance โดยผูก instance profile ที่มี role S3ReadOnlyForEC2 แต่ได้ AccessDenied ทั้งที่มีสิทธิ์ ec2:RunInstances แล้ว สิทธิ์ที่ขาดน่าจะเป็นอะไร?",
      "options": [
        "sts:AssumeRole",
        "iam:PassRole บน role S3ReadOnlyForEC2",
        "iam:CreateRole",
        "ec2:DescribeInstances"
      ],
      "answerIndex": 1,
      "explanation": "การกำหนด role ให้ service (pass role) ต้องมีสิทธิ์ **`iam:PassRole`** บน role นั้น เพื่อป้องกัน privilege escalation ผู้ใช้ไม่ได้ assume role เอง (EC2 เป็นคน assume) จึงไม่ใช่ `sts:AssumeRole` และไม่ได้สร้าง role ใหม่จึงไม่ใช่ `iam:CreateRole` ส่วน DescribeInstances ไม่เกี่ยวกับการผูก role"
    },
    {
      "q": "Developer มีสิทธิ์ iam:PassRole บน role ที่ trust policy อนุญาตเฉพาะ ec2.amazonaws.com แล้วพยายามนำ role นี้ไปเป็น execution role ของ Lambda function ผลคือ?",
      "options": [
        "สำเร็จ เพราะมี iam:PassRole แล้ว",
        "สำเร็จ แต่ Lambda มีสิทธิ์แค่ read-only",
        "ไม่สำเร็จ เพราะ Lambda ใช้ IAM role ไม่ได้",
        "ไม่สำเร็จ เพราะ trust policy ของ role ไม่อนุญาตให้ lambda.amazonaws.com assume role"
      ],
      "answerIndex": 3,
      "explanation": "role จะถูก pass และใช้งานโดย service ได้ก็ต่อเมื่อ **trust policy** อนุญาต service principal นั้น ต้องเพิ่ม `lambda.amazonaws.com` ใน trust policy การมี `iam:PassRole` อย่างเดียวไม่พอ และ Lambda ใช้ IAM role (execution role) เป็นปกติ"
    },
    {
      "q": "IAM user มี identity policy ที่ Allow s3:* และ iam:* แต่ถูกตั้ง permission boundary ที่ Allow เฉพาะ s3:* และ cloudwatch:* user คนนี้ทำอะไรได้บ้าง?",
      "options": [
        "s3:*, iam:* และ cloudwatch:*",
        "iam:* เท่านั้น",
        "ไม่ได้เลย เพราะ policy ขัดกัน",
        "s3:* เท่านั้น"
      ],
      "answerIndex": 3,
      "explanation": "Effective permissions = **intersection** ของ identity policy กับ permission boundary คือ (s3, iam) ∩ (s3, cloudwatch) = **s3:*** เท่านั้น boundary ไม่ได้ให้สิทธิ์ cloudwatch เอง (identity policy ไม่มี) และ iam:* อยู่นอก boundary จึงใช้ไม่ได้ ไม่มี conflict ที่ทำให้ใช้งานไม่ได้"
    },
    {
      "q": "IAM role มี permission policy Allow s3:* และ dynamodb:* เมื่อ application เรียก AssumeRole พร้อมส่ง session policy ที่ Allow เฉพาะ s3:GetObject credentials ที่ได้ทำอะไรได้บ้าง?",
      "options": [
        "s3:* และ dynamodb:*",
        "s3:* เท่านั้น",
        "dynamodb:* และ s3:GetObject",
        "s3:GetObject เท่านั้น"
      ],
      "answerIndex": 3,
      "explanation": "**Session policy** ทำหน้าที่จำกัดเท่านั้น สิทธิ์ของ session = permission policy ของ role ∩ session policy = **s3:GetObject** เท่านั้น session policy ไม่สามารถเพิ่มสิทธิ์เกินกว่าที่ role มี และไม่ได้รวมกับสิทธิ์เดิมแบบ union"
    },
    {
      "q": "Developer เขียน policy ที่ใช้ Resource arn:aws:s3:::data/home/${aws:username}/* แล้วแนบกับ IAM role ที่ Lambda function ใช้ แต่ Lambda เข้าถึง object ไม่ได้ สาเหตุที่เป็นไปได้มากที่สุดคือ?",
      "options": [
        "${aws:username} มีค่าเฉพาะ request จาก IAM user — session ของ role ที่ถูก assume ไม่มีค่านี้",
        "Lambda ใช้ IAM role ไม่ได้",
        "ต้องใช้ policy Version 2008-10-17",
        "policy variables ใช้ได้เฉพาะใน bucket policy"
      ],
      "answerIndex": 0,
      "explanation": "`${aws:username}` มีค่าเมื่อ request มาจาก **IAM user** เท่านั้น สำหรับ assumed-role session ไม่มี key นี้ จึงไม่ match resource ใดเลย สำหรับ role ควรใช้ตัวแปรอื่น เช่น `${aws:PrincipalTag/...}` หรือ `${aws:userid}` Lambda ใช้ role ได้ปกติ, policy variables ต้องใช้ Version **2012-10-17** (ไม่ใช่ 2008) และใช้ได้ทั้ง identity และ resource policy"
    },
    {
      "q": "บริษัทมี Active Directory on-premises และต้องการให้ user เดิมล็อกอินเข้า AWS workloads ได้ โดย **ไม่ต้องการเก็บหรือ sync ข้อมูล directory ไว้บน AWS** และต้องการรองรับ MFA ควรเลือกอะไร?",
      "options": [
        "Simple AD",
        "AWS Managed Microsoft AD พร้อม trust",
        "AD Connector",
        "Cognito User Pools"
      ],
      "answerIndex": 2,
      "explanation": "**AD Connector** เป็น proxy ส่ง request ไปยัง on-prem AD โดยตรง user จัดการบน on-prem เท่านั้น ไม่มีการ cache ข้อมูลบน AWS และรองรับ MFA (RADIUS) Simple AD เชื่อมกับ on-prem ไม่ได้, Managed Microsoft AD สร้าง directory บน AWS เพิ่มขึ้นมา และ Cognito ใช้สำหรับผู้ใช้ภายนอกของ app ไม่ใช่ AD"
    },
    {
      "q": "องค์กรต้องการรัน Microsoft AD บน AWS ที่ AWS ดูแลให้ จัดการ user บน AWS ได้ และสร้าง trust relationship กับ AD on-premises ควรเลือกบริการใด?",
      "options": [
        "AWS Managed Microsoft AD",
        "AD Connector",
        "Simple AD",
        "IAM Identity Provider (SAML)"
      ],
      "answerIndex": 0,
      "explanation": "**AWS Managed Microsoft AD** คือ Microsoft AD จริงที่ AWS ดูแล จัดการ user บน AWS ได้ และสร้าง **forest trust** กับ on-prem AD ได้ AD Connector เป็นแค่ proxy ไม่มี directory บน AWS, Simple AD สร้าง trust ไม่ได้ และ IAM SAML provider ใช้ federation เข้า AWS console/API ไม่ใช่ directory"
    },
    {
      "q": "Startup ไม่มี Active Directory on-premises ต้องการ directory ที่ compatible กับ AD ราคาถูกสำหรับ join EC2 Windows instances เข้า domain และไม่ต้องการ MFA ควรเลือกอะไร?",
      "options": [
        "AD Connector",
        "Simple AD",
        "AWS Managed Microsoft AD",
        "Amazon Cognito Identity Pools"
      ],
      "answerIndex": 1,
      "explanation": "**Simple AD** เป็น directory ที่ compatible กับ AD (Samba 4) ราคาถูก จัดการ user บน AWS ได้เอง เหมาะเมื่อไม่มี on-prem AD และไม่ต้องการฟีเจอร์ขั้นสูงอย่าง trust หรือ MFA AD Connector ต้องมี on-prem AD ให้ proxy ไป, Managed Microsoft AD ราคาสูงกว่าเกินความจำเป็น และ Cognito ไม่ได้ทำหน้าที่ Windows domain"
    },
    {
      "q": "Account อยู่ใน AWS Organizations ที่มี SCP อนุญาตเฉพาะ s3:* และ ec2:* ส่วน IAM role มี identity policy Allow dynamodb:* และ s3:* role นี้ทำอะไรได้บ้าง?",
      "options": [
        "dynamodb:* และ s3:*",
        "s3:* เท่านั้น",
        "s3:*, ec2:* และ dynamodb:*",
        "ec2:* เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "SCP เป็นเพดานระดับ account ที่ **จำกัดได้อย่างเดียว ไม่ให้สิทธิ์** ดังนั้น effective = SCP ∩ identity policy = (s3, ec2) ∩ (dynamodb, s3) = **s3:*** เท่านั้น dynamodb ถูก SCP กันไว้ และ ec2 ไม่ได้รับ Allow จาก identity policy ของ role"
    },
    {
      "q": "ข้อใดเป็น best practice สำหรับให้ application ที่รันบน EC2 เข้าถึง S3?",
      "options": [
        "แนบ IAM role กับ EC2 instance (instance profile)",
        "ฝัง access key ไว้ใน source code",
        "เก็บ access key ของ root ไว้ในไฟล์ config",
        "ใช้ IAM user เดียวร่วมกันทุก application"
      ],
      "answerIndex": 0,
      "explanation": "**IAM role** ให้ temporary credentials หมุนเวียนอัตโนมัติ ไม่ต้องเก็บ long-term key ซึ่งตรงกับ best practice ของ AWS"
    }
  ],
  "midQuestions": [
    {
      "q": "นักพัฒนาใน Account A ต้องการจัดการ S3 bucket ใน Account B ชั่วคราว โดยทีมไม่ต้องการสร้าง IAM user ใหม่ใน Account B และต้องการ credentials ที่ **หมดอายุเอง** ควรทำอย่างไร?",
      "options": [
        "สร้าง IAM user ใน Account B แล้วส่ง access key ถาวรให้นักพัฒนาเก็บไว้ใช้งานจาก Account A",
        "สร้าง role ใน Account B พร้อม trust policy ให้ Account A แล้วเรียก sts:AssumeRole",
        "เรียก sts:GetSessionToken ใน Account A เพื่อขอ credentials ชั่วคราวไปใช้จัดการ resource ของ Account B",
        "เรียก sts:GetCallerIdentity ใน Account A เพื่อรับ credentials ชั่วคราวของ Account B มาใช้งาน"
      ],
      "answerIndex": 1,
      "explanation": "ใช้ **role ใน Account B** ที่มี permission policy + **trust policy** ให้ principal จาก Account A แล้วเรียก **sts:AssumeRole** ได้ temporary credentials ที่หมดอายุเอง · IAM user + key ถาวรขัดโจทย์ที่ไม่ต้องการ user ใหม่และต้องหมดอายุ · GetSessionToken ให้ credentials ของ IAM user เดิมใน account เดิม ข้าม account ไม่ได้ · GetCallerIdentity แค่บอกว่าเราเป็นใคร ไม่ออก credentials"
    },
    {
      "q": "ทีม DevOps ทำงานกับบริษัท third party ที่ต้อง assume role ใน account ของเราเพื่ออ่าน log และกังวลเรื่อง **confused deputy** ควรเพิ่มอะไรใน trust policy ของ role?",
      "options": [
        "เพิ่ม condition `aws:MultiFactorAuthPresent` ที่ตรวจว่า third party ใช้ MFA",
        "เพิ่ม condition `iam:PassedToService` ที่จำกัดว่า role ถูกใช้กับ service ใด",
        "เพิ่ม condition `sts:ExternalId` ที่เป็นค่าเฉพาะลูกค้าแต่ละราย",
        "เพิ่ม permission boundary ให้ role เพื่อกันไม่ให้ third party ยกระดับสิทธิ์"
      ],
      "answerIndex": 2,
      "explanation": "**`sts:ExternalId`** ใน trust policy เป็นกลไกป้องกัน **confused deputy** เมื่อให้ third party assume role · MFA condition ตรวจตัวผู้ใช้ ไม่ได้แยกว่าเป็นลูกค้ารายไหน · `iam:PassedToService` ใช้กับ iam:PassRole ไม่ใช่ trust policy · permission boundary จำกัดเพดานสิทธิ์ แต่ไม่แก้ปัญหา confused deputy"
    },
    {
      "q": "แอปมือถือให้ผู้ใช้ล็อกอินด้วย Google แล้วอัปโหลดไฟล์ไป S3 ตรงจากเครื่อง ทีมกำลังพิจารณาเรียก STS ตรงจากแอปด้วย `AssumeRoleWithWebIdentity` แต่ต้องการ **แนวทางที่ AWS แนะนำ** ควรใช้อะไรแทน?",
      "options": [
        "เรียก AssumeRoleWithSAML จากแอป เพราะใช้กับ identity provider ภายนอกได้ทุกชนิด",
        "เรียก GetFederationToken จากแอป โดยฝัง access key ของ IAM user ไว้ในแอปไว้ใช้",
        "เรียก GetSessionToken จากแอป เพื่อให้ผู้ใช้ Google ได้ credentials พร้อม MFA",
        "Cognito Identity Pools ที่รับ token จาก Google แล้วออก temporary credentials ให้"
      ],
      "answerIndex": 3,
      "explanation": "AWS **ไม่แนะนำให้เรียก AssumeRoleWithWebIdentity ตรงจาก mobile/web app** ให้ใช้ **Cognito Identity Pools** ซึ่งรับ token จาก Google/Facebook และแลกเป็น credentials ให้ · AssumeRoleWithSAML ใช้กับ SAML 2.0 IdP ไม่ใช่ Google · GetFederationToken ต้องเรียกด้วย IAM user และต้องฝัง key ในแอป · GetSessionToken ใช้กับ IAM user/root ไม่ใช่ผู้ใช้ Google"
    },
    {
      "q": "บริษัทต้องการให้การลบ EC2 instance ทำได้เฉพาะเมื่อ IAM user ยืนยันตัวตนด้วย MFA แล้ว ผู้ใช้ทำงานผ่าน CLI ด้วย access key ของตน ต้อง **บังคับ MFA โดยใช้ policy** ควรทำอย่างไร?",
      "options": [
        "ใช้ sts get-session-token พร้อม MFA token และตั้ง Condition `aws:MultiFactorAuthPresent` ใน policy",
        "ใช้ sts get-caller-identity พร้อม MFA token และตั้ง Condition `aws:MultiFactorAuthPresent`",
        "ใช้ sts assume-role-with-web-identity แล้วตั้ง Condition aws:MultiFactorAuthPresent",
        "ใช้ sts assume-role กับ role ใน account เดียวกันและตั้ง Condition `aws:PrincipalTag`"
      ],
      "answerIndex": 0,
      "explanation": "ผู้ใช้เรียก **GetSessionToken** พร้อม `--serial-number` และ `--token-code` ได้ credentials ที่มีข้อมูล MFA แล้ว policy ใช้ **`aws:MultiFactorAuthPresent`** บังคับ · GetCallerIdentity ไม่รับ MFA และไม่ออก credentials · AssumeRoleWithWebIdentity ใช้กับผู้ใช้จาก web IdP ไม่ใช่ IAM user ที่ใช้ access key · AssumeRole กับ `aws:PrincipalTag` ไม่ได้ตรวจ MFA"
    },
    {
      "q": "นักพัฒนาเขียน Deny policy เพื่อบล็อกการ terminate EC2 เมื่อ **ไม่มี MFA** แต่พบว่าผู้ใช้ที่ใช้ long-term access key ตรง ๆ ไม่ถูกบล็อก ทั้งที่ควรถูกบล็อก ควรแก้ condition อย่างไร?",
      "options": [
        "เปลี่ยนเป็น `Bool` กับ `aws:MultiFactorAuthPresent` เป็น false และเพิ่ม Allow",
        "เปลี่ยนเป็น `BoolIfExists` กับ `aws:MultiFactorAuthPresent` เป็น false",
        "เปลี่ยนเป็น `StringEquals` กับ `aws:MultiFactorAuthAge` เท่ากับ 0 วินาที",
        "เปลี่ยนเป็น `Null` กับ `aws:MultiFactorAuthPresent` เป็น false"
      ],
      "answerIndex": 1,
      "explanation": "credentials ที่เป็น **long-term access key** จะ **ไม่มี key `aws:MultiFactorAuthPresent`** เลย จึงต้องใช้ **`BoolIfExists`** เมื่อเขียน Deny เพื่อให้ครอบคลุมกรณี key ไม่มีอยู่ · `Bool` ธรรมดาจะไม่ match เมื่อไม่มี key จึงไม่บล็อก · `Null` เป็น false หมายถึงมี key อยู่ ซึ่งไม่ครอบคลุมกรณี key หาย · `Null` กับ TokenIssueTime ไม่ได้ตรวจ MFA"
    },
    {
      "q": "developer รัน `aws ec2 run-instances` แล้วได้ error `UnauthorizedOperation` พร้อมข้อความที่ถูก encode ไว้อ่านไม่ออก ต้องการทราบ **policy ใดที่ทำให้ถูก deny** ควรทำอย่างไร?",
      "options": [
        "รัน sts get-caller-identity ซึ่งจะแสดงรายละเอียดของ policy ที่ทำให้ request ถูก deny อยู่",
        "รัน iam simulate-custom-policy โดยไม่ต้องมีสิทธิ์พิเศษเพิ่มเติมแต่อย่างใดในการถอดรหัสข้อความ",
        "รัน sts decode-authorization-message โดยต้องมีสิทธิ์ sts:DecodeAuthorizationMessage",
        "ดู error จาก CloudTrail ซึ่งเก็บข้อความ encoded ที่ถอดรหัสให้แล้วสำหรับทุกรายการ API"
      ],
      "answerIndex": 2,
      "explanation": "ใช้ **sts decode-authorization-message** เพื่อถอดรหัส ผลบอก action/resource และ policy ที่เกี่ยวข้อง และผู้เรียกต้องมี **`sts:DecodeAuthorizationMessage`** · GetCallerIdentity บอกแค่ identity ที่ใช้อยู่ ไม่อธิบายการ deny · simulate-custom-policy ต้องมีข้อมูล policy และสิทธิ์ IAM อื่น และไม่ใช่วิธีถอดรหัสข้อความนี้ · CloudTrail ไม่ได้ถอดรหัสข้อความ encoded ให้"
    },
    {
      "q": "ทีมใช้ AWS CLI หลาย profile และสงสัยว่าคำสั่งล่าสุดถูกรันด้วย IAM identity ใด ต้องการตรวจสอบให้เร็วที่สุดโดย **ไม่ต้องให้สิทธิ์ IAM เพิ่ม** ควรใช้คำสั่งใด?",
      "options": [
        "aws iam get-user ซึ่งต้องมีสิทธิ์ iam:GetUser บน user นั้นเสมอ",
        "aws sts get-session-token ซึ่งแสดง Account และ Arn ของผู้เรียกให้ด้วย",
        "aws iam list-roles ซึ่งแสดง role ที่ CLI กำลังใช้อยู่ในปัจจุบันของ account",
        "aws sts get-caller-identity ซึ่งไม่ต้องมี permission ใด ๆ"
      ],
      "answerIndex": 3,
      "explanation": "**sts get-caller-identity** คืน Account, UserId, Arn ของ identity ที่ใช้ และ **ไม่ต้องมี permission ใด ๆ** · iam get-user ต้องมีสิทธิ์ และไม่ใช้ได้กับ role · get-session-token ออก credentials ใหม่ ไม่ใช่เครื่องมือตรวจ identity · list-roles แสดง role ทั้งหมดใน account ไม่ได้บอกว่า CLI ใช้ identity ใด"
    },
    {
      "q": "บริษัทให้ user ใน Account A เรียกอ่าน S3 bucket ใน Account B โดยไม่ผ่านการ assume role ขณะนี้ Account B มี bucket policy อนุญาต user นั้นแล้ว แต่ Account A ยังไม่มี IAM policy ใด ๆ ให้ user ผลลัพธ์จะเป็นอย่างไร?",
      "options": [
        "ถูกปฏิเสธ เพราะ cross-account ต้องมี Allow ทั้ง identity policy ใน A และ resource policy ใน B",
        "สำเร็จ เพราะ bucket policy ใน Account B อนุญาต user นั้นเจาะจงไว้แล้วจึงไม่ต้องมี policy ฝั่ง A",
        "สำเร็จ เพราะ resource-based policy ถูกประเมินก่อน identity policy เสมอและชนะทุกกรณีแม้ต่าง account",
        "ถูกปฏิเสธ เพราะ bucket policy ไม่สามารถอ้างถึง principal ที่อยู่ใน account อื่นได้ตั้งแต่ต้น"
      ],
      "answerIndex": 0,
      "explanation": "กรณี **cross-account** ต้องได้ **Allow จากทั้งสองฝั่ง**: identity policy ใน Account A **และ** resource-based policy ใน Account B ถ้ามีฝั่งเดียวคือ implicit deny · ข้อที่ว่าสำเร็จเพราะ bucket policy ฝั่งเดียวใช้ได้เฉพาะ account เดียวกัน · ลำดับการประเมิน policy ไม่มีผลต่อผลลัพธ์ · bucket policy อ้าง principal ต่าง account ได้ ปัญหาคือขาด Allow ฝั่ง A"
    },
    {
      "q": "ใน account เดียวกัน IAM policy ของ user ไม่มี statement เกี่ยวกับ S3 bucket หนึ่ง แต่ bucket policy มี Allow ให้ ARN ของ user นั้น และไม่มี Deny ที่ใดเลย ผลของ request ของ user ไปยัง bucket นั้นคือข้อใด?",
      "options": [
        "Deny เพราะ IAM policy ของ user ต้องมี Allow เสมอแม้จะมี bucket policy อนุญาต",
        "Allow เพราะ IAM policy กับ bucket policy ใน account เดียวกันรวมกันแบบ union",
        "Deny เพราะ implicit deny จาก IAM policy ชนะ Allow ที่มาจาก resource policy",
        "Allow แต่เฉพาะเมื่อ user ได้ assume role ก่อน เพราะ bucket policy ใช้กับ role เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "ใน **account เดียวกัน** AWS รวม identity policy กับ resource policy แบบ **union** มี Allow ฝั่งใดฝั่งหนึ่งและไม่มี explicit Deny ก็ **Allow** · การบังคับให้ IAM policy ต้องมี Allow ใช้กับ cross-account ไม่ใช่ account เดียวกัน · implicit deny ไม่ชนะ Allow · bucket policy ระบุ IAM user เป็น principal ได้ ไม่ต้อง assume role"
    },
    {
      "q": "ใน account เดียวกัน IAM policy ของ user อนุญาต `s3:*` บน bucket หนึ่ง แต่ bucket policy มี explicit Deny สำหรับ user นั้นต่อ `s3:DeleteObject` user ต้องการลบ object ผลจะเป็นอย่างไร?",
      "options": [
        "ลบได้ เพราะ IAM policy ที่ผูกกับ user มีลำดับความสำคัญสูงกว่า bucket policy",
        "ลบได้ เพราะ bucket policy ถูกประเมินก่อน และ IAM policy ที่ประเมินทีหลังชนะ",
        "ถูกปฏิเสธ เพราะ explicit Deny ในฝั่งใดก็ชนะ Allow ทุกอย่าง",
        "ถูกปฏิเสธเฉพาะเมื่อ user อยู่คนละ account กับ bucket เท่านั้นจึงจะมีผล"
      ],
      "answerIndex": 2,
      "explanation": "หลัก **Explicit Deny > Explicit Allow > Implicit Deny** — Deny ฝั่งใดก็ตามชนะ ผลจึงเป็น Deny · IAM policy ไม่ได้มีลำดับเหนือ bucket policy · ลำดับการประเมินไม่มีผลต่อผลลัพธ์ · explicit Deny ทำงานทั้ง same-account และ cross-account"
    },
    {
      "q": "ทีมมี user 200 คนใน IAM group เดียว และต้องการให้แต่ละคนอ่าน/เขียนได้เฉพาะ prefix `home/<ชื่อ user>/` ใน S3 bucket เดียวกัน โดย **ใช้ policy เดียวและไม่สร้าง policy ต่อคน** ควรทำอย่างไร?",
      "options": [
        "ใช้ policy variable `${aws:username}` ใน Resource โดยตั้ง Version เป็น 2008-10-17 แล้วแนบกับ group",
        "สร้าง customer managed policy ต่อ user 200 ตัว แล้วแนบเข้ากับแต่ละ user ตามชื่อของตนเอง",
        "ใช้ permission boundary ที่ระบุ prefix ของแต่ละ user แล้วแนบกับ IAM group ให้ทุกคนในกลุ่ม",
        "ใช้ policy variable `${aws:username}` ใน Resource และ Version 2012-10-17 แล้วแนบกับ group"
      ],
      "answerIndex": 3,
      "explanation": "**`${aws:username}`** ถูกแทนด้วยชื่อ user ตอน evaluate จึงใช้ policy เดียวแนบ **group** ได้ และต้องใช้ **Version 2012-10-17** · Version 2008-10-17 ไม่รองรับ policy variables · policy ต่อคนไม่ scale ขัดโจทย์ · permission boundary ใช้กับ user/role ไม่ใช่ group และเป็นแค่เพดานสิทธิ์ ไม่ใช่ตัวให้สิทธิ์"
    },
    {
      "q": "ทีมต้องการแยกสิทธิ์ของ session ที่ federate เข้ามาตาม tag `team` ของ principal เช่น ให้ทีมเข้าถึงเฉพาะ resource ที่ติด tag ตรงกับทีมของตน โดย **ใช้ policy ชุดเดียว** ควรเขียน condition อย่างไร?",
      "options": [
        "Condition ที่เทียบ `aws:ResourceTag/team` กับ `${aws:PrincipalTag/team}`",
        "Condition ที่เทียบ `aws:ResourceTag/team` กับ `${aws:RequestTag/team}`",
        "Condition ที่เทียบ `aws:ResourceTag/team` กับ `${aws:userid}`",
        "Condition ที่ใช้ `aws:TagKeys` เทียบกับชื่อทีมของ principal"
      ],
      "answerIndex": 0,
      "explanation": "ใช้ **`${aws:PrincipalTag/team}`** (ค่า tag ของ principal ที่เรียก) เทียบกับ **`aws:ResourceTag/team`** ของ resource เพื่อทำ attribute-based access ด้วย policy เดียว · `aws:RequestTag` คือ tag ที่ส่งมาใน request (เช่นตอน TagResource) ไม่ใช่ tag ของ principal · `aws:userid` เป็น unique ID ไม่ใช่ค่า tag · `aws:TagKeys` เป็นรายชื่อ key ใน request ไม่ใช่ค่า tag ของทีม"
    },
    {
      "q": "ทีมแพลตฟอร์มต้องการให้ developer สร้าง IAM role ให้ Lambda ของตนเองได้ แต่ต้อง **กันไม่ให้ developer สร้าง role ที่มีสิทธิ์เกินขอบเขต** และยกระดับสิทธิ์ตัวเองเป็น admin ควรใช้อะไร?",
      "options": [
        "ใช้ SCP ที่ระดับ account เพื่อกำหนดสิทธิ์สูงสุดของ developer แต่ละคนแยกกันเป็นรายบุคคล",
        "บังคับให้ role ที่สร้างต้องแนบ permission boundary ผ่าน condition `iam:PermissionsBoundary`",
        "ให้ developer ใช้ AWS managed policy AdministratorAccess แล้วใช้ CloudTrail ตรวจสอบย้อนหลัง",
        "แนบ permission boundary ให้ IAM group ของ developer เพื่อจำกัดสิทธิ์ทั้งกลุ่ม"
      ],
      "answerIndex": 1,
      "explanation": "ใช้ **permission boundary** เป็นเพดานสิทธิ์ และบังคับด้วย condition **`iam:PermissionsBoundary`** ว่า role ที่สร้างต้องแนบ boundary เดียวกัน เพื่อกัน privilege escalation · SCP เป็นเพดานระดับ account/OU ไม่ใช่ราย user · Admin + CloudTrail เป็นการตรวจหลังเกิดเหตุ ไม่ใช่การป้องกัน · permission boundary ใช้กับ **group ไม่ได้**"
    },
    {
      "q": "IAM user มี identity policy อนุญาต `iam:CreateUser` และ `s3:*` แต่ถูกตั้ง permission boundary ที่อนุญาตเฉพาะ `s3:*` และ `cloudwatch:*` เมื่อ user พยายามสร้าง IAM user ใหม่ ผลจะเป็นอย่างไร?",
      "options": [
        "สร้างได้ เพราะ identity policy ให้ Allow โดยตรง และ boundary ไม่ได้ Deny ไว้",
        "สร้างได้ เพราะ boundary จะถูกรวมกับ identity policy แบบ union ได้สิทธิ์ทั้งหมด",
        "สร้างไม่ได้ เพราะสิทธิ์จริงคือส่วนตัดกันของ identity policy กับ permission boundary",
        "สร้างไม่ได้เฉพาะเมื่อมี SCP ที่ Deny เท่านั้น เพราะ boundary ไม่มีผลต่อ IAM"
      ],
      "answerIndex": 2,
      "explanation": "**Permission boundary ไม่ให้สิทธิ์เอง** — effective permission = **intersection** ของ identity policy กับ boundary `iam:CreateUser` ไม่อยู่ใน boundary จึงทำไม่ได้ · ไม่จำเป็นต้องมี Deny ใน boundary เพราะสิ่งที่ไม่ได้ Allow ใน boundary ถือว่าไม่ผ่าน · boundary ไม่ใช่ union · boundary มีผลต่อทุก action รวม IAM โดยไม่ต้องพึ่ง SCP"
    },
    {
      "q": "ทีมความปลอดภัยต้องการจำกัดสิทธิ์สูงสุดของ IAM role ตัวเดียวใน account ที่ใช้ร่วมกัน โดย **ไม่กระทบ role อื่นใน account** และไม่แก้ SCP ขององค์กร ควรเลือกกลไกใด?",
      "options": [
        "สร้าง SCP ใหม่ที่ผูกกับ account นั้น เพราะเป็นเพดานสิทธิ์ที่เจาะจงระดับ role",
        "ส่ง session policy ตอน AssumeRole ทุกครั้ง เพราะผูกถาวรกับ role นั้น",
        "แนบ inline policy ที่ Allow ทุก action ให้ role เพื่อกำหนดสิทธิ์สูงสุดที่ใช้ได้",
        "แนบ permission boundary ให้ role นั้น เพราะเป็นเพดานสิทธิ์ระดับ user/role"
      ],
      "answerIndex": 3,
      "explanation": "**Permission boundary** = เพดานระดับ **user/role** เจาะจงรายตัวได้ · **SCP** = เพดานระดับ account/OU กระทบทุก principal ใน account และโจทย์ห้ามแก้ SCP · **Session policy** เป็นเพดานระดับ session ต้องส่งทุกครั้งที่ assume ไม่ได้ผูกถาวร · inline policy ที่ Allow ทุกอย่างเป็นการให้สิทธิ์ ไม่ใช่การจำกัด"
    },
    {
      "q": "developer ที่มีสิทธิ์น้อยพยายามสร้าง EC2 instance พร้อมผูก instance profile ที่ใช้ role ระดับ Admin ทีมต้องการ **กันการยกระดับสิทธิ์แบบนี้** ควรควบคุมด้วยสิทธิ์ใด?",
      "options": [
        "จำกัด `iam:PassRole` ให้ผ่านได้เฉพาะ role ที่อนุญาต ด้วย Resource ที่เป็น ARN ของ role นั้น",
        "จำกัด `iam:GetRole` ไม่ให้ developer ดูรายละเอียดของ role ระดับ Admin ผ่าน console หรือ CLI",
        "จำกัด `sts:AssumeRole` ไม่ให้ developer assume role ระดับ Admin ได้โดยตรงด้วยตัวเอง",
        "จำกัด `ec2:RunInstances` ให้ทำได้เฉพาะ instance type ขนาดเล็กและ AMI ที่ทีมกำหนดเท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "การผูก role ให้ service ต้องมี **`iam:PassRole`** บน role นั้น จึงควรจำกัด Resource เป็น ARN ของ role ที่อนุญาต (และใช้ `iam:PassedToService`) เพื่อกัน privilege escalation · GetRole แค่ดูรายละเอียด ไม่ได้ควบคุมการ pass · AssumeRole ไม่เกี่ยวเพราะ EC2 เป็นผู้ assume ไม่ใช่ developer · จำกัด instance type ไม่แก้ช่องโหว่การผูก role"
    },
    {
      "q": "ทีมให้สิทธิ์ `iam:PassRole` บน role ที่ trust `ec2.amazonaws.com` แล้ว developer พยายามนำ role นี้ไปเป็น execution role ของ Lambda แต่ไม่สำเร็จ ต้องแก้ที่จุดใดจึงจะ **ใช้ role กับ Lambda ได้**?",
      "options": [
        "แก้ identity policy ของ developer ให้ Allow `iam:PassRole` บน Resource `*`",
        "แก้ trust policy ของ role ให้ trust `lambda.amazonaws.com`",
        "แก้ permission boundary ของ developer ให้ Allow `lambda:CreateFunction`",
        "แนบ managed policy AWSLambdaBasicExecutionRole ให้ role โดยไม่แก้ trust policy"
      ],
      "answerIndex": 1,
      "explanation": "role จะถูก pass ให้ service ใดได้ก็ต่อเมื่อ **trust policy** อนุญาต service principal นั้น assume — ต้อง trust **`lambda.amazonaws.com`** · ขยาย PassRole เป็น `*` ไม่ช่วยและเสี่ยงเกินจำเป็น · boundary ของ developer ไม่เกี่ยวกับ trust ของ role · permission policy กำหนดสิ่งที่ role ทำได้ ไม่ใช่ว่าใครมา assume ได้"
    },
    {
      "q": "บริษัทมี Active Directory บน on-premises อยู่แล้วและต้องการให้ workload บน AWS authenticate ด้วย AD เดิม โดย **ไม่ย้ายหรือ replicate ข้อมูล user ขึ้น AWS** ผู้ใช้ยังต้องจัดการที่ on-premises เท่านั้น ควรเลือกอะไร?",
      "options": [
        "AWS Managed Microsoft AD พร้อม trust กับ on-premises AD แบบ forest trust",
        "Simple AD ที่ทีมสร้าง user ซ้ำบน AWS ให้เหมือนกับ on-premises AD",
        "AD Connector ซึ่งทำหน้าที่ proxy ส่ง request ไปยัง on-premises AD",
        "Cognito User Pool ที่ import user จาก on-premises AD เข้ามาไว้ใน pool"
      ],
      "answerIndex": 2,
      "explanation": "**AD Connector** เป็น directory gateway/proxy ส่งต่อไปยัง **on-premises AD** user ยังจัดการที่ on-prem และไม่เก็บข้อมูลบน AWS · Managed Microsoft AD สร้าง AD จริงบน AWS แม้ trust กับ on-prem ได้ แต่เป็นการมี directory บน AWS · Simple AD เชื่อม/trust กับ on-prem ไม่ได้ · Cognito เป็น directory ของ app user และ import ขัดโจทย์ที่ไม่ย้ายข้อมูล"
    },
    {
      "q": "บริษัทต้องการ Active Directory จริงบน AWS ที่รองรับ MFA และ **ทำ trust relationship กับ on-premises AD** เพื่อให้ผู้ใช้ทั้งสองฝั่ง authenticate ได้ ควรเลือกบริการใด?",
      "options": [
        "AD Connector ซึ่งทำ trust relationship กับ on-premises AD ผ่านการ replicate ข้อมูล user",
        "Simple AD ซึ่งพัฒนาจาก Samba 4 และทำ trust กับ on-premises AD ได้",
        "Amazon Cognito Identity Pool ซึ่งเก็บ user และทำ trust กับ on-premises AD ให้โดยตรง",
        "AWS Managed Microsoft AD ที่ AWS ดูแล domain controller และทำ forest trust ได้"
      ],
      "answerIndex": 3,
      "explanation": "**AWS Managed Microsoft AD** คือ AD จริงบน AWS รองรับ MFA และสร้าง **trust** กับ on-prem AD ได้ · AD Connector เป็น proxy ไม่ใช่ trust และไม่ได้เก็บ user บน AWS · Simple AD เชื่อม/trust กับ on-prem ไม่ได้และไม่รองรับ MFA · Identity Pool แลก token เป็น credentials ไม่ใช่ Active Directory"
    },
    {
      "q": "สตาร์ทอัพไม่มี on-premises AD ต้องการ Active Directory สำหรับ domain join EC2 Windows และจัดการ user/group บน AWS โดย **ไม่ต้องดูแล domain controller เอง** ควรเลือกอะไร?",
      "options": [
        "AWS Managed Microsoft AD ที่ AWS ดูแล domain controller ให้",
        "AD Connector ที่ชี้ไปยัง directory ซึ่งทีมยังไม่มีอยู่",
        "Cognito User Pool ที่ให้ EC2 Windows domain join เข้ากับ pool",
        "IAM Identity Center ที่ให้ EC2 Windows domain join ผ่าน identity store"
      ],
      "answerIndex": 0,
      "explanation": "**AWS Managed Microsoft AD** เป็น AD จริงที่ AWS ดูแล domain controller ให้ ใช้ domain join EC2 Windows ได้ และไม่ต้องมี on-prem AD · AD Connector เป็น proxy ต้องมี directory ปลายทางอยู่ก่อน ซึ่งโจทย์ไม่มี · Cognito User Pool เป็น directory ของ app user ไม่รองรับ domain join · IAM Identity Center ทำ SSO เข้า AWS ไม่ใช่ directory สำหรับ domain join (หมายเหตุ Simple AD ปิดรับลูกค้าใหม่แล้ว)"
    },
    {
      "q": "ทีมต้องการ SSO ให้พนักงานเข้าหลาย AWS account โดยใช้ identity จาก AWS Managed Microsoft AD ที่มีอยู่แล้ว และ **ไม่สร้าง IAM user ในแต่ละ account** ควรใช้บริการใด?",
      "options": [
        "Cognito User Pool ที่ federate กับ AD แล้วให้พนักงานล็อกอินเข้า AWS console",
        "AWS IAM Identity Center ที่ใช้ AWS Managed Microsoft AD เป็น identity source",
        "Cognito Identity Pool ที่สร้าง IAM user ชั่วคราวในแต่ละ account ให้พนักงาน",
        "AWS STS GetFederationToken ที่เรียกจาก IAM user กลางของแต่ละ account"
      ],
      "answerIndex": 1,
      "explanation": "**IAM Identity Center** ทำ SSO ข้ามหลาย account และใช้ **AWS Managed Microsoft AD** (หรือ on-prem AD ผ่าน AD Connector) เป็น identity source ได้ · Cognito User Pool/Identity Pool ออกแบบสำหรับผู้ใช้ application ไม่ใช่ workforce SSO เข้า account · Identity Pool ออก temporary credentials ไม่ได้สร้าง IAM user · GetFederationToken ต้องมี IAM user และต้องสร้าง broker เอง"
    },
    {
      "q": "ทีมต้องการ policy สำหรับสิทธิ์เฉพาะองค์กรที่ต้อง **ใช้ซ้ำกับหลาย role และแก้ที่เดียวมีผลทุกที่** พร้อม rollback version ได้สูงสุด 5 version ควรเลือก policy ประเภทใด?",
      "options": [
        "Inline policy ที่ฝังในแต่ละ role และแก้ไขแยกทีละ role ได้อย่างอิสระโดยมี version",
        "AWS managed policy ที่ทีมแก้ไขเนื้อหาให้ตรงกับความต้องการขององค์กรได้เอง",
        "Customer managed policy ที่แนบกับหลาย principal และเก็บ version ได้สูงสุด 5 versions",
        "Permission boundary ซึ่งกำหนดเพดานสิทธิ์ให้ role และไม่ได้ให้สิทธิ์เอง"
      ],
      "answerIndex": 2,
      "explanation": "**Customer managed policy** แนบได้หลาย principal แก้ที่เดียวมีผลทุกที่ และเก็บ **สูงสุด 5 versions** rollback ได้ · inline policy ผูก 1:1 กับ principal ไม่มี versioning และถูกลบพร้อม principal · AWS managed policy AWS ดูแล แก้เองไม่ได้ · permission boundary เป็นเพดานสิทธิ์ ไม่ใช่ policy ให้สิทธิ์ที่ใช้ซ้ำแบบนี้"
    },
    {
      "q": "ใน account เดียวกัน user เข้าถึง S3 ได้ด้วย Allow จาก resource-based policy ต้องการเข้าใจความแตกต่างจากการ AssumeRole ในเรื่อง **สิทธิ์เดิมของ user ระหว่างทำงาน** ข้อใดถูกต้อง?",
      "options": [
        "Resource-based policy ทำให้ principal สละสิทธิ์เดิม ส่วน AssumeRole จะรวมสิทธิ์เดิมกับสิทธิ์ใหม่",
        "ทั้ง resource-based policy และ AssumeRole รวมสิทธิ์เดิมกับสิทธิ์ใหม่เสมอเป็น union",
        "ทั้ง resource-based policy และ AssumeRole สละสิทธิ์เดิมทั้งหมดไปใช้สิทธิ์ใหม่",
        "Resource-based policy ให้ principal คงสิทธิ์เดิม ส่วน AssumeRole จะสละสิทธิ์เดิมไปใช้สิทธิ์ของ role"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อใช้ **resource-based policy** principal **ยังคงสิทธิ์เดิม** ขณะที่ **AssumeRole สละสิทธิ์เดิม** ไปใช้สิทธิ์ของ role แทน (ไม่รวมกัน) · ตัวเลือกที่สลับกันผิดเพราะกลับด้านความจริง · AssumeRole ไม่ใช่ union · resource policy ไม่ทำให้สละสิทธิ์เดิม"
    }
  ],
  "examQuestions": [
    {
      "q": "A data team developer in Account A (the analytics account) must briefly move files to an S3 bucket in Account B (the production account) during a migration. The production team does not allow new IAM users to be created in Account B, and the credentials used must **expire automatically** when the work is done. The developer already signs in with an IAM user in Account A. What should they do?",
      "options": [
        "Create a role in Account B with a trust policy that trusts principals from Account A, then have the developer call `sts:AssumeRole`.",
        "Call `sts:GetSessionToken` in Account A to get temporary credentials and use them with the bucket in Account B.",
        "Call `sts:GetFederationToken` from the IAM user in Account A with a session policy that names the bucket in Account B.",
        "Create an IAM user in Account B with access limited to the bucket and rotate its access key automatically every 24 hours with Lambda."
      ],
      "answerIndex": 0,
      "explanation": "A role in Account B with a trust policy for Account A lets the developer AssumeRole to get temporary credentials that expire on their own, without creating a user · GetSessionToken issues credentials for the same account's IAM user, so they carry Account A's permissions, not Account B's · GetFederationToken cannot grant more than the calling IAM user's permissions, so the caller gets no cross-account access · An IAM user in Account B violates the requirement and still leaves a key to manage"
    },
    {
      "q": "A log analytics company wants to assume a role in our AWS account to read CloudWatch Logs for many of its customers. The company is a third-party provider that uses one AWS account to assume roles in each customer's account. The security team is concerned about the **confused deputy** problem, in which one customer could trick the provider into accessing another customer's role. What should be defined in the role's trust policy?",
      "options": [
        "Add the `aws:MultiFactorAuthPresent` condition set to true so that anyone who assumes the role must authenticate with MFA first.",
        "Add the `sts:ExternalId` condition with a unique value for each customer, which the third party must supply when calling AssumeRole.",
        "Add the `aws:SourceIp` condition matching the third party's IP range to limit where AssumeRole can be called from.",
        "Set a permissions boundary on the role to limit the maximum permissions the third party gets after a successful assume."
      ],
      "answerIndex": 1,
      "explanation": "`sts:ExternalId` requires the third party to send a secret value tied to each customer, which prevents the confused deputy problem precisely · MFA confirms the identity of a user and does not distinguish which customer a request belongs to, and a third-party account or service usually has no MFA · `aws:SourceIp` refers to the third party's IP, which is the same for every customer, so it does not separate customers · A permissions boundary limits permissions after the assume but does not prevent being tricked into assuming the role"
    },
    {
      "q": "A startup's mobile app lets users sign in with Google and then uploads photos directly from the device to S3. The team is designing the app to call STS directly with `AssumeRoleWithWebIdentity`, sending the Google ID token to exchange for credentials, but the architecture reviewer says this does not match the **AWS-recommended approach** for client apps. What should the team switch to?",
      "options": [
        "Call `AssumeRoleWithSAML` from the app, with Google configured as a SAML identity provider in IAM.",
        "Call `GetFederationToken` from the app, using an IAM user's access key embedded in the app to issue credentials to users.",
        "A Cognito Identity Pool that accepts the Google token and exchanges it for temporary credentials under a designated IAM role.",
        "Have an API Gateway with IAM authorization receive the files from the app and proxy them to S3 with the API's service role."
      ],
      "answerIndex": 2,
      "explanation": "AWS recommends a Cognito Identity Pool for mobile and web apps because it handles exchanging the Google token for temporary credentials, so the app does not call STS itself · AssumeRoleWithSAML is for SAML 2.0 IdPs and does not apply to Google's OIDC · GetFederationToken requires an IAM user key embedded in the app, which violates security practice · API Gateway proxying works but does not give credentials to the client and adds cost for sending files through an API, which does not match the direct-upload requirement"
    },
    {
      "q": "A company requires that an EC2 instance can be terminated only when the IAM user has authenticated with MFA. Users work through the AWS CLI with their own access keys, and the group policy already uses a condition to check MFA. The team wants **users to get credentials that carry MFA information** so the policy passes from the CLI. What should they do?",
      "options": [
        "Have users call `sts get-caller-identity` with the MFA token code and use the output as the CLI credentials.",
        "Have users call `sts decode-authorization-message` and attach the decoded message to every request that terminates an instance.",
        "Have users call `iam enable-mfa-device` before every termination so that their existing access key is upgraded to MFA-authenticated.",
        "Have users call `sts get-session-token` with the serial number and token code, then use the credentials returned to call APIs."
      ],
      "answerIndex": 3,
      "explanation": "`GetSessionToken` accepts `--serial-number` and `--token-code` and issues temporary credentials with `aws:MultiFactorAuthPresent` set to true, so they satisfy a policy that checks MFA · `get-caller-identity` does not accept MFA and does not issue credentials · `decode-authorization-message` only decodes an error message and has nothing to do with confirming MFA · `enable-mfa-device` registers an MFA device to a user and does not convert an existing access key into an MFA-authenticated session"
    },
    {
      "q": "A security team writes a Deny policy that blocks `ec2:TerminateInstances` when **there is no MFA**, using the condition `\"Bool\": {\"aws:MultiFactorAuthPresent\": \"false\"}`. Testing shows that a developer who calls the CLI with a long-term access key of an IAM user directly (without using `get-session-token`) can still terminate instances, although the request should be blocked. How should the condition be changed?",
      "options": [
        "Change it to `BoolIfExists` with `aws:MultiFactorAuthPresent` set to `false`, so that it also matches requests where this key is absent.",
        "Change it to `Null` with `aws:MultiFactorAuthPresent` set to `false`, so that it checks only requests where this key is present.",
        "Keep `Bool` but change the value to `true` in the Deny statement, so that it blocks only requests that have passed MFA.",
        "Change the effect to Allow and add a `Bool` condition with `aws:MultiFactorAuthPresent` set to `true` in place of the original statement."
      ],
      "answerIndex": 0,
      "explanation": "A long-term access key has no `aws:MultiFactorAuthPresent` context key at all, so a plain `Bool` does not match and the Deny never applies · `Null: false` means the key must be present, which removes the keys that are missing from the condition even further · A `Bool` set to `true` in a Deny blocks users who have used MFA but does not block requests with no key · Changing to Allow leaves no mechanism to block requests that fail the condition, because other policies may still allow them"
    },
    {
      "q": "A new developer on the infrastructure team runs `aws ec2 run-instances` in an account that has several layers of SCPs and permissions boundaries, and receives an `UnauthorizedOperation` error with a long encoded message that cannot be read. The team needs to find out **which policy or condition caused the request to be denied**, using this error message as the starting data. What should they do?",
      "options": [
        "Run `iam simulate-principal-policy` with the developer's ARN so that IAM decodes the encoded message and shows the policy that denied it.",
        "Run `sts decode-authorization-message` with the message, and the caller must have the `sts:DecodeAuthorizationMessage` permission.",
        "Run `sts get-caller-identity`, which displays the details of the policy that caused the rejection along with the decoded message.",
        "Open the CloudTrail event for `RunInstances`, which stores the decoded error message in the `errorMessage` field."
      ],
      "answerIndex": 1,
      "explanation": "`DecodeAuthorizationMessage` decodes the encoded message to show the action, resource, and related policies, and requires the `sts:DecodeAuthorizationMessage` permission · `simulate-principal-policy` simulates the result from policies but does not decode the message it was given, and it requires additional IAM permissions · `get-caller-identity` only shows who the caller is · CloudTrail records the error but does not decode the encoded message"
    },
    {
      "q": "A team uses several named AWS CLI profiles and switches accounts often. After running a command that deleted resources, the team wants to check as quickly as possible which identity ran the last command. Some profiles are IAM roles from SSO that **have no IAM permissions at all**, so the team does not want to request additional permissions. Which command should they use?",
      "options": [
        "`aws iam get-user`, which shows the name of the user that the CLI is currently using under that profile.",
        "`aws iam list-roles`, checking the most recently assumed role in the list to identify the identity used.",
        "`aws sts get-caller-identity`, which requires no permissions and shows the Account, UserId, and ARN.",
        "`aws sts get-session-token`, which displays the Account and ARN of the caller along with new credentials."
      ],
      "answerIndex": 2,
      "explanation": "`sts get-caller-identity` works without any permissions, so it can check both users and roles · `iam get-user` requires the `iam:GetUser` permission and does not work with roles · `iam list-roles` lists all roles in the account, requires permissions, and does not show which identity ran the last command · `sts get-session-token` issues new credentials and is not a tool for checking identity, and it cannot be used with a role session"
    },
    {
      "q": "IAM user `dev-anna` in Account A must read an S3 bucket in Account B without assuming a role. The bucket policy in Account B has an `Allow s3:GetObject` for dev-anna's ARN, but no identity-based policy in Account A gives this user any S3 permission. There is no Deny or SCP. What is the result of the `GetObject` request?",
      "options": [
        "The request succeeds, because the bucket policy names the user's ARN specifically, so no policy in Account A is needed, as in the single-account case.",
        "The request succeeds, because the resource-based policy is evaluated first and overrides the identity-based policy in cross-account cases.",
        "The request is denied, because a bucket policy does not support principals from other accounts unless it uses `*` with an `aws:PrincipalOrgID` condition.",
        "The request is denied, because cross-account access requires an Allow in both the identity policy in Account A and the resource policy in Account B."
      ],
      "answerIndex": 3,
      "explanation": "Cross-account access requires Allows on both sides, and if either side lacks one, the result is an implicit deny · Providing a resource policy on one side is enough only in the same-account case · The order of evaluation does not change the result · A bucket policy can name a principal from another account by its ARN directly; the problem is the missing Allow on Account A's side"
    },
    {
      "q": "Within a single account, IAM user `report-bot` has an identity policy with no statement about the S3 bucket `audit-logs`. However, the bucket policy of `audit-logs` has an `Allow s3:GetObject` for this user's ARN, and there is no explicit Deny, SCP, or permissions boundary. What is the result when `report-bot` calls GetObject on that bucket?",
      "options": [
        "Allowed, because within the same account the identity policy and resource policy are combined as a union, and an Allow from one side is sufficient.",
        "Denied, because the user's identity policy must always contain an Allow, even when the resource policy already allows the request.",
        "Denied, because the implicit deny from the identity policy overrides an Allow that comes from the resource policy.",
        "Allowed, but only when the user is placed in a group that has some S3 policy attached, because the identity policy must be evaluated first."
      ],
      "answerIndex": 0,
      "explanation": "Within the same account AWS combines permissions from both sides as a union, so an Allow from either side with no explicit Deny permits the request · Requiring Allows on both sides applies only to cross-account access · An implicit deny does not override an existing Allow · Being a member of a group with an S3 policy is not a requirement for same-account access"
    },
    {
      "q": "Within the same account, the IAM policy attached to user `ops-lee` allows `s3:*` on the bucket `shared-data`, but the bucket policy of the same bucket has a `Deny` statement for ops-lee's ARN on the action `s3:DeleteObject`. The team wants to know the result when ops-lee tries to delete an object, given that **both policies are evaluated at the same time**. What is the result?",
      "options": [
        "Allowed, because an IAM policy attached to a user has higher priority than a bucket policy within the same account.",
        "Denied, because an explicit Deny on either side overrides every Allow.",
        "Allowed, because the Allow for `s3:*` covers the action named in the Deny, and wildcards rank above specific actions.",
        "Denied only when ops-lee is in a different account from the bucket, because within the same account a Deny in a bucket policy has no effect."
      ],
      "answerIndex": 1,
      "explanation": "The evaluation logic is Explicit Deny > Explicit Allow > Implicit Deny, so a Deny on either side wins and the result is denial · An identity policy does not rank above a bucket policy · A wildcard in an Allow does not beat a specific Deny · An explicit Deny applies in both same-account and cross-account cases"
    },
    {
      "q": "A company has 200 employees in one IAM group and wants each person to be able to read and write only the `home/<their IAM user name>/` prefix in the S3 bucket `company-bucket`. The team wants to **use a single policy** attached to the group, without creating a policy per person, and without any change when new employees join. How should the policy be written?",
      "options": [
        "Use the policy variable `${aws:username}` in Resource but keep `Version` at `2008-10-17`, which the team's older policies use.",
        "Create 200 customer managed policies, one per person, each naming that person's prefix, and attach each one to the matching user.",
        "Use the policy variable `${aws:username}` in Resource and set `Version` to `2012-10-17`, then attach the policy to the group.",
        "Attach a permissions boundary that names the `home/*` prefix to the group so that everyone can access only the home folder."
      ],
      "answerIndex": 2,
      "explanation": "`${aws:username}` is replaced with the user name of the requester at evaluation time, so one policy attached to the group works for everyone, and it requires Version `2012-10-17` · Version `2008-10-17` does not support policy variables · A policy per person does not scale and must change whenever people join or leave · A permissions boundary cannot be attached to a group and is only a ceiling that does not grant access to any folder"
    },
    {
      "q": "An organization uses SSO federation that passes a session tag `team` with every principal's session, and the resources of each team in the account are tagged `team` with the same value. The platform team wants **one policy** that lets each team access only the resources whose tag matches its own team, without editing the policy when a new team is added. Which condition should be written?",
      "options": [
        "Use `${aws:userid}` compared with `aws:ResourceTag/team`, because the principal's unique ID can stand in for the team name.",
        "Use the condition key `aws:RequestTag/team` compared with `aws:ResourceTag/team` so that it matches the principal's tag.",
        "Use `${aws:SourceIdentity}` compared with `aws:ResourceTag/team`, because a federated user's identity indicates the team.",
        "Use `${aws:PrincipalTag/team}` compared with `aws:ResourceTag/team` in the policy's condition."
      ],
      "answerIndex": 3,
      "explanation": "`${aws:PrincipalTag/team}` refers to the tag value of the calling principal, which enables attribute-based access control (ABAC) with a single policy · `aws:userid` is an identifier that has nothing to do with the team · `aws:RequestTag/team` is the tag sent with the request, used when creating or tagging resources, not the caller's tag · `aws:SourceIdentity` tracks the original user who assumed a role and is not a team tag value"
    },
    {
      "q": "The platform team wants developers to be able to create IAM roles for their own Lambda functions so they do not have to wait for an administrator, but it fears that a developer could create a role with excessive permissions, such as attaching AdministratorAccess, and then use it to escalate their own privileges. The team wants **proactive prevention enforced at IAM itself**, not after-the-fact detection. What should they use?",
      "options": [
        "Allow `iam:CreateRole` only when the `iam:PermissionsBoundary` condition points to the boundary the team defines, and require that boundary to be attached to the role being created.",
        "Attach an SCP at the OU level to set the maximum permissions for each developer separately, and then let developers create roles freely.",
        "Give developers AdministratorAccess and set up CloudTrail with EventBridge to send an alert when a new role exceeds its permissions.",
        "Attach a permissions boundary to the developers' IAM group to limit the maximum permissions of any new role that members create."
      ],
      "answerIndex": 0,
      "explanation": "The `iam:PermissionsBoundary` condition forces each new role to carry the defined boundary, so the effective permissions of the role cannot exceed the ceiling and developers cannot escalate their own privileges · An SCP is a ceiling at the account or OU level, not per person, and it does not force the boundary onto new roles · Administrator access with CloudTrail alerts is detection after the fact · A permissions boundary cannot be attached to a group, and a developer's ceiling is not inherited by the roles they create"
    },
    {
      "q": "IAM user `intern-01` has an identity policy that allows `iam:CreateUser` and `s3:*`, but has a permissions boundary that allows only `s3:*` and `cloudwatch:*`. The boundary contains no Deny statements, and no SCP applies. What happens when intern-01 tries to call `iam:CreateUser`?",
      "options": [
        "The user can create it, because the identity policy grants the Allow directly and the boundary has no Deny to block it.",
        "The user cannot create the IAM user, because effective permissions are the overlap between the identity policy and the permissions boundary, and the boundary does not include `iam:CreateUser`.",
        "The user can create it, because the boundary and the identity policy are combined as a union, giving all permissions from both sets.",
        "The user can create it only if an SCP with a Deny exists, because permissions boundaries have no effect on the actions of the IAM service."
      ],
      "answerIndex": 1,
      "explanation": "A permissions boundary does not grant permissions and works as a ceiling; the effective permissions are the intersection of the identity policy and the boundary, and `iam:CreateUser` is not in the boundary, so it fails · A Deny is not needed, because anything the boundary does not allow is outside the ceiling · The two are not combined as a union · A boundary applies to every action, including IAM actions, without needing an SCP"
    },
    {
      "q": "A company has shared AWS accounts across several teams. The security team wants to limit the maximum permissions of a single IAM role used for integration work with a vendor to a defined set, **without affecting other roles in the account** and without modifying the organization's SCPs, which the cloud governance team manages. Which mechanism should they choose?",
      "options": [
        "Create a new SCP and attach it to the account where the role resides, naming the role's ARN in an `aws:PrincipalArn` condition.",
        "Pass a session policy each time the role is assumed so that the permissions ceiling stays with the role permanently.",
        "Attach a permissions boundary to that role to use as a role-level permissions ceiling.",
        "Attach an inline policy that allows only the listed items to be added, and keep the role's existing managed policies in place."
      ],
      "answerIndex": 2,
      "explanation": "A permissions boundary can be attached to individual users or roles, which limits only this role without affecting others or touching SCPs · An SCP can be written with conditions, but that conflicts with the requirement not to modify SCPs and it applies at the account or OU level · A session policy must be sent on every assume and is not permanent, and a caller who omits it bypasses it · An inline Allow adds permissions and does not limit the ceiling of the existing managed policies"
    },
    {
      "q": "A developer on the web team who has limited permissions can launch EC2 instances. The developer starts to attach an instance profile that uses an Admin-level role to the developer's own instance, then SSHs in and uses the Admin permissions. The security team wants to **prevent this privilege escalation** while still allowing the developer to launch instances. What should control it?",
      "options": [
        "Add a Deny on `iam:GetRole` for the Admin-level role so that the developer cannot see the role's details in the console or CLI.",
        "Add a Deny on `sts:AssumeRole` for the Admin-level role so that the developer cannot assume the role personally.",
        "Restrict `ec2:RunInstances` so that it can be used only with the AMIs and instance types that the team defines.",
        "Restrict `iam:PassRole` so the developer can pass only the roles that are permitted, by specifying the role ARNs in Resource."
      ],
      "answerIndex": 3,
      "explanation": "Attaching a role to a service requires `iam:PassRole`, so Resource should be limited to the ARNs of the permitted roles (optionally with `iam:PassedToService`) · `iam:GetRole` only views details and does not control passing · `sts:AssumeRole` is not relevant, because EC2 is the one that assumes the role, not the developer · Limiting AMIs and instance types does not close the hole of attaching a role"
    },
    {
      "q": "A team grants `iam:PassRole` to a developer on the role `app-role`, which has a trust policy that lets `ec2.amazonaws.com` assume it. The developer wants to use the same role as the execution role for a new Lambda function, but `CreateFunction` fails with an `InvalidParameterValueException` related to the role. What must be changed so that **the role can be used with Lambda**?",
      "options": [
        "Change the role's trust policy to allow `lambda.amazonaws.com` as a service principal that can assume the role.",
        "Change the developer's `iam:PassRole` Resource to `*` so that the role can be passed to any service.",
        "Add `lambda:CreateFunction` to the developer's permissions boundary and try creating the function again.",
        "Attach the AWS managed policy `AWSLambdaBasicExecutionRole` to the role and keep the trust policy as it is for EC2."
      ],
      "answerIndex": 0,
      "explanation": "A service can use a role only if the role's trust policy allows that service principal to assume it, so `lambda.amazonaws.com` must be added · Expanding PassRole to `*` does not fix the trust policy and is overly broad · A developer's boundary has nothing to do with who can assume the role · A permissions policy defines what the role can do, not who can assume it"
    },
    {
      "q": "A company has an on-premises Active Directory that manages all of its users, and it needs Windows EC2 instances in AWS to authenticate against the existing AD as domain-joined machines, **without moving or replicating user data into AWS**. User creation and deletion remain on-premises only. The company already has a VPN connecting to its VPC, and it wants the **lowest cost possible without creating or managing a new directory in AWS**. Which option should it choose?",
      "options": [
        "AWS Managed Microsoft AD, with a forest trust to the on-premises AD so that both sides can authenticate each other.",
        "AD Connector, which acts as a proxy that forwards requests to the on-premises AD.",
        "Simple AD, which creates duplicate user accounts in AWS so that the Windows EC2 instances can join the domain.",
        "An Amazon Cognito User Pool that imports users from AD and federates with the Windows EC2 instances through SAML."
      ],
      "answerIndex": 1,
      "explanation": "AD Connector is a directory gateway that forwards requests to the on-premises AD; users stay on-premises and no data is stored in AWS · AWS Managed Microsoft AD can establish a trust, but it runs a real directory in AWS that must be created and maintained, which exceeds the requirement and costs more · Simple AD cannot connect to or trust an on-premises AD and requires duplicate users · A Cognito User Pool is for application users and is not a way to domain-join Windows EC2 instances"
    },
    {
      "q": "A company is moving workloads to AWS and needs a real Active Directory in AWS that supports MFA and can form a **trust relationship** with its on-premises AD so that users on both sides can authenticate across each other. AWS should operate the domain controllers so the company does not have to maintain the servers itself. Which service should it choose?",
      "options": [
        "AD Connector, which sets up a trust relationship with the on-premises AD and caches users in AWS.",
        "Simple AD, which is derived from Samba 4 and can establish a trust with the on-premises AD over the VPN.",
        "AWS Managed Microsoft AD, which can form a forest trust with the on-premises AD.",
        "An Amazon Cognito Identity Pool, which stores users itself and forms a trust directly with the on-premises AD."
      ],
      "answerIndex": 2,
      "explanation": "AWS Managed Microsoft AD is a real AD operated by AWS, supports MFA, and can establish trusts with on-premises AD · AD Connector is a proxy and cannot form a trust or store users in AWS · Simple AD cannot establish a trust with on-premises AD and does not support MFA · An Identity Pool exchanges tokens for credentials and is not a directory"
    },
    {
      "q": "A small startup has no on-premises AD but needs a directory compatible with Active Directory for a few Windows EC2 instances, in order to join them to a domain and centrally manage users. It does not need MFA or any trust, and **lowest cost** is the top priority. Which option should it choose?",
      "options": [
        "AWS Managed Microsoft AD in the Standard edition, because it is a real AD and is priced lower than Simple AD for a small number of users.",
        "AD Connector pointing to a Domain Controller that the team installs on another EC2 instance.",
        "IAM Identity Center using its own identity store as the directory for domain-joining the Windows EC2 instances.",
        "Simple AD, a low-cost AD-compatible directory that manages users in AWS."
      ],
      "answerIndex": 3,
      "explanation": "Simple AD (Samba 4) is inexpensive, manages users in AWS, and suits cases with no on-premises AD and no need for MFA or trusts · Managed Microsoft AD has more features but costs more, so it is not the lowest-cost option · AD Connector requires an existing target AD, and building a Domain Controller on EC2 adds work and cost · IAM Identity Center provides SSO into AWS and apps and is not a directory for domain joining · Note: AWS no longer offers Simple AD to new customers (existing customers can still use it), but older exam pools still ask about it"
    },
    {
      "q": "A company has 30 AWS accounts in AWS Organizations and already runs AWS Managed Microsoft AD to authenticate employees. The team wants employees to sign in once (SSO) to reach the Console and CLI of many accounts according to their job groups, **without creating separate IAM users in each account**, and with permissions managed from one place for all 30 accounts. Which service should it use?",
      "options": [
        "AWS IAM Identity Center, with AWS Managed Microsoft AD set as the identity source.",
        "A Cognito User Pool federated with AD, using the Hosted UI as the sign-in page for the AWS Management Console.",
        "A Cognito Identity Pool that exchanges the AD token for temporary credentials to use in each account's Console.",
        "A SAML identity provider in IAM created separately in each account, with a role for each AD group in every account."
      ],
      "answerIndex": 0,
      "explanation": "IAM Identity Center provides workforce SSO across many accounts through permission sets and can use AWS Managed Microsoft AD as its identity source, without IAM users in each account · Cognito User Pools and Identity Pools are designed for application users, not workforce SSO into the Console · A SAML IdP per account works but must be set up 30 times, so it has high operational overhead and is not the recommended centralized approach"
    },
    {
      "q": "An organization runs 40 microservices in a single account, and they all need a shared set of permissions (reading SSM Parameters and writing logs). The team edits these often and wants to **change it in one place for every role** and be able to roll back to a previous version if an edit is wrong. The team is choosing a policy type for permissions that are specific to this organization. Which should it choose?",
      "options": [
        "An inline policy embedded in each role, with the JSON kept in Git to compare versions and redeploy when needed.",
        "A customer managed policy attached to multiple roles, which can keep up to 5 versions.",
        "An AWS managed policy that AWS automatically updates to match the latest services, with the team able to add content as needed.",
        "A permissions boundary attached to every role so that the shared permissions are defined in one place and can be versioned."
      ],
      "answerIndex": 1,
      "explanation": "A customer managed policy can be reused across many principals, a change in one place applies everywhere, and it keeps up to 5 versions for rollback · An inline policy is 1:1 with its role, so 40 places must be changed, and it has no built-in versioning · An AWS managed policy cannot have its content edited · A permissions boundary is a permissions ceiling and does not grant the shared permissions that the roles need"
    },
    {
      "q": "A user in Account A must copy data from a DynamoDB table in Account A to write to an S3 bucket in Account B in a single job. The team wants the user to **keep the user's existing permissions in Account A throughout the job**. Which statement correctly explains the difference between a resource-based policy and assuming a role?",
      "options": [
        "A resource-based policy always requires a role in the destination account, so it gives up the original permissions the same way assuming a role does.",
        "Assuming a role gives the principal the union of the role's permissions and its original permissions for the entire session.",
        "A resource-based policy lets the principal keep its original permissions, whereas assuming a role gives up the original permissions in exchange for the role's permissions.",
        "A resource-based policy works only within a single account, so an assume-role is required when crossing accounts."
      ],
      "answerIndex": 2,
      "explanation": "When a principal accesses a resource through a resource-based policy, it keeps its original permissions, while assuming a role gives the principal the role's credentials and replaces its original permissions with the role's, not a union · A resource-based policy does not require a destination role and does not cause the principal to give up its permissions · Assuming a role is not a union · A resource-based policy can be used directly across accounts by naming a principal from another account, so it is not limited to a single account"
    }
  ]
};

export default topic;
