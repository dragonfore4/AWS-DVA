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
          "body": "ข้อสอบชอบถามว่า message ขนาดใหญ่ควรใช้อะไร: **Kinesis Data Streams รองรับ record ได้สูงสุด 10 MiB** (**เดิม 1 MB** — ข้อสอบเก่ายังอาจใช้ค่านี้) และขยายเกินนั้นไม่ได้ ส่วน **MSK default 1 MB แต่ปรับ config ให้ใหญ่กว่านั้นได้** ดังนั้นถ้าต้องส่ง message ใหญ่กว่าเพดานของ Kinesis MSK เป็นคำตอบ",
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
        "Kinesis มี record limit สูงสุด 10 MiB (เดิม 1 MB) ส่วน MSK default 1 MB แต่ปรับ config ให้รองรับ message ใหญ่กว่านั้นได้",
        "MSK และ Kinesis รองรับ message ขนาดเท่ากันที่ 1 MB",
        "MSK จำกัดที่ 256 KB เท่านั้น",
        "Kinesis จำกัดที่ 256 KB ต่อ record เท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "Kinesis Data Streams รองรับ data record ได้สูงสุด **10 MiB** (เดิม 1 MB — ข้อสอบเก่ายังอาจใช้ค่านี้) และขยายเกินนั้นไม่ได้ ส่วน MSK มี default message size 1 MB แต่ configure ให้ใหญ่กว่านั้นได้ ทั้งคู่ไม่ได้จำกัดที่ 256 KB"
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
  ],
  "midQuestions": [
    {
      "q": "ร้านค้าออนไลน์ต้องส่งอีเมลยืนยันคำสั่งซื้อและ password reset ให้ลูกค้าจากแอปบน Lambda ทีมต้องการบริการที่มี template, DKIM และ deliverability report **โดยไม่ต้องดูแล mail server เอง** ควรใช้อะไร?",
      "options": [
        "Amazon SNS email subscription ที่ส่งข้อความไปยังผู้รับพร้อม template และ DKIM ในตัว",
        "Amazon SES ผ่าน SMTP interface หรือ AWS SDK พร้อมตั้ง DKIM และ configuration set",
        "Amazon SQS ที่ให้ consumer ส่งอีเมลผ่าน SMTP server ซึ่งรันอยู่บน EC2 ของทีมเอง",
        "AWS End User Messaging SMS ที่ส่งข้อความยืนยันคำสั่งซื้อไปยังเบอร์มือถือของลูกค้า"
      ],
      "answerIndex": 1,
      "explanation": "**SES** เป็นบริการส่งอีเมล transactional/marketing ที่ fully managed รองรับ SMTP/API และมี **template, DKIM, SPF, reputation dashboard, configuration sets** · SNS email แบบเรียบง่ายไม่มี template ซับซ้อน เหมาะกับ fan-out notification · SQS + SMTP บน EC2 ต้องดูแล mail server เอง ขัดโจทย์ · End User Messaging (SMS/push/voice ซึ่งเดิมเป็น channel ของ Pinpoint ที่สิ้นสุดบริการ 30 ต.ค. 2026) ไม่ใช่อีเมล"
    },
    {
      "q": "ทีมสร้างบัญชี AWS ใหม่แล้วใช้ SES ส่งอีเมลโปรโมชันไปยังลูกค้า แต่ส่งได้เฉพาะที่อยู่ที่ทีมตรวจสอบไว้เท่านั้น และมีโควตาต่ำ ต้องแก้ให้ **ส่งถึงผู้รับใดก็ได้** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนไปใช้ SES dedicated IP เพราะ sandbox เป็นข้อจำกัดของ shared IP pool",
        "เปิดใช้ SNS topic สำหรับ bounce และ complaint เพื่อปลดล็อกผู้รับทุกที่อยู่",
        "ขอ production access เพื่อออกจาก sandbox mode ของ SES",
        "ตั้ง receipt rule ใน SES ให้ส่งอีเมลเข้า S3 เพื่อเปิดสิทธิ์ส่งไปยังผู้รับทุกคน"
      ],
      "answerIndex": 2,
      "explanation": "บัญชี SES ใหม่อยู่ใน **sandbox mode** ส่งได้เฉพาะ **verified email/domain** และ quota ต่ำ ต้อง **request production access** · dedicated IP ช่วยเรื่อง reputation ไม่ได้พาออกจาก sandbox · SNS สำหรับ feedback bounce/complaint ไม่ได้ปลดล็อกผู้รับ · receipt rule ใช้ตอน **รับ** อีเมล ไม่เกี่ยวกับการส่ง"
    },
    {
      "q": "บริษัทเก็บข้อมูลลูกค้าไว้ใน DynamoDB และต้องการให้ผู้ใช้ค้นหาแบบ **full-text และ partial match** บนทุก field โดยไม่ต้องรู้ partition key ทีมต้องการทำให้ข้อมูลที่เปลี่ยนแปลง sync ไปที่ search engine อัตโนมัติ ควรออกแบบอย่างไร?",
      "options": [
        "ใช้ DynamoDB Scan พร้อม FilterExpression แบบ contains บนทุก attribute ในแต่ละคำค้นหา",
        "สร้าง Global Secondary Index ทุก attribute เพื่อให้ Query ค้นหาแบบ partial match ได้",
        "ใช้ Amazon Athena query ตรงบนตาราง DynamoDB ด้วย SQL แบบ LIKE ทุกครั้งที่ค้นหา",
        "ใช้ DynamoDB Streams trigger Lambda ให้ index เข้า Amazon OpenSearch Service แล้วค้นหาที่ OpenSearch"
      ],
      "answerIndex": 3,
      "explanation": "DynamoDB query ด้วย key เป็นหลัก ส่วน **OpenSearch** ค้นได้ทุก field รวม partial match จึงใช้ **DynamoDB Streams + Lambda** index ข้อมูลเข้า OpenSearch · Scan + Filter อ่านทั้งตาราง ช้าและแพง · GSI ทุก attribute ไม่ทำ partial/full-text และไม่ scale · Athena ใช้กับข้อมูลใน S3 เป็นหลัก ไม่ใช่ search engine สำหรับค้นหา interactive"
    },
    {
      "q": "ทีมวิเคราะห์เก็บ ALB access logs เป็นไฟล์ CSV ใน S3 วันละหลายร้อย GB และต้องการ query ด้วย SQL เป็นครั้งคราวแบบ **serverless และไม่ต้องโหลดข้อมูลเข้าฐานข้อมูล** ควรเลือกอะไร?",
      "options": [
        "Amazon Athena ที่ query ข้อมูลใน S3 โดยตรงด้วย standard SQL และคิดตามข้อมูลที่ scan",
        "Amazon RDS for MySQL ที่ import log ทั้งหมดเข้าตารางแล้ว query ด้วย SQL ตามต้องการ",
        "Amazon DynamoDB ที่โหลด log เป็น item แล้ว query ด้วย PartiQL ตามต้องการ",
        "Amazon OpenSearch Service แบบ provisioned cluster ที่เก็บ log ไว้ใน node ของ cluster"
      ],
      "answerIndex": 0,
      "explanation": "**Athena** เป็น serverless SQL บน **S3** ไม่ต้อง load ข้อมูลหรือ provision server และจ่ายตามข้อมูลที่ scan · RDS ต้อง import และมี server ให้ดูแล · DynamoDB ไม่เหมาะกับ ad-hoc analytics บน log จำนวนมหาศาล · OpenSearch provisioned cluster ต้องจัดการ cluster และมีค่าใช้จ่ายตลอดเวลา"
    },
    {
      "q": "ค่าใช้จ่าย Athena ของทีมสูงขึ้นเพราะ query ข้อมูล JSON ขนาดหลาย TB ใน S3 ทุกวัน และ scan ข้อมูลมากเกินจำเป็น ทีมต้องการ **ลดปริมาณข้อมูลที่ scan** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม memory ให้ Athena workgroup เพราะค่าใช้จ่ายคิดตามจำนวน memory ที่ใช้ตอนรัน query",
        "แปลงข้อมูลเป็น columnar format เช่น Parquet พร้อม compression และ partition ตามวันที่",
        "ย้ายข้อมูลไปไว้ใน S3 Glacier Deep Archive เพื่อให้ query จาก Athena ถูกลงทันที",
        "เปลี่ยนไปใช้ Athena Federated Query เพราะ connector ช่วยลดข้อมูลที่ scan ใน S3 ลง"
      ],
      "answerIndex": 1,
      "explanation": "Athena คิดตามข้อมูลที่ **scan** จึงควรใช้ **columnar format (Parquet/ORC)**, **compression** และ **partition** (เช่นตามวันที่) เพื่อ scan น้อยลง · Athena ไม่คิดตาม memory ที่เลือก · Glacier Deep Archive ไม่รองรับ query ตรงจาก Athena และไม่ลดการ scan · Federated Query ใช้ query ข้อมูลที่ไม่ได้อยู่ใน S3 ไม่ได้ลดการ scan"
    },
    {
      "q": "ทีม data ต้องการรัน SQL ตัวเดียวที่ join ข้อมูลจาก S3, ตาราง RDS และ DynamoDB โดยไม่ย้ายข้อมูลมารวมกัน และเป็นแบบ serverless ควรใช้ความสามารถใด?",
      "options": [
        "Athena ปกติกับ external table ที่ชี้ไป RDS และ DynamoDB ผ่าน Glue Data Catalog อย่างเดียว",
        "Amazon MSK Connect ที่ stream ข้อมูลจากทุกแหล่งมารวมกันก่อนแล้ว query ด้วย SQL",
        "Athena Federated Query ผ่าน data source connector ที่รันบน Lambda",
        "AWS AppSync ที่ตั้ง resolver ไปยังทุก data source แล้วรัน SQL join ผ่าน GraphQL"
      ],
      "answerIndex": 2,
      "explanation": "**Athena Federated Query** query ข้อมูลที่ไม่ได้อยู่ใน S3 (RDS, DynamoDB, CloudWatch Logs, on-prem) ด้วย SQL เดียวผ่าน **data source connector** บน **Lambda** หรือ Glue connection · Athena ปกติ (external table) อ่านข้อมูลใน S3 ไม่ใช่ RDS/DynamoDB · MSK Connect เกี่ยวกับ Kafka และต้องย้ายข้อมูล · AppSync เป็น GraphQL ไม่ใช่ SQL join engine"
    },
    {
      "q": "บริษัทรัน Apache Kafka บน on-premises และต้องการย้ายขึ้น AWS โดยให้ application เดิมที่ใช้ **Kafka API และ tooling เดิม** ทำงานต่อได้ ไม่ต้องดูแล broker เอง ควรเลือกอะไร?",
      "options": [
        "Amazon Kinesis Data Streams ซึ่งเป็น managed Kafka ที่ใช้ Kafka API เดิมได้ทันที",
        "Amazon SQS FIFO queue ที่ใช้ client library ของ Kafka เดิมต่อเข้าได้โดยตรง",
        "Amazon EventBridge event bus ที่รับ message จาก Kafka producer เดิมได้โดยตรง",
        "Amazon MSK ซึ่งเป็น managed Apache Kafka ที่ใช้ Kafka API เดิมได้"
      ],
      "answerIndex": 3,
      "explanation": "**MSK** คือ fully managed Apache Kafka จึงใช้ **Kafka API/tooling เดิม** ได้ เหมาะกับการ migrate · Kinesis ใช้ API ของ AWS (shard) ไม่ใช่ Kafka API ต้องแก้โค้ด · SQS FIFO ไม่รองรับโปรโตคอล Kafka · EventBridge เป็น event bus ไม่ใช่ Kafka-compatible endpoint"
    },
    {
      "q": "ระบบ streaming ต้องส่ง message เดี่ยวขนาด **15 MB** ต่อ record และทีมกำลังเลือกระหว่าง Kinesis Data Streams กับ Amazon MSK ต้องการ **ส่ง message ขนาดนี้ได้** ควรเลือกอะไร?",
      "options": [
        "Amazon MSK เพราะปรับ config ให้รองรับ message ใหญ่กว่าค่า default ได้",
        "Kinesis Data Streams เพราะ record ปรับให้ใหญ่ได้ไม่จำกัดด้วยการเพิ่ม shard",
        "Kinesis Data Streams เพราะขอเพิ่มขนาด record เกิน 10 MiB ผ่าน Service Quotas ได้",
        "Amazon MSK เพราะ default อนุญาต message ได้ถึง 20 MB โดยไม่ต้องปรับ config"
      ],
      "answerIndex": 0,
      "explanation": "**Kinesis Data Streams รองรับ record ได้สูงสุด 10 MiB** (ค่าเดิม 1 MB ซึ่งข้อสอบเก่ายังอาจใช้) จึงส่ง 15 MB ไม่ได้ · **MSK default 1 MB แต่ปรับ config ให้ใหญ่กว่านั้นได้** · เพิ่ม shard เพิ่ม throughput ไม่ได้ขยายขนาด record · เอกสารระบุเพดาน record ของ Kinesis ที่ 10 MiB ไม่มีขั้นตอนขอเพิ่มเกินนี้ · MSK default คือ 1 MB ไม่ใช่ 20 MB ต้องปรับ config เอง"
    },
    {
      "q": "ทีมต้องการ HTTPS สำหรับเว็บที่ใช้ CloudFront นำหน้า ALB ที่อยู่ใน ap-southeast-1 พบว่า certificate จาก ACM ที่ออกไว้ใน ap-southeast-1 ไม่ปรากฏให้เลือกใน CloudFront ควรแก้อย่างไร?",
      "options": [
        "ขอ certificate ใน ap-southeast-1 ซ้ำอีกครั้งโดยเลือก email validation แทน DNS",
        "ขอหรือ import certificate ใหม่ใน region us-east-1 สำหรับ CloudFront",
        "ใช้ ACM Private CA ออก certificate ใน ap-southeast-1 สำหรับ CloudFront โดยเฉพาะ",
        "ย้าย CloudFront distribution ไปสร้างใน ap-southeast-1 เพื่อให้เห็น certificate ของ region นั้น"
      ],
      "answerIndex": 1,
      "explanation": "certificate ที่ใช้กับ **CloudFront** ต้องอยู่ใน **us-east-1 (N. Virginia)** เสมอ ส่วน ALB ต้องอยู่ region เดียวกับ ALB · ACM เป็น regional resource วิธี validation ไม่เปลี่ยนปัญหา region · Private CA ออก private certificate ซึ่งไม่ใช้เป็น public trust กับ CloudFront · CloudFront เป็นบริการ global ไม่ได้สร้างต่อ region"
    },
    {
      "q": "แอปบน EC2 หลัง ALB ต้องรองรับ HTTPS จากลูกค้า และทีมต้องการลดภาระ EC2 ที่ต้องจัดการ TLS และ certificate **ให้น้อยที่สุด** พร้อมต่ออายุอัตโนมัติ ควรทำอย่างไร?",
      "options": [
        "export ACM public certificate พร้อม private key ไปติดตั้งบน EC2 แล้วคาดว่า ACM จะติดตั้งใบต่ออายุให้เองที่ instance",
        "import certificate ที่ซื้อจาก CA ภายนอกเข้า ACM แล้วคาดว่า ACM จะต่ออายุให้เอง",
        "ติดตั้ง ACM certificate ที่ ALB แล้วให้ EC2 รับ HTTP ธรรมดาจาก ALB",
        "ใช้ ACM Private CA ออก certificate ให้ EC2 แต่ละเครื่องและติดตั้งเองทีละเครื่อง"
      ],
      "answerIndex": 2,
      "explanation": "ทำ **TLS termination ที่ ALB** ด้วย ACM certificate (ต่ออายุอัตโนมัติ) แล้ว EC2 รับ HTTP ธรรมดา ลดภาระ EC2 · ACM public cert ปกติ export ไม่ได้ (ตัวเลือก exportable เป็นใบแบบพิเศษที่มีค่าธรรมเนียม ACM ต่ออายุให้แต่คุณต้อง deploy ใบใหม่ลงทุกเครื่องเอง) · ใบที่ **import เอง ไม่ auto-renew** ต้อง renew/import ใหม่เอง · Private CA ไม่ฟรีและต้องติดตั้งทีละเครื่อง ขัดโจทย์ที่ต้องการลดภาระ"
    },
    {
      "q": "ทีมใช้ ACM certificate ที่ผูกกับ ALB และต้องการให้ต่ออายุอัตโนมัติ โดยไม่ต้องมีคนตอบอีเมลยืนยัน ทีมควรเลือกวิธีตรวจสอบความเป็นเจ้าของโดเมนแบบใด?",
      "options": [
        "Email validation ซึ่งทำให้ ACM ต่ออายุ certificate ให้เองโดยไม่ต้องให้ใครตอบอีเมล",
        "Import certificate เองแล้วตั้งให้ ACM ต่ออายุอัตโนมัติเมื่อใกล้หมดอายุ",
        "ขอ certificate แบบ wildcard เพื่อให้ ACM ต่ออายุได้โดยไม่ต้อง validate ซ้ำ",
        "DNS validation ซึ่งทำให้ ACM ต่ออายุ certificate ที่ผูกกับ service ให้อัตโนมัติ"
      ],
      "answerIndex": 3,
      "explanation": "ใบที่ ACM ออกและผูกกับ service ต่ออายุอัตโนมัติเมื่อใช้ **DNS validation** (ARN ไม่เปลี่ยนหลัง renew) · email validation จะส่งอีเมลเตือน ไม่ใช่ต่ออายุเงียบ ๆ · ใบที่ import **ไม่ auto-renew** (ACM แค่ส่ง event ผ่าน EventBridge เตือน) · wildcard certificate ก็ต้อง validate เหมือนกัน การต่ออายุอัตโนมัติขึ้นกับ DNS validation ไม่ใช่ wildcard"
    },
    {
      "q": "ทีมความปลอดภัยต้องการค้นหาข้อมูลส่วนบุคคล (PII) เช่น เลขบัตรประชาชนที่อาจถูกเก็บไว้ใน S3 bucket หลายร้อยใบ และแจ้งเตือนผ่าน EventBridge เมื่อพบ **โดยไม่เขียนโค้ด scan เอง** ควรใช้อะไร?",
      "options": [
        "Amazon Macie ที่ใช้ ML และ pattern matching ค้นหา sensitive data ใน S3",
        "Amazon GuardDuty ที่วิเคราะห์ VPC Flow Logs และ CloudTrail เพื่อหา PII ใน S3",
        "Amazon Inspector ที่ตรวจ vulnerability ของ S3 object และรายงานข้อมูลส่วนบุคคลให้",
        "AWS Config ที่ตรวจ configuration ของ bucket และจัดประเภทเนื้อหา PII ในไฟล์"
      ],
      "answerIndex": 0,
      "explanation": "**Macie** ใช้ ML/pattern matching ค้นหา จัดประเภท และปกป้อง **PII/sensitive data ใน S3** และส่ง event ผ่าน EventBridge · **GuardDuty** เป็น threat detection จาก logs ไม่ได้ดูเนื้อหาไฟล์ · **Inspector** ตรวจ vulnerability ของ EC2/ECR/Lambda · **Config** ตรวจ compliance ของ configuration ไม่ใช่เนื้อหา"
    },
    {
      "q": "ทีมต้องการเปิด-ปิด feature flag และเปลี่ยน application config ของ Lambda ใน production **โดยไม่ deploy โค้ดใหม่** พร้อม validate ด้วย JSON Schema, rollout ทีละน้อย และ rollback อัตโนมัติเมื่อ CloudWatch Alarm ทำงาน ควรเลือกอะไร?",
      "options": [
        "SSM Parameter Store Advanced tier พร้อม parameter policy ที่ตั้ง expiration ให้ rollback",
        "AWS AppConfig พร้อม deployment strategy และ CloudWatch Alarm สำหรับ automatic rollback",
        "Lambda environment variables พร้อม alias ที่ชี้ไป version เดิมเมื่อเกิด error",
        "AWS Secrets Manager พร้อม rotation Lambda ที่เปลี่ยนค่า config กลับเมื่อมี alarm"
      ],
      "answerIndex": 1,
      "explanation": "**AppConfig** จัดการ feature flag/config แยกจากโค้ด มี **validation (JSON Schema/Lambda)**, **gradual rollout** และ **automatic rollback** ด้วย CloudWatch Alarm · Parameter Store เก็บ config ได้แต่ไม่มี validation/gradual rollout/rollback อัตโนมัติ · env var ต้อง deploy function ใหม่ · Secrets Manager เก็บ secret และ rotation ไม่ใช่เครื่องมือ rollout config"
    },
    {
      "q": "ทีมใช้ Lambda อ่านค่า feature flag จาก AWS AppConfig ทุกครั้งที่ถูกเรียก และพบ latency กับค่าใช้จ่ายในการเรียก API สูง ต้องการ **ลด latency และ cost** โดยไม่ลดความสามารถ rollout ควรทำอย่างไร?",
      "options": [
        "ย้าย config ไปเก็บใน Lambda environment variables เพื่อไม่ต้องเรียก AppConfig อีก",
        "เพิ่ม memory ของ Lambda ให้สูงสุดเพื่อให้การเรียก AppConfig API เร็วขึ้นตามสัดส่วน",
        "ใช้ AppConfig Lambda extension เพื่อ cache config ใน execution environment",
        "เปลี่ยนไปเก็บ flag ใน Secrets Manager เพราะ API ของมันคิดราคาถูกกว่า AppConfig"
      ],
      "answerIndex": 2,
      "explanation": "**AppConfig Lambda extension** cache config ใน execution environment จึงลด latency และจำนวน API call/cost โดยยังใช้ validation และ rollout ได้ · env var ต้อง deploy ใหม่ จึงเสียความสามารถ rollout และมีเพดาน 4 KB · memory ไม่ลดจำนวนการเรียก API · Secrets Manager ไม่ใช่ที่เก็บ feature flag และไม่ถูกกว่า"
    },
    {
      "q": "เว็บแอปหลัง ALB ถูกโจมตีด้วย SQL injection และ XSS รวมถึง IP หนึ่งยิง request หลายพันครั้งต่อนาที ทีมต้องการป้องกันที่ **ระดับ HTTP request** โดยไม่แก้โค้ดแอป ควรใช้อะไร?",
      "options": [
        "Security group ของ ALB ที่ block ช่วง IP และ port ที่น่าสงสัยตามรูปแบบการโจมตี",
        "Network ACL ของ subnet ที่ block request ซึ่งมี pattern SQL injection ใน query string",
        "AWS Shield Standard ซึ่งตรวจเนื้อหา HTTP request และ block SQL injection ให้อัตโนมัติ",
        "AWS WAF Web ACL ที่ผูกกับ ALB พร้อม managed rules และ rate-based rule"
      ],
      "answerIndex": 3,
      "explanation": "**WAF** ทำงานที่ **Layer 7** ตรวจเนื้อหา HTTP request (SQLi, XSS) และ **rate-based rule** จำกัด request ต่อ IP โดยผูกกับ ALB ได้ · Security group/NACL ทำงาน L3/L4 ไม่เห็นเนื้อหา HTTP · **Shield** ป้องกัน DDoS ที่ L3/L4 ไม่ใช่ SQLi/XSS"
    },
    {
      "q": "ทีมมีบริการที่ใช้ Network Load Balancer (NLB) หน้า EC2 และต้องการเพิ่ม AWS WAF เพื่อกัน SQL injection รวมถึงต้องการ **IP แบบ static** สำหรับลูกค้า ควรออกแบบอย่างไร?",
      "options": [
        "วาง Global Accelerator หน้า ALB แล้วผูก WAF ที่ ALB เพราะ WAF ผูกกับ NLB ไม่ได้",
        "ผูก WAF Web ACL กับ NLB โดยตรง เพราะ NLB ตรวจ HTTP request ได้ที่ Layer 7",
        "ผูก WAF Web ACL กับ EC2 instance ตรง ๆ ผ่าน instance profile ของแต่ละเครื่อง",
        "ผูก WAF กับ API Gateway HTTP API ที่วางหน้า NLB แล้วใช้ VPC Link ต่อเข้าไป"
      ],
      "answerIndex": 0,
      "explanation": "**WAF ผูกกับ NLB ไม่ได้** เพราะ NLB ทำงาน L4 จึงใช้ **Global Accelerator หน้า ALB** (ติด WAF ที่ ALB) เพื่อได้ static IP หรือวาง CloudFront ไว้ข้างหน้า · NLB ไม่ใช่ L7 · WAF ไม่ผูกกับ EC2 ตรง ๆ ต้องมี ALB/CloudFront คั่น · WAF รองรับ API Gateway **REST API ไม่ใช่ HTTP API**"
    },
    {
      "q": "ทีมต้องการ block ผู้ใช้จากบางประเทศ และ block IP ที่ยิง request เกิน 2,000 ครั้งใน 5 นาทีโดยอัตโนมัติ สำหรับ API บน API Gateway **REST API** ควรใช้กฎประเภทใดใน AWS WAF?",
      "options": [
        "IP set match rule สำหรับทั้งสองกรณี โดยเพิ่ม IP เข้า set ด้วยมือเมื่อพบการยิงถี่",
        "Geo match rule สำหรับประเทศ และ rate-based rule สำหรับจำกัด request ต่อ IP",
        "Size constraint rule สำหรับประเทศ และ string match rule สำหรับจำกัด request ต่อ IP",
        "Geo match rule สำหรับทั้งสองกรณี เพราะประเทศและจำนวน request ใช้เงื่อนไขเดียวกัน"
      ],
      "answerIndex": 1,
      "explanation": "**Geo match** block ตามประเทศ และ **rate-based rule** นับ request ต่อ IP ในช่วงเวลา แล้ว block ชั่วคราวเมื่อเกิน threshold อัตโนมัติ · IP set ต้องจัดการ IP ด้วยมือ ไม่อัตโนมัติ · Size constraint จำกัดขนาด request ไม่เกี่ยวกับประเทศ · Geo match ไม่นับจำนวน request"
    },
    {
      "q": "นักพัฒนาต้องการให้ผู้ช่วย AI เสนอโค้ดแบบ real-time ใน IDE ระหว่างพิมพ์ ช่วยอัปเกรด Java 8 เป็น Java 17 และสแกนหา hardcoded credentials ในโค้ด ต้องการเครื่องมือของ AWS ตัวใด?",
      "options": [
        "Amazon CodeGuru Reviewer ที่เสนอโค้ดใน IDE ระหว่างพิมพ์และอัปเกรด Java ให้อัตโนมัติ",
        "Amazon Q Business ที่เป็น coding assistant ใน IDE และตอบคำถามจากข้อมูลองค์กร",
        "Amazon Q Developer (เดิม Amazon CodeWhisperer) ที่มี inline suggestions, code transformation และ security scanning",
        "Amazon Inspector ที่สแกน hardcoded credentials ในโค้ดและเสนอโค้ดใน IDE ระหว่างพิมพ์"
      ],
      "answerIndex": 2,
      "explanation": "**Amazon Q Developer** (รวม CodeWhisperer ตั้งแต่เมษายน 2024) มี **inline suggestions, code transformation (Java 8/11 → 17/21), security scanning** · **CodeGuru Reviewer** เป็น ML code review ของ repo/PR ไม่ได้เสนอโค้ดใน IDE · **Q Business** ตอบคำถามจากข้อมูลองค์กร ไม่ใช่ coding assistant · Inspector สแกนช่องโหว่/code security แต่ไม่ใช่ผู้ช่วยเสนอโค้ดหรืออัปเกรด Java"
    },
    {
      "q": "ทีมใช้ Amazon Q Developer และกังวลเรื่องลิขสิทธิ์ ต้องการให้ระบบแสดง **repository URL และ license** เมื่อคำแนะนำของมันคล้ายโค้ด open-source ที่ใช้ฝึกโมเดล หรือไม่เสนอโค้ดแบบนั้นเลย ควรใช้ความสามารถใด?",
      "options": [
        "Security scanning ที่ตรวจ license ของโค้ดที่เสนอและแสดง repository URL ให้ทุกครั้ง",
        "Code transformation ที่แปลงโค้ดให้ต่างจากต้นฉบับพอที่จะไม่เกิดปัญหา license",
        "Chat ที่ตอบคำถามเรื่อง license ให้อัตโนมัติโดยไม่แสดงที่มาของโค้ดที่เสนอ",
        "Reference tracking ที่แสดง URL และ license หรือตั้งให้ไม่เสนอโค้ดที่มี reference"
      ],
      "answerIndex": 3,
      "explanation": "**Reference tracking** แสดง **repository URL และ license** เมื่อคำแนะนำคล้าย open-source ที่ใช้ฝึกโมเดล และตั้งให้ไม่เสนอโค้ดที่มี reference ได้ · Security scanning หาช่องโหว่ ไม่ใช่ตรวจ license · Code transformation อัปเกรดภาษา/framework ไม่ใช่ปรับเรื่อง license · Chat ไม่ได้ให้ข้อมูลที่มาของโค้ดแบบ reference tracking"
    },
    {
      "q": "developer ต้องรันคำสั่ง AWS CLI อย่างรวดเร็วจากเครื่องที่ไม่ได้ติดตั้ง CLI และไม่ต้องการสร้างหรือกรอก access key ใด ๆ โดย **ใช้สิทธิ์ของ user ที่ล็อกอิน console อยู่** ควรใช้อะไร?",
      "options": [
        "AWS CloudShell ซึ่ง pre-authenticated ด้วย credentials ของ principal ที่ล็อกอิน console",
        "AWS Systems Manager Session Manager ที่เปิด shell บน browser และมี AWS CLI พร้อมใช้",
        "Amazon EC2 Instance Connect ที่เปิด terminal บน browser และใช้ credentials ของ user อัตโนมัติ",
        "AWS CLI v2 ที่ติดตั้งใหม่บนเครื่องนั้นแล้วใช้ aws login เพื่อใช้สิทธิ์ของ console"
      ],
      "answerIndex": 0,
      "explanation": "**CloudShell** เปิดจาก console เป็น browser-based shell ที่ **pre-authenticated** รัน AWS CLI ได้ทันทีโดยไม่ต้อง configure access key และสิทธิ์ = IAM ของ principal ที่ล็อกอิน · Session Manager ใช้เข้า EC2 ไม่ใช่ shell ส่วนตัวที่มี CLI พร้อม · EC2 Instance Connect เป็นการเข้า EC2 ผ่าน SSH · ติดตั้ง CLI v2 บนเครื่องที่ไม่มี CLI ขัดกับเงื่อนไขของโจทย์"
    },
    {
      "q": "ใน AWS CloudShell นักพัฒนารันคำสั่ง `aws s3 ls` แล้วได้ AccessDenied ทั้งที่ล็อกอิน console ด้วย role ของตน ทีมสงสัยว่าต้องตั้ง credentials เพิ่ม ควรแก้ปัญหาที่จุดใด?",
      "options": [
        "รัน `aws configure` แล้วกรอก access key ของ user เพื่อให้ CloudShell ใช้สิทธิ์ใหม่แทน",
        "แก้ IAM permission ของ role/user ที่ล็อกอิน console เพราะ CloudShell ใช้สิทธิ์ของ principal นั้น",
        "ย้าย CloudShell เข้า VPC เพราะ AccessDenied เกิดจากไม่มี network path ไปยัง S3",
        "เพิ่ม persistent storage ของ CloudShell เป็น 10 GB เพื่อเก็บ credentials ที่ถูกต้อง"
      ],
      "answerIndex": 1,
      "explanation": "สิทธิ์ใน CloudShell = **IAM permission ของ principal ที่ล็อกอิน console** จึงต้องแก้ที่ IAM ไม่ใช่รัน `aws configure` ใส่ access key · ปัญหา AccessDenied ไม่ใช่เรื่อง network ของ VPC · persistent storage คือ 1 GB ต่อ Region ใน `$HOME` และไม่เกี่ยวกับสิทธิ์"
    },
    {
      "q": "ทีมต้องการ shell เข้า EC2 instance ใน private subnet โดย **ไม่เปิด inbound port 22** และไม่ต้องมี bastion host เพื่อทำงานดูแลระบบ ควรเลือกอะไร?",
      "options": [
        "AWS CloudShell ซึ่งเปิด SSH เข้า EC2 ใน private subnet ได้โดยตรงโดยไม่ต้องตั้งค่าใด ๆ",
        "EC2 Instance Connect Endpoint ที่ให้ SSH เข้า instance ใน private subnet ผ่าน VPC endpoint",
        "AWS Systems Manager Session Manager ที่เข้า instance ผ่าน SSM Agent โดยไม่เปิด port 22",
        "EC2 key pair แล้วเปิด security group port 22 ให้ IP ของทีมงานเฉพาะบางช่วงเท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "ต้องการ shell เข้า EC2 **โดยไม่เปิด port 22** = **Systems Manager Session Manager** · CloudShell ปกติอยู่นอก VPC เข้า private subnet ไม่ได้ (ต้องสร้าง VPC environment และยังต้อง SSH port 22 กับ key) · Instance Connect Endpoint ไม่ต้องมี bastion/public IP แต่ยังเป็น SSH ที่ต้องอนุญาต port 22 จาก endpoint ขัดโจทย์ · เปิด port 22 ให้ IP ทีมงานขัดโจทย์โดยตรง"
    },
    {
      "q": "บริษัทต้องการ certificate สำหรับ microservices ภายในองค์กรและ IoT ที่ **ไม่ต้องการ public trust** และต้องการทำ mTLS ระหว่าง service ควรเลือกอะไร?",
      "options": [
        "ACM public certificate ซึ่งฟรีและ trusted ภายในองค์กรเท่านั้นเมื่อใช้กับ internal service",
        "KMS asymmetric key ที่ออก certificate ให้ service ภายในและทำ mTLS ได้ในตัว",
        "Secrets Manager ที่สร้าง certificate ให้ internal service พร้อม rotation อัตโนมัติ",
        "AWS Private CA ที่ออก private certificate (มีค่าใช้จ่ายรายเดือนต่อ CA และต่อ cert)"
      ],
      "answerIndex": 3,
      "explanation": "**AWS Private CA** ออก **private certificate** สำหรับ internal services/IoT/mTLS ที่ไม่ต้องการ public trust (ไม่ฟรี) · ACM public cert trusted โดย public internet ไม่ใช่ internal-only · KMS ให้ key แต่ไม่ได้ออก certificate · Secrets Manager เก็บ secret ไม่ใช่ certificate authority"
    },
    {
      "q": "ทีมต้องรับอีเมลลูกค้าที่ส่งมายัง `support@example.com` และต้องการให้ Lambda ประมวลผลเนื้อหา โดย **ไม่สูญเสียอีเมล** หากอีเมลมีขนาดใหญ่ ควรตั้ง SES อย่างไรตามแนวที่แนะนำ?",
      "options": [
        "ตั้ง receipt rule ให้เขียนอีเมลลง S3 ก่อน แล้วค่อยเรียก Lambda",
        "ตั้ง receipt rule ให้เรียก Lambda โดยตรงทุกอีเมลและให้ Lambda ถือเนื้อหาอีเมลทั้งหมดไว้",
        "ตั้ง SNS email subscription ให้รับอีเมลลูกค้าแล้ว forward ไปให้ Lambda ประมวลผลต่อ",
        "ตั้ง SES configuration set ให้เก็บอีเมลที่เข้ามาและส่งต่อให้ Lambda โดยอัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "SES รับอีเมลได้ด้วย **receipt rule** ส่งเข้า S3/SNS/Lambda และ **แนะนำให้เขียนลง S3 ก่อน แล้วค่อยเรียก Lambda** เพื่อไม่ให้สูญเสียอีเมล/ติดขนาด · เรียก Lambda ตรงมีข้อจำกัดเรื่องขนาดและความทนทาน · SNS email subscription เป็นการส่งออก ไม่ใช่ inbound address ของโดเมน · configuration set ใช้ติดตามการส่ง (bounce/complaint) ไม่ใช่รับอีเมล"
    }
  ],
  "examQuestions": [
    {
      "q": "ร้านค้าออนไลน์ที่รัน backend บน Lambda และ DynamoDB ต้องส่งอีเมลยืนยันคำสั่งซื้อและอีเมล password reset ให้ลูกค้าหลายหมื่นคนต่อวัน ทีมต้องการ email template ที่ใช้ซ้ำได้ ลายเซ็น DKIM จากโดเมนของบริษัท และรายงาน bounce/complaint เพื่อติดตาม deliverability โดย **ไม่ต้องดูแล mail server เอง** ควรใช้บริการใด",
      "options": [
        "Amazon SES ผ่าน SDK หรือ SMTP interface พร้อมตั้ง DKIM และ configuration set",
        "Amazon SNS email subscription ที่ส่งข้อความผ่าน topic พร้อมเปิด message filtering ตามประเภทอีเมล",
        "Amazon WorkMail ที่ตั้ง mailbox ของระบบและส่งอีเมลผ่าน SMTP ของ WorkMail ไปยังลูกค้าทั้งหมด",
        "Amazon SQS ที่ให้ consumer บน EC2 อ่าน queue แล้วส่งอีเมลผ่าน Postfix ที่ติดตั้งไว้ในเครื่องเอง"
      ],
      "answerIndex": 0,
      "explanation": "SES เป็นบริการส่งอีเมลปริมาณมากแบบ managed รองรับ template, DKIM และ configuration set พร้อม event/metrics ของ bounce และ complaint โดยไม่ต้องดูแล mail server · SNS email subscription ส่งข้อความดิบให้ผู้ที่ยืนยันการ subscribe ไม่มี template หรือ DKIM ของโดเมนตนเอง และไม่เหมาะกับอีเมลธุรกรรมถึงลูกค้า · WorkMail เป็นบริการ mailbox สำหรับพนักงานองค์กรไม่ใช่ช่องทางส่งอีเมลปริมาณมาก · SQS กับ Postfix บน EC2 กลับไปเป็นการดูแล mail server เองซึ่งขัดกับเงื่อนไข"
    },
    {
      "q": "ทีมการตลาดเพิ่งเปิดบัญชี AWS ใหม่ใน region ap-southeast-1 และตั้งค่า SES พร้อม verify โดเมนแล้ว เมื่อส่งอีเมลโปรโมชันไปยังลูกค้าจริงหลายพันราย พบว่าส่งได้เฉพาะที่อยู่ที่ verify ไว้ล่วงหน้า และมีโควตาส่งต่อวันต่ำมาก ทีมต้องการแก้ให้ **ส่งถึงผู้รับใดก็ได้** และได้โควตาระดับ production ควรทำอย่างไร",
      "options": [
        "ซื้อ dedicated IP address สำหรับ SES และ warm-up IP ให้ครบก่อนส่งอีเมลจริงถึงลูกค้าทุกราย",
        "ส่งคำขอ production access เพื่อย้ายบัญชีออกจาก SES sandbox ใน region นั้น",
        "ตั้ง configuration set พร้อม event destination ไปยัง SNS เพื่อให้ SES ปลดข้อจำกัดผู้รับที่ยังไม่ verify",
        "เปลี่ยนจากการส่งผ่าน API ไปใช้ SMTP interface เพราะ SMTP ไม่มีข้อจำกัดผู้รับในบัญชีใหม่"
      ],
      "answerIndex": 1,
      "explanation": "บัญชี SES ใหม่อยู่ใน sandbox ซึ่งส่งได้เฉพาะที่อยู่/โดเมนที่ verify และมีโควตาต่ำ จึงต้องขอ production access ในแต่ละ region · dedicated IP ช่วยเรื่อง reputation แต่ไม่ได้ปลด sandbox และบัญชียังถูกจำกัดผู้รับอยู่ · configuration set และ SNS event ช่วยติดตามผลการส่ง ไม่เกี่ยวกับการปลดข้อจำกัด · ข้อจำกัดของ sandbox ใช้กับทุกช่องทางการส่ง ทั้ง API และ SMTP จึงเปลี่ยน interface ไม่ช่วย"
    },
    {
      "q": "บริษัทขายประกันเก็บข้อมูลลูกค้าหลายล้านรายการไว้ใน DynamoDB โดยใช้ partition key เป็น `customerId` ฝ่าย call center ต้องการช่องค้นหาที่พิมพ์คำบางส่วนของชื่อหรือที่อยู่แล้วเจอผลแบบ full-text และ partial match ข้ามทุก attribute โดยไม่ต้องรู้ `customerId` ข้อมูลเปลี่ยนแปลงตลอดวันและต้อง sync ไปยังตัวค้นหาอัตโนมัติ ควรออกแบบอย่างไร",
      "options": [
        "สร้าง Global Secondary Index บนแต่ละ attribute ที่ต้องค้นหา แล้วใช้ `Query` ด้วย `begins_with` ตามคำที่พิมพ์",
        "ใช้ `Scan` พร้อม `FilterExpression` แบบ `contains` บนทุก attribute โดยเปิด parallel scan เพื่อเร่งความเร็ว",
        "เปิด DynamoDB Streams ให้ Lambda เขียนการเปลี่ยนแปลงเข้า Amazon OpenSearch Service แล้วให้แอปค้นหาจาก OpenSearch",
        "เปิด DynamoDB Accelerator (DAX) หน้าตารางแล้วให้แอป `Query` ผ่าน DAX เพื่อค้นหาแบบ partial match"
      ],
      "answerIndex": 2,
      "explanation": "DynamoDB ไม่ได้รองรับ full-text search เอง การใช้ Streams ส่งการเปลี่ยนแปลงผ่าน Lambda เข้า OpenSearch ทำให้ search index ตรงกับข้อมูลและค้นแบบ full-text/partial ได้ · GSI รองรับการ query ด้วย key ตรงกับ index และ `begins_with` เฉพาะ sort key ไม่ทำ partial match ข้าม attribute และการทำ GSI ทุก attribute ก็จำกัดจำนวนและแพง · Scan พร้อม filter อ่านทั้งตารางและคิด RCU ตามข้อมูลที่อ่าน ช้าและแพงเมื่อข้อมูลหลายล้านรายการ · DAX เป็น cache ของ read ที่รู้ key ไม่ได้เพิ่มความสามารถ search"
    },
    {
      "q": "ทีม data engineering เก็บ ALB access log ไว้ใน S3 bucket วันละหลายร้อย GB เป็นไฟล์ที่บีบอัดแล้ว นักวิเคราะห์ต้องการรัน SQL สอบถามข้อมูลย้อนหลังเป็นครั้งคราว เช่น สัปดาห์ละไม่กี่ครั้ง โดยไม่ต้องจัดการ server ไม่ต้องโหลดข้อมูลเข้าฐานข้อมูลก่อน และจ่ายเฉพาะตอนที่ query เท่านั้น ควรเลือกบริการใด",
      "options": [
        "Amazon Redshift provisioned cluster ที่โหลดไฟล์ด้วย `COPY` แล้วเปิดให้นักวิเคราะห์ query ด้วย SQL",
        "Amazon OpenSearch Service ที่ index log จาก S3 เข้า domain แล้วค้นหาผ่าน Dashboards",
        "Amazon RDS for PostgreSQL ที่ import log เข้าตารางผ่าน `aws_s3` extension แล้วรัน SQL",
        "Amazon Athena ที่ query ข้อมูลใน S3 ด้วย SQL มาตรฐานและคิดค่าบริการตามข้อมูลที่ scan"
      ],
      "answerIndex": 3,
      "explanation": "Athena เป็น serverless query service ที่อ่านไฟล์ใน S3 ตรงด้วย SQL ไม่ต้องโหลดข้อมูลและคิดตามปริมาณข้อมูลที่ scan จึงเหมาะกับการ query เป็นครั้งคราว · Redshift provisioned ต้องมี cluster ที่คิดค่าใช้จ่ายต่อเนื่องและต้องโหลดข้อมูลด้วย COPY ซึ่งไม่ตรงเงื่อนไข · OpenSearch domain เก็บข้อมูลบนโหนดที่คิดค่าตลอดเวลาและต้อง index ก่อน · RDS ต้องจัดการ instance และ storage สำหรับข้อมูลหลายร้อย GB ต่อวัน จึงมี overhead และค่าใช้จ่ายสูง"
    },
    {
      "q": "ทีม analytics รัน Athena query ทุกวันกับข้อมูลคลิกสตรีมรูปแบบ JSON ขนาดหลาย TB ใน S3 ซึ่งเก็บทุกไฟล์รวมใน prefix เดียว ค่าใช้จ่ายสูงขึ้นเรื่อย ๆ เพราะแต่ละ query scan ทั้งชุดข้อมูลแม้นักวิเคราะห์สนใจเพียงข้อมูลของวันก่อนหน้าและบางคอลัมน์ ทีมต้องการ **ลดปริมาณข้อมูลที่ scan** ต่อ query ควรทำอย่างไร",
      "options": [
        "แปลงข้อมูลเป็น Parquet พร้อมบีบอัด และ partition ตามวันที่ใน S3 prefix",
        "เพิ่ม workgroup data usage control ให้ยกเลิก query ที่ scan เกินเกณฑ์ แล้วให้ผู้ใช้เพิ่ม `LIMIT` ในทุก query",
        "ย้ายข้อมูลเก่าไป S3 Glacier Flexible Retrieval เพื่อให้ Athena query ได้ถูกลงในชั้นที่ราคาต่ำกว่า",
        "สร้าง Athena Federated Query connector ไปยัง S3 เพื่อให้ pushdown ลดข้อมูลที่ scan ในแต่ละ query"
      ],
      "answerIndex": 0,
      "explanation": "Parquet เป็น columnar format ที่อ่านเฉพาะคอลัมน์ที่ใช้ การบีบอัดลดขนาด และ partition ตามวันที่ทำให้ Athena ข้ามไฟล์ที่ไม่เกี่ยวข้อง ลดข้อมูลที่ scan โดยตรง · data usage control ตัดตอนหรือยกเลิก query ที่เกินเกณฑ์ แต่ไม่ลดข้อมูลที่ query ปกติต้อง scan และ `LIMIT` ไม่ลดข้อมูลที่ scan สำหรับ query ส่วนใหญ่ · Glacier Flexible Retrieval ไม่ใช่ storage class ที่ Athena อ่านได้โดยตรงโดยไม่ restore · Federated Query ใช้เชื่อมแหล่งข้อมูลนอก S3 ไม่ใช่วิธีลดการ scan ข้อมูลใน S3"
    },
    {
      "q": "ทีม business intelligence ต้องการรัน SQL คำสั่งเดียวที่ join ข้อมูลสามแหล่ง ได้แก่ ไฟล์ Parquet ใน S3, ตาราง `orders` ใน Amazon RDS for MySQL และตาราง `sessions` ใน DynamoDB เพื่อทำรายงานเป็นครั้งคราว ทีมไม่ต้องการย้ายหรือ ETL ข้อมูลมารวมกัน และต้องการแบบ serverless ควรใช้ความสามารถใด",
      "options": [
        "Athena ปกติกับ external table ที่ลงทะเบียนใน Glue Data Catalog โดยชี้ไปยัง RDS และ DynamoDB ตรง ๆ",
        "Athena Federated Query ผ่าน data source connector ที่รันบน AWS Lambda",
        "Amazon Redshift Spectrum ที่สร้าง external schema ไปยัง RDS และ DynamoDB แล้ว join ผ่าน SQL",
        "AWS Glue crawler ที่สแกน RDS และ DynamoDB แล้วสร้างตารางใน Data Catalog สำหรับ Athena query ทันที"
      ],
      "answerIndex": 1,
      "explanation": "Athena Federated Query ใช้ connector ที่รันบน Lambda เพื่ออ่านข้อมูลจากแหล่งอื่น เช่น RDS และ DynamoDB แล้ว join กับ S3 ภายใน SQL เดียวโดยไม่ย้ายข้อมูล · external table ใน Glue Data Catalog ของ Athena ปกติชี้ไปที่ข้อมูลใน S3 ไม่ใช่ RDS หรือ DynamoDB · Redshift Spectrum ทำงานกับข้อมูลใน S3 ผ่าน external schema และต้องมี Redshift cluster ซึ่งไม่ใช่ serverless และไม่อ่าน DynamoDB โดยตรง · Glue crawler สร้าง metadata ของตาราง แต่ Athena ปกติยังอ่านข้อมูลจาก RDS ไม่ได้หากไม่มี connector"
    },
    {
      "q": "บริษัทค้าปลีกรัน Apache Kafka บน data center ของตนเอง ใช้ Kafka Streams และ Kafka Connect หลายตัว รวมถึงแอปที่เขียนด้วย Kafka client library มาตรฐาน ทีมต้องการย้ายขึ้น AWS โดยแอปเดิมต้องทำงานต่อได้ด้วย Kafka API และ tooling เดิมโดยแก้โค้ดน้อยที่สุด และไม่ต้องดูแล broker, ZooKeeper หรือ patch เอง ควรเลือกอะไร",
      "options": [
        "Amazon Kinesis Data Streams ที่แปลง Kafka producer เดิมให้ส่งผ่าน Kinesis Producer Library ได้ตรง ๆ",
        "Amazon SQS FIFO queue ที่ใช้ Kafka client library เดิมเชื่อมต่อเข้าได้โดยกำหนด endpoint ของ SQS",
        "Amazon MSK ซึ่งเป็น managed Apache Kafka ที่ใช้ Kafka API และ client เดิมได้",
        "Apache Kafka บน EC2 ที่ติดตั้งเองด้วย Auto Scaling Group และ EBS เพื่อให้ควบคุมได้เหมือนเดิมทุกอย่าง"
      ],
      "answerIndex": 2,
      "explanation": "MSK เป็น Apache Kafka แบบ managed จึงใช้ Kafka API, client library และ Kafka Connect เดิมได้โดยแก้น้อยมาก และ AWS ดูแล broker ให้ · Kinesis Data Streams มี API ของตนเอง ต้องเปลี่ยนโค้ดไปใช้ KPL/KCL หรือ SDK ซึ่งไม่ใช่แก้น้อยที่สุด · SQS ไม่รองรับ Kafka protocol และ client library ของ Kafka เชื่อมเข้า SQS ไม่ได้ · Kafka บน EC2 ทำงานได้แต่ทีมต้องดูแล broker, patch และ storage เอง ซึ่งขัดกับเงื่อนไขไม่ดูแลเอง"
    },
    {
      "q": "ระบบ ingest ข้อมูลภาพทางการแพทย์ต้องส่ง message ขนาดประมาณ 15 MB ต่อ record ผ่าน streaming platform ไปยังหลาย consumer ทีมกำลังเลือกระหว่าง Kinesis Data Streams และ Amazon MSK และยอมรับได้หากต้องปรับค่า configuration ของตัวบริการ โดยต้องการ **ส่ง record ขนาดนี้ได้จริง** ควรเลือกอะไร",
      "options": [
        "Kinesis Data Streams โดยเพิ่มจำนวน shard เพื่อให้ record ขนาดใหญ่ถูกกระจายไปหลาย shard",
        "Kinesis Data Streams โดยขอเพิ่มขนาด record สูงสุดเกิน 10 MiB ผ่าน Service Quotas",
        "Amazon MSK โดยไม่ต้องปรับค่าใด เพราะ default ของ broker อนุญาต message ได้ถึง 20 MB อยู่แล้ว",
        "Amazon MSK โดยปรับ config ของ broker และ topic ให้รองรับ message ใหญ่กว่าค่า default"
      ],
      "answerIndex": 3,
      "explanation": "Kinesis Data Streams รองรับ record สูงสุด 10 MiB (เดิม 1 MB) และเพิ่มเกินนั้นไม่ได้ จึงส่ง 15 MB ไม่ได้ ส่วน MSK ปรับ config ให้รองรับ message ใหญ่กว่า default 1 MB ได้ · การเพิ่ม shard เพิ่ม throughput ไม่ได้เปลี่ยนขนาดสูงสุดของ record หนึ่งรายการ · ขนาด record ของ Kinesis ไม่ใช่ quota ที่ขอเพิ่มได้ผ่าน Service Quotas · ค่า default ของ MSK อยู่ที่ประมาณ 1 MB ไม่ใช่ 20 MB จึงต้องปรับ config เอง"
    },
    {
      "q": "บริษัทมีเว็บไซต์ที่ให้บริการผ่าน CloudFront โดยมี ALB เป็น origin ใน region ap-southeast-1 ทีมขอ public certificate จาก ACM ใน ap-southeast-1 สำหรับโดเมน `www.example.com` และ validate สำเร็จแล้ว แต่เมื่อตั้งค่า alternate domain name ใน CloudFront distribution กลับไม่พบ certificate นี้ใน dropdown ให้เลือก ควรแก้อย่างไร",
      "options": [
        "ขอหรือ import certificate ใหม่ใน ACM ที่ region us-east-1 สำหรับ CloudFront",
        "ขอ certificate ใหม่ใน ap-southeast-1 อีกครั้งโดยเลือก email validation แทน DNS validation",
        "export certificate จาก ACM ใน ap-southeast-1 แล้ว import เข้า CloudFront distribution โดยตรงผ่าน console",
        "เปลี่ยน origin ของ CloudFront เป็น region us-east-1 เพื่อให้ certificate ของ ap-southeast-1 ถูกใช้ได้"
      ],
      "answerIndex": 0,
      "explanation": "CloudFront เป็น global service และดึง certificate จาก ACM ใน region us-east-1 เท่านั้น จึงต้องขอหรือ import certificate ที่ us-east-1 · วิธี validation (email หรือ DNS) ไม่เกี่ยวกับ region ที่ certificate อยู่ ขอใหม่ใน region เดิมจึงยังไม่ปรากฏ · ACM public certificate ปกติ export ไม่ได้ (ยกเว้นแบบ exportable ที่มีค่าใช้จ่ายเพิ่ม) และ CloudFront ไม่รับ import ตรงจาก console แบบนั้น · region ของ origin ไม่เกี่ยวกับ region ของ certificate ที่ viewer-facing ของ CloudFront ใช้"
    },
    {
      "q": "แอปเว็บของบริษัทรันบน EC2 หลายเครื่องใน Auto Scaling Group หลัง Application Load Balancer ลูกค้าเข้าผ่าน HTTPS ที่โดเมนของบริษัท ทีมปัจจุบันติดตั้ง certificate ลงบนทุกเครื่อง EC2 ด้วยมือและลืมต่ออายุจน certificate หมดอายุหนึ่งครั้ง ทีมต้องการลดภาระการจัดการ TLS และ certificate บน EC2 **ให้น้อยที่สุด** พร้อมต่ออายุอัตโนมัติ ควรทำอย่างไร",
      "options": [
        "ขอ ACM public certificate แล้ว export ไปติดตั้งบน EC2 ทุกเครื่องผ่าน user data ของ launch template",
        "ติดตั้ง ACM public certificate ที่ HTTPS listener ของ ALB แล้วให้ EC2 รับ HTTP จาก ALB",
        "import certificate ที่ซื้อจาก CA ภายนอกเข้า ACM แล้วผูกกับ ALB โดยหวังให้ ACM ต่ออายุให้อัตโนมัติ",
        "ใช้ AWS Private CA ออก certificate ให้ EC2 แต่ละเครื่อง แล้วติดตั้งผ่าน SSM Run Command ตามกำหนด"
      ],
      "answerIndex": 1,
      "explanation": "ACM public certificate ผูกกับ ALB ได้โดยตรงและต่ออายุอัตโนมัติ ทำให้ TLS ถูก terminate ที่ ALB และ EC2 ไม่ต้องจัดการ certificate เลย · ถึง export ได้ (exportable certificate ที่มีค่าใช้จ่ายเพิ่ม) ก็ต้องติดตั้งใหม่เองทุกครั้งที่ต่ออายุ ไม่ลดภาระ ขณะที่ ALB ต่ออายุให้เอง · certificate ที่ import เข้า ACM ไม่ถูกต่ออายุอัตโนมัติ ต้อง import ใหม่เอง จึงไม่แก้ปัญหา · Private CA ออก certificate ที่ไม่เป็นที่เชื่อถือของ browser ลูกค้าสาธารณะ และยังต้องติดตั้งเองต่อเครื่อง"
    },
    {
      "q": "ทีมขอ ACM public certificate สำหรับโดเมน `api.example.com` เพื่อผูกกับ ALB ของบริการ production โดยโดเมนจัดการอยู่ใน Route 53 ใน account เดียวกัน ทีมไม่มีเวลาให้ผู้ดูแลตอบอีเมลยืนยันทุกครั้งเมื่อ certificate ใกล้หมดอายุ และต้องการให้ ACM ต่ออายุโดยไม่ต้องมีคนดำเนินการ ควรเลือกวิธีตรวจสอบความเป็นเจ้าของโดเมนแบบใด",
      "options": [
        "Email validation ที่ส่งอีเมลไปยัง `admin@example.com` และตั้ง auto-forward ไปยังกล่องทีมเพื่อตอบกลับอัตโนมัติ",
        "Email validation แล้วตั้ง Lambda ตอบ link ยืนยันที่ ACM ส่งมาทุกครั้งที่ certificate ใกล้หมดอายุ",
        "DNS validation ด้วย CNAME record ที่ ACM สร้างไว้ใน Route 53 และคงไว้ถาวร",
        "DNS validation แต่ลบ CNAME record ออกหลังออก certificate สำเร็จเพื่อลดความเสี่ยงของ record ที่ค้างอยู่"
      ],
      "answerIndex": 2,
      "explanation": "DNS validation ใช้ CNAME record ที่ ACM ระบุ และเมื่อ record ยังคงอยู่ ACM ต่ออายุ certificate ที่ใช้งานอยู่กับ service ที่ integrate ได้เองโดยอัตโนมัติ · email validation ต้องให้คนคลิก link ในอีเมลเมื่อต่ออายุ แม้จะ forward อีเมลก็ยังต้องมีคนทำ · การตอบ link ด้วย Lambda ไม่เป็น workflow ที่แนะนำและเพิ่มความซับซ้อนโดยไม่จำเป็น · หากลบ CNAME ออก ACM จะตรวจสอบโดเมนเพื่อต่ออายุไม่ได้ certificate จึงไม่ต่ออายุอัตโนมัติและหมดอายุได้"
    },
    {
      "q": "ทีม compliance ของบริษัทฟินเทคพบว่าพนักงานอาจอัปโหลดไฟล์ที่มีข้อมูลส่วนบุคคล เช่น เลขบัตรประชาชนและเลขบัญชีธนาคาร ลงใน S3 bucket หลายร้อยใบใน organization ทีมต้องการให้ระบบค้นหาข้อมูลอ่อนไหวในเนื้อหาไฟล์ ออกรายงาน finding และส่ง event ไป EventBridge เพื่อแจ้งเตือนโดย **ไม่ต้องเขียนโค้ดสแกนเอง** ควรใช้บริการใด",
      "options": [
        "Amazon GuardDuty พร้อม S3 protection ที่ตรวจพฤติกรรมน่าสงสัยในการเข้าถึง S3 และจำแนก PII ในเนื้อหาไฟล์",
        "Amazon Inspector ที่สแกน S3 bucket หา vulnerability และจำแนกข้อมูลส่วนบุคคลในไฟล์ที่อัปโหลด",
        "AWS Config rule ที่ตรวจ configuration ของ bucket และจำแนกเนื้อหา PII ในไฟล์ผ่าน managed rule",
        "Amazon Macie ที่ใช้ ML และ pattern matching ค้นหา sensitive data ใน S3 และส่ง finding ไป EventBridge"
      ],
      "answerIndex": 3,
      "explanation": "Macie ออกแบบมาให้ค้นหา sensitive data เช่น PII ใน S3 ด้วย ML และ pattern matching แล้วสร้าง finding ส่งไป EventBridge ได้โดยไม่ต้องเขียนโค้ด · GuardDuty S3 protection ตรวจกิจกรรมที่ผิดปกติของการเข้าถึง ไม่ได้อ่านเนื้อหาไฟล์เพื่อจำแนก PII · Inspector สแกนช่องโหว่ของ EC2, container image และ Lambda ไม่ใช่เนื้อหาใน S3 · AWS Config ประเมิน configuration ของ resource ไม่ได้วิเคราะห์เนื้อหาไฟล์"
    },
    {
      "q": "ทีมแอปมือถือรัน backend บน Lambda และต้องการเปิด-ปิด feature flag กับเปลี่ยนค่า config ของ production โดยไม่ deploy โค้ดใหม่ ทีมต้องการ validate config ด้วย JSON Schema ก่อนใช้งาน ค่อย ๆ ปล่อยให้ผู้ใช้ทีละกลุ่ม และให้ระบบ rollback อัตโนมัติหากมี CloudWatch alarm ทำงานระหว่าง rollout ควรเลือกอะไร",
      "options": [
        "AWS AppConfig ที่ตั้ง deployment strategy พร้อม CloudWatch alarm เป็น monitor สำหรับ automatic rollback",
        "SSM Parameter Store Advanced tier พร้อม parameter policy ที่ตั้ง expiration และ notification",
        "Lambda environment variables ที่เปลี่ยนผ่าน alias และ weighted routing ระหว่าง version ใหม่กับเดิม",
        "AWS Secrets Manager ที่เปิด rotation ผ่าน Lambda เพื่อเปลี่ยนค่า config แล้วย้อนค่าเมื่อมี alarm"
      ],
      "answerIndex": 0,
      "explanation": "AppConfig รองรับ validators (JSON Schema หรือ Lambda), deployment strategy ที่ปล่อยทีละน้อย และ rollback อัตโนมัติเมื่อ CloudWatch alarm ที่ระบุทำงาน จึงตรงกับทุกข้อกำหนด · Parameter Store ไม่มี gradual rollout หรือ alarm-based rollback และ parameter policy จัดการเรื่องหมดอายุเท่านั้น · environment variables ต้อง publish version ใหม่ซึ่งเป็นการ deploy และ weighted alias ไม่ได้ validate config หรือ rollback ตาม alarm ให้เอง · Secrets Manager rotation ออกแบบสำหรับ credentials ไม่ใช่ feature flag หรือ staged rollout"
    },
    {
      "q": "Lambda function ของทีมเกมอ่านค่า feature flag จาก AWS AppConfig โดยเรียก `GetLatestConfiguration` ทุกครั้งที่ถูกเรียก function ถูกเรียกหลายร้อยครั้งต่อวินาที ทำให้ latency เพิ่มขึ้นและค่าใช้จ่ายของการเรียก API สูง ทีมต้องการ **ลด latency และ cost** โดยยังคงความสามารถ rollout และ rollback ของ AppConfig ไว้ ควรทำอย่างไร",
      "options": [
        "เก็บ flag ไว้ใน Lambda environment variables และอัปเดตค่าผ่าน deployment ใหม่ของ function ทุกครั้งที่เปลี่ยน",
        "เพิ่ม AppConfig Lambda extension เป็น layer เพื่อ cache config ใน execution environment",
        "ย้ายเรียก AppConfig ไปไว้ใน handler ที่ cache ในตัวแปร global เองโดยไม่มีกำหนดเวลา refresh",
        "ตั้ง provisioned concurrency ให้ function เพื่อให้การเรียก AppConfig API เร็วขึ้นในทุก invocation"
      ],
      "answerIndex": 1,
      "explanation": "AppConfig Lambda extension ดึงและ cache config ใน execution environment พร้อม refresh ตามช่วงเวลา จึงลดการเรียก API และ latency ต่อ invocation โดยยังรับ rollout และ rollback จาก AppConfig · environment variables ต้อง deploy function ใหม่เพื่อเปลี่ยนค่า จึงเสีย rollout/rollback ของ AppConfig · cache เองใน global โดยไม่มีกำหนด refresh ทำให้ได้ค่าเก่าและไม่รับ rollback ทันที และต้องเขียนโค้ดเพิ่ม · provisioned concurrency ลด cold start แต่ไม่ได้ลดจำนวนการเรียก AppConfig API"
    },
    {
      "q": "เว็บแอปของบริษัทอีคอมเมิร์ซรันบน EC2 หลัง ALB และถูกโจมตีด้วย request ที่มี SQL injection ใน query string และ XSS ใน body รวมถึงมี IP หนึ่งยิง request หลายพันครั้งต่อ 5 นาที ทีมต้องการป้องกันที่ระดับ HTTP request ซึ่งตรวจเนื้อหาของ request ได้ โดย **ไม่แก้โค้ดแอป** และต้องการ rule สำเร็จรูปบางส่วน ควรใช้อะไร",
      "options": [
        "Security group ของ ALB ที่ block ช่วง IP ต้นทางของผู้โจมตีและจำกัด port ที่เปิดรับ",
        "AWS Shield Advanced ที่ป้องกัน DDoS และตรวจเนื้อหา HTTP request เพื่อ block SQL injection ให้อัตโนมัติ",
        "AWS WAF Web ACL ที่ผูกกับ ALB พร้อม managed rule group และ rate-based rule",
        "Network ACL ของ subnet ที่ deny traffic ตาม pattern ของ SQL injection ใน payload ของ request"
      ],
      "answerIndex": 2,
      "explanation": "AWS WAF ทำงานที่ Layer 7 ตรวจเนื้อหา HTTP request ผูกกับ ALB ได้ มี managed rule group สำหรับ SQL injection/XSS และ rate-based rule จำกัด request ต่อ IP โดยไม่ต้องแก้แอป · security group ทำงานที่ระดับ IP/port และไม่เห็นเนื้อหา request จึงกัน SQL injection ไม่ได้ · Shield ป้องกัน DDoS ที่ระดับ network/transport และ Shield Advanced ให้การป้องกัน DDoS ขั้นสูงกว่า ไม่ได้ block SQL injection หากไม่มี WAF · Network ACL ตรวจ IP/port/protocol แบบ stateless ไม่ตรวจ payload"
    },
    {
      "q": "บริษัทมีบริการ HTTPS ที่ใช้ Network Load Balancer (NLB) หน้า EC2 และลูกค้ากำหนดว่าต้อง whitelist IP แบบ static ของบริการ ทีม security ต้องการเพิ่ม AWS WAF เพื่อกัน SQL injection ด้วย โดยไม่เปลี่ยนแอปที่รันบน EC2 และยังคง static IP สำหรับลูกค้า ควรออกแบบอย่างไร",
      "options": [
        "ผูก WAF Web ACL กับ NLB โดยตรง เพราะ NLB รองรับการตรวจ HTTP request ที่ Layer 7",
        "ผูก WAF Web ACL กับ EC2 instance แต่ละเครื่องผ่าน instance profile ของ role ที่มีสิทธิ์ WAF",
        "วาง CloudFront หน้า NLB แล้วผูก WAF กับ distribution เพื่อให้ได้ static IP ของ CloudFront สำหรับลูกค้า",
        "วาง Global Accelerator หน้า ALB ที่มี WAF ผูกอยู่ แล้วส่งต่อไปยัง EC2 เพื่อให้ได้ static IP"
      ],
      "answerIndex": 3,
      "explanation": "WAF ผูกกับ NLB ไม่ได้ เพราะ NLB เป็น Layer 4 จึงต้องใช้ ALB เป็นจุดผูก WAF และ Global Accelerator ให้ static anycast IP หน้า ALB ได้ · การผูก WAF กับ NLB โดยตรงไม่รองรับ · WAF ผูกกับ resource ที่รองรับ เช่น ALB, CloudFront, API Gateway, AppSync ไม่ผูกกับ EC2 instance ผ่าน instance profile · CloudFront ใช้ IP address ที่เปลี่ยนแปลงและมีช่วงกว้าง จึงไม่ใช่ static IP ที่ลูกค้า whitelist ได้อย่างเสถียร"
    },
    {
      "q": "ทีมให้บริการ public API บน API Gateway REST API และต้องการ block ผู้ใช้จากบางประเทศที่อยู่ในรายการต้องห้ามด้านกฎหมาย รวมถึง block IP ที่ส่ง request เกิน 2,000 ครั้งภายใน 5 นาทีโดยอัตโนมัติ ทีมต้องการใช้ AWS WAF ผูกกับ stage ของ API ควรใช้ rule ประเภทใด",
      "options": [
        "Geo match rule สำหรับประเทศ และ rate-based rule สำหรับจำกัด request ต่อ IP",
        "IP set match rule สำหรับทั้งสองกรณี โดยทีมคอยเพิ่มช่วง IP ของประเทศและ IP ที่ยิงถี่เข้า set ด้วยมือ",
        "Geo match rule สำหรับทั้งสองกรณี โดยตั้ง threshold จำนวน request ต่อ 5 นาทีในเงื่อนไข geo",
        "Regex pattern set สำหรับประเทศ และ size constraint rule สำหรับจำกัด request ต่อ IP"
      ],
      "answerIndex": 0,
      "explanation": "Geo match rule ตัดสินจากประเทศต้นทางของ request ส่วน rate-based rule นับ request ต่อ IP ในช่วง 5 นาทีและ block อัตโนมัติเมื่อเกินเกณฑ์ ทั้งสองตรงกับความต้องการ · IP set ต้องเพิ่มข้อมูลด้วยมือและไม่ block อัตโนมัติ ทั้งยังต้องหาช่วง IP ของแต่ละประเทศเอง · geo match ไม่มีเงื่อนไขนับจำนวน request ต่อช่วงเวลา จึงใช้กับกรณี rate limit ไม่ได้ · regex pattern set จับรูปแบบข้อความและ size constraint ตรวจขนาดของ field ซึ่งไม่เกี่ยวกับประเทศหรืออัตรา request"
    },
    {
      "q": "นักพัฒนา Java ในทีมกำลังเขียนบริการบน Spring Boot ใน IDE และต้องการผู้ช่วยที่เสนอโค้ดแบบ real-time ระหว่างพิมพ์ ช่วยอัปเกรดโปรเจกต์จาก Java 8 เป็น Java 17 ในกระบวนการเดียวกัน และสแกนหา hardcoded credentials กับช่องโหว่ในโค้ดที่เขียน โดยเป็นบริการของ AWS ที่ใช้งานใน IDE ได้ ควรเลือกอะไร",
      "options": [
        "Amazon CodeGuru Reviewer ที่สแกนโค้ดใน repository ระหว่าง pull request แล้วเสนอ inline suggestion ใน IDE",
        "Amazon Q Developer ที่มี inline suggestions, code transformation และ security scanning",
        "Amazon Q Business ที่ตอบคำถามจากเอกสารภายในองค์กรและเป็น coding assistant ใน IDE ของนักพัฒนา",
        "AWS CloudShell ที่เปิด terminal บน browser พร้อม AI assistant สำหรับอัปเกรดโค้ด Java"
      ],
      "answerIndex": 1,
      "explanation": "Amazon Q Developer (เดิม CodeWhisperer) เสนอโค้ดแบบ inline ใน IDE, ทำ code transformation เช่นอัปเกรด Java และสแกนช่องโหว่รวมถึง hardcoded credentials ได้ในเครื่องมือเดียว · CodeGuru Reviewer วิเคราะห์โค้ดใน repository/PR เพื่อให้คำแนะนำ แต่ไม่เสนอโค้ดระหว่างพิมพ์และไม่อัปเกรด Java ให้ · Q Business ออกแบบสำหรับถามตอบข้อมูลภายในองค์กร ไม่ใช่ coding assistant สำหรับนักพัฒนา · CloudShell เป็น shell บน browser ที่มี CLI ติดตั้งไว้ ไม่ใช่ผู้ช่วย AI สำหรับเขียนหรืออัปเกรดโค้ด"
    },
    {
      "q": "ทีมกฎหมายของบริษัทอนุญาตให้นักพัฒนาใช้ Amazon Q Developer แต่กังวลเรื่องลิขสิทธิ์ เพราะคำแนะนำโค้ดอาจคล้ายโค้ด open-source ที่ใช้ฝึกโมเดลและมีเงื่อนไข license ที่บริษัทไม่ยอมรับ ทีมต้องการให้ระบบแจ้ง repository URL และ license ของโค้ดที่คล้ายกัน หรือไม่เสนอโค้ดลักษณะนั้นเลย ควรใช้ความสามารถใด",
      "options": [
        "Security scanning ที่ตรวจ license ของโค้ดที่ถูกเสนอและแสดง repository URL ของโค้ดที่คล้ายกัน",
        "Code transformation ที่แปลงโค้ดที่เสนอให้ต่างจากต้นฉบับพอ จนไม่ต้องกังวลเรื่อง license",
        "Reference tracking ที่แสดง repository URL และ license หรือตั้งค่าให้ไม่เสนอโค้ดที่มี reference",
        "Customization ที่ฝึกโมเดลด้วย repository ภายในเพื่อให้คำแนะนำไม่ซ้ำกับโค้ดสาธารณะของภายนอก"
      ],
      "answerIndex": 2,
      "explanation": "Reference tracking ตรวจว่าคำแนะนำคล้ายโค้ดสาธารณะหรือไม่ แสดง repository URL และ license และตั้งให้ไม่เสนอโค้ดที่มี reference ได้ ตรงกับข้อกังวลเรื่องลิขสิทธิ์ · security scanning หาช่องโหว่ในโค้ด ไม่ได้ตรวจ license หรือที่มาของโค้ด · code transformation ใช้อัปเกรดเวอร์ชัน/แปลงโค้ด ไม่ได้ทำให้พ้นข้อผูกพันเรื่อง license · customization ปรับคำแนะนำให้เข้ากับโค้ดภายใน แต่ไม่ได้แสดงที่มาหรือกรองโค้ดที่คล้าย open-source"
    },
    {
      "q": "developer ต้องรันคำสั่ง AWS CLI อย่างรวดเร็วเพื่อตรวจทรัพยากรในบัญชี จากเครื่องที่ไม่ได้ติดตั้ง CLI และเป็นเครื่องที่ผู้ใช้ไม่มีสิทธิ์ติดตั้งโปรแกรม ทีม security ไม่ต้องการให้สร้าง access key ของ user เพิ่มหรือเก็บ credentials ในเครื่อง และต้องการให้ใช้สิทธิ์ของ user หรือ role ที่ login console อยู่แล้ว ควรใช้อะไร",
      "options": [
        "AWS Cloud9 ที่เปิด IDE บน browser และใช้ AWS managed temporary credentials ที่เปิดไว้ในสภาพแวดล้อม",
        "AWS Systems Manager Session Manager ที่เปิด shell บน browser และมี AWS CLI พร้อมใช้ในทุก session",
        "Amazon EC2 Instance Connect Endpoint ที่เปิด terminal บน browser และใช้ credentials ของ user อัตโนมัติ",
        "AWS CloudShell ที่เปิดจาก console และ pre-authenticated ด้วย credentials ของ principal ที่ login อยู่"
      ],
      "answerIndex": 3,
      "explanation": "CloudShell เปิดได้จาก console, มี AWS CLI ติดตั้งแล้ว และใช้ credentials ของ principal ที่ login console อยู่โดยไม่ต้องสร้างหรือกรอก access key · Cloud9 ต้องมี environment (EC2) ซึ่งสร้างและมีค่าใช้จ่าย และทำงานด้วยสิทธิ์ของ environment ไม่ใช่เครื่องมือ one-click ที่ตอบเงื่อนไข · Session Manager เปิด shell เข้า instance ที่มี SSM Agent จึงเป็นเครื่องมือเข้า EC2 ไม่ใช่ shell อิสระที่ใช้สิทธิ์ของ user สำหรับ CLI · EC2 Instance Connect Endpoint ใช้เชื่อมต่อ instance ใน VPC ไม่ได้ให้ CLI ที่ใช้สิทธิ์ของ user"
    },
    {
      "q": "นักพัฒนาเปิด AWS CloudShell จาก console ด้วย federated role ของตน แล้วรัน `aws s3 ls` ได้ `AccessDenied` ทีมงานสงสัยว่า CloudShell ไม่มี credentials จึงเสนอให้ตั้งค่าเพิ่ม ส่วนทีมยังไม่แน่ใจว่าเป็นเรื่องสิทธิ์หรือเครือข่าย ควรแก้ปัญหาที่จุดใด",
      "options": [
        "แก้ IAM permission ของ role ที่ login console เพราะ CloudShell ใช้สิทธิ์ของ principal นั้น",
        "รัน `aws configure` ใน CloudShell แล้วกรอก access key ของ IAM user ที่มีสิทธิ์เพียงพอ",
        "สร้าง CloudShell VPC environment ใน subnet ของบัญชี เพื่อให้มีเส้นทางเครือข่ายไปยัง S3 ได้",
        "เพิ่ม persistent storage ของ CloudShell แล้วนำไฟล์ credentials ไปวางไว้ใน home directory"
      ],
      "answerIndex": 0,
      "explanation": "CloudShell ใช้ credentials ของ principal ที่ login console ดังนั้นสิทธิ์ที่ได้เท่ากับ IAM policy ของ role นั้น เมื่อขาด `s3:ListAllMyBuckets` ต้องเพิ่มที่ role · `aws configure` ด้วย access key ถาวรเป็น anti-pattern เพิ่มความเสี่ยง และไม่ใช่การแก้ที่ต้นเหตุ · VPC environment ใช้เข้าถึง resource ใน VPC ไม่ได้เปลี่ยนสิทธิ์ และ AccessDenied ไม่ใช่ปัญหาเครือข่าย · persistent storage ใช้เก็บไฟล์ใน home ไม่ใช่การให้สิทธิ์ใหม่ และการเก็บ credentials ในไฟล์ไม่แนะนำ"
    },
    {
      "q": "ทีม ops ต้องเข้า shell ของ EC2 instance หลายเครื่องใน private subnet เพื่อดูแลระบบ โดย instance ไม่มี public IP และ policy ใหม่ของ security ห้ามเปิด inbound port 22 รวมถึงไม่ต้องการดูแล bastion host และ key pair การเข้าถึงต้องตรวจสอบย้อนหลังได้ผ่าน CloudTrail และ IAM ควรเลือกอะไร",
      "options": [
        "EC2 Instance Connect ที่ push public key ชั่วคราวและเปิด security group port 22 ให้ IP ของทีม ops",
        "AWS Systems Manager Session Manager ที่เข้า instance ผ่าน SSM Agent โดยไม่ต้องเปิด port 22",
        "AWS CloudShell ใน VPC environment ที่ SSH เข้า instance ใน private subnet โดยตรงด้วย key pair",
        "Bastion host ใน public subnet ที่อนุญาต port 22 เฉพาะ IP ของ office และต่อ SSH ไปยัง instance ภายใน"
      ],
      "answerIndex": 1,
      "explanation": "Session Manager เข้า instance ผ่าน SSM Agent ที่เชื่อมออกไปยัง Systems Manager จึงไม่ต้องเปิด inbound port, ไม่มี bastion หรือ key pair และบันทึก session ผ่าน IAM/CloudTrail ได้ · EC2 Instance Connect แบบมาตรฐานยังใช้ SSH ผ่าน port 22 จึงขัดกับ policy · CloudShell ไม่ใช่เครื่องมือ SSH เข้า EC2 โดยตรง และ VPC environment ใช้เข้าถึง resource ภายใน ไม่ได้ยกเว้นการใช้ port 22 · bastion host ต้องเปิด port 22 ที่ bastion และต้องดูแลเครื่องกับ key ซึ่งขัดกับเงื่อนไข"
    },
    {
      "q": "บริษัทมี microservices ภายในองค์กรหลายสิบตัวและอุปกรณ์ IoT ที่ต้องยืนยันตัวตนซึ่งกันและกันด้วย mutual TLS โดย certificate จะใช้ภายในเท่านั้น ไม่ต้องเป็นที่เชื่อถือของ browser สาธารณะ และทีมต้องการออก certificate เองตามต้องการพร้อมกำหนดอายุและนโยบาย รวมถึง revoke ได้ ควรเลือกบริการใด",
      "options": [
        "ACM public certificate ที่ฟรีและใช้ผูกกับ internal service ได้พร้อมต่ออายุอัตโนมัติ",
        "AWS KMS asymmetric key ที่ออก certificate ให้ service ภายในและรองรับ mTLS ในตัวโดยตรง",
        "AWS Private CA ที่ออก private certificate ซึ่งมีค่าใช้จ่ายรายเดือนต่อ CA และต่อ certificate ที่ออก",
        "AWS Secrets Manager ที่สร้าง private key และ certificate พร้อม rotation สำหรับ service ภายในทุกตัว"
      ],
      "answerIndex": 2,
      "explanation": "AWS Private CA เป็น certificate authority ส่วนตัวที่ออก certificate ภายในองค์กรได้ ตั้งนโยบาย อายุ และ revoke ได้ รองรับ mTLS ระหว่าง service และอุปกรณ์ โดยมีค่าใช้จ่ายต่อ CA และต่อ certificate · ACM public certificate ออกให้โดเมนสาธารณะที่ validate ได้ ใช้กับ service ที่ integrate เท่านั้น และไม่เหมาะกับ identity ของ service/อุปกรณ์ภายใน · KMS asymmetric key เก็บและใช้ key สำหรับ sign/encrypt แต่ไม่ออก certificate เป็น CA · Secrets Manager เก็บและ rotate secret ไม่ได้ทำหน้าที่ออก certificate"
    },
    {
      "q": "ฝ่าย support ของบริษัทอีคอมเมิร์ซต้องการรับอีเมลลูกค้าที่ส่งมายัง `support@example.com` และให้ Lambda ประมวลผลเนื้อหาและไฟล์แนบเพื่อสร้าง ticket โดย **ไม่ให้อีเมลสูญหาย** แม้อีเมลบางฉบับมีไฟล์แนบขนาดใหญ่ถึงหลาย MB โดเมนได้ verify ใน SES แล้ว ควรตั้งค่า SES อย่างไรตามแนวทางที่แนะนำ",
      "options": [
        "ตั้ง receipt rule ให้ invoke Lambda โดยตรงด้วยอีเมลทั้งฉบับเป็น event payload แล้วให้ Lambda ประมวลผลทันที",
        "ตั้ง receipt rule ให้ publish อีเมลไปยัง SNS topic แล้วให้ Lambda subscribe รับเนื้อหาอีเมลจาก SNS",
        "ตั้ง configuration set ใน SES ให้เก็บอีเมลที่เข้ามาแล้วส่งต่อไปยัง Lambda โดยอัตโนมัติ",
        "ตั้ง receipt rule ให้เก็บอีเมลลง S3 ก่อน แล้ว trigger Lambda ให้ไปอ่านอีเมลจาก S3"
      ],
      "answerIndex": 3,
      "explanation": "การเก็บอีเมลลง S3 ก่อนเป็นแนวที่แนะนำ ทำให้เนื้อหาถูกเก็บถาวรแม้ Lambda ล้มเหลว และ Lambda อ่านจาก S3 ได้ไม่ติดข้อจำกัดขนาด payload · Lambda action ส่งเฉพาะ metadata/header ไม่มีเนื้อหาอีเมล และไม่เก็บอีเมลถาวร ต้องพึ่ง S3 action อยู่ดี · SNS action ของ SES ส่งได้เฉพาะเนื้อหาขนาดเล็ก (ราว 150 KB) และไม่เหมาะกับอีเมลที่มีไฟล์แนบใหญ่ · configuration set ใช้กับการส่งอีเมลออกเพื่อติดตาม event ไม่ได้ใช้รับหรือเก็บอีเมลขาเข้า"
    }
  ]
};

export default topic;
