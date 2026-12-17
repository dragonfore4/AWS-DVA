import type { Topic } from "../types";

const topic: Topic = {
  "slug": "iam",
  "no": "01",
  "title": "IAM & AWS CLI",
  "subtitle": "Identity & Access Management",
  "category": "foundations",
  "icon": "ShieldCheck",
  "summary": "Users/Groups/Roles, Policy JSON, evaluation logic (explicit deny), MFA, best practices",
  "readMin": 11,
  "sections": [
    {
      "id": "aws-basics",
      "no": "01",
      "title": "AWS Global Infrastructure & ภาพรวม",
      "blocks": [
        {
          "type": "paragraph",
          "text": "โครงสร้างพื้นฐานของ AWS มี 3 ชั้นที่ต้องแยกให้ออก"
        },
        {
          "type": "bulletList",
          "items": [
            "**Region** — แต่ละ Region แยกอิสระจากกัน และข้อมูลที่เก็บใน Region หนึ่งจะ **ไม่ถูกย้ายออกไป Region อื่นเอง** นอกจากเราสั่ง (เช่น เปิด replication)",
            "**Availability Zone** — ตามเอกสาร AWS แต่ละ Region มี AZ **อย่างน้อย 3 แห่ง** (บาง Region มีมากกว่า เช่น `us-east-1` มี 6)",
            "**AZ คืออะไร:** data center หนึ่งแห่งหรือมากกว่า ที่แยกไฟฟ้าและเครือข่ายออกจากกัน",
            "อยู่ห่างกันพอที่ภัยพิบัติจะไม่ทำให้พังพร้อมกัน แต่ยังต่อกันด้วยเครือข่ายเร็ว (latency ต่ำ)",
            "**ใช้เมื่อ:** ใช้หลาย AZ (multi-AZ) เพื่อให้ระบบล่มยาก (high availability)",
            "**Edge Location / PoP** — ไม่ใช่ที่รัน EC2 ทั่วไป ใช้ส่ง content ให้ผู้ใช้ด้วย latency ต่ำ (เช่น cache ของ CloudFront)"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Region** — กลุ่ม data center ในพื้นที่หนึ่งของโลก เช่น `us-east-1`, `ap-southeast-1`",
            "**Availability Zone (AZ)** — ส่วนย่อยที่อยู่ใน Region",
            "**Edge Location / Point of Presence (PoP)** — จุดวาง content ใกล้ผู้ใช้ ใช้โดย CloudFront และ Route 53"
          ]
        },
        {
          "type": "heading",
          "text": "เลือก Region อย่างไร"
        },
        {
          "type": "bulletList",
          "items": [
            "**Compliance / data governance** — กฎหมายหรือนโยบายบังคับให้ข้อมูลอยู่ในประเทศ/ภูมิภาคใด เป็นเกณฑ์แรกที่ต้องดู",
            "**Latency** — เลือก Region ใกล้ผู้ใช้ส่วนใหญ่",
            "**Service availability** — บริการและฟีเจอร์ใหม่ไม่ได้มีครบทุก Region",
            "**Pricing** — ราคาแต่ละบริการต่างกันตาม Region"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "ชื่อ AZ ไม่ใช่ตัวระบุตำแหน่งจริงเสมอไป",
          "body": "ชื่อ AZ คือชื่อ Region ต่อด้วยตัวอักษร เช่น `ap-southeast-1a` ชื่อเดียวกันอาจเป็นคนละ data center ในแต่ละ account เช่น `us-east-1a` ของสอง account. ถ้าต้องการอ้าง AZ จริงให้ตรงกันข้าม account ให้ใช้ **AZ ID** เช่น `use1-az1` (ดูได้ด้วย `aws ec2 describe-availability-zones`). ประวัติ: บัญชีเก่า (สร้างก่อน พ.ย. 2025) ใน Region รุ่นเก่า AWS **สุ่มจับคู่ชื่อกับ AZ จริงไม่เหมือนกันในแต่ละ account**"
        },
        {
          "type": "heading",
          "text": "Global vs Region-scoped services"
        },
        {
          "type": "bulletList",
          "items": [
            "**Global**: **IAM**, **Route 53**, **CloudFront**, **AWS WAF (สำหรับ CloudFront)** — resource ไม่ผูกกับ Region (control plane ของบริการเหล่านี้อยู่ที่ `us-east-1` แต่ data plane กระจายทั่วโลก)",
            "**Region-scoped (ส่วนใหญ่)**: **EC2**, **Lambda**, **Elastic Beanstalk**, **S3**, **DynamoDB** ฯลฯ",
            "สร้างใน Region ไหนก็เห็นเฉพาะ Region นั้น ต้องเลือก Region ที่มุมขวาบนของ Console ให้ถูก",
            "**S3** — bucket ชื่อ unique ทั้งโลก แต่ข้อมูลอยู่ใน Region ที่เลือก"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: ของหายหลังสลับ Region",
          "body": "ถ้าเปิด EC2/Lambda ไม่เจอใน Console มักเป็นเพราะ **อยู่ผิด Region** ไม่ใช่ resource ถูกลบ ส่วน IAM users/roles จะเห็นทุก Region เพราะเป็น global"
        }
      ]
    },
    {
      "id": "iam-overview",
      "no": "02",
      "title": "ภาพรวม IAM — Global Service",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**IAM (Identity and Access Management)** คือบริการจัดการ **ผู้ใช้ (identity)** และ **สิทธิ์ (permissions)** ในบัญชี AWS ของเรา"
        },
        {
          "type": "paragraph",
          "text": "ตอนสร้างบัญชี AWS ครั้งแรกจะได้ **root account** ซึ่งมีสิทธิ์เต็ม (full access) แต่ **AWS แนะนำว่าไม่ควรใช้ root ในงานประจำวัน** และไม่ควรแชร์ออกไป ควรสร้าง **IAM User** สำหรับใช้งานจริงแทน"
        },
        {
          "type": "bulletList",
          "items": [
            "IAM ตอบสองคำถาม: ใครเข้าบัญชีได้ และเข้าแล้วทำอะไรได้บ้าง",
            "**จำไว้สอบ:** IAM เป็น **global service** คือไม่ผูกกับ region ใด",
            "Users, Groups, Roles, Policies ที่สร้างไว้จะเห็นได้ทุก region"
          ]
        },
        {
          "type": "heading",
          "text": "องค์ประกอบหลักของ IAM"
        },
        {
          "type": "bulletList",
          "items": [
            "**Users** — บุคคลหนึ่งคนต่อหนึ่ง user (เช่น พนักงาน) สามารถมี credentials ของตัวเอง",
            "**Groups** — กลุ่มของ users เท่านั้น (**ห้ามมี group ซ้อนใน group** และ group ไม่สามารถบรรจุ group อื่นได้)",
            "**Policies** — เอกสาร JSON กำหนดสิทธิ์ ผูกกับ user / group / role",
            "**Roles** — identity ที่ให้ AWS services หรือ users สวมบทบาทเพื่อรับสิทธิ์ชั่วคราว"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "IAM User สามารถไม่อยู่ใน group ใดเลย หรืออยู่หลาย group พร้อมกันก็ได้ และ **Group บรรจุได้แต่ Users เท่านั้น ไม่สามารถบรรจุ Group อื่นได้** ข้อสอบชอบหลอกว่า 'nest group ได้'",
          "title": "กับดักข้อสอบ: User ไม่จำเป็นต้องอยู่ใน Group"
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "Console หลาย session พร้อมกัน",
          "body": "Console รองรับ **multi-session** คือ sign in ได้ **สูงสุด 5 identities พร้อมกันใน browser เดียว** (ผสม root / IAM user / federated role ได้ ต่าง account หรือ account เดียวกันก็ได้). แต่ละ identity เปิดเป็น tab console แยกกัน ต้อง **เปิดใช้เอง (opt-in)** ด้วยเมนู \"Turn on multi-session\" ใน account menu (URL จะมี subdomain เช่น `000000000000-aaaaaaaa.us-east-1.console.aws.amazon.com`). ประวัติ: ก่อนหน้านี้ต้องใช้ Incognito หรือคนละ browser/profile แทน"
        }
      ]
    },
    {
      "id": "policy-structure",
      "no": "03",
      "title": "โครงสร้าง IAM Policy (JSON)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Policy คือเอกสาร **JSON** ที่กำหนดว่าใครทำอะไรกับ resource ไหนได้ ต้องจำโครงสร้างให้ขึ้นใจเพราะออกสอบเป็น JSON บ่อยมาก"
        },
        {
          "type": "bulletList",
          "items": [
            "**Version** — เวอร์ชันภาษานโยบาย ปัจจุบันใช้ **\"2012-10-17\"** เสมอ (ค่าทางการล่าสุด)",
            "**Id** — (optional) ตัวระบุ policy",
            "**Statement** — (required) ประกอบด้วยหนึ่งหรือหลาย statement",
            "**Sid** — (optional) statement id",
            "**Effect** — **Allow** หรือ **Deny**",
            "**Principal** — ใคร (account/user/role) ที่ statement นี้มีผล (ใช้ใน resource-based policy)",
            "**Action** — รายการ API actions ที่ allow/deny เช่น s3:GetObject",
            "**Resource** — รายการ ARN ที่ action มีผล",
            "**Condition** — (optional) เงื่อนไขที่ทำให้ statement มีผล"
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"AllowReadSpecificBucket\",\n      \"Effect\": \"Allow\",\n      \"Action\": [\n        \"s3:GetObject\",\n        \"s3:ListBucket\"\n      ],\n      \"Resource\": [\n        \"arn:aws:s3:::my-bucket\",\n        \"arn:aws:s3:::my-bucket/*\"\n      ],\n      \"Condition\": {\n        \"IpAddress\": { \"aws:SourceIp\": \"203.0.113.0/24\" }\n      }\n    }\n  ]\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำให้แม่น: `Version` คือ **2012-10-17** (ไม่ใช่วันที่ปัจจุบัน). ใน identity-based policy **Effect/Action/Resource เป็นองค์ประกอบที่ต้องมี**. **Principal มีเฉพาะใน resource-based policy** (เช่น S3 bucket policy) ไม่มีใน identity-based policy",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "`Resource` ต้องระบุ ARN ให้ถูกระดับ — สำหรับ S3 การ list bucket ใช้ ARN ของ bucket (`arn:aws:s3:::my-bucket`) แต่การอ่าน object ต้องใช้ ARN แบบมี `/*` (`arn:aws:s3:::my-bucket/*`) ข้อสอบชอบให้แยกความต่างนี้"
        }
      ]
    },
    {
      "id": "policy-types",
      "no": "04",
      "title": "ประเภทของ Policy: Managed vs Inline vs Customer-managed",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Policy แบ่งตามวิธีบริหารจัดการได้ 3 แบบหลัก ออกสอบเรื่องความแตกต่างและ use case ของแต่ละแบบ"
        },
        {
          "type": "subCard",
          "title": "AWS Managed Policy",
          "desc": "สร้างและดูแลโดย AWS เอง (เช่น AdministratorAccess, AmazonS3ReadOnlyAccess) แก้ไขเองไม่ได้ AWS อัปเดต permission ให้อัตโนมัติเมื่อมีบริการ/feature ใหม่ ใช้ซ้ำได้หลาย identity เหมาะกับ use case ทั่วไป"
        },
        {
          "type": "subCard",
          "title": "Customer Managed Policy",
          "desc": "เราสร้างและดูแลเอง นำกลับมาใช้ซ้ำกับหลาย identity ได้ มี version control (เก็บได้ถึง 5 versions) แก้ได้ และ rollback ได้ เป็นแนวทางที่ AWS แนะนำเมื่อต้องการ custom permission ที่ใช้ซ้ำ"
        },
        {
          "type": "subCard",
          "title": "Inline Policy",
          "desc": "ผูกตรงกับ identity เดียว (user/group/role) แบบ 1:1 ไม่สามารถนำกลับมาใช้ซ้ำได้ ถ้าลบ identity policy ก็หายไปด้วย เหมาะกับ permission ที่ต้องการความสัมพันธ์แบบ strict one-to-one"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "AWS Managed",
            "Customer Managed",
            "Inline"
          ],
          "rows": [
            [
              "ใครดูแล",
              "AWS",
              "เรา",
              "เรา"
            ],
            [
              "นำมาใช้ซ้ำหลาย identity",
              "ได้",
              "ได้",
              "ไม่ได้ (1:1)"
            ],
            [
              "แก้ไขเนื้อหา",
              "ไม่ได้",
              "ได้",
              "ได้"
            ],
            [
              "Versioning / rollback",
              "AWS จัดการ",
              "ได้ (สูงสุด 5 versions)",
              "ไม่มี"
            ],
            [
              "AWS อัปเดตอัตโนมัติ",
              "ใช่",
              "ไม่",
              "ไม่"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ถามถึง 'permission ที่ต้องการใช้ซ้ำหลาย identity และควบคุมเอง' ตอบ **Customer Managed Policy** / ถ้าถาม 'permission ผูกแน่นกับ identity เดียว ลบ identity แล้ว policy หายไปด้วย' ตอบ **Inline Policy**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "identity-vs-resource",
      "no": "05",
      "title": "Identity-based vs Resource-based Policies",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Policy มีสองมุมมองหลักที่ต้องแยกให้ออก: **identity-based** ผูกกับ identity (user/group/role) และ **resource-based** ผูกกับ resource (เช่น S3 bucket policy, SQS queue policy, Lambda resource policy)"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "Identity-based Policy",
            "Resource-based Policy"
          ],
          "rows": [
            [
              "ผูกกับ",
              "User / Group / Role",
              "Resource (S3 bucket, SQS, SNS, Lambda)"
            ],
            [
              "ระบุ Principal",
              "ไม่ระบุ (principal คือ identity ที่ผูก)",
              "ระบุ Principal ว่าใครเข้าถึงได้"
            ],
            [
              "ตัวอย่าง",
              "Customer managed policy ผูกกับ user",
              "S3 bucket policy, KMS key policy"
            ],
            [
              "ใช้ข้าม account",
              "ผ่านการ assume role",
              "อนุญาต principal จาก account อื่นโดยตรงได้"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "**กรณีข้าม account (cross-account) มี 2 วิธี** — คือเมื่อ identity ใน account A ต้องเข้าถึง resource ใน account B (ดูรายละเอียดและ Tips ใต้รายการสองวิธีนี้)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "**บัญชีเดียวกัน:** identity-based หรือ resource-based policy อย่างใดอย่างหนึ่ง allow ก็เข้าถึงได้ (ตราบใดที่ไม่มี explicit deny) เช่น IAM policy ไม่ได้ allow แต่ bucket policy allow user นี้ → เข้าถึงได้. **ข้าม account:** ต้อง allow ทั้งสองฝั่ง (ดูบท Advanced Identity)",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**วิธีที่ 1: assume role** — principal จะ **ไม่เอา identity-based policy เดิมของตัวเองไปด้วย** (ยกเว้น session policy) แต่ใช้สิทธิ์ของ role ที่สวมแทน",
            "**วิธีที่ 2: resource-based policy** ให้สิทธิ์ข้าม account โดยตรง — principal จะ **ยังมีสิทธิ์เดิมของตัวเองอยู่** และได้สิทธิ์จาก resource-based policy เพิ่มด้วย"
          ]
        }
      ]
    },
    {
      "id": "evaluation-logic",
      "no": "06",
      "title": "Policy Evaluation Logic & Explicit Deny",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นี่คือหัวข้อที่ออกสอบบ่อยและสำคัญที่สุดข้อหนึ่ง ต้องเข้าใจลำดับการตัดสินว่าคำขอจะถูก allow หรือ deny"
        },
        {
          "type": "heading",
          "text": "หลักการตัดสิน (เรียงลำดับ)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Default คือ implicit deny** — ทุกอย่างถูกปฏิเสธโดยปริยายถ้าไม่มีอะไร allow",
            "ถ้ามี **explicit Allow** ที่ตรงกับคำขอ → allow (เว้นแต่มี explicit deny)",
            "**Explicit Deny ชนะทุกอย่างเสมอ** — ถ้ามี Deny ที่ตรงคำขอ ไม่ว่าจะมี Allow กี่อันก็ถูกปฏิเสธ",
            "ลำดับจำง่าย: **Explicit Deny > Explicit Allow > Implicit Deny (default)**"
          ]
        },
        {
          "type": "code",
          "text": "// แม้จะมี Allow s3:* อยู่ที่อื่น statement Deny นี้ก็ชนะเสมอ\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Sid\": \"DenyDeleteEvenIfAllowedElsewhere\",\n      \"Effect\": \"Deny\",\n      \"Action\": \"s3:DeleteObject\",\n      \"Resource\": \"arn:aws:s3:::critical-bucket/*\"\n    }\n  ]\n}",
          "lang": "json"
        },
        {
          "type": "paragraph",
          "text": "บางครั้งมี policy หลายชั้นซ้อนกัน ได้แก่ SCP (กฎระดับ account จาก AWS Organizations), permission boundary (เพดานสิทธิ์สูงสุดของ user/role), identity-based, resource-based และ session policy (policy ที่แนบตอน assume role เพื่อจำกัดสิทธิ์ชั่วคราว) จะ allow ได้ต้องครบสองข้อ (ดูสรุปใต้กับดักข้อสอบ)"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์มี Allow s3:* และมี Deny เฉพาะ s3:DeleteObject อยู่ในนโยบายเดียวกันหรือคนละนโยบาย — คำตอบคือ **ทำได้ทุกอย่างยกเว้น DeleteObject** เพราะ **explicit deny ชนะ explicit allow เสมอ** อย่าหลงเลือก 'ทำ DeleteObject ได้'",
          "title": "กับดักข้อสอบยอดฮิต"
        },
        {
          "type": "paragraph",
          "text": "สรุปเงื่อนไขของ \"ครบสองข้อ\" ที่พูดถึงข้างบน คำขอจะถูก allow ได้ก็ต่อเมื่อเป็นจริงทั้งสองข้อพร้อมกัน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ผ่านทุกชั้นที่เกี่ยวข้อง**",
            "**ไม่มี explicit deny ในชั้นไหนเลย**"
          ]
        }
      ]
    },
    {
      "id": "mfa",
      "no": "07",
      "title": "MFA (Multi-Factor Authentication)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**MFA** = **password (สิ่งที่คุณรู้) + security device (สิ่งที่คุณมี)**"
        },
        {
          "type": "heading",
          "text": "ประเภทอุปกรณ์ MFA (ตาม IAM docs ปัจจุบัน)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Passkeys และ security keys (FIDO)** — phishing-resistant (กัน phishing ได้) **AWS แนะนำเป็นอันดับแรก**",
            "**security key** แบบ physical เช่น **YubiKey** (กุญแจเดียวรองรับหลาย root/IAM users)",
            "**synced passkey** ผ่าน credential manager (Google, Apple, Microsoft, 1Password, Bitwarden ฯลฯ)",
            "Passkeys/security keys เปิดได้จาก **Console เท่านั้น** (ไม่ใช่ CLI/API)",
            "**Virtual authenticator app (TOTP)** — เช่น Google Authenticator, Authy รองรับหลาย token ในเครื่องเดียว",
            "**Hardware TOTP token** — key fob / display card ที่ seed ถูกแชร์กับ AWS (ซื้อจากแหล่งที่ AWS ระบุ; รุ่นสำหรับ AWS GovCloud (US) แยกต่างหาก)",
            "**SMS MFA — AWS เลิกรองรับแล้ว** (ข้อสอบเก่าอาจยังมีตัวเลือกนี้)"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้า password ถูกขโมย/แฮก แต่ไม่มีอุปกรณ์ MFA ผู้โจมตีก็ยังเข้าบัญชีไม่ได้",
            "AWS แนะนำให้เปิด MFA ทั้ง **root account** (บังคับสำหรับ root ของทุก account type) และ IAM users โดยเฉพาะที่มีสิทธิ์สูง"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "**root user และ IAM user ลงทะเบียน MFA ได้สูงสุด 8 devices** ใช้อันไหนก็ sign in ได้ ช่วยลดความเสี่ยงเมื่อทำอุปกรณ์หาย (เดิมได้ 1 device). ข้อสอบมักถามว่า \"ป้องกันกรณี password รั่ว\" -> **MFA**. ข้อควรจำ: security key/passkey **ใช้กับ STS API เพื่อขอ temporary credentials (`--serial-number` + `--token-code`) ไม่ได้** ต้องใช้ `aws login` แทน"
        }
      ]
    },
    {
      "id": "access-keys-cli-sdk",
      "no": "08",
      "title": "Access Keys, AWS CLI & SDK",
      "blocks": [
        {
          "type": "paragraph",
          "text": "มี **3 วิธี** เข้าถึง AWS: (1) **Management Console** — password + MFA, (2) **AWS CLI** — command line ด้วย access keys, (3) **AWS SDK** — เรียก API จากโค้ดในภาษาต่างๆ ด้วย access keys (CLI และ SDK ต่างก็ยิง **AWS public API** เหมือนกัน)"
        },
        {
          "type": "bulletList",
          "items": [
            "**AWS Management Console** — ป้องกันด้วย password + MFA",
            "**CLI / SDK** — ใช้ **Access Keys** (Access Key ID + Secret Access Key)",
            "Access Keys เป็นความลับ **ห้ามแชร์** ผู้ใช้สร้าง/จัดการของตัวเอง",
            "**Access Key ID เปรียบเหมือน username, Secret Access Key เปรียบเหมือน password**"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "อย่าฝัง **access keys ลงในโค้ดหรือ EC2 instance** — ถ้าโค้ดรันบน EC2/Lambda/ECS ให้ใช้ **IAM Role** แทนเสมอ ข้อสอบ scenario มักให้เลือกระหว่าง 'ฝัง access key' กับ 'ใช้ IAM role' — คำตอบที่ถูกต้องคือ **IAM Role**",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "IAM user มี **access key ได้สูงสุด 2 ชุด** (เพื่อให้ทำ **key rotation** ได้: สร้างชุดใหม่ -> เปลี่ยนแอป -> deactivate ชุดเก่า -> ลบ)",
            "Secret Access Key **ดูได้ตอนสร้างครั้งเดียว** ทำหายต้องสร้างใหม่",
            "ใช้ **Credentials Report / Access Advisor** ตรวจ key ที่ไม่ได้ใช้ (ดูหัวข้อถัดๆ ไป)"
          ]
        },
        {
          "type": "heading",
          "text": "AWS CLI"
        },
        {
          "type": "paragraph",
          "text": "**AWS CLI** คือเครื่องมือ command line ที่ให้สั่งงาน AWS ผ่าน terminal และเขียนเป็น script ได้"
        },
        {
          "type": "heading",
          "text": "ตั้งค่า CLI ด้วย aws configure"
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "aws configure\n# AWS Access Key ID [None]: AKIA...\n# AWS Secret Access Key [None]: ****\n# Default region name [None]: us-east-1\n# Default output format [None]: json\n\n# ตัวอย่างคำสั่ง\naws iam list-users\naws s3 ls\naws sts get-caller-identity"
        },
        {
          "type": "bulletList",
          "items": [
            "ปัจจุบันใช้ **AWS CLI v2** (เวอร์ชันล่าสุดของเครื่องมือ command line;ใช้ชื่อคำสั่ง `aws` เหมือน v1 — เป็น open-source บน GitHub)",
            "ติดตั้งได้บน **Linux** (zip installer / snap), **macOS** (pkg) และ **Windows** (MSI)",
            "ตรวจสอบด้วย `aws --version`"
          ]
        },
        {
          "type": "paragraph",
          "text": "หลังรัน `aws configure` ค่าที่กรอกไปจะถูกบันทึกลงไฟล์ในเครื่อง และมีเรื่อง region/profile ที่ต้องรู้:"
        },
        {
          "type": "bulletList",
          "items": [
            "ค่าถูกเก็บใน **`~/.aws/credentials`** (access key / secret) และ **`~/.aws/config`** (region, output) — บน Windows คือ `%UserProfile%\\.aws\\`",
            "ไม่ตั้ง region ใน CLI -> ใช้ค่า default ของ profile; ถ้ายังไม่มี คำสั่งส่วนใหญ่จะ error ว่าไม่พบ region",
            "ต้องเป็น **region-specific** — ใส่ `--region` เพื่อ override ได้ (IAM เป็น global จึงไม่กระทบ)",
            "ถ้ามีหลาย account ใช้ **named profile**: `aws configure --profile dev` แล้วเรียก `--profile dev` (รายละเอียดที่บท CLI/SDK ขั้นสูง)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "**ห้ามรัน `aws configure` ใส่ access key บน EC2 instance** เพราะ credentials จะค้างอยู่บนเครื่อง ใครเข้าถึง instance ก็ขโมยได้. ให้ **attach IAM Role (instance profile)** แทน CLI/SDK บน EC2 จะใช้ role credentials เอง โดยหา credentials ตามลำดับ (เรียกว่า credential chain): env vars -> credentials file -> container/instance role"
        }
      ]
    },
    {
      "id": "cloudshell",
      "no": "09",
      "title": "AWS CloudShell",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS CloudShell** คือ **browser-based shell** (terminal ในเบราว์เซอร์) ที่เปิดจาก Console (ไอคอน terminal ที่ navigation bar)"
        },
        {
          "type": "bulletList",
          "items": [
            "มี **AWS CLI**, Python, Node.js, git, jq ฯลฯ ติดตั้งไว้ให้แล้ว เลือก shell ได้ Bash / PowerShell / Zsh",
            "เป็น **region-specific** — เปิด CloudShell ใน region ไหนก็เป็น environment แยกของ region นั้น",
            "**Persistent storage 1 GB ต่อ region** ที่ `$HOME` (ฟรี) ส่วนนอก `$HOME` หายเมื่อจบ session; **ข้อมูลถูกเก็บ 120 วัน** หลัง session สุดท้ายของ region นั้น แล้วถูกลบ",
            "**Session หมดเวลาเมื่อไม่มี interaction 20-30 นาที** (process ที่รันอยู่ไม่นับ) และสิ้นสุดเองหลังรันต่อเนื่องราว 12 ชั่วโมง",
            "รันพร้อมกันได้สูงสุด **10 shells ต่อ region**",
            "อัปโหลด/ดาวน์โหลดไฟล์ผ่านเมนู Actions ได้",
            "ออก internet ได้ แต่ **ไม่รับ traffic ขาเข้า (inbound) และไม่มี public IP**",
            "มี **CloudShell VPC environment** (สูงสุด 2 ต่อ IAM principal) สำหรับเข้าถึง resource ใน VPC — แบบนี้ **ไม่มี persistent storage**"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **credentials ของ identity ที่ sign in อยู่** จึง **ไม่ต้องตั้ง access key / `aws configure`**",
            "เหมาะสำหรับลองคำสั่ง CLI เร็วๆ โดยไม่ต้องติดตั้งอะไรในเครื่อง",
            "ไม่มีค่าใช้จ่ายเพิ่ม (จ่ายเฉพาะ resource ที่สร้าง)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "**จำไว้สอบ:** ถ้าโจทย์ถาม \"รัน CLI โดยไม่ต้องติดตั้ง/ตั้งค่า credentials\" ตอบ **CloudShell**. สิทธิ์ใน CloudShell = **สิทธิ์ของ IAM identity ที่ login** (ควบคุมด้วย IAM policy เช่น managed policy `AWSCloudShellFullAccess`). CloudShell อยู่ใน DVA-C03 in-scope list"
        }
      ]
    },
    {
      "id": "iam-roles",
      "no": "10",
      "title": "IAM Roles สำหรับ Services (EC2 & AWS Services)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**IAM Role** คือ identity ที่ไม่มี credentials ถาวร แต่ให้ entity (เช่น EC2 instance, Lambda, ECS task หรือ user) **สวมบทบาท (assume)** เพื่อรับ **credentials ชั่วคราว (temporary credentials)** ผ่าน **AWS STS (Security Token Service)**"
        },
        {
          "type": "paragraph",
          "text": "**หลักการสำคัญ:** เมื่อต้องการให้ AWS service (เช่น EC2) เรียก AWS API อื่น **ห้ามฝัง access key ลงใน instance** เด็ดขาด ให้ผูก **IAM Role** กับ instance แทน ระบบจะหมุน credentials ให้อัตโนมัติและปลอดภัยกว่า"
        },
        {
          "type": "heading",
          "text": "องค์ประกอบของ Role"
        },
        {
          "type": "bulletList",
          "items": [
            "**Trust policy** (assume role policy) — กำหนดว่าใคร (principal) สวมบท role นี้ได้ เช่น ec2.amazonaws.com",
            "**Permissions policy** — กำหนดว่า role นี้ทำอะไรได้บ้างหลังถูกสวมบท",
            "การ assume ทำผ่าน **sts:AssumeRole** ได้ credentials ชั่วคราวมีอายุจำกัด"
          ]
        },
        {
          "type": "code",
          "text": "// Trust policy: อนุญาตให้ EC2 service สวมบท role นี้\n{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Principal\": { \"Service\": \"ec2.amazonaws.com\" },\n      \"Action\": \"sts:AssumeRole\"\n    }\n  ]\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "เมื่อแก้ permission ของ role ที่ผูกกับ EC2 instance อยู่ การเปลี่ยนแปลงจะ **มีผลทันที (effective immediately)** ไม่ต้อง restart instance ข้อสอบชอบหลอกว่า 'ต้อง reboot' หรือ 'ต้องสร้าง instance ใหม่'",
          "title": "กับดักข้อสอบ: เปลี่ยน Role แล้ว effect ทันที"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "EC2 instance ดึง credentials ของ role ผ่าน **Instance Metadata Service (IMDS)** ซึ่งเป็นบริการภายในเครื่องที่บอกข้อมูลของ instance ตัวเอง. แนะนำ **IMDSv2** (ต้องขอ session token ก่อน) เพราะปลอดภัยกว่า IMDSv1 และป้องกัน SSRF attack ได้ดีกว่า"
        },
        {
          "type": "bulletList",
          "items": [
            "Role ที่ใช้กับ EC2 ถูกส่งผ่าน **Instance Profile** (ตัวห่อที่ใช้ส่ง role เข้าไปให้ EC2 instance) (console สร้างให้อัตโนมัติ; ผ่าน CLI ต้องสร้างเอง)",
            "Service ที่ใช้ role บ่อย: **EC2 instance roles**, **Lambda function roles**, **CloudFormation roles**",
            "**Role session duration** (อายุของ credentials ชั่วคราว): default **1 ชั่วโมง** ขอสั้นสุด 15 นาที และยาวสุดเท่า max session duration ของ role (ตั้งได้ **1–12 ชั่วโมง**) ระบุด้วย `--duration-seconds`"
          ]
        }
      ]
    },
    {
      "id": "credentials-report-access-advisor",
      "no": "11",
      "title": "IAM Credentials Report & Access Advisor",
      "blocks": [
        {
          "type": "paragraph",
          "text": "AWS มีเครื่องมือสองตัวสำหรับ audit สิทธิ์ ออกสอบเรื่อง 'ใช้ตัวไหนเพื่อทำอะไร' บ่อยมาก ต้องแยกให้ชัด"
        },
        {
          "type": "subCard",
          "title": "Credentials Report (ระดับ Account)",
          "desc": "รายงานระดับบัญชี ดาวน์โหลดเป็น CSV แสดง users ทั้งหมดและสถานะ credentials เช่น มี password ไหม, เปิด MFA ไหม, access key ใช้ครั้งล่าสุดเมื่อไหร่, มี/หมุน key เมื่อไหร่ ใช้ตรวจสุขอนามัยความปลอดภัยทั้งบัญชี"
        },
        {
          "type": "subCard",
          "title": "Access Advisor (ระดับ User/Role)",
          "desc": "อยู่ใน tab ของแต่ละ user/role แสดง service permissions ที่ถูกมอบให้ และ **เวลาที่ใช้ service เหล่านั้นครั้งล่าสุด (last accessed)** ช่วยให้เห็นว่าสิทธิ์ไหนไม่เคยถูกใช้ เพื่อตัดออกตามหลัก least privilege"
        },
        {
          "type": "comparison",
          "headers": [
            "เครื่องมือ",
            "ระดับ",
            "ใช้ทำอะไร"
          ],
          "rows": [
            [
              "Credentials Report",
              "ทั้ง account",
              "ดูสถานะ credentials ของ users ทั้งหมด (MFA, password, key rotation) เป็น CSV"
            ],
            [
              "Access Advisor",
              "ราย user/role",
              "ดู service ที่มอบสิทธิ์และเวลาใช้ล่าสุด เพื่อลดสิทธิ์ที่ไม่ใช้"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำสั้นๆ: **Credentials Report = ระดับ account (CSV รายชื่อ users + สถานะ)** / **Access Advisor = ระดับ user/role (last accessed services)** ถ้าโจทย์ถาม 'จะลดสิทธิ์ที่ไม่ได้ใช้ของ user คนหนึ่ง' ตอบ **Access Advisor**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "best-practices",
      "no": "12",
      "title": "IAM Best Practices & Least Privilege",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "**อย่าใช้ root account** ยกเว้นตอน setup บัญชีครั้งแรก",
            "**หนึ่งคน = หนึ่ง IAM user** ห้ามแชร์ user ร่วมกัน",
            "**จัด permission ผ่าน Groups** เพื่อบริหารง่าย",
            "ใช้ **strong password policy** และเปิด **MFA**",
            "ใช้ **IAM Roles** สำหรับ AWS services (EC2/Lambda) แทน access key",
            "ใช้ access keys เฉพาะกับ programmatic access ที่จำเป็น และ **หมุนเวียน (rotate) เป็นระยะ**",
            "**หลัก least privilege (สิทธิ์น้อยที่สุดเท่าที่จำเป็น)** — ให้เฉพาะสิทธิ์ที่ต้องใช้จริง",
            "ตรวจสอบสิทธิ์ด้วย **Credentials Report** และ **Access Advisor** สม่ำเสมอ",
            "อย่าแชร์ IAM users/access keys"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "คำว่า **least privilege** มักเป็นคำตอบที่ถูกเมื่อโจทย์ถามว่า 'แนวทางที่ปลอดภัยที่สุด/แนะนำที่สุด' ในการให้สิทธิ์ — เลือก policy ที่ให้สิทธิ์เฉพาะ action/resource ที่ต้องใช้ ไม่ใช่ `\"Action\": \"*\"` หรือ AdministratorAccess",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "heading",
          "text": "Account Password Policy (IAM users)"
        },
        {
          "type": "bulletList",
          "items": [
            "ค่า default: รหัสยาว **อย่างน้อย 8 ตัว** และต้องมี **อย่างน้อย 3 ใน 4 ชนิด** (พิมพ์ใหญ่, พิมพ์เล็ก, ตัวเลข, สัญลักษณ์) ไม่เคยหมดอายุ",
            "**Custom policy** ตั้งได้: ความยาวขั้นต่ำ **6–128 ตัว**, บังคับชนิดอักขระ, **หมดอายุ (expiration)**, **ห้ามใช้รหัสซ้ำ (reuse prevention)**, และให้ user เปลี่ยนรหัสของตัวเองได้",
            "**ไม่ครอบคลุม root user และ access keys** ถ้ารหัสหมดอายุ user จะล็อกอิน Console ไม่ได้ แต่ยังใช้ access key ได้"
          ]
        }
      ]
    },
    {
      "id": "shared-responsibility",
      "no": "13",
      "title": "Shared Responsibility Model สำหรับ IAM & สรุป CLI ที่ควรรู้",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Shared Responsibility Model** สำหรับ IAM แบ่งหน้าที่เป็น 2 ฝั่ง"
        },
        {
          "type": "heading",
          "text": "AWS CLI ที่เกี่ยวข้อง (ควรคุ้น)"
        },
        {
          "type": "code",
          "text": "# ดูข้อมูล identity ที่กำลังใช้เรียก API (เช็คว่าใช้ role/user ไหน)\naws sts get-caller-identity\n\n# สวมบท role ข้าม account เพื่อรับ temporary credentials\naws sts assume-role \\\n  --role-arn arn:aws:iam::123456789012:role/MyCrossAccountRole \\\n  --role-session-name my-session\n\n# สร้าง credentials report และดาวน์โหลด\naws iam generate-credential-report\naws iam get-credential-report",
          "lang": "bash"
        },
        {
          "type": "paragraph",
          "text": "แบ่งหน้าที่ 2 ฝั่งได้ดังนี้ (ฝั่งลูกค้าคือสิ่งที่ข้อสอบชอบถาม):"
        },
        {
          "type": "bulletList",
          "items": [
            "**AWS รับผิดชอบ** โครงสร้างพื้นฐานและตัวระบบ IAM, configuration/vulnerability analysis และ compliance validation",
            "**ลูกค้ารับผิดชอบ** การจัดการ users/groups/roles/policies, เปิด MFA, หมุน key, ใช้ least privilege และตรวจ permission"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "`aws sts get-caller-identity` มีประโยชน์มากตอน debug — บอกว่า request กำลังใช้ identity ไหน (account, user/role ARN) ช่วยตรวจว่า EC2 ใช้ role ที่ถูกต้องหรือไม่"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ถามว่า 'ใครรับผิดชอบการตั้งค่า least privilege และหมุน access key' คำตอบคือ **ลูกค้า (customer)** ไม่ใช่ AWS — AWS ดูแลแค่ความปลอดภัยของตัว IAM infrastructure เท่านั้น",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "สรุป IAM (IAM Summary)",
          "body": "**Users** = คน. **Groups** = กลุ่ม users (ห้าม nest). **Roles** = identity สำหรับ AWS service/ข้าม account. **Policies** = JSON กำหนดสิทธิ์ (explicit deny ชนะเสมอ). **MFA** ป้องกัน password รั่ว. **Access keys** สำหรับ CLI/SDK (หรือใช้ **CloudShell**). เครื่องมือ audit: **Credentials Report** (ระดับ account) และ **Access Advisor** (ระดับ user/role). ยึด **least privilege**"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ในโครงสร้าง IAM policy JSON ค่าของ field \"Version\" ที่ถูกต้องและใช้กันในปัจจุบันคืออะไร?",
      "options": [
        "วันที่ปัจจุบันที่สร้าง policy",
        "\"1.0\"",
        "\"2008-10-17\" เท่านั้น",
        "\"2012-10-17\""
      ],
      "answerIndex": 3,
      "explanation": "\"Version\" คือเวอร์ชันของภาษานโยบาย ไม่ใช่วันที่สร้าง policy ค่าทางการที่ใช้ปัจจุบันคือ \"2012-10-17\" (มี \"2008-10-17\" เป็นเวอร์ชันเก่าที่ไม่แนะนำ) ข้อสอบชอบหลอกว่าเป็นวันที่ปัจจุบัน"
    },
    {
      "q": "EC2 instance ต้องเรียก AWS API ของ S3 วิธีที่ปลอดภัยและ AWS แนะนำที่สุดในการให้สิทธิ์คืออะไร?",
      "options": [
        "ฝัง Access Key ID และ Secret ในไฟล์บน instance",
        "เก็บ access key ใน user data script",
        "ผูก IAM Role กับ EC2 instance",
        "ใช้ root account credentials"
      ],
      "answerIndex": 2,
      "explanation": "ห้ามฝัง access key ลงใน EC2 เด็ดขาด วิธีที่ถูกต้องคือผูก IAM Role กับ instance ระบบจะให้ temporary credentials ผ่าน IMDS และหมุนให้อัตโนมัติ ปลอดภัยกว่ามาก"
    },
    {
      "q": "Policy ของ user มี statement Allow s3:* บน bucket หนึ่ง และอีก statement Deny s3:DeleteObject บน bucket เดียวกัน ผลลัพธ์คือ?",
      "options": [
        "ทำได้ทุก action รวมถึง DeleteObject เพราะ Allow มาก่อน",
        "ทำไม่ได้เลยทุก action",
        "ทำได้ทุก action ยกเว้น DeleteObject",
        "เกิด conflict policy ใช้งานไม่ได้"
      ],
      "answerIndex": 2,
      "explanation": "ตามหลัก policy evaluation: explicit Deny ชนะ explicit Allow เสมอ ดังนั้นทำได้ทุก action ที่ Allow ยกเว้น DeleteObject ที่ถูก Deny อย่างชัดเจน"
    },
    {
      "q": "ต้องการลดสิทธิ์ที่ user คนหนึ่งไม่ได้ใช้งานออก เพื่อทำ least privilege ควรใช้เครื่องมือใด?",
      "options": [
        "IAM Credentials Report",
        "AWS CloudTrail เท่านั้น",
        "Access Advisor",
        "AWS Config"
      ],
      "answerIndex": 2,
      "explanation": "Access Advisor (อยู่ในแต่ละ user/role) แสดง service ที่มอบสิทธิ์และเวลาใช้ล่าสุด ช่วยระบุสิทธิ์ที่ไม่เคยถูกใช้เพื่อตัดออก ส่วน Credentials Report เป็นระดับ account เน้นสถานะ credentials"
    },
    {
      "q": "ข้อใดเกี่ยวกับ IAM Groups ถูกต้อง?",
      "options": [
        "Group สามารถบรรจุ group อื่นซ้อนกันได้",
        "User ต้องอยู่ใน group เสมอ",
        "Group มี credentials ของตัวเอง",
        "Group บรรจุได้เฉพาะ users และ user อยู่หลาย group พร้อมกันได้"
      ],
      "answerIndex": 3,
      "explanation": "IAM Group บรรจุได้เฉพาะ users เท่านั้น (ห้าม nest group) user หนึ่งคนอยู่ได้หลาย group และไม่จำเป็นต้องอยู่ group ใดเลย Group ไม่มี credentials"
    },
    {
      "q": "เปลี่ยน permission policy ของ IAM Role ที่ผูกอยู่กับ EC2 instance ที่กำลังรัน ผลกระทบเป็นอย่างไร?",
      "options": [
        "ต้อง reboot instance",
        "ต้องสร้าง instance ใหม่",
        "ต้องถอด role แล้วผูกใหม่",
        "มีผลทันที ไม่ต้อง reboot"
      ],
      "answerIndex": 3,
      "explanation": "การเปลี่ยน permission ของ role มีผลทันที (effective immediately) เพราะ EC2 ดึง temporary credentials ใหม่ผ่าน IMDS ไม่ต้อง reboot หรือสร้าง instance ใหม่"
    },
    {
      "q": "field ใดใน policy JSON ที่ปรากฏใน resource-based policy แต่ปกติไม่มีใน identity-based policy?",
      "options": [
        "Effect",
        "Principal",
        "Action",
        "Resource"
      ],
      "answerIndex": 1,
      "explanation": "Principal ระบุว่าใครเข้าถึง resource ได้ ใช้ใน resource-based policy (เช่น S3 bucket policy) ส่วน identity-based policy ไม่ต้องระบุ Principal เพราะ principal คือ identity ที่ผูก policy นั้นอยู่แล้ว"
    },
    {
      "q": "การ assume role ข้าม account เพื่อรับ temporary credentials ใช้ service และ action ใด?",
      "options": [
        "IAM CreateUser",
        "S3 GetObject",
        "STS AssumeRole",
        "KMS Decrypt"
      ],
      "answerIndex": 2,
      "explanation": "AWS STS (Security Token Service) ผ่าน action sts:AssumeRole ใช้สวมบท role เพื่อรับ temporary security credentials ที่มีอายุจำกัด"
    },
    {
      "q": "ถ้าไม่มี statement ใดใน policy ที่ allow action ที่ร้องขอ และไม่มี explicit deny ผลลัพธ์เริ่มต้นคือ?",
      "options": [
        "Allow โดยปริยาย",
        "ขึ้นกับ region",
        "Error",
        "Implicit Deny (ถูกปฏิเสธโดยปริยาย)"
      ],
      "answerIndex": 3,
      "explanation": "IAM ใช้หลัก implicit deny เป็น default ทุก request ถูกปฏิเสธโดยปริยาย เว้นแต่มี explicit Allow ที่ตรงกับคำขอ (และไม่มี explicit Deny)"
    },
    {
      "q": "ต้องการ custom policy ที่นำกลับมาใช้ซ้ำกับหลาย user/role และควบคุม version เองได้ ควรใช้ policy ประเภทใด?",
      "options": [
        "Inline Policy",
        "AWS Managed Policy",
        "Service Control Policy",
        "Customer Managed Policy"
      ],
      "answerIndex": 3,
      "explanation": "Customer Managed Policy สร้างและดูแลเอง นำมาใช้ซ้ำหลาย identity ได้ และมี versioning (สูงสุด 5 versions) สำหรับ rollback ส่วน inline ใช้ได้ identity เดียว และ AWS managed แก้เนื้อหาไม่ได้"
    },
    {
      "q": "อุปกรณ์ MFA ประเภทใดที่เป็น physical security key เช่น YubiKey และรองรับหลาย user ในกุญแจเดียว?",
      "options": [
        "Virtual MFA device",
        "SMS text message",
        "Universal 2nd Factor (U2F) Security Key",
        "Email OTP"
      ],
      "answerIndex": 2,
      "explanation": "U2F Security Key (เช่น YubiKey จาก Yubico) เป็น physical device ที่รองรับหลาย root/IAM users ในกุญแจเดียว ส่วน Virtual MFA เป็นแอปบนมือถือ"
    },
    {
      "q": "ใน Shared Responsibility Model สำหรับ IAM ข้อใดเป็นความรับผิดชอบของลูกค้า (customer)?",
      "options": [
        "ดูแล infrastructure ที่ IAM รันอยู่",
        "ทำ compliance validation ของ IAM",
        "ทำ vulnerability analysis ของ IAM service",
        "จัดการ users/roles/policies เปิด MFA และทำ least privilege"
      ],
      "answerIndex": 3,
      "explanation": "ลูกค้ารับผิดชอบการบริหาร users/groups/roles/policies, การเปิด MFA, หมุน key, และทำ least privilege ส่วน AWS ดูแล infrastructure, configuration/vulnerability analysis และ compliance ของตัว IAM"
    },
    {
      "q": "ต้องการ audit ทั้งบัญชีว่า user แต่ละคนเปิด MFA หรือยัง และ access key ถูกหมุนครั้งล่าสุดเมื่อไหร่ ควรใช้อะไร?",
      "options": [
        "Access Advisor",
        "IAM Credentials Report",
        "Trusted Advisor เท่านั้น",
        "VPC Flow Logs"
      ],
      "answerIndex": 1,
      "explanation": "Credentials Report เป็นรายงานระดับ account ดาวน์โหลดเป็น CSV แสดงสถานะ credentials ของ users ทั้งหมด (password, MFA, access key last used/rotated) เหมาะกับการ audit ทั้งบัญชี"
    },
    {
      "q": "Policy มี \"Resource\": \"arn:aws:s3:::my-bucket\" และ Action \"s3:GetObject\" แต่เข้าถึง object ไม่ได้ สาเหตุที่เป็นไปได้มากที่สุดคือ?",
      "options": [
        "ARN ต้องเป็น \"arn:aws:s3:::my-bucket/*\" สำหรับ object-level action",
        "Version ผิด",
        "ต้องเพิ่ม Principal",
        "s3:GetObject ไม่มีอยู่จริง"
      ],
      "answerIndex": 0,
      "explanation": "s3:GetObject เป็น object-level action ต้องระบุ resource เป็น ARN ที่มี /* (arn:aws:s3:::my-bucket/*) ส่วน ARN ของ bucket เปล่าๆ ใช้กับ bucket-level action เช่น s3:ListBucket"
    },
    {
      "q": "หลักการให้สิทธิ์แบบใดที่ AWS แนะนำว่าปลอดภัยที่สุดและมักเป็นคำตอบในข้อสอบเรื่องการออกแบบ permission?",
      "options": [
        "ให้ AdministratorAccess เพื่อความสะดวก",
        "ใช้ \"Action\": \"*\" กับทุก resource",
        "แชร์ root credentials กับทีม",
        "Least privilege - ให้เฉพาะสิทธิ์ที่จำเป็น"
      ],
      "answerIndex": 3,
      "explanation": "Least privilege คือการให้สิทธิ์น้อยที่สุดเท่าที่จำเป็นต่อการทำงาน เป็น best practice หลักของ IAM และมักเป็นคำตอบที่ถูกในข้อสอบเรื่องการออกแบบ permission ที่ปลอดภัย"
    },
    {
      "q": "ในการสวมบท role ข้าม account (cross-account assume role) สิ่งใดเกิดขึ้นกับ identity-based policy เดิมของผู้ใช้?",
      "options": [
        "นำติดไปใช้ร่วมกับสิทธิ์ของ role",
        "ทำให้ assume role ล้มเหลว",
        "เพิ่มสิทธิ์ root โดยอัตโนมัติ",
        "ถูกแทนที่ด้วยสิทธิ์ของ role ที่ assume (ไม่นำของเดิมติดไป)"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อ assume role ผู้ใช้จะใช้สิทธิ์ของ role ที่สวมบทแทน ไม่นำ identity-based policy เดิมของตัวเองติดไป (ยกเว้น session policy ที่จำกัดเพิ่ม) ต่างจากการให้สิทธิ์ผ่าน resource-based policy ที่ใช้สิทธิ์ทั้งสองฝั่งพร้อมกัน"
    },
    {
      "q": "Trust policy ของ IAM Role ทำหน้าที่อะไร?",
      "options": [
        "กำหนดว่าใคร (principal) สวมบท role นี้ได้",
        "กำหนดว่า role ทำ action อะไรได้บ้าง",
        "เข้ารหัส credentials ของ role",
        "กำหนด region ที่ role ใช้ได้"
      ],
      "answerIndex": 0,
      "explanation": "Trust policy (assume role policy) กำหนด principal ที่ได้รับอนุญาตให้ assume role ผ่าน sts:AssumeRole ส่วนสิทธิ์ที่ role ทำได้กำหนดใน permissions policy ที่แยกต่างหาก"
    },
    {
      "q": "คำสั่ง AWS CLI ใดใช้ตรวจสอบว่า request ปัจจุบันกำลังใช้ identity ใด (debug ว่า EC2 ใช้ role ถูกหรือไม่)?",
      "options": [
        "aws iam list-users",
        "aws ec2 describe-instances",
        "aws iam get-account-summary",
        "aws sts get-caller-identity"
      ],
      "answerIndex": 3,
      "explanation": "aws sts get-caller-identity คืนค่า account, user/role ARN และ user ID ของ identity ที่กำลังเรียก API ใช้ debug ได้ดีว่ากำลังใช้ role/user ตัวไหนอยู่"
    },
    {
      "q": "S3 bucket ในบัญชีเดียวกับ user — user มี identity-based policy ไม่ได้ allow s3:GetObject แต่ bucket policy (resource-based) allow s3:GetObject ให้ user นั้น ผลลัพธ์คือ (ไม่มี explicit deny ที่ใด)?",
      "options": [
        "เข้าถึงได้ เพราะ resource-based policy allow",
        "เข้าถึงไม่ได้ ต้อง allow ทั้งสองฝั่ง",
        "เกิด error",
        "เข้าถึงได้เฉพาะถ้าใช้ root"
      ],
      "answerIndex": 0,
      "explanation": "สำหรับการเข้าถึงภายใน account เดียวกัน ขอแค่ identity-based หรือ resource-based policy ฝั่งใดฝั่งหนึ่ง allow ก็เข้าถึงได้ ตราบใดที่ไม่มี explicit deny ในชั้นใดเลย"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับ AWS Managed Policy?",
      "options": [
        "AWS สร้างและดูแล และอาจอัปเดต permission ให้เมื่อมีบริการ/feature ใหม่",
        "เราแก้ไขเนื้อหาได้อิสระ",
        "ใช้ได้กับ identity เดียวเท่านั้น",
        "ไม่สามารถผูกกับ role ได้"
      ],
      "answerIndex": 0,
      "explanation": "AWS Managed Policy สร้างและดูแลโดย AWS เราแก้เนื้อหาไม่ได้ แต่ AWS อาจอัปเดต permission ให้เมื่อมีบริการ/feature ใหม่ และนำมาใช้ซ้ำกับหลาย identity ได้"
    },
    {
      "q": "Inline Policy แตกต่างจาก Managed Policy อย่างไรที่สำคัญที่สุด?",
      "options": [
        "Inline ผูกกับ identity เดียวแบบ 1:1 และลบ identity แล้ว policy หายไปด้วย",
        "Inline นำมาใช้ซ้ำหลาย identity ได้ดีกว่า",
        "Inline มี versioning ในตัว",
        "Inline จัดการโดย AWS"
      ],
      "answerIndex": 0,
      "explanation": "Inline Policy ผูกตรงกับ identity เดียวแบบ 1:1 นำกลับมาใช้ซ้ำไม่ได้ และเมื่อลบ identity policy ก็หายไปด้วย ต่างจาก managed policy ที่ใช้ซ้ำได้และคงอยู่แยกจาก identity"
    },
    {
      "q": "ต้องการบังคับให้รหัสผ่าน IAM user หมดอายุทุก 90 วันและห้ามใช้รหัสเดิมซ้ำ ควรตั้งอะไร?",
      "options": [
        "MFA เท่านั้น",
        "Account password policy (custom)",
        "Permission boundary",
        "SCP ที่บล็อก iam:ChangePassword"
      ],
      "answerIndex": 1,
      "explanation": "**Account password policy** เป็นที่ตั้ง expiration และ reuse prevention ของรหัสผ่าน IAM user ได้ ส่วน MFA เป็นการยืนยันตัวตนเพิ่ม ไม่ได้กำหนดอายุรหัส และ policy นี้ **ไม่มีผลกับ root user หรือ access keys**"
    },
    {
      "q": "ข้อใดเกี่ยวกับ MFA ใน IAM ที่ตรงกับเอกสาร AWS ปัจจุบัน?",
      "options": [
        "รองรับ SMS text message MFA เป็นตัวเลือกหลัก",
        "ลงทะเบียน MFA device ได้ครั้งละ 1 เครื่องต่อ user เท่านั้น",
        "รองรับ passkeys/security keys และ authenticator app และลงทะเบียนได้สูงสุด 8 devices",
        "MFA ใช้ได้เฉพาะกับ root user"
      ],
      "answerIndex": 2,
      "explanation": "AWS รองรับ passkeys/security keys (FIDO), virtual authenticator app และ hardware TOTP token ลงทะเบียนได้สูงสุด **8 devices** ต่อ root/IAM user ส่วน **SMS MFA เลิกรองรับแล้ว**"
    },
    {
      "q": "นักพัฒนาต้องการลองรันคำสั่ง AWS CLI อย่างรวดเร็วจาก Console โดยไม่ติดตั้งอะไรและไม่ต้องสร้าง access key ควรใช้อะไร?",
      "options": [
        "AWS CloudShell",
        "EC2 Instance Connect",
        "AWS Cloud9 ที่ฝัง access key",
        "SSH ไปที่ bastion host"
      ],
      "answerIndex": 0,
      "explanation": "CloudShell เป็น browser-based shell ที่มี CLI ติดตั้งแล้วและใช้ credentials ของ identity ที่ sign in อยู่ จึงไม่ต้องตั้ง `aws configure`"
    },
    {
      "q": "ข้อมูลใน $HOME ของ AWS CloudShell มีลักษณะอย่างไร?",
      "options": [
        "เก็บถาวรไม่จำกัดและใช้ร่วมทุก region",
        "เก็บ 1 GB ต่อ region และถูกลบหากไม่ใช้งาน region นั้นเกิน 120 วัน",
        "หายทุกครั้งที่ session หมดเวลา",
        "เก็บใน S3 bucket ของผู้ใช้"
      ],
      "answerIndex": 1,
      "explanation": "CloudShell ให้ persistent storage **1 GB ต่อ region** ฟรี เก็บไว้ **120 วัน** หลัง session สุดท้ายของ region นั้น (หมดเวลาเมื่อ idle 20-30 นาที ไม่ได้ลบข้อมูล)"
    },
    {
      "q": "IAM user หนึ่งคนมี access key ได้สูงสุดกี่ชุด และเหตุผลที่เป็นเช่นนั้นคืออะไร?",
      "options": [
        "1 ชุด เพื่อความปลอดภัย",
        "2 ชุด เพื่อให้หมุน key (rotation) ได้โดยไม่ downtime",
        "5 ชุด สำหรับแต่ละ region",
        "ไม่จำกัด"
      ],
      "answerIndex": 1,
      "explanation": "IAM user มี access key ได้ 2 ชุด เพื่อสร้างชุดใหม่ สลับแอปไปใช้ แล้ว deactivate/ลบชุดเก่า"
    },
    {
      "q": "ผู้ดูแลต้องเปิด console หลาย identity พร้อมกันใน browser เดียว ข้อใดถูกต้อง?",
      "options": [
        "ทำไม่ได้ ต้องใช้ browser แยกเสมอ",
        "เปิด multi-session ได้สูงสุด 5 identities พร้อมกัน ต้อง opt-in",
        "เปิดได้ไม่จำกัดโดย default",
        "ใช้ได้เฉพาะ IAM user ใน account เดียวกัน"
      ],
      "answerIndex": 1,
      "explanation": "Console multi-session รองรับสูงสุด 5 identities (root/IAM/federated role ต่าง account ได้) ต้อง opt-in ผ่าน \"Turn on multi-session\""
    }
  ],
  "midQuestions": [
    {
      "q": "บริษัทสตาร์ทอัพเพิ่งเปิดบัญชี AWS ใหม่ และ developer 6 คนกำลังใช้ email/password ของ root account ร่วมกันเพื่อสร้าง resource ทุกวัน ทีม security ต้องการแก้ปัญหานี้ตาม **AWS best practice** โดยแต่ละคนยังทำงานได้เหมือนเดิม ควรทำอย่างไร?",
      "options": [
        "สร้าง IAM user ชื่อ developers หนึ่งตัว แชร์ให้ทั้ง 6 คน และเปิด MFA บน user นั้น",
        "คงใช้ root account ต่อ แต่เปิด MFA บน root และเปลี่ยน password ทุก 30 วัน และให้ทุกคนใช้ร่วมกันผ่านการ sign in ครั้งเดียว",
        "สร้าง access key ของ root account แจกให้แต่ละคนใช้ผ่าน AWS CLI แทนการเข้า Console",
        "สร้าง IAM user ให้แต่ละคน ใส่เข้า group ที่มี policy ตามหน้าที่ และเลิกใช้ root ในงานประจำวัน"
      ],
      "answerIndex": 3,
      "explanation": "best practice คือ **หนึ่งคน = หนึ่ง IAM user**, จัดสิทธิ์ผ่าน **Groups** และ **ไม่ใช้ root** ในงานประจำวัน · การแชร์ IAM user เดียวผิดหลักห้ามแชร์ user และ audit รายคนไม่ได้ · root ยังมีสิทธิ์เต็มแม้มี MFA จึงไม่ควรใช้ประจำ · access key ของ root เสี่ยงที่สุดและยังเป็นการแชร์ root อยู่ดี"
    },
    {
      "q": "ทีม platform ต้องการจัดสิทธิ์แบบลำดับชั้น โดยมี group `Engineering` ที่ครอบ group ย่อย `Backend` และ `Frontend` เพื่อให้สิทธิ์จาก Engineering ไหลลงไปยัง group ย่อยอัตโนมัติ Developer บางคนอยู่ทั้ง Backend และ Frontend ข้อใดคือวิธีที่ **ทำได้จริงใน IAM**?",
      "options": [
        "แนบ policy ร่วมไว้ทั้ง Backend และ Frontend แล้วให้ user อยู่ได้หลาย group พร้อมกัน",
        "เพิ่ม group Backend และ Frontend เป็นสมาชิกของ group Engineering ให้สิทธิ์สืบทอดลงไป",
        "สร้าง IAM role ชื่อ Engineering แล้วเพิ่ม group ย่อยทั้งสองเข้าไปเป็นสมาชิกของ role",
        "ย้าย user ที่อยู่สองทีมออกจาก group ทั้งหมด เพราะ user อยู่ได้เพียง group เดียว"
      ],
      "answerIndex": 0,
      "explanation": "IAM Group บรรจุได้ **เฉพาะ users** — **nest group ไม่ได้** แต่ user หนึ่งคน **อยู่ได้หลาย group** (หรือไม่อยู่ group ใดเลยก็ได้) จึงต้องแนบ policy ร่วมเอง (ใช้ customer managed policy ตัวเดียวแนบสอง group ได้) · group ซ้อน group ทำไม่ได้ · role ไม่มีสมาชิกเป็น group · user ไม่ได้จำกัดอยู่ group เดียว"
    },
    {
      "q": "Developer เขียน policy ให้ Lambda อ่านไฟล์จาก bucket `reports` โดยใส่ `\"Action\": [\"s3:ListBucket\",\"s3:GetObject\"]` และ `\"Resource\": \"arn:aws:s3:::reports\"` ผลคือ list ได้แต่ GetObject ได้ AccessDenied ต้องแก้ให้ทำงานได้โดยยึด **least privilege** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน Resource เป็น `\"*\"` เพื่อให้ครอบคลุมทั้ง bucket และ object ทุกตัว",
        "เพิ่ม `arn:aws:s3:::reports/*` ใน Resource คู่กับ ARN ของ bucket เดิม",
        "เปลี่ยน Action เป็น `s3:*` บน ARN `arn:aws:s3:::reports` ตัวเดิม",
        "เพิ่ม Principal ของ Lambda execution role ลงใน identity-based policy นี้"
      ],
      "answerIndex": 1,
      "explanation": "`s3:ListBucket` ใช้ ARN ระดับ **bucket** (`arn:aws:s3:::reports`) แต่ `s3:GetObject` ต้องใช้ ARN ระดับ **object** (`arn:aws:s3:::reports/*`) · Resource `*` ทำงานได้แต่ให้สิทธิ์ทุก bucket ผิด least privilege · `s3:*` บน ARN bucket ยังไม่ครอบ object และให้สิทธิ์เกิน · identity-based policy **ไม่มี Principal** (มีเฉพาะ resource-based policy)"
    },
    {
      "q": "ทีม security ตรวจ policy JSON ที่ developer ส่งมาเพื่อแนบกับ IAM role ของแอปและพบว่ามีฟิลด์ `\"Principal\": {\"AWS\": \"arn:aws:iam::111122223333:root\"}` อยู่ใน statement ซึ่งทำให้สร้าง policy ไม่สำเร็จ ต้องการให้ role ได้สิทธิ์ตามเดิม ควรแก้อย่างไร?",
      "options": [
        "เปลี่ยน Version ของ policy เป็นวันที่ปัจจุบันเพื่อให้ validator ยอมรับฟิลด์ Principal",
        "ย้ายฟิลด์ Principal ไปไว้ใน Condition block ด้วย key `aws:PrincipalArn`",
        "ลบ Principal ออก เพราะ identity-based policy ใช้ principal คือ identity ที่แนบอยู่",
        "เปลี่ยน Principal เป็น `\"*\"` เพื่อให้ validator ยอมรับ policy ได้"
      ],
      "answerIndex": 2,
      "explanation": "**Principal** ใช้เฉพาะใน **resource-based policy** (เช่น S3 bucket policy, trust policy) ส่วน identity-based policy ไม่ระบุ Principal เพราะ principal คือ identity ที่แนบ · Version ต้องเป็น **2012-10-17** ไม่ใช่วันที่ปัจจุบัน · การย้ายไป Condition เปลี่ยนความหมายและไม่จำเป็น · `\"*\"` ก็ยังเป็น Principal ซึ่งไม่ได้ใน identity-based policy"
    },
    {
      "q": "องค์กรมี permission ชุดเดียวกันที่ต้องแนบกับ IAM role 15 ตัวของหลาย microservice และต้องการ **แก้ไขได้เอง มี version และ rollback ได้** เมื่อแก้ผิดพลาด ควรใช้ policy ประเภทใด?",
      "options": [
        "Inline policy เนื้อหาเดียวกันใส่ในแต่ละ role ทั้ง 15 ตัว",
        "AWS managed policy ที่ใกล้เคียงที่สุด แล้วแก้ไขเนื้อหาเพิ่ม",
        "Inline policy บน role หลักหนึ่งตัวแล้วอ้างอิงจาก role อื่น",
        "Customer managed policy แนบกับ role ทั้ง 15 ตัว"
      ],
      "answerIndex": 3,
      "explanation": "**Customer managed policy** ใช้ซ้ำหลาย identity ได้ แก้เองได้ และเก็บ **ได้ถึง 5 versions** พร้อม rollback · inline policy ผูก 1:1 ต้องแก้ทีละ role และไม่มี versioning · AWS managed policy **แก้ไขเนื้อหาไม่ได้** · inline policy อ้างอิงข้าม role ไม่ได้"
    },
    {
      "q": "แอปบน EC2 ต้องเขียนลง DynamoDB table เดียว ทีมต้องการให้ permission นี้ **ผูกแน่นกับ role ของแอปนี้เท่านั้น** ไม่ให้ใครนำไปแนบกับ identity อื่นโดยไม่ตั้งใจ และเมื่อลบ role ทิ้ง permission ต้องหายไปด้วย ควรใช้ policy แบบใด?",
      "options": [
        "Inline policy ที่ฝังอยู่ใน IAM role ของแอปนั้นโดยตรง",
        "Customer managed policy แนบกับ role และ tag ว่าใช้กับแอปนี้เท่านั้น",
        "AWS managed policy AmazonDynamoDBFullAccess แนบกับ role ของแอปนั้น",
        "Permissions boundary ที่อนุญาต dynamodb:PutItem บน table นั้นเท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "**Inline policy** มีความสัมพันธ์ **1:1** กับ identity นำไปใช้ซ้ำไม่ได้ และถูกลบไปพร้อม identity · customer managed policy ใช้ซ้ำได้และยังอยู่หลังลบ role (tag ไม่บังคับอะไร) · AmazonDynamoDBFullAccess ให้สิทธิ์เกินและเป็น policy ใช้ร่วม · permissions boundary แค่จำกัดเพดาน ไม่ได้ให้สิทธิ์เอง"
    },
    {
      "q": "IAM user คนหนึ่งอยู่ใน group ที่มี policy `Allow s3:*` บนทุก bucket แต่ user นั้นมี inline policy `Deny s3:DeleteObject` บน `arn:aws:s3:::finance/*` และ bucket policy ของ finance ระบุ Allow s3:DeleteObject ให้ user นี้ด้วย เมื่อ user ลบ object ใน finance ผลลัพธ์คืออะไร?",
      "options": [
        "ลบได้ เพราะ resource-based policy ของ bucket มีลำดับสูงกว่า identity-based policy",
        "ถูกปฏิเสธ เพราะ explicit deny ชนะ allow ทุกแหล่งไม่ว่าจะมาจาก policy ใด",
        "ลบได้ เพราะมี Allow สองแหล่ง (group และ bucket policy) มากกว่า Deny ที่มีแหล่งเดียว",
        "ลบได้ เพราะ policy ที่แนบผ่าน group มีลำดับสูงกว่า inline policy ของ user"
      ],
      "answerIndex": 1,
      "explanation": "ลำดับการตัดสินคือ **Explicit Deny > Explicit Allow > Implicit Deny** — Deny ที่ตรงคำขอชนะเสมอ · resource-based policy ไม่ได้มีลำดับเหนือ explicit deny · จำนวน Allow ไม่มีผล นับไม่ได้ · ไม่มีลำดับระหว่าง group policy กับ inline policy ทุกชั้นถูกรวมกันแล้ว deny ชนะ"
    },
    {
      "q": "Developer ใน account A ต้องอ่าน object จาก S3 bucket ใน account B โดย bucket policy ของ B อนุญาต `s3:GetObject` ให้ IAM user ของ developer แล้ว แต่ยังได้ AccessDenied ทีมต้องการให้ใช้ได้ **โดยไม่ต้อง assume role** ควรแก้ที่ใด?",
      "options": [
        "สร้าง IAM role ใน account B ให้ user assume แล้วเรียก GetObject ด้วย role นั้น",
        "เพิ่ม Principal ของ account A เป็น `\"*\"` ใน bucket policy ของ account B",
        "เพิ่ม identity-based policy ใน account A ให้ user มี s3:GetObject บน bucket ของ B",
        "ตั้ง S3 Object Ownership เป็น bucket owner enforced ใน bucket ของ account B"
      ],
      "answerIndex": 2,
      "explanation": "การเข้าถึง **ข้าม account** ผ่าน resource-based policy ต้องได้รับอนุญาตจาก **ทั้งสองฝั่ง**: bucket policy ฝั่ง B และ identity-based policy ฝั่ง A (ในบัญชีเดียวกันขอแค่ฝั่งใดฝั่งหนึ่งก็พอ) · assume role ใช้ได้แต่ขัดเงื่อนไขโจทย์ · Principal `*` เปิดให้ทุกคนเข้าถึงและไม่แก้ฝั่ง A · Object Ownership ควบคุมความเป็นเจ้าของ object/ACL ไม่ได้เพิ่มสิทธิ์ให้ user ฝั่ง A"
    },
    {
      "q": "IAM user ใน account เดียวกันกับ SQS queue ไม่มี identity-based policy ใดที่อนุญาต `sqs:SendMessage` แต่ queue policy ระบุ Allow `sqs:SendMessage` ให้ ARN ของ user นี้โดยตรง และไม่มี deny ใดเลย เมื่อ user ส่ง message ผลลัพธ์คืออะไร?",
      "options": [
        "ส่งไม่ได้ เพราะต้องมี allow จากทั้ง identity-based และ resource-based policy เสมอ",
        "ส่งไม่ได้ เพราะ resource-based policy ใช้อนุญาตได้เฉพาะ principal จาก account อื่น",
        "ส่งได้เฉพาะเมื่อ user assume role ที่มีสิทธิ์ SQS ก่อนส่ง message",
        "ส่งได้ เพราะใน account เดียวกัน allow จาก resource-based policy อย่างเดียวก็เพียงพอ"
      ],
      "answerIndex": 3,
      "explanation": "สำหรับ resource ใน **account เดียวกัน** ขอแค่ **identity-based หรือ resource-based อย่างใดอย่างหนึ่ง allow** (และไม่มี explicit deny) ก็เข้าถึงได้ · การต้อง allow ทั้งสองฝั่งเป็นกฎของกรณี **ข้าม account** · resource-based policy ระบุ principal ใน account เดียวกันได้ · ไม่จำเป็นต้อง assume role"
    },
    {
      "q": "ทีม security พบว่าพนักงานหลายคนโดน phishing ขโมย password และโค้ด TOTP ต้องการให้ IAM user ที่มีสิทธิ์สูงใช้ MFA แบบ **phishing-resistant** ตามที่ AWS แนะนำเป็นอันดับแรก และให้แต่ละคนลงทะเบียนอุปกรณ์สำรองไว้ด้วย ควรเลือกแนวทางใด?",
      "options": [
        "ใช้ passkey หรือ FIDO security key และลงทะเบียนหลายอุปกรณ์ต่อ user (สูงสุด 8)",
        "ใช้ virtual authenticator app แบบ TOTP และลงทะเบียนแอปในโทรศัพท์สองเครื่อง",
        "ใช้ hardware TOTP key fob ต่อ user หนึ่งอัน เพราะ user ลงทะเบียน MFA ได้เพียงอุปกรณ์เดียว",
        "เปิด SMS MFA ส่งรหัสเข้าโทรศัพท์มือถือของพนักงานแต่ละคนทุกครั้งที่ login"
      ],
      "answerIndex": 0,
      "explanation": "**Passkeys/FIDO security keys** เป็น MFA แบบ **phishing-resistant** ที่ AWS แนะนำอันดับแรก และ root/IAM user ลงทะเบียน MFA ได้ **สูงสุด 8 devices** (เดิม 1) · TOTP app ยังถูก phish รหัสได้ · hardware TOTP ก็เป็นรหัสที่ phish ได้ และข้อจำกัด 1 อุปกรณ์เป็นค่าเดิม · **SMS MFA AWS เลิกรองรับแล้ว**"
    },
    {
      "q": "Developer ใช้ YubiKey (FIDO security key) เป็น MFA ของ IAM user และต้องการเรียก `aws sts get-session-token --serial-number ... --token-code ...` เพื่อขอ temporary credentials ที่ผ่าน MFA สำหรับ script แต่ทำไม่ได้ ข้อใดอธิบายและแก้ปัญหาได้ถูกต้อง?",
      "options": [
        "ต้องเปิดใช้ security key ผ่าน `aws iam enable-mfa-device` จาก CLI ก่อนจึงจะใช้ได้",
        "security key ส่ง token code เข้า STS API ไม่ได้ ให้ลงทะเบียน TOTP MFA เพิ่มสำหรับ CLI",
        "เรียก `aws sts assume-role` แทน เพราะ AssumeRole รับ security key ผ่าน `--serial-number` ได้",
        "ต้องเพิ่ม `--duration-seconds 43200` เพราะ session ของ security key ต้องยาว 12 ชั่วโมง"
      ],
      "answerIndex": 1,
      "explanation": "ตาม docs **passkey/security key ใช้ได้เฉพาะ Console** ไม่รองรับ AWS CLI/API และไม่ใช้กับ MFA-protected API operations จึงต้องใช้ MFA แบบ TOTP สำหรับ `get-session-token` (user ลงทะเบียนได้หลายอุปกรณ์ สูงสุด 8) · security key เปิดได้จาก **Console เท่านั้น** ไม่ใช่ CLI/API · AssumeRole ก็ใช้ security key ไม่ได้เช่นกัน · duration ไม่เกี่ยวกับชนิดอุปกรณ์"
    },
    {
      "q": "แอป Python รันบน EC2 instance และต้องอัปโหลดไฟล์ไป S3 ปัจจุบัน developer รัน `aws configure` ใส่ access key ของ IAM user ไว้บนเครื่อง ทีม security ต้องการกำจัด long-term credentials ออกจาก instance **โดยไม่แก้โค้ดของแอป** ควรทำอย่างไร?",
      "options": [
        "ย้าย access key ไปไว้ใน environment variables ของ instance แทนไฟล์ credentials",
        "หมุน access key ทุก 30 วันและเก็บ secret ไว้ใน user data script ของ instance",
        "Attach IAM role (instance profile) ให้ instance แล้วลบไฟล์ credentials ออก SDK จะใช้ role เอง",
        "สร้าง IAM user ใหม่ที่มีสิทธิ์เฉพาะ s3:PutObject แล้วใส่ key ของ user นั้นแทน"
      ],
      "answerIndex": 2,
      "explanation": "บน EC2 ให้ใช้ **IAM Role ผ่าน instance profile** — SDK/CLI หา credentials ตาม **credential chain** (env vars → credentials file → instance role) จึงใช้ role อัตโนมัติเมื่อไม่มี key อื่น โดยไม่ต้องแก้โค้ด · env vars ยังเป็น long-term key · rotate ช่วยลดความเสี่ยงแต่ key ยังอยู่บนเครื่อง และ user data อ่านได้ง่าย · user ใหม่สิทธิ์น้อยลงแต่ยังเป็น access key ถาวร"
    },
    {
      "q": "แอปบน EC2 ใช้ IAM role อยู่ และต้องเพิ่มสิทธิ์อ่าน SQS queue ใหม่ทันทีระหว่างที่ instance กำลังให้บริการ production ทีมต้องการให้สิทธิ์ใหม่มีผล **โดยไม่มี downtime** ควรทำอย่างไร?",
      "options": [
        "แก้ policy ของ role แล้ว reboot instance เพื่อให้ IMDS ออก credentials ชุดใหม่",
        "สร้าง role ใหม่ที่มีสิทธิ์ SQS แล้ว launch instance ใหม่มาแทนตัวเดิม",
        "แก้ trust policy ของ role ให้เพิ่ม sqs.amazonaws.com เป็น principal ที่ assume ได้",
        "แก้ permissions policy ของ role ที่ผูกอยู่ โดยไม่ต้อง restart instance"
      ],
      "answerIndex": 3,
      "explanation": "การแก้ permission ของ role ที่ผูกกับ EC2 **ไม่ต้อง restart หรือสร้าง instance ใหม่** (การเปลี่ยนแปลง IAM แพร่กระจายใช้เวลาสั้น ๆ ตาม eventual consistency) · reboot ไม่จำเป็นและทำให้เกิด downtime · launch ใหม่ทำงานได้แต่ไม่จำเป็นและเพิ่มงาน · trust policy กำหนดว่า **ใคร assume role ได้** ไม่ใช่สิทธิ์ที่ role ทำได้"
    },
    {
      "q": "Developer สร้าง IAM role ผ่าน AWS CLI ด้วย trust policy ที่ให้ `ec2.amazonaws.com` assume ได้ และแนบ permissions policy แล้ว แต่ตอน launch EC2 ใน console กลับเลือก role นี้ไม่ได้ (ไม่ปรากฏในรายการ) ทั้งที่ role ที่สร้างผ่าน console ปรากฏปกติ ควรแก้อย่างไร?",
      "options": [
        "สร้าง instance profile ด้วย CLI แล้วเพิ่ม role นั้นเข้าไปใน instance profile",
        "เพิ่ม `lambda.amazonaws.com` ใน trust policy เพราะ console ต้องการ principal มากกว่าหนึ่งตัว",
        "แนบ AWS managed policy AmazonEC2FullAccess เพิ่มให้ role เพื่อให้ EC2 มองเห็น",
        "สร้าง role ใหม่ผ่าน console เพราะ role ที่สร้างด้วย CLI ใช้กับ EC2 ไม่ได้เลย"
      ],
      "answerIndex": 0,
      "explanation": "role ที่ใช้กับ EC2 ถูกส่งผ่าน **Instance Profile** — console สร้างให้อัตโนมัติ แต่ **ผ่าน CLI ต้องสร้างเอง** และ add role เข้าไป · principal เพิ่มเติมไม่เกี่ยวข้อง · permissions policy ไม่มีผลต่อการแสดงใน launch wizard · role ที่สร้างผ่าน CLI ใช้กับ EC2 ได้ ขอแค่มี instance profile ครอบ ไม่ต้องสร้างใหม่"
    },
    {
      "q": "ทีม security ต้องการรายงานไฟล์เดียวสำหรับ audit ทั้ง account ว่า IAM user ทุกคนเปิด MFA หรือไม่ access key ถูกหมุนและใช้ล่าสุดเมื่อไร เพื่อส่งให้ auditor ภายนอก **โดยไม่เพิ่มบริการอื่น** ควรใช้เครื่องมือใด?",
      "options": [
        "IAM Access Advisor ของแต่ละ user แล้วรวบรวมผลด้วยมือ",
        "IAM Credentials Report ที่ดาวน์โหลดเป็นไฟล์ CSV ระดับ account",
        "AWS CloudTrail event history กรองเฉพาะ event ของ IAM",
        "AWS Config rules (iam-user-mfa-enabled, access-keys-rotated) แล้วดูผล compliance"
      ],
      "answerIndex": 1,
      "explanation": "**Credentials Report** เป็นรายงาน **ระดับ account** แบบ **CSV** แสดงสถานะ password, MFA, access key rotation/last used ของทุก user · Access Advisor เป็นระดับ **user/role** แสดง service last accessed ไม่ใช่สถานะ MFA/key · CloudTrail เป็น log การเรียก API ไม่ใช่สรุปสถานะ credentials · AWS Config เป็นบริการเพิ่มเติมซึ่งขัดโจทย์ และให้ผล compliance ไม่ใช่ไฟล์รายงานเดียว"
    },
    {
      "q": "IAM role ของ data pipeline ถูกแนบ policy ที่ให้สิทธิ์ 20 services มานานหลายปี ทีมต้องการ **ตัดสิทธิ์ที่ไม่เคยถูกใช้** ออกตามหลัก least privilege โดยดูจากข้อมูลจริงว่า role นี้เรียก service ใดครั้งล่าสุดเมื่อไร ควรดูจากที่ใด?",
      "options": [
        "Credentials Report ของ account ซึ่งแสดงการใช้งานล่าสุดของแต่ละ service",
        "Trust policy ของ role ซึ่งระบุว่า service ใดถูกใช้งานจริงในช่วงที่ผ่านมา",
        "Access Advisor ของ role นั้น ซึ่งแสดง service ที่ได้สิทธิ์และเวลา last accessed",
        "คำสั่ง `aws sts get-caller-identity` บนเครื่องที่ pipeline ใช้ role นั้นอยู่"
      ],
      "answerIndex": 2,
      "explanation": "**Access Advisor** (ระดับ user/role) แสดง service permissions ที่ได้รับและ **last accessed** ช่วยตัดสิทธิ์ที่ไม่ใช้ · Credentials Report เน้นสถานะ credentials ของ **users** (password/MFA/key) ไม่ใช่การใช้ service ของ role · trust policy บอกแค่ใคร assume role ได้ · get-caller-identity บอกแค่ identity ที่กำลังใช้ ไม่ใช่ประวัติการใช้ service"
    },
    {
      "q": "Developer ต้องการรันคำสั่ง AWS CLI สองสามคำสั่งเพื่อตรวจ resource ใน account จากเครื่อง laptop ของบริษัทที่ **ห้ามติดตั้งโปรแกรมและห้ามเก็บ access key** ไว้ในเครื่อง โดยใช้สิทธิ์ของ identity ที่ sign in Console อยู่แล้ว ควรใช้อะไร?",
      "options": [
        "ติดตั้ง AWS CLI v2 แบบ portable zip แล้วใช้ named profile ชั่วคราว",
        "Launch EC2 instance ชั่วคราวพร้อม instance role แล้ว SSH เข้าไปรัน CLI",
        "ใช้ AWS SDK เขียน script บน browser โดยใส่ access key ไว้ใน JavaScript",
        "AWS CloudShell จาก Console ซึ่งมี CLI และใช้ credentials ของ identity ที่ login"
      ],
      "answerIndex": 3,
      "explanation": "**CloudShell** เป็น browser-based shell ที่มี AWS CLI ติดตั้งไว้แล้ว และใช้ **credentials ของ identity ที่ sign in** จึงไม่ต้อง `aws configure` · CLI portable ก็ยังเป็นการติดตั้งและต้องมี key · EC2 ชั่วคราวใช้ได้แต่ต้องมี SSH client/key และเพิ่มค่าใช้จ่ายกับงาน · ใส่ access key ใน JavaScript ขัดข้อห้ามและไม่ปลอดภัย"
    },
    {
      "q": "Developer ใช้ AWS CloudShell ใน `us-east-1` เก็บ script ไว้ใน `$HOME` และบางไฟล์ไว้ที่ `/tmp` วันรุ่งขึ้นเปิด CloudShell ใน `eu-west-1` แล้วหา script ไม่เจอ ต้องการให้ script **ยังอยู่ในครั้งต่อไป** ควรทำอย่างไร?",
      "options": [
        "เปิด CloudShell ใน us-east-1 อีกครั้ง และเก็บไฟล์ไว้ใต้ $HOME เท่านั้น",
        "ย้ายไฟล์ไปไว้ที่ /tmp เพราะ /tmp ถูกแชร์ระหว่างทุก region ของ CloudShell",
        "เปิด CloudShell VPC environment เพราะมี persistent storage ใหญ่กว่าแบบปกติ",
        "เปิด multi-session ใน Console เพื่อให้ CloudShell ทุก region ใช้ storage ร่วมกัน"
      ],
      "answerIndex": 0,
      "explanation": "CloudShell เป็น **region-specific** มี **persistent storage 1 GB ต่อ region ที่ `$HOME`** (เก็บ 120 วันหลัง session สุดท้าย) ส่วนนอก `$HOME` หายเมื่อจบ session · /tmp ไม่ persistent และไม่แชร์ข้าม region · **VPC environment ไม่มี persistent storage** · multi-session เป็นการ sign in หลาย identity ไม่เกี่ยวกับ storage ของ CloudShell"
    },
    {
      "q": "Service account ของระบบ CI ใช้ IAM user ที่มี access key ใช้งานอยู่หนึ่งชุด ทีมต้องการ **rotate access key โดยไม่ทำให้ pipeline หยุดทำงาน** แม้ชั่วขณะ ควรทำตามขั้นตอนใด?",
      "options": [
        "ลบ key เดิมก่อน แล้วสร้างชุดใหม่และอัปเดต pipeline ให้ใช้ทันทีหลังสร้าง",
        "สร้าง key ชุดที่สอง อัปเดต pipeline ให้ใช้ชุดใหม่ deactivate ชุดเก่า แล้วจึงลบ",
        "สร้าง IAM user ใหม่พร้อม key ชุดใหม่ แล้วลบ user เดิมก่อนที่ pipeline จะสลับมาใช้",
        "ขอให้ AWS หมุน secret access key ของ key เดิมโดยคง Access Key ID เดิมไว้"
      ],
      "answerIndex": 1,
      "explanation": "IAM user มี access key ได้ **สูงสุด 2 ชุด** เพื่อให้ rotate ได้: **สร้างใหม่ → เปลี่ยนแอป → deactivate เก่า → ลบ** (deactivate ก่อนลบเพื่อ rollback ได้) · ลบก่อนทำให้ pipeline ล้มช่วงหนึ่ง · user ใหม่เปลี่ยน identity และสิทธิ์ต้องย้ายตาม ทั้งยังลบ user เดิมก่อนตรวจผล · AWS ไม่มีการหมุน secret โดยคง key ID เดิม"
    },
    {
      "q": "Developer ทำ Secret Access Key ของตัวเองหาย แต่ยังจำ Access Key ID ได้ และต้องใช้ CLI ทำงานต่อวันนี้ ต้องการแก้ปัญหาให้เร็วที่สุดโดย **ปลอดภัย** ควรทำอย่างไร?",
      "options": [
        "ขอให้ administrator ดู Secret Access Key เดิมจาก IAM console แล้วส่งให้",
        "เรียก `aws iam get-access-key-last-used` เพื่อดึง Secret Access Key กลับคืนมา",
        "สร้าง access key ชุดใหม่ อัปเดต CLI แล้ว deactivate และลบชุดเดิม",
        "ใช้ Access Key ID เพียงอย่างเดียวกับ CLI เพราะ secret จำเป็นเฉพาะ Console"
      ],
      "answerIndex": 2,
      "explanation": "**Secret Access Key ดูได้ตอนสร้างครั้งเดียว** ทำหายต้องสร้างชุดใหม่ (มีได้ 2 ชุดพร้อมกัน) แล้ว deactivate/ลบชุดเก่า · admin ก็ดู secret เดิมไม่ได้ · get-access-key-last-used ให้แค่ข้อมูลการใช้งานล่าสุด · CLI ต้องใช้ทั้ง Access Key ID (เหมือน username) และ Secret (เหมือน password)"
    },
    {
      "q": "บริษัทตั้ง custom account password policy ให้รหัสผ่านหมดอายุทุก 90 วัน หลังครบกำหนด IAM user คนหนึ่งยังไม่เปลี่ยนรหัส แต่ script ของเขาที่ใช้ access key ยังเรียก API ได้ปกติ และ root user ก็ไม่ถูกบังคับเปลี่ยนรหัส ข้อใดอธิบายพฤติกรรมนี้ได้ถูกต้อง?",
      "options": [
        "password policy ต้องแนบเป็น IAM policy กับแต่ละ user ก่อนจึงจะบังคับการหมดอายุได้",
        "การหมดอายุของ password มีผลหลัง user sign out จาก Console ครบ 24 ชั่วโมงเท่านั้น",
        "password policy ปิด access key ของ user ให้อัตโนมัติเมื่อรหัสผ่านหมดอายุ แต่ script ยังทำงานได้เพราะ cache ไว้",
        "password policy ใช้กับ password ของ IAM users เท่านั้น ไม่ครอบคลุม access keys และ root user"
      ],
      "answerIndex": 3,
      "explanation": "account password policy **ไม่ครอบคลุม root user และ access keys** — password หมดอายุทำให้ login Console ไม่ได้ แต่ access key ยังใช้ได้ · password policy เป็นการตั้งค่าระดับ account ไม่ต้องแนบรายคน · ไม่มีกฎ 24 ชั่วโมง · password policy ไม่ได้ปิด access key ให้ ต้องหมุนหรือปิดเอง ไม่ใช่เรื่อง cache"
    },
    {
      "q": "หลังเกิด incident ผู้บริหารถามว่าใครรับผิดชอบที่ access key ของ IAM user ไม่ถูกหมุนมา 2 ปีและ role หลายตัวมีสิทธิ์ `\"Action\": \"*\"` ตาม **Shared Responsibility Model** สำหรับ IAM ข้อใดถูกต้อง?",
      "options": [
        "ลูกค้ารับผิดชอบ ทั้งการหมุน key และการกำหนด policy ตาม least privilege",
        "AWS รับผิดชอบ เพราะ IAM เป็น managed service ที่ AWS ต้องบังคับหมุน key ให้",
        "AWS รับผิดชอบการหมุน key ส่วนลูกค้ารับผิดชอบเฉพาะเนื้อหาของ policy",
        "รับผิดชอบร่วมกัน โดย AWS ต้องแจ้งเตือนเมื่อพบ policy ที่ใช้ Action แบบ wildcard"
      ],
      "answerIndex": 0,
      "explanation": "ใน Shared Responsibility Model ของ IAM **ลูกค้า** จัดการ users/groups/roles/policies, เปิด MFA, **หมุน key**, ใช้ **least privilege** · **AWS** ดูแลแค่ infrastructure ของ IAM, configuration/vulnerability analysis และ compliance validation · AWS ไม่ได้หมุน access key ของลูกค้า · AWS ไม่มีหน้าที่ตรวจ wildcard ใน policy ของลูกค้า"
    },
    {
      "q": "แอปบน EC2 ได้ AccessDenied ตอนเขียน S3 ทั้งที่ developer มั่นใจว่าแนบ role ที่ถูกต้องแล้ว สงสัยว่ามี access key เก่าค้างอยู่ใน environment variable ที่ SDK ใช้ก่อน role ต้องการ **ยืนยันว่า request ใช้ identity ใดจริง** ด้วยคำสั่งเดียว ควรรันอะไรบน instance?",
      "options": [
        "`aws iam get-credential-report` เพื่อดูว่า identity ใดเรียก API จาก instance นี้",
        "`aws sts get-caller-identity` เพื่อดู account และ ARN ของ identity ที่ใช้เรียก API",
        "`aws iam list-users` เพื่อหา user ที่มี access key ตรงกับเครื่องนี้",
        "`aws configure list-profiles` เพื่อดูว่า SDK กำลังใช้ role หรือ user อยู่"
      ],
      "answerIndex": 1,
      "explanation": "`aws sts get-caller-identity` บอก **account และ user/role ARN** ที่ request ใช้จริง เหมาะกับ debug credential chain (env vars ถูกใช้ก่อน instance role) · credential report เป็นสถานะ credentials ทั้ง account ไม่ได้บอก identity ของเครื่องนี้ · list-users แสดงแค่รายชื่อ users · list-profiles แสดง named profiles ในไฟล์ config ไม่ได้บอกว่า request ใช้ identity ใดจริง"
    },
    {
      "q": "Developer ทำงานกับ 3 AWS account (dev, staging, prod) จากเครื่องตัวเองผ่าน CLI และมักรันคำสั่งผิด account เพราะใช้ default profile ตัวเดียว ต้องการ **แยก credentials แต่ละ account** และเลือกได้ต่อคำสั่ง ควรตั้งค่าอย่างไร?",
      "options": [
        "รัน `aws configure` ใหม่ทุกครั้งที่สลับ account เพื่อเขียนทับ default profile",
        "ใส่ `--region` คนละ region ให้แต่ละ account เพื่อให้ CLI แยก credentials ให้เอง",
        "ใช้ `aws configure --profile <ชื่อ>` แยกแต่ละ account แล้วระบุ `--profile` ตอนรันคำสั่ง",
        "ใช้ access key ชุดเดียวของ IAM user ใน dev ที่มีสิทธิ์ AdministratorAccess ทั้งสาม account"
      ],
      "answerIndex": 2,
      "explanation": "**Named profile** (`aws configure --profile dev`) เก็บ credentials/region แยกใน `~/.aws/credentials` และ `~/.aws/config` แล้วเลือกด้วย `--profile` · เขียนทับ default ทุกครั้งเสี่ยงผิดพลาดและไม่แยกจริง · `--region` แค่ override region ไม่เปลี่ยน credentials · IAM user เป็นของ account เดียวและให้ AdministratorAccess ผิด least privilege"
    },
    {
      "q": "แอปบนเซิร์ฟเวอร์ on-premises ใช้ credentials ของ IAM user เรียก AssumeRole ข้าม account เพื่อรัน batch job ที่ใช้เวลาประมาณ 3 ชั่วโมงต่อรอบ แต่ credentials หมดอายุหลัง 1 ชั่วโมงทุกครั้ง ทีมต้องการให้ session อยู่ได้ตลอด job **โดยไม่ต้อง refresh credentials กลางทาง** ควรทำอย่างไร?",
      "options": [
        "ตั้ง `--duration-seconds 86400` ตอนเรียก AssumeRole เพื่อขอ session ยาว 24 ชั่วโมง",
        "เปลี่ยนไปใช้ access key ของ IAM user ใน account ปลายทางแทนการ assume role",
        "แก้ trust policy ของ role ให้เพิ่ม Condition ที่ขยายอายุ session เป็น 3 ชั่วโมง",
        "เพิ่ม max session duration ของ role เป็นอย่างน้อย 3 ชั่วโมง แล้วขอด้วย `--duration-seconds`"
      ],
      "answerIndex": 3,
      "explanation": "session ของ role มี **default 1 ชั่วโมง** ขอได้ตั้งแต่ 15 นาทีถึง **max session duration ของ role (1–12 ชั่วโมง)** ต้องปรับค่า max ของ role แล้วขอด้วย `--duration-seconds` (ถ้า assume ต่อกันเป็น role chaining เพดานจะเหลือ 1 ชั่วโมงเสมอ) · 24 ชั่วโมงเกินเพดาน 12 ชั่วโมง · access key ถาวรขัด best practice ข้าม account · trust policy กำหนดว่าใคร assume ได้ ไม่ใช่ตัวตั้งอายุ session"
    },
    {
      "q": "Developer ต้องสลับดู resource ใน account dev และ prod ผ่าน AWS Management Console บ่อย ๆ และเบื่อการ sign out/sign in หรือเปิด Incognito ต้องการเปิด Console ของ **หลาย identity พร้อมกันใน browser เดียว** ด้วยฟีเจอร์ของ AWS เอง ควรทำอย่างไร?",
      "options": [
        "เปิด \"Turn on multi-session\" ใน account menu แล้ว sign in ได้สูงสุด 5 identities",
        "สร้าง IAM user เดียวที่อยู่ทั้งสอง account เพราะ IAM เป็น global service",
        "ใช้ AWS CloudShell เปิดแยกสอง region เพื่อแยก identity ของแต่ละ account",
        "ตั้ง named profile สองชุดใน `~/.aws/config` แล้ว Console จะสลับให้เอง"
      ],
      "answerIndex": 0,
      "explanation": "Console รองรับ **multi-session** sign in ได้ **สูงสุด 5 identities** ใน browser เดียว (root/IAM user/federated role ผสมได้) ต้อง **opt-in** ด้วย Turn on multi-session · IAM global แปลว่าเห็นทุก region ไม่ใช่ข้าม account — user อยู่ได้ account เดียว · CloudShell ใช้ identity เดียวกับที่ sign in · named profile ใช้กับ CLI/SDK ไม่ใช่ Console"
    }
  ],
  "examQuestions": [
    {
      "q": "A startup has just opened a new AWS account. Six developers currently sign in with the root account email and password, which they pass around in a chat tool, to create EC2, S3, and Lambda resources every day. After a resource was deleted and nobody could tell who did it, the CTO asks the security team to change how people access AWS so that it follows **AWS best practices**, everyone can keep doing the same work, and actions can be traced to individuals. What should the team do?",
      "options": [
        "Create a single IAM user named developers for everyone to share, attach policies by job function, and enable MFA on that user for security.",
        "Create an individual IAM user for each person and attach AdministratorAccess directly to every user so that everyone can keep working exactly as before.",
        "Create an individual IAM user for each person, place the users in groups by job function with only the necessary policies attached, enable MFA, and stop using root for daily work.",
        "Keep using the root user, but enable MFA on root, store the password in the team's password manager, and force a password change every 30 days."
      ],
      "answerIndex": 2,
      "explanation": "Individual IAM users in groups with job-based policies provide both accountability through CloudTrail and least privilege, and they end the daily use of root as best practice recommends · A single shared user cannot identify individuals in CloudTrail even with MFA enabled · Individual users who all hold AdministratorAccess violate least privilege and leave the blast radius unchanged · Continuing to use root with MFA and password rotation is still sharing root, which AWS does not recommend and which cannot be traced to individuals"
    },
    {
      "q": "A platform team has 80 employees split into Backend and Frontend teams. Both teams need the same baseline permissions (for example, reading logs in CloudWatch) and different specialized permissions. About 10 developers work on both sides. The team wants to **change the baseline permissions in one place and have the change apply to everyone** without attaching the policy in multiple places. Which approach is actually possible in IAM?",
      "options": [
        "Create Backend and Frontend groups and add both groups as members of the Engineering group so that permissions are inherited down the hierarchy.",
        "Create an IAM role named Engineering with the baseline permissions and add each team's group as a member of that role so that they inherit the permissions together.",
        "Attach the baseline permissions as a permissions boundary on the Engineering group so that the team subgroups automatically share the same ceiling.",
        "Attach the baseline permissions to an Engineering group and add each user to the group for their team as well, because a single user can be a member of multiple groups at the same time."
      ],
      "answerIndex": 3,
      "explanation": "An IAM group can contain only users, and a user can belong to multiple groups at once, so a shared policy can be attached to one group and users can be added to several groups · Nesting a group inside another group is not possible in IAM · A role has no group members because a role is assumed by principals and does not act as a group · A permissions boundary applies to users or roles, not groups, and it is only a ceiling that grants no permissions"
    },
    {
      "q": "A reporting team's Lambda function must read CSV files from the S3 bucket `reports`. A developer attached an identity-based policy to the execution role with `Action` set to `s3:ListBucket` and `s3:GetObject` and `Resource` set to `arn:aws:s3:::reports`. As a result, the function can list the files but receives AccessDenied when it calls GetObject. The team must fix this **following the principle of least privilege**. What should they do?",
      "options": [
        "Keep the existing ARN and add `arn:aws:s3:::reports/*` to Resource so that the policy covers objects.",
        "Change Resource to `*` so that the policy covers the buckets and objects of every bucket in the account.",
        "Add the actions `s3:GetObjectVersion` and `s3:GetBucketLocation` to the existing policy and keep Resource as the bucket ARN.",
        "Change Action to `s3:*` on the existing ARN `arn:aws:s3:::reports` so that every operation on this bucket is covered."
      ],
      "answerIndex": 0,
      "explanation": "ListBucket operates on the bucket ARN, whereas GetObject operates on object ARNs, which must end with `/*`, so `arn:aws:s3:::reports/*` must be added · Resource `*` fixes the symptom but opens access to every bucket and violates least privilege · Adding other actions does not change the fact that GetObject has no object-level resource to match · `s3:*` on the bucket ARN still does not cover object ARNs, so the request is still denied, and it also grants more than necessary"
    },
    {
      "q": "A security team reviews a policy JSON document that a developer submitted for an application's IAM role. A statement contains the field `\"Principal\": {\"AWS\": \"arn:aws:iam::111122223333:root\"}`, and creating the customer managed policy fails with an error saying that the policy contains an unsupported element. The team wants the role that uses this policy to keep the Allow for the existing Action and Resource. How should the policy be fixed?",
      "options": [
        "Change the Principal value to the ARN of the role that the policy will be attached to so that the validator knows who the statement applies to.",
        "Remove the Principal field from the statement, because in an identity-based policy the principal is the identity the policy is attached to.",
        "Change the policy Version to `2008-10-17`, because the older policy language still supports the Principal field in identity-based policies.",
        "Move the statement into the role's trust policy and keep the original Principal so that the role receives the permissions for the Action and Resource."
      ],
      "answerIndex": 1,
      "explanation": "Principal is used only in resource-based policies and trust policies; an identity-based policy has no Principal because the identity it is attached to is already the principal, so it must be removed · Using the role's ARN is still a field that identity-based policies do not support · Version 2008-10-17 does not make Principal valid and is an old version that does not support policy variables · A trust policy defines who can assume the role and does not grant Action/Resource permissions to the role"
    },
    {
      "q": "An organization has 15 microservices, each with its own IAM role. All roles need the same set of permissions (read parameters from Parameter Store and write logs to CloudWatch) that does not match any AWS managed policy. The team edits this policy often and once broke production with a bad change. They need a solution that lets them **change it in one place for every role and roll back to a previous version**. Which type of policy should they use?",
      "options": [
        "An inline policy with identical content embedded in each of the 15 roles, keeping the original JSON in Git so that they can roll back when necessary.",
        "The closest AWS managed policy, cloned into a new team policy and modified, with AWS maintaining the versions automatically.",
        "A single customer managed policy attached to all 15 roles, setting a previous version as the default when a rollback is needed.",
        "A service control policy (SCP) attached to the OU of all the microservices so that one set of permissions applies to every role."
      ],
      "answerIndex": 2,
      "explanation": "A customer managed policy is reusable across many identities, a change in one place applies everywhere, and up to 5 versions are kept so the default can be set back · An inline policy is 1:1 with its identity, requires 15 edits, and has no built-in versioning, and relying on Git adds extra work · An AWS managed policy cannot be edited, and a clone is a customer managed policy whose versions AWS does not maintain · An SCP is a permissions ceiling and does not grant permissions to roles"
    },
    {
      "q": "An application on EC2 must write to a single DynamoDB table named `orders`. The governance team wants this permission to be **tightly bound to this one application's role**, so that nobody can accidentally attach it to another identity, and so that when the application's role is deleted the permission disappears with it, leaving no orphaned policy in the account. How should the permission be granted?",
      "options": [
        "Create a customer managed policy that allows `dynamodb:PutItem` on the `orders` table, attach it to the role, and name it to indicate that it is for this application only.",
        "Attach the AWS managed policy `AmazonDynamoDBFullAccess` to the application's role and use a permissions boundary to limit it to the `orders` table.",
        "Create a customer managed policy with an `aws:PrincipalArn` condition tied to the application's role and attach it to that role.",
        "Embed an inline policy that allows `dynamodb:PutItem` on the `orders` table directly in the application's role."
      ],
      "answerIndex": 3,
      "explanation": "An inline policy has a 1:1 relationship with its identity, cannot be attached elsewhere, and is deleted with the role, so it meets every requirement · A customer managed policy can still be attached to other identities and persists after the role is deleted, even if it is named or tagged for the application · FullAccess grants excessive permissions and is a shared policy that other identities can attach, and a boundary does not cause the policy to be deleted with the role · An `aws:PrincipalArn` condition limits where the policy takes effect, but it is still a managed policy that remains and can be attached to other identities"
    },
    {
      "q": "IAM user `somchai` belongs to the group `DataTeam`, which has a policy attached that allows `s3:*` on all buckets, and the user also has an inline policy with `Deny s3:DeleteObject` on `arn:aws:s3:::finance/*`. The `finance` bucket has a bucket policy that explicitly allows `s3:DeleteObject` for the user `somchai`. All policies are in the same account, and no SCPs or permissions boundaries are involved. What is the result when somchai calls DeleteObject on `finance/report.csv`?",
      "options": [
        "The request is denied, because an explicit Deny matches the request and a Deny overrides an Allow from any source.",
        "The object is deleted, because the bucket's resource-based policy names a specific principal and is evaluated before identity-based policies.",
        "The object is deleted, because there are Allows from two sources (the group and the bucket policy), which outweigh the single Deny from the inline policy.",
        "The object is deleted, because the policy from the group takes priority over the inline policy embedded in the user."
      ],
      "answerIndex": 0,
      "explanation": "Policy evaluation logic says an explicit Deny always wins, regardless of how many Allows there are or where they come from · A resource-based policy does not take precedence over identity-based policies, and evaluation order does not matter · Having more Allows than Denies is not a deciding criterion · Policies from a group and a user's inline policy have no precedence over each other; all are evaluated together and Deny wins"
    },
    {
      "q": "A developer in account A must read files directly from an S3 bucket in account B using the existing IAM user (without assuming a role). Account B's team added a bucket policy that allows `s3:GetObject` for the ARN of that IAM user, but the developer still gets AccessDenied, even though the bucket is not encrypted with KMS and there is no Deny of any kind. Where should the fix be made so that access works **without creating an additional role**?",
      "options": [
        "Create an IAM role in account B and have the developer assume that role before calling GetObject.",
        "Add an identity-based policy in account A that gives the user `s3:GetObject` on the account B bucket.",
        "Add an account-level principal for account A (`arn:aws:iam::<A>:root`) as an additional statement in account B's bucket policy.",
        "Turn off S3 Block Public Access at the account level in account B so that requests from other accounts are allowed."
      ],
      "answerIndex": 1,
      "explanation": "Cross-account access requires an Allow on both sides, the resource policy in account B and an identity policy in account A, and the latter is still missing · Assuming a role in account B would work but contradicts the requirement not to create a role · Adding account A's root to the bucket policy adds another Allow on the B side and does not fix side A, which still has no Allow · Block Public Access governs public access and has nothing to do with cross-account access that names a specific principal"
    },
    {
      "q": "A logistics team's application uses the IAM user `app-sender` in account `111111111111` to send messages to an SQS queue in the same account. The user has no identity-based policy related to SQS at all, but the queue policy has `Allow sqs:SendMessage` for the ARN of `app-sender` directly. There is no Deny, SCP, or permissions boundary involved. What is the result when the user sends a message?",
      "options": [
        "The request is denied, because an IAM user always needs an Allow from an identity-based policy even when the resource policy already allows the request.",
        "The request is denied, because a queue policy can grant access only to principals from other accounts or to AWS services.",
        "The message is sent successfully, because within the same account an Allow from a resource-based policy alone is sufficient.",
        "The message is sent successfully, but only if the queue uses server-side encryption with a KMS key that the user is allowed to use."
      ],
      "answerIndex": 2,
      "explanation": "Within the same account, AWS evaluates the identity policy and the resource policy as a union, so an Allow from either side with no explicit Deny permits the request · Requiring an Allow on both sides applies only to cross-account access · A queue policy can name principals in the same account normally · SSE-KMS is a condition of the key, not a condition for allowing SendMessage, and the scenario does not state that encryption is used"
    },
    {
      "q": "After a phishing incident in which several employees had both their passwords and TOTP codes stolen, the security team wants to upgrade the MFA for high-privilege IAM users to be **phishing-resistant**, as AWS recommends first, and to have each person register a backup device in case the primary device is lost. Which approach should they choose?",
      "options": [
        "Use a TOTP virtual MFA app and have each user register the app on two phones to serve as a backup.",
        "Use one hardware TOTP token per user and keep a spare token in the security team's safe.",
        "Use SMS MFA that sends a code to a registered phone number, with two backup numbers designated.",
        "Use a passkey or FIDO security key, and let each user register multiple MFA devices (up to 8)."
      ],
      "answerIndex": 3,
      "explanation": "Passkeys and FIDO security keys are bound to the AWS domain and are therefore phishing-resistant, and an IAM user can register up to 8 MFA devices · TOTP codes from an app or hardware token are typed in by the user and can still be phished · SMS is not an MFA type that IAM currently supports and is weaker than all other types against interception or social engineering"
    },
    {
      "q": "A CI team's developer uses a YubiKey (FIDO security key) as the MFA device for an IAM user. To obtain temporary credentials that satisfy MFA for a shell script, he runs `aws sts get-session-token --serial-number <arn> --token-code <code>`, but he cannot find a valid token code and the script fails. Which option explains the cause and gives the correct fix?",
      "options": [
        "A security key cannot supply a token code to the STS API, so use `aws login` or register an additional TOTP device for this use case.",
        "Bind the YubiKey in Hardware TOTP mode and enter the 6-digit code generated by pressing its button as the `--token-code` for STS.",
        "Call `aws sts assume-role` with the same `--serial-number` and `--token-code` instead, because GetSessionToken does not support FIDO.",
        "Enable the security key with `aws iam enable-mfa-device` using `--authentication-code1` and `--authentication-code2` first."
      ],
      "answerIndex": 0,
      "explanation": "WebAuthn/FIDO uses a challenge-response through the browser and does not produce a numeric code that can be entered into the STS API, so use `aws login` or add a TOTP MFA device for CLI use · A YubiKey registered as FIDO does not generate a TOTP that IAM accepts · AssumeRole accepts the same kind of token code and therefore has the same limitation · enable-mfa-device registers virtual or hardware TOTP devices that use two codes, not FIDO"
    },
    {
      "q": "A Python application on EC2 for an e-commerce team uploads product images to S3 using boto3. A developer ran `aws configure` and stored an IAM user's access key in a file on the instance. The security team wants to eliminate long-term credentials from the instance **without changing the application code**, since the code already uses the default credential chain. What should they do?",
      "options": [
        "Move the access key to system-level environment variables on the instance and delete the `~/.aws/credentials` file.",
        "Attach an IAM role to the instance through an instance profile and delete the credentials file so that the SDK retrieves temporary credentials on its own.",
        "Store the access key in Secrets Manager and add a user data script that retrieves it and writes it to the credentials file on every boot.",
        "Create a new IAM user with permission only for `s3:PutObject` and put the new access key on the instance in place of the old one."
      ],
      "answerIndex": 1,
      "explanation": "An instance profile lets the SDK in the default chain obtain temporary credentials from IMDS without code changes and without leaving a permanent key on the machine · An environment variable is still a long-term key on the machine · Retrieving the key from Secrets Manager and writing it to a file is still a long-term key and adds maintenance work · A new user with narrower permissions is still a permanent access key that the team must rotate themselves"
    },
    {
      "q": "A job queue application on EC2 uses an IAM role attached through an instance profile and is serving production traffic. The team must immediately add the `sqs:ReceiveMessage` permission for a new queue while the instance is processing work, and they want **no downtime or restart of any kind**. What should they do?",
      "options": [
        "Edit the role's permissions policy and then reboot the instance so that IMDS issues a new set of credentials with the latest permissions.",
        "Create a new role with the SQS permission and use `replace-iam-instance-profile-association` to swap the instance's instance profile.",
        "Edit the permissions policy of the attached role to add the SQS permission, and the new permission takes effect for the instance without a restart.",
        "Edit the role's trust policy to add `sqs.amazonaws.com` as a principal so that the role can access the new queue."
      ],
      "answerIndex": 2,
      "explanation": "A role's permissions policy is evaluated on every request, so the change takes effect quickly without a restart or credential change · A reboot is unnecessary and causes downtime · Swapping the instance profile is possible but is extra work and unnecessary when the existing policy can be edited · A trust policy defines who can assume the role and does not grant permission to call SQS"
    },
    {
      "q": "A developer created an IAM role for EC2 with the AWS CLI, setting a trust policy that lets `ec2.amazonaws.com` assume it and attaching the full permissions policy. However, when launching an instance in the console, the role does not appear in the IAM instance profile list, although roles that teammates created through the console appear normally. The person launching the instance has all the necessary `iam:ListInstanceProfiles` permissions. How should this be fixed?",
      "options": [
        "Grant the launching user `iam:PassRole` on the role and refresh the console page.",
        "Add `lambda.amazonaws.com` as another principal in the trust policy so that the console shows roles usable by multiple services.",
        "Attach the AWS managed policy `AmazonEC2FullAccess` to the role so that EC2 can see the role in the list.",
        "Create an instance profile with the CLI and add the role to that instance profile."
      ],
      "answerIndex": 3,
      "explanation": "EC2 is associated with an instance profile, not directly with a role; the console creates an instance profile automatically, but the CLI requires creating one yourself with `create-instance-profile` and `add-role-to-instance-profile` · PassRole is used when attaching a role to a resource and does not make a role appear if no instance profile exists · Adding a principal to the trust policy is not a condition for display · The role's permissions have nothing to do with its visibility in the dropdown"
    },
    {
      "q": "Before an external audit, the security team must provide account-level evidence showing whether every IAM user has MFA enabled, how long passwords have gone unused, and when each access key was last rotated or used. The team wants a single document that **covers all users** without opening each user individually and without setting up any additional service. Which tool should they use?",
      "options": [
        "The IAM credentials report, generated and downloaded as an account-level CSV file.",
        "IAM Access Advisor for each user, compiling the data into a spreadsheet manually.",
        "AWS CloudTrail event history, filtering for IAM and STS events from the last 90 days.",
        "IAM Access Analyzer enabled at the organization level to collect the MFA and access key status of all users."
      ],
      "answerIndex": 0,
      "explanation": "The credentials report is an account-level CSV that shows the password, MFA, and access key status of every user in one file · Access Advisor is viewed per user or role and shows last-accessed information for services, not MFA or key status · CloudTrail is an event log that must be analyzed manually and does not summarize credential status · Access Analyzer finds resources shared outside the zone of trust and unused permissions, does not report MFA status, and requires enabling an additional service (unused access analysis is a paid feature)"
    },
    {
      "q": "An IAM role for a data pipeline has had a policy attached since a proof of concept years ago that grants access across 20 services. The team must now remove permissions that were never used, following least privilege. They need real evidence of which services the role last called and when, and they want to use a tool available right on the role's page in the IAM console **without writing a query or enabling an additional service**. Where should they look?",
      "options": [
        "The account's IAM credentials report, which lists the last use of each service that the role called.",
        "The Access Advisor tab of the role, which shows the services the role has permissions for and the last accessed time.",
        "IAM Access Analyzer external access findings, which show the services the role has never used in the past period.",
        "CloudTrail event history filtered by role name to view the API calls the role has made in the past."
      ],
      "answerIndex": 1,
      "explanation": "Access Advisor is on the user/role page and shows last accessed service data that can be used to remove unused permissions immediately · The account-level credentials report holds password/key status, not the services a role called · External access findings check resources exposed externally, not the last accessed information of a role · CloudTrail event history is limited to 90 days and requires filtering and your own analysis, which conflicts with the requirement of not writing a query"
    },
    {
      "q": "A developer needs to run a few AWS CLI commands to inspect resources in an account from a company laptop where policy **prohibits installing additional software and storing access keys** on the machine. He is already signed in to the AWS Management Console with an IAM user and wants to use that identity's permissions without configuring any additional credentials. What should he use?",
      "options": [
        "Install the portable zip of AWS CLI v2 in the home directory and create a named profile that uses temporary access keys.",
        "Launch a temporary EC2 instance with an instance role and connect with EC2 Instance Connect to run the CLI.",
        "AWS CloudShell from the Console, which has the CLI ready to use and uses the credentials of the identity that is signed in.",
        "Create a Lambda function that runs the required CLI commands and invoke it with a test event in the console."
      ],
      "answerIndex": 2,
      "explanation": "CloudShell is a browser-based shell with the CLI preinstalled that uses the signed-in identity's credentials, so nothing needs to be installed and no keys need to be stored · A portable CLI is still an installation and requires keys or a session on the machine · A temporary EC2 instance works but adds effort and cost, and requires setting up a role and networking · Lambda cannot run the CLI the way the requirement describes, and it is unnecessary effort"
    },
    {
      "q": "A developer used AWS CloudShell in `us-east-1` and stored scripts in both `$HOME` and `/tmp`. The next day he opened CloudShell in `eu-west-1` to work on resources in Europe and could not find the scripts he wrote. He wants the scripts to **persist for future sessions** without paying extra for storage. What should he do?",
      "options": [
        "Move all the files to `/tmp`, because `/tmp` is shared across the CloudShell environments of all Regions.",
        "Create a CloudShell VPC environment, because it has larger persistent storage that is shared across Regions.",
        "Enable multi-session in the Console so that CloudShell in every Region shares the same home directory.",
        "Go back to CloudShell in us-east-1 and keep files under `$HOME`, because persistent storage is separate for each Region."
      ],
      "answerIndex": 3,
      "explanation": "CloudShell provides 1 GB of persistent storage per Region under `$HOME`, and each Region is a separate environment, so files in us-east-1 do not appear in eu-west-1 and he must return to the original Region · `/tmp` is not persistent and is not shared across Regions · A VPC environment has no persistent storage at all · Multi-session is a Console feature for multiple identities and has nothing to do with CloudShell storage"
    },
    {
      "q": "A CI system pipeline uses the IAM user `ci-deployer`, which has one active access key. The security team requires the key to be rotated every quarter, with the condition that **the pipeline must not stop working even briefly** during the change and the team must be able to confirm that no job is still using the old key before deleting it. Which steps should they follow?",
      "options": [
        "Create a second key, update the pipeline to use the new one, check the last used information of the old key, then deactivate and delete it once it is no longer in use.",
        "Deactivate the existing key first, then create a new key and update the pipeline, to make sure no job is left using the old key.",
        "Delete the existing key and then create a new one, because an IAM user can have only one access key at a time.",
        "Use `aws iam update-access-key` to rotate the secret of the existing key while keeping the same Access Key ID so that the pipeline needs no changes."
      ],
      "answerIndex": 0,
      "explanation": "An IAM user can have 2 access keys to support zero-downtime rotation: create the new key, switch the pipeline, check last used, then deactivate and delete the old key · Deactivating before creating a new key makes the pipeline fail immediately · An IAM user can have two keys, so the claim that only one is allowed is wrong · `update-access-key` can only change the Active/Inactive status and cannot regenerate the secret"
    },
    {
      "q": "A developer who works with the AWS CLI lost the file containing his Secret Access Key while changing computers. He still remembers his full Access Key ID and has a deployment to run today. The team wants to get him back on the CLI as quickly as possible and **securely**, without lowering credential standards. What should they do?",
      "options": [
        "Have an administrator view the original Secret Access Key in the IAM console and send it to him through a private channel.",
        "Create a new access key for the user, configure the CLI with the new key, then deactivate and delete the old key whose secret was lost.",
        "Run `aws iam update-access-key --status Active` on the existing key so that IAM displays the original secret again.",
        "Call `aws iam get-access-key-last-used` with the existing Access Key ID to retrieve the Secret Access Key."
      ],
      "answerIndex": 1,
      "explanation": "A Secret Access Key is shown only once at creation and cannot be recovered, so the correct approach is to create a new key and deactivate or delete the old one · An administrator cannot view the original secret in the console · update-access-key changes only the status and does not return the secret · get-access-key-last-used returns the time and service of last use and contains no secret"
    },
    {
      "q": "A company configured a custom account password policy so that IAM user passwords expire every 90 days. After the deadline, the user `nok` has not changed her password and the Console forces her to change it before signing in, but nok's script that uses an access key can still call APIs as usual, and the root user is not forced to change its password either. An executive asks why this happens. Which option explains it correctly?",
      "options": [
        "The password policy must be attached as an IAM policy to each user, and access keys expire when the password expires together with MFA.",
        "Access keys are automatically disabled when a user has not signed in to the Console for over 90 days, but the system replicates the status slowly, so it still works temporarily.",
        "The password policy applies only to IAM user passwords and does not cover access keys or the root user.",
        "The password policy always covers the root user too, but root is exempted when MFA is enabled, and access keys are likewise exempted when MFA is enabled."
      ],
      "answerIndex": 2,
      "explanation": "The account password policy sets rules for IAM user passwords only (length, complexity, age, reuse) and has nothing to do with access keys, which must be rotated manually or monitored with the credentials report, and the root user is not covered by this policy either · The password policy is set at the account level and is not attached to users, and keys are not tied to password age · Access keys do not expire on their own because of a lack of sign-ins · Root is not an IAM user, and enabling MFA does not exempt anything from the policy as claimed"
    },
    {
      "q": "After an incident in which an attacker used an access key belonging to an IAM user, which had not been rotated in 2 years, to modify data, the team found several IAM roles configured with `\"Action\": \"*\"` and `\"Resource\": \"*\"`. An executive asks who is responsible for rotating keys and defining policy content under the IAM **Shared Responsibility Model**. Which statement is correct?",
      "options": [
        "AWS is responsible for automatically rotating IAM user access keys because IAM is a managed service, and the customer is responsible only for policy content.",
        "AWS is responsible for both, because IAM Access Analyzer automatically fixes overly permissive policies without any customer configuration.",
        "The responsibility is shared, with AWS required to block any policy that uses a wildcard in any position before the customer can create it.",
        "The customer is responsible for both rotating credentials and defining policies according to least privilege, while AWS maintains the IAM infrastructure."
      ],
      "answerIndex": 3,
      "explanation": "In IAM, the customer manages users, groups, roles, policies, MFA, key rotation, and least privilege, while AWS is responsible for the security of the infrastructure and the IAM service itself · AWS does not rotate access keys for customers · Access Analyzer generates findings for review and does not fix policies itself · AWS does not reject policies that use wildcards; policy design is the customer's responsibility"
    },
    {
      "q": "An application on EC2 gets AccessDenied when writing to S3, even though the developer attached a role with full `s3:PutObject` permission. The team suspects that a former user's access key is lingering in an environment variable, which the SDK uses before the instance role according to the credential chain. They want to **confirm which identity actually signs the requests** using a single command on the instance that works for both users and roles and requires no additional IAM permissions. What should they run?",
      "options": [
        "`aws sts get-caller-identity` to see the account and ARN of the identity that the CLI/SDK actually uses to call APIs.",
        "`aws iam get-user` to see which user owns the credentials that the CLI is currently using on the instance.",
        "`aws ec2 describe-iam-instance-profile-associations` to see which role the instance is currently using.",
        "`aws iam get-credential-report` to see which identity most recently called APIs from this instance."
      ],
      "answerIndex": 0,
      "explanation": "`sts get-caller-identity` returns the Account, UserId, and ARN of the identity that actually signs the request, and requires no permissions · `iam get-user` requires permissions and does not work for roles · `describe-iam-instance-profile-associations` shows which role is attached, not which credentials the SDK selected from the chain, which is the core issue · The credentials report summarizes account-level credential status and does not identify API calls from an instance"
    },
    {
      "q": "A developer works with 3 AWS accounts (dev, staging, prod) from a single laptop using the CLI. He currently uses a single default profile and edits its values by hand each time, and he once ran a script that deleted data in the wrong account, prod. The team wants to **separate the credentials of each account** and choose which account a given command runs against. How should they configure this?",
      "options": [
        "Run `aws configure` again each time he switches accounts to overwrite the default profile with the credentials of the desired account.",
        "Create a separate named profile for each account with `aws configure --profile <name>` and specify `--profile` when running commands.",
        "Set a different `--region` for each account so that the CLI separates credentials by the configured Region.",
        "Write multiple `[default]` blocks in `~/.aws/credentials` and let the CLI pick the block that matches the target account."
      ],
      "answerIndex": 1,
      "explanation": "Named profiles store credentials and configuration as separate sets that can be selected with `--profile` or `AWS_PROFILE` · Overwriting the default each time is the original cause of the mistake · Region has nothing to do with selecting an account because credentials are not tied to a Region · Duplicate section names make it unpredictable which block is read, and the CLI does not choose based on the target"
    },
    {
      "q": "A data team's batch job runs on an on-premises server and uses its own IAM user to call `AssumeRole` into a role in another account to process files in S3. Each run takes about 3 hours, and the credentials expire after 1 hour every time, causing the job to fail. The team wants the session to last for the whole job **without refreshing credentials midway**. What should they do?",
      "options": [
        "Set `--duration-seconds 86400` when calling AssumeRole to request a 24-hour session without changing the role's setting.",
        "Have the job call AssumeRole in sequence (role chaining) so that each new session extends the previous one.",
        "Increase the maximum session duration of the target role to at least 3 hours and request the session with `--duration-seconds`.",
        "Add a session duration condition to the role's trust policy to extend the session lifetime to 3 hours."
      ],
      "answerIndex": 2,
      "explanation": "The session duration of AssumeRole can be set up to the role's maximum session duration (default 1 hour, configurable up to 12 hours), so this value must be changed first and then requested with `--duration-seconds` · Requesting 24 hours exceeds the 12-hour ceiling and the role's setting, so it fails · Role chaining limits the session to 1 hour and is not a way to extend a session · A trust policy defines who can assume the role and does not control session duration"
    },
    {
      "q": "A developer who manages dev and prod accounts has to switch between resources in the AWS Management Console many times a day. Currently he signs out and signs in again, or opens an Incognito window to use another account at the same time. He wants to open the Console with **multiple identities at the same time in a single browser** using an AWS feature, without installing anything additional. What should he do?",
      "options": [
        "Use Switch Role from the account menu and open multiple Console tabs so that each tab holds a different role at the same time.",
        "Create a single IAM user that is a member of both accounts, because IAM is a global service and can therefore be used across accounts.",
        "Set up two named profiles in `~/.aws/config` and have the Console read the profiles to switch identities itself.",
        "Turn on multi-session in the account menu and sign in to multiple identities at once, up to 5 identities."
      ],
      "answerIndex": 3,
      "explanation": "Multi-session requires opt-in and then allows signing in to up to 5 identities at the same time in separate tabs, including different accounts · Switch Role in a single session changes one identity at a time, and opening more tabs does not separate identities · An IAM user belongs to a single account, and no user belongs to two accounts · Named profiles belong to the CLI/SDK, not the Console"
    }
  ]
};

export default topic;
