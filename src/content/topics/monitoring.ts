import type { Topic } from "../types";

const topic: Topic = {
  "slug": "monitoring",
  "no": "17",
  "title": "Monitoring, Troubleshooting & Audit",
  "subtitle": "CloudWatch, EventBridge, X-Ray & CloudTrail",
  "category": "monitoring",
  "icon": "Activity",
  "summary": "Metrics, Logs, Alarms, EventBridge, X-Ray tracing และ CloudTrail audit ครบสำหรับ DVA-C03",
  "readMin": 11,
  "sections": [
    {
      "id": "cloudwatch-metrics",
      "no": "01",
      "title": "CloudWatch Metrics (Namespaces & Dimensions)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CloudWatch Metrics** คือบริการเก็บ **metrics** (ตัวเลขที่ใช้วัดสุขภาพระบบ เช่น CPUUtilization) ของ AWS services ทุกตัว โดยจัดกลุ่มเป็น **namespace** (เช่น **AWS/EC2**, **AWS/Lambda**) แต่ละค่ามี **timestamp** กำกับ"
        },
        {
          "type": "paragraph",
          "text": "metric หนึ่งตัวมี **dimensions** ได้สูงสุด **30 ตัว** dimension คือคู่ name/value ที่ใช้ระบุว่าเป็น metric ของอะไร เช่น `InstanceId = i-123` หรือ `Environment = prod`"
        },
        {
          "type": "paragraph",
          "text": "สรุปคำที่ต้องจำ และความถี่ที่ EC2 ส่ง metric ให้ (ยิ่งถี่ ยิ่ง react ไวแต่เสียเงินเพิ่ม):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Namespace** = ตู้เก็บ metrics ของแต่ละ service (custom namespace ที่เราตั้งเองต้องไม่ขึ้นต้นด้วย AWS/)",
            "**Dimension** = attribute ของ metric (เช่น InstanceId, InstanceType) สูงสุด 30 ต่อ metric",
            "**EC2 Detailed Monitoring** ส่ง metrics ทุก **1 นาที** (เสียเงินเพิ่ม) ส่วน default (basic) คือทุก **5 นาที**",
            "ใช้ Detailed Monitoring เมื่อต้องการ scale **ASG** (Auto Scaling Group = กลุ่ม EC2 ที่เพิ่ม/ลดจำนวนเครื่องอัตโนมัติ) ได้เร็วขึ้นด้วยข้อมูลถี่ขึ้น"
          ]
        },
        {
          "type": "heading",
          "text": "Custom Metrics & High Resolution"
        },
        {
          "type": "paragraph",
          "text": "metric ที่ AWS ไม่มีให้ (เช่น RAM) เราส่งเองได้ โดยสามารถส่ง **Custom Metrics** เข้า CloudWatch ผ่าน API **PutMetricData** (API สำหรับส่งค่า metric เข้า CloudWatch) ได้ เช่น RAM usage, จำนวนผู้ใช้ login (EC2 ไม่ส่ง memory metric ให้เอง ต้องส่งเอง) ค่า **StorageResolution** กำหนด resolution ได้ 2 แบบ"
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
          "body": "จำตัวเลข: PutMetricData ยอมรับข้อมูลที่มี timestamp ย้อนหลังได้ **2 สัปดาห์** และล่วงหน้า **2 ชั่วโมง**; high-resolution metric ใช้ได้กับ alarm ที่ period (ช่วงเวลาที่รวมค่าก่อนเทียบ threshold) สั้น 10 หรือ 30 วินาที",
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
          "text": "**CloudWatch Logs** เก็บ log เป็น 2 ชั้น: **Log Group** (มักเป็นชื่อแอป) แล้วข้างในมี **Log Stream** (log ของ instance, container หรือไฟล์เดียวกัน)"
        },
        {
          "type": "heading",
          "text": "Retention และ Log class"
        },
        {
          "type": "paragraph",
          "text": "**Retention** = ระยะเวลาที่ CloudWatch เก็บ log ก่อนลบทิ้ง ส่วน **Log class** = ระดับราคา/ฟีเจอร์ของ log group สองเรื่องนี้ตั้งที่ระดับ log group"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้ง **retention** ต่อ log group ได้ตั้งแต่ 1 วันถึงตลอดไป (never expire) ผ่าน `PutRetentionPolicy`",
            "ค่าที่เลือกได้เป็นชุดค่าคงที่ (เช่น 7, 14, 30, 90, 365 ... สูงสุด **3653 วัน หรือราว 10 ปี**)",
            "**Log class** มี 2 แบบ: **Standard** (ครบทุกฟีเจอร์) และ **Essentials** (ชื่อเดิม Infrequent Access — ค่า ingest ถูกกว่า แต่ฟีเจอร์น้อยกว่า) เปลี่ยน class หลังสร้าง log group แล้วไม่ได้",
            "log group แบบ **Essentials** ใช้ **metric filter, subscription filter, Live Tail และ EMF ไม่ได้** (ทั้งสี่อย่างอธิบายในหัวข้อถัดไป) แต่ใช้ Logs Insights, KMS encryption และ data protection (masking) ได้"
          ]
        },
        {
          "type": "heading",
          "text": "แหล่งที่มาของ Logs และ Agents"
        },
        {
          "type": "paragraph",
          "text": "log เข้า CloudWatch Logs ได้จากหลายทาง ส่วนเครื่อง EC2 ต้องติดตั้ง **agent** (โปรแกรมเล็กๆ บนเครื่องที่อ่านไฟล์ log/metric แล้วส่งขึ้น CloudWatch) เอง:"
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
          "type": "paragraph",
          "text": "มี 4 วิธีใช้ข้อมูลที่อยู่ใน log แต่ละวิธีตอบโจทย์ต่างกัน (นับ pattern, สืบสวน, ส่งออกแบบ batch, stream แบบ real-time) — โจทย์สอบมักให้เลือกให้ถูก:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Metric Filter** = แปลง pattern ใน log ให้เป็น CloudWatch metric (เช่น นับจำนวน ERROR) แล้วผูกกับ alarm ได้",
            "Metric Filter ใช้กับ log ที่เข้ามา **หลัง** สร้าง filter เท่านั้น (ไม่ย้อนหลัง)",
            "**CloudWatch Logs Insights** = query log แบบ interactive ด้วยภาษา query เฉพาะ ใช้สืบสวนย้อนหลัง ไม่ใช่ real-time engine",
            "**Export to S3** = งานแบบ batch (`CreateExportTask`) log อาจต้องรอถึง 12 ชั่วโมงกว่าจะพร้อม export จึงไม่เหมาะกับ near-real-time",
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
          "type": "paragraph",
          "text": "หัวข้อนี้สรุปเรื่องการเข้ารหัส log group ด้วย **KMS** (AWS Key Management Service = บริการจัดการ key เข้ารหัส) และสิ่งที่ Unified Agent เก็บ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**เข้ารหัส log group ด้วย KMS** ทำได้ 2 ทาง: ตอนสร้าง (`create-log-group --kms-key-id`) หรือกับ group ที่มีอยู่แล้วด้วย **`associate-kms-key`** (**ผ่าน Console กับ group เดิมไม่ได้**)",
            "CloudWatch Logs ต้องมีสิทธิ์ใช้ KMS key นั้นด้วย",
            "log group เข้ารหัส at rest อยู่แล้วโดย default — KMS key ของเราเป็นทางเลือก และ KMS แค่เข้ารหัสตอนเก็บ ผู้อ่านที่มีสิทธิ์ยังเห็นค่าจริง (ถ้าอยากปิดบังค่า ให้ใช้ **Data Protection** ในหัวข้อถัดไป)",
            "**Unified CloudWatch Agent** เก็บ metric ระดับ OS เช่น **CPU, disk, disk IO, RAM, netstat, process, swap** และเก็บ config ไว้ส่วนกลางใน **SSM Parameter Store** (ที่เก็บค่า config/ความลับของ AWS Systems Manager) ได้ เพื่อใช้ config เดียวกันกับหลายเครื่อง",
            "**EC2 basic monitoring** ส่ง metric ทุก 5 นาที  |  **detailed monitoring** ทุก 1 นาที"
          ]
        }
      ]
    },
    {
      "id": "cloudwatch-logs-structured-protection",
      "no": "03",
      "title": "Structured Logging และ Logs Data Protection (PII/PHI)",
      "blocks": [
        {
          "type": "heading",
          "text": "Structured Logging (log เป็น JSON)"
        },
        {
          "type": "paragraph",
          "text": "เขียน log เป็น **JSON ที่มีชื่อ field ชัดเจน** แล้ว **Logs Insights จะค้นพบ field ให้เอง**"
        },
        {
          "type": "paragraph",
          "text": "เทียบ log แบบข้อความธรรมดากับแบบ JSON:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ข้อความธรรมดา:** ต้องเขียน pattern มา parse (แยกข้อความ) ทุกครั้ง",
            "**JSON:** มี field อย่าง `level`, `requestId`, `customerId` ให้ filter หรือนับตาม field ได้ทันที",
            "ตัวอย่าง: นับ error ต่อลูกค้า (ดู query ด้านล่าง)"
          ]
        },
        {
          "type": "code",
          "lang": "sql",
          "text": "filter level = \"ERROR\"\n| stats count(*) by customerId"
        },
        {
          "type": "paragraph",
          "text": "ถ้าใช้ Lambda ไม่ต้องเขียนโค้ดแปลง log เองก็ได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Lambda**: ตั้ง log format ของ function เป็น **JSON** (`LogFormat=JSON` ใน `--logging-config`) ได้โดยไม่ต้องแก้โค้ด",
            "ถ้าโค้ดเขียน log เป็น JSON อยู่แล้ว (เช่นด้วย **Powertools for AWS Lambda**) Lambda ไม่ encode ซ้ำให้"
          ]
        },
        {
          "type": "heading",
          "text": "CloudWatch Logs Data Protection"
        },
        {
          "type": "paragraph",
          "text": "log มักมีข้อมูลอ่อนไหวหลุดเข้ามา เช่น อีเมลลูกค้า เลขบัตรเครดิต หรือ prompt ที่ผู้ใช้พิมพ์ **Data Protection policy** ช่วยตรวจจับและ **mask** (แทนด้วยเครื่องหมาย `*`) ข้อมูลเหล่านี้ตอนที่ log ถูก ingest เข้า log group"
        },
        {
          "type": "paragraph",
          "text": "รายละเอียดการตั้งค่า (**PII** = ข้อมูลส่วนบุคคล, **PHI** = ข้อมูลสุขภาพ):"
        },
        {
          "type": "bulletList",
          "items": [
            "ใน policy เราเลือก **data identifier** (ตัวกำหนดว่าจะจับข้อมูลชนิดไหน)",
            "**managed identifier** (AWS เตรียมไว้ให้) ครอบคลุม credentials (เช่น AWS secret access key), ข้อมูลการเงิน (เลขบัตร), **PII**, **PHI** และ device identifier (เช่น IP)",
            "สร้าง **custom data identifier** เองได้",
            "ตั้งได้ **ต่อ log group** หรือ **ทั้ง account** (แบบทั้ง account ครอบคลุม log group เก่าและที่สร้างใหม่)",
            "ข้อมูลที่ถูก mask จะมองไม่เห็นที่ทุกทางออก: **Logs Insights, metric filters และ subscription filters** — เฉพาะ user ที่มีสิทธิ์ **`logs:Unmask`** เท่านั้นที่เห็นค่าจริง",
            "ส่งผลตรวจ (audit findings report) ไปที่ CloudWatch log group, S3 หรือ Firehose ได้",
            "เมื่อเจอข้อมูลอ่อนไหว จะมี metric **`LogEventsWithFindings`** (namespace `AWS/Logs`) ให้ผูก alarm แจ้งเตือนได้",
            "ใช้ได้กับ log class ทั้ง **Standard และ Essentials**"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: masking ไม่ย้อนหลัง",
          "body": "จำไว้สอบ: โจทย์ \"ไม่ให้ PII/PHI โผล่ใน log\" → **Data Protection policy** · ตรวจจับและ mask ตอน **ingest** เท่านั้น (log ที่เข้ามา **ก่อน** ตั้ง policy จะไม่ถูก mask) · KMS encryption ไม่ใช่การ mask: KMS เข้ารหัสตอนเก็บ ผู้อ่านที่มีสิทธิ์ยังเห็นค่าจริง"
        }
      ]
    },
    {
      "id": "cloudwatch-logs-livetail-agent",
      "no": "04",
      "title": "Logs Live Tail, CloudWatch Agent vs Logs Agent & Metric Filters",
      "blocks": [
        {
          "type": "heading",
          "text": "CloudWatch Logs Live Tail"
        },
        {
          "type": "paragraph",
          "text": "**Live Tail** ให้ดู log ที่เพิ่งเข้ามาแบบ **near real-time** (คล้าย `tail -f`)"
        },
        {
          "type": "paragraph",
          "text": "Logs Insights ต้องพิมพ์ query แล้วรอผล ส่วน Live Tail ให้เห็น log สดๆ ทันทีที่เข้ามา:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ใช้เมื่อ:** debug ตอนเกิด incident เพราะไม่ต้องรอ query ด้วย Logs Insights",
            "**เปิดได้จาก:** console (Logs > Live tail), หน้า Log Groups, หน้า Logs Insights หรือ CLI"
          ]
        },
        {
          "type": "paragraph",
          "text": "ข้อจำกัดและวิธีใช้ Live Tail ที่ควรรู้ (เรื่อง filter, CLI, ระยะเวลา session และราคา):"
        },
        {
          "type": "bulletList",
          "items": [
            "เลือกได้สูงสุด **10 log groups** ต่อ session (console); ถ้าเลือก group เดียวกรองตาม log stream ได้",
            "**filter pattern** แสดงเฉพาะ event ที่ตรงเงื่อนไข (case-sensitive) และ **highlight** คำที่สนใจได้ (เช่น filter `Error` แล้ว highlight `404`)",
            "CLI: `aws logs start-live-tail --log-group-identifiers <log-group-ARN>` (โหมด `print-only` หรือ `interactive`); API คือ `StartLiveTail`",
            "session อยู่ได้สูงสุด **3 ชั่วโมง**; ถ้ามี event ตรง filter เกิน **500 events/วินาที** จะแสดงเป็น sample",
            "ใช้ได้เฉพาะ log group ที่เป็น **Standard log class** และ **คิดเงินตามเวลา session ต่อนาที**"
          ]
        },
        {
          "type": "heading",
          "text": "CloudWatch Agent (Unified) vs CloudWatch Logs Agent"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "CloudWatch Logs Agent (เก่า)",
            "CloudWatch Agent / Unified Agent (ใหม่)"
          ],
          "rows": [
            [
              "สิ่งที่เก็บ",
              "**เฉพาะ logs**",
              "**logs + metrics** ระดับ OS (RAM, disk, swap, netstat, process) + custom metrics (StatsD/collectd) และ traces (OpenTelemetry/X-Ray)"
            ],
            [
              "Config",
              "ไฟล์ INI (`awslogs.conf`)",
              "JSON (ใช้ wizard สร้างได้) และเก็บส่วนกลางใน **SSM Parameter Store**"
            ],
            [
              "แพลตฟอร์ม",
              "Linux เป็นหลัก",
              "Linux, Windows, on-premises, ECS/EKS"
            ],
            [
              "สถานะ",
              "legacy ไม่แนะนำให้ใช้กับงานใหม่",
              "**แนะนำ** สำหรับ deployment ใหม่"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "เรื่องสิทธิ์และค่าใช้จ่ายของ agent (**instance profile** = ตัวที่ผูก IAM role เข้ากับ EC2):"
        },
        {
          "type": "bulletList",
          "items": [
            "ทั้งสองแบบต้องให้ **IAM role/instance profile** ที่ส่งข้อมูลเข้า CloudWatch ได้",
            "unified agent ใช้ managed policy **`CloudWatchAgentServerPolicy`**",
            "ถ้าดึง config จาก SSM ต้องมี `CloudWatchAgentAdminPolicy` ฝั่งที่เขียน parameter",
            "metric ที่ agent ส่งเข้ามาเป็น **custom metrics** (namespace default `CWAgent`) จึงมีค่าใช้จ่ายแบบ custom metric",
            "on-premises server ต้องใช้ IAM user/credentials แทน instance profile"
          ]
        },
        {
          "type": "heading",
          "text": "Logs Metric Filters"
        },
        {
          "type": "paragraph",
          "text": "**Metric Filter** แปลง pattern ใน log ให้เป็น CloudWatch metric (เช่น นับ `ERROR` เป็น metric `ErrorCount`) แล้วผูก **CloudWatch Alarm** ได้ — ตัวอย่างนิยม: alarm เมื่อพบ error เกิน threshold แล้วแจ้งผ่าน SNS"
        },
        {
          "type": "paragraph",
          "text": "ส่วนประกอบและข้อควรระวังของ Metric Filter:"
        },
        {
          "type": "bulletList",
          "items": [
            "องค์ประกอบหลัก: **filter pattern** (ข้อความที่จะจับ), **metric name/namespace**, **metric value** (เช่น 1 ต่อทุกครั้งที่ match หรือค่าตัวเลขจาก log)",
            "**default value** = ค่าที่ report เมื่อมี log เข้ามาแต่ไม่ match ตั้งเป็น 0 เพื่อไม่ให้กราฟขาดช่วง",
            "ส่วน **dimensions/unit** เลือกใส่หรือไม่ใส่ก็ได้",
            "**ไม่ย้อนหลัง** — publish เฉพาะ event ที่เกิดหลังสร้าง filter",
            "ถ้า assign **dimensions** จะตั้ง default value ไม่ได้",
            "รองรับเฉพาะ log group แบบ **Standard class**; ตรวจ pattern ล่วงหน้าได้ด้วยปุ่ม test pattern บน console",
            "กรองแบบ JSON ใช้ได้ เช่น `{ $.statusCode = 500 }`"
          ]
        },
        {
          "type": "code",
          "lang": "bash",
          "text": "aws logs put-metric-filter \\\n  --log-group-name /my/app \\\n  --filter-name ErrorCount \\\n  --filter-pattern \"ERROR\" \\\n  --metric-transformations metricName=ErrorCount,metricNamespace=MyApp,metricValue=1,defaultValue=0"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "อยากได้ alarm จากข้อความใน log (เช่น 'Exception') → **Metric Filter + Alarm**; อยากให้แอปประกาศ metric เองใน log → **EMF**; อยากเห็น log สด ๆ ตอน debug → **Live Tail**"
        }
      ]
    },
    {
      "id": "cloudwatch-emf",
      "no": "05",
      "title": "CloudWatch Embedded Metric Format (EMF)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Embedded Metric Format (EMF)** คือรูปแบบ **structured JSON log** ที่ให้โค้ดแค่พิมพ์ log 1 บรรทัด แล้ว CloudWatch จะดึงค่าในบรรทัดนั้นออกมาทำเป็น **custom metric ให้เอง** (แบบ asynchronous)"
        },
        {
          "type": "paragraph",
          "text": "ข้อดีคือไม่ต้องเรียก API **PutMetricData** เอง จึงไม่มี network call เพิ่ม ไม่ทำให้ช้าลง และไม่ติด API throttling"
        },
        {
          "type": "paragraph",
          "text": "วิธีใช้ EMF ในทางปฏิบัติ และโครงสร้าง JSON ที่ต้องมี (ดูตัวอย่าง code ด้านล่าง):"
        },
        {
          "type": "bulletList",
          "items": [
            "เหมาะมากกับ **AWS Lambda** — แค่ print JSON ลง stdout ก็เข้า CloudWatch Logs แล้วกลายเป็น metric (ไม่ต้องรอ PutMetricData ก่อน function จบ)",
            "บน EC2 / ECS / on-premises ส่ง EMF log ผ่าน **CloudWatch agent** ได้",
            "ใช้ไลบรารีช่วยสร้าง EMF ได้ เช่น **aws-embedded-metrics** (Node.js/Python/Java/.NET) หรือ **Powertools for AWS Lambda** (Metrics utility)",
            "ส่วนที่บอก CloudWatch ว่าจะทำ metric อะไร อยู่ใต้ key `_aws` → `CloudWatchMetrics` ระบุ **Namespace**, **Dimensions**, **Metrics** (ชื่อ + Unit)",
            "ค่าจริงของ metric เป็น field ระดับบนของ JSON (เช่น `Latency: 120`)",
            "field อื่นที่ไม่ได้ประกาศเป็น metric/dimension (เช่น `requestId`) ยังอยู่ใน log ให้ค้นด้วย **Logs Insights** ได้ — บรรทัดเดียวได้ทั้ง metric และรายละเอียดของ log",
            "timestamp ใน `_aws.Timestamp` ต้องไม่เก่ากว่า 14 วัน และไม่ล่วงหน้าเกิน 2 ชั่วโมง ไม่งั้น CloudWatch จะไม่ publish metric",
            "**dimension แต่ละค่าที่ต่างกัน = metric ใหม่หนึ่งตัว** ระวังอย่าใช้ค่าที่เปลี่ยนไม่หยุด เช่น `requestId` เป็น dimension"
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
          "body": "อย่าสับสนกับ **Metric Filter**. Metric Filter ต้องสร้าง pattern เพื่อนับ/ดึงค่าจาก log ทีละ filter. ส่วน **EMF** ให้แอปประกาศ metric ไว้ใน log เองตั้งแต่ต้น (รองรับหลาย metric/dimension ในบรรทัดเดียว). จำไว้สอบ: ถ้าโจทย์บอกว่าแอปเขียน JSON ที่มี `_aws` อยู่แล้ว คือ EMF",
          "title": "กับดักข้อสอบ: EMF vs Metric Filter"
        }
      ]
    },
    {
      "id": "cloudwatch-alarms-dashboards",
      "no": "06",
      "title": "CloudWatch Alarms & Dashboards",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CloudWatch Alarm** คอยดู metric แล้วทำ action เมื่อค่าผิดปกติ มี 3 states: **OK**, **INSUFFICIENT_DATA** (ข้อมูลยังไม่พอ) และ **ALARM** ตั้งได้จาก metric เดี่ยวหรือ math expression"
        },
        {
          "type": "heading",
          "text": "Alarm Actions & EC2 Recovery"
        },
        {
          "type": "paragraph",
          "text": "เมื่อ alarm เข้า ALARM state มัน trigger **action** ได้ 3 แบบ และมีกรณีพิเศษคือกู้คืน EC2 (status check = การตรวจสุขภาพ instance ที่ AWS ทำให้อัตโนมัติ):"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2 Action**: stop, terminate, reboot, หรือ **recover** instance",
            "**Auto Scaling Action**: เพิ่ม/ลด capacity",
            "**SNS Action**: ส่งข้อความไป SNS topic (แล้วต่อไป Lambda, SQS, email)",
            "**EC2 Instance Recovery** ใช้ metric `StatusCheckFailed_System` — instance ที่กู้คืนจะคง private/public IP, Elastic IP, metadata และ placement group เดิม",
            "**Status checks ของ EC2** มี 3 ชนิด:",
            "• **System** (`StatusCheckFailed_System`) — host/hardware ฝั่ง AWS มีปัญหา แก้ด้วย **recover**",
            "• **Instance** (`StatusCheckFailed_Instance`) — OS/network ของ instance เองมีปัญหา มักแก้ด้วย **reboot**",
            "• **Attached EBS** (`StatusCheckFailed_AttachedEBS`) — volume ที่ต่ออยู่ทำ I/O ไม่ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Composite Alarms"
        },
        {
          "type": "paragraph",
          "text": "**Composite Alarm** ดูสถานะของ alarm อื่นหลายตัว แล้วรวมด้วย **AND/OR** เพื่อลด alarm noise ตัวอย่าง: แจ้งเตือนเฉพาะเมื่อ alarm CPU สูง **และ** alarm IOPS สูงพร้อมกัน ช่วยกรอง false alarm"
        },
        {
          "type": "heading",
          "text": "Anomaly Detection"
        },
        {
          "type": "paragraph",
          "text": "alarm ปกติใช้ threshold ตายตัว (static) เช่น CPU > 80% แต่ metric บางตัวมีรูปแบบขึ้นลงตามช่วงเวลา **CloudWatch Anomaly Detection** ใช้ ML เรียนรู้ค่าปกติของ metric แล้วสร้างเป็น **band** (กรอบค่าที่คาดว่าจะเป็น)"
        },
        {
          "type": "paragraph",
          "text": "วิธีที่ Anomaly Detection ทำงานและตั้งค่า:"
        },
        {
          "type": "bulletList",
          "items": [
            "โมเดลเรียนรู้จากข้อมูลย้อนหลังสูงสุด **2 สัปดาห์** (ข้อมูลไม่ครบ 2 สัปดาห์ก็เปิดใช้ได้) และปรับตัวต่อเนื่อง",
            "สร้าง alarm จาก band ได้ — เลือกให้ alarm เมื่อค่า **เกินกรอบบน**, **ต่ำกว่ากรอบล่าง** หรือทั้งสองกรณี",
            "**ตัดช่วงเวลา** ที่ผิดปกติ (เช่น ช่วง deploy) ออกจากการเรียนรู้ได้",
            "ใช้ overlay band บนกราฟเพื่อดูว่าค่าไหนหลุดจากปกติ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ \"metric มี pattern ตามวัน/สัปดาห์ จึงตั้ง threshold ตายตัวไม่ได้\" → **Anomaly Detection alarm**"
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
      "no": "07",
      "title": "CloudWatch Synthetics Canaries",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CloudWatch Synthetics** ให้สร้าง **canary** คือ script ที่จำลองสิ่งที่ผู้ใช้ทำ"
        },
        {
          "type": "paragraph",
          "text": "canary ทำหน้าที่เป็น \"ผู้ใช้ปลอม\" ที่ตรวจระบบเราตลอดเวลา:"
        },
        {
          "type": "bulletList",
          "items": [
            "รัน**ตาม schedule** (หรือรันครั้งเดียว)",
            "จำลองการเปิดเว็บ เรียก API เพื่อตรวจ **API, URL, website** อย่างต่อเนื่อง",
            "รู้ปัญหา availability/latency **ก่อนลูกค้าเจอ** แม้ตอนนั้นไม่มี traffic จริง"
          ]
        },
        {
          "type": "paragraph",
          "text": "วิธีเขียนและผลลัพธ์ที่ canary เก็บให้ (**headless Chrome** = เบราว์เซอร์ที่รันเบื้องหลังโดยไม่มีหน้าจอ, **HAR** = ไฟล์บันทึก network request ของหน้าเว็บ):"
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
          "body": "โจทย์: \"ต้องการตรวจสอบ API/เว็บไซต์ทุก 5 นาทีโดยจำลองผู้ใช้ และเก็บ screenshot เมื่อหน้าเว็บพัง\" → ตอบ **CloudWatch Synthetics canary**. ไม่ใช่ Route 53 health check เพราะเช็คแค่ endpoint ตอบหรือไม่ ไม่ได้รัน user flow หรือเก็บ screenshot",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "eventbridge",
      "no": "08",
      "title": "Amazon EventBridge (ครอบคลุมเน้น)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon EventBridge** คือ serverless event bus (ตัวกลางรับส่ง event ไม่ต้องดูแลเซิร์ฟเวอร์) **event** = ข้อความ JSON ที่บอกว่ามีเหตุการณ์เกิดขึ้น"
        },
        {
          "type": "paragraph",
          "text": "หลักการทำงานคือ \"ถ้าเกิดเหตุการณ์ X ให้ทำ Y\":"
        },
        {
          "type": "bulletList",
          "items": [
            "มี event เกิดขึ้น (เช่น EC2 หยุดทำงาน) แล้ว **rule** จะจับ event นั้นส่งไปยัง **target** (เช่น Lambda, SNS, SQS)",
            "ชื่อเดิมคือ **CloudWatch Events**; EventBridge คือชื่อใหม่ที่มีฟีเจอร์มากกว่า"
          ]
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
          "type": "paragraph",
          "text": "**Event bus** = ช่องทางที่รับ event เข้ามา แยกตามแหล่งที่มา 3 แบบ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Default event bus** = event จาก AWS services",
            "**Partner event bus** = event จาก SaaS partners (เช่น Zendesk, Datadog)",
            "**Custom event bus** = event จากแอปของคุณเอง (PutEvents)",
            "Event bus แชร์ข้าม account ได้ผ่าน resource-based policy (policy ที่แนบกับตัว resource เอง เพื่อบอกว่าใครเข้าถึงได้)",
            "**Archive & Replay** เก็บ event ไว้ replay (ส่ง event เดิมซ้ำ) ภายหลังได้ เช่น ใช้ทดสอบหรือกู้ระบบ"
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
      "id": "eventbridge-multi-account",
      "no": "09",
      "title": "EventBridge: Multi-Account/Region Aggregation",
      "blocks": [
        {
          "type": "paragraph",
          "text": "องค์กรที่มีหลาย AWS account มักต้องการ **รวม event ไว้ที่ account กลาง** (เช่น security/monitoring account) โดยใช้ **cross-account event bus** ของ EventBridge"
        },
        {
          "type": "paragraph",
          "text": "ต้องตั้งค่าทั้งสองฝั่ง: ฝั่งผู้รับอนุญาต ฝั่งผู้ส่งสร้าง rule ส่งไป (**AWS Organization** = บริการรวมหลาย account ไว้ใต้องค์กรเดียว):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Receiver (account กลาง)**: แก้ **resource-based policy ของ event bus** ให้อนุญาต account ที่ระบุ, ทั้ง **AWS Organization** (ใช้ org ID) หรือทุก account",
            "**Sender (แต่ละ account)**: สร้าง **rule** ที่มี **target = event bus ของ account กลาง** (ใน console เลือก 'Event bus in a different account or Region' ใส่ ARN)",
            "**Receiver** สร้าง rule บน bus นั้นเพื่อ match event ที่ได้รับ (ควรใส่ field `account` ใน event pattern เพื่อกัน rule match event จากต่าง account โดยไม่ตั้งใจ)",
            "ถ้า sender ได้สิทธิ์ผ่าน Organizations หรือสร้าง target ใหม่ต้องมี **IAM role** ให้ส่ง event ได้ (console สร้างให้อัตโนมัติ, CLI ต้องสร้างเอง)",
            "ส่งข้ามได้ทั้ง **ต่าง account และต่าง Region** (Region ปลายทางต้องรองรับ) ค่าใช้จ่ายคิดที่ **account ผู้ส่ง** (custom event) ผู้รับไม่เสียเงิน",
            "**ไม่ forward ต่อเป็นทอด**: event ที่รับมาจาก account อื่นแล้วส่งต่อไป account/bus ที่สาม จะไม่ถูกส่งต่อ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ 'รวม event จากหลาย account/Region มาประมวลผลที่เดียว' → **EventBridge cross-account event bus** (receiver ตั้ง bus policy, sender ตั้ง rule ชี้ target เป็น bus ปลายทาง)"
        }
      ]
    },
    {
      "id": "xray-concepts",
      "no": "10",
      "title": "AWS X-Ray: Concepts & Tracing (เน้น)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS X-Ray** เป็นบริการ **distributed tracing** คือติดตาม request หนึ่งเส้นที่วิ่งผ่านหลาย service (เหมือนติดตามพัสดุทีละจุด)"
        },
        {
          "type": "paragraph",
          "text": "ประโยชน์หลักของ X-Ray:"
        },
        {
          "type": "bulletList",
          "items": [
            "เห็นภาพรวมเป็น **Service Map**",
            "หาจุดที่ช้า (bottleneck = คอขวด) หรือ error ได้",
            "ไม่ต้องไล่เปิด log ของแต่ละ service"
          ]
        },
        {
          "type": "paragraph",
          "text": "ศัพท์ของ X-Ray เรียงจากใหญ่ไปเล็ก: Trace > Segment > Subsegment"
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
          "type": "paragraph",
          "text": "ทั้งสองอย่างคือข้อมูลที่เราแปะเพิ่มลงใน segment เอง ต่างกันที่ค้นหาได้หรือไม่:"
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
      "id": "xray-instrumentation",
      "no": "11",
      "title": "X-Ray: Instrumentation, Sampling Rules & APIs",
      "blocks": [
        {
          "type": "heading",
          "text": "Instrument แอปอย่างไร"
        },
        {
          "type": "paragraph",
          "text": "X-Ray ต้องการให้แอป **ส่ง trace data** (เรียกว่า instrument) ซึ่งทำได้ 3 ระดับ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**auto instrumentation** — ไม่แก้โค้ด เช่น Java agent, ADOT Lambda layer (**ADOT** = AWS Distro for OpenTelemetry ดูอธิบายในหัวข้อ 12)",
            "**library instrumentation** — เพิ่มโค้ดเล็กน้อย",
            "**manual instrumentation** — สร้าง segment/subsegment เอง",
            "เครื่องมือที่ใช้: **X-Ray SDK** (Java, Node.js, Python, .NET, Go, Ruby) หรือ **ADOT/OpenTelemetry**"
          ]
        },
        {
          "type": "paragraph",
          "text": "รายละเอียดเพิ่มเติมของ SDK และ **X-Ray daemon** (โปรแกรมเบื้องหลังที่รับ segment จากแอปแล้วส่งต่อให้ X-Ray):"
        },
        {
          "type": "bulletList",
          "items": [
            "**X-Ray SDK** ให้ interceptor/middleware สำหรับ incoming HTTP request, **client handler** ที่ครอบ AWS SDK client (เช่น DynamoDB, S3), HTTP client และ SQL client — ทุก downstream call กลายเป็น **subsegment**",
            "SDK ไม่ส่งตรงไป X-Ray แต่ส่ง segment เป็น **UDP port 2000** ไปที่ **X-Ray daemon** ซึ่ง buffer แล้ว upload เป็น batch (ลด API call)",
            "**Trace ID** รูปแบบ `1-<epoch เวลา 8 hex>-<random 24 hex>` ส่งต่อใน HTTP header **`X-Amzn-Trace-Id`**; segment document ใหญ่สุด **64 KB**",
            "**X-Ray SDK และ daemon เข้าสู่ maintenance mode ตั้งแต่ 25 ก.พ. 2026** (ออกเฉพาะ security fix)",
            "AWS แนะนำย้ายไป **OpenTelemetry/ADOT**",
            "CloudWatch agent เวอร์ชันใหม่ก็รับ trace จาก OTel/X-Ray SDK ส่งต่อ X-Ray ได้",
            "จำไว้สอบ: เนื้อหา SDK/daemon ยังอยู่ในแนวข้อสอบ"
          ]
        },
        {
          "type": "heading",
          "text": "Sampling Rules"
        },
        {
          "type": "paragraph",
          "text": "**Sampling** = เลือกเก็บ trace แค่บางส่วนของ request ทั้งหมด เพื่อลดค่าใช้จ่ายและภาระ กติกาการเลือกเรียกว่า sampling rule:"
        },
        {
          "type": "bulletList",
          "items": [
            "default rule: **reservoir 1 request/วินาที + rate 5%** ของ request ที่เกินมา",
            "**reservoir** = จำนวน request ที่เก็บแน่ๆ ต่อวินาที; **rate** = % ที่เก็บต่อหลังจาก reservoir เต็มแล้ว",
            "แต่ละ rule มี **Priority (1–9999)** — ตรวจจากเลขน้อยไปมาก และใช้ **rule แรกที่ match**",
            "rule match ได้ด้วย service name, service type, host, HTTP method, URL path, resource ARN (ใช้ wildcard `*`/`?` ได้)",
            "ตั้ง rule ที่ **X-Ray console/API** ไม่ต้องแก้โค้ดหรือ redeploy และ X-Ray แบ่ง quota ให้แต่ละ instance เอง",
            "ถ้าเก็บ rule เป็นไฟล์ local ในโค้ด แต่ละ instance จะ sample แยกกัน ทำให้ % รวมสูงเกิน",
            "sampling เป็นแบบ **parent-based**: service แรกที่รับ request (เช่น API Gateway) ตัดสินใจ แล้ว service ถัดไปทำตาม ดังนั้นต้องตั้ง rule ที่ service ต้นทาง",
            "ใช้ได้กับ Lambda ที่เปิด active tracing, API Gateway stage, AppSync, Step Functions — **Lambda ปรับ sampling rate เองไม่ได้** (ใช้ 1/s + 5%)"
          ]
        },
        {
          "type": "heading",
          "text": "X-Ray APIs"
        },
        {
          "type": "paragraph",
          "text": "API ของ X-Ray แบ่งเป็นกลุ่มส่งข้อมูล, sampling และอ่านข้อมูล แต่ละกลุ่มใช้ IAM policy คนละตัว:"
        },
        {
          "type": "comparison",
          "headers": [
            "กลุ่ม",
            "API",
            "หมายเหตุ"
          ],
          "rows": [
            [
              "ส่งข้อมูล",
              "`PutTraceSegments`, `PutTelemetryRecords`",
              "daemon/SDK เรียก — policy **`AWSXRayDaemonWriteAccess`**"
            ],
            [
              "Sampling",
              "`GetSamplingRules`, `GetSamplingTargets`, `GetSamplingStatisticSummaries`",
              "SDK/daemon ดึง rule และ quota"
            ],
            [
              "อ่านข้อมูล",
              "`GetServiceGraph`, `GetTraceSummaries`, `BatchGetTraces`, `GetTraceGraph`",
              "policy **`AWSXrayReadOnlyAccess`**; `GetTraceSummaries` รับ filter expression"
            ],
            [
              "CLI",
              "`aws xray put-trace-segments`, `aws xray get-service-graph`, `aws xray batch-get-traces`",
              "ใช้ทดสอบ/ดึงข้อมูล"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "วิธีดึง trace ออกมาอ่าน และข้อมูลที่เราแปะเอง (**filter expression** = เงื่อนไขค้นหา trace):"
        },
        {
          "type": "bulletList",
          "items": [
            "`GetTraceSummaries` คืน ID/สรุปของ trace ตามช่วงเวลาและ filter แล้วค่อยใช้ **`BatchGetTraces`** ดึง trace เต็ม (segment ครบ)",
            "**Annotation** (indexed, สูงสุด 50 ต่อ trace; key เป็น alphanumeric/underscore; value เป็น string/number/boolean) ใช้ใน filter expression; **metadata** ไม่ index เก็บ object/array ได้"
          ]
        }
      ]
    },
    {
      "id": "xray-daemon-integration",
      "no": "12",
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
          "text": "**AWS Distro for OpenTelemetry (ADOT)** คือชุด **OpenTelemetry** (มาตรฐานเปิด) ที่ AWS ดูแลและรองรับ"
        },
        {
          "type": "paragraph",
          "text": "ADOT คือทางเลือกแทน X-Ray SDK ที่ไม่ผูกกับ AWS อย่างเดียว:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ใช้เมื่อ:** เก็บ **traces และ metrics** แทน X-Ray SDK ได้",
            "**จุดเด่น:** instrument ครั้งเดียว แล้วส่งข้อมูลไปได้ **หลายที่พร้อมกัน** เช่น **AWS X-Ray**, CloudWatch, Amazon Managed Service for Prometheus และ partner อย่าง Datadog, Jaeger",
            "**ใช้ได้บน:** Lambda (ADOT Lambda layer), ECS/EKS และ EC2"
          ]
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
          "type": "paragraph",
          "text": "สรุป API สิทธิ์ ตัวแปร environment และการเปิดใช้บนแต่ละ service (ส่วนใหญ่ซ้ำกับที่เรียนมา เก็บไว้เป็นรายการทบทวน):"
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
      "id": "xray-beanstalk-ecs",
      "no": "13",
      "title": "X-Ray บน Elastic Beanstalk & ECS",
      "blocks": [
        {
          "type": "subCard",
          "title": "Elastic Beanstalk",
          "desc": "platform ของ Beanstalk **มี X-Ray daemon ติดมาให้** แค่เปิด (Elastic Beanstalk = บริการ deploy แอปแบบจัดการโครงสร้างให้อัตโนมัติ)"
        },
        {
          "type": "paragraph",
          "text": "วิธีเปิด X-Ray บน Beanstalk มีขั้นตอนและข้อควรระวังดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**วิธีเปิด:** Console > Configuration > Software > **X-Ray daemon = Enabled**",
            "หรือใส่ไฟล์ `.ebextensions/xray-daemon.config` ที่มี `option_settings: aws:elasticbeanstalk:xray: XRayEnabled: true`",
            "**สิทธิ์:** daemon ใช้ **instance profile** (ต้องมี permission ส่ง trace)",
            "**โค้ด:** แอปต้อง **instrument ด้วย X-Ray SDK** เอง (ไม่ใช่แค่เปิด daemon)",
            "ไม่รองรับ Multicontainer Docker (ECS) platform"
          ]
        },
        {
          "type": "subCard",
          "title": "Amazon ECS / Fargate",
          "desc": "ไม่มี daemon ให้ ต้องรัน **X-Ray daemon (หรือ ADOT Collector) เป็น container** ใน task"
        },
        {
          "type": "paragraph",
          "text": "บน ECS ต้องรัน daemon เป็น container เอง โดยมีตัวเลือกและสิ่งที่ต้องตั้งดังนี้ (**task role** = IAM role ที่ container ใน task ใช้เรียก AWS):"
        },
        {
          "type": "bulletList",
          "items": [
            "**แบบที่เลือกได้:** **sidecar container** (container คู่กับแอป) ใน task definition เดียวกัน (ใช้ได้ทั้ง EC2 และ Fargate) หรือ daemon container ต่อ host (EC2)",
            "**network:** เปิด **UDP 2000** ให้แอปส่ง segment",
            "ตั้ง `AWS_XRAY_DAEMON_ADDRESS` ถ้า daemon ไม่ได้อยู่ที่ `127.0.0.1:2000`",
            "**สิทธิ์:** ให้ **task role** มี `AWSXRayDaemonWriteAccess` (อยู่ที่ task role ไม่ใช่ execution role)"
          ]
        },
        {
          "type": "subCard",
          "title": "ภาพรวม compute อื่น",
          "desc": "**Lambda**: เปิด Active tracing (`--tracing-config Mode=Active`) AWS จัดการ daemon ให้, **EC2/on-premises**: ติดตั้ง daemon เอง + IAM role, **API Gateway**: เปิด tracing ที่ stage"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "X-Ray ไม่มี trace → เช็ค 3 อย่าง: (1) instrument โค้ดด้วย SDK แล้วหรือยัง (2) daemon รันอยู่และเข้าถึงได้ผ่าน UDP 2000 (3) IAM role มี `xray:PutTraceSegments` / `PutTelemetryRecords`"
        }
      ]
    },
    {
      "id": "xray-active-passive-sqs",
      "no": "14",
      "title": "X-Ray: Active vs Passive Tracing และการ trace ผ่าน SQS",
      "blocks": [
        {
          "type": "paragraph",
          "text": "trace หนึ่งเส้นมาจาก 2 แหล่ง: **service ของ AWS** และ **โค้ดของเราเอง** ทั้งสองส่วนจะรวมเป็น trace เดียวกันภายใต้ trace ID เดียว และปกติต้องมีทั้งคู่ถึงจะเห็นภาพเต็ม"
        },
        {
          "type": "comparison",
          "headers": [
            "แบบ",
            "ทำอย่างไร",
            "เห็นอะไร"
          ],
          "rows": [
            [
              "**Active tracing** (เปิดที่ service)",
              "เปิด switch ที่ service เช่น Lambda หรือ API Gateway stage ไม่ต้องแก้โค้ด service จะ sample request และบันทึก segment ของตัวเอง",
              "request ที่ผ่านเข้า-ออก service (เช่น cold start, duration, error ของ Lambda) แต่ไม่เห็นข้างในโค้ดเรา"
            ],
            [
              "**Instrumentation ในโค้ด** (SDK หรือ ADOT)",
              "ใส่ SDK/ADOT ในแอป (ADOT Lambda layer บน Lambda) บันทึกทุก call ที่โค้ดเรียก",
              "call ภายในฟังก์ชัน เช่น DynamoDB, SQS, S3, HTTP และเพิ่ม annotation เองได้"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "service บางตัวไม่ได้ sample เอง แต่ช่วยส่งต่อ trace ให้ (passive):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Passive instrumentation** = service ไม่ sample เอง แต่ถ้า request ถูก sample มาแล้วจากต้นทาง ก็ส่ง trace header ต่อให้ — ตัวอย่างคือ **SQS, SNS และ EventBridge**",
            "**Application Load Balancer** แค่ใส่ trace ID ลงใน request header ก่อนส่งให้ target (request tracing) ไม่ได้บันทึก segment เอง",
            "สิทธิ์ที่ต้องมีเพื่อส่ง trace เช่น policy `AWSXRayDaemonWriteAccess`"
          ]
        },
        {
          "type": "heading",
          "text": "Trace ผ่าน SQS"
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่าง: API Gateway รับ request → Lambda A ส่ง message เข้า SQS → Lambda B อ่านจาก queue ไปเขียน DynamoDB เราอยากเห็นเป็น **trace เดียวต่อเนื่อง** ไม่ใช่ขาดตอนที่ queue"
        },
        {
          "type": "paragraph",
          "text": "SQS เก็บ trace header ไปกับ message เพื่อให้ฝั่งอ่านต่อ trace ได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "ตอนส่ง message SQS เก็บ trace header ไว้ใน **system attribute ชื่อ `AWSTraceHeader`** (ไม่นับรวมในขนาด message หรือโควตา message attribute)",
            "ถ้า consumer เป็น **Lambda** การต่อ trace ทำให้อัตโนมัติ",
            "ถ้า consumer เป็นแบบอื่น (EC2, ECS) ต้อง **เขียนโค้ดเอง**: ขอ attribute `AWSTraceHeader` ตอนเรียก `ReceiveMessage` → อ่าน trace header → กู้ trace ID กลับมาใช้ต่อ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ \"อยากเห็นเวลาที่ใช้ใน function ที่เรียก DynamoDB/SQS\" → ต้อง **instrument โค้ด** (active tracing อย่างเดียวเห็นแค่ตัว Lambda) · โจทย์ \"trace ขาดตอนที่ SQS สำหรับ consumer บน EC2\" → อ่าน `AWSTraceHeader` แล้วกู้ trace context (ข้อมูลเชื่อม trace) เอง"
        }
      ]
    },
    {
      "id": "application-signals",
      "no": "15",
      "title": "CloudWatch Application Signals และ Investigations",
      "blocks": [
        {
          "type": "paragraph",
          "text": "X-Ray กับ **CloudWatch Application Signals** ตอบคำถามคนละระดับ"
        },
        {
          "type": "paragraph",
          "text": "ความต่างของสองตัวนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**X-Ray:** **request หนึ่งเส้นช้าตรงไหน**",
            "**Application Signals:** ระดับ service ว่า **service หรือ API ตัวไหนช้า/error และถึงเป้าหมายไหม**",
            "Application Signals เก็บ metrics และ traces ให้เองโดยไม่ต้องเขียนโค้ดเพิ่ม (ใช้ OpenTelemetry auto-instrumentation คือใส่ instrumentation ให้อัตโนมัติ)"
          ]
        },
        {
          "type": "paragraph",
          "text": "สิ่งที่ Application Signals ให้ (**EKS** = Amazon Elastic Kubernetes Service, **ECS** = Amazon Elastic Container Service):"
        },
        {
          "type": "bulletList",
          "items": [
            "แสดง **application map** ของ service และ dependency พร้อม call volume, latency, fault และ error",
            "รองรับ Java, Python, Node.js และ .NET บน **EKS, ECS และ EC2** (บน Lambda ก็เปิดใช้ได้)",
            "กดจากจุดผิดปกติในกราฟ เพื่อดู trace ที่เกี่ยวข้องและหาสาเหตุได้",
            "ตั้ง **SLO** (service level objective) ได้"
          ]
        },
        {
          "type": "subCard",
          "title": "SLI / SLO / Error budget",
          "desc": "**SLI** = สิ่งที่วัด (เช่น % request ที่เร็วกว่า 300 ms) · **SLO** = เป้าหมายของ SLI (เช่น 99.9% ใน 30 วัน) · **Error budget** = จำนวนที่ SLO ยอมให้พลาดได้ (เช่น 0.1% ≈ 43 นาทีใน 30 วัน) · budget ถูกใช้เร็วเกินไป → ตั้ง alarm เตือน"
        },
        {
          "type": "heading",
          "text": "CloudWatch investigations"
        },
        {
          "type": "paragraph",
          "text": "**CloudWatch investigations** คือผู้ช่วยแบบ generative AI ช่วยหาสาเหตุตอนเกิด incident"
        },
        {
          "type": "bulletList",
          "items": [
            "อ่านข้อมูลอย่าง metrics, logs, deployment events, CloudTrail change events และ X-Ray traces",
            "**เสนอ hypothesis (สมมติฐานสาเหตุ) และคำแนะนำ** ให้เราตรวจสอบ",
            "ไม่ได้แก้ปัญหาให้อัตโนมัติ"
          ]
        },
        {
          "type": "paragraph",
          "text": "วิธีเริ่มใช้งานและเรื่องสิทธิ์/การตรวจสอบย้อนหลัง:"
        },
        {
          "type": "bulletList",
          "items": [
            "เริ่มจาก alarm, metric หรือ Logs Insights query ที่เกี่ยวข้องได้",
            "ใช้ **สิทธิ์ของ user ที่ login อยู่** และทุก action ถูกบันทึกใน **CloudTrail**",
            "การตั้งค่า investigation group เพิ่มเติมจะให้การวิเคราะห์ลึกขึ้น"
          ]
        }
      ]
    },
    {
      "id": "cloudtrail",
      "no": "16",
      "title": "AWS CloudTrail (Audit & Governance)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS CloudTrail** บันทึก **API calls และ activity** ใน account: ใครทำอะไร เมื่อไหร่ ผ่าน Console, SDK, CLI หรือ AWS service"
        },
        {
          "type": "paragraph",
          "text": "CloudTrail เปรียบเหมือนกล้องวงจรปิดของ account และเก็บประวัติไว้ให้ดูได้ช่วงหนึ่งโดยไม่ต้องตั้งค่า:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ใช้เมื่อ:** ทำ governance, compliance และ audit (ตรวจสอบย้อนหลัง)",
            "เปิดใช้ by default และเก็บ event history **90 วัน**",
            "ต้องการเก็บนานกว่านั้น → สร้าง **Trail** ส่งไป S3"
          ]
        },
        {
          "type": "heading",
          "text": "Management Events vs Data Events"
        },
        {
          "type": "paragraph",
          "text": "CloudTrail แบ่ง event เป็น 2 ประเภท: management events (จัดการ resource) กับ data events (เข้าถึงข้อมูลในนั้น) ต่างกันที่ default และปริมาณ:"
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
          "type": "paragraph",
          "text": "ฟีเจอร์เสริมของ CloudTrail ที่ใช้ตรวจจับความผิดปกติ ป้องกันการแก้ไข log และครอบคลุมหลาย region/account:"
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
          "type": "heading",
          "text": "การเก็บระยะยาวและ data events"
        },
        {
          "type": "paragraph",
          "text": "รายละเอียดเพิ่มเติมเรื่องการเก็บ log ระยะยาว (**Athena** = บริการ query ไฟล์ใน S3 ด้วย SQL) และการตั้ง data events:"
        },
        {
          "type": "bulletList",
          "items": [
            "เก็บ event ใน console ได้ **90 วัน** ถ้าต้องการนานกว่านั้นให้ส่งไป **S3** แล้วใช้ **Athena** query",
            "**Management events** แยกเป็น **Read** และ **Write** ได้ ส่วน **data events** (เช่น S3 object-level, Lambda invoke) ต้อง **เปิดเอง**",
            "data events ตั้งผ่าน advanced event selectors และรองรับหลาย resource เช่น S3 objects (`AWS::S3::Object`), Lambda (`AWS::Lambda::Function`), DynamoDB (`AWS::DynamoDB::Table`)",
            "รองรับ **Amazon Bedrock** ด้วย (เช่น knowledge base, agent alias, guardrail)",
            "ระวัง: ถ้า trail เขียน log ลง S3 bucket เดียวกับที่เปิด data events ไว้ การส่ง log แต่ละครั้งจะเกิด `PutObject` event ซ้ำอีก"
          ]
        }
      ]
    },
    {
      "id": "cloudtrail-eventbridge",
      "no": "17",
      "title": "CloudTrail + EventBridge Integration",
      "blocks": [
        {
          "type": "paragraph",
          "text": "CloudTrail ส่ง event ไปยัง **default event bus ของ EventBridge** ได้ ทำให้ **react ต่อ API call แบบ near real-time**"
        },
        {
          "type": "paragraph",
          "text": "ใช้ rule บน EventBridge จับ API call ที่น่าสนใจ แล้วส่งต่อไปแจ้งเตือนหรือแก้ไข:"
        },
        {
          "type": "bulletList",
          "items": [
            "ตัวอย่าง: แจ้งเตือนเมื่อมีคนเรียก `DeleteBucket`, `StopInstances`, หรือแก้ security group",
            "`detail-type` (ประเภทของ event) เป็น `AWS API Call via CloudTrail`",
            "นอกจากนี้มี `AWS Console Signin via CloudTrail`, `AWS Insight via CloudTrail` ฯลฯ"
          ]
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"source\": [\"aws.s3\"],\n  \"detail-type\": [\"AWS API Call via CloudTrail\"],\n  \"detail\": {\n    \"eventSource\": [\"s3.amazonaws.com\"],\n    \"eventName\": [\"DeleteBucket\"]\n  }\n}"
        },
        {
          "type": "paragraph",
          "text": "เงื่อนไขและข้อจำกัดที่ต้องรู้ก่อนใช้ (rule ตัวอย่างข้างบนจับการลบ S3 bucket):"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้อง **เปิด CloudTrail trail (logging)** อยู่ จึงจะมี event ส่งเข้า EventBridge; **data events** (เช่น S3 object-level) ต้องตั้ง trail ให้บันทึก data event นั้นก่อน",
            "CloudTrail ส่งเข้า **default bus เท่านั้น** — ถ้าจะใช้ custom bus ต้องสร้าง rule บน default bus เพื่อ forward",
            "write management events match ด้วย rule ปกติ; **read-only management events** ต้องตั้ง rule state เป็น `ENABLED_WITH_ALL_CLOUDTRAIL_MANAGEMENT_EVENTS`",
            "target ที่ใช้บ่อย: SNS (แจ้งเตือน), Lambda (auto-remediate), SQS, Step Functions"
          ]
        },
        {
          "type": "code",
          "lang": "text",
          "text": "ใครสักคน  --API call-->  CloudTrail  --> EventBridge (default bus) --rule--> SNS / Lambda"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: CloudTrail ไม่ใช่ real-time alerting ในตัว",
          "body": "CloudTrail เองส่ง log ไป S3 ภายในประมาณ 5 นาทีและไม่ alarm เอง ถ้าโจทย์ต้อง 'แจ้งเตือนเมื่อมีใครเรียก API X' ให้ต่อ **CloudTrail → EventBridge rule → SNS/Lambda** (หรือ CloudTrail → CloudWatch Logs + metric filter + alarm)"
        }
      ]
    },
    {
      "id": "service-comparison",
      "no": "18",
      "title": "สรุปเปรียบเทียบ & เลือกบริการให้ถูก",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ส่วนนี้เป็นสรุปไว้ตัดสินใจเร็วในห้องสอบ โจทย์ DVA-C03 มักให้ scenario แล้วถามว่าควรใช้บริการไหน ความต่างของแต่ละบริการคือ keyword หลัก"
        },
        {
          "type": "comparison",
          "headers": [
            "",
            "CloudTrail",
            "CloudWatch",
            "X-Ray"
          ],
          "rows": [
            [
              "ตอบคำถาม",
              "**ใครทำอะไร** (API calls, audit)",
              "**ระบบสุขภาพดีไหม** (metrics, logs, alarms)",
              "**request ช้า/พังตรงไหน** ข้าม service"
            ],
            [
              "ข้อมูล",
              "API event history (90 วัน; trail ส่งไป S3)",
              "Metrics, logs, events, dashboard",
              "Trace, segment, service map"
            ],
            [
              "ขอบเขต",
              "ระดับ account/region/organization",
              "ระดับ resource/แอป",
              "ระดับ request ตลอดทาง (end-to-end)"
            ],
            [
              "keyword",
              "who, audit, compliance, deleted",
              "CPU, memory, alarm, log",
              "latency, bottleneck, microservices"
            ]
          ]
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
          "type": "paragraph",
          "text": "ทางลัดจับ keyword ในโจทย์ว่าควรตอบบริการไหน:"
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
    },
    {
      "q": "วิศวกรต้องการดู log ของ Lambda 3 function แบบสด ๆ พร้อม highlight คำว่า timeout ขณะแก้ incident โดยไม่ต้องรอ query ควรใช้อะไร?",
      "options": [
        "CloudWatch Logs Insights",
        "CloudWatch Logs Live Tail",
        "Export log to S3 แล้วใช้ Athena",
        "Metric filter + alarm"
      ],
      "answerIndex": 1,
      "explanation": "**Live Tail** แสดง log event ที่เพิ่ง ingest แบบ near real-time รองรับ filter/highlight และเลือกได้สูงสุด 10 log groups; Logs Insights เป็น query ย้อนหลัง, export S3 ช้า, metric filter ให้เป็น metric ไม่ใช่การดู log."
    },
    {
      "q": "ต้องการให้ EC2 ส่งทั้ง log ไฟล์และ metric ระดับ OS เช่น memory และ disk ไป CloudWatch ควรติดตั้งอะไร?",
      "options": [
        "CloudWatch Logs agent (awslogs) แบบเก่า",
        "CloudWatch unified agent",
        "X-Ray daemon",
        "เปิด detailed monitoring ของ EC2"
      ],
      "answerIndex": 1,
      "explanation": "**unified CloudWatch agent** ส่งได้ทั้ง logs และ system metrics (RAM, disk, swap ฯลฯ) และเก็บ config ใน SSM Parameter Store ได้; Logs agent เก่าส่งได้เฉพาะ logs; detailed monitoring แค่เพิ่มความถี่ของ metric พื้นฐาน (ไม่มี memory)."
    },
    {
      "q": "สร้าง metric filter นับคำว่า ERROR ใน log group ที่มี log เก่าอยู่แล้ว 10,000 บรรทัด ผลคืออะไร?",
      "options": [
        "metric นับ ERROR ของทุกบรรทัดเก่าด้วย",
        "metric นับเฉพาะ log event ที่เข้ามาหลังสร้าง filter",
        "filter จะ error เพราะ log group มีข้อมูลอยู่แล้ว",
        "metric นับย้อนหลังได้ 7 วัน"
      ],
      "answerIndex": 1,
      "explanation": "Metric filter **ไม่ทำงานย้อนหลัง** publish เฉพาะ event ที่เกิดหลังสร้าง filter; ถ้าต้องวิเคราะห์ log เก่าให้ใช้ Logs Insights."
    },
    {
      "q": "องค์กรมีหลาย AWS account ต้องการรวม event ของทุก account มา rule เดียวใน monitoring account ควรทำอย่างไร?",
      "options": [
        "ให้ monitoring account ตั้ง bus policy อนุญาต account/organization และให้แต่ละ account สร้าง rule ที่มี target เป็น event bus ของ monitoring account",
        "สร้าง IAM user ใน monitoring account ให้แต่ละ account เรียก PutEvents ด้วย access key",
        "ใช้ CloudWatch Logs subscription filter ข้าม account เท่านั้น",
        "ใช้ SNS topic เดียวกันทุก account โดยไม่ต้องตั้ง policy"
      ],
      "answerIndex": 0,
      "explanation": "EventBridge รองรับ cross-account/cross-Region event bus: receiver แก้ resource-based policy ของ bus (ระบุ account หรือ organization ID) ส่วน sender สร้าง rule ให้ target เป็น event bus ปลายทาง (มี IAM role)."
    },
    {
      "q": "X-Ray sampling rule หลายอันตรงกับ request เดียวกัน SDK จะใช้ rule ใด?",
      "options": [
        "rule ที่มี reservoir มากที่สุด",
        "rule ที่สร้างล่าสุด",
        "rule ที่ match และมีค่า priority ต่ำที่สุด (เลขน้อยสุด)",
        "ใช้ทุก rule รวมกัน"
      ],
      "answerIndex": 2,
      "explanation": "X-Ray evaluate rule ตาม **priority จากน้อยไปมาก** และใช้ rule แรกที่ match (default rule มี priority ต่ำสุดในความสำคัญ คือใช้เมื่อไม่ match rule อื่น)."
    },
    {
      "q": "แอปบน Elastic Beanstalk ไม่มี trace ใน X-Ray ทั้งที่เปิด option X-Ray daemon แล้ว สาเหตุที่ควรตรวจต่อไปคืออะไร?",
      "options": [
        "แอปยังไม่ได้ instrument ด้วย X-Ray SDK หรือ instance profile ไม่มีสิทธิ์ส่ง trace",
        "ต้องเปิด Active tracing แบบ Lambda",
        "ต้องใช้ X-Ray daemon บน Port 80",
        "ต้องย้ายไป Multicontainer Docker"
      ],
      "answerIndex": 0,
      "explanation": "Beanstalk เปิด daemon ให้ แต่แอปต้อง instrument ด้วย SDK เอง และ daemon ใช้สิทธิ์จาก instance profile (ต้องมี xray:PutTraceSegments/PutTelemetryRecords)."
    },
    {
      "q": "ต้องการแจ้งเตือนทาง SNS ทันทีเมื่อมีใครเรียก API DeleteBucket ในบัญชี ควรออกแบบอย่างไร?",
      "options": [
        "CloudWatch alarm บน metric ของ S3",
        "EventBridge rule บน default bus ที่ match detail-type 'AWS API Call via CloudTrail' และ eventName DeleteBucket แล้ว target เป็น SNS",
        "X-Ray sampling rule",
        "AWS Config rule อย่างเดียว"
      ],
      "answerIndex": 1,
      "explanation": "CloudTrail (ต้องมี trail เปิดอยู่) ส่ง API event เข้า EventBridge default bus; สร้าง rule match eventName แล้วส่งไป SNS/Lambda."
    },
    {
      "q": "Annotation ใน X-Ray ต่างจาก metadata อย่างไรในเชิงการใช้งานกับ filter expression และ limit?",
      "options": [
        "Annotation ไม่ index; metadata index",
        "ทั้งคู่ index และไม่มี limit",
        "Annotation index ใช้ filter ได้ (สูงสุด 50 ต่อ trace); metadata ไม่ index",
        "Metadata ใช้ filter ได้เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "Annotation เป็น key-value ที่ X-Ray index (string/number/boolean) ใช้ใน filter expression ได้ สูงสุด 50 annotations ต่อ trace ส่วน metadata ไม่ index และเก็บ object/array ได้."
    }
  ],
  "midQuestions": [
    {
      "q": "ทีมรันแอป Java บน EC2 หลายสิบเครื่อง และต้องการตั้ง alarm เมื่อการใช้ memory เกิน 80% แต่เปิดดู metric ใน namespace AWS/EC2 แล้วไม่พบ memory เลย ทีมต้องการ **เก็บ memory และ disk usage โดยจัดการ config ส่วนกลาง** ควรทำอย่างไร?",
      "options": [
        "ติดตั้ง CloudWatch Unified Agent และเก็บ config ไว้ใน SSM Parameter Store",
        "เปิด EC2 detailed monitoring เพื่อให้ส่ง memory metric ทุก 1 นาที",
        "ติดตั้ง CloudWatch Logs Agent รุ่นเก่าและตั้งค่าไฟล์ awslogs.conf บนทุกเครื่อง",
        "ใช้ CloudTrail data events เก็บ API call ที่เกี่ยวกับ memory ของ instance"
      ],
      "answerIndex": 0,
      "explanation": "EC2 **ไม่ส่ง memory/disk metric** ให้เอง ต้องใช้ **CloudWatch Unified Agent** ที่ส่งทั้ง logs และ system metrics (RAM, disk, swap, netstat, process) และเก็บ config ส่วนกลางใน **SSM Parameter Store** ได้ · detailed monitoring แค่ทำให้ metric เดิมถี่ขึ้นเป็น 1 นาที ไม่เพิ่ม memory · Logs Agent รุ่นเก่าส่งได้เฉพาะ logs · CloudTrail บันทึก API call ไม่ใช่ metric ของระบบ"
    },
    {
      "q": "บริษัทต้องการเก็บ custom metric เวลาตอบสนองของ payment API ที่ความละเอียด 1 วินาที เพื่อตั้ง alarm ที่ตรวจทุก 10 วินาที และส่งผ่านคำสั่ง `put-metric-data` ทีมต้องการ **high-resolution metric** ควรตั้งค่าใด?",
      "options": [
        "เปิด detailed monitoring ของ EC2 เพื่อให้ metric ละเอียดระดับ 1 วินาที",
        "ส่ง PutMetricData พร้อมระบุ `--storage-resolution 1`",
        "ส่ง PutMetricData แบบ standard resolution แล้วตั้ง alarm period เป็น 10 วินาที",
        "ตั้ง StorageResolution เป็น 5 เพื่อให้ได้ความละเอียดที่ละเอียดกว่า 1 นาที"
      ],
      "answerIndex": 1,
      "explanation": "**StorageResolution = 1** ทำให้เป็น high-resolution (1 วินาที) ซึ่งใช้กับ alarm period สั้น 10 หรือ 30 วินาทีได้ (ค่าที่รองรับคือ 1 หรือ 60 เท่านั้น) · detailed monitoring ของ EC2 ละเอียดแค่ 1 นาที · standard resolution (60 วินาที) แม้ตั้ง period สั้นก็ไม่มีข้อมูลละเอียดพอ · ค่า 5 ไม่ใช่ค่าที่รองรับ"
    },
    {
      "q": "แอปเขียน log ลง CloudWatch Logs และทีมต้องการ **แจ้งเตือนเมื่อพบคำว่า `ERROR` เกิน 10 ครั้งใน 5 นาที** โดยไม่แก้โค้ดแอปและไม่ต้องรัน query เอง ควรตั้งค่าอย่างไร?",
      "options": [
        "รัน Logs Insights query ทุก 5 นาทีด้วย EventBridge schedule แล้วส่งผลให้ SNS",
        "สร้าง Subscription Filter ส่ง log ไป Firehose แล้วนับ ERROR ใน S3 ด้วย Athena",
        "สร้าง Metric Filter นับ ERROR เป็น metric แล้วตั้ง CloudWatch Alarm ส่ง SNS",
        "เปิด CloudWatch Logs anomaly detection บน log group แล้วรอให้แจ้งเตือนเมื่อพบรูปแบบผิดปกติ"
      ],
      "answerIndex": 2,
      "explanation": "**Metric Filter** แปลง pattern ใน log เป็น CloudWatch metric แล้วผูก **Alarm → SNS** ได้ โดยไม่แก้โค้ด · Logs Insights เป็น query แบบ interactive ไม่ใช่กลไก alarm และต้องเขียน automation เอง · Subscription Filter + Firehose + Athena ซับซ้อนและไม่ near-real-time พอสำหรับ alarm · Anomaly detection หา pattern ที่ผิดปกติ ไม่ใช่การนับตาม threshold ที่กำหนด (เกิน 10 ครั้งใน 5 นาที)"
    },
    {
      "q": "ทีมสร้าง Metric Filter นับ `Exception` ใน log group ที่มี log เก่าสะสมมาหลายเดือน แต่หลังสร้าง filter พบว่า metric ไม่มีข้อมูลก่อนเวลาที่สร้าง และมีช่วงที่ metric ขาดหายเมื่อไม่มี Exception เลย ทีมต้องการ **ให้ metric มีค่า 0 เมื่อไม่มี match** ควรทำอย่างไร?",
      "options": [
        "รัน filter ซ้ำกับ log เก่าโดยใช้ option สร้าง metric ย้อนหลัง",
        "เพิ่ม dimension ให้ metric แล้วตั้ง default value เป็น 0 ในคราวเดียวกัน",
        "เปลี่ยน log group เป็น Infrequent Access class เพื่อให้ metric ต่อเนื่อง",
        "ตั้ง default value เป็น 0 ใน metric transformation ของ filter"
      ],
      "answerIndex": 3,
      "explanation": "Metric Filter มี **default value** (ค่าที่ report เมื่อมี log เข้ามาแต่ไม่ match) ตั้งเป็น **0** กัน metric ขาดช่วง และ filter **ไม่ย้อนหลัง** publish เฉพาะ event หลังสร้าง · ไม่มี option สร้างย้อนหลัง · ถ้า assign **dimensions** จะ **ตั้ง default value ไม่ได้** · Metric Filter รองรับเฉพาะ log group แบบ Standard class"
    },
    {
      "q": "ทีมต้องการส่ง application log ไปยัง Amazon OpenSearch Service เพื่อให้ค้นหาได้ภายในไม่กี่วินาทีหลัง log เกิดขึ้น ที่ผ่านมาทีมใช้ `CreateExportTask` ไป S3 แล้วโหลดต่อ แต่ล่าช้าเกินไป ทีมต้องการ **near-real-time โดยไม่เขียนโค้ดเอง** ควรทำอย่างไร?",
      "options": [
        "ตั้ง Subscription Filter บน log group ส่งไป Amazon Data Firehose ปลายทาง OpenSearch",
        "ตั้ง schedule ให้ CreateExportTask รันทุก 1 นาทีแล้วโหลดไฟล์จาก S3 เข้า OpenSearch",
        "ตั้ง Metric Filter ที่ส่ง log ทุกบรรทัดไป OpenSearch ผ่าน CloudWatch alarm action",
        "ใช้ Logs Insights query ทุก 1 นาทีแล้ว export ผลลัพธ์ไปยัง OpenSearch ด้วย Lambda"
      ],
      "answerIndex": 0,
      "explanation": "**Subscription Filter** stream log แบบ real-time ไป Kinesis Data Streams, **Firehose** หรือ Lambda และ Firehose มี destination เป็น OpenSearch ได้ โดยไม่ต้องเขียนโค้ด · Export to S3 เป็น batch อาจใช้เวลาถึง **12 ชั่วโมง** ถี่ขึ้นไม่ได้ · Metric Filter สร้าง metric ไม่ได้ส่ง log · Logs Insights เป็น query ไม่ใช่ pipeline และต้องเขียน Lambda เอง"
    },
    {
      "q": "ฟังก์ชัน Lambda ประมวลผลคำสั่งซื้อและต้องส่ง custom metric (latency, จำนวน order) หลายตัวพร้อม dimension ทุก invocation ทีมกังวลว่าการเรียก `PutMetricData` แบบ synchronous จะเพิ่ม latency และโดน throttle ทีมต้องการ **ไม่เพิ่ม latency และไม่เรียก API** ควรทำอย่างไร?",
      "options": [
        "สร้าง Metric Filter ต่อ metric แต่ละตัวบน log group เพื่อดึงค่าตัวเลขจาก log",
        "พิมพ์ log แบบ JSON ในรูปแบบ Embedded Metric Format ให้ CloudWatch extract เป็น metric",
        "เรียก PutMetricData แบบ async ด้วย SDK ที่ตั้งค่า retry สูงสุดไว้ใน Lambda",
        "ใช้ X-Ray annotations ส่งค่า latency แล้วให้ X-Ray แปลงเป็น CloudWatch metric"
      ],
      "answerIndex": 1,
      "explanation": "**EMF** คือ structured JSON log (key `_aws.CloudWatchMetrics`) ที่ CloudWatch **extract เป็น custom metric แบบ asynchronous** ไม่ต้องเรียก PutMetricData จึงไม่มี latency และไม่มีปัญหา throttle · Metric Filter ต้องสร้างทีละ filter และ pattern ต่อ metric · การเรียก API แบบ async ก็ยังเป็น network call เพิ่มใน code path · X-Ray annotations ใช้ filter trace ไม่ใช่สร้าง CloudWatch metric"
    },
    {
      "q": "หลังเกิด incident ทีมต้องการหา request ที่ error มากที่สุด 20 รายการล่าสุดจาก log หลาย log group พร้อมกัน โดยกรองเฉพาะบรรทัดที่มีคำว่า `ERROR` และจัดเรียงตามเวลา ทีมต้องการ **query แบบ interactive โดยไม่ย้าย log ไปที่อื่น** ควรใช้อะไร?",
      "options": [
        "CreateExportTask ส่ง log ไป S3 แล้วค้นด้วย Athena",
        "Metric Filter นับ ERROR แล้วดูกราฟใน CloudWatch dashboard",
        "CloudWatch Logs Insights query ด้วย `filter`, `sort` และ `limit`",
        "Subscription Filter ส่ง log ไป Kinesis แล้ว query ด้วย Managed Flink"
      ],
      "answerIndex": 2,
      "explanation": "**Logs Insights** ใช้ query log แบบ interactive ข้ามหลาย log group ด้วยภาษา query เช่น `filter @message like /ERROR/ | sort @timestamp desc | limit 20` โดย log ยังอยู่ที่เดิม · Export to S3 + Athena ต้องรอ export (อาจถึง 12 ชั่วโมง) และย้ายข้อมูล · Metric Filter ให้ตัวเลขนับ ไม่ได้ให้ข้อความ log · Kinesis + Flink ซับซ้อนเกินสำหรับงานสืบสวนครั้งเดียว"
    },
    {
      "q": "วิศวกรกำลัง debug incident จริงและต้องเห็น log event ที่เพิ่ง ingest เข้ามาจาก 3 log groups ของ microservices แบบสด ๆ เฉพาะบรรทัดที่มี `Timeout` พร้อมไฮไลต์คำที่สนใจ **โดยไม่ต้องรอ query ซ้ำ** ควรใช้ฟีเจอร์ใด?",
      "options": [
        "Logs Insights query ที่ตั้ง auto-refresh ทุก 5 วินาทีบน log group ทั้ง 3",
        "Export log ทั้ง 3 group ไป S3 ทุกชั่วโมงแล้วค้นด้วย Athena ระหว่าง incident",
        "Metric Filter สำหรับคำว่า Timeout แล้วเปิด dashboard ของ metric ดูแทน log",
        "CloudWatch Logs Live Tail ที่เลือก log group ทั้ง 3 และใส่ filter pattern"
      ],
      "answerIndex": 3,
      "explanation": "**Live Tail** ดู log ที่เพิ่ง ingest แบบ near real-time คล้าย `tail -f` เลือกหลาย log group ใน session เดียวได้ ใช้ filter pattern และ highlight คำได้ (ใช้กับ log group class Standard) · Logs Insights เป็น query ที่ต้อง run ซ้ำ ไม่ใช่ stream สด · Export + Athena ช้าเกินสำหรับ incident · Metric Filter ให้ตัวเลข ไม่เห็นข้อความ log"
    },
    {
      "q": "ทีมความปลอดภัยสั่งให้ log group ของระบบ production ที่มีอยู่แล้ว ต้องเข้ารหัสด้วย KMS customer managed key ทีมพยายามตั้งค่าผ่าน Console บน log group เดิมแต่ไม่พบตัวเลือก ทีมต้องการ **เข้ารหัส log group เดิมโดยไม่สร้างใหม่** ควรทำอย่างไร?",
      "options": [
        "ใช้ `aws logs associate-kms-key` กับ log group เดิมและให้สิทธิ์ CloudWatch Logs บน key",
        "สร้าง log group ใหม่ด้วย `create-log-group --kms-key-id` แล้วย้าย log เก่าเข้าไป",
        "เปิด encryption ของ log group ผ่านหน้า Console แล้วเลือก KMS key ที่ต้องการ",
        "ตั้ง retention policy เป็น never expire เพื่อให้ log ถูกเข้ารหัสอัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "log group ที่มีอยู่แล้วต้องใช้ **`associate-kms-key`** (ตั้งผ่าน Console กับ group เดิมไม่ได้) และ **CloudWatch Logs ต้องมีสิทธิ์ใช้ key** ใน key policy (เฉพาะ log event ที่ ingest หลังผูก key เท่านั้นที่ถูกเข้ารหัสด้วย key นั้น) · การสร้างใหม่ (`create-log-group --kms-key-id`) ใช้ได้แต่ไม่ตรงเงื่อนไขไม่สร้างใหม่ และ log เก่าย้ายยาก · Console ไม่รองรับกับ group เดิม · retention ไม่เกี่ยวกับการเข้ารหัส"
    },
    {
      "q": "EC2 instance เดี่ยวที่รันระบบ legacy ล้มเหลว system status check (`StatusCheckFailed_System`) เป็นครั้งคราวเพราะปัญหา hardware ของ host ทีมต้องการให้ instance **กลับมาทำงานเองโดยคง private IP, Elastic IP และ instance ID เดิม** ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง alarm เดียวกันแต่ให้ใช้ action terminate เพื่อให้ ASG สร้าง instance ใหม่แทน",
        "ตั้ง CloudWatch alarm บน StatusCheckFailed_System ด้วย EC2 recover action",
        "ตั้ง alarm บน CPUUtilization ให้ trigger Auto Scaling action เพิ่ม capacity",
        "ตั้ง alarm เดียวกันแต่ให้ใช้ action reboot เพื่อให้ย้ายไป host ใหม่"
      ],
      "answerIndex": 1,
      "explanation": "**EC2 recover action** บน alarm `StatusCheckFailed_System` ย้าย instance ไป hardware ใหม่ โดยคง private IP, Elastic IP, metadata และ placement group เดิม · terminate + ASG สร้าง instance ใหม่ ID และ IP ต่างไปจากเดิม · CPU alarm ไม่เกี่ยวกับ system status check และ scaling ไม่ใช่การกู้คืน · reboot รีสตาร์ตบน host เดิม ไม่ย้าย host"
    },
    {
      "q": "ทีม SRE มี alarm แยก 2 ตัวคือ CPU สูงและ network out สูง ซึ่งแต่ละตัวเข้า ALARM บ่อยเพราะงาน batch ปกติ ทำให้ถูกแจ้งเตือนมากเกินไป ทีมต้องการแจ้งเตือนเฉพาะเมื่อ **ทั้งสองเงื่อนไขเกิดพร้อมกัน** ควรใช้อะไร?",
      "options": [
        "สร้าง alarm ที่ใช้ metric math หาค่าเฉลี่ยของ CPU และ network แล้วตั้ง threshold เดียว",
        "ตั้งทั้งสอง alarm ให้ส่ง SNS ไปยัง Lambda เดียวกันที่ตัดสินใจเองว่าจะแจ้งเตือนหรือไม่",
        "สร้าง Composite Alarm ที่รวมสอง alarm ด้วยตรรกะ AND",
        "เพิ่มจำนวน datapoints to alarm ของแต่ละ alarm เป็น 5 ใน 5 เพื่อให้เข้า ALARM ยากขึ้น"
      ],
      "answerIndex": 2,
      "explanation": "**Composite Alarm** รวมหลาย alarm ด้วย **AND/OR** ลด alarm noise แจ้งเตือนเมื่อเงื่อนไขทั้งสองเป็นจริงพร้อมกัน · metric math เฉลี่ย CPU(%) กับ network (bytes) คนละหน่วยไม่มีความหมาย · Lambda ตัดสินใจเองต้องเขียนและดูแลโค้ดเพิ่ม · การเพิ่ม datapoints ทำให้แต่ละ alarm ช้าลงแต่ไม่ได้ผูกสองเงื่อนไขเข้าด้วยกัน"
    },
    {
      "q": "ทีม QA ต้องการตรวจสอบว่า checkout flow (login → เพิ่มสินค้า → จ่ายเงิน) ของเว็บใช้งานได้ ทุก 5 นาที แม้ไม่มีผู้ใช้จริงเข้ามาช่วงตี 3 และต้องเก็บ screenshot เมื่อขั้นตอนใดพัง ทีมต้องการ **ตรวจก่อนลูกค้าเจอปัญหา** ควรใช้อะไร?",
      "options": [
        "Route 53 health check ที่ตรวจ endpoint ของหน้า checkout ทุก 30 วินาที",
        "X-Ray tracing บนเว็บเพื่อดูว่า request ของผู้ใช้จริงล้มเหลวที่ขั้นตอนใด",
        "CloudWatch alarm บน metric 5XXError ของ load balancer หน้าเว็บ",
        "CloudWatch Synthetics canary แบบ GUI workflow ที่รันตาม schedule"
      ],
      "answerIndex": 3,
      "explanation": "**Synthetics canary** คือ script ที่รันตาม schedule จำลองผู้ใช้ (รวม GUI workflow หลายขั้นตอน) เก็บ screenshot/HAR ใน S3 และส่ง metric เช่น SuccessPercent จึงรู้ปัญหา **ก่อนลูกค้าเจอ** แม้ไม่มี traffic · Route 53 health check ตรวจแค่ endpoint ตอบหรือไม่ ไม่รัน user flow · X-Ray ต้องมี request จริงเข้ามา · 5XXError วัดจาก traffic จริงและไม่เก็บ screenshot"
    },
    {
      "q": "ทีมมี Lambda ที่ต้องรันทุกวันเวลา 02:00 UTC เพื่อสรุปรายงาน ทีมไม่ต้องการดูแล server ใด ๆ และต้องการ **ค่าใช้จ่ายและงานดูแลน้อยที่สุด** ควรตั้งค่าอย่างไร?",
      "options": [
        "สร้าง EventBridge schedule rule แบบ cron เรียก Lambda เป็น target",
        "ตั้ง cron job บน EC2 t3.micro ที่ใช้ AWS CLI เรียก Lambda ตามเวลา",
        "สร้าง Step Functions state machine ที่ loop รอ 24 ชั่วโมงแล้วเรียก Lambda",
        "ตั้ง CloudWatch alarm บน metric เวลาที่ให้ trigger Lambda ตอน 02:00 UTC"
      ],
      "answerIndex": 0,
      "explanation": "**EventBridge schedule** (rule หรือ EventBridge Scheduler แบบ `cron(...)` หรือ `rate(...)`) เรียก Lambda แบบ serverless จ่ายเฉพาะที่ใช้ · cron บน EC2 ต้องดูแล server และจ่ายตลอดเวลา · Step Functions แบบ loop รอ 24 ชั่วโมงซับซ้อนและเสียเงินตามจำนวน state transition เกินความจำเป็น · alarm ถูก trigger จาก metric ไม่ใช่นาฬิกา"
    },
    {
      "q": "บริษัทมี 25 AWS accounts ใน Organizations และต้องการรวม event จากทุก account (เช่น EC2 state change) มาไว้ที่ security account เดียวเพื่อประมวลผลด้วย rule เดียว ทีมต้องการ **ไม่เปิดสิทธิ์ให้ทุก account ในโลก** ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง resource policy ของ event bus ให้ Principal เป็น `*` แล้วให้แต่ละ account ส่ง event เข้ามาเอง",
        "ตั้ง resource policy ของ event bus ปลายทางให้ org ID แล้วให้แต่ละ account ตั้ง rule ชี้ไป bus นั้น",
        "สร้าง IAM user ใน security account ให้แต่ละ account เรียก PutEvents ข้าม account ด้วย access key",
        "ตั้ง CloudTrail organization trail แล้วให้ security account อ่าน log จาก S3 เพื่อ trigger rule"
      ],
      "answerIndex": 1,
      "explanation": "รวม event ข้าม account ใช้ **cross-account event bus**: ฝั่ง receiver แก้ **resource-based policy ของ bus** ให้ org ID ที่ระบุ ฝั่ง sender สร้าง **rule ที่ target เป็น bus ปลายทาง** · `*` เปิดให้ account ใดก็ส่งได้ ขัดข้อกำหนด · access key ของ IAM user เป็นวิธีที่ไม่ปลอดภัยและดูแลยาก · organization trail บันทึก API call ไม่ใช่ event ทั่วไปของ service และไม่ near-real-time"
    },
    {
      "q": "ทีมมี custom event bus ของแอป หลังแก้ bug ใน Lambda target ทีมต้องการ **ส่ง event ของเมื่อวานกลับเข้าไปประมวลผลใหม่** บน bus เดิม โดยไม่ต้องให้ producer ส่งซ้ำ ควรใช้ฟีเจอร์ใด?",
      "options": [
        "ใช้ Schema Registry ดึง event เก่ากลับมาจาก schema ที่บันทึกไว้",
        "ตั้ง DLQ บน rule target แล้ว redrive event เก่าทั้งหมดจาก DLQ กลับมา",
        "ใช้ EventBridge Archive & Replay ที่ตั้ง archive ไว้บน event bus",
        "ใช้ CloudWatch Logs Insights query event เก่าแล้วส่งซ้ำด้วย PutEvents"
      ],
      "answerIndex": 2,
      "explanation": "**Archive & Replay** เก็บ event จาก bus ไว้ แล้ว replay ย้อนหลังเข้า bus ได้ภายหลัง (ต้องสร้าง archive ไว้ก่อน) · Schema Registry เก็บ **โครงสร้าง** ของ event และสร้าง code bindings ไม่ได้เก็บตัว event · DLQ ของ target เก็บเฉพาะ event ที่ส่งไม่สำเร็จ ไม่ใช่ event ทั้งหมดของเมื่อวาน · Logs Insights ต้องมี event เก็บใน log และต้องเขียนโค้ดส่งซ้ำเอง"
    },
    {
      "q": "ทีมใช้ X-Ray กับแอป microservices และต้องการหา trace ของลูกค้ารายหนึ่ง (`customerId = C-1042`) ที่รายงานว่าช้า ทีมต้องการ **ค้นหา trace ตาม customerId ใน X-Ray console** ควรบันทึกค่านี้อย่างไรใน segment?",
      "options": [
        "เพิ่มเป็น metadata ด้วย key `customerId` ใน namespace ของแอป",
        "ใส่ใน HTTP header `X-Amzn-Trace-Id` ให้ค่าเป็น customerId โดยตรง",
        "เขียนเป็น log line ลง CloudWatch Logs แล้วค้นหาด้วย Logs Insights",
        "เพิ่มเป็น annotation ด้วย key `customerId`"
      ],
      "answerIndex": 3,
      "explanation": "**Annotations** เป็น key-value ที่ **index** ใช้ filter/search trace ใน console ได้ (สูงสุด 50 ต่อ trace) · **Metadata** ไม่ index ค้นหาไม่ได้ เหมาะเก็บข้อมูลเพิ่มเติม · `X-Amzn-Trace-Id` เป็นรูปแบบ trace ID ที่ X-Ray กำหนดเอง (`1-<epoch>-<random>`) ใส่ค่าอื่นไม่ได้ · Logs Insights ค้นหา log ไม่ใช่ trace ใน X-Ray"
    },
    {
      "q": "API บน API Gateway (เปิด X-Ray tracing) ที่เรียก Lambda สร้าง trace จำนวนมาก ทีมต้องการ **ลดสัดส่วน trace ที่เก็บ** เหลือประมาณ 1% สำหรับ endpoint `/health` ที่ถูกเรียกถี่ โดย **ไม่ต้องแก้โค้ดหรือ redeploy** ควรทำอย่างไร?",
      "options": [
        "สร้าง sampling rule ใน X-Ray ที่ match URL path `/health` และตั้ง rate 0.01",
        "ตั้งค่า sampling rate ในโค้ดของ Lambda ด้วย X-Ray SDK แล้ว deploy เวอร์ชันใหม่",
        "ตั้ง sampling rule ที่ API Gateway ให้ดูเฉพาะ header `X-Amzn-Trace-Id` ที่ลงท้ายด้วย health",
        "ปิด active tracing ของ Lambda แล้วเปิดใหม่เมื่อต้องการ trace ของ endpoint อื่น"
      ],
      "answerIndex": 0,
      "explanation": "**Sampling rules** ตั้งที่ X-Ray console/API ได้โดยไม่ต้องแก้โค้ดหรือ redeploy โดย match ด้วย URL path, HTTP method ฯลฯ และมีผลที่จุดเริ่ม trace (API Gateway) ซึ่งเป็นผู้ตัดสินใจ sampling ให้ Lambda ที่อยู่ถัดไป (Lambda ทำตามการตัดสินใจ sampling ที่ส่งต่อมาใน trace header) · แก้ในโค้ดต้อง deploy ใหม่และขัดเงื่อนไข · header trace ID ไม่ได้ใช้ match rule และเป็น ID ที่ระบบสร้าง · ปิด/เปิด tracing เป็นการตัดสินใจทั้ง function ไม่ใช่เฉพาะ endpoint"
    },
    {
      "q": "ทีมรัน container บน ECS Fargate และเปิด X-Ray SDK ในแอปแล้ว แต่ไม่พบ trace ใน X-Ray เลย ทีมตรวจสอบพบว่าแอป instrument ถูกต้อง ทีมต้องการ **ให้ trace ส่งถึง X-Ray** บน Fargate ควรทำอย่างไร?",
      "options": [
        "ติดตั้ง X-Ray daemon บน host ของ Fargate แล้วให้ execution role มีสิทธิ์เขียน trace",
        "เพิ่ม X-Ray daemon เป็น sidecar container (UDP 2000) และให้ task role มี AWSXRayDaemonWriteAccess",
        "เปิด Active Tracing ใน task definition ของ Fargate ให้ AWS จัดการ daemon แทน",
        "เปิด port 443 ใน security group ของ task เพื่อให้ SDK ส่ง trace ตรงไป X-Ray API"
      ],
      "answerIndex": 1,
      "explanation": "Fargate ไม่มี daemon ให้ ต้องรัน **X-Ray daemon (หรือ ADOT Collector) เป็น sidecar** ใน task definition เดียวกัน เปิด **UDP 2000** และสิทธิ์ต้องอยู่ที่ **task role** (ไม่ใช่ execution role) · Fargate ไม่ให้เข้าถึง host · Active Tracing เป็นของ Lambda · SDK ส่ง segment ผ่าน UDP ไปที่ daemon ไม่ได้ส่งตรง API ผ่าน 443"
    },
    {
      "q": "ทีมเปิด Active tracing ของ Lambda แล้วแต่ trace ไม่ปรากฏใน X-Ray ตรวจพบว่า execution role ของ function ไม่มีสิทธิ์ที่เกี่ยวกับ X-Ray ทีมต้องการ **ให้ function ส่ง trace ได้ตาม least privilege** ควรเพิ่มสิทธิ์ใด?",
      "options": [
        "แนบ AWSXrayReadOnlyAccess ที่ execution role เพื่อให้อ่าน trace ที่ส่งเข้ามา",
        "เพิ่ม `xray:*` บน Resource `*` ให้ execution role เพื่อให้ใช้ได้ทุก action",
        "แนบ AWSXRayDaemonWriteAccess ที่ execution role (PutTraceSegments, PutTelemetryRecords)",
        "ติดตั้ง X-Ray daemon เป็น Lambda layer เพราะ Lambda ไม่ได้จัดการ daemon ให้"
      ],
      "answerIndex": 2,
      "explanation": "Lambda ต้องมี IAM สิทธิ์เขียน trace คือ **AWSXRayDaemonWriteAccess** (PutTraceSegments, PutTelemetryRecords) ซึ่งตรงกับ least privilege · ReadOnlyAccess เป็นสิทธิ์อ่าน (GetServiceGraph, BatchGetTraces) ไม่ใช่เขียน · `xray:*` กว้างเกินจำเป็น · Lambda **จัดการ daemon ให้เองเมื่อเปิด Active tracing** ไม่ต้องติดตั้ง"
    },
    {
      "q": "แอปบน Elastic Beanstalk (Linux platform) ถูก instrument ด้วย X-Ray SDK แล้ว แต่ยังไม่มี trace ทีมต้องการเปิด daemon บน environment **ด้วยการตั้งค่าใน configuration ไม่ต้องติดตั้งเอง** ควรทำอย่างไร?",
      "options": [
        "ใช้ user data script ติดตั้ง X-Ray daemon บน instance เองทุกครั้งที่ environment scale",
        "เปิด Active Tracing ใน Beanstalk environment เหมือนการตั้งค่าของ Lambda",
        "เพิ่ม AWSXRayDaemonWriteAccess ให้ instance profile อย่างเดียวแล้ว daemon จะรันเองอัตโนมัติ",
        "เปิด X-Ray daemon ใน Software configuration หรือตั้ง `XRayEnabled: true` ใน .ebextensions"
      ],
      "answerIndex": 3,
      "explanation": "platform ของ Beanstalk **มี daemon ติดมาให้** แค่เปิดใน Console (Software → X-Ray daemon) หรือใส่ `option_settings: aws:elasticbeanstalk:xray: XRayEnabled: true` และ instance profile ต้องมีสิทธิ์ส่ง trace · user data เป็นการติดตั้งเองที่ไม่จำเป็น · Active Tracing เป็นของ Lambda/API Gateway · สิทธิ์ของ instance profile จำเป็นแต่ไม่พอ ต้องเปิด daemon ในการตั้งค่า environment ด้วย"
    },
    {
      "q": "บริษัทต้องการ instrument แอปด้วยมาตรฐานเปิด และส่ง trace ไปทั้ง AWS X-Ray และ Datadog **พร้อมกันจาก instrumentation ชุดเดียว** โดยไม่ผูกกับ vendor เดียว ควรเลือกอะไร?",
      "options": [
        "AWS Distro for OpenTelemetry (ADOT)",
        "X-Ray SDK ร่วมกับ X-Ray daemon บนทุก instance",
        "CloudWatch Embedded Metric Format ใน log ของแอปพลิเคชัน",
        "CloudWatch Synthetics canary ที่รันจากหลาย Region พร้อมกัน"
      ],
      "answerIndex": 0,
      "explanation": "**ADOT** คือ OpenTelemetry distribution ที่ instrument ครั้งเดียวแล้วส่งไป **หลาย backend** (X-Ray, CloudWatch, Datadog, Jaeger, Prometheus) และ AWS แนะนำสำหรับงานใหม่ (X-Ray SDK/daemon เข้าสู่ maintenance mode ตั้งแต่ 25 ก.พ. 2026) · X-Ray SDK ส่งได้เฉพาะ X-Ray · EMF สร้าง metric จาก log ไม่ใช่ tracing · Synthetics เป็น proactive monitoring ไม่ใช่การ instrument แอป"
    },
    {
      "q": "ทีมต้องสืบหาสาเหตุที่ S3 bucket สำคัญถูกลบเมื่อสัปดาห์ที่แล้ว ว่า **ใครเป็นคนเรียก `DeleteBucket` และมาจาก IP ใด** โดยไม่ได้สร้าง trail หรือเปิด server access logging ไว้ก่อนหน้า ควรทำอย่างไร?",
      "options": [
        "รัน CloudWatch Logs Insights กับ S3 server access logs ของ bucket เพื่อหา request ที่ลบ bucket",
        "ค้นหา event `DeleteBucket` ใน CloudTrail event history ของ account",
        "เปิดใช้ X-Ray tracing บน S3 แล้วค้น trace ย้อนหลังที่เกี่ยวกับการลบ bucket",
        "ตรวจสอบ CloudWatch metric BucketSizeBytes เพื่อหาผู้ที่ลบ bucket"
      ],
      "answerIndex": 1,
      "explanation": "**CloudTrail** ตอบ 'ใครทำอะไร' โดย event history (management events) เปิดไว้ default และย้อนหลัง **90 วัน** ได้ แม้ไม่มี trail · server access logging ต้องเปิดไว้ก่อนเกิดเหตุจึงจะมีข้อมูล ซึ่งกรณีนี้ไม่ได้เปิด · X-Ray เป็น tracing ของ request ในแอป ไม่ใช่ audit · metric ไม่บอกตัวตนผู้เรียก"
    },
    {
      "q": "ฝ่าย compliance ต้องการบันทึกว่าใครเรียก `GetObject` กับไฟล์ใน S3 bucket ที่เก็บเอกสารลูกค้า ทีมเปิด CloudTrail ไว้แล้วแต่ค้นไม่เจอ event เหล่านี้เลย ทีมต้องการ **บันทึกการเข้าถึง object ระดับไฟล์** ควรทำอย่างไร?",
      "options": [
        "เปิด CloudTrail Insights เพื่อให้บันทึกการเข้าถึง object ที่ผิดปกติเพิ่มเติม",
        "เปิด multi-region trail เพื่อให้ครอบคลุม event ของทุก Region รวมถึง GetObject",
        "ตั้ง trail ให้บันทึก S3 data events ของ bucket นั้น",
        "เปิด log file integrity validation เพื่อให้บันทึกการเข้าถึง object ครบถ้วน"
      ],
      "answerIndex": 2,
      "explanation": "**Data events** (เช่น S3 GetObject/PutObject, Lambda Invoke) **ปิดเป็น default** (ปริมาณสูง เสียเงินเพิ่ม) ต้องเปิดเองใน trail · Insights ตรวจจับ activity ผิดปกติ ไม่ใช่การเพิ่มชนิด event · multi-region ขยายขอบเขต Region แต่ไม่เปิด data events · integrity validation พิสูจน์ว่า log ไม่ถูกแก้ ไม่ได้เพิ่มการบันทึก"
    },
    {
      "q": "ทีมความปลอดภัยต้องการได้รับแจ้งเตือนทาง SNS **ภายในไม่กี่วินาที** เมื่อมีผู้ใช้เรียก `StopInstances` กับ EC2 ใน production ทีมต้องการ **ไม่รอไฟล์ log ที่ส่งไป S3** ควรทำอย่างไร?",
      "options": [
        "ตั้ง Athena query บนไฟล์ CloudTrail ใน S3 ทุก 1 นาทีแล้วส่งผลไป SNS",
        "ตั้ง CloudWatch alarm บน metric StatusCheckFailed ของ EC2 ให้ส่งไป SNS",
        "เปิด CloudTrail Insights แล้วรอให้ Insights ตรวจจับ event StopInstances เอง",
        "สร้าง EventBridge rule จับ `AWS API Call via CloudTrail` ที่ eventName StopInstances ส่งไป SNS"
      ],
      "answerIndex": 3,
      "explanation": "CloudTrail ส่ง event เข้า **default event bus** ของ EventBridge ทำให้ react แบบ near real-time ได้ โดย pattern `detail-type = AWS API Call via CloudTrail` + `eventName` แล้วต่อ target เป็น SNS · ไฟล์ใน S3 ถูกส่งภายในประมาณ 5 นาที และต้องมี query เอง · StatusCheckFailed วัดสถานะ hardware ไม่ใช่การที่ใครสั่ง stop · Insights ตรวจ pattern ผิดปกติของ API ไม่ใช่การแจ้งทุก API call ที่กำหนด"
    },
    {
      "q": "ผู้ตรวจสอบภายนอกต้องการหลักฐานว่า log file ของ CloudTrail ที่เก็บใน S3 **ไม่ถูกแก้ไขหรือลบ** หลังถูกเขียนลงไป ทีมต้องการเปิดฟีเจอร์ที่ **พิสูจน์ความถูกต้องของไฟล์ log** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด log file integrity validation บน trail",
        "เปิด CloudTrail Insights บน trail เพื่อตรวจจับการแก้ไขไฟล์ log",
        "เปิด S3 Object Lock บน bucket ที่เก็บ log เพื่อพิสูจน์ว่าไฟล์ไม่ถูกแก้",
        "เข้ารหัสไฟล์ log ด้วย SSE-KMS เพื่อพิสูจน์ว่าไฟล์ไม่ถูกแก้ไข"
      ],
      "answerIndex": 0,
      "explanation": "**Log File Integrity Validation** ใช้ SHA-256 hashing + RSA signing สร้าง digest file พิสูจน์ว่า log ไม่ถูกแก้ไข/ลบ · Insights ตรวจจับกิจกรรม API ผิดปกติ ไม่เกี่ยวกับความถูกต้องของไฟล์ · Object Lock **ป้องกัน** การลบ/แก้ แต่ไม่ได้ **พิสูจน์** ว่าไฟล์ที่อยู่ตรงกับที่ CloudTrail เขียน · SSE-KMS เข้ารหัสข้อมูล ไม่ได้ให้หลักฐานว่าไฟล์ไม่ถูกเปลี่ยน"
    },
    {
      "q": "บริษัทต้องเก็บ audit log การเรียก API ของ **ทุก account ใน AWS Organizations ทุก Region** ไว้ 7 ปีและต้อง query ย้อนหลังได้ ทีมต้องการ **ตั้งค่าจากจุดเดียว** ควรทำอย่างไร?",
      "options": [
        "ใช้ CloudTrail event history ของแต่ละ account ซึ่งเก็บได้ 7 ปีเป็น default",
        "สร้าง organization trail แบบ multi-region ส่งไป S3 แล้ว query ด้วย Athena",
        "สร้าง trail แยกในแต่ละ account แล้วส่ง log เข้า CloudWatch Logs retention 7 ปี",
        "เปิด CloudTrail Insights ในทุก account เพื่อเก็บ event ที่สำคัญไว้นาน 7 ปี"
      ],
      "answerIndex": 1,
      "explanation": "**Organization trail** จับทุก account และ **multi-region trail** จับทุก Region ส่งไป S3 เก็บได้นานและ query ด้วย Athena ได้ จัดการจากจุดเดียว · event history ใน console เก็บได้เพียง **90 วัน** · trail แยกต่อ account ขัดข้อกำหนดตั้งค่าจากจุดเดียว และเสียค่า CloudWatch Logs เพิ่ม · Insights ตรวจจับ unusual activity ไม่ได้ทำหน้าที่เก็บ log ระยะยาว"
    },
    {
      "q": "ผู้ใช้ร้องเรียนว่าเว็บ e-commerce บางครั้งช้ามาก ระบบประกอบด้วย API Gateway, Lambda 4 ตัว, DynamoDB และ SQS ทีมต้องการหา **จุดคอขวดของ request ที่ผ่านหลาย service** พร้อมแผนภาพความสัมพันธ์ ควรใช้อะไร?",
      "options": [
        "CloudTrail ดู API call ที่ผ่านแต่ละ service เพื่อหา request ที่ช้า",
        "CloudWatch Logs Insights query log ของ Lambda แต่ละตัวทีละ log group",
        "AWS X-Ray ดู service map และ trace ของ request",
        "CloudWatch Synthetics canary เพื่อวัดเวลาตอบสนองของ API จากภายนอก"
      ],
      "answerIndex": 2,
      "explanation": "**X-Ray** เป็น distributed tracing เห็น **Service Map** และ latency ของแต่ละ segment/subsegment (เช่น call ไป DynamoDB) หา bottleneck ได้ · CloudTrail ตอบว่าใครทำอะไร ไม่ใช่ latency · Logs Insights ต้องไล่ทีละ log group ไม่เห็นภาพ end-to-end · Synthetics วัดจากภายนอกว่าช้า แต่ไม่บอกว่าช้าที่ service ใดภายใน"
    },
    {
      "q": "ทีมต้องการ query รายละเอียดของ trace ใน X-Ray ผ่านโค้ด โดยกรองตาม annotation ในช่วง 1 ชั่วโมงที่ผ่านมา แล้วดึง **segment เต็มของ trace ที่ตรงเงื่อนไข** ทีมควรเรียก API ใดตามลำดับ?",
      "options": [
        "เรียก GetServiceGraph พร้อม filter expression แล้วเรียก PutTraceSegments",
        "เรียก GetSamplingRules แล้วเรียก GetSamplingTargets เพื่อดึง trace ที่ตรงเงื่อนไข",
        "เรียก PutTelemetryRecords แล้วเรียก GetTraceGraph เพื่อดึง segment ทั้งหมด",
        "เรียก GetTraceSummaries พร้อม filter expression แล้วเรียก BatchGetTraces"
      ],
      "answerIndex": 3,
      "explanation": "`GetTraceSummaries` คืน trace ID/สรุปตามช่วงเวลาและ **filter expression** (annotation ใช้ได้) แล้ว **`BatchGetTraces`** ดึง trace เต็มที่มี segment ครบ · GetServiceGraph คืนกราฟ service ไม่ใช่รายการ trace และ PutTraceSegments เป็นการเขียน · sampling APIs ใช้ดึง rule/quota ไม่ใช่ trace · PutTelemetryRecords เป็น API เขียนที่ daemon เรียก"
    },
    {
      "q": "ทีมกำลังตั้ง CloudWatch alarm ใหม่ที่ส่งแจ้งเตือนไปยัง SNS และต้องการ **ทดสอบทันทีว่า action ทำงาน** โดยไม่ต้องรอให้ metric เกิน threshold จริง แล้วคืน state กลับตามเดิมเมื่อ metric ปกติ ควรทำอย่างไร?",
      "options": [
        "รัน `aws cloudwatch set-alarm-state --state-value ALARM` กับ alarm นั้น",
        "รัน `aws cloudwatch put-metric-data` ส่งค่าสูงแบบสุ่มเพื่อให้ metric เกิน threshold",
        "ลบแล้วสร้าง alarm ใหม่โดยตั้ง threshold ให้ต่ำจน metric ปัจจุบันเข้า ALARM",
        "ตั้ง composite alarm ที่ใช้ alarm นี้แล้วบังคับให้ rule เป็น true เพื่อทดสอบ"
      ],
      "answerIndex": 0,
      "explanation": "`set-alarm-state` บังคับให้ alarm เข้า state ที่ต้องการ (เช่น ALARM) ชั่วคราวเพื่อทดสอบ action จริง และ alarm จะกลับตามการประเมิน metric ถัดไป · put-metric-data ใส่ข้อมูลปลอมลงใน metric จริง ทำให้ข้อมูลเสีย · ลบ/สร้างใหม่หรือเปลี่ยน threshold ทำให้การตั้งค่าที่จะใช้จริงเปลี่ยนไป · composite alarm ไม่ได้มีตัวเลือกบังคับ rule เป็น true"
    }
  ],
  "examQuestions": [
    {
      "q": "A fintech company runs a Java app on dozens of EC2 instances in an Auto Scaling group and wants to set an alarm when memory usage exceeds 80%. However, when the team opens the `AWS/EC2` namespace in CloudWatch, there is no memory metric at all, even with detailed monitoring enabled. The team wants to **collect memory and disk usage and manage the configuration centrally, without SSHing into each instance to edit it**. What should they do?",
      "options": [
        "Enable EC2 detailed monitoring so the hypervisor sends the memory metric every 1 minute",
        "Install the legacy CloudWatch Logs Agent and set up an `awslogs.conf` file on every instance",
        "Enable CloudTrail data events to capture API calls related to the instance's memory",
        "Install the CloudWatch Unified Agent and store its configuration in SSM Parameter Store"
      ],
      "answerIndex": 3,
      "explanation": "OS-level metrics (memory, disk) are not sent by the hypervisor. You need the CloudWatch agent (unified agent), with its configuration stored in SSM Parameter Store so every instance can pull it centrally · Detailed monitoring only changes the resolution of existing metrics (CPU, network, disk I/O) to 1 minute and does not add memory · The legacy Logs Agent collects only logs, not memory metrics, and must be configured per instance · CloudTrail records API calls, not operating system metrics"
    },
    {
      "q": "A payment company wants to collect a custom metric for its payment API's response time at 1-second resolution so it can set an alarm that evaluates every 10 seconds. The data is sent with the AWS CLI command `put-metric-data` from a gateway machine, and the team wants a **high-resolution metric** so the alarm reacts quickly. How should it configure this?",
      "options": [
        "Send PutMetricData with `--storage-resolution 1` and create a high-resolution alarm",
        "Enable detailed monitoring on the EC2 instance sending from the gateway to get 1-second metric resolution",
        "Send PutMetricData at standard resolution and set the alarm period to 10 seconds",
        "Send PutMetricData with `--storage-resolution 5` to get 5-second resolution"
      ],
      "answerIndex": 0,
      "explanation": "A high-resolution custom metric can set StorageResolution to 1, and an alarm using this metric can use a period of 10 or 30 seconds · EC2 detailed monitoring has a finest resolution of 1 minute and applies to EC2 metrics, not custom metrics · Standard resolution is at best 1 minute, and a 10-second alarm period cannot be used with this metric · StorageResolution accepts only 1 (high) or 60 (standard); there is no value of 5"
    },
    {
      "q": "An e-commerce company's app writes logs to CloudWatch Logs, and the SRE team wants an **email alert when the word `ERROR` appears more than 10 times in 5 minutes**, without changing the app code, running queries manually, or maintaining additional infrastructure. How should they configure this?",
      "options": [
        "Run a Logs Insights query every 5 minutes with an EventBridge schedule and Lambda, and send the result to SNS",
        "Create a Metric Filter that counts ERROR as a metric and set a CloudWatch Alarm that sends to SNS",
        "Create a Subscription Filter that sends logs to Firehose and count ERROR in S3 with Athena",
        "Enable CloudWatch Logs Live Tail on the log group and have the team watch for the word ERROR"
      ],
      "answerIndex": 1,
      "explanation": "A Metric Filter turns pattern matches in logs into a CloudWatch metric, and an alarm checks the threshold and sends to SNS, with nothing extra to maintain · Scheduled Logs Insights needs a Lambda function and EventBridge schedule that you must write and maintain · Firehose with S3 and Athena is an architecture that is larger than needed and is not a real-time alarm · Live Tail is for people to watch logs live and is not automated alerting"
    },
    {
      "q": "A team created a Metric Filter that counts `Exception` in a log group that has accumulated months of old logs. After creating it, they find that the metric has no data from before the filter was created, and that the metric has gaps (no data) when there are no Exceptions, causing the alarm to show INSUFFICIENT_DATA. The team wants **the metric to be 0 when there is no match**, without using a dimension. What should they do?",
      "options": [
        "Re-run the filter against old logs using an option to create the metric retroactively",
        "Add a dimension to the metric and set the default value to 0 at the same time",
        "Set the default value to 0 in the filter's metric transformation",
        "Change the log group to the Infrequent Access class so the metric is continuous"
      ],
      "answerIndex": 2,
      "explanation": "A default value in the metric transformation makes the filter emit a value (such as 0) every period with no match, so there are no gaps · A Metric Filter processes only logs ingested after it is created and has no backfill feature (use Logs Insights for old logs) · If a dimension is defined for the metric, a default value cannot be set · The Infrequent Access class is about storage cost and log group features and has nothing to do with metric continuity"
    },
    {
      "q": "A platform team wants to send application logs to Amazon OpenSearch Service so they are searchable within seconds of being generated. They have been using `CreateExportTask` to S3 and then loading the data onward, but it lags by hours. The team wants **near-real-time delivery without writing its own code** and without managing a consumer. What should they do?",
      "options": [
        "Schedule CreateExportTask to run every minute and load the files from S3 into OpenSearch in batches",
        "Set a Metric Filter that sends every log line to OpenSearch through a CloudWatch alarm action",
        "Run a Logs Insights query every minute and export the results to OpenSearch with Lambda",
        "Set a Subscription Filter on the log group that sends to Amazon Data Firehose with an OpenSearch destination"
      ],
      "answerIndex": 3,
      "explanation": "A Subscription Filter streams log events in near real time to Kinesis, Firehose or Lambda, and Firehose can deliver into OpenSearch without any code · An export task is batch (logs can take up to 12 hours to become exportable, and only 1 task per account can run at a time), so it does not suit every minute · A Metric Filter creates a numeric metric and does not send log content · Logs Insights needs a Lambda function and the result is a snapshot, not a stream"
    },
    {
      "q": "A retail company's Lambda function processes orders and must send several custom metrics (latency, number of orders) with dimensions on every invocation. The team is concerned that synchronous `PutMetricData` calls would add latency and be throttled. The team wants to **add no latency and make no CloudWatch API calls in the code**. What should they do?",
      "options": [
        "Print JSON logs in Embedded Metric Format and let CloudWatch extract them as metrics",
        "Create a Metric Filter for each metric on the log group to extract numeric values from the logs",
        "Call PutMetricData asynchronously with an SDK configured with the maximum retries inside Lambda",
        "Use X-Ray annotations to send the latency value and let X-Ray convert it to a CloudWatch metric"
      ],
      "answerIndex": 0,
      "explanation": "Embedded Metric Format (EMF) lets you write JSON logs containing `_aws` metadata, and CloudWatch creates custom metrics with dimensions for you without any API call in the request path · Metric Filters work but must be created one metric at a time, and dimensions are limited and hard to manage · Async PutMetricData is still an API call that can be throttled and consumes the function's time and network · X-Ray annotations are for searching traces and do not directly create CloudWatch metrics"
    },
    {
      "q": "After an incident, a team must find the 20 most recent failing requests across several log groups at once (for 4 microservices), filtering only the lines containing `ERROR` and sorting by time. The team wants an **interactive query without moving the logs elsewhere and without setting up any structure first**. What should they use?",
      "options": [
        "CreateExportTask to send the logs to S3 and then search with Athena",
        "A CloudWatch Logs Insights query using `filter`, `sort` and `limit`",
        "A Metric Filter that counts ERROR and viewing the graph on a CloudWatch dashboard",
        "A Subscription Filter that sends logs to Kinesis and then querying with Managed Service for Apache Flink"
      ],
      "answerIndex": 1,
      "explanation": "Logs Insights lets you query multiple log groups with a purpose-built query language (filter, sort, limit, stats) immediately on logs already in CloudWatch · Exporting to S3 and using Athena requires moving data and waiting for the export · A Metric Filter provides a count and does not return the content of failing requests · A Subscription Filter with Flink is stream processing that requires building more structure than needed"
    },
    {
      "q": "An on-call engineer is debugging a live incident and needs to see log events that were just ingested from 3 microservice log groups in real time, only lines containing `Timeout`, with the keywords of interest highlighted, and **without waiting or re-running a query each time**. Which feature should they use?",
      "options": [
        "A Logs Insights query over the last 5 minutes, re-run every 5 seconds",
        "Exporting all 3 log groups to S3 every hour and searching with Athena during the incident",
        "CloudWatch Logs Live Tail, selecting all 3 log groups and adding a filter pattern",
        "A Metric Filter for the word Timeout, then opening the metric dashboard instead of the logs"
      ],
      "answerIndex": 2,
      "explanation": "Live Tail streams log events in real time in the console or CLI, supporting multiple log groups, filter patterns and keyword highlighting · Logs Insights is a query that returns results at a point in time and must be re-run manually; it is not a live stream · Export plus Athena lags by hours · A Metric Filter or dashboard shows aggregate numbers, not the log lines that need debugging"
    },
    {
      "q": "A security team requires an existing production log group to be encrypted with a KMS customer managed key. The team tried to enable it from the console page of the existing log group but found no option to choose a key, and does not want to create a new log group because subscription filters and metric filters are attached to it. The team wants to **encrypt the existing log group without recreating it**. What should they do?",
      "options": [
        "Create a new log group with `create-log-group --kms-key-id` and move the old logs into it",
        "Set the retention policy to never expire so the logs are encrypted according to policy",
        "Use an S3 export with SSE-KMS and then delete the existing log group so all the data is encrypted",
        "Use `aws logs associate-kms-key` on the existing log group and grant CloudWatch Logs access in the key policy"
      ],
      "answerIndex": 3,
      "explanation": "An existing log group can be associated with a KMS key using `associate-kms-key` (and a new one uses `--kms-key-id` at creation), and the CloudWatch Logs service principal must be allowed to use the key · Creating a new group and moving data works but violates the requirement and loses the attached configuration · Retention sets how long logs are kept and has nothing to do with encryption · Exporting to S3 makes a copy of the data and does not encrypt the log group, and deleting it loses the configuration"
    },
    {
      "q": "A single EC2 instance running a manufacturing company's legacy system occasionally fails its system status check (`StatusCheckFailed_System`) because of hardware problems on the host. The system uses an EBS volume, has an Elastic IP attached, and is not in an Auto Scaling group. The team wants the instance to **recover automatically while keeping the same instance ID, private IP and Elastic IP**. How should they configure this?",
      "options": [
        "Set a CloudWatch alarm on `StatusCheckFailed_System` with the EC2 recover action",
        "Set the same alarm with the terminate action so Auto Scaling creates a new instance instead",
        "Set an alarm on `CPUUtilization` that triggers an Auto Scaling action to add capacity",
        "Set an alarm on `StatusCheckFailed_Instance` with a reboot action so it moves to a new host"
      ],
      "answerIndex": 0,
      "explanation": "The recover action moves the instance to a new host while keeping the instance ID, private IP, Elastic IP and metadata unchanged · Terminate destroys the instance and results in a new ID and IP (and this instance is not in an ASG) · CPUUtilization does not indicate a hardware problem, and scaling does not repair a single instance · `StatusCheckFailed_Instance` relates to the instance's OS and software, and a reboot does not move it to another host"
    },
    {
      "q": "An SRE team at a streaming company has 2 separate alarms, high CPU and high network out. Each frequently goes into ALARM because of normal batch jobs, causing excessive notifications. The team wants to **be alerted only when both conditions occur at the same time**, without writing code and without combining the metrics into a new one. What should they use?",
      "options": [
        "Create an alarm that uses metric math to average CPU and network and set a single threshold",
        "Create a Composite Alarm that combines the two alarms with AND logic",
        "Set both alarms to send to SNS and a single Lambda function that decides whether to alert",
        "Increase datapoints to alarm on each alarm to 5 out of 5 so they go into ALARM less easily"
      ],
      "answerIndex": 1,
      "explanation": "A Composite Alarm evaluates the states of other alarms with AND/OR/NOT, so it alerts only when both are in ALARM at the same time, reducing noise without code · Averaging values with different units (CPU % and bytes) with metric math is meaningless and is not an AND condition · A Lambda that decides on its own requires writing and maintaining code and managing state · Increasing datapoints makes each alarm slower, but it does not force the two conditions to occur together"
    },
    {
      "q": "An e-commerce company's QA team wants to verify that the website's checkout flow (log in, add an item, pay) works every 5 minutes, even at 3 a.m. when no real users are visiting, and to capture screenshots and logs when any step fails. The team does not want to manage servers to run the script, and wants to **detect problems before customers do**. What should they use?",
      "options": [
        "A Route 53 health check that checks the checkout page endpoint every 30 seconds",
        "X-Ray tracing on the website to see where real users' requests fail",
        "A CloudWatch Synthetics canary that runs on a schedule",
        "A CloudWatch alarm on the load balancer's `5XXError` metric for the website"
      ],
      "answerIndex": 2,
      "explanation": "A Synthetics canary is a script (Node.js or Python with Puppeteer or Selenium) that runs on a schedule, simulating a user through a multi-step flow and capturing screenshots, HAR files and logs, fully managed with no servers · A Route 53 health check checks a single endpoint (HTTP or TCP), does not run multi-step flows and takes no screenshots · X-Ray works only when real requests exist, and there are none at 3 a.m. · A 5XX alarm also depends on real traffic and does not see logic errors that do not return 5XX"
    },
    {
      "q": "A data team has a Lambda function that must run every day at 02:00 UTC to summarize a report, and does not want to manage any servers. The job runs for at most 3 minutes and occurs once a day. The team wants the **lowest cost and operational effort**. How should it configure this?",
      "options": [
        "Set up a cron job on an EC2 t3.micro that uses the AWS CLI to invoke Lambda on schedule",
        "Create a Step Functions state machine that loops and waits 24 hours before invoking Lambda",
        "Create an EventBridge rule with rate(1 day) that invokes Lambda, which will always run at exactly 02:00 UTC every day",
        "Create an EventBridge schedule rule with a cron expression that invokes Lambda as the target"
      ],
      "answerIndex": 3,
      "explanation": "An EventBridge scheduled rule (cron or rate) can invoke Lambda directly with no machine and almost no extra cost · EC2 requires maintaining a machine and paying for it all the time · A Step Functions loop that waits 24 hours incurs state transition costs and complexity, and although Standard workflows can run for up to 1 year, it is not appropriate · rate(1 day) counts from the time the rule is created and does not set a wall-clock time of 02:00 UTC (you need cron for that)"
    },
    {
      "q": "A company has 25 AWS accounts in Organizations and wants to consolidate events from all accounts (for example, EC2 state changes) into a single security account to process with one set of rules. The team wants to **avoid giving accounts outside the organization permission to send events in** and to use a managed EventBridge feature. How should it configure this?",
      "options": [
        "Set the destination event bus's resource policy to the organization ID and have each account set a rule that sends to that bus",
        "Set the event bus resource policy Principal to `*` and have each account send events by itself",
        "Create an IAM user in the security account and have each account call PutEvents cross-account with an access key",
        "Set up a CloudTrail organization trail and have the security account read files from S3 to trigger rules"
      ],
      "answerIndex": 0,
      "explanation": "The event bus resource policy allows every account in the organization to send events with the `aws:PrincipalOrgID` condition, and each account uses a rule whose target is the cross-account bus, so access is limited to the org · A Principal of `*` lets every account in AWS send, which violates the requirement · An IAM user with an access key is a long-term credential that is hard to manage and unnecessary · CloudTrail with S3 is not real-time and does not trigger rules directly"
    },
    {
      "q": "A team has a custom event bus for an order app and enabled an archive for this bus before the problem occurred. After fixing a bug in the Lambda target, the team wants to **send yesterday's events back for reprocessing** on the same bus without having the producer resend them. Which feature should it use?",
      "options": [
        "Use Schema Registry to retrieve old events from the saved schemas",
        "Use EventBridge Replay, selecting yesterday's time range from the bus's archive",
        "Set a DLQ on the rule target and redrive all the old events from the DLQ",
        "Use a CloudWatch Logs Insights query for the old events and resend them with PutEvents"
      ],
      "answerIndex": 1,
      "explanation": "An enabled archive stores events according to the configured filter and retention, and Replay sends events from a selected time range back to the bus · Schema Registry stores the structure (schemas), not the actual events · A DLQ stores only events that failed to be delivered to the target, not events that were delivered but processed incorrectly · Logs Insights requires the events to be in a log, which is not the case by default, and you would have to write code to resend them yourself"
    },
    {
      "q": "A SaaS company's team uses X-Ray with a microservices app and wants to find the traces for one customer (`customerId = C-1042`) who reported slowness. The team wants to **search for traces by customerId in the X-Ray console or with a filter expression**, with this value indexed for searching. How should this value be recorded in the segment?",
      "options": [
        "Add it as metadata with the key `customerId` in the app's namespace",
        "Put it in the `X-Amzn-Trace-Id` HTTP header, using the customerId as the value directly",
        "Add it as an annotation with the key `customerId`",
        "Add it as a subsegment named `customerId` with the value in the `name` field"
      ],
      "answerIndex": 2,
      "explanation": "An annotation is a key-value pair that X-Ray indexes, so you can use filter expressions to search traces (up to 50 per trace) · Metadata stores additional data but is not indexed, so it cannot be searched · The `X-Amzn-Trace-Id` header carries the trace ID, parent and sampling decision, not business values · A subsegment name is not indexed as a customerId filter and gives the trace a structure that does not match its meaning"
    },
    {
      "q": "A company's API on API Gateway (with X-Ray tracing enabled) that invokes Lambda generates a large number of traces. The team wants to **reduce the share of traces recorded** to about 1% for the frequently called `/health` endpoint, while other endpoints continue to use the default, and **without changing code or redeploying**. What should it do?",
      "options": [
        "Set the sampling rate in the Lambda code using the X-Ray SDK and deploy a new version",
        "Change the default sampling rule to 1 request per second and a 0.01 rate for every endpoint",
        "Turn off Lambda active tracing and turn it back on when traces for other endpoints are needed",
        "Create an X-Ray sampling rule that matches the URL path `/health` and set a fixed rate of 0.01"
      ],
      "answerIndex": 3,
      "explanation": "X-Ray sampling rules (defined in the console or API) can set conditions on URL path, reservoir and fixed rate without changing or deploying code, so they reduce traces for `/health` only · Setting it in the Lambda code requires a new deployment, which violates the requirement · Changing the default rule affects every endpoint, which violates the requirement to leave other endpoints unchanged · Turning tracing off and on is an on/off switch for the whole function, not per-endpoint sampling"
    },
    {
      "q": "A logistics company's team runs containers on ECS Fargate and has enabled the X-Ray SDK in the app, but no traces appear in X-Ray at all. The team has verified that the app is instrumented correctly and that the task role already has the app's basic permissions. The team wants **traces to reach X-Ray** on Fargate. What should it do?",
      "options": [
        "Add the X-Ray daemon as a sidecar container (UDP 2000) and give the task role AWSXRayDaemonWriteAccess",
        "Install the X-Ray daemon on the Fargate host and give the execution role permission to write traces",
        "Enable Active Tracing in the Fargate task definition so AWS manages the daemon",
        "Open port 443 in the task's security group so the SDK sends traces directly to the X-Ray API"
      ],
      "answerIndex": 0,
      "explanation": "The X-Ray SDK sends segments over UDP to the daemon (port 2000), and the daemon forwards them to X-Ray, so on Fargate you must run the daemon as a sidecar, and the task role needs `PutTraceSegments` permission through AWSXRayDaemonWriteAccess · Fargate does not give access to the host · Active Tracing is a Lambda and API Gateway feature, not an ECS one · The SDK does not send directly to the API over 443, so opening the port does not fix the problem"
    },
    {
      "q": "A team enabled Active tracing on Lambda, but traces do not appear in X-Ray. They found that the function's execution role has no X-Ray permissions at all. The company has a least privilege policy that forbids wildcards on actions. The team wants **the function to be able to send traces under least privilege**. Which permissions should it add?",
      "options": [
        "Attach AWSXrayReadOnlyAccess to the execution role so it can read the traces sent in",
        "Attach AWSXRayDaemonWriteAccess to the execution role (PutTraceSegments, PutTelemetryRecords)",
        "Add `xray:*` on Resource `*` to the execution role so it can use every action",
        "Add the `xray:GetTraceSummaries` and `xray:BatchGetTraces` permissions to the execution role"
      ],
      "answerIndex": 1,
      "explanation": "Sending traces uses `xray:PutTraceSegments` and `xray:PutTelemetryRecords`, which are in AWSXRayDaemonWriteAccess, making it the correct minimum permission · AWSXrayReadOnlyAccess grants read access and does not allow writing traces · `xray:*` is a wildcard that violates the policy and grants more than needed · GetTraceSummaries and BatchGetTraces are permissions for reading traces, not sending them"
    },
    {
      "q": "A company's app on Elastic Beanstalk (Linux platform) is instrumented with the X-Ray SDK, but there are still no traces in X-Ray. The team has an environment that scales in and out frequently and does not want to modify the AMI or user data itself. The team wants to enable the daemon on the environment **through configuration settings**. What should it do?",
      "options": [
        "Use a user data script to install the X-Ray daemon on every instance each time the environment scales",
        "Enable Active Tracing in the Beanstalk environment like the Lambda setting",
        "Enable the X-Ray daemon in the Software configuration or set `XRayEnabled: true` in `.ebextensions`",
        "Set `AWS_XRAY_CONTEXT_MISSING` to `LOG_ERROR` so Beanstalk sends traces automatically"
      ],
      "answerIndex": 2,
      "explanation": "Beanstalk has an X-Ray daemon option in the console, or the `XRayEnabled` option (namespace `aws:elasticbeanstalk:xray`) in `.ebextensions`, which installs and runs the daemon on every instance · A user data script works but you must maintain it yourself and it is not a configuration setting as requested · Active Tracing is not a Beanstalk option · `AWS_XRAY_CONTEXT_MISSING` controls behavior when the SDK has no context and does not enable sending traces"
    },
    {
      "q": "A SaaS company wants to instrument its app using an open standard and send traces to both AWS X-Ray and Datadog **at the same time from a single instrumentation**, without being tied to one vendor and without putting each vendor's SDK in the code. What should it choose?",
      "options": [
        "The X-Ray SDK together with the X-Ray daemon on every instance",
        "CloudWatch Embedded Metric Format in the application's logs",
        "CloudWatch ServiceLens, which combines traces, metrics and logs in a single console",
        "AWS Distro for OpenTelemetry (ADOT)"
      ],
      "answerIndex": 3,
      "explanation": "ADOT is a distribution of OpenTelemetry that you instrument once and then export to multiple destinations (X-Ray, Datadog and others) through a collector · The X-Ray SDK and daemon send only to X-Ray and are tied to AWS APIs · EMF is a log format for creating metrics, not traces · ServiceLens is a visualization console that draws on X-Ray and CloudWatch data; it is not instrumentation and does not send to Datadog"
    },
    {
      "q": "A team must investigate why an important S3 bucket was deleted last week, specifically **who called `DeleteBucket` and from which IP address**. The team never created a trail beforehand, and the account uses only CloudTrail's defaults. What should it do?",
      "options": [
        "Search for the `DeleteBucket` event in the account's CloudTrail event history",
        "Run CloudWatch Logs Insights on S3's log group to find the request that deleted the bucket",
        "Enable X-Ray tracing on S3 and search for past traces related to the bucket deletion",
        "Use the AWS Config timeline of the bucket to see which IP called the deletion"
      ],
      "answerIndex": 0,
      "explanation": "CloudTrail event history automatically keeps the last 90 days of management events (including userIdentity and sourceIPAddress) even if no trail was created · S3 has no CloudWatch log group by default · X-Ray does not trace S3 API calls within an account · AWS Config records changes to a resource's configuration but does not give the IP or API caller in the way CloudTrail does"
    },
    {
      "q": "The compliance department of a law firm wants to record who calls `GetObject` on files in an S3 bucket that stores client documents. The team has enabled a multi-region CloudTrail trail but cannot find any file read events. The team wants to **record object-level access**. What should it do?",
      "options": [
        "Enable CloudTrail Insights so it additionally records unusual object access",
        "Configure the trail to record S3 data events for that bucket",
        "Change the trail to record all Read/Write management events",
        "Enable log file integrity validation so that object access is recorded completely"
      ],
      "answerIndex": 1,
      "explanation": "`GetObject` is a data event (data plane) that is not recorded by default, so you must enable data events for the S3 bucket or prefix you need (at extra cost) · Insights analyzes unusual patterns in management events and API rates and does not add data events · Read/Write management events do not include object-level APIs · Integrity validation checks the correctness of log files and does not add event types"
    },
    {
      "q": "A bank's security team wants to be alerted through SNS **in near real time (within a few minutes)** when a user calls `StopInstances` on production EC2 instances. The team already has a trail that delivers log files to S3, and **does not want to wait for log files to be delivered to S3**. What should it do?",
      "options": [
        "Run an Athena query on the CloudTrail files in S3 every minute and send the results to SNS",
        "Set a CloudWatch alarm on the EC2 `StatusCheckFailed` metric that sends to SNS",
        "Create an EventBridge rule that matches `AWS API Call via CloudTrail` events with eventName StopInstances and sends them to SNS",
        "Enable CloudTrail Insights and have Insights send an alert itself on every StopInstances event"
      ],
      "answerIndex": 2,
      "explanation": "EventBridge receives management events from CloudTrail in near real time (usually within a few minutes), and a rule can match the eventName and send to SNS · Athena with S3 must wait for the files to be delivered (about 5 minutes) and needs an extra scheduler or code · StatusCheckFailed is a health metric and does not represent a user stopping an instance · Insights detects statistically unusual activity and does not alert on every StopInstances"
    },
    {
      "q": "An external auditor for an insurance company wants evidence that the CloudTrail log files stored in S3 **have not been modified or deleted** since they were written, and it must be technically verifiable that the files have not changed (not merely prevented). The team wants to enable the feature that **proves the integrity of the log files**. How should it configure this?",
      "options": [
        "Enable CloudTrail Insights on the trail so it automatically detects modifications to log files stored in S3",
        "Enable S3 Object Lock in compliance mode on the bucket that stores the logs as evidence the files were not modified",
        "Encrypt the log files with SSE-KMS using a customer managed key and use the key policy as proof",
        "Enable log file integrity validation on the trail and use `aws cloudtrail validate-logs`"
      ],
      "answerIndex": 3,
      "explanation": "Log file integrity validation creates digest files signed with SHA-256 and RSA, and `validate-logs` proves the files were not modified or deleted · Insights detects unusual API activity and does not check log files · Object Lock prevents deletion and overwrites but is not technical evidence of non-modification as the auditor requires · SSE-KMS encrypts stored data and does not prove immutability"
    },
    {
      "q": "A company must keep an audit log of API calls for **every account in AWS Organizations in every Region** for 7 years for compliance, and must be able to query it later with SQL. The team wants to **set this up from a single point in the management account** without creating a trail in each account. What should it do?",
      "options": [
        "Create a multi-region organization trail that delivers to S3 with a 7-year lifecycle, and query it with Athena",
        "Use each account's CloudTrail event history, which keeps 7 years by default",
        "Create a separate trail in each account and send the logs to CloudWatch Logs with a 7-year retention",
        "Enable CloudTrail Insights in every account to keep the important events for a full 7 years"
      ],
      "answerIndex": 0,
      "explanation": "An organization trail created from the management account covers all member accounts and, being multi-region, delivers to a central S3 bucket kept under a 7-year lifecycle, and Athena can query it · Event history keeps only 90 days and is viewed per account · A separate trail per account conflicts with the \"single point\" requirement, and CloudWatch Logs cannot be queried with SQL · Insights does not store events long term; it detects unusual activity"
    },
    {
      "q": "Users complain that an e-commerce company's website is very slow at times. The system consists of API Gateway, 4 Lambda functions, DynamoDB and SQS. The team does not know which service is the bottleneck and wants to **find the bottleneck for requests that pass through multiple services, along with a diagram of the services' relationships** built from real requests. What should it use?",
      "options": [
        "CloudTrail, viewing each service's API calls to find slow requests",
        "AWS X-Ray, viewing the service map and the traces of requests",
        "CloudWatch Logs Insights, querying each Lambda function's log group one at a time",
        "A CloudWatch Synthetics canary to measure the API's response time from outside"
      ],
      "answerIndex": 1,
      "explanation": "X-Ray traces requests end to end, shows latency per segment and subsegment, and builds a service map that pinpoints slow spots and errors · CloudTrail records who called which API, not the latency of user requests · Logs Insights requires you to find and correlate logs across services yourself and gives no diagram · Synthetics measures the overall experience from outside and does not say which internal service is slow"
    },
    {
      "q": "A platform team must query X-Ray trace details through code, filtering by the `customerId` annotation over the past 1 hour, and then retrieve the **full segments of the matching traces** for further analysis. Which APIs should the team call, and in what order?",
      "options": [
        "Call GetTraceSummaries, then call GetTraceGraph to retrieve the full segments of those traces",
        "Call GetServiceGraph with a filter expression, then call BatchGetTraces with the resulting trace IDs",
        "Call GetTraceSummaries with a filter expression, then call BatchGetTraces",
        "Call BatchGetTraces directly with a filter expression on the annotation, just once"
      ],
      "answerIndex": 2,
      "explanation": "GetTraceSummaries returns trace IDs and summaries based on a filter expression and time range, then BatchGetTraces retrieves the full segments for those trace IDs · GetTraceGraph returns the graph of services a trace passed through, not the full segments · GetServiceGraph returns a graph of services and does not return trace IDs to pass on · BatchGetTraces accepts only trace IDs and does not accept filter expressions"
    },
    {
      "q": "A DevOps team is setting up a new CloudWatch alarm that sends notifications to SNS (forwarded to Slack and PagerDuty) and wants to **test immediately that the action really works**, without waiting for the metric to exceed the threshold and without changing the production threshold or metric. The team wants the state to return to normal on the next evaluation. What should it do?",
      "options": [
        "Run `aws cloudwatch put-metric-data` to send a high value into the same metric so it exceeds the threshold",
        "Lower the alarm's threshold until the current metric goes into ALARM, then change it back",
        "Create a composite alarm that uses this alarm and force the rule to true to test it",
        "Run `aws cloudwatch set-alarm-state --state-value ALARM` on that alarm"
      ],
      "answerIndex": 3,
      "explanation": "`set-alarm-state` temporarily changes the state to test the alarm's actions (SNS and others), and on the alarm's next evaluation the state returns to reflect the real data, without affecting the metric or threshold · put-metric-data writes fake data into the real metric, contaminating production data · Changing the threshold edits the alarm's configuration, with a risk of forgetting to restore it · A composite alarm has no way to \"force a rule\" to true, and it adds a resource that does not test the original alarm"
    }
  ]
};

export default topic;
