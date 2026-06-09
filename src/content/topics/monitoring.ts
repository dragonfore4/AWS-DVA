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
          "body": "ถ้าโจทย์ต้องการ **near-real-time** ส่ง log ไป S3 หรือ OpenSearch ต้องใช้ **Subscription Filter -> Kinesis Data Firehose** ไม่ใช่ Export to S3 เพราะ Export to S3 เป็น batch ที่อาจดีเลย์ถึง 12 ชั่วโมง",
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
        }
      ]
    },
    {
      "id": "cloudwatch-alarms-dashboards",
      "no": "03",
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
      "id": "eventbridge",
      "no": "04",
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
      "id": "xray-concepts",
      "no": "05",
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
      "no": "06",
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
        }
      ]
    },
    {
      "id": "cloudtrail",
      "no": "07",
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
        }
      ]
    },
    {
      "id": "service-comparison",
      "no": "08",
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
        "ใช้ CloudWatch Logs Insights query แล้ว export",
        "สร้าง Subscription Filter ส่งไป Kinesis Data Firehose ที่ deliver เข้า OpenSearch",
        "ใช้ Metric Filter แปลงเป็น metric แล้วส่งเข้า OpenSearch"
      ],
      "answerIndex": 2,
      "explanation": "Subscription Filter ทำ real-time streaming ของ log ไป Kinesis Data Streams/Firehose/Lambda ได้ เหมาะกับ near-real-time. Export to S3 เป็น batch ที่อาจช้าถึง 12 ชั่วโมง. Logs Insights ไว้ query ไม่ใช่ streaming. Metric Filter แปลงเป็น metric ไม่ใช่ส่ง raw log."
    },
    {
      "q": "Developer ต้องการกรอง X-Ray traces ตามค่า customerId เพื่อหา request ของลูกค้ารายหนึ่ง ควรเก็บ customerId แบบใด?",
      "options": [
        "เก็บเป็น Metadata เพราะ search ได้",
        "เก็บเป็น Annotation เพราะ indexed และ filter/search ได้",
        "เก็บใน subsegment name",
        "เก็บใน CloudWatch Logs แทน"
      ],
      "answerIndex": 1,
      "explanation": "Annotations เป็น key-value ที่ indexed ใช้ filter/search trace ใน X-Ray console ได้. Metadata ไม่ถูก index จึง search ไม่ได้ ใช้เก็บข้อมูลเพิ่มเติมเท่านั้น. นี่คือกับดักข้อสอบยอดฮิต."
    },
    {
      "q": "ต้องการลดอัตราการ sampling ของ X-Ray ใน production โดยไม่หยุด service ควรทำอย่างไร?",
      "options": [
        "แก้ sampling logic ในโค้ดแล้ว redeploy แอป",
        "ปิด X-Ray daemon ชั่วคราว",
        "แก้ sampling rule ผ่าน X-Ray console/API โดยไม่ต้อง redeploy",
        "ลด IAM permission ของ X-Ray"
      ],
      "answerIndex": 2,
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
        "Data Events สำหรับ S3 (object-level)",
        "Log File Integrity Validation"
      ],
      "answerIndex": 2,
      "explanation": "S3 object-level operations เช่น GetObject/PutObject เป็น Data Events ซึ่งปิดโดย default ต้องเปิดเอง (เสียเงินเพิ่มเพราะปริมาณสูง). Management Events ไม่บันทึก object-level access. Insights ตรวจ anomaly. Integrity Validation พิสูจน์ว่า log ไม่ถูกแก้."
    },
    {
      "q": "ต้องการรัน Lambda function ทุกวันเวลา 8 โมงเช้าแบบ serverless ควรใช้อะไร?",
      "options": [
        "ตั้ง cron job บน EC2 instance ที่เปิดทิ้งไว้",
        "EventBridge Schedule Rule (cron expression) ที่ trigger Lambda",
        "CloudWatch Alarm ที่ trigger Lambda",
        "SQS delay queue"
      ],
      "answerIndex": 1,
      "explanation": "EventBridge (CloudWatch Events) Schedule Rule รองรับ cron/rate expression เพื่อ trigger Lambda เป็นรอบแบบ serverless. การตั้ง cron บน EC2 ไม่ serverless และต้องดูแล instance. Alarm ใช้กับ metric threshold ไม่ใช่ตารางเวลา. SQS delay ไม่ใช่ scheduler."
    },
    {
      "q": "องค์กรต้องการรับ events จาก SaaS provider (เช่น Datadog) เข้ามาประมวลผลใน AWS ควรใช้ฟีเจอร์ใด?",
      "options": [
        "CloudWatch Events default bus",
        "EventBridge Partner Event Bus",
        "SNS topic subscription",
        "CloudTrail Insights"
      ],
      "answerIndex": 1,
      "explanation": "EventBridge รองรับ Partner Event Bus เพื่อรับ event จาก SaaS partners โดยตรง ซึ่ง CloudWatch Events (ชื่อเดิม) ทำไม่ได้ — มีแค่ default bus. นี่คือเหตุผลหลักที่ต้องตอบ EventBridge แทน CloudWatch Events."
    },
    {
      "q": "single EC2 instance เกิด system status check failure (ปัญหา hardware ฝั่ง AWS) ต้องการกู้คืนอัตโนมัติโดยคง private/public IP เดิม ควรทำอย่างไร?",
      "options": [
        "ใช้ Auto Scaling Group เพื่อ replace instance",
        "สร้าง CloudWatch Alarm บน StatusCheckFailed_System ที่มี EC2 recover action",
        "ใช้ CloudTrail trigger Lambda ให้ reboot",
        "ตั้ง X-Ray ตรวจจับแล้ว restart"
      ],
      "answerIndex": 1,
      "explanation": "CloudWatch Alarm + EC2 recover action กู้ instance เมื่อ system check fail โดยคง instance ID, private/public IP, Elastic IP, metadata, placement group. ASG จะ replace ด้วย instance ใหม่ (IP/ID เปลี่ยน) จึงไม่ตรงเงื่อนไขคง IP เดิม."
    },
    {
      "q": "ทีมต้องการ alert เฉพาะเมื่อ CPU สูง และ network สูงพร้อมกัน เพื่อลด false alarm ควรใช้อะไร?",
      "options": [
        "สร้าง alarm สองตัวแยกกันและส่ง SNS แยก",
        "Composite Alarm ที่รวมสอง alarm ด้วย logic AND",
        "Metric Filter",
        "Alarm ที่ period สั้นลง"
      ],
      "answerIndex": 1,
      "explanation": "Composite Alarm รวมหลาย alarm ด้วย AND/OR เพื่อ trigger เมื่อเงื่อนไขรวมเป็นจริง ช่วยลด alarm noise. การมี alarm แยกจะยิง notification ทุกตัวไม่กรองตามที่ต้องการ."
    },
    {
      "q": "ต้องการนับจำนวน log entry ที่มีคำว่า ERROR แล้วสร้าง alarm เมื่อเกิน threshold ควรใช้อะไร?",
      "options": [
        "CloudWatch Logs Insights query แล้วตั้ง alarm บนผลลัพธ์",
        "Metric Filter แปลง pattern เป็น metric แล้วสร้าง CloudWatch Alarm",
        "Subscription Filter ส่งไป Lambda นับเอง",
        "Export to S3 แล้วใช้ Athena"
      ],
      "answerIndex": 1,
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
        "CloudTrail Insights",
        "Log File Integrity Validation (SHA-256 + signing)",
        "S3 versioning เพียงอย่างเดียว",
        "Multi-region trail"
      ],
      "answerIndex": 1,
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
        "CloudWatch ServiceLens (รวม X-Ray traces + metrics + logs)",
        "CloudTrail Insights",
        "VPC Flow Logs"
      ],
      "answerIndex": 1,
      "explanation": "ServiceLens รวม X-Ray traces, CloudWatch metrics และ logs เข้าด้วยกัน เห็น health/performance ของ service ครบในมุมเดียว. Dashboard เปล่าไม่ได้รวม trace อัตโนมัติ. CloudTrail/Flow Logs เป็นคนละจุดประสงค์."
    },
    {
      "q": "ข้อใดอธิบายความสัมพันธ์ระหว่าง trace, segment, subsegment ใน X-Ray ได้ถูกต้อง?",
      "options": [
        "Trace อยู่ภายใน segment และ segment อยู่ภายใน subsegment",
        "Trace = end-to-end request ประกอบด้วยหลาย segment และ segment มี subsegment ย่อย (เช่น call DynamoDB)",
        "Segment และ subsegment เป็นสิ่งเดียวกัน",
        "Subsegment คือ request ทั้งหมด ส่วน trace คือรายละเอียดย่อย"
      ],
      "answerIndex": 1,
      "explanation": "Trace แทน end-to-end ของ request เดียวที่ประกอบจากหลาย segment (จากแต่ละ service/resource) และภายใน segment มี subsegment เป็นรายละเอียด downstream call เช่น DynamoDB หรือ HTTP. ลำดับชั้นคือ Trace > Segment > Subsegment."
    },
    {
      "q": "Default X-Ray sampling rule กำหนดค่าเริ่มต้นไว้อย่างไร?",
      "options": [
        "เก็บทุก request 100%",
        "Reservoir 1 request ต่อวินาที บวก 5% ของ request ที่เหลือ",
        "เก็บ 50% ของทุก request",
        "ไม่เก็บเลยจนกว่าจะตั้ง rule เอง"
      ],
      "answerIndex": 1,
      "explanation": "Default sampling rule ของ X-Ray คือ reservoir 1 req/วินาที (เก็บ request แรกในแต่ละวินาที) บวกกับ 5% ของ request ที่เหลือ เพื่อลด cost และ performance overhead ขณะยังเก็บตัวอย่างได้ครบทุกช่วงเวลา."
    },
    {
      "q": "ข้อใดคือเหตุผลหลักที่ควรเลือก EventBridge แทน CloudWatch Events (ชื่อเดิม)?",
      "options": [
        "EventBridge ถูกกว่ามากต่อ event",
        "EventBridge มี Schema Registry, custom/partner event bus และ Archive & Replay",
        "CloudWatch Events ไม่รองรับ Lambda เป็น target",
        "EventBridge ใช้ API คนละชุดที่ไม่เข้ากันกับของเดิม"
      ],
      "answerIndex": 1,
      "explanation": "EventBridge เป็น superset ของ CloudWatch Events เพิ่ม Schema Registry, custom/partner event bus และ Archive & Replay. ทั้งสองใช้ API พื้นฐานเดียวกัน (เข้ากันได้) ราคา event มาตรฐานใกล้เคียงกัน และ CloudWatch Events ก็รองรับ Lambda target อยู่แล้ว."
    },
    {
      "q": "ต้องการ export CloudWatch Logs ไป S3 เพื่อเก็บ archive ระยะยาว ข้อใดถูกต้องเกี่ยวกับ CreateExportTask?",
      "options": [
        "เป็น real-time streaming ใช้ได้ทันที",
        "เป็น batch process อาจใช้เวลาถึง 12 ชั่วโมงก่อนข้อมูลพร้อมใน S3 จึงไม่เหมาะกับ near-real-time",
        "ส่งข้อมูลเร็วกว่า Subscription Filter เสมอ",
        "ทำได้เฉพาะ log ที่ retention never expire"
      ],
      "answerIndex": 1,
      "explanation": "Export to S3 ผ่าน CreateExportTask เป็น batch ที่อาจดีเลย์ได้ถึง 12 ชั่วโมง จึงเหมาะกับ archive ไม่เหมาะกับ near-real-time (กรณีนั้นต้องใช้ Subscription Filter + Firehose). ไม่ได้จำกัดเฉพาะ log ที่ never expire."
    },
    {
      "q": "Developer สงสัยว่า request ที่ช้าเกิดจาก downstream service ใดในสถาปัตยกรรม microservices ควรใช้อะไร?",
      "options": [
        "CloudTrail เพื่อดู API call ทั้งหมด",
        "X-Ray Service Map เพื่อดู latency และ bottleneck ของแต่ละ service",
        "CloudWatch billing alarm",
        "Config rules"
      ],
      "answerIndex": 1,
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
        "สร้าง Trail ที่ส่ง log ไปเก็บใน S3 bucket (และตั้ง lifecycle/Glacier ตามต้องการ)",
        "เปิด CloudTrail Insights",
        "ใช้ CloudWatch Logs retention อย่างเดียว"
      ],
      "answerIndex": 1,
      "explanation": "Event history ใน console เก็บแค่ 90 วัน ถ้าต้องการเก็บนานกว่านั้นต้องสร้าง Trail ส่งไป S3 (เก็บได้ไม่จำกัดและทำ lifecycle ไป Glacier ได้). Insights เป็นการตรวจ anomaly ไม่ใช่ retention. แนะนำให้ trail เป็น multi-region ด้วย."
    }
  ]
};

export default topic;
