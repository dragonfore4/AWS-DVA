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
          "text": "**AWS STS (Security Token Service)** คือบริการที่ออก **temporary security credentials** (Access Key ID + Secret Access Key + **Session Token**) ให้ใช้เข้าถึง AWS resources แบบจำกัดเวลา ใช้ได้ทั้งกับ IAM user, IAM role, federated user และ user จาก identity provider ภายนอก credentials เหล่านี้ **หมดอายุเอง** ไม่ต้องหมุน (rotate) หรือเพิกถอนด้วยมือ"
        },
        {
          "type": "paragraph",
          "text": "อายุของ temporary credentials ขึ้นกับ API ที่เรียก สำหรับ **AssumeRole** ค่า default คือ **1 ชั่วโมง** ตั้งได้ตั้งแต่ **15 นาที** จนถึงค่า **Maximum session duration** ของ role ซึ่งตั้งได้สูงสุด **12 ชั่วโมง** (ถ้าเป็น role chaining คือใช้ credentials ของ role ไป assume role ต่อ จะจำกัดที่ 1 ชั่วโมง)"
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
          "desc": "ออก credentials ให้ **federated user** โดยเรียกจาก IAM user (เช่น proxy/identity broker ของบริษัท) สิทธิ์ที่ได้คือ intersection ของสิทธิ์ IAM user กับ session policy ที่ส่งไป"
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
          "body": "ถ้าให้บุคคลภายนอก (third party) assume role ใน account เรา ควรใส่ condition `sts:ExternalId` ใน trust policy เพื่อป้องกันปัญหา **confused deputy**"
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
          "body": "credentials ที่เป็น **long-term access key** (ไม่ผ่าน STS) จะไม่มี key `aws:MultiFactorAuthPresent` เลย ถ้าเขียนเป็น Deny ควรใช้ `BoolIfExists` ไม่เช่นนั้นอาจได้ผลไม่ตรงตามที่ตั้งใจ"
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
          "text": "บาง service โดยเฉพาะ **EC2** เมื่อถูกปฏิเสธจะคืน error `UnauthorizedOperation` (หรือ `AccessDenied`) พร้อม **encoded authorization message** ที่อ่านไม่ออก ข้อความนี้ถูก encode ไว้เพราะอาจมีข้อมูลที่ไม่ควรเปิดเผยให้ผู้เรียกทั่วไปเห็น"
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
          "body": "หลักพื้นฐาน **Explicit Deny > Explicit Allow > Implicit Deny** และการรวมหลายชั้น (SCP / permission boundary / identity / resource / session policy) อธิบายไว้แล้วในหัวข้อ **01 IAM** (Policy Evaluation Logic) ส่วนนี้เน้นการประเมิน **IAM policy คู่กับ resource-based policy** และกรณี **cross-account**"
        },
        {
          "type": "heading",
          "text": "IAM Policy + S3 Bucket Policy (account เดียวกัน)"
        },
        {
          "type": "paragraph",
          "text": "เมื่อ user กับ bucket อยู่ใน **account เดียวกัน** AWS จะนำ IAM policy ของ user และ bucket policy มา **รวมกัน (union)** แล้วประเมินเป็นชุดเดียว — มี Allow จากฝั่งใดฝั่งหนึ่งก็พอ ตราบใดที่ไม่มี explicit Deny ที่ใด ตัวอย่างตามแนวของคอร์ส"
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
            "Resource-based policy ใช้ได้กับ service ที่รองรับ เช่น S3, SQS, SNS, KMS, Lambda, API Gateway — ข้อดีคือ principal **ยังคงสิทธิ์เดิม** ของตัวเอง ขณะที่ AssumeRole จะ **สละสิทธิ์เดิม** ชั่วคราวไปใช้สิทธิ์ของ role",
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
          "text": "ถ้าต้องการให้ user แต่ละคนเข้าถึงได้เฉพาะ \"โฟลเดอร์ของตัวเอง\" ใน S3 (เช่น `my-bucket/home/alice/`) ไม่ควรสร้าง policy แยกทีละคน (ไม่ scale) แต่ให้ใช้ **policy variable** เช่น **`${aws:username}`** ซึ่งจะถูกแทนค่าด้วยชื่อ user ที่ส่ง request ตอนประเมิน policy"
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"ListOwnPrefix\",\n      \"Effect\": \"Allow\",\n      \"Action\": \"s3:ListBucket\",\n      \"Resource\": \"arn:aws:s3:::company-bucket\",\n      \"Condition\": {\n        \"StringLike\": { \"s3:prefix\": [\"home/${aws:username}/*\"] }\n      }\n    },\n    {\n      \"Sid\": \"ReadWriteOwnPrefix\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\", \"s3:PutObject\", \"s3:DeleteObject\"],\n      \"Resource\": \"arn:aws:s3:::company-bucket/home/${aws:username}/*\"\n    }\n  ]\n}"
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
            "Boundary **ไม่ได้ให้สิทธิ์เอง** — effective permissions = **intersection** ของ identity-based policy กับ permission boundary",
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
          "text": "หลาย service ต้องการ IAM role เพื่อทำงานแทนเรา เช่น EC2 instance profile, Lambda execution role, ECS task role, CodePipeline service role เมื่อ user กำหนด role ให้ service ตอนสร้าง/แก้ไข resource เรียกว่าการ **pass role** — user คนนั้นต้องมีสิทธิ์ **`iam:PassRole`** บน role นั้น"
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
          "text": "**ไม่ได้** — role จะถูก pass ให้ service ได้ก็ต่อเมื่อ **trust policy** ของ role อนุญาตให้ service principal นั้น assume เช่น role ที่ trust `ec2.amazonaws.com` ใช้กับ Lambda ไม่ได้ ถ้าต้องการให้ Lambda ใช้ต้อง trust `lambda.amazonaws.com`"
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
      "id": "iam-best-practices",
      "no": "11",
      "title": "IAM Security Best Practices",
      "blocks": [
        {
          "type": "paragraph",
          "text": "รวมหลักการที่ AWS แนะนำและมักเป็นคำตอบถูกในข้อสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "ให้ **คน** ใช้ **federation + temporary credentials** และให้ **workload** ใช้ **IAM role** (ไม่ฝัง access key ในโค้ด/instance)",
            "เปิด **MFA** (โดยเฉพาะ **root user**) และ **หลีกเลี่ยงการใช้ root** ในงานประจำวัน",
            "ใช้ **least privilege**: เริ่มจาก AWS managed policy แล้วปรับให้แคบลง และห้ามให้ `\"*\"` กับ service โดยไม่จำเป็น",
            "ใช้ **IAM Access Analyzer** สร้าง policy จาก access activity และตรวจ public/cross-account access",
            "**ตรวจและลบ** user, role, permission, credential ที่ไม่ได้ใช้เป็นประจำ",
            "ใช้ **condition** ใน policy เพื่อจำกัดเพิ่ม และตรวจ **denied calls ใน CloudTrail**",
            "**หนึ่ง role ต่อหนึ่ง application/Lambda** ไม่ใช้ role ร่วมกัน"
          ]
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
          "body": "บังคับใช้ MFA กับ API → `GetSessionToken` + condition `aws:MultiFactorAuthPresent`. อยากรู้ว่า CLI ใช้ identity ไหน → `GetCallerIdentity`. ได้ encoded error จาก EC2 → `DecodeAuthorizationMessage` (ต้องมีสิทธิ์ `sts:DecodeAuthorizationMessage`)"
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
          "body": "อยากให้ทุก user เข้าถึงโฟลเดอร์ของตัวเองด้วย policy เดียว → `${aws:username}`. ให้ service ใช้ role → ผู้ตั้งค่าต้องมี `iam:PassRole` และ trust policy ของ role ต้อง trust service นั้น"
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
  ]
};

export default topic;
