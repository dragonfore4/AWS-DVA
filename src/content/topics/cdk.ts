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
  ],
  "midQuestions": [
    {
      "q": "ทีม platform ต้องการ deploy VPC, ECS service และ Lambda พร้อมโค้ดของฟังก์ชันในชุดเดียว โดยนักพัฒนาถนัด TypeScript และต้องการใช้ loop กับ function เพื่อ reuse ส่วนประกอบ แทนการเขียน YAML ยาว ๆ ควรเลือกเครื่องมือใด?",
      "options": [
        "AWS CDK แล้ว synthesize เป็น CloudFormation template",
        "AWS SAM เพราะเขียน YAML สั้นและครอบคลุม resource ทุกประเภทของ AWS",
        "AWS CloudFormation ที่ใช้ `Fn::ForEach` เพื่อวนสร้าง resource ใน template",
        "AWS Amplify ที่ใช้ TypeScript นิยาม backend ของแอป"
      ],
      "answerIndex": 0,
      "explanation": "**CDK** ให้เขียน IaC ด้วยภาษาโปรแกรม (TypeScript ฯลฯ) ใช้ loop/function/class ได้ และ deploy ทั้ง infra และ app code แล้ว synth เป็น CloudFormation · SAM เน้น serverless และเขียนด้วย YAML ไม่ได้ครอบคลุมทุก resource แบบ CDK · `Fn::ForEach` วนซ้ำใน template ได้แต่ไม่ใช่ภาษาโปรแกรมและไม่มี function/class ให้ reuse · Amplify เน้น backend ของแอปไม่ครอบคลุม VPC/ECS ทั้งชุดแบบ CDK"
    },
    {
      "q": "นักพัฒนารัน `cdk deploy` เป็นครั้งแรกใน AWS account ใหม่ แล้วได้ error ว่า environment ยังไม่ได้ bootstrap ทั้งที่ IAM user มีสิทธิ์ AdministratorAccess ทีมควรแก้อย่างไร?",
      "options": [
        "รัน cdk synth ใหม่เพื่อสร้าง template แล้วจึง deploy อีกครั้งตามเดิม",
        "รัน cdk bootstrap สำหรับ account และ region นั้นก่อน แล้ว deploy ใหม่",
        "เพิ่มสิทธิ์ cloudformation:* ให้ IAM user เพราะ error นี้มาจาก permission",
        "ใช้ `--require-approval never` ตอน deploy เพื่อข้ามการตรวจ environment"
      ],
      "answerIndex": 1,
      "explanation": "error ว่ายังไม่ได้ bootstrap แปลว่าต้องรัน **`cdk bootstrap`** ซึ่งสร้าง stack **CDKToolkit** (S3, ECR, IAM roles) ใน account/region นั้น · synth แค่สร้าง template ไม่ได้เตรียม resource · ผู้ใช้เป็น admin อยู่แล้ว ปัญหาไม่ใช่ permission · `--require-approval` ควบคุมการถามยืนยันการเปลี่ยน IAM/security ไม่ได้ข้ามการ bootstrap"
    },
    {
      "q": "ทีมมี CDK app ที่ deploy ไปทั้ง account `111122223333` ใน us-east-1 และ ap-southeast-1 รวมสอง environment ที่ยังไม่เคย deploy มาก่อน ต้อง bootstrap อย่างไรให้ deploy ได้ทุกที่?",
      "options": [
        "รัน cdk bootstrap ครั้งเดียวใน us-east-1 เพราะ CDKToolkit ใช้ได้ทุก Region",
        "รัน cdk bootstrap ครั้งเดียวต่อ account แล้ว CDK จะสร้าง resource ทุก Region เอง",
        "รัน cdk bootstrap แยกสำหรับแต่ละ account/region ที่จะ deploy",
        "รัน cdk bootstrap เฉพาะ Region ที่มี Lambda asset เพราะ Region อื่นไม่ต้องใช้"
      ],
      "answerIndex": 2,
      "explanation": "ต้อง bootstrap **แยกทุกคู่ account + region** ที่จะ deploy เพราะ CDKToolkit stack เป็น resource ของแต่ละ environment · bootstrap ใน Region เดียวไม่ครอบคลุม Region อื่น · bootstrap ต่อ account ไม่ได้ครอบคลุมทุก Region · Region ที่ deploy stack ต้อง bootstrap เสมอเมื่อมี assets หรือใช้ CDK deploy"
    },
    {
      "q": "ทีมสร้าง Lambda ด้วย `lambda.Code.fromAsset('lambda')` และ Docker image asset ใน CDK app เดียวกัน ผู้ดูแลต้องการทราบว่า asset ทั้งสองชนิดถูกอัปโหลดไปไว้ที่ใดหลัง `cdk deploy` ข้อใดถูกต้อง?",
      "options": [
        "โค้ด Lambda ไปที่ ECR repository และ Docker image ไปที่ S3 bucket ของ CDKToolkit",
        "ทั้งสองไปที่ S3 bucket ของ CDKToolkit เพราะ CDK เก็บ asset ทุกชนิดไว้ใน S3",
        "ทั้งสองถูก inline เข้าไปใน CloudFormation template ที่ synth ออกมาโดยตรง",
        "โค้ด Lambda ไปที่ S3 bucket และ Docker image ไปที่ ECR repository ของ CDKToolkit"
      ],
      "answerIndex": 3,
      "explanation": "**file/Lambda code assets → S3 bucket** และ **Docker image assets → ECR repository** ซึ่งสร้างตอน bootstrap (CDKToolkit) · สลับกันผิดชนิด · image ไม่ได้ถูกเก็บใน S3 · template ไม่ inline asset แต่อ้างถึง location ของ asset (ขนาด template และ CloudFormation จึงไม่รับ)"
    },
    {
      "q": "นักพัฒนาต้องการสร้าง S3 bucket ใน CDK ที่เปิด versioning และ encryption โดยเขียนโค้ดน้อยที่สุด และให้ได้ default ที่ปลอดภัยพร้อม helper เช่น `grantRead()` ควรใช้ construct ระดับใด?",
      "options": [
        "L2 construct เช่น s3.Bucket",
        "L1 construct เช่น s3.CfnBucket",
        "L3 construct (pattern) เช่น ApplicationLoadBalancedFargateService",
        "Custom Resource ที่เรียก S3 API สร้าง bucket เอง"
      ],
      "answerIndex": 0,
      "explanation": "**L2** (curated) มี **default ที่ปลอดภัย** และ helper methods เช่น `grantRead()` ลด boilerplate เป็นระดับที่ใช้บ่อยที่สุด · L1 (`Cfn*`) ไม่มี default ต้องตั้ง property เองและไม่มี helper · L3 เป็น pattern รวมหลาย resource ไม่ใช่ bucket เดี่ยว · Custom Resource ต้องเขียนโค้ด Lambda เองและไม่มี helper ซึ่งตรงข้ามกับเขียนโค้ดน้อยที่สุด"
    },
    {
      "q": "ทีมต้องการควบคุม property ทุกตัวของ AWS::S3::Bucket ที่ CDK L2 ยังไม่เปิดให้ตั้ง โดยยังอยู่ใน CDK app เดิม และยอมเขียนโค้ดเพิ่มเอง ควรใช้อะไร?",
      "options": [
        "L2 construct ที่มี helper methods ครบถ้วนและมี default ที่ปลอดภัยให้ ที่ซ่อน property ไว้",
        "L1 construct ที่ชื่อขึ้นต้นด้วย Cfn เช่น CfnBucket ซึ่งแมป 1:1 กับ CloudFormation",
        "L3 construct (pattern) ที่รวมหลาย resource เป็น architecture สำเร็จรูปไว้แล้ว",
        "Construct จาก Construct Hub ซึ่งต้อง publish ผ่าน AWS Construct Library เสมอ"
      ],
      "answerIndex": 1,
      "explanation": "**L1 (`Cfn*`)** แมป 1:1 กับ CloudFormation resource ต้องกำหนดทุก property เอง จึงควบคุมได้ละเอียดสุด · L2 ซ่อนบาง property ไว้ภายใต้ default · L3 รวมหลาย resource ลดการควบคุมระดับ property · Construct Hub เป็นแหล่งของชุมชน ไม่ใช่ระดับ abstraction ที่ให้ property ครบ"
    },
    {
      "q": "ทีมต้องการ deploy Fargate service หลัง Application Load Balancer พร้อม cluster, task definition และ listener ด้วยโค้ดไม่กี่บรรทัดใน CDK ยอมรับการปรับแต่งได้น้อยลง ควรใช้ construct ระดับใด?",
      "options": [
        "L1 construct ของ ECS, ELB และ EC2 แต่ละตัวที่ขึ้นต้นด้วย Cfn",
        "L2 construct ของ ecs.Cluster แล้วสร้างทุก resource ที่เกี่ยวข้องแยกกัน",
        "L3 construct (pattern) เช่น ApplicationLoadBalancedFargateService",
        "ใช้ L2 construct `ecs.FargateService` ตัวเดียวซึ่งสร้าง load balancer และ listener ให้ในตัว"
      ],
      "answerIndex": 2,
      "explanation": "**L3 (Patterns)** รวมหลาย resource เป็นสถาปัตยกรรมสำเร็จรูป deploy ได้ในไม่กี่บรรทัด แลกกับการปรับแต่งที่น้อยลง · L1 ต้องเขียนทุก property เอง · L2 ต้องประกอบ resource เองหลายตัว · `ecs.FargateService` เป็น L2 ที่ไม่สร้าง load balancer ให้เอง"
    },
    {
      "q": "นักพัฒนาเห็นโค้ด CDK ที่ใช้ `new s3.CfnBucket(this, 'Logs', {...})` และต้องอธิบายให้เพื่อนร่วมทีมว่า construct ระดับนี้ต่างจากระดับอื่นอย่างไร ข้อใดถูกต้อง?",
      "options": [
        "เป็น L2 ที่มี default ที่ปลอดภัยและมี helper เช่น grantRead อยู่ในตัวเสมอ",
        "เป็น L3 ที่รวมหลาย resource ไว้ใน construct เดียวสำหรับ architecture สำเร็จรูป ที่ซ่อน property",
        "เป็น L1 ที่มี helper เช่น grantRead เหมือน L2 แต่ไม่มี default ที่ปลอดภัย",
        "เป็น L1 ที่ไม่มี default และต้องตั้ง property เองทั้งหมด ส่วน grantRead เป็นของ L2"
      ],
      "answerIndex": 3,
      "explanation": "ชื่อที่ขึ้นต้นด้วย **`Cfn`** เป็น **L1** เสมอ แมป 1:1 กับ CloudFormation ไม่มี default ต้องระบุ property เอง ส่วน helper เช่น `grantRead/grantWrite` เป็นของ **L2** · ไม่ใช่ L2 หรือ L3 · L1 ไม่มี helper อย่าง grantRead"
    },
    {
      "q": "ทีมต้องการดูว่า CDK app ที่แก้ไขแล้วจะเปลี่ยน resource อะไรใน stack ที่ deploy อยู่ **ก่อนสั่ง deploy จริง** เพื่อตรวจสอบ เช่น resource ที่จะถูกแทนที่หรือลบ ควรใช้คำสั่งใด?",
      "options": [
        "cdk diff (ดูความต่างก่อน deploy)",
        "cdk synth (สร้าง template)",
        "cdk doctor (ตรวจ environment)",
        "cdk ls (แสดงรายการ stack)"
      ],
      "answerIndex": 0,
      "explanation": "**`cdk diff`** เปรียบเทียบ stack ปัจจุบันกับที่ deploy ไปแล้วและแสดงสิ่งที่จะเปลี่ยน · `cdk synth` สร้าง CloudFormation template ไม่ได้เทียบกับ stack ที่ deploy · `cdk doctor` ตรวจปัญหาของ environment/โปรเจกต์ในเครื่อง · `cdk ls` แสดงรายการ stack ใน app"
    },
    {
      "q": "ทีมต้องการเห็น CloudFormation template ที่ CDK app สร้างขึ้น เพื่อส่งให้ทีม security รีวิว **โดยไม่ deploy อะไรขึ้น AWS** และไม่ต้องใช้สิทธิ์เปลี่ยน resource ควรรันคำสั่งใด?",
      "options": [
        "cdk deploy --method prepare-change-set (สร้าง change set โดยไม่ execute)",
        "cdk synth (สร้าง template ใน cdk.out)",
        "cdk bootstrap (เตรียม environment)",
        "cdk destroy (ลบ stack ออกจาก AWS)"
      ],
      "answerIndex": 1,
      "explanation": "**`cdk synth`** สังเคราะห์โค้ดเป็น CloudFormation template (เก็บใน `cdk.out`) โดยไม่ deploy · `cdk deploy --method prepare-change-set` สร้าง change set ใน AWS จริง ซึ่งขัดกับเงื่อนไขไม่ deploy อะไรขึ้น AWS · `cdk bootstrap` สร้าง resource ใน account · `cdk destroy` ลบ stack"
    },
    {
      "q": "นักพัฒนาต้องการวนแก้โค้ดของ Lambda ใน CDK แล้วเห็นผลบน AWS ทันทีโดยไม่ต้องสั่ง deploy ใหม่ทุกครั้ง ใน **dev account เท่านั้น** ควรใช้คำสั่งใด?",
      "options": [
        "cdk deploy --all ซึ่ง deploy ทุก stack ใหม่ทุกครั้งที่บันทึกไฟล์โดยอัตโนมัติ",
        "cdk import ซึ่งนำโค้ดที่แก้ไขเข้า stack ผ่าน CloudFormation resource import",
        "cdk watch ซึ่งเฝ้าดูไฟล์และ deploy เร็วด้วย hotswap",
        "cdk deploy --hotswap ที่อัปเดตฟังก์ชันตรง ๆ แต่ต้องสั่งรันเองทุกครั้งที่แก้โค้ด"
      ],
      "answerIndex": 2,
      "explanation": "**`cdk watch`** เฝ้าดูไฟล์และ deploy อัตโนมัติโดยใช้ **hotswap** เหมาะ **dev เท่านั้น** ไม่ใช้กับ production · `cdk deploy --all` deploy ทุก stack แต่ไม่ได้เฝ้าดูไฟล์ · `cdk import` ใช้นำ resource ที่มีอยู่เข้า stack · `cdk deploy --hotswap` ไม่เฝ้าดูไฟล์ ต้องสั่งเองทุกครั้ง"
    },
    {
      "q": "บริษัทมี S3 bucket ที่สร้างด้วยมือมานานแล้ว ทีมต้องการให้ bucket นี้ถูกจัดการด้วย CDK stack **โดยไม่สร้าง bucket ใหม่และไม่สูญเสียข้อมูล** ควรทำอย่างไร?",
      "options": [
        "เขียน s3.Bucket ใหม่ด้วยชื่อเดียวกันแล้ว cdk deploy ให้ CDK เข้ามาแทนที่ bucket เดิม",
        "รัน cdk bootstrap ชี้ไปที่ bucket เดิมเพื่อให้ CDKToolkit ดูแล bucket นั้นต่อ",
        "ใช้ `Bucket.fromBucketName` ใน stack แล้ว cdk deploy เพื่อให้ CDK เข้ามาจัดการ bucket เดิม",
        "ใช้ cdk import นำ resource ที่มีอยู่แล้วเข้ามาอยู่ใน CDK stack"
      ],
      "answerIndex": 3,
      "explanation": "**`cdk import`** นำ resource ที่มีอยู่เข้า CDK stack โดยใช้ CloudFormation resource import ไม่สร้างใหม่ · สร้าง bucket ชื่อเดียวกันจะชนกับของเดิม ไม่ใช่การรับช่วงดูแล · bootstrap เตรียม S3/ECR/IAM สำหรับ assets ไม่ได้รับช่วง resource · `fromBucketName` แค่อ้างอิง bucket ที่มีอยู่ ไม่ได้ให้ stack จัดการ"
    },
    {
      "q": "ใน CDK app หนึ่ง นักพัฒนาสร้าง construct ด้วย id `'Bucket'` ใน stack `StackA` และสร้าง construct ด้วย id `'Bucket'` อีกครั้งใน stack `StackB` ในแอปเดียวกัน แล้วเกิดความกังวลว่า id ซ้ำจะทำให้ synth ล้มเหลวหรือไม่ ข้อใดถูกต้อง?",
      "options": [
        "ไม่เป็นปัญหา เพราะ id ต้อง unique เฉพาะภายใน scope เดียวกัน",
        "synth ล้มเหลว เพราะ id ของ construct ต้อง unique ทั่วทั้ง App",
        "synth สำเร็จ แต่ CDK จะ merge สอง bucket เป็น resource เดียวกันใน template",
        "synth ล้มเหลว เพราะ id ต้อง unique ในทุก stack ภายใน account เดียวกัน"
      ],
      "answerIndex": 0,
      "explanation": "**id** ของ construct ต้อง unique ภายใน **scope เดียวกัน** เท่านั้น (ไม่ต้อง unique ทั้งแอป) และ CDK ใช้ id สร้าง **logical ID** ให้ · ไม่ต้อง unique ทั้ง App · ไม่มีการ merge resource ข้าม stack · ไม่มีข้อกำหนด unique ระดับ account"
    },
    {
      "q": "ทีมมี CDK app ที่ประกอบด้วย 3 stack (network, data, api) ที่ deploy แยกกันได้ ผู้ดูแลถามว่าหน่วยใดที่ map ตรงกับ CloudFormation stack หนึ่งตัวในโครงสร้าง CDK และ resource ภายในจะถูก provision/อัปเดต/ลบไปด้วยกัน?",
      "options": [
        "App ซึ่งเป็น root construct ที่บรรจุ stack ทั้งหมดไว้ด้วยกัน",
        "Stack ซึ่งเป็นหน่วย deploy ของ CDK",
        "L3 construct ซึ่งรวมหลาย resource เป็น pattern สำเร็จรูป",
        "Construct id ซึ่งใช้สร้าง logical ID ของ resource แต่ละตัว"
      ],
      "answerIndex": 1,
      "explanation": "**Stack** เป็นหน่วย deploy ที่ map ตรงกับ CloudFormation stack หนึ่งตัว และกำหนด account/region ได้ · **App** เป็น root ที่บรรจุหลาย stack ไม่ใช่ stack เดียว · L3 เป็นระดับ abstraction ของ construct ไม่ใช่หน่วย deploy · id เป็นตัวระบุภายใน scope ไม่ใช่ stack"
    },
    {
      "q": "ทีมต้องการตรวจสอบอัตโนมัติใน CI ว่า CDK stack ของตนสร้าง S3 bucket ที่เปิด versioning เสมอ โดย **ไม่ต้อง deploy ขึ้น AWS** ควรเขียน test อย่างไร?",
      "options": [
        "รัน cdk deploy ไปยัง account ทดสอบแล้วตรวจ bucket ด้วย AWS CLI ในขั้นตอน CI และเขียนเงื่อนไขตรวจผลเอง",
        "รัน cdk synth ใน CI แล้วถือว่าผ่านเมื่อคำสั่งจบด้วย exit code 0 โดยไม่ตรวจเนื้อหา template",
        "ใช้ Template.fromStack กับ module assertions แล้วเรียก hasResourceProperties เช็ก Versioning",
        "รัน cdk diff ใน CI แล้ว parse ผลลัพธ์ข้อความเพื่อตรวจการเปิด versioning"
      ],
      "answerIndex": 2,
      "explanation": "ใช้ module **assertions** (`aws-cdk-lib/assertions`) สร้าง `Template.fromStack` แล้ว **fine-grained assertions** อย่าง `hasResourceProperties` โดยไม่ต้อง deploy · deploy ไป account ทดสอบช้า มีค่าใช้จ่ายและไม่ใช่ unit test · synth ที่สำเร็จไม่ได้ยืนยันว่าเปิด versioning · `cdk diff` เทียบกับ stack ที่ deploy ไม่ใช่ assertion ที่เชื่อถือได้"
    },
    {
      "q": "ทีมต้องการ test ที่จะ **fail ทันทีเมื่อ CloudFormation template ที่ synth ออกมาเปลี่ยนไปจากครั้งก่อนโดยไม่ตั้งใจ** ไม่ว่าจะเปลี่ยนที่ property ใด และยอมรับการอัปเดต snapshot เมื่อเปลี่ยนตั้งใจ ควรใช้แบบใด?",
      "options": [
        "Fine-grained assertions ที่ตรวจเฉพาะ property ที่ระบุไว้ใน test ทีละจุด",
        "resourceCountIs เพื่อนับจำนวน resource แต่ละชนิดโดยไม่ตรวจ property",
        "Annotations assertions ที่ตรวจ warning และ error ที่ construct สร้างระหว่าง synth",
        "Snapshot tests ที่เทียบ template ทั้งก้อนกับ snapshot ครั้งก่อน"
      ],
      "answerIndex": 3,
      "explanation": "**Snapshot tests** เก็บ snapshot ของ template แล้วเทียบกับครั้งก่อน ถ้าต่างจะ fail จับการเปลี่ยนที่ไม่ตั้งใจได้ทั้งก้อน · fine-grained ตรวจเฉพาะจุดที่เขียนไว้ การเปลี่ยนที่อื่นหลุดได้ · resourceCountIs นับเฉพาะจำนวน · Annotations ตรวจ warning/error ของ construct ไม่ได้เทียบ template ทั้งก้อน"
    },
    {
      "q": "ทีมต้องการ test ที่ยืนยันเฉพาะว่า Lambda function ที่ CDK สร้างมี `Runtime` เป็น nodejs20.x และไม่อยากให้ test พังทุกครั้งที่ resource อื่นใน stack เปลี่ยน ควรใช้แบบใด?",
      "options": [
        "Fine-grained assertions เช่น template.hasResourceProperties('AWS::Lambda::Function', {...})",
        "Snapshot tests ที่เทียบ template ทั้งก้อนกับ snapshot ที่เก็บไว้ก่อนหน้านี้",
        "cdk diff ใน CI เพื่อตรวจว่า Runtime ไม่เปลี่ยนจากที่ deploy อยู่ใน account ว่าตรงกับที่ตั้งไว้",
        "resourceCountIs('AWS::Lambda::Function', 1) เพื่อยืนยันว่ามี function ตามที่คาด"
      ],
      "answerIndex": 0,
      "explanation": "**Fine-grained assertions** ตรวจเฉพาะ property ที่สนใจ (`hasResourceProperties`) จึงไม่พังเมื่อส่วนอื่นเปลี่ยน · snapshot จะ fail เมื่อ template ส่วนใดก็ตามเปลี่ยน · `cdk diff` เทียบกับ stack ที่ deploy ไม่ใช่ test อัตโนมัติ · resourceCountIs นับจำนวน resource ไม่ได้ตรวจค่า Runtime"
    },
    {
      "q": "ทีมใช้ CDK v1 มานานและพบว่า module ของ AWS แยกเป็นหลาย package ย่อย ผู้ดูแลต้องการย้ายไปยังเวอร์ชันที่ยัง support และใช้ library เดียวรวมทุก service ควรใช้อะไร?",
      "options": [
        "CDK v1 ต่อไป เพราะยังได้รับ support จาก AWS ตามปกติจนถึงปัจจุบัน",
        "CDK v2 ที่รวม construct ของ AWS ไว้ใน package เดียวคือ aws-cdk-lib",
        "CDK v2 แต่ต้องติดตั้งแต่ละ service เป็น package แยกเหมือน CDK v1",
        "CDK for Terraform (CDKtf) เพราะรวม AWS Construct Library ไว้ในชุดเดียว"
      ],
      "answerIndex": 1,
      "explanation": "CDK v1 สิ้นสุด support ตั้งแต่ **1 มิ.ย. 2023** ปัจจุบันใช้ **CDK v2** ที่รวมทุก module ไว้ใน **`aws-cdk-lib`** (ยกเว้น construct ที่ยัง experimental) · CDK v1 ไม่ support แล้ว · v2 ไม่แยก package ต่อ service · CDKtf ใช้กับ Terraform ไม่ใช่การ deploy ผ่าน CloudFormation"
    },
    {
      "q": "ทีมต้องการหา construct สำเร็จรูปจากชุมชนหรือบริษัทอื่น (third-party) เพื่อนำมา reuse ใน CDK app เช่น pattern ที่ไม่มีใน AWS Construct Library และต้องการค้นหาจากที่รวมศูนย์ ควรไปที่ใด?",
      "options": [
        "AWS Serverless Application Repository ที่เก็บ SAM application",
        "AWS CodeArtifact ที่เก็บ private package ขององค์กรเท่านั้น",
        "Construct Hub (constructs.dev)",
        "Amazon ECR Public Gallery ที่เก็บ container image สาธารณะ"
      ],
      "answerIndex": 2,
      "explanation": "**Construct Hub** (constructs.dev) รวม construct จากชุมชนและ third-party ให้ค้นหาและนำมาใช้ซ้ำ · SAR เก็บแอป serverless ของ SAM ไม่ใช่ construct · CodeArtifact เก็บ package ภายในได้ แต่ไม่ใช่ศูนย์รวมของชุมชน · ECR Public เก็บ container image"
    },
    {
      "q": "ทีม DevOps ต้อง deploy CDK app ไปยัง account ของ production ผ่าน profile `prod` ใน ap-southeast-1 และต้องการ bootstrap environment นั้นโดยระบุ account/region ชัดเจนก่อน deploy ครั้งแรก ควรรันคำสั่งใด?",
      "options": [
        "cdk deploy --profile prod aws://111122223333/ap-southeast-1",
        "cdk init --profile prod aws://111122223333/ap-southeast-1",
        "cdk synth --profile prod aws://111122223333/ap-southeast-1",
        "cdk bootstrap --profile prod aws://111122223333/ap-southeast-1"
      ],
      "answerIndex": 3,
      "explanation": "`cdk bootstrap` รับ profile และ environment แบบ `aws://ACCOUNT/REGION` เพื่อเตรียม CDKToolkit stack ใน account/region นั้น · `cdk deploy` ไม่ใช่คำสั่งเตรียม environment · `cdk init` สร้างโปรเจกต์ใหม่ · `cdk synth` สร้าง template และไม่สร้าง resource ใน account"
    },
    {
      "q": "นักพัฒนาตั้งค่าคำสั่งรัน app ของ CDK ไว้ใน `cdk.json` เป็น `\"app\": \"npx ts-node bin/app.ts\"` แต่สำหรับการรันครั้งหนึ่งต้องการใช้คำสั่งอื่นโดยระบุ option ใน command line โดยไม่แก้ไฟล์ ข้อใดถูกต้องเกี่ยวกับลำดับความสำคัญ?",
      "options": [
        "option ที่ระบุใน command line ชนะค่าใน cdk.json",
        "ค่าใน cdk.json ชนะ option ใน command line เสมอ เพราะเป็นไฟล์ของโปรเจกต์",
        "ต้องลบ cdk.json ก่อน เพราะ CDK ไม่รองรับการ override จาก command line",
        "ค่าใน cdk.context.json ชนะทั้ง cdk.json และ command line เพราะเป็น cache"
      ],
      "answerIndex": 0,
      "explanation": "**`cdk.json`** เก็บ config ของโปรเจกต์ (เช่น `app`) และ **option ใน command line ชนะ cdk.json** · ไม่ใช่ cdk.json ที่ชนะเสมอ · ไม่ต้องลบไฟล์ · `cdk.context.json` เป็นที่ cache ค่า context ไม่ได้มีลำดับความสำคัญเหนือกว่า CLI"
    },
    {
      "q": "แอป CDK ของทีมมีหลาย stack และต้องการ synth แล้ว deploy ทุก stack ในแอปด้วยคำสั่งเดียว โดยไม่ต้องระบุชื่อ stack ทีละตัว ควรทำอย่างไร?",
      "options": [
        "รัน cdk deploy โดยไม่ระบุชื่อ stack ซึ่งจะ deploy ทุก stack ที่อยู่ในแอป",
        "รัน cdk deploy --all ซึ่งจะ synth ก่อนแล้ว deploy ทุก stack",
        "รัน cdk bootstrap --all ซึ่งจะ deploy ทุก stack ในแอปไปพร้อมกับ CDKToolkit",
        "รัน cdk ls --all ซึ่งจะ deploy ทุก stack ที่แสดงในรายการ"
      ],
      "answerIndex": 1,
      "explanation": "**`cdk deploy --all`** deploy ทุก stack และ `cdk deploy` จะ **synth ให้เองก่อน** · `cdk deploy` เฉย ๆ ในแอปที่มีหลาย stack จะ error ให้ระบุ stack ที่ต้องการ · `cdk bootstrap` เตรียม environment ไม่ deploy app stack · `cdk ls` แค่แสดงรายการ stack"
    },
    {
      "q": "ทีมกำลังรีวิวความแตกต่างของเครื่องมือและต้องตอบผู้บริหารว่า 'CDK แทนที่ CloudFormation' ได้หรือไม่ เพราะกังวลเรื่อง drift detection และ rollback ข้อใดอธิบายถูกต้อง?",
      "options": [
        "แทนที่ได้ เพราะ CDK ใช้ deployment engine ของตัวเอง จึงไม่มี drift detection ของ CloudFormation และ rollback ต้องทำเองทั้งหมด",
        "แทนที่ได้ แต่ rollback ของ CDK ทำงานผ่าน CodeDeploy แทนที่จะเป็น CloudFormation",
        "ไม่ได้แทนที่ CDK สร้าง CloudFormation template แล้ว deploy ผ่าน CloudFormation จึงยังมี drift detection และ rollback ตามปกติ",
        "ไม่ได้แทนที่ เพราะ CDK ใช้ได้เฉพาะ serverless และต้องใช้ CloudFormation สำหรับ resource อื่น ซึ่งต้องจัดการแยกเองทั้งหมด"
      ],
      "answerIndex": 2,
      "explanation": "CDK เป็นตัวสร้าง template ไม่ใช่ deployment engine ใหม่ ทุก stack จึงเป็น **CloudFormation stack** และมี drift detection, rollback, change set ตามปกติ · CDK ไม่มี engine ของตัวเอง · rollback ผ่าน CloudFormation ไม่ใช่ CodeDeploy · CDK ไม่จำกัดเฉพาะ serverless (นั่นคือ SAM)"
    }
  ],
  "examQuestions": [
    {
      "q": "ทีม platform ของบริษัทฟินเทคต้องสร้างชุดทรัพยากรสำหรับบริการใหม่ประกอบด้วย VPC, ECS service และ Lambda ที่มีโค้ดของตัวเอง โดยต้องสร้าง environment แยกสำหรับ dev, staging และ prod ที่มีค่าต่างกันเล็กน้อย ทีมมีนักพัฒนาที่ถนัด TypeScript และต้องการใช้ตัวแปร loop กับฟังก์ชันเพื่อ reuse ส่วนประกอบ แทนการคัดลอก YAML หลายร้อยบรรทัด ทีม security ยังต้องการให้ผลลัพธ์สุดท้ายเป็น CloudFormation template ที่ review ได้ ควรเลือกเครื่องมือใด?",
      "options": [
        "AWS SAM ซึ่งใช้ YAML สั้นและรองรับ resource ทุกประเภท จึงไม่ต้องเขียนลูปหรือฟังก์ชันเพิ่มเติม",
        "CloudFormation raw template ที่ใช้ Fn::ForEach ผ่าน transform AWS::LanguageExtensions เขียนลูปได้ครบ ไม่ต้องใช้ CDK",
        "AWS SAM ซึ่งแปลง TypeScript เป็น CloudFormation ให้ด้วยคำสั่ง `sam build` โดยไม่ต้องติดตั้ง CDK",
        "AWS CDK ซึ่งเขียนด้วยภาษา TypeScript แล้ว synthesize ออกมาเป็น CloudFormation template"
      ],
      "answerIndex": 3,
      "explanation": "AWS CDK ให้เขียนด้วยภาษาโปรแกรม มี loop และ function ใช้ reuse ได้ แล้ว `cdk synth` ได้ CloudFormation template ที่ review ได้ตรงตามข้อกำหนด · SAM ใช้ YAML/JSON เป็นหลัก ไม่ได้เขียนลูปด้วยภาษา TypeScript และไม่ได้แปลงโค้ด TypeScript · raw CloudFormation ที่ใช้ Fn::ForEach ทำลูปพื้นฐานได้ แต่ไม่ใช่ภาษาโปรแกรมเต็มรูปแบบ (ไม่มี function, ตัวแปร และการ reuse เป็น library แบบ TypeScript) จึงไม่ตรงข้อกำหนด · `sam build` ทำงานกับ SAM template ไม่ได้แปลง TypeScript ให้เป็น CloudFormation"
    },
    {
      "q": "นักพัฒนาเพิ่งเริ่มใช้ CDK และรัน `cdk deploy` ครั้งแรกใน AWS account ใหม่ของทีม แล้วได้ error ว่า environment ยังไม่ได้ bootstrap ทั้งที่ IAM user ที่ใช้มีสิทธิ์ AdministratorAccess ครบทุก service และ template ที่ synth ออกมาไม่มีข้อผิดพลาด ทีมควรดำเนินการอย่างไรเพื่อให้ deploy ผ่าน?",
      "options": [
        "รัน `cdk bootstrap` สำหรับ account และ Region นั้นก่อน แล้วค่อย deploy ใหม่",
        "รัน `cdk synth` ใหม่เพื่อให้ CDK สร้าง template ที่สมบูรณ์ แล้วจึง deploy อีกครั้งด้วยคำสั่งเดิม",
        "เพิ่มสิทธิ์ `cloudformation:*` ให้ IAM user แม้จะมี AdministratorAccess แล้ว เพราะ error นี้มาจากการขาดสิทธิ์ของผู้ใช้",
        "รัน `cdk diff` เพื่อให้ CDK ตรวจสอบความต่างและสร้าง S3 bucket สำหรับ assets ให้อัตโนมัติในรอบเดียวกัน"
      ],
      "answerIndex": 0,
      "explanation": "error นี้หมายถึง environment (account + Region) ยังไม่มี CDKToolkit stack ซึ่งสร้างด้วย `cdk bootstrap` จึงต้องรันก่อน deploy ครั้งแรก · การ synth ใหม่ไม่ได้สร้าง resource ของ bootstrap และ template ที่ถูกต้องอยู่แล้ว · IAM user ที่มี AdministratorAccess ไม่ได้ขาดสิทธิ์ · `cdk diff` เปรียบเทียบความต่างกับ stack ที่ deploy อยู่ ไม่ได้สร้าง bucket ของ assets"
    },
    {
      "q": "ทีมมี CDK app ที่ต้อง deploy ไปยัง account `111122223333` ทั้งใน us-east-1 และ ap-southeast-1 ซึ่งทั้งสอง environment ยังไม่เคยถูก deploy มาก่อนเลย และ CDK app ใช้ Lambda asset กับ Docker image asset ในทั้งสอง Region ทีมต้องการเตรียมสภาพแวดล้อมให้ครบเพื่อให้ `cdk deploy --all` ผ่านได้ทั้งสอง Region ควรทำอย่างไร?",
      "options": [
        "รัน `cdk bootstrap` ครั้งเดียวใน us-east-1 เพราะ CDKToolkit stack ที่สร้างไว้สามารถให้บริการข้าม Region ทั้งหมดได้",
        "รัน `cdk bootstrap` แยกสำหรับแต่ละ account และ Region ที่จะ deploy โดยระบุ `aws://111122223333/<region>` ทีละคู่",
        "รัน `cdk bootstrap` ครั้งเดียวต่อ account แล้ว CDK จะสร้าง CDKToolkit stack และ asset bucket ให้ทุก Region โดยอัตโนมัติ",
        "รัน `cdk bootstrap` เฉพาะ ap-southeast-1 เพราะ us-east-1 เป็น Region ที่ CDK เตรียม CDKToolkit ไว้ให้แล้วในทุก account"
      ],
      "answerIndex": 1,
      "explanation": "bootstrap ต้องทำแยกต่อ account และ Region เพราะ CDKToolkit stack, S3 bucket และ ECR repository เป็น resource ของ environment นั้น ๆ · CDKToolkit ไม่ได้ข้าม Region จึงใช้ของ us-east-1 แทน ap-southeast-1 ไม่ได้ · การ bootstrap ครั้งเดียวต่อ account ไม่ได้สร้าง resource ของทุก Region ให้อัตโนมัติ · CDK ไม่ได้เตรียม CDKToolkit ให้ใน Region ใดไว้ล่วงหน้า ทุก account/Region ที่ deploy ต้อง bootstrap เอง"
    },
    {
      "q": "CDK app ของทีมมีทั้ง Lambda ที่สร้างด้วย `lambda.Code.fromAsset('lambda')` และ Docker image asset ที่ build จากโฟลเดอร์ที่มี Dockerfile เมื่อ `cdk deploy` เสร็จ ผู้ดูแลต้องการทราบว่าไฟล์ของ asset ทั้งสองชนิดถูกอัปโหลดไปไว้ที่ใดในบัญชี เพื่อตั้ง lifecycle rule และ scan image ให้ถูกที่ ข้อใดถูกต้อง?",
      "options": [
        "โค้ด Lambda ถูกอัปโหลดไปยัง ECR repository และ Docker image ถูกอัปโหลดไปยัง S3 bucket ของ CDKToolkit",
        "ทั้งสอง asset ถูกอัปโหลดไปยัง S3 bucket ของ CDKToolkit เพราะ CDK เก็บ asset ทุกชนิดเป็นออบเจ็กต์ใน S3 ชุดเดียว",
        "โค้ด Lambda ถูกอัปโหลดไปยัง S3 bucket และ Docker image ถูก push ไปยัง ECR repository ของ CDKToolkit",
        "ทั้งสอง asset ถูก inline เข้าไปใน CloudFormation template ที่ synth ออกมาโดยตรง จึงไม่มีการอัปโหลดแยก"
      ],
      "answerIndex": 2,
      "explanation": "CDK bundle โค้ด Lambda แล้วอัปโหลดเป็นออบเจ็กต์ใน S3 bucket ของ CDKToolkit และ build Docker image แล้ว push ไปยัง ECR repository ของ CDKToolkit · สลับชนิดจึงผิด เพราะ image ไม่ได้อยู่ใน S3 และโค้ด Lambda ไม่ได้อยู่ใน ECR · การเก็บทุกชนิดไว้ใน S3 เป็นความเข้าใจผิดเพราะ Docker image ต้องเก็บใน registry · asset ไม่ได้ inline ใน template เพราะ template อ้าง location ของ asset แทน"
    },
    {
      "q": "นักพัฒนาต้องการสร้าง S3 bucket ใน CDK สำหรับเก็บรายงานของลูกค้าโดยต้องการเปิด versioning และ encryption ด้วย property ระดับสูงอย่าง `versioned` และ `encryption` ต้องการเขียนโค้ดให้น้อยที่สุด และต้องการ helper เช่น `grantRead()` เพื่อให้ role ของ Lambda อ่าน bucket ได้ในบรรทัดเดียว ทีม platform ต้องการ property แบบ type-safe โดยไม่ต้องรู้ชื่อ property ของ CloudFormation ควรใช้ construct ระดับใด?",
      "options": [
        "L1 construct เช่น `s3.CfnBucket` ที่แมปตรงกับ CloudFormation และต้องตั้ง property ทุกตัวเอง",
        "L3 construct (pattern) เช่น `ApplicationLoadBalancedFargateService` ที่สร้าง architecture สำเร็จรูปรวมหลาย resource",
        "Custom Resource ที่เรียก S3 API โดยตรงเพื่อสร้าง bucket แล้วคืนค่า ARN ให้ stack ใช้งาน",
        "L2 construct เช่น `s3.Bucket` ที่มี property แบบ type-safe, sensible defaults และ helper method"
      ],
      "answerIndex": 3,
      "explanation": "L2 construct เช่น `s3.Bucket` ให้ property สำคัญแบบ type-safe มี sensible defaults และมี helper เช่น `grantRead()` ตรงกับโจทย์ · L1 ไม่มี helper แบบนี้และ default น้อยกว่า ต้องเขียนเองทั้งหมด · L3 เป็น pattern รวมหลาย resource ไม่ใช่ construct ของ bucket เดี่ยว · Custom Resource เป็นวิธีที่ซับซ้อนที่สุดและไม่ได้ให้ helper ของ CDK"
    },
    {
      "q": "ทีมต้องการควบคุม property ของ `AWS::S3::Bucket` บางตัวที่ CDK L2 ยังไม่เปิดให้ตั้งค่าโดยตรงในเวอร์ชันที่ใช้อยู่ แต่ยังต้องการอยู่ใน CDK app เดิมและยอมเขียนโค้ดเพิ่มเองเพื่อส่ง property นั้นเข้า CloudFormation ผู้ดูแลถามว่าควรใช้ construct ระดับใด เพื่อให้ควบคุมได้ตรงกับ resource ที่ CloudFormation รองรับมากที่สุด?",
      "options": [
        "L1 construct ที่ชื่อขึ้นต้นด้วย Cfn เช่น `s3.CfnBucket` ซึ่งแมป 1:1 กับ resource ของ CloudFormation",
        "L2 construct ที่มี helper method ครบถ้วนและซ่อน property ที่ไม่ต้องการไว้ให้ จึงควบคุมได้ตรงกว่าเดิม",
        "L3 construct (pattern) ที่รวม resource หลายตัวเป็น architecture สำเร็จรูป ทำให้ปรับ property รายตัวได้ง่ายที่สุด",
        "construct จาก Construct Hub ซึ่งต้อง publish ผ่าน AWS Construct Library เสมอก่อนจึงจะนำมาใช้ใน app ได้"
      ],
      "answerIndex": 0,
      "explanation": "L1 construct (`Cfn*`) แมป 1:1 กับ CloudFormation resource จึงตั้ง property ใดก็ได้ที่ CloudFormation รองรับ แม้ L2 จะยังไม่เปิด property นั้น · L2 ซ่อนรายละเอียดและไม่เปิดทุก property ตามที่ต้องการ · L3 รวมหลาย resource และปรับ property รายตัวได้ยากกว่า · construct จาก Construct Hub เป็น third-party ไม่ได้ต้อง publish ผ่าน Construct Library และไม่ได้แก้ปัญหาข้อนี้โดยตรง"
    },
    {
      "q": "บริการ API ของทีมต้องการ Fargate service หลัง Application Load Balancer ที่มี cluster, task definition, service และ listener ครบ ทีมต้องการเขียนไม่กี่บรรทัดใน CDK และยอมรับได้ว่าการปรับแต่งรายละเอียดจะน้อยลงเมื่อเทียบกับการประกอบเอง ทีมควรเลือกใช้ construct ระดับใดเพื่อให้ได้สิ่งนี้ตามที่ต้องการ?",
      "options": [
        "L1 construct ของ ECS, ELB และ EC2 แต่ละตัวที่ชื่อขึ้นต้นด้วย Cfn แล้วประกอบ resource ที่เกี่ยวข้องเอง",
        "L3 construct (pattern) เช่น `ApplicationLoadBalancedFargateService` ที่สร้าง resource ที่เกี่ยวข้องให้ครบ",
        "L2 construct ของ `ecs.Cluster` แล้วสร้าง task definition, service และ listener แยกกันทีละตัว",
        "สร้าง CloudFormation template ด้วยมือแล้วนำเข้า CDK ด้วยคำสั่ง `cdk import` เพื่อให้ได้โครงสร้างเดียวกัน"
      ],
      "answerIndex": 1,
      "explanation": "L3 construct (pattern) เช่น `ApplicationLoadBalancedFargateService` สร้าง cluster, task definition, service และ listener ให้ด้วยโค้ดไม่กี่บรรทัด ตรงกับโจทย์ที่ยอมแลกการปรับแต่งกับความเร็ว · L1 ต้องประกอบทุก resource เองและเขียนยาวกว่ามาก · L2 ทำให้ทุก resource แยกกัน ต้องเขียนเองหลายส่วนและไม่ได้สรุปเป็นบรรทัดเดียว · `cdk import` ใช้นำ resource ที่มีอยู่เข้ามาจัดการ ไม่ได้สร้าง architecture ใหม่จาก template"
    },
    {
      "q": "ทีมใช้ CDK สร้าง S3 bucket ใน environment dev ด้วย `s3.Bucket` โดยไม่ตั้งค่า removal policy หลังสั่ง `cdk destroy` ทีมพบว่า stack ถูกลบแต่ bucket ที่มีไฟล์ทดสอบยังค้างอยู่ใน account ทีมต้องการให้ครั้งต่อไป `cdk destroy` ลบ bucket พร้อมไฟล์ในนั้นให้หมด **โดยไม่ต้องลบไฟล์ด้วยมือก่อน** ควรแก้ที่โค้ด CDK อย่างไร?",
      "options": [
        "ตั้ง `removalPolicy: RemovalPolicy.DESTROY` อย่างเดียว เพราะ CloudFormation จะลบไฟล์ใน bucket ให้เองก่อนลบ bucket",
        "ใช้ `cdk destroy --force` ซึ่งทำให้ CloudFormation ลบทั้ง bucket และไฟล์ทั้งหมดโดยไม่ถามยืนยัน",
        "ตั้ง `removalPolicy: RemovalPolicy.DESTROY` ร่วมกับ `autoDeleteObjects: true` ที่ `s3.Bucket`",
        "ตั้ง lifecycle rule ให้ไฟล์หมดอายุใน 1 วันแล้วใช้ `RemovalPolicy.RETAIN` เพื่อให้ bucket ว่างและถูกลบ"
      ],
      "answerIndex": 2,
      "explanation": "`s3.Bucket` มี removal policy เริ่มต้นเป็น RETAIN จึงเหลือ bucket หลัง destroy ต้องตั้ง `RemovalPolicy.DESTROY` และเปิด `autoDeleteObjects: true` ซึ่งให้ custom resource ล้างไฟล์ก่อนลบ bucket · DESTROY อย่างเดียวจะลบ bucket ที่ไม่ว่างไม่ได้ · `--force` ข้ามแค่การถามยืนยัน ไม่เปลี่ยน removal policy · RETAIN คือสิ่งที่ทำให้ bucket ไม่ถูกลบตั้งแต่แรก lifecycle rule ไม่เปลี่ยนผลนี้"
    },
    {
      "q": "ทีมต้องการดูว่า CDK app ที่ถูกแก้ไขแล้วจะเปลี่ยนแปลง resource อะไรบ้างใน stack ที่ deploy อยู่แล้วบน AWS ก่อนสั่ง deploy จริง โดยเฉพาะ resource ที่จะถูกแทนที่หรือถูกลบ เพื่อให้ทีม review ความเสี่ยงได้ก่อนลงมือ ควรใช้คำสั่งใด?",
      "options": [
        "`cdk synth` ซึ่งสร้าง template ใหม่ใน cdk.out และแสดงผลการเปลี่ยนแปลงของทุก resource ทันที",
        "`cdk doctor` ซึ่งตรวจสอบ environment และแสดงรายการ resource ที่กำลังทำงานอยู่ใน stack ปัจจุบัน",
        "`cdk ls` ซึ่งแสดงรายการ stack ทั้งหมดในแอปพร้อมสถานะ drift ของแต่ละ stack",
        "`cdk diff` ซึ่งเปรียบเทียบ template ที่ synth ใหม่กับ stack ที่ deploy อยู่"
      ],
      "answerIndex": 3,
      "explanation": "`cdk diff` เปรียบเทียบ template ที่ synth จาก CDK app กับ stack ที่ deploy อยู่แล้วแสดงความต่างก่อน deploy จริง · `cdk synth` สร้าง template แต่ไม่ได้เปรียบเทียบกับ stack ที่อยู่บน AWS · `cdk doctor` ตรวจ environment ของเครื่องนักพัฒนาไม่ได้ดู resource ของ stack · `cdk ls` แสดงรายชื่อ stack ไม่ได้บอก resource ที่เปลี่ยนหรือ drift"
    },
    {
      "q": "ทีมต้องส่ง CloudFormation template ที่ CDK app สร้างขึ้นให้ทีม security รีวิวก่อนนำไปใช้ โดยต้องไม่ deploy อะไรขึ้น AWS และไม่ต้องใช้สิทธิ์แก้ไข resource ใด ๆ ในบัญชี นักพัฒนาต้องการให้ได้ไฟล์ template ที่สมบูรณ์จากการคอมไพล์โค้ด CDK ครั้งนี้ ควรรันคำสั่งใด?",
      "options": [
        "`cdk synth` ซึ่งสร้าง template ไว้ในโฟลเดอร์ `cdk.out`",
        "`cdk deploy --dry-run` ซึ่งสร้าง template และตรวจสอบโดยไม่เปลี่ยนแปลง resource ใด ๆ บนบัญชี",
        "`cdk bootstrap` ซึ่งเตรียม environment และคืน template ของ CDKToolkit stack ให้ดูในเครื่อง",
        "`cdk destroy` ซึ่งลบ stack ออกจาก AWS และเก็บ template ของ stack ไว้ในโฟลเดอร์ `cdk.out`"
      ],
      "answerIndex": 0,
      "explanation": "`cdk synth` สร้าง CloudFormation template ใน `cdk.out` โดยไม่เรียก AWS เพื่อ deploy จึงตรงกับเงื่อนไข · `cdk deploy --dry-run` ไม่ใช่ option มาตรฐานของ `cdk deploy` · `cdk bootstrap` สร้าง CDKToolkit stack บนบัญชี ซึ่งเป็นการเปลี่ยนแปลง resource ที่โจทย์ห้าม · `cdk destroy` ลบ stack จริงบน AWS ซึ่งอันตรายและขัดกับโจทย์"
    },
    {
      "q": "ทีมกำลังพัฒนา Lambda function ด้วย CDK และต้องการเห็นผลการแก้โค้ดบน AWS ทันทีโดยไม่ต้องรอให้ CloudFormation อัปเดต stack ทุกครั้งที่บันทึกไฟล์ เพื่อให้วนรอบการพัฒนาได้เร็วขึ้น ข้อจำกัดคือทีมจะใช้วิธีนี้ **ใน dev account เท่านั้น** และห้ามใช้กับ production ควรใช้คำสั่งใด?",
      "options": [
        "`cdk deploy --all` ซึ่งจะ deploy ทุก stack ใหม่ทั้งหมดทุกครั้งที่บันทึกไฟล์ และเป็นวิธีที่เร็วที่สุดสำหรับการวนรอบพัฒนา",
        "`cdk watch` ซึ่งเฝ้าดูไฟล์และ deploy การเปลี่ยนแปลงด้วย hotswap เมื่อเป็นไปได้",
        "`cdk import` ซึ่งนำโค้ดที่แก้ไขเข้าไปใน stack ที่อยู่บน AWS ผ่าน resource import ของ CloudFormation โดยตรง",
        "`cdk watch` บน production เพราะ hotswap ปลอดภัยเพียงพอสำหรับ production account เมื่อเปิดใช้ร่วมกับ `--all`"
      ],
      "answerIndex": 1,
      "explanation": "`cdk watch` เฝ้าดูไฟล์และใช้ **hotswap** อัปเดต resource บางประเภท (เช่น Lambda code) ได้เร็ว เหมาะ dev เท่านั้น · `cdk deploy --all` ใช้ CloudFormation ปกติซึ่งช้ากว่าและไม่ได้เฝ้าดูไฟล์อัตโนมัติ · `cdk import` ใช้นำ resource ที่มีอยู่เข้ามาจัดการ ไม่ได้ใช้ push โค้ดที่แก้ไข · hotswap เป็นการแก้ resource นอก CloudFormation จึงไม่เหมาะกับ production และไม่ควรใช้ในบัญชีจริง"
    },
    {
      "q": "บริษัทมี S3 bucket ที่สร้างด้วยมือในคอนโซลมาหลายปีแล้ว และมีข้อมูลสำคัญอยู่เต็มทั้ง bucket ทีมต้องการให้ bucket นี้ถูกจัดการด้วย CDK stack ต่อไปโดย**ไม่สร้าง bucket ใหม่และไม่สูญเสียข้อมูล** ทีมจึงเขียนโค้ด `s3.Bucket` ที่ชื่อเดียวกันไว้แล้ว ควรดำเนินการอย่างไรให้ CDK เข้าควบคุม bucket เดิม?",
      "options": [
        "เขียน `s3.Bucket` ด้วยชื่อเดียวกันแล้ว `cdk deploy` เพื่อให้ CDK แทนที่ bucket เดิมด้วยตัวใหม่ที่มีชื่อเดียวกัน",
        "รัน `cdk bootstrap` โดยชี้ไปที่ bucket เดิม เพื่อให้ CDKToolkit ดูแลและจัดการ bucket นั้นต่อจากนี้",
        "ใช้ `cdk import` เพื่อนำ resource ที่มีอยู่แล้วเข้ามาอยู่ใน CDK stack โดยไม่สร้างใหม่",
        "รัน `cdk synth` แล้วอัปโหลด template ไปแทนที่เนื้อหาใน bucket เดิมโดยตรงเพื่อให้ bucket ถูกควบคุมด้วย template ใหม่"
      ],
      "answerIndex": 2,
      "explanation": "`cdk import` ใช้นำ resource ที่สร้างไว้แล้วเข้าสู่ CDK stack โดยไม่ replace และคงข้อมูลไว้ · การ deploy bucket ชื่อเดิมจะชนกับ bucket ที่มีอยู่หรือทำให้ resource ถูกสร้างใหม่ซึ่งเสี่ยงข้อมูล · `cdk bootstrap` สร้างเฉพาะ CDKToolkit stack ไม่ได้เข้าควบคุม bucket ของผู้ใช้ · การอัปโหลด template ไปที่ bucket เป็นการเขียนไฟล์ ไม่ได้ทำให้ CloudFormation จัดการ bucket นั้น"
    },
    {
      "q": "ใน CDK app หนึ่งมีสอง stack คือ `StackA` และ `StackB` และในแต่ละ stack นักพัฒนาสร้าง construct ชื่อ id ว่า `'Bucket'` ด้วยโค้ดเดียวกัน ทีมกังวลว่า id ที่ซ้ำกันทั้งสองจุดในแอปเดียวกันจะทำให้ `cdk synth` ล้มเหลว หรือ CDK จะรวมสอง bucket เป็น resource เดียว เพื่อตัดสินใจว่าต้องแก้โค้ดหรือไม่ ข้อใดถูกต้อง?",
      "options": [
        "synth ล้มเหลวเพราะ construct id ต้องไม่ซ้ำกันทั่วทั้ง App ไม่ว่าจะอยู่ใน stack หรือ scope ใด",
        "synth สำเร็จแต่ CDK จะรวมสอง bucket เข้าด้วยกันเป็น resource เดียวใน template เพราะ id เดียวกัน",
        "synth ล้มเหลวเพราะ construct id ต้องไม่ซ้ำกันในทุก stack ภายใน account และ Region เดียวกัน",
        "ไม่เป็นปัญหา เพราะ construct id ต้องไม่ซ้ำกันเฉพาะภายใน scope (parent construct) เดียวกันเท่านั้น"
      ],
      "answerIndex": 3,
      "explanation": "construct id ต้องไม่ซ้ำกันเฉพาะภายใน scope ของ parent เดียวกัน เนื่องจาก `StackA` และ `StackB` เป็นคนละ scope จึง synth ได้ตามปกติและได้ resource แยกกัน · การกำหนดว่าต้องไม่ซ้ำทั่ว App ไม่เป็นความจริง · CDK ไม่ได้ merge resource ตามชื่อ id · กฎไม่ได้เกี่ยวกับ account หรือ Region แต่เป็นการตั้งชื่อ construct ภายในโค้ด"
    },
    {
      "q": "ทีมมีแอป CDK ที่ประกอบด้วยสาม stack คือ network, data และ api ซึ่งทั้งหมด deploy แยกกันได้ ผู้ดูแลถามว่าหน่วยใดในโครงสร้าง CDK ที่ map ตรงกับ CloudFormation stack หนึ่งตัวและ resource ทั้งหมดภายในจะถูกสร้าง อัปเดต หรือลบไปพร้อมกัน ทีมต้องการเข้าใจลำดับชั้นให้ถูกก่อนเขียนโค้ดเพิ่ม ข้อใดตอบถูก?",
      "options": [
        "Stack ซึ่งเป็นหน่วย deploy ของ CDK และแปลงเป็น CloudFormation stack หนึ่งตัว",
        "App ซึ่งเป็น root construct ที่บรรจุ stack ทั้งหมดไว้ด้วยกัน และแปลงเป็น CloudFormation stack หนึ่งตัว",
        "L3 construct ซึ่งรวมหลาย resource เป็น pattern สำเร็จรูป และแปลงเป็น CloudFormation stack หนึ่งตัว",
        "Stage ซึ่งเป็นกลุ่มของ stack ที่ deploy เป็นชุดเดียวกัน และแปลงเป็น CloudFormation stack หนึ่งตัว"
      ],
      "answerIndex": 0,
      "explanation": "Stack คือ unit ที่ CDK แปลงเป็น CloudFormation stack หนึ่งตัว และ resource ภายในจะถูกจัดการพร้อมกัน · App เป็น root ที่รวม stack หลายตัว ไม่ได้เป็น stack เดียว · L3 เป็นระดับ construct ไม่ใช่หน่วย deploy · Stage เป็นกลุ่มที่รวมหลาย stack ไม่ใช่ stack เดียว"
    },
    {
      "q": "ทีมต้องการตรวจสอบอัตโนมัติใน CI ว่า CDK stack ของตนสร้าง S3 bucket ที่เปิด versioning เสมอ และต้องการให้การตรวจนี้ไม่ต้อง deploy ขึ้น AWS และไม่ต้องมี credentials ของบัญชีจริงใน pipeline ทีมเขียน test ด้วย Jest ใน TypeScript อยู่แล้ว ควรเขียน test อย่างไร?",
      "options": [
        "รัน `cdk deploy` ไปยัง account ทดสอบใน CI แล้วตรวจ bucket ด้วย AWS CLI พร้อมเขียนเงื่อนไขตรวจผลเอง",
        "ใช้ `Template.fromStack` จากโมดูล `aws-cdk-lib/assertions` แล้วเรียก `hasResourceProperties` เพื่อตรวจ property ของ bucket เช่น VersioningConfiguration",
        "ใช้ `sam local invoke` กับ template ที่ synth ออกมาเพื่อตรวจ property ของ bucket แล้วอ่านผลลัพธ์จากการเรียกนั้น",
        "รัน `cdk diff` ใน CI แล้ว parse ข้อความผลลัพธ์เพื่อตรวจว่ามีการเปิด versioning ใน template หรือไม่"
      ],
      "answerIndex": 1,
      "explanation": "`Template.fromStack` กับ module `assertions` ทำ fine-grained assertion จาก template ที่ synth ได้โดยไม่ deploy และ `hasResourceProperties` ตรวจ property เช่น VersioningConfiguration ได้ตรงโจทย์ · การ deploy ไปบัญชีทดสอบต้องมี credentials และเสียเวลา ขัดกับเงื่อนไข · `sam local invoke` เรียก Lambda ในเครื่องไม่ได้ตรวจ template ของ CDK · `cdk diff` เปรียบเทียบกับ stack ที่ deploy อยู่ ต้องมี credentials และ parse ข้อความไม่ใช่วิธีตรวจ property ที่เสถียร"
    },
    {
      "q": "ทีมต้องการ test ที่จะ fail ทันทีเมื่อ CloudFormation template ที่ CDK synth ออกมาเปลี่ยนจากครั้งก่อนโดยไม่ตั้งใจ ไม่ว่าการเปลี่ยนนั้นจะเกิดกับ property ใดหรือ resource ใดก็ตาม และทีมยอมรับการอัปเดต baseline ได้เมื่อการเปลี่ยนนั้นเป็นการตั้งใจ ทีมควรเลือกการทดสอบแบบใดจากเครื่องมือของ assertions module?",
      "options": [
        "Fine-grained assertions ที่ตรวจเฉพาะ property ที่ระบุไว้ใน test ทีละจุดตามที่ทีมกำหนด",
        "`resourceCountIs` ซึ่งนับจำนวน resource แต่ละชนิดใน template โดยไม่ตรวจ property ของ resource เหล่านั้น",
        "Snapshot tests ที่เทียบ template ทั้งก้อนกับ snapshot ที่เก็บไว้ก่อนหน้า",
        "`cdk doctor` ซึ่งตรวจว่า environment และโปรเจกต์ไม่มีการเปลี่ยนแปลงที่ไม่คาดคิดก่อนการ build"
      ],
      "answerIndex": 2,
      "explanation": "**Snapshot test** เก็บ template ทั้งก้อนแล้วเทียบ จึง fail เมื่อมีการเปลี่ยนแปลงใดก็ตาม และผู้พัฒนาอัปเดต snapshot เมื่อเปลี่ยนตั้งใจ · fine-grained assertion ตรวจเฉพาะ property ที่เขียนไว้ การเปลี่ยนจุดอื่นจึงผ่าน · `resourceCountIs` ตรวจแค่จำนวน resource ไม่เห็น property ที่เปลี่ยน · `cdk doctor` ตรวจ environment ไม่ได้เทียบ template ของแอป"
    },
    {
      "q": "ทีมต้องการ test ที่ยืนยันเฉพาะว่า Lambda function ที่ CDK สร้างมี `Runtime` เป็น `nodejs20.x` และไม่อยากให้ test พังทุกครั้งที่ resource อื่นใน stack เปลี่ยนแปลงโดยไม่เกี่ยวข้อง ทีมจึงต้องเลือกการทดสอบที่โฟกัสเฉพาะ property ที่ต้องการ ควรใช้แบบใด?",
      "options": [
        "Snapshot tests ที่เทียบ template ทั้งก้อนกับ snapshot ที่เก็บไว้ก่อนหน้านี้ เพื่อให้ครอบคลุมทุก property",
        "`cdk diff` ใน CI เพื่อตรวจว่า Runtime ที่ deploy อยู่บน account ตรงกับค่าที่ตั้งไว้ในโค้ด CDK ทุกครั้ง",
        "`sam local invoke` เพื่อยืนยัน Runtime ของ function ผ่านการเรียก function ในเครื่องด้วย event จำลอง",
        "Fine-grained assertions เช่น `template.hasResourceProperties('AWS::Lambda::Function', { Runtime: 'nodejs20.x' })`"
      ],
      "answerIndex": 3,
      "explanation": "fine-grained assertion ตรวจ property ที่ระบุของ resource ชนิดเดียว จึงไม่พังเมื่อ resource อื่นเปลี่ยน · snapshot ทำให้ test พังเมื่อ template เปลี่ยนแม้ไม่เกี่ยวกับ Runtime · `cdk diff` ต้องมี credentials ของ account และเทียบกับ stack ที่ deploy ไม่ใช่การตรวจจากโค้ด · `sam local invoke` เรียก function ในเครื่องซึ่งไม่ได้ยืนยัน property ของ resource ใน template"
    },
    {
      "q": "ทีมเคยใช้ CDK v1 มานาน และพบว่าโมดูลของ AWS แยกเป็นหลาย package ย่อยทำให้จัดการ dependency ยุ่งยาก ผู้ดูแลต้องการย้ายไปยังเวอร์ชันที่ยังได้รับการสนับสนุนและใช้ library เดียวที่รวม construct ของทุก service ไว้ด้วยกัน ทีมต้องการ package ที่ import ได้จากที่เดียว ควรใช้อะไร?",
      "options": [
        "CDK v2 ซึ่งรวม construct ของ AWS ไว้ใน package เดียวคือ `aws-cdk-lib`",
        "CDK v1 ต่อไป เพราะยังได้รับการสนับสนุนจาก AWS ตามปกติและเป็นเวอร์ชันที่ทีมคุ้นเคยอยู่แล้ว",
        "CDK v2 แต่ต้องติดตั้งแต่ละ service เป็น package แยกเหมือนเดิม เพราะ v2 ยังคงโครงสร้างของ v1 ไว้ทุกประการ",
        "CDK for Terraform (CDKtf) เพราะรวม AWS Construct Library ไว้ใน package เดียวสำหรับทุกผู้ให้บริการ cloud"
      ],
      "answerIndex": 0,
      "explanation": "CDK v2 รวม construct ของ AWS ไว้ใน `aws-cdk-lib` package เดียว ตรงกับข้อกำหนด · CDK v1 ได้ end-of-support แล้วจึงไม่ควรใช้ต่อ และแยก package ตาม service · การติดตั้งแยกต่อ service เป็นโครงสร้างของ v1 ไม่ใช่ v2 · CDKtf เป็น framework ของ Terraform ไม่ได้รวม AWS Construct Library"
    },
    {
      "q": "ทีมต้องการหา construct สำเร็จรูปจาก third-party หรือชุมชนที่ไม่มีใน AWS Construct Library เช่น pattern สำหรับ monitoring หรือ pipeline และต้องการค้นหาจากแหล่งที่รวมศูนย์ของ construct ที่ publish ไว้แล้วก่อนจะนำมา reuse ใน CDK app ของบริษัท ทีมควรไปที่ใด?",
      "options": [
        "AWS Serverless Application Repository ซึ่งเก็บ SAM application ที่ใช้กับ CloudFormation โดยตรง",
        "Construct Hub (constructs.dev) ซึ่งเป็นที่รวม construct ของชุมชนและ third-party ให้ค้นหาได้",
        "AWS CodeArtifact ซึ่งเก็บ package ส่วนตัวขององค์กรเท่านั้นและไม่เปิดให้ค้นหาจากภายนอก",
        "Amazon ECR Public Gallery ซึ่งเก็บ container image สาธารณะที่ใช้เป็น base image ของ Docker build"
      ],
      "answerIndex": 1,
      "explanation": "Construct Hub (constructs.dev) เป็นที่รวม construct ของ CDK จากชุมชนและ third-party ให้ค้นหาและใช้ซ้ำ · Serverless Application Repository เก็บ application สำหรับ SAM/CloudFormation ไม่ใช่ construct ของ CDK · CodeArtifact เก็บ package ส่วนตัวขององค์กร ไม่ใช่ที่รวมกลางสำหรับค้นหา construct สาธารณะ · ECR Public Gallery เก็บ container image ไม่ใช่ construct"
    },
    {
      "q": "ทีม DevOps ต้อง deploy CDK app ไปยัง account ของ production ผ่าน profile `prod` ใน Region ap-southeast-1 และต้องการเตรียม environment นั้นให้พร้อมก่อน deploy ครั้งแรกโดยระบุ account และ Region อย่างชัดเจนเพื่อไม่ให้ไปผิดบัญชี ควรรันคำสั่งใด?",
      "options": [
        "`cdk deploy --profile prod aws://111122223333/ap-southeast-1` ซึ่งจะ bootstrap และ deploy ในคำสั่งเดียวกัน",
        "`cdk init --profile prod aws://111122223333/ap-southeast-1` ซึ่งสร้างโปรเจกต์ใหม่และเตรียม environment ให้พร้อมกัน",
        "`cdk bootstrap --profile prod aws://111122223333/ap-southeast-1`",
        "`cdk synth --profile prod aws://111122223333/ap-southeast-1` ซึ่งสร้าง CDKToolkit stack ใน account ที่ระบุก่อนการ deploy"
      ],
      "answerIndex": 2,
      "explanation": "`cdk bootstrap` ระบุ environment ได้ด้วย `aws://account/region` และ `--profile` ชี้ credentials ที่ถูกต้อง ทำให้เตรียม prod ได้โดยไม่ deploy app · `cdk deploy` จะ deploy แอปไม่ได้เตรียม environment ก่อนและต้อง bootstrap ก่อนหากมี asset · `cdk init` สร้างโปรเจกต์ใหม่ไม่ได้เตรียม environment · `cdk synth` สร้าง template ในเครื่องเท่านั้น ไม่ได้สร้าง CDKToolkit stack"
    },
    {
      "q": "นักพัฒนาตั้งค่าคำสั่งรัน app ของ CDK ไว้ใน `cdk.json` เป็น `\"app\": \"npx ts-node bin/app.ts\"` แต่สำหรับการรันครั้งหนึ่งต้องการใช้ไฟล์ entry อีกไฟล์โดยระบุ option ใน command line โดยไม่แก้ไฟล์ `cdk.json` ทีมกำลังตรวจสอบลำดับความสำคัญของการตั้งค่า ข้อใดถูกต้องเกี่ยวกับการ override ระหว่าง command line กับ `cdk.json`?",
      "options": [
        "ค่าใน `cdk.json` ชนะ option ใน command line เสมอ เพราะเป็นไฟล์ตั้งค่าหลักของโปรเจกต์",
        "ต้องลบ `cdk.json` ก่อน เพราะ CDK ไม่รองรับการ override ค่าจาก command line เมื่อมีไฟล์นี้อยู่",
        "ค่าใน `cdk.context.json` ชนะทั้ง `cdk.json` และ command line เพราะเป็นไฟล์ cache ที่ CDK อ่านก่อนเสมอ",
        "option ที่ระบุใน command line (`--app`) ชนะค่าใน `cdk.json` สำหรับการรันนั้น"
      ],
      "answerIndex": 3,
      "explanation": "option `--app` ใน command line ชนะค่าใน `cdk.json` สำหรับการรันครั้งนั้นโดยไม่ต้องแก้ไฟล์ · ค่า `cdk.json` ไม่ได้ชนะ command line เสมอ · CDK รองรับการ override จาก command line จึงไม่ต้องลบไฟล์ · `cdk.context.json` เก็บ context ที่ถูก cache จากการค้นหา ไม่ได้มีลำดับความสำคัญเหนือ command line"
    },
    {
      "q": "ทีมต้องการให้ `cdk deploy` ทำงานกับทุก stack ที่อยู่ในแอปด้วยคำสั่งเดียว โดยไม่ต้องระบุชื่อ stack ทีละตัว และแอปมีหลาย stack ที่มี dependency ระหว่างกัน ทีมไม่ต้องการให้ผู้ใช้ต้อง synth แยกก่อนเอง ควรใช้คำสั่งใดและมีพฤติกรรมอย่างไร?",
      "options": [
        "`cdk deploy --all` ซึ่ง synth ให้ก่อนแล้ว deploy ทุก stack ตามลำดับ dependency",
        "`cdk synth --all` ซึ่ง deploy ทุก stack ขึ้น AWS หลังจากสร้าง template เสร็จในรอบเดียวกัน",
        "`cdk deploy` เฉยๆ โดยไม่ใส่ชื่อ stack ซึ่งจะ deploy ทุก stack ในแอปที่มีหลาย stack ให้เองโดยอัตโนมัติ",
        "`cdk diff --all` ซึ่งเทียบความต่างของทุก stack แล้ว apply change set ให้ทุกรายการโดยอัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "`cdk deploy --all` synth แอปให้ก่อนแล้ว deploy ทุก stack ตามลำดับ dependency โดยไม่ต้องระบุชื่อทีละตัว · `cdk synth --all` สร้าง template เท่านั้นไม่ได้ deploy · `cdk deploy` ที่ไม่ระบุชื่อ stack ใช้ได้เฉพาะแอปที่มี stack เดียว ถ้ามีหลาย stack ต้องระบุชื่อหรือใช้ `--all` · `cdk diff` แสดงความต่างอย่างเดียวไม่ deploy อะไร"
    },
    {
      "q": "ผู้บริหารถามทีมว่า 'CDK แทนที่ CloudFormation แล้วหรือยัง' เพราะกังวลว่าเมื่อใช้ CDK แล้วจะเสีย drift detection และ rollback ของ CloudFormation ไป ทีมต้องตอบให้ถูกต้องก่อนตัดสินใจย้ายระบบที่รันอยู่ ข้อใดอธิบายความสัมพันธ์ระหว่าง CDK กับ CloudFormation ได้ถูกต้อง?",
      "options": [
        "CDK แทนที่ได้เพราะใช้ deployment engine ของตัวเอง จึงไม่มี drift detection ของ CloudFormation และ rollback ต้องทำเองทั้งหมด",
        "CDK ไม่ได้แทนที่ CloudFormation แต่สร้าง CloudFormation template แล้ว deploy ผ่าน CloudFormation จึงยังมี drift detection และ rollback ตามปกติ",
        "CDK แทนที่ได้ แต่ rollback ของ CDK ทำงานผ่าน CodeDeploy แทน CloudFormation ซึ่งเป็นบริการที่ CDK เรียกใช้เสมอ",
        "CDK ไม่ได้แทนที่เพราะใช้ได้เฉพาะ serverless และ resource อื่นต้องจัดการด้วย CloudFormation แยกต่างหากทั้งหมด"
      ],
      "answerIndex": 1,
      "explanation": "CDK synth เป็น CloudFormation template แล้ว deploy ผ่าน CloudFormation ดังนั้น drift detection และ rollback ยังทำงานตามเดิม · CDK ไม่มี deployment engine ของตัวเองสำหรับ resource ทั่วไป · rollback ของ CDK ไม่ได้ผ่าน CodeDeploy · CDK ใช้ได้กับ resource ทุกประเภทที่ CloudFormation รองรับ ไม่ได้จำกัดเฉพาะ serverless"
    }
  ]
};

export default topic;
