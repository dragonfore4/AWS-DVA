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
      "id": "exam-tips",
      "no": "11",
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
      "q": "นักพัฒนาของทีม data ใน Account A (บัญชี analytics) ต้องย้ายไฟล์ไปยัง S3 bucket ใน Account B (บัญชี production) เป็นช่วงสั้น ๆ ระหว่างการ migrate ทีม production ไม่อนุญาตให้สร้าง IAM user ใหม่ใน Account B และต้องการให้ credentials ที่ใช้ **หมดอายุเอง** เมื่อจบงาน นักพัฒนาล็อกอินด้วย IAM user ใน Account A อยู่แล้ว ควรทำอย่างไร?",
      "options": [
        "สร้าง role ใน Account B ที่มี trust policy ให้ principal จาก Account A แล้วให้นักพัฒนาเรียก `sts:AssumeRole`",
        "เรียก `sts:GetSessionToken` ใน Account A เพื่อขอ credentials ชั่วคราวแล้วนำไปใช้กับ bucket ใน Account B",
        "เรียก `sts:GetFederationToken` จาก IAM user ใน Account A โดยแนบ session policy ที่ระบุ bucket ของ Account B",
        "สร้าง IAM user ใน Account B ที่มีสิทธิ์เฉพาะ bucket แล้วตั้ง access key ให้หมุนอัตโนมัติด้วย Lambda ทุก 24 ชั่วโมง"
      ],
      "answerIndex": 0,
      "explanation": "Role ใน Account B พร้อม trust policy ให้ Account A แล้ว AssumeRole ได้ temporary credentials ที่หมดอายุเองและไม่ต้องสร้าง user · GetSessionToken ออก credentials ของ IAM user เดิมในบัญชีเดิม ได้สิทธิ์ของ Account A ไม่ใช่ Account B · GetFederationToken ให้สิทธิ์ไม่เกินของ IAM user ผู้เรียกจึงไม่ได้สิทธิ์ข้าม account เอง · IAM user ใน Account B ขัดข้อกำหนดและยังมี key ที่ต้องดูแล"
    },
    {
      "q": "บริษัทวิเคราะห์ log แห่งหนึ่งต้องการ assume role ใน AWS account ของเราเพื่ออ่าน CloudWatch Logs ให้ลูกค้าหลายราย โดยบริษัทนี้เป็นผู้ให้บริการ third party ที่ใช้ AWS account เดียวกัน assume role ในบัญชีของลูกค้าทุกราย ทีม security กังวลปัญหา **confused deputy** ว่าลูกค้าคนหนึ่งอาจหลอกให้บริษัทนี้เข้าถึง role ของลูกค้าอีกคน ควรกำหนดอะไรใน trust policy ของ role?",
      "options": [
        "เพิ่ม condition `aws:MultiFactorAuthPresent` เป็น true เพื่อให้ผู้ที่ assume role ต้องยืนยันตัวตนด้วย MFA ก่อน",
        "เพิ่ม condition `sts:ExternalId` ที่เป็นค่าเฉพาะของลูกค้าแต่ละรายซึ่ง third party ต้องส่งมาตอน AssumeRole",
        "เพิ่ม condition `aws:SourceIp` ให้ตรงกับช่วง IP ของ third party เพื่อจำกัดว่าเรียก AssumeRole จากที่ใดได้บ้าง",
        "กำหนด permissions boundary ให้ role เพื่อจำกัดสิทธิ์สูงสุดที่ third party ได้รับหลังจาก assume สำเร็จ"
      ],
      "answerIndex": 1,
      "explanation": "`sts:ExternalId` ทำให้ third party ต้องส่งค่า secret ที่ผูกกับลูกค้าแต่ละราย ป้องกัน confused deputy ได้ตรงจุด · MFA เป็นการยืนยันตัวผู้ใช้ ไม่แยกว่า request เป็นของลูกค้ารายใด และ third party ที่เป็น account/service มักไม่มี MFA · `aws:SourceIp` อ้างอิง IP ของ third party ซึ่งเป็นตัวเดียวกันของทุกลูกค้า จึงไม่แยกลูกค้า · permissions boundary จำกัดสิทธิ์หลัง assume แต่ไม่ได้ป้องกันการถูกหลอกให้ assume"
    },
    {
      "q": "แอปมือถือของ startup ให้ผู้ใช้ล็อกอินด้วย Google แล้วอัปโหลดรูปไป S3 โดยตรงจากเครื่อง ทีมกำลังออกแบบให้แอปเรียก STS ตรงด้วย `AssumeRoleWithWebIdentity` โดยส่ง Google ID token ไปแลกเป็น credentials แต่ผู้ตรวจสอบสถาปัตยกรรมแจ้งว่าไม่ตรงกับ **แนวทางที่ AWS แนะนำ** สำหรับแอปฝั่ง client ทีมควรเปลี่ยนไปใช้อะไร?",
      "options": [
        "เรียก `AssumeRoleWithSAML` จากแอป โดยตั้ง Google เป็น SAML identity provider ใน IAM",
        "เรียก `GetFederationToken` จากแอป โดยใช้ access key ของ IAM user ที่ฝังไว้ในแอปเพื่อออก credentials ให้ผู้ใช้",
        "Cognito Identity Pool ที่รับ Google token แล้วแลกเป็น temporary credentials ตาม IAM role ที่กำหนด",
        "ให้ API Gateway พร้อม IAM authorization รับไฟล์จากแอปแล้ว proxy ไปยัง S3 ด้วย service role ของ API"
      ],
      "answerIndex": 2,
      "explanation": "AWS แนะนำ Cognito Identity Pool สำหรับ mobile/web app เพราะจัดการแลก token จาก Google เป็น temporary credentials โดยแอปไม่ต้องเรียก STS เอง · AssumeRoleWithSAML ใช้กับ IdP ที่เป็น SAML 2.0 ไม่ใช่ Google OIDC · GetFederationToken ต้องมี IAM user key ฝังในแอป ซึ่งขัดหลักความปลอดภัย · API Gateway proxy ทำได้แต่ไม่ได้ให้ credentials แก่ client และเพิ่มค่าใช้จ่ายส่งไฟล์ผ่าน API ซึ่งไม่ตรงกับโจทย์ที่อัปโหลดตรง"
    },
    {
      "q": "บริษัทต้องการให้การ terminate EC2 instance ทำได้เฉพาะเมื่อ IAM user ยืนยันตัวตนด้วย MFA แล้วเท่านั้น ผู้ใช้ทำงานผ่าน AWS CLI โดยใช้ access key ของตนเอง และ policy ที่แนบกับ group ใช้ condition ตรวจ MFA อยู่แล้ว ทีมต้องการ **ให้ผู้ใช้ได้ credentials ที่มีข้อมูล MFA** เพื่อให้ policy นี้ผ่านได้จาก CLI ควรทำอย่างไร?",
      "options": [
        "ให้ผู้ใช้เรียก `sts get-caller-identity` พร้อม token code ของ MFA แล้วนำผลที่ได้ไปตั้งเป็น credentials ของ CLI",
        "ให้ผู้ใช้เรียก `sts decode-authorization-message` แล้วนำ message ที่ถอดรหัสไปแนบกับทุก request ที่ terminate instance",
        "ให้ผู้ใช้เรียก `iam enable-mfa-device` ทุกครั้งก่อนสั่ง terminate เพื่อให้ access key เดิมถูกอัปเกรดเป็น MFA-authenticated",
        "ให้ผู้ใช้เรียก `sts get-session-token` พร้อม serial number และ token code แล้วใช้ credentials ที่ได้เรียก API ต่อ"
      ],
      "answerIndex": 3,
      "explanation": "`GetSessionToken` รับ `--serial-number` และ `--token-code` แล้วออก temporary credentials ที่มี `aws:MultiFactorAuthPresent` เป็น true จึงใช้กับ policy ที่ตรวจ MFA ได้ · `get-caller-identity` ไม่รับ MFA และไม่ออก credentials · `decode-authorization-message` เพียงถอดรหัสข้อความ error ไม่เกี่ยวกับการยืนยัน MFA · `enable-mfa-device` ใช้ผูกอุปกรณ์ MFA กับ user ไม่ได้เปลี่ยน access key ที่มีอยู่เป็น session ที่ผ่าน MFA"
    },
    {
      "q": "ทีม security เขียน policy แบบ Deny ที่บล็อก `ec2:TerminateInstances` เมื่อ **ไม่มี MFA** โดยใช้ condition `\"Bool\": {\"aws:MultiFactorAuthPresent\": \"false\"}` ผลทดสอบพบว่า developer ที่เรียก CLI ด้วย long-term access key ของ IAM user โดยตรง (ไม่ผ่าน `get-session-token`) ยัง terminate instance ได้ ทั้งที่ควรถูกบล็อก ควรแก้ condition อย่างไร?",
      "options": [
        "เปลี่ยนเป็น `BoolIfExists` กับ `aws:MultiFactorAuthPresent` เป็น `false` เพื่อให้ครอบคลุม request ที่ไม่มี key นี้",
        "เปลี่ยนเป็น `Null` กับ `aws:MultiFactorAuthPresent` เป็น `false` เพื่อให้ตรวจเฉพาะ request ที่มี key นี้อยู่",
        "คง `Bool` เดิม แต่เปลี่ยนค่าเป็น `true` ใน Deny statement เพื่อให้บล็อกเฉพาะ request ที่ผ่าน MFA แล้ว",
        "เปลี่ยน effect เป็น Allow และเพิ่ม condition `Bool` กับ `aws:MultiFactorAuthPresent` เป็น `true` แทน statement เดิม"
      ],
      "answerIndex": 0,
      "explanation": "long-term access key ไม่มี context key `aws:MultiFactorAuthPresent` เลย `Bool` ปกติจึงไม่ match และ Deny ไม่ทำงาน `BoolIfExists` จะถือว่า match เมื่อ key ไม่มีอยู่ ทำให้บล็อกได้ครบ · `Null: false` หมายถึงต้องมี key อยู่ ซึ่งยิ่งทำให้ key ที่หายไปหลุดออกจากเงื่อนไข · `Bool` เป็น `true` ใน Deny จะบล็อกผู้ที่ใช้ MFA แล้วแต่ไม่บล็อก request ที่ไม่มี key · เปลี่ยนเป็น Allow ทำให้ไม่มีกลไกบล็อก request ที่ไม่ผ่านเงื่อนไข เพราะ policy อื่นยังอาจ Allow ได้"
    },
    {
      "q": "developer ใหม่ของทีม infra รัน `aws ec2 run-instances` ใน account ที่มี SCP และ permissions boundary หลายชั้น แล้วได้ error `UnauthorizedOperation` พร้อมข้อความยาวที่ถูก encode ไว้อ่านไม่ออก ทีมต้องการรู้ว่า **policy หรือเงื่อนไขใดที่ทำให้ request ถูก deny** โดยใช้ข้อความ error นี้เองเป็นข้อมูลเริ่มต้น ควรทำอย่างไร?",
      "options": [
        "รัน `iam simulate-principal-policy` กับ ARN ของ developer เพื่อให้ IAM ถอดรหัสข้อความที่ encode ไว้แล้วแสดง policy ที่ deny",
        "รัน `sts decode-authorization-message` กับข้อความนั้น โดยผู้เรียกต้องมีสิทธิ์ `sts:DecodeAuthorizationMessage`",
        "รัน `sts get-caller-identity` ซึ่งจะแสดงรายละเอียดของ policy ที่ทำให้ request ถูกปฏิเสธพร้อม decoded message",
        "เปิด CloudTrail event ของ `RunInstances` ซึ่งเก็บข้อความ error ที่ถอดรหัสแล้วไว้ให้ในช่อง `errorMessage`"
      ],
      "answerIndex": 1,
      "explanation": "`DecodeAuthorizationMessage` ถอดรหัส encoded message เพื่อดู action, resource และ policy ที่เกี่ยวข้อง และต้องมีสิทธิ์ `sts:DecodeAuthorizationMessage` · `simulate-principal-policy` จำลองผลจาก policy แต่ไม่ถอดรหัสข้อความที่ได้ และต้องมีสิทธิ์ IAM เพิ่ม · `get-caller-identity` บอกเพียงว่าเราเป็นใคร · CloudTrail บันทึก error แต่ไม่ได้ถอดรหัสข้อความ encoded ให้"
    },
    {
      "q": "ทีมหนึ่งใช้ AWS CLI หลาย named profile สลับ account บ่อย หลังรันคำสั่งลบ resource เสร็จ ทีมสงสัยว่าคำสั่งล่าสุดถูกรันด้วย identity ใด จึงต้องการตรวจให้เร็วที่สุด โดยบางโปรไฟล์เป็น IAM role จาก SSO ที่ **ไม่มีสิทธิ์ IAM ใด ๆ เลย** เพื่อไม่ต้องขอสิทธิ์เพิ่ม ควรใช้คำสั่งใด?",
      "options": [
        "`aws iam get-user` ซึ่งแสดงชื่อ user ที่ CLI กำลังใช้อยู่ในปัจจุบันของ profile นั้น",
        "`aws iam list-roles` โดยดู role ที่ถูก assume ล่าสุดในรายการเพื่อระบุ identity ที่ใช้",
        "`aws sts get-caller-identity` ซึ่งไม่ต้องมี permission ใดและแสดง Account, UserId และ ARN",
        "`aws sts get-session-token` เพื่อแสดง Account และ ARN ของผู้เรียกพร้อมกับ credentials ใหม่"
      ],
      "answerIndex": 2,
      "explanation": "`sts get-caller-identity` ใช้ได้โดยไม่ต้องมีสิทธิ์ใด จึงตรวจได้ทั้ง user และ role · `iam get-user` ต้องมีสิทธิ์ `iam:GetUser` และใช้กับ role ไม่ได้ · `iam list-roles` แสดง role ทั้ง account ต้องมีสิทธิ์ และไม่ได้บอกว่าคำสั่งล่าสุดใช้ identity ใด · `sts get-session-token` ออก credentials ใหม่และไม่ใช่เครื่องมือตรวจ identity รวมทั้งใช้กับ role session ไม่ได้"
    },
    {
      "q": "user `dev-anna` ใน Account A ต้องอ่าน S3 bucket ใน Account B โดยไม่ assume role bucket policy ของ Account B ระบุ `Allow s3:GetObject` ให้ ARN ของ dev-anna ไว้แล้ว แต่ใน Account A ไม่มี identity-based policy ใดให้สิทธิ์ S3 กับ user นี้เลย ไม่มี Deny หรือ SCP ใด ๆ ผลของ request `GetObject` คืออะไร?",
      "options": [
        "สำเร็จ เพราะ bucket policy ระบุ ARN ของ user เจาะจงไว้แล้ว จึงไม่ต้องมี policy ฝั่ง Account A เหมือนกรณี account เดียว",
        "สำเร็จ เพราะ resource-based policy ถูกประเมินก่อนและชนะ identity-based policy ในกรณีข้าม account",
        "ถูกปฏิเสธ เพราะ bucket policy ไม่รองรับ principal จาก account อื่นเว้นแต่จะระบุเป็น `*` พร้อม condition `aws:PrincipalOrgID`",
        "ถูกปฏิเสธ เพราะ cross-account ต้องมี Allow ทั้ง identity policy ใน Account A และ resource policy ใน Account B"
      ],
      "answerIndex": 3,
      "explanation": "การเข้าถึงข้าม account ต้องมี Allow ครบทั้งสองฝั่ง ถ้าฝั่งใดไม่มีผลคือ implicit deny · การให้ resource policy ฝั่งเดียวพอเฉพาะกรณี account เดียวกัน · ลำดับการประเมินไม่มีผลกับผลลัพธ์ · bucket policy ระบุ principal จาก account อื่นเป็น ARN ได้โดยตรง ปัญหาคือขาด Allow ฝั่ง A"
    },
    {
      "q": "ใน account เดียวกัน IAM user `report-bot` มี identity policy ที่ไม่มี statement เกี่ยวกับ S3 bucket `audit-logs` เลย แต่ bucket policy ของ `audit-logs` มี `Allow s3:GetObject` ให้ ARN ของ user นี้ และไม่มี explicit Deny, SCP หรือ permissions boundary ใด ๆ เมื่อ `report-bot` เรียก GetObject บน bucket นั้นผลจะเป็นอย่างไร?",
      "options": [
        "Allow เพราะ identity policy กับ resource policy ใน account เดียวกันถูกรวมแบบ union และมี Allow จากฝั่งหนึ่งก็พอ",
        "Deny เพราะ identity policy ของ user ต้องมี Allow เสมอ แม้ resource policy จะอนุญาตแล้ว",
        "Deny เพราะ implicit deny จาก identity policy ชนะ Allow ที่มาจาก resource policy",
        "Allow แต่เฉพาะเมื่อ user ถูกใส่ใน group ที่แนบ policy ใด ๆ ของ S3 เพราะต้องมีการ evaluate identity policy ก่อน"
      ],
      "answerIndex": 0,
      "explanation": "ใน account เดียวกัน AWS รวมสิทธิ์จากทั้งสองฝั่งแบบ union มี Allow จากฝั่งใดฝั่งหนึ่งและไม่มี explicit Deny ก็ Allow · การบังคับ Allow ทั้งสองฝั่งใช้กับ cross-account เท่านั้น · implicit deny ไม่ชนะ Allow ที่มี · การสมาชิก group ที่แนบ S3 policy ใด ๆ ไม่ใช่เงื่อนไขของ same-account access"
    },
    {
      "q": "ใน account เดียวกัน IAM policy ที่แนบกับ user `ops-lee` อนุญาต `s3:*` บน bucket `shared-data` แต่ bucket policy ของ bucket เดียวกันมี statement `Deny` สำหรับ ARN ของ ops-lee ต่อ action `s3:DeleteObject` ทีมต้องการทราบผลเมื่อ ops-lee พยายามลบ object ในกรณีที่ **ทั้งสอง policy ถูกประเมินพร้อมกัน** ผลจะเป็นอย่างไร?",
      "options": [
        "ลบได้ เพราะ IAM policy ที่ผูกกับ user มีลำดับความสำคัญสูงกว่า bucket policy ใน account เดียวกัน",
        "ถูกปฏิเสธ เพราะ explicit Deny ในฝั่งใดก็ชนะ Allow ทุกอย่าง",
        "ลบได้ เพราะ Allow `s3:*` ครอบคลุม action ที่ระบุใน Deny และ wildcard มีลำดับสูงกว่า action เฉพาะเจาะจง",
        "ถูกปฏิเสธเฉพาะเมื่อ ops-lee อยู่คนละ account กับ bucket เท่านั้น เพราะใน account เดียวกัน Deny ของ bucket policy ไม่มีผล"
      ],
      "answerIndex": 1,
      "explanation": "หลัก Explicit Deny > Explicit Allow > Implicit Deny ทำให้ Deny ฝั่งใดก็ตามชนะ ผลจึงเป็นการปฏิเสธ · identity policy ไม่ได้มีลำดับเหนือ bucket policy · wildcard ใน Allow ไม่ทำให้ชนะ Deny เฉพาะเจาะจง · explicit Deny มีผลทั้ง same-account และ cross-account"
    },
    {
      "q": "ทีมมีพนักงาน 200 คนอยู่ใน IAM group เดียวและต้องการให้ทุกคนอ่านเขียนได้เฉพาะ prefix `home/<ชื่อ user ของตน>/` ใน S3 bucket `company-bucket` ทีมต้องการ **ใช้ policy เพียงชุดเดียว** แนบกับ group ไม่ต้องสร้าง policy รายคน และไม่ต้องแก้เมื่อมีพนักงานใหม่ ควรเขียน policy อย่างไร?",
      "options": [
        "ใช้ policy variable `${aws:username}` ใน Resource โดยคง `Version` เป็น `2008-10-17` ที่ใช้ใน policy เก่าของทีม",
        "สร้าง customer managed policy ต่อคน 200 ตัว โดยแต่ละตัวระบุ prefix ของ user นั้น แล้วแนบกับแต่ละ user",
        "ใช้ policy variable `${aws:username}` ใน Resource และตั้ง `Version` เป็น `2012-10-17` แล้วแนบกับ group",
        "แนบ permissions boundary ที่ระบุ prefix `home/*` กับ group เพื่อให้ทุกคนเข้าถึงได้เฉพาะโฟลเดอร์ home"
      ],
      "answerIndex": 2,
      "explanation": "`${aws:username}` ถูกแทนค่าด้วยชื่อ user ที่ส่ง request ตอน evaluate จึงใช้ policy เดียวกับทั้ง group ได้ และต้องใช้ Version `2012-10-17` · Version `2008-10-17` ไม่รองรับ policy variable · policy ต่อคนไม่ scale และต้องแก้เมื่อมีคนเข้า-ออก · permissions boundary แนบกับ group ไม่ได้ และเป็นเพียงเพดาน ไม่ได้ให้สิทธิ์เข้าถึงโฟลเดอร์ใด"
    },
    {
      "q": "องค์กรใช้ SSO federation ที่ส่ง session tag `team` มากับ principal ทุก session และ resource ของแต่ละทีมใน account ถูกติด tag `team` ด้วยค่าเดียวกัน ทีมแพลตฟอร์มต้องการ **policy ชุดเดียว** ที่ให้แต่ละทีมเข้าถึงเฉพาะ resource ที่มี tag ตรงกับทีมของตนโดยไม่แก้ policy เมื่อเพิ่มทีมใหม่ ควรเขียนเงื่อนไขอย่างไร?",
      "options": [
        "ใช้ `${aws:userid}` เทียบกับ `aws:ResourceTag/team` เพราะ unique ID ของ principal ใช้แทนชื่อทีมได้",
        "ใช้ condition key `aws:RequestTag/team` เทียบกับ `aws:ResourceTag/team` เพื่อให้ตรงกับ tag ของ principal",
        "ใช้ `${aws:SourceIdentity}` เทียบกับ `aws:ResourceTag/team` เพราะ identity ของ federated user บอกทีมได้",
        "ใช้ `${aws:PrincipalTag/team}` เทียบกับ `aws:ResourceTag/team` ในเงื่อนไขของ policy"
      ],
      "answerIndex": 3,
      "explanation": "`${aws:PrincipalTag/team}` อ้างถึงค่า tag ของ principal ที่เรียก ใช้ทำ attribute-based access control (ABAC) ด้วย policy เดียวได้ · `aws:userid` เป็นรหัสประจำตัวไม่เกี่ยวกับทีม · `aws:RequestTag/team` คือ tag ที่ส่งมากับ request สร้าง/ติด tag ไม่ใช่ tag ของผู้เรียก · `aws:SourceIdentity` ใช้ติดตามผู้ใช้ต้นทางที่ assume role ไม่ใช่ค่า tag ทีม"
    },
    {
      "q": "ทีมแพลตฟอร์มต้องการให้ developer สร้าง IAM role สำหรับ Lambda ของตนเองได้ เพื่อไม่ต้องรอ admin แต่กลัวว่า developer จะสร้าง role ที่มีสิทธิ์เกินขอบเขต เช่น แนบ AdministratorAccess แล้วนำไปยกระดับสิทธิ์ตัวเอง ทีมต้องการ **ป้องกันเชิงรุกที่ตัว IAM** ไม่ใช่ตรวจย้อนหลัง ควรใช้อะไร?",
      "options": [
        "อนุญาต `iam:CreateRole` เฉพาะเมื่อมี condition `iam:PermissionsBoundary` ชี้ไปยัง boundary ที่ทีมกำหนดและแนบ boundary นั้นกับ role ที่สร้าง",
        "แนบ SCP ที่ระดับ OU เพื่อกำหนดสิทธิ์สูงสุดของ developer แต่ละคนแยกกัน แล้วให้ developer สร้าง role ได้อย่างอิสระ",
        "ให้ developer ใช้ AdministratorAccess แล้วตั้ง CloudTrail กับ EventBridge เพื่อแจ้งเตือนเมื่อมี role ใหม่ที่เกินสิทธิ์",
        "แนบ permissions boundary กับ IAM group ของ developer เพื่อจำกัดสิทธิ์สูงสุดของ role ใหม่ที่สมาชิกสร้าง"
      ],
      "answerIndex": 0,
      "explanation": "บังคับด้วย condition `iam:PermissionsBoundary` ให้ role ที่สร้างต้องแนบ boundary ที่กำหนด ทำให้สิทธิ์จริงของ role ไม่เกินเพดาน และ developer ยกระดับตัวเองไม่ได้ · SCP เป็นเพดานระดับ account/OU ไม่ใช่รายคนและไม่บังคับ role ที่สร้างใหม่ · Admin + CloudTrail เป็นการตรวจหลังเกิดเหตุ · permissions boundary แนบกับ group ไม่ได้ และเพดานของ developer ไม่ได้ถ่ายทอดไปยัง role ที่เขาสร้าง"
    },
    {
      "q": "IAM user `intern-01` มี identity policy อนุญาต `iam:CreateUser` และ `s3:*` แต่ถูกตั้ง permissions boundary ที่อนุญาตเฉพาะ `s3:*` และ `cloudwatch:*` โดยไม่มี Deny ใด ๆ ใน boundary และไม่มี SCP เกี่ยวข้อง เมื่อ intern-01 พยายามเรียก `iam:CreateUser` ผลจะเป็นอย่างไร?",
      "options": [
        "สร้างได้ เพราะ identity policy ให้ Allow โดยตรงและ boundary ไม่ได้ระบุ Deny ไว้ จึงไม่ขัดขวาง",
        "สร้างไม่ได้ เพราะสิทธิ์จริงคือส่วนที่ซ้อนทับกันของ identity policy กับ permissions boundary และ boundary ไม่มี `iam:CreateUser`",
        "สร้างได้ เพราะ boundary ถูกรวมกับ identity policy แบบ union ได้สิทธิ์ทั้งหมดจากสองชุด",
        "สร้างไม่ได้เฉพาะเมื่อมี SCP ที่ Deny เท่านั้น เพราะ permissions boundary ไม่มีผลกับ action ของบริการ IAM"
      ],
      "answerIndex": 1,
      "explanation": "Permissions boundary ไม่ได้ให้สิทธิ์ แต่เป็นเพดาน สิทธิ์จริงคือ intersection ของ identity policy กับ boundary `iam:CreateUser` ไม่อยู่ใน boundary จึงไม่ผ่าน · ไม่จำเป็นต้องมี Deny เพราะสิ่งที่ boundary ไม่ Allow ถือว่าเกินเพดาน · ไม่ใช่ union · boundary มีผลกับทุก action รวมถึง IAM โดยไม่ต้องพึ่ง SCP"
    },
    {
      "q": "บริษัทมี AWS account ร่วมกันหลายทีม ทีม security ต้องการจำกัดสิทธิ์สูงสุดของ IAM role เพียงตัวเดียวที่ใช้ทำงาน integration กับ vendor ให้ไม่เกินชุดสิทธิ์ที่กำหนด โดย **ไม่กระทบ role อื่นใน account** และห้ามแก้ SCP ขององค์กรซึ่งอยู่ในความดูแลของทีม cloud governance ควรเลือกกลไกใด?",
      "options": [
        "สร้าง SCP ใหม่แล้วผูกกับ account ที่ role นั้นอยู่ โดยระบุ ARN ของ role ใน condition `aws:PrincipalArn`",
        "ส่ง session policy ตอน AssumeRole ทุกครั้งเพื่อให้เพดานสิทธิ์ติดไปกับ role เป็นการถาวร",
        "แนบ permissions boundary ให้ role นั้นเพื่อใช้เป็นเพดานสิทธิ์ระดับ role",
        "แนบ inline policy แบบ Allow เฉพาะรายการที่อนุญาตเพิ่มเข้าไป แล้วคง managed policy เดิมของ role ไว้"
      ],
      "answerIndex": 2,
      "explanation": "Permissions boundary ผูกกับ user/role รายตัวได้ จึงจำกัดเฉพาะ role นี้โดยไม่กระทบตัวอื่นและไม่ต้องแตะ SCP · SCP ทำได้ในเชิง condition แต่ขัดข้อกำหนดห้ามแก้ SCP และเป็นเพดานระดับ account/OU · session policy ต้องส่งทุกครั้งที่ assume ไม่ผูกถาวร ผู้เรียกที่ละเว้นก็ข้ามได้ · inline policy แบบ Allow เพิ่มสิทธิ์ ไม่ได้จำกัดเพดานของ managed policy เดิม"
    },
    {
      "q": "developer ที่มีสิทธิ์จำกัดของทีมเว็บสามารถ launch EC2 instance ได้ และเริ่มผูก instance profile ที่ใช้ role ระดับ Admin เข้ากับ instance ของตนเอง แล้ว SSH เข้าไปใช้สิทธิ์ Admin ทีม security ต้องการ **กันการยกระดับสิทธิ์แบบนี้** โดยยังให้ developer launch instance ได้ ควรควบคุมด้วยอะไร?",
      "options": [
        "เพิ่ม Deny `iam:GetRole` กับ role ระดับ Admin เพื่อไม่ให้ developer เห็นรายละเอียดของ role ผ่าน console หรือ CLI",
        "เพิ่ม Deny `sts:AssumeRole` กับ role ระดับ Admin เพื่อไม่ให้ developer สวมบท role นั้นด้วยตัวเอง",
        "จำกัด `ec2:RunInstances` ให้ใช้ได้เฉพาะ AMI และ instance type ที่ทีมกำหนดเท่านั้น",
        "จำกัด `iam:PassRole` ให้ developer ส่งต่อได้เฉพาะ role ที่ได้รับอนุญาต โดยระบุ ARN ของ role ใน Resource"
      ],
      "answerIndex": 3,
      "explanation": "การผูก role กับ service ต้องใช้ `iam:PassRole` จึงจำกัด Resource ให้เป็น ARN ของ role ที่อนุญาต (พร้อม `iam:PassedToService` ได้) · `iam:GetRole` แค่ดูรายละเอียด ไม่ได้ควบคุมการ pass · `sts:AssumeRole` ไม่เกี่ยวเพราะ EC2 เป็นผู้ assume role ไม่ใช่ developer · จำกัด AMI/instance type ไม่แก้ช่องโหว่การผูก role"
    },
    {
      "q": "ทีมให้สิทธิ์ `iam:PassRole` แก่ developer บน role `app-role` ซึ่งมี trust policy ให้ `ec2.amazonaws.com` เป็นผู้ assume แล้ว developer ต้องการนำ role เดียวกันไปเป็น execution role ของ Lambda function ใหม่ แต่ `CreateFunction` ล้มเหลวด้วย `InvalidParameterValueException` เกี่ยวกับ role ต้องแก้ที่จุดใดจึงจะ **ใช้ role นี้กับ Lambda ได้**?",
      "options": [
        "แก้ trust policy ของ role ให้อนุญาต `lambda.amazonaws.com` เป็น service principal ที่ assume ได้",
        "เปลี่ยน `iam:PassRole` ของ developer เป็น Resource `*` เพื่อให้ส่ง role ให้ service ใดก็ได้",
        "เพิ่ม `lambda:CreateFunction` ใน permissions boundary ของ developer แล้วลองสร้าง function อีกครั้ง",
        "แนบ managed policy `AWSLambdaBasicExecutionRole` ให้ role แล้วคง trust policy เดิมไว้ให้ EC2"
      ],
      "answerIndex": 0,
      "explanation": "service จะนำ role ไปใช้ได้ต่อเมื่อ trust policy ของ role อนุญาต service principal นั้น assume ได้ จึงต้องเพิ่ม `lambda.amazonaws.com` · ขยาย PassRole เป็น `*` ไม่แก้ trust และเปิดกว้างเกินไป · boundary ของ developer ไม่เกี่ยวกับว่าใคร assume role ได้ · permissions policy กำหนดสิ่งที่ role ทำได้ ไม่ใช่ใครมา assume ได้"
    },
    {
      "q": "บริษัทมี Active Directory บน on-premises ที่จัดการ user ทั้งหมด และต้องการให้ EC2 Windows บน AWS authenticate ผ่าน AD เดิมแบบ domain-joined โดย **ไม่ย้ายหรือ replicate ข้อมูล user ขึ้น AWS** การสร้าง/ลบ user ยังทำที่ on-premises เท่านั้น และบริษัทมี VPN เชื่อมต่อกับ VPC อยู่แล้ว และต้องการให้ **ค่าใช้จ่ายต่ำที่สุดโดยไม่ต้องสร้างหรือดูแล directory ใหม่บน AWS** ควรเลือกอะไร?",
      "options": [
        "AWS Managed Microsoft AD ที่ตั้ง forest trust กับ on-premises AD เพื่อให้ทั้งสองฝั่ง authenticate กันได้",
        "AD Connector ที่ทำหน้าที่เป็น proxy ส่ง request ไปยัง on-premises AD",
        "Simple AD ที่สร้าง user ชุดเดียวกันซ้ำบน AWS เพื่อให้ EC2 Windows join domain ได้",
        "Amazon Cognito User Pool ที่ import user จาก AD เข้ามาแล้ว federate ผ่าน SAML กับ EC2 Windows"
      ],
      "answerIndex": 1,
      "explanation": "AD Connector เป็น directory gateway ส่ง request ไปยัง on-premises AD user ยังอยู่ที่ on-prem และไม่เก็บข้อมูลบน AWS · AWS Managed Microsoft AD ทำ trust ได้แต่มี directory จริงบน AWS ซึ่งเกินข้อกำหนด ต้องสร้างและดูแล directory ใหม่ และค่าใช้จ่ายสูงกว่า · Simple AD เชื่อมหรือ trust กับ on-premises AD ไม่ได้ ต้องสร้าง user ซ้ำ · Cognito User Pool สำหรับ user ของแอป ไม่ใช่ domain join ของ EC2 Windows"
    },
    {
      "q": "บริษัทกำลังย้าย workload ขึ้น AWS และต้องการ Active Directory จริงบน AWS ที่รองรับ MFA และสามารถทำ **trust relationship** กับ on-premises AD เพื่อให้ผู้ใช้ทั้งสองฝั่ง authenticate ข้ามกันได้ โดย AWS ดูแล domain controller ให้ ไม่ต้องดูแลเซิร์ฟเวอร์เอง ควรเลือกบริการใด?",
      "options": [
        "AD Connector ซึ่งตั้ง trust relationship กับ on-premises AD และเก็บ cache ของ user ไว้บน AWS",
        "Simple AD ที่พัฒนาจาก Samba 4 และสร้าง trust กับ on-premises AD ได้ผ่าน VPN",
        "AWS Managed Microsoft AD ที่ทำ forest trust กับ on-premises AD ได้",
        "Amazon Cognito Identity Pool ซึ่งเก็บ user ไว้เองและทำ trust กับ on-premises AD โดยตรง"
      ],
      "answerIndex": 2,
      "explanation": "AWS Managed Microsoft AD เป็น AD จริงที่ AWS ดูแล domain controller รองรับ MFA และทำ trust กับ on-prem ได้ · AD Connector เป็น proxy ไม่สร้าง trust และไม่เก็บ user บน AWS · Simple AD ทำ trust กับ on-premises AD ไม่ได้และไม่รองรับ MFA · Identity Pool แลก token เป็น credentials ไม่ใช่ directory"
    },
    {
      "q": "สตาร์ทอัพขนาดเล็กไม่มี on-premises AD แต่ต้องการ directory ที่ compatible กับ Active Directory สำหรับ EC2 Windows จำนวนไม่กี่เครื่องเพื่อ domain join และจัดการ user รวมศูนย์ ไม่ต้องการ MFA หรือ trust ใด ๆ และให้ความสำคัญกับ **ค่าใช้จ่ายต่ำที่สุด** ควรเลือกอะไร?",
      "options": [
        "AWS Managed Microsoft AD ขนาด Standard เพราะเป็น AD จริงและคิดราคาต่ำกว่า Simple AD สำหรับ user จำนวนน้อย",
        "AD Connector ที่ชี้ไปยัง Domain Controller ซึ่งทีมติดตั้งเองบน EC2 อีกเครื่องหนึ่ง",
        "IAM Identity Center ที่ใช้ identity store ของตัวเองเป็น directory สำหรับ domain join ของ EC2 Windows",
        "Simple AD ซึ่งเป็น directory ที่ compatible กับ AD ราคาถูก และจัดการ user บน AWS"
      ],
      "answerIndex": 3,
      "explanation": "Simple AD (Samba 4) ราคาถูก จัดการ user บน AWS เหมาะเมื่อไม่มี on-prem AD ไม่ต้อง MFA/trust · Managed Microsoft AD ฟีเจอร์ครบกว่าแต่แพงกว่า จึงไม่ใช่ตัวเลือกต้นทุนต่ำสุด · AD Connector ต้องมี AD ปลายทาง ซึ่งการสร้างเองบน EC2 เพิ่มงานและค่าใช้จ่าย · IAM Identity Center ใช้ SSO เข้า AWS/แอป ไม่ใช่ directory สำหรับ domain join · หมายเหตุ: ปัจจุบัน AWS ไม่เปิด Simple AD ให้ลูกค้าใหม่ (ลูกค้าเดิมยังใช้ได้) แต่ข้อสอบรุ่นเก่ายังถามอยู่"
    },
    {
      "q": "บริษัทมี AWS account 30 บัญชีใน AWS Organizations และมี AWS Managed Microsoft AD ที่ใช้ยืนยันตัวตนพนักงานอยู่แล้ว ทีมต้องการให้พนักงานล็อกอินครั้งเดียว (SSO) เพื่อเข้า Console และ CLI ของหลาย account ตามกลุ่มงานของแต่ละคน โดย **ไม่สร้าง IAM user แยกในแต่ละ account และจัดการสิทธิ์จากจุดเดียวสำหรับทั้ง 30 account** ควรใช้บริการใด?",
      "options": [
        "AWS IAM Identity Center ที่ตั้ง AWS Managed Microsoft AD เป็น identity source",
        "Cognito User Pool ที่ federate กับ AD แล้วใช้ Hosted UI เป็นหน้า sign-in เข้า AWS Management Console",
        "Cognito Identity Pool ที่แลก AD token เป็น temporary credentials ให้ใช้ใน Console ของแต่ละ account",
        "IAM identity provider แบบ SAML ที่สร้างแยกในแต่ละ account แล้วตั้ง role ให้ AD group ทีละบัญชี"
      ],
      "answerIndex": 0,
      "explanation": "IAM Identity Center ทำ workforce SSO ข้ามหลาย account ผ่าน permission set และใช้ AWS Managed Microsoft AD เป็น identity source ได้ โดยไม่ต้องมี IAM user ในแต่ละ account · Cognito User Pool และ Identity Pool ออกแบบมาสำหรับผู้ใช้แอป ไม่ใช่ workforce SSO เข้า Console · SAML IdP ต่อ account ใช้ได้แต่ต้องตั้งซ้ำ 30 ครั้ง จึงมี operational overhead สูงและไม่ใช่วิธีรวมศูนย์ที่แนะนำ"
    },
    {
      "q": "องค์กรมี microservice 40 ตัวใน account เดียว ต้องใช้ชุดสิทธิ์ร่วม (อ่าน SSM Parameter และเขียน log) ซึ่งทีมต้องแก้บ่อยและต้องการ **แก้ที่เดียวมีผลกับทุก role** พร้อมย้อนกลับเป็น version เดิมได้เมื่อแก้ผิด ทีมกำลังเลือกประเภท policy สำหรับสิทธิ์ที่เฉพาะองค์กรนี้ ควรเลือกอะไร?",
      "options": [
        "Inline policy ที่ฝังในแต่ละ role โดยเก็บ JSON ไว้ใน Git เพื่อเทียบ version และนำมา deploy ใหม่เมื่อต้องการ",
        "Customer managed policy ที่แนบกับ role หลายตัว และเก็บ version ได้สูงสุด 5 versions",
        "AWS managed policy ที่ AWS ปรับปรุงให้ตรงกับบริการล่าสุดอัตโนมัติ และทีมแก้ไขเนื้อหาเพิ่มเติมได้เมื่อจำเป็น",
        "Permissions boundary ที่แนบกับ role ทุกตัวเพื่อให้ชุดสิทธิ์ร่วมถูกกำหนดจากที่เดียวและตั้งเวอร์ชันได้"
      ],
      "answerIndex": 1,
      "explanation": "Customer managed policy นำกลับมาใช้ซ้ำกับหลาย principal แก้ที่เดียวมีผลทุกที่ และเก็บได้สูงสุด 5 versions สำหรับ rollback · inline policy ผูก 1:1 ต้องแก้ 40 ที่และไม่มี versioning ในตัว · AWS managed policy แก้เนื้อหาเองไม่ได้ · permissions boundary เป็นเพดานสิทธิ์ ไม่ได้ให้สิทธิ์ที่นำมาใช้ร่วมตามต้องการ"
    },
    {
      "q": "user ใน Account A ต้องคัดลอกข้อมูลจาก DynamoDB table ใน Account A ไปเขียนลง S3 bucket ใน Account B ในงานเดียว ทีมต้องการให้ user **ยังใช้สิทธิ์เดิมใน Account A ได้ตลอดระหว่างทำงาน** ข้อใดอธิบายความต่างระหว่าง resource-based policy กับการ assume role ได้ถูกต้อง?",
      "options": [
        "resource-based policy ต้องใช้ role ในบัญชีปลายทางเสมอ จึงสละสิทธิ์เดิมเหมือนกับการ assume role",
        "การ assume role ทำให้ principal ได้สิทธิ์รวม (union) ของ role กับสิทธิ์เดิมตลอดทั้ง session",
        "resource-based policy ทำให้ principal คงสิทธิ์เดิมไว้ ส่วนการ assume role จะสละสิทธิ์เดิมไปใช้สิทธิ์ของ role",
        "resource-based policy ใช้ได้เฉพาะภายใน account เดียวกัน จึงต้อง assume role เมื่อข้าม account"
      ],
      "answerIndex": 2,
      "explanation": "เมื่อ principal เข้าถึง resource ผ่าน resource-based policy จะยังคงสิทธิ์เดิมไว้ ส่วนการ assume role จะได้ credentials ของ role และสละสิทธิ์เดิมไปใช้สิทธิ์ของ role แทน ไม่รวมกัน · resource-based policy ไม่ต้องใช้ role ปลายทางและไม่ทำให้สละสิทธิ์ · assume role ไม่ใช่ union · resource-based policy ใช้ข้าม account ได้โดยตรง (ระบุ principal ต่าง account) ไม่ใช่เฉพาะ account เดียว"
    }
  ]
};

export default topic;
