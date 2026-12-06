import type { Topic } from "../types";

const topic: Topic = {
  "slug": "cloudformation",
  "no": "15",
  "title": "AWS CloudFormation",
  "subtitle": "Infrastructure as Code",
  "category": "devtools",
  "icon": "Layers",
  "summary": "IaC ด้วย CloudFormation: template, intrinsic functions, stacks, drift, policies และ cfn helper scripts",
  "readMin": 11,
  "sections": [
    {
      "id": "iac-and-overview",
      "no": "01",
      "title": "IaC Concept และ CloudFormation Overview",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS CloudFormation** คือบริการ **Infrastructure as Code (IaC)** ที่ให้เราเขียน **template** (ไฟล์ YAML หรือ JSON) เพื่อประกาศว่าต้องการ AWS resources อะไรบ้าง แล้ว CloudFormation จะไป provision และจัดการให้ทั้งหมดแบบอัตโนมัติ แทนการกดสร้างทีละตัวใน Console (manual)"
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
          "type": "bulletList",
          "items": [
            "**Cost**: resource ใน stack ถูก tag ด้วย stack id จึงดูค่าใช้จ่ายต่อ stack ได้ และ **ประเมินราคาจาก template ได้**; ประหยัดโดย **ลบ stack ฝั่ง dev ตอนเย็น แล้วสร้างใหม่ตอนเช้า**",
            "**Productivity**: สร้าง/ทำลาย infrastructure ได้ทันที, generate diagram ได้, ไม่ต้องคิดลำดับ orchestration เอง, ใช้ template สำเร็จรูปจากเว็บได้",
            "**Separation of concerns**: แยก stack เป็นชั้น เช่น **VPC stack / Network stack / App stack**",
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
          "type": "bulletList",
          "items": [
            "Console: Create stack -> เลือก template (upload ไฟล์ -> เก็บใน S3, ระบุ S3 URL, หรือ **Infrastructure Composer / Designer**) -> ใส่ **Stack name** และ Parameters -> **Stack options** (tags, **IAM service role**, rollback configuration, notification, stack policy, termination protection) -> Review -> Create",
            "ดูความคืบหน้าที่แท็บ **Events**, resource ที่สร้างที่แท็บ **Resources**, ค่า output ที่แท็บ **Outputs**; **tags ของ stack ถูกส่งต่อให้ resource ที่รองรับ tag**",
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
          "type": "bulletList",
          "items": [
            "แก้ template (หรือ parameter) แล้ว update — CloudFormation เทียบกับ template เดิมและแก้เฉพาะ resource ที่เปลี่ยน",
            "พฤติกรรมของแต่ละ property มี 3 แบบ: **Update with No Interruption** (ไม่กระทบ, physical ID เดิม), **Some Interruption** (หยุดชั่วคราว เช่น เปลี่ยน instance type ของ EC2) และ **Replacement** (สร้าง resource ใหม่ **physical ID ใหม่** แล้วลบของเก่า เช่น เปลี่ยน AZ ของ EC2/Port ของ RDS) — เช็กได้ใน docs ของแต่ละ resource หรือดูล่วงหน้าด้วย **Change Set**",
            "`aws cloudformation deploy` เป็นคำสั่งระดับสูง: ทำ **create-change-set + execute** ให้ (ใช้ได้ทั้งสร้างและ update) ถ้าไม่มีการเปลี่ยนแปลงจะจบแบบไม่ error (เว้นแต่ใส่ `--fail-on-empty-changeset`)"
          ]
        },
        {
          "type": "heading",
          "text": "Delete Stack"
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
          "text": "CloudFormation template เขียนเป็น **YAML** (อ่านง่ายกว่า JSON และมี **comment**) หรือ JSON ก็ได้ — ในคอร์สใช้ YAML เป็นหลัก ควรรู้ syntax พื้นฐาน 5 อย่าง"
        },
        {
          "type": "bulletList",
          "items": [
            "**Key-value pair**: `Name: value` (ต้องมีช่องว่างหลัง `:`)",
            "**Nesting ด้วย indentation** (ใช้ space เท่านั้น **ห้ามใช้ tab**) — ย่อหน้าผิดคือ error ที่พบบ่อยที่สุด",
            "**Array/List**: ขึ้นต้นด้วย `- ` ต่อรายการ หรือเขียนแบบ inline `[a, b, c]`",
            "**Multi-line string**: `|` เก็บบรรทัดใหม่ตามเดิม (ใช้กับ UserData script), `>` พับบรรทัดเป็น space เดียว",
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
          "body": "ใน YAML เขียน intrinsic function ได้ 2 แบบ: **long form** `Fn::Base64: ...` หรือ **short form** `!Ref`, `!Sub`, `!GetAtt`, `!Join` ฯลฯ — ข้อควรระวัง: **ห้ามซ้อน short form ของฟังก์ชันเดียวกันติดกัน** (เช่น `!GetAtt !GetAtt`) ให้ใช้ long form ชั้นนอกแทน"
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
              "ค่าคงที่ (static) แบบ lookup table เช่น map ภูมิภาค -> AMI ID"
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
              "ข้อมูลเพิ่มเติมของ template รวมถึง config สำหรับ cfn-init (AWS::CloudFormation::Init)"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "Section อื่นที่ optional แต่พบบ่อย: **Transform** (ใช้เรียก macros / **SAM**), **Description**, **AWSTemplateFormatVersion** และ **Rules**"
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
          "text": "**Parameters** ใช้รับค่าจากภายนอกตอน deploy ทำให้ template ยืดหยุ่นและ reuse ได้ มี properties สำคัญเช่น Type, Default, AllowedValues, AllowedPattern, MinLength/MaxLength, **NoEcho** (ซ่อนค่า เช่น password)"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ Parameters เมื่อค่านั้น 'ไม่รู้ล่วงหน้า' หรือ 'จะเปลี่ยนได้' เช่น instance type, key pair name",
            "Type พิเศษ: **AWS-Specific Parameter Types** เช่น AWS::EC2::KeyPair::KeyName ช่วยให้ Console แสดง dropdown และ validate ค่าจริงในบัญชีได้",
            "**SSM Parameter Types** — ดึงค่าจาก **Systems Manager Parameter Store** เช่นล่าสุดของ AMI ID ได้",
            "อ้างถึงค่าด้วย **Fn::Ref** (หรือ !Ref ใน YAML)"
          ]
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
          "text": "section **Outputs** (optional) ประกาศค่าที่อยากให้เห็นหลัง stack สร้างเสร็จ — ดูได้ใน console/CLI (`describe-stacks`) หรือ **Export** ออกไปให้ stack อื่นนำไปใช้ เช่น VPC ID, Subnet ID, Security Group ID แยก stack เครือข่ายออกจาก stack แอป"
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
            "ใช้ **Fn::ImportValue** ได้เฉพาะค่าที่ถูก **Export** ไว้ (Output ที่ไม่ Export stack อื่นเรียกไม่ได้) และเป็น **ค่าที่ resolve แล้ว** — ใส่ใน template ของ stack ปลายทางด้วย `!ImportValue ชื่อExport`",
            "Template มี Outputs ได้สูงสุด **200** รายการ",
            "เทียบกับ Nested Stack: Cross-stack = แชร์ค่าระหว่าง stack ที่ lifecycle แยกกัน; Nested = reuse component (ดูหัวข้อ Stacks & Nested Stacks)"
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
          "type": "bulletList",
          "items": [
            "ผูกเงื่อนไขกับ resource ด้วย key **Condition:** ในตัว resource",
            "condition functions ใช้ได้: **Fn::And, Fn::Or, Fn::Not, Fn::Equals**",
            "ใช้ **Fn::If** เพื่อเลือกค่า property ตามเงื่อนไข (เลือกค่า ไม่ใช่สร้าง resource)"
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
          "type": "bulletList",
          "items": [
            "**Condition Functions**: Fn::And, Fn::Or, Fn::Not, Fn::Equals, Fn::If — ใช้สร้าง logic ใน Conditions section",
            "**Fn::FindInMap** — อ่านค่าจาก Mappings",
            "**Fn::GetAZs** — คืน list ของ Availability Zones ในภูมิภาคนั้น มักใช้คู่กับ Fn::Select",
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
          "text": "**Pseudo Parameters** คือค่าที่ AWS ให้มาในทุก template โดยไม่ต้องประกาศ ใช้ผ่าน !Ref ได้เลย"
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
          "type": "bulletList",
          "items": [
            "**Create ล้มเหลว** (default): rollback **ลบทุกอย่างที่สร้างไป** สถานะ `ROLLBACK_COMPLETE` ดู log เพื่อ debug",
            "**ปิด rollback / Preserve successfully provisioned resources**: เก็บ resource ที่สร้างสำเร็จไว้ให้ debug (ใช้ได้เมื่อ stack เป็น `CREATE_FAILED` หรือ `UPDATE_FAILED`)",
            "**Update ล้มเหลว**: rollback กลับ **last known working state** อัตโนมัติ และดู error ใน stack events",
            "**`UPDATE_ROLLBACK_FAILED`**: rollback ยังไม่สำเร็จ (เช่น resource ถูกลบนอก CloudFormation) stack **update ไม่ได้** ต้องแก้สาเหตุแล้วสั่ง **`continue-update-rollback`** (ข้าม resource ที่ติดได้ด้วย `--resources-to-skip` / `--force-rollback`)",
            "**Rollback triggers**: ให้ CloudFormation **ดู CloudWatch alarm** ระหว่าง create/update ถ้า alarm เข้า `ALARM` จะ rollback ทั้งหมด"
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
          "text": "โดย default CloudFormation ใช้ **สิทธิ์ของผู้ที่สั่ง** (session จาก user/role ของเรา) สร้าง/แก้/ลบ resource ถ้าต้องการให้ **CloudFormation ใช้ IAM role เฉพาะ** แทน ให้สร้าง **service role** (trust policy = `cloudformation.amazonaws.com`) แล้วระบุตอน create/update stack (`--role-arn`)"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **แยกสิทธิ์**: ผู้ใช้อาจมีสิทธิ์แค่ใช้ CloudFormation และ **`iam:PassRole`** ส่ง role ให้ stack แต่ **ไม่ต้องมีสิทธิ์สร้าง resource เอง** (least privilege) เช่น ทีม dev สั่ง deploy ได้แต่ไม่มีสิทธิ์ลบ VPC โดยตรง",
            "ผู้สั่งต้องมีสิทธิ์ **`iam:PassRole`** บน role นั้น",
            "เมื่อผูก service role กับ stack แล้ว CloudFormation จะ **ใช้ role นี้กับทุก operation** ของ stack (create/update/delete) และ **เอาออกจาก stack ไม่ได้** (เปลี่ยนเป็น role อื่นได้) — ผู้ใช้คนอื่นที่แก้ stack นี้ได้ก็ใช้ role นี้ได้ แม้ไม่มี PassRole จึงต้อง least privilege",
            "ถ้าไม่ระบุ service role จะใช้สิทธิ์ของผู้เรียกเอง"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"ให้ user สร้าง stack ได้ทั้งที่ user ไม่มีสิทธิ์สร้าง resource เหล่านั้นโดยตรง\" -> **CloudFormation service role + iam:PassRole**  |  อย่าสับสนกับ **Capabilities (CAPABILITY_IAM)** ที่เป็นการยอมรับว่า template จะสร้าง IAM resource"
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
      "title": "DeletionPolicy, UpdateReplacePolicy และ DependsOn",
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
          "body": "**S3 bucket ที่ยังมี object** จะลบไม่ได้แม้ DeletionPolicy เป็น Delete (ต้อง empty ก่อน) และ **Snapshot** ใช้ได้เฉพาะ resource ที่รองรับ snapshot (RDS, EBS Volume, ElastiCache cluster, Redshift, Neptune, DocumentDB) ไม่ใช่ทุก resource",
          "title": "กับดักข้อสอบ: S3 และ Snapshot"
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
          "type": "bulletList",
          "items": [
            "ตอนสร้าง stack **ยังไม่มี stack policy** จึง update ได้ทุกอย่าง แต่ **เมื่อตั้งแล้ว ทุก resource ถูกป้องกันโดย default** (ต้อง `Allow` ที่ต้องการอย่างชัดเจน)",
            "มี stack policy ได้ **ฉบับเดียวต่อ stack** และลบไม่ได้ (ถ้าไม่ต้องการ ให้แก้เป็น Allow ทั้งหมด)",
            "stack policy ใช้ **เฉพาะตอน update** ไม่ใช่การคุมสิทธิ์ (ใช้ **IAM** สำหรับคุมสิทธิ์)",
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
          "text": "**Custom Resource** (`AWS::CloudFormation::CustomResource` หรือ `Custom::<ชื่อ>`) ให้เราเขียน **provisioning logic เอง** ที่ CloudFormation จะเรียกตอน create / update / delete stack ใช้กับสิ่งที่ CloudFormation ยังไม่รองรับ เช่น resource ภายนอก AWS, empty S3 bucket ก่อนลบ, ดึงค่า dynamic (เช่น AMI ล่าสุด)"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องมี property **`ServiceToken`** = ARN ของ **Lambda function** (Lambda-backed — พบมากสุด) หรือ **SNS topic** (ต้องอยู่ **Region เดียวกับ stack**)",
            "Flow: CloudFormation ส่ง request (`RequestType` = Create/Update/Delete พร้อม `ResourceProperties` และ **`ResponseURL` เป็น pre-signed S3 URL**) -> function ทำงาน -> ส่ง response `SUCCESS`/`FAILED` (+ `PhysicalResourceId`, `Data`) กลับไปที่ ResponseURL -> CloudFormation ทำต่อ",
            "ใน Lambda ใช้ library **`cfn-response`** (inline Node.js/Python) ช่วยส่ง response; ถ้า **ไม่ส่ง response กลับ** stack จะค้างจนครบ timeout (default **1 ชั่วโมง** ปรับสั้นลงได้ด้วย `ServiceTimeout`) แล้ว fail",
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
          "body": "\"ทำสิ่งที่ CloudFormation ไม่รองรับ / ล้าง S3 bucket ก่อนลบ stack / เรียก API ภายนอกตอน deploy\" -> **Custom Resource (Lambda-backed)**  |  \"stack ค้างตอนลบเพราะ Lambda ไม่ส่ง response\" -> ตรวจว่าส่ง SUCCESS/FAILED ไป ResponseURL (cfn-response) ครบทั้ง Create/Update/Delete"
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
          "type": "bulletList",
          "items": [
            "เหมาะกับองค์กรที่ใช้ **AWS Organizations** ต้องการ baseline เหมือนกันทุกบัญชี เช่น IAM roles, security config",
            "มี **administrator account** (ที่สร้าง StackSet) และ **target accounts** (ที่ stack ไป deploy)",
            "รองรับ **automatic deployment** ไปยังบัญชีใหม่ที่เพิ่มเข้ามาใน Organization (ผ่าน service-managed permissions)",
            "เมื่อลบ stack instances จาก StackSet จะลบ resources ในทุก target ที่เลือก"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Permission model**: **self-managed** (สร้าง IAM role เอง: `AWSCloudFormationStackSetAdministrationRole` ในบัญชี admin และ `AWSCloudFormationStackSetExecutionRole` ในบัญชีเป้าหมาย) หรือ **service-managed** (ใช้ AWS Organizations, สร้าง role ให้อัตโนมัติ และ auto-deploy ไปบัญชีใหม่ได้)",
            "**Stack instance** = stack หนึ่งตัวใน account+Region หนึ่ง; ตั้ง **maximum concurrent accounts / failure tolerance** เพื่อคุมการ rollout เป็นรอบ ๆ",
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
    },
    {
      "id": "stacks-nested-crossstack",
      "no": "17",
      "title": "Stacks & Nested Stacks",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Stack** คือกลุ่ม resources ที่ถูกจัดการเป็นหน่วยเดียวจาก template เดียว เมื่อลบ stack resources ทั้งหมดจะถูกลบตามไปด้วย (ยกเว้นที่ตั้ง DeletionPolicy ไว้)"
        },
        {
          "type": "heading",
          "text": "Nested Stacks"
        },
        {
          "type": "paragraph",
          "text": "**Nested Stacks** คือ stack ที่เป็นส่วนหนึ่งของ stack อื่น (parent) ใช้ resource type **AWS::CloudFormation::Stack** เหมาะกับการ reuse component ที่ใช้ซ้ำบ่อย เช่น Load Balancer config, security group มาตรฐาน"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "Cross-Stack (Export/Import)",
            "Nested Stacks"
          ],
          "rows": [
            [
              "จุดประสงค์",
              "แชร์ค่า/ทรัพยากรที่ stack อื่นต้องพึ่งพา (มี lifecycle แยก)",
              "Reuse component ซ้ำ ๆ ที่เป็นของ stack หลัก"
            ],
            [
              "ความเป็นเจ้าของ",
              "แต่ละ stack มีเจ้าของ/ทีมต่างกันได้",
              "parent เป็นเจ้าของ nested ทั้งหมด"
            ],
            [
              "กลไก",
              "Outputs Export + Fn::ImportValue",
              "AWS::CloudFormation::Stack (TemplateURL ไป S3)"
            ],
            [
              "เมื่อไรเลือก",
              "ค่าที่ใช้ร่วมหลาย stack เช่น VPC ID กลาง",
              "อยากแยก template ใหญ่เป็นชิ้น reusable"
            ]
          ]
        }
      ]
    },
    {
      "id": "change-sets",
      "no": "18",
      "title": "Change Sets",
      "blocks": [
        {
          "type": "heading",
          "text": "Change Sets"
        },
        {
          "type": "paragraph",
          "text": "**Change Sets** ให้เรา preview ว่าการ update stack จะกระทบ resources อย่างไรก่อนลงมือจริง โดยเฉพาะบอกว่า resource ไหนจะถูก **replace (สร้างใหม่)** เพราะการ replace อาจทำให้ข้อมูลหาย/downtime แต่ change set **ไม่บอก** ว่า update จะสำเร็จหรือไม่"
        },
        {
          "type": "bulletList",
          "items": [
            "ขั้นตอน: **สร้าง change set** -> **ดูรายการเปลี่ยนแปลง** -> **execute** (หรือลบทิ้ง)",
            "ช่วยเห็นว่า resource ไหนจะ **ถูก replace** หรือถูกแก้ ก่อนกระทบ production"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "Change Set บอกแค่ 'จะเกิดการเปลี่ยนแปลงอะไร' (รวมถึง replacement) แต่ **ไม่รับประกันว่า update จะสำเร็จ** อย่าเลือกตัวเลือกที่บอกว่า change set ตรวจสอบความสำเร็จล่วงหน้า",
          "title": "กับดักข้อสอบ: Change Set ไม่รับประกันสำเร็จ"
        }
      ]
    },
    {
      "id": "drift",
      "no": "19",
      "title": "Drift Detection",
      "blocks": [
        {
          "type": "heading",
          "text": "Drift Detection"
        },
        {
          "type": "paragraph",
          "text": "**Drift Detection** ตรวจว่า resource จริงถูกแก้ไข 'นอก CloudFormation' (เช่นกดแก้ใน Console / CLI) จนต่างจาก template หรือไม่ ถ้าต่างเรียกว่า **drift** ใช้หาว่าใครไปแก้ config มือเปล่า แต่ไม่ใช่ทุก resource ที่รองรับ drift detection"
        },
        {
          "type": "bulletList",
          "items": [
            "ทำได้ทั้งทั้ง stack หรือรายละเอียดรายตัว resource ผลลัพธ์บอก **property ที่ต่างจาก template (expected vs actual)**",
            "ไม่ใช่ทุก resource type รองรับ drift detection"
          ]
        }
      ]
    },
    {
      "id": "stack-notifications",
      "no": "20",
      "title": "Stack Notifications",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Stack Notifications** ส่ง **stack events** ไปยัง **SNS topic** (ต่อ Email, Lambda ฯลฯ ได้) เปิดผ่าน stack options ตอน create/update และตั้งแต่นั้นทุก event ของ stack จะถูกส่งไปที่ topic"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้าต้องการ **กรองเฉพาะบาง event** ให้ **สร้าง Lambda subscribe topic** แล้วกรองใน Lambda ก่อนเรียก SNS หรือ service อื่นต่อ",
            "ค่า **`AWS::NotificationARNs`** (pseudo parameter) คือรายการ SNS topic ที่ผูกกับ stack"
          ]
        }
      ]
    },
    {
      "id": "cfn-init-signal-custom",
      "no": "21",
      "title": "cfn-init, cfn-signal, cfn-hup, CreationPolicy และ WaitCondition (Helper Scripts)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "กลุ่ม **cfn helper scripts** ใช้ตั้งค่า EC2 instance หลังบูตและรายงานสถานะกลับมายัง CloudFormation"
        },
        {
          "type": "subCard",
          "title": "cfn-init",
          "desc": "อ่าน config จาก **AWS::CloudFormation::Init** (อยู่ใน Metadata ของ resource) เพื่อติดตั้ง package, เขียนไฟล์, start service บน EC2 — เป็นวิธีจัดการ config ที่ clean กว่าเขียนทุกอย่างใน UserData"
        },
        {
          "type": "subCard",
          "title": "cfn-signal + CreationPolicy",
          "desc": "**cfn-signal** ส่งสัญญาณ success/fail กลับ CloudFormation ใช้คู่กับ **CreationPolicy** เพื่อให้ CloudFormation 'รอ' จนกว่า instance จะ signal สำเร็จ (เช่น app พร้อมแล้ว) ถ้าไม่ครบจำนวน signal ใน timeout -> ถือว่า fail และ rollback"
        },
        {
          "type": "subCard",
          "title": "cfn-hup",
          "desc": "**cfn-hup** เป็น **daemon** ที่รันอยู่บน EC2 คอย **poll metadata ของ resource ใน stack** (default **ทุก 15 นาที** ปรับได้ด้วยค่า `interval` หน่วยนาที) เมื่อพบว่า **`AWS::CloudFormation::Init` metadata เปลี่ยน** (เช่น หลัง update stack) จะรัน **hooks** ที่กำหนด — ปกติคือเรียก **cfn-init** ซ้ำเพื่อ apply config ใหม่ **โดยไม่ต้อง replace instance** ตั้งค่าด้วยไฟล์ **`/etc/cfn/cfn-hup.conf`** (stack, region, interval) และ hook ใน **`/etc/cfn/hooks.d/*.conf`** (หรือ `/etc/cfn/hooks.conf`)"
        },
        {
          "type": "subCard",
          "title": "WaitCondition",
          "desc": "อีกวิธีรอ signal โดยใช้ resource AWS::CloudFormation::WaitCondition + WaitConditionHandle — แต่ปัจจุบัน **CreationPolicy เป็นวิธีที่แนะนำ** สำหรับรอ EC2/ASG"
        },
        {
          "type": "code",
          "text": "Resources:\n  WebServer:\n    Type: AWS::EC2::Instance\n    CreationPolicy:\n      ResourceSignal:\n        Count: 1\n        Timeout: PT10M   # รอสูงสุด 10 นาที\n    Metadata:\n      AWS::CloudFormation::Init:\n        config:\n          packages:\n            yum:\n              httpd: []\n    Properties:\n      ImageId: ami-0abcdef1234567890\n      InstanceType: t2.micro\n      UserData:\n        Fn::Base64: !Sub |\n          #!/bin/bash\n          /opt/aws/bin/cfn-init -v --stack ${AWS::StackName} --resource WebServer --region ${AWS::Region}\n          /opt/aws/bin/cfn-signal -e $? --stack ${AWS::StackName} --resource WebServer --region ${AWS::Region}",
          "lang": "yaml"
        },
        {
          "type": "code",
          "lang": "ini",
          "text": "# /etc/cfn/cfn-hup.conf\n[main]\nstack=arn:aws:cloudformation:us-east-1:123456789012:stack/my-stack/abc123\nregion=us-east-1\ninterval=5          # poll ทุก 5 นาที (default 15)\n\n# /etc/cfn/hooks.d/cfn-auto-reloader.conf\n[cfn-auto-reloader-hook]\ntriggers=post.update\npath=Resources.WebServer.Metadata.AWS::CloudFormation::Init\naction=/opt/aws/bin/cfn-init -v --stack my-stack --resource WebServer --region us-east-1\nrunas=root"
        },
        {
          "type": "heading",
          "text": "สรุป 4 cfn helper scripts"
        },
        {
          "type": "comparison",
          "headers": [
            "Script",
            "หน้าที่",
            "ใช้เมื่อ"
          ],
          "rows": [
            [
              "cfn-init",
              "อ่าน `AWS::CloudFormation::Init` แล้วติดตั้ง packages, files, services, commands",
              "ตั้งค่า instance ตอนบูต (เรียกจาก UserData)"
            ],
            [
              "cfn-signal",
              "ส่งสัญญาณ success/fail กลับ CloudFormation",
              "ใช้คู่ CreationPolicy / WaitCondition ให้ stack รอจน app พร้อม"
            ],
            [
              "cfn-get-metadata",
              "ดึง metadata ของ resource (ทั้งหมดหรือเฉพาะ key) แสดงออก stdout",
              "ต้องการอ่าน metadata ไปใช้ใน script เอง"
            ],
            [
              "cfn-hup",
              "daemon ตรวจการเปลี่ยนแปลง metadata ทุก `interval` (default 15 นาที) แล้วรัน hooks",
              "อยากให้ update stack แล้ว config บน instance ที่รันอยู่ถูก apply อัตโนมัติ"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำ flow: **cfn-init** (ติดตั้ง config) -> **cfn-signal** (รายงานผล) -> **CreationPolicy** (รอ signal ก่อนถือว่าสำเร็จ) — ข้อมูลที่ cfn-signal ส่งได้สูงสุด 4,096 bytes",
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
      "q": "Developer แก้ Security Group rule ผ่าน Console โดยตรง (นอก CloudFormation) ต้องการตรวจว่า resource ใน stack เบี่ยงเบนจาก template หรือไม่ ควรใช้ feature ใด?",
      "options": [
        "Change Sets",
        "Stack Policy",
        "Drift Detection",
        "Rollback"
      ],
      "answerIndex": 2,
      "explanation": "Drift Detection ตรวจหาความแตกต่างระหว่าง config จริงกับที่กำหนดใน template เมื่อมีการแก้ไขนอก CloudFormation ส่วน Change Sets ใช้ preview การ update ที่จะทำผ่าน CloudFormation"
    },
    {
      "q": "EC2 instance ต้องรัน user data script ติดตั้งแอป และต้องการให้ CloudFormation 'รอ' จนแอปพร้อมจริงก่อนถือว่า stack สำเร็จ ควรใช้คู่ใด?",
      "options": [
        "DependsOn + Fn::Ref",
        "Mappings + Fn::FindInMap",
        "Custom Resource + SNS",
        "cfn-signal + CreationPolicy"
      ],
      "answerIndex": 3,
      "explanation": "cfn-signal ส่งสัญญาณกลับ และ CreationPolicy ทำให้ CloudFormation รอจนได้ signal ครบตาม Count ภายใน Timeout จึงถือว่า resource สร้างสำเร็จ ถ้าไม่ครบจะ fail และ rollback"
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
      "q": "Change Set ใน CloudFormation ให้ข้อมูลอะไรก่อนทำการ update จริง?",
      "options": [
        "รับประกันว่า update จะสำเร็จ 100%",
        "Preview ว่า resource ใดจะถูกแก้ไข/สร้างใหม่ (replace)",
        "ตรวจ drift ของ resource",
        "Export ค่าไปยัง stack อื่น"
      ],
      "answerIndex": 1,
      "explanation": "Change Set ให้ดูล่วงหน้าว่าการ update จะกระทบ resource อย่างไร โดยเฉพาะตัวที่จะถูก replace แต่ไม่รับประกันว่า update จะสำเร็จ การอ้างว่ามันการันตีความสำเร็จเป็นตัวลวงที่ผิด"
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
      "q": "ต้องการ reuse component (เช่น standard load balancer config) ที่ใช้ซ้ำในหลาย stack โดยให้ stack หลักเป็นเจ้าของและเรียกใช้ผ่าน TemplateURL ใน S3 ควรใช้อะไร?",
      "options": [
        "Nested Stacks (AWS::CloudFormation::Stack)",
        "StackSets",
        "Cross-Stack Export",
        "Change Sets"
      ],
      "answerIndex": 0,
      "explanation": "Nested Stacks ใช้ resource type AWS::CloudFormation::Stack ชี้ TemplateURL ไปยัง template ใน S3 เหมาะกับ reuse component ที่เป็นของ parent stack ต่างจาก cross-stack ที่ stack มีเจ้าของแยกและแชร์ค่ากัน"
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
      "q": "cfn-init อ่าน configuration จากที่ใดใน template?",
      "options": [
        "Parameters section",
        "Outputs section",
        "Mappings section",
        "Metadata key AWS::CloudFormation::Init ของ resource"
      ],
      "answerIndex": 3,
      "explanation": "cfn-init อ่าน config จาก Metadata ของ resource ภายใต้ key AWS::CloudFormation::Init ซึ่งกำหนด packages, files, services ที่จะติดตั้ง/ตั้งค่าบน EC2 หลังบูต"
    },
    {
      "q": "ทีมแก้ไข AWS::CloudFormation::Init ใน template เพื่อเปลี่ยนไฟล์ config ของ Apache แล้วทำ stack update แต่ EC2 instance ที่รันอยู่ไม่ได้รับ config ใหม่ ทีมต้องการให้ config ใหม่ถูก apply อัตโนมัติโดยไม่ต้อง replace instance ควรทำอย่างไร",
      "options": [
        "เพิ่มคำสั่งใน UserData เพราะ UserData รันใหม่ทุกครั้งที่ update stack",
        "เพิ่ม CreationPolicy ให้ resource เพื่อให้ CloudFormation รอ signal",
        "ติดตั้งและรัน cfn-hup daemon พร้อม hook ที่เรียก cfn-init เมื่อ metadata ของ resource เปลี่ยน",
        "ใช้ cfn-get-metadata ใน UserData เพื่อดึง metadata ครั้งเดียวตอนบูต"
      ],
      "answerIndex": 2,
      "explanation": "**cfn-hup** เป็น daemon ที่ poll metadata (default ทุก 15 นาที ปรับด้วย `interval`) เมื่อ `AWS::CloudFormation::Init` เปลี่ยนจะรัน hook ใน `/etc/cfn/hooks.d/` ซึ่งปกติเรียก cfn-init ซ้ำ จึง apply config ใหม่บน instance เดิมได้ UserData รันแค่ตอน first boot ไม่รันใหม่ตอน update; CreationPolicy ใช้รอ signal ตอนสร้าง ไม่ได้ apply config; cfn-get-metadata แค่อ่าน metadata ครั้งเดียวไม่ได้เฝ้าดูการเปลี่ยนแปลง"
    },
    {
      "q": "หลังตั้งค่า cfn-hup แล้ว นักพัฒนาพบว่าการเปลี่ยน metadata ใช้เวลานานถึงราว 15 นาทีกว่าจะถูก apply บน instance ต้องการลดเวลาให้เหลือประมาณ 2 นาที ควรแก้ที่ใด",
      "options": [
        "ตั้ง Timeout: PT2M ใน CreationPolicy",
        "เพิ่ม DependsOn ให้ EC2 instance",
        "เรียก cfn-signal ทุก 2 นาทีผ่าน cron",
        "ตั้งค่า interval=2 ในไฟล์ /etc/cfn/cfn-hup.conf"
      ],
      "answerIndex": 3,
      "explanation": "cfn-hup ตรวจ metadata ตามค่า **`interval`** (หน่วยนาที, default **15**) ใน section `[main]` ของ **`/etc/cfn/cfn-hup.conf`** การตั้ง `interval=2` จึงลดเวลาตรวจจับ Timeout ของ CreationPolicy คือเวลารอ signal ตอนสร้าง resource; DependsOn กำหนดลำดับการสร้าง resource; cfn-signal ใช้รายงานสถานะ ไม่ได้ทำให้ config ถูก apply"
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
      "q": "ต้องการให้ทีมได้รับอีเมลทุกครั้งที่ event ของ CloudFormation stack เกิดขึ้น ควรใช้อะไร?",
      "options": [
        "Drift detection",
        "Change set",
        "Stack policy",
        "Stack Notifications ไปยัง SNS topic"
      ],
      "answerIndex": 3,
      "explanation": "**Stack Notifications** ส่ง stack events ไปยัง **SNS topic** (ต่ออีเมล/Lambda ได้) ถ้าต้องกรองบาง event ให้ใช้ Lambda subscribe topic"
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
    },
    {
      "q": "คำสั่ง aws cloudformation deploy ทำงานอย่างไร",
      "options": [
        "สร้าง change set แล้ว execute ให้ (ใช้ได้ทั้ง create และ update stack)",
        "อัปโหลด template ไป S3 เท่านั้น ไม่สร้าง stack",
        "ลบ stack เดิมแล้วสร้างใหม่ทุกครั้ง",
        "ทำ drift detection แล้วแก้ resource ให้ตรง template"
      ],
      "answerIndex": 0,
      "explanation": "deploy เป็นคำสั่งระดับสูงที่สร้าง change set และ execute (ใส่ --no-execute-changeset เพื่อดูก่อน) ถ้าชื่อ stack ไม่มีอยู่จะสร้างใหม่ ถ้ามีอยู่จะ update"
    }
  ]
};

export default topic;
