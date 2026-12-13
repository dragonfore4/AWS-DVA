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
      "q": "ทีม DevOps ของบริษัทค้าปลีกดูแล CloudFormation template ไฟล์เดียวขนาดประมาณ 180 KB ที่ประกาศ resource ราว 300 ตัวของระบบ order ทั้งหมด ทีมรัน `aws cloudformation create-stack --template-body file://template.yaml` แล้วได้ error เรื่องขนาด template เกินกำหนด ทั้งที่จำนวน resource ยังไม่ถึงขีดจำกัดต่อ template และผู้บริหารต้องการให้ระบบนี้อยู่ใน stack เดียวเพื่อให้ rollback เป็นหน่วยเดียว ควรแก้อย่างไร **โดยไม่แตก stack**?",
      "options": [
        "ลบ comment และ whitespace ออกแล้วแปลงเป็น JSON แบบ minify เพื่อให้ไฟล์เล็กกว่า 51,200 bytes แล้วส่งด้วย `--template-body`",
        "อัปโหลด template ไปยัง S3 แล้วเรียก `create-stack` ด้วย `--template-url` ซึ่งรองรับขนาดได้ถึง 1 MB",
        "ใส่ `--capabilities CAPABILITY_AUTO_EXPAND` เพื่อให้ CloudFormation ขยายขีดจำกัดขนาด template ที่ส่งแบบ inline เป็น 1 MB",
        "สร้าง nested stacks เองแล้วใช้ `aws cloudformation package` อัปโหลดไฟล์ย่อยไป S3 แล้ว deploy stack แม่ตัวเดียว"
      ],
      "answerIndex": 1,
      "explanation": "ขีดจำกัดของ `--template-body` คือ **51,200 bytes** ส่วน template ที่อยู่ใน S3 และอ้างด้วย `--template-url` รับได้ถึง **1 MB** จึงแก้ได้โดยยังเป็น stack เดียว (300 resource ไม่เกิน 500 ต่อ template) · การ minify เป็น JSON ลดได้ไม่กี่เปอร์เซ็นต์ ไฟล์ 180 KB ยังเกิน 51,200 bytes มาก · CAPABILITY_AUTO_EXPAND ใช้ยอมรับ macro/nested application ไม่เกี่ยวกับขนาด · nested stacks คือการแตกเป็นหลาย stack (`package` แค่อัปโหลดไฟล์และแก้ reference) ซึ่งขัดเงื่อนไขโจทย์"
    },
    {
      "q": "ทีมดูแล stack production ที่ประกอบด้วย EC2 instance ซึ่งใช้งานจริงกับ ALB และเก็บข้อมูลบน instance store บางส่วน นักพัฒนาต้องการเปลี่ยนค่า property `AvailabilityZone` ของ EC2 instance ใน template แต่ไม่แน่ใจว่าการเปลี่ยนนี้จะแก้ในที่เดิมหรือสร้าง instance ใหม่แทนที่ ทีมต้องการรู้ผลกระทบต่อ resource ก่อนที่จะมีอะไรถูกเปลี่ยนจริงใน production ควรทำอย่างไร?",
      "options": [
        "รัน drift detection บน stack เพื่อดูว่า property ของ instance ต่างจาก template อย่างไรและจะถูกแก้ในที่เดิมหรือไม่",
        "เปิด `Validate template` ใน Console เพื่อให้ CloudFormation แจ้งว่า property ใดต้อง replacement เมื่อเปลี่ยนค่า",
        "สร้าง change set จาก template ใหม่แล้วดูคอลัมน์ Replacement ของ resource นั้นก่อน execute",
        "ตั้ง stack policy ที่ Deny `Update:Replace` ไว้ก่อนแล้วสั่ง update เพื่อให้ CloudFormation ปฏิเสธถ้าต้องสร้างใหม่"
      ],
      "answerIndex": 2,
      "explanation": "**Change set** แสดงล่วงหน้าว่าแต่ละ resource จะถูก Add/Modify/Remove และ **Replacement** (True/False/Conditional) โดยยังไม่เปลี่ยนอะไรจริงจนกว่าจะ execute · drift detection เทียบ resource จริงกับ template ปัจจุบัน ไม่ได้พยากรณ์ผลของ template ใหม่ · `validate-template` ตรวจ syntax/โครงสร้างเท่านั้น ไม่บอกผลกระทบต่อ stack ที่รันอยู่ · stack policy ทำให้ update ล้มเมื่อพยายาม replace แต่ไม่ได้ให้ข้อมูลล่วงหน้าและต้องลงมือ update จริงก่อนจึงรู้"
    },
    {
      "q": "ทีมใช้ pipeline ใน CI รัน `aws cloudformation deploy` ทุกครั้งที่ merge โค้ดเข้า main บาง commit ไม่ได้แก้ template เลย และ pipeline ผ่านเป็นสีเขียวโดยไม่มีอะไรเกิดขึ้น ทีมต้องการให้ job นั้น **fail ทันทีเมื่อไม่มีการเปลี่ยนแปลงใดๆ** เพื่อเป็นสัญญาณว่า build step ก่อนหน้าไม่ได้สร้าง template ใหม่ โดยแก้คำสั่งน้อยที่สุดและยังใช้ `deploy` ต่อไป ควรทำอย่างไร?",
      "options": [
        "เพิ่ม option `--no-fail-on-empty-changeset` และให้ขั้นตอนถัดไปตรวจผลลัพธ์จาก exit code เพื่อ fail job เมื่อ change set ว่าง",
        "เพิ่ม option `--no-execute-changeset` เพื่อให้ `deploy` สร้าง change set อย่างเดียวและคืน exit code ที่ไม่ใช่ศูนย์เมื่อ change set ว่าง",
        "เปลี่ยนไปใช้ `aws cloudformation update-stack` ที่ตรวจพบ template ไม่เปลี่ยนและตอบ error `No updates are to be performed`",
        "เพิ่ม option `--fail-on-empty-changeset` ให้คำสั่ง `aws cloudformation deploy`"
      ],
      "answerIndex": 3,
      "explanation": "`aws cloudformation deploy` โดย default **จบแบบสำเร็จ** เมื่อ change set ว่าง ต้องใส่ **`--fail-on-empty-changeset`** จึงจะคืน exit code ล้มเหลว · `--no-fail-on-empty-changeset` คือพฤติกรรม default เดิมและยังต้องเพิ่มขั้นตอนเอง · `--no-execute-changeset` เพียงสร้าง change set ไว้ preview ไม่ได้ทำให้ fail เมื่อว่าง · `update-stack` ให้ error เมื่อไม่มีการเปลี่ยนแปลงจริง แต่ต้องแยก logic create/update เองและไม่ใช่การปรับคำสั่ง `deploy` เดิมน้อยที่สุด"
    },
    {
      "q": "แอปของบริษัทถูก deploy ไปยัง 4 Region ด้วย template เดียว โดย EC2 ในแต่ละ Region ต้องใช้ AMI ID ที่ต่างกัน ทีมรู้ค่า AMI ครบทุก Region อยู่แล้วและค่าเหล่านั้นไม่เปลี่ยนบ่อย ทีม operation ต้องการให้ผู้ deploy รัน `create-stack` โดย **ไม่ต้องกรอกหรือเลือกค่าใดๆ เกี่ยวกับ AMI** แต่ template ต้องเลือกค่าที่ถูกต้องตาม Region ที่ stack ถูกสร้างเอง ควรออกแบบ template อย่างไร?",
      "options": [
        "ประกาศ Mappings แบบ Region ไป AMI ID และอ่านค่าด้วย `!FindInMap` ร่วมกับ pseudo parameter `AWS::Region`",
        "ประกาศ Parameter ชื่อ `ImageId` พร้อม `AllowedValues` เป็น AMI ID ของทั้ง 4 Region แล้วกำหนด Default ตาม Region ที่ใช้บ่อยที่สุด",
        "ประกาศ Conditions ชื่อ `IsRegionA` ถึง `IsRegionD` โดยเทียบ `AWS::Region` แล้วสร้าง EC2 สี่ resource ที่ผูก Condition ตามแต่ละ Region",
        "ใช้ Outputs ใน stack ของแต่ละ Region ส่งออก AMI ID แล้วให้ stack แอปใช้ `!ImportValue` ดึงค่าตามชื่อ export ที่ตรงกับ Region"
      ],
      "answerIndex": 0,
      "explanation": "**Mappings** เก็บตารางค่าคงที่ (Region → AMI) ใน template และ `!FindInMap [RegionMap, !Ref \"AWS::Region\", AMI]` เลือกค่าให้อัตโนมัติโดยผู้ deploy ไม่ต้องใส่อะไร · Parameter แม้มี Default ก็ให้ผู้ deploy ต้องตัดสินใจ/ใส่ค่าถ้า Region ต่างจาก default จึงผิดเงื่อนไข · Conditions แยก resource 4 ตัวทำให้ template ซ้ำซ้อนและมี logical ID หลายตัวต่อ instance เดียว · `ImportValue` ใช้ได้เฉพาะ Region เดียวกันเท่านั้น จึงดึง export ข้าม Region ไม่ได้"
    },
    {
      "q": "template สร้าง RDS instance โดยรับรหัสผ่านผ่าน Parameter `DBPassword` (Type `String`) ที่ผู้ deploy กรอกตอนสร้าง stack ฝ่าย security ตรวจพบว่าค่ารหัสผ่านปรากฏเป็นข้อความธรรมดาในแท็บ Parameters ของหน้า stack บน Console และจากคำสั่ง `describe-stacks` ทีมต้องการ **ซ่อนค่านี้จากการแสดงผล** โดยแก้ template ให้น้อยที่สุดและยังให้ผู้ deploy กรอกค่าเองได้ ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน Type ของ Parameter เป็น `AWS::SSM::Parameter::Value<String>` แล้วให้ผู้ deploy ใส่ชื่อ parameter ใน Parameter Store แทนรหัสผ่านโดยตรง",
        "ตั้ง `NoEcho: true` ใน definition ของ Parameter `DBPassword`",
        "ตั้ง `AllowedPattern` และ `MinLength` ของ Parameter ให้เข้มงวดขึ้นเพื่อให้ CloudFormation ปกปิดค่าที่ผ่านการตรวจรูปแบบแล้ว",
        "เปิด `Metadata` ชนิด `AWS::CloudFormation::Interface` ให้จัดกลุ่ม Parameter ไว้ในส่วนที่ซ่อนจากหน้า Console โดยค่าเริ่มต้น"
      ],
      "answerIndex": 1,
      "explanation": "**`NoEcho: true`** ทำให้ค่า parameter ถูกแสดงเป็นเครื่องหมายดอกจันใน Console, `describe-stacks` และ event โดยไม่ต้องเปลี่ยนวิธีที่ผู้ deploy กรอก · SSM parameter type ต้องมี parameter อยู่ใน Parameter Store ล่วงหน้าและเปลี่ยนวิธี input จึงแก้ template มากกว่า (และชนิด String ธรรมดายังคงโชว์ชื่อ ไม่ใช่ค่ารหัสผ่าน) · AllowedPattern/MinLength แค่ validate ไม่ได้ซ่อนค่า · Interface metadata จัดลำดับ/กลุ่มการแสดงผลฟอร์ม ไม่ได้ซ่อนค่าใน stack"
    },
    {
      "q": "บริษัทแยก network stack (สร้าง VPC และ subnet) ออกจาก application stack หลายตัวที่ต้องใช้ VPC ID เดียวกัน ทุก stack อยู่ใน account และ Region เดียวกัน และทีมต่างๆ อัปเดต stack ของตนในรอบเวลาต่างกัน ทีมต้องการให้ app stack ได้ค่า VPC ID **โดยไม่ hard-code** และยังคงเป็น stack อิสระที่ลบหรืออัปเดตแยกกันได้ ควรออกแบบอย่างไร?",
      "options": [
        "ให้ network stack ส่ง VPC ID เป็น Parameter ของ app stack แต่ละตัวผ่าน nested stack โดยฝัง network stack ไว้ใน app stack ทุกตัว",
        "ใช้ `!GetAtt NetworkStack.Outputs.VpcId` ใน app stack เพื่ออ้าง output ของ stack ที่อยู่ใน account และ Region เดียวกันโดยตรง",
        "ส่งออก VPC ID ด้วย `Export` ใน Outputs ของ network stack แล้วให้ app stack อ้างด้วย `!ImportValue`",
        "ใช้ CloudFormation StackSets ให้ network stack และ app stack ถูก deploy พร้อมกันเพื่อให้ค่า VPC ID ถูกแชร์ระหว่าง stack"
      ],
      "answerIndex": 2,
      "explanation": "**Export** ใน Outputs + **`Fn::ImportValue`** เป็นวิธีมาตรฐานแชร์ค่าระหว่าง stack ที่เป็นอิสระต่อกันใน account/Region เดียวกัน · nested stack ทำให้ VPC ถูกสร้างซ้ำหรือผูกวงจรชีวิตกับ app stack ซึ่งขัดกับการแยก stack · `!GetAtt NetworkStack.Outputs.X` ใช้ได้เฉพาะกับ resource `AWS::CloudFormation::Stack` (nested) ไม่ใช่ stack อิสระ · StackSets ใช้ deploy template เดียวไปหลาย account/Region ไม่ใช่กลไกส่งค่าข้าม stack"
    },
    {
      "q": "network stack ของทีม export ค่า `SubnetId` ผ่าน Outputs และมี app stack อีก 3 ตัวใช้ `!ImportValue` ค่านี้อยู่ ทีมต้องแทนที่ subnet ด้วยอันใหม่ใน network stack แต่ update ล้มเหลวด้วย error ว่า export ถูกใช้งานโดย stack อื่น และทีมต้องการให้ update สำเร็จ **โดยไม่ลบ network stack** ควรดำเนินการอย่างไร?",
      "options": [
        "เพิ่ม output ใหม่ชื่อ `SubnetIdV2` ใน network stack แล้ว update ให้ลบ output เดิมออกพร้อมกันในครั้งเดียว",
        "ตั้ง `UpdateReplacePolicy: Retain` บน subnet ใน network stack เพื่อให้ CloudFormation เก็บ subnet เดิมไว้ให้ app stack อ้างต่อ",
        "สั่ง update ด้วย `--role-arn` ของ service role ที่มีสิทธิ์ `cloudformation:*` เพื่อให้ข้ามการตรวจสอบ export ที่ถูกอ้างอิงอยู่",
        "แก้ app stack ทั้ง 3 ให้เลิกอ้าง export นั้นก่อน แล้วจึง update network stack ให้เปลี่ยนค่าที่ export"
      ],
      "answerIndex": 3,
      "explanation": "ค่า export ที่ถูก `ImportValue` โดย stack อื่นอยู่ **ลบหรือเปลี่ยนค่าไม่ได้** จนกว่า stack ที่ import จะเลิกอ้างถึง ดังนั้นต้องแก้ app stack ทั้ง 3 ก่อน แล้วค่อย update network stack · การลบ output เดิมพร้อมเพิ่มตัวใหม่ยังเป็นการลบ export ที่ถูกใช้อยู่ จึงล้มเหลวเหมือนเดิม · UpdateReplacePolicy มีผลต่อชะตา resource เก่าหลัง replace ไม่ได้ปลดล็อกการเปลี่ยน export · service role ที่สิทธิ์มากขึ้นแก้ปัญหาสิทธิ์ ไม่ใช่การอ้างอิงข้าม stack ที่ CloudFormation บังคับ"
    },
    {
      "q": "ทีมต้องการใช้ template เดียวสำหรับ environment dev และ prod โดยรับ Parameter `EnvType` ที่มีค่า `dev` หรือ `prod` ใน prod ต้องสร้าง RDS read replica เพิ่มอีกหนึ่งตัว ส่วน dev ต้องไม่สร้าง resource นี้เลย ทีมต้องการ **ดูแล template เพียงไฟล์เดียว** และไม่ต้องการสร้าง resource ที่ไม่ใช้ใน dev ควรออกแบบอย่างไร?",
      "options": [
        "ประกาศ Condition `IsProd` ด้วย `!Equals [!Ref EnvType, prod]` แล้วใส่ `Condition: IsProd` ที่ resource ของ replica",
        "ประกาศ Mappings แบบ EnvType ไป `CreateReplica` เป็น true หรือ false แล้วอ่านด้วย `!FindInMap` ที่ property ของ replica",
        "ใช้ `!If [IsProd, db.r5.large, db.t3.micro]` ที่ property `DBInstanceClass` ของ replica เพื่อให้ dev ได้ instance ขนาดเล็กที่สุด",
        "ใช้ Parameter `ReplicaCount` ชนิด Number ที่ใส่เป็น 0 สำหรับ dev แล้วอ้างค่านั้นใน property ของ replica"
      ],
      "answerIndex": 0,
      "explanation": "**Conditions** ใช้ตัดสินว่าจะสร้าง resource หรือไม่ โดยประกาศใน section `Conditions` ด้วย `!Equals` แล้วผูก `Condition:` กับ resource จึงมี template ไฟล์เดียวและ dev ไม่สร้าง replica · Mappings เป็นตารางค่าคงที่ ใช้เปิด/ปิดการสร้าง resource ไม่ได้ (ต้องมี Condition) · `!If` ที่ property เปลี่ยนค่าของ property แต่ replica ยังถูกสร้างใน dev · RDS read replica ไม่มี property จำนวนที่ตั้งเป็น 0 เพื่อไม่สร้างได้ จึงยังต้องมี Condition"
    },
    {
      "q": "template สร้าง EC2 instance ชื่อ `MyInstance` และ Route 53 record ที่ต้องชี้ไปยัง **public DNS name** ของ instance นั้น นักพัฒนาเขียน `ResourceRecords: [!Ref MyInstance]` แล้ว deploy สำเร็จ แต่ record ได้ค่าเป็น `i-0abc...` ซึ่งไม่ใช่ DNS name ที่ต้องการ ควรแก้ที่บรรทัดนี้อย่างไรให้ได้ค่าที่ถูกต้อง?",
      "options": [
        "เปลี่ยนเป็น `!GetAtt MyInstance.PrivateDnsName` เพราะเป็น attribute DNS ที่ resolve ได้ภายใน VPC เสมอ",
        "เปลี่ยนเป็น `!GetAtt MyInstance.PublicDnsName` เพื่อดึง attribute ของ instance",
        "เปลี่ยนเป็น `!ImportValue MyInstance` เพื่ออ่านค่า DNS ที่ instance ถูก export ไว้จาก stack เดิม",
        "เปลี่ยนเป็น `!Join [\"\", [!Ref MyInstance, \".compute.amazonaws.com\"]]` เพื่อประกอบชื่อ DNS จาก instance ID"
      ],
      "answerIndex": 1,
      "explanation": "`!Ref` ของ EC2 instance คืน **instance ID** ส่วนค่าอื่นๆ เช่น public DNS ต้องใช้ **`!GetAtt MyInstance.PublicDnsName`** · `PrivateDnsName` เป็น DNS ภายใน VPC ผู้ใช้ภายนอก resolve ไม่ได้ จึงไม่ใช่ public DNS name ที่โจทย์ต้องการ · ImportValue ใช้กับ export ข้าม stack ไม่ใช่ attribute ของ resource ใน stack เดียวกัน · การต่อสตริงจาก instance ID ไม่ได้ให้ชื่อ DNS จริงเพราะ public DNS ใช้รูปแบบจาก public IP และ Region"
    },
    {
      "q": "template สร้าง EC2 พร้อม UserData เป็น bash script หลายบรรทัดที่ต้องแทรกชื่อ stack และ Region ปัจจุบันลงในคำสั่ง ทีมเขียน UserData เป็น `!Sub |` ธรรมดา แล้ว instance ที่ขึ้นมาไม่รัน script เพราะ CloudFormation รับ UserData ของ EC2 ในรูปแบบ Base64 ทีมต้องการวิธีเขียนที่ **อ่านง่ายที่สุดโดยไม่ต้องต่อสตริงทีละบรรทัด** ข้อใดเหมาะสม?",
      "options": [
        "`Fn::Base64: !Join [\"\", [...]]` ที่ต่อ script ทีละบรรทัดด้วย `!Ref \"AWS::StackName\"` และ `!Ref \"AWS::Region\"` แทรกระหว่างบรรทัด",
        "`Fn::Base64: |` ตามด้วย script ที่เขียน `${AWS::StackName}` และ `${AWS::Region}` ตรงๆ โดยไม่ใช้ `Fn::Sub` ห่อ",
        "`Fn::Base64: !Sub |` ตามด้วย script ที่ใช้ `${AWS::StackName}` และ `${AWS::Region}` ในเนื้อหา",
        "`!Sub |` ตามด้วย script แล้วเพิ่ม property `UserDataBase64Encode: true` ที่ resource เพื่อให้ CloudFormation encode ให้"
      ],
      "answerIndex": 2,
      "explanation": "ต้องห่อด้วย **`Fn::Base64`** และใช้ **`!Sub`** ที่ซ้อนอยู่ข้างในเพื่อแทนค่า `${AWS::StackName}` / `${AWS::Region}` ในสคริปต์หลายบรรทัดได้กระชับกว่าการต่อสตริง · `!Join` ได้ผลเหมือนกันแต่ต้องต่อสตริงทีละบรรทัด ซึ่งขัดกับข้อกำหนดเรื่องอ่านง่ายโดยไม่ต้องต่อสตริง · `Fn::Base64: |` ไม่มี `Fn::Sub` จึงส่ง `${...}` ไปตรงๆ ไม่ถูกแทนค่า · ไม่มี property `UserDataBase64Encode` ใน resource ของ EC2"
    },
    {
      "q": "template สร้าง RDS instance ใช้ property `DBSnapshotIdentifier` เฉพาะ environment prod เพื่อกู้จาก snapshot ส่วน dev ต้องสร้าง database ใหม่เปล่าๆ โดย **property นี้ต้องไม่ปรากฏอยู่เลย** (ไม่ใช่ค่าว่าง) เพราะถ้ามีค่าว่างหรือค่าอื่น RDS จะปฏิเสธ ทีมต้องการทำใน resource เดียวโดยไม่ทำสำเนา resource ควรเขียนค่า property อย่างไร?",
      "options": [
        "`!If [IsProd, !Ref SnapshotId, !Ref \"AWS::NotificationARNs\"]` ที่ property `DBSnapshotIdentifier`",
        "`!If [IsProd, !Ref SnapshotId, \"\"]` ที่ property `DBSnapshotIdentifier` เพื่อส่งสตริงว่างใน dev",
        "ประกาศ RDS สอง resource โดย resource แรกมี `Condition: IsProd` ใส่ snapshot และ resource ที่สองมี `Condition: IsDev` ไม่ใส่",
        "`!If [IsProd, !Ref SnapshotId, !Ref \"AWS::NoValue\"]` ที่ property `DBSnapshotIdentifier`"
      ],
      "answerIndex": 3,
      "explanation": "**`AWS::NoValue`** ทำให้ property ถูกตัดออกจาก template ที่ประมวลผลแล้วเมื่อเงื่อนไขเป็นเท็จ ใช้ร่วมกับ `!If` ใน resource เดียว · `AWS::NotificationARNs` เป็น pseudo parameter ที่คืนรายการ ARN ของ stack ไม่ใช่ค่าที่ตัด property ทิ้ง จะส่งค่าผิดชนิดให้ property · สตริงว่างยังนับเป็นค่าที่ระบุ และ RDS จะตีความ snapshot ID ว่างเป็นค่าไม่ถูกต้อง · การสร้างสอง resource ได้ผลลัพธ์แต่ขัดเงื่อนไข 'resource เดียวไม่ทำสำเนา'"
    },
    {
      "q": "ทีมสร้าง stack ใหม่ที่มี VPC, RDS, EC2 และ Lambda และการสร้างล้มเหลวที่ resource ตัวท้ายๆ CloudFormation ทำ rollback ลบ resource ทั้งหมดจน stack เป็น `ROLLBACK_COMPLETE` ทีมจึงตรวจดูสถานะของ resource ที่สร้างสำเร็จไม่ได้เพื่อหาสาเหตุ ครั้งหน้าทีมต้องการ **เก็บ resource ที่สร้างสำเร็จไว้เพื่อ debug** เมื่อการสร้างล้มเหลว ควรตั้งค่าอย่างไรตอนสร้าง stack?",
      "options": [
        "เลือกตัวเลือก preserve successfully provisioned resources (ปิด rollback) ตอนสร้าง stack",
        "ตั้ง `DeletionPolicy: Retain` บนทุก resource ใน template เพื่อให้ rollback ข้ามการลบ resource ที่สร้างสำเร็จแล้ว",
        "เปิด termination protection บน stack ก่อนสร้าง เพื่อกันไม่ให้ CloudFormation ลบ resource ระหว่าง rollback",
        "ตั้ง rollback trigger ด้วย CloudWatch alarm ให้หยุดการ rollback เมื่อ alarm เข้าสู่สถานะ ALARM ระหว่างสร้าง stack"
      ],
      "answerIndex": 0,
      "explanation": "ตัวเลือก **preserve successfully provisioned resources / disable rollback** ทำให้ stack ค้างที่ `CREATE_FAILED` พร้อม resource ที่สร้างสำเร็จให้เข้าไปตรวจได้ · `DeletionPolicy: Retain` มีผลตอนลบ resource ออกจาก stack หรือลบ stack แต่การ rollback ของ create ที่ล้มเหลวยังเป็นเส้นทางที่ stack ถูกยกเลิกโดยรวม ไม่ใช่ตัวเลือกที่ออกแบบไว้สำหรับ debug · termination protection กันการลบ stack ไม่กัน rollback · rollback trigger เป็นตัว **ทำให้** เกิด rollback เมื่อ alarm ทำงาน ไม่ได้หยุดมัน"
    },
    {
      "q": "stack production ของทีมล้มเหลวระหว่าง update และ rollback ก็ล้มเหลวเช่นกัน ทำให้ stack ค้างที่ `UPDATE_ROLLBACK_FAILED` ตรวจพบว่ามีวิศวกรลบ security group ที่ stack จัดการอยู่ออกจาก Console โดยตรงเมื่อวานนี้ ทีมต้องการให้ stack **กลับมาใช้งานและ update ได้อีก** โดยไม่ต้องลบ stack ซึ่งมี database อยู่ ควรทำอย่างไร?",
      "options": [
        "สั่ง `cancel-update-stack` เพื่อยกเลิก rollback ที่ค้างและคืนสถานะ stack กลับเป็น `UPDATE_COMPLETE` ตามเดิม",
        "แก้สาเหตุหรือกำหนดให้ข้าม resource ที่ติด แล้วสั่ง `continue-update-rollback` ให้ rollback จบ",
        "สร้าง change set ใหม่จาก template ปัจจุบันแล้ว execute เพื่อให้ CloudFormation สร้าง security group ที่หายไปกลับมา",
        "สั่ง `update-stack` ซ้ำด้วย template เวอร์ชันก่อนหน้าเพื่อ roll forward ข้ามการ rollback ที่ล้มเหลว"
      ],
      "answerIndex": 1,
      "explanation": "stack ใน `UPDATE_ROLLBACK_FAILED` ต้องใช้ **`continue-update-rollback`** (หลังแก้สาเหตุ หรือข้าม resource ด้วย `--resources-to-skip`) เพื่อให้ rollback จบจึงกลับไปสถานะที่ update ได้ · `cancel-update-stack` ใช้ยกเลิก update ที่กำลังทำ (`UPDATE_IN_PROGRESS`) ไม่ใช่ rollback ที่ล้มเหลวแล้ว · ขณะอยู่ในสถานะนี้ stack ยอมรับ operation เฉพาะ continue-update-rollback และ delete ดังนั้นสร้าง/execute change set และ `update-stack` ซ้ำจะถูกปฏิเสธ"
    },
    {
      "q": "ทีมดูแลแอปที่ deploy เวอร์ชันใหม่ด้วย CloudFormation update ซึ่งแทนที่ launch template ของ Auto Scaling group บางครั้งเวอร์ชันใหม่มี bug ที่ทำให้ error rate ของ ALB พุ่งสูงทันทีหลัง instance ใหม่รับ traffic ทีมต้องการให้ CloudFormation **rollback update ให้เองอัตโนมัติ** ถ้า CloudWatch alarm ของ error rate เข้า ALARM ในช่วงที่ update กำลังทำงานและช่วงเฝ้าระวังหลังจากนั้น โดยไม่เขียนโค้ดหรือ automation เพิ่ม ควรใช้ฟีเจอร์ใด?",
      "options": [
        "ใส่ `UpdatePolicy` ชนิด `AutoScalingRollingUpdate` พร้อม `MinSuccessfulInstancesPercent` ที่ ASG เพื่อให้ rollback เมื่อ instance ใหม่ไม่ผ่าน",
        "ตั้ง stack policy ที่ Deny `Update:Modify` บน launch template เมื่อ alarm เข้า ALARM เพื่อหยุดการ update ที่กำลังทำงาน",
        "กำหนด rollback configuration ที่มี rollback trigger ชี้ไปยัง alarm ของ error rate และตั้ง monitoring time",
        "ตั้ง EventBridge rule จับ state change ของ alarm แล้วให้ target เป็น SSM Automation runbook ที่สั่ง `cancel-update-stack`"
      ],
      "answerIndex": 2,
      "explanation": "**Rollback triggers** ทำให้ CloudFormation เฝ้าดู CloudWatch alarm ระหว่าง create/update และช่วง **monitoring time** หลังจากนั้น ถ้า alarm เข้า `ALARM` จะ rollback อัตโนมัติโดยไม่ต้องเขียน automation · `UpdatePolicy` ของ ASG ตัดสินจาก signal/ความสำเร็จของ instance ไม่ได้อ่าน metric ของ ALB ตามที่ต้องการ · stack policy เป็นกฎคงที่ที่ตรวจตอนเริ่ม update ไม่ได้ตอบสนอง alarm ระหว่างทาง · EventBridge + SSM คือ automation ที่ต้องสร้างเองซึ่งขัดเงื่อนไข และ `cancel-update-stack` ใช้ได้เฉพาะระหว่าง update กำลังทำงาน"
    },
    {
      "q": "บริษัทต้องการให้ developer สร้างและ update CloudFormation stack ที่มี EC2, RDS และ S3 ได้เองผ่าน pipeline โดยไม่ให้ developer มีสิทธิ์สร้าง แก้ หรือลบ EC2, RDS, S3 ด้วยตัวเองโดยตรงจาก Console หรือ CLI ภายใต้หลัก **least privilege** ผู้ดูแลควรตั้งค่าอย่างไร?",
      "options": [
        "ให้ developer ใส่ `--capabilities CAPABILITY_IAM` ทุกครั้งที่สร้างหรือ update stack เพื่อให้ CloudFormation ดำเนินการแทนตัวเอง",
        "แนบ policy สร้าง EC2/RDS/S3 ให้ developer โดยตรง แล้วใช้ permissions boundary ห้ามการเรียก API ของบริการเหล่านั้นนอก CloudFormation",
        "ตั้ง stack policy ที่ Allow `Update:*` ให้ developer เฉพาะ resource ที่กำหนดไว้ แล้วให้ developer สร้าง resource ผ่าน stack ได้",
        "ให้ developer เรียก stack operations พร้อมระบุ `--role-arn` ของ CloudFormation service role และมีสิทธิ์ `iam:PassRole` บน role นั้น"
      ],
      "answerIndex": 3,
      "explanation": "**CloudFormation service role** ทำให้ CloudFormation เรียก API สร้าง/แก้ resource ด้วยสิทธิ์ของ role นั้น developer จึงต้องมีแค่สิทธิ์ทำ stack operations และ **`iam:PassRole`** เพื่อส่ง role ให้บริการ · `CAPABILITY_IAM` เป็นเพียงการยอมรับว่า template สร้าง IAM resource ไม่ได้เปลี่ยนว่าใครเป็นผู้เรียก API · policy ตรงๆ + permissions boundary ที่ต้องแยกแยะว่าเรียกจาก CloudFormation หรือไม่ทำได้ยากและยังให้สิทธิ์โดยตรงก่อน · stack policy ควบคุมการ update resource ภายใน stack ไม่ใช่สิทธิ์ IAM ของผู้ใช้"
    },
    {
      "q": "pipeline ของทีมเรียก `aws cloudformation create-stack` สำหรับ template ที่สร้าง IAM role ชื่อกำหนดเองคือ `RoleName: app-prod-role` และ instance profile ที่เกี่ยวข้อง คำสั่งล้มเหลวด้วย `InsufficientCapabilitiesException` แม้ pipeline จะส่ง `--capabilities CAPABILITY_IAM` มาแล้ว และผู้รันมีสิทธิ์ `iam:CreateRole` ครบ ควรแก้คำสั่งอย่างไรให้ deploy ผ่าน?",
      "options": [
        "เปลี่ยนเป็น `--capabilities CAPABILITY_NAMED_IAM` เพราะ template มี IAM resource ที่กำหนดชื่อเอง",
        "เพิ่ม `CAPABILITY_AUTO_EXPAND` ต่อท้ายพร้อม `CAPABILITY_IAM` เพราะ template ต้องถูกขยายก่อนสร้าง IAM resource",
        "ระบุ `--role-arn` ของ service role ที่มี `iam:CreateRole` เพื่อให้ stack สร้าง role ด้วยสิทธิ์ของ service role แทนผู้รัน",
        "ลบ `RoleName` ออกจาก template แล้วคง `CAPABILITY_IAM` ไว้ เพราะ CloudFormation ไม่รองรับ role ชื่อกำหนดเองผ่าน pipeline"
      ],
      "answerIndex": 0,
      "explanation": "IAM resource ที่ตั้ง **ชื่อเอง** ต้อง acknowledge ด้วย **`CAPABILITY_NAMED_IAM`** (CAPABILITY_IAM ใช้ได้เฉพาะ IAM resource ที่ CloudFormation ตั้งชื่อให้) · `CAPABILITY_AUTO_EXPAND` ใช้ยอมรับ macro/nested application ไม่เกี่ยวกับ IAM · service role แก้เรื่องสิทธิ์ที่ใช้เรียก API แต่ผู้เรียกยังต้อง acknowledge capability อยู่ดี · การลบ `RoleName` ทำให้ผ่านด้วย CAPABILITY_IAM ได้จริง แต่ละเลยข้อกำหนดที่ทีมต้องการชื่อ role คงที่ และ CloudFormation ก็รองรับ role ชื่อกำหนดเองเมื่อใช้ capability ที่ถูกต้อง"
    },
    {
      "q": "stack ของทีมมี RDS DBInstance และ S3 bucket ที่เก็บข้อมูลสำคัญ ทีมกำลังจะย้ายไปใช้ stack ใหม่ จึงต้องลบ stack เดิมทั้งก้อนเพื่อคืน resource อื่นๆ แต่ต้องการให้ **bucket และ database ยังคงอยู่ในบัญชีหลังลบ stack** และถูกนำไป import เข้า stack ใหม่ต่อได้ ควรกำหนดค่าอะไรก่อนลบ?",
      "options": [
        "ตั้ง `DeletionPolicy: Snapshot` บน RDS DBInstance และ S3 bucket เพื่อให้มีสำเนาข้อมูลเก็บไว้หลังลบ stack",
        "ตั้ง `DeletionPolicy: Retain` บน RDS DBInstance และ S3 bucket แล้ว update stack ก่อนลบ",
        "ตั้ง stack policy ที่ Deny `Update:Delete` บน RDS DBInstance และ S3 bucket เพื่อป้องกันไม่ให้ถูกลบเมื่อลบ stack",
        "เปิด termination protection บน stack แล้วลบ stack ตามขั้นตอนปกติ โดยให้ CloudFormation ข้ามการลบ resource ที่มีข้อมูล"
      ],
      "answerIndex": 1,
      "explanation": "**`DeletionPolicy: Retain`** ทำให้ CloudFormation ปล่อย resource ไว้ในบัญชีเมื่อลบ stack (ต้อง update stack ให้ policy มีผลก่อนลบ) จึงนำไป import ต่อได้ · `Snapshot` ใช้ได้เฉพาะบางประเภท เช่น RDS แต่ **ไม่รองรับ S3 bucket** และ resource เดิมก็ยังถูกลบ · stack policy ควบคุมเฉพาะ update operation ไม่ได้มีผลตอนลบ stack · termination protection จะทำให้ลบ stack ไม่สำเร็จเลย ไม่ได้ทำให้ข้าม resource บางตัว"
    },
    {
      "q": "ทีมการเงินแจ้งว่า RDS DBInstance ใน stack production ต้องห้ามหายแม้ในกรณีที่ถูกลบหรือถูกแทนที่ ทีมตั้ง `DeletionPolicy: Retain` ไว้แล้ว ต่อมาจะมีการเปลี่ยน property `Engine` ของ DBInstance ซึ่งทำให้เกิด **Replacement** ระหว่าง stack update ทีมกังวลว่า instance เดิมจะถูกลบทิ้งพร้อมข้อมูลหลังจาก instance ใหม่สร้างเสร็จ ควรตั้งค่าเพิ่มเติมอย่างไร?",
      "options": [
        "ตั้ง `DeletionPolicy: RetainExceptOnCreate` แทนค่าเดิม เพื่อให้การ replace ระหว่าง update ไม่ลบ resource เดิม",
        "เพิ่ม `DependsOn` ให้ instance ใหม่รอจน instance เดิมสร้าง snapshot สำเร็จก่อน เพื่อให้ข้อมูลถูกเก็บไว้ก่อนลบ",
        "ตั้ง `UpdateReplacePolicy: Retain` (หรือ Snapshot) บน DBInstance เพิ่มเติมจาก DeletionPolicy",
        "เปิด termination protection บน stack เพื่อกัน instance เดิมจากการถูกลบหลังเกิด replacement ระหว่าง update"
      ],
      "answerIndex": 2,
      "explanation": "**DeletionPolicy** มีผลตอนลบ resource ออกจาก stack/ลบ stack ส่วนตอน **replace ระหว่าง update** resource เดิมจะถูกลบตามการตั้งค่า **`UpdateReplacePolicy`** จึงต้องตั้ง Retain/Snapshot ที่นี่ด้วย · `RetainExceptOnCreate` เป็นค่าของ DeletionPolicy ที่เปลี่ยนพฤติกรรมตอน create ที่ล้มเหลว ไม่ได้ควบคุมการ replace · `DependsOn` บังคับลำดับการสร้างเท่านั้น ไม่ได้สร้าง snapshot ให้ · termination protection กันการลบทั้ง stack ไม่ได้กันการลบ resource เดิมหลัง replacement"
    },
    {
      "q": "template ของทีมสร้าง S3 bucket สำหรับเก็บ log, bucket policy ที่อนุญาตให้บริการหนึ่งเขียนเข้า bucket และ Lambda function ที่เรียกเขียน log ตอนถูกเรียกครั้งแรกหลังสร้างเสร็จ Lambda ไม่ได้อ้างอิง bucket policy ด้วย `!Ref` หรือ `!GetAtt` แต่ต้องถูกสร้างหลังจาก bucket policy พร้อมใช้งานเสมอ ไม่เช่นนั้น invocation แรกจะ AccessDenied ทีมต้องการแก้ใน template เดียวกันโดยไม่แยก stack ควรทำอย่างไร?",
      "options": [
        "ย้าย resource ของ bucket policy ให้อยู่ก่อน Lambda function ใน section Resources เพื่อให้ถูกสร้างตามลำดับที่เขียน",
        "ใส่ `Condition` ที่ Lambda function ให้ตรวจว่า bucket policy ถูกสร้างแล้วจึงสร้าง function ตามเงื่อนไขนั้น",
        "ใส่ `CreationPolicy` พร้อม `ResourceSignal` ที่ Lambda function เพื่อให้ CloudFormation รอสัญญาณจาก bucket policy",
        "ใส่ `DependsOn` ที่ Lambda function ให้ชี้ไปยัง resource ของ bucket policy"
      ],
      "answerIndex": 3,
      "explanation": "**`DependsOn`** บังคับลำดับการสร้าง/ลบระหว่าง resource ที่ไม่มีการอ้างอิงกันโดยตรง จึงใช้ได้ตรงกับเคสนี้ · CloudFormation สร้าง resource แบบขนานและตัดสินลำดับจากกราฟ dependency ไม่ใช่ลำดับที่เขียนใน template · `Condition` ใช้ตัดสินใจ 'สร้างหรือไม่' ตอนเริ่ม ไม่ใช่รอ resource อื่น · `CreationPolicy` ใช้รอสัญญาณจาก instance/resource ที่ส่ง signal (เช่น EC2, ASG) ไม่ได้ผูกกับ resource ชนิดอื่น และ Lambda function ใช้ไม่ได้"
    },
    {
      "q": "stack production มี DynamoDB table ของลูกค้าที่สำคัญ ทีมกังวลว่า developer อาจเผลอแก้ template จนทำให้ table ถูก replace ระหว่าง update ซึ่งจะทำให้ข้อมูลหาย แต่ทีมยังต้องการให้ developer update resource อื่นใน stack (Lambda, API Gateway) ได้ตามปกติ ข้อใดป้องกันความเสี่ยงนี้ได้ **ตรงจุดที่สุด** โดยไม่กระทบ resource อื่น?",
      "options": [
        "ตั้ง stack policy ที่ Allow `Update:*` ทั้งหมดและเพิ่ม statement Deny `Update:Replace` เฉพาะ logical ID ของ table",
        "ตั้ง `DeletionPolicy: Retain` บน table เพื่อให้ CloudFormation ปฏิเสธการ update ที่ทำให้ table ถูกแทนที่",
        "ตั้ง stack policy ที่ Deny `Update:*` บน table โดยไม่มี statement Allow อื่น เพื่อป้องกัน table จากทุกการแก้ไข",
        "ตั้ง `UpdateReplacePolicy: Snapshot` บน table เพื่อให้ CloudFormation หยุด update เมื่อ table ต้อง replace"
      ],
      "answerIndex": 0,
      "explanation": "**Stack policy** กำหนดว่า action ใดบน resource ใดทำได้ระหว่าง update: Allow `Update:*` ทั้งหมดแล้ว Deny `Update:Replace` เฉพาะ table จึงกัน replacement ได้โดย resource อื่นยัง update ตามปกติ · `DeletionPolicy`/`UpdateReplacePolicy` ไม่ได้ **ป้องกัน** การ replace แต่เพียงกำหนดชะตา resource เดิมหลังเกิดขึ้น (Retain/Snapshot) · stack policy ที่มี Deny `Update:*` อย่างเดียวโดยไม่มี Allow ทำให้ทั้ง stack update ไม่ได้ เพราะ default ของ stack policy คือ deny ทุก action เมื่อกำหนด policy แล้ว"
    },
    {
      "q": "ทีมใช้ CloudFormation สร้าง stack dev ที่มี S3 bucket เก็บ artifact ทุกครั้งที่ลบ stack ฝั่ง dev จะค้างที่ `DELETE_FAILED` เพราะ bucket ยังมี object อยู่ ทีมต้องการให้ CloudFormation **ล้าง object ทั้งหมดใน bucket อัตโนมัติก่อนลบ bucket** โดยแก้ใน template เดียวกัน ไม่ต้องให้คนเข้าไปลบเอง และยังคงให้ bucket ถูกลบพร้อม stack ควรทำอย่างไร?",
      "options": [
        "ตั้ง `DeletionPolicy: Delete` บน bucket อย่างชัดเจนเพื่อให้ CloudFormation บังคับลบ bucket พร้อม object ที่เหลือ",
        "เพิ่ม Lambda-backed custom resource ที่ลบ object ใน bucket เมื่อได้รับ request ประเภท Delete แล้วให้ bucket `DependsOn` custom resource นั้น",
        "ตั้ง `LifecycleConfiguration` ของ bucket ให้ expire object ทั้งหมดภายใน 1 วัน แล้วให้ลบ stack หลังเวลานั้นเสมอ",
        "ตั้ง `VersioningConfiguration` เป็น `Suspended` ที่ bucket เพื่อให้ CloudFormation ข้ามการตรวจ object ตอนลบ"
      ],
      "answerIndex": 1,
      "explanation": "CloudFormation ลบ S3 bucket ที่ **ไม่ว่างเปล่า** ไม่ได้ ต้องใช้ **Lambda-backed custom resource** ที่ลบ object เมื่อได้รับ Delete request และให้ bucket `DependsOn` custom resource นั้น (ลำดับการลบจึงเรียก custom resource ก่อน bucket) · `DeletionPolicy: Delete` เป็นค่า default อยู่แล้วและไม่บังคับลบ object · lifecycle expiration ใช้เวลา (ทำงานแบบ asynchronous ไม่รับประกันว่าครบใน 1 วัน) และไม่ได้ทำให้ลบ stack ได้ทันทีเมื่อต้องการ · การ suspend versioning ไม่ลบ object ที่มีอยู่เดิม"
    },
    {
      "q": "ทีมเขียน Lambda-backed custom resource สำหรับจัดการ third-party API และพบว่าเมื่อสั่งลบ stack ทุกครั้ง stack ค้างที่ `DELETE_IN_PROGRESS` นานเกือบหนึ่งชั่วโมงก่อนจะ fail ตรวจ log ของ function พบว่าทำงานจบด้วย status สำเร็จเสมอ แต่สำหรับ request ประเภท Delete โค้ดยังไม่ได้ทำอะไรเลยและไม่ได้ตอบกลับ CloudFormation ควรแก้ที่ใด?",
      "options": [
        "เพิ่ม timeout ของ Lambda function เป็น 15 นาทีเพื่อให้ CloudFormation รอผลการประมวลผล Delete ได้นานขึ้น",
        "ตั้ง `DeletionPolicy: Retain` บน custom resource เพื่อให้ CloudFormation ไม่ต้องรอ response ตอนลบ stack",
        "ให้ function ส่ง response SUCCESS หรือ FAILED ไปที่ `ResponseURL` (pre-signed S3 URL) ในทุก RequestType รวมถึง Delete",
        "ให้ function คืนค่า (return) object ที่มี `Status: SUCCESS` จาก handler เพื่อให้ CloudFormation อ่านผลจาก Lambda โดยตรง"
      ],
      "answerIndex": 2,
      "explanation": "custom resource ต้อง **ส่ง HTTP response ไปที่ `ResponseURL`** ที่มากับ event ทุก RequestType (Create/Update/Delete) CloudFormation จึงจะไปต่อ ถ้าไม่ตอบจะรอจน timeout (ประมาณหนึ่งชั่วโมง) แล้วล้มเหลว · เพิ่ม timeout ของ Lambda ไม่ช่วยเพราะ function จบแล้วแต่ไม่ตอบ · `DeletionPolicy: Retain` ไม่ข้ามการเรียก custom resource · return ค่าจาก handler ไม่ถูกส่งต่อให้ CloudFormation (ยกเว้นเมื่อใช้ library `cfn-response` หรือโค้ดที่ส่ง HTTP PUT เอง)"
    },
    {
      "q": "บริษัทมี 60 AWS account ใน AWS Organizations และต้องการ deploy IAM role สำหรับ audit ไปยังทุก account ใน 3 Region โดย account ใหม่ที่เพิ่มเข้า Organization หรือเข้า OU เป้าหมายในอนาคตต้องได้ role นี้ **อัตโนมัติ** ทีม platform ไม่ต้องการสร้างและดูแล IAM role สำหรับ StackSets ในแต่ละ account เอง ควรใช้วิธีใด?",
      "options": [
        "StackSets แบบ self-managed permissions โดยสร้าง AdministrationRole ใน account กลางและ ExecutionRole ในทุก account เป้าหมาย",
        "CloudFormation nested stacks ใน account กลางที่ใช้ `ImportValue` ดึง role ARN ของแต่ละ account แล้ว deploy ผ่าน cross-account role",
        "AWS Control Tower account factory กำหนด baseline template แล้วให้ pipeline วนลูป `create-stack` ในแต่ละ account และ Region",
        "StackSets แบบ service-managed permissions ร่วมกับ AWS Organizations และเปิด automatic deployment"
      ],
      "answerIndex": 3,
      "explanation": "**StackSets แบบ service-managed permissions** ทำงานร่วมกับ AWS Organizations: AWS สร้างบทบาทที่จำเป็นให้ และเปิด **automatic deployment** เพื่อ deploy ไปยัง account ใหม่ใน OU ได้เอง · self-managed ต้องสร้าง AdministrationRole/ExecutionRole เองทุก account ซึ่งขัดเงื่อนไข และไม่มี auto deploy ให้ account ใหม่ · nested stack ทำงานใน account/Region เดียวและ ImportValue ข้าม account ไม่ได้ · account factory + pipeline วนลูปต้องเขียนและดูแลเอง และไม่ใช่กลไกหลักของ CloudFormation สำหรับ multi-account multi-Region"
    },
    {
      "q": "template ของทีมมี Parameter `LatestAmiId` ที่ต้องได้ AMI ID ล่าสุดของ Amazon Linux ในทุกครั้งที่ deploy และต้องทำงานได้ใน Region ใดก็ได้ ปัจจุบันทีมแก้ค่า Default ด้วยมือทุกเดือนเมื่อมี AMI ใหม่ ผู้จัดการต้องการให้ได้ค่าล่าสุดเสมอ **โดยไม่ต้องเขียนโค้ดเพิ่มหรือ maintain ตารางค่า** ควรทำอย่างไร?",
      "options": [
        "ใช้ Parameter Type `AWS::SSM::Parameter::Value<AWS::EC2::Image::Id>` ให้ Default ชี้ไปที่ public SSM parameter ของ Amazon Linux",
        "ใช้ Parameter Type `AWS::EC2::Image::Id` ที่ให้ผู้ deploy เลือกจากรายการ AMI ที่ CloudFormation แนะนำตาม Region ปัจจุบัน",
        "ใช้ Lambda-backed custom resource ที่เรียก `DescribeImages` กรองด้วย owner และ name pattern แล้วส่งค่า ImageId ล่าสุดคืนให้ template",
        "ใช้ Mappings แบบ Region ไป AMI แล้วสร้าง pipeline อัตโนมัติที่ commit แก้ไฟล์ template ทุกครั้งที่มี AMI ใหม่ออกมา"
      ],
      "answerIndex": 0,
      "explanation": "**SSM Parameter Type** (`AWS::SSM::Parameter::Value<...>`) ดึงค่าจาก Parameter Store ตอน deploy เช่น public parameter ของ Amazon Linux ที่ AWS อัปเดตเอง จึงได้ AMI ล่าสุดใน Region ที่รันโดยไม่ต้องเขียนโค้ด · `AWS::EC2::Image::Id` เป็นการ validate ว่าค่าที่ใส่เป็น AMI ID ที่มีอยู่จริงใน Region ไม่ได้เลือกค่าล่าสุดให้เอง · custom resource ได้ผลแต่ต้องเขียน/ดูแล Lambda ซึ่งขัดเงื่อนไข 'ไม่เขียนโค้ด' · Mappings + pipeline คือการ maintain ตารางด้วย automation ที่ต้องสร้างและดูแลเอง"
    },
    {
      "q": "ทีมรัน dev environment บน CloudFormation stack ที่ประกอบด้วย EC2 หลายตัว, RDS และ NAT gateway ซึ่งใช้งานเฉพาะเวลาทำการ ผู้จัดการต้องการ **ลดค่าใช้จ่ายช่วงกลางคืนและวันหยุดให้มากที่สุด** โดยต้องสร้าง environment แบบเดิมกลับมาได้ทุกเช้าจากโค้ด และข้อมูลทดสอบไม่ต้องเก็บ ข้อใดตรงกับแนวทางของ CloudFormation ที่สุด?",
      "options": [
        "ใช้ Systems Manager Automation หยุด EC2 และ RDS ตอนเย็นแล้วเปิดใหม่ตอนเช้า โดยคง stack ไว้ตลอดเพื่อไม่ให้ NAT gateway และ resource อื่นต้องสร้างใหม่",
        "ลบ stack dev ตอนเย็นแล้วสร้าง stack ใหม่จาก template เดิมในตอนเช้าด้วย automation ที่ตั้งเวลา",
        "เปิด termination protection บน stack dev แล้วลดจำนวน instance ลงเหลือศูนย์ผ่าน `update-stack` ตอนเย็นและเพิ่มกลับตอนเช้า",
        "ตั้ง `DeletionPolicy: Snapshot` ทุก resource ที่รองรับ แล้วลบ stack ทุกเย็นเพื่อให้ได้ snapshot สำหรับสร้างใหม่ตอนเช้า"
      ],
      "answerIndex": 1,
      "explanation": "จุดแข็งของ infrastructure as code คือ **ลบแล้วสร้างใหม่** ได้ จึงลบ stack ตอนเย็น (ไม่มีค่า EC2, RDS, NAT gateway ที่คิดตามเวลา) แล้วสร้างจาก template เดิมตอนเช้า · การ stop EC2/RDS ยังมีค่า storage, Elastic IP และ NAT gateway ซึ่งคิดค่าบริการต่อชั่วโมงต่อเนื่อง และ RDS ที่ถูก stop จะถูก start อัตโนมัติหลัง 7 วัน · termination protection ป้องกันการลบ stack ซึ่งตรงข้ามกับวิธีที่ต้องการ และ update เป็นศูนย์ไม่ลดค่า resource อื่น · `Snapshot` เพิ่มค่าเก็บ snapshot และข้อมูลทดสอบไม่ต้องเก็บตามโจทย์"
    }
  ]
};

export default topic;
