import type { Topic } from "../types";

const topic: Topic = {
  "slug": "other-services",
  "no": "28",
  "title": "Other Services for the Exam",
  "subtitle": "บริการเสริมที่ออกสอบ DVA-C02: SES, OpenSearch, Athena, MSK, ACM, WAF, Macie, AppConfig, Q Developer, CloudShell",
  "category": "other",
  "icon": "Puzzle",
  "summary": "สรุปบริการเสริม (Other Services) ที่ออกสอบ AWS Certified Developer Associate (DVA-C02) ตามคอร์ส Stephane Maarek ครอบคลุม Amazon SES, OpenSearch Service, Athena, MSK, AWS Certificate Manager (ACM) และ Private CA, Amazon Macie, AWS AppConfig, AWS WAF, Amazon Q Developer และ AWS CloudShell พร้อมจุดที่ออกสอบบ่อย กับดักข้อสอบ และตารางเปรียบเทียบ เน้นจดจำว่า \"เมื่อไรเลือกใช้บริการใด\"",
  "readMin": 28,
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
            "**AWS AppConfig** = feature flags & config แยกจากโค้ด + gradual rollout",
            "**AWS WAF** = Layer-7 firewall กัน SQLi/XSS/rate-based บน CloudFront/ALB/API GW",
            "**Amazon Q Developer** (เดิม CodeWhisperer) = AI coding assistant ใน IDE/CLI/console",
            "**AWS CloudShell** = shell บน browser พร้อม AWS CLI ที่ authenticate แล้ว"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เมื่อเจอคำถาม จับ keyword ใน scenario: เห็น **\"email\"** นึกถึง SES, เห็น **\"full-text search / log analytics\"** นึกถึง OpenSearch, เห็น **\"query S3 with SQL / serverless\"** นึกถึง Athena, เห็น **\"Kafka\"** นึกถึง MSK, เห็น **\"TLS certificate\"** นึกถึง ACM, เห็น **\"PII / sensitive data in S3\"** นึกถึง Macie, เห็น **\"feature flag\"** นึกถึง AppConfig, เห็น **\"SQL injection / XSS / rate limit ต่อ IP\"** นึกถึง WAF, เห็น **\"AI code suggestions\"** นึกถึง Q Developer, เห็น **\"CLI บน browser\"** นึกถึง CloudShell",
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
        },
        {
          "type": "bulletList",
          "items": [
            "**SES รับอีเมลได้ด้วย**: ตั้ง **receipt rule** ให้ส่งเข้า **S3**, **SNS**, **Lambda** (แนะนำให้เขียนลง S3 ก่อน แล้วค่อยเรียก Lambda), เพิ่ม header หรือ bounce กลับ"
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
            "รับ log จาก **Amazon Data Firehose**, CloudWatch Logs ได้",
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
          "type": "heading",
          "text": "Federated Query"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **Athena Federated Query** เพื่อ query ข้อมูลที่ **ไม่ได้อยู่ใน S3** (เช่น RDS, DynamoDB, CloudWatch Logs, on-premises) ด้วย **SQL เดียว** ผ่าน **data source connector** ที่รันบน **Lambda** หรือเชื่อมผ่าน **AWS Glue connection**",
            "ผลลัพธ์เก็บลง **S3** ได้ และ connector ต้องมีสิทธิ์อ่าน data source นั้น"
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
        },
        {
          "type": "bulletList",
          "items": [
            "**TLS termination ที่ ALB**: ใส่ certificate ที่ ALB แล้ว EC2 หลัง ALB รับเป็น **HTTP ธรรมดา** ได้ (ลดภาระ EC2)"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Managed renewal**: ใบที่ ACM ออกให้และผูกกับ service (ELB, CloudFront ฯลฯ) ต่ออายุให้อัตโนมัติถ้าใช้ **DNS validation** (ถ้าเป็น email validation จะส่งอีเมลเตือนแทน) — ARN ของ certificate ไม่เปลี่ยนหลัง renew",
            "ใบที่ **import เอง ไม่ auto-renew** ต้อง renew/import ใหม่เอง (ACM ส่ง event ผ่าน **EventBridge** เตือนก่อนหมดอายุ)",
            "ACM เป็น **regional resource** — ถ้าใช้โดเมนเดียวกันหลาย region ต้องขอ cert แยกต่อ region",
            "Public cert ผูกกับ **ELB, CloudFront, API Gateway (custom domain), Elastic Beanstalk (ผ่าน ELB)** ได้ แต่ **ติดตั้งลง EC2 โดยตรงไม่ได้** (ยกเว้นผ่าน Nitro Enclaves) — ถ้าต้อง HTTPS บน EC2 ให้วาง ALB/CloudFront ไว้ข้างหน้า",
            "ACM Private CA ใช้ออก **private certificate** สำหรับ internal service/IoT/mTLS — **ไม่ฟรี** (คิดรายเดือนต่อ CA + ต่อ cert)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "อ้างอิงจากหัวข้อ Security & Encryption",
          "body": "ACM = certificate สำหรับ **encryption in flight (TLS)** ส่วน KMS = key สำหรับ at-rest ดูภาพรวมที่หัวข้อ **Security & Encryption**"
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
    },
    {
      "id": "aws-waf",
      "no": "09",
      "title": "AWS WAF (Web Application Firewall)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS WAF** เป็น **web application firewall ระดับ Layer 7 (HTTP/HTTPS)** ใช้ป้องกันเว็บแอป/API จากการโจมตีทั่วไป เช่น **SQL injection**, **cross-site scripting (XSS)**, bot และการยิง request ถี่ผิดปกติ ทำงานโดยตรวจ **เนื้อหาของ HTTP request** (IP, header, query string, body, URI) แล้วตัดสิน **Allow / Block / Count / CAPTCHA**"
        },
        {
          "type": "heading",
          "text": "WAF ติดตั้งกับอะไรได้บ้าง"
        },
        {
          "type": "bulletList",
          "items": [
            "**Amazon CloudFront** (global — สร้าง Web ACL ใน `us-east-1`)",
            "**Application Load Balancer (ALB)**",
            "**Amazon API Gateway REST API** (ไม่ใช่ HTTP API)",
            "**AWS AppSync** GraphQL API",
            "**Amazon Cognito User Pool**",
            "**AWS App Runner** service (และ AWS Verified Access, Amplify)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดัก: WAF ใช้กับ NLB ไม่ได้",
          "body": "**AWS WAF ติดตั้งกับ Network Load Balancer (NLB) ไม่ได้** เพราะ NLB ทำงานที่ Layer 4 (TCP/UDP) ไม่เห็น HTTP request ถ้าโจทย์ต้องการ WAF + fixed IP ให้ใช้ **Global Accelerator หน้า ALB** (ติด WAF ที่ ALB) หรือวาง CloudFront ไว้ข้างหน้า และถ้าโจทย์บอก EC2 ตรงๆ ต้องมี ALB/CloudFront คั่นก่อน"
        },
        {
          "type": "heading",
          "text": "Web ACL และ Rules"
        },
        {
          "type": "paragraph",
          "text": "กำหนดกฎผ่าน **Web ACL** (ในคอนโซลใหม่เรียก protection pack) ที่มีหลาย **rule** เรียงลำดับความสำคัญ 1 resource ผูกได้ 1 Web ACL แต่ 1 Web ACL ผูกได้หลาย resource ใน Region เดียวกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**IP set match** — allow/block ตามช่วง IP (เช่น block IP ที่น่าสงสัย)",
            "**Geo match** — allow/block ตามประเทศ (geo-blocking)",
            "**Rate-based rule** — นับ request ต่อ IP (หรือ key อื่น) ในช่วงเวลา ถ้าเกิน threshold จะ block ชั่วคราว ช่วยกัน HTTP flood / brute force",
            "**SQL injection match / XSS match** — ตรวจ pattern การโจมตีใน body, query string, header",
            "**Size constraint** — จำกัดขนาดส่วนของ request (เช่น body ใหญ่ผิดปกติ)",
            "**String / regex match** — ตรวจ header, URI, User-Agent ตาม pattern",
            "**AWS Managed Rules** — rule group สำเร็จรูปที่ AWS ดูแล/อัปเดตให้ (เช่น Core rule set, Known bad inputs, SQL database, IP reputation, Bot Control) และมี managed rules จาก AWS Marketplace"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "มิติ",
            "Security Group / NACL",
            "AWS WAF",
            "AWS Shield"
          ],
          "rows": [
            [
              "Layer",
              "L3/L4 (IP, port, protocol)",
              "**L7** (HTTP request content)",
              "L3/L4 (+L7 ใน Advanced)"
            ],
            [
              "ป้องกันอะไร",
              "จำกัดการเข้าถึงตาม IP/port; SG = stateful (ระดับ ENI), NACL = stateless (ระดับ subnet)",
              "SQLi, XSS, bad bots, rate limiting, geo/IP blocking",
              "**DDoS** (SYN/UDP flood, reflection)"
            ],
            [
              "ติดกับ",
              "EC2/ENI (SG), Subnet (NACL)",
              "CloudFront, ALB, API GW REST, AppSync, Cognito, App Runner",
              "Standard: ทุก account ฟรีอัตโนมัติ; Advanced: CloudFront, Route 53, ELB, Global Accelerator, EIP"
            ],
            [
              "ค่าใช้จ่าย",
              "ฟรี",
              "ตามจำนวน Web ACL + rule + request",
              "Standard ฟรี; Advanced มีค่ารายเดือน + DDoS Response Team (DRT)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Exam pattern",
          "body": "เห็น **\"SQL injection / XSS / block ตามประเทศ / rate limit ต่อ IP\"** = **AWS WAF**. เห็น **\"DDoS\"** = **AWS Shield** (Advanced ถ้าต้องการ DRT/cost protection). เห็น **\"เปิด/ปิด port หรือ IP ระดับ instance/subnet\"** = Security Group / NACL. ถ้าต้องการ **rate limit ต่อ client ของ API** ใน API Gateway อาจใช้ **usage plan throttling** ได้ แต่ถ้าต้องการ block ตาม IP อัตโนมัติ = WAF rate-based rule"
        }
      ]
    },
    {
      "id": "amazon-q-developer",
      "no": "10",
      "title": "Amazon Q Developer (เดิม Amazon CodeWhisperer)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Q Developer** คือ **generative AI coding assistant** ของ AWS (สร้างบน Amazon Bedrock) ช่วยเขียน ทำความเข้าใจ และดูแลโค้ด/แอปบน AWS เมื่อ **เมษายน 2024** AWS ได้รวม **Amazon CodeWhisperer** เข้ามาเป็นส่วนหนึ่งของ Amazon Q Developer — ข้อสอบหรือแบบฝึกหัดเก่าอาจยังใช้ชื่อ **CodeWhisperer** ให้ถือว่าเป็นตัวเดียวกัน"
        },
        {
          "type": "heading",
          "text": "ใช้ได้ที่ไหน"
        },
        {
          "type": "bulletList",
          "items": [
            "**IDE**: VS Code, JetBrains IDEs (IntelliJ, PyCharm ฯลฯ), Visual Studio (ผ่าน AWS Toolkit), Eclipse (preview)",
            "**Command line (CLI)**: autocompletion และ chat ใน terminal",
            "**AWS Management Console**: chat ถามเรื่อง AWS/resource ของเรา และช่วย **วิเคราะห์ error ที่เจอในคอนโซล** (เช่น ปัญหา permission, Lambda/EC2 error)",
            "แอปแชท เช่น Slack / Microsoft Teams (Amazon Q Developer in chat applications)"
          ]
        },
        {
          "type": "heading",
          "text": "ความสามารถหลัก"
        },
        {
          "type": "bulletList",
          "items": [
            "**Inline code suggestions** — เสนอโค้ดแบบ real-time จาก comment หรือโค้ดที่กำลังพิมพ์ (ความสามารถเดิมของ CodeWhisperer)",
            "**Chat** — ถาม-ตอบเรื่องโค้ด, อธิบายโค้ด, best practices ของ AWS, debug",
            "**Agentic coding / generate code** — สร้างฟีเจอร์ใหม่หลายไฟล์จากคำอธิบาย",
            "**Code transformation** — อัปเกรดภาษา/framework อัตโนมัติ เช่น **Java 8/11 → Java 17/21** (และ port .NET Framework → .NET แบบ cross-platform)",
            "**Security scanning** — สแกนหาช่องโหว่ (เช่น hardcoded credentials, injection, ปัญหาตาม OWASP) พร้อมแนะนำวิธีแก้",
            "**Generate unit tests และ documentation** (เช่น README, comment อธิบายโค้ด)",
            "**Reference tracking** — ถ้าคำแนะนำคล้ายกับ open-source code ที่ใช้ฝึกโมเดล จะแสดง **repository URL และ license** ให้ตรวจสอบ หรือตั้งค่าให้ **ไม่เสนอโค้ดที่มี reference** ได้"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "มิติ",
            "Free Tier",
            "Pro Tier"
          ],
          "rows": [
            [
              "Sign-in",
              "**AWS Builder ID** (ไม่ต้องมี AWS account)",
              "**IAM Identity Center** (บริหารจัดการระดับองค์กร)"
            ],
            [
              "ค่าใช้จ่าย",
              "ฟรี (มีโควตารายเดือน)",
              "ต่อ user ต่อเดือน (~$19)"
            ],
            [
              "Limits",
              "จำกัดจำนวน agentic/chat request และ LOC สำหรับ code transformation ต่อเดือน",
              "limit สูงกว่า, transformation LOC มากกว่า (pooled ระดับ account)"
            ],
            [
              "Admin / Policy",
              "ไม่มี admin dashboard",
              "มี admin dashboard, user/policy management"
            ],
            [
              "Data & IP",
              "data collection เปิดเป็น default (opt-out ได้)",
              "opt-out อัตโนมัติ + **IP indemnity**"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Exam pattern",
          "body": "เห็น **\"AI coding companion / code suggestions ใน IDE\"** = **Amazon Q Developer** (หรือ CodeWhisperer ในข้อเก่า). เห็น **\"แสดง license ของโค้ดที่คล้าย open source\"** = **reference tracking**. เห็น **\"อัปเกรด Java version อัตโนมัติ\"** = **code transformation**. อย่าสับสนกับ **CodeGuru Reviewer** (ML code review ของ repo/pull request) และ **Amazon Q Business** (AI assistant ตอบคำถามจากข้อมูลองค์กร ไม่ใช่ coding assistant)"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "AWS ประกาศว่าจะยุติการ support **Amazon Q Developer IDE plugins** ในวันที่ **30 เมษายน 2027** และแนะนำให้ย้ายไปใช้ **Kiro** (AI IDE/agent ของ AWS) แต่ในขอบเขต DVA-C02 ปัจจุบันยังระบุ Amazon Q Developer อยู่"
        }
      ]
    },
    {
      "id": "aws-cloudshell",
      "no": "11",
      "title": "AWS CloudShell",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS CloudShell** คือ **browser-based shell** ที่เปิดได้จาก AWS Management Console โดยตรง (ไอคอน terminal บนแถบด้านบน) **pre-authenticated** ด้วย credentials ของ user/role ที่ login console อยู่ — จึงรัน AWS CLI ได้ทันทีโดย **ไม่ต้อง configure access key** และสิทธิ์ที่ได้ = สิทธิ์ IAM ของ principal นั้น"
        },
        {
          "type": "bulletList",
          "items": [
            "**Preinstalled tools**: AWS CLI v2, AWS SAM CLI, Python, Node.js, git, npm/pip, PowerShell, bash/zsh และ SDK ยอดนิยม",
            "**Persistent storage 1 GB ต่อ Region** ใน home directory (`$HOME`) เก็บข้ามเซสชันได้ (ข้อมูลถูกลบถ้าไม่ได้ใช้ CloudShell ใน Region นั้นนาน **120 วัน**) ส่วนไฟล์นอก `$HOME` หายเมื่อจบเซสชัน",
            "**ไม่มีค่าใช้จ่าย** สำหรับ CloudShell เอง (จ่ายเฉพาะ AWS resources ที่สั่งสร้าง/ใช้)",
            "**Upload / Download files** ผ่านเมนู Actions ได้ (หรือ copy ผ่าน S3 สำหรับไฟล์ใหญ่)",
            "**VPC environments**: สร้าง CloudShell ภายใน VPC (เลือก subnet + security group) เพื่อเข้าถึง resource ใน private subnet ได้ — แต่ **ไม่มี persistent storage**",
            "Session จบเมื่อ **ไม่มีการใช้งานราว 20–30 นาที** และเซสชันยาวสุดราว 12 ชั่วโมง; รันได้สูงสุด 10 shells พร้อมกันต่อ Region; ออก internet ขาออกได้ แต่ **ไม่มี inbound port / public IP**"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Exam pattern",
          "body": "เห็น **\"รัน AWS CLI จาก browser ได้ทันทีโดยไม่ต้องติดตั้ง/ตั้งค่า credentials บนเครื่อง\"** = **AWS CloudShell**. ถ้าคำสั่ง CLI ใน CloudShell ได้ **AccessDenied** ให้แก้ที่ **IAM permission ของ user/role ที่ login console** (ไม่ใช่รัน `aws configure` ใส่ access key). ถ้าต้องการ shell เข้า EC2 แบบไม่เปิด port 22 = **Systems Manager Session Manager** ไม่ใช่ CloudShell"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทต้องการการส่งอีเมล transactional (เช่น order confirmation, password reset) จากแอปพลิเคชันด้วยปริมาณสูง และต้องการ deliverability ที่ดี ควรใช้บริการใด?",
      "options": [
        "Amazon SES (Simple Email Service)",
        "Amazon SNS",
        "Amazon MQ",
        "Amazon SQS"
      ],
      "answerIndex": 0,
      "explanation": "Amazon SES คือบริการที่ออกแบบมาสำหรับส่งอีเมลโดยเฉพาะ ทั้ง transactional และ marketing emails รองรับทั้ง SMTP interface และ AWS SDK/API SNS เหมาะกับ pub/sub notifications ไม่ใช่ email engine เต็มรูปแบบที่มี deliverability reporting และ reputation management แบบ SES"
    },
    {
      "q": "ทีม Data ต้องการ query ไฟล์ log ที่เก็บอยู่ใน S3 ด้วย SQL โดยไม่ต้องตั้ง server หรือ load ข้อมูลเข้า database ก่อน ควรใช้บริการใด?",
      "options": [
        "Amazon RDS",
        "Amazon Athena",
        "Amazon Redshift",
        "Amazon DynamoDB"
      ],
      "answerIndex": 1,
      "explanation": "Amazon Athena เป็นบริการ serverless ที่ query ข้อมูลใน S3 โดยตรงด้วย standard SQL (ใช้ Presto engine) ไม่ต้อง provision server และจ่ายตามปริมาณข้อมูลที่ scan ($5 ต่อ TB) Redshift ต้อง provision cluster และต้อง load ข้อมูลเข้าก่อน"
    },
    {
      "q": "เพื่อลดค่าใช้จ่ายของ Amazon Athena ในการ query ข้อมูลขนาดใหญ่ ควรทำสิ่งใด?",
      "options": [
        "เก็บข้อมูลเป็น CSV ที่ไม่บีบอัด",
        "เพิ่มขนาด instance ของ Athena",
        "เปิด Multi-AZ ให้ Athena",
        "แปลงข้อมูลเป็น columnar format เช่น Parquet/ORC และทำ partitioning"
      ],
      "answerIndex": 3,
      "explanation": "Athena คิดเงินตามปริมาณข้อมูลที่ scan การใช้ columnar formats อย่าง Apache Parquet หรือ ORC และการทำ partitioning ลดปริมาณข้อมูลที่ scan จึงลดราคา Athena ไม่มี instance ให้ปรับขนาด (serverless)"
    },
    {
      "q": "แอปพลิเคชันต้องการ search & analytics engine สำหรับ full-text search และวิเคราะห์ log แบบ near real-time พร้อม dashboard ควรเลือกบริการใด?",
      "options": [
        "Amazon Athena",
        "Amazon OpenSearch Service",
        "Amazon QuickSight",
        "Amazon Neptune"
      ],
      "answerIndex": 1,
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
        "Kinesis มี record limit ที่ 1 MB ส่วน MSK สามารถปรับ config ให้รองรับ message ใหญ่กว่า 1 MB ได้ (default 1 MB)",
        "MSK และ Kinesis รองรับ message ขนาดเท่ากันที่ 1 MB",
        "MSK จำกัดที่ 256 KB เท่านั้น",
        "Kinesis รองรับได้ถึง 10 MB โดย default"
      ],
      "answerIndex": 0,
      "explanation": "Kinesis Data Streams มี data record limit ที่ 1 MB ต่อ record (hard limit) ส่วน MSK มี default message size 1 MB แต่สามารถ configure ให้รองรับ message ที่ใหญ่กว่า 1 MB ได้"
    },
    {
      "q": "ต้องการ provision และ auto-renew TLS/SSL certificate ฟรีเพื่อใช้กับ Application Load Balancer ควรใช้บริการใด?",
      "options": [
        "AWS Certificate Manager (ACM)",
        "AWS KMS",
        "AWS Secrets Manager",
        "AWS IAM"
      ],
      "answerIndex": 0,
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
        "Amazon GuardDuty",
        "Amazon Inspector",
        "AWS Config",
        "Amazon Macie"
      ],
      "answerIndex": 3,
      "explanation": "Amazon Macie เป็น fully managed data security service ที่ใช้ machine learning และ pattern matching เพื่อค้นหา จัดประเภท และปกป้อง sensitive data เช่น PII ใน S3 GuardDuty เป็น threat detection, Inspector ตรวจ vulnerability, Config ตรวจ compliance ของ configuration"
    },
    {
      "q": "ทีม developer ต้องการจัดการ feature flags และ configuration แยกออกจากโค้ด เพื่อเปิด/ปิด feature และ rollout แบบค่อยเป็นค่อยไป พร้อม validation ก่อน deploy ควรใช้บริการใด?",
      "options": [
        "AWS Systems Manager Parameter Store เพียงอย่างเดียว",
        "Amazon Cognito",
        "AWS AppConfig",
        "AWS CodeDeploy"
      ],
      "answerIndex": 2,
      "explanation": "AWS AppConfig ออกแบบมาสำหรับจัดการ feature flags และ application configuration แยกจากโค้ด รองรับ validation (JSON Schema หรือ Lambda) ก่อน rollout และทำ gradual deployment พร้อม automatic rollback เมื่อ CloudWatch alarm trigger"
    },
    {
      "q": "AWS AppConfig มี mechanism ใดเพื่อยกเลิก (rollback) การ deploy configuration อัตโนมัติเมื่อเกิดปัญหา?",
      "options": [
        "Integration กับ Amazon CloudWatch Alarms เพื่อ trigger automatic rollback",
        "ใช้ S3 versioning",
        "ใช้ DynamoDB stream",
        "ต้อง rollback ด้วยมือเสมอ"
      ],
      "answerIndex": 0,
      "explanation": "AWS AppConfig สามารถ integrate กับ Amazon CloudWatch Alarms ได้ ถ้าระหว่างหรือหลัง deployment alarm ถูก trigger AppConfig จะทำ automatic rollback กลับไปยัง configuration เดิม ช่วยลดความเสี่ยงในการ deploy config ที่มีปัญหา"
    },
    {
      "q": "ข้อใดอธิบาย Amazon Athena ร่วมกับ Amazon QuickSight ได้ถูกต้องที่สุด?",
      "options": [
        "QuickSight ใช้ query S3 แทน Athena ได้โดยตรง",
        "QuickSight เป็น engine ของ Athena",
        "ทั้งสองเป็นบริการเดียวกันแค่ชื่อต่างกัน",
        "Athena ใช้ query ข้อมูลใน S3 ด้วย SQL แล้วใช้ QuickSight สร้าง dashboards/visualizations จากผลลัพธ์"
      ],
      "answerIndex": 3,
      "explanation": "Athena เป็น serverless SQL query engine สำหรับ S3 ส่วน QuickSight เป็น BI service สำหรับสร้าง dashboards และ visualizations รูปแบบที่นิยมคือใช้ Athena query ข้อมูลแล้วต่อกับ QuickSight เพื่อทำ visualization"
    },
    {
      "q": "บริษัทต้องการออก private certificates สำหรับใช้ภายในองค์กร (internal services) ที่ไม่ต้องการ trust จาก public internet ควรใช้สิ่งใด?",
      "options": [
        "ACM Public Certificate",
        "AWS KMS",
        "ACM Private CA (AWS Private Certificate Authority)",
        "Amazon Macie"
      ],
      "answerIndex": 2,
      "explanation": "AWS Private CA (ACM Private Certificate Authority) ใช้สร้าง private certificate authority hierarchy เพื่อออก private certificates สำหรับ internal resources เช่น internal services, IoT devices ที่ไม่จำเป็นต้อง publicly trusted ส่วน ACM public certs ใช้สำหรับ public-facing endpoints"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับ Amazon SES sandbox?",
      "options": [
        "SES ไม่มี sandbox",
        "Sandbox อนุญาตส่งได้ไม่จำกัดทันที",
        "บัญชี SES ใหม่อยู่ใน sandbox ส่งได้เฉพาะ verified email/domain เท่านั้น ต้องขอออกจาก sandbox เพื่อส่งให้ผู้รับใดก็ได้",
        "ต้องใช้ SNS ก่อนถึงจะออกจาก sandbox ได้"
      ],
      "answerIndex": 2,
      "explanation": "บัญชี Amazon SES ใหม่จะเริ่มใน sandbox mode ซึ่งส่งอีเมลได้เฉพาะ verified identities (email/domain) เท่านั้น และมี sending limit ต่ำ ต้องเปิด request เพื่อย้ายออกจาก sandbox (production access) จึงจะส่งให้ผู้รับใดก็ได้และมี quota สูงขึ้น"
    },
    {
      "q": "Amazon OpenSearch Service มักถูกใช้คู่กับบริการใดในรูปแบบ pattern การ index ข้อมูลจาก DynamoDB เพื่อให้ search ได้?",
      "options": [
        "Athena query DynamoDB โดยตรง",
        "Macie scan DynamoDB",
        "QuickSight เขียนตรงเข้า OpenSearch",
        "DynamoDB Streams + Lambda เพื่อ index ข้อมูลเข้า OpenSearch"
      ],
      "answerIndex": 3,
      "explanation": "Pattern ที่นิยมคือ DynamoDB จัดเก็บข้อมูลหลัก แต่ DynamoDB query ด้วย partition key เท่านั้น ถ้าต้องการ search แบบ full-text/partial ให้ใช้ DynamoDB Streams trigger Lambda เพื่อ index ข้อมูลเข้า OpenSearch แล้ว search ที่ OpenSearch เป็น architecture pattern ที่ออกสอบ"
    },
    {
      "q": "แอปพลิเคชันต้องส่ง SMS และ push notification แบบ pub/sub ไปยัง subscribers จำนวนมาก ไม่ใช่อีเมล marketing ที่มี template ซับซ้อน ควรเลือกบริการใด?",
      "options": [
        "Amazon SES",
        "Amazon Athena",
        "Amazon SNS",
        "Amazon MSK"
      ],
      "answerIndex": 2,
      "explanation": "Amazon SNS เหมาะกับ pub/sub messaging รวมถึง SMS และ mobile push notifications ส่งไปยัง subscribers จำนวนมากแบบ fan-out ส่วน SES เน้นอีเมลโดยเฉพาะ (transactional/marketing email) นี่เป็นการแยกแยะ use case ระหว่าง SES กับ SNS ที่ออกสอบ"
    },
    {
      "q": "ข้อใดคือลักษณะการคิดราคาที่ถูกต้องของ AWS Certificate Manager สำหรับ public certificates?",
      "options": [
        "คิดเงินรายเดือนต่อ certificate",
        "คิดตามจำนวน TLS handshake",
        "ต้องซื้อ Reserved Capacity ก่อน",
        "Public certificates ที่ provision ผ่าน ACM ใช้ฟรี (จ่ายเฉพาะ AWS resources ที่ใช้ cert)"
      ],
      "answerIndex": 3,
      "explanation": "ACM public certificates ที่ provision และใช้กับ integrated services (ALB, CloudFront, API Gateway) นั้นฟรี ไม่มีค่าใช้จ่ายต่อ certificate คุณจ่ายเฉพาะ AWS resources ที่ run อยู่ ส่วน ACM Private CA จะมีค่าใช้จ่ายต่างหาก (รายเดือน + ต่อ cert)"
    },
    {
      "q": "นักพัฒนาต้องการให้ Lambda function อ่าน feature flag จาก AWS AppConfig อย่างมีประสิทธิภาพและลด latency/cost ควรใช้สิ่งใด?",
      "options": [
        "เรียก AppConfig API ทุกครั้งที่ invoke",
        "เก็บ config ใน environment variable แบบ hardcode",
        "ใช้ AWS AppConfig Agent Lambda extension (layer) เพื่อ cache configuration",
        "Query DynamoDB แทน"
      ],
      "answerIndex": 2,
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
        "ใช้ Amazon Athena query logs ใน S3 โดยตรง",
        "ตั้ง Redshift cluster ขนาดใหญ่ไว้ตลอด",
        "Load logs เข้า RDS",
        "ใช้ EC2 ติดตั้ง database เอง"
      ],
      "answerIndex": 0,
      "explanation": "สำหรับ ad-hoc query ที่เป็นครั้งคราวบน logs ใน S3 (CloudTrail, VPC Flow Logs, ALB logs) Athena เป็นทางเลือกที่คุ้มค่าที่สุดเพราะ serverless จ่ายตาม data ที่ scan ไม่ต้อง provision/ดูแล cluster ตลอดเวลาแบบ Redshift ซึ่งเหมาะกับ workload ที่ query บ่อยและต่อเนื่องมากกว่า"
    },
    {
      "q": "ต้องการ query ตาราง DynamoDB และไฟล์ใน S3 ด้วย SQL คำสั่งเดียว โดยไม่ต้อง export ข้อมูลก่อน ควรใช้อะไร?",
      "options": [
        "Athena query S3 อย่างเดียว",
        "Athena Federated Query ผ่าน DynamoDB connector",
        "Glue ETL export ทุกคืน",
        "RDS Proxy"
      ],
      "answerIndex": 1,
      "explanation": "**Athena Federated Query** ใช้ data source connector query ข้อมูลนอก S3 ได้ในที่เดิมด้วย SQL ส่วนการ query S3 อย่างเดียวไม่รวม DynamoDB และการ export ทุกคืนไม่ใช่ 'ไม่ต้อง export ก่อน'"
    },
    {
      "q": "ต้องการประมวลผลอีเมลขาเข้าอัตโนมัติ เก็บไฟล์แนบลง S3 แล้วเรียก Lambda ต่อ ควรใช้อะไร?",
      "options": [
        "SES configuration set",
        "SNS mobile push",
        "SES receipt rule (S3 action แล้ว Lambda action)",
        "CloudWatch Logs subscription"
      ],
      "answerIndex": 2,
      "explanation": "**SES receipt rule** รับอีเมลและส่งต่อไป S3/SNS/Lambda ได้ ส่ง configuration set ใช้ติดตามการ **ส่ง** อีเมล"
    },
    {
      "q": "ทีมนักพัฒนาต้องการ AI coding assistant ที่เสนอโค้ดแบบ inline ใน VS Code และ JetBrains และต้องการให้แสดง repository URL พร้อม license เมื่อโค้ดที่แนะนำคล้ายกับ open-source code เพื่อให้ทีม legal ตรวจสอบได้ ควรใช้บริการและฟีเจอร์ใด?",
      "options": [
        "Amazon CodeGuru Reviewer พร้อม security detector",
        "Amazon Q Developer พร้อม reference tracking",
        "Amazon Q Business พร้อม data source connector",
        "AWS CodeArtifact พร้อม upstream repository"
      ],
      "answerIndex": 1,
      "explanation": "Amazon Q Developer (เดิม CodeWhisperer) ให้ inline code suggestions ใน IDE และมี reference tracking ที่แสดง repository URL และ license เมื่อคำแนะนำคล้ายโค้ด open source (หรือตั้งให้ไม่เสนอโค้ดที่มี reference ได้). CodeGuru Reviewer ทำ code review ของ repo/pull request ไม่ได้เสนอโค้ดขณะพิมพ์, Amazon Q Business เป็น assistant สำหรับข้อมูลองค์กรไม่ใช่ coding assistant, CodeArtifact เก็บ package dependencies"
    },
    {
      "q": "บริษัทมีแอป Java 8 จำนวนมากและต้องการอัปเกรดเป็น Java 17 ให้เร็วที่สุดโดยให้ AI วิเคราะห์โค้ด แก้ dependency และเสนอ diff ให้ review ข้อสอบเก่าบางข้อยังเรียกบริการนี้ว่า CodeWhisperer ควรเลือกข้อใด?",
      "options": [
        "ใช้ CodeGuru Profiler หา bottleneck แล้วแก้เอง",
        "ใช้ AWS CodeBuild เปลี่ยน runtime image เป็น Java 17",
        "ใช้ code transformation ของ Amazon Q Developer",
        "ใช้ Elastic Beanstalk platform update"
      ],
      "answerIndex": 2,
      "explanation": "Amazon Q Developer มีความสามารถ code transformation ที่อัปเกรดแอป Java (เช่น 8/11 → 17/21) อัตโนมัติ วิเคราะห์โค้ดและ dependency แล้วเสนอการเปลี่ยนแปลงให้ review. CodeWhisperer ถูกรวมเข้าเป็น Q Developer ตั้งแต่ปี 2024. CodeGuru Profiler ดู performance ตอน runtime, การเปลี่ยน image ของ CodeBuild หรือ platform ของ Beanstalk ไม่ได้แก้ source code ให้ compatible"
    },
    {
      "q": "นักพัฒนาใช้ Amazon Q Developer ด้วย AWS Builder ID ฟรี แต่องค์กรต้องการจัดการ user และ policy จากศูนย์กลาง, opt-out data collection อัตโนมัติ และต้องการ IP indemnity ควรทำอย่างไร?",
      "options": [
        "subscribe Amazon Q Developer Pro ผ่าน IAM Identity Center",
        "สร้าง IAM user ให้ทุกคนแล้วใช้ Free tier ต่อ",
        "ซื้อ AWS Business Support plan",
        "ย้ายไปใช้ CodeGuru Reviewer"
      ],
      "answerIndex": 0,
      "explanation": "Amazon Q Developer Pro (คิดต่อ user ต่อเดือน) ต้อง sign-in ผ่าน IAM Identity Center มี admin dashboard สำหรับจัดการ user/policy, opt-out data collection อัตโนมัติ, limit สูงกว่า และ IP indemnity. Free tier ใช้ Builder ID และไม่มี admin dashboard. Support plan และ CodeGuru ไม่ได้ให้ฟีเจอร์เหล่านี้"
    },
    {
      "q": "นักพัฒนาใช้เครื่องที่บริษัทล็อกไว้ ติดตั้งโปรแกรมไม่ได้ แต่ต้องรัน AWS CLI และ SAM CLI เพื่อทดสอบ resource ใน account โดยไม่ต้องสร้าง access key วิธีใดเหมาะสมที่สุด?",
      "options": [
        "สร้าง EC2 instance แล้ว SSH เข้าไปติดตั้ง CLI",
        "เปิด AWS CloudShell จาก console ซึ่ง authenticate ด้วย credentials ของ console user และมี CLI ติดตั้งไว้แล้ว",
        "สร้าง IAM access key แล้วฝากไว้ใน Parameter Store",
        "ใช้ AWS Cloud9 environment ใหม่"
      ],
      "answerIndex": 1,
      "explanation": "AWS CloudShell เป็น shell บน browser ที่ pre-authenticated ด้วย credentials ของ user/role ที่ login console มี AWS CLI, SAM CLI, Python, Node.js ติดตั้งไว้แล้ว ใช้ได้ฟรี ไม่ต้องสร้าง access key. EC2 ต้องดูแล instance และจัดการ credentials เอง, การสร้าง access key ขัดกับโจทย์และไม่ปลอดภัย, Cloud9 เป็น IDE ที่ต้องมี EC2 environment อยู่เบื้องหลังและต้องสร้าง/ดูแล environment ก่อน จึงไม่ใช่ทางที่ง่ายและเร็วที่สุด"
    },
    {
      "q": "นักพัฒนาเก็บ script ไว้ใน home directory ของ AWS CloudShell ใน Region us-east-1 แล้วเปิด CloudShell ใน eu-west-1 แต่ไม่เห็นไฟล์ และต่อมาลองสร้าง CloudShell VPC environment ก็พบว่าไฟล์หายหลังจบเซสชัน ข้อใดอธิบายได้ถูกต้อง?",
      "options": [
        "Persistent storage 1 GB แยกต่อ Region (ไม่แชร์ข้าม Region) และ VPC environment ไม่มี persistent storage",
        "CloudShell ไม่มี persistent storage เลยในทุกกรณี",
        "ไฟล์ถูกเก็บใน S3 bucket ของ account และต้อง sync เอง",
        "ต้องจ่ายเงินเพิ่มเพื่อเปิด persistent storage"
      ],
      "answerIndex": 0,
      "explanation": "CloudShell ให้ persistent storage ฟรี 1 GB ต่อ Region ใน $HOME ซึ่งแยกกันในแต่ละ Region จึงไม่เห็นไฟล์ข้าม Region. ส่วน CloudShell VPC environment ไม่มี persistent storage ($HOME ถูกลบเมื่อ timeout/ลบ environment). ไม่ต้องจ่ายเพิ่ม และไม่ได้เก็บใน S3 bucket ของเรา (ถ้าต้องการแชร์ข้าม Region ให้ copy ผ่าน S3 เอง)"
    },
    {
      "q": "ผู้ใช้รัน `aws s3 ls` ใน AWS CloudShell แล้วได้ AccessDenied ควรแก้ไขอย่างไร?",
      "options": [
        "รัน aws configure ใส่ access key ของ root account",
        "เพิ่ม IAM permission ที่จำเป็นให้กับ IAM user/role ที่ใช้ login console",
        "เปิด inbound port 443 ให้ CloudShell ใน security group",
        "เปลี่ยน Region ของ CloudShell เป็น us-east-1"
      ],
      "answerIndex": 1,
      "explanation": "CloudShell ใช้ credentials ของ principal ที่ login console อยู่ สิทธิ์จึงเท่ากับ IAM permission ของ user/role นั้น ต้องแก้ที่ IAM policy. การใช้ access key ของ root ผิด best practice อย่างร้ายแรง, CloudShell ไม่มี inbound port และไม่เกี่ยวกับ AccessDenied, การเปลี่ยน Region ไม่ได้เพิ่มสิทธิ์"
    },
    {
      "q": "API บน API Gateway REST API และเว็บที่อยู่หลัง ALB ถูกโจมตีด้วย SQL injection และมีบาง IP ยิง request หลายพันครั้งต่อนาที ทีมต้องการ block ทั้งสองแบบที่ Layer 7 โดยใช้ managed rules ให้ได้มากที่สุด ควรใช้วิธีใด?",
      "options": [
        "ปรับ Security Group ของ ALB ให้ block port 80",
        "subscribe AWS Shield Advanced อย่างเดียว",
        "ใช้ Network ACL ปฏิเสธ IP ทีละรายการ",
        "สร้าง AWS WAF Web ACL ที่มี AWS Managed Rules (SQL database rule set) และ rate-based rule แล้ว associate กับ REST API stage และ ALB"
      ],
      "answerIndex": 3,
      "explanation": "AWS WAF ตรวจ HTTP request ที่ Layer 7 ใช้ AWS Managed Rules ป้องกัน SQL injection และ rate-based rule block IP ที่ยิง request เกิน threshold อัตโนมัติ และ associate ได้ทั้ง API Gateway REST API และ ALB. Security Group/NACL ทำงานที่ L3/L4 ไม่เห็น payload และ NACL ไล่ block ทีละ IP ไม่ scale, Shield Advanced เน้น DDoS ไม่ได้ทดแทน SQLi rule ของ WAF"
    },
    {
      "q": "แอปทำงานบน EC2 หลัง Network Load Balancer (NLB) เพื่อต้องการ static IP ทีม security ต้องการเพิ่ม AWS WAF ข้อใดถูกต้อง?",
      "options": [
        "WAF ไม่รองรับ NLB ต้องเปลี่ยนเป็น ALB (ติด WAF ที่ ALB) และถ้าต้องการ static IP ให้ใช้ Global Accelerator หน้า ALB",
        "Associate Web ACL กับ NLB ได้โดยตรง",
        "ติด WAF ที่ Security Group ของ EC2",
        "เปิด AWS Shield Standard แล้ว WAF จะทำงานกับ NLB เอง"
      ],
      "answerIndex": 0,
      "explanation": "AWS WAF รองรับ CloudFront, ALB, API Gateway REST API, AppSync, Cognito User Pool, App Runner ฯลฯ แต่ไม่รองรับ NLB เพราะ NLB ทำงานที่ Layer 4. วิธีที่ถูกคือใช้ ALB + WAF และใช้ Global Accelerator เพื่อให้ได้ static IP. WAF ไม่ได้ติดกับ Security Group และ Shield Standard ไม่ได้ทำให้ WAF ใช้กับ NLB ได้"
    },
    {
      "q": "บริษัทต้องการจำกัดให้เฉพาะผู้ใช้จากบางประเทศเข้าถึงเว็บบน CloudFront ได้ และต้องการปกป้องจาก DDoS ขนาดใหญ่พร้อมความช่วยเหลือจากทีม DDoS Response ของ AWS ข้อใดจับคู่บริการได้ถูกต้อง?",
      "options": [
        "Geo restriction ด้วย Security Group และ DDoS ด้วย WAF",
        "Geo match rule ด้วย AWS WAF (หรือ CloudFront geo restriction) และ DDoS ด้วย AWS Shield Advanced",
        "Geo match ด้วย NACL และ DDoS ด้วย Macie",
        "Geo match ด้วย Shield Standard และ DDoS ด้วย GuardDuty"
      ],
      "answerIndex": 1,
      "explanation": "AWS WAF มี geo match rule เพื่อ allow/block ตามประเทศ (CloudFront ก็มี geo restriction ในตัว) ส่วนการป้องกัน DDoS ขนาดใหญ่พร้อม DDoS Response Team (DRT) และ cost protection คือ AWS Shield Advanced. Security Group/NACL ไม่รู้จักประเทศและใช้กับ CloudFront ไม่ได้, Macie/GuardDuty เป็นบริการตรวจจับข้อมูล/ภัยคุกคาม ไม่ได้ block DDoS"
    }
  ]
};

export default topic;
