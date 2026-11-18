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
          "type": "callout",
          "variant": "note",
          "body": "เมื่อ deploy template ผ่าน Console หรือ CLI ตัวไฟล์ template จะถูกอัปโหลดไปเก็บใน **S3** ก่อนเสมอ การแก้ template ต้องทำผ่านการ re-upload เวอร์ชันใหม่ ไม่ได้แก้ใน S3 โดยตรง",
          "title": "Template ต้องอัปโหลดไป S3"
        }
      ]
    },
    {
      "id": "template-structure",
      "no": "02",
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
      "no": "03",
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
      "id": "intrinsic-functions",
      "no": "04",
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
      "no": "05",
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
      "id": "conditions",
      "no": "06",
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
      "id": "stacks-nested-crossstack",
      "no": "07",
      "title": "Stacks, Nested Stacks และ Cross-Stack (Export/ImportValue)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Stack** คือกลุ่ม resources ที่ถูกจัดการเป็นหน่วยเดียวจาก template เดียว เมื่อลบ stack resources ทั้งหมดจะถูกลบตามไปด้วย (ยกเว้นที่ตั้ง DeletionPolicy ไว้)"
        },
        {
          "type": "heading",
          "text": "Cross-Stack (Export + Fn::ImportValue)"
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
      "id": "stacksets",
      "no": "08",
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
          "type": "callout",
          "variant": "tip",
          "body": "Scenario 'deploy resource เดียวกันไปหลาย account/region ทีเดียว' -> คำตอบคือ **StackSets** ไม่ใช่ nested stacks หรือ cross-stack",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "changesets-drift-rollback",
      "no": "09",
      "title": "Change Sets, Drift Detection และ Rollback",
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
          "type": "heading",
          "text": "Drift Detection"
        },
        {
          "type": "paragraph",
          "text": "**Drift Detection** ตรวจว่า resource จริงถูกแก้ไข 'นอก CloudFormation' (เช่นกดแก้ใน Console / CLI) จนต่างจาก template หรือไม่ ถ้าต่างเรียกว่า **drift** ใช้หาว่าใครไปแก้ config มือเปล่า แต่ไม่ใช่ทุก resource ที่รองรับ drift detection"
        },
        {
          "type": "heading",
          "text": "Rollback"
        },
        {
          "type": "bulletList",
          "items": [
            "**Create ล้มเหลว** (default) -> rollback ลบทุกอย่างที่สร้าง สถานะกลับเป็นเหมือนไม่เคยสร้าง (ปิด rollback ได้เพื่อ debug)",
            "**Update ล้มเหลว** -> rollback กลับสู่สถานะก่อน update ที่ทำงานได้ (last known working state)",
            "**Stack Policy** ใช้ป้องกัน resource สำคัญไม่ให้ถูก update/replace โดยไม่ตั้งใจ — เมื่อมี stack policy แล้ว default คือ **ทุก resource ถูกป้องกัน** จนกว่าจะระบุ allow ชัดเจน"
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
      "id": "deletion-policy",
      "no": "10",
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
      "id": "cfn-init-signal-custom",
      "no": "11",
      "title": "cfn-init, cfn-signal, cfn-hup, CreationPolicy, WaitCondition และ Custom Resources",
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
          "type": "subCard",
          "title": "Custom Resources",
          "desc": "**Custom Resources** (Type: Custom:: หรือ AWS::CloudFormation::CustomResource) ให้รัน logic เองตอน create/update/delete มักหนุนหลังด้วย **Lambda** (หรือ SNS) — ใช้กับสิ่งที่ CloudFormation ไม่ support เช่น empty S3 bucket ก่อนลบ, เรียก 3rd-party API, ดึงข้อมูล dynamic"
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
          "body": "จำ flow: **cfn-init** (ติดตั้ง config) -> **cfn-signal** (รายงานผล) -> **CreationPolicy** (รอ signal ก่อนถือว่าสำเร็จ) และ Scenario 'ลบ object ใน S3 ก่อนลบ stack' หรือ 'ทำสิ่งที่ CloudFormation ไม่รองรับ' -> ใช้ **Custom Resource (Lambda-backed)**",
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
        "Outputs",
        "Resources",
        "Mappings"
      ],
      "answerIndex": 2,
      "explanation": "มีเพียง Resources เท่านั้นที่บังคับ เพราะ template ต้องประกาศ resource อย่างน้อยหนึ่งตัวจึงจะ deploy ได้ ส่วน Parameters, Outputs, Mappings เป็น optional ทั้งหมด"
    },
    {
      "q": "Developer ต้องการดึงค่า Public DNS name ของ EC2 instance ที่สร้างใน template เพื่อนำไปใช้ใน Outputs ควรใช้ intrinsic function ใด?",
      "options": [
        "Fn::GetAtt",
        "Fn::Ref",
        "Fn::FindInMap",
        "Fn::ImportValue"
      ],
      "answerIndex": 0,
      "explanation": "Fn::GetAtt ใช้ดึง attribute ที่ Ref ให้ไม่ได้ เช่น PublicDnsName, PrivateIp, AvailabilityZone ส่วน Ref ของ EC2 instance จะคืนแค่ instance ID ไม่ใช่ DNS"
    },
    {
      "q": "ทีมต้องการ deploy stack ที่เหมือนกันไปยังหลาย AWS accounts และหลาย Region พร้อมกันจากจุดเดียว ควรใช้อะไร?",
      "options": [
        "Nested Stacks",
        "Cross-Stack references",
        "StackSets",
        "Change Sets"
      ],
      "answerIndex": 2,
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
        "ถูกลบทันทีพร้อม stack",
        "ถูก Retain ไว้ตลอด",
        "ถูกทำ Snapshot ก่อนลบ",
        "เกิด error ลบ stack ไม่ได้"
      ],
      "answerIndex": 2,
      "explanation": "RDS DBInstance มี default DeletionPolicy เป็น Snapshot ดังนั้นจะถูกทำ snapshot ก่อนถูกลบ เป็นพฤติกรรมที่ต่างจาก resource ทั่วไปที่ default เป็น Delete จึงเป็นกับดักข้อสอบที่พบบ่อย"
    },
    {
      "q": "Developer แก้ Security Group rule ผ่าน Console โดยตรง (นอก CloudFormation) ต้องการตรวจว่า resource ใน stack เบี่ยงเบนจาก template หรือไม่ ควรใช้ feature ใด?",
      "options": [
        "Change Sets",
        "Drift Detection",
        "Stack Policy",
        "Rollback"
      ],
      "answerIndex": 1,
      "explanation": "Drift Detection ตรวจหาความแตกต่างระหว่าง config จริงกับที่กำหนดใน template เมื่อมีการแก้ไขนอก CloudFormation ส่วน Change Sets ใช้ preview การ update ที่จะทำผ่าน CloudFormation"
    },
    {
      "q": "EC2 instance ต้องรัน user data script ติดตั้งแอป และต้องการให้ CloudFormation 'รอ' จนแอปพร้อมจริงก่อนถือว่า stack สำเร็จ ควรใช้คู่ใด?",
      "options": [
        "DependsOn + Fn::Ref",
        "cfn-signal + CreationPolicy",
        "Mappings + Fn::FindInMap",
        "Custom Resource + SNS"
      ],
      "answerIndex": 1,
      "explanation": "cfn-signal ส่งสัญญาณกลับ และ CreationPolicy ทำให้ CloudFormation รอจนได้ signal ครบตาม Count ภายใน Timeout จึงถือว่า resource สร้างสำเร็จ ถ้าไม่ครบจะ fail และ rollback"
    },
    {
      "q": "ต้องการเขียน script ใน UserData ของ EC2 ใน template ต้อง encode อย่างไรให้ CloudFormation ส่งให้ถูกต้อง?",
      "options": [
        "Fn::Join",
        "Fn::Sub",
        "Fn::Base64",
        "Fn::Select"
      ],
      "answerIndex": 2,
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
        "Custom Resource ที่หนุนด้วย Lambda",
        "Stack Policy",
        "Nested Stack"
      ],
      "answerIndex": 1,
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
        "Parameter ที่ผู้ใช้ต้องประกาศเอง",
        "Pseudo Parameter ที่ AWS ให้มา = Region ที่ deploy stack",
        "Output ของ stack อื่น",
        "ค่าใน Mappings"
      ],
      "answerIndex": 1,
      "explanation": "AWS::Region เป็น pseudo parameter ที่ CloudFormation ให้มาในทุก template โดยไม่ต้องประกาศ คืนค่า Region ที่กำลัง deploy stack นั้น ใช้ Ref ได้เลย"
    },
    {
      "q": "ต้องการให้ EBS Volume ถูกเก็บไว้ไม่ถูกลบเมื่อลบ stack และไม่หายเมื่อ resource ถูก replace ตอน update ควรตั้งค่าใด?",
      "options": [
        "DeletionPolicy: Delete เท่านั้น",
        "DeletionPolicy: Retain และ UpdateReplacePolicy: Retain",
        "DependsOn: Retain",
        "Stack Policy: Deny"
      ],
      "answerIndex": 1,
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
        "DBPassword",
        "EnvironmentName"
      ],
      "answerIndex": 2,
      "explanation": "NoEcho: true ใช้ซ่อนค่าที่อ่อนไหวไม่ให้แสดงใน Console/CLI/logs เช่น password ส่วน InstanceType, Region, EnvironmentName ไม่ใช่ข้อมูลลับจึงไม่จำเป็นต้องซ่อน"
    },
    {
      "q": "ต้องการ reuse component (เช่น standard load balancer config) ที่ใช้ซ้ำในหลาย stack โดยให้ stack หลักเป็นเจ้าของและเรียกใช้ผ่าน TemplateURL ใน S3 ควรใช้อะไร?",
      "options": [
        "StackSets",
        "Nested Stacks (AWS::CloudFormation::Stack)",
        "Cross-Stack Export",
        "Change Sets"
      ],
      "answerIndex": 1,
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
        "!Select [0, !GetAZs '']",
        "!Ref AWS::Region",
        "!FindInMap [AZ, 0]",
        "!ImportValue FirstAZ"
      ],
      "answerIndex": 0,
      "explanation": "Fn::GetAZs คืน list ของ AZ ใน Region ปัจจุบัน แล้วใช้ Fn::Select [0, ...] เลือกตัวแรก ทำให้ template portable ข้าม Region โดยไม่ต้อง hard-code ชื่อ AZ"
    },
    {
      "q": "การ create stack ล้มเหลวกลางคัน โดย default CloudFormation จะทำอย่างไร?",
      "options": [
        "คง resource ที่สร้างไว้ทั้งหมด",
        "Rollback ลบ resource ที่สร้างไปแล้วทั้งหมด",
        "ทำ snapshot ทุก resource",
        "Retry สร้างใหม่ไม่จำกัด"
      ],
      "answerIndex": 1,
      "explanation": "Default behavior ของ create ที่ล้มเหลวคือ rollback ลบทุกอย่างที่สร้างไปแล้ว เพื่อให้กลับสู่สถานะสะอาด เราสามารถปิด rollback ได้เพื่อเก็บ resource ไว้ debug หาสาเหตุ"
    },
    {
      "q": "cfn-init อ่าน configuration จากที่ใดใน template?",
      "options": [
        "Parameters section",
        "Outputs section",
        "Metadata key AWS::CloudFormation::Init ของ resource",
        "Mappings section"
      ],
      "answerIndex": 2,
      "explanation": "cfn-init อ่าน config จาก Metadata ของ resource ภายใต้ key AWS::CloudFormation::Init ซึ่งกำหนด packages, files, services ที่จะติดตั้ง/ตั้งค่าบน EC2 หลังบูต"
    },
    {
      "q": "ทีมแก้ไข AWS::CloudFormation::Init ใน template เพื่อเปลี่ยนไฟล์ config ของ Apache แล้วทำ stack update แต่ EC2 instance ที่รันอยู่ไม่ได้รับ config ใหม่ ทีมต้องการให้ config ใหม่ถูก apply อัตโนมัติโดยไม่ต้อง replace instance ควรทำอย่างไร",
      "options": [
        "เพิ่มคำสั่งใน UserData เพราะ UserData รันใหม่ทุกครั้งที่ update stack",
        "ติดตั้งและรัน cfn-hup daemon พร้อม hook ที่เรียก cfn-init เมื่อ metadata ของ resource เปลี่ยน",
        "เพิ่ม CreationPolicy ให้ resource เพื่อให้ CloudFormation รอ signal",
        "ใช้ cfn-get-metadata ใน UserData เพื่อดึง metadata ครั้งเดียวตอนบูต"
      ],
      "answerIndex": 1,
      "explanation": "**cfn-hup** เป็น daemon ที่ poll metadata (default ทุก 15 นาที ปรับด้วย `interval`) เมื่อ `AWS::CloudFormation::Init` เปลี่ยนจะรัน hook ใน `/etc/cfn/hooks.d/` ซึ่งปกติเรียก cfn-init ซ้ำ จึง apply config ใหม่บน instance เดิมได้ UserData รันแค่ตอน first boot ไม่รันใหม่ตอน update; CreationPolicy ใช้รอ signal ตอนสร้าง ไม่ได้ apply config; cfn-get-metadata แค่อ่าน metadata ครั้งเดียวไม่ได้เฝ้าดูการเปลี่ยนแปลง"
    },
    {
      "q": "หลังตั้งค่า cfn-hup แล้ว นักพัฒนาพบว่าการเปลี่ยน metadata ใช้เวลานานถึงราว 15 นาทีกว่าจะถูก apply บน instance ต้องการลดเวลาให้เหลือประมาณ 2 นาที ควรแก้ที่ใด",
      "options": [
        "ตั้งค่า interval=2 ในไฟล์ /etc/cfn/cfn-hup.conf",
        "ตั้ง Timeout: PT2M ใน CreationPolicy",
        "เพิ่ม DependsOn ให้ EC2 instance",
        "เรียก cfn-signal ทุก 2 นาทีผ่าน cron"
      ],
      "answerIndex": 0,
      "explanation": "cfn-hup ตรวจ metadata ตามค่า **`interval`** (หน่วยนาที, default **15**) ใน section `[main]` ของ **`/etc/cfn/cfn-hup.conf`** การตั้ง `interval=2` จึงลดเวลาตรวจจับ Timeout ของ CreationPolicy คือเวลารอ signal ตอนสร้าง resource; DependsOn กำหนดลำดับการสร้าง resource; cfn-signal ใช้รายงานสถานะ ไม่ได้ทำให้ config ถูก apply"
    }
  ]
};

export default topic;
