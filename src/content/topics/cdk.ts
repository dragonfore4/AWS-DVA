import type { Topic } from "../types";

const topic: Topic = {
  "slug": "cdk",
  "no": "23",
  "title": "AWS CDK",
  "subtitle": "เขียน Infrastructure as Code ด้วยภาษาโปรแกรมจริง แล้ว synthesize เป็น CloudFormation",
  "category": "devtools",
  "icon": "Boxes",
  "summary": "AWS Cloud Development Kit (CDK) ให้คุณนิยาม cloud infrastructure ด้วยภาษาโปรแกรมที่คุ้นเคย (TypeScript, JavaScript, Python, Java, C#, Go) แทนการเขียน YAML/JSON เปล่า ๆ แล้ว synthesize (cdk synth) ออกมาเป็น CloudFormation template เพื่อ deploy หัวข้อนี้ครอบคลุมลำดับชั้น App -> Stack -> Construct, ระดับ Constructs L1/L2/L3, คำสั่ง CDK CLI (init, synth, bootstrap, deploy, diff, destroy), CDK Bootstrapping (CDKToolkit stack ที่สร้าง S3/ECR สำหรับ assets), การ bundle assets ของ Lambda/Docker, การทำ Unit Testing และการเปรียบเทียบ CDK vs CloudFormation vs SAM ซึ่งเป็นจุดที่ออกสอบ DVA-C03 บ่อย",
  "readMin": 14,
  "sections": [
    {
      "id": "cdk-overview",
      "no": "01",
      "title": "AWS CDK คืออะไร (ภาพรวม)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Cloud Development Kit (CDK)** คือ framework สำหรับเขียน **Infrastructure as Code (IaC)** (เขียน infrastructure เป็นโค้ด) โดยใช้ **ภาษาโปรแกรมจริง** แทนการเขียน template เปล่า ๆ"
        },
        {
          "type": "bulletList",
          "items": [
            "เขียนโครงสร้าง infrastructure (เช่น Lambda, S3, DynamoDB, VPC) ด้วยภาษาที่คุ้นเคย",
            "CDK จะ **synthesize** โค้ดเหล่านั้นออกมาเป็น **CloudFormation template (JSON/YAML)**",
            "จากนั้นนำ template ไป deploy ต่อ"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "ภาษาที่รองรับ: **TypeScript**, **JavaScript**, **Python**, **Java**, **C#/.NET**, และ **Go**",
            "ผลลัพธ์สุดท้ายคือ **CloudFormation template** เสมอ",
            "CDK เป็นแค่ตัวสร้าง template ไม่ใช่ deployment engine ใหม่ (การ deploy ยังทำโดย CloudFormation)",
            "ได้ประโยชน์จากภาษาโปรแกรม: ใช้ loop, condition, function, class ได้ และ reuse code ได้",
            "IDE ช่วย autocomplete และตรวจ type ให้",
            "deploy ทั้ง infrastructure (เช่น VPC, IAM) และ application code (เช่น Lambda, Docker container) ได้พร้อมกันในชุดเดียว"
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
          "type": "code",
          "lang": "bash",
          "text": "# 1) สร้าง template ก่อน (ได้ไฟล์ใน cdk.out/)\ncdk synth\n\n# 2) ชี้ SAM CLI ไปที่ template นั้น แล้วเรียก function ตาม logical ID\nsam local invoke -t cdk.out/MyCDKStack.template.json myFunction"
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "ทำไมต้อง synth ก่อน",
          "body": "SAM CLI อ่านได้แค่ template (JSON/YAML) ไม่เข้าใจโค้ด CDK จึงต้องให้ `cdk synth` แปลงโค้ดเป็น template ก่อน"
        },
        {
          "type": "paragraph",
          "text": "**asset** = ไฟล์ที่ต้องแนบไปกับ stack เช่น โค้ด Lambda (หัวข้อ CDK Assets อธิบายเพิ่ม) มีผลต่อการทดสอบด้วย SAM CLI ดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้าโค้ด Lambda เป็น asset CDK จะ copy ไปไว้ใน `cdk.out` ให้",
            "ปิดได้ด้วย `--staging=false` เพื่อให้ SAM CLI อ่านไฟล์ต้นฉบับ (สะดวกตอน debug local)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ตัวช่วยจำสำหรับข้อสอบ ดูคีย์เวิร์ดในโจทย์ แล้วจับคู่กับเครื่องมือตามรายการข้างล่าง (SAM / CDK / CloudFormation)"
        },
        {
          "type": "bulletList",
          "items": [
            "'serverless + YAML + test Lambda locally' -> **SAM**",
            "'เขียนด้วยภาษาโปรแกรม / reuse component / infra ครบทุกอย่าง' -> **CDK**",
            "'control template ทุก property แบบ raw' -> **CloudFormation**"
          ]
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
          "text": "Constructs จาก AWS Construct Library แบ่งเป็น 3 ระดับ ตาม **abstraction** (ระดับที่ซ่อนรายละเอียดไว้ให้เรา)"
        },
        {
          "type": "paragraph",
          "text": "หลักคิดคือ ยิ่งระดับสูงยิ่งสะดวก ยิ่งระดับต่ำยิ่งคุมได้ละเอียด:"
        },
        {
          "type": "bulletList",
          "items": [
            "ระดับสูง = เขียนน้อย ง่าย แต่ปรับแต่งได้น้อยลง",
            "ระดับต่ำ = คุมได้ละเอียด แต่ต้องเขียนเยอะ",
            "นี่คือจุดออกสอบหลักของ CDK"
          ]
        },
        {
          "type": "subCard",
          "title": "L1 Constructs (CFN Resources)",
          "desc": "Constructs ระดับต่ำสุด (ขึ้นต้นด้วย **Cfn**) map ตรง 1:1 กับ CloudFormation resource ต้องกำหนดทุก property เอง — ควบคุมละเอียดสุดแต่เขียนเยอะ"
        },
        {
          "type": "subCard",
          "title": "L2 Constructs (Curated / AWS-curated)",
          "desc": "Constructs ที่ AWS คัดมาให้ มี **ค่า default ที่เหมาะสม** และมี helper method เช่น `bucket.grantRead()` (ให้สิทธิ์อ่านแบบสั้น ๆ) จึงเขียนน้อยลง — ใช้บ่อยที่สุด"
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
            "**AWS Construct Library** = library มาตรฐานที่มาพร้อม CDK (ใน v2 รวมอยู่ใน package เดียวคือ `aws-cdk-lib`) บรรจุ L1/L2/L3 constructs ที่ stable พร้อมใช้งาน production (construct = ชิ้นส่วน infrastructure ที่เขียนเป็นโค้ด; ระดับ L1/L2/L3 อธิบายในหัวข้อก่อนหน้า)",
            "**constructs** เป็น base class ที่ทุก construct สืบทอดมา",
            "แนวคิดนี้เรียกว่า **Construct Programming Model (CPM)** และใช้กับ CDK for Terraform (CDKtf) และ CDK for Kubernetes (CDK8s) ด้วย",
            "**Construct Hub** (constructs.dev) = ที่รวม construct จากชุมชน/third-party ให้ค้นหาและนำมา reuse ได้",
            "สร้าง custom construct ของตัวเองได้ด้วย **composition** คือประกอบ construct ระดับล่างหลายตัวเข้าด้วยกัน",
            "แล้ว publish ให้ทีมอื่นใช้ได้เหมือน library ทั่วไป"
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
              "cdk migrate",
              "สร้าง **CDK app ใหม่** จาก template, stack ที่ deploy แล้ว หรือ resource ที่มีอยู่ในบัญชี (ได้ stack เดียว และเป็น **L1 construct เท่านั้น**) — ต่างจาก `cdk import` ที่เอา resource เข้า CDK app ที่มีอยู่"
            ],
            [
              "cdk drift",
              "ตรวจ drift (resource จริงไม่ตรงกับที่ CDK/CloudFormation กำหนด) ของ stack ที่ deploy ด้วย CDK"
            ],
            [
              "cdk context / metadata / docs",
              "จัดการค่า context ที่ cache (`cdk.context.json`) / ดู metadata ของ stack / เปิดเอกสาร"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "นอกจากตารางคำสั่ง ยังมีไฟล์และพฤติกรรมของ CLI ที่ควรรู้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**cdk synth** สร้าง template ไว้ในโฟลเดอร์ **cdk.out**",
            "**`cdk.json`** เก็บ config ของโปรเจกต์ เช่น คำสั่งรัน app `\"app\": \"npx ts-node bin/app.ts\"`",
            "option ที่ระบุใน command line จะ **ชนะ** `cdk.json`",
            "`cdk deploy` ทำ **synth ให้เองก่อน** ส่วน environment ต้อง **bootstrap** ก่อนหากมี assets",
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
            "**S3 bucket** = เก็บ assets เช่น Lambda code bundle และไฟล์ขนาดใหญ่",
            "**ECR repository** = เก็บ Docker image ที่ build แล้ว",
            "**IAM roles** = สิทธิ์สำหรับ deploy และ publish assets",
            "Environment = account + region หนึ่งคู่ ต้อง bootstrap **แยกกัน** ทุกคู่ที่จะ deploy",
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
          "body": "กับดักข้อสอบ: ถ้า deploy แล้วเจอ error ทำนอง 'environment ... has not been bootstrapped' สาเหตุคือ **ยังไม่ได้รัน `cdk bootstrap`** ใน account/region นั้น"
        },
        {
          "type": "paragraph",
          "text": "เมื่อเจอ error นี้ ให้แยกจากปัญหาอื่นให้ออก:"
        },
        {
          "type": "bulletList",
          "items": [
            "ไม่ใช่ปัญหา IAM permission หรือ synth",
            "ต้อง bootstrap **แยกทุก account/region**"
          ]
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
          "text": "**Assets** คือไฟล์ที่ต้องส่งไปพร้อมกับ stack เช่น โค้ด Lambda, Docker image หรือไฟล์ static CDK จะอัปโหลดไปเก็บในที่ที่สร้างไว้ตอน bootstrap"
        },
        {
          "type": "bulletList",
          "items": [
            "**Lambda code / file assets** -> CDK bundle และอัปโหลดไปที่ **S3 bucket** ของ CDKToolkit",
            "**Docker image assets** -> เตรียมโฟลเดอร์ที่มี **Dockerfile** แล้วใช้ `DockerImageAsset` (module `aws-ecr-assets`) CDK จะ build image และ push ไปที่ **ECR repository** ของ CDKToolkit",
            "ส่งค่าให้ขั้นตอน build ของ Docker ได้ด้วย `buildArgs`",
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
          "desc": "เก็บ **snapshot** ของ CloudFormation template ไว้เป็นต้นแบบ แล้วเทียบกับ template ที่ synth ใหม่ ถ้าต่างจะ fail ช่วยจับการเปลี่ยนแปลงที่ไม่ตั้งใจ"
        },
        {
          "type": "paragraph",
          "text": "ใน test ต้องสร้างวัตถุ `Template` ก่อน จึงจะตรวจ template ได้ มี 2 วิธีสร้าง:"
        },
        {
          "type": "bulletList",
          "items": [
            "`Template.fromStack(stack)` = สร้าง Template จาก stack ที่เขียนด้วย CDK",
            "`Template.fromString(text)` = สร้าง Template จาก template ที่เขียนไว้นอก CDK (เช่น ไฟล์ YAML เดิม)"
          ]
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
      "title": "สรุปจุดออกสอบ DVA-C03",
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
      "q": "A fintech company's platform team must build a set of resources for a new service consisting of a VPC, an Amazon ECS service, and a Lambda function with its own code. Separate dev, staging, and prod environments are required, with slightly different values for each. The team's developers are proficient in TypeScript and want to use variables, loops, and functions to reuse components instead of copying hundreds of lines of YAML. The security team also requires that the final output be a CloudFormation template that can be reviewed. Which tool should the team choose?",
      "options": [
        "AWS SAM, which uses concise YAML and supports every resource type, so no additional loops or functions need to be written",
        "A raw CloudFormation template that uses Fn::ForEach through the AWS::LanguageExtensions transform, which provides complete looping without needing CDK",
        "AWS SAM, which converts TypeScript into CloudFormation with the `sam build` command without needing to install CDK",
        "AWS CDK, writing in TypeScript and synthesizing the result into a CloudFormation template"
      ],
      "answerIndex": 3,
      "explanation": "AWS CDK lets you write in a programming language with loops and functions for reuse, and `cdk synth` produces a CloudFormation template that can be reviewed, which meets the requirements · SAM is primarily YAML/JSON, does not provide loops in TypeScript, and does not convert TypeScript code · A raw CloudFormation template with Fn::ForEach handles basic loops but is not a full programming language (no functions, variables, or library-style reuse as in TypeScript), so it does not meet the requirement · `sam build` works with SAM templates and does not convert TypeScript into CloudFormation"
    },
    {
      "q": "A developer has just started using CDK and runs `cdk deploy` for the first time in the team's new AWS account. The command returns an error saying that the environment has not been bootstrapped, even though the IAM user has AdministratorAccess for every service and the synthesized template has no errors. What should the team do to make the deployment succeed?",
      "options": [
        "Run `cdk bootstrap` for that account and Region first, and then deploy again",
        "Run `cdk synth` again so that CDK produces a complete template, and then deploy again with the same command",
        "Add `cloudformation:*` permissions to the IAM user even though it already has AdministratorAccess, because the error comes from missing user permissions",
        "Run `cdk diff` so that CDK checks the differences and automatically creates the S3 bucket for assets in the same run"
      ],
      "answerIndex": 0,
      "explanation": "This error means the environment (account and Region) does not yet have the CDKToolkit stack, which is created by `cdk bootstrap`, so it must be run before the first deployment · Running synth again does not create the bootstrap resources, and the template is already valid · An IAM user with AdministratorAccess is not missing permissions · `cdk diff` compares against a deployed stack and does not create the assets bucket"
    },
    {
      "q": "A team has a CDK app that must be deployed to account `111122223333` in both us-east-1 and ap-southeast-1. Neither environment has ever been deployed to, and the CDK app uses a Lambda asset and a Docker image asset in both Regions. The team wants to prepare the environments so that `cdk deploy --all` succeeds in both Regions. What should they do?",
      "options": [
        "Run `cdk bootstrap` once in us-east-1, because the CDKToolkit stack it creates can serve all Regions",
        "Run `cdk bootstrap` separately for each account and Region to be deployed to, specifying `aws://111122223333/<region>` for each pair",
        "Run `cdk bootstrap` once per account, and CDK will automatically create the CDKToolkit stack and asset bucket in every Region",
        "Run `cdk bootstrap` only in ap-southeast-1, because us-east-1 is a Region where CDK has already prepared CDKToolkit in every account"
      ],
      "answerIndex": 1,
      "explanation": "Bootstrapping must be done per account and per Region because the CDKToolkit stack, S3 bucket, and ECR repository are resources of that specific environment · CDKToolkit does not span Regions, so the one in us-east-1 cannot be used in place of ap-southeast-1 · Bootstrapping once per account does not automatically create resources in every Region · CDK does not pre-provision CDKToolkit in any Region, so every account and Region that is deployed to must be bootstrapped by you"
    },
    {
      "q": "A team's CDK app includes a Lambda function created with `lambda.Code.fromAsset('lambda')` and a Docker image asset built from a folder that contains a Dockerfile. After `cdk deploy` completes, an administrator wants to know where the files of both asset types are uploaded in the account, so that lifecycle rules and image scanning can be configured in the right places. Which statement is correct?",
      "options": [
        "The Lambda code is uploaded to the CDKToolkit ECR repository and the Docker image is uploaded to the CDKToolkit S3 bucket",
        "Both assets are uploaded to the CDKToolkit S3 bucket, because CDK stores every kind of asset as objects in a single S3 location",
        "The Lambda code is uploaded to the CDKToolkit S3 bucket and the Docker image is pushed to the CDKToolkit ECR repository",
        "Both assets are inlined directly into the synthesized CloudFormation template, so there is no separate upload"
      ],
      "answerIndex": 2,
      "explanation": "CDK bundles the Lambda code and uploads it as an object in the CDKToolkit S3 bucket, and builds the Docker image and pushes it to the CDKToolkit ECR repository · Swapping the types is wrong because the image is not stored in S3 and the Lambda code is not stored in ECR · Storing everything in S3 is a misunderstanding because a Docker image must be stored in a registry · Assets are not inlined in the template because the template references the asset locations instead"
    },
    {
      "q": "A developer wants to create an S3 bucket in CDK to store customer reports, with versioning and encryption enabled through high-level properties such as `versioned` and `encryption`. The developer wants to write as little code as possible, and wants a helper such as `grantRead()` so that a Lambda role can read the bucket in one line. The platform team wants type-safe properties without needing to know the CloudFormation property names. Which level of construct should be used?",
      "options": [
        "An L1 construct such as `s3.CfnBucket`, which maps directly to CloudFormation and requires setting every property yourself",
        "An L3 construct (pattern) such as `ApplicationLoadBalancedFargateService`, which creates a ready-made architecture combining several resources",
        "A Custom Resource that calls the S3 API directly to create the bucket and returns the ARN for the stack to use",
        "An L2 construct such as `s3.Bucket`, which provides type-safe properties, sensible defaults, and helper methods"
      ],
      "answerIndex": 3,
      "explanation": "An L2 construct such as `s3.Bucket` provides type-safe key properties, sensible defaults, and helpers such as `grantRead()`, which matches the scenario · L1 has no such helpers and fewer defaults, so you write everything yourself · L3 is a pattern that combines several resources and is not a construct for a single bucket · A Custom Resource is the most complex approach and does not provide CDK helpers"
    },
    {
      "q": "A team wants to control certain properties of `AWS::S3::Bucket` that the L2 construct does not yet expose directly in the version being used. The team still wants to stay in the existing CDK app and is willing to write extra code to pass those properties to CloudFormation. The administrator asks which level of construct to use to get control that matches what CloudFormation supports as closely as possible. Which should the team use?",
      "options": [
        "An L1 construct whose name starts with Cfn, such as `s3.CfnBucket`, which maps 1:1 to the CloudFormation resource",
        "An L2 construct with a full set of helper methods that hides the properties you do not want, giving more precise control than before",
        "An L3 construct (pattern) that combines multiple resources into a ready-made architecture, making it easiest to adjust individual properties",
        "A construct from Construct Hub, which must always be published through the AWS Construct Library before it can be used in an app"
      ],
      "answerIndex": 0,
      "explanation": "An L1 construct (`Cfn*`) maps 1:1 to a CloudFormation resource, so you can set any property that CloudFormation supports even if the L2 construct does not yet expose it · L2 hides details and does not expose every property that is needed · L3 combines several resources and makes adjusting individual properties harder · Constructs from Construct Hub are third-party, do not have to be published through the Construct Library, and do not directly solve this problem"
    },
    {
      "q": "A team's API service needs a Fargate service behind an Application Load Balancer, with a cluster, task definition, service, and listener all in place. The team wants to write only a few lines in CDK and accepts having less ability to customize details compared with assembling everything by hand. Which level of construct should the team use to achieve this?",
      "options": [
        "Individual L1 constructs for ECS, ELB, and EC2 whose names start with Cfn, assembling the related resources yourself",
        "An L3 construct (pattern) such as `ApplicationLoadBalancedFargateService`, which creates all the related resources",
        "An L2 `ecs.Cluster` construct, and then creating the task definition, service, and listener separately one by one",
        "Create the CloudFormation template by hand and bring it into CDK with the `cdk import` command to get the same structure"
      ],
      "answerIndex": 1,
      "explanation": "An L3 construct (pattern) such as `ApplicationLoadBalancedFargateService` creates the cluster, task definition, service, and listener in a few lines of code, which fits the scenario of trading customization for speed · L1 requires assembling every resource yourself and is much longer · L2 keeps every resource separate, so you write many parts yourself and cannot summarize it in one statement · `cdk import` is used to bring in existing resources and does not create a new architecture from a template"
    },
    {
      "q": "A team used CDK to create an S3 bucket in the dev environment with `s3.Bucket` and did not set a removal policy. After running `cdk destroy`, the team found that the stack was deleted but the bucket containing test files remained in the account. The team wants the next `cdk destroy` to delete the bucket along with all its files **without manually deleting the files first**. How should the CDK code be changed?",
      "options": [
        "Set only `removalPolicy: RemovalPolicy.DESTROY`, because CloudFormation will delete the files in the bucket itself before deleting the bucket",
        "Use `cdk destroy --force`, which makes CloudFormation delete both the bucket and all files without asking for confirmation",
        "Set `removalPolicy: RemovalPolicy.DESTROY` together with `autoDeleteObjects: true` on `s3.Bucket`",
        "Set a lifecycle rule to expire files in 1 day and use `RemovalPolicy.RETAIN` so that the bucket becomes empty and gets deleted"
      ],
      "answerIndex": 2,
      "explanation": "`s3.Bucket` has a default removal policy of RETAIN, which is why the bucket remained after destroy, so you must set `RemovalPolicy.DESTROY` and enable `autoDeleteObjects: true`, which uses a custom resource to empty the files before the bucket is deleted · DESTROY alone cannot delete a non-empty bucket · `--force` only skips the confirmation prompt and does not change the removal policy · RETAIN is what keeps the bucket from being deleted in the first place, and a lifecycle rule does not change that result"
    },
    {
      "q": "A team wants to see which resources a modified CDK app would change in a stack that is already deployed on AWS, before running the actual deployment, especially resources that would be replaced or deleted, so that the team can review the risk first. Which command should the team use?",
      "options": [
        "`cdk synth`, which generates a new template in cdk.out and immediately shows the changes for every resource",
        "`cdk doctor`, which checks the environment and lists the resources currently running in the stack",
        "`cdk ls`, which lists all stacks in the app along with the drift status of each stack",
        "`cdk diff`, which compares the newly synthesized template with the deployed stack"
      ],
      "answerIndex": 3,
      "explanation": "`cdk diff` compares the template synthesized from the CDK app with the deployed stack and shows the differences before the actual deployment · `cdk synth` generates a template but does not compare it with the stack on AWS · `cdk doctor` checks the developer's machine environment and does not look at stack resources · `cdk ls` lists stack names and does not show changed resources or drift"
    },
    {
      "q": "A team needs to give the CloudFormation template generated by a CDK app to the security team for review before use. Nothing may be deployed to AWS and no permission to modify any resource in the account may be required. The developer wants the complete template file produced by compiling the CDK code. Which command should be run?",
      "options": [
        "`cdk synth`, which produces the template in the `cdk.out` folder",
        "`cdk deploy --dry-run`, which generates the template and validates it without changing any resources in the account",
        "`cdk bootstrap`, which prepares the environment and returns the CDKToolkit stack template to view locally",
        "`cdk destroy`, which deletes the stack from AWS and keeps the stack's template in the `cdk.out` folder"
      ],
      "answerIndex": 0,
      "explanation": "`cdk synth` produces the CloudFormation template in `cdk.out` without calling AWS to deploy anything, which matches the requirement · `cdk deploy --dry-run` is not a standard option of `cdk deploy` · `cdk bootstrap` creates the CDKToolkit stack in the account, which is a resource change that the scenario prohibits · `cdk destroy` actually deletes the stack on AWS, which is dangerous and contrary to the scenario"
    },
    {
      "q": "A team is developing a Lambda function with CDK and wants to see code changes on AWS immediately, without waiting for CloudFormation to update the stack every time a file is saved, to speed up the development loop. The constraint is that the team will use this approach **in the dev account only** and it must never be used in production. Which command should the team use?",
      "options": [
        "`cdk deploy --all`, which redeploys every stack in full each time a file is saved and is the fastest method for a development loop",
        "`cdk watch`, which monitors files and deploys changes using hotswap when possible",
        "`cdk import`, which brings the modified code into the stack on AWS directly through CloudFormation resource import",
        "`cdk watch` on production, because hotswap is safe enough for a production account when combined with `--all`"
      ],
      "answerIndex": 1,
      "explanation": "`cdk watch` monitors files and uses **hotswap** to update certain resource types (such as Lambda code) quickly, and is suitable for dev only · `cdk deploy --all` uses regular CloudFormation, which is slower and does not watch files automatically · `cdk import` is used to bring existing resources under management and is not for pushing modified code · Hotswap modifies resources outside CloudFormation, so it is not suitable for production and should not be used in a live account"
    },
    {
      "q": "A company has an S3 bucket that was created manually in the console years ago and is full of important data. The team wants this bucket to be managed by a CDK stack going forward **without creating a new bucket and without losing data**. The team has already written `s3.Bucket` code with the same name. What should they do so that CDK takes control of the existing bucket?",
      "options": [
        "Write `s3.Bucket` with the same name and run `cdk deploy` so that CDK replaces the existing bucket with a new one of the same name",
        "Run `cdk bootstrap` pointing at the existing bucket so that CDKToolkit takes over managing that bucket from now on",
        "Use `cdk import` to bring the existing resource into the CDK stack without re-creating it",
        "Run `cdk synth` and upload the template directly over the contents of the existing bucket so that the bucket is controlled by the new template"
      ],
      "answerIndex": 2,
      "explanation": "`cdk import` brings an already-created resource into a CDK stack without replacing it and keeps the data · Deploying a bucket with the same name would conflict with the existing bucket or cause the resource to be created anew, which puts the data at risk · `cdk bootstrap` creates only the CDKToolkit stack and does not take control of a user's bucket · Uploading a template into a bucket just writes a file and does not make CloudFormation manage that bucket"
    },
    {
      "q": "A CDK app contains two stacks, `StackA` and `StackB`, and in each stack a developer creates a construct with the id `'Bucket'` using the same code. The team is worried that the duplicate id in the same app will make `cdk synth` fail, or that CDK will merge the two buckets into a single resource, and wants to decide whether the code needs to change. Which statement is correct?",
      "options": [
        "Synth fails because a construct id must be unique across the entire App, regardless of which stack or scope it is in",
        "Synth succeeds but CDK merges the two buckets into a single resource in the template because they have the same id",
        "Synth fails because a construct id must be unique across all stacks within the same account and Region",
        "It is not a problem, because a construct id only needs to be unique within the same scope (parent construct)"
      ],
      "answerIndex": 3,
      "explanation": "A construct id must be unique only within the scope of the same parent, and because `StackA` and `StackB` are different scopes, synth works normally and produces separate resources · The claim that ids must be unique across the whole App is not true · CDK does not merge resources by id · The rule has nothing to do with accounts or Regions and is about naming constructs within the code"
    },
    {
      "q": "A team has a CDK app consisting of three stacks, network, data, and api, all of which can be deployed independently. An administrator asks which unit in the CDK structure maps to exactly one CloudFormation stack, so that all resources inside it are created, updated, or deleted together. The team wants to understand the hierarchy correctly before writing more code. Which answer is correct?",
      "options": [
        "A Stack, which is the unit of deployment in CDK and is translated into one CloudFormation stack",
        "An App, which is the root construct that contains all the stacks together and is translated into one CloudFormation stack",
        "An L3 construct, which combines several resources into a ready-made pattern and is translated into one CloudFormation stack",
        "A Stage, which is a group of stacks deployed as one set and is translated into one CloudFormation stack"
      ],
      "answerIndex": 0,
      "explanation": "A Stack is the unit that CDK translates into one CloudFormation stack, and the resources inside it are managed together · An App is the root that contains multiple stacks and is not a single stack · L3 is a construct level and not a unit of deployment · A Stage is a group that contains several stacks, not a single stack"
    },
    {
      "q": "A team wants an automated check in CI that its CDK stack always creates an S3 bucket with versioning enabled. The check must not deploy anything to AWS and must not require real account credentials in the pipeline. The team already writes Jest tests in TypeScript. How should the test be written?",
      "options": [
        "Run `cdk deploy` to a test account in CI, check the bucket with the AWS CLI, and write your own conditions to evaluate the result",
        "Use `Template.fromStack` from the `aws-cdk-lib/assertions` module and call `hasResourceProperties` to check the bucket's properties, such as VersioningConfiguration",
        "Use `sam local invoke` with the synthesized template to check the bucket's properties and read the result of that invocation",
        "Run `cdk diff` in CI and parse the output text to check whether versioning is enabled in the template"
      ],
      "answerIndex": 1,
      "explanation": "`Template.fromStack` with the `assertions` module performs fine-grained assertions on the synthesized template without deploying, and `hasResourceProperties` can check properties such as VersioningConfiguration, which matches the scenario · Deploying to a test account requires credentials and takes time, which conflicts with the requirements · `sam local invoke` runs a Lambda function locally and does not check a CDK template · `cdk diff` compares against a deployed stack, needs credentials, and parsing its text is not a stable way to check properties"
    },
    {
      "q": "A team wants a test that fails immediately whenever the CloudFormation template synthesized by CDK changes unintentionally from the previous run, regardless of which property or resource changed, and the team accepts updating the baseline when a change is intentional. Which type of test from the assertions module's tooling should the team choose?",
      "options": [
        "Fine-grained assertions that check only the specific properties named in the test, one at a time, as the team defines them",
        "`resourceCountIs`, which counts the resources of each type in the template without checking the resources' properties",
        "Snapshot tests that compare the entire template with a previously stored snapshot",
        "`cdk doctor`, which checks that the environment and project have no unexpected changes before the build"
      ],
      "answerIndex": 2,
      "explanation": "A **snapshot test** stores the whole template and compares against it, so it fails on any change and the developer updates the snapshot when the change is intentional · A fine-grained assertion checks only the properties that are written, so changes elsewhere pass · `resourceCountIs` checks only the number of resources and does not see changed properties · `cdk doctor` checks the environment and does not compare the app's template"
    },
    {
      "q": "A team wants a test that confirms only that the Lambda function created by CDK has a `Runtime` of `nodejs20.x`, and does not want the test to break every time an unrelated resource in the stack changes. The team therefore needs a test that focuses on only the property it cares about. Which type should be used?",
      "options": [
        "Snapshot tests that compare the entire template with a previously stored snapshot, so that every property is covered",
        "`cdk diff` in CI to check every time that the Runtime deployed in the account matches the value set in the CDK code",
        "`sam local invoke` to confirm the function's Runtime by invoking the function locally with a simulated event",
        "Fine-grained assertions such as `template.hasResourceProperties('AWS::Lambda::Function', { Runtime: 'nodejs20.x' })`"
      ],
      "answerIndex": 3,
      "explanation": "A fine-grained assertion checks specified properties of a single resource type, so it does not break when other resources change · A snapshot makes the test fail whenever the template changes, even if the change is unrelated to Runtime · `cdk diff` requires account credentials and compares against the deployed stack rather than checking from code · `sam local invoke` runs the function locally, which does not confirm the properties of the resource in the template"
    },
    {
      "q": "A team has used CDK v1 for a long time and finds that the AWS modules are split into many small packages, which makes dependency management cumbersome. The administrator wants to move to a version that is still supported and uses a single library containing the constructs of every service. The team wants a package that can be imported from one place. What should the team use?",
      "options": [
        "CDK v2, which consolidates the AWS constructs into a single package, `aws-cdk-lib`",
        "Stay on CDK v1, because it is still supported by AWS as normal and is the version the team is already familiar with",
        "CDK v2, but install each service as a separate package as before, because v2 keeps the structure of v1 in every respect",
        "CDK for Terraform (CDKtf), because it includes the AWS Construct Library in a single package for every cloud provider"
      ],
      "answerIndex": 0,
      "explanation": "CDK v2 consolidates the AWS constructs into the single `aws-cdk-lib` package, which matches the requirement · CDK v1 has reached end of support, so it should not continue to be used, and it splits packages by service · Installing each service separately is the v1 structure, not v2 · CDKtf is a Terraform framework and does not include the AWS Construct Library"
    },
    {
      "q": "A team wants to find ready-made third-party or community constructs that are not in the AWS Construct Library, such as patterns for monitoring or pipelines, and wants to search a central place of already-published constructs before reusing them in the company's CDK app. Where should the team go?",
      "options": [
        "AWS Serverless Application Repository, which stores SAM applications that work directly with CloudFormation",
        "Construct Hub (constructs.dev), a central place to search community and third-party constructs",
        "AWS CodeArtifact, which stores only an organization's private packages and is not open to external search",
        "Amazon ECR Public Gallery, which stores public container images used as base images for Docker builds"
      ],
      "answerIndex": 1,
      "explanation": "Construct Hub (constructs.dev) is a place that gathers CDK constructs from the community and third parties to search and reuse · The Serverless Application Repository stores applications for SAM and CloudFormation, not CDK constructs · CodeArtifact stores an organization's private packages and is not a central place for searching public constructs · ECR Public Gallery stores container images, not constructs"
    },
    {
      "q": "A DevOps team must deploy a CDK app to the production account through the `prod` profile in the ap-southeast-1 Region, and wants to prepare that environment before the first deployment by specifying the account and Region explicitly so that nothing goes to the wrong account. Which command should be run?",
      "options": [
        "`cdk deploy --profile prod aws://111122223333/ap-southeast-1`, which bootstraps and deploys in the same command",
        "`cdk init --profile prod aws://111122223333/ap-southeast-1`, which creates a new project and prepares the environment at the same time",
        "`cdk bootstrap --profile prod aws://111122223333/ap-southeast-1`",
        "`cdk synth --profile prod aws://111122223333/ap-southeast-1`, which creates the CDKToolkit stack in the specified account before deployment"
      ],
      "answerIndex": 2,
      "explanation": "`cdk bootstrap` can target an environment with `aws://account/region`, and `--profile` points to the correct credentials, so prod can be prepared without deploying the app · `cdk deploy` deploys the app and does not prepare the environment first, and bootstrapping is required beforehand if there are assets · `cdk init` creates a new project and does not prepare an environment · `cdk synth` only generates templates locally and does not create the CDKToolkit stack"
    },
    {
      "q": "A developer configured the command to run the CDK app in `cdk.json` as `\"app\": \"npx ts-node bin/app.ts\"`, but for one run wants to use a different entry file by specifying an option on the command line without editing `cdk.json`. The team is checking the precedence of settings. Which statement about overriding between the command line and `cdk.json` is correct?",
      "options": [
        "The value in `cdk.json` always takes precedence over command-line options, because it is the project's main configuration file",
        "You must delete `cdk.json` first, because CDK does not support overriding values from the command line when this file exists",
        "The value in `cdk.context.json` takes precedence over both `cdk.json` and the command line, because it is a cache file that CDK always reads first",
        "An option specified on the command line (`--app`) takes precedence over the value in `cdk.json` for that run"
      ],
      "answerIndex": 3,
      "explanation": "The `--app` option on the command line takes precedence over the value in `cdk.json` for that run, without editing the file · The values in `cdk.json` do not always take precedence over the command line · CDK supports overriding from the command line, so the file does not need to be deleted · `cdk.context.json` stores context cached from lookups and has no precedence over the command line"
    },
    {
      "q": "A team wants `cdk deploy` to operate on every stack in the app with a single command, without specifying stack names one by one. The app has several stacks with dependencies between them, and the team does not want users to have to synthesize separately first. Which command should be used, and how does it behave?",
      "options": [
        "`cdk deploy --all`, which synthesizes first and then deploys every stack in dependency order",
        "`cdk synth --all`, which deploys every stack to AWS after the templates are generated in the same run",
        "Plain `cdk deploy` with no stack name, which automatically deploys every stack in an app that has several stacks",
        "`cdk diff --all`, which compares the differences for every stack and then automatically applies the change sets for every one"
      ],
      "answerIndex": 0,
      "explanation": "`cdk deploy --all` synthesizes the app first and then deploys every stack in dependency order without needing individual names · `cdk synth --all` only generates templates and does not deploy · `cdk deploy` without a stack name works only for an app with a single stack, and if there are several stacks you must name them or use `--all` · `cdk diff` only shows differences and deploys nothing"
    },
    {
      "q": "An executive asks the team, \"Has CDK replaced CloudFormation?\", because they are worried that using CDK means losing CloudFormation's drift detection and rollback. The team must answer correctly before deciding to migrate a running system. Which statement correctly describes the relationship between CDK and CloudFormation?",
      "options": [
        "CDK replaces it because it uses its own deployment engine, so there is no CloudFormation drift detection and rollback must be handled entirely by you",
        "CDK does not replace CloudFormation; it generates CloudFormation templates and deploys through CloudFormation, so drift detection and rollback still work as usual",
        "CDK replaces it, but CDK's rollback works through CodeDeploy instead of CloudFormation, which is a service that CDK always calls",
        "CDK does not replace it because it works only with serverless, and other resources must be managed with CloudFormation entirely separately"
      ],
      "answerIndex": 1,
      "explanation": "CDK synthesizes to a CloudFormation template and deploys through CloudFormation, so drift detection and rollback work as before · CDK has no deployment engine of its own for general resources · CDK's rollback does not go through CodeDeploy · CDK works with every resource type that CloudFormation supports and is not limited to serverless"
    }
  ]
};

export default topic;
