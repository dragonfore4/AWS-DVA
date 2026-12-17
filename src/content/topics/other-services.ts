import type { Topic } from "../types";

const topic: Topic = {
  "slug": "other-services",
  "no": "28",
  "title": "Other Services for the Exam",
  "subtitle": "บริการเสริมที่ออกสอบ DVA-C03: SES, OpenSearch, Athena, MSK, ACM, WAF, Macie, AppConfig, Q Developer, CloudShell",
  "category": "other",
  "icon": "Puzzle",
  "summary": "สรุปบริการเสริม (Other Services) ที่ออกสอบ AWS Certified Developer Associate (DVA-C03) ตามคอร์ส Stephane Maarek ครอบคลุม Amazon SES, OpenSearch Service, Athena, MSK, AWS Certificate Manager (ACM) และ Private CA, Amazon Macie, AWS AppConfig, AWS WAF, Amazon Q Developer และ AWS CloudShell พร้อมจุดที่ออกสอบบ่อย กับดักข้อสอบ และตารางเปรียบเทียบ เน้นจดจำว่า \"เมื่อไรเลือกใช้บริการใด\"",
  "readMin": 28,
  "sections": [
    {
      "id": "overview",
      "no": "01",
      "title": "ภาพรวม: ทำไมต้องรู้จัก Other Services",
      "blocks": [
        {
          "type": "paragraph",
          "text": "หัวข้อ **Other Services** ในข้อสอบ DVA-C03 มักเป็นคำถามแนว **\"เลือกบริการให้ถูกกับ use case\"** มากกว่าถามรายละเอียดลึก กลยุทธ์คือจำให้ได้ว่าแต่ละบริการ **ทำหน้าที่อะไร** และ **เมื่อไรควรเลือกใช้** เพื่อตัด distractor ออกได้เร็ว"
        },
        {
          "type": "paragraph",
          "text": "รายการนี้คือสรุปสั้นๆ ว่าแต่ละบริการทำอะไร (รายละเอียดอยู่ในหัวข้อถัดไป) อ่านแล้วจะรู้ว่าโจทย์แบบไหนต้องนึกถึงบริการใด"
        },
        {
          "type": "bulletList",
          "items": [
            "**Amazon SES** = ส่งอีเมล (transactional = อีเมลที่ระบบส่งตามเหตุการณ์ เช่น ยืนยันออเดอร์ / marketing = อีเมลโปรโมตจำนวนมาก) ด้วย SMTP หรือ API",
            "**Amazon OpenSearch** = search & analytics, log analytics, full-text search",
            "**Amazon Athena** = serverless SQL query บน S3 จ่ายตามข้อมูลที่ scan (serverless = ไม่ต้องดูแล server เอง)",
            "**Amazon MSK** = managed Apache Kafka (Kafka = ระบบส่งข้อความ/stream ข้อมูลแบบโอเพนซอร์ส) ทางเลือกแทน Kinesis",
            "**ACM** (AWS Certificate Manager) = ขอและต่ออายุ TLS certificate (ใบรับรองสำหรับ HTTPS) ฟรี ใช้กับ ALB/CloudFront/API GW",
            "**Amazon Macie** = ML หา/ปกป้อง PII (ข้อมูลส่วนบุคคล เช่น เลขบัตร) ใน S3",
            "**AWS AppConfig** = feature flags (สวิตช์เปิด/ปิดฟีเจอร์) & config แยกจากโค้ด + gradual rollout (ค่อยๆ ปล่อยทีละส่วน)",
            "**AWS WAF** = Layer-7 firewall (ตรวจเนื้อหา HTTP request) กัน SQLi (SQL injection)/XSS/rate-based บน CloudFront/ALB/API GW",
            "**Amazon Q Developer** (เดิม CodeWhisperer) = AI coding assistant ใน IDE/CLI/console",
            "**AWS CloudShell** = shell บน browser พร้อม AWS CLI ที่ authenticate แล้ว"
          ]
        },
        {
          "type": "heading",
          "text": "กลยุทธ์ทำข้อสอบ: จับ keyword"
        },
        {
          "type": "paragraph",
          "text": "เมื่อเจอคำถาม ให้หา keyword ใน scenario แล้วจับคู่กับบริการ จะตัดตัวเลือกที่ไม่เกี่ยวออกได้เร็ว ตารางจับคู่ด้านล่างนี้ใช้ได้ทันที"
        },
        {
          "type": "bulletList",
          "items": [
            "เห็น **\"email\"** = SES",
            "เห็น **\"full-text search / log analytics\"** = OpenSearch",
            "เห็น **\"query S3 with SQL / serverless\"** = Athena",
            "เห็น **\"Kafka\"** = MSK",
            "เห็น **\"TLS certificate\"** = ACM",
            "เห็น **\"PII / sensitive data in S3\"** = Macie",
            "เห็น **\"feature flag\"** = AppConfig",
            "เห็น **\"SQL injection / XSS / rate limit ต่อ IP\"** = WAF",
            "เห็น **\"AI code suggestions\"** = Q Developer",
            "เห็น **\"CLI บน browser\"** = CloudShell"
          ]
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
          "text": "**Amazon SES** คือบริการส่งและรับอีเมลแบบ fully managed (AWS ดูแลเซิร์ฟเวอร์อีเมลให้ทั้งหมด) นักพัฒนาใช้เมื่อแอปต้องส่งอีเมลหาผู้ใช้"
        },
        {
          "type": "heading",
          "text": "SES ส่งอะไรได้ และส่งอย่างไร"
        },
        {
          "type": "bulletList",
          "items": [
            "ส่งได้ทั้ง **transactional emails** (เช่น order confirmation, password reset) และ **marketing/bulk emails**",
            "ส่งผ่าน **SMTP** หรือ **AWS SDK/API** ก็ได้",
            "มีเครื่องมือช่วยให้อีเมลไม่ตกกล่องสแปม (deliverability) เช่น **DKIM, SPF** (วิธียืนยันว่าอีเมลมาจากผู้ส่งจริง), reputation dashboard, **configuration sets** (ชุดการตั้งค่าที่ใช้ติดตามผลการส่ง)"
          ]
        },
        {
          "type": "heading",
          "text": "ติดตามผลและข้อกำหนดก่อนส่ง"
        },
        {
          "type": "bulletList",
          "items": [
            "รับ feedback **bounces** (ส่งไม่ถึง), **complaints** (ผู้รับกดรายงานสแปม), **deliveries** (ส่งถึงแล้ว) ผ่าน SNS/EventBridge ได้",
            "รองรับ **dedicated IP** (IP เฉพาะของเราคนเดียว) สำหรับ sender ที่ส่งปริมาณสูง",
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
          "type": "heading",
          "text": "SES รับอีเมล"
        },
        {
          "type": "bulletList",
          "items": [
            "**SES รับอีเมลได้ด้วย**: ตั้ง **receipt rule** (กฎว่าอีเมลที่เข้ามาให้ทำอะไรต่อ) ให้ส่งเข้า **S3**, **SNS**, **Lambda** (แนะนำให้เขียนลง S3 ก่อน แล้วค่อยเรียก Lambda), เพิ่ม header หรือ bounce กลับ"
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
          "text": "**Amazon OpenSearch Service** คือ managed **search & analytics engine** (เครื่องมือค้นหาและวิเคราะห์ข้อมูล) ใช้เมื่อ database ปกติค้นหาแบบยืดหยุ่นไม่ได้"
        },
        {
          "type": "heading",
          "text": "OpenSearch คืออะไร"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ทำ **full-text search**, **log analytics** และ **operational analytics**",
            "มี **OpenSearch Dashboards** ไว้ทำกราฟ (เดิมคือ Kibana)",
            "ไม่รองรับ SQL ในตัว (เปิดได้ผ่าน plugin)",
            "ชื่อเดิมของบริการคือ Amazon Elasticsearch Service"
          ]
        },
        {
          "type": "heading",
          "text": "จุดเด่นเมื่อเทียบกับ DynamoDB"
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
          "type": "heading",
          "text": "Pattern การส่งข้อมูลเข้า OpenSearch"
        },
        {
          "type": "paragraph",
          "text": "OpenSearch ไม่ได้ดึงข้อมูลเอง ต้องมีตัวส่งข้อมูลเข้า (index = จัดเก็บให้ค้นหาได้) 4 แบบนี้ออกสอบบ่อย: real time = ทันที, near real time = มีหน่วงเล็กน้อย"
        },
        {
          "type": "bulletList",
          "items": [
            "**DynamoDB -> OpenSearch**: เปิด DynamoDB Streams -> Lambda อ่าน stream แล้ว index เข้า OpenSearch. แอปอ่าน/เขียนปกติกับ DynamoDB และ search ที่ OpenSearch",
            "**CloudWatch Logs -> OpenSearch (real time)**: ตั้ง **subscription filter** ส่ง log ไป Lambda ที่ AWS จัดการให้ แล้ว Lambda เขียนเข้า OpenSearch",
            "**CloudWatch Logs -> OpenSearch (near real time)**: subscription filter ส่ง log ไป **Amazon Data Firehose** แล้ว Firehose ส่งต่อเข้า OpenSearch (Firehose พักข้อมูลเป็นก้อนก่อนส่ง จึงช้ากว่าเล็กน้อย)",
            "**Kinesis Data Streams -> OpenSearch**: ใช้ Lambda อ่าน stream (real time) หรือใช้ Firehose อ่านจาก stream (near real time) และให้ Firehose เรียก Lambda แปลงข้อมูลก่อนส่งได้"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้า scenario บอกว่ามีข้อมูลใน **DynamoDB** (DynamoDB Streams = สตรีมการเปลี่ยนแปลงของตาราง) แต่ต้อง **search แบบ full-text/partial** คำตอบมักเป็น DynamoDB Streams trigger Lambda เพื่อ index เข้า **OpenSearch** แล้ว search ที่ OpenSearch",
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
          "text": "**Amazon Athena** เป็น query service แบบ **serverless**. เขียน **SQL มาตรฐาน** (engine Presto/Trino) ไปถามข้อมูลที่อยู่ใน **Amazon S3** ได้เลย ไม่ต้อง load เข้า database ก่อน และไม่ต้องดูแล server"
        },
        {
          "type": "heading",
          "text": "ราคาและรูปแบบข้อมูล"
        },
        {
          "type": "bulletList",
          "items": [
            "**Pricing**: จ่ายตามปริมาณข้อมูลที่ **scan** (ประมาณ **$5 ต่อ TB** scanned)",
            "รองรับไฟล์ CSV, JSON, ORC, **Parquet**, Avro (Parquet/ORC = ไฟล์แบบเก็บเป็นคอลัมน์ อ่านเฉพาะคอลัมน์ที่ query จึง scan น้อย)",
            "ใช้ **AWS Glue Data Catalog** เก็บ schema/metadata (คำอธิบายว่าตารางมี column อะไร ไฟล์อยู่ที่ไหน)",
            "นิยมต่อกับ **Amazon QuickSight** (บริการทำ dashboard) เพื่อทำ dashboards/visualizations",
            "ใช้วิเคราะห์ **VPC Flow Logs, CloudTrail logs, ALB logs** ใน S3",
            "อย่ามีไฟล์เล็กจำนวนมาก: ไฟล์เล็กเพิ่ม overhead ตอนวางแผน query และเปิดไฟล์ รวมเป็นไฟล์ที่ใหญ่ขึ้น (ราว **128 MB** ตามที่ docs แนะนำ) โดยเฉพาะกับ Parquet/ORC"
          ]
        },
        {
          "type": "heading",
          "text": "Federated Query"
        },
        {
          "type": "paragraph",
          "text": "ปกติ Athena อ่านได้แต่ S3 แต่ถ้าข้อมูลอยู่ที่อื่น ใช้ Federated Query:"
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
          "body": "เพราะ Athena คิดเงินตามข้อมูลที่ scan จึงต้องทำให้ scan น้อยลง: ใช้ **columnar format** เช่น **Apache Parquet หรือ ORC**, ทำ **data compression**, และ **partition** ข้อมูล (เช่นแบ่งตามวันที่) เพื่อให้ scan ข้อมูลน้อยลง = จ่ายน้อยลง",
          "title": "ลดราคา Athena (ออกสอบบ่อยมาก)"
        },
        {
          "type": "heading",
          "text": "Partition ใน S3 ทำงานยังไง"
        },
        {
          "type": "paragraph",
          "text": "**Partition** = แบ่งโฟลเดอร์ใน S3 ตามค่า column เพื่อให้ Athena เลือกอ่านเฉพาะโฟลเดอร์ที่ต้องการ"
        },
        {
          "type": "bulletList",
          "items": [
            "ตัวอย่าง: `s3://my-bucket/logs/year=2026/month=12/day=15/`",
            "ถ้า query ใส่ `WHERE year=2026 AND month=12` Athena จะอ่านเฉพาะโฟลเดอร์ที่ตรง ไม่ scan ทั้งหมด จึงเร็วและถูกลง",
            "ใช้คู่กับ Parquet/ORC (columnar) และบีบอัดไฟล์ (gzip, snappy, zstd ฯลฯ)"
          ]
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
          "text": "**Amazon MSK** คือ **fully managed Apache Kafka** (Kafka = ระบบโอเพนซอร์สสำหรับส่ง stream ข้อมูล/ข้อความ ทำงานคล้าย Kinesis)"
        },
        {
          "type": "heading",
          "text": "MSK ใช้เมื่อไร"
        },
        {
          "type": "bulletList",
          "items": [
            "รัน Kafka clusters บน AWS ได้โดยไม่ต้องดูแล broker เอง",
            "เหมาะมากกับการ **migrate** workload ที่ใช้ Kafka อยู่แล้ว เพราะใช้ **Kafka API และ tooling เดิม** ได้ทันที",
            "มี **MSK Serverless** ให้เลือกด้วย"
          ]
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
              "default **1 MB** ต่อ record แต่ปรับเพิ่มได้ถึง **10 MiB** (เดิม hard limit 1 MB)",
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
          "body": "ข้อสอบชอบถามว่า message ขนาดใหญ่ควรใช้อะไร: Kinesis มีเพดานตายตัว ส่วน MSK ปรับ config ให้ใหญ่กว่านั้นได้ (เลขอยู่ในรายการด้านล่าง)",
          "title": "กับดัก: ขนาด message"
        },
        {
          "type": "bulletList",
          "items": [
            "**Kinesis Data Streams** รองรับ record ได้สูงสุด **10 MiB** และขยายเกินนั้นไม่ได้ (**เดิม 1 MB** ข้อสอบเก่ายังอาจใช้ค่านี้)",
            "**MSK** default 1 MB แต่ปรับ config ให้ใหญ่กว่านั้นได้",
            "ถ้าต้องส่ง message ใหญ่กว่าเพดานของ Kinesis คำตอบคือ MSK"
          ]
        },
        {
          "type": "heading",
          "text": "การเข้ารหัสและการ consume ด้วย Lambda"
        },
        {
          "type": "bulletList",
          "items": [
            "**Encryption in transit** (เข้ารหัสข้อมูลระหว่างทาง): การสื่อสารระหว่าง client กับ broker ตั้งได้ 3 แบบ คือ **TLS only (default)**, **TLS + PLAINTEXT** หรือ **PLAINTEXT only** ส่วนระหว่าง broker ด้วยกันเข้ารหัสเป็น default (ปิดได้ตอนสร้าง cluster)",
            "ตอน consume จาก MSK ด้วย **Lambda** ใช้ event source mapping (ตัวที่ Lambda ใช้ poll แหล่งข้อมูลแล้วเรียกฟังก์ชันให้) และถ้าใช้ SASL/SCRAM หรือ mutual TLS ต้องเก็บ credential/certificate ไว้ใน **Secrets Manager** แล้วอ้างอิงใน mapping"
          ]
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
          "type": "heading",
          "text": "ชนิดของ certificate และการยืนยันโดเมน"
        },
        {
          "type": "bulletList",
          "items": [
            "**Public certs ฟรี** + **auto-renewal** อัตโนมัติ",
            "ตรวจสอบความเป็นเจ้าของโดเมนด้วย **DNS validation** (เพิ่ม CNAME record ที่ ACM กำหนดใน DNS ของโดเมน — แนะนำ) หรือ email validation",
            "**AWS Private CA** (Private Certificate Authority = ผู้ออกใบรับรองที่องค์กรเป็นเจ้าของเอง): ออก **private certificates** สำหรับ internal services/IoT ที่ไม่ต้องการ public trust (มีค่าใช้จ่าย)"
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
          "type": "heading",
          "text": "การใช้งานจริงกับ ALB"
        },
        {
          "type": "bulletList",
          "items": [
            "**TLS termination ที่ ALB** (ถอดรหัส HTTPS ที่ ALB): ใส่ certificate ที่ ALB แล้ว EC2 หลัง ALB รับเป็น **HTTP ธรรมดา** ได้ (ลดภาระ EC2)"
          ]
        },
        {
          "type": "heading",
          "text": "การต่ออายุและข้อจำกัดของ ACM"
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
          "text": "**Amazon Macie** เป็น fully managed **data security & data privacy** service ช่วยตรวจว่าใน S3 bucket มีข้อมูลที่ไม่ควรหลุดอยู่หรือไม่"
        },
        {
          "type": "heading",
          "text": "Macie ทำอะไร"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **machine learning และ pattern matching** เพื่อ **ค้นหา จัดประเภท และปกป้อง sensitive data**",
            "เน้น **PII** (Personally Identifiable Information เช่น เลขบัตรประชาชน, credit card) ที่เก็บอยู่ใน **Amazon S3**"
          ]
        },
        {
          "type": "paragraph",
          "text": "เมื่อ Macie เจอข้อมูลอ่อนไหว ผลลัพธ์ส่งต่อให้ระบบอื่นจัดการได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "แจ้งเตือนเมื่อพบ **sensitive data** ผ่าน **EventBridge** (บริการ event bus ที่รับ event แล้วส่งต่อให้ target เช่น Lambda) เพื่อ automate การตอบสนอง",
            "เน้น **data ใน S3** เป็นหลัก"
          ]
        },
        {
          "type": "paragraph",
          "text": "บริการด้าน security 4 ตัวนี้ชื่อคล้ายกันและเป็นตัวหลอกในข้อสอบ ดูว่าแต่ละตัวตรวจ \"อะไร\":"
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
          "text": "**AWS AppConfig** (ส่วนหนึ่งของ AWS Systems Manager) ใช้จัดการ **feature flags** และ **application configuration** แยกจากโค้ด"
        },
        {
          "type": "heading",
          "text": "AppConfig ช่วยอะไร"
        },
        {
          "type": "bulletList",
          "items": [
            "เปลี่ยน config หรือเปิด-ปิด feature ได้โดยไม่ต้อง deploy โค้ดใหม่ และไม่ต้อง restart แอป",
            "จุดเด่น 2 อย่าง: **validate ก่อน deploy** และ **ค่อยๆ rollout (gradual / canary = ปล่อยให้คนกลุ่มเล็กก่อน)**"
          ]
        },
        {
          "type": "paragraph",
          "text": "ความสามารถด้านความปลอดภัยของการเปลี่ยน config ที่ AppConfig มีให้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Validation**: ตรวจ config ด้วย **JSON Schema** (กฎบอกรูปแบบข้อมูลที่ถูกต้อง) หรือ **Lambda function** ก่อน rollout",
            "**Deployment strategy**: ค่อยๆ rollout (linear/canary) ลดความเสี่ยง",
            "**Automatic rollback**: เมื่อ **CloudWatch Alarm** (สัญญาณเตือนจาก metric) trigger จะ rollback config อัตโนมัติ (ย้อนกลับค่าเดิม)",
            "ใช้กับ Lambda ได้ผ่าน **AppConfig Lambda extension** เพื่อ cache config ลด latency/cost"
          ]
        },
        {
          "type": "heading",
          "text": "Feature flag และการ deploy"
        },
        {
          "type": "bulletList",
          "items": [
            "**Feature flag** = สวิตช์เปิด/ปิดฟีเจอร์โดยไม่ deploy โค้ด เช่น เปิดหน้า checkout ใหม่ ถ้ามีปัญหาปิดได้ทันที. flag เก็บเป็นค่าใน AppConfig (`enabled` + attribute เสริม)",
            "**Deployment strategy** กำหนดว่าปล่อย config ให้แอปทีละกี่ % : แบบ **Linear** (เพิ่มเท่าๆ กันทุกก้าว) หรือ **Exponential** (เพิ่มเป็นทวีคูณ) ตัวอย่างสำเร็จรูป `AppConfig.Linear20PercentEvery6Minutes`",
            "**Bake time** = ช่วงเฝ้าดู **CloudWatch alarm** หลัง deploy ถึง 100% แล้ว. ถ้า alarm ดัง AppConfig จะ **rollback** ให้อัตโนมัติ (ต้องให้สิทธิ์ AppConfig อ่าน alarm)",
            "แอปที่ **poll** AppConfig จะได้ config ใหม่ตามรอบที่ strategy กำหนด"
          ]
        },
        {
          "type": "heading",
          "text": "ดึง config มาใช้ (AppConfig Agent)"
        },
        {
          "type": "paragraph",
          "text": "แอปต้องไปดึง config จาก AppConfig เอง วิธีที่ง่ายที่สุดคือใช้ AppConfig Agent (โปรแกรมเล็กที่ poll และ cache config ให้) ดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Lambda**: เพิ่ม **AppConfig Agent Lambda extension** เป็น layer (ชุดโค้ดเสริมที่แนบกับฟังก์ชัน)",
            "ฟังก์ชันเรียก HTTP ไปที่ `localhost:2772`",
            "extension เก็บ cache ในเครื่องและ poll AppConfig เบื้องหลัง",
            "default poll ทุก **45 วินาที** ปรับได้ด้วย env var `AWS_APPCONFIG_EXTENSION_POLL_INTERVAL_SECONDS`",
            "**EC2 / ECS / EKS / on-premises**: ใช้ AppConfig Agent ตัวเดียวกัน (ECS/EKS รันเป็น sidecar container)",
            "หรือเรียก API ผ่าน SDK เอง: `StartConfigurationSession` แล้ว `GetLatestConfiguration` (service ชื่อ AppConfigData)"
          ]
        },
        {
          "type": "paragraph",
          "text": "บริการเก็บ config/secret มีหลายตัวและสับสนง่าย ตารางนี้ช่วยเลือกให้ถูกตามความต้องการ:"
        },
        {
          "type": "comparison",
          "headers": [
            "ต้องการ",
            "ใช้อะไร"
          ],
          "rows": [
            [
              "config แบบ dynamic หรือ feature flag ที่ rollout/rollback ได้อย่างปลอดภัย",
              "**AWS AppConfig**"
            ],
            [
              "ค่า config ง่ายๆ",
              "**SSM Parameter Store** (SecureString ถ้าเป็นค่าลับ)"
            ],
            [
              "secret ที่ต้อง rotate อัตโนมัติ",
              "**AWS Secrets Manager**"
            ],
            [
              "ค่าคงที่ที่แทบไม่เปลี่ยน",
              "**Lambda environment variables**"
            ],
            [
              "ค่าที่ต่างกันตาม stage ของ API",
              "**API Gateway stage variables**"
            ]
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
          "text": "**AWS WAF** เป็น **web application firewall ระดับ Layer 7 (HTTP/HTTPS)** คือ firewall ที่อ่านเนื้อหาของ HTTP request ไม่ใช่แค่ดู IP/port"
        },
        {
          "type": "heading",
          "text": "WAF ทำอะไร"
        },
        {
          "type": "bulletList",
          "items": [
            "ป้องกันเว็บแอป/API จากการโจมตีทั่วไป เช่น **SQL injection** (แอบแทรกคำสั่ง SQL ผ่าน input), **cross-site scripting (XSS)** (แอบแทรกสคริปต์ให้รันในเบราว์เซอร์ผู้ใช้), bot และการยิง request ถี่ผิดปกติ",
            "ตรวจ **เนื้อหาของ HTTP request** (IP, header, query string, body, URI)",
            "แล้วตัดสิน **Allow / Block / Count / CAPTCHA**"
          ]
        },
        {
          "type": "heading",
          "text": "WAF ติดตั้งกับอะไรได้บ้าง"
        },
        {
          "type": "paragraph",
          "text": "WAF ไม่ได้ทำงานลอยๆ ต้องผูก (associate) กับ resource ที่รับ HTTP traffic เหล่านี้:"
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
          "body": "**AWS WAF ติดตั้งกับ Network Load Balancer (NLB) ไม่ได้** เพราะ NLB ทำงานที่ Layer 4 (TCP/UDP) ไม่เห็น HTTP request"
        },
        {
          "type": "paragraph",
          "text": "เมื่อโจทย์บังคับให้ใช้ NLB หรือ EC2 ตรงๆ แต่ยังต้องการ WAF ให้แก้ด้วยการวางตัวอื่นคั่นหน้า:"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้าโจทย์ต้องการ WAF + fixed IP ให้ใช้ **Global Accelerator** (บริการที่ให้ static IP และส่ง traffic เข้าสู่ AWS) **หน้า ALB** (ติด WAF ที่ ALB) หรือวาง CloudFront ไว้ข้างหน้า",
            "ถ้าโจทย์บอก EC2 ตรงๆ ต้องมี ALB/CloudFront คั่นก่อน"
          ]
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
          "type": "paragraph",
          "text": "ชนิดของ rule ที่ใช้บ่อย (แต่ละ rule บอกว่าจะตรวจอะไรแล้วทำอะไร):"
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
          "type": "paragraph",
          "text": "WAF, Security Group/NACL และ Shield ป้องกันคนละระดับ ข้อสอบชอบสลับกัน ดูตารางนี้ (DDoS = โจมตีด้วย traffic ท่วมจนระบบล่ม):"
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
          "type": "heading",
          "text": "Exam pattern: จับ keyword เลือกบริการ"
        },
        {
          "type": "paragraph",
          "text": "เห็น keyword ในโจทย์ด้านซ้าย ให้เลือกบริการด้านขวา:"
        },
        {
          "type": "bulletList",
          "items": [
            "**\"SQL injection / XSS / block ตามประเทศ / rate limit ต่อ IP\"** = **AWS WAF**",
            "**\"DDoS\"** = **AWS Shield** (Advanced ถ้าต้องการ DRT/cost protection)",
            "**\"เปิด/ปิด port หรือ IP ระดับ instance/subnet\"** = Security Group / NACL",
            "ถ้าต้องการ **rate limit ต่อ client ของ API** ใน API Gateway อาจใช้ **usage plan throttling** ได้",
            "แต่ถ้าต้องการ block ตาม IP อัตโนมัติ = WAF rate-based rule"
          ]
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
          "text": "**Amazon Q Developer** คือ **generative AI coding assistant** ของ AWS (สร้างบน Amazon Bedrock = บริการ foundation model ของ AWS) ใช้ช่วยนักพัฒนาเขียนและแก้โค้ด"
        },
        {
          "type": "heading",
          "text": "ชื่อและประวัติ"
        },
        {
          "type": "bulletList",
          "items": [
            "ช่วยเขียน ทำความเข้าใจ และดูแลโค้ด/แอปบน AWS",
            "เมื่อ **เมษายน 2024** AWS รวม **Amazon CodeWhisperer** เข้ามาเป็นส่วนหนึ่งของ Amazon Q Developer",
            "ข้อสอบหรือแบบฝึกหัดเก่าอาจยังใช้ชื่อ **CodeWhisperer** ให้ถือว่าเป็นตัวเดียวกัน"
          ]
        },
        {
          "type": "heading",
          "text": "ใช้ได้ที่ไหน"
        },
        {
          "type": "paragraph",
          "text": "Q Developer เป็น plugin/ฟีเจอร์ที่เปิดใช้ได้ในหลายที่ที่นักพัฒนาทำงานอยู่ (IDE = โปรแกรมเขียนโค้ด):"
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
          "type": "paragraph",
          "text": "ความสามารถที่ออกสอบมักถูกถามเป็นชื่อฟีเจอร์ จำคู่ \"ชื่อ = ทำอะไร\" ให้ได้:"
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
          "type": "paragraph",
          "text": "Q Developer มี 2 แบบให้เลือก ต่างกันที่วิธี sign-in ค่าใช้จ่าย และการจัดการระดับองค์กร:"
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
          "type": "heading",
          "text": "Exam pattern: จับ keyword เลือกคำตอบ"
        },
        {
          "type": "paragraph",
          "text": "เห็น keyword ด้านซ้ายให้เลือกด้านขวา และระวังบริการชื่อคล้ายสองตัวท้ายรายการ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**\"AI coding companion / code suggestions ใน IDE\"** = **Amazon Q Developer** (หรือ CodeWhisperer ในข้อเก่า)",
            "**\"แสดง license ของโค้ดที่คล้าย open source\"** = **reference tracking**",
            "**\"อัปเกรด Java version อัตโนมัติ\"** = **code transformation**",
            "อย่าสับสนกับ **CodeGuru Reviewer** (ML code review ของ repo/pull request)",
            "อย่าสับสนกับ **Amazon Q Business** (AI assistant ตอบคำถามจากข้อมูลองค์กร ไม่ใช่ coding assistant)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "AWS ประกาศว่าจะยุติการ support **Amazon Q Developer IDE plugins** ในวันที่ **30 เมษายน 2027** และแนะนำให้ย้ายไปใช้ **Kiro** (AI IDE/agent ของ AWS) แต่ในขอบเขต DVA-C03 ปัจจุบันยังระบุ Amazon Q Developer อยู่"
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
          "text": "**AWS CloudShell** คือ **browser-based shell** ที่เปิดได้จาก AWS Management Console โดยตรง (ไอคอน terminal บนแถบด้านบน) สะดวกเมื่ออยากรัน CLI โดยไม่ต้องติดตั้งอะไรในเครื่อง"
        },
        {
          "type": "heading",
          "text": "สิทธิ์ที่ CloudShell ใช้"
        },
        {
          "type": "bulletList",
          "items": [
            "**pre-authenticated** ด้วย credentials ของ user/role ที่ login console อยู่",
            "จึงรัน AWS CLI ได้ทันที โดย **ไม่ต้อง configure access key**",
            "สิทธิ์ที่ได้ = สิทธิ์ IAM ของ principal นั้น"
          ]
        },
        {
          "type": "heading",
          "text": "เครื่องมือ พื้นที่เก็บไฟล์ และข้อจำกัด"
        },
        {
          "type": "bulletList",
          "items": [
            "**Preinstalled tools** (ติดตั้งมาให้แล้ว): AWS CLI v2, AWS SAM CLI, Python, Node.js, git, npm/pip, PowerShell, bash/zsh และ SDK ยอดนิยม",
            "**Persistent storage 1 GB ต่อ Region** ใน home directory (`$HOME`) เก็บข้ามเซสชันได้ (ข้อมูลถูกลบถ้าไม่ได้ใช้ CloudShell ใน Region นั้นนาน **120 วัน**) ส่วนไฟล์นอก `$HOME` หายเมื่อจบเซสชัน",
            "**ไม่มีค่าใช้จ่าย** สำหรับ CloudShell เอง (จ่ายเฉพาะ AWS resources ที่สั่งสร้าง/ใช้)",
            "**Upload / Download files** ผ่านเมนู Actions ได้ (หรือ copy ผ่าน S3 สำหรับไฟล์ใหญ่)",
            "**VPC environments**: สร้าง CloudShell ภายใน VPC (เลือก subnet + security group) เพื่อเข้าถึง resource ใน private subnet ได้ — แต่ **ไม่มี persistent storage**",
            "Session จบเมื่อ **ไม่มีการใช้งานราว 20–30 นาที** และเซสชันยาวสุดราว 12 ชั่วโมง; รันได้สูงสุด 10 shells พร้อมกันต่อ Region; ออก internet ขาออกได้ แต่ **ไม่มี inbound port / public IP**"
          ]
        },
        {
          "type": "heading",
          "text": "Exam pattern: จับ keyword เลือกคำตอบ"
        },
        {
          "type": "paragraph",
          "text": "โจทย์เกี่ยวกับ CloudShell มักถามเรื่องสิทธิ์และการเลือกให้ถูกบริการ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**\"รัน AWS CLI จาก browser ได้ทันทีโดยไม่ต้องติดตั้ง/ตั้งค่า credentials บนเครื่อง\"** = **AWS CloudShell**",
            "ถ้าคำสั่ง CLI ใน CloudShell ได้ **AccessDenied** ให้แก้ที่ **IAM permission ของ user/role ที่ login console** (ไม่ใช่รัน `aws configure` ใส่ access key)",
            "ถ้าต้องการ shell เข้า EC2 แบบไม่เปิด port 22 = **Systems Manager Session Manager** ไม่ใช่ CloudShell"
          ]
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
      "q": "An online store runs its backend on Lambda and DynamoDB. It must send order confirmation emails and password reset emails to tens of thousands of customers per day. The team needs reusable email templates, DKIM signing with the company's own domain, and bounce and complaint reports to track deliverability, and the team **does not want to manage its own mail servers**. Which service should the team use?",
      "options": [
        "Amazon SES, called through the SDK or the SMTP interface, with DKIM and a configuration set",
        "Amazon SNS email subscriptions that deliver messages through a topic, with message filtering enabled by email type",
        "Amazon WorkMail, with a system mailbox that sends all customer email through the WorkMail SMTP endpoint",
        "Amazon SQS, with a consumer on EC2 that reads the queue and sends email through a self-installed Postfix server"
      ],
      "answerIndex": 0,
      "explanation": "SES is a managed high-volume email service that supports templates, DKIM, and configuration sets with bounce and complaint events and metrics, with no mail server to maintain · SNS email subscriptions deliver raw messages to subscribers who confirm the subscription, with no templates or DKIM for your own domain, and they are not suited to transactional email to customers · WorkMail is a mailbox service for corporate employees, not a channel for high-volume sending · SQS with Postfix on EC2 puts the team back in the business of running a mail server, which violates the requirement"
    },
    {
      "q": "A marketing team has just created a new AWS account in the ap-southeast-1 Region and has configured Amazon SES and verified its domain. When the team sends promotional emails to thousands of real customers, only the addresses that were verified in advance receive them, and the daily sending quota is very low. The team needs to **send to any recipient** and get production-level quotas. What should the team do?",
      "options": [
        "Purchase a dedicated IP address for SES and complete the IP warm-up before sending email to all customers",
        "Submit a production access request to move the account out of the SES sandbox in that Region",
        "Create a configuration set with an SNS event destination so that SES lifts the restriction on unverified recipients",
        "Switch from the API to the SMTP interface, because SMTP has no recipient restriction for new accounts"
      ],
      "answerIndex": 1,
      "explanation": "A new SES account starts in the sandbox, which can send only to verified addresses or domains and has low quotas, so you must request production access in each Region · A dedicated IP helps with reputation but does not remove the sandbox, and the account is still restricted in who it can send to · A configuration set and SNS events help track sending results and have nothing to do with lifting the restriction · Sandbox restrictions apply to every sending channel, both API and SMTP, so changing the interface does not help"
    },
    {
      "q": "An insurance company stores millions of customer records in DynamoDB with `customerId` as the partition key. Call center staff need a search box where typing part of a name or address returns full-text and partial matches across all attributes, without knowing the `customerId`. The data changes throughout the day, and the search system must stay in sync automatically. How should the team design this?",
      "options": [
        "Create a global secondary index on each searchable attribute and use `Query` with `begins_with` on the text that is typed",
        "Use `Scan` with a `FilterExpression` that uses `contains` on every attribute, and enable parallel scan to speed it up",
        "Enable DynamoDB Streams, use Lambda to write the changes to Amazon OpenSearch Service, and have the application search OpenSearch",
        "Place DynamoDB Accelerator (DAX) in front of the table and have the application use `Query` through DAX for partial matching"
      ],
      "answerIndex": 2,
      "explanation": "DynamoDB does not provide full-text search on its own. Using Streams to send changes through Lambda into OpenSearch keeps the search index in sync with the data and supports full-text and partial matching · A GSI supports queries by its own key, and `begins_with` applies only to a sort key, so it cannot do partial matching across attributes, and a GSI on every attribute hits index limits and is expensive · Scan with a filter reads the whole table and consumes RCUs for all data read, so it is slow and costly with millions of items · DAX is a read cache for known keys and adds no search capability"
    },
    {
      "q": "A data engineering team stores ALB access logs in an S3 bucket as compressed files, several hundred GB per day. Analysts need to run SQL queries over historical data occasionally, a few times per week. They do not want to manage servers or load the data into a database first, and they want to pay only when they run queries. Which service should the team choose?",
      "options": [
        "An Amazon Redshift provisioned cluster that loads the files with `COPY` so analysts can query them with SQL",
        "Amazon OpenSearch Service, with logs from S3 indexed into a domain and searched through Dashboards",
        "Amazon RDS for PostgreSQL, with logs imported into tables through the `aws_s3` extension and queried with SQL",
        "Amazon Athena, which queries data in S3 with standard SQL and charges based on the data scanned"
      ],
      "answerIndex": 3,
      "explanation": "Athena is a serverless query service that reads files in S3 directly with SQL, needs no data loading, and charges by the amount of data scanned, which suits occasional queries · A provisioned Redshift cluster incurs continuous charges and requires loading data with COPY, which does not meet the requirements · An OpenSearch domain stores data on nodes that are billed all the time and requires indexing first · RDS requires managing instances and storage for hundreds of GB per day, which adds overhead and high cost"
    },
    {
      "q": "An analytics team runs Athena queries every day against multi-terabyte clickstream data in JSON format stored in S3, with all files under a single prefix. Costs keep rising because every query scans the entire dataset, even though analysts are interested only in the previous day's data and a few columns. The team needs to **reduce the amount of data scanned** per query. What should the team do?",
      "options": [
        "Convert the data to compressed Parquet and partition it by date in the S3 prefix",
        "Add workgroup data usage controls that cancel queries scanning more than a threshold, and have users add `LIMIT` to every query",
        "Move older data to S3 Glacier Flexible Retrieval so that Athena queries are cheaper on the lower-priced tier",
        "Create an Athena Federated Query connector to S3 so that pushdown reduces the data scanned by each query"
      ],
      "answerIndex": 0,
      "explanation": "Parquet is a columnar format that reads only the columns used, compression reduces size, and date partitioning lets Athena skip irrelevant files, which directly reduces the data scanned · Data usage controls cut off or cancel queries that exceed a threshold but do not reduce what a normal query must scan, and `LIMIT` does not reduce the data scanned for most queries · S3 Glacier Flexible Retrieval is not a storage class Athena can read directly without a restore · Federated Query connects to data sources outside S3 and is not a way to reduce scanning of data in S3"
    },
    {
      "q": "A business intelligence team needs to run a single SQL statement that joins three data sources: Parquet files in S3, an `orders` table in Amazon RDS for MySQL, and a `sessions` table in DynamoDB. The reports are run occasionally. The team does not want to move the data or build an ETL process, and it wants a serverless approach. Which capability should the team use?",
      "options": [
        "Standard Athena with external tables registered in the Glue Data Catalog that point directly at RDS and DynamoDB",
        "Athena Federated Query, using data source connectors that run on AWS Lambda",
        "Amazon Redshift Spectrum with an external schema pointing at RDS and DynamoDB, joined through SQL",
        "An AWS Glue crawler that scans RDS and DynamoDB and creates tables in the Data Catalog for immediate Athena queries"
      ],
      "answerIndex": 1,
      "explanation": "Athena Federated Query uses connectors that run on Lambda to read from other sources such as RDS and DynamoDB and join them with S3 in a single SQL statement without moving data · Standard Athena external tables in the Glue Data Catalog point to data in S3, not RDS or DynamoDB · Redshift Spectrum works on data in S3 through an external schema and needs a Redshift cluster, so it is not serverless and does not read DynamoDB directly · A Glue crawler creates table metadata, but standard Athena still cannot read from RDS without a connector"
    },
    {
      "q": "A retail company runs Apache Kafka in its own data center, using Kafka Streams, several Kafka Connect connectors, and applications written with the standard Kafka client library. The team wants to migrate to AWS so that the existing applications keep working with the same Kafka API and tooling with minimal code changes, and the team does not want to manage brokers or ZooKeeper or apply patches itself. What should the team choose?",
      "options": [
        "Amazon Kinesis Data Streams, with the existing Kafka producers converted to send through the Kinesis Producer Library directly",
        "An Amazon SQS FIFO queue, with the existing Kafka client library connecting by pointing at the SQS endpoint",
        "Amazon MSK, a managed Apache Kafka service that works with the existing Kafka APIs and clients",
        "Apache Kafka that the team installs itself on EC2 with an Auto Scaling group and EBS, to keep full control as before"
      ],
      "answerIndex": 2,
      "explanation": "MSK is managed Apache Kafka, so the existing Kafka API, client libraries, and Kafka Connect work with very few changes, and AWS manages the brokers · Kinesis Data Streams has its own API, so the code must change to KPL/KCL or the SDK, which is not minimal change · SQS does not support the Kafka protocol, and Kafka client libraries cannot connect to it · Kafka on EC2 works, but the team must manage brokers, patching, and storage itself, which violates the requirement not to manage them"
    },
    {
      "q": "A medical imaging ingestion system must send records of about 15 MB each through a streaming platform to multiple consumers. The team is choosing between Kinesis Data Streams and Amazon MSK and is willing to change the service's configuration settings. The team needs to **actually be able to send records of this size**. What should the team choose?",
      "options": [
        "Kinesis Data Streams, with more shards added so that large records are spread across multiple shards",
        "Kinesis Data Streams, with a Service Quotas request to raise the maximum record size above 10 MiB",
        "Amazon MSK with no changes, because the default broker configuration already allows messages up to 20 MB",
        "Amazon MSK, with the broker and topic configuration adjusted to allow messages larger than the default"
      ],
      "answerIndex": 3,
      "explanation": "Kinesis Data Streams supports records up to 10 MiB (previously 1 MB) and this cannot be raised further, so a 15 MB record cannot be sent, while MSK can be configured to accept messages larger than the 1 MB default · Adding shards increases throughput and does not change the maximum size of a single record · The Kinesis record size limit is not a quota that can be raised through Service Quotas · The MSK default is about 1 MB, not 20 MB, so the configuration must be changed"
    },
    {
      "q": "A company serves its website through CloudFront with an ALB origin in the ap-southeast-1 Region. The team requested a public certificate from ACM in ap-southeast-1 for the domain `www.example.com` and validated it successfully. However, when configuring the alternate domain name on the CloudFront distribution, the certificate does not appear in the dropdown list. How should the team fix this?",
      "options": [
        "Request or import a new certificate in ACM in the us-east-1 Region for use with CloudFront",
        "Request a new certificate in ap-southeast-1 again, choosing email validation instead of DNS validation",
        "Export the certificate from ACM in ap-southeast-1 and import it directly into the CloudFront distribution through the console",
        "Change the CloudFront origin to the us-east-1 Region so that the ap-southeast-1 certificate can be used"
      ],
      "answerIndex": 0,
      "explanation": "CloudFront is a global service and uses only certificates from ACM in us-east-1, so the certificate must be requested or imported there · The validation method (email or DNS) has nothing to do with the Region of the certificate, so requesting again in the same Region still will not appear · ACM public certificates normally cannot be exported (except exportable certificates, which cost extra), and CloudFront does not accept a direct import from the console in this way · The origin's Region is unrelated to the Region of the certificate used for CloudFront's viewer-facing connections"
    },
    {
      "q": "A company's web application runs on multiple EC2 instances in an Auto Scaling group behind an Application Load Balancer. Customers connect over HTTPS using the company's domain. The team currently installs the certificate manually on every EC2 instance and once forgot to renew it, causing a certificate expiration. The team wants to reduce the effort of managing TLS and certificates on EC2 **as much as possible** and wants automatic renewal. What should the team do?",
      "options": [
        "Request an ACM public certificate, export it, and install it on every EC2 instance through the launch template's user data",
        "Install an ACM public certificate on the ALB HTTPS listener and have the EC2 instances accept HTTP from the ALB",
        "Import a certificate purchased from an external CA into ACM and attach it to the ALB, expecting ACM to renew it automatically",
        "Use AWS Private CA to issue a certificate for each EC2 instance and install them on a schedule with SSM Run Command"
      ],
      "answerIndex": 1,
      "explanation": "An ACM public certificate can be attached directly to an ALB and renews automatically, so TLS is terminated at the ALB and the EC2 instances need no certificate management at all · Even if a certificate can be exported (exportable certificates cost extra), it must be reinstalled manually at every renewal, which does not reduce the effort, whereas the ALB renews it automatically · A certificate imported into ACM is not renewed automatically and must be re-imported manually, so it does not solve the problem · Certificates from Private CA are not trusted by public customers' browsers and must still be installed on each instance"
    },
    {
      "q": "A team requests an ACM public certificate for `api.example.com` to attach to the ALB of a production service. The domain is managed in Route 53 in the same account. The team does not have anyone available to answer a confirmation email each time the certificate approaches expiration, and it wants ACM to renew the certificate without human action. Which domain ownership validation method should the team choose?",
      "options": [
        "Email validation that sends email to `admin@example.com`, with auto-forwarding to the team mailbox to reply automatically",
        "Email validation, with a Lambda function that responds to the confirmation link ACM sends each time the certificate nears expiration",
        "DNS validation, using the CNAME record that ACM creates in Route 53 and keeping it in place permanently",
        "DNS validation, but deleting the CNAME record after the certificate is issued to reduce the risk of a leftover record"
      ],
      "answerIndex": 2,
      "explanation": "DNS validation uses a CNAME record specified by ACM, and as long as the record remains, ACM automatically renews a certificate that is in use with an integrated service · Email validation requires a person to click the link in the email at renewal, and forwarding the email still requires someone to act · Using Lambda to respond to the link is not a recommended workflow and adds unnecessary complexity · If the CNAME is deleted, ACM cannot validate the domain for renewal, so the certificate is not renewed automatically and can expire"
    },
    {
      "q": "The compliance team at a fintech company finds that employees might upload files containing personal data, such as national ID numbers and bank account numbers, into hundreds of S3 buckets across the organization. The team wants a system that finds sensitive data in the file contents, produces findings, and sends events to EventBridge for alerting, **without writing its own scanning code**. Which service should the team use?",
      "options": [
        "Amazon GuardDuty with S3 protection, which detects suspicious S3 access behavior and classifies PII in file contents",
        "Amazon Inspector, which scans S3 buckets for vulnerabilities and classifies personal data in uploaded files",
        "An AWS Config rule that checks bucket configuration and classifies PII content in files through a managed rule",
        "Amazon Macie, which uses ML and pattern matching to discover sensitive data in S3 and sends findings to EventBridge"
      ],
      "answerIndex": 3,
      "explanation": "Macie is designed to discover sensitive data such as PII in S3 using ML and pattern matching, and it generates findings that can be sent to EventBridge with no code · GuardDuty S3 protection detects anomalous access activity and does not read file contents to classify PII · Inspector scans EC2 instances, container images, and Lambda functions for vulnerabilities, not S3 contents · AWS Config evaluates resource configuration and does not analyze file contents"
    },
    {
      "q": "A mobile app team runs its backend on Lambda and wants to turn feature flags on and off and change production configuration values without deploying new code. The team needs to validate the configuration with a JSON Schema before it is used, roll it out gradually to groups of users, and have the system roll back automatically if a CloudWatch alarm fires during the rollout. Which service should the team choose?",
      "options": [
        "AWS AppConfig, with a deployment strategy and a CloudWatch alarm configured as a monitor for automatic rollback",
        "SSM Parameter Store advanced tier, with a parameter policy that sets expiration and notification",
        "Lambda environment variables changed through an alias with weighted routing between the new and previous versions",
        "AWS Secrets Manager with rotation enabled through Lambda to change the configuration value and revert it when an alarm fires"
      ],
      "answerIndex": 0,
      "explanation": "AppConfig supports validators (JSON Schema or Lambda), deployment strategies that release gradually, and automatic rollback when a specified CloudWatch alarm fires, which meets every requirement · Parameter Store has no gradual rollout or alarm-based rollback, and parameter policies only handle expiration · Environment variables require publishing a new version, which is a deployment, and a weighted alias neither validates configuration nor rolls back based on alarms · Secrets Manager rotation is designed for credentials, not feature flags or staged rollouts"
    },
    {
      "q": "A game team's Lambda function reads feature flag values from AWS AppConfig by calling `GetLatestConfiguration` on every invocation. The function is invoked hundreds of times per second, which increases latency and the cost of the API calls. The team needs to **reduce latency and cost** while keeping AppConfig's rollout and rollback capabilities. What should the team do?",
      "options": [
        "Store the flags in Lambda environment variables and update them through a new function deployment each time they change",
        "Add the AppConfig Lambda extension as a layer to cache the configuration in the execution environment",
        "Move the AppConfig call into the handler and cache it in a global variable with no refresh interval",
        "Configure provisioned concurrency for the function so that AppConfig API calls are faster on every invocation"
      ],
      "answerIndex": 1,
      "explanation": "The AppConfig Lambda extension retrieves and caches the configuration in the execution environment and refreshes it at an interval, which reduces API calls and per-invocation latency while still honoring AppConfig rollouts and rollbacks · Environment variables require deploying the function again to change values, which loses AppConfig's rollout and rollback · Caching in a global variable with no refresh interval serves stale values, does not pick up rollbacks promptly, and requires extra code · Provisioned concurrency reduces cold starts and does not reduce the number of AppConfig API calls"
    },
    {
      "q": "An e-commerce company's web application runs on EC2 behind an ALB and is being attacked with requests containing SQL injection in the query string and XSS in the body, and one IP address sends thousands of requests every 5 minutes. The team wants protection at the HTTP request level that can inspect request content, **without changing the application code**, and wants some prebuilt rules. What should the team use?",
      "options": [
        "An ALB security group that blocks the attacker's source IP ranges and restricts the open ports",
        "AWS Shield Advanced, which protects against DDoS and inspects HTTP request content to block SQL injection automatically",
        "An AWS WAF web ACL associated with the ALB, with managed rule groups and a rate-based rule",
        "A subnet network ACL that denies traffic matching SQL injection patterns in the request payload"
      ],
      "answerIndex": 2,
      "explanation": "AWS WAF operates at Layer 7, inspects HTTP request content, can be associated with an ALB, and provides managed rule groups for SQL injection and XSS plus rate-based rules that limit requests per IP, with no application changes · A security group works at the IP and port level and cannot see request content, so it cannot stop SQL injection · Shield protects against DDoS at the network and transport layers, and Shield Advanced provides more advanced DDoS protection but does not block SQL injection without WAF · A network ACL is stateless and checks IP, port, and protocol, not the payload"
    },
    {
      "q": "A company runs an HTTPS service that uses a Network Load Balancer (NLB) in front of EC2 instances, and its customers require that the service have static IP addresses they can allow-list. The security team also wants to add AWS WAF to block SQL injection, without changing the application running on EC2 and while still providing static IPs to customers. How should the team design this?",
      "options": [
        "Associate the WAF web ACL directly with the NLB, because the NLB supports Layer 7 HTTP request inspection",
        "Associate the WAF web ACL with each EC2 instance through an instance profile role that has WAF permissions",
        "Place CloudFront in front of the NLB and attach WAF to the distribution, giving customers CloudFront's static IPs",
        "Place AWS Global Accelerator in front of an ALB that has WAF attached, and forward traffic to the EC2 instances to get static IPs"
      ],
      "answerIndex": 3,
      "explanation": "WAF cannot be associated with an NLB because an NLB operates at Layer 4, so an ALB is needed as the attachment point, and Global Accelerator can provide static anycast IPs in front of the ALB · Associating WAF directly with an NLB is not supported · WAF is associated with supported resources such as ALB, CloudFront, API Gateway, and AppSync, not with EC2 instances through an instance profile · CloudFront uses a wide, changing range of IP addresses, so it does not provide static IPs that customers can reliably allow-list"
    },
    {
      "q": "A team provides a public API on an API Gateway REST API and needs to block users from certain countries that are on a legally prohibited list, and also to automatically block any IP that sends more than 2,000 requests within 5 minutes. The team wants to use AWS WAF associated with the API stage. Which rule types should the team use?",
      "options": [
        "A geo match rule for the countries and a rate-based rule to limit requests per IP",
        "IP set match rules for both cases, with the team manually adding the countries' IP ranges and the high-rate IPs to the sets",
        "Geo match rules for both cases, with a threshold on the number of requests per 5 minutes set in the geo condition",
        "A regex pattern set for the countries and a size constraint rule to limit requests per IP"
      ],
      "answerIndex": 0,
      "explanation": "A geo match rule decides based on the request's country of origin, and a rate-based rule counts requests per IP over a 5-minute window and blocks automatically when the threshold is exceeded, which matches both needs · IP sets must be updated manually and do not block automatically, and the team would also have to find each country's IP ranges · A geo match has no condition for counting requests over time, so it cannot implement rate limiting · A regex pattern set matches text patterns and a size constraint checks the size of a field, neither of which relates to country or request rate"
    },
    {
      "q": "A Java developer is writing a Spring Boot service in an IDE and wants an assistant that suggests code in real time while typing, helps upgrade the project from Java 8 to Java 17 in the same workflow, and scans the code for hardcoded credentials and vulnerabilities. It must be an AWS service that works inside the IDE. Which should the developer choose?",
      "options": [
        "Amazon CodeGuru Reviewer, which scans code in a repository during pull requests and offers inline suggestions in the IDE",
        "Amazon Q Developer, which provides inline suggestions, code transformation, and security scanning",
        "Amazon Q Business, which answers questions from internal company documents and acts as a coding assistant in the IDE",
        "AWS CloudShell, which opens a browser-based terminal with an AI assistant for upgrading Java code"
      ],
      "answerIndex": 1,
      "explanation": "Amazon Q Developer (formerly CodeWhisperer) offers inline code suggestions in the IDE, performs code transformation such as Java upgrades, and scans for vulnerabilities including hardcoded credentials in one tool · CodeGuru Reviewer analyzes code in repositories and pull requests to give recommendations, but it does not suggest code while typing and does not upgrade Java · Q Business is designed for question answering over internal company information, not as a coding assistant for developers · CloudShell is a browser-based shell with the CLI preinstalled and is not an AI assistant for writing or upgrading code"
    },
    {
      "q": "A company's legal team allows developers to use Amazon Q Developer but is concerned about licensing, because code suggestions might resemble open-source code used to train the model that carries license terms the company does not accept. The team wants the system to report the repository URL and license of similar code, or to not suggest such code at all. Which capability should the team use?",
      "options": [
        "Security scanning, which checks the license of suggested code and shows the repository URL of similar code",
        "Code transformation, which rewrites the suggested code enough to differ from the original so licensing is not a concern",
        "Reference tracking, which shows the repository URL and license, or a setting that blocks suggestions that have references",
        "Customization, which trains the model on internal repositories so suggestions never duplicate external public code"
      ],
      "answerIndex": 2,
      "explanation": "Reference tracking detects whether a suggestion resembles public code, shows the repository URL and license, and can be set to not suggest code that has a reference, which addresses the licensing concern · Security scanning finds vulnerabilities in code and does not check licenses or code origin · Code transformation is used to upgrade versions or convert code and does not release you from license obligations · Customization tailors suggestions to internal code but does not show origin or filter out code that resembles open source"
    },
    {
      "q": "A developer needs to quickly run AWS CLI commands to inspect resources in an account from a machine that does not have the CLI installed and where the user is not permitted to install software. The security team does not want additional user access keys created or credentials stored on the machine, and wants the commands to use the permissions of the user or role already signed in to the console. What should the developer use?",
      "options": [
        "AWS Cloud9, which opens a browser-based IDE and uses AWS managed temporary credentials enabled in the environment",
        "AWS Systems Manager Session Manager, which opens a browser shell and has the AWS CLI ready in every session",
        "Amazon EC2 Instance Connect Endpoint, which opens a browser terminal and automatically uses the user's credentials",
        "AWS CloudShell, launched from the console and pre-authenticated with the credentials of the signed-in principal"
      ],
      "answerIndex": 3,
      "explanation": "CloudShell launches from the console with the AWS CLI already installed and uses the credentials of the principal signed in to the console, with no access keys to create or enter · Cloud9 requires an environment (EC2) that must be created and incurs cost, and it runs with the environment's permissions, so it is not a one-click tool that meets the requirement · Session Manager opens a shell into an instance that has the SSM Agent, so it is a way to reach EC2 and not a standalone shell that uses the user's permissions for the CLI · EC2 Instance Connect Endpoint connects to instances in a VPC and does not provide a CLI that uses the user's permissions"
    },
    {
      "q": "A developer opens AWS CloudShell from the console using a federated role and runs `aws s3 ls`, which returns `AccessDenied`. The team suspects that CloudShell has no credentials and proposes extra configuration, while others are unsure whether the problem is permissions or networking. Where should the problem be fixed?",
      "options": [
        "Fix the IAM permissions of the role used to sign in to the console, because CloudShell uses that principal's permissions",
        "Run `aws configure` in CloudShell and enter the access key of an IAM user that has sufficient permissions",
        "Create a CloudShell VPC environment in a subnet of the account so that it has a network path to S3",
        "Add CloudShell persistent storage and place a credentials file in the home directory"
      ],
      "answerIndex": 0,
      "explanation": "CloudShell uses the credentials of the principal signed in to the console, so the permissions it gets equal the IAM policy of that role, and because `s3:ListAllMyBuckets` is missing it must be added to the role · Running `aws configure` with a long-term access key is an anti-pattern that increases risk and does not fix the root cause · A VPC environment is for reaching resources inside a VPC and does not change permissions, and AccessDenied is not a network problem · Persistent storage holds files in the home directory and does not grant new permissions, and keeping credentials in files is not recommended"
    },
    {
      "q": "An ops team needs shell access to several EC2 instances in a private subnet for administration. The instances have no public IP addresses, and a new security policy prohibits opening inbound port 22 and also rules out managing a bastion host and key pairs. Access must be auditable after the fact through CloudTrail and IAM. What should the team choose?",
      "options": [
        "EC2 Instance Connect, which pushes a temporary public key and opens security group port 22 to the ops team's IP addresses",
        "AWS Systems Manager Session Manager, which connects to instances through the SSM Agent without opening port 22",
        "AWS CloudShell in a VPC environment that connects over SSH directly to instances in the private subnet using a key pair",
        "A bastion host in a public subnet that allows port 22 only from the office IP and connects over SSH to the internal instances"
      ],
      "answerIndex": 1,
      "explanation": "Session Manager connects to an instance through the SSM Agent, which connects outbound to Systems Manager, so no inbound port, bastion, or key pair is needed and sessions can be recorded and audited through IAM and CloudTrail · Standard EC2 Instance Connect still uses SSH over port 22, which violates the policy · CloudShell is not a tool for SSH directly into EC2, and a VPC environment is for accessing internal resources and does not exempt you from using port 22 · A bastion host requires opening port 22 on the bastion and managing the machine and keys, which violates the requirements"
    },
    {
      "q": "A company has dozens of internal microservices and IoT devices that must authenticate each other using mutual TLS. The certificates are used only internally and do not need to be trusted by public browsers. The team wants to issue certificates on demand with its own validity periods and policies, and to be able to revoke them. Which service should the team choose?",
      "options": [
        "ACM public certificates, which are free and can be attached to internal services with automatic renewal",
        "AWS KMS asymmetric keys, which issue certificates to internal services and support mTLS natively",
        "AWS Private CA, which issues private certificates and has a monthly charge per CA and per certificate issued",
        "AWS Secrets Manager, which generates private keys and certificates with rotation for every internal service"
      ],
      "answerIndex": 2,
      "explanation": "AWS Private CA is a private certificate authority that issues internal certificates, lets you set policies and validity periods and revoke certificates, and supports mTLS between services and devices, with charges per CA and per certificate · ACM public certificates are issued for publicly validated domains, work only with integrated services, and are not suitable for internal service or device identity · KMS asymmetric keys store and use keys for signing and encryption but do not act as a CA that issues certificates · Secrets Manager stores and rotates secrets and does not issue certificates"
    },
    {
      "q": "The support team at an e-commerce company wants to receive customer emails sent to `support@example.com` and have Lambda process the content and attachments to create tickets, **without losing any email**, even though some emails have attachments of several MB. The domain is already verified in SES. How should SES be configured, following the recommended approach?",
      "options": [
        "Set a receipt rule to invoke Lambda directly with the whole email as the event payload and have Lambda process it immediately",
        "Set a receipt rule to publish the email to an SNS topic and have Lambda subscribe to receive the email content from SNS",
        "Set an SES configuration set to store incoming email and forward it to Lambda automatically",
        "Set a receipt rule to store the email in S3 first, then trigger Lambda to read the email from S3"
      ],
      "answerIndex": 3,
      "explanation": "Storing the email in S3 first is the recommended pattern, because the content is persisted even if Lambda fails and Lambda can read it from S3 without payload size limits · The Lambda action passes only metadata and headers, not the email content, and does not store the email durably, so it still depends on an S3 action · The SES SNS action can deliver only small content (about 150 KB) and is not suitable for emails with large attachments · A configuration set is used for outgoing email to track events and is not used to receive or store incoming email"
    }
  ]
};

export default topic;
