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
      "id": "iam-overview",
      "no": "01",
      "title": "ภาพรวม IAM — Global Service",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**IAM (Identity and Access Management)** เป็นบริการสำหรับจัดการ **ผู้ใช้ (identity)** และ **สิทธิ์ (permissions)** ในบัญชี AWS ของเรา จุดสำคัญที่ออกสอบ: IAM เป็น **global service** ไม่ผูกกับ region ใด region หนึ่ง — Users, Groups, Roles, Policies ที่สร้างจะมองเห็นได้ทุก region"
        },
        {
          "type": "paragraph",
          "text": "ตอนสร้างบัญชี AWS ครั้งแรกจะได้ **root account** ซึ่งมีสิทธิ์เต็ม (full access) แต่ **AWS แนะนำว่าไม่ควรใช้ root ในงานประจำวัน** และไม่ควรแชร์ออกไป ควรสร้าง **IAM User** สำหรับใช้งานจริงแทน"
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
          "body": "AWS Management Console รองรับ **multi-session** — sign in ได้ **สูงสุด 5 identities พร้อมกันใน browser เดียว** (root / IAM user / federated role ผสมกันได้ ต่าง account หรือ account เดียวกันก็ได้) แต่ละ identity เปิดเป็น tab console แยก ต้อง **opt-in** ด้วย \"Turn on multi-session\" ใน account menu (URL จะมี subdomain เช่น `000000000000-aaaaaaaa.us-east-1.console.aws.amazon.com`) — ทางเลือกเดิมคือใช้ Incognito/คนละ browser/profile"
        }
      ]
    },
    {
      "id": "policy-structure",
      "no": "02",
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
          "body": "จำให้แม่น: `Version` คือ **2012-10-17** (ไม่ใช่วันที่ปัจจุบัน) และ **Effect/Action/Resource เป็นองค์ประกอบที่ต้องมี** ใน statement ของ identity-based policy ส่วน **Principal มีเฉพาะใน resource-based policy** (เช่น S3 bucket policy) ไม่มีใน identity-based policy",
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
      "no": "03",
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
      "no": "04",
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
          "text": "**กรณีข้าม account (cross-account):** เมื่อ principal ถูกสวมบท role (assume role) จะ **ไม่นำ identity-based policy เดิมของตัวเองติดไปด้วย** (ยกเว้น session policy) — ใช้สิทธิ์ของ role ที่ assume แทน แต่ถ้าใช้ resource-based policy ให้สิทธิ์ข้าม account โดยตรง principal จะใช้สิทธิ์ทั้งของ resource-based policy และ identity-based policy ของตัวเองพร้อมกัน"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ให้ allow ทั้ง resource-based policy แต่ identity-based policy ไม่ allow (cross-account ผ่าน resource policy โดยตรง) — สำหรับ resource ในบัญชีเดียวกัน **ขอแค่ identity-based หรือ resource-based อย่างใดอย่างหนึ่ง allow ก็เข้าถึงได้** (ตราบใดที่ไม่มี explicit deny)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "evaluation-logic",
      "no": "05",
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
          "text": "เมื่อมีหลายชั้นนโยบาย (SCP จาก Organizations, permission boundary, identity-based, resource-based, session policy) การจะ allow ได้ต้อง **ผ่านทุกชั้นที่เกี่ยวข้อง** และ **ไม่มี explicit deny ในชั้นใดเลย**"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์มี Allow s3:* และมี Deny เฉพาะ s3:DeleteObject อยู่ในนโยบายเดียวกันหรือคนละนโยบาย — คำตอบคือ **ทำได้ทุกอย่างยกเว้น DeleteObject** เพราะ **explicit deny ชนะ explicit allow เสมอ** อย่าหลงเลือก 'ทำ DeleteObject ได้'",
          "title": "กับดักข้อสอบยอดฮิต"
        }
      ]
    },
    {
      "id": "permission-boundaries",
      "no": "06",
      "title": "Permission Boundaries",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Permission Boundary** คือ managed policy ที่ใช้เป็น **ขอบเขตสูงสุด (maximum permissions)** ที่ identity-based policy สามารถให้ได้กับ **IAM user หรือ IAM role** (ใช้ได้กับ user/role เท่านั้น **ไม่ใช้กับ group**)"
        },
        {
          "type": "paragraph",
          "text": "หลักสำคัญ: permission boundary **ไม่ได้ให้สิทธิ์ด้วยตัวเอง** แต่เป็นตัวจำกัด สิทธิ์ที่ใช้ได้จริง = **intersection (ส่วนที่ทับซ้อนกัน)** ระหว่าง identity-based policy กับ permission boundary"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้จำกัดสิทธิ์ของ user/role ไม่ให้เกิน boundary แม้ identity policy จะ allow มากกว่า",
            "use case: ให้ developer สร้าง user/role ได้เอง แต่จำกัดไม่ให้ escalate สิทธิ์เกินขอบเขต (delegation)",
            "ทำงานร่วมกับ **AWS Organizations SCP** ได้ — สิทธิ์จริงต้องผ่านทั้ง SCP, boundary, และ identity policy"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำสูตร: **Effective permissions = identity policy ∩ permission boundary** (ต้อง allow ทั้งสองฝั่ง) แต่ **explicit deny ในชั้นใดก็ตามก็ยัง override ได้เสมอ** ถ้าโจทย์พูดถึง 'จำกัดสิทธิ์สูงสุดที่ delegated admin จะมอบได้' ให้นึกถึง permission boundary",
          "title": "Tips สำหรับการสอบ"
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
          "text": "**MFA** = **password (สิ่งที่คุณรู้) + security device (สิ่งที่คุณมี)** ถ้า password ถูกขโมย/แฮก แต่ไม่มีอุปกรณ์ MFA ผู้โจมตีก็ยังเข้าบัญชีไม่ได้ AWS แนะนำให้เปิด MFA ทั้ง **root account** (บังคับสำหรับ root ของทุก account type) และ IAM users โดยเฉพาะที่มีสิทธิ์สูง"
        },
        {
          "type": "heading",
          "text": "ประเภทอุปกรณ์ MFA (ตาม IAM docs ปัจจุบัน)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Passkeys และ security keys (FIDO)** — phishing-resistant, **AWS แนะนำเป็นอันดับแรก** แบ่งเป็น **security key** แบบ physical เช่น **YubiKey** (กุญแจเดียวรองรับหลาย root/IAM users) และ **synced passkey** ผ่าน credential manager (Google, Apple, Microsoft, 1Password, Bitwarden ฯลฯ) — เปิดได้จาก **Console เท่านั้น** (ไม่ใช่ CLI/API)",
            "**Virtual authenticator app (TOTP)** — เช่น Google Authenticator, Authy รองรับหลาย token ในเครื่องเดียว",
            "**Hardware TOTP token** — key fob / display card ที่ seed ถูกแชร์กับ AWS (ซื้อจากแหล่งที่ AWS ระบุ; รุ่นสำหรับ AWS GovCloud (US) แยกต่างหาก)",
            "**SMS MFA — AWS เลิกรองรับแล้ว** (ข้อสอบเก่าอาจยังมีตัวเลือกนี้)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "**root user และ IAM user ลงทะเบียน MFA ได้สูงสุด 8 devices** (เดิม 1 device) ใช้อันใดอันหนึ่ง sign in ได้ — ลดความเสี่ยงเมื่ออุปกรณ์หาย. ข้อสอบมักถามว่า \"ป้องกันกรณี password รั่ว\" -> **MFA**. จำ: security key/passkey **ส่งเข้า STS API เพื่อขอ temporary credentials (`--serial-number` + `--token-code`) ไม่ได้** ต้องใช้ `aws login`"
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
          "text": "**AWS CLI** คือเครื่องมือ command line ที่ให้สั่งงาน AWS ผ่าน terminal และเขียนเป็น script ได้ ปัจจุบันใช้ **AWS CLI v2** (ใช้ชื่อคำสั่ง `aws` เหมือน v1 — เป็น open-source บน GitHub) ติดตั้งได้บน **Linux** (zip installer / snap), **macOS** (pkg) และ **Windows** (MSI) ตรวจสอบด้วย `aws --version`"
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
          "body": "**ห้ามรัน `aws configure` ใส่ access key บน EC2 instance** — credentials จะค้างอยู่บนเครื่องและใครเข้าถึง instance ก็ขโมยได้ ให้ **attach IAM Role (instance profile)** แทน CLI/SDK บน EC2 จะใช้ role credentials อัตโนมัติ (credential chain: env vars -> credentials file -> container/instance role)"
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
          "text": "**AWS CloudShell** คือ **browser-based shell** ที่เปิดจาก Console (ไอคอน terminal ที่ navigation bar) ใช้ **credentials ของ identity ที่ sign in อยู่** จึง **ไม่ต้องตั้ง access key / `aws configure`** — เหมาะสำหรับลองคำสั่ง CLI เร็วๆ โดยไม่ต้องติดตั้งอะไรในเครื่อง ไม่มีค่าใช้จ่ายเพิ่ม (จ่ายเฉพาะ resource ที่สร้าง)"
        },
        {
          "type": "bulletList",
          "items": [
            "มี **AWS CLI**, Python, Node.js, git, jq ฯลฯ ติดตั้งไว้ให้แล้ว เลือก shell ได้ Bash / PowerShell / Zsh",
            "เป็น **region-specific** — เปิด CloudShell ใน region ไหนก็เป็น environment แยกของ region นั้น",
            "**Persistent storage 1 GB ต่อ region** ที่ `$HOME` (ฟรี) ส่วนนอก `$HOME` หายเมื่อจบ session; **ข้อมูลถูกเก็บ 120 วัน** หลัง session สุดท้ายของ region นั้น แล้วถูกลบ",
            "**Session หมดเวลาเมื่อไม่มี interaction 20-30 นาที** (process ที่รันอยู่ไม่นับ) และสิ้นสุดเองหลังรันต่อเนื่องราว 12 ชั่วโมง",
            "รันพร้อมกันได้สูงสุด **10 shells ต่อ region**; อัปโหลด/ดาวน์โหลดไฟล์ผ่านเมนู Actions ได้ ออก internet ได้แต่ **ไม่มี inbound / ไม่มี public IP**",
            "มี **CloudShell VPC environment** (สูงสุด 2 ต่อ IAM principal) สำหรับเข้าถึง resource ใน VPC — แบบนี้ **ไม่มี persistent storage**"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "สิทธิ์ใน CloudShell = **สิทธิ์ของ IAM identity ที่ login** (ควบคุมด้วย IAM policy เช่น managed policy `AWSCloudShellFullAccess`) ถ้าโจทย์ถาม \"รัน CLI โดยไม่ต้องติดตั้ง/ตั้งค่า credentials\" ตอบ **CloudShell** CloudShell อยู่ใน DVA-C02 in-scope list"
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
          "body": "EC2 instance ดึง credentials ของ role ผ่าน **Instance Metadata Service (IMDS)** — แนะนำให้ใช้ **IMDSv2** (session-based) ซึ่งปลอดภัยกว่า IMDSv1 และป้องกัน SSRF attack ได้ดีกว่า"
        },
        {
          "type": "bulletList",
          "items": [
            "Role ที่ใช้กับ EC2 ถูกส่งผ่าน **Instance Profile** (console สร้างให้อัตโนมัติ; ผ่าน CLI ต้องสร้างเอง)",
            "Service ที่ใช้ role บ่อย: **EC2 instance roles**, **Lambda function roles**, **CloudFormation roles**",
            "**Role session duration**: default **1 ชั่วโมง** ขอได้ 15 นาที ถึง max session duration ของ role (**1–12 ชั่วโมง**) — ใช้ `--duration-seconds`"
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
          "desc": "รายงานระดับบัญชี ดาวน์โหลดได้เป็นไฟล์ CSV แสดงรายชื่อ users ทั้งหมดและสถานะ credentials ต่างๆ เช่น มี password ไหม เปิด MFA ไหม access key ใช้ครั้งล่าสุดเมื่อไหร่ มี/หมุน key เมื่อไหร่ ใช้ตรวจสอบสุขอนามัยความปลอดภัยทั้งบัญชี"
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
          "text": "ใน **Shared Responsibility Model** สำหรับ IAM: **AWS รับผิดชอบ** โครงสร้างพื้นฐาน, การดูแล infrastructure ของ IAM, configuration/vulnerability analysis และ compliance validation ส่วน **ลูกค้ารับผิดชอบ** การจัดการ users/groups/roles/policies, เปิด MFA, หมุน key, ใช้ least privilege และตรวจ permission"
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
          "body": "**Users** = คน, **Groups** = กลุ่ม users (ห้าม nest), **Roles** = identity สำหรับ AWS service/ข้าม account, **Policies** = JSON กำหนดสิทธิ์ (explicit deny ชนะเสมอ), **MFA** ป้องกัน password รั่ว, **Access keys** สำหรับ CLI/SDK (หรือใช้ **CloudShell**), เครื่องมือ audit คือ **Credentials Report** (ระดับ account) และ **Access Advisor** (ระดับ user/role) — ยึด **least privilege**"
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
      "q": "ข้อใดอธิบาย Permission Boundary ได้ถูกต้อง?",
      "options": [
        "เป็น policy ที่ให้สิทธิ์โดยตรงแก่ user/role",
        "เป็น resource-based policy ที่ผูกกับ S3 bucket",
        "เป็นขอบเขตสูงสุดของสิทธิ์ที่ identity-based policy จะให้ได้ ใช้กับ user/role",
        "ใช้ได้กับ IAM groups เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "Permission boundary เป็น managed policy ที่กำหนด maximum permissions สำหรับ IAM user/role (ไม่ใช้กับ group) ไม่ได้ให้สิทธิ์เอง สิทธิ์จริงคือ intersection ของ identity policy กับ boundary"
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
      "q": "องค์กรต้องการให้ developer สร้าง IAM role ได้เอง แต่ไม่ให้สร้าง role ที่มีสิทธิ์เกินขอบเขตที่กำหนด (ป้องกัน privilege escalation) ควรใช้อะไร?",
      "options": [
        "Inline policy บน group",
        "MFA",
        "Permission Boundary",
        "Access keys rotation"
      ],
      "answerIndex": 2,
      "explanation": "Permission Boundary กำหนดขอบเขตสูงสุดของสิทธิ์ที่ user/role จะมีได้ เหมาะกับการ delegate ให้ developer สร้าง role ได้แต่ไม่เกิน boundary ป้องกัน privilege escalation ได้ดี"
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
  ]
};

export default topic;
