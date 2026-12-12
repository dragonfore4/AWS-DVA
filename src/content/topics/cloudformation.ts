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
  "examQuestions": [
    {
      "q": "ทีม DevOps มี CloudFormation template ขนาด 180 KB ที่ประกาศ resource ราว 300 ตัว เมื่อรัน `aws cloudformation create-stack --template-body file://template.yaml` กลับได้ error เรื่องขนาด template ทีมต้องการ deploy template นี้ได้ **โดยไม่ต้องแตก stack** ควรทำอย่างไร?",
      "options": [
        "แปลง template จาก YAML เป็น JSON เพื่อให้ไฟล์มีขนาดเล็กลงพอส่งตรง",
        "อัปโหลด template ไป S3 แล้วใช้ `--template-url` ซึ่งรองรับได้ถึง 1 MB",
        "แตก resource ออกเป็น nested stacks หลายตัวเพื่อลดขนาดแต่ละ template",
        "ใส่ `--capabilities CAPABILITY_AUTO_EXPAND` เพื่อให้ขยายขนาดที่รับได้"
      ],
      "answerIndex": 1,
      "explanation": "การส่ง template ตรง (`--template-body`) รับได้สูงสุด **51,200 bytes** ส่วน template บน **S3** (`--template-url`) รับได้ถึง **1 MB** และ 300 resource ยังไม่เกิน 500 ต่อ template · JSON มักใหญ่กว่า YAML ไม่ช่วยลดขนาด · nested stacks ใช้ได้แต่ขัดกับเงื่อนไขไม่แตก stack · CAPABILITY_AUTO_EXPAND ใช้ยอมรับ macro/nested application ไม่เกี่ยวกับขนาดไฟล์"
    },
    {
      "q": "นักพัฒนาต้องการเปลี่ยน `AvailabilityZone` ของ EC2 instance ใน stack production แต่กังวลว่าการ update จะสร้าง instance ใหม่และทำให้ physical ID เปลี่ยน ทีมต้องการ **ตรวจผลกระทบล่วงหน้าก่อนลงมือจริง** ควรทำอย่างไร?",
      "options": [
        "ตั้ง stack policy ที่ Deny `Update:Replace` แล้วสั่ง update stack ทันที",
        "เปิด termination protection บน stack ก่อนแล้วจึงสั่ง update ตามปกติ",
        "สร้าง Change Set แล้วดูว่า resource นั้นจะเป็น Replacement หรือไม่",
        "ตั้ง DeletionPolicy: Retain บน instance แล้วสั่ง update-stack โดยตรง"
      ],
      "answerIndex": 2,
      "explanation": "**Change Set** แสดงล่วงหน้าว่าแต่ละ resource จะถูกแก้แบบ No Interruption / Some Interruption / **Replacement** (การเปลี่ยน AZ ของ EC2 เป็น Replacement) โดยยังไม่ execute · stack policy กันการ replace ได้แต่ไม่ได้ preview ผลกระทบ · termination protection กันแค่การลบ stack · DeletionPolicy ไม่ได้บอกล่วงหน้าว่าจะเกิด replacement"
    },
    {
      "q": "ทีมใช้ CI pipeline รัน `aws cloudformation deploy` ทุกครั้งที่ merge โค้ด บางครั้ง commit ไม่ได้เปลี่ยน template เลย ทีมต้องการให้ pipeline **fail ทันทีเมื่อไม่มีการเปลี่ยนแปลง** เพื่อแจ้งเตือนว่า build ไม่ได้ผลิต template ใหม่ ควรทำอย่างไร?",
      "options": [
        "เพิ่ม option `--no-execute-changeset` ให้คำสั่ง `aws cloudformation deploy`",
        "เปลี่ยนไปใช้ `update-stack` ซึ่ง error เสมอเมื่อมีการเปลี่ยนแปลงใน template",
        "ตั้ง rollback trigger ด้วย CloudWatch alarm ที่ดูจำนวน resource ที่เปลี่ยน",
        "เพิ่ม `--fail-on-empty-changeset` ให้คำสั่ง `aws cloudformation deploy`"
      ],
      "answerIndex": 3,
      "explanation": "`aws cloudformation deploy` โดย default **จบแบบไม่ error** เมื่อ change set ว่าง ต้องใส่ **`--fail-on-empty-changeset`** จึงจะ fail · `--no-execute-changeset` แค่สร้าง change set ไว้ preview ไม่ได้ทำให้ fail · `update-stack` error เมื่อ **ไม่มี** การเปลี่ยนแปลง ไม่ใช่เมื่อมี และทำให้ต้องแยก logic create/update เอง · rollback trigger ดู alarm ระหว่าง deploy ไม่ได้ตรวจ change set ว่าง"
    },
    {
      "q": "ทีมมี template เดียวที่ใช้ deploy EC2 ใน 4 Region โดย AMI ID ต่างกันในแต่ละ Region และรู้ค่าครบทุก Region อยู่แล้ว ทีมต้องการให้ template เลือก AMI ถูกต้องเอง **โดยผู้ deploy ไม่ต้องกรอกค่าใด ๆ** ควรออกแบบอย่างไร?",
      "options": [
        "ใช้ Mappings แบบ Region -> AMI และเรียก `!FindInMap` ร่วมกับ `AWS::Region`",
        "ประกาศ Parameter ชื่อ ImageId ให้ผู้ deploy ระบุ AMI ของ Region ตอน deploy",
        "ใช้ Conditions แยกตาม Region แล้วสร้าง EC2 resource แยก 4 ตัวในไฟล์เดียว",
        "ใช้ Outputs + Export AMI ID จาก stack ในแต่ละ Region แล้ว ImportValue เข้ามา"
      ],
      "answerIndex": 0,
      "explanation": "ค่าที่ **รู้ล่วงหน้าครบ** และเป็น lookup table ให้ใช้ **Mappings** แล้วอ่านด้วย `Fn::FindInMap` โดยใช้ pseudo parameter `AWS::Region` เป็น key · Parameter บังคับให้ผู้ deploy ใส่ค่าเอง ขัดเงื่อนไข · Conditions สร้าง resource ซ้ำซ้อนและดูแลยาก ไม่ใช่การ lookup · Export/ImportValue ต้องมี stack อื่นอยู่ก่อนและเกินความจำเป็น"
    },
    {
      "q": "Template ของทีมมี Parameter `DBPassword` สำหรับสร้าง RDS ทีม security พบว่าค่า password ปรากฏเป็น plaintext ในหน้า Parameters ของ stack บน Console ทีมต้องการ **ซ่อนค่านี้จากการแสดงผล** โดยแก้ template ให้น้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "ตั้ง `AllowedPattern` ให้ Parameter `DBPassword` เพื่อบังคับรูปแบบรหัส",
        "ตั้ง property `NoEcho: true` ให้ Parameter `DBPassword` ใน template",
        "เปลี่ยน Type ของ Parameter เป็น `AWS::EC2::KeyPair::KeyName` แทน String",
        "ย้ายค่า password ไปไว้ใน Mappings ของ template แทนการใช้ Parameter"
      ],
      "answerIndex": 1,
      "explanation": "**NoEcho** ทำให้ค่า parameter ถูกซ่อน (แสดงเป็นเครื่องหมายดอกจัน) ใน Console/describe เหมาะกับ password · AllowedPattern แค่ validate รูปแบบ ไม่ได้ซ่อนค่า · KeyPair type ใช้กับชื่อ key pair ของ EC2 ไม่ใช่ password · Mappings เป็นค่า hard-code ใน template ทำให้ password อยู่ในไฟล์ซึ่งแย่กว่าเดิม"
    },
    {
      "q": "บริษัทแยก stack เป็น network stack (สร้าง VPC และ subnet) กับ app stack หลายตัวที่ต้องใช้ VPC ID เดียวกัน ทั้งหมดอยู่ใน account และ Region เดียวกันแต่มี lifecycle แยกกัน ทีมต้องการ **แชร์ VPC ID โดยไม่ hard-code** ควรใช้วิธีใด?",
      "options": [
        "ทำ network stack เป็น nested stack ภายในทุก app stack เพื่อดึง VPC ID ออกมา",
        "ใช้ StackSets deploy network stack และ app stack พร้อมกันเพื่อแชร์ค่าระหว่างกัน",
        "Export VPC ID ใน Outputs ของ network stack แล้ว app stack ใช้ `!ImportValue`",
        "ใช้ `!GetAtt NetworkStack.VpcId` ใน app stack เพื่ออ้างถึง resource ข้าม stack"
      ],
      "answerIndex": 2,
      "explanation": "**Outputs + Export** แล้ว stack ปลายทางใช้ **Fn::ImportValue** คือ cross-stack reference สำหรับ stack ที่ lifecycle แยกกัน ภายใน account+Region เดียวกัน · nested stack จะสร้าง VPC ซ้ำในทุก app stack · StackSets ใช้ deploy ไปหลาย account/Region ไม่ใช่แชร์ค่า · GetAtt ใช้ได้กับ resource ใน template เดียวกันเท่านั้น"
    },
    {
      "q": "ทีมพยายาม update network stack เพื่อเปลี่ยนค่า output `SubnetId` ที่ถูก Export ไว้ แต่ update ล้มเหลวทุกครั้ง ตรวจพบว่ามี app stack อีก 3 ตัวใช้ `!ImportValue` ค่านั้นอยู่ ทีมต้องการ update ให้สำเร็จ **โดยไม่ลบ network stack** ควรทำอย่างไร?",
      "options": [
        "เปิด `--disable-rollback` ตอน update network stack เพื่อบังคับให้ค่าเปลี่ยน",
        "ใส่ `--capabilities CAPABILITY_NAMED_IAM` ตอน update เพื่อยืนยันการเปลี่ยนค่า",
        "ตั้ง stack policy ที่ Allow `Update:*` บน network stack แล้ว update ซ้ำอีกครั้ง",
        "แก้ app stack ทั้ง 3 ให้เลิกอ้างอิง export นั้นก่อน แล้วจึง update network stack"
      ],
      "answerIndex": 3,
      "explanation": "CloudFormation **ไม่ยอมให้แก้หรือลบค่า Export ที่มี stack อื่น ImportValue อยู่** ต้องไปแก้ stack ฝั่ง import ให้เลิกใช้ก่อน · ปิด rollback แค่เก็บ resource ไว้ debug ไม่ได้ข้ามข้อจำกัดนี้ · CAPABILITY_NAMED_IAM ใช้กับ IAM resource ที่ตั้งชื่อเอง · stack policy คุม update action บน resource ไม่ได้ปลดล็อก export ที่ถูก import"
    },
    {
      "q": "ทีมต้องการ template เดียวสำหรับทั้ง dev และ prod โดยรับ Parameter `EnvType` ใน prod ต้องสร้าง RDS read replica เพิ่ม ส่วน dev ไม่ต้องสร้าง ทีมต้องการ **ดูแล template ไฟล์เดียว** ควรออกแบบอย่างไร?",
      "options": [
        "ประกาศ Condition `IsProd` ด้วย `!Equals` แล้วผูก `Condition:` ที่ replica",
        "แยกเป็น template dev และ template prod แล้วเลือกไฟล์ตาม environment ตอน deploy",
        "ใช้ `!If` ที่ property ของ replica เพื่อเลือกค่า instance class ตาม environment",
        "ใช้ Mappings แบบ EnvType -> CreateReplica แล้วอ่านค่าด้วย `!FindInMap` ใน resource"
      ],
      "answerIndex": 0,
      "explanation": "การ **สร้างหรือไม่สร้าง resource** ตามเงื่อนไขทำด้วย **Conditions** (ประเมินจาก Parameter ด้วย Fn::Equals) แล้วผูก key `Condition:` ที่ resource · การแยกสอง template ขัดกับเงื่อนไขไฟล์เดียว · `Fn::If` เลือก **ค่า property** แต่ resource ยังถูกสร้างอยู่ · Mappings เก็บค่าคงที่ ไม่สามารถควบคุมการสร้าง resource ได้โดยตรง"
    },
    {
      "q": "Template สร้าง EC2 instance และ Route 53 record ที่ต้องชี้ไปยัง **public DNS name** ของ instance นั้น นักพัฒนาเขียน `!Ref MyInstance` ใน record แต่ได้ค่าเป็น instance ID แทน ควรแก้อย่างไรให้ได้ค่าที่ต้องการ?",
      "options": [
        "เปลี่ยนเป็น `!Sub \"${MyInstance}\"` เพื่อให้ได้ค่า DNS name ของ instance",
        "เปลี่ยนเป็น `!GetAtt MyInstance.PublicDnsName` เพื่อดึง attribute ของ instance",
        "เปลี่ยนเป็น `!ImportValue MyInstance` เพื่ออ่านค่า DNS ของ instance ที่สร้างไว้",
        "เปลี่ยนเป็น `!FindInMap [MyInstance, Public, DnsName]` เพื่อ lookup ชื่อ DNS"
      ],
      "answerIndex": 1,
      "explanation": "`!Ref` ของ EC2 คืน **physical ID (instance ID)** ค่าอื่นเช่น PublicDnsName, PrivateIp, AvailabilityZone ต้องใช้ **Fn::GetAtt** · `${MyInstance}` ใน !Sub ให้ผลเท่ากับ Ref คือ instance ID · ImportValue ใช้อ่านค่าที่ stack อื่น Export · FindInMap อ่านจาก Mappings ไม่ใช่ attribute ของ resource"
    },
    {
      "q": "Template สร้าง EC2 พร้อม UserData เป็น bash script หลายบรรทัดที่ต้องแทรกชื่อ stack และ Region ปัจจุบันลงไปในคำสั่ง แต่ deploy แล้ว script ไม่ทำงานเพราะเขียน UserData เป็น string ธรรมดา ข้อใดเขียน UserData ได้ **ถูกต้องและกระชับที่สุด**?",
      "options": [
        "`!Sub |` ตามด้วย script ที่อ้าง `${AWS::StackName}` โดยไม่ต้อง encode ใด ๆ",
        "`!Base64 !Base64` ซ้อนกันสองชั้นแล้วตามด้วย script ที่ต่อ string ด้วย `!Join`",
        "`Fn::Base64: !Sub |` ตามด้วย script ที่อ้าง `${AWS::StackName}` และ `${AWS::Region}`",
        "`Fn::Base64: >` ตามด้วย script ที่ต่อชื่อ stack และ Region ด้วยมือในแต่ละบรรทัด"
      ],
      "answerIndex": 2,
      "explanation": "UserData ต้อง wrap ด้วย **Fn::Base64** เสมอ ใช้ **!Sub** แทนค่า pseudo parameter และ `|` เพื่อเก็บการขึ้นบรรทัดใหม่ของ script · ไม่ encode Base64 ทำให้ UserData ไม่ถูกต้อง · ห้ามซ้อน short form ของฟังก์ชันเดียวกัน และ encode สองครั้งก็ผิด · `>` พับบรรทัดเป็น space เดียว ทำให้ bash script หลายบรรทัดพัง"
    },
    {
      "q": "Template สร้าง RDS instance ที่ใช้ property `DBSnapshotIdentifier` เฉพาะใน prod ส่วน dev ต้องสร้าง database ใหม่โดย **ไม่มี property นี้อยู่เลย** ทีมต้องการทำใน resource เดียวโดยไม่ duplicate resource ควรเขียนค่า property อย่างไร?",
      "options": [
        "`!If [IsProd, !Ref SnapshotId, \"\"]` เพื่อส่งค่าว่างใน dev แทน snapshot ID",
        "สร้าง RDS สองตัวที่มี `Condition: IsProd` และ `Condition: IsDev` แยกกัน",
        "`!If [IsProd, !Ref SnapshotId, !Ref \"AWS::StackName\"]` เพื่อใช้ชื่อแทนใน dev",
        "`!If [IsProd, !Ref SnapshotId, !Ref \"AWS::NoValue\"]` ที่ property นั้น"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อ Fn::If คืน **AWS::NoValue** จะเท่ากับ **ไม่กำหนด property นั้นเลย** เหมาะกับการใส่ property เฉพาะตอนเงื่อนไขเป็นจริงใน resource เดียว · ค่าว่าง \"\" ยังถือว่ากำหนด property และอาจ error · สร้างสองตัวคือ duplicate resource ขัดเงื่อนไข · ส่งชื่อ stack เป็น snapshot ID ทำให้ restore จาก snapshot ที่ไม่มีอยู่จริง"
    },
    {
      "q": "การสร้าง stack ใหม่ล้มเหลวที่ resource ลำดับท้าย ๆ และ CloudFormation rollback ลบ resource ทั้งหมดจนเป็น `ROLLBACK_COMPLETE` ทำให้ทีมเข้าไปตรวจ resource ที่สร้างสำเร็จไม่ได้ ครั้งหน้าทีมต้องการ **เก็บ resource ที่สร้างสำเร็จไว้ debug** ควรทำอย่างไร?",
      "options": [
        "สร้าง stack โดยเลือก preserve successfully provisioned resources",
        "ตั้ง DeletionPolicy: Snapshot บนทุก resource เพื่อให้เก็บข้อมูลไว้ตอน rollback",
        "เปิด termination protection บน stack เพื่อกันไม่ให้ rollback ลบ resource ออก",
        "ตั้ง rollback trigger ผูก CloudWatch alarm เพื่อหยุด rollback เมื่อเกิด error"
      ],
      "answerIndex": 0,
      "explanation": "การ **ปิด rollback / preserve successfully provisioned resources** ทำให้ stack ค้างที่ `CREATE_FAILED` พร้อม resource ที่สร้างสำเร็จไว้ให้ debug · Snapshot ใช้ได้เฉพาะ resource ที่รองรับ snapshot และไม่ได้เก็บ resource ไว้ใช้ · termination protection กันการลบ stack ไม่ได้กัน rollback · rollback trigger ทำให้เกิด rollback เมื่อ alarm เข้า ALARM ไม่ได้หยุด rollback"
    },
    {
      "q": "Stack update ล้มเหลวและ rollback ไม่สำเร็จ stack ค้างที่ `UPDATE_ROLLBACK_FAILED` เพราะมีคนลบ security group ที่ stack จัดการไว้ออกจาก Console โดยตรง ทีมต้องการให้ stack **กลับมาใช้งานและ update ได้อีก** โดยไม่ลบ stack ควรทำอย่างไร?",
      "options": [
        "สั่ง `update-stack` ซ้ำด้วย template เดิมเพื่อให้ CloudFormation สร้าง SG ใหม่",
        "แก้สาเหตุหรือข้าม resource ที่ติด แล้วสั่ง `continue-update-rollback`",
        "สั่ง `cancel-update-stack` เพื่อยกเลิก update ที่ค้างอยู่และคืนสถานะเดิม",
        "สร้าง Change Set ใหม่แล้ว execute เพื่อแทนที่ security group ที่หายไป"
      ],
      "answerIndex": 1,
      "explanation": "สถานะ **UPDATE_ROLLBACK_FAILED** ทำให้ stack update ไม่ได้ ต้องแก้สาเหตุแล้วสั่ง **continue-update-rollback** (ข้าม resource ที่ติดได้ด้วย `--resources-to-skip`) · update-stack และ change set ใช้ไม่ได้ขณะ stack อยู่ในสถานะนี้ · cancel-update-stack ใช้ยกเลิก update ที่กำลังทำ (UPDATE_IN_PROGRESS) ไม่ใช่ rollback ที่ล้มเหลว"
    },
    {
      "q": "ทีม deploy เวอร์ชันใหม่ของแอปด้วย CloudFormation update ทีมต้องการให้ CloudFormation **rollback อัตโนมัติถ้า error rate ของแอปพุ่งสูงในช่วงที่ update กำลังทำงาน** โดยไม่ต้องเขียน automation เพิ่มเอง ควรใช้ฟีเจอร์ใด?",
      "options": [
        "ตั้ง stack policy ที่ Deny `Update:*` เมื่อ error rate สูงเกิน threshold ที่กำหนด",
        "ใช้ Custom Resource เรียก Lambda ตรวจ error rate แล้วส่ง FAILED ทุกครั้งที่สูง",
        "ตั้ง rollback trigger ให้ดู CloudWatch alarm ของ error rate ระหว่าง update",
        "ตั้ง EventBridge rule จับ alarm แล้วเรียก Lambda สั่ง `cancel-update-stack` เอง"
      ],
      "answerIndex": 2,
      "explanation": "**Rollback triggers** ให้ CloudFormation **เฝ้าดู CloudWatch alarm** ระหว่าง create/update ถ้า alarm เข้า `ALARM` จะ rollback ให้อัตโนมัติ · stack policy คุม action บน resource แบบคงที่ ไม่ได้อ่าน metric · Custom Resource ต้องเขียน Lambda เองและทำงานแค่ตอนที่ resource ถูกประมวลผล · EventBridge + Lambda คือการเขียน automation เองซึ่งขัดเงื่อนไข"
    },
    {
      "q": "บริษัทต้องการให้ developer สร้างและ update stack ที่มี EC2, RDS และ S3 ได้ แต่ **ไม่ต้องการให้ developer มีสิทธิ์สร้าง resource เหล่านั้นเองโดยตรง** ตามหลัก least privilege ควรตั้งค่าอย่างไร?",
      "options": [
        "ให้ developer ใส่ `--capabilities CAPABILITY_IAM` ทุกครั้งที่สร้างหรือ update stack",
        "แนบ policy สร้าง EC2/RDS/S3 ให้ developer โดยตรงแล้วจำกัดด้วย stack policy",
        "ตั้ง stack policy ที่อนุญาตให้ developer ทำ `Update:*` ได้เฉพาะ resource ที่กำหนด",
        "ใช้ CloudFormation service role และให้ developer มีแค่ `iam:PassRole`"
      ],
      "answerIndex": 3,
      "explanation": "**Service role** (trust `cloudformation.amazonaws.com`) ทำให้ CloudFormation ใช้สิทธิ์ของ role แทนผู้สั่ง ผู้ใช้ต้องการแค่สิทธิ์ CloudFormation + **iam:PassRole** · CAPABILITY_IAM เป็นแค่การยอมรับว่า template สร้าง IAM resource ไม่ได้ให้สิทธิ์ · การแนบสิทธิ์ให้ developer ตรง ๆ ขัด least privilege · stack policy คุม update action ไม่ใช่การคุมสิทธิ์ IAM"
    },
    {
      "q": "Pipeline deploy template ที่สร้าง IAM role ชื่อกำหนดเอง `RoleName: app-prod-role` แต่ `create-stack` ล้มเหลวด้วย `InsufficientCapabilitiesException` แม้จะใส่ `--capabilities CAPABILITY_IAM` แล้ว ควรแก้คำสั่งอย่างไรให้ deploy ผ่าน?",
      "options": [
        "เปลี่ยนเป็น `--capabilities CAPABILITY_NAMED_IAM` เพราะ role มีชื่อกำหนดเอง",
        "เพิ่ม `--capabilities CAPABILITY_AUTO_EXPAND` ร่วมกับ CAPABILITY_IAM ที่มีอยู่",
        "ระบุ `--role-arn` เป็น service role ที่มีสิทธิ์ `iam:CreateRole` ให้ stack",
        "ให้ผู้รัน pipeline มีสิทธิ์ `iam:PassRole` บน role `app-prod-role` ก่อน deploy"
      ],
      "answerIndex": 0,
      "explanation": "IAM resource ที่มี **ชื่อกำหนดเอง** ต้อง acknowledge ด้วย **CAPABILITY_NAMED_IAM** (CAPABILITY_IAM ใช้กับ IAM resource ที่ไม่ได้ตั้งชื่อเอง) · CAPABILITY_AUTO_EXPAND ใช้กับ macro/SAM · service role แก้ปัญหาสิทธิ์ ไม่ใช่การ acknowledge capability · PassRole เกี่ยวกับการส่ง role ให้บริการ ไม่ได้แก้ InsufficientCapabilitiesException"
    },
    {
      "q": "Stack ของทีมมี RDS DBInstance และ S3 bucket ที่เก็บข้อมูลสำคัญ ทีมกำลังจะลบ stack ทั้งก้อนเพื่อย้ายไปใช้ stack ใหม่ ต้องการให้ **bucket และ database ยังคงอยู่หลังลบ stack** เพื่อนำไปใช้ต่อ ควรตั้งค่าอะไร?",
      "options": [
        "เปิด termination protection บน stack แล้วลบ stack ตามขั้นตอนปกติ",
        "ตั้ง `DeletionPolicy: Retain` บน RDS instance และ S3 bucket ก่อนลบ stack",
        "ตั้ง stack policy ที่ Deny `Update:Delete` บน RDS instance และ S3 bucket",
        "ตั้ง `DeletionPolicy: Snapshot` บนทั้ง RDS instance และ S3 bucket ก่อนลบ"
      ],
      "answerIndex": 1,
      "explanation": "**DeletionPolicy: Retain** เก็บ resource ไว้ไม่ลบแม้ลบ stack · termination protection ทำให้ **ลบ stack ไม่ได้เลย** ไม่ใช่เก็บ resource · stack policy มีผลเฉพาะตอน update ไม่ใช่ตอนลบ stack · Snapshot ใช้ได้เฉพาะ resource ที่ทำ snapshot ได้ (RDS ได้ แต่ S3 bucket ไม่รองรับ) และ RDS จะถูกลบเหลือแค่ snapshot"
    },
    {
      "q": "ทีมเปลี่ยน property ของ RDS DBInstance ที่ทำให้เกิด **Replacement** ระหว่าง stack update และกังวลว่า instance เดิมจะถูกลบทิ้งพร้อมข้อมูลหลัง instance ใหม่สร้างเสร็จ ทั้งที่ตั้ง `DeletionPolicy: Retain` ไว้แล้ว ควรตั้งค่าเพิ่มเติมอะไร?",
      "options": [
        "ตั้ง `DependsOn` ให้ instance ใหม่รอ instance เดิมสร้าง snapshot ให้เสร็จก่อน",
        "เปิด termination protection บน stack เพื่อกัน instance เดิมไม่ให้ถูกลบออก",
        "ตั้ง `UpdateReplacePolicy: Retain` (หรือ Snapshot) บน DBInstance นั้นเพิ่ม",
        "ไม่ต้องตั้งเพิ่ม เพราะ DeletionPolicy: Retain มีผลกับการ replace ด้วยอยู่แล้ว"
      ],
      "answerIndex": 2,
      "explanation": "**DeletionPolicy** มีผลตอนลบ resource ออกจาก stack/ลบ stack ส่วนตอน **replace ระหว่าง update** ต้องใช้ **UpdateReplacePolicy** จึงควรตั้งคู่กัน · DependsOn บังคับลำดับการสร้างเท่านั้น · termination protection กันการลบทั้ง stack ไม่ได้กันการ replace · DeletionPolicy ไม่ครอบคลุมการ replace"
    },
    {
      "q": "Template มี Lambda function และ S3 bucket policy ที่ไม่ได้อ้างอิงกันด้วย `!Ref` หรือ `!GetAtt` แต่ function ต้องถูกสร้างหลังจาก bucket policy เสร็จแล้วเท่านั้น มิฉะนั้น initial invocation จะล้มเหลว ควรทำอย่างไร **โดยไม่แยก stack**?",
      "options": [
        "ย้าย bucket policy ไปไว้ด้านบนของ Resources section เพื่อให้สร้างก่อน",
        "ใส่ `Condition` ที่ Lambda function ให้รอจนกว่า bucket policy จะสร้างเสร็จ",
        "Export bucket policy ใน Outputs แล้วให้ function อ้างด้วย `!ImportValue`",
        "ใส่ attribute `DependsOn` ที่ Lambda function ให้ชี้ไปยัง bucket policy"
      ],
      "answerIndex": 3,
      "explanation": "**DependsOn** บังคับลำดับการสร้างเมื่อ CloudFormation เดา dependency เองไม่ได้ (ไม่มี Ref/GetAtt เชื่อมกัน) · CloudFormation เป็น declarative ลำดับในไฟล์ไม่ได้กำหนดลำดับการสร้าง · Condition ควบคุมว่าจะสร้างหรือไม่ ไม่ได้ควบคุมลำดับ · ImportValue ใช้ข้าม stack และอ้างค่าที่ Export ใน stack เดียวกันไม่ได้"
    },
    {
      "q": "Stack production มี DynamoDB table สำคัญ ทีมกังวลว่า developer จะเผลอแก้ template จนทำให้ table ถูก replace ระหว่าง update แต่ยังต้องการให้ update resource อื่นใน stack ได้ตามปกติ ข้อใดป้องกันได้ **ตรงจุดที่สุด**?",
      "options": [
        "ตั้ง stack policy ที่ Allow `Update:*` ทั้งหมดและ Deny `Update:Replace` เฉพาะ table",
        "เปิด termination protection บน stack production เพื่อป้องกัน table ถูกแทนที่",
        "ตั้ง `DeletionPolicy: Retain` บน table เพื่อกันไม่ให้ table ถูก update หรือ replace",
        "ตั้ง stack policy ที่ Deny `Update:*` บน table โดยไม่ต้องมี statement Allow อื่น"
      ],
      "answerIndex": 0,
      "explanation": "**Stack policy** กำหนดว่า update action ใดทำได้กับ resource ใด เมื่อตั้งแล้วทุก resource ถูกป้องกันโดย default จึงต้อง **Allow ที่เหลือ** และ Deny `Update:Replace` เฉพาะ table · termination protection กันการลบ stack ทั้งก้อน · DeletionPolicy มีผลตอนลบ ไม่ได้กัน update · Deny อย่างเดียวโดยไม่มี Allow ทำให้ทุก resource update ไม่ได้"
    },
    {
      "q": "ทีมต้องการให้ CloudFormation **ล้าง object ทั้งหมดใน S3 bucket อัตโนมัติก่อนลบ stack** เพราะทุกครั้งที่ลบ stack ฝั่ง dev จะค้างที่ `DELETE_FAILED` จาก bucket ที่ยังมี object อยู่ ทีมต้องการแก้ใน template เดียวกัน ควรทำอย่างไร?",
      "options": [
        "ตั้ง `DeletionPolicy: Delete` บน bucket ให้ชัดเจนเพื่อบังคับให้ลบพร้อม object",
        "เพิ่ม Lambda-backed Custom Resource ที่ลบ object ใน bucket เมื่อได้รับ Delete request",
        "ตั้ง `DeletionPolicy: Snapshot` บน bucket เพื่อเก็บ object ไว้แล้วจึงลบ bucket",
        "ตั้ง `DependsOn` บน bucket ให้ลบหลัง resource อื่นทั้งหมดใน stack ลบเสร็จแล้ว"
      ],
      "answerIndex": 1,
      "explanation": "สิ่งที่ CloudFormation ไม่ทำให้เอง เช่น **empty S3 bucket ก่อนลบ** ต้องใช้ **Custom Resource (Lambda-backed)** ที่จัดการ RequestType = Delete · DeletionPolicy: Delete เป็น default อยู่แล้ว และ bucket ที่มี object ก็ยังลบไม่ได้ · Snapshot ไม่รองรับ S3 bucket · DependsOn เปลี่ยนแค่ลำดับ แต่ bucket ยังมี object อยู่"
    },
    {
      "q": "ทีมเขียน Lambda-backed Custom Resource แล้วพบว่าเมื่อสั่งลบ stack, stack ค้างที่ `DELETE_IN_PROGRESS` นานเกือบ 1 ชั่วโมงก่อนจะ fail ตรวจ log พบว่า function ทำงานจบแต่ไม่ได้ทำอะไรกับ request ประเภท Delete ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม timeout ของ Lambda เป็น 15 นาทีเพื่อให้มีเวลาประมวลผล Delete request ให้จบ",
        "ตั้ง `DeletionPolicy: Retain` บน Custom Resource เพื่อไม่ให้ CloudFormation รอ response",
        "ให้ function ส่ง response SUCCESS/FAILED ไปที่ `ResponseURL` ทุก RequestType รวมถึง Delete",
        "เปลี่ยน `ServiceToken` เป็น SNS topic ใน Region อื่นเพื่อให้รับ request ได้เร็วขึ้น"
      ],
      "answerIndex": 2,
      "explanation": "CloudFormation รอ response ที่ **pre-signed S3 ResponseURL** ถ้าไม่ส่ง SUCCESS/FAILED กลับจะค้างจนครบ timeout (default **1 ชั่วโมง**) จึงต้องจัดการ **Delete** ด้วย (เช่นใช้ cfn-response) · function จบไปแล้ว timeout ของ Lambda ไม่ใช่ปัญหา · Retain ไม่ได้แก้ต้นเหตุที่ไม่ส่ง response · ServiceToken ที่เป็น SNS ต้องอยู่ **Region เดียวกับ stack**"
    },
    {
      "q": "บริษัทมี 60 AWS accounts ใน AWS Organizations และต้องการ deploy IAM role สำหรับ audit ไปยังทุก account ใน 3 Region และให้ account ใหม่ที่เพิ่มเข้า Organization ได้ role นี้ **อัตโนมัติโดยไม่ต้องสร้าง IAM role สำหรับ StackSets เอง** ควรใช้วิธีใด?",
      "options": [
        "StackSets แบบ self-managed permissions พร้อม AdministrationRole และ ExecutionRole",
        "Nested stacks ใน account กลางที่ ImportValue role ARN ของทุก account เข้ามา",
        "สร้าง stack แยกในแต่ละ account ด้วย pipeline ที่วนลูป deploy ทุก Region",
        "StackSets แบบ service-managed permissions พร้อมเปิด automatic deployment"
      ],
      "answerIndex": 3,
      "explanation": "**StackSets** deploy ไปหลาย account/Region จากจุดเดียว และแบบ **service-managed** ใช้ AWS Organizations สร้าง role ให้อัตโนมัติและ **auto-deploy ไปบัญชีใหม่** ได้ · self-managed ต้องสร้าง AdministrationRole/ExecutionRole เองและไม่ auto-deploy ตาม Organization · nested stacks และ cross-stack ทำงานใน account/Region เดียว · pipeline วนลูปเพิ่มภาระและไม่ครอบคลุม account ใหม่อัตโนมัติ"
    },
    {
      "q": "Template ของทีมมี Parameter `LatestAmiId` ที่ต้องได้ AMI ID ล่าสุดของ Amazon Linux ทุกครั้งที่ deploy ปัจจุบันทีมต้องแก้ค่า default ด้วยมือทุกเดือน ทีมต้องการให้ได้ค่าล่าสุดเสมอ **โดยไม่ต้องเขียนโค้ดเพิ่ม** ควรทำอย่างไร?",
      "options": [
        "ใช้ SSM Parameter Type ให้ Parameter อ่าน AMI ID จาก Systems Manager Parameter Store",
        "ใช้ Lambda-backed Custom Resource เรียก `DescribeImages` เพื่อหา AMI ล่าสุดตอน deploy",
        "ใช้ Mappings แบบ Region -> AMI แล้วอัปเดตตารางทุกครั้งที่มี AMI ใหม่ออกมา",
        "ใช้ AWS-Specific Parameter Type `AWS::EC2::Image::Id` เพื่อให้เลือก AMI ล่าสุดเอง"
      ],
      "answerIndex": 0,
      "explanation": "**SSM Parameter Types** ให้ CloudFormation ดึงค่าจาก **Systems Manager Parameter Store** ตอน deploy เช่น AMI ID ล่าสุด โดยไม่ต้องเขียนโค้ด · Custom Resource ทำได้แต่ต้องเขียน Lambda เอง ขัดเงื่อนไข · Mappings เป็นค่า hard-code ต้องแก้ด้วยมือเหมือนเดิม · `AWS::EC2::Image::Id` แค่ validate ว่าเป็น AMI ID ที่มีอยู่ ผู้ deploy ยังต้องใส่ค่าเอง"
    },
    {
      "q": "ทีมรัน dev environment บน CloudFormation stack ที่มี EC2, RDS และ load balancer ซึ่งใช้งานเฉพาะเวลาทำการ ผู้จัดการต้องการ **ลดค่าใช้จ่ายช่วงกลางคืนให้มากที่สุด** โดยยังสร้าง environment แบบเดิมกลับมาได้ทุกเช้า วิธีใดตรงกับแนวทางของ CloudFormation ที่สุด?",
      "options": [
        "เปิด termination protection บน stack dev แล้วหยุด EC2 ด้วยมือทุกเย็น",
        "ลบ stack dev ตอนเย็นแล้วสร้าง stack ใหม่จาก template เดิมตอนเช้า",
        "ตั้ง DeletionPolicy: Retain ทุก resource แล้วลบ stack ทุกเย็นเพื่อประหยัด",
        "ใช้ StackSets deploy stack dev เข้าไปใน Region ที่ค่าบริการถูกกว่าตอนกลางคืน"
      ],
      "answerIndex": 1,
      "explanation": "แนวทางประหยัดของ CloudFormation คือ **ลบ stack ฝั่ง dev ตอนเย็นแล้วสร้างใหม่ตอนเช้า** เพราะ template ทำให้สร้างซ้ำได้ (reproducible) และการลบ stack ลบ resource ทั้งชุดไม่ตกค้าง · การหยุด EC2 ด้วยมือไม่หยุด RDS/load balancer และเป็นงาน manual · Retain ทำให้ resource ไม่ถูกลบจึงยังเสียเงิน · StackSets ใช้ deploy หลาย account/Region ไม่ใช่การลดค่าใช้จ่ายรายวัน"
    }
  ]
};

export default topic;
