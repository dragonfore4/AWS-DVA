import type { Topic } from "../types";

const topic: Topic = {
  "slug": "monitoring",
  "no": "16",
  "title": "Monitoring, Troubleshooting & Audit",
  "subtitle": "CloudWatch, EventBridge, X-Ray & CloudTrail",
  "category": "monitoring",
  "icon": "Activity",
  "summary": "Metrics, Logs, Alarms, EventBridge, X-Ray tracing และ CloudTrail audit ครบสำหรับ DVA-C02",
  "readMin": 11,
  "sections": [
    {
      "id": "cloudwatch-metrics",
      "no": "01",
      "title": "CloudWatch Metrics (Namespaces & Dimensions)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CloudWatch Metrics** คือบริการเก็บ **metrics** ของ AWS services ทุกตัว โดยจัดกลุ่มเป็น **namespace** (เช่น **AWS/EC2**, **AWS/Lambda**) แต่ละ metric มี **timestamp** และมี **dimensions** ได้สูงสุด **30 dimensions ต่อ metric** dimension คือคู่ name/value ที่ใช้ระบุ metric เจาะจง เช่น InstanceId, Environment"
        },
        {
          "type": "bulletList",
          "items": [
            "**Namespace** = ตู้เก็บ metrics ของแต่ละ service (custom namespace ต้องไม่ขึ้นต้นด้วย AWS/)",
            "**Dimension** = attribute ของ metric (เช่น InstanceId, InstanceType) สูงสุด 30 ต่อ metric",
            "**EC2 Detailed Monitoring** ส่ง metrics ทุก **1 นาที** (เสียเงินเพิ่ม) ส่วน default คือทุก **5 นาที**",
            "ใช้ Detailed Monitoring เมื่อต้องการ scale ASG ได้เร็วขึ้นด้วยข้อมูลถี่ขึ้น"
          ]
        },
        {
          "type": "heading",
          "text": "Custom Metrics & High Resolution"
        },
        {
          "type": "paragraph",
          "text": "สามารถส่ง **Custom Metrics** เข้า CloudWatch ผ่าน API **PutMetricData** ได้ เช่น RAM usage, จำนวนผู้ใช้ login (EC2 ไม่ส่ง memory metric ให้เอง ต้องส่งเอง) ค่า **StorageResolution** กำหนด resolution ได้ 2 แบบ"
        },
        {
          "type": "subCard",
          "title": "Standard Resolution",
          "desc": "ความละเอียด 60 วินาที (1 นาที) เป็นค่า default ของ custom metrics"
        },
        {
          "type": "subCard",
          "title": "High Resolution",
          "desc": "ความละเอียด 1 วินาที (StorageResolution=1) ค่าที่รองรับคือ 1 หรือ 60 วินาที ใช้สำหรับ metric ที่ต้องการ granularity สูง เสียเงินแพงกว่า"
        },
        {
          "type": "code",
          "text": "aws cloudwatch put-metric-data \\\n  --namespace \"MyApp/Performance\" \\\n  --metric-name \"PageLoadTime\" \\\n  --dimensions Environment=Prod,Server=web1 \\\n  --value 230 \\\n  --unit Milliseconds \\\n  --storage-resolution 1",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "EC2 **ไม่ส่ง memory (RAM) metric** ให้โดยอัตโนมัติ ถ้าโจทย์ถามวิธีดู memory usage ต้องติดตั้ง **CloudWatch Unified Agent** หรือส่ง custom metric เอง อย่าเลือกคำตอบที่บอกว่าดูได้จาก default EC2 metrics",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำตัวเลข: PutMetricData ยอมรับข้อมูลย้อนหลังได้ **2 สัปดาห์** และล่วงหน้า **2 ชั่วโมง**; high-resolution metric ใช้ได้กับ alarm ที่ period สั้น 10 หรือ 30 วินาที",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "cloudwatch-logs",
      "no": "02",
      "title": "CloudWatch Logs (Groups, Agent, Insights)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CloudWatch Logs** เก็บ log โดยจัดเป็นลำดับชั้น: **Log Group** (มักเป็นชื่อแอป) > **Log Stream** (instance/container/log file เดียวกัน) ตั้ง **retention** ได้ตั้งแต่ 1 วันถึงตลอดไป (never expire) ต่อ log group"
        },
        {
          "type": "heading",
          "text": "แหล่งที่มาของ Logs และ Agents"
        },
        {
          "type": "bulletList",
          "items": [
            "SDK, Elastic Beanstalk, ECS, Lambda, VPC Flow Logs, API Gateway, CloudTrail, Route 53 ส่ง log เข้า CloudWatch Logs ได้",
            "**CloudWatch Logs Agent** (รุ่นเก่า) ส่งได้แค่ logs",
            "**CloudWatch Unified Agent** (รุ่นใหม่ แนะนำ) ส่งทั้ง **logs และ system metrics** เช่น RAM, disk, processes, netstat",
            "EC2 ต้องมี **IAM Role** ที่อนุญาตให้ส่ง logs ไปยัง CloudWatch"
          ]
        },
        {
          "type": "heading",
          "text": "Metric Filters & Logs Insights & Export"
        },
        {
          "type": "bulletList",
          "items": [
            "**Metric Filter** = แปลง pattern ใน log ให้กลายเป็น CloudWatch metric (เช่น นับจำนวน ERROR) แล้วผูกกับ alarm ได้; ใช้ได้เฉพาะกับ log ที่เข้ามาหลังสร้าง filter (ไม่ย้อนหลัง)",
            "**CloudWatch Logs Insights** = query log แบบ interactive ด้วยภาษา query เฉพาะ (ไม่ใช่ real-time engine แต่เป็น query/analysis)",
            "**Export to S3** = batch ใช้ CreateExportTask อาจใช้เวลาถึง 12 ชั่วโมง จึงพร้อมให้ export (ไม่เหมาะกับ near-real-time)",
            "**Subscription Filter** = stream log แบบ real-time ไปยัง Kinesis Data Streams, Firehose, หรือ Lambda"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์ต้องการ **near-real-time** ส่ง log ไป S3 หรือ OpenSearch ต้องใช้ **Subscription Filter -> Amazon Data Firehose** ไม่ใช่ Export to S3 เพราะ Export to S3 เป็น batch ที่อาจดีเลย์ถึง 12 ชั่วโมง",
          "title": "กับดักข้อสอบ: Export S3 vs Subscription"
        },
        {
          "type": "code",
          "text": "fields @timestamp, @message\n| filter @message like /ERROR/\n| sort @timestamp desc\n| limit 20",
          "lang": "sql"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ต้องดู memory/disk บน EC2 -> Unified Agent; ต้องนับ pattern แล้ว alarm -> Metric Filter; ต้อง query log สืบสวน -> Logs Insights; ต้อง stream real-time -> Subscription Filter",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "heading",
          "text": "Encryption, Agent & Retention"
        },
        {
          "type": "bulletList",
          "items": [
            "**เข้ารหัส log group ด้วย KMS**: ตั้งตอนสร้าง (`create-log-group --kms-key-id`) หรือกับ group เดิมด้วย **`associate-kms-key`** เท่านั้น (**ตั้งผ่าน Console กับ group ที่มีอยู่แล้วไม่ได้**) และ CloudWatch Logs ต้องมีสิทธิ์ใช้ key",
            "**Unified CloudWatch Agent** เก็บ metric ระดับ OS เช่น **CPU, disk, disk IO, RAM, netstat, process, swap** และเก็บ config ไว้ส่วนกลางใน **SSM Parameter Store** ได้",
            "**EC2 basic monitoring** ส่ง metric ทุก 5 นาที  |  **detailed monitoring** ทุก 1 นาที"
          ]
        }
      ]
    },
    {
      "id": "cloudwatch-emf",
      "no": "03",
      "title": "CloudWatch Embedded Metric Format (EMF)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Embedded Metric Format (EMF)** คือรูปแบบ **structured JSON log** ที่ให้เราเขียน log ธรรมดาลง CloudWatch Logs แล้ว CloudWatch จะ **extract ค่าออกมาเป็น custom metrics ให้อัตโนมัติแบบ asynchronous** ไม่ต้องเรียก API **PutMetricData** เอง จึงไม่มี latency/network call เพิ่มใน code path และไม่ต้องกังวลเรื่อง API throttling"
        },
        {
          "type": "bulletList",
          "items": [
            "เหมาะมากกับ **AWS Lambda** — แค่ print JSON ลง stdout ก็เข้า CloudWatch Logs แล้วกลายเป็น metric (ไม่ต้องรอ PutMetricData ก่อน function จบ)",
            "บน EC2 / ECS / on-premises ส่ง EMF log ผ่าน **CloudWatch agent** ได้",
            "ใช้ไลบรารีช่วยสร้าง EMF ได้ เช่น **aws-embedded-metrics** (Node.js/Python/Java/.NET) หรือ **Powertools for AWS Lambda** (Metrics utility)",
            "Metadata ทั้งหมดอยู่ใต้ key `_aws` → `CloudWatchMetrics` ระบุ **Namespace**, **Dimensions**, **Metrics** (ชื่อ + Unit) ส่วนค่าจริงอยู่เป็น field ระดับบนของ JSON",
            "field อื่นที่ไม่ได้ประกาศเป็น metric/dimension (เช่น `requestId`) ยังอยู่ใน log ให้ค้นด้วย **Logs Insights** ได้ — ได้ทั้ง metric และ log context ที่ละเอียดในบรรทัดเดียว"
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"_aws\": {\n    \"Timestamp\": 1735689600000,\n    \"CloudWatchMetrics\": [\n      {\n        \"Namespace\": \"MyApp/Checkout\",\n        \"Dimensions\": [[\"Service\"]],\n        \"Metrics\": [\n          { \"Name\": \"Latency\", \"Unit\": \"Milliseconds\" }\n        ]\n      }\n    ]\n  },\n  \"Service\": \"checkout\",\n  \"Latency\": 120,\n  \"requestId\": \"a1b2c3\"\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์: \"Lambda ต้องส่ง custom metric จำนวนมากโดย**ไม่เพิ่ม latency** และไม่อยากเรียก PutMetricData แบบ synchronous\" → ตอบ **CloudWatch Embedded Metric Format (EMF)**",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "อย่าสับสนกับ **Metric Filter**: Metric Filter ต้องสร้าง pattern เพื่อนับ/ดึงค่าจาก log ทีละ filter ส่วน **EMF** ให้แอปประกาศ metric ไว้ใน log เองตั้งแต่ต้น (รองรับหลาย metric/dimension ในบรรทัดเดียว) ถ้าโจทย์บอกว่าแอปเขียน JSON ที่มี `_aws` อยู่แล้ว คือ EMF",
          "title": "กับดักข้อสอบ: EMF vs Metric Filter"
        }
      ]
    },
    {
      "id": "cloudwatch-contributor-insights",
      "no": "04",
      "title": "CloudWatch Contributor Insights",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CloudWatch Contributor Insights** วิเคราะห์ **log data** เพื่อสร้าง time series ที่แสดง **Top-N contributors** — ใครหรืออะไรที่มีผลต่อ performance ของระบบมากที่สุด เช่น **top talkers** ใน network, **IP ที่ยิง request หนักที่สุด**, URL ที่ error บ่อยสุด หรือ **partition key ใน DynamoDB ที่ถูก throttle มากที่สุด**"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้าง **rule** (JSON) ระบุ log group, รูปแบบ log (JSON หรือ CLF), **Keys** ที่ใช้จัดกลุ่ม contributor และวิธี aggregate (**Count** หรือ **Sum**)",
            "มี **built-in / sample rules** ให้ใช้ทันที เช่น DynamoDB (**most accessed keys**, **most throttled keys** — เปิดได้จาก DynamoDB console) และ **VPC Flow Logs** (top source/destination IP)",
            "ใช้ได้กับ log ของ AWS services (เช่น VPC Flow Logs, API Gateway access logs) และ log ของแอปเราเองใน CloudWatch Logs",
            "ผลลัพธ์แสดงใน dashboard และนำไปสร้าง **CloudWatch Alarm** ได้ (ผ่าน metric math `INSIGHT_RULE_METRIC`)"
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"Schema\": { \"Name\": \"CloudWatchLogRule\", \"Version\": 1 },\n  \"LogGroupNames\": [\"API-Gateway-Access-Logs*\"],\n  \"LogFormat\": \"JSON\",\n  \"Contribution\": {\n    \"Keys\": [\"$.ip\"],\n    \"Filters\": [{ \"Match\": \"$.status\", \"GreaterThan\": 499 }]\n  },\n  \"AggregateOn\": \"Count\"\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เจอคำว่า **top-N / top contributors / heaviest users / IP ที่ยิงหนักที่สุด / hot key ใน DynamoDB** → ตอบ **Contributor Insights** ไม่ใช่ Logs Insights (ซึ่งเป็น ad-hoc query) และไม่ใช่ X-Ray",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "cloudwatch-alarms-dashboards",
      "no": "05",
      "title": "CloudWatch Alarms & Dashboards",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CloudWatch Alarm** ใช้เพื่อ trigger การแจ้งเตือนจาก metric โดยมี 3 states: **OK**, **INSUFFICIENT_DATA**, และ **ALARM** ตั้งได้ทั้งจาก metric เดี่ยวหรือ math expression"
        },
        {
          "type": "heading",
          "text": "Alarm Actions & EC2 Recovery"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2 Action**: stop, terminate, reboot, หรือ **recover** instance",
            "**Auto Scaling Action**: เพิ่ม/ลด capacity",
            "**SNS Action**: ส่งข้อความไป SNS topic (แล้วต่อไป Lambda, SQS, email)",
            "**EC2 Instance Recovery** ใช้ StatusCheckFailed_System metric — instance ใหม่จะคง private/public IP, Elastic IP, metadata, placement group เดิม"
          ]
        },
        {
          "type": "heading",
          "text": "Composite Alarms"
        },
        {
          "type": "paragraph",
          "text": "**Composite Alarm** รวมหลาย alarm ด้วย logic **AND/OR** เพื่อลด alarm noise เช่น แจ้งเตือนเฉพาะเมื่อ CPU สูง **และ** network สูงพร้อมกัน ช่วยกรอง false alarm"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "อยาก test alarm ให้เข้า ALARM state ทันที ใช้ CLI: aws cloudwatch set-alarm-state --alarm-name myAlarm --state-value ALARM --state-reason testing",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์เป็น single EC2 instance ที่ system check fail และต้องการกู้คืนโดยคง IP เดิม -> ใช้ **CloudWatch alarm + EC2 recover action** ส่วน ASG เหมาะกับ scaling/replacement หลาย instance",
          "title": "กับดักข้อสอบ: Recover ต้องใช้ EC2 ไม่ใช่ ASG เสมอ"
        }
      ]
    },
    {
      "id": "cloudwatch-synthetics",
      "no": "06",
      "title": "CloudWatch Synthetics Canaries",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CloudWatch Synthetics** ให้สร้าง **canary** — script ที่รัน**ตาม schedule** (หรือรันครั้งเดียว) เพื่อจำลองพฤติกรรมผู้ใช้และตรวจสอบ **API, URL, website** อย่างต่อเนื่อง ช่วยให้รู้ปัญหา availability/latency **ก่อนลูกค้าเจอ** (proactive monitoring) แม้ไม่มี traffic จริงเข้ามา"
        },
        {
          "type": "bulletList",
          "items": [
            "เขียน script ด้วย **Node.js** หรือ **Python** — Node.js ใช้ **Puppeteer** (หรือ Playwright) ส่วน Python ใช้ **Selenium** ควบคุม headless Chrome",
            "canary รันเป็น Lambda ในบัญชีเรา เข้าถึง endpoint ภายใน **VPC** ได้",
            "เก็บ **screenshots**, HAR files และ logs ไว้ใน **S3** ใช้ debug ได้ว่าหน้าเว็บพังตรงไหน",
            "ส่ง metrics เช่น **SuccessPercent**, **Duration** เข้า CloudWatch → ผูก **CloudWatch Alarm** แจ้งเตือนผ่าน SNS หรือ trigger การแก้ไขอัตโนมัติ (เช่น สลับ DNS ไป Region สำรอง)"
          ]
        },
        {
          "type": "heading",
          "text": "Blueprints ที่มีให้"
        },
        {
          "type": "comparison",
          "headers": [
            "Blueprint",
            "ใช้ทำอะไร"
          ],
          "rows": [
            [
              "Heartbeat monitor",
              "โหลด URL แล้วเก็บ screenshot + HTTP status เช็คว่าเว็บยังขึ้นอยู่"
            ],
            [
              "API canary",
              "ทดสอบ REST API (read/write) ตรวจ response และ latency"
            ],
            [
              "Broken link checker",
              "ไล่ตรวจลิงก์ทั้งหมดในหน้าว่ามีลิงก์เสียหรือไม่"
            ],
            [
              "Visual monitoring",
              "เทียบ screenshot กับ baseline เพื่อจับหน้าเว็บที่เปลี่ยนผิดปกติ"
            ],
            [
              "Canary Recorder",
              "อัด action บน browser (Chrome extension) แล้วสร้าง script ให้"
            ],
            [
              "GUI workflow builder",
              "ทดสอบ flow หลายขั้นตอน เช่น login → กรอกฟอร์ม → submit"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์: \"ต้องการตรวจสอบ API/เว็บไซต์ทุก 5 นาทีโดยจำลองผู้ใช้ และเก็บ screenshot เมื่อหน้าเว็บพัง\" → ตอบ **CloudWatch Synthetics canary** ไม่ใช่ Route 53 health check (เช็คแค่ endpoint ตอบหรือไม่ ไม่ได้รัน user flow หรือเก็บ screenshot)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "eventbridge",
      "no": "07",
      "title": "Amazon EventBridge (ครอบคลุมเน้น)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon EventBridge** (เดิมชื่อ **CloudWatch Events**) คือ serverless event bus ที่ทำงานแบบ event-driven โดยจับ event แล้วส่งไป target ผ่าน **rule** ปัจจุบัน EventBridge เป็นชื่อใหม่ที่มีฟีเจอร์มากกว่า CloudWatch Events (ที่เป็น API/ชื่อเดิม)"
        },
        {
          "type": "heading",
          "text": "ประเภทของ Rule"
        },
        {
          "type": "subCard",
          "title": "Schedule / Cron Rule",
          "desc": "รัน task ตามเวลา เช่น cron(0 12 * * ? *) เรียก Lambda ทุกชั่วโมง หรือ rate(5 minutes)"
        },
        {
          "type": "subCard",
          "title": "Event Pattern Rule",
          "desc": "ตอบสนองต่อ event ที่ match pattern (JSON) เช่น เมื่อ EC2 instance เปลี่ยนเป็น state stopped ให้ trigger target"
        },
        {
          "type": "heading",
          "text": "Event Buses"
        },
        {
          "type": "bulletList",
          "items": [
            "**Default event bus** = event จาก AWS services",
            "**Partner event bus** = event จาก SaaS partners (เช่น Zendesk, Datadog)",
            "**Custom event bus** = event จากแอปของคุณเอง (PutEvents)",
            "Event bus แชร์ข้าม account ได้ผ่าน resource-based policy",
            "**Archive & Replay** เก็บ event ไว้ replay ภายหลังได้"
          ]
        },
        {
          "type": "heading",
          "text": "Schema Registry"
        },
        {
          "type": "paragraph",
          "text": "**Schema Registry** วิเคราะห์ event ใน bus เพื่อสร้าง schema (โครงสร้างข้อมูล) อัตโนมัติ และสร้าง **code bindings** สำหรับแอปคุณ ทำให้รู้ว่า event มี field อะไรบ้าง รองรับ versioning"
        },
        {
          "type": "code",
          "text": "{\n  \"source\": [\"aws.ec2\"],\n  \"detail-type\": [\"EC2 Instance State-change Notification\"],\n  \"detail\": {\n    \"state\": [\"stopped\", \"terminated\"]\n  }\n}",
          "lang": "json"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "CloudWatch Events (เดิม)",
            "EventBridge (ใหม่)"
          ],
          "rows": [
            [
              "Event bus",
              "มีแต่ default bus",
              "default + custom + partner bus"
            ],
            [
              "SaaS partner events",
              "ไม่รองรับ",
              "รองรับ"
            ],
            [
              "Schema Registry",
              "ไม่มี",
              "มี"
            ],
            [
              "Archive & Replay",
              "ไม่มี",
              "มี"
            ],
            [
              "สถานะ",
              "ชื่อ/API เดิม",
              "ชื่อแนะนำปัจจุบัน (superset)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "EventBridge และ CloudWatch Events ใช้ API เดียวกัน underlying เหมือนกัน แต่ถ้าโจทย์ถามถึง partner events, custom bus, schema registry หรือ replay ให้ตอบ **EventBridge** เสมอ",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ต้องการรัน Lambda เป็นรอบ (cron) แบบ serverless -> ใช้ **EventBridge Schedule Rule** ไม่ใช่ตั้ง cron บน EC2 และไม่ใช่ Step Functions",
          "title": "กับดักข้อสอบ: Schedule task"
        }
      ]
    },
    {
      "id": "eventbridge-pipes",
      "no": "08",
      "title": "Amazon EventBridge Pipes",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**EventBridge Pipes** ใช้ทำ **point-to-point integration** ระหว่าง source หนึ่งกับ target หนึ่ง โดยไม่ต้องเขียน glue code (เช่น Lambda ที่แค่อ่าน SQS แล้วส่งต่อ) โครงสร้างของ pipe คือ **Source → Filter (optional) → Enrichment (optional) → Target**"
        },
        {
          "type": "subCard",
          "title": "Source",
          "desc": "บริการที่ pipe **poll** ข้อมูลมาให้: **Amazon SQS**, **Kinesis Data Streams**, **DynamoDB Streams**, **Amazon MSK** / self-managed Apache Kafka และ **Amazon MQ** (ActiveMQ/RabbitMQ)"
        },
        {
          "type": "subCard",
          "title": "Filter",
          "desc": "ใช้ event pattern แบบเดียวกับ EventBridge rule กรองเฉพาะ event ที่ต้องการ — **จ่ายเงินเฉพาะ event ที่ผ่าน filter** จึงช่วยลด cost ของ enrichment/target"
        },
        {
          "type": "subCard",
          "title": "Enrichment",
          "desc": "เติมข้อมูลก่อนส่งต่อ ด้วย **Lambda**, **Step Functions** (Express workflow แบบ synchronous), **API Gateway** หรือ **API destination** (HTTP API ภายนอก) ถ้าเป็น batch จะรักษาลำดับ event ใน batch ไว้"
        },
        {
          "type": "subCard",
          "title": "Target",
          "desc": "ส่งไปได้หลายบริการ เช่น Lambda, Step Functions, SQS, SNS, Kinesis Data Streams, Amazon Data Firehose, ECS task, API destination หรือ **EventBridge event bus** และแปลงรูปแบบ payload ด้วย **input transformer** ได้"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "Event Bus + Rules",
            "EventBridge Pipes"
          ],
          "rows": [
            [
              "รูปแบบ",
              "many-to-many: หลาย publisher → หลาย rule → หลาย target",
              "point-to-point: 1 source → 1 target"
            ],
            [
              "การรับ event",
              "publisher ส่งเข้า bus เอง (PutEvents / AWS services)",
              "pipe **poll** จาก stream/queue ให้เอง"
            ],
            [
              "Enrichment ในตัว",
              "ไม่มี",
              "มี (Lambda, Step Functions, API GW, API destination)"
            ],
            [
              "Use case",
              "routing event ไปหลายปลายทาง, SaaS, schedule",
              "ต่อ SQS/Kinesis/DynamoDB Streams เข้ากับ service อื่นโดยไม่เขียน code"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์: \"อ่าน event จาก DynamoDB Streams / SQS / Kinesis, กรองเฉพาะบางรายการ, เติมข้อมูลจาก API แล้วส่งไป Step Functions **โดยเขียน code น้อยที่สุด**\" → ตอบ **EventBridge Pipes** ถ้าต้องกระจาย event เดียวไปหลายปลายทางตาม rule → ใช้ **event bus + rules** (Pipes ต่อเข้า event bus เป็น target ได้)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "xray-concepts",
      "no": "09",
      "title": "AWS X-Ray: Concepts & Tracing (เน้น)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS X-Ray** เป็นบริการ **distributed tracing** ช่วยวิเคราะห์และดีบัก microservices โดยติดตาม request ที่วิ่งผ่านหลาย service เห็นภาพรวมเป็น **Service Map** และหา bottleneck/error ได้ ใช้แทนการ debug ด้วย log กระจัดกระจาย"
        },
        {
          "type": "heading",
          "text": "Segments, Subsegments & Trace"
        },
        {
          "type": "bulletList",
          "items": [
            "**Trace** = end-to-end ของ request เดียวที่ประกอบจากหลาย segment",
            "**Segment** = ข้อมูลที่แต่ละ service/compute resource ส่งให้ X-Ray",
            "**Subsegment** = รายละเอียดย่อยภายใน segment เช่น call ไป DynamoDB, HTTP downstream",
            "**Service Map** = แผนภาพ visual ของ service ทั้งหมดและความสัมพันธ์"
          ]
        },
        {
          "type": "heading",
          "text": "Annotations vs Metadata"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "Annotations",
            "Metadata"
          ],
          "rows": [
            [
              "รูปแบบ",
              "key-value pairs",
              "key-value (object/array ซับซ้อนได้)"
            ],
            [
              "ใช้ filter/search ได้",
              "ได้ (indexed)",
              "ไม่ได้ (not indexed)"
            ],
            [
              "จุดประสงค์",
              "ใช้กรอง trace ใน console",
              "เก็บข้อมูลเพิ่มเติมที่ไม่ต้อง search"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**Annotations = ค้นหา/filter ได้ (indexed)** ส่วน **Metadata = ค้นหาไม่ได้** โจทย์มักถามว่าอยากกรอง trace ตาม customerId -> ต้องใช้ **Annotation** ไม่ใช่ metadata",
          "title": "กับดักข้อสอบสุดคลาสสิก"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำ X-Ray ต้องการ 2 อย่าง: (1) **instrument code** ด้วย X-Ray SDK และ (2) มี **IAM permissions** ที่ถูกต้องในการส่ง trace data ถ้า X-Ray ไม่ทำงาน ให้ตรวจ 2 ข้อนี้ก่อน",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "xray-daemon-integration",
      "no": "10",
      "title": "X-Ray: Daemon, Sampling & Integrations",
      "blocks": [
        {
          "type": "paragraph",
          "text": "X-Ray SDK ส่ง trace ไปยัง **X-Ray Daemon** (process ที่ listen UDP port **2000**) ซึ่งทำหน้าที่ buffer และส่ง batch ไปยัง X-Ray API การติดตั้ง daemon ต่างกันตาม compute"
        },
        {
          "type": "heading",
          "text": "การติดตั้ง Daemon ตาม Service"
        },
        {
          "type": "subCard",
          "title": "EC2 / On-premises",
          "desc": "ต้องติดตั้ง X-Ray daemon เอง และ instance ต้องมี IAM role ที่อนุญาต xray:PutTraceSegments"
        },
        {
          "type": "subCard",
          "title": "ECS",
          "desc": "รัน daemon เป็น sidecar container หรือ daemon set; Fargate ใช้ sidecar container"
        },
        {
          "type": "subCard",
          "title": "AWS Lambda",
          "desc": "เปิด Active Tracing ใน config; AWS จัดการ daemon ให้ ต้องมี IAM permission (AWSXRayDaemonWriteAccess) และ instrument ด้วย SDK"
        },
        {
          "type": "heading",
          "text": "Sampling Rules"
        },
        {
          "type": "paragraph",
          "text": "**Sampling Rules** ควบคุมว่าจะเก็บ trace กี่ % เพื่อลด cost และ overhead โดย default คือ **reservoir 1 request ต่อวินาที** บวกกับ **5% ของ request ที่เหลือ** ปรับ rules ได้โดยไม่ต้อง redeploy code (เปลี่ยนใน X-Ray console/API)"
        },
        {
          "type": "heading",
          "text": "ServiceLens"
        },
        {
          "type": "paragraph",
          "text": "**ServiceLens** รวม X-Ray traces + CloudWatch metrics + logs เข้าด้วยกัน ให้เห็น health และ performance ของ service ครบในที่เดียว"
        },
        {
          "type": "code",
          "text": "{\n  \"description\": \"Sample 10% with reservoir of 1/s\",\n  \"service_name\": \"*\",\n  \"http_method\": \"*\",\n  \"url_path\": \"*\",\n  \"fixed_target\": 1,\n  \"rate\": 0.1\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าต้องการเปลี่ยนอัตราการ sampling ในโปรดักชัน **ไม่ต้องแก้โค้ดหรือ redeploy** แค่แก้ sampling rule ผ่าน X-Ray console/API; อย่าเลือกคำตอบที่บอกให้ deploy ใหม่",
          "title": "กับดักข้อสอบ: ปรับ sampling ไม่ต้อง redeploy"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำ daemon ใช้ **UDP port 2000**; Lambda/Beanstalk จัดการ daemon ให้ แต่ EC2/ECS-Fargate ต้องตั้งเอง (sidecar); API Gateway รองรับ X-Ray tracing เปิดได้ที่ stage",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "heading",
          "text": "AWS Distro for OpenTelemetry (ADOT)"
        },
        {
          "type": "paragraph",
          "text": "**AWS Distro for OpenTelemetry (ADOT)** คือ distribution ของ **OpenTelemetry** (open standard) ที่ AWS ดูแลและรองรับ ใช้ instrument แอปเพื่อเก็บ **traces และ metrics** แทน X-Ray SDK ได้ จุดเด่นคือ instrument ครั้งเดียวแล้วส่งข้อมูลไปได้ **หลาย backend พร้อมกัน** — ทั้ง **AWS X-Ray**, CloudWatch และ partner/open-source เช่น Datadog, Jaeger, Prometheus ใช้ได้บน Lambda (ADOT Lambda layer), ECS/EKS, EC2"
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "OpenTelemetry vs X-Ray SDK",
          "body": "ปัจจุบัน AWS **แนะนำ OpenTelemetry (ADOT)** สำหรับการ instrument ใหม่ แต่เนื้อหา X-Ray SDK / daemon ข้างบนยังออกข้อสอบอยู่ ถ้าโจทย์ต้องการ **open standard / ไม่ผูกกับ vendor / ส่ง trace ไปทั้ง X-Ray และระบบอื่น** → ตอบ **ADOT**"
        },
        {
          "type": "heading",
          "text": "X-Ray APIs, Environment Variables & Integrations"
        },
        {
          "type": "bulletList",
          "items": [
            "**เขียนข้อมูล**: `PutTraceSegments` (ส่ง segment) และ `PutTelemetryRecords` (ส่ง telemetry) — policy **`AWSXRayDaemonWriteAccess`** รวมสิทธิ์เหล่านี้ให้",
            "**อ่านข้อมูล**: `GetServiceGraph`, `BatchGetTraces`, `GetTraceSummaries`, `GetTraceGraph`, `GetSamplingRules` — policy **`AWSXrayReadOnlyAccess`**",
            "**Annotations**: ใช้ทำ filter ได้ **สูงสุด 50 ต่อ trace**",
            "**Environment variables**: `AWS_XRAY_DAEMON_ADDRESS` (ที่อยู่ daemon, UDP 2000) และ `AWS_XRAY_CONTEXT_MISSING` (พฤติกรรมเมื่อไม่มี context)",
            "**บน ECS**: รัน X-Ray daemon เป็น **daemon container** (บน EC2) หรือ **sidecar container** (EC2 หรือ Fargate)  |  **บน Beanstalk**: เปิดด้วย option `XRayEnabled: true`"
          ]
        }
      ]
    },
    {
      "id": "cloudtrail",
      "no": "11",
      "title": "AWS CloudTrail (Audit & Governance)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS CloudTrail** บันทึก **API calls และ activity** ทั้งหมดใน account ตอบโจทย์ governance, compliance และ audit เปิดใช้ by default และเก็บ event history 90 วัน; ถ้าต้องการเก็บนานกว่านั้นต้องสร้าง **Trail** ส่งไป S3"
        },
        {
          "type": "heading",
          "text": "Management Events vs Data Events"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเภท",
            "Management Events",
            "Data Events"
          ],
          "rows": [
            [
              "บันทึกอะไร",
              "operations บน resources (เช่น CreateBucket, AttachRolePolicy)",
              "การเข้าถึงข้อมูลภายใน resource"
            ],
            [
              "ตัวอย่าง",
              "config security, network",
              "S3 GetObject/PutObject, Lambda Invoke"
            ],
            [
              "Default",
              "เปิดบันทึก",
              "ปิด (ปริมาณสูง เสียเงินเพิ่ม)"
            ],
            [
              "ปริมาณ",
              "ต่ำกว่า",
              "สูงมาก"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Insights, Integrity & Multi-region"
        },
        {
          "type": "bulletList",
          "items": [
            "**CloudTrail Insights** ตรวจจับ activity ผิดปกติ (unusual API call patterns) เช่น burst ของ IAM action หรือ resource provisioning ที่ผิดปกติ — เป็นฟีเจอร์เสริมที่ต้องเปิด",
            "**Log File Integrity Validation** ใช้ SHA-256 hashing + RSA signing พิสูจน์ว่า log file ไม่ถูกแก้ไข/ลบ",
            "**Multi-region Trail** จับ event จากทุก region (แนะนำเปิด)",
            "**Organization Trail** จับทุก account ใน AWS Organizations"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "โจทย์ถาม 'ใครลบ EC2 / ใครแก้ security group / ใครลบ S3 bucket' -> ใช้ **CloudTrail** (event history). ส่วนถ้าถาม 'ใคร GetObject ไฟล์ใน S3' ต้องเปิด **Data Events** ก่อน เพราะ default ไม่บันทึก",
          "title": "กับดักข้อสอบ: ใครลบ resource"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "แยกให้ออก: **CloudTrail = ใครทำอะไร (API audit)**, **CloudWatch = performance/metrics/logs (สุขภาพระบบ)**, **X-Ray = tracing request ข้าม service**, **Config = resource compliance/config history**",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "เก็บ event ใน console ได้ **90 วัน** ถ้าต้องการนานกว่านั้นให้ส่งไป **S3** แล้วใช้ **Athena** query",
            "**Management events** แยกเป็น **Read** และ **Write** ได้ ส่วน **data events** (เช่น S3 object-level, Lambda invoke) ต้อง **เปิดเอง**"
          ]
        }
      ]
    },
    {
      "id": "service-comparison",
      "no": "12",
      "title": "สรุปเปรียบเทียบ & เลือกบริการให้ถูก",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ส่วนนี้เป็นสรุปไว้ตัดสินใจเร็วในห้องสอบ โจทย์ DVA-C02 มักให้ scenario แล้วถามว่าควรใช้บริการไหน ความต่างของแต่ละบริการคือ keyword หลัก"
        },
        {
          "type": "comparison",
          "headers": [
            "ต้องการ",
            "บริการที่ถูก",
            "keyword โจทย์"
          ],
          "rows": [
            [
              "ดู metric/สุขภาพระบบ + RAM",
              "CloudWatch (Unified Agent)",
              "memory, disk, CPU, dashboard"
            ],
            [
              "ใครเรียก API / ลบ resource",
              "CloudTrail",
              "who, audit, compliance, deleted"
            ],
            [
              "trace request ข้าม microservices",
              "X-Ray",
              "latency bottleneck, distributed, service map"
            ],
            [
              "event-driven / cron serverless",
              "EventBridge",
              "react to event, schedule, partner SaaS"
            ],
            [
              "stream log real-time",
              "CloudWatch Logs Subscription",
              "near real-time, Kinesis/Firehose"
            ],
            [
              "query log สืบสวน",
              "CloudWatch Logs Insights",
              "search/analyze logs"
            ]
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "เห็นคำว่า **memory/RAM/disk บน EC2** -> CloudWatch **Unified Agent** + custom metric",
            "เห็นคำว่า **who/audit/compliance/หา root cause ว่าใครเปลี่ยน** -> **CloudTrail**",
            "เห็นคำว่า **distributed/latency/bottleneck ข้าม service** -> **X-Ray**",
            "เห็นคำว่า **react to / on event / cron / SaaS partner** -> **EventBridge**",
            "เห็นคำว่า **near real-time log to S3/OpenSearch** -> **Subscription Filter + Firehose**"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "อ่านโจทย์หา keyword ก่อนเลือกคำตอบ: 'who/audit' = CloudTrail, 'performance/metric' = CloudWatch, 'trace/microservice' = X-Ray, 'event/schedule' = EventBridge. การจับ keyword นี้แก้ได้เกินครึ่งของข้อในหัวข้อนี้",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ทีมต้องการ monitor memory utilization ของ EC2 instances ใน production ควรทำอย่างไร?",
      "options": [
        "ดูจาก CloudWatch default EC2 metrics ในหน้า console ได้ทันที",
        "ติดตั้ง CloudWatch Unified Agent บน instance เพื่อส่ง memory เป็น custom metric",
        "เปิด EC2 Detailed Monitoring แล้ว memory จะปรากฏอัตโนมัติ",
        "ใช้ CloudTrail เพื่อบันทึก memory usage"
      ],
      "answerIndex": 1,
      "explanation": "EC2 ไม่ส่ง memory metric ให้โดย default (hypervisor มองไม่เห็น RAM ภายใน OS) ต้องติดตั้ง CloudWatch Unified Agent ส่งเป็น custom metric. Detailed Monitoring แค่เปลี่ยน metric เป็นทุก 1 นาทีแต่ไม่เพิ่ม memory metric. CloudTrail ไว้ audit API ไม่เกี่ยวกับ performance."
    },
    {
      "q": "บริษัทต้องการ stream application logs จาก CloudWatch Logs ไปยัง Amazon OpenSearch แบบ near-real-time ควรใช้อะไร?",
      "options": [
        "Export logs to S3 ด้วย CreateExportTask แล้ว load เข้า OpenSearch",
        "สร้าง Subscription Filter ส่งไป Amazon Data Firehose ที่ deliver เข้า OpenSearch",
        "ใช้ CloudWatch Logs Insights query แล้ว export",
        "ใช้ Metric Filter แปลงเป็น metric แล้วส่งเข้า OpenSearch"
      ],
      "answerIndex": 1,
      "explanation": "Subscription Filter ทำ real-time streaming ของ log ไป Kinesis Data Streams/Firehose/Lambda ได้ เหมาะกับ near-real-time. Export to S3 เป็น batch ที่อาจช้าถึง 12 ชั่วโมง. Logs Insights ไว้ query ไม่ใช่ streaming. Metric Filter แปลงเป็น metric ไม่ใช่ส่ง raw log."
    },
    {
      "q": "Developer ต้องการกรอง X-Ray traces ตามค่า customerId เพื่อหา request ของลูกค้ารายหนึ่ง ควรเก็บ customerId แบบใด?",
      "options": [
        "เก็บเป็น Metadata เพราะ search ได้",
        "เก็บใน subsegment name",
        "เก็บเป็น Annotation เพราะ indexed และ filter/search ได้",
        "เก็บใน CloudWatch Logs แทน"
      ],
      "answerIndex": 2,
      "explanation": "Annotations เป็น key-value ที่ indexed ใช้ filter/search trace ใน X-Ray console ได้. Metadata ไม่ถูก index จึง search ไม่ได้ ใช้เก็บข้อมูลเพิ่มเติมเท่านั้น. นี่คือกับดักข้อสอบยอดฮิต."
    },
    {
      "q": "ต้องการลดอัตราการ sampling ของ X-Ray ใน production โดยไม่หยุด service ควรทำอย่างไร?",
      "options": [
        "แก้ sampling logic ในโค้ดแล้ว redeploy แอป",
        "แก้ sampling rule ผ่าน X-Ray console/API โดยไม่ต้อง redeploy",
        "ปิด X-Ray daemon ชั่วคราว",
        "ลด IAM permission ของ X-Ray"
      ],
      "answerIndex": 1,
      "explanation": "Sampling rules ของ X-Ray ปรับได้ผ่าน console/API แบบ centralized ไม่ต้องแก้โค้ดหรือ redeploy — แอปจะ poll rule ใหม่อัตโนมัติ. การ redeploy ไม่จำเป็นและเป็นตัวลวง."
    },
    {
      "q": "Security team ต้องการรู้ว่าใครเป็นคนลบ security group เมื่อวานนี้ ควรดูจากที่ไหน?",
      "options": [
        "CloudWatch Metrics",
        "X-Ray service map",
        "CloudTrail event history",
        "VPC Flow Logs"
      ],
      "answerIndex": 2,
      "explanation": "CloudTrail บันทึก API calls ทั้งหมด (รวม management events เช่น DeleteSecurityGroup) บอกได้ว่าใคร (identity) ทำอะไร เมื่อไหร่. CloudWatch ดู performance, X-Ray ดู tracing, VPC Flow Logs ดู network traffic ไม่ใช่ใครเรียก API."
    },
    {
      "q": "บริษัทต้องการตรวจสอบว่าใครเข้าถึง (GetObject) ไฟล์ใน S3 bucket ที่เก็บข้อมูลลับ จะเปิดอะไรใน CloudTrail?",
      "options": [
        "Management Events (เปิด default อยู่แล้ว)",
        "CloudTrail Insights",
        "Log File Integrity Validation",
        "Data Events สำหรับ S3 (object-level)"
      ],
      "answerIndex": 3,
      "explanation": "S3 object-level operations เช่น GetObject/PutObject เป็น Data Events ซึ่งปิดโดย default ต้องเปิดเอง (เสียเงินเพิ่มเพราะปริมาณสูง). Management Events ไม่บันทึก object-level access. Insights ตรวจ anomaly. Integrity Validation พิสูจน์ว่า log ไม่ถูกแก้."
    },
    {
      "q": "ต้องการรัน Lambda function ทุกวันเวลา 8 โมงเช้าแบบ serverless ควรใช้อะไร?",
      "options": [
        "ตั้ง cron job บน EC2 instance ที่เปิดทิ้งไว้",
        "CloudWatch Alarm ที่ trigger Lambda",
        "EventBridge Schedule Rule (cron expression) ที่ trigger Lambda",
        "SQS delay queue"
      ],
      "answerIndex": 2,
      "explanation": "EventBridge (CloudWatch Events) Schedule Rule รองรับ cron/rate expression เพื่อ trigger Lambda เป็นรอบแบบ serverless. การตั้ง cron บน EC2 ไม่ serverless และต้องดูแล instance. Alarm ใช้กับ metric threshold ไม่ใช่ตารางเวลา. SQS delay ไม่ใช่ scheduler."
    },
    {
      "q": "องค์กรต้องการรับ events จาก SaaS provider (เช่น Datadog) เข้ามาประมวลผลใน AWS ควรใช้ฟีเจอร์ใด?",
      "options": [
        "CloudWatch Events default bus",
        "SNS topic subscription",
        "EventBridge Partner Event Bus",
        "CloudTrail Insights"
      ],
      "answerIndex": 2,
      "explanation": "EventBridge รองรับ Partner Event Bus เพื่อรับ event จาก SaaS partners โดยตรง ซึ่ง CloudWatch Events (ชื่อเดิม) ทำไม่ได้ — มีแค่ default bus. นี่คือเหตุผลหลักที่ต้องตอบ EventBridge แทน CloudWatch Events."
    },
    {
      "q": "single EC2 instance เกิด system status check failure (ปัญหา hardware ฝั่ง AWS) ต้องการกู้คืนอัตโนมัติโดยคง private/public IP เดิม ควรทำอย่างไร?",
      "options": [
        "สร้าง CloudWatch Alarm บน StatusCheckFailed_System ที่มี EC2 recover action",
        "ใช้ Auto Scaling Group เพื่อ replace instance",
        "ใช้ CloudTrail trigger Lambda ให้ reboot",
        "ตั้ง X-Ray ตรวจจับแล้ว restart"
      ],
      "answerIndex": 0,
      "explanation": "CloudWatch Alarm + EC2 recover action กู้ instance เมื่อ system check fail โดยคง instance ID, private/public IP, Elastic IP, metadata, placement group. ASG จะ replace ด้วย instance ใหม่ (IP/ID เปลี่ยน) จึงไม่ตรงเงื่อนไขคง IP เดิม."
    },
    {
      "q": "ทีมต้องการ alert เฉพาะเมื่อ CPU สูง และ network สูงพร้อมกัน เพื่อลด false alarm ควรใช้อะไร?",
      "options": [
        "สร้าง alarm สองตัวแยกกันและส่ง SNS แยก",
        "Metric Filter",
        "Composite Alarm ที่รวมสอง alarm ด้วย logic AND",
        "Alarm ที่ period สั้นลง"
      ],
      "answerIndex": 2,
      "explanation": "Composite Alarm รวมหลาย alarm ด้วย AND/OR เพื่อ trigger เมื่อเงื่อนไขรวมเป็นจริง ช่วยลด alarm noise. การมี alarm แยกจะยิง notification ทุกตัวไม่กรองตามที่ต้องการ."
    },
    {
      "q": "ต้องการนับจำนวน log entry ที่มีคำว่า ERROR แล้วสร้าง alarm เมื่อเกิน threshold ควรใช้อะไร?",
      "options": [
        "CloudWatch Logs Insights query แล้วตั้ง alarm บนผลลัพธ์",
        "Subscription Filter ส่งไป Lambda นับเอง",
        "Export to S3 แล้วใช้ Athena",
        "Metric Filter แปลง pattern เป็น metric แล้วสร้าง CloudWatch Alarm"
      ],
      "answerIndex": 3,
      "explanation": "Metric Filter จับ pattern (ERROR) ใน log แล้วแปลงเป็น CloudWatch metric ซึ่งผูก alarm ได้โดยตรง — เป็นวิธีมาตรฐาน. Logs Insights ไม่สามารถตั้ง alarm บนผลลัพธ์ query โดยตรง. ตัวเลือกอื่นซับซ้อนเกินจำเป็น."
    },
    {
      "q": "X-Ray daemon รับ trace data จาก SDK ผ่าน protocol และ port ใด?",
      "options": [
        "TCP port 443",
        "UDP port 2000",
        "TCP port 2000",
        "UDP port 53"
      ],
      "answerIndex": 1,
      "explanation": "X-Ray SDK ส่ง segment ไป X-Ray daemon ผ่าน UDP port 2000 จากนั้น daemon batch แล้วส่งต่อไป X-Ray API ผ่าน HTTPS. จำตัวเลข UDP 2000 ไว้ให้ดี เป็นข้อสอบที่ถามตรงๆ ได้."
    },
    {
      "q": "Lambda function เปิด Active Tracing แล้วแต่ trace ไม่ปรากฏใน X-Ray สาเหตุที่เป็นไปได้มากที่สุดคือ?",
      "options": [
        "X-Ray ไม่รองรับ Lambda",
        "Execution role ของ Lambda ขาด permission ในการเขียน trace (เช่น AWSXRayDaemonWriteAccess)",
        "ต้องติดตั้ง X-Ray daemon เองบน Lambda",
        "ต้องเปิด CloudTrail Data Events ก่อน"
      ],
      "answerIndex": 1,
      "explanation": "Lambda จัดการ X-Ray daemon ให้เอง แต่ execution role ต้องมี permission เขียน trace (AWSXRayDaemonWriteAccess). X-Ray รองรับ Lambda เต็มที่. ไม่ต้องติดตั้ง daemon เองบน Lambda. CloudTrail ไม่เกี่ยวกับ X-Ray."
    },
    {
      "q": "บริษัทต้องการพิสูจน์ในการ audit ว่า CloudTrail log files ไม่ถูกแก้ไขหรือลบหลังจากบันทึก ควรใช้ฟีเจอร์ใด?",
      "options": [
        "Log File Integrity Validation (SHA-256 + signing)",
        "CloudTrail Insights",
        "S3 versioning เพียงอย่างเดียว",
        "Multi-region trail"
      ],
      "answerIndex": 0,
      "explanation": "Log File Integrity Validation ใช้ SHA-256 hashing และ digital signing สร้าง digest file ที่ใช้พิสูจน์ว่า log ไม่ถูก tamper. Insights ตรวจ anomaly ของ API. S3 versioning ช่วยกู้คืนแต่ไม่ใช่กลไกพิสูจน์ integrity ที่ออกแบบมาเฉพาะ. Multi-region คือ scope การเก็บ."
    },
    {
      "q": "CloudWatch high-resolution custom metric รองรับ storage resolution ค่าใดบ้าง?",
      "options": [
        "1 หรือ 60 วินาที",
        "5 หรือ 10 วินาที",
        "30 หรือ 300 วินาที",
        "60 หรือ 300 วินาที"
      ],
      "answerIndex": 0,
      "explanation": "Custom metric กำหนด StorageResolution ได้ 2 ค่า: 1 วินาที (high resolution) หรือ 60 วินาที (standard). High-resolution alarm รองรับ period 10 หรือ 30 วินาทีเพิ่มเติม."
    },
    {
      "q": "ทีมต้องการ visualize health, latency และ error ของ microservices หลายตัวพร้อม metrics และ logs ในที่เดียว ควรใช้อะไร?",
      "options": [
        "CloudWatch Dashboard เปล่า",
        "CloudTrail Insights",
        "VPC Flow Logs",
        "CloudWatch ServiceLens (รวม X-Ray traces + metrics + logs)"
      ],
      "answerIndex": 3,
      "explanation": "ServiceLens รวม X-Ray traces, CloudWatch metrics และ logs เข้าด้วยกัน เห็น health/performance ของ service ครบในมุมเดียว. Dashboard เปล่าไม่ได้รวม trace อัตโนมัติ. CloudTrail/Flow Logs เป็นคนละจุดประสงค์."
    },
    {
      "q": "ข้อใดอธิบายความสัมพันธ์ระหว่าง trace, segment, subsegment ใน X-Ray ได้ถูกต้อง?",
      "options": [
        "Trace = end-to-end request ประกอบด้วยหลาย segment และ segment มี subsegment ย่อย (เช่น call DynamoDB)",
        "Trace อยู่ภายใน segment และ segment อยู่ภายใน subsegment",
        "Segment และ subsegment เป็นสิ่งเดียวกัน",
        "Subsegment คือ request ทั้งหมด ส่วน trace คือรายละเอียดย่อย"
      ],
      "answerIndex": 0,
      "explanation": "Trace แทน end-to-end ของ request เดียวที่ประกอบจากหลาย segment (จากแต่ละ service/resource) และภายใน segment มี subsegment เป็นรายละเอียด downstream call เช่น DynamoDB หรือ HTTP. ลำดับชั้นคือ Trace > Segment > Subsegment."
    },
    {
      "q": "Default X-Ray sampling rule กำหนดค่าเริ่มต้นไว้อย่างไร?",
      "options": [
        "เก็บทุก request 100%",
        "เก็บ 50% ของทุก request",
        "Reservoir 1 request ต่อวินาที บวก 5% ของ request ที่เหลือ",
        "ไม่เก็บเลยจนกว่าจะตั้ง rule เอง"
      ],
      "answerIndex": 2,
      "explanation": "Default sampling rule ของ X-Ray คือ reservoir 1 req/วินาที (เก็บ request แรกในแต่ละวินาที) บวกกับ 5% ของ request ที่เหลือ เพื่อลด cost และ performance overhead ขณะยังเก็บตัวอย่างได้ครบทุกช่วงเวลา."
    },
    {
      "q": "ข้อใดคือเหตุผลหลักที่ควรเลือก EventBridge แทน CloudWatch Events (ชื่อเดิม)?",
      "options": [
        "EventBridge ถูกกว่ามากต่อ event",
        "CloudWatch Events ไม่รองรับ Lambda เป็น target",
        "EventBridge มี Schema Registry, custom/partner event bus และ Archive & Replay",
        "EventBridge ใช้ API คนละชุดที่ไม่เข้ากันกับของเดิม"
      ],
      "answerIndex": 2,
      "explanation": "EventBridge เป็น superset ของ CloudWatch Events เพิ่ม Schema Registry, custom/partner event bus และ Archive & Replay. ทั้งสองใช้ API พื้นฐานเดียวกัน (เข้ากันได้) ราคา event มาตรฐานใกล้เคียงกัน และ CloudWatch Events ก็รองรับ Lambda target อยู่แล้ว."
    },
    {
      "q": "ต้องการ export CloudWatch Logs ไป S3 เพื่อเก็บ archive ระยะยาว ข้อใดถูกต้องเกี่ยวกับ CreateExportTask?",
      "options": [
        "เป็น batch process อาจใช้เวลาถึง 12 ชั่วโมงก่อนข้อมูลพร้อมใน S3 จึงไม่เหมาะกับ near-real-time",
        "เป็น real-time streaming ใช้ได้ทันที",
        "ส่งข้อมูลเร็วกว่า Subscription Filter เสมอ",
        "ทำได้เฉพาะ log ที่ retention never expire"
      ],
      "answerIndex": 0,
      "explanation": "Export to S3 ผ่าน CreateExportTask เป็น batch ที่อาจดีเลย์ได้ถึง 12 ชั่วโมง จึงเหมาะกับ archive ไม่เหมาะกับ near-real-time (กรณีนั้นต้องใช้ Subscription Filter + Firehose). ไม่ได้จำกัดเฉพาะ log ที่ never expire."
    },
    {
      "q": "Developer สงสัยว่า request ที่ช้าเกิดจาก downstream service ใดในสถาปัตยกรรม microservices ควรใช้อะไร?",
      "options": [
        "CloudTrail เพื่อดู API call ทั้งหมด",
        "CloudWatch billing alarm",
        "Config rules",
        "X-Ray Service Map เพื่อดู latency และ bottleneck ของแต่ละ service"
      ],
      "answerIndex": 3,
      "explanation": "X-Ray Service Map แสดงภาพรวมของ service และความสัมพันธ์ พร้อม latency/error ของแต่ละ node ทำให้เห็น bottleneck ในระบบ distributed. CloudTrail ดู audit ไม่ใช่ performance tracing. Config ดู resource compliance."
    },
    {
      "q": "CloudTrail Insights ใช้ตรวจจับอะไร?",
      "options": [
        "ความถูกต้องของ log file ด้วย hashing",
        "Unusual API activity patterns เช่น burst ของ API call ที่ผิดปกติ",
        "Memory usage ของ EC2",
        "Trace ของ request ข้าม service"
      ],
      "answerIndex": 1,
      "explanation": "CloudTrail Insights วิเคราะห์ baseline ของ API call แล้วตรวจจับ activity ที่ผิดปกติ (เช่น spike ของ provisioning หรือ IAM action). การพิสูจน์ integrity คือ Log File Integrity Validation. Memory คือ CloudWatch. Trace คือ X-Ray."
    },
    {
      "q": "API Gateway ต้องการเปิด X-Ray tracing เพื่อตาม request ที่วิ่งจาก API GW ไป backend ควรทำอย่างไร?",
      "options": [
        "ติดตั้ง X-Ray daemon บน API Gateway เอง",
        "เปิด X-Ray tracing ที่ stage ของ API Gateway",
        "X-Ray ไม่รองรับ API Gateway",
        "ต้องใช้ CloudTrail แทน"
      ],
      "answerIndex": 1,
      "explanation": "API Gateway รองรับ X-Ray tracing โดยเปิดที่ระดับ stage ทำให้เห็น trace ตั้งแต่ API GW ไปยัง backend (Lambda ฯลฯ) ได้. ไม่ต้องติดตั้ง daemon เองบน managed service. CloudTrail ไม่ทำ distributed tracing."
    },
    {
      "q": "ต้องการเก็บ CloudTrail event history นานกว่า 90 วันเพื่อ compliance ควรทำอย่างไร?",
      "options": [
        "ขยาย event history เป็น 1 ปีในหน้า console",
        "เปิด CloudTrail Insights",
        "สร้าง Trail ที่ส่ง log ไปเก็บใน S3 bucket (และตั้ง lifecycle/Glacier ตามต้องการ)",
        "ใช้ CloudWatch Logs retention อย่างเดียว"
      ],
      "answerIndex": 2,
      "explanation": "Event history ใน console เก็บแค่ 90 วัน ถ้าต้องการเก็บนานกว่านั้นต้องสร้าง Trail ส่งไป S3 (เก็บได้ไม่จำกัดและทำ lifecycle ไป Glacier ได้). Insights เป็นการตรวจ anomaly ไม่ใช่ retention. แนะนำให้ trail เป็น multi-region ด้วย."
    },
    {
      "q": "ทีมมี Lambda function ที่อ่าน record จาก DynamoDB Streams แล้วกรองเฉพาะรายการ INSERT จากนั้นเรียก HTTP API ภายนอกเพื่อดึงข้อมูลลูกค้า และส่งผลต่อไปยัง Step Functions ทีมอยากลด glue code ให้มากที่สุด ควรใช้อะไร?",
      "options": [
        "EventBridge event bus พร้อม rule หลายตัว",
        "SNS topic พร้อม filter policy",
        "Amazon Data Firehose พร้อม Lambda transformation",
        "EventBridge Pipes: source DynamoDB Streams → filter → enrichment ด้วย API destination → target Step Functions"
      ],
      "answerIndex": 3,
      "explanation": "**EventBridge Pipes** ออกแบบมาสำหรับ point-to-point integration: poll จาก DynamoDB Streams ได้เอง, กรองด้วย event pattern, enrich ด้วย API destination/Lambda แล้วส่งไป Step Functions โดยไม่ต้องเขียน Lambda ตัวกลาง. Event bus ไม่ poll DynamoDB Streams เองและไม่มี enrichment ในตัว. SNS ไม่อ่าน DynamoDB Streams. Firehose เป็นการโหลดข้อมูลไป destination อย่าง S3 ไม่ใช่ Step Functions."
    },
    {
      "q": "ข้อใดอธิบายความแตกต่างระหว่าง EventBridge Pipes กับ EventBridge event bus + rules ได้ถูกต้อง?",
      "options": [
        "Pipes ใช้แทน event bus ได้ทุกกรณีรวมถึงรับ event จาก SaaS partner",
        "Event bus poll SQS ได้เอง ส่วน Pipes ต้องให้ producer เรียก PutEvents",
        "Pipes เป็น point-to-point (1 source → 1 target) poll จาก source เช่น SQS/Kinesis ได้เอง และมี enrichment step ส่วน event bus เป็น many-to-many routing ที่ publisher ส่ง event เข้ามา",
        "Pipes รองรับเฉพาะ Lambda เป็น target"
      ],
      "answerIndex": 2,
      "explanation": "Pipes เชื่อม source หนึ่งไป target หนึ่ง โดย pipe เป็นฝ่าย poll source (SQS, Kinesis, DynamoDB Streams, MSK, MQ) มี filter และ enrichment ในตัว. Event bus รับ event ที่ถูกส่งเข้ามา (PutEvents/AWS services/partner) แล้ว route ด้วย rules ไปหลาย target. Pipes ไม่ได้แทน partner event bus, event bus ไม่ poll SQS เอง และ Pipes รองรับ target หลายชนิด (Step Functions, SQS, SNS, event bus ฯลฯ) ไม่ใช่แค่ Lambda."
    },
    {
      "q": "Lambda function ต้องส่ง custom metrics หลายตัวต่อ invocation แต่ทีมพบว่าการเรียก PutMetricData ทำให้ duration และ latency เพิ่มขึ้น ควรแก้อย่างไร?",
      "options": [
        "เขียน log เป็น CloudWatch Embedded Metric Format (EMF) แล้วให้ CloudWatch extract เป็น metrics แบบ asynchronous",
        "รวม metric แล้วเรียก PutMetricData แบบ batch ทุก invocation",
        "เปิด X-Ray Active Tracing แทน custom metrics",
        "สร้าง CloudWatch Alarm บน Lambda Duration"
      ],
      "answerIndex": 0,
      "explanation": "**EMF** ให้ function แค่ print structured JSON (มี `_aws.CloudWatchMetrics`) ลง CloudWatch Logs แล้ว CloudWatch สร้าง custom metrics ให้แบบ asynchronous จึงไม่มี API call ใน code path. การ batch PutMetricData ยังเป็น synchronous call อยู่ดี. X-Ray เป็น tracing ไม่ใช่ custom business metric. Alarm แค่แจ้งเตือนไม่ได้แก้ latency."
    },
    {
      "q": "Developer เห็น log บรรทัดหนึ่งเป็น JSON ที่มี key `_aws` และ `CloudWatchMetrics` ระบุ Namespace, Dimensions และ Metrics ข้อใดถูกต้องเกี่ยวกับ log นี้?",
      "options": [
        "เป็นรูปแบบของ X-Ray segment document ที่ส่งไป daemon",
        "เป็น Embedded Metric Format — CloudWatch จะ extract metrics ตามที่ประกาศไว้ให้อัตโนมัติ และ field อื่นยัง query ได้ด้วย Logs Insights",
        "ต้องสร้าง Metric Filter ก่อน CloudWatch จึงจะสร้าง metric จาก log นี้ได้",
        "เป็น CloudTrail event ที่บันทึก API call PutMetricData"
      ],
      "answerIndex": 1,
      "explanation": "Key `_aws` → `CloudWatchMetrics` คือ metadata ของ **EMF** ซึ่ง CloudWatch ใช้ extract metric ออกมาเองโดยไม่ต้องสร้าง Metric Filter และ field อื่น (เช่น requestId) ยังอยู่ใน log ให้ค้นด้วย Logs Insights. X-Ray segment มีโครงสร้างคนละแบบ (trace_id, segment id) และส่งผ่าน UDP ไม่ใช่ log. CloudTrail ไม่เกี่ยว."
    },
    {
      "q": "บริษัทต้องการตรวจว่า checkout flow บนเว็บไซต์ (login → เพิ่มสินค้า → ชำระเงิน) ทำงานได้ทุก 5 นาทีแม้ช่วงกลางคืนที่ไม่มีลูกค้า และต้องเก็บ screenshot เมื่อขั้นตอนใดล้มเหลว ควรใช้อะไร?",
      "options": [
        "Route 53 health check บน URL หน้าแรก",
        "CloudWatch Synthetics canary (GUI workflow) ที่รันตาม schedule พร้อม alarm บน SuccessPercent",
        "X-Ray sampling rule ที่เก็บ 100% ของ request",
        "CloudWatch Logs Insights query ทุก 5 นาที"
      ],
      "answerIndex": 1,
      "explanation": "**Synthetics canary** รัน script (Puppeteer/Selenium) ตาม schedule เพื่อจำลองผู้ใช้หลายขั้นตอน เก็บ screenshot/HAR ลง S3 และส่ง metric ให้ผูก alarm ได้ จึงตรวจได้แม้ไม่มี traffic จริง. Route 53 health check แค่เช็คว่า endpoint ตอบ ไม่รัน user flow. X-Ray และ Logs Insights ต้องมี traffic จริงก่อนถึงจะมีข้อมูล — เป็น reactive ไม่ใช่ proactive."
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับ CloudWatch Synthetics canaries?",
      "options": [
        "เขียนได้เฉพาะ Java และรันบน EC2 ที่ต้องดูแลเอง",
        "เขียนด้วย Node.js (Puppeteer) หรือ Python (Selenium) มี blueprint เช่น heartbeat, API canary, broken link checker, visual monitoring และผูก CloudWatch Alarm ได้",
        "ตรวจได้เฉพาะ endpoint สาธารณะ เข้า VPC ไม่ได้",
        "ใช้แทน CloudTrail เพื่อดูว่าใครเรียก API"
      ],
      "answerIndex": 1,
      "explanation": "Canary เขียนด้วย Node.js (Puppeteer/Playwright) หรือ Python (Selenium) รันเป็น Lambda ที่ AWS จัดการ มี blueprints หลายแบบ และส่ง metrics ไป CloudWatch เพื่อตั้ง alarm. canary ตั้งค่าให้รันใน VPC เพื่อตรวจ endpoint ภายในได้. ไม่ใช่ Java/EC2 และไม่ใช่เครื่องมือ audit แบบ CloudTrail."
    },
    {
      "q": "DynamoDB table ถูก throttle เป็นระยะ ทีมสงสัยว่ามี partition key บางตัวเป็น hot key ต้องการดูว่า key ใดถูกเข้าถึงและถูก throttle มากที่สุด ควรใช้อะไร?",
      "options": [
        "CloudTrail Data Events ของ DynamoDB",
        "X-Ray Service Map",
        "เพิ่ม Read/Write Capacity ให้สูงขึ้นแล้วดูว่าหายไหม",
        "CloudWatch Contributor Insights for DynamoDB (most accessed / most throttled keys)"
      ],
      "answerIndex": 3,
      "explanation": "**Contributor Insights** มี built-in rules สำหรับ DynamoDB ที่แสดง top-N keys ที่ถูกเข้าถึงและถูก throttle มากที่สุด เปิดได้จาก DynamoDB console เหมาะกับการหา hot key. CloudTrail data events ให้ log ราย API call แต่ไม่สรุป top-N ให้. X-Ray เห็น latency ของ call แต่ไม่จัดอันดับ partition key. การเพิ่ม capacity ไม่ช่วยระบุต้นเหตุ และ hot partition อาจยังถูก throttle อยู่."
    },
    {
      "q": "ทีมต้องการ dashboard ที่แสดงแบบต่อเนื่องว่า IP ใด 10 อันดับแรกที่ยิง request ไปยัง API Gateway มากที่สุดและได้ HTTP 5xx โดยใช้ access logs ใน CloudWatch Logs ควรใช้อะไร?",
      "options": [
        "CloudWatch Logs Insights query ที่รันด้วยมือทุกครั้ง",
        "Metric Filter หนึ่งตัวต่อ IP",
        "CloudTrail Insights",
        "CloudWatch Contributor Insights rule ที่ใช้ key เป็น IP และ filter status ≥ 500"
      ],
      "answerIndex": 3,
      "explanation": "Contributor Insights rule ระบุ log group, Keys (เช่น `$.ip`) และ Filters แล้วสร้าง time series ของ **top-N contributors** อย่างต่อเนื่อง แสดงใน dashboard และตั้ง alarm ได้. Logs Insights เป็น ad-hoc query ไม่ใช่การจัดอันดับต่อเนื่อง. Metric Filter ต่อ IP ทำไม่ได้จริงเพราะไม่รู้ IP ล่วงหน้า. CloudTrail Insights ตรวจ API call ผิดปกติของ AWS account ไม่ใช่ traffic ของแอป."
    },
    {
      "q": "บริษัทต้องการ instrument microservices ด้วยมาตรฐานเปิดที่ไม่ผูกกับ vendor และส่ง traces ไปทั้ง AWS X-Ray และระบบ observability ของ third-party พร้อมกัน ควรใช้อะไร?",
      "options": [
        "X-Ray SDK พร้อม X-Ray daemon เท่านั้น",
        "CloudWatch Unified Agent",
        "CloudTrail organization trail",
        "AWS Distro for OpenTelemetry (ADOT)"
      ],
      "answerIndex": 3,
      "explanation": "**ADOT** เป็น distribution ของ OpenTelemetry (open standard) ที่ AWS รองรับ instrument ครั้งเดียวแล้วส่ง traces/metrics ไปได้หลาย backend รวมถึง X-Ray และ AWS แนะนำ OpenTelemetry สำหรับการ instrument ใหม่. X-Ray SDK เป็น proprietary ของ AWS ส่งไปได้แค่ X-Ray. Unified Agent เน้น logs/system metrics. CloudTrail เป็น audit API ไม่ใช่ tracing."
    },
    {
      "q": "ต้องการเข้ารหัส CloudWatch Logs log group ที่มีอยู่แล้วด้วย KMS key ทำอย่างไร?",
      "options": [
        "เปิด encryption ใน Console ของ log group เดิม",
        "เข้ารหัสด้วย S3 SSE",
        "ใช้ aws logs associate-kms-key (CLI/API) และให้ CloudWatch Logs ใช้ key ได้",
        "ตั้งค่า retention ให้เป็น never expire"
      ],
      "answerIndex": 2,
      "explanation": "กับ log group เดิมต้องใช้ **`associate-kms-key`** ผ่าน CLI/API (Console ทำไม่ได้) ส่ง log group ใหม่ใช้ `--kms-key-id` ตอนสร้างได้"
    },
    {
      "q": "ต้องการให้ Lambda ส่ง trace ไป X-Ray ต้องให้สิทธิ์ผ่าน policy ใดเป็นหลัก?",
      "options": [
        "AWSXRayDaemonWriteAccess (PutTraceSegments, PutTelemetryRecords)",
        "AWSXrayReadOnlyAccess",
        "AmazonS3FullAccess",
        "CloudWatchReadOnlyAccess"
      ],
      "answerIndex": 0,
      "explanation": "การ **เขียน** trace ใช้ `PutTraceSegments`/`PutTelemetryRecords` ซึ่งอยู่ใน **AWSXRayDaemonWriteAccess** ส่ง ReadOnly ใช้ดู trace"
    }
  ]
};

export default topic;
