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
      "id": "mfa",
      "no": "06",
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
      "no": "07",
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
      "no": "08",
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
      "no": "09",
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
      "no": "10",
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
      "no": "11",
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
      "no": "12",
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
      "q": "บริษัทสตาร์ทอัพเพิ่งเปิดบัญชี AWS ใหม่ ปัจจุบัน developer 6 คนล็อกอินด้วย email และ password ของ root account ที่ส่งต่อกันทาง chat เพื่อสร้าง EC2, S3 และ Lambda ทุกวัน หลังเกิดเหตุ resource ถูกลบโดยไม่ทราบว่าใครทำ CTO สั่งให้ทีม security ปรับวิธีเข้าถึง AWS ให้เป็นไปตาม **AWS best practice** โดยให้ทุกคนยังทำงานเดิมได้ และสืบได้ว่าใครทำอะไร ควรทำอย่างไร?",
      "options": [
        "สร้าง IAM user ชื่อ developers หนึ่งตัวให้ทุกคนใช้ร่วมกัน แนบ policy ตามหน้าที่ และเปิด MFA บน user นั้นเพื่อความปลอดภัย",
        "สร้าง IAM user รายบุคคลให้ครบทุกคน แล้วแนบ AdministratorAccess ให้ทุก user โดยตรง เพื่อให้ทำงานได้เหมือนเดิมทุกอย่าง",
        "สร้าง IAM user รายบุคคล จัดเข้า group ตามหน้าที่ที่แนบ policy เท่าที่จำเป็น เปิด MFA และเลิกใช้ root ในงานประจำวัน",
        "คงการใช้ root ต่อไป แต่เปิด MFA บน root เก็บรหัสผ่านใน password manager ของทีม และบังคับเปลี่ยนรหัสผ่านทุก 30 วัน"
      ],
      "answerIndex": 2,
      "explanation": "IAM user รายบุคคลใน group ที่แนบ policy ตามหน้าที่ ทำให้ได้ทั้ง accountability ผ่าน CloudTrail และ least privilege และเลิกใช้ root ตาม best practice · user ร่วมกันตัวเดียวแม้เปิด MFA ก็ยังระบุตัวบุคคลจาก CloudTrail ไม่ได้ · user รายบุคคลที่ถือ AdministratorAccess ทุกคนละเมิด least privilege และ blast radius ยังเท่าเดิม · ใช้ root ต่อพร้อม MFA และ rotate password ยังเป็นการแชร์ root ซึ่ง AWS ไม่แนะนำและสืบย้อนรายคนไม่ได้"
    },
    {
      "q": "ทีม platform มีพนักงาน 80 คน แบ่งเป็นทีม Backend และ Frontend โดยทั้งสองทีมต้องได้สิทธิ์พื้นฐานชุดเดียวกัน (เช่น อ่าน log ใน CloudWatch) ส่วนสิทธิ์เฉพาะทางแยกกัน มี developer ประมาณ 10 คนที่ทำทั้งสองฝั่ง ทีมต้องการ **แก้สิทธิ์พื้นฐานที่เดียวแล้วมีผลกับทุกคน** โดยไม่ต้องแนบ policy ซ้ำหลายที่ ข้อใดทำได้จริงใน IAM?",
      "options": [
        "สร้าง group Backend และ Frontend แล้วเพิ่มสองกลุ่มนี้เป็นสมาชิกของ group Engineering เพื่อให้สิทธิ์ถ่ายทอดลงมาตามลำดับชั้น",
        "สร้าง IAM role ชื่อ Engineering แนบสิทธิ์พื้นฐาน แล้วเพิ่ม group ของแต่ละทีมเป็นสมาชิกของ role นั้นเพื่อให้สืบทอดสิทธิ์ร่วมกัน",
        "แนบสิทธิ์พื้นฐานเป็น permissions boundary ที่ group Engineering แล้วให้ group ทีมย่อยใช้เพดานเดียวกันโดยอัตโนมัติ",
        "แนบสิทธิ์พื้นฐานที่ group Engineering แล้วเพิ่มสมาชิกเข้า group ทีมของตนด้วย โดย user หนึ่งคนเป็นสมาชิกได้หลาย group พร้อมกัน"
      ],
      "answerIndex": 3,
      "explanation": "IAM group บรรจุได้เฉพาะ user และ user อยู่ได้หลาย group พร้อมกัน จึงแนบ policy กลางที่ group หนึ่งแล้วเพิ่มสมาชิกเข้าหลาย group ได้ · การซ้อน group ใน group ทำไม่ได้ใน IAM · role ไม่มีสมาชิกเป็น group เพราะ role ถูก assume โดย principal ไม่ได้ทำหน้าที่เป็นกลุ่ม · permissions boundary ใช้กับ user หรือ role ไม่ใช่ group และเป็นเพียงเพดาน ไม่ได้ให้สิทธิ์"
    },
    {
      "q": "Lambda function ของทีม reporting ต้องอ่านไฟล์ CSV จาก S3 bucket `reports` developer เขียน identity-based policy แนบกับ execution role โดยตั้ง `Action` เป็น `s3:ListBucket` และ `s3:GetObject` และ `Resource` เป็น `arn:aws:s3:::reports` ผลคือ function list รายชื่อไฟล์ได้ แต่เมื่อเรียก GetObject ได้ AccessDenied ทีมต้องแก้ให้ใช้งานได้ **ตามหลัก least privilege** ควรทำอย่างไร?",
      "options": [
        "คง ARN เดิมไว้ แล้วเพิ่ม `arn:aws:s3:::reports/*` ใน Resource ให้ครอบคลุมระดับ object",
        "เปลี่ยน Resource ทั้งหมดเป็น `*` เพื่อให้ policy ครอบคลุมทั้ง bucket และ object ของทุก bucket ใน account",
        "เพิ่ม action `s3:GetObjectVersion` และ `s3:GetBucketLocation` ลงใน policy เดิมโดยคง Resource เป็น ARN ของ bucket",
        "เปลี่ยน Action เป็น `s3:*` บน ARN `arn:aws:s3:::reports` เดิม เพื่อให้ครอบคลุมทุก operation ของ bucket นี้"
      ],
      "answerIndex": 0,
      "explanation": "ListBucket ทำงานที่ระดับ bucket ARN ส่วน GetObject ทำงานที่ระดับ object ARN ซึ่งต้องลงท้าย `/*` จึงต้องเพิ่ม `arn:aws:s3:::reports/*` · Resource `*` แก้อาการได้แต่เปิดเกินจำเป็นไปทุก bucket ละเมิด least privilege · เพิ่ม action อื่นไม่เปลี่ยนว่า GetObject ยังไม่มี resource ระดับ object ให้จับคู่ · `s3:*` บน bucket ARN ยังไม่ครอบคลุม object ARN จึงยัง deny และให้สิทธิ์เกินจำเป็นด้วย"
    },
    {
      "q": "ทีม security รีวิว policy JSON ที่ developer ส่งมาเพื่อแนบกับ IAM role ของแอป พบว่าใน statement มีฟิลด์ `\"Principal\": {\"AWS\": \"arn:aws:iam::111122223333:root\"}` อยู่ด้วย และการสร้าง customer managed policy ล้มเหลวด้วย error ว่า policy มีองค์ประกอบที่ไม่รองรับ ทีมต้องการให้ role ที่แนบ policy นี้ได้ Allow ตามเดิมของ Action และ Resource ควรแก้อย่างไร?",
      "options": [
        "เปลี่ยนค่า Principal เป็น ARN ของ role ที่จะแนบ policy นี้ เพื่อให้ validator รู้ว่า statement มีผลกับใคร",
        "ลบฟิลด์ Principal ออกจาก statement เพราะ identity-based policy ถือว่า principal คือ identity ที่ถูกแนบอยู่แล้ว",
        "เปลี่ยน Version ของ policy เป็น `2008-10-17` เพราะภาษา policy รุ่นเก่ายังรองรับฟิลด์ Principal ใน identity-based policy",
        "ย้าย statement ไปไว้ใน trust policy ของ role โดยคง Principal เดิมไว้ เพื่อให้ role ได้สิทธิ์ตาม Action และ Resource"
      ],
      "answerIndex": 1,
      "explanation": "Principal ใช้เฉพาะ resource-based policy และ trust policy ส่วน identity-based policy ไม่มี Principal เพราะ identity ที่แนบคือ principal อยู่แล้ว จึงต้องลบออก · ใส่ ARN ของ role ก็ยังเป็นฟิลด์ที่ identity-based policy ไม่รองรับ · Version 2008-10-17 ไม่ได้ทำให้ Principal ใช้ได้ และเป็นรุ่นเก่าที่ไม่รองรับ policy variable · trust policy กำหนดว่าใคร assume role ได้ ไม่ได้ให้สิทธิ์ Action/Resource แก่ role"
    },
    {
      "q": "องค์กรมี microservice 15 ตัว แต่ละตัวมี IAM role ของตัวเอง และทุก role ต้องใช้ชุดสิทธิ์ร่วมกัน (อ่าน parameter ใน Parameter Store และเขียน log ไป CloudWatch) ที่ไม่ตรงกับ AWS managed policy ใดเลย ทีมแก้ policy นี้บ่อยและเคยแก้ผิดจนระบบล่ม ต้องการวิธีที่ **แก้ที่เดียวมีผลทุก role และย้อนกลับเป็น version ก่อนหน้าได้** ควรใช้ policy ประเภทใด?",
      "options": [
        "Inline policy ที่มีเนื้อหาเดียวกันฝังในแต่ละ role ทั้ง 15 ตัว โดยเก็บ JSON ต้นฉบับไว้ใน Git เพื่อ rollback เมื่อจำเป็น",
        "AWS managed policy ที่ใกล้เคียงที่สุด แล้ว clone เป็น policy ใหม่ของทีมและแก้เนื้อหา โดยให้ AWS คง version ให้อัตโนมัติ",
        "Customer managed policy หนึ่งตัวที่แนบกับ role ทั้ง 15 ตัว และ set version ก่อนหน้าให้เป็น default เมื่อต้อง rollback",
        "Service control policy (SCP) ที่ผูกกับ OU ของ microservice ทั้งหมด เพื่อให้สิทธิ์ชุดเดียวมีผลกับทุก role"
      ],
      "answerIndex": 2,
      "explanation": "Customer managed policy นำกลับมาใช้ซ้ำกับหลาย identity แก้ที่เดียวมีผลทุกที่ และเก็บได้ถึง 5 version เพื่อ set default กลับได้ · inline policy ผูก 1:1 ต้องแก้ 15 ที่และไม่มี version ในตัว การใช้ Git เป็นภาระเพิ่ม · AWS managed policy แก้เองไม่ได้ การ clone คือการสร้าง customer managed ซึ่งไม่ใช่ AWS ดูแล version ให้ · SCP เป็นเพดานสิทธิ์ ไม่ใช่ตัวให้สิทธิ์แก่ role"
    },
    {
      "q": "แอปบน EC2 ต้องเขียนข้อมูลลง DynamoDB table `orders` เพียงตารางเดียว ทีม governance ต้องการให้ permission นี้ **ผูกแน่นกับ role ของแอปนี้ตัวเดียว** ไม่มีใครนำไปแนบกับ identity อื่นโดยไม่ตั้งใจได้ และเมื่อลบ role ของแอปทิ้ง permission ต้องหายไปพร้อมกันโดยไม่มี policy ค้างใน account ควรให้สิทธิ์อย่างไร?",
      "options": [
        "สร้าง customer managed policy ที่อนุญาต `dynamodb:PutItem` บน table `orders` แล้วแนบกับ role และตั้งชื่อให้ระบุว่าใช้กับแอปนี้เท่านั้น",
        "แนบ AWS managed policy `AmazonDynamoDBFullAccess` กับ role ของแอป แล้วใช้ permissions boundary จำกัดให้เหลือเฉพาะ table `orders`",
        "สร้าง customer managed policy พร้อม condition `aws:PrincipalArn` ผูกกับ role ของแอป แล้วแนบกับ role นั้น",
        "ฝัง inline policy ที่อนุญาต `dynamodb:PutItem` บน table `orders` ไว้ใน role ของแอปโดยตรง"
      ],
      "answerIndex": 3,
      "explanation": "Inline policy มีความสัมพันธ์ 1:1 กับ identity นำไปแนบที่อื่นไม่ได้ และถูกลบพร้อม role จึงตรงทุกข้อ · customer managed policy แม้ตั้งชื่อหรือติด tag ไว้ก็ยังแนบกับ identity อื่นได้และอยู่ต่อหลังลบ role · FullAccess ให้สิทธิ์เกินและเป็น policy กลางที่ identity อื่นแนบได้ boundary ก็ไม่ได้ทำให้ policy ถูกลบตาม role · condition `aws:PrincipalArn` จำกัดผลการใช้ได้ แต่ policy ยังเป็น managed ที่ยังคงอยู่และแนบกับ identity อื่นได้"
    },
    {
      "q": "IAM user `somchai` อยู่ใน group `DataTeam` ที่แนบ policy `Allow s3:*` บนทุก bucket และยังมี inline policy `Deny s3:DeleteObject` บน `arn:aws:s3:::finance/*` ฝั่ง bucket `finance` มี bucket policy ที่ระบุ `Allow s3:DeleteObject` ให้ user `somchai` โดยตรง ทุก policy อยู่ใน account เดียวกัน และไม่มี SCP หรือ permissions boundary เกี่ยวข้อง เมื่อ somchai เรียก DeleteObject บน `finance/report.csv` ผลคืออะไร?",
      "options": [
        "ถูกปฏิเสธ เพราะมี explicit Deny ที่ตรงกับ request และ Deny ชนะ Allow จากทุกแหล่ง",
        "ลบได้ เพราะ resource-based policy ของ bucket ระบุ principal เจาะจงและถูกประเมินก่อน identity-based policy",
        "ลบได้ เพราะมี Allow จากสองแหล่ง (group และ bucket policy) ซึ่งมากกว่า Deny ที่มาจาก inline policy เพียงแหล่งเดียว",
        "ลบได้ เพราะ policy ที่มาจาก group ถูกให้ลำดับความสำคัญเหนือ inline policy ที่ฝังในตัว user"
      ],
      "answerIndex": 0,
      "explanation": "หลักประเมิน policy คือ explicit Deny ชนะเสมอ ไม่ว่ามี Allow กี่แหล่งหรือมาจากชนิดใด · resource-based policy ไม่ได้เหนือกว่า identity-based และลำดับการประเมินไม่มีผล · การนับจำนวน Allow มากกว่า Deny ไม่ใช่เกณฑ์ตัดสิน · policy ผ่าน group กับ inline ของ user ไม่มีลำดับเหนือกัน ทั้งหมดถูกรวมประเมินและ Deny ชนะ"
    },
    {
      "q": "developer ใน account A ถูกกำหนดให้อ่านไฟล์จาก S3 bucket ของ account B โดยตรงด้วย IAM user เดิม (ไม่ assume role) ทีมของ account B เพิ่ม bucket policy ที่ระบุ `Allow s3:GetObject` ให้ ARN ของ IAM user นั้นแล้ว แต่ developer ยังได้ AccessDenied ทั้งที่ bucket ไม่ได้เข้ารหัสด้วย KMS และไม่มี Deny ใด ๆ ควรแก้ที่ใดจึงจะใช้งานได้ **โดยไม่ต้องสร้าง role เพิ่ม**?",
      "options": [
        "สร้าง IAM role ใน account B แล้วให้ developer assume role นั้นก่อนเรียก GetObject",
        "เพิ่ม identity-based policy ใน account A ให้ user มี `s3:GetObject` บน bucket ของ account B",
        "เพิ่ม Principal ระดับ account A (`arn:aws:iam::<A>:root`) ลงใน bucket policy ของ account B อีกหนึ่ง statement",
        "ปิด S3 Block Public Access ในระดับ account ของ account B เพื่อให้ request จาก account อื่นผ่านได้"
      ],
      "answerIndex": 1,
      "explanation": "การเข้าถึงข้าม account ต้องได้ Allow ทั้งสองฝั่ง คือ resource policy ของ account B และ identity policy ใน account A ซึ่งยังขาดอยู่ · assume role ในบัญชี B ใช้ได้แต่ขัดโจทย์ว่าไม่สร้าง role · การเพิ่ม account A root ใน bucket policy เป็นการ Allow ฝั่ง B เพิ่ม ไม่ได้แก้ฝั่ง A ที่ยังไม่มี Allow · Block Public Access จัดการสิทธิ์สาธารณะ ไม่เกี่ยวกับ cross-account ที่ระบุ principal ชัดเจน"
    },
    {
      "q": "แอปของทีม logistics ใช้ IAM user `app-sender` ใน account `111111111111` ส่ง message ไปยัง SQS queue ใน account เดียวกัน user นี้ไม่มี identity-based policy ที่เกี่ยวกับ SQS เลย แต่ queue policy ระบุ `Allow sqs:SendMessage` ให้ ARN ของ `app-sender` โดยตรง ไม่มี Deny, SCP หรือ permissions boundary ที่เกี่ยวข้อง เมื่อ user ส่ง message ผลลัพธ์ของ request คืออะไร?",
      "options": [
        "ถูกปฏิเสธ เพราะ IAM user ต้องมี Allow จาก identity-based policy เสมอ แม้ resource policy จะอนุญาตแล้ว",
        "ถูกปฏิเสธ เพราะ queue policy ใช้อนุญาตได้เฉพาะ principal จาก account อื่นหรือ AWS service เท่านั้น",
        "ส่งสำเร็จ เพราะใน account เดียวกัน Allow จาก resource-based policy เพียงอย่างเดียวก็เพียงพอ",
        "ส่งสำเร็จ แต่เฉพาะเมื่อ queue เปิดใช้ server-side encryption ด้วย KMS key ที่ user มีสิทธิ์ใช้งานเท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "ใน account เดียวกัน AWS ประเมิน identity policy และ resource policy แบบ union มี Allow ฝั่งใดฝั่งหนึ่งโดยไม่มี explicit Deny ก็อนุญาต · การบังคับ Allow ทั้งสองฝั่งใช้เฉพาะ cross-account · queue policy ระบุ principal ใน account เดียวกันได้ปกติ · SSE-KMS เป็นเงื่อนไขของ key ไม่ใช่เงื่อนไขของการ Allow ส่ง message และโจทย์ไม่ได้กำหนดว่ามีการเข้ารหัส"
    },
    {
      "q": "หลังเกิด phishing ที่พนักงานหลายคนถูกขโมยทั้ง password และรหัส TOTP ทีม security ต้องการยกระดับ MFA ของ IAM user ที่มีสิทธิ์สูงให้ **ทนต่อ phishing** ตามที่ AWS แนะนำเป็นอันดับแรก และต้องให้แต่ละคนลงทะเบียนอุปกรณ์สำรองเผื่อกรณีอุปกรณ์หลักหาย ควรเลือกแนวทางใด?",
      "options": [
        "ใช้ virtual MFA app แบบ TOTP และให้ลงทะเบียนแอปในโทรศัพท์สองเครื่องต่อ user เพื่อใช้เป็นตัวสำรอง",
        "ใช้ hardware TOTP token ต่อ user หนึ่งอัน และเก็บ token สำรองไว้ในตู้เซฟของทีม security",
        "ใช้ SMS MFA ที่ส่งรหัสไปยังเบอร์โทรศัพท์ที่ลงทะเบียนไว้ พร้อมกำหนดเบอร์สำรองสองหมายเลข",
        "ใช้ passkey หรือ FIDO security key และให้แต่ละ user ลงทะเบียนอุปกรณ์ MFA ได้หลายตัว (สูงสุด 8 ตัว)"
      ],
      "answerIndex": 3,
      "explanation": "passkey และ FIDO security key ผูกกับโดเมนของ AWS จึงทนต่อ phishing และ IAM user ลงทะเบียน MFA ได้สูงสุด 8 อุปกรณ์ · TOTP จากแอปหรือ hardware token เป็นรหัสที่ผู้ใช้พิมพ์เอง ถูก phishing ขโมยได้เหมือนเดิม · SMS ไม่ใช่ชนิด MFA ที่ IAM รองรับในปัจจุบัน และอ่อนกว่าทุกแบบด้านการถูกดักหรือหลอก"
    },
    {
      "q": "developer ของทีม CI ใช้ YubiKey (FIDO security key) เป็น MFA ของ IAM user เมื่อต้องขอ temporary credentials ที่ผ่าน MFA สำหรับ shell script เขารัน `aws sts get-session-token --serial-number <arn> --token-code <code>` แต่ไม่สามารถหา token code ที่ใช้ได้ และสคริปต์ล้มเหลว ข้อใดอธิบายสาเหตุและให้ทางแก้ที่ถูกต้อง?",
      "options": [
        "security key ส่ง token code เข้า STS API ไม่ได้ ให้ใช้ `aws login` หรือลงทะเบียน TOTP เพิ่มสำหรับกรณีนี้",
        "ต้องผูก YubiKey ในโหมด Hardware TOTP แล้วนำรหัส 6 หลักที่ปุ่มกดสร้างให้ไปใส่ใน `--token-code` ของ STS",
        "ต้องเรียก `aws sts assume-role` พร้อม `--serial-number` และ `--token-code` เดิมแทน เพราะ GetSessionToken ไม่รองรับ FIDO",
        "ต้องเปิดใช้ security key ด้วย `aws iam enable-mfa-device` พร้อม `--authentication-code1` และ `--authentication-code2` ก่อน"
      ],
      "answerIndex": 0,
      "explanation": "WebAuthn/FIDO ใช้ challenge-response ผ่านเบราว์เซอร์ ไม่ได้ให้รหัสตัวเลขที่ใส่ใน API ของ STS ได้ จึงต้องใช้ `aws login` หรือเพิ่ม MFA แบบ TOTP ไว้ใช้กับ CLI · YubiKey ที่ลงทะเบียนเป็น FIDO ไม่ได้สร้าง TOTP ที่ IAM ยอมรับ · AssumeRole ก็รับ token code แบบเดียวกัน จึงติดข้อจำกัดเดียวกัน · enable-mfa-device ใช้ลงทะเบียน TOTP แบบ virtual/hardware ที่ใช้รหัสสองชุด ไม่ใช่ FIDO"
    },
    {
      "q": "แอป Python บน EC2 ของทีม ecommerce อัปโหลดรูปสินค้าไป S3 ผ่าน boto3 ปัจจุบัน developer รัน `aws configure` ใส่ access key ของ IAM user ไว้ในไฟล์บนเครื่อง ทีม security ต้องการกำจัด long-term credentials ออกจาก instance และต้องทำ **โดยไม่แก้โค้ดของแอป** เพราะโค้ดใช้ default credential chain อยู่แล้ว ควรทำอย่างไร?",
      "options": [
        "ย้าย access key ไปไว้ใน environment variables ระดับระบบของ instance แล้วลบไฟล์ `~/.aws/credentials` ออก",
        "Attach IAM role ผ่าน instance profile ให้ instance แล้วลบไฟล์ credentials ออก เพื่อให้ SDK ดึง credentials ชั่วคราวเอง",
        "เก็บ access key ไว้ใน Secrets Manager แล้วเพิ่ม user data script ที่ดึงค่ามาเขียนลงไฟล์ credentials ทุกครั้งที่ boot",
        "สร้าง IAM user ใหม่ที่มีสิทธิ์เฉพาะ `s3:PutObject` แล้วนำ access key ชุดใหม่ใส่แทนชุดเดิมบน instance"
      ],
      "answerIndex": 1,
      "explanation": "instance profile ทำให้ SDK ใน default chain ได้ temporary credentials จาก IMDS โดยไม่ต้องแก้โค้ดและไม่มี key ถาวรเหลือบนเครื่อง · environment variable ยังเป็น long-term key บนเครื่อง · ดึง key จาก Secrets Manager มาเขียนไฟล์ยังเป็น long-term key และเพิ่มงานดูแล · user ใหม่ที่สิทธิ์แคบลงยังเป็น access key ถาวรที่ต้องหมุนเอง"
    },
    {
      "q": "แอปคิวงานบน EC2 ใช้ IAM role ที่แนบกับ instance profile และกำลังให้บริการ production อยู่ ทีมต้องเพิ่มสิทธิ์ `sqs:ReceiveMessage` สำหรับ queue ใหม่ให้แอปทันที ระหว่างที่ instance กำลังรับงานอยู่ และไม่ต้องการให้เกิด **downtime หรือการ restart ใด ๆ** ควรทำอย่างไร?",
      "options": [
        "แก้ permissions policy ของ role แล้ว reboot instance เพื่อให้ IMDS ออก credentials ชุดใหม่ที่มีสิทธิ์ล่าสุด",
        "สร้าง role ใหม่ที่มีสิทธิ์ SQS แล้วใช้ `replace-iam-instance-profile-association` เพื่อสลับ instance profile ของ instance",
        "แก้ permissions policy ของ role ที่ผูกอยู่ให้เพิ่มสิทธิ์ SQS แล้วสิทธิ์ใหม่จะมีผลกับ instance โดยไม่ต้อง restart",
        "แก้ trust policy ของ role เพิ่ม `sqs.amazonaws.com` เป็น principal เพื่อให้ role เข้าถึง queue ใหม่ได้"
      ],
      "answerIndex": 2,
      "explanation": "permissions policy ของ role ถูกประเมินตอนทุก request การแก้ไขมีผลเร็วโดยไม่ต้อง restart หรือเปลี่ยน credentials · reboot ไม่จำเป็นและทำให้ downtime · การสลับ instance profile ทำได้แต่เป็นงานเพิ่มและไม่จำเป็นเมื่อแก้ policy เดิมได้ · trust policy กำหนดว่าใคร assume role ได้ ไม่ได้ให้สิทธิ์เรียก SQS"
    },
    {
      "q": "developer สร้าง IAM role สำหรับ EC2 ด้วย AWS CLI โดยกำหนด trust policy ให้ `ec2.amazonaws.com` assume ได้และแนบ permissions policy ครบ แต่เมื่อ launch instance ผ่าน console กลับไม่เห็น role นี้ในรายการ IAM instance profile ทั้งที่ role ที่เพื่อนร่วมทีมสร้างผ่าน console ปรากฏปกติ ผู้ launch มีสิทธิ์ `iam:ListInstanceProfiles` ครบ ควรแก้อย่างไร?",
      "options": [
        "เพิ่มสิทธิ์ `iam:PassRole` บน role นั้นให้ผู้ launch instance แล้วรีเฟรชหน้า console อีกครั้ง",
        "เพิ่ม `lambda.amazonaws.com` เป็นอีก principal ใน trust policy เพื่อให้ console แสดง role ที่ใช้ได้หลาย service",
        "แนบ AWS managed policy `AmazonEC2FullAccess` ให้ role เพื่อให้ EC2 มองเห็น role ในรายการ",
        "สร้าง instance profile ด้วย CLI แล้วเพิ่ม role นั้นเข้าไปใน instance profile"
      ],
      "answerIndex": 3,
      "explanation": "EC2 ผูกกับ instance profile ไม่ได้ผูกกับ role ตรง ๆ console สร้าง instance profile ให้อัตโนมัติ แต่ CLI ต้องสร้างเองด้วย `create-instance-profile` และ `add-role-to-instance-profile` · PassRole ใช้ตอนผูก role กับ resource ไม่ได้ทำให้ role ปรากฏถ้าไม่มี instance profile · เพิ่ม principal ใน trust policy ไม่ใช่เงื่อนไขการแสดงผล · permission ของ role ไม่เกี่ยวกับการมองเห็นใน dropdown"
    },
    {
      "q": "ก่อนการตรวจ audit ภายนอก ทีม security ต้องส่งหลักฐานระดับ account ว่า IAM user ทุกคนเปิด MFA หรือไม่ มี password ที่ไม่ได้ใช้นานแค่ไหน และ access key แต่ละตัวถูกหมุนหรือใช้ล่าสุดเมื่อใด ทีมต้องการเอกสารเดียวที่ **ครอบคลุมทุก user** โดยไม่ต้องเปิดทีละ user และไม่ต้องตั้งค่าบริการเพิ่ม ควรใช้เครื่องมือใด?",
      "options": [
        "IAM credentials report ที่สร้างและดาวน์โหลดเป็นไฟล์ CSV ระดับ account",
        "IAM Access Advisor ของแต่ละ user แล้วรวบรวมข้อมูลเข้า spreadsheet เอง",
        "AWS CloudTrail event history โดยกรองเฉพาะ event ของ IAM และ STS ในช่วง 90 วันล่าสุด",
        "IAM Access Analyzer ที่เปิดใช้งานในระดับ organization เพื่อรวบรวมสถานะ MFA และ access key ของทุก user"
      ],
      "answerIndex": 0,
      "explanation": "Credentials report เป็น CSV ระดับ account ที่แสดงสถานะ password, MFA และ access key ของ user ทุกคนในไฟล์เดียว · Access Advisor ดูทีละ user/role และแสดง last accessed ของ service ไม่ใช่สถานะ MFA หรือ key · CloudTrail เป็น log ของ event ต้องวิเคราะห์เองและไม่สรุปสถานะ credentials · Access Analyzer หา resource ที่แชร์ออกนอกเขตและสิทธิ์ที่ไม่ได้ใช้ ไม่รายงานสถานะ MFA และต้องเปิดบริการเพิ่ม (unused access analysis เป็นแบบเสียค่าใช้จ่าย)"
    },
    {
      "q": "IAM role ของ data pipeline ถูกแนบ policy ที่ให้สิทธิ์ครอบคลุมถึง 20 service ตั้งแต่ตอน proof of concept เมื่อหลายปีก่อน ตอนนี้ทีมต้องตัดสิทธิ์ที่ไม่เคยถูกใช้ออกตามหลัก least privilege โดยต้องดูจากหลักฐานจริงว่า role นี้เรียก service ใดล่าสุดเมื่อไร และต้องการใช้เครื่องมือในหน้า role ของ IAM console ได้ทันที **ไม่ต้องเขียน query หรือเปิดบริการเพิ่ม** ควรดูจากที่ใด?",
      "options": [
        "IAM credentials report ของ account ซึ่งระบุการใช้งานล่าสุดของแต่ละ service ที่ role เรียก",
        "แท็บ Access Advisor ของ role นั้น ซึ่งแสดง service ที่ role ได้รับสิทธิ์และเวลา last accessed",
        "IAM Access Analyzer external access findings ซึ่งแสดง service ที่ role ไม่เคยเรียกใช้ในช่วงที่ผ่านมา",
        "CloudTrail event history ซึ่งกรองด้วย role name เพื่อดู API call ที่ role เคยเรียกย้อนหลัง"
      ],
      "answerIndex": 1,
      "explanation": "Access Advisor อยู่ในหน้า user/role และแสดงข้อมูล service last accessed ใช้ตัดสิทธิ์ที่ไม่ได้ใช้ได้ทันที · credentials report ระดับ account เก็บสถานะ password/key ไม่ใช่ service ที่ role เรียก · external access findings ตรวจ resource ที่เปิดให้ภายนอก ไม่ใช่ last accessed ของ role · CloudTrail event history ครอบคลุมจำกัด 90 วันและต้องกรอง วิเคราะห์เอง ซึ่งขัดข้อกำหนดว่าไม่ต้องเขียน query"
    },
    {
      "q": "developer ต้องรันคำสั่ง AWS CLI สองสามคำสั่งเพื่อตรวจ resource ใน account จาก laptop ของบริษัทที่นโยบาย **ห้ามติดตั้งโปรแกรมเพิ่มและห้ามเก็บ access key** ไว้ในเครื่อง เขา sign in AWS Management Console ด้วย IAM user อยู่แล้วและต้องการใช้สิทธิ์ของ identity นั้นโดยไม่ตั้งค่า credentials ใด ๆ เพิ่ม ควรใช้อะไร?",
      "options": [
        "ติดตั้ง AWS CLI v2 แบบ portable zip ใน home directory แล้วสร้าง named profile ที่ใช้ access key ชั่วคราว",
        "Launch EC2 instance ชั่วคราวที่ผูก instance role แล้วเชื่อมต่อด้วย EC2 Instance Connect เพื่อรัน CLI",
        "AWS CloudShell จาก Console ซึ่งมี CLI พร้อมใช้และใช้ credentials ของ identity ที่ sign in อยู่",
        "สร้าง Lambda function ที่รันคำสั่ง CLI ที่ต้องการ แล้วเรียกผ่าน test event ใน console"
      ],
      "answerIndex": 2,
      "explanation": "CloudShell เป็น shell ใน browser ที่มี CLI ติดตั้งแล้ว และใช้ credentials ของ identity ที่ล็อกอิน จึงไม่ต้องติดตั้งหรือเก็บ key · portable CLI ก็ยังคือการติดตั้งโปรแกรมและต้องมี key หรือ session ในเครื่อง · EC2 ชั่วคราวใช้ได้แต่เพิ่มงานและค่าใช้จ่าย ทั้งต้องตั้ง role และ network · Lambda รัน CLI ไม่ได้ตรงตามต้องการและเป็นงานเกินจำเป็น"
    },
    {
      "q": "developer ใช้ AWS CloudShell ใน `us-east-1` เก็บ script ไว้ทั้งใน `$HOME` และ `/tmp` วันรุ่งขึ้นเขาเปิด CloudShell ใน `eu-west-1` เพราะทำงานกับ resource ฝั่งยุโรป แล้วหา script ที่เขียนไว้ไม่เจอ ต้องการให้ script **คงอยู่ใช้ได้ในครั้งถัดไป** โดยไม่ต้องจ่ายค่าเก็บข้อมูลเพิ่ม ควรทำอย่างไร?",
      "options": [
        "ย้ายไฟล์ทั้งหมดไปไว้ที่ `/tmp` เพราะ `/tmp` ถูกแชร์ระหว่าง CloudShell environment ของทุก region",
        "สร้าง CloudShell VPC environment เพราะมี persistent storage ใหญ่กว่าและแชร์ข้าม region",
        "เปิดใช้ multi-session ใน Console เพื่อให้ CloudShell ทุก region ใช้ home directory ร่วมกัน",
        "กลับไปเปิด CloudShell ใน us-east-1 และเก็บไฟล์ไว้ใต้ `$HOME` เพราะ persistent storage แยกตาม region"
      ],
      "answerIndex": 3,
      "explanation": "CloudShell ให้ persistent storage 1 GB ต่อ region ใต้ `$HOME` แต่ละ region เป็น environment แยก ไฟล์ใน us-east-1 จึงไม่ปรากฏใน eu-west-1 ต้องกลับไปที่ region เดิม · `/tmp` ไม่ persistent และไม่แชร์ข้าม region · VPC environment ไม่มี persistent storage เลย · multi-session เป็นฟีเจอร์ของ Console สำหรับหลาย identity ไม่เกี่ยวกับ storage ของ CloudShell"
    },
    {
      "q": "pipeline ของระบบ CI ใช้ IAM user `ci-deployer` ที่มี access key ใช้งานอยู่หนึ่งชุด ทีม security สั่งให้ rotate key ทุกไตรมาส โดยมีเงื่อนไขว่า **pipeline ต้องไม่หยุดทำงานแม้ชั่วขณะ** ระหว่างเปลี่ยน key และทีมต้องการยืนยันได้ว่าไม่มี job ที่ยังใช้ key เก่าอยู่ก่อนลบ ควรทำตามขั้นตอนใด?",
      "options": [
        "สร้าง key ชุดที่สอง อัปเดต pipeline ให้ใช้ชุดใหม่ ตรวจ last used ของชุดเก่า แล้ว deactivate และลบเมื่อไม่มีการใช้งาน",
        "deactivate key เดิมก่อน แล้วค่อยสร้างชุดใหม่และอัปเดต pipeline เพื่อให้แน่ใจว่าไม่มี job ใดเหลือใช้ key เก่า",
        "ลบ key เดิมแล้วสร้างชุดใหม่ เนื่องจาก IAM user มี access key ได้เพียงหนึ่งชุดในเวลาเดียวกัน",
        "ใช้ `aws iam update-access-key` เพื่อหมุน secret ของ key เดิมโดยคง Access Key ID เดิมไว้ ให้ pipeline ไม่ต้องแก้ค่า"
      ],
      "answerIndex": 0,
      "explanation": "IAM user มี access key ได้ 2 ชุดเพื่อรองรับ rotation แบบไม่หยุดบริการ: สร้างชุดใหม่ สลับ pipeline ตรวจ last used แล้วค่อย deactivate และลบชุดเก่า · deactivate ก่อนสร้างใหม่ทำให้ pipeline ล้มทันที · IAM user มี key ได้สองชุด ข้ออ้างว่าได้ชุดเดียวผิด · `update-access-key` เปลี่ยนได้เฉพาะสถานะ Active/Inactive ไม่สามารถ regenerate secret"
    },
    {
      "q": "developer ที่ทำงานกับ AWS CLI ทำไฟล์ที่มี Secret Access Key ของตัวเองหายระหว่างเปลี่ยนเครื่อง เขายังจำ Access Key ID ได้ครบ และมีงาน deploy ที่ต้องรันวันนี้ ทีมต้องการแก้ให้เขากลับมาใช้ CLI ได้เร็วที่สุดแบบ **ปลอดภัย** ไม่ลดมาตรฐาน credentials ควรทำอย่างไร?",
      "options": [
        "ให้ administrator เปิดดู Secret Access Key เดิมจากหน้า IAM console แล้วส่งให้ผ่านช่องทางส่วนตัว",
        "สร้าง access key ชุดใหม่ให้ user ตั้งค่า CLI ด้วยชุดใหม่ แล้ว deactivate และลบ key ชุดเดิมที่ Secret หายไป",
        "รัน `aws iam update-access-key --status Active` กับ key เดิม เพื่อให้ IAM แสดง secret เดิมอีกครั้ง",
        "เรียก `aws iam get-access-key-last-used` กับ Access Key ID เดิมเพื่อดึง Secret Access Key กลับมา"
      ],
      "answerIndex": 1,
      "explanation": "Secret Access Key แสดงได้ครั้งเดียวตอนสร้างและกู้คืนไม่ได้ ทางที่ถูกคือสร้างชุดใหม่แล้ว deactivate/ลบชุดเดิม · administrator ไม่สามารถเปิดดู secret เดิมจาก console · update-access-key เปลี่ยนแค่สถานะ ไม่คืน secret · get-access-key-last-used คืนข้อมูลเวลาและ service ที่ใช้ล่าสุด ไม่มี secret"
    },
    {
      "q": "บริษัทตั้ง account password policy แบบ custom ให้ password ของ IAM user หมดอายุทุก 90 วัน หลังครบกำหนด user `nok` ยังไม่เปลี่ยนรหัสผ่านและ Console บังคับให้เปลี่ยนก่อน sign in แต่ script ของ nok ที่ใช้ access key ยังเรียก API ได้ตามปกติ และ root user ก็ไม่ถูกบังคับเปลี่ยนรหัสผ่าน ผู้บริหารถามว่าทำไมจึงเป็นเช่นนี้ ข้อใดอธิบายได้ถูกต้อง?",
      "options": [
        "password policy ต้องแนบเป็น IAM policy กับแต่ละ user และ access key จะหมดอายุเมื่อ password หมดอายุร่วมกับ MFA",
        "access key จะถูกปิดอัตโนมัติเมื่อ user ไม่ได้ sign in Console เกิน 90 วัน แต่ระบบ replicate สถานะช้า จึงยังใช้ได้ชั่วคราว",
        "password policy ใช้กับ password ของ IAM user เท่านั้น ไม่ครอบคลุม access key และ root user",
        "password policy ครอบคลุม root user ด้วยเสมอ แต่ root ถูกยกเว้นเมื่อเปิด MFA และ access key ถูกยกเว้นเมื่อเปิด MFA เช่นกัน"
      ],
      "answerIndex": 2,
      "explanation": "Account password policy กำหนดกฎของ password ของ IAM user (ความยาว ความซับซ้อน อายุ การใช้ซ้ำ) เท่านั้น ไม่เกี่ยวกับ access key ซึ่งต้อง rotate เองหรือเฝ้าดูด้วย credentials report และ root user ก็ไม่อยู่ใน policy นี้ · password policy ตั้งที่ระดับ account ไม่ต้องแนบกับ user และ key ไม่ผูกกับอายุ password · access key ไม่หมดอายุเองตามการไม่ sign in · root ไม่ใช่ IAM user และการเปิด MFA ไม่ได้ทำให้ policy ยกเว้นตามที่อ้าง"
    },
    {
      "q": "หลัง incident ที่ attacker ใช้ access key ของ IAM user ซึ่งไม่ถูกหมุนมา 2 ปีเข้ามาแก้ข้อมูล ทีมตรวจพบว่ามี IAM role หลายตัวถูกตั้ง `\"Action\": \"*\"` และ `\"Resource\": \"*\"` ผู้บริหารถามว่าตาม **Shared Responsibility Model** ของ IAM ใครต้องรับผิดชอบการหมุน key และการกำหนดเนื้อหา policy ข้อใดถูกต้อง?",
      "options": [
        "AWS รับผิดชอบการหมุน access key ของ IAM user ให้อัตโนมัติ เพราะ IAM เป็น managed service ส่วนลูกค้ารับผิดชอบแค่เนื้อหา policy",
        "AWS รับผิดชอบทั้งสองเรื่อง เพราะ IAM Access Analyzer จะแก้ policy ที่เปิดกว้างเกินไปให้อัตโนมัติโดยไม่ต้องให้ลูกค้าตั้งค่า",
        "รับผิดชอบร่วมกัน โดย AWS ต้องบล็อกการบันทึก policy ที่ใช้ wildcard ทุกตำแหน่งก่อนที่ลูกค้าจะสร้างได้",
        "ลูกค้ารับผิดชอบทั้งการหมุน credentials และการกำหนด policy ตาม least privilege ส่วน AWS ดูแลโครงสร้างพื้นฐานของ IAM"
      ],
      "answerIndex": 3,
      "explanation": "ใน IAM ลูกค้าจัดการ user, group, role, policy, MFA, การหมุน key และ least privilege ส่วน AWS รับผิดชอบความปลอดภัยของ infrastructure และบริการ IAM เอง · AWS ไม่หมุน access key ให้ลูกค้า · Access Analyzer สร้าง findings ให้ตรวจสอบ ไม่ได้แก้ policy ให้เอง · AWS ไม่ปฏิเสธ policy ที่ใช้ wildcard การออกแบบ policy เป็นหน้าที่ของลูกค้า"
    },
    {
      "q": "แอปบน EC2 ได้ AccessDenied ตอนเขียน S3 ทั้งที่ developer แนบ role ที่มีสิทธิ์ `s3:PutObject` ครบแล้ว สงสัยว่ามี access key ของ user คนเก่าค้างอยู่ใน environment variable ซึ่ง SDK ใช้ก่อน instance role ตาม credential chain ทีมต้องการ **ยืนยันว่า request ถูกเซ็นด้วย identity ใดจริง** โดยใช้คำสั่งเดียวบน instance ที่ใช้ได้กับทั้ง user และ role และไม่ต้องขอสิทธิ์ IAM เพิ่ม ควรรันอะไร?",
      "options": [
        "`aws sts get-caller-identity` เพื่อดู account และ ARN ของ identity ที่ CLI/SDK ใช้เรียก API จริง",
        "`aws iam get-user` เพื่อดูว่า user ใดเป็นเจ้าของ credentials ที่ CLI กำลังใช้อยู่บน instance",
        "`aws ec2 describe-iam-instance-profile-associations` เพื่อดูว่า instance ใช้ role ใดอยู่ในปัจจุบัน",
        "`aws iam get-credential-report` เพื่อดูว่า identity ใดเรียก API จาก instance นี้ล่าสุด"
      ],
      "answerIndex": 0,
      "explanation": "`sts get-caller-identity` คืน Account, UserId และ ARN ของ identity ที่เซ็น request จริง และไม่ต้องมี permission ใด · `iam get-user` ต้องมีสิทธิ์และใช้ไม่ได้กับ role · `describe-iam-instance-profile-associations` บอกว่า role ใดผูกอยู่ ไม่ได้บอกว่า SDK เลือก credentials ตัวใดจาก chain ซึ่งเป็นปัญหาหลัก · credentials report สรุปสถานะ credentials ระดับ account ไม่ระบุการเรียก API จาก instance"
    },
    {
      "q": "developer ทำงานกับ 3 AWS account (dev, staging, prod) จาก laptop เดียวผ่าน CLI ปัจจุบันเขาใช้ default profile ตัวเดียวและแก้ค่าด้วยตัวเองทุกครั้ง จนเคยรัน script ลบข้อมูลใน prod ผิด account ทีมต้องการให้ **แยก credentials ของแต่ละ account** และเลือกได้ว่าคำสั่งหนึ่ง ๆ จะรันกับ account ใด ควรตั้งค่าอย่างไร?",
      "options": [
        "รัน `aws configure` ใหม่ทุกครั้งที่สลับ account เพื่อเขียนทับ default profile ด้วย credentials ของ account ที่ต้องการ",
        "สร้าง named profile แยกต่อ account ด้วย `aws configure --profile <ชื่อ>` แล้วระบุ `--profile` ตอนรันคำสั่ง",
        "กำหนด `--region` ให้ต่างกันในแต่ละ account เพื่อให้ CLI แยก credentials ตาม region ที่ตั้งไว้",
        "เขียนหลายบล็อก `[default]` ซ้ำใน `~/.aws/credentials` แล้วให้ CLI เลือกบล็อกที่ตรงกับ account ปลายทางเอง"
      ],
      "answerIndex": 1,
      "explanation": "Named profile เก็บ credentials และ config แยกชุด เลือกใช้ได้ด้วย `--profile` หรือ `AWS_PROFILE` · เขียนทับ default ทุกครั้งคือสาเหตุเดิมของความผิดพลาด · region ไม่เกี่ยวกับการเลือก account เพราะ credentials ไม่ผูกกับ region · ชื่อ section ซ้ำทำให้ไม่แน่นอนว่าจะอ่านบล็อกใด CLI ไม่เลือกตามปลายทาง"
    },
    {
      "q": "batch job ของทีม data ที่รันบนเซิร์ฟเวอร์ on-premises ใช้ IAM user ของตัวเองเรียก `AssumeRole` ไปยัง role ใน account อีกฝั่งเพื่อประมวลผลไฟล์ใน S3 แต่ละรอบใช้เวลาประมาณ 3 ชั่วโมง และ credentials ที่ได้หมดอายุหลัง 1 ชั่วโมงทุกครั้งทำให้ job ล้ม ทีมต้องการให้ session อยู่ครบตลอด job **โดยไม่ต้อง refresh credentials กลางทาง** ควรทำอย่างไร?",
      "options": [
        "ตั้ง `--duration-seconds 86400` ตอนเรียก AssumeRole เพื่อขอ session ยาว 24 ชั่วโมง โดยไม่แก้ค่า role",
        "ให้ job เรียก AssumeRole ต่อกันเป็นลำดับ (role chaining) เพื่อให้ session ใหม่ต่ออายุของ session เดิม",
        "เพิ่ม maximum session duration ของ role ปลายทางให้ไม่ต่ำกว่า 3 ชั่วโมง แล้วขอ session ด้วย `--duration-seconds`",
        "เพิ่ม condition เกี่ยวกับ session duration ใน trust policy ของ role เพื่อขยายอายุ session เป็น 3 ชั่วโมง"
      ],
      "answerIndex": 2,
      "explanation": "อายุ session ของ AssumeRole ตั้งได้ไม่เกิน maximum session duration ของ role (ค่าเริ่มต้น 1 ชั่วโมง ตั้งได้สูงสุด 12 ชั่วโมง) จึงต้องแก้ค่านี้ก่อนแล้วขอด้วย `--duration-seconds` · ขอ 24 ชั่วโมงเกินเพดาน 12 ชั่วโมงและเกินค่า role จึงล้มเหลว · role chaining จำกัด session ที่ 1 ชั่วโมงและไม่ใช่การต่ออายุ · trust policy กำหนดว่าใคร assume ได้ ไม่ได้ควบคุมอายุ session"
    },
    {
      "q": "developer ที่ดูแล account dev และ prod ต้องสลับดู resource ผ่าน AWS Management Console หลายครั้งต่อวัน ปัจจุบันเขา sign out แล้ว sign in ใหม่ หรือเปิด Incognito window เพื่อใช้อีก account ไปพร้อมกัน ต้องการเปิด Console ของ **หลาย identity พร้อมกันใน browser เดียว** ด้วยฟีเจอร์ของ AWS โดยไม่ต้องติดตั้งอะไรเพิ่ม ควรทำอย่างไร?",
      "options": [
        "ใช้ Switch Role จาก account menu แล้วเปิด Console หลายแท็บ เพื่อให้แต่ละแท็บถือคนละ role พร้อมกัน",
        "สร้าง IAM user เดียวที่เป็นสมาชิกของทั้งสอง account เพราะ IAM เป็น global service จึงใช้ข้าม account ได้",
        "ตั้ง named profile สองชุดใน `~/.aws/config` แล้วให้ Console อ่าน profile เพื่อสลับ identity เอง",
        "เปิด Turn on multi-session ใน account menu แล้ว sign in หลาย identity ได้พร้อมกันสูงสุด 5 identities"
      ],
      "answerIndex": 3,
      "explanation": "Multi-session ต้อง opt-in แล้ว sign in ได้สูงสุด 5 identity พร้อมกันในแท็บแยก ต่าง account ได้ · Switch Role ใน session เดียวสลับ identity ได้ครั้งละหนึ่ง การเปิดแท็บเพิ่มไม่ได้แยก identity · IAM user เป็นของ account เดียว ไม่มี user ที่สังกัดสอง account · named profile เป็นของ CLI/SDK ไม่ใช่ Console"
    }
  ]
};

export default topic;
