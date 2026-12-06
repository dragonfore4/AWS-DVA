import type { Topic } from "../types";

const topic: Topic = {
  "slug": "cdk",
  "no": "23",
  "title": "AWS CDK",
  "subtitle": "เขียน Infrastructure as Code ด้วยภาษาโปรแกรมจริง แล้ว synthesize เป็น CloudFormation",
  "category": "devtools",
  "icon": "Boxes",
  "summary": "AWS Cloud Development Kit (CDK) ให้คุณนิยาม cloud infrastructure ด้วยภาษาโปรแกรมที่คุ้นเคย (TypeScript, JavaScript, Python, Java, C#, Go) แทนการเขียน YAML/JSON เปล่า ๆ แล้ว synthesize (cdk synth) ออกมาเป็น CloudFormation template เพื่อ deploy หัวข้อนี้ครอบคลุมลำดับชั้น App -> Stack -> Construct, ระดับ Constructs L1/L2/L3, คำสั่ง CDK CLI (init, synth, bootstrap, deploy, diff, destroy), CDK Bootstrapping (CDKToolkit stack ที่สร้าง S3/ECR สำหรับ assets), การ bundle assets ของ Lambda/Docker, การทำ Unit Testing และการเปรียบเทียบ CDK vs CloudFormation vs SAM ซึ่งเป็นจุดที่ออกสอบ DVA-C02 บ่อย",
  "readMin": 14,
  "sections": [
    {
      "id": "cdk-overview",
      "no": "01",
      "title": "AWS CDK คืออะไร (ภาพรวม)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Cloud Development Kit (CDK)** คือ framework สำหรับเขียน **Infrastructure as Code (IaC)** โดยใช้ **ภาษาโปรแกรมจริง** แทนการเขียน template เปล่า ๆ คุณเขียนโครงสร้าง infrastructure (เช่น Lambda, S3, DynamoDB, VPC) ด้วยภาษาที่คุ้นเคย แล้ว CDK จะทำการ **synthesize** โค้ดเหล่านั้นออกมาเป็น **CloudFormation template (JSON/YAML)** เพื่อนำไป deploy ต่อ"
        },
        {
          "type": "bulletList",
          "items": [
            "ภาษาที่รองรับ: **TypeScript**, **JavaScript**, **Python**, **Java**, **C#/.NET**, และ **Go**",
            "ผลลัพธ์สุดท้ายคือ **CloudFormation template** เสมอ (CDK เป็นแค่ตัวสร้าง template ขึ้นมา ไม่ใช่ deployment engine ใหม่)",
            "ได้ประโยชน์จากภาษาโปรแกรม: ใช้ loop, condition, function, class, การ reuse code (component), autocomplete จาก IDE และ type checking",
            "เหมาะมากกับการ deploy ทั้ง infrastructure (เช่น VPC, IAM) และ application code (เช่น Lambda, Docker container) พร้อมกันในชุดเดียว"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "หมายเหตุ: CDK ใช้ CloudFormation อยู่เบื้องหลัง ดังนั้นทุก resource ที่ deploy ผ่าน CDK จะถูกจัดการเป็น CloudFormation stack และเห็น drift detection, rollback, change set ได้ตามปกติของ CloudFormation"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ข้อสอบมักถามว่า 'ต้องการเขียน IaC ด้วยภาษาโปรแกรม (เช่น Python/TypeScript) แทน YAML และให้ deploy ทั้ง infra + Lambda code ในชุดเดียว' คำตอบคือ **AWS CDK** เสมอ"
        }
      ]
    },
    {
      "id": "cdk-vs-cfn-vs-sam",
      "no": "02",
      "title": "CDK vs CloudFormation vs SAM",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นี่คือจุดที่ออกสอบบ่อยที่สุด ต้องแยกให้ออกว่าเครื่องมือไหนเหมาะกับงานแบบใด ทั้งสามตัวสุดท้ายแล้ว deploy ผ่าน **CloudFormation** ทั้งหมด"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "AWS CDK",
            "CloudFormation (raw)",
            "AWS SAM"
          ],
          "rows": [
            [
              "รูปแบบที่เขียน",
              "ภาษาโปรแกรม (TS, Python, Java, C#, Go)",
              "YAML / JSON template",
              "YAML (ขยายจาก CFN)"
            ],
            [
              "โฟกัส",
              "ทุกประเภท resource (infra + app)",
              "ทุกประเภท resource",
              "**Serverless** (Lambda, API GW, DynamoDB)"
            ],
            [
              "ผลลัพธ์",
              "synth -> CloudFormation template",
              "เป็น template โดยตรง",
              "transform -> CloudFormation template"
            ],
            [
              "จุดเด่น",
              "ใช้ logic ภาษาโปรแกรม, reuse, L2/L3 abstraction",
              "ควบคุมละเอียดทุก property",
              "เขียน serverless สั้น กระชับ + local testing"
            ],
            [
              "Local testing",
              "ทดสอบ unit test ของ infra ได้",
              "ไม่มี local engine",
              "**SAM CLI** (sam local) รัน Lambda/API ในเครื่องได้"
            ]
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**SAM** = serverless-focused (เน้น Lambda/serverless) เขียนเป็น YAML และมี **SAM CLI** สำหรับทดสอบ Lambda บนเครื่อง local (sam local invoke / sam local start-api)",
            "**CDK** = ครอบคลุมทุก resource และเขียนด้วยภาษาโปรแกรม เหมาะกับ infra ที่ซับซ้อน (เช่น VPC + ECS + IAM) หรือทีมที่ถนัด coding",
            "**CDK สามารถใช้ร่วมกับ SAM CLI** ได้ คือ synth template ออกมาแล้วใช้ sam local เพื่อ test Lambda ในเครื่อง"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ตัวช่วยจำสำหรับข้อสอบ: ถ้าโจทย์บอก 'serverless + YAML + test Lambda locally' -> **SAM** | ถ้าบอก 'เขียนด้วยภาษาโปรแกรม / reuse component / infra ครบทุกอย่าง' -> **CDK** | ถ้าบอก 'control template ทุก property แบบ raw' -> **CloudFormation**"
        }
      ]
    },
    {
      "id": "app-stack-construct",
      "no": "03",
      "title": "ลำดับชั้น App -> Stack -> Construct",
      "blocks": [
        {
          "type": "paragraph",
          "text": "โครงสร้างของแอป CDK เป็นแบบ tree (construct tree) มี 3 ระดับหลักที่ต้องเข้าใจ"
        },
        {
          "type": "subCard",
          "title": "App",
          "desc": "หน่วยบนสุดของ CDK application — root construct ที่บรรจุ **Stacks** หนึ่งหรือหลายตัว เมื่อรัน `cdk synth` จะสังเคราะห์ทุก stack ออกมาเป็น CloudFormation templates"
        },
        {
          "type": "subCard",
          "title": "Stack",
          "desc": "หน่วย deploy ที่ map ตรงกับ **CloudFormation stack** หนึ่งตัว — resource ภายใน stack ถูก provision/อัปเดต/ลบไปด้วยกัน และกำหนด environment (account/region) ได้"
        },
        {
          "type": "subCard",
          "title": "Construct",
          "desc": "หน่วยพื้นฐาน (building block) ของ CDK แทน AWS resource หนึ่งตัวหรือกลุ่ม resource ที่ประกอบกัน นำมาซ้อนกันเป็น construct tree ภายใน stack"
        },
        {
          "type": "code",
          "text": "import * as cdk from 'aws-cdk-lib';\nimport { Construct } from 'constructs';\nimport * as s3 from 'aws-cdk-lib/aws-s3';\n\nclass MyStack extends cdk.Stack {\n  constructor(scope: Construct, id: string, props?: cdk.StackProps) {\n    super(scope, id, props);\n    // Construct: scope=this, id='MyBucket', props={...}\n    new s3.Bucket(this, 'MyBucket', {\n      versioned: true,\n      encryption: s3.BucketEncryption.S3_MANAGED,\n    });\n  }\n}\n\nconst app = new cdk.App();          // App = root\nnew MyStack(app, 'MyStack');         // Stack\napp.synth();",
          "lang": "typescript"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "**id** ของ construct ต้อง unique ภายใน scope เดียวกันเท่านั้น (ไม่ต้อง unique ทั้งแอป) CDK ใช้ id นี้ในการ generate **CloudFormation logical ID** ให้อัตโนมัติ"
        }
      ]
    },
    {
      "id": "construct-levels",
      "no": "04",
      "title": "Constructs ระดับ L1, L2, L3",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Constructs จาก AWS Construct Library แบ่งเป็น 3 ระดับตาม **ระดับ abstraction** ยิ่งสูงยิ่งง่าย (ต้องเขียนน้อย) แต่ปรับแต่งได้น้อยลง ยิ่งต่ำยิ่งคุมละเอียดได้มากแต่ต้องเขียนเยอะ นี่คือจุดออกสอบหลักของ CDK"
        },
        {
          "type": "subCard",
          "title": "L1 Constructs (CFN Resources)",
          "desc": "Constructs ระดับต่ำสุด (ขึ้นต้นด้วย **Cfn**) map ตรง 1:1 กับ CloudFormation resource ต้องกำหนดทุก property เอง — ควบคุมละเอียดสุดแต่เขียนเยอะ"
        },
        {
          "type": "subCard",
          "title": "L2 Constructs (Curated / AWS-curated)",
          "desc": "Constructs ที่ **AWS curate** มาให้ มี **default ที่ปลอดภัย** และ helper methods (เช่น `bucket.grantRead()`) ลด boilerplate — เป็นระดับที่ใช้บ่อยที่สุด"
        },
        {
          "type": "subCard",
          "title": "L3 Constructs (Patterns)",
          "desc": "**Patterns** ที่รวมหลาย resource เป็นสถาปัตยกรรมสำเร็จรูป (เช่น `ApplicationLoadBalancedFargateService`) deploy ทั้งชุดได้ในไม่กี่บรรทัด"
        },
        {
          "type": "comparison",
          "headers": [
            "ระดับ",
            "ชื่อเรียก",
            "Abstraction",
            "ลักษณะเด่น"
          ],
          "rows": [
            [
              "L1",
              "CFN Resources (ขึ้นต้น Cfn)",
              "ต่ำสุด / ไม่มี",
              "แมป 1:1 กับ CFN resource ต้องตั้ง property เองทุกตัว"
            ],
            [
              "L2",
              "Curated",
              "กลาง",
              "มี defaults + helper methods (เช่น grantRead) ใช้บ่อยสุด"
            ],
            [
              "L3",
              "Patterns",
              "สูงสุด",
              "รวมหลาย resource เป็น architecture pattern สำเร็จรูป"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดักข้อสอบ: ถ้าเจอชื่อ construct **ขึ้นต้นด้วย `Cfn`** (เช่น `CfnBucket`) นั่นคือ **L1** เสมอ ไม่ใช่ L2 — อย่าสับสน L1 = ไม่มี default ต้องระบุ property เองครบ ส่วน helper อย่าง grantRead/grantWrite เป็นของ **L2** ไม่ใช่ L1"
        }
      ]
    },
    {
      "id": "construct-library-hub",
      "no": "05",
      "title": "Construct Library & Construct Hub",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "**AWS Construct Library** = library มาตรฐานที่มาพร้อม CDK (ใน v2 รวมอยู่ใน package เดียวคือ `aws-cdk-lib`) บรรจุ L1/L2/L3 constructs ที่ stable พร้อมใช้งาน production",
            "**constructs** เป็น base class ที่ทุก construct extends และเป็นส่วนหนึ่งของ **Construct Programming Model (CPM)** ซึ่งใช้ได้กับ CDK for Terraform (CDKtf) และ CDK for Kubernetes (CDK8s) ด้วย",
            "**Construct Hub** (constructs.dev) = ที่รวม construct จากชุมชน/third-party ให้ค้นหาและนำมา reuse ได้",
            "คุณสามารถสร้าง custom construct ของตัวเองด้วย **composition** (ประกอบ construct ระดับล่างหลายตัวเข้าด้วยกัน) แล้ว publish/share ให้ทีมอื่นใช้ได้เหมือน library ทั่วไป"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "CDK v1 สิ้นสุด support ตั้งแต่ 1 มิ.ย. 2023 — ปัจจุบันใช้ **CDK v2** ที่รวมทุก module ไว้ใน `aws-cdk-lib` เดียว (ยกเว้น construct ที่ยัง experimental จะแยก module ต่างหาก)"
        }
      ]
    },
    {
      "id": "cdk-cli",
      "no": "06",
      "title": "CDK CLI Commands",
      "blocks": [
        {
          "type": "paragraph",
          "text": "CDK CLI (หรือ CDK Toolkit) ติดตั้งผ่าน npm (`npm install -g aws-cdk`) ทุกคำสั่งขึ้นต้นด้วย `cdk` นี่คือคำสั่งที่ต้องจำสำหรับสอบ"
        },
        {
          "type": "comparison",
          "headers": [
            "คำสั่ง",
            "หน้าที่"
          ],
          "rows": [
            [
              "cdk init",
              "สร้างโปรเจกต์ CDK ใหม่ (ระบุ --language เช่น typescript, python)"
            ],
            [
              "cdk synth",
              "synthesize โค้ดเป็น **CloudFormation template** (เก็บใน cdk.out) — default แสดงเป็น YAML, ใส่ --json ได้"
            ],
            [
              "cdk bootstrap",
              "เตรียม resource ที่จำเป็น (S3 bucket, ECR repo, IAM roles) ใน account/region ก่อน deploy ครั้งแรก"
            ],
            [
              "cdk deploy",
              "deploy stack ไปยัง AWS (synth ใหม่ก่อน deploy เสมอ)"
            ],
            [
              "cdk diff",
              "เปรียบเทียบ stack ปัจจุบันกับที่ deploy ไปแล้ว แสดงสิ่งที่จะเปลี่ยน"
            ],
            [
              "cdk destroy",
              "ลบ stack ออกจาก AWS"
            ],
            [
              "cdk ls / cdk list",
              "แสดงรายการ stack ในแอป"
            ],
            [
              "cdk watch",
              "เฝ้าดูไฟล์และ deploy อัตโนมัติเมื่อโค้ดเปลี่ยน (ใช้ **hotswap** เพื่อ deploy เร็ว — เหมาะ **dev เท่านั้น** ไม่ใช้กับ production)"
            ],
            [
              "cdk doctor",
              "ตรวจสอบข้อมูล/ปัญหาของ environment และโปรเจกต์ CDK ในเครื่อง"
            ],
            [
              "cdk import",
              "นำ resource ที่มีอยู่แล้วเข้ามาอยู่ใน CDK stack (ใช้ CloudFormation resource import)"
            ],
            [
              "cdk context / metadata / docs",
              "จัดการค่า context ที่ cache (`cdk.context.json`) / ดู metadata ของ stack / เปิดเอกสาร"
            ]
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**cdk synth** แสดง/สร้าง template ใน **cdk.out** | **`cdk.json`** เก็บ config ของโปรเจกต์ (เช่น คำสั่งรัน app `\"app\": \"npx ts-node bin/app.ts\"`) ระดับ CLI option ที่ระบุใน command line จะ **ชนะ** cdk.json",
            "`cdk deploy` ทำ **synth ให้เองก่อน** และ **ต้อง bootstrap** environment ก่อนหากมี assets",
            "`cdk deploy --all` deploy ทุก stack | ระบุชื่อ stack เพื่อ deploy เฉพาะตัว"
          ]
        },
        {
          "type": "code",
          "text": "# สร้างโปรเจกต์ใหม่\nmkdir my-cdk-app && cd my-cdk-app\ncdk init app --language typescript\n\n# เตรียม environment (ทำครั้งแรกต่อ account/region)\ncdk bootstrap\n\n# ดู template ที่ synth ออกมา\ncdk synth\n\n# ดูความเปลี่ยนแปลงก่อน deploy\ncdk diff\n\n# deploy ขึ้น AWS\ncdk deploy\n\n# ลบทิ้ง\ncdk destroy",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำให้แม่น: **cdk synth = สร้าง CloudFormation template** | **cdk deploy = นำ stack ขึ้น AWS** | **cdk diff = ดูความต่างก่อน deploy** ข้อสอบชอบสลับหน้าที่คำสั่งเหล่านี้มาหลอก"
        }
      ]
    },
    {
      "id": "cdk-bootstrap",
      "no": "07",
      "title": "CDK Bootstrapping (CDKToolkit Stack)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Bootstrapping** คือกระบวนการเตรียม resource พื้นฐานที่ CDK ต้องใช้ในการ deploy ก่อนที่จะ deploy app stack ใด ๆ ได้ ทำผ่านคำสั่ง `cdk bootstrap`"
        },
        {
          "type": "bulletList",
          "items": [
            "`cdk bootstrap` จะสร้าง CloudFormation stack ชื่อ **CDKToolkit** ขึ้นมาใน account/region นั้น",
            "Resource ที่สร้างขึ้นได้แก่ **S3 bucket** (เก็บ assets เช่น Lambda code bundle, file ขนาดใหญ่), **ECR repository** (เก็บ Docker image ที่ build), และ **IAM roles** (สำหรับ deploy/publish assets)",
            "ต้อง bootstrap **แยกแต่ละ environment** คือแยกตาม account + region (ทุก account/region combination ที่จะ deploy ต้อง bootstrap ของตัวเอง)",
            "ทำครั้งเดียวต่อ environment ก็เพียงพอ ไม่ต้องทำซ้ำทุก deploy"
          ]
        },
        {
          "type": "code",
          "text": "# bootstrap environment ปัจจุบัน (จาก profile/credentials)\ncdk bootstrap\n\n# ระบุ account/region ชัดเจน\ncdk bootstrap aws://111122223333/us-east-1\n\n# ระบุ profile\ncdk bootstrap --profile prod aws://111122223333/ap-southeast-1",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "กับดักข้อสอบ: ถ้า deploy แล้วเจอ error ทำนอง 'environment ... has not been bootstrapped' หรือ 'need to perform a bootstrap' สาเหตุคือ **ยังไม่ได้รัน `cdk bootstrap`** ใน account/region นั้น — ต้อง bootstrap ก่อน ไม่ใช่ปัญหา IAM permission หรือ synth แต่อย่างใด และอย่าลืมว่าต้อง bootstrap **แยกทุก account/region**"
        }
      ]
    },
    {
      "id": "cdk-assets",
      "no": "08",
      "title": "CDK Assets (Lambda Code & Docker Image)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Assets** คือไฟล์หรือข้อมูลภายนอกที่ CDK รวม (bundle) เข้าไปในการ deploy เช่น โค้ด Lambda, Docker image, หรือไฟล์ static ต่าง ๆ CDK จะอัปโหลด assets เหล่านี้ไปเก็บที่ resource ที่สร้างตอน bootstrap"
        },
        {
          "type": "bulletList",
          "items": [
            "**Lambda code / file assets** -> CDK bundle และอัปโหลดไปที่ **S3 bucket** ของ CDKToolkit",
            "**Docker image assets** -> CDK build image แล้ว push ไปที่ **ECR repository** ของ CDKToolkit",
            "ตอน synth/deploy, CDK จะคำนวณ hash ของ asset เพื่อตรวจว่ามีการเปลี่ยนแปลงหรือไม่ (ถ้าไม่เปลี่ยนก็ไม่ upload ซ้ำ)",
            "นี่คือเหตุผลที่ต้อง bootstrap ก่อน — เพราะ assets ต้องมีที่เก็บ (S3/ECR) ที่เตรียมไว้แล้ว"
          ]
        },
        {
          "type": "code",
          "text": "import * as lambda from 'aws-cdk-lib/aws-lambda';\n\n// Lambda code asset -> อัปโหลดไป S3 ของ CDKToolkit\nnew lambda.Function(this, 'MyFn', {\n  runtime: lambda.Runtime.NODEJS_20_X,\n  handler: 'index.handler',\n  code: lambda.Code.fromAsset('lambda'), // โฟลเดอร์โค้ด = asset\n});",
          "lang": "typescript"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "หมายเหตุ: เมื่อใช้ asset (เช่น fromAsset) template ที่ synth ออกมาจะอ้างถึง S3 location ของ asset ทำให้ต้อง bootstrap ก่อนถึงจะ deploy ได้สำเร็จ"
        }
      ]
    },
    {
      "id": "cdk-testing",
      "no": "09",
      "title": "CDK Unit Testing",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เนื่องจาก CDK เขียนด้วยภาษาโปรแกรม จึงเขียน **unit test** สำหรับ infrastructure ได้ ใช้ module **assertions** (`aws-cdk-lib/assertions`) ร่วมกับ test framework เช่น Jest (TypeScript) หรือ pytest (Python) มี 2 รูปแบบหลัก"
        },
        {
          "type": "subCard",
          "title": "Fine-grained assertions",
          "desc": "ทดสอบว่า template ที่ synth ออกมามี resource/property ตามที่คาด (เช่น `template.hasResourceProperties(...)`) — ตรวจเฉพาะจุดที่สนใจ"
        },
        {
          "type": "subCard",
          "title": "Snapshot tests",
          "desc": "เก็บ **snapshot** ของ CloudFormation template แล้วเทียบกับครั้งก่อน ถ้าต่างจะ fail ช่วยจับการเปลี่ยนแปลงที่ไม่ตั้งใจ"
        },
        {
          "type": "code",
          "text": "import { Template } from 'aws-cdk-lib/assertions';\nimport * as cdk from 'aws-cdk-lib';\nimport { MyStack } from '../lib/my-stack';\n\ntest('S3 bucket created with versioning', () => {\n  const app = new cdk.App();\n  const stack = new MyStack(app, 'TestStack');\n  const template = Template.fromStack(stack);\n\n  // fine-grained assertion\n  template.hasResourceProperties('AWS::S3::Bucket', {\n    VersioningConfiguration: { Status: 'Enabled' },\n  });\n  template.resourceCountIs('AWS::S3::Bucket', 1);\n});",
          "lang": "typescript"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ข้อสอบ: ถ้าโจทย์ถามว่าจะ test ว่า CDK สร้าง resource ที่ถูกต้องได้อย่างไร -> ใช้ module **assertions** ทำ **fine-grained assertions** (ตรวจ property เฉพาะจุด) หรือ **snapshot tests** (เทียบ template ทั้งก้อน)"
        }
      ]
    },
    {
      "id": "exam-summary",
      "no": "10",
      "title": "สรุปจุดออกสอบ DVA-C02",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "**CDK = เขียน IaC ด้วยภาษาโปรแกรม** (TS/Python/Java/C#/Go) แล้ว synth เป็น CloudFormation template",
            "**L1 (Cfn*) = ไม่มี default**, **L2 (curated) = มี default + helper เช่น grantRead**, **L3 (patterns) = architecture สำเร็จรูป**",
            "**cdk synth** สร้าง template | **cdk bootstrap** เตรียม S3/ECR/IAM (CDKToolkit stack) | **cdk deploy** ขึ้น AWS",
            "**ต้อง bootstrap แยกทุก account/region** ก่อน deploy ครั้งแรก",
            "**Assets**: Lambda code -> S3, Docker image -> ECR (ของ CDKToolkit)",
            "**SAM = serverless + YAML + local test** | **CDK = ภาษาโปรแกรม + ครอบคลุมทุก resource** | ทั้งคู่ deploy ผ่าน CloudFormation",
            "**Testing**: module assertions -> fine-grained assertions + snapshot tests"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ระวังคำลวง: CDK ไม่ได้แทนที่ CloudFormation — มันสร้าง CloudFormation template ขึ้นมาให้ และ CDK ไม่จำกัดเฉพาะ serverless (นั่นคือ SAM) แต่รองรับ resource ทุกชนิด"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ทีมพัฒนาต้องการเขียน infrastructure ด้วยภาษา TypeScript และ Python แทนการเขียน CloudFormation YAML โดยตรง และต้องการ deploy ทั้ง VPC, ECS และ Lambda code ในชุดเดียว ควรใช้บริการใด?",
      "options": [
        "AWS SAM",
        "AWS CDK",
        "AWS Elastic Beanstalk",
        "AWS OpsWorks"
      ],
      "answerIndex": 1,
      "explanation": "AWS CDK ให้เขียน IaC ด้วยภาษาโปรแกรม (TS, Python ฯลฯ) และครอบคลุม resource ทุกชนิด ไม่จำกัดเฉพาะ serverless ส่วน SAM เน้น serverless และเขียนเป็น YAML"
    },
    {
      "q": "ใน AWS CDK construct ที่มีชื่อ class ขึ้นต้นด้วย 'Cfn' (เช่น CfnBucket) จัดเป็นระดับใด?",
      "options": [
        "L3 (Patterns)",
        "L1 (CFN Resources)",
        "L2 (Curated)",
        "L0 (Base)"
      ],
      "answerIndex": 1,
      "explanation": "Construct ที่ขึ้นต้นด้วย Cfn คือ L1 (CFN Resources) ระดับต่ำสุด แมป 1:1 กับ CloudFormation resource และไม่มี default ต้องระบุ property เองครบ"
    },
    {
      "q": "นักพัฒนา deploy CDK stack เป็นครั้งแรกใน account/region ใหม่ แล้วได้ error ว่า environment ยังไม่ได้ bootstrapped ต้องทำอย่างไร?",
      "options": [
        "รัน cdk synth ใหม่อีกครั้ง",
        "รัน cdk bootstrap ใน account/region นั้น",
        "เพิ่ม IAM permission ให้ผู้ใช้",
        "รัน cdk diff ก่อน deploy"
      ],
      "answerIndex": 1,
      "explanation": "ต้องรัน cdk bootstrap ก่อน deploy ครั้งแรกในแต่ละ account/region เพื่อสร้าง resource ที่จำเป็น (S3, ECR, IAM roles) ผ่าน CDKToolkit stack"
    },
    {
      "q": "คำสั่ง CDK ใดที่ใช้แปลงโค้ด CDK ให้เป็น CloudFormation template?",
      "options": [
        "cdk synth",
        "cdk deploy",
        "cdk bootstrap",
        "cdk init"
      ],
      "answerIndex": 0,
      "explanation": "cdk synth (synthesize) คือคำสั่งที่ run โค้ดและสร้าง CloudFormation template ออกมา (เก็บในโฟลเดอร์ cdk.out) โดย default แสดงเป็น YAML"
    },
    {
      "q": "Construct ระดับใดใน CDK ที่มี helper methods เช่น bucket.grantRead(lambda) และมี sensible defaults พร้อม best-practice security?",
      "options": [
        "L1 (CFN Resources)",
        "L2 (Curated)",
        "L3 (Patterns)",
        "Cfn constructs"
      ],
      "answerIndex": 1,
      "explanation": "L2 (Curated) constructs มี default ที่เหมาะสม, best-practice security policies และ helper methods เช่น grantRead/grantWrite ที่ช่วยตั้ง IAM permission อัตโนมัติ"
    },
    {
      "q": "เมื่อใช้ lambda.Code.fromAsset() เพื่อ bundle โค้ด Lambda ใน CDK โค้ดนั้นจะถูกอัปโหลดไปเก็บที่ใด?",
      "options": [
        "ECR repository ของ CDKToolkit",
        "DynamoDB table",
        "Systems Manager Parameter Store",
        "S3 bucket ของ CDKToolkit"
      ],
      "answerIndex": 3,
      "explanation": "Asset ประเภทไฟล์/โค้ด Lambda จะถูกอัปโหลดไปที่ S3 bucket ที่สร้างตอน bootstrap ส่วน Docker image จะถูก push ไปที่ ECR repository"
    },
    {
      "q": "ทีมต้องการ deploy เฉพาะ serverless application (Lambda + API Gateway + DynamoDB) ด้วย YAML ที่กระชับ และสามารถ test Lambda function บนเครื่อง local ได้ ควรใช้เครื่องมือใด?",
      "options": [
        "AWS CDK",
        "AWS CodeDeploy",
        "AWS SAM",
        "Raw CloudFormation"
      ],
      "answerIndex": 2,
      "explanation": "AWS SAM เน้น serverless เขียนเป็น YAML กระชับ และมี SAM CLI (sam local) สำหรับ run/test Lambda และ API บนเครื่อง local ได้"
    },
    {
      "q": "ลำดับชั้นใน CDK app ที่ถูกต้องคือข้อใด และอะไรแมปเป็น 1 CloudFormation stack?",
      "options": [
        "App -> Stack -> Construct; Stack = 1 CFN stack",
        "Construct -> Stack -> App; Construct = 1 CFN stack",
        "App -> Construct -> Stack; App = 1 CFN stack",
        "Stack -> App -> Construct; App = 1 CFN stack"
      ],
      "answerIndex": 0,
      "explanation": "ลำดับคือ App (root) -> Stack -> Construct โดย 1 Stack แมปเป็น 1 CloudFormation stack การ synth สร้าง 1 template ต่อ 1 Stack"
    },
    {
      "q": "นักพัฒนาต้องการเขียน unit test เพื่อยืนยันว่า CDK stack สร้าง S3 bucket ที่เปิด versioning จริง ควรใช้สิ่งใด?",
      "options": [
        "cdk diff เทียบ template",
        "cdk doctor ตรวจสอบ",
        "CloudWatch Logs Insights",
        "module assertions ทำ fine-grained assertions"
      ],
      "answerIndex": 3,
      "explanation": "CDK มี module assertions (aws-cdk-lib/assertions) สำหรับเขียน unit test ใช้ fine-grained assertions เช่น hasResourceProperties เพื่อตรวจ property เฉพาะจุดของ template"
    },
    {
      "q": "Construct ระดับ L3 ในข้อใดอธิบายได้ถูกต้อง?",
      "options": [
        "แมป 1:1 กับ CloudFormation resource เดียว",
        "ไม่มี abstraction ต้องระบุ property ทุกตัว",
        "เป็น pattern รวมหลาย resource ที่ทำงานร่วมกันเป็น architecture สำเร็จรูป",
        "มีเฉพาะ helper method แต่ไม่มี default"
      ],
      "answerIndex": 2,
      "explanation": "L3 (Patterns) เป็นระดับ abstraction สูงสุด รวมหลาย resource เข้าด้วยกันเป็น architecture pattern สำเร็จรูป เช่น ApplicationLoadBalancedFargateService (ECS Fargate + ALB)"
    },
    {
      "q": "cdk bootstrap สร้าง CloudFormation stack ชื่ออะไร และมี resource หลักใดบ้าง?",
      "options": [
        "CDKAssets; DynamoDB และ Lambda",
        "AWSCloudFormationStack; เฉพาะ IAM role",
        "CDKBootstrap; เฉพาะ S3 bucket",
        "CDKToolkit; S3 bucket, ECR repo, IAM roles"
      ],
      "answerIndex": 3,
      "explanation": "cdk bootstrap สร้าง stack ชื่อ CDKToolkit ซึ่งประกอบด้วย S3 bucket (เก็บ file/Lambda assets), ECR repository (เก็บ Docker image) และ IAM roles สำหรับ deploy"
    },
    {
      "q": "ก่อน deploy นักพัฒนาต้องการดูว่ามี resource อะไรเปลี่ยนแปลงบ้างเทียบกับที่ deploy ไปแล้ว ควรใช้คำสั่งใด?",
      "options": [
        "cdk synth",
        "cdk destroy",
        "cdk diff",
        "cdk ls"
      ],
      "answerIndex": 2,
      "explanation": "cdk diff เปรียบเทียบ stack ปัจจุบันในโค้ดกับเวอร์ชันที่ deploy ไปแล้ว แล้วแสดงรายการความเปลี่ยนแปลง (รวมถึง IAM/security changes)"
    },
    {
      "q": "ข้อใดอธิบายความสัมพันธ์ระหว่าง CDK และ CloudFormation ได้ถูกต้องที่สุด?",
      "options": [
        "CDK เป็น deployment engine ใหม่ที่แทนที่ CloudFormation",
        "CDK และ CloudFormation ไม่เกี่ยวข้องกันเลย",
        "CDK synthesize โค้ดเป็น CloudFormation template แล้ว deploy ผ่าน CloudFormation",
        "CDK ใช้ได้เฉพาะกับ serverless เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "CDK ไม่ได้แทนที่ CloudFormation แต่ synthesize โค้ดออกมาเป็น CloudFormation template แล้ว deploy ผ่าน CloudFormation ทำให้ได้ rollback/drift detection ตามปกติ"
    },
    {
      "q": "นักพัฒนาต้องการ test ว่า template ที่ CDK synth ออกมาไม่เปลี่ยนแปลงโดยไม่ตั้งใจระหว่างการแก้โค้ด ควรใช้เทคนิคใด?",
      "options": [
        "Fine-grained assertions เท่านั้น",
        "Integration test กับ AWS จริง",
        "cdk diff อย่างเดียว",
        "Snapshot tests"
      ],
      "answerIndex": 3,
      "explanation": "Snapshot tests เก็บภาพ template ทั้งก้อนไว้แล้วเทียบกับการ run ครั้งถัดไป ถ้าต่างจากเดิม test จะ fail เหมาะกับจับ regression / การเปลี่ยนแปลงที่ไม่ตั้งใจ"
    },
    {
      "q": "องค์กรจะ deploy CDK stack เดียวกันไปยัง 2 account และ 3 region ต้อง bootstrap อย่างไร?",
      "options": [
        "bootstrap ครั้งเดียวพอสำหรับทุก account/region",
        "bootstrap แยกตาม account เท่านั้น ไม่สนใจ region",
        "ไม่ต้อง bootstrap เลยถ้าใช้ CDK v2",
        "bootstrap แยกแต่ละ combination ของ account + region"
      ],
      "answerIndex": 3,
      "explanation": "ต้อง bootstrap แยกแต่ละ environment ซึ่งคือ combination ของ account + region ทุกชุดที่จะ deploy ต้อง bootstrap ของตัวเอง (2 account x 3 region = 6 ครั้ง)"
    },
    {
      "q": "ภาษาใดต่อไปนี้ที่ AWS CDK รองรับสำหรับเขียน infrastructure?",
      "options": [
        "เฉพาะ TypeScript เท่านั้น",
        "เฉพาะ YAML และ JSON",
        "TypeScript, Python, Java, C#, Go",
        "เฉพาะ Python และ Ruby"
      ],
      "answerIndex": 2,
      "explanation": "CDK รองรับหลายภาษาได้แก่ TypeScript, JavaScript, Python, Java, C#/.NET และ Go ส่วน YAML/JSON เป็นรูปแบบของ CloudFormation/SAM"
    },
    {
      "q": "ที่ใดที่สามารถค้นหาและนำ construct ที่สร้างโดยชุมชน/third-party มา reuse ในโปรเจกต์ CDK?",
      "options": [
        "AWS Marketplace",
        "Construct Hub (constructs.dev)",
        "CloudFormation Registry",
        "AWS Artifact"
      ],
      "answerIndex": 1,
      "explanation": "Construct Hub (constructs.dev) เป็นที่รวม construct จาก AWS, ชุมชน และ third-party ให้ค้นหาและนำมา reuse ได้ ส่วน Construct Library คือ library มาตรฐานที่มากับ CDK"
    },
    {
      "q": "คำสั่งใดใช้สร้างโปรเจกต์ CDK ใหม่พร้อมระบุภาษา?",
      "options": [
        "cdk new --lang python",
        "cdk create --python",
        "cdk bootstrap --language python",
        "cdk init app --language python"
      ],
      "answerIndex": 3,
      "explanation": "cdk init <template> --language <lang> ใช้สร้างโปรเจกต์ใหม่ เช่น cdk init app --language python โดย template default คือ app"
    },
    {
      "q": "นักพัฒนาต้องการให้ CDK deploy อัตโนมัติทุกครั้งที่บันทึกโค้ดในสภาพแวดล้อม dev เพื่อให้ feedback เร็ว ควรใช้คำสั่งใด?",
      "options": [
        "cdk watch",
        "cdk doctor",
        "cdk diff",
        "cdk synth --json"
      ],
      "answerIndex": 0,
      "explanation": "cdk watch เฝ้าดูการเปลี่ยนแปลงไฟล์และ deploy (รวม hotswap) อัตโนมัติ เหมาะกับ dev เท่านั้น. cdk doctor ตรวจ environment, cdk diff ดูความต่าง, synth สร้าง template"
    }
  ]
};

export default topic;
