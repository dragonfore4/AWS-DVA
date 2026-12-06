import type { Topic } from "../types";

const topic: Topic = {
  "slug": "sam",
  "no": "22",
  "title": "AWS SAM — Serverless Application Model",
  "subtitle": "Serverless Application Model",
  "category": "devtools",
  "icon": "PackageCheck",
  "summary": "SAM extension ของ CloudFormation: Transform, resource types, Globals, Policy Templates, SAM CLI, CodeDeploy canary/linear, SAM Accelerate, SAR, SAM vs CDK",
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
            "ตัวอย่าง template: **DynamoDBCrudPolicy**, **DynamoDBReadPolicy**, **S3ReadPolicy**, **S3CrudPolicy**, **SQSSendMessagePolicy**, **SNSPublishMessagePolicy**, **LambdaInvokePolicy**",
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
      "id": "accelerate-sar",
      "no": "08",
      "title": "SAM Accelerate & Serverless Application Repository (SAR)",
      "blocks": [
        {
          "type": "heading",
          "text": "SAM Accelerate (sam sync)"
        },
        {
          "type": "paragraph",
          "text": "**SAM Accelerate** ลดเวลา **inner dev loop** ด้วยคำสั่ง **sam sync --watch** ตรวจจับการเปลี่ยนแปลงและอัปเฉพาะส่วนที่เปลี่ยน เช่นถ้าแก้แค่ **โค้ด Lambda** จะอัปตรงไป Lambda service โดย **ข้าม full CloudFormation deployment** ทำให้เห็นผลเร็วขึ้นมากระหว่างพัฒนา"
        },
        {
          "type": "code",
          "text": "# sync การเปลี่ยนแปลงขึ้น cloud อัตโนมัติระหว่างพัฒนา\nsam sync --watch --stack-name dev-stack\n\n# sync เฉพาะ resource โค้ด (ข้าม infra) ให้เร็วสุด\nsam sync --code --watch --stack-name dev-stack",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "sam sync --code เหมาะ **dev/test เท่านั้น** เพราะข้าม CloudFormation ทำให้ stack drift จากของจริง อย่าใช้กับ production deployment",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "heading",
          "text": "Serverless Application Repository (SAR)"
        },
        {
          "type": "paragraph",
          "text": "**SAR** เป็น **managed repository** ให้ค้นหา/แชร์/นำเข้า serverless application ที่ packaged ด้วย SAM เพื่อ reuse ได้ทั้ง **public** และ **private** (จำกัดเฉพาะ AWS account หรือทั้ง AWS Organization) นำเข้ามาใน template ของเราผ่าน **AWS::Serverless::Application** โดยอ้าง **ApplicationId** จาก SAR"
        },
        {
          "type": "code",
          "text": "MyNestedApp:\n  Type: AWS::Serverless::Application\n  Properties:\n    Location:\n      ApplicationId: arn:aws:serverlessrepo:us-east-1:123456789012:applications/my-app\n      SemanticVersion: 1.0.0\n    Parameters:\n      TableName: my-table",
          "lang": "yaml"
        },
        {
          "type": "bulletList",
          "items": [
            "แชร์ **public** ให้ทุกคน หรือ **private** เฉพาะ account/Organization",
            "นำเข้าเป็น **nested application** ใน stack ของเรา",
            "ป้องกันการเขียน infra ซ้ำ (reuse best-practice apps)"
          ]
        }
      ]
    },
    {
      "id": "sam-vs-cdk",
      "no": "09",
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
      "q": "SAM Accelerate (sam sync) ออกแบบมาเพื่ออะไร?",
      "options": [
        "ลดเวลา feedback loop ระหว่าง dev โดย sync การเปลี่ยนแปลงโค้ดขึ้น cloud อย่างรวดเร็วโดยข้าม full CloudFormation deployment เมื่อเปลี่ยนแค่โค้ด",
        "เพิ่มความเร็ว cold start ของ Lambda",
        "เร่ง CloudFormation rollback",
        "cache dependency ใน Lambda layer"
      ],
      "answerIndex": 0,
      "explanation": "SAM Accelerate (คำสั่ง sam sync --watch) ช่วยลดเวลา deploy ระหว่างพัฒนา โดยตรวจจับการเปลี่ยนแปลงและอัปโหลดเฉพาะส่วนที่เปลี่ยน เช่นถ้าแก้แค่โค้ด Lambda จะอัปตรงไป Lambda service โดยไม่ทำ full stack update ทำให้ inner dev loop เร็วขึ้นมาก"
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
      "explanation": "sam logs ดึง CloudWatch Logs ของ Lambda function ในstack มาแสดงผ่าน CLI ใส่ --tail เพื่อ stream แบบ real-time และระบุ --name / --stack-name ได้ ช่วย debug หลัง deploy โดยไม่ต้องเปิด console"
    },
    {
      "q": "Serverless Application Repository (SAR) คืออะไร?",
      "options": [
        "S3 bucket ที่เก็บ artifact ของ SAM",
        "Git repo ใน CodeCommit",
        "registry ของ Lambda layer",
        "managed repository สำหรับค้นหา/แชร์/นำเข้า serverless application ที่ packaged เป็น SAM ใช้ซ้ำได้ทั้ง public และ private"
      ],
      "answerIndex": 3,
      "explanation": "SAR เป็น managed repository ให้ค้นหาและ deploy serverless application สำเร็จรูป (packaged ด้วย SAM) แชร์ได้แบบ public หรือ private ภายใน org และนำเข้ามาใน template ของเราได้ผ่าน AWS::Serverless::Application โดยอ้าง ApplicationId จาก SAR"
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
      "q": "ต้องการแชร์ serverless application ให้ใช้ภายในองค์กรเท่านั้น (ไม่ public) ผ่าน SAR ทำได้อย่างไร?",
      "options": [
        "publish เป็น private และให้สิทธิ์เฉพาะ AWS account/Organization ที่กำหนด",
        "ทำไม่ได้ SAR เป็น public อย่างเดียว",
        "ต้องอัปโหลดเป็น Lambda layer แทน",
        "ต้องใช้ S3 pre-signed URL เท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "SAR รองรับทั้ง public และ private application ผู้เผยแพร่กำหนด sharing policy ให้เฉพาะ AWS account ที่ระบุหรือทั้ง AWS Organization เข้าถึงได้ จึงแชร์ภายในองค์กรได้โดยไม่ต้อง public"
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
  ]
};

export default topic;
