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
          "text": "**AWS SAM (Serverless Application Model)** คือ framework แบบ **open-source** สำหรับสร้าง **serverless application** บน AWS (Lambda, API Gateway, DynamoDB, Step Functions ฯลฯ) จุดสำคัญที่ต้องจำคือ SAM เป็น **extension ของ CloudFormation** ไม่ใช่บริการแยก เราเขียน template สั้นๆ แบบ serverless แล้ว SAM จะ **transform** มันให้กลายเป็น CloudFormation resource เต็มรูปแบบตอน deploy"
        },
        {
          "type": "paragraph",
          "text": "หัวใจคือ template ทุกไฟล์ต้องมีบรรทัด **Transform: AWS::Serverless-2016-10-31** ซึ่งเป็น **CloudFormation macro** ที่บอกให้ engine ขยาย SAM syntax (เช่น 1 resource Function) ออกเป็นหลาย CloudFormation resource จริง (Lambda function + IAM Role + Log Group + API Gateway ฯลฯ)"
        },
        {
          "type": "code",
          "text": "AWSTemplateFormatVersion: '2010-09-09'\nTransform: AWS::Serverless-2016-10-31   # บรรทัดบังคับของ SAM\nDescription: Hello SAM\n\nResources:\n  HelloFunction:\n    Type: AWS::Serverless::Function\n    Properties:\n      CodeUri: hello/        # local path ตอน dev\n      Handler: app.handler\n      Runtime: nodejs20.x\n      Events:\n        Api:\n          Type: Api\n          Properties:\n            Path: /hello\n            Method: get",
          "lang": "yaml"
        },
        {
          "type": "bulletList",
          "items": [
            "**Transform: AWS::Serverless-2016-10-31** = ค่าคงที่ ต้องจำเป๊ะ (วันที่ 2016-10-31)",
            "SAM ใช้ **engine ของ CloudFormation** ทั้งหมด: stack, change set, rollback",
            "ผสม **raw CloudFormation resource** กับ SAM resource ในไฟล์เดียวได้",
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
          "type": "callout",
          "variant": "note",
          "body": "sam deploy รุ่นใหม่รวมขั้น package ให้ในตัว (ใส่ --resolve-s3 ให้สร้าง/ใช้ managed bucket อัตโนมัติ) แต่ในเชิงแนวคิดข้อสอบ ลำดับยังเป็น build -> package -> deploy"
        },
        {
          "type": "bulletList",
          "items": [
            "**`sam package` = `aws cloudformation package`** และ **`sam deploy` = `aws cloudformation deploy`** — template SAM คือ CloudFormation ที่มี **`Transform: AWS::Serverless-2016-10-31`**",
            "deploy template ที่สร้าง IAM role ต้องใส่ **`--capabilities CAPABILITY_IAM`** (หรือ `CAPABILITY_NAMED_IAM`)",
            "**`sam publish`** เผยแพร่แอปขึ้น **Serverless Application Repository (SAR)**"
          ]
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
          "desc": "สร้าง **Lambda function** + IAM execution role + (ถ้ามี Events) trigger ต่างๆ รองรับ Events หลาย Type: Api, HttpApi, S3, SNS, SQS, Schedule, DynamoDB, Kinesis ฯลฯ มี property สำคัญเช่น Runtime, Handler, MemorySize, Timeout, Policies, AutoPublishAlias, DeploymentPreference"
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
          "type": "bulletList",
          "items": [
            "**SAM กับ DynamoDB**: ใช้ `AWS::Serverless::SimpleTable` (primary key เดียว, ไม่มี index/stream) หรือ `AWS::DynamoDB::Table` ปกติเมื่อต้องการ GSI/Streams — ให้ function เข้าถึงด้วย **Policy Template** เช่น `DynamoDBCrudPolicy` และส่งชื่อ table เข้า **Environment Variables** ด้วย `!Ref`",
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
          "type": "bulletList",
          "items": [
            "ตัวอย่าง template: **DynamoDBCrudPolicy**, **DynamoDBReadPolicy**, **S3ReadPolicy**, **S3CrudPolicy**, **SQSPollerPolicy** (poll SQS: ReceiveMessage/DeleteMessage/ChangeMessageVisibility), **SQSSendMessagePolicy**, **SNSPublishMessagePolicy**, **LambdaInvokePolicy**",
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
          "text": "SAM ผสานกับ **CodeDeploy** เพื่อทำ **traffic shifting** ของ Lambda แบบค่อยเป็นค่อยไป ลดความเสี่ยงเมื่อ deploy version ใหม่ มี 2 ส่วนสำคัญที่ต้องตั้งร่วมกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**AutoPublishAlias** — สั่งให้ SAM publish Lambda **version ใหม่** ทุกครั้งที่ deploy และชี้ **alias** ไปที่ version นั้น (จำเป็นต้องมีก่อน shift traffic ได้)",
            "**DeploymentPreference** — กำหนด **รูปแบบ** การ shift traffic (Type) และ Hooks สำหรับ validation"
          ]
        },
        {
          "type": "code",
          "text": "MyFunction:\n  Type: AWS::Serverless::Function\n  Properties:\n    Handler: app.handler\n    Runtime: nodejs20.x\n    AutoPublishAlias: live        # จำเป็น! สร้าง version + alias\n    DeploymentPreference:\n      Type: Canary10Percent5Minutes\n      Alarms:                      # ถ้า alarm trigger -> rollback\n        - !Ref ErrorAlarm\n      Hooks:\n        PreTraffic: !Ref PreTrafficHookFn   # validate ก่อน shift\n        PostTraffic: !Ref PostTrafficHookFn # validate หลัง shift",
          "lang": "yaml"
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
          "body": "Hooks: **PreTraffic** รันก่อนเริ่ม shift, **PostTraffic** รันหลัง shift ครบ ถ้า validation function fail หรือ CloudWatch **Alarms** trigger -> CodeDeploy **rollback** อัตโนมัติ"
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
          "type": "heading",
          "text": "Packaging ขึ้น S3"
        },
        {
          "type": "paragraph",
          "text": "ตอน dev ในไฟล์ template **CodeUri ชี้ local path** เมื่อรัน **sam package/deploy** SAM จะ zip โค้ดอัปขึ้น **S3 bucket** แล้วเขียน packaged template ใหม่ให้ CodeUri เป็น **S3 URI** จากนั้น CloudFormation จึงดึง artifact จาก S3 ตอน deploy (กรณี container image จะอัปขึ้น **ECR** แทน)"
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
          "text": "ต้องการ deploy template เดียวไปหลาย environment (dev/test/prod) ทำได้หลายแบบร่วมกัน"
        },
        {
          "type": "heading",
          "text": "samconfig.toml / samconfig.yaml"
        },
        {
          "type": "bulletList",
          "items": [
            "ไฟล์ config ระดับ project อยู่ที่ **root ของ project** (ข้าง template.yaml) default ชื่อ **`samconfig.toml`** (รองรับ **YAML** ด้วย) และใช้ **`--config-file`** ระบุไฟล์อื่นได้",
            "จัดโครงสร้างเป็น **environment -> command -> parameters** เช่น `[default.deploy.parameters]`, `[prod.deploy.parameters]` (environment เริ่มต้นชื่อ **`default`**)",
            "เลือก environment ด้วย **`--config-env prod`** เช่น `sam deploy --config-env prod`",
            "ใส่ค่าที่ใช้ร่วมทุกคำสั่งไว้ที่ **`global`** | ค่าของคำสั่งเฉพาะ (เช่น deploy) **ชนะ** global | ค่าที่ระบุใน **command line ชนะ** ไฟล์ config"
          ]
        },
        {
          "type": "heading",
          "text": "Parameters, Mappings & Conditions ใน template"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **`Parameters`** (เช่น `Stage`) ส่งค่าตอน deploy ผ่าน `--parameter-overrides Stage=prod` หรือใส่ `parameter_overrides` ใน samconfig",
            "ใช้ **`Mappings`/`Conditions`** เลือกค่าตาม environment (เช่น memory/timeout ต่างกันใน prod)",
            "**ตั้งชื่อ stack ต่างกัน** ต่อ environment (`--stack-name my-app-prod`) เพื่อสร้าง resource แยกชุด | หรือใช้ **คนละ AWS account** ต่อ environment (แนะนำสำหรับ prod)",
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
          "body": "จุดที่ออกบ่อย: (1) Transform: AWS::Serverless-2016-10-31 (2) AutoPublishAlias + DeploymentPreference ต้องคู่กันสำหรับ traffic shifting (3) Canary = ก้อนเดียวแล้วรอ vs Linear = เพิ่มเท่าๆ กัน (4) Policy Templates สำหรับ least-privilege (5) sam local start-api vs start-lambda (6) SAR สำหรับ reuse/แชร์ app",
          "title": "Tips สำหรับการสอบ"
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
      "q": "บริษัท e-commerce แห่งหนึ่งเขียน template YAML ที่มี resource `AWS::Serverless::Function` จำนวน 4 ตัว และ `AWS::DynamoDB::Table` อีก 1 ตัว ทีม CI/CD ใช้ AWS CLI อย่างเดียวรัน `aws cloudformation deploy` แต่ stack ล้มเหลวพร้อม error ว่า `Template format error: Unrecognized resource types: [AWS::Serverless::Function]` ทั้งที่ IAM permission ของ pipeline ครบ และ syntax ของ properties ถูกต้องทุกตัว ทีมต้องการแก้ปัญหานี้ด้วย **การเปลี่ยนแปลงน้อยที่สุด**",
      "options": [
        "เพิ่ม `Transform: AWS::Serverless-2016-10-31` ที่ระดับบนสุดของ template ให้ CloudFormation ขยาย SAM resource",
        "สร้าง Lambda function เพิ่มแล้วลงทะเบียนเป็น `AWS::CloudFormation::Macro` ชื่อ Serverless ให้ stack เรียกใช้ขยาย resource",
        "ติดตั้ง SAM CLI บน build agent แล้วรัน `sam validate` ก่อนทุกครั้งที่ `aws cloudformation deploy`",
        "เปลี่ยน Type ของทุก function เป็น `AWS::Lambda::Function` แล้วเขียน execution role และ permission เพิ่มเอง"
      ],
      "answerIndex": 0,
      "explanation": "CloudFormation รู้จัก type `AWS::Serverless::*` ก็ต่อเมื่อ template ประกาศ `Transform: AWS::Serverless-2016-10-31` ซึ่งเป็น macro ที่ AWS host ไว้ให้และขยาย SAM syntax เป็น resource จริงฝั่ง service · การสร้าง macro เองด้วย Lambda เป็นการสร้างสิ่งที่มีอยู่แล้ว เพิ่ม overhead และไม่ใช่ชื่อ transform ที่ถูกต้อง · `sam validate` เป็นแค่ตรวจ syntax ในเครื่อง ไม่ได้แก้ template ที่ยังขาด Transform ดังนั้น deploy ก็ยังล้มเหลว · การแปลงเป็น `AWS::Lambda::Function` ได้ผลแต่ต้องเขียน role, permission ใหม่ทั้งหมด ซึ่งไม่ใช่การเปลี่ยนแปลงน้อยที่สุด"
    },
    {
      "q": "ทีม platform ของบริษัทฟินเทคสร้างแอป serverless ด้วย SAM สำหรับตรวจสอบบัตรประชาชน (API Gateway + Lambda + DynamoDB) และต้องการให้ทีมพาร์ทเนอร์ในอีกสามบริษัทซึ่งใช้ AWS account คนละบัญชี นำแอปนี้ไป deploy ใช้เองได้ โดยมีการระบุเวอร์ชัน คำอธิบาย และ license ให้ค้นหาและเลือกใช้ได้ง่าย ทีมไม่ต้องการให้พาร์ทเนอร์เข้าถึง repository โค้ดต้นฉบับ วิธีใดตอบโจทย์โดยมี **operational overhead น้อยที่สุด**",
      "options": [
        "รัน `aws cloudformation package` แล้วเปิด bucket policy ให้ S3 bucket ที่เก็บ template อ่านได้จากทั้งสาม account",
        "ใช้ `sam publish` เผยแพร่แอปขึ้น Serverless Application Repository แล้วแชร์ให้ account ของพาร์ทเนอร์",
        "สร้าง CloudFormation StackSet จาก template แล้ว deploy ไปยังทั้งสาม account ของพาร์ทเนอร์เอง",
        "เผยแพร่ business logic เป็น Lambda layer version แล้วให้สิทธิ์ `lambda:GetLayerVersion` แก่แต่ละ account"
      ],
      "answerIndex": 1,
      "explanation": "Serverless Application Repository (SAR) ออกแบบมาเพื่อแชร์แอป SAM ข้าม account: มี versioning, metadata, license และพาร์ทเนอร์ deploy ได้ด้วยคลิกเดียวโดยไม่ต้องเข้าถึงซอร์ส · แชร์ template ผ่าน S3 bucket policy ทำได้แต่ไม่มี catalog/version/license และต้องดูแลสิทธิ์เอง · StackSet เป็นการ deploy จาก account ของเราไปยัง account อื่น ต้องมีความสัมพันธ์แบบ trust/organization ไม่ใช่ให้พาร์ทเนอร์เลือกใช้เอง · Lambda layer แชร์ได้เฉพาะ library/โค้ด ไม่ใช่ทั้งแอปที่มี API Gateway และ DynamoDB"
    },
    {
      "q": "ทีมพัฒนาแอปจัดการคำสั่งซื้อมี SAM template ที่มี Lambda function 12 ตัว ทุกตัวต้องใช้ Runtime `nodejs20.x`, Timeout 30 วินาที, MemorySize 256 MB และ environment variable `LOG_LEVEL=info` ที่เหมือนกัน ยกเว้น function ชื่อ `ReportFunction` ที่ต้องการ MemorySize 1024 MB ปัจจุบันทีมคัดลอก properties ซ้ำใน 12 ที่ ทำให้แก้ค่าพลาดบ่อย ต้องการลดการเขียนซ้ำโดย **ไม่ต้องแยก template**",
      "options": [
        "ประกาศ Parameters สำหรับแต่ละค่าแล้วอ้าง `!Ref` ในทั้ง 12 function โดยแก้ default ที่จุดเดียวใน template",
        "เก็บค่าทั้งหมดใน `samconfig.toml` ผ่าน `parameter_overrides` แล้วให้ SAM ใส่ให้ทุก function",
        "กำหนดค่าร่วมใน section `Globals` ภายใต้ `Function` แล้ว override MemorySize ที่ `ReportFunction`",
        "แยกแต่ละ function เป็น `AWS::Serverless::Application` ที่ใช้ template กลางร่วมกัน"
      ],
      "answerIndex": 2,
      "explanation": "`Globals` ใช้ตั้งค่า default ให้ทุก resource ประเภทเดียวกันครั้งเดียว และ resource ใดจะ override ค่าเองก็ได้ จึงตรงกับ ReportFunction ที่ต้องมี memory ต่างออกไป · Parameters + `!Ref` ลดจุดแก้ค่าแต่ยังต้องเขียน property ซ้ำทั้ง 12 function · `parameter_overrides` ใน samconfig แค่ส่งค่าเข้า Parameters ไม่ได้ใส่ property ให้ function อัตโนมัติ · การแยกเป็น nested application เพิ่มความซับซ้อนและต้อง template กลางอีกชุด ซึ่งเกินความจำเป็นสำหรับ template เดียว"
    },
    {
      "q": "แอปรายงานยอดขายของร้านค้าปลีกใช้ Lambda function ที่ต้องอ่านและเขียน item ในตาราง DynamoDB ชื่อ `Orders` ซึ่งนิยามอยู่ใน SAM template เดียวกัน ทีมความปลอดภัยกำหนดว่า function ต้องเข้าถึงได้เฉพาะตารางนี้ตารางเดียวและเฉพาะ action ด้านข้อมูลที่จำเป็น และทีมพัฒนาไม่อยากเขียน IAM policy JSON เอง วิธีใดเหมาะสมที่สุดตามหลัก **least privilege**",
      "options": [
        "แนบ AWS managed policy `AmazonDynamoDBFullAccess` ผ่าน property `Policies` ของ function นี้ทันที",
        "เขียน inline policy ที่อนุญาต `dynamodb:*` บน ARN ของตาราง `Orders` ใน `Policies` ของ function",
        "ใช้ policy template `DynamoDBReadPolicy` โดยระบุ `TableName: !Ref Orders` ให้ function ใช้งานได้",
        "ใช้ SAM policy template `DynamoDBCrudPolicy` ใน property `Policies` โดยระบุ `TableName: !Ref Orders`"
      ],
      "answerIndex": 3,
      "explanation": "`DynamoDBCrudPolicy` เป็นชุดสิทธิ์สำเร็จรูปที่ AWS กำหนด action ด้านข้อมูล (อ่าน/เขียน/ลบ item) และ scope ไปที่ตารางที่ระบุ โดยไม่ต้องเขียน JSON เอง · `AmazonDynamoDBFullAccess` ให้สิทธิ์ทุกตารางและทุก action จึงเกิน least privilege · inline `dynamodb:*` จำกัดแค่ตารางแต่ให้ action เกินจำเป็น เช่น การลบตารางและต้องเขียนเอง · `DynamoDBReadPolicy` scope ถูกแต่มีเฉพาะสิทธิ์อ่าน ทำให้ function เขียน item ไม่ได้"
    },
    {
      "q": "ทีมสร้างระบบเก็บ session ของเว็บแอปด้วย SAM โดยตาราง DynamoDB ต้องมีแค่ partition key เดียวชื่อ `sessionId` (String) ไม่ต้องการ sort key, GSI/LSI หรือ stream และใช้ billing mode ที่ SAM กำหนดให้ตามค่าเริ่มต้นได้ หัวหน้าทีมต้องการให้ template สั้นและอ่านง่ายที่สุด ควรประกาศตารางด้วย resource ใด",
      "options": [
        "`AWS::Serverless::SimpleTable` พร้อมระบุ `PrimaryKey` ชื่อ `sessionId` ชนิด String",
        "`AWS::DynamoDB::Table` พร้อม `AttributeDefinitions`, `KeySchema` และ `BillingMode` ที่เขียนครบทุกส่วน",
        "`AWS::DynamoDB::GlobalTable` ที่กำหนด replica เพียง Region เดียวพร้อม key schema",
        "`AWS::Serverless::Application` ที่อ้างแอปตัวอย่างสร้างตาราง session จาก Serverless Application Repository"
      ],
      "answerIndex": 0,
      "explanation": "`AWS::Serverless::SimpleTable` ถูกออกแบบมาสำหรับตารางที่มี primary key เดียว ระบุแค่ `PrimaryKey` ก็ได้ตารางที่ใช้ได้ จึงสั้นที่สุด · `AWS::DynamoDB::Table` ใช้ได้และจำเป็นเมื่อต้องการ GSI/LSI หรือ stream แต่ต้องเขียน AttributeDefinitions/KeySchema เอง ทำให้ template ยาวกว่าโดยไม่จำเป็น · GlobalTable ออกแบบสำหรับ multi-Region replication ซึ่งโจทย์ไม่ต้องการและซับซ้อนกว่า · การดึงแอปจาก SAR มาแค่เพื่อสร้างตารางเดียวเพิ่ม dependency และ overhead เกินจำเป็น"
    },
    {
      "q": "สตาร์ทอัพด้านข่าวสารต้องการเปิด endpoint สาธารณะให้ mobile app เรียก Lambda function ผ่าน HTTPS โดยใช้ SAM ลูกค้าล็อกอินผ่าน OIDC identity provider ภายนอกและ API ต้องตรวจ JWT ก่อนเรียก function ส่วน API key, usage plan และ request validation ไม่จำเป็น ทีมต้องการ **ค่าใช้จ่ายและ latency ต่ำที่สุด** โดยยังมี authorizer ที่ managed ให้ในตัว ควรกำหนด event ของ function แบบใด",
      "options": [
        "`Type: Api` พร้อม Cognito user pool authorizer ที่กำหนดผ่าน `AWS::Serverless::Api`",
        "`Type: HttpApi` พร้อมกำหนด JWT authorizer ที่ชี้ issuer และ audience ของ OIDC provider",
        "เปิด `FunctionUrlConfig` ด้วย `AuthType: AWS_IAM` แล้วให้ mobile app ลงลายเซ็น SigV4",
        "เปิด Application Load Balancer ที่ใช้ Lambda เป็น target แล้วตั้ง authenticate-oidc action"
      ],
      "answerIndex": 1,
      "explanation": "HTTP API (`Type: HttpApi`) ถูกและ latency ต่ำกว่า REST API และรองรับ JWT authorizer ในตัวสำหรับ OIDC/OAuth 2.0 ตรงกับโจทย์ที่ไม่ต้องใช้ feature ขั้นสูงของ REST · `Type: Api` ใช้ได้แต่ราคาต่อคำขอสูงกว่าและ Cognito authorizer ผูกกับ user pool ไม่ใช่ OIDC ภายนอกตรง ๆ · Function URL รองรับแค่ `AWS_IAM` หรือ `NONE` ไม่มี JWT authorizer และ client ต้องทำ SigV4 · ALB มีค่าใช้จ่ายรายชั่วโมงคงที่และไม่เหมาะกับการเปิด API สั้น ๆ ที่เน้นต้นทุนต่ำ"
    },
    {
      "q": "ทีมแอปจองตั๋วใช้ SAM deploy Lambda function `BookingFunction` ที่อยู่หลัง API Gateway ตอนนี้ทุกครั้งที่ deploy จะย้าย traffic 100% ไป version ใหม่ทันที เมื่อเดือนก่อนเกิด bug ทำให้ลูกค้าทั้งหมดได้รับ error ทีมต้องการให้ version ใหม่รับ traffic 10% ก่อน รอ 5 นาที แล้วค่อยย้ายส่วนที่เหลือทั้งหมด และ **rollback อัตโนมัติ** หากมี CloudWatch alarm ด้าน error ทำงาน โดยไม่ต้องเขียนสคริปต์ควบคุมเอง",
      "options": [
        "กำหนด `DeploymentPreference` Type `Canary10Percent5Minutes` พร้อม `Alarms` โดยไม่กำหนด alias ให้ function",
        "กำหนด `AutoPublishAlias: live` กับ `DeploymentPreference` Type `Linear10PercentEvery1Minute` และระบุ `Alarms`",
        "กำหนด `AutoPublishAlias: live` คู่กับ `DeploymentPreference` Type `Canary10Percent5Minutes` และระบุ `Alarms`",
        "สร้าง `AWS::Lambda::Alias` ที่ตั้ง `RoutingConfig` น้ำหนัก 0.1 ไปยัง version ใหม่ แล้วปรับเป็น 1.0 ด้วยตนเองหลังรอ 5 นาที"
      ],
      "answerIndex": 2,
      "explanation": "การ shift traffic ของ Lambda ด้วย CodeDeploy ต้องมี alias ให้ย้ายน้ำหนัก ซึ่ง `AutoPublishAlias` สร้างให้ และ `DeploymentPreference` กำหนดรูปแบบ Canary10Percent5Minutes (10% ก่อน รอ 5 นาที แล้วที่เหลือ 100% ทีเดียว) พร้อม `Alarms` สำหรับ rollback · ใส่ DeploymentPreference อย่างเดียวไม่มี alias ทำให้ shift ไม่ได้ · Linear10PercentEvery1Minute เพิ่มทีละ 10% ทุกนาที ไม่ใช่รูปแบบก้อนเดียวแล้วรอ · alias ที่ปรับ RoutingConfig เองไม่มี CodeDeploy จึงไม่มีการ rollback อัตโนมัติจาก alarm และต้องควบคุมด้วยมือ"
    },
    {
      "q": "ทีมแอปธนาคารตั้ง `AutoPublishAlias: live` และ `DeploymentPreference` ชนิด `Linear10PercentEvery10Minutes` ให้ `TransferFunction` หลัง deploy version ใหม่ วิศวกรเฝ้าดูและพบว่าผ่านไป 15 นาทีแล้ว traffic ส่วนใหญ่ยังไปที่ version เดิม และไม่พบ alarm หรือ error ใด ๆ ทีมสงสัยว่ากระบวนการค้างหรือไม่ ข้อใดอธิบายพฤติกรรมที่ถูกต้องของค่า DeploymentPreference นี้",
      "options": [
        "ย้ายก้อนแรก 10% แล้วรอ 10 นาที ก่อนย้ายส่วนที่เหลือ 90% พร้อมกันในครั้งเดียว",
        "ย้าย traffic 100% ไป version ใหม่ทันที แล้วใช้เวลา 10 นาทีตรวจสอบก่อนจึงลบ version เดิม",
        "ย้ายทีละ 10% โดยต้องมีผู้อนุมัติแต่ละขั้นใน CodeDeploy console จึงจะไปขั้นถัดไป",
        "alias `live` ย้าย traffic ไป version ใหม่ทีละ 10% ทุก 10 นาที จนครบ 100% จึงยังเป็นปกติ"
      ],
      "answerIndex": 3,
      "explanation": "ชนิด Linear คือเพิ่มสัดส่วนเท่า ๆ กันตามช่วงเวลา Linear10PercentEvery10Minutes จึงเพิ่ม 10% ทุก 10 นาทีจนถึง 100% (ใช้เวลาประมาณ 90 นาที) ดังนั้นที่นาทีที่ 15 ยังมี traffic ส่วนใหญ่ที่ version เดิมเป็นเรื่องปกติ · พฤติกรรมแบบก้อนแรกแล้วรอแล้วย้ายทั้งหมดคือ Canary ไม่ใช่ Linear · การย้าย 100% ทันทีคือ AllAtOnce · ไม่มีขั้นอนุมัติด้วยมือสำหรับ Lambda deployment preference การไปขั้นถัดไปเป็นไปตามเวลาโดยอัตโนมัติ ยกเว้น alarm หรือ hook fail จะทำให้ rollback"
    },
    {
      "q": "ทีม backend ของแพลตฟอร์มจ่ายเงินใช้ SAM + CodeDeploy deploy `ChargeFunction` แบบ gradual ตอนนี้ต้องการเพิ่มขั้นตอนตรวจสอบ version ใหม่ด้วย integration test ที่เรียก DynamoDB และ SQS จริงของ environment นั้น **ก่อนที่ traffic จริงจะถูกส่งไปยัง version ใหม่แม้แต่ 1%** หากการทดสอบล้มเหลวให้ deployment ถูก rollback อัตโนมัติ ต้องกำหนดอะไรใน SAM template",
      "options": [
        "ตั้ง `Hooks: PreTraffic` ใน `DeploymentPreference` ให้ชี้ไปยัง Lambda function ที่รัน integration test",
        "ตั้ง `Hooks: PostTraffic` ใน `DeploymentPreference` ให้ชี้ไปยัง Lambda function ที่รัน integration test",
        "เพิ่ม CloudWatch alarm ของ error rate ใน `Alarms` ให้ CodeDeploy ตรวจระหว่างที่ traffic กำลังถูกย้าย",
        "รัน `sam local invoke` ใน CI pipeline กับ event ทดสอบก่อนสั่ง `sam deploy`"
      ],
      "answerIndex": 0,
      "explanation": "`PreTraffic` hook รันก่อน CodeDeploy เริ่มย้าย traffic จึงทดสอบ version ใหม่ใน environment จริงโดยไม่มีผู้ใช้จริงเข้ามา และหาก hook รายงานล้มเหลวจะ rollback ให้ · `PostTraffic` รันหลังย้าย traffic ครบ ผู้ใช้ได้รับผลกระทบไปแล้ว · `Alarms` ตรวจจับจากผู้ใช้จริงที่เข้ามาแล้วระหว่าง shift ไม่ใช่ก่อนรับ traffic · `sam local invoke` ทำงานบน Docker ในเครื่อง ไม่ได้ทดสอบ version ที่ deploy แล้วกับ resource จริงของ environment"
    },
    {
      "q": "นักพัฒนาในทีม mobile backend กำลังเขียน REST API ด้วย SAM และต้องการทดสอบ endpoint `GET /hello` ที่ผูกกับ Lambda function ผ่าน `curl http://127.0.0.1:3000/hello` จากเครื่อง laptop โดยยังไม่ต้อง deploy ขึ้น AWS เครื่องมี Docker ติดตั้งแล้ว และ template มี event ชนิด Api ถูกต้อง คำสั่ง SAM CLI ใดที่ทำให้ทดสอบแบบนี้ได้",
      "options": [
        "`sam local invoke HelloFunction -e event.json` ที่ใช้ event แบบ API Gateway proxy",
        "`sam local start-api` เพื่อเปิด local HTTP server จำลอง API Gateway",
        "`sam local start-lambda` เพื่อเปิด local endpoint ของ Lambda service",
        "`sam local generate-event apigateway aws-proxy` แล้วส่งผลลัพธ์ให้ curl"
      ],
      "answerIndex": 1,
      "explanation": "`sam local start-api` เปิด HTTP server (พอร์ต 3000) จำลอง API Gateway โดยอ่าน event ชนิด Api จาก template จึงเรียกด้วย curl/browser ได้ และรัน function ใน Docker container · `sam local invoke` รัน function ครั้งเดียวด้วย event ไม่ได้เปิด HTTP endpoint · `sam local start-lambda` จำลอง Lambda service API สำหรับ AWS SDK ไม่ได้ route path เช่น `/hello` · `generate-event` แค่สร้าง JSON payload ตัวอย่าง ไม่ได้เปิด server ใด ๆ"
    },
    {
      "q": "ทีม QA เขียน integration test ด้วย AWS SDK for Python (boto3) ที่เรียก `lambda_client.invoke(FunctionName='MyFunction', ...)` ไปยัง function หลายตัวที่นิยามใน SAM template และต้องการให้ test suite เดียวกันนี้รันบนเครื่องนักพัฒนาได้โดยไม่ต้อง deploy ขึ้น AWS และไม่แก้โค้ดทดสอบ นอกจากเปลี่ยน `endpoint_url` ไปยัง localhost คำสั่ง SAM CLI ใดตอบโจทย์",
      "options": [
        "`sam local start-api` เพื่อเปิด local endpoint ที่จำลอง API Gateway ให้ test เรียกใช้งานผ่าน HTTP",
        "`sam local invoke` รันแยกทีละ function ก่อนรัน test suite แต่ละรอบเพื่อให้ผลลัพธ์พร้อมใช้",
        "`sam local start-lambda` เพื่อเปิด local endpoint ที่จำลอง Lambda service ให้ SDK เรียก",
        "`sam local generate-event lambda` สร้าง event แล้วส่งให้ test ผ่านไฟล์ตอนที่เริ่มรันทดสอบ"
      ],
      "answerIndex": 2,
      "explanation": "`sam local start-lambda` เปิด endpoint ที่เลียนแบบ Lambda Invoke API จึงชี้ `endpoint_url` ของ SDK ไปที่มันแล้วเรียก `invoke()` ได้เหมือนของจริง · `start-api` จำลอง API Gateway รับ HTTP path ไม่รองรับการเรียก Lambda Invoke API ผ่าน SDK · `sam local invoke` รันครั้งเดียวและจบ ไม่ได้เป็น server ให้ SDK เรียกซ้ำ ๆ · `generate-event` เป็นแค่เครื่องมือสร้าง payload ตัวอย่าง ไม่ใช่ตัวรัน function"
    },
    {
      "q": "ทีมประมวลผลภาพของบริษัทสื่อมี Lambda function `ThumbnailFunction` ที่ถูก trigger ด้วย S3 event เมื่อมีอ็อบเจกต์ใหม่ ก่อน deploy นักพัฒนาต้องการทดสอบ logic บนเครื่องด้วย event ที่มีโครงสร้างตรงกับ S3 object-created จริง โดย **ไม่ต้อง deploy และไม่ต้องอัปโหลดไฟล์ขึ้น S3 จริง** เครื่องมี Docker และ SAM CLI อยู่แล้ว ทำอย่างไร",
      "options": [
        "deploy stack ไปยัง environment dev แล้วรัน `sam remote invoke` ส่ง event ตัวอย่างให้ function",
        "รัน `sam local start-api` แล้วใช้ `curl -X POST` ส่ง JSON ที่ลอกจากเอกสาร S3 ไปยัง path ของ function",
        "รัน `sam local invoke ThumbnailFunction` โดยไม่ระบุ event ให้ SAM สร้าง S3 event ให้เอง",
        "สร้าง event ด้วย `sam local generate-event s3 put` เก็บเป็นไฟล์ แล้วรัน `sam local invoke` ด้วย `-e`"
      ],
      "answerIndex": 3,
      "explanation": "`sam local generate-event s3 put` สร้าง payload ที่มีโครงสร้างเหมือน S3 notification จริง แล้วส่งเข้า function ใน Docker ด้วย `sam local invoke -e event.json` โดยไม่แตะ AWS · `sam remote invoke` เรียก function ที่ deploy แล้วบน cloud ซึ่งขัดกับเงื่อนไขไม่ deploy · `start-api` รับเฉพาะ HTTP request ตามที่ผูกกับ event Api และไม่ trigger function ที่ผูกกับ S3 · ถ้าไม่ระบุ `-e` function จะได้รับ event ว่าง ไม่ใช่ S3 event จึงไม่ได้ทดสอบ logic จริง"
    },
    {
      "q": "ทีมตั้งโปรเจกต์ serverless ใหม่ของระบบนัดหมายแพทย์ด้วย SAM ได้ `template.yaml` พร้อมโค้ดแล้ว และกำลังจะ deploy ลง AWS เป็นครั้งแรก ทีมยังไม่เคยกำหนด stack name, Region, หรือ S3 bucket สำหรับเก็บ artifact และต้องการให้ CLI **ถามค่าที่จำเป็นแบบ interactive** รวมถึงบันทึกคำตอบไว้ให้ deploy ครั้งต่อ ๆ ไปไม่ต้องพิมพ์ซ้ำ ควรรันคำสั่งใดหลัง `sam build`",
      "options": [
        "`sam deploy --guided` เพื่อให้ wizard ถามค่าและบันทึกลง `samconfig.toml`",
        "`sam deploy` เปล่า ๆ แล้วให้ CLI ใช้ค่า default ที่ได้จากบัญชีและ Region ปัจจุบัน",
        "`sam init` เพื่อให้ CLI ถามค่า stack, Region และ S3 bucket แล้วสร้างไฟล์ config",
        "`sam package --s3-bucket` แล้วรัน `aws cloudformation deploy` โดยระบุ flag ทุกตัวเอง"
      ],
      "answerIndex": 0,
      "explanation": "`sam deploy --guided` เป็น wizard ที่ถาม stack name, Region, S3 bucket, capabilities และการยืนยัน changeset แล้วบันทึกลง `samconfig.toml` ทำให้ครั้งต่อไปรัน `sam deploy` ได้เลย · `sam deploy` เปล่า ๆ ไม่มี config ก็ไม่มี stack name ให้ใช้ จึงต้องระบุเอง · `sam init` สร้าง scaffold โปรเจกต์ใหม่ ไม่ได้ตั้งค่าการ deploy · การ package แล้วใช้ `aws cloudformation deploy` ต้องระบุ flag เองทุกครั้งและไม่มีการบันทึก samconfig"
    },
    {
      "q": "ทีม DevOps ของบริษัทประกันภัยรัน `sam deploy` ใน pipeline เป็นครั้งแรกกับ template ที่ประกาศ Lambda function โดยไม่ระบุ role ทำให้ SAM สร้าง IAM execution role ให้อัตโนมัติ การ deploy ล้มเหลวด้วย `InsufficientCapabilitiesException: Requires capabilities : [CAPABILITY_IAM]` ทั้งที่ IAM user ของ pipeline มี `AdministratorAccess` ต้องแก้อย่างไรให้ stack สร้างสำเร็จ",
      "options": [
        "ส่ง `--capabilities CAPABILITY_AUTO_EXPAND` เพื่ออนุญาตให้ CloudFormation ขยาย macro ใน template",
        "ส่ง `--capabilities CAPABILITY_IAM` ให้ `sam deploy` เพื่อรับทราบว่า template จะสร้าง IAM resource",
        "ระบุ `--role-arn` เป็น CloudFormation service role ที่มีสิทธิ์สร้าง IAM role เต็มรูปแบบในบัญชีนี้",
        "เพิ่ม `--resolve-s3` ให้ SAM สร้าง bucket สำหรับอัปโหลด artifact ให้อัตโนมัติก่อน deploy"
      ],
      "answerIndex": 1,
      "explanation": "CloudFormation บังคับให้ผู้เรียกยืนยันอย่างชัดเจนด้วย capability เมื่อ template สร้าง IAM resource ซึ่ง `CAPABILITY_IAM` (หรือ `CAPABILITY_NAMED_IAM` ถ้าตั้งชื่อ role เอง) เป็นการ acknowledge นี้ ไม่เกี่ยวกับว่าผู้ใช้มีสิทธิ์พอหรือไม่ · `CAPABILITY_AUTO_EXPAND` ใช้ยืนยันการขยาย macro/nested stack ซึ่งไม่ใช่เรื่อง IAM · `--role-arn` เปลี่ยน role ที่ CloudFormation ใช้ทำงานแต่ไม่แทนการยืนยัน capability · `--resolve-s3` จัดการ bucket artifact ซึ่งเป็นคนละเรื่องกับ error นี้"
    },
    {
      "q": "ทีม platform ของบริษัทโลจิสติกส์มี build agent ที่ติดตั้งเฉพาะ AWS CLI ไม่มี SAM CLI และมีนโยบายห้ามติดตั้งเครื่องมือเพิ่ม พวกเขามี SAM template ที่โค้ด function อยู่ในโฟลเดอร์ที่ `CodeUri` ชี้ถึง ซึ่งมีไฟล์พร้อมใช้ครบแล้ว (ไม่ต้อง build) และต้องการ deploy ด้วย `aws cloudformation package` ตามด้วย `aws cloudformation deploy` ข้อใดอธิบายผลลัพธ์ได้ถูกต้อง",
      "options": [
        "ทำไม่ได้ เพราะ Transform `AWS::Serverless-2016-10-31` ถูกประมวลผลโดย SAM CLI ในเครื่องเท่านั้นไม่ใช่ที่ service",
        "ทำได้ แต่ต้องแปลง template เป็น plain CloudFormation ด้วย `sam translate` ก่อนจึงจะ deploy ได้",
        "ทำได้ เพราะ SAM template คือ CloudFormation ที่มี Transform และ package จะอัปโหลดโค้ดไป S3 แล้วเขียน `CodeUri` ใหม่",
        "ทำได้ แต่ต้อง zip และอัปโหลดโค้ดไป S3 เองก่อน เพราะ `aws cloudformation package` ไม่จัดการ `CodeUri`"
      ],
      "answerIndex": 2,
      "explanation": "`sam package` และ `sam deploy` เป็นรูปแบบที่เทียบเท่า `aws cloudformation package` และ `deploy` โดย package จะ zip โค้ดตาม `CodeUri` อัปขึ้น S3 และเขียน template ใหม่ให้ชี้ S3 ส่วน Transform ถูกขยายฝั่ง CloudFormation service จึงไม่ต้องใช้ SAM CLI · ข้อที่ว่า Transform ทำงานเฉพาะใน SAM CLI ผิด เพราะ macro ทำงานบน CloudFormation · ไม่จำเป็นต้องแปลงด้วย `sam translate` ก่อน · package จัดการ `CodeUri` ให้อยู่แล้ว ไม่ต้องอัปโหลดเอง (ถ้าต้องติดตั้ง dependency จึงค่อยต้องใช้ `sam build`)"
    },
    {
      "q": "ทีมแอปสั่งอาหารมี SAM template เดียวที่ต้อง deploy ไปทั้ง `dev` และ `prod` โดยแต่ละ environment ใช้ stack name, S3 bucket, Region และค่า `parameter_overrides` ต่างกัน ทีมต้องการเก็บค่าเหล่านี้ไว้ใน version control พร้อมโค้ด และ deploy ด้วยคำสั่งสั้น ๆ โดย **ไม่ต้องคัดลอก template หรือเขียนสคริปต์ที่ฮาร์ดโค้ดค่าเอง** ควรทำอย่างไร",
      "options": [
        "คัดลอก `template.yaml` เป็น `template-dev.yaml` และ `template-prod.yaml` แล้วแก้ค่าในแต่ละไฟล์ให้ตรง environment ของตัวเอง",
        "ตั้ง `Default` ของแต่ละ Parameter ใน template เป็นค่าของ prod แล้ว override สำหรับ dev ใน pipeline ทุกครั้งที่ deploy",
        "เขียน shell script ที่ใช้ `sed` แก้ค่าใน `samconfig.toml` ก่อนรัน `sam deploy` ของแต่ละ environment",
        "เก็บแต่ละชุดค่าใต้ `[prod.deploy.parameters]` และ `[dev.deploy.parameters]` ใน `samconfig.toml` แล้วใช้ `--config-env`"
      ],
      "answerIndex": 3,
      "explanation": "`samconfig.toml` จัดโครงสร้างเป็น environment → command → parameters จึงเก็บ `[dev.deploy.parameters]` และ `[prod.deploy.parameters]` ในไฟล์เดียวและเลือกด้วย `sam deploy --config-env prod` ได้ โดยใช้ template เดียว · การคัดลอก template ทำให้ไฟล์ drift ออกจากกันและต้องแก้หลายที่ · การตั้ง Default เป็นค่า prod เก็บได้เพียงชุดเดียวและ stack name/Region ไม่ใช่ template parameter · สคริปต์ `sed` ปรับไฟล์ก่อน deploy เป็นการเขียนสคริปต์ที่ฮาร์ดโค้ดและเสี่ยงต่อการแก้พลาดซึ่งโจทย์ต้องการเลี่ยง"
    },
    {
      "q": "โปรเจกต์ SAM ของทีมมี `samconfig.toml` ที่ใน `[default.deploy.parameters]` ตั้ง `stack_name = \"my-app\"` และ `region = \"ap-southeast-1\"` ไว้ วันนี้เกิดเหตุเร่งด่วน ทีมต้องการ deploy hotfix เป็น stack แยกชื่อ `my-app-hotfix` โดยใช้ค่าอื่นทั้งหมดจากไฟล์เดิม และต้อง **ไม่แก้ไฟล์ samconfig.toml** ที่อยู่ใน repository ควรทำอย่างไร",
      "options": [
        "รัน `sam deploy --stack-name my-app-hotfix` เพราะ command line มีลำดับความสำคัญเหนือไฟล์ config",
        "เพิ่ม `stack_name` ใน `[global.parameters]` ด้วยการแก้ไฟล์ เพราะค่า global ชนะค่าของคำสั่ง deploy",
        "รัน `sam deploy --config-env hotfix` โดยไม่ต้องมี section `[hotfix.deploy.parameters]` อยู่ในไฟล์ config ก็ใช้ได้",
        "รัน `sam deploy --parameter-overrides StackName=my-app-hotfix` ซึ่งจะเปลี่ยนชื่อ stack ที่สร้าง"
      ],
      "answerIndex": 0,
      "explanation": "ลำดับความสำคัญคือ command line ชนะค่าเฉพาะคำสั่งในไฟล์ และค่าเฉพาะคำสั่งชนะ `global` ดังนั้น `--stack-name my-app-hotfix` จึง override ได้โดยไม่แตะไฟล์และค่าอื่น (region ฯลฯ) ยังอ่านจาก `default` · แก้ `global` ไม่ช่วย เพราะค่าใต้ `deploy` ชนะ global และยังต้องแก้ไฟล์ซึ่งขัดโจทย์ · `--config-env hotfix` ที่ไม่มี section รองรับจะไม่ได้ค่าใด ๆ จึงไม่ได้ stack name ใหม่ · `--parameter-overrides` ส่งค่าเข้า Parameters ของ template ไม่ใช่ชื่อ CloudFormation stack"
    },
    {
      "q": "แอป SAM ของทีมมี Lambda function ที่ประกาศ `FunctionName: orders-handler` แบบตายตัวใน template ทีมต้องการ deploy template เดียวกันเป็นสอง stack `app-dev` และ `app-prod` ใน AWS account และ Region เดียวกัน โดย prod ต้องใช้ MemorySize 1024 MB ส่วน dev ใช้ 256 MB ความพยายาม deploy stack ที่สองล้มเหลวเพราะชื่อ resource ซ้ำ ทีมควรปรับอย่างไร โดยยังคงใช้ template ไฟล์เดียว",
      "options": [
        "deploy ซ้ำด้วยชื่อ stack เดิมโดยเปลี่ยน `--parameter-overrides` เป็นค่าของ prod แล้วคงชื่อ function เดิมไว้ทั้งสองชุด",
        "ใช้ Parameter `Stage` กับ `!Sub` ตั้งชื่อ resource และ Mappings เลือก MemorySize แล้ว deploy ด้วย `--stack-name` ต่างกัน",
        "ใช้ `samconfig.toml` แยก environment ด้วย `--config-env` อย่างเดียวโดยไม่แก้ template แล้ว deploy เป็นสอง stack ต่างกัน",
        "deploy stack `app-prod` ไปยัง Region อื่นในบัญชีเดียวกันเพื่อเลี่ยงชื่อซ้ำ"
      ],
      "answerIndex": 1,
      "explanation": "ชื่อ resource แบบ custom ต้องไม่ซ้ำใน account/Region จึงต้องทำให้ชื่อขึ้นกับ Stage ด้วย `!Sub` และใช้ Mappings/Conditions เลือกค่าที่ต่างกัน แล้ว deploy คนละ `--stack-name` ซึ่งได้ resource แยกชุดจาก template เดียว · ใช้ชื่อ stack เดิมเป็นการ update stack dev ให้กลายเป็น prod ไม่ได้สร้างชุดที่สอง · samconfig แค่เก็บค่า parameter ตอน deploy แต่ชื่อที่ฮาร์ดโค้ดยังชนกัน · การย้าย prod ไป Region อื่นขัดกับข้อกำหนดว่าอยู่ account และ Region เดียวกัน"
    },
    {
      "q": "ทีมบริการลงทะเบียนสมาชิกใช้ SAM สร้าง API ที่ต้องมี API key และ usage plan สำหรับจำกัดอัตราการเรียกของพาร์ทเนอร์แต่ละราย รวมถึง **request validation ตรวจ JSON body ตาม schema ที่ API Gateway ก่อน** เรียก Lambda เพื่อไม่ให้ function ถูกเรียกด้วย payload ที่ผิด และไม่ต้องจ่ายค่า invoke ให้คำขอเสีย ควรกำหนด API ของ function ด้วยวิธีใด",
      "options": [
        "ใช้ `AWS::Serverless::HttpApi` แล้วกำหนด event เป็น `Type: HttpApi` พร้อมเปิด request validator",
        "เปิด `FunctionUrlConfig` ให้ function แล้วตรวจ JSON schema ในโค้ดก่อนประมวลผล",
        "ใช้ `AWS::Serverless::Api` (REST API) แล้วกำหนด event ของ function เป็น `Type: Api`",
        "ใช้ `Type: HttpApi` พร้อม Lambda authorizer ที่ตรวจ body ตาม schema ก่อนอนุญาต"
      ],
      "answerIndex": 2,
      "explanation": "API key, usage plan และ request validation เป็น feature ของ API Gateway REST API ซึ่ง SAM สร้างผ่าน `AWS::Serverless::Api` (event `Type: Api`) และ validation จะปฏิเสธคำขอก่อนถึง Lambda · HTTP API (`HttpApi`) ราคาถูกกว่าแต่ไม่มี request validation และ usage plan/API key แบบ REST · Function URL ไม่มี validation ใด ๆ และ function ต้องถูกเรียก (เสียค่า invoke) ก่อนจึงตรวจในโค้ด · Lambda authorizer ของ HTTP API ถูกเรียกเป็น function เพิ่ม ไม่ใช่กลไก schema validation และยังคิดค่า invoke"
    },
    {
      "q": "ทีมประมวลผลเคลมประกันต้องการ workflow หลายขั้นตอน (ตรวจเอกสาร → ประเมินความเสียหาย → อนุมัติ) ที่เรียก Lambda function ที่นิยามอยู่ใน SAM template เดียวกัน ทีมต้องการเก็บ Amazon States Language ไว้ในไฟล์แยก แทนที่ ARN ของ function ด้วย substitution ให้ SAM สร้าง execution role จาก policy templates และ trigger ด้วย schedule ทุกคืน โดยใช้ **ตัวแทน resource ของ SAM โดยตรง**",
      "options": [
        "`AWS::StepFunctions::StateMachine` พร้อมเขียน `RoleArn` และ policy เองพร้อม rule ใน EventBridge แยก",
        "`AWS::Serverless::Function` ที่เรียก Step Functions SDK วนตามลำดับขั้นตอนในโค้ดของ function เอง",
        "`AWS::Serverless::Application` ที่อ้าง template workflow สำเร็จรูปจาก Serverless Application Repository",
        "`AWS::Serverless::StateMachine` ที่ระบุ `DefinitionUri`, `DefinitionSubstitutions`, `Policies` และ event Schedule"
      ],
      "answerIndex": 3,
      "explanation": "`AWS::Serverless::StateMachine` เป็น resource ของ SAM สำหรับ Step Functions ที่รองรับ definition จากไฟล์, `DefinitionSubstitutions`, policy templates สำหรับสร้าง role และ Events เช่น Schedule ตรงกับทุกข้อกำหนด · `AWS::StepFunctions::StateMachine` ทำงานได้แต่ไม่ใช่ SAM resource จึงต้องเขียน role และ rule trigger เองทั้งหมด · Lambda ที่เรียก SDK ต่อกันหลายขั้นเป็นการเขียน orchestration เองและเสียความสามารถ retry/visual ของ Step Functions · nested application จาก SAR ไม่ใช่ workflow ของทีมเอง"
    },
    {
      "q": "ทีมแพลตฟอร์มสตรีมมิ่งมี Lambda function ที่ใช้ `PackageType: Image` ซึ่ง build จาก Dockerfile ขนาด image ราว 1.2 GB ใน SAM template เมื่อรัน `sam deploy` พบ error `Error: Missing option --image-repository` ทั้งที่ระบุ `--s3-bucket` ถูกต้องแล้ว ทีมต้องการแก้ให้ deploy ผ่านโดยไม่เปลี่ยนรูปแบบ package ของ function",
      "options": [
        "ระบุ `--image-repository` เป็น URI ของ Amazon ECR repository (หรือใช้ `--resolve-image-repos`) เพราะ image อยู่ใน ECR",
        "เพิ่มขนาด S3 bucket ใน `--s3-bucket` เป็น bucket ที่มี lifecycle ให้รองรับ artifact ขนาดใหญ่",
        "push image ไปยัง Docker Hub แบบ public แล้วอ้าง `ImageUri` ของ Docker Hub ใน template ของ function นี้",
        "เพิ่ม `EphemeralStorage` ของ function เป็น 10 GB เพื่อให้รองรับ image ขนาดใหญ่ตอนที่ function ทำงาน"
      ],
      "answerIndex": 0,
      "explanation": "Lambda container image ต้องเก็บใน Amazon ECR (ไม่ใช่ S3) ดังนั้นสำหรับ `PackageType: Image` SAM CLI ต้องรู้ repository ปลายทางผ่าน `--image-repository` หรือให้สร้างให้ด้วย `--resolve-image-repos` ส่วนแพ็กเกจแบบ zip จึงจะใช้ S3 · ขนาด/lifecycle ของ S3 bucket ไม่เกี่ยวเพราะ image ไม่ได้ถูกเก็บที่นั่น · Lambda ไม่รองรับ image จาก Docker Hub ต้องอยู่ใน ECR (ใน Region/account ที่รองรับ) · EphemeralStorage คือพื้นที่ `/tmp` ตอนรัน ไม่เกี่ยวกับที่เก็บ image ตอน deploy"
    },
    {
      "q": "นักพัฒนาของบริษัทเกมได้รับมอบหมายให้เริ่มโปรเจกต์ serverless ใหม่โดยมีแค่เครื่องที่ติดตั้ง SAM CLI และ Docker ยังไม่มีไฟล์ใด ๆ ทีมต้องการ scaffold โปรเจกต์ที่มี `template.yaml`, ตัวอย่าง handler, โฟลเดอร์ test และ event ตัวอย่างตาม runtime และ package type (Zip หรือ Image) ที่เลือก เพื่อเริ่มทำงานได้ทันที ควรเริ่มด้วยคำสั่งใด",
      "options": [
        "`sam pipeline init` เพื่อสร้างโครงสร้าง CI/CD ของโปรเจกต์ใหม่",
        "`sam init` แล้วเลือก starter template, runtime และ package type",
        "`sam build` เพื่อสร้างโครงสร้างโปรเจกต์จากค่า default ของ CLI",
        "`sam deploy --guided` เพื่อสร้างโปรเจกต์และ stack ใน AWS พร้อมกัน"
      ],
      "answerIndex": 1,
      "explanation": "`sam init` เป็นคำสั่งสร้าง scaffold จาก starter template โดยให้เลือก runtime และ package type และสร้าง `template.yaml`, handler และ event ตัวอย่างให้ · `sam pipeline init` สร้างไฟล์ pipeline CI/CD สำหรับโปรเจกต์ที่มีอยู่แล้ว ไม่ใช่โค้ดแอป · `sam build` ต้องมี template และซอร์สอยู่ก่อน จึงไม่สร้างโปรเจกต์ใหม่ · `sam deploy --guided` ก็ต้องมี template ที่พร้อมอยู่แล้วเช่นกัน"
    },
    {
      "q": "บริษัท retail กำลังเลือกวิธีเขียน infrastructure for โปรเจกต์ที่มีเพียง Lambda, API Gateway และ DynamoDB ทีมประกอบด้วยนักพัฒนาที่คุ้นกับ YAML แต่ไม่มีใครอยากเรียนรู้ภาษาโปรแกรมสำหรับ infrastructure และต้องการ invoke function ในเครื่องก่อน deploy ด้วยเครื่องมือชุดเดียวกัน ตัวเลือกใดเหมาะสมที่สุดโดย **ใช้เครื่องมือและความรู้ใหม่น้อยที่สุด**",
      "options": [
        "AWS CDK ด้วย TypeScript เพราะ synth เป็น CloudFormation และมี construct สำเร็จรูปสำหรับ serverless",
        "CloudFormation แบบไม่มี Transform เพราะรองรับ resource ทุกชนิดและ deploy ผ่าน `aws cloudformation deploy`",
        "AWS SAM เพราะเขียน YAML สั้นเฉพาะ serverless และมี `sam local` ในตัว",
        "AWS Copilot CLI เพราะสร้างและ deploy แอปบน AWS ด้วยคำสั่งเดียวจากไดเรกทอรีโปรเจกต์"
      ],
      "answerIndex": 2,
      "explanation": "SAM เป็น extension ของ CloudFormation สำหรับ serverless เขียน YAML แบบย่อและให้ `sam local` ทดสอบ Lambda/API ในเครื่องด้วย Docker จึงตรงกับทีมที่คุ้น YAML และไม่ต้องการเรียนภาษาใหม่ · CDK ทรงพลังแต่ต้องเขียนด้วยภาษาโปรแกรมและการทดสอบ local ต้อง synth แล้วใช้ SAM CLI เพิ่ม · CloudFormation เปล่า ๆ ต้องเขียน Lambda, role, permission, API ยาวและไม่มี local testing · Copilot CLI ออกแบบสำหรับแอปคอนเทนเนอร์บน ECS/App Runner ไม่ใช่ Lambda"
    },
    {
      "q": "ทีม infrastructure ขององค์กรสื่อสร้าง stack ด้วย AWS CDK (Python) ซึ่งมี Lambda function หลายตัว และต้องการให้นักพัฒนาทดสอบ function ในเครื่องก่อน `cdk deploy` ด้วยการ invoke ใน container ที่จำลอง Lambda runtime โดยไม่ต้องมี resource ใน AWS เครื่องมี SAM CLI และ Docker พร้อมแล้ว แต่ในโปรเจกต์ CDK ไม่มีไฟล์ `template.yaml` ควรทำอย่างไร",
      "options": [
        "รัน `sam local invoke` ตรง ๆ ในรากโปรเจกต์ CDK เพราะ SAM CLI อ่านโค้ด CDK ได้เองโดยไม่ต้อง synth",
        "รัน `cdk deploy --hotswap` เพื่ออัปเดต function บน AWS แล้วเรียกด้วย `sam remote invoke`",
        "รัน `cdk diff` เพื่อเทียบ stack แล้วใช้ผลลัพธ์ที่ได้เป็น event ให้ `sam local invoke` ทดสอบต่อ",
        "รัน `cdk synth` เพื่อสร้าง CloudFormation template แล้วใช้ `sam local invoke` ชี้ไปยัง template ที่ synth ออกมา"
      ],
      "answerIndex": 3,
      "explanation": "SAM CLI ทำงานกับ CloudFormation template ได้ ดังนั้น CDK ที่ `cdk synth` ออกมาเป็น template (เช่นใน `cdk.out`) จึงส่งให้ `sam local invoke <LogicalId> -t <template>` ทดสอบใน Docker ได้โดยไม่ต้อง deploy · SAM CLI ไม่อ่านโค้ด CDK โดยตรง จึงหา template ไม่ได้ · `--hotswap` และ `sam remote invoke` เป็นการ deploy/เรียกบน AWS จริง ขัดกับเงื่อนไขไม่มี resource ใน AWS · `cdk diff` แสดงความต่างของ stack ไม่ได้สร้าง event หรือ template สำหรับ invoke"
    },
    {
      "q": "ทีมแอปวิเคราะห์ข้อมูลใช้ pipeline ใน CI ที่ checkout โค้ดสด ๆ (ไม่มีโฟลเดอร์ `node_modules` ในรีโป เพราะอยู่ใน `.gitignore`) แล้วรัน `sam deploy` ทันทีกับ template ที่ `CodeUri: src/` และ `package.json` ระบุ dependency `axios` หลัง deploy function ล้มเหลวด้วย `Cannot find module 'axios'` ทั้งที่ทดสอบในเครื่องนักพัฒนาผ่าน ควรแก้อย่างไร",
      "options": [
        "รัน `sam build` ก่อน `sam deploy` เพื่อติดตั้ง dependency และสร้าง artifact ใน `.aws-sam/build`",
        "เพิ่ม MemorySize ของ function เป็นค่าสูงขึ้นเพื่อให้ Lambda โหลดโมดูลได้ครบถ้วนทุกตัว",
        "รัน `sam deploy --force-upload` เพื่ออัปโหลด artifact ใหม่ทับของเดิมบน S3 อีกครั้ง",
        "เพิ่ม `Runtime` เป็น Node.js เวอร์ชันล่าสุดเพื่อให้ runtime ติดตั้ง dependency ให้เองตอนเริ่มทำงาน"
      ],
      "answerIndex": 0,
      "explanation": "`sam build` คอมไพล์โค้ดและติดตั้ง dependency ตาม `package.json` ลงใน `.aws-sam/build` ซึ่ง `sam deploy` จะ package/อัปโหลดต่อ ส่วนถ้าไม่ build แพ็กเกจจะมีแค่ซอร์สใน `src/` จึงไม่มี `axios` · การเพิ่ม memory แก้ปัญหาทรัพยากรไม่ใช่ไฟล์ที่ขาด · `--force-upload` อัปโหลดแพ็กเกจเดิมซ้ำ ซึ่งยังไม่มี dependency · Lambda runtime ไม่ติดตั้ง dependency จาก `package.json` ให้ ไม่ว่าจะใช้เวอร์ชันใด"
    }
  ]
};

export default topic;
