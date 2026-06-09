import type { Topic } from "../types";

const topic: Topic = {
  "slug": "other-services",
  "no": "27",
  "title": "Other Services for the Exam",
  "subtitle": "บริการเสริมที่ออกสอบ DVA-C02: SES, OpenSearch, Athena, MSK, ACM, Macie, AppConfig",
  "category": "other",
  "icon": "Puzzle",
  "summary": "สรุปบริการเสริม (Other Services) ที่ออกสอบ AWS Certified Developer Associate (DVA-C02) ตามคอร์ส Stephane Maarek ครอบคลุม Amazon SES, OpenSearch Service, Athena, MSK, AWS Certificate Manager (ACM) และ Private CA, Amazon Macie และ AWS AppConfig พร้อมจุดที่ออกสอบบ่อย กับดักข้อสอบ และตารางเปรียบเทียบ เน้นจดจำว่า \"เมื่อไรเลือกใช้บริการใด\"",
  "readMin": 22,
  "sections": [
    {
      "id": "overview",
      "no": "01",
      "title": "ภาพรวม: ทำไมต้องรู้จัก Other Services",
      "blocks": [
        {
          "type": "paragraph",
          "text": "หัวข้อ **Other Services** ในข้อสอบ DVA-C02 มักเป็นคำถามแนว **\"เลือกบริการให้ถูกกับ use case\"** มากกว่าถามรายละเอียดลึก กลยุทธ์คือจำให้ได้ว่าแต่ละบริการ **ทำหน้าที่อะไร** และ **เมื่อไรควรเลือกใช้** เพื่อตัด distractor ออกได้เร็ว"
        },
        {
          "type": "bulletList",
          "items": [
            "**Amazon SES** = ส่งอีเมล (transactional/marketing) ด้วย SMTP หรือ API",
            "**Amazon OpenSearch** = search & analytics, log analytics, full-text search",
            "**Amazon Athena** = serverless SQL query บน S3 จ่ายตามข้อมูลที่ scan",
            "**Amazon MSK** = managed Apache Kafka, ทางเลือกแทน Kinesis",
            "**ACM** = provision/renew TLS certs ฟรี ใช้กับ ALB/CloudFront/API GW",
            "**Amazon Macie** = ML หา/ปกป้อง PII ใน S3",
            "**AWS AppConfig** = feature flags & config แยกจากโค้ด + gradual rollout"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เมื่อเจอคำถาม จับ keyword ใน scenario: เห็น **\"email\"** นึกถึง SES, เห็น **\"full-text search / log analytics\"** นึกถึง OpenSearch, เห็น **\"query S3 with SQL / serverless\"** นึกถึง Athena, เห็น **\"Kafka\"** นึกถึง MSK, เห็น **\"TLS certificate\"** นึกถึง ACM, เห็น **\"PII / sensitive data in S3\"** นึกถึง Macie, เห็น **\"feature flag\"** นึกถึง AppConfig",
          "title": "กลยุทธ์ทำข้อสอบ"
        }
      ]
    },
    {
      "id": "amazon-ses",
      "no": "02",
      "title": "Amazon SES (Simple Email Service)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon SES** คือบริการส่งและรับอีเมลแบบ fully managed รองรับทั้ง **transactional emails** (เช่น order confirmation, password reset) และ **marketing/bulk emails** สามารถส่งผ่าน **SMTP interface** หรือ **AWS SDK/API** ได้ และมีฟีเจอร์ deliverability เช่น **DKIM, SPF, reputation dashboard, configuration sets**"
        },
        {
          "type": "bulletList",
          "items": [
            "รับ feedback **bounces, complaints, deliveries** ผ่าน SNS/EventBridge ได้",
            "รองรับ **dedicated IP** สำหรับ sender ที่ส่งปริมาณสูง",
            "ต้อง **verify identity** (email หรือ domain) ก่อนส่ง"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "บัญชี SES ใหม่จะอยู่ใน **sandbox mode** ส่งได้เฉพาะ **verified email/domain** เท่านั้น และมี quota ต่ำ ต้องเปิด request เพื่อขอ **production access** ออกจาก sandbox ก่อนจึงจะส่งให้ผู้รับใดก็ได้ ข้อสอบชอบถามว่าทำไมส่งอีเมลออกไม่ได้",
          "title": "กับดัก: SES Sandbox"
        },
        {
          "type": "comparison",
          "headers": [
            "มิติ",
            "Amazon SES",
            "Amazon SNS"
          ],
          "rows": [
            [
              "จุดประสงค์หลัก",
              "ส่ง/รับ email โดยเฉพาะ",
              "pub/sub messaging (SMS, push, email, HTTP)"
            ],
            [
              "Email features",
              "Template, DKIM, deliverability report",
              "email แบบเรียบง่าย ไม่มี template ซับซ้อน"
            ],
            [
              "เหมาะกับ",
              "transactional/marketing email",
              "fan-out notifications, SMS, mobile push"
            ]
          ]
        }
      ]
    },
    {
      "id": "amazon-opensearch",
      "no": "03",
      "title": "Amazon OpenSearch Service",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon OpenSearch Service** (เดิมชื่อ Amazon Elasticsearch Service) เป็น managed **search & analytics engine** ต่อยอดจาก open-source OpenSearch/Elasticsearch ใช้สำหรับ **full-text search**, **log analytics**, และ **operational analytics** มาพร้อม **OpenSearch Dashboards** (เดิมคือ Kibana) สำหรับ visualization"
        },
        {
          "type": "bulletList",
          "items": [
            "ค้นหาได้ **ทุก field** รวมถึง **partial match** ต่างจาก DynamoDB ที่ query ด้วย key เท่านั้น",
            "นิยมใช้คู่กับ **DynamoDB Streams + Lambda** เพื่อ index ข้อมูลให้ search ได้",
            "รับ log จาก **Kinesis Data Firehose**, CloudWatch Logs ได้",
            "มีทั้งแบบ provisioned cluster และ **OpenSearch Serverless**"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้า scenario บอกว่ามีข้อมูลใน **DynamoDB** แต่ต้อง **search แบบ full-text/partial** คำตอบมักเป็น DynamoDB Streams trigger Lambda เพื่อ index เข้า **OpenSearch** แล้ว search ที่ OpenSearch",
          "title": "Exam pattern"
        }
      ]
    },
    {
      "id": "amazon-athena",
      "no": "04",
      "title": "Amazon Athena",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Athena** เป็น **serverless** interactive query service ใช้ **standard SQL** (Presto/Trino engine) query ข้อมูลที่เก็บใน **Amazon S3** โดยตรง ไม่ต้อง load ข้อมูลเข้า database ก่อน และ **ไม่ต้อง provision server** ใดๆ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Pricing**: จ่ายตามปริมาณข้อมูลที่ **scan** (ประมาณ **$5 ต่อ TB** scanned)",
            "รองรับไฟล์ CSV, JSON, ORC, **Parquet**, Avro",
            "ใช้ **AWS Glue Data Catalog** เก็บ schema/metadata",
            "นิยมต่อกับ **Amazon QuickSight** เพื่อทำ dashboards/visualizations",
            "ใช้วิเคราะห์ **VPC Flow Logs, CloudTrail logs, ALB logs** ใน S3"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ใช้ **columnar format** เช่น **Apache Parquet หรือ ORC**, ทำ **data compression**, และ **partition** ข้อมูล (เช่นแบ่งตามวันที่) เพื่อให้ scan ข้อมูลน้อยลง = จ่ายน้อยลง",
          "title": "ลดราคา Athena (ออกสอบบ่อยมาก)"
        },
        {
          "type": "code",
          "text": "CREATE EXTERNAL TABLE logs (\n  request_id string,\n  status int,\n  bytes bigint\n)\nSTORED AS PARQUET\nLOCATION 's3://my-bucket/logs/'\ntblproperties (\"parquet.compression\"=\"SNAPPY\");",
          "lang": "sql"
        }
      ]
    },
    {
      "id": "amazon-msk",
      "no": "05",
      "title": "Amazon MSK (Managed Streaming for Apache Kafka)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon MSK** เป็น **fully managed Apache Kafka** ทำให้รัน Kafka clusters บน AWS ได้โดยไม่ต้องดูแล broker เอง เหมาะมากกับการ **migrate** workload ที่ใช้ Kafka อยู่แล้วเพราะใช้ **Kafka API และ tooling เดิม** ได้ทันที มี **MSK Serverless** ให้เลือกด้วย"
        },
        {
          "type": "comparison",
          "headers": [
            "มิติ",
            "Kinesis Data Streams",
            "Amazon MSK"
          ],
          "rows": [
            [
              "Message/record size",
              "limit **1 MB** ต่อ record (hard limit)",
              "default **1 MB** แต่ปรับ config ให้ใหญ่กว่า 1 MB ได้ (เช่น 10 MB)"
            ],
            [
              "หน่วยข้อมูล",
              "Shards",
              "Topics + Partitions"
            ],
            [
              "API",
              "AWS proprietary (Kinesis API)",
              "Apache Kafka API (open-source)"
            ],
            [
              "เหมาะกับ",
              "สร้าง streaming บน AWS ใหม่",
              "migrate จาก Kafka เดิม / ต้องการ Kafka ecosystem"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ข้อสอบชอบถามว่า message ใหญ่กว่า 1 MB ควรใช้อะไร: **Kinesis จำกัด 1 MB** เปลี่ยนไม่ได้ แต่ **MSK ปรับ config ให้รองรับ message ใหญ่กว่า 1 MB ได้** ดังนั้นถ้าต้องส่ง message ขนาดใหญ่ MSK เป็นคำตอบ",
          "title": "กับดัก: ขนาด message"
        }
      ]
    },
    {
      "id": "acm",
      "no": "06",
      "title": "AWS Certificate Manager (ACM) & Private CA",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Certificate Manager (ACM)** ใช้ **provision, manage และ auto-renew** TLS/SSL certificates public certificates **ฟรี** integrate ตรงกับ **Application Load Balancer (ALB), CloudFront, API Gateway** เพื่อทำ HTTPS โดยไม่ต้อง renew เอง"
        },
        {
          "type": "bulletList",
          "items": [
            "**Public certs ฟรี** + **auto-renewal** อัตโนมัติ",
            "ตรวจสอบความเป็นเจ้าของด้วย **DNS validation** (แนะนำ) หรือ email validation",
            "**AWS Private CA** (Private Certificate Authority): ออก **private certificates** สำหรับ internal services/IoT ที่ไม่ต้องการ public trust (มีค่าใช้จ่าย)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "การใช้ ACM cert กับ **CloudFront** ต้อง request/import certificate ใน region **us-east-1 (N. Virginia)** เสมอ ส่วนการใช้กับ **ALB** cert ต้องอยู่ **region เดียวกับ ALB** ข้อสอบชอบถามว่าทำไม cert ไม่ขึ้นให้เลือกใน CloudFront",
          "title": "กับดัก: region ของ CloudFront"
        },
        {
          "type": "comparison",
          "headers": [
            "มิติ",
            "ACM Public Certificate",
            "AWS Private CA"
          ],
          "rows": [
            [
              "Trust",
              "trusted โดย public internet",
              "trusted ภายในองค์กรเท่านั้น"
            ],
            [
              "ค่าใช้จ่าย",
              "ฟรี",
              "มีค่าใช้จ่าย (รายเดือน + ต่อ cert)"
            ],
            [
              "Use case",
              "public-facing endpoints (เว็บไซต์)",
              "internal services, IoT, microservices ภายใน"
            ]
          ]
        }
      ]
    },
    {
      "id": "amazon-macie",
      "no": "07",
      "title": "Amazon Macie",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Macie** เป็น fully managed **data security & data privacy** service ที่ใช้ **machine learning และ pattern matching** เพื่อ **ค้นหา จัดประเภท และปกป้อง sensitive data** โดยเฉพาะ **PII** (Personally Identifiable Information เช่น เลขบัตรประชาชน, credit card) ที่เก็บอยู่ใน **Amazon S3**"
        },
        {
          "type": "bulletList",
          "items": [
            "แจ้งเตือนเมื่อพบ **sensitive data** ผ่าน **EventBridge** เพื่อ automate การตอบสนอง",
            "เน้น **data ใน S3** เป็นหลัก"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "บริการ",
            "ทำหน้าที่"
          ],
          "rows": [
            [
              "**Macie**",
              "ใช้ ML หา/ปกป้อง **PII/sensitive data ใน S3**"
            ],
            [
              "**GuardDuty**",
              "**threat detection** วิเคราะห์ logs (VPC Flow, CloudTrail, DNS)"
            ],
            [
              "**Inspector**",
              "ตรวจ **vulnerability** ของ EC2/ECR images/Lambda"
            ],
            [
              "**Config**",
              "ตรวจ **compliance** ของ resource configuration"
            ]
          ]
        }
      ]
    },
    {
      "id": "aws-appconfig",
      "no": "08",
      "title": "AWS AppConfig",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS AppConfig** (เป็นส่วนหนึ่งของ AWS Systems Manager) ใช้จัดการ **feature flags** และ **application configuration** โดย **แยกออกจากโค้ด** ทำให้เปลี่ยน config/เปิด-ปิด feature ได้โดยไม่ต้อง deploy โค้ดใหม่ จุดเด่นคือ **validate ก่อน deploy** และ **rollout แบบค่อยเป็นค่อยไป (gradual / canary)**"
        },
        {
          "type": "bulletList",
          "items": [
            "**Validation**: ตรวจ config ด้วย **JSON Schema** หรือ **Lambda function** ก่อน rollout",
            "**Deployment strategy**: ค่อยๆ rollout (linear/canary) ลดความเสี่ยง",
            "**Automatic rollback**: เมื่อ **CloudWatch Alarm** trigger จะ rollback config อัตโนมัติ",
            "ใช้กับ Lambda ได้ผ่าน **AppConfig Lambda extension** เพื่อ cache config ลด latency/cost"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าต้องการแค่เก็บ config/secret ธรรมดา ใช้ **Parameter Store** ได้ แต่ถ้า scenario เน้น **feature flags + validation + gradual rollout + automatic rollback** คำตอบคือ **AWS AppConfig**",
          "title": "AppConfig vs Parameter Store"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "**Amazon Cognito** ใช้จัดการ user sign-up/sign-in และ identity (User Pools / Identity Pools) ส่วน **Amazon EventBridge** เป็น event bus กลางที่หลายบริการข้างต้น (Macie, SES, AppConfig) ส่ง event เข้ามาเพื่อ automate workflow ได้",
          "title": "บริการที่เชื่อมโยง"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทต้องการการส่งอีเมล transactional (เช่น order confirmation, password reset) จากแอปพลิเคชันด้วยปริมาณสูง และต้องการ deliverability ที่ดี ควรใช้บริการใด?",
      "options": [
        "Amazon SNS",
        "Amazon SES (Simple Email Service)",
        "Amazon MQ",
        "Amazon SQS"
      ],
      "answerIndex": 1,
      "explanation": "Amazon SES คือบริการที่ออกแบบมาสำหรับส่งอีเมลโดยเฉพาะ ทั้ง transactional และ marketing emails รองรับทั้ง SMTP interface และ AWS SDK/API SNS เหมาะกับ pub/sub notifications ไม่ใช่ email engine เต็มรูปแบบที่มี deliverability reporting และ reputation management แบบ SES"
    },
    {
      "q": "ทีม Data ต้องการ query ไฟล์ log ที่เก็บอยู่ใน S3 ด้วย SQL โดยไม่ต้องตั้ง server หรือ load ข้อมูลเข้า database ก่อน ควรใช้บริการใด?",
      "options": [
        "Amazon RDS",
        "Amazon Redshift",
        "Amazon Athena",
        "Amazon DynamoDB"
      ],
      "answerIndex": 2,
      "explanation": "Amazon Athena เป็นบริการ serverless ที่ query ข้อมูลใน S3 โดยตรงด้วย standard SQL (ใช้ Presto engine) ไม่ต้อง provision server และจ่ายตามปริมาณข้อมูลที่ scan ($5 ต่อ TB) Redshift ต้อง provision cluster และต้อง load ข้อมูลเข้าก่อน"
    },
    {
      "q": "เพื่อลดค่าใช้จ่ายของ Amazon Athena ในการ query ข้อมูลขนาดใหญ่ ควรทำสิ่งใด?",
      "options": [
        "เก็บข้อมูลเป็น CSV ที่ไม่บีบอัด",
        "แปลงข้อมูลเป็น columnar format เช่น Parquet/ORC และทำ partitioning",
        "เพิ่มขนาด instance ของ Athena",
        "เปิด Multi-AZ ให้ Athena"
      ],
      "answerIndex": 1,
      "explanation": "Athena คิดเงินตามปริมาณข้อมูลที่ scan การใช้ columnar formats อย่าง Apache Parquet หรือ ORC และการทำ partitioning ลดปริมาณข้อมูลที่ scan จึงลดราคา Athena ไม่มี instance ให้ปรับขนาด (serverless)"
    },
    {
      "q": "แอปพลิเคชันต้องการ search & analytics engine สำหรับ full-text search และวิเคราะห์ log แบบ near real-time พร้อม dashboard ควรเลือกบริการใด?",
      "options": [
        "Amazon OpenSearch Service",
        "Amazon Athena",
        "Amazon QuickSight",
        "Amazon Neptune"
      ],
      "answerIndex": 0,
      "explanation": "Amazon OpenSearch Service (เดิมคือ Elasticsearch Service) เป็น managed search & analytics engine ใช้สำหรับ full-text search, log analytics และมี OpenSearch Dashboards (เดิม Kibana) สำหรับ visualization"
    },
    {
      "q": "บริษัทมีแอป Apache Kafka อยู่แล้ว on-premises และต้องการย้ายมา AWS โดยใช้ Kafka API เดิมให้ได้มากที่สุด ควรเลือกบริการใด?",
      "options": [
        "Amazon Kinesis Data Streams",
        "Amazon MSK (Managed Streaming for Apache Kafka)",
        "Amazon SQS",
        "Amazon MQ"
      ],
      "answerIndex": 1,
      "explanation": "Amazon MSK เป็น fully managed Apache Kafka ทำให้ใช้ Kafka API และ tooling เดิมได้โดยไม่ต้องแก้โค้ดมาก เหมาะกับ migration จาก Kafka ที่มีอยู่ Kinesis Data Streams เป็น proprietary ของ AWS ต้องเขียนโค้ดใหม่"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับขนาด message ของ Amazon MSK เทียบกับ Kinesis Data Streams?",
      "options": [
        "MSK และ Kinesis รองรับ message ขนาดเท่ากันที่ 1 MB",
        "Kinesis มี record limit ที่ 1 MB ส่วน MSK สามารถปรับ config ให้รองรับ message ใหญ่กว่า 1 MB ได้ (default 1 MB)",
        "MSK จำกัดที่ 256 KB เท่านั้น",
        "Kinesis รองรับได้ถึง 10 MB โดย default"
      ],
      "answerIndex": 1,
      "explanation": "Kinesis Data Streams มี data record limit ที่ 1 MB ต่อ record (hard limit) ส่วน MSK มี default message size 1 MB แต่สามารถ configure ให้รองรับ message ที่ใหญ่กว่า 1 MB ได้"
    },
    {
      "q": "ต้องการ provision และ auto-renew TLS/SSL certificate ฟรีเพื่อใช้กับ Application Load Balancer ควรใช้บริการใด?",
      "options": [
        "AWS KMS",
        "AWS Secrets Manager",
        "AWS Certificate Manager (ACM)",
        "AWS IAM"
      ],
      "answerIndex": 2,
      "explanation": "AWS Certificate Manager (ACM) ให้บริการ provision, manage และ auto-renew TLS/SSL certificates ได้ฟรี (public certs) ใช้ integrate กับ ALB, CloudFront, API Gateway KMS ใช้จัดการ encryption keys ส่วน Secrets Manager เก็บ secrets/credentials"
    },
    {
      "q": "ข้อจำกัดสำคัญของ ACM public certificates เมื่อใช้กับ CloudFront คืออะไร?",
      "options": [
        "ต้อง request certificate ใน region ของ origin server",
        "ต้อง request certificate ใน region us-east-1 (N. Virginia)",
        "ACM ไม่รองรับ CloudFront",
        "ต้องเสียค่าใช้จ่ายเพิ่มต่อ certificate"
      ],
      "answerIndex": 1,
      "explanation": "เมื่อใช้ ACM certificate กับ CloudFront ต้อง request/import certificate ใน region us-east-1 (N. Virginia) เสมอ เพราะ CloudFront เป็น global service ที่ดึง cert จาก us-east-1 ส่วนการใช้กับ ALB ต้องอยู่ region เดียวกับ ALB"
    },
    {
      "q": "องค์กรต้องการค้นหาและปกป้องข้อมูล PII (เช่น เลขบัตรประชาชน, credit card) ที่อาจถูกเก็บไว้ใน S3 buckets โดยใช้ machine learning ควรใช้บริการใด?",
      "options": [
        "Amazon Macie",
        "Amazon GuardDuty",
        "Amazon Inspector",
        "AWS Config"
      ],
      "answerIndex": 0,
      "explanation": "Amazon Macie เป็น fully managed data security service ที่ใช้ machine learning และ pattern matching เพื่อค้นหา จัดประเภท และปกป้อง sensitive data เช่น PII ใน S3 GuardDuty เป็น threat detection, Inspector ตรวจ vulnerability, Config ตรวจ compliance ของ configuration"
    },
    {
      "q": "ทีม developer ต้องการจัดการ feature flags และ configuration แยกออกจากโค้ด เพื่อเปิด/ปิด feature และ rollout แบบค่อยเป็นค่อยไป พร้อม validation ก่อน deploy ควรใช้บริการใด?",
      "options": [
        "AWS Systems Manager Parameter Store เพียงอย่างเดียว",
        "AWS AppConfig",
        "Amazon Cognito",
        "AWS CodeDeploy"
      ],
      "answerIndex": 1,
      "explanation": "AWS AppConfig ออกแบบมาสำหรับจัดการ feature flags และ application configuration แยกจากโค้ด รองรับ validation (JSON Schema หรือ Lambda) ก่อน rollout และทำ gradual deployment พร้อม automatic rollback เมื่อ CloudWatch alarm trigger"
    },
    {
      "q": "AWS AppConfig มี mechanism ใดเพื่อยกเลิก (rollback) การ deploy configuration อัตโนมัติเมื่อเกิดปัญหา?",
      "options": [
        "ใช้ S3 versioning",
        "Integration กับ Amazon CloudWatch Alarms เพื่อ trigger automatic rollback",
        "ใช้ DynamoDB stream",
        "ต้อง rollback ด้วยมือเสมอ"
      ],
      "answerIndex": 1,
      "explanation": "AWS AppConfig สามารถ integrate กับ Amazon CloudWatch Alarms ได้ ถ้าระหว่างหรือหลัง deployment alarm ถูก trigger AppConfig จะทำ automatic rollback กลับไปยัง configuration เดิม ช่วยลดความเสี่ยงในการ deploy config ที่มีปัญหา"
    },
    {
      "q": "ข้อใดอธิบาย Amazon Athena ร่วมกับ Amazon QuickSight ได้ถูกต้องที่สุด?",
      "options": [
        "QuickSight ใช้ query S3 แทน Athena ได้โดยตรง",
        "Athena ใช้ query ข้อมูลใน S3 ด้วย SQL แล้วใช้ QuickSight สร้าง dashboards/visualizations จากผลลัพธ์",
        "QuickSight เป็น engine ของ Athena",
        "ทั้งสองเป็นบริการเดียวกันแค่ชื่อต่างกัน"
      ],
      "answerIndex": 1,
      "explanation": "Athena เป็น serverless SQL query engine สำหรับ S3 ส่วน QuickSight เป็น BI service สำหรับสร้าง dashboards และ visualizations รูปแบบที่นิยมคือใช้ Athena query ข้อมูลแล้วต่อกับ QuickSight เพื่อทำ visualization"
    },
    {
      "q": "บริษัทต้องการออก private certificates สำหรับใช้ภายในองค์กร (internal services) ที่ไม่ต้องการ trust จาก public internet ควรใช้สิ่งใด?",
      "options": [
        "ACM Public Certificate",
        "ACM Private CA (AWS Private Certificate Authority)",
        "AWS KMS",
        "Amazon Macie"
      ],
      "answerIndex": 1,
      "explanation": "AWS Private CA (ACM Private Certificate Authority) ใช้สร้าง private certificate authority hierarchy เพื่อออก private certificates สำหรับ internal resources เช่น internal services, IoT devices ที่ไม่จำเป็นต้อง publicly trusted ส่วน ACM public certs ใช้สำหรับ public-facing endpoints"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับ Amazon SES sandbox?",
      "options": [
        "บัญชี SES ใหม่อยู่ใน sandbox ส่งได้เฉพาะ verified email/domain เท่านั้น ต้องขอออกจาก sandbox เพื่อส่งให้ผู้รับใดก็ได้",
        "SES ไม่มี sandbox",
        "Sandbox อนุญาตส่งได้ไม่จำกัดทันที",
        "ต้องใช้ SNS ก่อนถึงจะออกจาก sandbox ได้"
      ],
      "answerIndex": 0,
      "explanation": "บัญชี Amazon SES ใหม่จะเริ่มใน sandbox mode ซึ่งส่งอีเมลได้เฉพาะ verified identities (email/domain) เท่านั้น และมี sending limit ต่ำ ต้องเปิด request เพื่อย้ายออกจาก sandbox (production access) จึงจะส่งให้ผู้รับใดก็ได้และมี quota สูงขึ้น"
    },
    {
      "q": "Amazon OpenSearch Service มักถูกใช้คู่กับบริการใดในรูปแบบ pattern การ index ข้อมูลจาก DynamoDB เพื่อให้ search ได้?",
      "options": [
        "DynamoDB Streams + Lambda เพื่อ index ข้อมูลเข้า OpenSearch",
        "Athena query DynamoDB โดยตรง",
        "Macie scan DynamoDB",
        "QuickSight เขียนตรงเข้า OpenSearch"
      ],
      "answerIndex": 0,
      "explanation": "Pattern ที่นิยมคือ DynamoDB จัดเก็บข้อมูลหลัก แต่ DynamoDB query ด้วย partition key เท่านั้น ถ้าต้องการ search แบบ full-text/partial ให้ใช้ DynamoDB Streams trigger Lambda เพื่อ index ข้อมูลเข้า OpenSearch แล้ว search ที่ OpenSearch เป็น architecture pattern ที่ออกสอบ"
    },
    {
      "q": "แอปพลิเคชันต้องส่ง SMS และ push notification แบบ pub/sub ไปยัง subscribers จำนวนมาก ไม่ใช่อีเมล marketing ที่มี template ซับซ้อน ควรเลือกบริการใด?",
      "options": [
        "Amazon SES",
        "Amazon SNS",
        "Amazon Athena",
        "Amazon MSK"
      ],
      "answerIndex": 1,
      "explanation": "Amazon SNS เหมาะกับ pub/sub messaging รวมถึง SMS และ mobile push notifications ส่งไปยัง subscribers จำนวนมากแบบ fan-out ส่วน SES เน้นอีเมลโดยเฉพาะ (transactional/marketing email) นี่เป็นการแยกแยะ use case ระหว่าง SES กับ SNS ที่ออกสอบ"
    },
    {
      "q": "ข้อใดคือลักษณะการคิดราคาที่ถูกต้องของ AWS Certificate Manager สำหรับ public certificates?",
      "options": [
        "คิดเงินรายเดือนต่อ certificate",
        "Public certificates ที่ provision ผ่าน ACM ใช้ฟรี (จ่ายเฉพาะ AWS resources ที่ใช้ cert)",
        "คิดตามจำนวน TLS handshake",
        "ต้องซื้อ Reserved Capacity ก่อน"
      ],
      "answerIndex": 1,
      "explanation": "ACM public certificates ที่ provision และใช้กับ integrated services (ALB, CloudFront, API Gateway) นั้นฟรี ไม่มีค่าใช้จ่ายต่อ certificate คุณจ่ายเฉพาะ AWS resources ที่ run อยู่ ส่วน ACM Private CA จะมีค่าใช้จ่ายต่างหาก (รายเดือน + ต่อ cert)"
    },
    {
      "q": "นักพัฒนาต้องการให้ Lambda function อ่าน feature flag จาก AWS AppConfig อย่างมีประสิทธิภาพและลด latency/cost ควรใช้สิ่งใด?",
      "options": [
        "เรียก AppConfig API ทุกครั้งที่ invoke",
        "ใช้ AWS AppConfig Agent Lambda extension (layer) เพื่อ cache configuration",
        "เก็บ config ใน environment variable แบบ hardcode",
        "Query DynamoDB แทน"
      ],
      "answerIndex": 1,
      "explanation": "AWS AppConfig มี Lambda extension (layer) ที่ทำหน้าที่เป็น local agent คอย poll และ cache configuration ทำให้ Lambda อ่าน config จาก local cache แทนการเรียก API ทุกครั้ง ลดทั้ง latency และจำนวน API calls (cost) เป็น best practice"
    },
    {
      "q": "ข้อใดเปรียบเทียบ Amazon Macie กับ Amazon Inspector ได้ถูกต้อง?",
      "options": [
        "Macie ตรวจ vulnerability ของ EC2 ส่วน Inspector หา PII",
        "Macie ใช้ ML หา/ปกป้อง sensitive data (PII) ใน S3 ส่วน Inspector ตรวจ security vulnerabilities ของ workloads (EC2/ECR/Lambda)",
        "ทั้งคู่ทำหน้าที่เหมือนกันทุกอย่าง",
        "Macie เป็น threat detection จาก logs"
      ],
      "answerIndex": 1,
      "explanation": "Amazon Macie เน้น data security ใช้ ML ค้นหาและปกป้อง sensitive data เช่น PII ใน S3 ส่วน Amazon Inspector เน้น automated vulnerability management สำหรับ EC2, container images ใน ECR และ Lambda functions เป็นคนละ domain กัน (data vs workload vulnerability)"
    },
    {
      "q": "ทีมต้องการวิเคราะห์ CloudTrail logs และ VPC Flow Logs ที่เก็บใน S3 แบบ ad-hoc ด้วย SQL เป็นครั้งคราว โดยไม่อยากดูแล infrastructure ทางเลือกที่คุ้มค่าและเหมาะสมที่สุดคือ?",
      "options": [
        "ตั้ง Redshift cluster ขนาดใหญ่ไว้ตลอด",
        "ใช้ Amazon Athena query logs ใน S3 โดยตรง",
        "Load logs เข้า RDS",
        "ใช้ EC2 ติดตั้ง database เอง"
      ],
      "answerIndex": 1,
      "explanation": "สำหรับ ad-hoc query ที่เป็นครั้งคราวบน logs ใน S3 (CloudTrail, VPC Flow Logs, ALB logs) Athena เป็นทางเลือกที่คุ้มค่าที่สุดเพราะ serverless จ่ายตาม data ที่ scan ไม่ต้อง provision/ดูแล cluster ตลอดเวลาแบบ Redshift ซึ่งเหมาะกับ workload ที่ query บ่อยและต่อเนื่องมากกว่า"
    }
  ]
};

export default topic;
