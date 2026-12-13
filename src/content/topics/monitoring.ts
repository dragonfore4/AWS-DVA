import type { Topic } from "../types";

const topic: Topic = {
  "slug": "monitoring",
  "no": "17",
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
      "id": "cloudwatch-logs-livetail-agent",
      "no": "03",
      "title": "Logs Live Tail, CloudWatch Agent vs Logs Agent & Metric Filters",
      "blocks": [
        {
          "type": "heading",
          "text": "CloudWatch Logs Live Tail"
        },
        {
          "type": "paragraph",
          "text": "**Live Tail** ให้ดู log event ที่เพิ่ง ingest เข้ามาแบบ **near real-time** (คล้าย `tail -f`) เหมาะกับ debug ตอน incident โดยไม่ต้องรอ query ด้วย Logs Insights เปิดได้จาก console (Logs > Live tail), หน้า Log Groups, หน้า Logs Insights หรือ CLI"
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
          "type": "bulletList",
          "items": [
            "ทั้งสองแบบต้องให้ **IAM role/instance profile** ที่ส่งข้อมูลเข้า CloudWatch ได้ (สำหรับ unified agent ใช้ managed policy **`CloudWatchAgentServerPolicy`**; ถ้าดึง config จาก SSM ต้องมี `CloudWatchAgentAdminPolicy` ฝั่งที่เขียน parameter)",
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
          "type": "bulletList",
          "items": [
            "องค์ประกอบ: **filter pattern**, **metric name/namespace**, **metric value** (เช่น 1 ต่อ match หรือค่าตัวเลขจาก log), **default value** (ค่าที่ report เมื่อมี log เข้ามาแต่ไม่ match — ตั้งเป็น 0 กัน metric ขาดช่วง) และ **dimensions/unit** ที่เลือกได้",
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
      "no": "04",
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
      "id": "eventbridge-multi-account",
      "no": "08",
      "title": "EventBridge: Multi-Account/Region Aggregation",
      "blocks": [
        {
          "type": "paragraph",
          "text": "องค์กรที่มีหลาย AWS account มักต้องการ **รวม event ไว้ที่ account กลาง** (เช่น security/monitoring account) โดยใช้ **cross-account event bus** ของ EventBridge"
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
      "id": "xray-instrumentation",
      "no": "10",
      "title": "X-Ray: Instrumentation, Sampling Rules & APIs",
      "blocks": [
        {
          "type": "heading",
          "text": "Instrument แอปอย่างไร"
        },
        {
          "type": "paragraph",
          "text": "X-Ray ต้องการให้แอป **ส่ง trace data** ซึ่งทำได้ 3 ระดับ: **auto instrumentation** (ไม่แก้โค้ด เช่น Java agent, ADOT Lambda layer), **library instrumentation** (เพิ่มโค้ดเล็กน้อย) และ **manual instrumentation** (สร้าง segment/subsegment เอง) ด้วย **X-Ray SDK** (Java, Node.js, Python, .NET, Go, Ruby) หรือ **ADOT/OpenTelemetry**"
        },
        {
          "type": "bulletList",
          "items": [
            "**X-Ray SDK** ให้ interceptor/middleware สำหรับ incoming HTTP request, **client handler** ที่ครอบ AWS SDK client (เช่น DynamoDB, S3), HTTP client และ SQL client — ทุก downstream call กลายเป็น **subsegment**",
            "SDK ไม่ส่งตรงไป X-Ray แต่ส่ง segment เป็น **UDP port 2000** ไปที่ **X-Ray daemon** ซึ่ง buffer แล้ว upload เป็น batch (ลด API call)",
            "**Trace ID** รูปแบบ `1-<epoch เวลา 8 hex>-<random 24 hex>` ส่งต่อใน HTTP header **`X-Amzn-Trace-Id`**; segment document ใหญ่สุด **64 KB**",
            "**X-Ray SDK และ daemon เข้าสู่ maintenance mode ตั้งแต่ 25 ก.พ. 2026** (ออกเฉพาะ security fix) — AWS แนะนำย้ายไป **OpenTelemetry/ADOT**; CloudWatch agent เวอร์ชันใหม่ก็รับ trace จาก OTel/X-Ray SDK ส่งต่อ X-Ray ได้ แต่เนื้อหา SDK/daemon ยังอยู่ในแนวข้อสอบ"
          ]
        },
        {
          "type": "heading",
          "text": "Sampling Rules"
        },
        {
          "type": "bulletList",
          "items": [
            "default rule: **reservoir 1 request/วินาที + rate 5%** ของ request ที่เกินมา (reservoir = จำนวน request ที่เก็บแน่ ๆ ต่อวินาที; rate = % ที่เก็บหลังจาก reservoir หมด)",
            "แต่ละ rule มี **Priority (1–9999)** — evaluate จากเลขน้อยไปมาก และใช้ **rule แรกที่ match** (match ด้วย service name, service type, host, HTTP method, URL path, resource ARN ใช้ wildcard `*`/`?` ได้)",
            "ตั้ง rule ที่ **X-Ray console/API** (เก็บใน service) ไม่ต้องแก้โค้ดหรือ redeploy และ X-Ray แบ่ง quota ให้แต่ละ instance เอง — ถ้าเก็บ rule เป็นไฟล์ local ในโค้ด แต่ละ instance sampling แยกกัน ทำให้ % รวมสูงเกิน",
            "sampling เป็นแบบ **parent-based**: service แรกที่รับ request (เช่น API Gateway) ตัดสินใจ แล้ว downstream ทำตาม ดังนั้น rule ต้องตั้งที่ service ต้นทาง",
            "ใช้ได้กับ Lambda ที่เปิด active tracing, API Gateway stage, AppSync, Step Functions — **Lambda ปรับ sampling rate เองไม่ได้** (ใช้ 1/s + 5%)"
          ]
        },
        {
          "type": "heading",
          "text": "X-Ray APIs"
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
      "no": "11",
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
      "id": "xray-beanstalk-ecs",
      "no": "12",
      "title": "X-Ray บน Elastic Beanstalk & ECS",
      "blocks": [
        {
          "type": "subCard",
          "title": "Elastic Beanstalk",
          "desc": "platform ของ Beanstalk **มี X-Ray daemon ติดมาให้** แค่เปิด: Console > Configuration > Software > **X-Ray daemon = Enabled** หรือใส่ไฟล์ `.ebextensions/xray-daemon.config` ที่มี `option_settings: aws:elasticbeanstalk:xray: XRayEnabled: true` daemon ใช้สิทธิ์ของ **instance profile** (ต้องมี permission ส่ง trace) และแอปต้อง **instrument ด้วย X-Ray SDK** เอง (ไม่ใช่แค่เปิด daemon); ไม่รองรับ Multicontainer Docker (ECS) platform"
        },
        {
          "type": "subCard",
          "title": "Amazon ECS / Fargate",
          "desc": "ไม่มี daemon ให้ ต้องรัน **X-Ray daemon (หรือ ADOT Collector) เป็น container** ใน task: **sidecar container** ใน task definition เดียวกัน (ใช้ได้ทั้ง EC2 และ Fargate) หรือ daemon container ต่อ host (EC2) เปิด **UDP 2000** ให้แอปส่ง segment; ตั้ง `AWS_XRAY_DAEMON_ADDRESS` ถ้า daemon ไม่ได้อยู่ที่ `127.0.0.1:2000` และให้ **task role** มี `AWSXRayDaemonWriteAccess` (permission อยู่ที่ task role ไม่ใช่ execution role)"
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
      "id": "cloudtrail",
      "no": "13",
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
      "id": "cloudtrail-eventbridge",
      "no": "14",
      "title": "CloudTrail + EventBridge Integration",
      "blocks": [
        {
          "type": "paragraph",
          "text": "CloudTrail ส่ง event ไปยัง **default event bus ของ EventBridge** ได้ ทำให้ **react ต่อ API call แบบ near real-time** (เช่น แจ้งเตือนเมื่อมีคนเรียก `DeleteBucket`, `StopInstances`, หรือแก้ security group) โดย `detail-type` เป็น `AWS API Call via CloudTrail` (นอกจากนี้มี `AWS Console Signin via CloudTrail`, `AWS Insight via CloudTrail` ฯลฯ)"
        },
        {
          "type": "code",
          "lang": "json",
          "text": "{\n  \"source\": [\"aws.s3\"],\n  \"detail-type\": [\"AWS API Call via CloudTrail\"],\n  \"detail\": {\n    \"eventSource\": [\"s3.amazonaws.com\"],\n    \"eventName\": [\"DeleteBucket\"]\n  }\n}"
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
      "no": "15",
      "title": "สรุปเปรียบเทียบ & เลือกบริการให้ถูก",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ส่วนนี้เป็นสรุปไว้ตัดสินใจเร็วในห้องสอบ โจทย์ DVA-C02 มักให้ scenario แล้วถามว่าควรใช้บริการไหน ความต่างของแต่ละบริการคือ keyword หลัก"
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
      "q": "บริษัทฟินเทครันแอป Java บน EC2 หลายสิบเครื่องใน Auto Scaling group และต้องการตั้ง alarm เมื่อการใช้ memory เกิน 80% แต่เมื่อเปิด namespace `AWS/EC2` ใน CloudWatch กลับไม่พบ metric memory เลย แม้เปิด detailed monitoring แล้ว ทีมต้องการ **เก็บ memory และ disk usage โดยจัดการ config ส่วนกลางโดยไม่ต้อง SSH ไปแก้ทีละเครื่อง** ควรทำอย่างไร?",
      "options": [
        "เปิด EC2 detailed monitoring เพื่อให้ hypervisor ส่ง memory metric ทุก 1 นาที",
        "ติดตั้ง CloudWatch Logs Agent รุ่นเก่าและตั้งไฟล์ `awslogs.conf` บนทุกเครื่อง",
        "เปิด CloudTrail data events เพื่อเก็บ API call ที่เกี่ยวกับ memory ของ instance",
        "ติดตั้ง CloudWatch Unified Agent และเก็บ config ไว้ใน SSM Parameter Store"
      ],
      "answerIndex": 3,
      "explanation": "metric ระดับ OS (memory, disk) ไม่ถูกส่งจาก hypervisor ต้องใช้ CloudWatch agent (unified agent) และเก็บ config ไว้ใน SSM Parameter Store เพื่อดึงไปใช้ทุกเครื่องจากส่วนกลาง · detailed monitoring เปลี่ยนความละเอียดของ metric ที่มีอยู่ (CPU, network, disk I/O) เป็น 1 นาที แต่ไม่เพิ่ม memory · Logs Agent รุ่นเก่าเก็บเฉพาะ log ไม่เก็บ metric memory และต้องตั้ง config ทีละเครื่อง · CloudTrail บันทึก API call ไม่ใช่ metric ของระบบปฏิบัติการ"
    },
    {
      "q": "บริษัทชำระเงินต้องการเก็บ custom metric เวลาตอบสนองของ payment API ที่ความละเอียด 1 วินาที เพื่อตั้ง alarm ที่ตรวจทุก 10 วินาที ข้อมูลส่งผ่าน AWS CLI คำสั่ง `put-metric-data` จากเครื่อง gateway และทีมต้องการ **high-resolution metric** ที่ alarm ตอบสนองเร็ว ควรตั้งค่าอย่างไร?",
      "options": [
        "ส่ง PutMetricData พร้อมระบุ `--storage-resolution 1` แล้วสร้าง high-resolution alarm",
        "เปิด detailed monitoring ของ EC2 ที่ส่ง gateway เพื่อให้ metric ละเอียดระดับ 1 วินาที",
        "ส่ง PutMetricData แบบ standard resolution แล้วตั้ง alarm period เป็น 10 วินาที",
        "ส่ง PutMetricData ด้วย `--storage-resolution 5` เพื่อให้ได้ความละเอียดระดับ 5 วินาที"
      ],
      "answerIndex": 0,
      "explanation": "high-resolution custom metric ตั้ง StorageResolution เป็น 1 ได้ และ alarm ที่ใช้ metric นี้ตั้ง period 10 หรือ 30 วินาทีได้ · detailed monitoring ของ EC2 ละเอียดสุด 1 นาที และใช้กับ metric ของ EC2 ไม่ใช่ custom metric · standard resolution ละเอียดสุด 1 นาที ตั้ง alarm period 10 วินาทีกับ metric นี้ไม่ได้ · StorageResolution รับเพียง 1 (high) หรือ 60 (standard) ไม่มีค่า 5"
    },
    {
      "q": "แอปของบริษัทอีคอมเมิร์ซเขียน log ลง CloudWatch Logs และทีม SRE ต้องการ **แจ้งเตือนเมื่อพบคำว่า `ERROR` เกิน 10 ครั้งใน 5 นาที** ทางอีเมล โดยไม่แก้โค้ดแอป ไม่ต้องรัน query เอง และไม่ต้องดูแลโครงสร้างพื้นฐานเพิ่ม ควรตั้งค่าอย่างไร?",
      "options": [
        "รัน Logs Insights query ทุก 5 นาทีด้วย EventBridge schedule และ Lambda แล้วส่งผลให้ SNS",
        "สร้าง Metric Filter นับ ERROR เป็น metric แล้วตั้ง CloudWatch Alarm ส่ง SNS",
        "สร้าง Subscription Filter ส่ง log ไป Firehose แล้วนับ ERROR ใน S3 ด้วย Athena",
        "เปิด CloudWatch Logs Live Tail บน log group แล้วให้ทีมเฝ้าดูคำว่า ERROR เอง"
      ],
      "answerIndex": 1,
      "explanation": "Metric Filter แปลงการ match pattern ใน log เป็น CloudWatch metric แล้ว alarm ตรวจ threshold และส่ง SNS ได้ ไม่ต้องดูแลเพิ่ม · Logs Insights ตามตาราง ต้องมี Lambda/EventBridge ที่ต้องเขียนและดูแล · Firehose + S3 + Athena เป็นสถาปัตยกรรมใหญ่เกินจำเป็นและไม่ใช่ real-time alarm · Live Tail ใช้ดู log สดด้วยตาคน ไม่ใช่การแจ้งเตือนอัตโนมัติ"
    },
    {
      "q": "ทีมสร้าง Metric Filter นับ `Exception` ใน log group ที่มี log เก่าสะสมมาหลายเดือน หลังสร้างพบว่า metric ไม่มีข้อมูลก่อนเวลาสร้าง filter และมีช่วงที่ metric ขาดหาย (no data) เมื่อไม่มี Exception เลย ทำให้ alarm แสดง INSUFFICIENT_DATA ทีมต้องการ **ให้ metric มีค่า 0 เมื่อไม่มี match** โดยไม่ต้องใช้ dimension ควรทำอย่างไร?",
      "options": [
        "รัน filter ซ้ำกับ log เก่าด้วยตัวเลือกสร้าง metric ย้อนหลัง",
        "เพิ่ม dimension ให้ metric แล้วตั้ง default value เป็น 0 ในคราวเดียวกัน",
        "ตั้ง default value เป็น 0 ใน metric transformation ของ filter",
        "เปลี่ยน log group เป็น Infrequent Access class เพื่อให้ metric ต่อเนื่อง"
      ],
      "answerIndex": 2,
      "explanation": "default value ใน metric transformation ทำให้ filter ส่งค่า (เช่น 0) ทุก period ที่ไม่มี match จึงไม่มีช่วงว่าง · Metric Filter ประมวลผลเฉพาะ log ที่เข้ามาหลังสร้าง ไม่มีฟีเจอร์ backfill ย้อนหลัง (ใช้ Logs Insights สำหรับ log เก่า) · ถ้ากำหนด dimension ให้ metric จะตั้ง default value ไม่ได้ · Infrequent Access class เป็นเรื่องค่าเก็บ/ฟีเจอร์ของ log group ไม่เกี่ยวกับความต่อเนื่องของ metric"
    },
    {
      "q": "ทีมแพลตฟอร์มต้องการส่ง application log ไปยัง Amazon OpenSearch Service เพื่อให้ค้นหาได้ภายในไม่กี่วินาทีหลัง log เกิดขึ้น ที่ผ่านมาใช้ `CreateExportTask` ไป S3 แล้วโหลดต่อ แต่ล่าช้าเป็นชั่วโมง ทีมต้องการ **near-real-time โดยไม่เขียนโค้ดเอง** และไม่ต้องดูแล consumer ควรทำอย่างไร?",
      "options": [
        "ตั้ง schedule ให้ CreateExportTask รันทุก 1 นาทีแล้วโหลดไฟล์จาก S3 เข้า OpenSearch เป็นรอบ ๆ",
        "ตั้ง Metric Filter ที่ส่งทุกบรรทัด log ไป OpenSearch ผ่าน CloudWatch alarm action",
        "ใช้ Logs Insights query ทุก 1 นาทีแล้ว export ผลลัพธ์ด้วย Lambda ไป OpenSearch",
        "ตั้ง Subscription Filter บน log group ส่งไป Amazon Data Firehose ปลายทาง OpenSearch"
      ],
      "answerIndex": 3,
      "explanation": "Subscription Filter สตรีม log event แบบ near-real-time ไปยัง Kinesis/Firehose/Lambda ได้ และ Firehose ส่งเข้า OpenSearch ได้โดยไม่ต้องเขียนโค้ด · export task เป็น batch (log อาจใช้เวลาถึง 12 ชั่วโมงกว่าจะ export ได้และมี quota 1 task ต่อ account ที่รันพร้อมกัน) ไม่เหมาะกับทุกนาที · Metric Filter สร้าง metric ตัวเลข ไม่ได้ส่งเนื้อหา log · Logs Insights ต้องเขียน Lambda และผลเป็น snapshot ไม่ใช่ stream"
    },
    {
      "q": "ฟังก์ชัน Lambda ของบริษัทค้าปลีกประมวลผลคำสั่งซื้อและต้องส่ง custom metric (latency, จำนวน order) หลายตัวพร้อม dimension ทุก invocation ทีมกังวลว่าการเรียก `PutMetricData` แบบ synchronous จะเพิ่ม latency และโดน throttle ทีมต้องการ **ไม่เพิ่ม latency และไม่เรียก CloudWatch API ในโค้ด** ควรทำอย่างไร?",
      "options": [
        "พิมพ์ log แบบ JSON ในรูปแบบ Embedded Metric Format ให้ CloudWatch extract เป็น metric",
        "สร้าง Metric Filter ต่อ metric แต่ละตัวบน log group เพื่อดึงค่าตัวเลขจาก log",
        "เรียก PutMetricData แบบ async ด้วย SDK ที่ตั้ง retry สูงสุดไว้ใน Lambda",
        "ใช้ X-Ray annotations ส่งค่า latency แล้วให้ X-Ray แปลงเป็น CloudWatch metric"
      ],
      "answerIndex": 0,
      "explanation": "Embedded Metric Format (EMF) ให้เขียน log JSON ที่มี `_aws` metadata แล้ว CloudWatch สร้าง custom metric พร้อม dimension ให้เองโดยไม่เรียก API ในเส้นทางของ request · Metric Filter ทำได้แต่ต้องสร้างทีละ metric และ dimension จำกัด/จัดการยาก · async PutMetricData ยังเป็น API call ที่อาจ throttle และกิน เวลา/สัญญาณเครือข่ายของ function · X-Ray annotation ไว้ค้นหา trace ไม่ได้สร้าง CloudWatch metric โดยตรง"
    },
    {
      "q": "หลังเกิด incident ทีมต้องหา request ที่ error ล่าสุด 20 รายการจาก log หลาย log group พร้อมกัน (ของ microservices 4 ตัว) โดยกรองเฉพาะบรรทัดที่มี `ERROR` และจัดเรียงตามเวลา ทีมต้องการ **query แบบ interactive โดยไม่ย้าย log ไปที่อื่นและไม่ต้องตั้งโครงสร้างก่อน** ควรใช้อะไร?",
      "options": [
        "CreateExportTask ส่ง log ไป S3 แล้วค้นด้วย Athena",
        "CloudWatch Logs Insights query ด้วย `filter`, `sort` และ `limit`",
        "Metric Filter นับ ERROR แล้วดูกราฟใน CloudWatch dashboard",
        "Subscription Filter ส่ง log ไป Kinesis แล้ว query ด้วย Managed Service for Apache Flink"
      ],
      "answerIndex": 1,
      "explanation": "Logs Insights ให้ query หลาย log group ด้วยภาษาเฉพาะ (filter/sort/limit/stats) ทันทีบน log ที่อยู่ใน CloudWatch · export ไป S3 + Athena ต้องย้ายข้อมูลและรอ export · Metric Filter ให้ตัวเลขนับ ไม่ได้คืนเนื้อหา request ที่ error · Subscription Filter + Flink เป็นการประมวลผลสตรีมที่ต้องสร้างโครงสร้างเกินความจำเป็น"
    },
    {
      "q": "วิศวกร on-call กำลัง debug incident จริงและต้องเห็น log event ที่เพิ่ง ingest จาก 3 log groups ของ microservices แบบสด ๆ เฉพาะบรรทัดที่มี `Timeout` พร้อมไฮไลต์คำที่สนใจ และ **ไม่ต้องรอหรือรัน query ซ้ำทุกครั้ง** ควรใช้ฟีเจอร์ใด?",
      "options": [
        "Logs Insights query ที่ตั้งช่วงเวลา 5 นาทีล่าสุดและกด run ซ้ำทุก 5 วินาที",
        "Export log ทั้ง 3 group ไป S3 ทุกชั่วโมงแล้วค้นด้วย Athena ระหว่าง incident",
        "CloudWatch Logs Live Tail ที่เลือก log group ทั้ง 3 และใส่ filter pattern",
        "Metric Filter สำหรับคำว่า Timeout แล้วเปิด dashboard ของ metric ดูแทน log"
      ],
      "answerIndex": 2,
      "explanation": "Live Tail สตรีม log event แบบ real-time ในหน้า console/CLI รองรับหลาย log group, filter pattern และไฮไลต์ keyword · Logs Insights เป็น query ที่รันแล้วได้ผล ณ จุดเวลา ต้องรันซ้ำเอง ไม่ใช่การสตรีมสด · export + Athena ช้าเป็นชั่วโมง · Metric Filter/dashboard แสดงตัวเลขรวม ไม่ใช่บรรทัด log ที่ต้อง debug"
    },
    {
      "q": "ทีมความปลอดภัยสั่งให้ log group ของระบบ production ที่มีอยู่แล้วต้องเข้ารหัสด้วย KMS customer managed key ทีมพยายามเปิดผ่านหน้า Console ของ log group เดิมแต่ไม่พบตัวเลือกให้เลือก key และไม่ต้องการสร้าง log group ใหม่เพราะมี subscription filter และ metric filter ผูกอยู่ ทีมต้องการ **เข้ารหัส log group เดิมโดยไม่สร้างใหม่** ควรทำอย่างไร?",
      "options": [
        "สร้าง log group ใหม่ด้วย `create-log-group --kms-key-id` แล้วย้าย log เก่าเข้าไป",
        "ตั้ง retention policy เป็น never expire เพื่อให้ log ถูกเข้ารหัสตามนโยบาย",
        "ใช้ S3 export พร้อม SSE-KMS แล้วลบ log group เดิมเพื่อให้ข้อมูลทั้งหมดถูกเข้ารหัส",
        "ใช้ `aws logs associate-kms-key` กับ log group เดิมและให้สิทธิ์ CloudWatch Logs ใน key policy"
      ],
      "answerIndex": 3,
      "explanation": "log group ที่มีอยู่แล้วเชื่อม KMS key ได้ด้วย `associate-kms-key` (และสร้างใหม่ใช้ `--kms-key-id`) โดยต้องให้ service principal ของ CloudWatch Logs ใช้ key ได้ · สร้างใหม่แล้วย้ายทำได้แต่ขัดกับข้อกำหนดและเสียการตั้งค่าที่ผูกอยู่ · retention กำหนดอายุ log ไม่เกี่ยวกับการเข้ารหัส · export ไป S3 เป็นสำเนาข้อมูล ไม่เข้ารหัส log group และการลบทำให้สูญเสียการตั้งค่า"
    },
    {
      "q": "EC2 instance เดี่ยวที่รันระบบ legacy ของบริษัทผลิตล้มเหลว system status check (`StatusCheckFailed_System`) เป็นครั้งคราวเพราะปัญหา hardware ของ host ระบบนี้ใช้ EBS volume และมี Elastic IP ผูกอยู่ ไม่อยู่ใน Auto Scaling group ทีมต้องการให้ instance **กลับมาทำงานเองโดยคง instance ID, private IP และ Elastic IP เดิม** ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง CloudWatch alarm บน `StatusCheckFailed_System` ด้วย EC2 recover action",
        "ตั้ง alarm เดียวกันแต่ใช้ action terminate เพื่อให้ Auto Scaling สร้าง instance ใหม่แทน",
        "ตั้ง alarm บน `CPUUtilization` ให้ trigger Auto Scaling action เพิ่ม capacity",
        "ตั้ง alarm บน `StatusCheckFailed_Instance` ด้วย action reboot เพื่อให้ย้ายไป host ใหม่"
      ],
      "answerIndex": 0,
      "explanation": "recover action ย้าย instance ไป host ใหม่โดยคง instance ID, private IP, Elastic IP และ metadata ตามเดิม · terminate ทำลาย instance และได้ ID/IP ใหม่ (และ instance นี้ไม่อยู่ใน ASG) · CPUUtilization ไม่ได้บอกปัญหา hardware และ scaling ไม่ซ่อม instance เดี่ยว · `StatusCheckFailed_Instance` เกี่ยวกับ OS/ซอฟต์แวร์ของ instance และ reboot ไม่ย้าย host"
    },
    {
      "q": "ทีม SRE ของบริษัทสตรีมมิงมี alarm แยก 2 ตัวคือ CPU สูงและ network out สูง ซึ่งแต่ละตัวเข้า ALARM บ่อยจากงาน batch ปกติทำให้ถูกแจ้งเตือนเกินจำเป็น ทีมต้องการ **แจ้งเตือนเฉพาะเมื่อทั้งสองเงื่อนไขเกิดพร้อมกัน** โดยไม่เขียนโค้ดและไม่ต้องรวม metric ใหม่ ควรใช้อะไร?",
      "options": [
        "สร้าง alarm ที่ใช้ metric math หาค่าเฉลี่ยของ CPU และ network แล้วตั้ง threshold เดียว",
        "สร้าง Composite Alarm ที่รวมสอง alarm ด้วยตรรกะ AND",
        "ตั้งทั้งสอง alarm ให้ส่ง SNS ไปยัง Lambda เดียวกันที่ตัดสินใจว่าจะแจ้งเตือนหรือไม่",
        "เพิ่ม datapoints to alarm ของแต่ละ alarm เป็น 5 ใน 5 เพื่อให้เข้า ALARM ยากขึ้น"
      ],
      "answerIndex": 1,
      "explanation": "Composite Alarm ประเมินสถานะของ alarm อื่นด้วย AND/OR/NOT จึงแจ้งเตือนเมื่อทั้งสองอยู่ ALARM พร้อมกัน ลด noise โดยไม่ต้องเขียนโค้ด · metric math เฉลี่ยค่าต่างหน่วย (CPU % กับ bytes) ไม่มีความหมายและไม่ใช่เงื่อนไข AND · Lambda ตัดสินใจเองต้องเขียน/ดูแลโค้ดและจัดการสถานะ · เพิ่ม datapoints ทำให้แต่ละ alarm ช้าลง แต่ไม่ได้บังคับให้สองเงื่อนไขเกิดพร้อมกัน"
    },
    {
      "q": "ทีม QA ของบริษัทอีคอมเมิร์ซต้องการตรวจว่า checkout flow (login → เพิ่มสินค้า → จ่ายเงิน) ของเว็บใช้งานได้ทุก 5 นาที แม้ไม่มีผู้ใช้จริงเข้ามาช่วงตี 3 และต้องเก็บ screenshot และ log เมื่อขั้นตอนใดพัง ทีมไม่ต้องการดูแลเครื่อง server ที่รัน script ทีมต้องการ **ตรวจก่อนลูกค้าเจอปัญหา** ควรใช้อะไร?",
      "options": [
        "Route 53 health check ที่ตรวจ endpoint ของหน้า checkout ทุก 30 วินาที",
        "X-Ray tracing บนเว็บเพื่อดูว่า request ของผู้ใช้จริงล้มเหลวที่ขั้นตอนใด",
        "CloudWatch Synthetics canary ที่รันตาม schedule",
        "CloudWatch alarm บน metric `5XXError` ของ load balancer หน้าเว็บ"
      ],
      "answerIndex": 2,
      "explanation": "Synthetics canary เป็น script (Node.js/Python, Puppeteer/Selenium) ที่รันตาม schedule จำลองผู้ใช้ผ่าน flow หลายขั้นตอน เก็บ screenshot/HAR/log เป็น managed ไม่ต้องมี server · Route 53 health check ตรวจ endpoint เดี่ยว (HTTP/TCP) ไม่ทำ flow หลายขั้นและไม่มี screenshot · X-Ray ใช้ได้เมื่อมี request จริง ซึ่งตี 3 ไม่มี · alarm 5XX ก็ขึ้นกับ traffic จริงและไม่เห็น error ฝั่ง logic ที่ไม่คืน 5XX"
    },
    {
      "q": "ทีมข้อมูลมี Lambda ที่ต้องรันทุกวันเวลา 02:00 UTC เพื่อสรุปรายงาน ไม่ต้องการดูแล server ใด ๆ งานรันไม่เกิน 3 นาทีและเกิดวันละครั้ง ทีมต้องการ **ค่าใช้จ่ายและงานดูแลน้อยที่สุด** ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง cron job บน EC2 t3.micro ที่ใช้ AWS CLI เรียก Lambda ตามเวลา",
        "สร้าง Step Functions state machine ที่ loop รอ 24 ชั่วโมงแล้วเรียก Lambda",
        "สร้าง EventBridge rule แบบ rate(1 day) เรียก Lambda ซึ่งจะรันตรงเวลา 02:00 UTC ทุกวันเสมอ",
        "สร้าง EventBridge schedule rule แบบ cron เรียก Lambda เป็น target"
      ],
      "answerIndex": 3,
      "explanation": "EventBridge scheduled rule (cron/rate) เรียก Lambda ได้โดยตรง ไม่ต้องมีเครื่องและแทบไม่มีค่าใช้จ่ายเพิ่ม · EC2 ต้องดูแลเครื่องและจ่ายตลอดเวลา · Step Functions loop รอ 24 ชั่วโมงเสียค่า state transition/ความซับซ้อน และ Standard workflow รันได้ถึง 1 ปีแต่ไม่เหมาะ · rate(1 day) นับรอบจากเวลาที่สร้าง rule ไม่ได้กำหนดเวลานาฬิกา 02:00 UTC (ต้องใช้ cron)"
    },
    {
      "q": "บริษัทมี 25 AWS accounts ใน Organizations และต้องการรวม event จากทุก account (เช่น EC2 state change) มาไว้ที่ security account เดียวเพื่อประมวลผลด้วย rule ชุดเดียว ทีมต้องการ **ไม่เปิดสิทธิ์ให้ account ภายนอก organization ส่งเข้ามา** และใช้ managed feature ของ EventBridge ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง resource policy ของ event bus ปลายทางให้ organization ID แล้วให้แต่ละ account ตั้ง rule ส่งไป bus นั้น",
        "ตั้ง resource policy ของ event bus ให้ Principal เป็น `*` แล้วให้แต่ละ account ส่ง event มาเอง",
        "สร้าง IAM user ใน security account ให้แต่ละ account เรียก PutEvents ข้าม account ด้วย access key",
        "ตั้ง CloudTrail organization trail แล้วให้ security account อ่านไฟล์จาก S3 เพื่อ trigger rule"
      ],
      "answerIndex": 0,
      "explanation": "resource policy ของ event bus อนุญาตด้วยเงื่อนไข `aws:PrincipalOrgID` ให้ทุก account ใน organization ส่ง event ได้ และแต่ละ account ใช้ rule ที่ target เป็น bus ข้าม account จึงจำกัดเฉพาะ org · Principal `*` เปิดให้ทุก account ใน AWS ส่งได้ ขัดข้อกำหนด · IAM user + access key เป็น credential ระยะยาวที่จัดการยากและไม่จำเป็น · CloudTrail + S3 ไม่ใช่ event แบบ real-time และไม่ได้ trigger rule โดยตรง"
    },
    {
      "q": "ทีมมี custom event bus ของแอป order และเปิดการเก็บ event ย้อนหลังของ bus นี้ไว้ตั้งแต่ก่อนเกิดปัญหา หลังแก้ bug ใน Lambda target ทีมต้องการ **ส่ง event ของเมื่อวานกลับเข้าไปประมวลผลใหม่** บน bus เดิม โดยไม่ต้องให้ producer ส่งซ้ำ ควรใช้ฟีเจอร์ใด?",
      "options": [
        "ใช้ Schema Registry ดึง event เก่ากลับมาจาก schema ที่บันทึกไว้",
        "ใช้ EventBridge Replay เลือกช่วงเวลาของเมื่อวานจาก archive บน bus",
        "ตั้ง DLQ บน rule target แล้ว redrive event เก่าทั้งหมดจาก DLQ กลับมา",
        "ใช้ CloudWatch Logs Insights query event เก่าแล้วส่งซ้ำด้วย PutEvents"
      ],
      "answerIndex": 1,
      "explanation": "Archive ที่เปิดไว้เก็บ event ตาม filter/retention ที่ตั้งไว้ และ Replay ส่ง event ในช่วงเวลาที่เลือกกลับเข้า bus ได้ · Schema Registry เก็บโครงสร้าง (schema) ไม่ได้เก็บ event จริง · DLQ เก็บเฉพาะ event ที่ส่งถึง target ไม่สำเร็จ ไม่ใช่ event ที่ประมวลผลผิดแต่ส่งสำเร็จ · Logs Insights ต้องมี event อยู่ใน log ซึ่งไม่เป็นเช่นนั้นโดยปริยาย และต้องเขียนโค้ดส่งซ้ำเอง"
    },
    {
      "q": "ทีมของบริษัท SaaS ใช้ X-Ray กับแอป microservices และต้องการหา trace ของลูกค้ารายหนึ่ง (`customerId = C-1042`) ที่รายงานว่าช้า ทีมต้องการ **ค้นหา trace ตาม customerId ใน X-Ray console หรือ filter expression** และ index ค่านี้ให้ค้นหาได้ ควรบันทึกค่านี้อย่างไรใน segment?",
      "options": [
        "เพิ่มเป็น metadata ด้วย key `customerId` ใน namespace ของแอป",
        "ใส่ใน HTTP header `X-Amzn-Trace-Id` โดยให้ค่าเป็น customerId โดยตรง",
        "เพิ่มเป็น annotation ด้วย key `customerId`",
        "เพิ่มเป็น subsegment ชื่อ `customerId` พร้อมค่าใน field `name`"
      ],
      "answerIndex": 2,
      "explanation": "annotation เป็น key-value ที่ X-Ray index ไว้ ใช้ filter expression/ค้นหา trace ได้ (สูงสุด 50 ต่อ trace) · metadata เก็บข้อมูลเพิ่มแต่ไม่ถูก index จึงค้นหาไม่ได้ · header `X-Amzn-Trace-Id` เก็บ trace ID, parent, sampling decision ไม่ใช่ค่าธุรกิจ · subsegment ชื่อไม่ถูก index เป็น filter ของ customerId และทำให้ trace มีโครงสร้างผิดความหมาย"
    },
    {
      "q": "API ของบริษัทบน API Gateway (เปิด X-Ray tracing) ที่เรียก Lambda สร้าง trace จำนวนมาก ทีมต้องการ **ลดสัดส่วน trace ที่เก็บ** เหลือประมาณ 1% สำหรับ endpoint `/health` ที่ถูกเรียกถี่ ในขณะที่ endpoint อื่นใช้ค่า default ต่อไป และ **ไม่ต้องแก้โค้ดหรือ redeploy** ควรทำอย่างไร?",
      "options": [
        "ตั้งค่า sampling rate ในโค้ดของ Lambda ด้วย X-Ray SDK แล้ว deploy เวอร์ชันใหม่",
        "แก้ default sampling rule เป็น 1 request ต่อวินาทีและ 0.01 rate สำหรับทุก endpoint",
        "ปิด active tracing ของ Lambda แล้วเปิดใหม่เมื่อต้องการ trace ของ endpoint อื่น",
        "สร้าง sampling rule ใน X-Ray ที่ match URL path `/health` และตั้ง fixed rate 0.01"
      ],
      "answerIndex": 3,
      "explanation": "X-Ray sampling rules (กำหนดใน console/API) ตั้งเงื่อนไข URL path, reservoir และ fixed rate ได้โดยไม่ต้องแก้หรือ deploy โค้ด จึงลด trace เฉพาะ `/health` · การตั้งในโค้ด Lambda ต้อง deploy ใหม่ ขัดข้อกำหนด · แก้ default rule กระทบทุก endpoint ซึ่งขัดข้อกำหนดที่ให้ endpoint อื่นคงเดิม · ปิดแล้วเปิด tracing เป็นการ on/off ทั้ง function ไม่ใช่การ sample ตาม endpoint"
    },
    {
      "q": "ทีมของบริษัทลอจิสติกส์รัน container บน ECS Fargate และเปิด X-Ray SDK ในแอปแล้ว แต่ไม่พบ trace ใน X-Ray เลย ทีมตรวจพบว่าแอป instrument ถูกต้อง และ task role มีสิทธิ์พื้นฐานของแอปอยู่แล้ว ทีมต้องการ **ให้ trace ส่งถึง X-Ray** บน Fargate ควรทำอย่างไร?",
      "options": [
        "เพิ่ม X-Ray daemon เป็น sidecar container (UDP 2000) และให้ task role มี AWSXRayDaemonWriteAccess",
        "ติดตั้ง X-Ray daemon บน host ของ Fargate แล้วให้ execution role มีสิทธิ์เขียน trace",
        "เปิด Active Tracing ใน task definition ของ Fargate ให้ AWS จัดการ daemon แทน",
        "เปิด port 443 ใน security group ของ task เพื่อให้ SDK ส่ง trace ตรงไป X-Ray API"
      ],
      "answerIndex": 0,
      "explanation": "X-Ray SDK ส่ง segment ผ่าน UDP ไปที่ daemon (พอร์ต 2000) แล้ว daemon ส่งต่อให้ X-Ray ดังนั้นใน Fargate ต้องรัน daemon เป็น sidecar และ task role ต้องมีสิทธิ์ `PutTraceSegments` ผ่าน AWSXRayDaemonWriteAccess · Fargate เข้าถึง host ไม่ได้ · Active Tracing เป็นฟีเจอร์ของ Lambda/API Gateway ไม่ใช่ ECS · SDK ไม่ส่งตรงไป API ผ่าน 443 การเปิดพอร์ตจึงไม่แก้ปัญหา"
    },
    {
      "q": "ทีมเปิด Active tracing ของ Lambda แล้วแต่ trace ไม่ปรากฏใน X-Ray ตรวจพบว่า execution role ของ function ไม่มีสิทธิ์เกี่ยวกับ X-Ray เลย บริษัทมีนโยบาย least privilege ที่ห้ามใช้ wildcard บน action ทีมต้องการ **ให้ function ส่ง trace ได้ตาม least privilege** ควรเพิ่มสิทธิ์ใด?",
      "options": [
        "แนบ AWSXrayReadOnlyAccess ที่ execution role เพื่อให้อ่าน trace ที่ส่งเข้ามา",
        "แนบ AWSXRayDaemonWriteAccess ที่ execution role (PutTraceSegments, PutTelemetryRecords)",
        "เพิ่ม `xray:*` บน Resource `*` ให้ execution role เพื่อให้ใช้ได้ทุก action",
        "เพิ่มสิทธิ์ `xray:GetTraceSummaries` และ `xray:BatchGetTraces` ให้ execution role"
      ],
      "answerIndex": 1,
      "explanation": "การส่ง trace ใช้ `xray:PutTraceSegments` และ `xray:PutTelemetryRecords` ซึ่งอยู่ใน AWSXRayDaemonWriteAccess จึงเป็นสิทธิ์ขั้นต่ำที่ถูกต้อง · AWSXrayReadOnlyAccess เป็นสิทธิ์อ่าน ไม่ได้ให้เขียน trace · `xray:*` เป็น wildcard ที่ขัดนโยบายและให้สิทธิ์เกินจำเป็น · GetTraceSummaries/BatchGetTraces เป็นสิทธิ์อ่าน trace ไม่ใช่ส่ง"
    },
    {
      "q": "แอปของบริษัทบน Elastic Beanstalk (Linux platform) ถูก instrument ด้วย X-Ray SDK แล้ว แต่ยังไม่มี trace ใน X-Ray ทีมมี environment ที่ scale เข้าออกบ่อยและไม่ต้องการแก้ AMI หรือ user data เอง ทีมต้องการเปิด daemon บน environment **ด้วยการตั้งค่าใน configuration** ควรทำอย่างไร?",
      "options": [
        "ใช้ user data script ติดตั้ง X-Ray daemon บน instance ทุกครั้งที่ environment scale",
        "เปิด Active Tracing ใน Beanstalk environment เหมือนการตั้งค่าของ Lambda",
        "เปิด X-Ray daemon ใน Software configuration หรือตั้ง `XRayEnabled: true` ใน `.ebextensions`",
        "ตั้ง `AWS_XRAY_CONTEXT_MISSING` เป็น `LOG_ERROR` เพื่อให้ Beanstalk ส่ง trace อัตโนมัติ"
      ],
      "answerIndex": 2,
      "explanation": "Beanstalk มีตัวเลือก X-Ray daemon ใน console หรือ option `XRayEnabled` (namespace `aws:elasticbeanstalk:xray`) ใน `.ebextensions` ที่ติดตั้ง/รัน daemon ให้ทุก instance · user data script ทำได้แต่ต้องดูแลเองและไม่ใช่การตั้งค่า configuration ตามที่ขอ · Active Tracing ไม่ใช่ตัวเลือกของ Beanstalk · `AWS_XRAY_CONTEXT_MISSING` ควบคุมพฤติกรรมเมื่อ SDK ไม่มี context ไม่ได้เปิดการส่ง trace"
    },
    {
      "q": "บริษัท SaaS ต้องการ instrument แอปด้วยมาตรฐานเปิด และส่ง trace ไปทั้ง AWS X-Ray และ Datadog **พร้อมกันจาก instrumentation ชุดเดียว** โดยไม่ผูกกับ vendor เดียวและไม่ต้องใส่ SDK ของแต่ละ vendor ในโค้ด ควรเลือกอะไร?",
      "options": [
        "X-Ray SDK ร่วมกับ X-Ray daemon บนทุก instance",
        "CloudWatch Embedded Metric Format ใน log ของแอปพลิเคชัน",
        "CloudWatch ServiceLens ที่รวม trace, metric และ log ใน console เดียว",
        "AWS Distro for OpenTelemetry (ADOT)"
      ],
      "answerIndex": 3,
      "explanation": "ADOT เป็น distribution ของ OpenTelemetry ที่ instrument ครั้งเดียวแล้วส่งออกไปหลายปลายทาง (X-Ray, Datadog, ฯลฯ) ด้วย collector · X-Ray SDK/daemon ส่งเฉพาะไป X-Ray และผูกกับ API ของ AWS · EMF เป็นรูปแบบ log สำหรับสร้าง metric ไม่ใช่ trace · ServiceLens เป็นหน้าจอแสดงผลที่ดึงข้อมูลจาก X-Ray/CloudWatch ไม่ใช่ instrumentation และไม่ส่งไป Datadog"
    },
    {
      "q": "ทีมต้องสืบหาสาเหตุที่ S3 bucket สำคัญถูกลบเมื่อสัปดาห์ที่แล้ว ว่า **ใครเป็นคนเรียก `DeleteBucket` และมาจาก IP ใด** ทีมไม่เคยสร้าง trail ไว้ก่อนหน้า และ account นี้ใช้ค่าตั้งต้นของ CloudTrail เท่านั้น ควรทำอย่างไร?",
      "options": [
        "ค้นหา event `DeleteBucket` ใน CloudTrail event history ของ account",
        "รัน CloudWatch Logs Insights กับ log group ของ S3 เพื่อหา request ที่ลบ bucket",
        "เปิด X-Ray tracing บน S3 แล้วค้น trace ย้อนหลังที่เกี่ยวกับการลบ bucket",
        "ใช้ AWS Config timeline ของ bucket เพื่อดูว่า IP ใดเรียกลบ bucket"
      ],
      "answerIndex": 0,
      "explanation": "CloudTrail event history เก็บ management event ของ 90 วันล่าสุดให้โดยอัตโนมัติ (มี userIdentity และ sourceIPAddress) แม้ไม่ได้สร้าง trail · S3 ไม่มี log group ของ CloudWatch ให้โดยปริยาย · X-Ray ไม่ได้ trace S3 API ภายใน account · AWS Config บันทึกการเปลี่ยน configuration ของ resource แต่ไม่ระบุ IP/ผู้เรียก API ในรายละเอียดแบบ CloudTrail"
    },
    {
      "q": "ฝ่าย compliance ของบริษัทกฎหมายต้องการบันทึกว่าใครเรียก `GetObject` กับไฟล์ใน S3 bucket ที่เก็บเอกสารลูกค้า ทีมเปิด trail ของ CloudTrail ไว้แล้วแบบ multi-region แต่ค้นไม่เจอ event การอ่านไฟล์เลย ทีมต้องการ **บันทึกการเข้าถึง object ระดับไฟล์** ควรทำอย่างไร?",
      "options": [
        "เปิด CloudTrail Insights เพื่อให้บันทึกการเข้าถึง object ที่ผิดปกติเพิ่มเติม",
        "ตั้ง trail ให้บันทึก S3 data events ของ bucket นั้น",
        "เปลี่ยน trail เป็นแบบ management events ชนิด Read/Write ทั้งหมด",
        "เปิด log file integrity validation เพื่อให้บันทึกการเข้าถึง object ครบถ้วน"
      ],
      "answerIndex": 1,
      "explanation": "`GetObject` เป็น data event (data plane) ซึ่งไม่ถูกบันทึกโดยปริยาย ต้องเปิด data events สำหรับ S3 bucket/prefix ที่ต้องการ (มีค่าใช้จ่ายเพิ่ม) · Insights วิเคราะห์ pattern ผิดปกติของ management event/API rate ไม่ได้เพิ่ม data event · management events แบบ Read/Write ไม่รวม object-level API · integrity validation ตรวจความถูกต้องของไฟล์ log ไม่ได้เพิ่มชนิด event"
    },
    {
      "q": "ทีมความปลอดภัยของบริษัทธนาคารต้องการได้รับแจ้งเตือนทาง SNS **แบบ near-real-time (ภายในไม่กี่นาที)** เมื่อมีผู้ใช้เรียก `StopInstances` กับ EC2 ใน production ทีมมี trail ที่ส่งไฟล์ log ไป S3 อยู่แล้ว และ **ไม่ต้องการรอไฟล์ log ที่ส่งไป S3** ควรทำอย่างไร?",
      "options": [
        "ตั้ง Athena query บนไฟล์ CloudTrail ใน S3 ทุก 1 นาทีแล้วส่งผลไป SNS",
        "ตั้ง CloudWatch alarm บน metric `StatusCheckFailed` ของ EC2 ให้ส่งไป SNS",
        "สร้าง EventBridge rule จับ event `AWS API Call via CloudTrail` ที่ eventName เป็น StopInstances ส่งไป SNS",
        "เปิด CloudTrail Insights แล้วให้ Insights ส่งแจ้งเตือนเองเมื่อพบ event StopInstances ทุกครั้ง"
      ],
      "answerIndex": 2,
      "explanation": "EventBridge รับ management event จาก CloudTrail แบบ near-real-time (near-real-time โดยปกติไม่กี่นาที) และ rule จับ eventName แล้วส่ง SNS ได้ · Athena + S3 ต้องรอไฟล์ถูกส่งก่อน (ประมาณ 5 นาที) และต้องมี scheduler/โค้ดเพิ่ม · StatusCheckFailed เป็น metric สุขภาพ ไม่ใช่การหยุด instance โดยผู้ใช้ · Insights ตรวจ activity ผิดปกติเชิงสถิติ ไม่ได้แจ้งทุก StopInstances"
    },
    {
      "q": "ผู้ตรวจสอบภายนอกของบริษัทประกันต้องการหลักฐานว่าไฟล์ log ของ CloudTrail ที่เก็บใน S3 **ไม่ถูกแก้ไขหรือลบ** หลังถูกเขียนลงไป โดยต้องสามารถตรวจสอบเชิงเทคนิคได้ว่าไฟล์ไม่ถูกเปลี่ยน (ไม่ใช่แค่ป้องกัน) ทีมต้องการเปิดฟีเจอร์ที่ **พิสูจน์ความถูกต้องของไฟล์ log** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด CloudTrail Insights บน trail เพื่อให้ตรวจจับการแก้ไขไฟล์ log ที่เก็บใน S3 ได้อัตโนมัติ",
        "เปิด S3 Object Lock แบบ compliance บน bucket ที่เก็บ log เพื่อใช้เป็นหลักฐานว่าไฟล์ไม่ถูกแก้",
        "เข้ารหัสไฟล์ log ด้วย SSE-KMS ด้วย customer managed key แล้วใช้ key policy เป็นหลักฐานยืนยัน",
        "เปิด log file integrity validation บน trail แล้วใช้ `aws cloudtrail validate-logs`"
      ],
      "answerIndex": 3,
      "explanation": "log file integrity validation สร้างไฟล์ digest ที่เซ็นด้วย SHA-256 + RSA และใช้ `validate-logs` พิสูจน์ว่าไฟล์ไม่ถูกแก้/ลบ · Insights ตรวจ API activity ผิดปกติ ไม่ได้ตรวจไฟล์ log · Object Lock ป้องกันการลบ/เขียนทับแต่ไม่ได้เป็นหลักฐานเชิงเทคนิคของการไม่ถูกแก้ตามที่ผู้ตรวจต้องการ · SSE-KMS เข้ารหัสข้อมูลที่เก็บ ไม่ได้พิสูจน์ความไม่เปลี่ยนแปลง"
    },
    {
      "q": "บริษัทต้องเก็บ audit log การเรียก API ของ **ทุก account ใน AWS Organizations ทุก Region** ไว้ 7 ปีเพื่อ compliance และต้อง query ย้อนหลังได้ด้วย SQL ทีมต้องการ **ตั้งค่าจากจุดเดียวที่ management account** และไม่ต้องสร้าง trail ในแต่ละ account ควรทำอย่างไร?",
      "options": [
        "สร้าง organization trail แบบ multi-region ส่งไป S3 พร้อม lifecycle 7 ปี แล้ว query ด้วย Athena",
        "ใช้ CloudTrail event history ของแต่ละ account ซึ่งเก็บได้ 7 ปีโดยปริยาย",
        "สร้าง trail แยกในแต่ละ account แล้วส่ง log เข้า CloudWatch Logs ที่ตั้ง retention เป็น 7 ปี",
        "เปิด CloudTrail Insights ในทุก account เพื่อเก็บ event ที่สำคัญไว้นานถึง 7 ปีเต็ม"
      ],
      "answerIndex": 0,
      "explanation": "organization trail ที่สร้างจาก management account ครอบคลุมทุก member account และ multi-region ส่งไป S3 กลาง เก็บตาม lifecycle 7 ปี และ Athena query ได้ · event history เก็บเพียง 90 วันและดูแยกต่อ account · trail แยกต่อ account ขัดกับ \"จุดเดียว\" และ CloudWatch Logs query แบบ SQL ไม่ได้ · Insights ไม่ได้เก็บ event ระยะยาวแต่ตรวจ activity ผิดปกติ"
    },
    {
      "q": "ผู้ใช้ร้องเรียนว่าเว็บ e-commerce ของบริษัทช้ามากเป็นบางครั้ง ระบบประกอบด้วย API Gateway, Lambda 4 ตัว, DynamoDB และ SQS ทีมไม่รู้ว่าคอขวดอยู่ที่ service ใด และต้องการ **จุดคอขวดของ request ที่ผ่านหลาย service พร้อมแผนภาพความสัมพันธ์ของ service** ที่เกิดจาก request จริง ควรใช้อะไร?",
      "options": [
        "CloudTrail ดู API call ของแต่ละ service เพื่อหา request ที่ช้า",
        "AWS X-Ray ดู service map และ trace ของ request",
        "CloudWatch Logs Insights query log ของ Lambda แต่ละตัวทีละ log group",
        "CloudWatch Synthetics canary เพื่อวัดเวลาตอบสนองของ API จากภายนอก"
      ],
      "answerIndex": 1,
      "explanation": "X-Ray ติดตาม request แบบ end-to-end เห็น latency ต่อ segment/subsegment และสร้าง service map ที่ชี้จุดช้าและ error · CloudTrail บันทึกว่าใครเรียก API อะไร ไม่ใช่ latency ของ request ผู้ใช้ · Logs Insights ต้องหาและเชื่อม log ข้าม service เอง ไม่มีแผนภาพ · Synthetics วัดภาพรวมจากภายนอก ไม่ได้บอกว่า service ใดภายในช้า"
    },
    {
      "q": "ทีม platform ต้อง query รายละเอียดของ trace ใน X-Ray ผ่านโค้ด โดยกรองตาม annotation `customerId` ในช่วง 1 ชั่วโมงที่ผ่านมา แล้วดึง **segment เต็มของ trace ที่ตรงเงื่อนไข** ไปวิเคราะห์ต่อ ทีมควรเรียก API ใดตามลำดับ?",
      "options": [
        "เรียก GetTraceSummaries แล้วเรียก GetTraceGraph เพื่อดึง segment เต็มของ trace เหล่านั้น",
        "เรียก GetServiceGraph พร้อม filter expression แล้วเรียก BatchGetTraces ตาม trace ID ที่ได้",
        "เรียก GetTraceSummaries พร้อม filter expression แล้วเรียก BatchGetTraces",
        "เรียก BatchGetTraces พร้อม filter expression ตาม annotation โดยตรงเพียงครั้งเดียว"
      ],
      "answerIndex": 2,
      "explanation": "GetTraceSummaries คืน trace ID และสรุปตาม filter expression/ช่วงเวลา แล้ว BatchGetTraces ดึง segment เต็มตาม trace ID เหล่านั้น · GetTraceGraph คืนกราฟของ service ที่ trace ผ่าน ไม่ใช่ segment เต็ม · GetServiceGraph คืนกราฟของ service ไม่ได้คืน trace ID ให้ส่งต่อ · BatchGetTraces รับเฉพาะ trace ID ไม่รับ filter expression"
    },
    {
      "q": "ทีม DevOps กำลังตั้ง CloudWatch alarm ใหม่ที่ส่งแจ้งเตือนไปยัง SNS (ส่งต่อไป Slack และ PagerDuty) และต้องการ **ทดสอบทันทีว่า action ทำงานจริง** โดยไม่ต้องรอให้ metric เกิน threshold และไม่แก้ค่า threshold หรือ metric ของ production ทีมต้องการให้ state กลับตามเดิมเมื่อประเมินรอบถัดไป ควรทำอย่างไร?",
      "options": [
        "รัน `aws cloudwatch put-metric-data` ส่งค่าสูงเข้า metric เดียวกันเพื่อให้เกิน threshold",
        "ลดค่า threshold ของ alarm ให้ต่ำจน metric ปัจจุบันเข้า ALARM แล้วค่อยปรับกลับ",
        "ตั้ง composite alarm ที่ใช้ alarm นี้แล้วบังคับให้ rule เป็น true เพื่อทดสอบ",
        "รัน `aws cloudwatch set-alarm-state --state-value ALARM` กับ alarm นั้น"
      ],
      "answerIndex": 3,
      "explanation": "`set-alarm-state` เปลี่ยน state ชั่วคราวเพื่อทดสอบ action ของ alarm (SNS ฯลฯ) และเมื่อ alarm ประเมินรอบถัดไป state จะกลับตามข้อมูลจริง ไม่กระทบ metric หรือ threshold · put-metric-data เขียนข้อมูลปลอมเข้า metric จริง ทำให้ข้อมูล production ปนเปื้อน · การเปลี่ยน threshold แก้การตั้งค่า alarm ซึ่งเสี่ยงลืมกู้ค่า · composite alarm ไม่มีการ \"บังคับ rule\" เป็น true และเป็นการเพิ่ม resource ที่ไม่ได้ทดสอบ alarm เดิม"
    }
  ]
};

export default topic;
