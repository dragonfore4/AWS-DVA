import type { Topic } from "../types";

const topic: Topic = {
  "slug": "sam",
  "no": "22",
  "title": "AWS SAM — Serverless Application Model",
  "subtitle": "Serverless Application Model",
  "category": "devtools",
  "icon": "PackageCheck",
  "summary": "SAM extension ของ CloudFormation: Transform, resource types, Globals, Policy Templates, SAM CLI, CodeDeploy canary/linear, SAM vs CDK",
  "readMin": 10,
  "sections": [
    {
      "id": "sam-overview",
      "no": "01",
      "title": "SAM คืออะไร & ความสัมพันธ์กับ CloudFormation",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS SAM (Serverless Application Model)** คือ framework แบบ **open-source** สำหรับสร้าง **serverless application** บน AWS (Lambda, API Gateway, DynamoDB, Step Functions ฯลฯ)"
        },
        {
          "type": "paragraph",
          "text": "จุดสำคัญ: SAM เป็น **extension ของ CloudFormation** ไม่ใช่บริการแยก เราเขียน template สั้น ๆ แบบ serverless แล้ว SAM จะ **transform** ให้เป็น CloudFormation resource เต็มรูปแบบตอน deploy"
        },
        {
          "type": "paragraph",
          "text": "template (ไฟล์ YAML/JSON ที่อธิบายว่าจะสร้าง resource อะไรบ้าง) ทุกไฟล์ต้องมีบรรทัด **Transform: AWS::Serverless-2016-10-31**"
        },
        {
          "type": "paragraph",
          "text": "บรรทัด Transform นี้บอก CloudFormation ว่าไฟล์นี้เขียนด้วยไวยากรณ์ย่อของ SAM ให้ช่วยขยายก่อนสร้างจริง"
        },
        {
          "type": "bulletList",
          "items": [
            "บรรทัดนี้คือ **CloudFormation macro** (ตัวช่วยที่แปลง template ก่อนสร้าง resource) ที่ขยาย SAM syntax ให้เป็น resource จริงหลายตัว",
            "ตัวอย่าง: Function 1 ตัว กลายเป็น Lambda function + IAM Role + Log Group + API Gateway"
          ]
        },
        {
          "type": "code",
          "text": "AWSTemplateFormatVersion: '2010-09-09'\nTransform: AWS::Serverless-2016-10-31   # บรรทัดบังคับของ SAM\nDescription: Hello SAM\n\nResources:\n  HelloFunction:\n    Type: AWS::Serverless::Function\n    Properties:\n      CodeUri: hello/        # local path ตอน dev\n      Handler: app.handler\n      Runtime: nodejs20.x\n      Events:\n        Api:\n          Type: Api\n          Properties:\n            Path: /hello\n            Method: get",
          "lang": "yaml"
        },
        {
          "type": "paragraph",
          "text": "สรุปสิ่งที่ควรจำจากตัวอย่างด้านบนเกี่ยวกับ Transform และความสัมพันธ์กับ CloudFormation"
        },
        {
          "type": "bulletList",
          "items": [
            "**Transform: AWS::Serverless-2016-10-31** = ค่าคงที่ ต้องจำเป๊ะ (วันที่ 2016-10-31)",
            "SAM ใช้ **engine ของ CloudFormation** ทั้งหมด: stack, change set, rollback",
            "ผสม **raw CloudFormation resource** (resource แบบ CloudFormation ปกติ ไม่ใช่แบบย่อของ SAM) กับ SAM resource ในไฟล์เดียวได้",
            "ผลลัพธ์สุดท้ายคือ **CloudFormation stack** เสมอ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าข้อสอบถาม syntax ที่ทำให้ CloudFormation รู้ว่าเป็น SAM template ให้ตอบ **Transform: AWS::Serverless-2016-10-31** เสมอ และจำว่า SAM = superset ของ CloudFormation ที่ย่อความ",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "sam-cli",
      "no": "02",
      "title": "SAM CLI — Workflow หลัก",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**SAM CLI** เป็นเครื่องมือ command-line สำหรับ init, build, package, deploy และ test ในเครื่อง ลำดับ workflow มาตรฐานที่ต้องจำคือ **build -> package -> deploy**"
        },
        {
          "type": "paragraph",
          "text": "ตารางนี้สรุปว่าแต่ละคำสั่งทำอะไรในลำดับนั้น และไฟล์ `samconfig.toml` (ไฟล์เก็บค่า deploy ที่ตอบไว้แล้ว) ช่วยให้ครั้งต่อไปไม่ต้องตอบซ้ำ"
        },
        {
          "type": "comparison",
          "headers": [
            "คำสั่ง",
            "หน้าที่"
          ],
          "rows": [
            [
              "sam init",
              "สร้าง scaffold โปรเจกต์จาก starter template (เลือก runtime, package type Zip/Image)"
            ],
            [
              "sam build",
              "คอมไพล์โค้ด + ติดตั้ง dependencies เป็น artifact ใน .aws-sam/"
            ],
            [
              "sam package",
              "zip artifact แล้วอัปขึ้น **S3** (หรือ image ขึ้น ECR) + เขียน CodeUri ใหม่ชี้ S3"
            ],
            [
              "sam deploy --guided",
              "interactive wizard ถามค่า (stack/region/S3/capabilities) แล้วสร้าง/อัปเดต **CloudFormation stack** บันทึก samconfig.toml"
            ],
            [
              "sam logs --tail",
              "ดึง CloudWatch Logs ของ Lambda แบบ real-time"
            ]
          ]
        },
        {
          "type": "code",
          "text": "# เริ่มโปรเจกต์ใหม่\nsam init\n\n# build แล้ว deploy แบบ interactive ครั้งแรก\nsam build\nsam deploy --guided   # ถาม stack name, region, S3 bucket, confirm changeset\n\n# ครั้งต่อไป deploy ได้เลย (อ่านค่าเดิมจาก samconfig.toml)\nsam deploy\n\n# tail log\nsam logs --stack-name my-stack --name MyFunction --tail",
          "lang": "bash"
        },
        {
          "type": "heading",
          "text": "Lambda แบบ container image (Dockerfile)"
        },
        {
          "type": "paragraph",
          "text": "ถ้า function ใช้ `PackageType: Image` (แพ็กเป็น container image แทน zip) ต้องมี **Dockerfile** และบอก SAM ว่าอยู่ที่ไหนในส่วน `Metadata` ของ function"
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "HelloWorldFunction:\n  Type: AWS::Serverless::Function\n  Properties:\n    PackageType: Image\n  Metadata:\n    Dockerfile: Dockerfile      # ชื่อไฟล์ Dockerfile\n    DockerContext: ./hello_world # โฟลเดอร์ที่มี Dockerfile\n    DockerTag: v1                # (ไม่บังคับ) tag ของ image"
        },
        {
          "type": "paragraph",
          "text": "เมื่อใช้ container image ขั้นตอนของแต่ละคำสั่งจะต่างจาก zip เล็กน้อย ดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "`sam build` ใช้ Docker build image ในเครื่อง",
            "`sam deploy` push image ขึ้น **ECR** ให้ (สร้าง repository ให้ถ้าจำเป็น) แล้ว deploy ผ่าน CloudFormation",
            "function แบบ zip ที่มี dependency แบบ native ใช้ `sam build --use-container` เพื่อ build ใน container ที่เหมือน Lambda ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "sam deploy รุ่นใหม่รวมขั้น package ให้ในตัว (ใส่ --resolve-s3 ให้สร้าง/ใช้ managed bucket อัตโนมัติ) แต่ในเชิงแนวคิดข้อสอบ ลำดับยังเป็น build -> package -> deploy"
        },
        {
          "type": "heading",
          "text": "ความสัมพันธ์ของคำสั่ง SAM กับ CloudFormation CLI"
        },
        {
          "type": "paragraph",
          "text": "คำสั่ง SAM เกือบทั้งหมดเป็นตัวห่อ (wrapper) ของคำสั่ง CloudFormation ที่คุณอาจเคยเห็นแล้ว จึงมีกฎที่ต้องจำเรื่องสิทธิ์ด้วย"
        },
        {
          "type": "bulletList",
          "items": [
            "**`sam package` = `aws cloudformation package`** และ **`sam deploy` = `aws cloudformation deploy`** — template SAM คือ CloudFormation ที่มี **`Transform: AWS::Serverless-2016-10-31`**",
            "deploy template ที่สร้าง IAM role ต้องใส่ **`--capabilities CAPABILITY_IAM`** (หรือ `CAPABILITY_NAMED_IAM`) = ยืนยันกับ CloudFormation ว่ายอมให้สร้าง/แก้ IAM เพราะเป็นสิทธิ์ที่อันตราย",
            "**`sam publish`** เผยแพร่แอปขึ้น **Serverless Application Repository (SAR)** (แหล่งรวมแอป serverless ที่แชร์/นำกลับมาใช้ได้)"
          ]
        },
        {
          "type": "subCard",
          "title": "sam sync และ SAM Accelerate",
          "desc": "**`sam sync`** เป็นส่วนหนึ่งของ **SAM Accelerate** ใช้ส่งการแก้ไขในเครื่องขึ้น AWS ให้เร็ว โดยไม่ต้องรัน sam build + sam deploy ทุกครั้ง"
        },
        {
          "type": "paragraph",
          "text": "`sam sync` เลือกวิธีส่งขึ้น AWS ตามสิ่งที่คุณแก้ ถ้าแก้โค้ดจะลัดผ่าน CloudFormation ถ้าแก้ template จะผ่านปกติ"
        },
        {
          "type": "bulletList",
          "items": [
            "แก้ **เฉพาะโค้ด** (เช่น Lambda function/layer) = เรียก **API ของบริการนั้นโดยตรง ไม่ผ่าน CloudFormation** จึงเร็วมาก (แต่ stack อาจเกิด drift)",
            "แก้ **โครงสร้าง (infrastructure)** ใน template = deploy ผ่าน **CloudFormation** ตามปกติ"
          ]
        },
        {
          "type": "heading",
          "text": "ตัวเลือก (flag) ของ sam sync"
        },
        {
          "type": "paragraph",
          "text": "flag เหล่านี้ใช้กำหนดว่าจะ sync อะไรและตอนไหน ใช้คู่กับ `--stack-name` ที่จำเป็นเสมอ"
        },
        {
          "type": "bulletList",
          "items": [
            "**`--watch`** — รันค้างไว้ ทำ CloudFormation deployment ครั้งแรก แล้วคอยดูไฟล์ที่เปลี่ยน",
            "ใน `--watch` ถ้าแก้โค้ด = ส่งผ่าน service API, ถ้าแก้ template = ส่งผ่าน CloudFormation",
            "**`--code`** — ซิงก์เฉพาะ code resource (Lambda function/layer, API Gateway, Step Functions state machine) ผ่าน service API ไม่อัปเดต CloudFormation stack",
            "ใช้คู่กันได้: `sam sync --code --watch`",
            "**`--resource`** — เลือกซิงก์ตาม **ชนิด** resource เช่น `--resource AWS::Serverless::Function` (ต้องใช้กับ `--code`, ใส่ซ้ำได้หลายครั้ง)",
            "**`--resource-id`** — เลือกซิงก์ตาม **logical ID** ของ resource เช่น `--resource-id HelloWorldFunction` (ต้องใช้กับ `--code`, ใส่ซ้ำได้หลายครั้ง)",
            "`--stack-name` เป็นตัวเลือกที่จำเป็นของ `sam sync`"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "ใช้กับ dev/test เท่านั้น",
          "body": "เอกสาร AWS แนะนำให้ใช้ `sam sync` กับ **development stack** เท่านั้น (CLI จะให้ยืนยันก่อนรัน) เพราะการอัปเดตผ่าน service API ทำให้ stack ไม่ตรงกับ CloudFormation (drift) ส่วน **production** ให้ใช้ `sam deploy` หรือ CI/CD pipeline"
        }
      ]
    },
    {
      "id": "resource-types",
      "no": "03",
      "title": "SAM Resource Types ที่ต้องรู้",
      "blocks": [
        {
          "type": "paragraph",
          "text": "SAM มี resource type เฉพาะที่ขึ้นต้นด้วย **AWS::Serverless::** ซึ่งย่อ resource หลายตัวให้เหลือสั้น แต่ละตัว map ไปยัง service ที่ต่างกัน"
        },
        {
          "type": "subCard",
          "title": "AWS::Serverless::Function",
          "desc": "สร้าง **Lambda function** + IAM execution role + trigger (ถ้ามี Events)"
        },
        {
          "type": "paragraph",
          "text": "**Events** คือส่วนที่บอกว่าอะไรจะไปเรียก function (trigger) และ property อื่นกำหนดการทำงานของ function"
        },
        {
          "type": "bulletList",
          "items": [
            "Events รองรับหลาย Type: Api, HttpApi, S3, SNS, SQS, Schedule, DynamoDB, Kinesis ฯลฯ",
            "property สำคัญ: Runtime (ภาษา/เวอร์ชันที่รันโค้ด), Handler (ฟังก์ชันที่ Lambda เรียกเป็นจุดเริ่ม), MemorySize, Timeout, Policies (สิทธิ์ IAM), AutoPublishAlias, DeploymentPreference (สองตัวหลังอธิบายในหัวข้อ CodeDeploy)"
          ]
        },
        {
          "type": "subCard",
          "title": "AWS::Serverless::Api",
          "desc": "สร้าง **API Gateway REST API (v1)** feature เยอะ เช่น API keys/usage plans, request validation, WAF เต็มรูปแบบ มักถูกสร้างให้อัตโนมัติเมื่อ Function มี Event Type: Api"
        },
        {
          "type": "subCard",
          "title": "AWS::Serverless::HttpApi",
          "desc": "สร้าง **API Gateway HTTP API (v2)** ราคา **ถูกกว่า** และ **latency ต่ำกว่า** เหมาะ proxy ไป Lambda แบบง่ายๆ feature น้อยกว่า REST API"
        },
        {
          "type": "subCard",
          "title": "AWS::Serverless::SimpleTable",
          "desc": "สร้าง **DynamoDB table** แบบ minimal (กำหนด primary key) เหมาะ use case ง่าย ถ้าต้องการ GSI/LSI/streams ขั้นสูงให้ใช้ AWS::DynamoDB::Table ตรงๆ"
        },
        {
          "type": "subCard",
          "title": "AWS::Serverless::StateMachine",
          "desc": "สร้าง **Step Functions state machine** กำหนด definition + role + logging ได้"
        },
        {
          "type": "subCard",
          "title": "AWS::Serverless::Application",
          "desc": "นำเข้า **nested application จาก SAR** หรือ template อื่น โดยอ้าง Location/ApplicationId"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Event Type ใน Function เป็นตัวกำหนด trigger เช่น Type: Schedule = EventBridge cron, Type: S3 = object event, Type: Api = REST API Gateway, Type: HttpApi = HTTP API v2"
        },
        {
          "type": "heading",
          "text": "ใช้ SAM กับ DynamoDB"
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่างนี้แสดงวิธีเลือก resource สำหรับตาราง และวิธีต่อ table เข้ากับ function ให้ครบทั้งสิทธิ์และชื่อ table"
        },
        {
          "type": "bulletList",
          "items": [
            "**SAM กับ DynamoDB**: ตารางง่าย ๆ (primary key เดียว ไม่มี index/stream) ใช้ `AWS::Serverless::SimpleTable`",
            "ถ้าต้องการ GSI (Global Secondary Index = index ทางเลือกสำหรับ query ด้วย key อื่น) หรือ Streams (บันทึกการเปลี่ยนแปลงของ item) ให้ใช้ `AWS::DynamoDB::Table` ปกติ",
            "ให้ function เข้าถึง table ด้วย **Policy Template** เช่น `DynamoDBCrudPolicy`",
            "ส่งชื่อ table เข้า function ผ่าน **Environment Variables** ด้วย `!Ref`",
            "ตัวอย่างอ้างอิง: `Environment: Variables: TABLE_NAME: !Ref MyTable`"
          ]
        }
      ]
    },
    {
      "id": "globals-policies",
      "no": "04",
      "title": "Globals Section & Policy Templates",
      "blocks": [
        {
          "type": "heading",
          "text": "Globals — ลดการเขียนซ้ำ"
        },
        {
          "type": "paragraph",
          "text": "**Globals** section ใช้กำหนดค่า **default ที่ resource หลายตัวใช้ร่วมกัน** รองรับ **Function, Api, HttpApi, SimpleTable** เช่นตั้ง Runtime/MemorySize/Timeout ของทุก Function ครั้งเดียว แล้ว resource แต่ละตัวยัง **override** ได้"
        },
        {
          "type": "code",
          "text": "Globals:\n  Function:\n    Runtime: nodejs20.x\n    Timeout: 30\n    MemorySize: 256\n    Environment:\n      Variables:\n        TABLE_NAME: !Ref MyTable\n  Api:\n    Cors: \"'*'\"",
          "lang": "yaml"
        },
        {
          "type": "heading",
          "text": "Policy Templates — IAM แบบ least-privilege สำเร็จรูป"
        },
        {
          "type": "paragraph",
          "text": "**Policy Templates** คือชุด IAM permission สำเร็จรูปที่ AWS scope ไว้แล้ว ใช้ใน property **Policies** ของ Function แค่ระบุชื่อ table/bucket ก็ได้สิทธิ์ที่จำเป็นแบบ **least-privilege** โดยไม่ต้องเขียน IAM policy เอง"
        },
        {
          "type": "code",
          "text": "MyFunction:\n  Type: AWS::Serverless::Function\n  Properties:\n    Handler: app.handler\n    Policies:\n      - DynamoDBCrudPolicy:\n          TableName: !Ref MyTable\n      - S3ReadPolicy:\n          BucketName: my-bucket\n      - SQSSendMessagePolicy:\n          QueueName: !GetAtt MyQueue.QueueName",
          "lang": "yaml"
        },
        {
          "type": "paragraph",
          "text": "ชื่อ template ตั้งตามบริการและระดับสิทธิ์ (Crud = สร้าง/อ่าน/แก้/ลบ, Read = อ่านอย่างเดียว) ตัวอย่างที่ควรรู้"
        },
        {
          "type": "bulletList",
          "items": [
            "ตัวอย่าง template สำหรับ DynamoDB: **DynamoDBCrudPolicy**, **DynamoDBReadPolicy**",
            "ตัวอย่างสำหรับ S3: **S3ReadPolicy**, **S3CrudPolicy**",
            "ตัวอย่างสำหรับ SQS: **SQSPollerPolicy** (poll SQS: ReceiveMessage/DeleteMessage/ChangeMessageVisibility), **SQSSendMessagePolicy**",
            "ตัวอย่างสำหรับ SNS / Lambda: **SNSPublishMessagePolicy**, **LambdaInvokePolicy**",
            "ลดความเสี่ยงให้สิทธิ์เกินจำเป็น (over-permissive)",
            "ยังใช้ raw IAM policy / managed policy ARN ผสมได้"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ที่ถามว่า 'จะให้ Lambda เข้าถึง DynamoDB table แบบ least-privilege โดยเขียนน้อยที่สุด' คำตอบมักคือ **Policy Templates (เช่น DynamoDBCrudPolicy)** ไม่ใช่การแนบ managed policy แบบ FullAccess",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "codedeploy-traffic",
      "no": "05",
      "title": "SAM + CodeDeploy: Gradual / Canary Deployment",
      "blocks": [
        {
          "type": "paragraph",
          "text": "SAM ผสานกับ **CodeDeploy** (บริการ deploy อัตโนมัติ) เพื่อทำ **traffic shifting** ของ Lambda คือค่อย ๆ ย้ายผู้ใช้จาก version เก่าไป version ใหม่ ลดความเสี่ยงเมื่อ deploy version ใหม่ มี 2 ส่วนสำคัญที่ต้องตั้งร่วมกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**AutoPublishAlias** — สั่งให้ SAM publish Lambda **version ใหม่** (สำเนาโค้ดที่แก้ไขไม่ได้) ทุกครั้งที่ deploy และชี้ **alias** (ชื่อเรียกที่ชี้ไป version ใดก็ได้ เช่น `live`) ไปที่ version นั้น (จำเป็นต้องมีก่อน shift traffic ได้)",
            "**DeploymentPreference** — กำหนด **รูปแบบ** การ shift traffic (Type) และ Hooks สำหรับ validation"
          ]
        },
        {
          "type": "code",
          "text": "MyFunction:\n  Type: AWS::Serverless::Function\n  Properties:\n    Handler: app.handler\n    Runtime: nodejs20.x\n    AutoPublishAlias: live        # จำเป็น! สร้าง version + alias\n    DeploymentPreference:\n      Type: Canary10Percent5Minutes\n      Alarms:                      # ถ้า alarm trigger -> rollback\n        - !Ref ErrorAlarm\n      Hooks:\n        PreTraffic: !Ref PreTrafficHookFn   # validate ก่อน shift\n        PostTraffic: !Ref PostTrafficHookFn # validate หลัง shift",
          "lang": "yaml"
        },
        {
          "type": "paragraph",
          "text": "ค่า `Type` ของ DeploymentPreference มี 3 รูปแบบหลัก ต่างกันที่จังหวะการย้าย traffic"
        },
        {
          "type": "comparison",
          "headers": [
            "รูปแบบ",
            "พฤติกรรม",
            "ตัวอย่าง Type"
          ],
          "rows": [
            [
              "Canary",
              "ย้ายก้อนแรก รอ X นาที แล้วย้ายที่เหลือ 100% ทีเดียว",
              "Canary10Percent5Minutes, Canary10Percent30Minutes"
            ],
            [
              "Linear",
              "ย้ายเพิ่มเท่าๆ กันทุกช่วงเวลา",
              "Linear10PercentEvery1Minute, Linear10PercentEvery10Minutes"
            ],
            [
              "AllAtOnce",
              "ย้าย 100% ทันที (เสี่ยงสุด ไม่มี gradual)",
              "AllAtOnce"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าลืม **AutoPublishAlias** แล้วใส่แต่ DeploymentPreference จะ shift traffic **ไม่ได้** เพราะไม่มี alias ให้ CodeDeploy ทำงาน ข้อสอบชอบหลอกให้เลือก DeploymentPreference อย่างเดียว — ต้องมี **ทั้งคู่**",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Hooks (Lambda function ที่เขียนเองไว้ตรวจสอบ): **PreTraffic** รันก่อนเริ่ม shift, **PostTraffic** รันหลัง shift ครบ ถ้า validation function fail หรือ CloudWatch **Alarms** (สัญญาณเตือนจาก metric) trigger -> CodeDeploy **rollback** (ย้อนกลับ version เดิม) อัตโนมัติ"
        }
      ]
    },
    {
      "id": "local-testing",
      "no": "06",
      "title": "Local Testing & Packaging ขึ้น S3",
      "blocks": [
        {
          "type": "paragraph",
          "text": "SAM CLI ทดสอบ serverless app ในเครื่องได้ผ่าน Docker (จำลอง Lambda runtime) ทำให้ debug ก่อน deploy ได้เร็ว"
        },
        {
          "type": "comparison",
          "headers": [
            "คำสั่ง",
            "ใช้เมื่อไหร่"
          ],
          "rows": [
            [
              "sam local invoke",
              "เรียก function เดียว 1 ครั้งด้วย event payload"
            ],
            [
              "sam local start-api",
              "เปิด local HTTP server จำลอง **API Gateway** เรียกผ่าน curl/browser"
            ],
            [
              "sam local start-lambda",
              "เปิด local endpoint จำลอง **Lambda service** ใช้กับ AWS SDK / integration test"
            ],
            [
              "sam local generate-event",
              "สร้าง sample event payload (เช่น S3, SQS) สำหรับป้อนให้ invoke"
            ]
          ]
        },
        {
          "type": "code",
          "text": "# จำลอง API Gateway บนเครื่อง (พอร์ต 3000)\nsam local start-api\n\n# เรียก function ครั้งเดียวด้วย event ที่ gen ขึ้น\nsam local generate-event s3 put > event.json\nsam local invoke MyFunction -e event.json\n\n# เปิด local Lambda endpoint ให้ SDK เรียก\nsam local start-lambda",
          "lang": "bash"
        },
        {
          "type": "paragraph",
          "text": "การ invoke ในเครื่องต้องมี event เป็น input ส่วนนี้อธิบายว่า event คืออะไรและสร้างอย่างไร"
        },
        {
          "type": "bulletList",
          "items": [
            "**Test event** = JSON ที่จำลองข้อมูลที่ service อื่นส่งมาหา function (เช่น ไฟล์ที่ถูกอัปโหลดขึ้น S3)",
            "`sam local generate-event s3 put` สร้างตัวอย่าง event ให้ แก้ค่าได้ เช่น `--bucket my-bucket --key photo.jpg`",
            "เก็บเป็นไฟล์แล้วส่งให้ function ด้วย `-e` / `--event`: `sam local invoke -e events/s3.json MyFunction`",
            "ดู service ที่รองรับด้วย `sam local generate-event` (ไม่ใส่ชื่อ service)",
            "ถ้า function เรียก AWS API จริงตอนทดสอบ ให้ระบุ `--profile` ให้ตรงกับ credentials ที่ต้องการ"
          ]
        },
        {
          "type": "heading",
          "text": "Packaging ขึ้น S3"
        },
        {
          "type": "paragraph",
          "text": "ตอน dev ใน template **CodeUri ชี้ไปที่โฟลเดอร์ในเครื่อง** ส่วนตอน deploy เป็นดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "เมื่อรัน **sam package/deploy** SAM จะ zip โค้ดแล้วอัปขึ้น **S3 bucket**",
            "SAM เขียน template ใหม่ให้ CodeUri ชี้ไป **S3 URI**",
            "จากนั้น CloudFormation ดึงโค้ดจาก S3 ไป deploy",
            "ถ้าเป็น container image จะอัปขึ้น **ECR** แทน"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "sam local ใช้ **Docker** จำลอง runtime ไม่ได้ deploy จริง อย่าสับสน: **start-api** = จำลอง API Gateway เรียกผ่าน HTTP ส่วน **start-lambda** = จำลอง Lambda service endpoint ให้ SDK/integration test เรียก ไม่ใช่ตัวเดียวกัน",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "multiple-environments",
      "no": "07",
      "title": "Multiple Environments (samconfig & Parameters)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ต้องการ deploy template เดียวไปหลาย environment (dev/test/prod) โดยไม่ copy ไฟล์ ทำได้หลายแบบร่วมกัน คือไฟล์ config, Parameters ใน template และการแยก stack/account"
        },
        {
          "type": "heading",
          "text": "samconfig.toml / samconfig.yaml"
        },
        {
          "type": "paragraph",
          "text": "ไฟล์ samconfig เก็บค่าที่ปกติต้องพิมพ์เป็น flag ของ SAM CLI แยกเป็นชุดต่อ environment"
        },
        {
          "type": "bulletList",
          "items": [
            "ไฟล์ config อยู่ที่ **root ของ project** (ข้าง template.yaml) ชื่อ default คือ **`samconfig.toml`** (ใช้ **YAML** ได้ด้วย)",
            "ใช้ไฟล์อื่นได้ด้วย **`--config-file`**",
            "โครงสร้างคือ **environment -> command -> parameters** เช่น `[default.deploy.parameters]`, `[prod.deploy.parameters]` (environment เริ่มต้นชื่อ **`default`**)",
            "เลือก environment ด้วย **`--config-env prod`** เช่น `sam deploy --config-env prod`",
            "ค่าที่ใช้ร่วมทุกคำสั่งใส่ไว้ที่ **`global`**",
            "ลำดับความสำคัญ: ค่าใน **command line** ชนะ > ค่าของคำสั่งเฉพาะ (เช่น deploy) ชนะ > **global**"
          ]
        },
        {
          "type": "heading",
          "text": "Parameters, Mappings & Conditions ใน template"
        },
        {
          "type": "paragraph",
          "text": "`Parameters` = ค่าที่รับตอน deploy, `Mappings` = ตารางค่าคงที่ให้ค้นหา, `Conditions` = เงื่อนไขว่าจะสร้าง/ตั้งค่าอะไร ทั้งสามใช้ทำให้ template เดียวใช้ได้หลาย environment"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **`Parameters`** (เช่น `Stage`) ส่งค่าตอน deploy ผ่าน `--parameter-overrides Stage=prod` หรือใส่ `parameter_overrides` ใน samconfig",
            "ใช้ **`Mappings`/`Conditions`** เลือกค่าตาม environment (เช่น memory/timeout ต่างกันใน prod)",
            "**ตั้งชื่อ stack ต่างกัน** ต่อ environment (`--stack-name my-app-prod`) เพื่อให้ resource แยกชุดกัน",
            "หรือใช้ **คนละ AWS account** ต่อ environment (แนะนำสำหรับ prod)",
            "ค่า config ที่เปลี่ยนตาม environment (เช่น URL, feature flag) เก็บใน **Parameter Store** (ที่เก็บค่า config ของ Systems Manager)",
            "secret เก็บใน **Secrets Manager** (ที่เก็บ secret พร้อม rotate) ได้",
            "ให้ template ดึงด้วย Parameter แบบ SSM หรือ dynamic reference `{{resolve:...}}` (ดูหัวข้อ CloudFormation)",
            "ใช้ `AutoPublishAlias: !Ref Stage` เพื่อให้ alias ตรงกับ stage"
          ]
        }
      ]
    },
    {
      "id": "sam-vs-cdk",
      "no": "08",
      "title": "SAM vs CDK & สรุปก่อนสอบ",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ทั้ง **SAM** และ **CDK** สุดท้ายแปลงเป็น **CloudFormation** เหมือนกัน แต่ต่างที่วิธีเขียนและขอบเขต"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "SAM",
            "CDK"
          ],
          "rows": [
            [
              "รูปแบบเขียน",
              "YAML/JSON declarative",
              "ภาษาโปรแกรม (TS/Python/Java/C#/Go)"
            ],
            [
              "ขอบเขต",
              "เน้น **serverless** โดยเฉพาะ",
              "infra **ทั่วไป** ทั้ง AWS"
            ],
            [
              "ผลลัพธ์",
              "Transform -> CloudFormation",
              "synth -> CloudFormation"
            ],
            [
              "Local testing",
              "มี sam local (Docker)",
              "ใช้ร่วมกับ SAM CLI ได้ (cdk synth -> sam local)"
            ],
            [
              "เหมาะกับ",
              "ทีมที่อยาก declarative สั้นๆ สำหรับ serverless",
              "ทีม dev ที่อยากใช้ logic/loop/abstraction ของภาษาโปรแกรม"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "สรุปความต่างและจุดร่วมของสองเครื่องมือ (CDK = Cloud Development Kit เขียน infra ด้วยภาษาโปรแกรม)"
        },
        {
          "type": "bulletList",
          "items": [
            "**SAM** = subset เฉพาะ serverless + ง่าย/สั้น/อ่านง่าย",
            "**CDK** = ทรงพลังกว่า ใช้ programming construct, loop, reuse component",
            "CDK สามารถใช้ **SAM CLI** ทดสอบ local ได้ (cdk synth แล้ว sam local invoke)",
            "ทั้งคู่ลงท้ายที่ **CloudFormation stack**"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จุดที่ออกสอบบ่อยของ SAM มี 6 ข้อ ตามรายการด้านล่าง ให้ท่องให้ได้ทั้งหมด",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "Transform: AWS::Serverless-2016-10-31",
            "AutoPublishAlias + DeploymentPreference ต้องคู่กันสำหรับ traffic shifting",
            "Canary = ก้อนเดียวแล้วรอ vs Linear = เพิ่มเท่าๆ กัน",
            "Policy Templates สำหรับ least-privilege",
            "sam local start-api vs start-lambda",
            "SAR สำหรับ reuse/แชร์ app"
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ใน SAM template บรรทัด Transform ที่ถูกต้องคืออะไร?",
      "options": [
        "Transform: AWS::SAM-2016-10-31",
        "Transform: AWS::Lambda-2015-03-31",
        "Transform: AWS::CloudFormation::Serverless",
        "Transform: AWS::Serverless-2016-10-31"
      ],
      "answerIndex": 3,
      "explanation": "SAM template ต้องประกาศ Transform: AWS::Serverless-2016-10-31 เพื่อบอก CloudFormation ว่าเป็น SAM template และให้ macro แปลง SAM resource (เช่น AWS::Serverless::Function) เป็น CloudFormation resource จริง ค่าวันที่ 2016-10-31 เป็นค่าคงที่ที่ต้องจำ ตัวเลือกอื่นเป็นชื่อที่ไม่มีจริง"
    },
    {
      "q": "resource type ใดของ SAM ที่ย่อการสร้าง DynamoDB table แบบง่ายให้?",
      "options": [
        "AWS::Serverless::Function",
        "AWS::Serverless::SimpleTable",
        "AWS::Serverless::Api",
        "AWS::Serverless::StateMachine"
      ],
      "answerIndex": 1,
      "explanation": "AWS::Serverless::SimpleTable สร้าง DynamoDB table แบบ minimal (กำหนด primary key ได้) เหมาะกับ use case ง่ายๆ ถ้าต้องการ feature ครบ (GSI/LSI/streams ขั้นสูง) ควรใช้ AWS::DynamoDB::Table ตรงๆ ส่วน Function=Lambda, Api=REST API Gateway, StateMachine=Step Functions"
    },
    {
      "q": "ต้องการ deploy Lambda ใหม่แบบค่อยๆ ย้าย traffic 10% ทุก 10 นาที จนครบ ควรตั้ง DeploymentPreference Type ใด?",
      "options": [
        "Linear10PercentEvery10Minutes",
        "Canary10Percent5Minutes",
        "AllAtOnce",
        "Linear10PercentEvery1Minute"
      ],
      "answerIndex": 0,
      "explanation": "Linear ย้าย traffic เพิ่มเท่าๆ กันเป็นช่วง เช่น Linear10PercentEvery10Minutes = +10% ทุก 10 นาที ส่วน Canary จะย้ายก้อนแรกแล้วรอ แล้วค่อยย้ายที่เหลือทั้งหมด (เช่น Canary10Percent5Minutes = 10% ก่อน รอ 5 นาที แล้วที่เหลือ 90% ทีเดียว) AllAtOnce ย้ายทั้งหมดทันที"
    },
    {
      "q": "property ใดใน AWS::Serverless::Function ที่จำเป็นต้องเปิดเพื่อให้ CodeDeploy ทำ traffic shifting ได้?",
      "options": [
        "DeploymentPreference เพียงอย่างเดียว",
        "ProvisionedConcurrencyConfig",
        "ReservedConcurrentExecutions",
        "AutoPublishAlias"
      ],
      "answerIndex": 3,
      "explanation": "AutoPublishAlias สั่งให้ SAM publish Lambda version ใหม่และชี้ alias ไปที่ version นั้นทุกครั้งที่ deploy ทำให้ CodeDeploy มี alias ที่จะ shift traffic ระหว่าง version เก่ากับใหม่ได้ จากนั้น DeploymentPreference จึงกำหนดรูปแบบ shifting (Canary/Linear) ถ้าไม่มี AutoPublishAlias การ shift จะทำไม่ได้"
    },
    {
      "q": "คำสั่ง SAM CLI ใดที่ใช้รัน API Gateway + Lambda จำลองบนเครื่องเพื่อทดสอบ endpoint ผ่าน HTTP?",
      "options": [
        "sam local invoke",
        "sam local start-lambda",
        "sam local generate-event",
        "sam local start-api"
      ],
      "answerIndex": 3,
      "explanation": "sam local start-api เปิด local HTTP server จำลอง API Gateway ให้เรียก endpoint ผ่าน curl/browser ได้ ส่วน sam local invoke เรียก function เดียวครั้งเดียวด้วย event, sam local start-lambda เปิด local endpoint จำลอง Lambda service (ใช้กับ AWS SDK/integration test), generate-event สร้าง sample event payload"
    },
    {
      "q": "Globals section ใน SAM template ใช้ทำอะไร?",
      "options": [
        "กำหนด IAM role ระดับ account",
        "ระบุ region ที่จะ deploy",
        "กำหนด property ที่ใช้ร่วมกันของ resource หลายตัว เช่น Function Runtime/Timeout/MemorySize",
        "กำหนด environment variable ของ CloudFormation stack"
      ],
      "answerIndex": 2,
      "explanation": "Globals ใช้กำหนดค่า default ที่ resource หลายตัวใช้ร่วมกัน รองรับ Function, Api, HttpApi, SimpleTable เช่น Globals: Function: Runtime/MemorySize/Timeout ช่วยลดการเขียนซ้ำ และ resource แต่ละตัวยัง override ได้"
    },
    {
      "q": "sam deploy --guided ทำหน้าที่อะไร?",
      "options": [
        "รัน function บนเครื่องแบบ interactive",
        "ถามค่าตั้งค่า (stack name, region, S3 bucket, capabilities) แบบ interactive และบันทึกลง samconfig.toml",
        "สร้าง CI/CD pipeline ให้อัตโนมัติ",
        "ดู log แบบ real-time"
      ],
      "answerIndex": 1,
      "explanation": "sam deploy --guided เป็น interactive wizard ครั้งแรกที่ deploy จะถาม stack name, region, S3 bucket สำหรับ artifact, การ confirm changeset, IAM capabilities ฯลฯ แล้วเก็บลง samconfig.toml ครั้งต่อไปรัน sam deploy เฉยๆ ได้เลย"
    },
    {
      "q": "กระบวนการ build/deploy ด้วย SAM CLI ลำดับขั้นที่ถูกต้องคือ?",
      "options": [
        "sam package -> sam build -> sam deploy",
        "sam init -> sam deploy -> sam build",
        "sam local -> sam build -> sam package",
        "sam build -> sam package -> sam deploy"
      ],
      "answerIndex": 3,
      "explanation": "ลำดับมาตรฐานคือ sam build (คอมไพล์ dependencies/โค้ดเป็น artifact ใน .aws-sam) จากนั้น sam package (อัป artifact ขึ้น S3 และสร้าง template ที่ชี้ S3) แล้ว sam deploy (สร้าง/อัปเดต CloudFormation stack) หมายเหตุ: sam deploy สมัยใหม่รวม package ให้ได้ในตัว"
    },
    {
      "q": "เมื่อ sam package ทำงาน มันอัป artifact (โค้ด Lambda) ไปที่ไหน?",
      "options": [
        "S3 bucket",
        "ECR เท่านั้น",
        "CodeArtifact",
        "Lambda layer store"
      ],
      "answerIndex": 0,
      "explanation": "sam package zip โค้ด/dependencies แล้วอัปขึ้น S3 bucket จากนั้นเขียน template ใหม่ให้ CodeUri ชี้ไปที่ S3 object นั้น (สำหรับ container image จะใช้ ECR แทน) CloudFormation จึงดึง artifact จาก S3 ตอน deploy"
    },
    {
      "q": "Policy Templates ใน SAM (เช่น S3ReadPolicy, DynamoDBCrudPolicy) มีไว้เพื่ออะไร?",
      "options": [
        "ให้ชุด IAM permission สำเร็จรูปแบบ least-privilege แนบให้ Lambda execution role โดยระบุแค่ resource name",
        "สร้าง IAM user ใหม่",
        "กำหนด resource policy ของ API Gateway",
        "encrypt environment variable"
      ],
      "answerIndex": 0,
      "explanation": "Policy Templates เป็น IAM permission สำเร็จรูปที่ AWS กำหนด scope ไว้แล้ว เช่น DynamoDBCrudPolicy ให้สิทธิ์ CRUD บน table ที่ระบุ ใช้ใน Policies ของ Function ทำให้ไม่ต้องเขียน IAM policy เองและได้ least-privilege ง่ายขึ้น"
    },
    {
      "q": "ความสัมพันธ์ระหว่าง SAM กับ CloudFormation ข้อใดถูกต้อง?",
      "options": [
        "SAM เป็น extension ของ CloudFormation ที่ถูกแปลง (transform) เป็น CloudFormation resource ตอน deploy",
        "SAM เป็นบริการแยกที่ไม่เกี่ยวกับ CloudFormation",
        "CloudFormation เป็น subset ของ SAM",
        "SAM แทนที่ CloudFormation ทั้งหมด"
      ],
      "answerIndex": 0,
      "explanation": "SAM คือ extension/superset ฝั่ง syntax ของ CloudFormation ผ่าน macro (Transform) เมื่อ deploy SAM resource จะถูกขยายเป็น CloudFormation resource มาตรฐาน (Lambda, IAM Role, API Gateway ฯลฯ) ดังนั้น SAM ใช้ engine ของ CloudFormation และสามารถผสม raw CloudFormation resource ในไฟล์เดียวกันได้"
    },
    {
      "q": "ต้องการดู log ของ Lambda ที่ deploy ด้วย SAM แบบ tail real-time จาก CLI ควรใช้คำสั่งใด?",
      "options": [
        "sam logs --tail --stack-name myStack",
        "sam local invoke",
        "aws lambda get-logs",
        "sam build --logs"
      ],
      "answerIndex": 0,
      "explanation": "sam logs ดึง CloudWatch Logs ของ Lambda function ใน stack มาแสดงผ่าน CLI ใส่ --tail เพื่อ stream แบบ real-time และระบุ --name / --stack-name ได้ ช่วย debug หลัง deploy โดยไม่ต้องเปิด console"
    },
    {
      "q": "ใน SAM template AWS::Serverless::HttpApi ต่างจาก AWS::Serverless::Api อย่างไร?",
      "options": [
        "HttpApi สร้าง REST API ส่วน Api สร้าง HTTP API",
        "HttpApi map ไปยัง API Gateway HTTP API (v2) ที่ถูกกว่า/latency ต่ำกว่า ส่วน Api map ไปยัง REST API (v1) ที่ feature เยอะกว่า",
        "ทั้งคู่เหมือนกันทุกประการ",
        "HttpApi ใช้กับ WebSocket เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "AWS::Serverless::HttpApi สร้าง API Gateway HTTP API (v2) ซึ่งราคาถูกกว่าและ latency ต่ำกว่า เหมาะ proxy ไป Lambda ส่วน AWS::Serverless::Api สร้าง REST API (v1) ที่มี feature มากกว่า (เช่น request/response validation, API keys/usage plans, WAF เต็มรูปแบบ)"
    },
    {
      "q": "ก่อนเริ่ม traffic shifting ด้วย CodeDeploy ใน SAM สามารถรัน Lambda function เพื่อ validate version ใหม่ได้ผ่าน hook ใด?",
      "options": [
        "BeforeAllowTraffic / AfterAllowTraffic",
        "PreTraffic / PostTraffic เท่านั้นใน appspec",
        "OnStart / OnStop",
        "Init / Cleanup"
      ],
      "answerIndex": 0,
      "explanation": "DeploymentPreference รองรับ Hooks: PreTraffic (รันก่อนเริ่ม shift) และ PostTraffic (รันหลัง shift ครบ) โดยใน SAM กำหนดเป็น Hooks ที่ map ไปยัง CodeDeploy lifecycle BeforeAllowTraffic/AfterAllowTraffic ถ้า validation function fail การ deploy จะ rollback อัตโนมัติ"
    },
    {
      "q": "ทีมต้องการ deploy Lambda เวอร์ชันใหม่โดยส่ง traffic ไปเวอร์ชันใหม่ทั้งหมดทันทีใน production ควรเลือก DeploymentPreference Type ใด (และมีกับดักอะไร)?",
      "options": [
        "AllAtOnce ซึ่งเสี่ยงเพราะไม่มี gradual rollout/rollback ระหว่างทาง",
        "Canary10Percent30Minutes",
        "Linear10PercentEvery3Minutes",
        "ไม่มี option AllAtOnce ใน SAM"
      ],
      "answerIndex": 0,
      "explanation": "AllAtOnce ย้าย 100% ทันที ทำได้แต่เสี่ยงเพราะ error จะกระทบผู้ใช้ทั้งหมดทันที (ข้อสอบมักหลอกว่าควรใช้ Canary/Linear เพื่อลดความเสี่ยง) เลือกตามโจทย์: ถ้าต้องการลดความเสี่ยงให้ใช้ Canary/Linear แต่ถ้าโจทย์ถามว่าจะส่งทั้งหมดทันทีคือ AllAtOnce"
    },
    {
      "q": "ข้อใดอธิบาย SAM vs CDK ได้ถูกต้องที่สุด?",
      "options": [
        "SAM เขียนด้วยภาษา programming ส่วน CDK เป็น YAML/JSON",
        "SAM ใช้ YAML/JSON declarative เน้น serverless โดยเฉพาะ ส่วน CDK ใช้ภาษา programming (TS/Python/Java) สร้าง infra ทั่วไป แล้ว synth เป็น CloudFormation",
        "ทั้งคู่ไม่ได้สร้าง CloudFormation",
        "CDK รองรับเฉพาะ Lambda เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "SAM เป็น declarative YAML/JSON เฉพาะทาง serverless (Transform เป็น CloudFormation) ส่วน CDK ให้เขียน infra ด้วยภาษาโปรแกรม (TypeScript/Python/Java/C#) ครอบคลุม AWS ทั้งหมด แล้ว synthesize ออกมาเป็น CloudFormation template ทั้งคู่ลงท้ายที่ CloudFormation เหมือนกัน และ CDK สามารถ import SAM/serverless construct ได้"
    },
    {
      "q": "ใน Events ของ AWS::Serverless::Function ถ้าต้องการ trigger จาก API Gateway ใช้ Type ใด?",
      "options": [
        "Type: S3",
        "Type: Api หรือ Type: HttpApi",
        "Type: Schedule",
        "Type: SNS"
      ],
      "answerIndex": 1,
      "explanation": "Events ของ Function รองรับหลาย source ตาม Type เช่น Api (REST API Gateway), HttpApi (HTTP API v2), S3, SNS, SQS, Schedule (EventBridge), DynamoDB ฯลฯ สำหรับ API ให้ใช้ Type: Api หรือ HttpApi พร้อมระบุ Path/Method"
    },
    {
      "q": "sam init ทำหน้าที่อะไร?",
      "options": [
        "deploy stack แรก",
        "อัป artifact ขึ้น S3",
        "สร้างโครงสร้างโปรเจกต์ SAM เริ่มต้นจาก template/quick-start (เลือก runtime และ starter app)",
        "ลบ stack ทั้งหมด"
      ],
      "answerIndex": 2,
      "explanation": "sam init สร้าง scaffold โปรเจกต์ใหม่จาก starter template เลือก runtime (เช่น nodejs, python), package type (Zip/Image) และ quick-start app ได้ เป็นจุดเริ่มต้นก่อน build/deploy"
    },
    {
      "q": "ต้องการลด cold start และรับประกัน latency คงที่สำหรับ Lambda ที่ deploy ผ่าน SAM ควรกำหนด property ใด?",
      "options": [
        "ReservedConcurrentExecutions",
        "ProvisionedConcurrencyConfig",
        "Timeout สูงๆ",
        "MemorySize ต่ำสุด"
      ],
      "answerIndex": 1,
      "explanation": "ProvisionedConcurrencyConfig (ใน AWS::Serverless::Function) อุ่น execution environment ไว้ล่วงหน้า ลด cold start ให้ latency คงที่ ส่วน ReservedConcurrentExecutions แค่จองจำนวน concurrency สูงสุด/รับประกันโควต้าแต่ไม่ได้อุ่น environment จึงไม่ช่วยเรื่อง cold start"
    },
    {
      "q": "ใน SAM template ค่า CodeUri ของ AWS::Serverless::Function ในไฟล์ source ก่อน package ควรเป็นอะไร?",
      "options": [
        "S3 URI เสมอ",
        "ARN ของ Lambda",
        "path โฟลเดอร์โค้ดในเครื่อง (local path) ซึ่ง sam package จะแปลงเป็น S3 URI ให้",
        "ชื่อ ECR repository"
      ],
      "answerIndex": 2,
      "explanation": "ในไฟล์ template ตอนพัฒนา CodeUri ชี้ไปยัง local path ของโค้ด เมื่อรัน sam package/sam deploy ระบบจะ zip และอัปขึ้น S3 แล้วเขียน CodeUri ใหม่ให้เป็น S3 URI ใน packaged template โดยอัตโนมัติ"
    },
    {
      "q": "ต้อง deploy SAM application เดียวกันไปยัง environment prod โดยใช้ค่า config ต่างจาก default ควรใช้ option ใดของ sam deploy?",
      "options": [
        "--config-env prod",
        "--stage prod",
        "--profile-env prod",
        "--template-env prod"
      ],
      "answerIndex": 0,
      "explanation": "samconfig.toml แบ่งเป็น environment (เช่น [prod.deploy.parameters]) และเลือกด้วย --config-env. Default environment ชื่อ default"
    }
  ],
  "midQuestions": [
    {
      "q": "ทีมเขียน template YAML ที่ใช้ resource `AWS::Serverless::Function` แล้วรัน `aws cloudformation deploy` แต่ได้ error ว่าไม่รู้จัก resource type นี้ ทั้งที่ syntax ของ resource ถูกต้อง ทีมต้องการแก้ให้ CloudFormation เข้าใจ SAM syntax **โดยไม่เปลี่ยนเครื่องมือ deploy** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม AWSTemplateFormatVersion: '2010-09-09' ที่ระดับบนสุดของ template",
        "เพิ่ม Transform: AWS::Serverless-2016-10-31 ที่ระดับบนสุดของ template",
        "เพิ่ม Transform: AWS::SAM-2016-10-31 ที่ระดับบนสุดของ template",
        "เพิ่ม section Globals ที่ระบุ Runtime ของ Function ไว้ที่ต้นไฟล์"
      ],
      "answerIndex": 1,
      "explanation": "SAM template ต้องมี **`Transform: AWS::Serverless-2016-10-31`** ซึ่งเป็น CloudFormation macro ที่ขยาย SAM syntax เป็น resource จริง · `AWSTemplateFormatVersion` ไม่ได้ทำให้รู้จัก SAM resource · ค่า `AWS::SAM-2016-10-31` ไม่ใช่ค่าที่ถูกต้อง · Globals ลดการเขียนซ้ำแต่ไม่ได้เปิด transform"
    },
    {
      "q": "นักพัฒนาต้องการแชร์แอป serverless ที่เขียนด้วย SAM ให้ทีมอื่นนำไปใช้ซ้ำได้ในหลาย account โดยให้ทีมอื่นค้นหาและ deploy ได้เอง **โดยไม่ต้องส่งไฟล์ template กันเอง** ควรทำอย่างไร?",
      "options": [
        "ใช้ sam package แล้วแชร์ S3 bucket ที่เก็บ artifact ให้ทีมอื่นอ่านได้",
        "ใช้ sam deploy --guided แล้วส่งไฟล์ samconfig.toml ให้ทีมอื่นไปรัน",
        "ใช้ sam publish เผยแพร่แอปขึ้น Serverless Application Repository",
        "ใช้ sam build แล้วแชร์โฟลเดอร์ .aws-sam ให้ทีมอื่นนำไป deploy"
      ],
      "answerIndex": 2,
      "explanation": "**`sam publish`** เผยแพร่แอปขึ้น **Serverless Application Repository (SAR)** ให้ค้นหาและ deploy ได้ และนำเข้าเป็น nested app ด้วย `AWS::Serverless::Application` ได้ · การแชร์ S3 bucket ให้เฉพาะ artifact ไม่ใช่ catalog ที่ค้นหา/deploy ได้ · samconfig.toml เป็นแค่ค่า deploy · start-lambda เป็น endpoint ในเครื่อง ไม่ได้ publish"
    },
    {
      "q": "ทีมมี SAM template ที่มี Lambda function 12 ตัว แต่ละตัวต้องใช้ Runtime nodejs20.x, Timeout 30 และ MemorySize 256 เหมือนกัน และเปลี่ยน Runtime บ่อย ทีมต้องการ **ลดการเขียนซ้ำ** โดย function บางตัวยัง override Timeout ได้ ควรใช้อะไร?",
      "options": [
        "สร้าง Lambda Layer เก็บค่า Runtime และ Timeout แล้วแนบเข้าทุก function",
        "ใช้ section Parameters เก็บค่า แล้วอ้าง !Ref ในทุก function ด้วยมือ ในแต่ละ function",
        "เก็บค่าใน samconfig.toml แล้วให้ sam deploy ส่งให้ทุก function อัตโนมัติ",
        "กำหนดค่าใน section Globals ภายใต้ Function แล้ว override ที่ function ที่ต้องการ"
      ],
      "answerIndex": 3,
      "explanation": "**Globals** กำหนด default ที่ใช้ร่วมกันของ Function/Api/HttpApi/SimpleTable และแต่ละ resource **override** ได้ · Layer ใช้แชร์โค้ด/dependency ไม่ใช่ property ของ function · Parameters + !Ref ยังต้องเขียนอ้างซ้ำทุกตัว · samconfig.toml เก็บค่าของคำสั่ง CLI ไม่ใช่ property ของ resource"
    },
    {
      "q": "ทีมต้องให้ Lambda function อ่านและเขียน item ใน DynamoDB table `Orders` ที่นิยามในไฟล์เดียวกัน ตาม **least privilege** และต้องการ **เขียน template น้อยที่สุด** ไม่อยากเขียน IAM policy JSON เอง ควรกำหนด Policies ของ function อย่างไร?",
      "options": [
        "ใช้ SAM policy template DynamoDBCrudPolicy พร้อมระบุ TableName ของ table นั้น",
        "แนบ AWS managed policy AmazonDynamoDBFullAccess ให้ execution role ของ function",
        "เขียน inline policy ที่ allow dynamodb:* บน Resource เป็น * ในส่วน Policies",
        "สร้าง IAM role แยกด้วย AWS::IAM::Role แล้วระบุ Role ARN ใน function"
      ],
      "answerIndex": 0,
      "explanation": "**Policy Templates** เช่น `DynamoDBCrudPolicy` ให้สิทธิ์ที่ scope แล้วเฉพาะ table ที่ระบุ ตาม least-privilege โดยไม่ต้องเขียน IAM เอง · AmazonDynamoDBFullAccess ให้สิทธิ์เกินจำเป็น · inline `dynamodb:*` บน `*` กว้างเกินไป · สร้าง role เองทำได้แต่ต้องเขียนมากกว่า"
    },
    {
      "q": "ทีมต้องการสร้าง DynamoDB table สำหรับเก็บ session โดยมีแค่ partition key เดียว ไม่ต้องการ GSI หรือ stream และต้องการเขียน template **สั้นที่สุด** ในแอป SAM ควรใช้ resource ใด?",
      "options": [
        "AWS::DynamoDB::Table ที่ระบุ AttributeDefinitions, KeySchema และ BillingMode",
        "AWS::Serverless::SimpleTable ที่ระบุ PrimaryKey",
        "AWS::Serverless::Application ที่นำเข้า template ของ table จาก SAR",
        "AWS::Serverless::StateMachine ที่ระบุ definition ให้เก็บ session ลง table"
      ],
      "answerIndex": 1,
      "explanation": "**SimpleTable** สร้าง DynamoDB table แบบ minimal โดยกำหนดแค่ primary key เหมาะ use case ง่าย ๆ · `AWS::DynamoDB::Table` ใช้ได้ (และจำเป็นถ้าต้องการ GSI/streams) แต่เขียนยาวกว่า · Application ใช้นำเข้า nested app ไม่ใช่สร้าง table · StateMachine สร้าง Step Functions ไม่ใช่ table"
    },
    {
      "q": "ทีมต้องการให้ client เรียก Lambda function ผ่าน HTTP โดยเป็น proxy ง่าย ๆ ไม่ต้องใช้ API keys, usage plans หรือ request validation และต้องการ **ค่าใช้จ่ายต่ำและ latency ต่ำ** ใน SAM ควรกำหนด event type ใด?",
      "options": [
        "Type: Api ที่ตั้ง EndpointConfiguration เป็น EDGE ซึ่งสร้าง REST API",
        "Type: Api ที่เปิด cache และ API key ซึ่งสร้าง REST API (v1) ที่มีฟีเจอร์ครบ",
        "Type: HttpApi ซึ่งสร้าง API Gateway HTTP API (v2)",
        "Type: S3 ซึ่งสร้าง trigger จาก object event ของ bucket"
      ],
      "answerIndex": 2,
      "explanation": "event **`HttpApi`** สร้าง **HTTP API (v2)** ที่ **ถูกกว่าและ latency ต่ำกว่า** เหมาะ proxy ไป Lambda ง่าย ๆ · `Api` สร้าง REST API (v1) ที่ feature เยอะแต่แพงกว่า ไม่ว่าจะตั้งเป็น Edge หรือเปิด cache/API key เพิ่ม"
    },
    {
      "q": "ทีมต้องการ deploy Lambda function ด้วย SAM แล้วให้เวอร์ชันใหม่ได้ traffic 10% ก่อน รอ 5 นาที แล้วค่อยย้ายที่เหลือ และ rollback อัตโนมัติถ้า CloudWatch alarm ทำงาน ต้องกำหนด property ใดใน function resource?",
      "options": [
        "DeploymentPreference ชนิด Canary10Percent5Minutes และ Alarms โดยไม่ต้องมี AutoPublishAlias",
        "AutoPublishAlias อย่างเดียว เพราะ SAM จะ shift traffic แบบ canary ให้เป็นค่า default",
        "ReservedConcurrentExecutions คู่กับ ProvisionedConcurrencyConfig ที่ alias",
        "AutoPublishAlias คู่กับ DeploymentPreference ชนิด Canary10Percent5Minutes และ Alarms"
      ],
      "answerIndex": 3,
      "explanation": "traffic shifting ต้องมี **AutoPublishAlias** (publish version + ชี้ alias) **และ** **DeploymentPreference** (Type, Alarms, Hooks) ทำงานร่วมกับ CodeDeploy · ถ้าไม่มี AutoPublishAlias จะไม่มี alias ให้ shift traffic · AutoPublishAlias อย่างเดียวไม่มี gradual deployment · concurrency ไม่เกี่ยวกับการย้าย traffic"
    },
    {
      "q": "ทีมกำหนด DeploymentPreference Type เป็น Linear10PercentEvery10Minutes และ AutoPublishAlias: live ต้องการเข้าใจพฤติกรรมของ release ใหม่เพื่อวางแผนเวลา rollout ข้อใดอธิบายถูกต้อง?",
      "options": [
        "alias live ย้าย traffic ไป version ใหม่เพิ่มทีละ 10% ทุก 10 นาที จนครบ 100%",
        "alias live ย้าย traffic ไป version ใหม่ 10% แล้วรอ 10 นาที จึงย้ายที่เหลือทีเดียว",
        "alias live ย้าย traffic ไป version ใหม่ทั้งหมดทันที แล้วรอ 10 นาทีเพื่อตรวจ alarm",
        "alias live ย้าย traffic 10% ทุก 10 นาที และ rollback ทุกครั้งที่ครบแต่ละรอบ"
      ],
      "answerIndex": 0,
      "explanation": "**Linear** ย้าย traffic เพิ่มเท่า ๆ กันทุกช่วงเวลา (10% ทุก 10 นาที จนครบ 100%) · พฤติกรรมย้ายก้อนแรกแล้วรอแล้วย้ายที่เหลือทีเดียวคือ **Canary** · ย้ายทั้งหมดทันทีคือ **AllAtOnce** · rollback เกิดเมื่อ alarm trigger หรือ hook fail ไม่ใช่ทุกรอบ"
    },
    {
      "q": "ทีมต้องการตรวจสอบ Lambda version ใหม่ด้วย integration test **ก่อนที่ traffic จริงแม้แต่ 1% จะถูกย้ายมา** และให้ rollback อัตโนมัติถ้า test ล้มเหลว ใน SAM ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง Hooks: PostTraffic ใน DeploymentPreference ให้ชี้ไปยัง Lambda function ที่ทำการทดสอบ",
        "ตั้ง Hooks: PreTraffic ใน DeploymentPreference ให้ชี้ไปยัง Lambda function ที่ทำการทดสอบ",
        "ตั้ง Alarms ใน DeploymentPreference ให้ชี้ไปยัง alarm ของ error rate ของ function",
        "ตั้ง Type: AllAtOnce แล้วรัน test ด้วยตนเองหลัง deploy เสร็จเรียบร้อย"
      ],
      "answerIndex": 1,
      "explanation": "**PreTraffic hook** รันฟังก์ชันตรวจสอบ **ก่อนเริ่ม shift traffic** ถ้า fail CodeDeploy rollback · PostTraffic รันหลัง shift ครบจึงช้าเกินไป · Alarms ตรวจ metric ระหว่าง shift ไม่ใช่ test ก่อน shift · AllAtOnce ไม่ gradual และ test ด้วยมือไม่ใช่ automation"
    },
    {
      "q": "ทีมกำลังพัฒนา API ด้วย SAM และต้องการทดสอบ endpoint `GET /hello` ด้วย curl บนเครื่อง developer โดย **ไม่ต้อง deploy ขึ้น AWS** ก่อน ควรใช้คำสั่งใด?",
      "options": [
        "sam local start-lambda",
        "sam local invoke",
        "sam local start-api",
        "sam local generate-event"
      ],
      "answerIndex": 2,
      "explanation": "**`sam local start-api`** เปิด local HTTP server จำลอง API Gateway ให้เรียกผ่าน curl/browser · `start-lambda` จำลอง Lambda service endpoint สำหรับ SDK/integration test · `invoke` เรียก function ครั้งเดียวด้วย event ไม่ใช่ HTTP server · `generate-event` แค่สร้าง payload ตัวอย่าง"
    },
    {
      "q": "ทีมเขียน integration test ด้วย AWS SDK ที่เรียก `lambda.invoke()` ไปยัง function ชื่อ `MyFunction` และต้องการให้ test ชี้ไปที่ฟังก์ชันที่รันในเครื่อง **โดยไม่แก้โค้ด test นอกจาก endpoint** ควรใช้คำสั่งใด?",
      "options": [
        "sam local start-api",
        "sam local invoke MyFunction -e event.json",
        "sam local generate-event lambda invoke",
        "sam local start-lambda"
      ],
      "answerIndex": 3,
      "explanation": "**`sam local start-lambda`** เปิด endpoint จำลอง **Lambda service** ให้ SDK เรียก invoke ได้ โดยเปลี่ยนแค่ endpoint · start-api จำลอง API Gateway รับ HTTP · `invoke` รันครั้งเดียวผ่าน CLI ไม่รับการเรียกจาก SDK · generate-event สร้าง payload ไม่ได้รันฟังก์ชัน"
    },
    {
      "q": "ทีมต้องทดสอบ function ที่ถูก trigger ด้วย S3 object-created event โดยไม่ต้องอัปโหลดไฟล์จริงขึ้น S3 และไม่ต้องเขียน JSON ของ event เอง ควรใช้ขั้นตอนใดบนเครื่อง developer?",
      "options": [
        "sam local generate-event s3 put สร้าง event แล้วส่งให้ sam local invoke ด้วย -e",
        "sam local start-api แล้วส่ง POST ที่มี body เป็นชื่อ bucket และ key ของไฟล์",
        "sam local start-lambda แล้วใช้ sam logs --tail ดู event ที่ S3 ส่งเข้ามา",
        "sam build แล้ว sam package เพื่อให้ S3 ส่ง event มายัง function บนเครื่อง ใน template"
      ],
      "answerIndex": 0,
      "explanation": "**`sam local generate-event`** สร้าง sample event (เช่น S3 put) แล้วป้อนให้ **`sam local invoke -e`** ทดสอบ function เดี่ยวได้ · start-api รับ HTTP ไม่ใช่ S3 event · start-lambda เปิด endpoint ให้ SDK ไม่ได้สร้าง event · build/package ไม่ได้ทำให้ S3 ส่ง event มาที่เครื่อง local"
    },
    {
      "q": "ทีมเขียนแอป SAM ใหม่ และกำลังจะ deploy ครั้งแรก โดยต้องการให้ CLI **ถามค่าที่จำเป็นแบบ interactive** (stack name, region, S3 bucket, confirm changeset) แล้วบันทึกไว้ให้ deploy ครั้งต่อไปไม่ต้องตอบซ้ำ ควรใช้คำสั่งใด?",
      "options": [
        "sam init --guided",
        "sam deploy --guided",
        "sam package --guided",
        "sam build --guided"
      ],
      "answerIndex": 1,
      "explanation": "**`sam deploy --guided`** ถามค่าแบบ interactive และบันทึกลง **samconfig.toml** ให้ `sam deploy` ครั้งถัดไปอ่านค่าเดิม · `sam init` ใช้สร้างโปรเจกต์จาก starter template · `sam package` ใช้ zip/อัปโหลด artifact ไม่ใช่ wizard deploy · `sam build` คอมไพล์โค้ดและ dependencies"
    },
    {
      "q": "ทีมต้องการ deploy template SAM ไปยัง AWS ด้วย CLI ซึ่ง template สร้าง IAM role ให้ Lambda โดยอัตโนมัติ และ deploy ล้มเหลวด้วย error InsufficientCapabilities ควรเพิ่มอะไรให้คำสั่ง deploy?",
      "options": [
        "--resolve-s3 เพื่อให้ใช้ managed bucket สำหรับ artifact",
        "--config-env prod เพื่อเลือก environment ใน samconfig.toml",
        "--capabilities CAPABILITY_IAM",
        "--parameter-overrides Stage=prod เพื่อส่งค่า parameter ตอน deploy"
      ],
      "answerIndex": 2,
      "explanation": "template ที่สร้าง IAM role ต้องยืนยันด้วย **`--capabilities CAPABILITY_IAM`** (หรือ `CAPABILITY_NAMED_IAM` ถ้ามีชื่อ role กำหนดเอง) · `--resolve-s3` จัดการ bucket ไม่เกี่ยวกับ IAM · `--config-env` เลือก environment ของ config · `--parameter-overrides` ส่งค่า parameters ไม่ได้ให้ capability"
    },
    {
      "q": "ทีม CI ใช้ `aws cloudformation package` และ `aws cloudformation deploy` กับ SAM template ที่ตั้ง CodeUri เป็น local path ผู้ดูแลถามว่าทำไมไม่ต้องใช้ `sam package` และ `sam deploy` โดยเฉพาะ ข้อใดอธิบายถูกต้อง?",
      "options": [
        "เพราะ aws cloudformation package แปลง SAM template เป็น CDK app ก่อน แล้วจึงอัปโหลดขึ้น ECR ด้วยเช่นกัน",
        "เพราะ sam deploy ใช้ engine ของ SAM เองที่ไม่ผ่าน CloudFormation จึงให้ผลต่างจาก CLI ของ CloudFormation ทำให้ไม่มี artifact เหมือนกัน",
        "เพราะ aws cloudformation deploy ไม่ต้องใช้ S3 bucket จึงไม่ต้อง package โค้ดก่อน deploy ตามที่ตั้งไว้เสมอ",
        "เพราะ sam package และ sam deploy เทียบเท่า aws cloudformation package และ deploy ซึ่งอัปโหลดโค้ดขึ้น S3 แล้วเขียน CodeUri ใหม่"
      ],
      "answerIndex": 3,
      "explanation": "**`sam package` = `aws cloudformation package`** และ **`sam deploy` = `aws cloudformation deploy`** SAM คือ CloudFormation ที่มี Transform จึงอัปโหลดโค้ดขึ้น **S3** แล้วเขียน CodeUri ใหม่ได้เหมือนกัน · ไม่ได้แปลงเป็น CDK · SAM ใช้ engine ของ CloudFormation เสมอ · deploy ต้องมี artifact บน S3 สำหรับโค้ดใน local path"
    },
    {
      "q": "ทีมมี template เดียวแต่ต้อง deploy ไป dev และ prod ที่มี parameter ต่างกัน ต้องการ **เก็บค่าของแต่ละ environment ไว้ในไฟล์เดียวใน repo** แล้วเลือกใช้ด้วยคำสั่งเดียว ควรทำอย่างไร?",
      "options": [
        "เก็บ [prod.deploy.parameters] ใน samconfig.toml แล้วรัน sam deploy --config-env prod",
        "เก็บค่า prod ใน template.yaml เป็น Mappings แล้วรัน sam deploy --stack-name prod",
        "สร้างไฟล์ samconfig.toml แยกไว้นอก project แล้วรัน sam deploy ที่โฟลเดอร์ใดก็ได้ ของ project",
        "เก็บค่า prod ใน Globals ของ template แล้วรัน sam deploy --guided ทุกครั้ง"
      ],
      "answerIndex": 0,
      "explanation": "samconfig.toml จัดโครงสร้างเป็น **environment → command → parameters** เช่น `[prod.deploy.parameters]` และเลือกด้วย **`--config-env prod`** · Mappings เลือกค่าใน template แต่ไม่ได้เลือก parameter ของคำสั่ง CLI · ไฟล์ต้องอยู่ที่ root ของ project ข้าง template (หรือระบุด้วย --config-file) · Globals ใช้ default ของ resource ไม่ใช่ค่า deploy"
    },
    {
      "q": "ทีมมี samconfig.toml ที่ตั้ง `stack_name = \"my-app\"` ไว้ใน [default.deploy.parameters] แต่ engineer ต้อง deploy ครั้งนี้ไปยัง stack `my-app-hotfix` แบบครั้งเดียว **โดยไม่แก้ไฟล์ config** ควรทำอย่างไร?",
      "options": [
        "แก้ [global.deploy.parameters] เพราะค่าใน global ชนะค่าของคำสั่ง deploy ในไฟล์ config",
        "ระบุ --stack-name my-app-hotfix ใน command line เพราะค่าจาก command line ชนะไฟล์ config",
        "ระบุ --stack-name ใน command line แต่ค่าใน samconfig.toml จะยังชนะเสมอ ในทุกกรณีเสมอ",
        "สร้างไฟล์ samconfig.yaml ซ้อนไว้ เพราะ YAML จะถูกอ่านก่อนไฟล์ TOML ของ SAM CLI"
      ],
      "answerIndex": 1,
      "explanation": "ค่าที่ระบุใน **command line ชนะไฟล์ config** ดังนั้นใช้ `--stack-name` ได้ทันที · ค่าของคำสั่งเฉพาะ (deploy) **ชนะ global** ไม่ใช่กลับกัน · ลำดับความสำคัญไม่ได้ให้ไฟล์ config ชนะ command line · การมีไฟล์สองรูปแบบไม่ใช่วิธีที่ถูกต้อง"
    },
    {
      "q": "ทีมต้องการ deploy template เดียวกันเป็นสอง stack ใน account เดียว (`app-dev` และ `app-prod`) ให้ memory ของ function ใน prod เป็น 1024 MB ส่วน dev เป็น 256 MB **โดยไม่แก้ template ทุกครั้งที่ deploy** ควรทำอย่างไร?",
      "options": [
        "เก็บค่า memory ใน Globals ของ template แล้ว comment ค่าที่ไม่ใช้ก่อน deploy ของ function ทุกตัว",
        "ตั้ง --stack-name ต่างกันอย่างเดียว เพราะ SAM จะปรับ memory ตามชื่อ stack ให้",
        "ใช้ Parameters และ Mappings/Conditions เลือกค่า แล้วส่ง Stage ด้วย --parameter-overrides",
        "ใช้ AutoPublishAlias: !Ref Stage เพื่อให้ alias กำหนด memory ของแต่ละ stage ของ function ทุกตัว"
      ],
      "answerIndex": 2,
      "explanation": "ใช้ **Parameters** (เช่น `Stage`) ส่งค่าด้วย `--parameter-overrides` และใช้ **Mappings/Conditions** เลือก memory/timeout ตาม environment · Globals/comment ต้องแก้ไฟล์ทุกครั้ง · ชื่อ stack ต่างกันแยก resource แต่ไม่เปลี่ยน memory ให้เอง · AutoPublishAlias ใช้ตั้งชื่อ alias ไม่ได้กำหนด memory"
    },
    {
      "q": "ทีมต้องการเรียก function ผ่าน API Gateway ที่ต้อง **ตรวจ request body ด้วย request validation และใช้ API key กับ usage plan** ในแอป SAM ควรกำหนดอย่างไร?",
      "options": [
        "ใช้ AWS::Serverless::HttpApi แล้วกำหนด event ของ function เป็น Type: HttpApi ซึ่งมีให้ครบ",
        "ใช้ AWS::Serverless::StateMachine ที่รับ request ผ่าน Express workflow",
        "ใช้ AWS::Serverless::Application นำเข้า API ที่ publish ใน SAR แล้วแก้ค่า",
        "ใช้ AWS::Serverless::Api (REST API) แล้วกำหนด event ของ function เป็น Type: Api"
      ],
      "answerIndex": 3,
      "explanation": "**`AWS::Serverless::Api`** สร้าง **REST API (v1)** ที่มี API keys/usage plans, request validation, WAF · HttpApi (v2) ตัดฟีเจอร์เหล่านี้ออก · StateMachine สร้าง Step Functions ไม่ใช่ API · Application นำเข้า nested app ซึ่งไม่ได้รับประกันว่ามีฟีเจอร์ที่ต้องการ"
    },
    {
      "q": "ทีมต้องการ workflow ประสานงานหลายขั้นตอนใน SAM template เดียวกับ Lambda โดยกำหนด definition และ IAM role ให้อัตโนมัติ **โดยไม่เขียน AWS::StepFunctions::StateMachine และ role เองแบบยาว** ควรใช้ resource ใด?",
      "options": [
        "AWS::Serverless::StateMachine",
        "AWS::Serverless::Application",
        "AWS::Serverless::SimpleTable",
        "AWS::Serverless::HttpApi"
      ],
      "answerIndex": 0,
      "explanation": "**`AWS::Serverless::StateMachine`** สร้าง Step Functions state machine พร้อม definition, role และ logging แบบย่อ · Application ใช้นำเข้า nested app · SimpleTable สร้าง DynamoDB table · HttpApi สร้าง HTTP API ไม่ใช่ workflow"
    },
    {
      "q": "ทีมแอป SAM ต้องการให้ container image ที่ build จาก Dockerfile ถูกใช้เป็น Lambda function และต้องการให้คำสั่ง package/deploy อัปโหลด artifact ไปยังที่เก็บที่เหมาะสมโดยอัตโนมัติ artifact จะถูกอัปโหลดไปที่ใด?",
      "options": [
        "S3 ทั้งสองแบบ เพราะ Lambda รับ artifact จาก S3 เท่านั้น",
        "Amazon ECR สำหรับ container image ส่วนแพ็กเกจแบบ zip ไปที่ S3",
        "Amazon ECR ทั้งสองแบบ เพราะ SAM บังคับให้ zip ถูกแปลงเป็น image",
        "CodeArtifact สำหรับ container image ส่วน zip ไปที่ S3 เหมือนเดิม"
      ],
      "answerIndex": 1,
      "explanation": "เมื่อ package/deploy SAM อัปโหลด **zip ไป S3** และ **container image ไป ECR** แล้วเขียน template ใหม่ให้ชี้ที่นั่น · Lambda ไม่ได้รับ image จาก S3 · SAM ไม่บังคับแปลง zip เป็น image · CodeArtifact เก็บ package dependencies ไม่ใช่ container image"
    },
    {
      "q": "ทีมเริ่มต้นสร้างโปรเจกต์ serverless ใหม่ ต้องการ scaffold ที่มี template.yaml, ตัวอย่าง handler และโครงสร้างโฟลเดอร์ โดยเลือก runtime และชนิด package (Zip/Image) ได้ ควรเริ่มด้วยคำสั่งใดของ SAM CLI?",
      "options": [
        "sam build (คอมไพล์โค้ด)",
        "sam deploy --guided (deploy)",
        "sam init (สร้าง scaffold)",
        "sam publish (เผยแพร่ขึ้น SAR)"
      ],
      "answerIndex": 2,
      "explanation": "**`sam init`** สร้าง scaffold โปรเจกต์จาก starter template โดยเลือก runtime และ package type ได้ · `sam build` คอมไพล์โค้ดและ dependencies ในโปรเจกต์ที่มีอยู่แล้ว · `sam deploy --guided` ใช้ deploy ครั้งแรก · `sam publish` เผยแพร่ขึ้น SAR"
    },
    {
      "q": "ทีมกำลังเปรียบเทียบเครื่องมือ IaC สำหรับโปรเจกต์ที่เป็น Lambda + API Gateway + DynamoDB ล้วน ทีมไม่ถนัดเขียนโปรแกรมและต้องการ **YAML สั้นที่สุด** พร้อมทดสอบ Lambda ในเครื่องด้วย Docker ควรเลือกอะไร?",
      "options": [
        "AWS CDK เพราะเขียนด้วยภาษาโปรแกรมและมี local engine ของตัวเองสำหรับ Lambda",
        "CloudFormation แบบ raw เพราะมี local engine จำลอง Lambda ผ่าน Docker",
        "AWS CDK เพราะสร้างได้เฉพาะ serverless จึงสั้นกว่า YAML ของ SAM",
        "AWS SAM เพราะเน้น serverless เขียน YAML สั้นและมี sam local"
      ],
      "answerIndex": 3,
      "explanation": "**SAM** เน้น serverless เขียน YAML สั้น และมี **`sam local`** (Docker) ทดสอบในเครื่อง · CDK เขียนด้วยภาษาโปรแกรมซึ่งทีมไม่ถนัด และไม่มี local engine ของตัวเอง (ใช้ SAM CLI ร่วมได้) · CloudFormation raw ไม่มี local engine · CDK ไม่จำกัดเฉพาะ serverless"
    },
    {
      "q": "ทีมใช้ CDK สร้าง infrastructure อยู่แล้ว แต่ต้องการทดสอบ Lambda function ในเครื่องก่อน deploy ด้วยวิธีเดียวกับทีมที่ใช้ SAM โดย **ไม่ย้ายไปเขียน SAM template** ทำได้อย่างไร?",
      "options": [
        "รัน cdk synth แล้วใช้ sam local invoke กับ template ที่ synth ออกมา",
        "รัน cdk deploy --local เพื่อให้ CDK รัน Lambda ในเครื่องผ่าน Docker",
        "แปลง CDK app เป็น SAM template ด้วย cdk import แล้วใช้ sam local invoke",
        "รัน cdk watch เพื่อเปิด local endpoint ที่จำลอง Lambda service ให้เรียก"
      ],
      "answerIndex": 0,
      "explanation": "CDK ใช้ **SAM CLI** ทดสอบ local ได้ โดย **`cdk synth`** แล้ว **`sam local invoke`** กับ template ที่ได้ · ไม่มี flag `--local` ใน cdk deploy · `cdk import` ใช้นำ resource ที่มีอยู่เข้า stack ไม่ใช่แปลงเป็น SAM · `cdk watch` ใช้ deploy อัตโนมัติ (hotswap) ไม่ใช่ local emulator"
    },
    {
      "q": "ทีมใช้ `sam deploy` หลังจาก `sam build` แล้ว พบว่าไม่มี artifact ถูกสร้างอย่างที่คาดไว้ใน `.aws-sam/` ข้อใดคือหน้าที่ของ `sam build` ในลำดับ workflow ที่ถูกต้อง?",
      "options": [
        "zip artifact แล้วอัปโหลดขึ้น S3 พร้อมเขียน CodeUri ใหม่ใน template ที่ได้ ใน template ที่ได้",
        "คอมไพล์โค้ดและติดตั้ง dependencies เป็น artifact ใน .aws-sam/ ก่อนขั้น package และ deploy",
        "สร้าง CloudFormation stack และ change set จาก template แล้วรอจนสถานะเป็นสำเร็จ ให้เรียบร้อย",
        "เปิด local HTTP server จำลอง API Gateway เพื่อทดสอบ function ในเครื่อง"
      ],
      "answerIndex": 1,
      "explanation": "ลำดับ **build → package → deploy** (sam deploy ทำขั้น package ให้ในตัวได้) โดย **`sam build`** คอมไพล์และติดตั้ง dependencies เป็น artifact ใน `.aws-sam/` · zip + อัปโหลด S3 คือ `sam package` · การสร้าง stack/change set คือ `sam deploy` · local HTTP server คือ `sam local start-api`"
    }
  ],
  "examQuestions": [
    {
      "q": "An e-commerce company writes a YAML template that contains four `AWS::Serverless::Function` resources and one `AWS::DynamoDB::Table` resource. The CI/CD team uses only the AWS CLI to run `aws cloudformation deploy`, but the stack fails with the error `Template format error: Unrecognized resource types: [AWS::Serverless::Function]`. The pipeline's IAM permissions are complete and the syntax of every resource's properties is correct. The team needs to fix the problem with the **LEAST amount of change**.",
      "options": [
        "Add `Transform: AWS::Serverless-2016-10-31` at the top level of the template so that CloudFormation expands the SAM resources.",
        "Create a Lambda function and register it as an `AWS::CloudFormation::Macro` named Serverless for the stack to use to expand the resources.",
        "Install the SAM CLI on the build agent and run `sam validate` before every `aws cloudformation deploy`.",
        "Change the Type of every function to `AWS::Lambda::Function` and write the execution roles and permissions manually."
      ],
      "answerIndex": 0,
      "explanation": "CloudFormation recognizes `AWS::Serverless::*` types only when the template declares `Transform: AWS::Serverless-2016-10-31`, an AWS-hosted macro that expands SAM syntax into actual resources on the service side · Building a custom macro with Lambda recreates something that already exists, adds overhead, and is not the correct transform name · `sam validate` only checks syntax locally and does not fix a template that is missing the Transform, so the deployment still fails · Converting to `AWS::Lambda::Function` works but requires rewriting all roles and permissions, which is not the least amount of change"
    },
    {
      "q": "The platform team at a fintech company builds a serverless identity-card verification application with SAM (API Gateway, Lambda, and DynamoDB). Teams at three partner companies, each using a different AWS account, must be able to deploy the application themselves. The application must have a version, a description, and a license so that it is easy to find and select, and the partners must not have access to the source code repository. Which solution meets these requirements with the **LEAST operational overhead**?",
      "options": [
        "Run `aws cloudformation package` and open the S3 bucket policy that holds the template so that all three accounts can read it.",
        "Use `sam publish` to publish the application to the Serverless Application Repository and share it with the partner accounts.",
        "Create a CloudFormation StackSet from the template and deploy it to each of the three partner accounts.",
        "Publish the business logic as a Lambda layer version and grant `lambda:GetLayerVersion` permission to each account."
      ],
      "answerIndex": 1,
      "explanation": "The Serverless Application Repository (SAR) is designed for sharing SAM applications across accounts: it provides versioning, metadata, and licensing, and partners can deploy with one click without access to the source · Sharing the template through an S3 bucket policy works but provides no catalog, versioning, or license, and permissions must be managed manually · A StackSet deploys from our account into other accounts and requires a trust/organization relationship, so partners cannot choose and deploy it themselves · A Lambda layer can share only libraries or code, not an entire application with API Gateway and DynamoDB"
    },
    {
      "q": "A development team maintains an order-management SAM template with 12 Lambda functions. Every function uses the same Runtime `nodejs20.x`, Timeout of 30 seconds, MemorySize of 256 MB, and environment variable `LOG_LEVEL=info`, except the function `ReportFunction`, which needs a MemorySize of 1024 MB. The team currently copies these properties in 12 places, which leads to frequent editing mistakes. The team wants to reduce the duplication **without splitting the template**.",
      "options": [
        "Declare Parameters for each value and reference them with `!Ref` in all 12 functions, changing the defaults in one place in the template.",
        "Store all the values in `samconfig.toml` through `parameter_overrides` so that SAM applies them to every function.",
        "Define the shared values in the `Globals` section under `Function`, and override MemorySize on `ReportFunction`.",
        "Split each function into an `AWS::Serverless::Application` that uses a shared central template."
      ],
      "answerIndex": 2,
      "explanation": "`Globals` sets default values once for all resources of the same type, and any individual resource can override a value, which fits `ReportFunction` needing different memory · Parameters with `!Ref` reduce the number of places to change a value but still require repeating the property in all 12 functions · `parameter_overrides` in samconfig only passes values into Parameters and does not apply properties to functions automatically · Splitting into nested applications adds complexity and requires another shared template, which is unnecessary for a single template"
    },
    {
      "q": "A retail company's sales reporting application uses a Lambda function that must read and write items in a DynamoDB table named `Orders`, which is defined in the same SAM template. The security team requires that the function can access only this one table and only the data-plane actions it needs. The developers do not want to write IAM policy JSON themselves. Which approach follows the principle of **least privilege** MOST appropriately?",
      "options": [
        "Attach the AWS managed policy `AmazonDynamoDBFullAccess` through the function's `Policies` property.",
        "Write an inline policy that allows `dynamodb:*` on the ARN of the `Orders` table in the function's `Policies`.",
        "Use the policy template `DynamoDBReadPolicy` with `TableName: !Ref Orders` for the function.",
        "Use the SAM policy template `DynamoDBCrudPolicy` in the `Policies` property with `TableName: !Ref Orders`."
      ],
      "answerIndex": 3,
      "explanation": "`DynamoDBCrudPolicy` is a prebuilt permission set in which AWS defines the data-plane actions (read/write/delete items) and scopes them to the specified table, with no need to write JSON · `AmazonDynamoDBFullAccess` grants all actions on all tables, which exceeds least privilege · An inline `dynamodb:*` limits access to the table but grants more actions than needed, such as deleting the table, and must be written manually · `DynamoDBReadPolicy` is scoped correctly but grants only read permissions, so the function cannot write items"
    },
    {
      "q": "A team uses SAM to build a web application session store. The DynamoDB table needs only a single partition key named `sessionId` (String), with no sort key, no GSI/LSI, and no stream, and the default billing mode that SAM applies is acceptable. The team lead wants the template to be as short and readable as possible. Which resource should be used to declare the table?",
      "options": [
        "`AWS::Serverless::SimpleTable` with a `PrimaryKey` named `sessionId` of type String.",
        "`AWS::DynamoDB::Table` with `AttributeDefinitions`, `KeySchema`, and `BillingMode` all fully specified.",
        "`AWS::DynamoDB::GlobalTable` with a single replica Region and a key schema.",
        "`AWS::Serverless::Application` that references a sample application from the Serverless Application Repository that creates a session table."
      ],
      "answerIndex": 0,
      "explanation": "`AWS::Serverless::SimpleTable` is designed for tables with a single primary key; specifying only `PrimaryKey` produces a usable table, which makes it the shortest option · `AWS::DynamoDB::Table` works and is required when GSI/LSI or streams are needed, but AttributeDefinitions and KeySchema must be written manually, making the template unnecessarily longer · GlobalTable is designed for multi-Region replication, which the scenario does not need, and it is more complex · Pulling an application from SAR just to create one table adds a dependency and overhead that are unnecessary"
    },
    {
      "q": "A news startup wants to expose a public endpoint so that a mobile app can invoke a Lambda function over HTTPS, using SAM. Customers sign in through an external OIDC identity provider, and the API must validate a JWT before invoking the function. API keys, usage plans, and request validation are not required. The team wants the **LOWEST cost and latency** while still using a managed authorizer. How should the function's event be defined?",
      "options": [
        "`Type: Api` with a Cognito user pool authorizer defined through `AWS::Serverless::Api`.",
        "`Type: HttpApi` with a JWT authorizer that points to the issuer and audience of the OIDC provider.",
        "Enable `FunctionUrlConfig` with `AuthType: AWS_IAM` and have the mobile app sign requests with SigV4.",
        "Set up an Application Load Balancer that uses the Lambda function as a target and configure an authenticate-oidc action."
      ],
      "answerIndex": 1,
      "explanation": "An HTTP API (`Type: HttpApi`) is cheaper and has lower latency than a REST API and has a built-in JWT authorizer for OIDC/OAuth 2.0, which fits a scenario that does not need the advanced REST features · `Type: Api` works but costs more per request, and a Cognito authorizer is tied to a user pool rather than directly to an external OIDC provider · A Function URL supports only `AWS_IAM` or `NONE`, has no JWT authorizer, and requires clients to sign with SigV4 · An ALB has a fixed hourly charge and is not suited to exposing a simple, cost-focused API"
    },
    {
      "q": "A ticket-booking team uses SAM to deploy a Lambda function `BookingFunction` behind API Gateway. Currently every deployment shifts 100% of traffic to the new version immediately. Last month a bug caused all customers to receive errors. The team wants the new version to receive 10% of traffic first, wait 5 minutes, and then shift the remaining traffic all at once, with **automatic rollback** if a CloudWatch alarm for errors fires, without writing custom control scripts.",
      "options": [
        "Set a `DeploymentPreference` of Type `Canary10Percent5Minutes` with `Alarms` but do not define an alias for the function.",
        "Set `AutoPublishAlias: live` with a `DeploymentPreference` of Type `Linear10PercentEvery1Minute` and specify `Alarms`.",
        "Set `AutoPublishAlias: live` together with a `DeploymentPreference` of Type `Canary10Percent5Minutes` and specify `Alarms`.",
        "Create an `AWS::Lambda::Alias` with a `RoutingConfig` weight of 0.1 to the new version, and manually adjust it to 1.0 after waiting 5 minutes."
      ],
      "answerIndex": 2,
      "explanation": "Shifting Lambda traffic with CodeDeploy requires an alias whose weights can be shifted, which `AutoPublishAlias` creates, and `DeploymentPreference` defines the Canary10Percent5Minutes pattern (10% first, wait 5 minutes, then the remaining 100% at once) with `Alarms` for rollback · A DeploymentPreference without an alias cannot shift traffic · Linear10PercentEvery1Minute adds 10% every minute, not a single step followed by a wait · An alias with a manually adjusted RoutingConfig has no CodeDeploy, so there is no automatic rollback on alarms and it must be controlled by hand"
    },
    {
      "q": "A banking team sets `AutoPublishAlias: live` and a `DeploymentPreference` of type `Linear10PercentEvery10Minutes` for `TransferFunction`. After deploying a new version, an engineer watches the deployment and sees that after 15 minutes most traffic still goes to the previous version, with no alarms or errors. The team wonders whether the process is stuck. Which statement correctly describes the behavior of this DeploymentPreference value?",
      "options": [
        "It shifts the first 10%, waits 10 minutes, and then shifts the remaining 90% all at once.",
        "It shifts 100% of traffic to the new version immediately, then spends 10 minutes validating before deleting the old version.",
        "It shifts 10% at a time, and each step requires an approver in the CodeDeploy console before the next step proceeds.",
        "The alias `live` shifts traffic to the new version 10% every 10 minutes until it reaches 100%, so this is normal."
      ],
      "answerIndex": 3,
      "explanation": "The Linear type increases the share in equal increments over time, so Linear10PercentEvery10Minutes adds 10% every 10 minutes until 100% (about 90 minutes in total), meaning that at minute 15 most traffic still on the previous version is normal · Shifting a first portion, waiting, and then shifting everything is Canary, not Linear · Shifting 100% immediately is AllAtOnce · Lambda deployment preferences have no manual approval step; progression is automatic based on time, unless an alarm or a failed hook triggers a rollback"
    },
    {
      "q": "The backend team of a payments platform uses SAM and CodeDeploy to deploy `ChargeFunction` gradually. The team now wants to add a step that verifies the new version with an integration test that calls the real DynamoDB table and SQS queue of that environment **before even 1% of real traffic is sent to the new version**. If the test fails, the deployment must roll back automatically. What should be configured in the SAM template?",
      "options": [
        "Set `Hooks: PreTraffic` in `DeploymentPreference` to point to a Lambda function that runs the integration test.",
        "Set `Hooks: PostTraffic` in `DeploymentPreference` to point to a Lambda function that runs the integration test.",
        "Add a CloudWatch alarm on the error rate to `Alarms` so that CodeDeploy monitors it while traffic is being shifted.",
        "Run `sam local invoke` in the CI pipeline with a test event before running `sam deploy`."
      ],
      "answerIndex": 0,
      "explanation": "The `PreTraffic` hook runs before CodeDeploy starts shifting traffic, so it tests the new version in the real environment with no real users involved, and a failure reported by the hook triggers a rollback · `PostTraffic` runs after traffic has been fully shifted, when users have already been affected · `Alarms` detect problems from real users who have already arrived during the shift, not before traffic is received · `sam local invoke` runs in Docker on the local machine and does not test the deployed version against the environment's real resources"
    },
    {
      "q": "A developer on a mobile backend team is writing a REST API with SAM and wants to test the endpoint `GET /hello`, which is bound to a Lambda function, by running `curl http://127.0.0.1:3000/hello` from a laptop without deploying to AWS. Docker is installed on the machine, and the template has a correct event of type Api. Which SAM CLI command enables this kind of testing?",
      "options": [
        "`sam local invoke HelloFunction -e event.json` using an API Gateway proxy-style event.",
        "`sam local start-api` to start a local HTTP server that emulates API Gateway.",
        "`sam local start-lambda` to start a local endpoint for the Lambda service.",
        "`sam local generate-event apigateway aws-proxy` and then pass the output to curl."
      ],
      "answerIndex": 1,
      "explanation": "`sam local start-api` starts an HTTP server (port 3000) that emulates API Gateway by reading the Api events from the template, so it can be called with curl or a browser, and it runs the function in a Docker container · `sam local invoke` runs a function once with an event and does not open an HTTP endpoint · `sam local start-lambda` emulates the Lambda service API for the AWS SDK and does not route paths such as `/hello` · `generate-event` only generates a sample JSON payload and does not start any server"
    },
    {
      "q": "A QA team writes integration tests with the AWS SDK for Python (boto3) that call `lambda_client.invoke(FunctionName='MyFunction', ...)` on several functions defined in a SAM template. The team wants the same test suite to run on developer machines without deploying to AWS and without changing the test code, other than pointing `endpoint_url` to localhost. Which SAM CLI command meets these requirements?",
      "options": [
        "`sam local start-api` to start a local endpoint that emulates API Gateway for the tests to call over HTTP.",
        "`sam local invoke`, run for each function individually before every test run so that the results are ready to use.",
        "`sam local start-lambda` to start a local endpoint that emulates the Lambda service for the SDK to call.",
        "`sam local generate-event lambda` to generate an event and pass it to the tests through a file when the test run starts."
      ],
      "answerIndex": 2,
      "explanation": "`sam local start-lambda` starts an endpoint that imitates the Lambda Invoke API, so pointing the SDK's `endpoint_url` at it lets `invoke()` be called just like the real service · `start-api` emulates API Gateway, accepts HTTP paths, and does not support calling the Lambda Invoke API through the SDK · `sam local invoke` runs once and exits, so it is not a server that the SDK can call repeatedly · `generate-event` is only a tool for generating sample payloads, not a function runner"
    },
    {
      "q": "An image-processing team at a media company has a Lambda function `ThumbnailFunction` that is triggered by an S3 event when a new object is created. Before deploying, a developer wants to test the logic locally with an event whose structure matches a real S3 object-created event, **without deploying and without uploading a real file to S3**. Docker and the SAM CLI are already installed. What should the developer do?",
      "options": [
        "Deploy the stack to a dev environment and run `sam remote invoke` to send a sample event to the function.",
        "Run `sam local start-api` and use `curl -X POST` to send JSON copied from the S3 documentation to the function's path.",
        "Run `sam local invoke ThumbnailFunction` without specifying an event and let SAM generate an S3 event automatically.",
        "Generate an event with `sam local generate-event s3 put`, save it to a file, and run `sam local invoke` with `-e`."
      ],
      "answerIndex": 3,
      "explanation": "`sam local generate-event s3 put` generates a payload with the same structure as a real S3 notification, which is then passed to the function in Docker with `sam local invoke -e event.json` without touching AWS · `sam remote invoke` calls a function already deployed in the cloud, which conflicts with the requirement not to deploy · `start-api` accepts only HTTP requests bound to Api events and does not trigger a function bound to S3 · Without `-e`, the function receives an empty event, not an S3 event, so the real logic is not tested"
    },
    {
      "q": "A team sets up a new serverless project for a medical appointment system with SAM. They have a `template.yaml` and code ready and are about to deploy to AWS for the first time. The team has not yet defined a stack name, a Region, or an S3 bucket for artifacts, and wants the CLI to **prompt interactively for the required values** and save the answers so that later deployments do not need them retyped. Which command should be run after `sam build`?",
      "options": [
        "`sam deploy --guided` so that the wizard prompts for values and saves them to `samconfig.toml`.",
        "`sam deploy` with no options, letting the CLI use defaults derived from the current account and Region.",
        "`sam init` so that the CLI prompts for the stack, Region, and S3 bucket and creates a config file.",
        "`sam package --s3-bucket` followed by `aws cloudformation deploy` with every flag specified manually."
      ],
      "answerIndex": 0,
      "explanation": "`sam deploy --guided` is a wizard that asks for the stack name, Region, S3 bucket, capabilities, and changeset confirmation and then saves them to `samconfig.toml`, so the next time `sam deploy` can be run directly · A bare `sam deploy` with no config has no stack name to use, so it must be specified manually · `sam init` creates a new project scaffold and does not configure deployment · Packaging and then using `aws cloudformation deploy` requires specifying the flags every time and does not save a samconfig"
    },
    {
      "q": "The DevOps team at an insurance company runs `sam deploy` in a pipeline for the first time with a template that declares a Lambda function without specifying a role, so SAM automatically creates an IAM execution role. The deployment fails with `InsufficientCapabilitiesException: Requires capabilities : [CAPABILITY_IAM]`, even though the pipeline's IAM user has `AdministratorAccess`. How should the team fix this so that the stack is created successfully?",
      "options": [
        "Pass `--capabilities CAPABILITY_AUTO_EXPAND` to allow CloudFormation to expand macros in the template.",
        "Pass `--capabilities CAPABILITY_IAM` to `sam deploy` to acknowledge that the template creates IAM resources.",
        "Specify `--role-arn` as a CloudFormation service role that has full permission to create IAM roles in this account.",
        "Add `--resolve-s3` so that SAM automatically creates a bucket for uploading artifacts before deployment."
      ],
      "answerIndex": 1,
      "explanation": "CloudFormation requires the caller to explicitly acknowledge with a capability when a template creates IAM resources, and `CAPABILITY_IAM` (or `CAPABILITY_NAMED_IAM` if the roles are custom-named) is that acknowledgment, regardless of whether the user has sufficient permissions · `CAPABILITY_AUTO_EXPAND` acknowledges the expansion of macros and nested stacks, which is unrelated to IAM · `--role-arn` changes the role CloudFormation uses to perform actions but does not replace the capability acknowledgment · `--resolve-s3` manages the artifact bucket, which is unrelated to this error"
    },
    {
      "q": "The platform team at a logistics company has a build agent with only the AWS CLI installed. It does not have the SAM CLI, and company policy prohibits installing additional tools. They have a SAM template in which the function code is in the folder that `CodeUri` points to, with all files ready to use (no build needed), and they want to deploy with `aws cloudformation package` followed by `aws cloudformation deploy`. Which statement correctly describes the result?",
      "options": [
        "It does not work, because the `AWS::Serverless-2016-10-31` Transform is processed only by the local SAM CLI and not by the service.",
        "It works, but the template must first be converted to plain CloudFormation with `sam translate` before it can be deployed.",
        "It works, because a SAM template is CloudFormation with a Transform, and package uploads the code to S3 and rewrites `CodeUri`.",
        "It works, but the code must first be zipped and uploaded to S3 manually, because `aws cloudformation package` does not handle `CodeUri`."
      ],
      "answerIndex": 2,
      "explanation": "`sam package` and `sam deploy` are equivalent to `aws cloudformation package` and `deploy`: package zips the code at `CodeUri`, uploads it to S3, and rewrites the template to point to S3, while the Transform is expanded by the CloudFormation service itself, so the SAM CLI is not needed · The claim that the Transform runs only in the SAM CLI is wrong because the macro runs on CloudFormation · Converting with `sam translate` first is not necessary · package already handles `CodeUri`, so no manual upload is needed (`sam build` is needed only when dependencies must be installed)"
    },
    {
      "q": "A food-ordering team has a single SAM template that must be deployed to both `dev` and `prod`. Each environment uses a different stack name, S3 bucket, Region, and `parameter_overrides` values. The team wants to keep these values in version control alongside the code and deploy with short commands, **without copying the template or writing scripts that hardcode the values**. What should the team do?",
      "options": [
        "Copy `template.yaml` to `template-dev.yaml` and `template-prod.yaml` and edit the values in each file to match its environment.",
        "Set the `Default` of each Parameter in the template to the prod values and override them for dev in the pipeline on every deployment.",
        "Write a shell script that uses `sed` to modify the values in `samconfig.toml` before running `sam deploy` for each environment.",
        "Store each set of values under `[prod.deploy.parameters]` and `[dev.deploy.parameters]` in `samconfig.toml` and use `--config-env`."
      ],
      "answerIndex": 3,
      "explanation": "`samconfig.toml` is structured as environment → command → parameters, so `[dev.deploy.parameters]` and `[prod.deploy.parameters]` can live in one file and be selected with `sam deploy --config-env prod`, using a single template · Copying the template causes the files to drift apart and requires changes in multiple places · Setting the Default to prod values stores only one set, and the stack name and Region are not template parameters · A `sed` script that modifies the file before deploying is a hardcoded script that is prone to editing mistakes, which the scenario asks to avoid"
    },
    {
      "q": "A team's SAM project has a `samconfig.toml` that sets `stack_name = \"my-app\"` and `region = \"ap-southeast-1\"` in `[default.deploy.parameters]`. Today an urgent incident occurs, and the team needs to deploy a hotfix as a separate stack named `my-app-hotfix`, using all other values from the existing file, and **without modifying the samconfig.toml file** in the repository. What should the team do?",
      "options": [
        "Run `sam deploy --stack-name my-app-hotfix`, because command-line options take precedence over the config file.",
        "Add `stack_name` to `[global.parameters]` by editing the file, because global values take precedence over the deploy command's values.",
        "Run `sam deploy --config-env hotfix`, which works even without a `[hotfix.deploy.parameters]` section in the config file.",
        "Run `sam deploy --parameter-overrides StackName=my-app-hotfix`, which changes the name of the stack that is created."
      ],
      "answerIndex": 0,
      "explanation": "The order of precedence is that the command line overrides command-specific values in the file, and command-specific values override `global`, so `--stack-name my-app-hotfix` overrides the value without touching the file, while other values (such as region) are still read from `default` · Editing `global` does not help because values under `deploy` take precedence over global, and it would also require modifying the file, which the scenario forbids · `--config-env hotfix` with no matching section gets no values and therefore does not provide a new stack name · `--parameter-overrides` passes values into the template's Parameters, not the CloudFormation stack name"
    },
    {
      "q": "A team's SAM application has a Lambda function with a fixed `FunctionName: orders-handler` declared in the template. The team wants to deploy the same template as two stacks, `app-dev` and `app-prod`, in the same AWS account and Region, with prod using a MemorySize of 1024 MB and dev using 256 MB. The attempt to deploy the second stack fails because of a duplicate resource name. How should the team adjust the setup while still using a single template file?",
      "options": [
        "Redeploy with the existing stack name, changing `--parameter-overrides` to the prod values and keeping the same function name in both sets.",
        "Use a `Stage` Parameter with `!Sub` to name resources and Mappings to select MemorySize, then deploy with different `--stack-name` values.",
        "Use `samconfig.toml` with `--config-env` alone, without modifying the template, and deploy as two different stacks.",
        "Deploy the `app-prod` stack to a different Region in the same account to avoid the duplicate name."
      ],
      "answerIndex": 1,
      "explanation": "Custom resource names must be unique within an account and Region, so the names must depend on Stage using `!Sub`, with Mappings/Conditions selecting the differing values, and then deploying with different `--stack-name` values produces separate sets of resources from one template · Reusing the existing stack name updates the dev stack into prod rather than creating a second set · samconfig only stores parameter values at deploy time, but the hardcoded name would still collide · Moving prod to another Region violates the requirement that both stay in the same account and Region"
    },
    {
      "q": "A membership registration service uses SAM to create an API that needs API keys and usage plans to throttle each partner's request rate, as well as **request validation that checks the JSON body against a schema at API Gateway before** Lambda is invoked, so that the function is not called with invalid payloads and the company does not pay for invocations of bad requests. How should the function's API be defined?",
      "options": [
        "Use `AWS::Serverless::HttpApi`, define the event as `Type: HttpApi`, and enable a request validator.",
        "Enable `FunctionUrlConfig` on the function and validate the JSON schema in the code before processing.",
        "Use `AWS::Serverless::Api` (REST API) and define the function's event as `Type: Api`.",
        "Use `Type: HttpApi` with a Lambda authorizer that validates the body against the schema before authorizing."
      ],
      "answerIndex": 2,
      "explanation": "API keys, usage plans, and request validation are features of API Gateway REST APIs, which SAM creates through `AWS::Serverless::Api` (event `Type: Api`), and validation rejects requests before they reach Lambda · HTTP APIs (`HttpApi`) are cheaper but lack request validation and REST-style usage plans/API keys · A Function URL has no validation, and the function must be invoked (incurring invocation charges) before the code can validate · An HTTP API Lambda authorizer is an additional function invocation, not a schema validation mechanism, and it still incurs invocation charges"
    },
    {
      "q": "An insurance claims processing team needs a multi-step workflow (verify documents, assess damage, approve) that calls Lambda functions defined in the same SAM template. The team wants to keep the Amazon States Language definition in a separate file, replace function ARNs using substitution, have SAM create the execution role from policy templates, and trigger the workflow on a nightly schedule, using a **SAM resource type directly**.",
      "options": [
        "`AWS::StepFunctions::StateMachine` with the `RoleArn` and policy written manually, plus a separate EventBridge rule.",
        "`AWS::Serverless::Function` that calls the Step Functions SDK to run the steps in sequence within the function's own code.",
        "`AWS::Serverless::Application` that references a prebuilt workflow template from the Serverless Application Repository.",
        "`AWS::Serverless::StateMachine` that specifies `DefinitionUri`, `DefinitionSubstitutions`, `Policies`, and a Schedule event."
      ],
      "answerIndex": 3,
      "explanation": "`AWS::Serverless::StateMachine` is the SAM resource for Step Functions that supports a definition from a file, `DefinitionSubstitutions`, policy templates for generating the role, and Events such as Schedule, matching every requirement · `AWS::StepFunctions::StateMachine` works but is not a SAM resource, so the role and the trigger rule must be written entirely by hand · A Lambda function that chains SDK calls across steps means writing the orchestration yourself and gives up Step Functions' retry and visual capabilities · A nested application from SAR is not the team's own workflow"
    },
    {
      "q": "A streaming platform team has a Lambda function that uses `PackageType: Image`, built from a Dockerfile, with an image of about 1.2 GB, in a SAM template. When running `sam deploy`, they get the error `Error: Missing option --image-repository`, even though `--s3-bucket` is specified correctly. The team wants to fix the deployment without changing the function's packaging format.",
      "options": [
        "Specify `--image-repository` as the URI of an Amazon ECR repository (or use `--resolve-image-repos`), because the image is stored in ECR.",
        "Change `--s3-bucket` to a bucket with a lifecycle configuration that can accommodate large artifacts.",
        "Push the image to a public Docker Hub repository and reference the Docker Hub `ImageUri` in this function's template.",
        "Increase the function's `EphemeralStorage` to 10 GB so that it can accommodate the large image at runtime."
      ],
      "answerIndex": 0,
      "explanation": "A Lambda container image must be stored in Amazon ECR (not S3), so for `PackageType: Image` the SAM CLI needs to know the destination repository through `--image-repository`, or it can be created with `--resolve-image-repos`; only zip packages use S3 · The size or lifecycle of the S3 bucket is irrelevant because the image is not stored there · Lambda does not support images from Docker Hub; the image must be in ECR (in a supported Region/account) · EphemeralStorage is the `/tmp` space at runtime and has nothing to do with where the image is stored at deployment"
    },
    {
      "q": "A developer at a gaming company is assigned to start a new serverless project with only a machine that has the SAM CLI and Docker installed and no files yet. The team wants to scaffold a project that contains `template.yaml`, a sample handler, a test folder, and sample events for the chosen runtime and package type (Zip or Image) so that work can begin immediately. Which command should the developer start with?",
      "options": [
        "`sam pipeline init` to create the CI/CD structure for the new project.",
        "`sam init` and then select a starter template, runtime, and package type.",
        "`sam build` to create the project structure from the CLI's default values.",
        "`sam deploy --guided` to create the project and the stack in AWS at the same time."
      ],
      "answerIndex": 1,
      "explanation": "`sam init` is the command that creates a scaffold from a starter template, letting you choose the runtime and package type, and it generates `template.yaml`, a handler, and sample events · `sam pipeline init` creates CI/CD pipeline files for an existing project, not application code · `sam build` requires a template and source to exist already, so it does not create a new project · `sam deploy --guided` also requires an existing, ready template"
    },
    {
      "q": "A retail company is choosing how to define infrastructure for a project that has only Lambda, API Gateway, and DynamoDB. The team consists of developers who are comfortable with YAML, and no one wants to learn a programming language for infrastructure. They also want to invoke functions locally before deploying with the same set of tools. Which option is MOST appropriate while requiring the **LEAST new tooling and knowledge**?",
      "options": [
        "AWS CDK with TypeScript, because it synthesizes to CloudFormation and has prebuilt constructs for serverless.",
        "Plain CloudFormation without a Transform, because it supports every resource type and deploys with `aws cloudformation deploy`.",
        "AWS SAM, because it uses concise serverless-specific YAML and has built-in `sam local`.",
        "AWS Copilot CLI, because it creates and deploys applications on AWS with a single command from the project directory."
      ],
      "answerIndex": 2,
      "explanation": "SAM is a CloudFormation extension for serverless that uses concise YAML and lets `sam local` test Lambda and APIs locally with Docker, which fits a team that knows YAML and does not want to learn a new language · CDK is powerful but requires writing in a programming language, and local testing requires synthesizing and then using the SAM CLI in addition · Plain CloudFormation requires writing out the Lambda, role, permission, and API resources at length and has no local testing · Copilot CLI is designed for container applications on ECS/App Runner, not Lambda"
    },
    {
      "q": "The infrastructure team at a media organization builds a stack with the AWS CDK (Python) that contains several Lambda functions. They want developers to test the functions locally before `cdk deploy` by invoking them in a container that emulates the Lambda runtime, without needing any resources in AWS. The SAM CLI and Docker are installed, but the CDK project has no `template.yaml` file. What should the team do?",
      "options": [
        "Run `sam local invoke` directly at the root of the CDK project, because the SAM CLI can read CDK code on its own without synthesizing.",
        "Run `cdk deploy --hotswap` to update the function on AWS and then invoke it with `sam remote invoke`.",
        "Run `cdk diff` to compare the stack and use the resulting output as the event for `sam local invoke` to continue testing.",
        "Run `cdk synth` to generate a CloudFormation template, then use `sam local invoke` pointing to the synthesized template."
      ],
      "answerIndex": 3,
      "explanation": "The SAM CLI works with CloudFormation templates, so the template that `cdk synth` generates (for example in `cdk.out`) can be passed to `sam local invoke <LogicalId> -t <template>` to test in Docker without deploying · The SAM CLI does not read CDK code directly, so it cannot find a template · `--hotswap` and `sam remote invoke` deploy to and call real AWS, which conflicts with the requirement of having no resources in AWS · `cdk diff` shows stack differences and does not generate an event or a template for invocation"
    },
    {
      "q": "A data analytics team uses a CI pipeline that checks out fresh code (the repository has no `node_modules` folder because it is in `.gitignore`) and immediately runs `sam deploy` with a template that has `CodeUri: src/`, where `package.json` lists the dependency `axios`. After deployment, the function fails with `Cannot find module 'axios'`, even though it passed testing on the developer's machine. How should the team fix this?",
      "options": [
        "Run `sam build` before `sam deploy` to install the dependencies and create the artifact in `.aws-sam/build`.",
        "Increase the function's MemorySize to a higher value so that Lambda can load all the modules completely.",
        "Run `sam deploy --force-upload` to upload the artifact again and overwrite the existing one in S3.",
        "Change the `Runtime` to the latest Node.js version so that the runtime installs the dependencies itself at startup."
      ],
      "answerIndex": 0,
      "explanation": "`sam build` compiles the code and installs the dependencies listed in `package.json` into `.aws-sam/build`, which `sam deploy` then packages and uploads; without a build, the package contains only the source in `src/` and therefore has no `axios` · Increasing memory addresses a resource problem, not missing files · `--force-upload` re-uploads the same package, which still lacks the dependencies · The Lambda runtime does not install dependencies from `package.json`, regardless of version"
    }
  ]
};

export default topic;
