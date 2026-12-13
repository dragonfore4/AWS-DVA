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
  "examQuestions": [
    {
      "q": "ทีมเขียน template YAML ที่ใช้ resource `AWS::Serverless::Function` แล้วรัน `aws cloudformation deploy` แต่ได้ error ว่าไม่รู้จัก resource type นี้ ทั้งที่ syntax ของ resource ถูกต้อง ทีมต้องการแก้ให้ CloudFormation เข้าใจ SAM syntax **โดยไม่เปลี่ยนเครื่องมือ deploy** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม Transform: AWS::Serverless-2016-10-31 ที่ระดับบนสุดของ template",
        "เพิ่ม AWSTemplateFormatVersion: '2010-09-09' ที่ระดับบนสุดของ template",
        "เพิ่ม Transform: AWS::SAM-2016-10-31 ที่ระดับบนสุดของ template",
        "เพิ่ม section Globals ที่ระบุ Runtime ของ Function ไว้ที่ต้นไฟล์"
      ],
      "answerIndex": 0,
      "explanation": "SAM template ต้องมี **`Transform: AWS::Serverless-2016-10-31`** ซึ่งเป็น CloudFormation macro ที่ขยาย SAM syntax เป็น resource จริง · `AWSTemplateFormatVersion` ไม่ได้ทำให้รู้จัก SAM resource · ค่า `AWS::SAM-2016-10-31` ไม่ใช่ค่าที่ถูกต้อง · Globals ลดการเขียนซ้ำแต่ไม่ได้เปิด transform"
    },
    {
      "q": "นักพัฒนาต้องการแชร์แอป serverless ที่เขียนด้วย SAM ให้ทีมอื่นนำไปใช้ซ้ำได้ในหลาย account โดยให้ทีมอื่นค้นหาและ deploy ได้เอง **โดยไม่ต้องส่งไฟล์ template กันเอง** ควรทำอย่างไร?",
      "options": [
        "ใช้ sam package แล้วแชร์ S3 bucket ที่เก็บ artifact ให้ทีมอื่นอ่านได้",
        "ใช้ sam publish เผยแพร่แอปขึ้น Serverless Application Repository",
        "ใช้ sam deploy --guided แล้วส่งไฟล์ samconfig.toml ให้ทีมอื่นไปรัน",
        "ใช้ sam local start-lambda เปิด endpoint ให้ทีมอื่นเรียกใช้งานแอปนั้น"
      ],
      "answerIndex": 1,
      "explanation": "**`sam publish`** เผยแพร่แอปขึ้น **Serverless Application Repository (SAR)** ให้ค้นหาและ deploy ได้ และนำเข้าเป็น nested app ด้วย `AWS::Serverless::Application` ได้ · การแชร์ S3 bucket ให้เฉพาะ artifact ไม่ใช่ catalog ที่ค้นหา/deploy ได้ · samconfig.toml เป็นแค่ค่า deploy · start-lambda เป็น endpoint ในเครื่อง ไม่ได้ publish"
    },
    {
      "q": "ทีมมี SAM template ที่มี Lambda function 12 ตัว แต่ละตัวต้องใช้ Runtime nodejs20.x, Timeout 30 และ MemorySize 256 เหมือนกัน และเปลี่ยน Runtime บ่อย ทีมต้องการ **ลดการเขียนซ้ำ** โดย function บางตัวยัง override Timeout ได้ ควรใช้อะไร?",
      "options": [
        "สร้าง Lambda Layer เก็บค่า Runtime และ Timeout แล้วแนบเข้าทุก function",
        "ใช้ section Parameters เก็บค่า แล้วอ้าง !Ref ในทุก function ด้วยมือ ในแต่ละ function",
        "กำหนดค่าใน section Globals ภายใต้ Function แล้ว override ที่ function ที่ต้องการ",
        "เก็บค่าใน samconfig.toml แล้วให้ sam deploy ส่งให้ทุก function อัตโนมัติ"
      ],
      "answerIndex": 2,
      "explanation": "**Globals** กำหนด default ที่ใช้ร่วมกันของ Function/Api/HttpApi/SimpleTable และแต่ละ resource **override** ได้ · Layer ใช้แชร์โค้ด/dependency ไม่ใช่ property ของ function · Parameters + !Ref ยังต้องเขียนอ้างซ้ำทุกตัว · samconfig.toml เก็บค่าของคำสั่ง CLI ไม่ใช่ property ของ resource"
    },
    {
      "q": "ทีมต้องให้ Lambda function อ่านและเขียน item ใน DynamoDB table `Orders` ที่นิยามในไฟล์เดียวกัน ตาม **least privilege** และต้องการ **เขียน template น้อยที่สุด** ไม่อยากเขียน IAM policy JSON เอง ควรกำหนด Policies ของ function อย่างไร?",
      "options": [
        "แนบ AWS managed policy AmazonDynamoDBFullAccess ให้ execution role ของ function",
        "เขียน inline policy ที่ allow dynamodb:* บน Resource เป็น * ในส่วน Policies",
        "สร้าง IAM role แยกด้วย AWS::IAM::Role แล้วระบุ Role ARN ใน function",
        "ใช้ SAM policy template DynamoDBCrudPolicy พร้อมระบุ TableName ของ table นั้น"
      ],
      "answerIndex": 3,
      "explanation": "**Policy Templates** เช่น `DynamoDBCrudPolicy` ให้สิทธิ์ที่ scope แล้วเฉพาะ table ที่ระบุ ตาม least-privilege โดยไม่ต้องเขียน IAM เอง · AmazonDynamoDBFullAccess ให้สิทธิ์เกินจำเป็น · inline `dynamodb:*` บน `*` กว้างเกินไป · สร้าง role เองทำได้แต่ต้องเขียนมากกว่า"
    },
    {
      "q": "ทีมต้องการสร้าง DynamoDB table สำหรับเก็บ session โดยมีแค่ partition key เดียว ไม่ต้องการ GSI หรือ stream และต้องการเขียน template **สั้นที่สุด** ในแอป SAM ควรใช้ resource ใด?",
      "options": [
        "AWS::Serverless::SimpleTable ที่ระบุ PrimaryKey",
        "AWS::DynamoDB::Table ที่ระบุ AttributeDefinitions, KeySchema และ BillingMode",
        "AWS::Serverless::Application ที่นำเข้า template ของ table จาก SAR",
        "AWS::Serverless::StateMachine ที่ระบุ definition ให้เก็บ session ลง table"
      ],
      "answerIndex": 0,
      "explanation": "**SimpleTable** สร้าง DynamoDB table แบบ minimal โดยกำหนดแค่ primary key เหมาะ use case ง่าย ๆ · `AWS::DynamoDB::Table` ใช้ได้ (และจำเป็นถ้าต้องการ GSI/streams) แต่เขียนยาวกว่า · Application ใช้นำเข้า nested app ไม่ใช่สร้าง table · StateMachine สร้าง Step Functions ไม่ใช่ table"
    },
    {
      "q": "ทีมต้องการให้ client เรียก Lambda function ผ่าน HTTP โดยเป็น proxy ง่าย ๆ ไม่ต้องใช้ API keys, usage plans หรือ request validation และต้องการ **ค่าใช้จ่ายต่ำและ latency ต่ำ** ใน SAM ควรกำหนด event type ใด?",
      "options": [
        "Type: Api ซึ่งสร้าง API Gateway REST API (v1)",
        "Type: HttpApi ซึ่งสร้าง API Gateway HTTP API (v2)",
        "Type: Schedule ซึ่งสร้าง EventBridge rule แบบ cron",
        "Type: S3 ซึ่งสร้าง trigger จาก object event ของ bucket"
      ],
      "answerIndex": 1,
      "explanation": "event **`HttpApi`** สร้าง **HTTP API (v2)** ที่ **ถูกกว่าและ latency ต่ำกว่า** เหมาะ proxy ไป Lambda ง่าย ๆ · `Api` สร้าง REST API (v1) ที่ feature เยอะแต่แพงกว่า · Schedule/S3 เป็น trigger แบบอื่นที่ไม่ใช่การเรียกผ่าน HTTP"
    },
    {
      "q": "ทีมต้องการ deploy Lambda function ด้วย SAM แล้วให้เวอร์ชันใหม่ได้ traffic 10% ก่อน รอ 5 นาที แล้วค่อยย้ายที่เหลือ และ rollback อัตโนมัติถ้า CloudWatch alarm ทำงาน ต้องกำหนด property ใดใน function resource?",
      "options": [
        "DeploymentPreference ชนิด Canary10Percent5Minutes และ Alarms โดยไม่ต้องมี AutoPublishAlias",
        "AutoPublishAlias อย่างเดียว เพราะ SAM จะ shift traffic แบบ canary ให้เป็นค่า default",
        "AutoPublishAlias คู่กับ DeploymentPreference ชนิด Canary10Percent5Minutes และ Alarms",
        "ReservedConcurrentExecutions คู่กับ ProvisionedConcurrencyConfig ที่ alias"
      ],
      "answerIndex": 2,
      "explanation": "traffic shifting ต้องมี **AutoPublishAlias** (publish version + ชี้ alias) **และ** **DeploymentPreference** (Type, Alarms, Hooks) ทำงานร่วมกับ CodeDeploy · ถ้าไม่มี AutoPublishAlias จะไม่มี alias ให้ shift traffic · AutoPublishAlias อย่างเดียวไม่มี gradual deployment · concurrency ไม่เกี่ยวกับการย้าย traffic"
    },
    {
      "q": "ทีมกำหนด DeploymentPreference Type เป็น Linear10PercentEvery10Minutes และ AutoPublishAlias: live ต้องการเข้าใจพฤติกรรมของ release ใหม่เพื่อวางแผนเวลา rollout ข้อใดอธิบายถูกต้อง?",
      "options": [
        "alias live ย้าย traffic ไป version ใหม่ 10% แล้วรอ 10 นาที จึงย้ายที่เหลือทีเดียว",
        "alias live ย้าย traffic ไป version ใหม่ทั้งหมดทันที แล้วรอ 10 นาทีเพื่อตรวจ alarm",
        "alias live ย้าย traffic 10% ทุก 10 นาที และ rollback ทุกครั้งที่ครบแต่ละรอบ",
        "alias live ย้าย traffic ไป version ใหม่เพิ่มทีละ 10% ทุก 10 นาที จนครบ 100%"
      ],
      "answerIndex": 3,
      "explanation": "**Linear** ย้าย traffic เพิ่มเท่า ๆ กันทุกช่วงเวลา (10% ทุก 10 นาที จนครบ 100%) · พฤติกรรมย้ายก้อนแรกแล้วรอแล้วย้ายที่เหลือทีเดียวคือ **Canary** · ย้ายทั้งหมดทันทีคือ **AllAtOnce** · rollback เกิดเมื่อ alarm trigger หรือ hook fail ไม่ใช่ทุกรอบ"
    },
    {
      "q": "ทีมต้องการตรวจสอบ Lambda version ใหม่ด้วย integration test **ก่อนที่ traffic จริงแม้แต่ 1% จะถูกย้ายมา** และให้ rollback อัตโนมัติถ้า test ล้มเหลว ใน SAM ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง Hooks: PreTraffic ใน DeploymentPreference ให้ชี้ไปยัง Lambda function ที่ทำการทดสอบ",
        "ตั้ง Hooks: PostTraffic ใน DeploymentPreference ให้ชี้ไปยัง Lambda function ที่ทำการทดสอบ",
        "ตั้ง Alarms ใน DeploymentPreference ให้ชี้ไปยัง alarm ของ error rate ของ function",
        "ตั้ง Type: AllAtOnce แล้วรัน test ด้วยตนเองหลัง deploy เสร็จเรียบร้อย"
      ],
      "answerIndex": 0,
      "explanation": "**PreTraffic hook** รันฟังก์ชันตรวจสอบ **ก่อนเริ่ม shift traffic** ถ้า fail CodeDeploy rollback · PostTraffic รันหลัง shift ครบจึงช้าเกินไป · Alarms ตรวจ metric ระหว่าง shift ไม่ใช่ test ก่อน shift · AllAtOnce ไม่ gradual และ test ด้วยมือไม่ใช่ automation"
    },
    {
      "q": "ทีมกำลังพัฒนา API ด้วย SAM และต้องการทดสอบ endpoint `GET /hello` ด้วย curl บนเครื่อง developer โดย **ไม่ต้อง deploy ขึ้น AWS** ก่อน ควรใช้คำสั่งใด?",
      "options": [
        "sam local start-lambda",
        "sam local start-api",
        "sam local invoke",
        "sam local generate-event"
      ],
      "answerIndex": 1,
      "explanation": "**`sam local start-api`** เปิด local HTTP server จำลอง API Gateway ให้เรียกผ่าน curl/browser · `start-lambda` จำลอง Lambda service endpoint สำหรับ SDK/integration test · `invoke` เรียก function ครั้งเดียวด้วย event ไม่ใช่ HTTP server · `generate-event` แค่สร้าง payload ตัวอย่าง"
    },
    {
      "q": "ทีมเขียน integration test ด้วย AWS SDK ที่เรียก `lambda.invoke()` ไปยัง function ชื่อ `MyFunction` และต้องการให้ test ชี้ไปที่ฟังก์ชันที่รันในเครื่อง **โดยไม่แก้โค้ด test นอกจาก endpoint** ควรใช้คำสั่งใด?",
      "options": [
        "sam local start-api",
        "sam local invoke MyFunction -e event.json",
        "sam local start-lambda",
        "sam local generate-event lambda invoke"
      ],
      "answerIndex": 2,
      "explanation": "**`sam local start-lambda`** เปิด endpoint จำลอง **Lambda service** ให้ SDK เรียก invoke ได้ โดยเปลี่ยนแค่ endpoint · start-api จำลอง API Gateway รับ HTTP · `invoke` รันครั้งเดียวผ่าน CLI ไม่รับการเรียกจาก SDK · generate-event สร้าง payload ไม่ได้รันฟังก์ชัน"
    },
    {
      "q": "ทีมต้องทดสอบ function ที่ถูก trigger ด้วย S3 object-created event โดยไม่ต้องอัปโหลดไฟล์จริงขึ้น S3 และไม่ต้องเขียน JSON ของ event เอง ควรใช้ขั้นตอนใดบนเครื่อง developer?",
      "options": [
        "sam local start-api แล้วส่ง POST ที่มี body เป็นชื่อ bucket และ key ของไฟล์",
        "sam local start-lambda แล้วใช้ sam logs --tail ดู event ที่ S3 ส่งเข้ามา",
        "sam build แล้ว sam package เพื่อให้ S3 ส่ง event มายัง function บนเครื่อง ใน template",
        "sam local generate-event s3 put สร้าง event แล้วส่งให้ sam local invoke ด้วย -e"
      ],
      "answerIndex": 3,
      "explanation": "**`sam local generate-event`** สร้าง sample event (เช่น S3 put) แล้วป้อนให้ **`sam local invoke -e`** ทดสอบ function เดี่ยวได้ · start-api รับ HTTP ไม่ใช่ S3 event · start-lambda เปิด endpoint ให้ SDK ไม่ได้สร้าง event · build/package ไม่ได้ทำให้ S3 ส่ง event มาที่เครื่อง local"
    },
    {
      "q": "ทีมเขียนแอป SAM ใหม่ และกำลังจะ deploy ครั้งแรก โดยต้องการให้ CLI **ถามค่าที่จำเป็นแบบ interactive** (stack name, region, S3 bucket, confirm changeset) แล้วบันทึกไว้ให้ deploy ครั้งต่อไปไม่ต้องตอบซ้ำ ควรใช้คำสั่งใด?",
      "options": [
        "sam deploy --guided",
        "sam init --guided",
        "sam package --guided",
        "sam build --guided"
      ],
      "answerIndex": 0,
      "explanation": "**`sam deploy --guided`** ถามค่าแบบ interactive และบันทึกลง **samconfig.toml** ให้ `sam deploy` ครั้งถัดไปอ่านค่าเดิม · `sam init` ใช้สร้างโปรเจกต์จาก starter template · `sam package` ใช้ zip/อัปโหลด artifact ไม่ใช่ wizard deploy · `sam build` คอมไพล์โค้ดและ dependencies"
    },
    {
      "q": "ทีมต้องการ deploy template SAM ไปยัง AWS ด้วย CLI ซึ่ง template สร้าง IAM role ให้ Lambda โดยอัตโนมัติ และ deploy ล้มเหลวด้วย error InsufficientCapabilities ควรเพิ่มอะไรให้คำสั่ง deploy?",
      "options": [
        "--resolve-s3 เพื่อให้ใช้ managed bucket สำหรับ artifact",
        "--capabilities CAPABILITY_IAM",
        "--config-env prod เพื่อเลือก environment ใน samconfig.toml",
        "--parameter-overrides Stage=prod เพื่อส่งค่า parameter ตอน deploy"
      ],
      "answerIndex": 1,
      "explanation": "template ที่สร้าง IAM role ต้องยืนยันด้วย **`--capabilities CAPABILITY_IAM`** (หรือ `CAPABILITY_NAMED_IAM` ถ้ามีชื่อ role กำหนดเอง) · `--resolve-s3` จัดการ bucket ไม่เกี่ยวกับ IAM · `--config-env` เลือก environment ของ config · `--parameter-overrides` ส่งค่า parameters ไม่ได้ให้ capability"
    },
    {
      "q": "ทีม CI ใช้ `aws cloudformation package` และ `aws cloudformation deploy` กับ SAM template ที่ตั้ง CodeUri เป็น local path ผู้ดูแลถามว่าทำไมไม่ต้องใช้ `sam package` และ `sam deploy` โดยเฉพาะ ข้อใดอธิบายถูกต้อง?",
      "options": [
        "เพราะ aws cloudformation package แปลง SAM template เป็น CDK app ก่อน แล้วจึงอัปโหลดขึ้น ECR ด้วยเช่นกัน",
        "เพราะ sam deploy ใช้ engine ของ SAM เองที่ไม่ผ่าน CloudFormation จึงให้ผลต่างจาก CLI ของ CloudFormation ทำให้ไม่มี artifact เหมือนกัน",
        "เพราะ sam package และ sam deploy เทียบเท่า aws cloudformation package และ deploy ซึ่งอัปโหลดโค้ดขึ้น S3 แล้วเขียน CodeUri ใหม่",
        "เพราะ aws cloudformation deploy ไม่ต้องใช้ S3 bucket จึงไม่ต้อง package โค้ดก่อน deploy ตามที่ตั้งไว้เสมอ"
      ],
      "answerIndex": 2,
      "explanation": "**`sam package` = `aws cloudformation package`** และ **`sam deploy` = `aws cloudformation deploy`** SAM คือ CloudFormation ที่มี Transform จึงอัปโหลดโค้ดขึ้น **S3** แล้วเขียน CodeUri ใหม่ได้เหมือนกัน · ไม่ได้แปลงเป็น CDK · SAM ใช้ engine ของ CloudFormation เสมอ · deploy ต้องมี artifact บน S3 สำหรับโค้ดใน local path"
    },
    {
      "q": "ทีมมี template เดียวแต่ต้อง deploy ไป dev และ prod ที่มี parameter ต่างกัน ต้องการ **เก็บค่าของแต่ละ environment ไว้ในไฟล์เดียวใน repo** แล้วเลือกใช้ด้วยคำสั่งเดียว ควรทำอย่างไร?",
      "options": [
        "เก็บค่า prod ใน template.yaml เป็น Mappings แล้วรัน sam deploy --stack-name prod",
        "สร้างไฟล์ samconfig.toml แยกไว้นอก project แล้วรัน sam deploy ที่โฟลเดอร์ใดก็ได้ ของ project",
        "เก็บค่า prod ใน Globals ของ template แล้วรัน sam deploy --guided ทุกครั้ง",
        "เก็บ [prod.deploy.parameters] ใน samconfig.toml แล้วรัน sam deploy --config-env prod"
      ],
      "answerIndex": 3,
      "explanation": "samconfig.toml จัดโครงสร้างเป็น **environment → command → parameters** เช่น `[prod.deploy.parameters]` และเลือกด้วย **`--config-env prod`** · Mappings เลือกค่าใน template แต่ไม่ได้เลือก parameter ของคำสั่ง CLI · ไฟล์ต้องอยู่ที่ root ของ project ข้าง template (หรือระบุด้วย --config-file) · Globals ใช้ default ของ resource ไม่ใช่ค่า deploy"
    },
    {
      "q": "ทีมมี samconfig.toml ที่ตั้ง `stack_name = \"my-app\"` ไว้ใน [default.deploy.parameters] แต่ engineer ต้อง deploy ครั้งนี้ไปยัง stack `my-app-hotfix` แบบครั้งเดียว **โดยไม่แก้ไฟล์ config** ควรทำอย่างไร?",
      "options": [
        "ระบุ --stack-name my-app-hotfix ใน command line เพราะค่าจาก command line ชนะไฟล์ config",
        "แก้ [global.deploy.parameters] เพราะค่าใน global ชนะค่าของคำสั่ง deploy ในไฟล์ config",
        "ระบุ --stack-name ใน command line แต่ค่าใน samconfig.toml จะยังชนะเสมอ ในทุกกรณีเสมอ",
        "สร้างไฟล์ samconfig.yaml ซ้อนไว้ เพราะ YAML จะถูกอ่านก่อนไฟล์ TOML ของ SAM CLI"
      ],
      "answerIndex": 0,
      "explanation": "ค่าที่ระบุใน **command line ชนะไฟล์ config** ดังนั้นใช้ `--stack-name` ได้ทันที · ค่าของคำสั่งเฉพาะ (deploy) **ชนะ global** ไม่ใช่กลับกัน · ลำดับความสำคัญไม่ได้ให้ไฟล์ config ชนะ command line · การมีไฟล์สองรูปแบบไม่ใช่วิธีที่ถูกต้อง"
    },
    {
      "q": "ทีมต้องการ deploy template เดียวกันเป็นสอง stack ใน account เดียว (`app-dev` และ `app-prod`) ให้ memory ของ function ใน prod เป็น 1024 MB ส่วน dev เป็น 256 MB **โดยไม่แก้ template ทุกครั้งที่ deploy** ควรทำอย่างไร?",
      "options": [
        "เก็บค่า memory ใน Globals ของ template แล้ว comment ค่าที่ไม่ใช้ก่อน deploy ของ function ทุกตัว",
        "ใช้ Parameters และ Mappings/Conditions เลือกค่า แล้วส่ง Stage ด้วย --parameter-overrides",
        "ตั้ง --stack-name ต่างกันอย่างเดียว เพราะ SAM จะปรับ memory ตามชื่อ stack ให้",
        "ใช้ AutoPublishAlias: !Ref Stage เพื่อให้ alias กำหนด memory ของแต่ละ stage ของ function ทุกตัว"
      ],
      "answerIndex": 1,
      "explanation": "ใช้ **Parameters** (เช่น `Stage`) ส่งค่าด้วย `--parameter-overrides` และใช้ **Mappings/Conditions** เลือก memory/timeout ตาม environment · Globals/comment ต้องแก้ไฟล์ทุกครั้ง · ชื่อ stack ต่างกันแยก resource แต่ไม่เปลี่ยน memory ให้เอง · AutoPublishAlias ใช้ตั้งชื่อ alias ไม่ได้กำหนด memory"
    },
    {
      "q": "ทีมต้องการเรียก function ผ่าน API Gateway ที่ต้อง **ตรวจ request body ด้วย request validation และใช้ API key กับ usage plan** ในแอป SAM ควรกำหนดอย่างไร?",
      "options": [
        "ใช้ AWS::Serverless::HttpApi แล้วกำหนด event ของ function เป็น Type: HttpApi ซึ่งมีให้ครบ",
        "ใช้ AWS::Serverless::StateMachine ที่รับ request ผ่าน Express workflow",
        "ใช้ AWS::Serverless::Api (REST API) แล้วกำหนด event ของ function เป็น Type: Api",
        "ใช้ AWS::Serverless::Application นำเข้า API ที่ publish ใน SAR แล้วแก้ค่า"
      ],
      "answerIndex": 2,
      "explanation": "**`AWS::Serverless::Api`** สร้าง **REST API (v1)** ที่มี API keys/usage plans, request validation, WAF · HttpApi (v2) ตัดฟีเจอร์เหล่านี้ออก · StateMachine สร้าง Step Functions ไม่ใช่ API · Application นำเข้า nested app ซึ่งไม่ได้รับประกันว่ามีฟีเจอร์ที่ต้องการ"
    },
    {
      "q": "ทีมต้องการ workflow ประสานงานหลายขั้นตอนใน SAM template เดียวกับ Lambda โดยกำหนด definition และ IAM role ให้อัตโนมัติ **โดยไม่เขียน AWS::StepFunctions::StateMachine และ role เองแบบยาว** ควรใช้ resource ใด?",
      "options": [
        "AWS::Serverless::Application",
        "AWS::Serverless::SimpleTable",
        "AWS::Serverless::HttpApi",
        "AWS::Serverless::StateMachine"
      ],
      "answerIndex": 3,
      "explanation": "**`AWS::Serverless::StateMachine`** สร้าง Step Functions state machine พร้อม definition, role และ logging แบบย่อ · Application ใช้นำเข้า nested app · SimpleTable สร้าง DynamoDB table · HttpApi สร้าง HTTP API ไม่ใช่ workflow"
    },
    {
      "q": "ทีมแอป SAM ต้องการให้ container image ที่ build จาก Dockerfile ถูกใช้เป็น Lambda function และต้องการให้คำสั่ง package/deploy อัปโหลด artifact ไปยังที่เก็บที่เหมาะสมโดยอัตโนมัติ artifact จะถูกอัปโหลดไปที่ใด?",
      "options": [
        "Amazon ECR สำหรับ container image ส่วนแพ็กเกจแบบ zip ไปที่ S3",
        "S3 ทั้งสองแบบ เพราะ Lambda รับ artifact จาก S3 เท่านั้น",
        "Amazon ECR ทั้งสองแบบ เพราะ SAM บังคับให้ zip ถูกแปลงเป็น image",
        "CodeArtifact สำหรับ container image ส่วน zip ไปที่ S3 เหมือนเดิม"
      ],
      "answerIndex": 0,
      "explanation": "เมื่อ package/deploy SAM อัปโหลด **zip ไป S3** และ **container image ไป ECR** แล้วเขียน template ใหม่ให้ชี้ที่นั่น · Lambda ไม่ได้รับ image จาก S3 · SAM ไม่บังคับแปลง zip เป็น image · CodeArtifact เก็บ package dependencies ไม่ใช่ container image"
    },
    {
      "q": "ทีมเริ่มต้นสร้างโปรเจกต์ serverless ใหม่ ต้องการ scaffold ที่มี template.yaml, ตัวอย่าง handler และโครงสร้างโฟลเดอร์ โดยเลือก runtime และชนิด package (Zip/Image) ได้ ควรเริ่มด้วยคำสั่งใดของ SAM CLI?",
      "options": [
        "sam build (คอมไพล์โค้ด)",
        "sam init (สร้าง scaffold)",
        "sam deploy --guided (deploy)",
        "sam publish (เผยแพร่ขึ้น SAR)"
      ],
      "answerIndex": 1,
      "explanation": "**`sam init`** สร้าง scaffold โปรเจกต์จาก starter template โดยเลือก runtime และ package type ได้ · `sam build` คอมไพล์โค้ดและ dependencies ในโปรเจกต์ที่มีอยู่แล้ว · `sam deploy --guided` ใช้ deploy ครั้งแรก · `sam publish` เผยแพร่ขึ้น SAR"
    },
    {
      "q": "ทีมกำลังเปรียบเทียบเครื่องมือ IaC สำหรับโปรเจกต์ที่เป็น Lambda + API Gateway + DynamoDB ล้วน ทีมไม่ถนัดเขียนโปรแกรมและต้องการ **YAML สั้นที่สุด** พร้อมทดสอบ Lambda ในเครื่องด้วย Docker ควรเลือกอะไร?",
      "options": [
        "AWS CDK เพราะเขียนด้วยภาษาโปรแกรมและมี local engine ของตัวเองสำหรับ Lambda",
        "CloudFormation แบบ raw เพราะมี local engine จำลอง Lambda ผ่าน Docker",
        "AWS SAM เพราะเน้น serverless เขียน YAML สั้นและมี sam local",
        "AWS CDK เพราะสร้างได้เฉพาะ serverless จึงสั้นกว่า YAML ของ SAM"
      ],
      "answerIndex": 2,
      "explanation": "**SAM** เน้น serverless เขียน YAML สั้น และมี **`sam local`** (Docker) ทดสอบในเครื่อง · CDK เขียนด้วยภาษาโปรแกรมซึ่งทีมไม่ถนัด และไม่มี local engine ของตัวเอง (ใช้ SAM CLI ร่วมได้) · CloudFormation raw ไม่มี local engine · CDK ไม่จำกัดเฉพาะ serverless"
    },
    {
      "q": "ทีมใช้ CDK สร้าง infrastructure อยู่แล้ว แต่ต้องการทดสอบ Lambda function ในเครื่องก่อน deploy ด้วยวิธีเดียวกับทีมที่ใช้ SAM โดย **ไม่ย้ายไปเขียน SAM template** ทำได้อย่างไร?",
      "options": [
        "รัน cdk deploy --local เพื่อให้ CDK รัน Lambda ในเครื่องผ่าน Docker",
        "แปลง CDK app เป็น SAM template ด้วย cdk import แล้วใช้ sam local invoke",
        "รัน cdk watch เพื่อเปิด local endpoint ที่จำลอง Lambda service ให้เรียก",
        "รัน cdk synth แล้วใช้ sam local invoke กับ template ที่ synth ออกมา"
      ],
      "answerIndex": 3,
      "explanation": "CDK ใช้ **SAM CLI** ทดสอบ local ได้ โดย **`cdk synth`** แล้ว **`sam local invoke`** กับ template ที่ได้ · ไม่มี flag `--local` ใน cdk deploy · `cdk import` ใช้นำ resource ที่มีอยู่เข้า stack ไม่ใช่แปลงเป็น SAM · `cdk watch` ใช้ deploy อัตโนมัติ (hotswap) ไม่ใช่ local emulator"
    },
    {
      "q": "ทีมใช้ `sam deploy` หลังจาก `sam build` แล้ว พบว่าไม่มี artifact ถูกสร้างอย่างที่คาดไว้ใน `.aws-sam/` ข้อใดคือหน้าที่ของ `sam build` ในลำดับ workflow ที่ถูกต้อง?",
      "options": [
        "คอมไพล์โค้ดและติดตั้ง dependencies เป็น artifact ใน .aws-sam/ ก่อนขั้น package และ deploy",
        "zip artifact แล้วอัปโหลดขึ้น S3 พร้อมเขียน CodeUri ใหม่ใน template ที่ได้ ใน template ที่ได้",
        "สร้าง CloudFormation stack และ change set จาก template แล้วรอจนสถานะเป็นสำเร็จ ให้เรียบร้อย",
        "เปิด local HTTP server จำลอง API Gateway เพื่อทดสอบ function ในเครื่อง"
      ],
      "answerIndex": 0,
      "explanation": "ลำดับ **build → package → deploy** โดย **`sam build`** คอมไพล์และติดตั้ง dependencies เป็น artifact ใน `.aws-sam/` · zip + อัปโหลด S3 คือ `sam package` · การสร้าง stack/change set คือ `sam deploy` · local HTTP server คือ `sam local start-api`"
    }
  ]
};

export default topic;
