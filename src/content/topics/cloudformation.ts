import type { Topic } from "../types";

const topic: Topic = {
  "slug": "cloudformation",
  "no": "15",
  "title": "AWS CloudFormation",
  "subtitle": "Infrastructure as Code",
  "category": "devtools",
  "icon": "Layers",
  "summary": "IaC ด้วย CloudFormation: template, parameters, intrinsic functions, rollbacks, service role, policies, custom resources และ StackSets",
  "readMin": 11,
  "sections": [
    {
      "id": "iac-and-overview",
      "no": "01",
      "title": "IaC Concept และ CloudFormation Overview",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS CloudFormation** คือบริการ **Infrastructure as Code (IaC)** (เขียนโครงสร้างพื้นฐานเป็นโค้ด) ที่สร้าง resource ใน AWS ตามไฟล์ที่เราเขียน"
        },
        {
          "type": "bulletList",
          "items": [
            "เราเขียน **template** (ไฟล์ YAML หรือ JSON) ประกาศว่าต้องการ resources (ของที่สร้างใน AWS เช่น EC2, S3) อะไร",
            "CloudFormation provision (จัดสร้าง) และจัดการให้อัตโนมัติ แทนการกดสร้างทีละตัวใน Console (manual)",
            "resource ที่สร้างจาก template หนึ่งฉบับรวมเป็นกลุ่มเดียวเรียกว่า **stack**"
          ]
        },
        {
          "type": "heading",
          "text": "ข้อดีหลักของการเขียนเป็นโค้ด"
        },
        {
          "type": "bulletList",
          "items": [
            "**No manual creation** — ทุกอย่างถูก code ไว้ ลดความผิดพลาดและทำซ้ำได้ (reproducible)",
            "**Version control** — template เก็บใน Git ได้ ทำ code review ได้",
            "**Cost tracking** — แต่ละ resource มี **stack ID** ทำให้ tag และคำนวณค่าใช้จ่ายต่อ stack ได้ง่าย",
            "**Declarative** — เราบอก 'ปลายทาง' ที่ต้องการ ไม่ต้องเขียนลำดับการสร้างเอง CloudFormation จัดลำดับ dependency ให้",
            "CloudFormation **ฟรี** ไม่มีค่าบริการ จ่ายเฉพาะ resources ที่มันสร้าง"
          ]
        },
        {
          "type": "heading",
          "text": "ประโยชน์ของ CloudFormation (ตามคอร์ส)"
        },
        {
          "type": "paragraph",
          "text": "ประโยชน์ที่คอร์สเน้นมีเรื่องต้นทุน ความเร็วในการทำงาน การแยกชั้นของ stack และวิธี deploy ดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**Cost**: resource ใน stack ถูก tag ด้วย stack id จึงดูค่าใช้จ่ายแยกตาม stack ได้ และ **ประเมินราคาจาก template ได้**",
            "**ประหยัดเงิน**: ฝั่ง dev ลบ stack ตอนเย็น แล้วสร้างใหม่ตอนเช้า (สร้างซ้ำได้เหมือนเดิมทุกครั้ง)",
            "**Productivity** (ทำงานได้เร็วขึ้น): สร้างและทำลาย infrastructure ได้ทันที, generate diagram ได้, ใช้ template สำเร็จรูปจากเว็บได้",
            "ไม่ต้องคิดลำดับการสร้างเอง เพราะ CloudFormation จัดลำดับให้",
            "**Separation of concerns** (แยกหน้าที่ให้ชัด): แยก stack เป็นชั้น เช่น **VPC stack / Network stack / App stack**",
            "**Deployment**: แบบ **manual** (Console / CloudFormation Designer) หรือ **automated** (แก้ YAML แล้ว deploy ด้วย CLI) ซึ่งเป็นวิธีที่แนะนำ"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "เมื่อ deploy template ผ่าน Console หรือ CLI ตัวไฟล์ template จะถูกอัปโหลดไปเก็บใน **S3** ก่อนเสมอ การแก้ template ต้องทำผ่านการ re-upload เวอร์ชันใหม่ ไม่ได้แก้ใน S3 โดยตรง",
          "title": "Template ต้องอัปโหลดไป S3"
        }
      ]
    },
    {
      "id": "stack-lifecycle",
      "no": "02",
      "title": "สร้าง Update และลบ Stack (Console, CLI, Designer)",
      "blocks": [
        {
          "type": "heading",
          "text": "Create Stack"
        },
        {
          "type": "paragraph",
          "text": "การสร้าง stack ทำผ่าน Console หรือ CLI โดยส่ง template และค่า Parameters (ค่า input ที่ส่งเข้า template) ลงไป ขั้นตอนและข้อจำกัดด้านขนาดมีดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "Console: Create stack -> เลือก template (upload ไฟล์ -> เก็บใน S3, ระบุ S3 URL, หรือ **Infrastructure Composer / Designer**) -> ใส่ **Stack name** และ Parameters",
            "ต่อด้วย **Stack options** (tags, **IAM service role** (role ที่ CloudFormation ใช้สร้าง resource แทนเรา ดูหัวข้อ 11), rollback configuration, notification, stack policy (ดูหัวข้อ 14), termination protection) -> Review -> Create",
            "ดูความคืบหน้าที่แท็บ **Events**, resource ที่สร้างที่แท็บ **Resources**, ค่า output ที่แท็บ **Outputs**",
            "**tags ของ stack ถูกส่งต่อให้ resource** ที่รองรับ tag โดยอัตโนมัติ",
            "**ขนาด template**: ส่งตรง (inline/`--template-body`) ได้สูงสุด **51,200 bytes**; ถ้าใหญ่กว่านั้นต้องอัปโหลดไป **S3** (`--template-url`) ซึ่งรองรับสูงสุด **1 MB**",
            "**Resources สูงสุด 500 ต่อ template**, Parameters สูงสุด 200 ตัว — เกินให้แตกเป็น nested stacks"
          ]
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "# สร้าง stack\naws cloudformation create-stack --stack-name my-stack \\\n  --template-body file://template.yaml \\\n  --parameters ParameterKey=InstanceType,ParameterValue=t3.micro \\\n  --capabilities CAPABILITY_IAM\n\n# create หรือ update ในคำสั่งเดียว (สร้าง change set แล้ว execute ให้)\naws cloudformation deploy --template-file template.yaml \\\n  --stack-name my-stack --parameter-overrides InstanceType=t3.small \\\n  --capabilities CAPABILITY_IAM\n\n# preview change set โดยยังไม่ execute\naws cloudformation deploy ... --no-execute-changeset\n\naws cloudformation delete-stack --stack-name my-stack"
        },
        {
          "type": "heading",
          "text": "Update Stack"
        },
        {
          "type": "paragraph",
          "text": "เมื่อแก้ template แล้ว update CloudFormation จะแก้เฉพาะส่วนที่ต่าง แต่ผลต่อ resource ไม่เหมือนกัน แบ่งเป็น 3 แบบ ซึ่งข้อสอบชอบถาม"
        },
        {
          "type": "bulletList",
          "items": [
            "แก้ template (หรือ parameter) แล้ว update — CloudFormation เทียบกับ template เดิมและแก้เฉพาะ resource ที่เปลี่ยน",
            "การแก้แต่ละ property มี 3 แบบ ดูได้จาก docs ของ resource นั้น หรือดูล่วงหน้าด้วย **Change Set**",
            "**Update with No Interruption** = ไม่กระทบการทำงาน และ physical ID (รหัสจริงของ resource เช่น instance ID) เดิม",
            "**Some Interruption** = หยุดชั่วคราว เช่น เปลี่ยน instance type ของ EC2",
            "**Replacement** = สร้าง resource ใหม่ (**physical ID ใหม่**) แล้วลบของเก่า เช่น เปลี่ยน AZ ของ EC2 หรือ Port ของ RDS",
            "`aws cloudformation deploy` เป็นคำสั่งระดับสูง ทำ **create-change-set + execute** ให้ในคำสั่งเดียว (ใช้ได้ทั้งสร้างและ update)",
            "ถ้าไม่มีอะไรเปลี่ยน `deploy` จะจบโดยไม่ error (เว้นแต่ใส่ `--fail-on-empty-changeset`)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Change Set: ดูก่อนว่าจะเปลี่ยนอะไร",
          "body": "**Change Set** = ตัวอย่าง (preview) ของการ update แสดงว่า resource ไหนจะ Add / Modify / Remove และจะถูก **Replace** หรือไม่ โดยยังไม่แตะ stack จริง ใช้ดูล่วงหน้าว่า update จะลบหรือสร้าง resource ใหม่ที่ทำให้ข้อมูลหายหรือไม่ แล้วค่อยกด **execute** (สั่งทำจริง)"
        },
        {
          "type": "paragraph",
          "text": "รายละเอียดการใช้ Change Set และความต่างจาก validate-template"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้างหลายอันเปรียบเทียบกันได้ แล้วค่อย **execute** อันที่ต้องการ (หลัง execute change set อื่นของ stack จะถูกลบ)",
            "**ไม่รับประกันว่า update จะสำเร็จ** (ปัญหาตอนรันจริงอาจยังเกิดได้)",
            "`validate-template` ตรวจแค่ syntax ของ template ส่วน change set ดู 'ผลที่จะเกิด' กับ stack"
          ]
        },
        {
          "type": "heading",
          "text": "Delete Stack"
        },
        {
          "type": "paragraph",
          "text": "การลบ stack คือการลบ resource ทั้งกลุ่มในครั้งเดียว มีกรณีที่ลบไม่สำเร็จที่ต้องรู้"
        },
        {
          "type": "bulletList",
          "items": [
            "ลบ stack = **ลบ resource ทั้งหมดใน stack** (ยกเว้นที่ตั้ง **DeletionPolicy** เป็น Retain/Snapshot) — ถ้าลบ resource ใดไม่ได้ stack จะเป็น `DELETE_FAILED` (เช่น S3 bucket ที่ยังมี object, security group ที่ยังถูกใช้)",
            "ถ้าเปิด **termination protection** ต้องปิดก่อนจึงจะลบได้",
            "เหตุผลที่ต้องจัด resource เป็น stack: ลบ environment ทั้งชุดได้ในครั้งเดียว ไม่มี resource ตกค้าง (ลดค่าใช้จ่าย)"
          ]
        }
      ]
    },
    {
      "id": "yaml-crash-course",
      "no": "03",
      "title": "YAML Crash Course",
      "blocks": [
        {
          "type": "paragraph",
          "text": "CloudFormation template เขียนเป็น **YAML** (อ่านง่ายกว่า JSON และมี **comment**) หรือ JSON ก็ได้ — ในคอร์สใช้ YAML เป็นหลัก ควรรู้ syntax พื้นฐาน 5 อย่าง (อ่านโค้ดตัวอย่างใน template ได้ง่ายขึ้น)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Key-value pair**: `Name: value` (ต้องมีช่องว่างหลัง `:`)",
            "**Nesting ด้วย indentation** (ใช้ space เท่านั้น **ห้ามใช้ tab**) — ย่อหน้าผิดคือ error ที่พบบ่อยที่สุด",
            "**Array/List**: ขึ้นต้นด้วย `- ` ต่อรายการ หรือเขียนแบบ inline `[a, b, c]`",
            "**Multi-line string**: `|` เก็บบรรทัดใหม่ตามเดิม (ใช้กับ UserData script = สคริปต์ที่รันตอน EC2 boot ครั้งแรก), `>` พับบรรทัดเป็น space เดียว",
            "**Comment**: ขึ้นต้นด้วย `#` (JSON ไม่มี comment)"
          ]
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "Resources:\n  MyInstance:                # nesting = indentation\n    Type: AWS::EC2::Instance\n    Properties:\n      InstanceType: t3.micro\n      SecurityGroups:        # list\n        - !Ref SG1\n        - !Ref SG2\n      UserData:\n        Fn::Base64: !Sub |   # multi-line string\n          #!/bin/bash\n          echo \"Hello ${AWS::StackName}\""
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "ฟังก์ชันแบบย่อ (short form)",
          "body": "ใน YAML เขียน intrinsic function (ฟังก์ชันในตัวของ CloudFormation ดูหัวข้อ 08) ได้ 2 แบบ: **long form** `Fn::Base64: ...` หรือ **short form** `!Ref`, `!Sub`, `!GetAtt`, `!Join` ฯลฯ · **ข้อควรระวัง: ห้ามซ้อน short form ของฟังก์ชันเดียวกันติดกัน** (เช่น `!GetAtt !GetAtt`) ให้ใช้ long form ชั้นนอกแทน"
        }
      ]
    },
    {
      "id": "template-structure",
      "no": "04",
      "title": "Template Structure (โครงสร้าง Template)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Template ประกอบด้วยหลาย section แต่จำสำคัญ: มีแค่ **Resources เท่านั้นที่บังคับ (mandatory)** section อื่น ๆ เป็น optional ทั้งหมด"
        },
        {
          "type": "comparison",
          "headers": [
            "Section",
            "บังคับ?",
            "หน้าที่"
          ],
          "rows": [
            [
              "Resources",
              "ใช่ (จำเป็น)",
              "ประกาศ AWS resources ที่จะสร้าง เช่น EC2, S3, RDS"
            ],
            [
              "Parameters",
              "ไม่",
              "ค่า input แบบ dynamic ที่ส่งเข้ามาตอน deploy เพื่อให้ template reuse ได้"
            ],
            [
              "Mappings",
              "ไม่",
              "ค่าคงที่ (static) แบบ lookup table เช่น map ภูมิภาค -> AMI ID (AMI = image ต้นแบบของ EC2)"
            ],
            [
              "Outputs",
              "ไม่",
              "ค่าที่ export ออกจาก stack เพื่อให้ stack อื่นหรือผู้ใช้นำไปใช้ต่อ"
            ],
            [
              "Conditions",
              "ไม่",
              "เงื่อนไข (true/false) ควบคุมว่าจะสร้าง resource หรือไม่"
            ],
            [
              "Metadata",
              "ไม่",
              "ข้อมูลเพิ่มเติมของ template รวมถึง config สำหรับ cfn-init (helper script ที่ติดตั้ง software บน instance จาก AWS::CloudFormation::Init)"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "Section อื่นที่ optional แต่พบบ่อย: **Transform** (ใช้เรียก macros = ตัวขยาย template / **SAM** = ส่วนขยายสำหรับเขียนแอป serverless), **Description**, **AWSTemplateFormatVersion** และ **Rules**"
        },
        {
          "type": "code",
          "text": "AWSTemplateFormatVersion: \"2010-09-09\"\nDescription: Demo template\nParameters:\n  InstanceType:\n    Type: String\n    Default: t2.micro\n    AllowedValues: [t2.micro, t2.small]\nResources:\n  MyInstance:\n    Type: AWS::EC2::Instance\n    Properties:\n      InstanceType: !Ref InstanceType\n      ImageId: ami-0abcdef1234567890\nOutputs:\n  InstanceId:\n    Value: !Ref MyInstance",
          "lang": "yaml"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าข้อสอบถามว่า section ไหน 'บังคับ' หรือ 'อย่างน้อยต้องมี' คำตอบคือ **Resources** เสมอ และ template ที่ไม่มี Resources จะ deploy ไม่ผ่าน",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "parameters-mappings",
      "no": "05",
      "title": "Parameters และ Mappings",
      "blocks": [
        {
          "type": "heading",
          "text": "Parameters (ค่า input แบบ dynamic)"
        },
        {
          "type": "paragraph",
          "text": "**Parameters** ใช้รับค่าจากภายนอกตอน deploy ทำให้ template ยืดหยุ่นและ reuse ได้ (template เดียวใช้ได้หลาย environment) · properties สำคัญ:"
        },
        {
          "type": "bulletList",
          "items": [
            "Type, Default, AllowedValues, AllowedPattern, MinLength/MaxLength (ตัวกำหนดชนิดและกฎตรวจค่า อธิบายด้านล่าง)",
            "**NoEcho** (ซ่อนค่า เช่น password)"
          ]
        },
        {
          "type": "heading",
          "text": "วิธีใช้ Parameters และชนิดพิเศษ"
        },
        {
          "type": "paragraph",
          "text": "ควรใช้ Parameter เมื่อค่ายังไม่รู้ล่วงหน้า และมีชนิดพิเศษที่ช่วยให้ Console ตรวจค่าให้"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ Parameters เมื่อค่านั้น 'ไม่รู้ล่วงหน้า' หรือ 'จะเปลี่ยนได้' เช่น instance type (ขนาดเครื่อง EC2), key pair name (ชื่อกุญแจสำหรับ SSH เข้าเครื่อง)",
            "Type พิเศษ: **AWS-Specific Parameter Types** เช่น AWS::EC2::KeyPair::KeyName ช่วยให้ Console แสดง dropdown และ validate ค่าจริงในบัญชีได้",
            "**SSM Parameter Types** — ดึงค่าจาก **Systems Manager Parameter Store** (ที่เก็บค่า config ของ AWS) เช่นล่าสุดของ AMI ID ได้",
            "อ้างถึงค่าด้วย **Fn::Ref** (หรือ !Ref ใน YAML)"
          ]
        },
        {
          "type": "heading",
          "text": "Parameter types แบบ list และกฎตรวจค่า (constraints)"
        },
        {
          "type": "paragraph",
          "text": "Parameter รับได้ทั้งค่าเดียวและรายการ และเรากำหนดกฎให้ CloudFormation ตรวจค่าที่ผู้ใช้ใส่ก่อน deploy ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**Parameter types พื้นฐาน**: `String`, `Number`, `List<Number>`, `CommaDelimitedList` — `Number` ตรวจว่าเป็นตัวเลข แต่เมื่อ `!Ref` ค่าจะกลายเป็น string",
            "**`CommaDelimitedList`** = รายการ string คั่นด้วย comma เช่น `\"test,dev,prod\"` -> `[\"test\",\"dev\",\"prod\"]` (ตัดช่องว่างหน้าหลังของแต่ละค่าให้) ดึงสมาชิกด้วย `!Select [0, !Ref MyList]`",
            "**`List<Number>`** = รายการตัวเลขคั่นด้วย comma เช่น `\"80,20\"` -> `[\"80\",\"20\"]` (ตรวจว่าเป็นตัวเลข แต่ตอน `!Ref` กลายเป็นรายการ string)",
            "**`List<AWS-specific type>`** เช่น `List<AWS::EC2::Subnet::Id>`, `List<AWS::EC2::SecurityGroup::Id>` = รายการ resource ที่มีอยู่แล้วในบัญชี CloudFormation จะตรวจให้ว่ามีอยู่จริง",
            "ถ้าส่งรายการนี้ผ่าน CLI ต้อง escape comma ใน `ParameterValue` ด้วย `\\\\`",
            "**Constraint properties** = กฎตรวจค่าที่ผู้ใช้ใส่: `AllowedValues` (เลือกได้เฉพาะรายการนี้), `AllowedPattern` (ต้องตรง regex = รูปแบบข้อความที่กำหนด), `MinLength`/`MaxLength` (ใช้กับ `String`), `MinValue`/`MaxValue` (ใช้กับ `Number`)",
            "**`ConstraintDescription`** = ข้อความที่แสดงเมื่อค่าไม่ผ่านกฎ (ถ้าไม่ตั้ง จะเห็นแค่ error ว่า 'must match pattern ...')",
            "ถ้า `AllowedValues` ถูกใช้กับ `CommaDelimitedList` ทุกค่าในรายการต้องอยู่ใน allowed values"
          ]
        },
        {
          "type": "heading",
          "text": "Dynamic References (ดึงค่า config / secret จากบริการอื่น)"
        },
        {
          "type": "paragraph",
          "text": "อย่าเขียน password หรือค่า config ที่เปลี่ยนบ่อยลงใน template ตรง ๆ เพราะ template มักเก็บใน Git ให้ใช้ dynamic reference (การอ้างถึงค่าที่เก็บไว้ที่อื่น) แทน ดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "เก็บไว้ใน **Systems Manager Parameter Store** หรือ **Secrets Manager** (บริการเก็บและหมุนเวียน secret เช่น password)",
            "ใน template เขียน **dynamic reference** รูปแบบ `{{resolve:...}}`",
            "CloudFormation ไปดึงค่าจริงให้ตอนสร้างหรืออัปเดต stack"
          ]
        },
        {
          "type": "paragraph",
          "text": "dynamic reference มี 3 ชนิด ต่างกันที่แหล่งที่ดึงค่า (ssm-secure ใช้กับค่าที่เข้ารหัสไว้)"
        },
        {
          "type": "comparison",
          "headers": [
            "ชนิด",
            "ดึงค่าจาก",
            "รูปแบบ"
          ],
          "rows": [
            [
              "ssm",
              "Parameter Store (ชนิด String / StringList)",
              "{{resolve:ssm:ชื่อparameter:version}}"
            ],
            [
              "ssm-secure",
              "Parameter Store (ชนิด SecureString)",
              "{{resolve:ssm-secure:ชื่อparameter:version}}"
            ],
            [
              "secretsmanager",
              "Secrets Manager",
              "{{resolve:secretsmanager:secret-id:SecretString:json-key:version-stage:version-id}}"
            ]
          ]
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "Resources:\n  MyDB:\n    Type: AWS::RDS::DBInstance\n    Properties:\n      Engine: mysql\n      DBInstanceClass: db.t3.micro\n      AllocatedStorage: \"20\"\n      MasterUsername: '{{resolve:secretsmanager:MySecret:SecretString:username}}'\n      MasterUserPassword: '{{resolve:secretsmanager:MySecret:SecretString:password}}'"
        },
        {
          "type": "heading",
          "text": "กฎและข้อจำกัดของ dynamic reference"
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่างข้างบนดึง username/password ของ DB จาก Secrets Manager สิ่งที่ต้องระวังเรื่อง version การดึงค่าใหม่ สิทธิ์ และที่ที่ใช้ไม่ได้มีดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้าไม่ระบุ `version` ของ `ssm` / `ssm-secure` CloudFormation จะใช้ **version ล่าสุด** ทุกครั้งที่สร้างหรืออัปเดต stack",
            "Secrets Manager: ถ้าไม่ระบุ version-stage / version-id จะได้ version **AWSCURRENT** (version ปัจจุบันของ secret) (แนะนำให้ไม่ระบุ เพื่อให้ทำงานคู่กับ automatic rotation = การเปลี่ยน secret อัตโนมัติตามรอบ ได้)",
            "**เปลี่ยนค่าใน Parameter Store / Secrets Manager อย่างเดียว ยังไม่พอ** CloudFormation จะดึงค่าใหม่เฉพาะตอนสร้าง หรือตอน update ที่แก้ resource ที่ใช้ reference นั้น",
            "ต้องมีสิทธิ์ IAM (ของผู้สั่ง หรือ service role ของ stack): `ssm:GetParameters` (Parameter Store) หรือ `secretsmanager:GetSecretValue` (Secrets Manager)",
            "ใส่ dynamic reference ได้สูงสุด **60 ตัว** ต่อ template",
            "**ใช้ไม่ได้** ใน `UserData` ของ EC2 และใน `AWS::CloudFormation::Init`; ค่า secure (`ssm-secure`, `secretsmanager`) ใช้กับ custom resource ไม่ได้",
            "CloudFormation ไม่ทำ drift detection (การตรวจว่า resource จริงต่างจาก template หรือไม่) กับ dynamic reference"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"ไม่ต้องการเก็บ database password ใน template หรือใน Git\" -> ใช้ **dynamic reference** ไปที่ **Secrets Manager** (หรือ `ssm-secure`) · `NoEcho` แค่ซ่อนค่าตอนแสดงผล ผู้ใช้ยังต้องพิมพ์ค่าเองทุกครั้ง · อยากได้ค่า config ล่าสุดจาก Parameter Store -> **SSM Parameter Type** ใน Parameters"
        },
        {
          "type": "heading",
          "text": "Mappings (ค่าคงที่แบบ lookup)"
        },
        {
          "type": "paragraph",
          "text": "**Mappings** เป็นค่า static hard-code ที่รู้ล่วงหน้าทั้งหมด เหมาะกับ lookup table เช่น mapping **Region -> AMI ID** หรือ environment -> instance size อ่านค่าด้วย **Fn::FindInMap [ MapName, TopLevelKey, SecondLevelKey ]**"
        },
        {
          "type": "code",
          "text": "Mappings:\n  RegionMap:\n    us-east-1:\n      AMI: ami-0ff8a91507f77f867\n    ap-southeast-1:\n      AMI: ami-08569b978cc4dfa10\nResources:\n  MyInstance:\n    Type: AWS::EC2::Instance\n    Properties:\n      ImageId: !FindInMap [RegionMap, !Ref \"AWS::Region\", AMI]",
          "lang": "yaml"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าค่ารู้แน่นอนล่วงหน้าทั้งหมด (เช่นตาราง Region->AMI) ให้ใช้ **Mappings** ส่วน **Parameters** ใช้เมื่อต้องการให้ user กำหนดตอน deploy หรือค่าจะเปลี่ยนได้ อย่าสับสนสองตัวนี้ในข้อ scenario",
          "title": "กับดักข้อสอบ: Parameters vs Mappings"
        }
      ]
    },
    {
      "id": "outputs-exports",
      "no": "06",
      "title": "Outputs & Exports (Cross-Stack Reference)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "section **Outputs** (optional) ประกาศค่าที่อยากให้เห็นหลัง stack สร้างเสร็จ และใช้แชร์ค่าให้ stack อื่น (cross-stack reference) ได้ ดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "ดูได้ใน console/CLI (`describe-stacks`)",
            "หรือ **Export** ออกไปให้ stack อื่นนำไปใช้ เช่น VPC ID (เครือข่ายส่วนตัว), Subnet ID (ช่วง IP ย่อยใน VPC), Security Group ID (firewall ของ resource)",
            "ใช้แยก stack เครือข่ายออกจาก stack แอป"
          ]
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "# Stack A (network)\nOutputs:\n  VpcId:\n    Description: VPC ID\n    Value: !Ref MyVPC\n    Export:\n      Name: NetworkStack-VpcId   # ต้อง unique ใน Region/บัญชี\n\n# Stack B (app)\nResources:\n  MySG:\n    Type: AWS::EC2::SecurityGroup\n    Properties:\n      GroupDescription: App SG\n      VpcId: !ImportValue NetworkStack-VpcId"
        },
        {
          "type": "paragraph",
          "text": "ใช้ **Outputs + Export** เพื่อแชร์ค่า (เช่น VPC ID, SecurityGroup ID) ข้าม stack แล้ว stack อื่นดึงด้วย **Fn::ImportValue** เหมาะเมื่อ stack มี lifecycle แยกกันแต่ต้องพึ่งพากัน"
        },
        {
          "type": "heading",
          "text": "กฎและข้อจำกัดของ Export / ImportValue"
        },
        {
          "type": "paragraph",
          "text": "การแชร์ค่าข้าม stack ทำให้ stack ผูกพึ่งกัน จึงมีข้อจำกัดที่ต้องรู้"
        },
        {
          "type": "bulletList",
          "items": [
            "ชื่อ Export **ต้อง unique ภายใน Region/บัญชีเดียวกัน**",
            "ห้ามลบ/แก้ค่าที่ถูก Export อยู่ ถ้ายังมี stack อื่น ImportValue อยู่ -> จะ update/delete ไม่ได้",
            "Cross-stack reference ทำงานภายใน **Region เดียวกันและบัญชีเดียวกัน** เท่านั้น"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Fn::ImportValue** ใช้ได้เฉพาะค่าที่ **Export** ไว้ (Output ที่ไม่ Export ให้ stack อื่นเรียกไม่ได้)",
            "ใน template ของ stack ปลายทางเขียนว่า `!ImportValue ชื่อExport`",
            "Template มี Outputs ได้สูงสุด **200** รายการ",
            "เทียบกับ Nested Stack (stack ที่ฝังอยู่ใน stack แม่): Cross-stack = แชร์ค่าระหว่าง stack ที่ lifecycle (วงจรสร้าง-แก้-ลบ) แยกกัน; Nested = reuse component (ดูหัวข้อ Stacks & Nested Stacks)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้า output value ถูก **Export** และมี stack อื่นกำลัง **Fn::ImportValue** อยู่ คุณจะ **ลบหรือแก้ค่านั้นไม่ได้** ต้องไปลบ/แก้ stack ฝั่งที่ import ก่อน ข้อสอบชอบให้เลือกว่าทำไม update stack ล้มเหลว",
          "title": "กับดักข้อสอบ: Export ที่ถูกใช้อยู่"
        }
      ]
    },
    {
      "id": "conditions",
      "no": "07",
      "title": "Conditions (เงื่อนไขการสร้าง resource)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Conditions** ใช้ควบคุมการสร้าง resource หรือกำหนดค่า property ตามเงื่อนไข เช่น สร้างต่างกันระหว่าง dev/prod หรือสร้างเฉพาะบาง Region เงื่อนไขประเมินจาก Parameters, Mappings หรือ condition อื่น"
        },
        {
          "type": "code",
          "text": "Parameters:\n  EnvType:\n    Type: String\n    AllowedValues: [dev, prod]\nConditions:\n  IsProduction: !Equals [!Ref EnvType, prod]\nResources:\n  ProdOnlyBucket:\n    Type: AWS::S3::Bucket\n    Condition: IsProduction",
          "lang": "yaml"
        },
        {
          "type": "paragraph",
          "text": "จากตัวอย่าง `IsProduction` จะเป็น true เมื่อ EnvType = prod และ bucket จะถูกสร้างเฉพาะตอนนั้น วิธีผูกและฟังก์ชันที่ใช้มีดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "ผูกเงื่อนไขกับ resource ด้วย key **Condition:** ในตัว resource",
            "condition functions ใช้ได้: **Fn::And, Fn::Or, Fn::Not, Fn::Equals**",
            "ใช้ **Fn::If** เพื่อเลือกค่า property ตามเงื่อนไข (เลือกค่า ไม่ใช่สร้าง resource — ต่างจาก key `Condition:` ที่ตัดสินว่าจะสร้าง resource หรือไม่)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Scenario 'อยากให้ template เดียวใช้ได้ทั้ง dev และ prod และสร้างบาง resource เฉพาะ prod' -> คำตอบคือใช้ **Conditions** ร่วมกับ **Parameters** ไม่ใช่แยกหลาย template",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "intrinsic-functions",
      "no": "08",
      "title": "Intrinsic Functions (ฟังก์ชันในตัว)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Intrinsic Functions** คือฟังก์ชันที่ CloudFormation provide ให้ใช้อ้างอิงค่าระหว่าง resources/parameters ภายใน template เป็นหัวใจของข้อสอบ"
        },
        {
          "type": "subCard",
          "title": "Fn::Ref (!Ref)",
          "desc": "อ้างถึงค่า: ถ้า ref ไปที่ **Parameter** ได้ค่าของ parameter, ถ้า ref ไปที่ **Resource** ส่วนใหญ่ได้ **physical ID** (เช่น instance ID) — แต่บางชนิดได้ค่าอื่น ต้องดู docs"
        },
        {
          "type": "subCard",
          "title": "Fn::GetAtt (!GetAtt)",
          "desc": "ดึง **attribute** ของ resource ที่ Ref ให้ไม่ได้ เช่น !GetAtt MyEC2.PublicDnsName หรือ !GetAtt MyEC2.AvailabilityZone — ข้อสอบชอบถามว่าจะเอา AZ/DNS ของ EC2 ต้องใช้ GetAtt"
        },
        {
          "type": "subCard",
          "title": "Fn::Sub (!Sub)",
          "desc": "แทนค่าตัวแปรในสตริง เช่น !Sub \"Hello ${MyBucket}\" สะดวกกว่าการต่อ string เอง"
        },
        {
          "type": "subCard",
          "title": "Fn::Join / Fn::Select / Fn::Base64 / Fn::If / Fn::ImportValue",
          "desc": "Join = ต่อ string ด้วย delimiter | Select = เลือก element จาก list ตาม index | Base64 = encode string (ใช้กับ EC2 **UserData**) | If = เลือกค่าตามเงื่อนไข | ImportValue = ดึงค่าที่ stack อื่น Export ไว้"
        },
        {
          "type": "heading",
          "text": "ฟังก์ชันอื่นที่ควรรู้"
        },
        {
          "type": "paragraph",
          "text": "นอกจาก 5 ตัวหลักด้านบน ยังมีฟังก์ชันเสริมเหล่านี้ที่ใช้บ่อยตอนเขียน template"
        },
        {
          "type": "bulletList",
          "items": [
            "**Condition Functions**: Fn::And, Fn::Or, Fn::Not, Fn::Equals, Fn::If — ใช้สร้าง logic ใน Conditions section",
            "**Fn::FindInMap** — อ่านค่าจาก Mappings",
            "**Fn::GetAZs** — คืน list ของ Availability Zones ในภูมิภาคนั้น มักใช้คู่กับ Fn::Select",
            "**Fn::Split** — แตก string เป็น list ตาม delimiter (ตรงข้ามกับ Join) มักใช้คู่ Select เช่น `!Select [2, !Split [\",\", !ImportValue AccountSubnetIDs]]`",
            "**Fn::Cidr** — แบ่ง CIDR block (ช่วงเลข IP ของเครือข่าย) เป็น CIDR ย่อยหลายก้อน รับ 3 ค่า: `ipBlock`, `count` (1-256), `cidrBits` (เช่น 8 = mask /24 สำหรับ IPv4) มักใช้ตั้ง subnet",
            "**Fn::Length** (นับจำนวนสมาชิกใน list) และ **Fn::ForEach** (วน loop สร้าง resource/output ซ้ำจาก collection) ต้องประกาศ `Transform: AWS::LanguageExtensions` ใน template",
            "**Fn::Transform** — เรียก macro (ตัวขยาย/แปลง template เช่น `AWS::Include`) กับ **เฉพาะส่วน** ของ template",
            "ต่างจาก section `Transform` ที่ประมวลผล **ทั้ง template**",
            "UserData ต้อง wrap ด้วย **Fn::Base64** เสมอ"
          ]
        },
        {
          "type": "code",
          "text": "# ตัวอย่างรวมหลายฟังก์ชัน\nUserData:\n  Fn::Base64: !Sub |\n    #!/bin/bash\n    echo \"Region is ${AWS::Region}\"\nSubnetAZ: !Select [0, !GetAZs \"\"]\nName: !Join [\"-\", [\"app\", !Ref \"AWS::StackName\"]]",
          "lang": "yaml"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำกฎ: 'อยากได้ค่าที่ Ref ไม่ให้ -> ใช้ **GetAtt**' เช่น Private/Public IP, DNS, AZ ของ EC2 และ UserData script ต้องเข้ารหัสด้วย **Fn::Base64**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "pseudo-parameters",
      "no": "09",
      "title": "Pseudo Parameters (ตัวแปรในตัว AWS)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Pseudo Parameters** คือค่าที่ AWS ให้มาในทุก template โดยไม่ต้องประกาศ ใช้ผ่าน !Ref ได้เลย (ARN = รหัสเต็มที่ระบุ resource ใน AWS)"
        },
        {
          "type": "comparison",
          "headers": [
            "Pseudo Parameter",
            "ค่าที่ได้ (ตัวอย่าง)"
          ],
          "rows": [
            [
              "AWS::AccountId",
              "1234567890 (เลขบัญชี)"
            ],
            [
              "AWS::Region",
              "us-east-1 (ภูมิภาคที่ deploy stack)"
            ],
            [
              "AWS::StackName",
              "ชื่อ stack ปัจจุบัน"
            ],
            [
              "AWS::StackId",
              "ARN เต็มของ stack"
            ],
            [
              "AWS::NotificationARNs",
              "list ของ SNS ARN ที่ผูกกับ stack"
            ],
            [
              "AWS::NoValue",
              "เมื่อคืนค่านี้ resource property จะถูกลบออก (มักใช้คู่ Fn::If)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "เมื่อ Fn::If คืน **AWS::NoValue** จะเท่ากับ 'ไม่กำหนด property นั้นเลย' มักใช้ในกรณีจะใส่ property เฉพาะตอนเงื่อนไขเป็นจริง เช่น สร้าง RDS จาก snapshot เฉพาะใน prod",
          "title": "AWS::NoValue ใช้ทำอะไร"
        }
      ]
    },
    {
      "id": "rollbacks",
      "no": "10",
      "title": "Rollbacks & Stack Failure Options",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Rollback คือการย้อน stack กลับสู่สถานะก่อนหน้าเมื่อ create/update ล้มเหลว (ส่วนใหญ่เกิดอัตโนมัติ) หัวข้อนี้สรุปว่าแต่ละกรณีเกิดอะไร และแก้อย่างไร"
        },
        {
          "type": "heading",
          "text": "Rollback เมื่อ Create / Update ล้มเหลว"
        },
        {
          "type": "bulletList",
          "items": [
            "**Create ล้มเหลว** (default): rollback **ลบทุกอย่างที่สร้างไป** สถานะ `ROLLBACK_COMPLETE` ดู log เพื่อ debug",
            "**ปิด rollback / Preserve successfully provisioned resources**: เก็บ resource ที่สร้างสำเร็จไว้ให้ debug (ใช้ได้เมื่อ stack เป็น `CREATE_FAILED` หรือ `UPDATE_FAILED`)",
            "**Update ล้มเหลว**: rollback กลับ **last known working state** อัตโนมัติ และดู error ใน stack events",
            "**`UPDATE_ROLLBACK_FAILED`** (สถานะที่ rollback ของ update ล้มเหลว): rollback เองก็ล้มเหลว (เช่น มีคนลบ resource นอก CloudFormation) ตอนนี้ stack **update ไม่ได้**",
            "วิธีแก้: แก้สาเหตุก่อน แล้วสั่ง **`continue-update-rollback`** (ถ้ายังติดอยู่ ข้าม resource ที่มีปัญหาได้ด้วย `--resources-to-skip`)",
            "**Rollback triggers**: ให้ CloudFormation **เฝ้าดู CloudWatch alarm** (ตัวเตือนเมื่อ metric เกินเกณฑ์) ระหว่าง create/update ถ้า alarm เข้า `ALARM` จะ rollback ทั้งหมด",
            "ตั้ง alarm ได้สูงสุด **5 ตัว** (alarm ธรรมดาหรือ composite alarm) และตั้ง **monitoring time** ได้ 0-180 นาที (เฝ้าต่อหลัง deploy เสร็จ)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"stack ค้างที่ UPDATE_ROLLBACK_FAILED\" -> แก้สาเหตุ แล้ว **ContinueUpdateRollback**  |  \"ต้องการดู resource ที่ create fail\" -> **ปิด rollback** (preserve resources)"
        }
      ]
    },
    {
      "id": "service-role",
      "no": "11",
      "title": "IAM Service Role ของ CloudFormation",
      "blocks": [
        {
          "type": "paragraph",
          "text": "โดย default CloudFormation ใช้ **สิทธิ์ของผู้ที่สั่ง** (session จาก user/role ของเรา) สร้าง/แก้/ลบ resource ถ้าอยากแยกสิทธิ์ ให้ใช้ service role (IAM role ที่ให้บริการอื่นสวมสิทธิ์ทำงานแทนเรา) ดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "**ใช้เมื่อ:** อยากให้ **CloudFormation ใช้ IAM role เฉพาะ** แทน",
            "สร้าง **service role** (trust policy = `cloudformation.amazonaws.com` คือกำหนดว่า CloudFormation เป็นผู้สวม role นี้ได้)",
            "ระบุตอน create/update stack (`--role-arn`)"
          ]
        },
        {
          "type": "heading",
          "text": "ผลของ service role และสิทธิ์ iam:PassRole"
        },
        {
          "type": "paragraph",
          "text": "`iam:PassRole` คือสิทธิ์ที่ให้ผู้ใช้ \"ส่งต่อ\" role ให้บริการอื่นใช้ ผู้สั่ง deploy ต้องมีสิทธิ์นี้บน service role"
        },
        {
          "type": "bulletList",
          "items": [
            "ช่วย **แยกสิทธิ์** (least privilege = ให้สิทธิ์เท่าที่จำเป็นเท่านั้น): ผู้ใช้มีสิทธิ์แค่ใช้ CloudFormation กับ **`iam:PassRole`** ไม่ต้องมีสิทธิ์สร้าง resource เอง",
            "ตัวอย่าง: ทีม dev สั่ง deploy ได้ แต่ไม่มีสิทธิ์ลบ VPC โดยตรง",
            "ผู้สั่งต้องมีสิทธิ์ **`iam:PassRole`** บน role นั้น",
            "เมื่อผูก service role กับ stack แล้ว CloudFormation จะ **ใช้ role นี้กับทุก operation** ของ stack (create/update/delete)",
            "**เอา role ออกจาก stack ไม่ได้** (เปลี่ยนเป็น role อื่นได้)",
            "ผู้ใช้คนอื่นที่แก้ stack นี้ได้ ก็ใช้ role นี้ได้แม้ไม่มี PassRole จึงต้องให้สิทธิ์ role แบบ least privilege",
            "ถ้าไม่ระบุ service role จะใช้สิทธิ์ของผู้เรียกเอง"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"ให้ user สร้าง stack ได้ทั้งที่ user ไม่มีสิทธิ์สร้าง resource เหล่านั้นโดยตรง\" -> **CloudFormation service role + iam:PassRole** · อย่าสับสนกับ **Capabilities (CAPABILITY_IAM)** ซึ่งเป็นการยอมรับว่า template จะสร้าง IAM resource"
        }
      ]
    },
    {
      "id": "capabilities-iam",
      "no": "12",
      "title": "Capabilities (CAPABILITY_IAM)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ถ้า template **สร้าง IAM resource** (role, user, policy…) CloudFormation บังคับให้ **ยืนยัน (acknowledge)** ว่ารับรู้ มิฉะนั้นจะ fail ด้วย `InsufficientCapabilitiesException`"
        },
        {
          "type": "paragraph",
          "text": "Capability คือ flag ที่ส่งไปพร้อมคำสั่ง deploy เพื่อยืนยันว่ารับรู้ มี 3 ชนิด เลือกตามสิ่งที่ template ทำ"
        },
        {
          "type": "bulletList",
          "items": [
            "**`CAPABILITY_IAM`**: ใช้เมื่อ template มี IAM resource",
            "**`CAPABILITY_NAMED_IAM`**: ใช้เมื่อ IAM resource มี **ชื่อกำหนดเอง** (custom name)",
            "ส่งผ่าน `--capabilities` ใน `create-stack` / `update-stack` / `deploy` หรือติ๊ก \"I acknowledge…\" ใน Console",
            "**`CAPABILITY_AUTO_EXPAND`**: ใช้เมื่อ template มี **macro / nested application (SAM)** ที่ต้องขยายก่อน deploy"
          ]
        }
      ]
    },
    {
      "id": "deletion-policy",
      "no": "13",
      "title": "DeletionPolicy, UpdateReplacePolicy, UpdatePolicy, CreationPolicy และ DependsOn",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**DeletionPolicy** ควบคุมว่าเกิดอะไรกับ resource เมื่อ **ลบออกจาก stack / ลบ stack** ส่วน **UpdateReplacePolicy** ควบคุมตอน resource ถูก **replace ระหว่าง update**"
        },
        {
          "type": "comparison",
          "headers": [
            "DeletionPolicy",
            "ผลลัพธ์"
          ],
          "rows": [
            [
              "Delete (default)",
              "ลบ resource ทิ้ง (ยกเว้น S3 bucket ที่ยังมี object จะลบไม่ได้)"
            ],
            [
              "Retain",
              "เก็บ resource ไว้ ไม่ลบ แม้ลบ stack — ใช้กับ resource ที่ห้ามหาย"
            ],
            [
              "Snapshot",
              "ทำ snapshot ก่อนลบ (ใช้ได้กับ resource ที่ทำ snapshot ได้ เช่น RDS, EBS Volume, ElastiCache, Redshift)"
            ]
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**RDS DBInstance** default DeletionPolicy คือ **Snapshot** (ระวัง: ค่า default ของ RDS ไม่ใช่ Delete)",
            "ถ้าตั้ง DeletionPolicy: Retain ควรตั้ง **UpdateReplacePolicy: Retain** ด้วยเพื่อกันข้อมูลหายตอน replace",
            "**DependsOn** บังคับลำดับการสร้าง: resource A จะสร้างหลัง B เสร็จ — ใช้เมื่อ CloudFormation เดา dependency เองไม่ได้ (ไม่มี Ref/GetAtt เชื่อมกัน)"
          ]
        },
        {
          "type": "code",
          "text": "Resources:\n  MyDatabase:\n    Type: AWS::RDS::DBInstance\n    DeletionPolicy: Snapshot\n    UpdateReplacePolicy: Snapshot\n    Properties:\n      Engine: mysql\n      DBInstanceClass: db.t3.micro\n      AllocatedStorage: \"20\"\n      MasterUsername: admin\n      MasterUserPassword: !Ref DBPassword",
          "lang": "yaml"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**S3 bucket ที่ยังมี object** จะลบไม่ได้แม้ DeletionPolicy เป็น Delete (ต้อง empty ก่อน) · **Snapshot** ใช้ได้เฉพาะ resource ที่รองรับ snapshot (RDS, EBS Volume, ElastiCache cluster, Redshift, Neptune, DocumentDB) ไม่ใช่ทุก resource",
          "title": "กับดักข้อสอบ: S3 และ Snapshot"
        },
        {
          "type": "heading",
          "text": "UpdatePolicy: ควบคุมวิธี update ของ resource"
        },
        {
          "type": "paragraph",
          "text": "**UpdatePolicy** บอก CloudFormation ว่าจะ **update resource บางชนิดอย่างไร** (ไม่ใช่เรื่องลบหรือ replace แบบ 2 ตัวบน) ใช้กับ resource เฉพาะ เช่น Auto Scaling group และ Lambda alias"
        },
        {
          "type": "bulletList",
          "items": [
            "**AutoScalingRollingUpdate** — ทยอยเปลี่ยน **instance** ใน Auto Scaling group ทีละชุด (ไม่ replace ทั้ง group)",
            "**AutoScalingReplacingUpdate** — สร้าง **Auto Scaling group ใหม่ทั้งตัว** พร้อม instance ใหม่ ถ้าล้มเหลวจะ rollback กลับไปใช้ group เดิม (ต้องมี EC2 capacity พอสำหรับทั้ง group เก่าและใหม่)",
            "**AutoScalingScheduledAction**, **AutoScalingInstanceRefresh** — policy อื่นของ Auto Scaling group",
            "**CodeDeployLambdaAliasUpdate** — ใช้กับ Lambda alias",
            "ยังมีของ ElastiCache/OpenSearch (`UseOnlineResharding`, `EnableVersionUpgrade`) และ AppStream fleet อีกด้วย"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "ค่าที่ตั้งใน **AutoScalingRollingUpdate**: `MaxBatchSize` (เปลี่ยนพร้อมกันได้กี่ instance, default **1**, สูงสุด **100**)",
            "`MinInstancesInService` (จำนวน instance ขั้นต่ำที่ต้องรันอยู่ระหว่าง update) และ `MinSuccessfulInstancesPercent`",
            "`PauseTime` (รอระหว่างชุด รูปแบบ ISO 8601 เช่น `PT5M`) — ถ้า `WaitOnResourceSignals: true` จะเป็น **timeout รอ signal** (default `PT5M`)",
            "`SuspendProcesses` (ระงับ process ของ Auto Scaling ระหว่าง update เช่น `AZRebalance`, `ReplaceUnhealthy`)"
          ]
        },
        {
          "type": "heading",
          "text": "CreationPolicy: รอ signal ก่อนถือว่าสร้างเสร็จ"
        },
        {
          "type": "paragraph",
          "text": "**CreationPolicy** ทำให้ resource **ยังไม่เป็น `CREATE_COMPLETE`** จนกว่าจะได้รับ **success signal** ครบตามจำนวน หรือหมดเวลา ใช้เมื่อสร้าง resource แล้วยังต้องรอให้โปรแกรมบนเครื่องติดตั้งเสร็จ"
        },
        {
          "type": "bulletList",
          "items": [
            "ส่ง signal ด้วย **`cfn-signal`** (helper script บน instance) หรือ API **`SignalResource`**",
            "ตั้ง `ResourceSignal`: `Count` (จำนวน signal ที่ต้องได้ default **1**) และ `Timeout` (เวลารอสูงสุด)",
            "ได้ **failure signal** หรือ **หมดเวลาก่อนได้ signal ครบ** -> การสร้าง resource ล้มเหลว และ stack **rollback**",
            "ใช้ได้กับ **4 ชนิด resource เท่านั้น**: `AWS::AutoScaling::AutoScalingGroup`, `AWS::EC2::Instance`, `AWS::CloudFormation::WaitCondition` และ `AWS::AppStream::Fleet`",
            "ทำงานเฉพาะตอน **สร้าง** resource (ไม่ใช่ตอน update)",
            "กับ Auto Scaling group ใช้ `AutoScalingCreationPolicy.MinSuccessfulInstancesPercent` (0–100, default **100**) กำหนดสัดส่วน instance ที่ต้องส่ง success"
          ]
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "Resources:\n  WebServer:\n    Type: AWS::EC2::Instance\n    CreationPolicy:\n      ResourceSignal:\n        Count: 1\n        Timeout: PT10M   # รอ signal สูงสุด 10 นาที\n  AppGroup:\n    Type: AWS::AutoScaling::AutoScalingGroup\n    UpdatePolicy:\n      AutoScalingRollingUpdate:\n        MinInstancesInService: 1\n        MaxBatchSize: 2\n        WaitOnResourceSignals: true\n        PauseTime: PT10M"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "จำ 4 attribute นี้ให้แยก",
          "body": "**DeletionPolicy** = ตอนลบ | **UpdateReplacePolicy** = ตอน resource ถูก replace | **UpdatePolicy** = วิธี update ASG/Lambda alias | **CreationPolicy** = รอ signal ตอนสร้าง (`cfn-signal`) | โจทย์ \"รอให้ติดตั้งแอปบน EC2 เสร็จก่อนถือว่า stack สร้างเสร็จ\" -> **CreationPolicy** | \"update ASG ทีละ instance ไม่ให้ downtime\" -> **UpdatePolicy (AutoScalingRollingUpdate)**"
        }
      ]
    },
    {
      "id": "stack-policies",
      "no": "14",
      "title": "Stack Policy & Termination Protection",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Stack Policy** คือ JSON ที่กำหนดว่า **update action ใดทำได้กับ resource ใด** ระหว่าง stack update ใช้เป็นตาข่ายกันพลาดไม่ให้ resource สำคัญ (เช่น database) ถูกแก้/replace โดยไม่ตั้งใจ"
        },
        {
          "type": "heading",
          "text": "กฎการทำงานของ Stack Policy และ Termination Protection"
        },
        {
          "type": "paragraph",
          "text": "Stack Policy กัน \"การแก้\" ส่วน Termination Protection กัน \"การลบ stack\" สองอย่างนี้ต่างกัน ดูกฎด้านล่าง"
        },
        {
          "type": "bulletList",
          "items": [
            "ตอนสร้าง stack **ยังไม่มี stack policy** จึง update ได้ทุกอย่าง",
            "**เมื่อตั้ง stack policy แล้ว ทุก resource ถูกป้องกันโดย default** ต้อง `Allow` อย่างชัดเจนในสิ่งที่ต้องการให้แก้ได้",
            "มี stack policy ได้ **ฉบับเดียวต่อ stack** และลบไม่ได้ (ถ้าไม่ต้องการแล้ว ให้แก้เป็น Allow ทั้งหมด)",
            "stack policy ใช้ **เฉพาะตอน update** ไม่ใช่การคุมสิทธิ์ผู้ใช้ (คุมสิทธิ์ด้วย **IAM**)",
            "**Termination protection** กัน **การลบ stack** (คนละเรื่องกับ stack policy ที่กัน update) และมีผลกับ nested stack ด้วย"
          ]
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"Statement\": [\n    { \"Effect\": \"Allow\", \"Action\": \"Update:*\", \"Principal\": \"*\", \"Resource\": \"*\" },\n    { \"Effect\": \"Deny\", \"Action\": \"Update:Replace\", \"Principal\": \"*\",\n      \"Resource\": \"LogicalResourceId/ProductionDatabase\" }\n  ]\n}"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "\"ป้องกันไม่ให้ production database ถูก update\" -> **Stack Policy**  |  \"ป้องกันการลบ stack ทั้งก้อน\" -> **Termination Protection**  |  \"ป้องกันการลบ resource เดี่ยวๆ\" -> **DeletionPolicy**"
        }
      ]
    },
    {
      "id": "custom-resources",
      "no": "15",
      "title": "Custom Resources",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Custom Resource** (`AWS::CloudFormation::CustomResource` หรือ `Custom::<ชื่อ>`) ให้เราเขียน **provisioning logic เอง** ที่ CloudFormation จะเรียกตอน create / update / delete stack"
        },
        {
          "type": "bulletList",
          "items": [
            "**ใช้เมื่อ:** ทำสิ่งที่ CloudFormation ยังไม่รองรับ",
            "ตัวอย่าง: resource ภายนอก AWS, empty S3 bucket ก่อนลบ, ดึงค่า dynamic (เช่น AMI ล่าสุด)"
          ]
        },
        {
          "type": "heading",
          "text": "วิธีทำงานของ Custom Resource (ServiceToken และ flow)"
        },
        {
          "type": "paragraph",
          "text": "CloudFormation เรียก Lambda (หรือ SNS) ของเรา รอให้โค้ดทำงานเสร็จ แล้วรอรับผลตอบกลับ จึงเดินต่อ ลำดับและข้อควรระวังมีดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องมี property **`ServiceToken`** = ARN ของ **Lambda function** (Lambda-backed — พบมากสุด) หรือ **SNS topic** (ช่องทางส่งข้อความแจ้งเตือน) — **ServiceToken ต้องอยู่ Region เดียวกับ stack** (ทั้ง Lambda และ SNS) และแก้ค่านี้ตอน update ไม่ได้ (เปลี่ยน = replacement)",
            "Flow ขั้นที่ 1: CloudFormation ส่ง request ไปที่ function (`RequestType` = Create/Update/Delete พร้อม `ResourceProperties` และ **`ResponseURL` เป็น pre-signed S3 URL** = ลิงก์ S3 ชั่วคราวที่ function ใช้ส่งผลกลับ)",
            "Flow ขั้นที่ 2: function ทำงานเสร็จ แล้วส่ง response `SUCCESS`/`FAILED` (+ `PhysicalResourceId`, `Data`) กลับไปที่ ResponseURL",
            "Flow ขั้นที่ 3: CloudFormation เห็น response แล้วทำต่อ",
            "ใน Lambda ใช้ library **`cfn-response`** (inline Node.js/Python) ช่วยส่ง response ได้",
            "ถ้า **ไม่ส่ง response กลับ** stack จะค้างจนครบ timeout (default **1 ชั่วโมง** ลดได้ด้วย `ServiceTimeout`) แล้ว fail",
            "ค่าที่ส่งกลับใน `Data` ดึงใช้ใน template ด้วย **`Fn::GetAtt`**; ขนาด response สูงสุด **4,096 bytes**",
            "ต้องจัดการ **Delete** request ให้ถูกต้องด้วย (ไม่งั้น stack ลบไม่ได้) และถ้ามี secret ให้ใช้ `NoEcho`"
          ]
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "Resources:\n  EmptyBucketOnDelete:\n    Type: Custom::EmptyBucket\n    Properties:\n      ServiceToken: !GetAtt EmptyBucketFunction.Arn   # Lambda ARN\n      BucketName: !Ref MyBucket"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"ทำสิ่งที่ CloudFormation ไม่รองรับ / ล้าง S3 bucket ก่อนลบ stack / เรียก API ภายนอกตอน deploy\" -> **Custom Resource (Lambda-backed)** · \"stack ค้างตอนลบเพราะ Lambda ไม่ส่ง response\" -> ตรวจว่าส่ง SUCCESS/FAILED ไป ResponseURL (cfn-response) ครบทั้ง Create/Update/Delete"
        }
      ]
    },
    {
      "id": "stacksets",
      "no": "16",
      "title": "StackSets",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**StackSets** ใช้ deploy stack เดียวกันไปยัง **หลายบัญชี (accounts) และหลาย Region พร้อมกัน** จากจุดเดียว เมื่อ update template ตัว StackSet จะอัปเดต stack instances ทั้งหมดในทุก account/region ที่ผูกไว้"
        },
        {
          "type": "paragraph",
          "text": "StackSets เหมาะกับงานที่ต้องวางของเหมือนกันในหลายบัญชี เช่น องค์กรที่ใช้ AWS Organizations (บริการจัดกลุ่มหลาย AWS account ภายใต้องค์กรเดียว)"
        },
        {
          "type": "bulletList",
          "items": [
            "เหมาะกับองค์กรที่ใช้ **AWS Organizations** ต้องการ baseline เหมือนกันทุกบัญชี เช่น IAM roles, security config",
            "มี **administrator account** (ที่สร้าง StackSet) และ **target accounts** (ที่ stack ไป deploy)",
            "รองรับ **automatic deployment** ไปยังบัญชีใหม่ที่เพิ่มเข้ามาใน Organization (ผ่าน service-managed permissions)",
            "เมื่อลบ stack instances จาก StackSet จะลบ resources ในทุก target ที่เลือก"
          ]
        },
        {
          "type": "heading",
          "text": "Permission model, การจัดการ และ quota ของ StackSets"
        },
        {
          "type": "paragraph",
          "text": "StackSets ต้องมี role ให้ admin account ไปสร้าง stack ใน target account ได้ มี 2 วิธีตั้ง role ต่างกันที่ใครเป็นคนสร้าง role"
        },
        {
          "type": "bulletList",
          "items": [
            "**Permission model** มี 2 แบบ",
            "**self-managed** = สร้าง IAM role เอง: `AWSCloudFormationStackSetAdministrationRole` ในบัญชี admin และ `AWSCloudFormationStackSetExecutionRole` ในบัญชีเป้าหมาย",
            "**service-managed** = ใช้ AWS Organizations สร้าง role ให้อัตโนมัติ และ auto-deploy ไปบัญชีใหม่ได้",
            "**Stack instance** = stack หนึ่งตัวใน account+Region หนึ่ง; ตั้ง **maximum concurrent accounts / failure tolerance** เพื่อคุมการ rollout เป็นรอบ ๆ",
            "**ใครสร้าง/จัดการ StackSet ได้** แบบ self-managed: **administrator account**",
            "แบบ service-managed: **management account ของ Organization** และ **delegated administrator** (member account ที่ register ไว้ได้สูงสุด **5 บัญชีต่อ Organization**)",
            "StackSet แบบ service-managed จะถูกสร้างใน management account เสมอ แม้ delegated administrator เป็นคนสร้าง",
            "Quota: **1,000 stack sets** ต่อ administrator account, **100,000 stack instances** ต่อ stack set"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Scenario 'deploy resource เดียวกันไปหลาย account/region ทีเดียว' -> คำตอบคือ **StackSets** ไม่ใช่ nested stacks หรือ cross-stack",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ใน CloudFormation template section ใดที่เป็น 'บังคับ' (mandatory) ต้องมีเสมอ?",
      "options": [
        "Parameters",
        "Resources",
        "Outputs",
        "Mappings"
      ],
      "answerIndex": 1,
      "explanation": "มีเพียง Resources เท่านั้นที่บังคับ เพราะ template ต้องประกาศ resource อย่างน้อยหนึ่งตัวจึงจะ deploy ได้ ส่วน Parameters, Outputs, Mappings เป็น optional ทั้งหมด"
    },
    {
      "q": "Developer ต้องการดึงค่า Public DNS name ของ EC2 instance ที่สร้างใน template เพื่อนำไปใช้ใน Outputs ควรใช้ intrinsic function ใด?",
      "options": [
        "Fn::Ref",
        "Fn::FindInMap",
        "Fn::GetAtt",
        "Fn::ImportValue"
      ],
      "answerIndex": 2,
      "explanation": "Fn::GetAtt ใช้ดึง attribute ที่ Ref ให้ไม่ได้ เช่น PublicDnsName, PrivateIp, AvailabilityZone ส่วน Ref ของ EC2 instance จะคืนแค่ instance ID ไม่ใช่ DNS"
    },
    {
      "q": "ทีมต้องการ deploy stack ที่เหมือนกันไปยังหลาย AWS accounts และหลาย Region พร้อมกันจากจุดเดียว ควรใช้อะไร?",
      "options": [
        "Nested Stacks",
        "StackSets",
        "Cross-Stack references",
        "Change Sets"
      ],
      "answerIndex": 1,
      "explanation": "StackSets ออกแบบมาเพื่อ deploy stack เดียวกันข้ามหลาย accounts และหลาย Region จาก administrator account เดียว เหมาะกับ AWS Organizations ส่วน nested/cross-stack ทำงานภายใน account/region เดียว"
    },
    {
      "q": "ค่าใดต่อไปนี้รู้ล่วงหน้าทั้งหมดและเป็น lookup table แบบ static เช่น map Region ไปยัง AMI ID ควรเก็บใน section ใด?",
      "options": [
        "Parameters",
        "Mappings",
        "Conditions",
        "Metadata"
      ],
      "answerIndex": 1,
      "explanation": "Mappings เหมาะกับค่าคงที่ที่รู้แน่นอนล่วงหน้าและจัดเป็น lookup table อ่านด้วย Fn::FindInMap ส่วน Parameters ใช้เมื่อต้องการรับค่าจาก user ตอน deploy"
    },
    {
      "q": "เมื่อลบ CloudFormation stack ที่มี RDS DBInstance โดยไม่ได้กำหนด DeletionPolicy เอง จะเกิดอะไรขึ้นกับฐานข้อมูล?",
      "options": [
        "ถูกทำ Snapshot ก่อนลบ",
        "ถูกลบทันทีพร้อม stack",
        "ถูก Retain ไว้ตลอด",
        "เกิด error ลบ stack ไม่ได้"
      ],
      "answerIndex": 0,
      "explanation": "RDS DBInstance มี default DeletionPolicy เป็น Snapshot ดังนั้นจะถูกทำ snapshot ก่อนถูกลบ เป็นพฤติกรรมที่ต่างจาก resource ทั่วไปที่ default เป็น Delete จึงเป็นกับดักข้อสอบที่พบบ่อย"
    },
    {
      "q": "ต้องการเขียน script ใน UserData ของ EC2 ใน template ต้อง encode อย่างไรให้ CloudFormation ส่งให้ถูกต้อง?",
      "options": [
        "Fn::Join",
        "Fn::Sub",
        "Fn::Select",
        "Fn::Base64"
      ],
      "answerIndex": 3,
      "explanation": "UserData ต้อง encode ด้วย Fn::Base64 เสมอ เพราะ EC2 รับ user data เป็น base64 มักเขียนเป็น Fn::Base64 ครอบ Fn::Sub เพื่อแทนตัวแปรในสคริปต์"
    },
    {
      "q": "Stack A export ค่า VPC ID ผ่าน Outputs และ Stack B ใช้ Fn::ImportValue ดึงค่านั้น เกิดอะไรขึ้นถ้าพยายามลบ Stack A?",
      "options": [
        "ลบได้ปกติและ Stack B ใช้ค่าเดิมต่อ",
        "ลบไม่ได้ เพราะค่าที่ export ยังถูก import อยู่",
        "Stack B ถูกลบตามไปด้วยอัตโนมัติ",
        "ค่าจะถูกแทนด้วย AWS::NoValue"
      ],
      "answerIndex": 1,
      "explanation": "ไม่สามารถลบหรือแก้ค่าที่ถูก Export ตราบใดที่ยังมี stack อื่น Fn::ImportValue อยู่ ต้องไปลบ/แก้ stack ฝั่ง import ก่อน เป็นกลไกป้องกันการพึ่งพากันพังของ cross-stack"
    },
    {
      "q": "ต้องการสร้าง resource บางตัวเฉพาะเมื่อ environment เป็น 'prod' โดยใช้ template เดียว ควรใช้อะไร?",
      "options": [
        "แยกเป็นสอง template",
        "ใช้ Conditions ร่วมกับ Parameters",
        "ใช้ StackSets",
        "ใช้ Metadata"
      ],
      "answerIndex": 1,
      "explanation": "ใช้ Parameter รับค่า EnvType แล้วสร้าง Condition (เช่น Fn::Equals) ผูกกับ resource ด้วย key Condition: ทำให้ template เดียวยืดหยุ่นใช้ได้ทั้ง dev/prod"
    },
    {
      "q": "Developer ต้องการรัน logic เองตอนสร้าง stack เพื่อ empty S3 bucket ก่อนที่ stack จะถูกลบ (ซึ่ง CloudFormation ทำเองไม่ได้) ควรใช้อะไร?",
      "options": [
        "WaitCondition",
        "Stack Policy",
        "Custom Resource ที่หนุนด้วย Lambda",
        "Nested Stack"
      ],
      "answerIndex": 2,
      "explanation": "Custom Resource (Lambda-backed) ให้รัน logic เองตอน create/update/delete เหมาะกับงานที่ CloudFormation ไม่รองรับ เช่น empty bucket ก่อนลบ เพราะ S3 bucket ที่มี object อยู่จะลบไม่ได้"
    },
    {
      "q": "ในตัวอย่าง !FindInMap [RegionMap, !Ref 'AWS::Region', AMI] ค่า AWS::Region คือสิ่งใด?",
      "options": [
        "Pseudo Parameter ที่ AWS ให้มา = Region ที่ deploy stack",
        "Parameter ที่ผู้ใช้ต้องประกาศเอง",
        "Output ของ stack อื่น",
        "ค่าใน Mappings"
      ],
      "answerIndex": 0,
      "explanation": "AWS::Region เป็น pseudo parameter ที่ CloudFormation ให้มาในทุก template โดยไม่ต้องประกาศ คืนค่า Region ที่กำลัง deploy stack นั้น ใช้ Ref ได้เลย"
    },
    {
      "q": "ต้องการให้ EBS Volume ถูกเก็บไว้ไม่ถูกลบเมื่อลบ stack และไม่หายเมื่อ resource ถูก replace ตอน update ควรตั้งค่าใด?",
      "options": [
        "DeletionPolicy: Retain และ UpdateReplacePolicy: Retain",
        "DeletionPolicy: Delete เท่านั้น",
        "DependsOn: Retain",
        "Stack Policy: Deny"
      ],
      "answerIndex": 0,
      "explanation": "DeletionPolicy: Retain กันการลบตอนลบ stack ส่วน UpdateReplacePolicy: Retain กันข้อมูลหายเมื่อ resource ถูก replace ระหว่าง update จึงต้องตั้งทั้งคู่เพื่อความปลอดภัยของข้อมูล"
    },
    {
      "q": "Resource A (EC2) ต้องถูกสร้างหลังจาก Resource B (เช่น VPC Gateway Attachment) เสร็จ แต่ไม่มี Ref/GetAtt เชื่อมกันโดยตรง ควรใช้อะไรบังคับลำดับ?",
      "options": [
        "Fn::If",
        "Conditions",
        "DependsOn",
        "Fn::ImportValue"
      ],
      "answerIndex": 2,
      "explanation": "DependsOn บังคับให้ resource ถูกสร้างตามลำดับเมื่อ CloudFormation เดา dependency เองไม่ได้ (ไม่มีการอ้างถึงกันผ่าน Ref/GetAtt) ปกติ CloudFormation จัดลำดับให้อัตโนมัติถ้ามีการอ้างอิงกัน"
    },
    {
      "q": "Parameter ใดควรตั้ง NoEcho: true?",
      "options": [
        "InstanceType",
        "Region",
        "EnvironmentName",
        "DBPassword"
      ],
      "answerIndex": 3,
      "explanation": "NoEcho: true ใช้ซ่อนค่าที่อ่อนไหวไม่ให้แสดงใน Console/CLI/logs เช่น password ส่วน InstanceType, Region, EnvironmentName ไม่ใช่ข้อมูลลับจึงไม่จำเป็นต้องซ่อน"
    },
    {
      "q": "เมื่อมีการ apply Stack Policy ให้กับ stack พฤติกรรม default ต่อ resource ทั้งหมดเป็นอย่างไร?",
      "options": [
        "ทุก resource update ได้อิสระ",
        "ทุก resource ถูกป้องกันจนกว่าจะระบุ allow ชัดเจน",
        "เฉพาะ RDS ถูกป้องกัน",
        "stack จะถูกลบไม่ได้"
      ],
      "answerIndex": 1,
      "explanation": "เมื่อมี stack policy แล้ว default คือทุก resource ถูกป้องกันจากการ update/replace จนกว่าจะมี statement ที่ allow ชัดเจน ใช้ป้องกัน resource สำคัญจากการแก้ไขโดยไม่ตั้งใจ"
    },
    {
      "q": "ฟังก์ชันใดเหมาะที่สุดสำหรับแทนค่าตัวแปรในสตริง เช่น สร้างข้อความ 'arn:aws:s3:::${BucketName}' ในที่เดียว?",
      "options": [
        "Fn::Join",
        "Fn::Sub",
        "Fn::Select",
        "Fn::Base64"
      ],
      "answerIndex": 1,
      "explanation": "Fn::Sub แทนค่าตัวแปรลงในสตริงได้สะดวกกว่าการต่อ string ด้วย Fn::Join สามารถอ้างถึง parameters, resources และ pseudo parameters ภายใน ${...} ได้โดยตรง"
    },
    {
      "q": "Developer ต้องการเลือก Availability Zone แรกของ Region ปัจจุบันมาใช้กับ subnet โดยไม่ hard-code ควรเขียนอย่างไร?",
      "options": [
        "!Ref AWS::Region",
        "!FindInMap [AZ, 0]",
        "!Select [0, !GetAZs '']",
        "!ImportValue FirstAZ"
      ],
      "answerIndex": 2,
      "explanation": "Fn::GetAZs คืน list ของ AZ ใน Region ปัจจุบัน แล้วใช้ Fn::Select [0, ...] เลือกตัวแรก ทำให้ template portable ข้าม Region โดยไม่ต้อง hard-code ชื่อ AZ"
    },
    {
      "q": "การ create stack ล้มเหลวกลางคัน โดย default CloudFormation จะทำอย่างไร?",
      "options": [
        "คง resource ที่สร้างไว้ทั้งหมด",
        "ทำ snapshot ทุก resource",
        "Rollback ลบ resource ที่สร้างไปแล้วทั้งหมด",
        "Retry สร้างใหม่ไม่จำกัด"
      ],
      "answerIndex": 2,
      "explanation": "Default behavior ของ create ที่ล้มเหลวคือ rollback ลบทุกอย่างที่สร้างไปแล้ว เพื่อให้กลับสู่สถานะสะอาด เราสามารถปิด rollback ได้เพื่อเก็บ resource ไว้ debug หาสาเหตุ"
    },
    {
      "q": "Stack update ค้างที่สถานะ UPDATE_ROLLBACK_FAILED เพราะ resource ถูกลบนอก CloudFormation ควรทำอย่างไร?",
      "options": [
        "สั่ง update stack ซ้ำทันที",
        "แก้สาเหตุ แล้วเรียก ContinueUpdateRollback",
        "ลบ stack policy",
        "เปิด termination protection"
      ],
      "answerIndex": 1,
      "explanation": "stack ที่เป็น **UPDATE_ROLLBACK_FAILED** update ไม่ได้ ต้องแก้สาเหตุแล้วใช้ **continue-update-rollback** (ข้าม resource ที่ติดได้) เพื่อกลับสู่สถานะที่ทำงานได้ จากนั้นค่อย update ใหม่"
    },
    {
      "q": "Template สร้าง IAM role ที่ตั้งชื่อเอง แล้ว create-stack ล้มเหลวด้วย InsufficientCapabilitiesException ต้องส่ง capability ใด?",
      "options": [
        "CAPABILITY_NAMED_IAM",
        "CAPABILITY_IAM เท่านั้น",
        "CAPABILITY_AUTO_EXPAND",
        "ไม่ต้องส่ง"
      ],
      "answerIndex": 0,
      "explanation": "IAM resource ที่มี **custom name** ต้องใช้ **CAPABILITY_NAMED_IAM** ส่วน CAPABILITY_IAM ใช้กับ IAM resource ทั่วไปที่ไม่ได้ตั้งชื่อเอง"
    },
    {
      "q": "ต้องการป้องกันไม่ให้ production stack ถูกลบโดยไม่ตั้งใจ ควรเปิดอะไร?",
      "options": [
        "Stack policy ที่ Deny Update:*",
        "Termination protection",
        "DeletionPolicy: Delete",
        "Drift detection"
      ],
      "answerIndex": 1,
      "explanation": "**Termination protection** กัน **การลบ stack** ส่ง **stack policy** กัน **การ update** resource ภายใน stack"
    },
    {
      "q": "ตั้ง stack policy ให้ stack แล้ว ถ้าไม่ได้ระบุ Allow ให้ resource ใดเลย การ update resource เหล่านั้นจะเป็นอย่างไร?",
      "options": [
        "อนุญาตทั้งหมด",
        "ถูกปฏิเสธ (deny) โดย default",
        "อนุญาตเฉพาะ resource ใหม่",
        "ขึ้นกับ IAM เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "เมื่อมี stack policy แล้ว **update ที่ไม่ได้ Allow ชัดเจนจะถูก deny โดย default** (ก่อนตั้ง stack policy จะ update ได้ทุกอย่าง)"
    },
    {
      "q": "ทีม security ต้องการให้ developer สร้าง CloudFormation stack ที่ประกอบด้วย VPC และ EC2 ได้ โดย developer เองไม่มีสิทธิ์สร้าง resource เหล่านั้นโดยตรง ควรทำอย่างไร",
      "options": [
        "สร้าง CloudFormation service role ที่มีสิทธิ์เหล่านั้น และให้ developer มีสิทธิ์ iam:PassRole บน role นั้น",
        "ให้ developer ใช้ CAPABILITY_IAM เมื่อ create stack",
        "ใส่ stack policy ที่ Allow ทุก action",
        "เปิด termination protection ให้ stack"
      ],
      "answerIndex": 0,
      "explanation": "Service role ทำให้ CloudFormation ใช้สิทธิ์ของ role นั้นแทนสิทธิ์ผู้เรียก โดยผู้สั่งต้องมี iam:PassRole CAPABILITY_IAM เป็นเพียงการยอมรับว่า template สร้าง IAM resource ไม่ได้ให้สิทธิ์ ส่วน stack policy/termination protection คุมการ update/ลบ"
    },
    {
      "q": "Custom resource แบบ Lambda-backed ใน CloudFormation ต้องทำอะไรเมื่อประมวลผลเสร็จ เพื่อให้ stack operation เดินหน้าต่อ",
      "options": [
        "ส่ง response SUCCESS หรือ FAILED ไปยัง pre-signed S3 URL (ResponseURL) ที่ได้รับใน request",
        "เขียนค่าลง SSM Parameter Store",
        "ส่ง message ไป SQS queue ของ stack",
        "ไม่ต้องทำอะไร CloudFormation poll สถานะเอง"
      ],
      "answerIndex": 0,
      "explanation": "CloudFormation ส่ง request พร้อม ResponseURL (pre-signed S3 URL) และรอ response ถ้าไม่ได้รับจะรอจน timeout (default 1 ชั่วโมง) แล้ว fail จึงต้องตอบกลับให้ครบทั้ง Create/Update/Delete (ใน Lambda ใช้ cfn-response)"
    }
  ],
  "midQuestions": [
    {
      "q": "ทีม DevOps มี CloudFormation template ขนาด 180 KB ที่ประกาศ resource ราว 300 ตัว เมื่อรัน `aws cloudformation create-stack --template-body file://template.yaml` กลับได้ error เรื่องขนาด template ทีมต้องการ deploy template นี้ได้ **โดยไม่ต้องแตก stack** ควรทำอย่างไร?",
      "options": [
        "แปลง template จาก YAML เป็น JSON เพื่อให้ไฟล์มีขนาดเล็กลงพอส่งตรง",
        "แตก resource ออกเป็น nested stacks หลายตัวเพื่อลดขนาดแต่ละ template",
        "อัปโหลด template ไป S3 แล้วใช้ `--template-url` ซึ่งรองรับได้ถึง 1 MB",
        "ใส่ `--capabilities CAPABILITY_AUTO_EXPAND` เพื่อให้ขยายขนาดที่รับได้"
      ],
      "answerIndex": 2,
      "explanation": "การส่ง template ตรง (`--template-body`) รับได้สูงสุด **51,200 bytes** ส่วน template บน **S3** (`--template-url`) รับได้ถึง **1 MB** และ 300 resource ยังไม่เกิน 500 ต่อ template · JSON มักใหญ่กว่า YAML ไม่ช่วยลดขนาด · nested stacks ใช้ได้แต่ขัดกับเงื่อนไขไม่แตก stack · CAPABILITY_AUTO_EXPAND ใช้ยอมรับ macro/nested application ไม่เกี่ยวกับขนาดไฟล์"
    },
    {
      "q": "นักพัฒนาต้องการเปลี่ยน `AvailabilityZone` ของ EC2 instance ใน stack production แต่กังวลว่าการ update จะสร้าง instance ใหม่และทำให้ physical ID เปลี่ยน ทีมต้องการ **ตรวจผลกระทบล่วงหน้าก่อนลงมือจริง** ควรทำอย่างไร?",
      "options": [
        "ตั้ง stack policy ที่ Deny `Update:Replace` แล้วสั่ง update stack ทันที",
        "เปิด termination protection บน stack ก่อนแล้วจึงสั่ง update ตามปกติ",
        "ตั้ง DeletionPolicy: Retain บน instance แล้วสั่ง update-stack โดยตรง",
        "สร้าง Change Set แล้วดูว่า resource นั้นจะเป็น Replacement หรือไม่"
      ],
      "answerIndex": 3,
      "explanation": "**Change Set** แสดงล่วงหน้าว่าแต่ละ resource จะถูกแก้แบบ No Interruption / Some Interruption / **Replacement** (การเปลี่ยน AZ ของ EC2 เป็น Replacement) โดยยังไม่ execute · stack policy กันการ replace ได้แต่ไม่ได้ preview ผลกระทบ · termination protection กันแค่การลบ stack · DeletionPolicy ไม่ได้บอกล่วงหน้าว่าจะเกิด replacement"
    },
    {
      "q": "ทีมใช้ CI pipeline รัน `aws cloudformation deploy` ทุกครั้งที่ merge โค้ด บางครั้ง commit ไม่ได้เปลี่ยน template เลย ทีมต้องการให้ pipeline **fail ทันทีเมื่อไม่มีการเปลี่ยนแปลง** เพื่อแจ้งเตือนว่า build ไม่ได้ผลิต template ใหม่ ควรทำอย่างไร?",
      "options": [
        "เพิ่ม `--fail-on-empty-changeset` ให้คำสั่ง `aws cloudformation deploy`",
        "เพิ่ม option `--no-execute-changeset` ให้คำสั่ง `aws cloudformation deploy`",
        "ตั้ง `--no-fail-on-empty-changeset` ให้คำสั่ง `aws cloudformation deploy`",
        "ตั้ง rollback trigger ด้วย CloudWatch alarm ที่ดูจำนวน resource ที่เปลี่ยน"
      ],
      "answerIndex": 0,
      "explanation": "`aws cloudformation deploy` โดย default **จบด้วย exit code 0** เมื่อ change set ว่าง ต้องใส่ **`--fail-on-empty-changeset`** จึงจะคืน exit code ไม่ใช่ศูนย์ · `--no-execute-changeset` แค่สร้าง change set ไว้ preview ไม่ได้ทำให้ fail · `--no-fail-on-empty-changeset` คือพฤติกรรม default อยู่แล้ว · rollback trigger ดู alarm ระหว่าง deploy ไม่ได้ตรวจ change set ว่าง"
    },
    {
      "q": "ทีมมี template เดียวที่ใช้ deploy EC2 ใน 4 Region โดย AMI ID ต่างกันในแต่ละ Region และรู้ค่าครบทุก Region อยู่แล้ว ทีมต้องการให้ template เลือก AMI ถูกต้องเอง **โดยผู้ deploy ไม่ต้องกรอกค่าใด ๆ** ควรออกแบบอย่างไร?",
      "options": [
        "ประกาศ Parameter ชื่อ ImageId ให้ผู้ deploy ระบุ AMI ของ Region ตอน deploy",
        "ใช้ Mappings แบบ Region -> AMI และเรียก `!FindInMap` ร่วมกับ `AWS::Region`",
        "ใช้ Conditions แยกตาม Region แล้วสร้าง EC2 resource แยก 4 ตัวในไฟล์เดียว",
        "ใช้ Outputs + Export AMI ID จาก stack ในแต่ละ Region แล้ว ImportValue เข้ามา"
      ],
      "answerIndex": 1,
      "explanation": "ค่าที่ **รู้ล่วงหน้าครบ** และเป็น lookup table ให้ใช้ **Mappings** แล้วอ่านด้วย `Fn::FindInMap` โดยใช้ pseudo parameter `AWS::Region` เป็น key · Parameter บังคับให้ผู้ deploy ใส่ค่าเอง ขัดเงื่อนไข · Conditions สร้าง resource ซ้ำซ้อนและดูแลยาก ไม่ใช่การ lookup · Export/ImportValue ต้องมี stack อื่นอยู่ก่อนและเกินความจำเป็น"
    },
    {
      "q": "Template ของทีมมี Parameter `DBPassword` สำหรับสร้าง RDS ทีม security พบว่าค่า password ปรากฏเป็น plaintext ในหน้า Parameters ของ stack บน Console ทีมต้องการ **ซ่อนค่านี้จากการแสดงผล** โดยแก้ template ให้น้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "ตั้ง `AllowedPattern` ให้ Parameter `DBPassword` เพื่อบังคับรูปแบบรหัส",
        "ตั้ง property `Default` ของ Parameter เป็นค่า placeholder แล้วให้ผู้ deploy override ตอน deploy",
        "ตั้ง property `NoEcho: true` ให้ Parameter `DBPassword` ใน template",
        "ย้ายค่า password ไปไว้ใน Mappings ของ template แทนการใช้ Parameter"
      ],
      "answerIndex": 2,
      "explanation": "**NoEcho** ทำให้ค่า parameter ถูกซ่อน (แสดงเป็นเครื่องหมายดอกจัน) ใน Console/describe เหมาะกับ password · AllowedPattern แค่ validate รูปแบบ ไม่ได้ซ่อนค่า · การตั้ง Default เป็น placeholder ไม่ซ่อนค่าจริงที่ผู้ deploy ใส่ · Mappings เป็นค่า hard-code ใน template ทำให้ password อยู่ในไฟล์ซึ่งแย่กว่าเดิม"
    },
    {
      "q": "บริษัทแยก stack เป็น network stack (สร้าง VPC และ subnet) กับ app stack หลายตัวที่ต้องใช้ VPC ID เดียวกัน ทั้งหมดอยู่ใน account และ Region เดียวกันแต่มี lifecycle แยกกัน ทีมต้องการ **แชร์ VPC ID โดยไม่ hard-code** ควรใช้วิธีใด?",
      "options": [
        "ทำ network stack เป็น nested stack ภายในทุก app stack เพื่อดึง VPC ID ออกมา",
        "ใช้ StackSets deploy network stack และ app stack พร้อมกันเพื่อแชร์ค่าระหว่างกัน",
        "ใช้ `!GetAtt NetworkStack.VpcId` ใน app stack เพื่ออ้างถึง resource ข้าม stack",
        "Export VPC ID ใน Outputs ของ network stack แล้ว app stack ใช้ `!ImportValue`"
      ],
      "answerIndex": 3,
      "explanation": "**Outputs + Export** แล้ว stack ปลายทางใช้ **Fn::ImportValue** คือ cross-stack reference สำหรับ stack ที่ lifecycle แยกกัน ภายใน account+Region เดียวกัน · nested stack จะสร้าง VPC ซ้ำในทุก app stack · StackSets ใช้ deploy ไปหลาย account/Region ไม่ใช่แชร์ค่า · GetAtt ใช้ได้กับ resource ใน template เดียวกันเท่านั้น"
    },
    {
      "q": "ทีมพยายาม update network stack เพื่อเปลี่ยนค่า output `SubnetId` ที่ถูก Export ไว้ แต่ update ล้มเหลวทุกครั้ง ตรวจพบว่ามี app stack อีก 3 ตัวใช้ `!ImportValue` ค่านั้นอยู่ ทีมต้องการ update ให้สำเร็จ **โดยไม่ลบ network stack** ควรทำอย่างไร?",
      "options": [
        "แก้ app stack ทั้ง 3 ให้เลิกอ้างอิง export นั้นก่อน แล้วจึง update network stack",
        "เปิด `--disable-rollback` ตอน update network stack เพื่อบังคับให้ค่าเปลี่ยน",
        "สร้าง Change Set แล้ว execute เพื่อให้ CloudFormation อัปเดต export พร้อม stack ที่ import ให้อัตโนมัติ",
        "ตั้ง stack policy ที่ Allow `Update:*` บน network stack แล้ว update ซ้ำอีกครั้ง"
      ],
      "answerIndex": 0,
      "explanation": "CloudFormation **ไม่ยอมให้แก้หรือลบค่า Export ที่มี stack อื่น ImportValue อยู่** ต้องไปแก้ stack ฝั่ง import ให้เลิกใช้ก่อน · ปิด rollback แค่เก็บ resource ไว้ debug ไม่ได้ข้ามข้อจำกัดนี้ · Change Set ก็ถูกจำกัดด้วยกฎเดียวกัน ไม่อัปเดต stack ฝั่ง import ให้ · stack policy คุม update action บน resource ไม่ได้ปลดล็อก export ที่ถูก import"
    },
    {
      "q": "ทีมต้องการ template เดียวสำหรับทั้ง dev และ prod โดยรับ Parameter `EnvType` ใน prod ต้องสร้าง RDS read replica เพิ่ม ส่วน dev ไม่ต้องสร้าง ทีมต้องการ **ดูแล template ไฟล์เดียว** ควรออกแบบอย่างไร?",
      "options": [
        "แยกเป็น template dev และ template prod แล้วเลือกไฟล์ตาม environment ตอน deploy",
        "ประกาศ Condition `IsProd` ด้วย `!Equals` แล้วผูก `Condition:` ที่ replica",
        "ใช้ `!If` ที่ property ของ replica เพื่อเลือกค่า instance class ตาม environment",
        "ใช้ Mappings แบบ EnvType -> CreateReplica แล้วอ่านค่าด้วย `!FindInMap` ใน resource"
      ],
      "answerIndex": 1,
      "explanation": "การ **สร้างหรือไม่สร้าง resource** ตามเงื่อนไขทำด้วย **Conditions** (ประเมินจาก Parameter ด้วย Fn::Equals) แล้วผูก key `Condition:` ที่ resource · การแยกสอง template ขัดกับเงื่อนไขไฟล์เดียว · `Fn::If` เลือก **ค่า property** แต่ resource ยังถูกสร้างอยู่ · Mappings เก็บค่าคงที่ ไม่สามารถควบคุมการสร้าง resource ได้โดยตรง"
    },
    {
      "q": "Template สร้าง EC2 instance และ Route 53 record ที่ต้องชี้ไปยัง **public DNS name** ของ instance นั้น นักพัฒนาเขียน `!Ref MyInstance` ใน record แต่ได้ค่าเป็น instance ID แทน ควรแก้อย่างไรให้ได้ค่าที่ต้องการ?",
      "options": [
        "เปลี่ยนเป็น `!Sub \"${MyInstance}\"` เพื่อให้ได้ค่า DNS name ของ instance",
        "เปลี่ยนเป็น `!ImportValue MyInstance` เพื่ออ่านค่า DNS ของ instance ที่สร้างไว้",
        "เปลี่ยนเป็น `!GetAtt MyInstance.PublicDnsName` เพื่อดึง attribute ของ instance",
        "เปลี่ยนเป็น `!FindInMap [MyInstance, Public, DnsName]` เพื่อ lookup ชื่อ DNS"
      ],
      "answerIndex": 2,
      "explanation": "`!Ref` ของ EC2 คืน **physical ID (instance ID)** ค่าอื่นเช่น PublicDnsName, PrivateIp, AvailabilityZone ต้องใช้ **Fn::GetAtt** · `${MyInstance}` ใน !Sub ให้ผลเท่ากับ Ref คือ instance ID · ImportValue ใช้อ่านค่าที่ stack อื่น Export · FindInMap อ่านจาก Mappings ไม่ใช่ attribute ของ resource"
    },
    {
      "q": "Template สร้าง EC2 พร้อม UserData เป็น bash script หลายบรรทัดที่ต้องแทรกชื่อ stack และ Region ปัจจุบันลงไปในคำสั่ง แต่ deploy แล้ว script ไม่ทำงานเพราะเขียน UserData เป็น string ธรรมดา ข้อใดเขียน UserData ได้ **ถูกต้องและกระชับที่สุด**?",
      "options": [
        "`!Sub |` ตามด้วย script ที่อ้าง `${AWS::StackName}` โดยไม่ต้อง encode ใด ๆ",
        "`Fn::Base64: !Join` ที่ต่อ script ทีละบรรทัดพร้อม `!Ref AWS::StackName` และ `!Ref AWS::Region`",
        "`Fn::Base64: >` ตามด้วย script ที่ต่อชื่อ stack และ Region ด้วยมือในแต่ละบรรทัด",
        "`Fn::Base64: !Sub |` ตามด้วย script ที่อ้าง `${AWS::StackName}` และ `${AWS::Region}`"
      ],
      "answerIndex": 3,
      "explanation": "UserData ต้อง wrap ด้วย **Fn::Base64** เสมอ ใช้ **!Sub** แทนค่า pseudo parameter และ `|` เพื่อเก็บการขึ้นบรรทัดใหม่ของ script · ไม่ encode Base64 ทำให้ UserData ไม่ถูกต้อง · `Fn::Join` ใช้ได้แต่ยาวและอ่านยากกว่า !Sub จึงไม่ใช่แบบที่กระชับที่สุด · `>` พับบรรทัดเป็น space เดียว ทำให้ bash script หลายบรรทัดพัง"
    },
    {
      "q": "Template สร้าง RDS instance ที่ใช้ property `DBSnapshotIdentifier` เฉพาะใน prod ส่วน dev ต้องสร้าง database ใหม่โดย **ไม่มี property นี้อยู่เลย** ทีมต้องการทำใน resource เดียวโดยไม่ duplicate resource ควรเขียนค่า property อย่างไร?",
      "options": [
        "`!If [IsProd, !Ref SnapshotId, !Ref \"AWS::NoValue\"]` ที่ property นั้น",
        "`!If [IsProd, !Ref SnapshotId, \"\"]` เพื่อส่งค่าว่างใน dev แทน snapshot ID",
        "สร้าง RDS สองตัวที่มี `Condition: IsProd` และ `Condition: IsDev` แยกกัน",
        "`!If [IsProd, !Ref SnapshotId, !Ref \"AWS::StackName\"]` เพื่อใช้ชื่อแทนใน dev"
      ],
      "answerIndex": 0,
      "explanation": "เมื่อ Fn::If คืน **AWS::NoValue** จะเท่ากับ **ไม่กำหนด property นั้นเลย** เหมาะกับการใส่ property เฉพาะตอนเงื่อนไขเป็นจริงใน resource เดียว · ค่าว่าง \"\" ยังถือว่ากำหนด property และอาจ error · สร้างสองตัวคือ duplicate resource ขัดเงื่อนไข · ส่งชื่อ stack เป็น snapshot ID ทำให้ restore จาก snapshot ที่ไม่มีอยู่จริง"
    },
    {
      "q": "การสร้าง stack ใหม่ล้มเหลวที่ resource ลำดับท้าย ๆ และ CloudFormation rollback ลบ resource ทั้งหมดจนเป็น `ROLLBACK_COMPLETE` ทำให้ทีมเข้าไปตรวจ resource ที่สร้างสำเร็จไม่ได้ ครั้งหน้าทีมต้องการ **เก็บ resource ที่สร้างสำเร็จไว้ debug** ควรทำอย่างไร?",
      "options": [
        "ตั้ง DeletionPolicy: Snapshot บนทุก resource เพื่อให้เก็บข้อมูลไว้ตอน rollback",
        "สร้าง stack โดยเลือก preserve successfully provisioned resources",
        "เปิด termination protection บน stack เพื่อกันไม่ให้ rollback ลบ resource ออก",
        "ตั้ง rollback trigger ผูก CloudWatch alarm เพื่อหยุด rollback เมื่อเกิด error"
      ],
      "answerIndex": 1,
      "explanation": "การ **ปิด rollback / preserve successfully provisioned resources** ทำให้ stack ค้างที่ `CREATE_FAILED` พร้อม resource ที่สร้างสำเร็จไว้ให้ debug · Snapshot ใช้ได้เฉพาะ resource ที่รองรับ snapshot และไม่ได้เก็บ resource ไว้ใช้ · termination protection กันการลบ stack ไม่ได้กัน rollback · rollback trigger ทำให้เกิด rollback เมื่อ alarm เข้า ALARM ไม่ได้หยุด rollback"
    },
    {
      "q": "Stack update ล้มเหลวและ rollback ไม่สำเร็จ stack ค้างที่ `UPDATE_ROLLBACK_FAILED` เพราะมีคนลบ security group ที่ stack จัดการไว้ออกจาก Console โดยตรง ทีมต้องการให้ stack **กลับมาใช้งานและ update ได้อีก** โดยไม่ลบ stack ควรทำอย่างไร?",
      "options": [
        "สั่ง `update-stack` ซ้ำด้วย template เดิมเพื่อให้ CloudFormation สร้าง SG ใหม่",
        "สั่ง `cancel-update-stack` เพื่อยกเลิก update ที่ค้างอยู่และคืนสถานะเดิม",
        "แก้สาเหตุหรือข้าม resource ที่ติด แล้วสั่ง `continue-update-rollback`",
        "สร้าง Change Set ใหม่แล้ว execute เพื่อแทนที่ security group ที่หายไป"
      ],
      "answerIndex": 2,
      "explanation": "สถานะ **UPDATE_ROLLBACK_FAILED** ทำให้ stack update ไม่ได้ ต้องแก้สาเหตุแล้วสั่ง **continue-update-rollback** (ข้าม resource ที่ติดได้ด้วย `--resources-to-skip`) · update-stack และ change set ใช้ไม่ได้ขณะ stack อยู่ในสถานะนี้ · cancel-update-stack ใช้ยกเลิก update ที่กำลังทำ (UPDATE_IN_PROGRESS) ไม่ใช่ rollback ที่ล้มเหลว"
    },
    {
      "q": "ทีม deploy เวอร์ชันใหม่ของแอปด้วย CloudFormation update ทีมต้องการให้ CloudFormation **rollback อัตโนมัติถ้า error rate ของแอปพุ่งสูงในช่วงที่ update กำลังทำงาน** โดยไม่ต้องเขียน automation เพิ่มเอง ควรใช้ฟีเจอร์ใด?",
      "options": [
        "ตั้ง stack policy ที่ Deny `Update:*` เมื่อ error rate สูงเกิน threshold ที่กำหนด",
        "ใช้ Custom Resource เรียก Lambda ตรวจ error rate แล้วส่ง FAILED ทุกครั้งที่สูง",
        "ตั้ง EventBridge rule จับ alarm แล้วเรียก Lambda สั่ง `cancel-update-stack` เอง",
        "ตั้ง rollback trigger ให้ดู CloudWatch alarm ของ error rate ระหว่าง update"
      ],
      "answerIndex": 3,
      "explanation": "**Rollback triggers** ให้ CloudFormation **เฝ้าดู CloudWatch alarm** ระหว่าง create/update ถ้า alarm เข้า `ALARM` จะ rollback ให้อัตโนมัติ · stack policy คุม action บน resource แบบคงที่ ไม่ได้อ่าน metric · Custom Resource ต้องเขียน Lambda เองและทำงานแค่ตอนที่ resource ถูกประมวลผล · EventBridge + Lambda คือการเขียน automation เองซึ่งขัดเงื่อนไข"
    },
    {
      "q": "บริษัทต้องการให้ developer สร้างและ update stack ที่มี EC2, RDS และ S3 ได้ แต่ **ไม่ต้องการให้ developer มีสิทธิ์สร้าง resource เหล่านั้นเองโดยตรง** ตามหลัก least privilege ควรตั้งค่าอย่างไร?",
      "options": [
        "ใช้ CloudFormation service role แล้วให้ developer มีสิทธิ์ CloudFormation กับ `iam:PassRole` บน role นั้น",
        "ให้ developer ใส่ `--capabilities CAPABILITY_IAM` ทุกครั้งที่สร้างหรือ update stack เพื่อให้ stack สร้าง resource ได้",
        "ให้ developer assume role ที่มีสิทธิ์สร้าง EC2/RDS/S3 โดยตรงแล้วรัน create-stack ด้วยสิทธิ์นั้น",
        "ตั้ง stack policy ที่อนุญาตให้ developer ทำ `Update:*` ได้เฉพาะ resource ที่กำหนดไว้"
      ],
      "answerIndex": 0,
      "explanation": "**Service role** (trust `cloudformation.amazonaws.com`) ทำให้ CloudFormation ใช้สิทธิ์ของ role แทนผู้สั่ง ผู้ใช้ต้องการสิทธิ์ CloudFormation + **iam:PassRole** บน role นั้น ไม่ต้องมีสิทธิ์สร้าง EC2/RDS/S3 เอง · CAPABILITY_IAM เป็นแค่การยอมรับว่า template สร้าง IAM resource ไม่ได้ให้สิทธิ์ · การให้ developer ใช้สิทธิ์สร้าง resource ตรง ๆ (ไม่ว่าผ่าน role) ขัดกับเงื่อนไขโจทย์ · stack policy คุม update action ไม่ใช่การคุมสิทธิ์ IAM"
    },
    {
      "q": "Pipeline deploy template ที่สร้าง IAM role ชื่อกำหนดเอง `RoleName: app-prod-role` แต่ `create-stack` ล้มเหลวด้วย `InsufficientCapabilitiesException` แม้จะใส่ `--capabilities CAPABILITY_IAM` แล้ว ควรแก้คำสั่งอย่างไรให้ deploy ผ่าน?",
      "options": [
        "เพิ่ม `--capabilities CAPABILITY_AUTO_EXPAND` ร่วมกับ CAPABILITY_IAM ที่มีอยู่",
        "เปลี่ยนเป็น `--capabilities CAPABILITY_NAMED_IAM` เพราะ role มีชื่อกำหนดเอง",
        "ระบุ `--role-arn` เป็น service role ที่มีสิทธิ์ `iam:CreateRole` ให้ stack",
        "ให้ผู้รัน pipeline มีสิทธิ์ `iam:PassRole` บน role `app-prod-role` ก่อน deploy"
      ],
      "answerIndex": 1,
      "explanation": "IAM resource ที่มี **ชื่อกำหนดเอง** ต้อง acknowledge ด้วย **CAPABILITY_NAMED_IAM** (CAPABILITY_IAM ใช้กับ IAM resource ที่ไม่ได้ตั้งชื่อเอง) · CAPABILITY_AUTO_EXPAND ใช้กับ macro/SAM · service role แก้ปัญหาสิทธิ์ ไม่ใช่การ acknowledge capability · PassRole เกี่ยวกับการส่ง role ให้บริการ ไม่ได้แก้ InsufficientCapabilitiesException"
    },
    {
      "q": "Stack ของทีมมี RDS DBInstance และ S3 bucket ที่เก็บข้อมูลสำคัญ ทีมกำลังจะลบ stack ทั้งก้อนเพื่อย้ายไปใช้ stack ใหม่ ต้องการให้ **bucket และ database ยังคงอยู่หลังลบ stack** เพื่อนำไปใช้ต่อ ควรตั้งค่าอะไร?",
      "options": [
        "เปิด termination protection บน stack แล้วลบ stack ตามขั้นตอนปกติ",
        "ตั้ง stack policy ที่ Deny `Update:Delete` บน RDS instance และ S3 bucket",
        "ตั้ง `DeletionPolicy: Retain` บน RDS instance และ S3 bucket ก่อนลบ stack",
        "ตั้ง `DeletionPolicy: Snapshot` บนทั้ง RDS instance และ S3 bucket ก่อนลบ"
      ],
      "answerIndex": 2,
      "explanation": "**DeletionPolicy: Retain** เก็บ resource ไว้ไม่ลบแม้ลบ stack · termination protection ทำให้ **ลบ stack ไม่ได้เลย** ไม่ใช่เก็บ resource · stack policy มีผลเฉพาะตอน update ไม่ใช่ตอนลบ stack · Snapshot ใช้ได้เฉพาะ resource ที่ทำ snapshot ได้ (RDS ได้ แต่ S3 bucket ไม่รองรับ) และ RDS จะถูกลบเหลือแค่ snapshot"
    },
    {
      "q": "ทีมเปลี่ยน property ของ RDS DBInstance ที่ทำให้เกิด **Replacement** ระหว่าง stack update และกังวลว่า instance เดิมจะถูกลบทิ้งพร้อมข้อมูลหลัง instance ใหม่สร้างเสร็จ ทั้งที่ตั้ง `DeletionPolicy: Retain` ไว้แล้ว ควรตั้งค่าเพิ่มเติมอะไร?",
      "options": [
        "ตั้ง `DependsOn` ให้ instance ใหม่รอ instance เดิมสร้าง snapshot ให้เสร็จก่อน",
        "เปิด termination protection บน stack เพื่อกัน instance เดิมไม่ให้ถูกลบออก",
        "ไม่ต้องตั้งเพิ่ม เพราะ DeletionPolicy: Retain มีผลกับการ replace ด้วยอยู่แล้ว",
        "ตั้ง `UpdateReplacePolicy: Retain` (หรือ Snapshot) บน DBInstance นั้นเพิ่ม"
      ],
      "answerIndex": 3,
      "explanation": "**DeletionPolicy** มีผลตอนลบ resource ออกจาก stack/ลบ stack ส่วนตอน **replace ระหว่าง update** ต้องใช้ **UpdateReplacePolicy** จึงควรตั้งคู่กัน · DependsOn บังคับลำดับการสร้างเท่านั้น · termination protection กันการลบทั้ง stack ไม่ได้กันการ replace · DeletionPolicy ไม่ครอบคลุมการ replace"
    },
    {
      "q": "Template มี Lambda function และ S3 bucket policy ที่ไม่ได้อ้างอิงกันด้วย `!Ref` หรือ `!GetAtt` แต่ function ต้องถูกสร้างหลังจาก bucket policy เสร็จแล้วเท่านั้น มิฉะนั้น initial invocation จะล้มเหลว ควรทำอย่างไร **โดยไม่แยก stack**?",
      "options": [
        "ใส่ attribute `DependsOn` ที่ Lambda function ให้ชี้ไปยัง bucket policy",
        "ย้าย bucket policy ไปไว้ด้านบนของ Resources section เพื่อให้สร้างก่อน",
        "ใส่ `CreationPolicy` ที่ Lambda function ให้รอ signal จาก bucket policy",
        "ใส่ `UpdatePolicy` ที่ bucket policy ให้ถูกประมวลผลก่อน function"
      ],
      "answerIndex": 0,
      "explanation": "**DependsOn** บังคับลำดับการสร้างเมื่อ CloudFormation เดา dependency เองไม่ได้ (ไม่มี Ref/GetAtt เชื่อมกัน) · CloudFormation เป็น declarative ลำดับในไฟล์ไม่ได้กำหนดลำดับการสร้าง · CreationPolicy ใช้รอ signal ของ resource บางชนิด (เช่น EC2/ASG) ไม่ได้กำหนดลำดับกับ resource อื่น · UpdatePolicy กำหนดวิธี update ของ ASG/Lambda alias ไม่ใช่ลำดับการสร้าง"
    },
    {
      "q": "Stack production มี DynamoDB table สำคัญ ทีมกังวลว่า developer จะเผลอแก้ template จนทำให้ table ถูก replace ระหว่าง update แต่ยังต้องการให้ update resource อื่นใน stack ได้ตามปกติ ข้อใดป้องกันได้ **ตรงจุดที่สุด**?",
      "options": [
        "เปิด termination protection บน stack production เพื่อป้องกัน table ถูกแทนที่",
        "ตั้ง stack policy ที่ Allow `Update:*` ทั้งหมดและ Deny `Update:Replace` เฉพาะ table",
        "ตั้ง `DeletionPolicy: Retain` บน table เพื่อกันไม่ให้ table ถูก update หรือ replace",
        "ตั้ง stack policy ที่ Deny `Update:*` บน table โดยไม่ต้องมี statement Allow อื่น"
      ],
      "answerIndex": 1,
      "explanation": "**Stack policy** กำหนดว่า update action ใดทำได้กับ resource ใด เมื่อตั้งแล้วทุก resource ถูกป้องกันโดย default จึงต้อง **Allow ที่เหลือ** และ Deny `Update:Replace` เฉพาะ table · termination protection กันการลบ stack ทั้งก้อน · DeletionPolicy มีผลตอนลบ ไม่ได้กัน update · Deny อย่างเดียวโดยไม่มี Allow ทำให้ทุก resource update ไม่ได้"
    },
    {
      "q": "ทีมต้องการให้ CloudFormation **ล้าง object ทั้งหมดใน S3 bucket อัตโนมัติก่อนลบ stack** เพราะทุกครั้งที่ลบ stack ฝั่ง dev จะค้างที่ `DELETE_FAILED` จาก bucket ที่ยังมี object อยู่ ทีมต้องการแก้ใน template เดียวกัน ควรทำอย่างไร?",
      "options": [
        "ตั้ง `DeletionPolicy: Delete` บน bucket ให้ชัดเจนเพื่อบังคับให้ลบพร้อม object",
        "ตั้ง `DeletionPolicy: Snapshot` บน bucket เพื่อเก็บ object ไว้แล้วจึงลบ bucket",
        "เพิ่ม Lambda-backed Custom Resource ที่ลบ object ใน bucket เมื่อได้รับ Delete request",
        "ตั้ง `DependsOn` บน bucket ให้ลบหลัง resource อื่นทั้งหมดใน stack ลบเสร็จแล้ว"
      ],
      "answerIndex": 2,
      "explanation": "สิ่งที่ CloudFormation ไม่ทำให้เอง เช่น **empty S3 bucket ก่อนลบ** ต้องใช้ **Custom Resource (Lambda-backed)** ที่จัดการ RequestType = Delete · DeletionPolicy: Delete เป็น default อยู่แล้ว และ bucket ที่มี object ก็ยังลบไม่ได้ · Snapshot ไม่รองรับ S3 bucket · DependsOn เปลี่ยนแค่ลำดับ แต่ bucket ยังมี object อยู่"
    },
    {
      "q": "ทีมเขียน Lambda-backed Custom Resource แล้วพบว่าเมื่อสั่งลบ stack, stack ค้างที่ `DELETE_IN_PROGRESS` นานเกือบ 1 ชั่วโมงก่อนจะ fail ตรวจ log พบว่า function ทำงานจบแต่ไม่ได้ทำอะไรกับ request ประเภท Delete ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม timeout ของ Lambda เป็น 15 นาทีเพื่อให้มีเวลาประมวลผล Delete request ให้จบ",
        "ตั้ง `ServiceTimeout` ให้สั้นลงเหลือ 60 วินาทีเพื่อให้ stack ลบเสร็จเร็วขึ้นโดยไม่แก้ function",
        "เปลี่ยน `ServiceToken` เป็น SNS topic ใน Region อื่นเพื่อให้รับ request ได้เร็วขึ้น",
        "ให้ function ส่ง response SUCCESS/FAILED ไปที่ `ResponseURL` ทุก RequestType รวมถึง Delete"
      ],
      "answerIndex": 3,
      "explanation": "CloudFormation รอ response ที่ **pre-signed S3 ResponseURL** ถ้าไม่ส่ง SUCCESS/FAILED กลับจะค้างจนครบ timeout (default **3,600 วินาที = 1 ชั่วโมง**) จึงต้องจัดการ **Delete** ด้วย (เช่นใช้ cfn-response) · function จบไปแล้ว timeout ของ Lambda ไม่ใช่ปัญหา · ลด ServiceTimeout แค่ทำให้ fail เร็วขึ้น ไม่แก้ต้นเหตุ · ServiceToken ที่เป็น SNS ต้องอยู่ **Region เดียวกับ stack**"
    },
    {
      "q": "บริษัทมี 60 AWS accounts ใน AWS Organizations และต้องการ deploy IAM role สำหรับ audit ไปยังทุก account ใน 3 Region และให้ account ใหม่ที่เพิ่มเข้า Organization ได้ role นี้ **อัตโนมัติโดยไม่ต้องสร้าง IAM role สำหรับ StackSets เอง** ควรใช้วิธีใด?",
      "options": [
        "StackSets แบบ service-managed permissions พร้อมเปิด automatic deployment",
        "StackSets แบบ self-managed permissions พร้อม AdministrationRole และ ExecutionRole",
        "Nested stacks ใน account กลางที่ ImportValue role ARN ของทุก account เข้ามา",
        "สร้าง stack แยกในแต่ละ account ด้วย pipeline ที่วนลูป deploy ทุก Region"
      ],
      "answerIndex": 0,
      "explanation": "**StackSets** deploy ไปหลาย account/Region จากจุดเดียว และแบบ **service-managed** ใช้ AWS Organizations สร้าง role ให้อัตโนมัติและ **auto-deploy ไปบัญชีใหม่** ได้ · self-managed ต้องสร้าง AdministrationRole/ExecutionRole เองและไม่ auto-deploy ตาม Organization · nested stacks และ cross-stack ทำงานใน account/Region เดียว · pipeline วนลูปเพิ่มภาระและไม่ครอบคลุม account ใหม่อัตโนมัติ"
    },
    {
      "q": "Template ของทีมมี Parameter `LatestAmiId` ที่ต้องได้ AMI ID ล่าสุดของ Amazon Linux ทุกครั้งที่ deploy ปัจจุบันทีมต้องแก้ค่า default ด้วยมือทุกเดือน ทีมต้องการให้ได้ค่าล่าสุดเสมอ **โดยไม่ต้องเขียนโค้ดเพิ่ม** ควรทำอย่างไร?",
      "options": [
        "ใช้ Lambda-backed Custom Resource เรียก `DescribeImages` เพื่อหา AMI ล่าสุดตอน deploy",
        "ใช้ SSM Parameter Type ให้ Parameter อ่าน AMI ID จาก Systems Manager Parameter Store",
        "ใช้ Mappings แบบ Region -> AMI แล้วอัปเดตตารางทุกครั้งที่มี AMI ใหม่ออกมา",
        "ใช้ AWS-Specific Parameter Type `AWS::EC2::Image::Id` เพื่อให้เลือก AMI ล่าสุดเอง"
      ],
      "answerIndex": 1,
      "explanation": "**SSM Parameter Types** ให้ CloudFormation ดึงค่าจาก **Systems Manager Parameter Store** ตอน deploy เช่น AMI ID ล่าสุด โดยไม่ต้องเขียนโค้ด · Custom Resource ทำได้แต่ต้องเขียน Lambda เอง ขัดเงื่อนไข · Mappings เป็นค่า hard-code ต้องแก้ด้วยมือเหมือนเดิม · `AWS::EC2::Image::Id` แค่ validate ว่าเป็น AMI ID ที่มีอยู่ ผู้ deploy ยังต้องใส่ค่าเอง"
    },
    {
      "q": "ทีมรัน dev environment บน CloudFormation stack ที่มี EC2, RDS และ load balancer ซึ่งใช้งานเฉพาะเวลาทำการ ผู้จัดการต้องการ **ลดค่าใช้จ่ายช่วงกลางคืนให้มากที่สุด** โดยยังสร้าง environment แบบเดิมกลับมาได้ทุกเช้า วิธีใดตรงกับแนวทางของ CloudFormation ที่สุด?",
      "options": [
        "เปิด termination protection บน stack dev แล้วหยุด EC2 ด้วยมือทุกเย็น",
        "ตั้ง DeletionPolicy: Retain ทุก resource แล้วลบ stack ทุกเย็นเพื่อประหยัด",
        "ลบ stack dev ตอนเย็นแล้วสร้าง stack ใหม่จาก template เดิมตอนเช้า",
        "ตั้ง DeletionPolicy: Snapshot ทุก resource แล้วคง stack ไว้ตลอดคืนเพื่อเก็บข้อมูล"
      ],
      "answerIndex": 2,
      "explanation": "แนวทางประหยัดของ CloudFormation คือ **ลบ stack ฝั่ง dev ตอนเย็นแล้วสร้างใหม่ตอนเช้า** เพราะ template ทำให้สร้างซ้ำได้ (reproducible) และการลบ stack ลบ resource ทั้งชุดไม่ตกค้าง · การหยุด EC2 ด้วยมือไม่หยุด RDS/load balancer และเป็นงาน manual · Retain ทำให้ resource ไม่ถูกลบจึงยังเสียเงิน · Snapshot ทิ้งให้ stack และ resource ที่ไม่ถูกลบยังคิดค่าใช้จ่ายต่อเนื่อง"
    }
  ],
  "examQuestions": [
    {
      "q": "A retail company's DevOps team maintains a single AWS CloudFormation template of about 180 KB that declares roughly 300 resources for its entire order system. The team runs `aws cloudformation create-stack --template-body file://template.yaml` and receives an error that the template size exceeds the limit, even though the number of resources is below the per-template limit. Management wants the system to stay in one stack so that it rolls back as a single unit. How should the team resolve the error **without splitting the stack**?",
      "options": [
        "Remove comments and whitespace and minify the template as JSON so that the file is smaller than 51,200 bytes, then submit it with `--template-body`",
        "Upload the template to Amazon S3 and call `create-stack` with `--template-url`, which supports templates up to 1 MB",
        "Add `--capabilities CAPABILITY_AUTO_EXPAND` so that CloudFormation raises the limit for inline templates to 1 MB",
        "Create nested stacks, use `aws cloudformation package` to upload the child templates to S3, and deploy a single parent stack"
      ],
      "answerIndex": 1,
      "explanation": "The limit for `--template-body` is **51,200 bytes**, whereas a template stored in S3 and referenced with `--template-url` can be up to **1 MB**, so the problem is solved while keeping a single stack (300 resources is under the 500-resource limit per template) · Minifying to JSON saves only a few percent, and a 180 KB file is still far above 51,200 bytes · CAPABILITY_AUTO_EXPAND acknowledges macros and nested applications and has nothing to do with size · Nested stacks split the system into multiple stacks (`package` only uploads files and rewrites references), which violates the requirement"
    },
    {
      "q": "A team manages a production stack with an EC2 instance that serves live traffic behind an ALB and keeps some data on instance store. A developer wants to change the `AvailabilityZone` property of the EC2 instance in the template but is not sure whether the change will be applied in place or will replace the instance. The team wants to know the impact on the resource before anything is actually changed in production. What should the team do?",
      "options": [
        "Run drift detection on the stack to see how the instance's properties differ from the template and whether it will be fixed in place",
        "Use `Validate template` in the console so that CloudFormation reports which property requires replacement when its value is changed",
        "Create a change set from the new template and check the Replacement column for that resource before executing it",
        "Set a stack policy that denies `Update:Replace` first and then run the update, so that CloudFormation rejects it if re-creation is required"
      ],
      "answerIndex": 2,
      "explanation": "A **change set** shows in advance whether each resource will be Added, Modified, or Removed and whether **Replacement** is True, False, or Conditional, without changing anything until it is executed · Drift detection compares actual resources to the current template and does not predict the effect of a new template · `validate-template` checks only syntax and structure and does not report the impact on a running stack · A stack policy makes the update fail when a replacement is attempted, but it gives no advance information and requires you to actually run the update before you find out"
    },
    {
      "q": "A team's CI pipeline runs `aws cloudformation deploy` every time code is merged into main. Some commits do not change the template at all, and the pipeline goes green with nothing happening. The team wants the job to **fail immediately when there are no changes at all**, as a signal that the previous build step did not produce a new template, with the smallest change to the command and while continuing to use `deploy`. What should the team do?",
      "options": [
        "Add the `--no-fail-on-empty-changeset` option and have a later step check the exit code to fail the job when the change set is empty",
        "Add the `--no-execute-changeset` option so that `deploy` only creates a change set and returns a non-zero exit code when the change set is empty",
        "Switch to `aws cloudformation update-stack`, which detects that the template is unchanged and returns the error `No updates are to be performed`",
        "Add the `--fail-on-empty-changeset` option to the `aws cloudformation deploy` command"
      ],
      "answerIndex": 3,
      "explanation": "By default `aws cloudformation deploy` **exits successfully** when the change set is empty, and you must add **`--fail-on-empty-changeset`** for it to return a failing exit code · `--no-fail-on-empty-changeset` is the existing default behavior and would still require extra steps of your own · `--no-execute-changeset` only creates a change set for preview and does not cause a failure when it is empty · `update-stack` does return an error when nothing changes, but you would need to handle create and update logic separately, which is not the smallest adjustment to the existing `deploy` command"
    },
    {
      "q": "A company deploys an application to four Regions using a single template, and the EC2 instances in each Region need a different AMI ID. The team already knows the AMI value for every Region and the values rarely change. The operations team wants the person deploying to run `create-stack` **without entering or selecting anything related to the AMI**, with the template itself choosing the correct value for the Region in which the stack is created. How should the template be designed?",
      "options": [
        "Declare a Mappings section from Region to AMI ID and read it with `!FindInMap` together with the `AWS::Region` pseudo parameter",
        "Declare a Parameter named `ImageId` with `AllowedValues` set to the AMI IDs of all four Regions, and set the Default to the most commonly used Region",
        "Declare Conditions named `IsRegionA` through `IsRegionD` that compare `AWS::Region`, and create four EC2 resources each tied to a Condition for one Region",
        "Use Outputs in each Region's stack to export the AMI ID, and have the application stack use `!ImportValue` to pull the export whose name matches the Region"
      ],
      "answerIndex": 0,
      "explanation": "**Mappings** hold a table of constants (Region to AMI) inside the template, and `!FindInMap [RegionMap, !Ref \"AWS::Region\", AMI]` selects the value automatically with nothing for the deployer to enter · A Parameter, even with a Default, makes the deployer decide or enter a value when the Region differs from the default, which violates the requirement · Conditions with four separate resources make the template repetitive and create several logical IDs for what is one instance · `ImportValue` works only within the same Region, so it cannot pull an export across Regions"
    },
    {
      "q": "A template creates an RDS instance and accepts the password through a Parameter named `DBPassword` (Type `String`) that the deployer enters when creating the stack. The security team found that the password appears as plain text on the Parameters tab of the stack page in the console and in the output of `describe-stacks`. The team wants to **hide this value from display** with the smallest template change, while still letting the deployer enter the value. What should the team do?",
      "options": [
        "Change the Parameter Type to `AWS::SSM::Parameter::Value<String>` and have the deployer enter the name of a Parameter Store parameter instead of the password itself",
        "Set `NoEcho: true` in the definition of the `DBPassword` Parameter",
        "Tighten `AllowedPattern` and `MinLength` on the Parameter so that CloudFormation conceals values that pass the format check",
        "Enable `Metadata` of type `AWS::CloudFormation::Interface` to group the Parameter into a section that the console hides by default"
      ],
      "answerIndex": 1,
      "explanation": "**`NoEcho: true`** makes the parameter value display as asterisks in the console, in `describe-stacks`, and in events, without changing how the deployer enters it · The SSM parameter type requires the parameter to already exist in Parameter Store and changes how input works, so it requires a bigger template change (and a plain String type would still show the parameter name, not the password) · AllowedPattern and MinLength only validate and do not hide the value · Interface metadata controls the ordering and grouping of the input form and does not hide values in the stack"
    },
    {
      "q": "A company separates a network stack (which creates a VPC and subnets) from several application stacks that all need the same VPC ID. All stacks are in the same account and Region, and different teams update their stacks on different schedules. The team wants the application stacks to get the VPC ID **without hard-coding it**, while remaining independent stacks that can be deleted or updated separately. How should this be designed?",
      "options": [
        "Have the network stack pass the VPC ID as a Parameter to each application stack through nested stacks, embedding the network stack in every application stack",
        "Use `!GetAtt NetworkStack.Outputs.VpcId` in the application stacks to reference the output of a stack in the same account and Region directly",
        "Export the VPC ID with `Export` in the Outputs of the network stack, and have the application stacks reference it with `!ImportValue`",
        "Use CloudFormation StackSets to deploy the network stack and application stacks at the same time so that the VPC ID is shared between stacks"
      ],
      "answerIndex": 2,
      "explanation": "An **Export** in Outputs plus **`Fn::ImportValue`** is the standard way to share values between independent stacks in the same account and Region · Nested stacks would create the VPC repeatedly or tie its lifecycle to the application stack, which defeats the purpose of separate stacks · `!GetAtt NetworkStack.Outputs.X` works only with an `AWS::CloudFormation::Stack` resource (a nested stack), not an independent stack · StackSets deploy one template to multiple accounts and Regions and are not a mechanism for passing values between stacks"
    },
    {
      "q": "A team's network stack exports the `SubnetId` value through Outputs, and three application stacks use `!ImportValue` on this value. The team needs to replace the subnet with a new one in the network stack, but the update fails with an error saying that the export is in use by another stack. The team wants the update to succeed **without deleting the network stack**. What should they do?",
      "options": [
        "Add a new output named `SubnetIdV2` to the network stack and update it to remove the original output at the same time in one operation",
        "Set `UpdateReplacePolicy: Retain` on the subnet in the network stack so that CloudFormation keeps the original subnet for the application stacks to keep referencing",
        "Run the update with `--role-arn` of a service role that has `cloudformation:*` permissions so that the check on the referenced export is bypassed",
        "Modify all three application stacks to stop referencing that export, and then update the network stack to change the exported value"
      ],
      "answerIndex": 3,
      "explanation": "An export value that is imported with `ImportValue` by other stacks **cannot be deleted or changed** until the importing stacks stop referencing it, so the three application stacks must be modified first and then the network stack updated · Removing the original output while adding a new one still deletes an export that is in use, so it fails the same way · UpdateReplacePolicy affects the fate of the old resource after a replacement and does not unlock changing an export · A service role with more permissions solves permission problems, not the cross-stack reference that CloudFormation enforces"
    },
    {
      "q": "A team wants to use one template for both dev and prod environments, taking a Parameter `EnvType` with the value `dev` or `prod`. In prod an additional RDS read replica must be created, and in dev this resource must not be created at all. The team wants to **maintain only a single template file** and does not want to create resources in dev that it will not use. How should this be designed?",
      "options": [
        "Declare a Condition `IsProd` with `!Equals [!Ref EnvType, prod]` and add `Condition: IsProd` to the replica resource",
        "Declare a Mappings section from EnvType to `CreateReplica` as true or false, and read it with `!FindInMap` in the replica's properties",
        "Use `!If [IsProd, db.r5.large, db.t3.micro]` in the replica's `DBInstanceClass` property so that dev gets the smallest instance",
        "Use a Number Parameter `ReplicaCount` set to 0 for dev and reference that value in the replica's properties"
      ],
      "answerIndex": 0,
      "explanation": "**Conditions** decide whether a resource is created: declare it in the `Conditions` section with `!Equals` and attach `Condition:` to the resource, which gives one template file and no replica in dev · Mappings are tables of constants and cannot turn resource creation on or off (a Condition is needed) · `!If` on a property changes the property's value, but the replica is still created in dev · An RDS read replica has no count property that can be set to 0 to avoid creating it, so a Condition is still required"
    },
    {
      "q": "A template creates an EC2 instance named `MyInstance` and a Route 53 record that must point to the **public DNS name** of that instance. The developer wrote `ResourceRecords: [!Ref MyInstance]` and the deployment succeeded, but the record has the value `i-0abc...`, which is not the DNS name that was wanted. How should this line be changed to get the correct value?",
      "options": [
        "Change it to `!GetAtt MyInstance.PrivateDnsName` because it is a DNS attribute that always resolves inside the VPC",
        "Change it to `!GetAtt MyInstance.PublicDnsName` to retrieve the instance's attribute",
        "Change it to `!ImportValue MyInstance` to read the DNS value that the instance exported from an earlier stack",
        "Change it to `!Join [\"\", [!Ref MyInstance, \".compute.amazonaws.com\"]]` to build the DNS name from the instance ID"
      ],
      "answerIndex": 1,
      "explanation": "`!Ref` on an EC2 instance returns the **instance ID**, while other values such as the public DNS name require **`!GetAtt MyInstance.PublicDnsName`** · `PrivateDnsName` is an internal VPC DNS name that external users cannot resolve, so it is not the public DNS name the scenario needs · ImportValue is used for cross-stack exports, not for attributes of a resource in the same stack · Concatenating a string from the instance ID does not produce a real DNS name because public DNS names are based on the public IP and the Region"
    },
    {
      "q": "A template creates an EC2 instance with UserData as a multi-line bash script that must insert the current stack name and Region into its commands. The team wrote the UserData as a plain `!Sub |`, and the launched instance does not run the script because CloudFormation expects EC2 UserData in Base64 form. The team wants the **most readable approach that does not require concatenating strings line by line**. Which option is appropriate?",
      "options": [
        "`Fn::Base64: !Join [\"\", [...]]` that concatenates the script line by line, inserting `!Ref \"AWS::StackName\"` and `!Ref \"AWS::Region\"` between the lines",
        "`Fn::Base64: |` followed by a script that writes `${AWS::StackName}` and `${AWS::Region}` directly, without wrapping it in `Fn::Sub`",
        "`Fn::Base64: !Sub |` followed by the script that uses `${AWS::StackName}` and `${AWS::Region}` in its content",
        "`!Sub |` followed by the script, with the property `UserDataBase64Encode: true` added to the resource so that CloudFormation encodes it"
      ],
      "answerIndex": 2,
      "explanation": "The content must be wrapped in **`Fn::Base64`** with a nested **`!Sub`** to substitute `${AWS::StackName}` and `${AWS::Region}` in a multi-line script more concisely than string concatenation · `!Join` gives the same result but requires line-by-line concatenation, which conflicts with the readability requirement · `Fn::Base64: |` without `Fn::Sub` passes `${...}` through literally and does not substitute values · There is no `UserDataBase64Encode` property on the EC2 resource"
    },
    {
      "q": "A template creates an RDS instance and uses the `DBSnapshotIdentifier` property only in the prod environment to restore from a snapshot, while dev must create a new empty database. **The property must not appear at all** in dev (not even as an empty value), because RDS rejects an empty or other value. The team wants to do this in a single resource without duplicating the resource. How should the property value be written?",
      "options": [
        "`!If [IsProd, !Ref SnapshotId, !Ref \"AWS::NotificationARNs\"]` on the `DBSnapshotIdentifier` property",
        "`!If [IsProd, !Ref SnapshotId, \"\"]` on the `DBSnapshotIdentifier` property to pass an empty string in dev",
        "Declare two RDS resources, the first with `Condition: IsProd` and the snapshot, and the second with `Condition: IsDev` and no snapshot",
        "`!If [IsProd, !Ref SnapshotId, !Ref \"AWS::NoValue\"]` on the `DBSnapshotIdentifier` property"
      ],
      "answerIndex": 3,
      "explanation": "**`AWS::NoValue`** removes the property from the processed template when the condition is false, and is used with `!If` in a single resource · `AWS::NotificationARNs` is a pseudo parameter that returns the stack's list of ARNs, not a value that removes the property, and it would pass a value of the wrong type to the property · An empty string still counts as a specified value, and RDS treats an empty snapshot ID as invalid · Creating two resources achieves the result but violates the requirement of a single resource without duplication"
    },
    {
      "q": "A team creates a new stack containing a VPC, RDS, EC2, and Lambda. The creation fails at one of the last resources, and CloudFormation rolls back and deletes all resources, leaving the stack in `ROLLBACK_COMPLETE`. As a result the team cannot inspect the state of the successfully created resources to find the cause. Next time the team wants to **keep the successfully created resources so they can debug** when creation fails. What should they configure when creating the stack?",
      "options": [
        "Select the option to preserve successfully provisioned resources (disable rollback) when creating the stack",
        "Set `DeletionPolicy: Retain` on every resource in the template so that rollback skips deleting the resources that were created",
        "Enable termination protection on the stack before creating it so that CloudFormation cannot delete resources during rollback",
        "Set a rollback trigger with a CloudWatch alarm that stops the rollback when the alarm enters the ALARM state during stack creation"
      ],
      "answerIndex": 0,
      "explanation": "The option to **preserve successfully provisioned resources / disable rollback** leaves the stack in `CREATE_FAILED` with the successfully created resources available to inspect · `DeletionPolicy: Retain` applies when a resource is removed from a stack or the stack is deleted, but the rollback of a failed create is a path where the whole stack is cancelled, and it is not the option designed for debugging · Termination protection prevents deleting the stack and does not prevent rollback · A rollback trigger **causes** a rollback when an alarm fires and does not stop one"
    },
    {
      "q": "A team's production stack failed during an update, and the rollback also failed, leaving the stack in `UPDATE_ROLLBACK_FAILED`. The team found that an engineer deleted a security group managed by the stack directly from the console yesterday. The team wants the stack to **become usable and updatable again** without deleting the stack, which contains a database. What should they do?",
      "options": [
        "Run `cancel-update-stack` to cancel the stuck rollback and return the stack to `UPDATE_COMPLETE` as before",
        "Fix the cause or specify the stuck resource to skip, and then run `continue-update-rollback` so that the rollback completes",
        "Create a new change set from the current template and execute it so that CloudFormation re-creates the missing security group",
        "Run `update-stack` again with the previous template version to roll forward past the failed rollback"
      ],
      "answerIndex": 1,
      "explanation": "A stack in `UPDATE_ROLLBACK_FAILED` needs **`continue-update-rollback`** (after fixing the cause, or skipping resources with `--resources-to-skip`) so the rollback finishes and the stack returns to a state in which it can be updated · `cancel-update-stack` cancels an update that is in progress (`UPDATE_IN_PROGRESS`), not a rollback that has already failed · While the stack is in this state it accepts only continue-update-rollback and delete operations, so creating or executing a change set and repeating `update-stack` would be rejected"
    },
    {
      "q": "A team maintains an application deployed through CloudFormation updates that replace the launch template of an Auto Scaling group. Sometimes the new version has a bug that makes the ALB error rate spike immediately after new instances receive traffic. The team wants CloudFormation to **roll back the update automatically** if the CloudWatch alarm for the error rate enters ALARM while the update is running and during a monitoring period afterward, without writing additional code or automation. Which feature should the team use?",
      "options": [
        "Add an `UpdatePolicy` of type `AutoScalingRollingUpdate` with `MinSuccessfulInstancesPercent` on the ASG so that it rolls back when new instances fail",
        "Set a stack policy that denies `Update:Modify` on the launch template when the alarm enters ALARM, to stop the running update",
        "Define a rollback configuration with a rollback trigger that points to the error-rate alarm, and set a monitoring time",
        "Set up an EventBridge rule that matches alarm state changes and targets an SSM Automation runbook that runs `cancel-update-stack`"
      ],
      "answerIndex": 2,
      "explanation": "**Rollback triggers** make CloudFormation monitor CloudWatch alarms during a create or update and for a **monitoring time** afterward, and if an alarm enters `ALARM` it rolls back automatically with no automation to write · An ASG `UpdatePolicy` decides based on signals and the success of instances and does not read the ALB metric as required · A stack policy is a static rule evaluated when an update starts and does not react to an alarm midway · EventBridge with SSM is automation that you must build yourself, which violates the requirement, and `cancel-update-stack` works only while an update is in progress"
    },
    {
      "q": "A company wants developers to create and update CloudFormation stacks containing EC2, RDS, and S3 through a pipeline, without giving developers permission to create, modify, or delete EC2, RDS, or S3 directly from the console or CLI, following **least privilege**. How should the administrator configure this?",
      "options": [
        "Have developers pass `--capabilities CAPABILITY_IAM` every time they create or update a stack so that CloudFormation acts on their behalf",
        "Attach policies that create EC2, RDS, and S3 directly to developers, and use a permissions boundary to deny calls to those services outside CloudFormation",
        "Set a stack policy that allows `Update:*` for developers on specific resources so that developers can create resources through the stack",
        "Have developers call stack operations with `--role-arn` of a CloudFormation service role, and grant them `iam:PassRole` on that role"
      ],
      "answerIndex": 3,
      "explanation": "A **CloudFormation service role** lets CloudFormation call the APIs to create and modify resources with that role's permissions, so developers need only permission for stack operations and **`iam:PassRole`** to hand the role to the service · `CAPABILITY_IAM` merely acknowledges that the template creates IAM resources and does not change who calls the APIs · Direct policies plus a permissions boundary that must distinguish calls made from CloudFormation are hard to build and still grant direct permissions first · A stack policy controls updates to resources within a stack, not users' IAM permissions"
    },
    {
      "q": "A team's pipeline calls `aws cloudformation create-stack` for a template that creates an IAM role with a custom name, `RoleName: app-prod-role`, and a related instance profile. The command fails with `InsufficientCapabilitiesException` even though the pipeline already passes `--capabilities CAPABILITY_IAM` and the caller has full `iam:CreateRole` permission. How should the command be changed so that the deployment succeeds?",
      "options": [
        "Change to `--capabilities CAPABILITY_NAMED_IAM` because the template contains IAM resources with custom names",
        "Add `CAPABILITY_AUTO_EXPAND` in addition to `CAPABILITY_IAM` because the template must be expanded before creating IAM resources",
        "Specify `--role-arn` of a service role that has `iam:CreateRole` so that the stack creates the role with the service role's permissions instead of the caller's",
        "Remove `RoleName` from the template and keep `CAPABILITY_IAM`, because CloudFormation does not support custom-named roles through a pipeline"
      ],
      "answerIndex": 0,
      "explanation": "IAM resources with **custom names** must be acknowledged with **`CAPABILITY_NAMED_IAM`** (CAPABILITY_IAM suffices only for IAM resources whose names CloudFormation generates) · `CAPABILITY_AUTO_EXPAND` acknowledges macros and nested applications and has nothing to do with IAM · A service role fixes the permissions used to call APIs, but the caller must still acknowledge the capability · Removing `RoleName` would indeed pass with CAPABILITY_IAM, but it ignores the team's requirement for a fixed role name, and CloudFormation does support custom-named roles when the correct capability is used"
    },
    {
      "q": "A team's stack contains an RDS DBInstance and an S3 bucket that hold important data. The team is migrating to a new stack and must delete the old stack entirely to release the other resources, but wants the **bucket and the database to remain in the account after the stack is deleted** so that they can be imported into the new stack. What should be configured before deleting?",
      "options": [
        "Set `DeletionPolicy: Snapshot` on the RDS DBInstance and the S3 bucket so that a copy of the data is kept after the stack is deleted",
        "Set `DeletionPolicy: Retain` on the RDS DBInstance and the S3 bucket, and update the stack before deleting it",
        "Set a stack policy that denies `Update:Delete` on the RDS DBInstance and the S3 bucket to prevent them from being deleted when the stack is deleted",
        "Enable termination protection on the stack and delete the stack normally, letting CloudFormation skip deleting the resources that hold data"
      ],
      "answerIndex": 1,
      "explanation": "**`DeletionPolicy: Retain`** makes CloudFormation leave the resource in the account when the stack is deleted (the stack must be updated so the policy takes effect before deletion), so it can be imported afterward · `Snapshot` is supported only for certain types such as RDS and **does not support S3 buckets**, and the original resource is still deleted · A stack policy controls only update operations and has no effect when a stack is deleted · Termination protection would make the stack deletion fail entirely and does not make it skip certain resources"
    },
    {
      "q": "The finance team says that the RDS DBInstance in the production stack must never be lost, even if it is deleted or replaced. The team has already set `DeletionPolicy: Retain`. Later the `Engine` property of the DBInstance will be changed, which causes a **Replacement** during a stack update. The team is worried that the original instance will be deleted along with its data after the new instance is created. What additional setting should they configure?",
      "options": [
        "Set `DeletionPolicy: RetainExceptOnCreate` in place of the current value so that a replacement during an update does not delete the original resource",
        "Add `DependsOn` so that the new instance waits until the original instance has successfully created a snapshot, so the data is kept before deletion",
        "Set `UpdateReplacePolicy: Retain` (or Snapshot) on the DBInstance in addition to the DeletionPolicy",
        "Enable termination protection on the stack to prevent the original instance from being deleted after a replacement during the update"
      ],
      "answerIndex": 2,
      "explanation": "**DeletionPolicy** applies when a resource is removed from the stack or the stack is deleted, while for a **replacement during an update** the old resource is deleted according to **`UpdateReplacePolicy`**, so Retain or Snapshot must be set there as well · `RetainExceptOnCreate` is a DeletionPolicy value that changes behavior when a create fails and does not control replacement · `DependsOn` only enforces creation order and does not create a snapshot · Termination protection prevents deleting the whole stack and does not prevent deleting the original resource after a replacement"
    },
    {
      "q": "A team's template creates an S3 bucket for storing logs, a bucket policy that allows a service to write into the bucket, and a Lambda function that writes a log when it is first invoked after creation. The Lambda function does not reference the bucket policy with `!Ref` or `!GetAtt`, but it must always be created after the bucket policy is in effect, or the first invocation gets AccessDenied. The team wants to fix this in the same template without splitting the stack. What should they do?",
      "options": [
        "Move the bucket policy resource before the Lambda function in the Resources section so that they are created in the order written",
        "Add a `Condition` to the Lambda function that checks whether the bucket policy has been created and creates the function on that condition",
        "Add a `CreationPolicy` with `ResourceSignal` to the Lambda function so that CloudFormation waits for a signal from the bucket policy",
        "Add `DependsOn` to the Lambda function that points to the bucket policy resource"
      ],
      "answerIndex": 3,
      "explanation": "**`DependsOn`** enforces the creation and deletion order between resources that do not reference each other directly, which fits this case · CloudFormation creates resources in parallel and determines order from the dependency graph, not from the order written in the template · `Condition` decides whether to create something at the start and does not wait for another resource · `CreationPolicy` waits for signals from resources that send them (such as EC2 and ASG), is not tied to other resource types, and cannot be used on a Lambda function"
    },
    {
      "q": "A production stack contains a critical customer DynamoDB table. The team is concerned that a developer might accidentally edit the template in a way that causes the table to be replaced during an update, which would lose the data, but still wants developers to update other resources in the stack (Lambda, API Gateway) as normal. Which option prevents this risk **most precisely** without affecting the other resources?",
      "options": [
        "Set a stack policy that allows all `Update:*` and adds a Deny statement for `Update:Replace` only on the table's logical ID",
        "Set `DeletionPolicy: Retain` on the table so that CloudFormation rejects updates that would cause the table to be replaced",
        "Set a stack policy that denies `Update:*` on the table with no other Allow statement, to protect the table from all modifications",
        "Set `UpdateReplacePolicy: Snapshot` on the table so that CloudFormation stops the update when the table must be replaced"
      ],
      "answerIndex": 0,
      "explanation": "A **stack policy** defines which actions are permitted on which resources during an update: Allow all `Update:*` and then Deny `Update:Replace` on the table only, which prevents replacement while other resources update normally · `DeletionPolicy` and `UpdateReplacePolicy` do not **prevent** a replacement and only define the fate of the old resource after it happens (Retain/Snapshot) · A stack policy with only a Deny on `Update:*` and no Allow makes the entire stack impossible to update, because once a policy is set the default of a stack policy is to deny all actions"
    },
    {
      "q": "A team uses CloudFormation to create a dev stack containing an S3 bucket that stores artifacts. Every time the dev stack is deleted, it gets stuck in `DELETE_FAILED` because the bucket still contains objects. The team wants CloudFormation to **automatically empty all objects in the bucket before deleting the bucket**, handled in the same template, with no one having to delete objects manually, and with the bucket still being deleted along with the stack. What should the team do?",
      "options": [
        "Set `DeletionPolicy: Delete` explicitly on the bucket so that CloudFormation forces deletion of the bucket along with any remaining objects",
        "Add a Lambda-backed custom resource that deletes the objects in the bucket on a Delete request, and make the bucket `DependsOn` that custom resource",
        "Set a `LifecycleConfiguration` on the bucket to expire all objects within 1 day, and always delete the stack after that period",
        "Set `VersioningConfiguration` to `Suspended` on the bucket so that CloudFormation skips the object check when deleting"
      ],
      "answerIndex": 1,
      "explanation": "CloudFormation cannot delete an S3 bucket that is **not empty**, so you need a **Lambda-backed custom resource** that deletes the objects when it receives a Delete request, and make the bucket `DependsOn` that custom resource (so on deletion the custom resource is called before the bucket) · `DeletionPolicy: Delete` is already the default and does not force deletion of objects · Lifecycle expiration takes time (it runs asynchronously and does not guarantee completion within 1 day) and does not let you delete the stack immediately when needed · Suspending versioning does not delete existing objects"
    },
    {
      "q": "A team wrote a Lambda-backed custom resource to manage a third-party API and found that every time the stack is deleted it stays in `DELETE_IN_PROGRESS` for nearly an hour before failing. The function's logs show that it always finishes with a success status, but for a Delete request type the code does nothing and does not respond to CloudFormation. Where should the team fix this?",
      "options": [
        "Increase the Lambda function timeout to 15 minutes so that CloudFormation can wait longer for the Delete processing to finish",
        "Set `DeletionPolicy: Retain` on the custom resource so that CloudFormation does not need to wait for a response when deleting the stack",
        "Have the function send a SUCCESS or FAILED response to the `ResponseURL` (a pre-signed S3 URL) for every RequestType, including Delete",
        "Have the function return an object with `Status: SUCCESS` from the handler so that CloudFormation reads the result directly from Lambda"
      ],
      "answerIndex": 2,
      "explanation": "A custom resource must **send an HTTP response to the `ResponseURL`** that comes with the event for every RequestType (Create, Update, Delete) before CloudFormation proceeds, and if it does not respond CloudFormation waits until the timeout (about an hour) and then fails · Increasing the Lambda timeout does not help because the function has already finished but did not respond · `DeletionPolicy: Retain` does not skip the call to the custom resource · A value returned from the handler is not passed to CloudFormation (unless the `cfn-response` library or code that makes the HTTP PUT itself is used)"
    },
    {
      "q": "A company has 60 AWS accounts in AWS Organizations and wants to deploy an IAM role for auditing to every account in 3 Regions. New accounts added to the Organization or to the target OU in the future must receive this role **automatically**. The platform team does not want to create and maintain the IAM roles that StackSets needs in each account by hand. Which approach should they use?",
      "options": [
        "StackSets with self-managed permissions, creating an AdministrationRole in a central account and an ExecutionRole in every target account",
        "CloudFormation nested stacks in a central account that use `ImportValue` to pull each account's role ARN and deploy through a cross-account role",
        "AWS Control Tower account factory defining a baseline template, with a pipeline looping `create-stack` in each account and Region",
        "StackSets with service-managed permissions integrated with AWS Organizations, with automatic deployment enabled"
      ],
      "answerIndex": 3,
      "explanation": "**StackSets with service-managed permissions** integrates with AWS Organizations: AWS creates the required roles, and enabling **automatic deployment** deploys to new accounts in the OU by itself · Self-managed requires creating the AdministrationRole and ExecutionRole in every account yourself, which violates the requirement, and has no automatic deployment for new accounts · Nested stacks operate in a single account and Region, and ImportValue does not work across accounts · An account factory with a looping pipeline must be written and maintained yourself and is not CloudFormation's primary mechanism for multi-account, multi-Region deployments"
    },
    {
      "q": "A team's template has a Parameter `LatestAmiId` that must resolve to the latest Amazon Linux AMI ID every time it is deployed and must work in any Region. Currently the team edits the Default by hand every month when a new AMI is released. The manager wants the latest value to be used always, **without writing additional code or maintaining a table of values**. What should the team do?",
      "options": [
        "Use the Parameter Type `AWS::SSM::Parameter::Value<AWS::EC2::Image::Id>` with a Default that points to the public SSM parameter for Amazon Linux",
        "Use the Parameter Type `AWS::EC2::Image::Id`, which lets the deployer choose from a list of AMIs that CloudFormation recommends for the current Region",
        "Use a Lambda-backed custom resource that calls `DescribeImages`, filters by owner and name pattern, and returns the latest ImageId to the template",
        "Use a Mappings section from Region to AMI, and build an automated pipeline that commits changes to the template file every time a new AMI is released"
      ],
      "answerIndex": 0,
      "explanation": "The **SSM Parameter Type** (`AWS::SSM::Parameter::Value<...>`) pulls the value from Parameter Store at deploy time, for example the public Amazon Linux parameter that AWS keeps updated, so you get the latest AMI in the Region where it runs without writing code · `AWS::EC2::Image::Id` only validates that the entered value is an AMI ID that exists in the Region and does not pick the latest value for you · A custom resource works but requires writing and maintaining a Lambda function, which violates the no-code requirement · Mappings plus a pipeline is maintaining a table with automation that you must build and maintain yourself"
    },
    {
      "q": "A team runs a dev environment as a CloudFormation stack consisting of several EC2 instances, RDS, and a NAT gateway that are used only during business hours. The manager wants to **reduce costs as much as possible at night and on holidays**, must be able to re-create the same environment every morning from code, and does not need to keep test data. Which option best fits the CloudFormation approach?",
      "options": [
        "Use Systems Manager Automation to stop EC2 and RDS in the evening and start them again in the morning, keeping the stack in place so that the NAT gateway and other resources do not need to be re-created",
        "Delete the dev stack in the evening and re-create the stack from the same template in the morning with scheduled automation",
        "Enable termination protection on the dev stack and reduce the number of instances to zero with `update-stack` in the evening, then increase it again in the morning",
        "Set `DeletionPolicy: Snapshot` on every resource that supports it and delete the stack each evening to get snapshots for re-creating in the morning"
      ],
      "answerIndex": 1,
      "explanation": "The strength of infrastructure as code is that you can **delete and re-create**, so delete the stack in the evening (no charges for EC2, RDS, and NAT gateway that are billed by time) and create it from the same template in the morning · Stopping EC2 and RDS still incurs storage, Elastic IP, and NAT gateway charges, which are billed hourly continuously, and a stopped RDS instance is started automatically after 7 days · Termination protection prevents deleting the stack, which is the opposite of the desired approach, and scaling to zero does not reduce the cost of other resources · `Snapshot` adds snapshot storage cost, and the scenario says test data does not need to be kept"
    }
  ]
};

export default topic;
