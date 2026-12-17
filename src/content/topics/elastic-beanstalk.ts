import type { Topic } from "../types";

const topic: Topic = {
  "slug": "elastic-beanstalk",
  "no": "14",
  "title": "AWS Elastic Beanstalk",
  "subtitle": "PaaS for deploying & scaling apps",
  "category": "compute",
  "icon": "Leaf",
  "summary": "PaaS, components, deployment policies, .ebextensions, RDS decoupling, EB CLI",
  "readMin": 10,
  "sections": [
    {
      "id": "paas-overview",
      "no": "01",
      "title": "PaaS Concept & ภาพรวม Elastic Beanstalk",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**AWS Elastic Beanstalk** คือบริการแบบ **PaaS (Platform as a Service)** คือผู้ให้บริการเตรียมเครื่องและ platform ให้ เราโฟกัสแค่โค้ด การทำงานเป็นดังนี้ (**EC2** = เครื่องเซิร์ฟเวอร์เสมือน, **ASG** = กลุ่ม EC2 ที่เพิ่ม/ลดจำนวนอัตโนมัติ, **ELB** = ตัวกระจาย traffic, **RDS** = ฐานข้อมูลที่ AWS ดูแลให้):"
        },
        {
          "type": "bulletList",
          "items": [
            "เราแค่ upload code (เช่น JAR, WAR, ZIP)",
            "EB จะสร้างและดูแล **EC2, Auto Scaling Group (ASG), Elastic Load Balancer (ELB), RDS** ให้เอง",
            "ไม่ต้องตั้งค่า infrastructure ด้วยมือ"
          ]
        },
        {
          "type": "paragraph",
          "text": "จุดเด่นคือเป็น **developer-centric** คือโฟกัสที่ code ได้ แต่ยังเข้าไปดูและปรับ resources เบื้องหลังได้เต็มที่ (ต่างจาก Lambda/App Runner ที่ซ่อน infra) เบื้องหลัง EB ใช้ **CloudFormation** (บริการสร้าง resource จากไฟล์เทมเพลต) สร้าง resources"
        },
        {
          "type": "paragraph",
          "text": "สรุปสิ่งที่ EB จัดการให้ และสิ่งที่เรายังควบคุมเองได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Managed service**: EB จัดการ capacity provisioning, load balancing, scaling, health monitoring ให้",
            "**ยังควบคุมได้**: ปรับ configuration ของ EC2/ASG/ELB ได้ทั้งหมด",
            "**3 architecture models**: Single Instance (dev), High Availability with LB (prod), เป็นต้น",
            "รองรับหลายภาษา/แพลตฟอร์ม"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำว่า Elastic Beanstalk **ฟรี** ไม่มีค่าบริการของตัวมันเอง — จ่ายเฉพาะ **underlying resources** (EC2, ELB, RDS, S3). ถ้าโจทย์ถามถึง deploy แอปแบบ managed แต่ยังต้อง control EC2/infra คำตอบมักคือ Elastic Beanstalk",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "components",
      "no": "02",
      "title": "Components: Application, Version, Environment",
      "blocks": [
        {
          "type": "paragraph",
          "text": "EB มี **3 components หลัก** ที่ต้องแยกให้ออก เพราะข้อสอบชอบถามนิยาม"
        },
        {
          "type": "subCard",
          "title": "Application",
          "desc": "**Logical collection** ของ EB components ทั้งหมด — รวม environments, versions, และ configurations เปรียบเหมือน folder ของโปรเจกต์"
        },
        {
          "type": "subCard",
          "title": "Application Version",
          "desc": "โค้ดที่ deploy ได้ **หนึ่งรอบ** (เหมือน v1, v2, v3) EB เก็บ **source bundle (ZIP/WAR) ไว้ใน S3** และ version ชี้ไปที่ไฟล์นั้น จึง deploy หรือ rollback ไปมาระหว่าง versions ได้"
        },
        {
          "type": "subCard",
          "title": "Environment",
          "desc": "**ชุด AWS resources** (เช่น EC2, ASG, ELB) ที่รัน application version หนึ่ง ๆ แต่ละ environment รันได้ **ทีละ 1 version** แต่ version เดียวกันจะ deploy ไปหลาย environment ก็ได้"
        },
        {
          "type": "paragraph",
          "text": "Environment แบ่งตามหน้าที่ได้ 2 tier (ชั้น) และมีวงจรชีวิตของมัน:"
        },
        {
          "type": "bulletList",
          "items": [
            "มี **2 environment tiers**: Web Server Environment และ Worker Environment",
            "มักแยก environment เป็น dev / test / prod",
            "**Environment lifecycle**: create -> deploy -> update -> terminate"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "การ deploy คือการนำ **Application Version** ไปใส่ใน **Environment** — สามารถ promote version จาก dev ไป prod ได้"
        }
      ]
    },
    {
      "id": "web-vs-worker",
      "no": "03",
      "title": "Web Server vs Worker Environment",
      "blocks": [
        {
          "type": "paragraph",
          "text": "EB มี environment **2 tiers** ที่ออกแบบงานต่างกัน: Web Server รับคำขอจากผู้ใช้โดยตรง ส่วน Worker ทำงานเบื้องหลังที่ไม่ต้องตอบทันที"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "Web Server Environment",
            "Worker Environment"
          ],
          "rows": [
            [
              "หน้าที่",
              "รับ **HTTP request** จาก client โดยตรง",
              "ประมวลผล **background / asynchronous** tasks"
            ],
            [
              "แหล่ง work",
              "HTTP จากผู้ใช้ผ่าน ELB",
              "ดึง message จาก **SQS queue**"
            ],
            [
              "กลไก",
              "ALB/CLB กระจาย traffic ไป EC2",
              "มี **daemon** อ่าน SQS แล้ว HTTP POST ไป local app"
            ],
            [
              "use case",
              "website, REST API",
              "video processing, long-running jobs, email"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "วิธีที่ Worker environment ทำงาน (**SQS** = คิวเก็บ message, **daemon** = โปรแกรมที่รันเบื้องหลังตลอดเวลา):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Worker environment** อ่านงานจาก **SQS queue** (EB สร้าง queue ให้ หรือใช้ queue ที่มีอยู่)",
            "**sqsd daemon** บน instance คอยดึง message จาก queue แล้ว HTTP POST ไปหา app ของเราในเครื่องเดียวกัน",
            "scale จำนวน instance ตามจำนวน message ใน queue ได้",
            "ใช้ไฟล์ **`cron.yaml`** (ที่ root ของ source bundle) กำหนด **periodic task** ให้ worker เรียก URL ตามเวลาเป็นรอบ ๆ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ที่พูดถึง **งานที่ใช้เวลานาน/ประมวลผลเป็น background/ดึงงานจาก SQS** -> เลือก **Worker Environment**. โจทย์ที่ web tier ต้องส่งงานหนักไปให้ worker -> push message เข้า **SQS** แล้วให้ worker environment ดึงไปทำ (decoupling)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "platforms",
      "no": "04",
      "title": "Supported Platforms & Docker",
      "blocks": [
        {
          "type": "paragraph",
          "text": "EB รองรับ **หลาย platform / language** ถ้าไม่มี platform ที่รองรับ ก็เขียน **custom platform** ได้ (advanced)"
        },
        {
          "type": "paragraph",
          "text": "รายการ platform ที่ EB รองรับ และชื่อที่ข้อสอบอาจใช้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Languages**: Go, Java (SE และ Tomcat), .NET (Core บน Linux, .NET บน Windows Server), Node.js, PHP, Python, Ruby",
            "**Web servers/containers**: Tomcat, Nginx, Passenger",
            "**Docker**: Single Container Docker และ Multi-container (ECS managed)",
            "ชื่อ platform ปัจจุบันบน Amazon Linux 2023: **Docker** (มี nginx proxy) และ **ECS** (\"running ECS\" = multi-container ที่รันบน ECS)",
            "ข้อสอบอาจยังใช้ชื่อเก่า Single-container / Multi-container Docker",
            "ถ้าไม่มี platform ที่ต้องการ -> สร้าง **Custom Platform** (ใช้ Packer = เครื่องมือสร้าง image เครื่องอัตโนมัติ)"
          ]
        },
        {
          "type": "heading",
          "text": "Docker บน EB"
        },
        {
          "type": "paragraph",
          "text": "Docker (container = ซอฟต์แวร์ที่แพ็กพร้อมสิ่งที่ต้องใช้) บน EB มี 2 แบบที่ใช้ไฟล์ `Dockerrun.aws.json` คนละ version จึงต้องแยกให้ออก:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Single Docker Container**: deploy ผ่าน **Dockerfile** หรือ **Dockerrun.aws.json (v1)** รันบน EC2 ที่ EB จัดการ (ไม่ใช้ ECS)",
            "**Multi-container Docker**: ใช้ **Dockerrun.aws.json (v2)** รันบน **ECS** ที่ EB สร้าง cluster ให้"
          ]
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่างไฟล์ v1 ที่ระบุ image และ port ที่ต้อง map (`ContainerPort` = port ใน container, `HostPort` = port บนเครื่อง):"
        },
        {
          "type": "code",
          "text": "// Dockerrun.aws.json (v1) สำหรับ single container — ดึง image จาก ECR/Docker Hub\n{\n  \"AWSEBDockerrunVersion\": \"1\",\n  \"Image\": {\n    \"Name\": \"123456789012.dkr.ecr.us-east-1.amazonaws.com/my-app:latest\",\n    \"Update\": \"true\"\n  },\n  \"Ports\": [\n    { \"ContainerPort\": 8080, \"HostPort\": 80 }\n  ]\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Single container ใช้ Dockerrun v1 และรันบน EC2 โดยตรง ส่วน multi-container ใช้ v2 และรันบน ECS — ข้อสอบชอบสลับ version ให้สับสน"
        }
      ]
    },
    {
      "id": "deployment-policies",
      "no": "05",
      "title": "Deployment Policies (สำคัญมากในข้อสอบ)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "นี่คือหัวข้อที่ **ออกสอบบ่อยที่สุด** ของ EB ต้องจำว่าแต่ละ policy มี **downtime ไหม, ลด capacity ไหม, rollback เร็วไหม, cost เท่าไหร่** (**deployment policy** = วิธีที่ EB เอาโค้ดเวอร์ชันใหม่ขึ้นหลายๆ instance, **rollback** = ย้อนกลับเวอร์ชันเดิมเมื่อพัง, **batch** = กลุ่ม instance ที่ deploy พร้อมกัน)"
        },
        {
          "type": "subCard",
          "title": "All at once",
          "desc": "deploy ทุก instance พร้อมกัน **เร็วที่สุด** แต่ **มี downtime** เหมาะ dev. ไม่มี cost เพิ่ม. rollback = redeploy version เก่า"
        },
        {
          "type": "subCard",
          "title": "Rolling",
          "desc": "deploy ทีละ **batch** — **no downtime** แต่ **capacity ลดลงชั่วคราว** และมี 2 versions รันพร้อมกันระหว่างทาง ช้ากว่า all at once"
        },
        {
          "type": "subCard",
          "title": "Rolling with additional batch",
          "desc": "เพิ่ม batch ใหม่ก่อนเพื่อ **รักษา full capacity** ตลอด — **no downtime, ไม่ลด capacity** เหมาะ **production** มี cost เพิ่มเล็กน้อย (1 batch). ระหว่างทางมี 2 versions"
        },
        {
          "type": "subCard",
          "title": "Immutable",
          "desc": "สร้าง instance ชุดใหม่บน **temporary ASG** ถ้า healthy ทั้งหมดจึงย้ายเข้า ASG เดิมแล้วลบของเก่า"
        },
        {
          "type": "paragraph",
          "text": "ข้อดีข้อเสียของ Immutable (instance ที่สร้างใหม่ ไม่แตะของเดิม):"
        },
        {
          "type": "bulletList",
          "items": [
            "**ข้อดี:** **zero downtime**, **rollback เร็วสุด** (แค่ terminate ASG ใหม่), ไม่มีช่วงที่ 2 versions รันปนกัน",
            "**ข้อเสีย:** **ช้าสุด และ cost สูงสุด** เพราะมี instance 2 ชุดพร้อมกัน"
          ]
        },
        {
          "type": "subCard",
          "title": "Blue/Green (ไม่ใช่ built-in policy)",
          "desc": "สร้าง **environment ใหม่ (green)** deploy/test แล้วใช้ **Swap URLs (CNAME swap = สลับชื่อ DNS ที่ชี้ไปยัง environment)** ย้าย traffic ทันที zero downtime, rollback = swap กลับ"
        },
        {
          "type": "subCard",
          "title": "Traffic Splitting (Canary)",
          "desc": "deploy version ใหม่บน temporary ASG แล้วส่ง traffic **ส่วนน้อย** (เช่น 10%) ไปทดสอบผ่าน ALB (Application Load Balancer) ในเวลาที่ตั้งไว้ ถ้า health ปกติจึงย้ายทั้งหมดไป version ใหม่ ถ้าไม่ปกติจะ rollback อัตโนมัติและเร็ว"
        },
        {
          "type": "paragraph",
          "text": "ตารางสรุปเทียบทั้ง 6 วิธีใน 4 มิติที่ข้อสอบถาม:"
        },
        {
          "type": "comparison",
          "headers": [
            "Policy",
            "Downtime",
            "Reduced capacity",
            "Rollback",
            "Cost"
          ],
          "rows": [
            [
              "All at once",
              "มี (Yes)",
              "-",
              "redeploy เก่า",
              "ต่ำสุด"
            ],
            [
              "Rolling",
              "ไม่มี",
              "มี",
              "manual/ช้า",
              "ไม่เพิ่ม"
            ],
            [
              "Rolling + additional batch",
              "ไม่มี",
              "ไม่มี",
              "manual/ช้า",
              "เพิ่มน้อย (1 batch)"
            ],
            [
              "Immutable",
              "ไม่มี",
              "ไม่มี",
              "เร็ว (terminate ใหม่)",
              "สูง (2 ชุด)"
            ],
            [
              "Blue/Green",
              "ไม่มี",
              "ไม่มี",
              "เร็ว (swap กลับ)",
              "สูง (2 env)"
            ],
            [
              "Traffic Splitting",
              "ไม่มี",
              "ไม่มี",
              "เร็วมาก",
              "สูง (canary ASG)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "อย่าสับสน **Rolling** กับ **Rolling with additional batch**: ตัวแรก **ลด capacity** ระหว่าง deploy ตัวหลัง **ไม่ลด capacity** (เพิ่ม batch ก่อน). **Blue/Green ไม่ใช่ deployment policy ใน dropdown** ต้องสร้าง env ใหม่ + Swap URLs เอง",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "eb-cli",
      "no": "06",
      "title": "EB CLI, Deployment Process & Health",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**EB CLI** ช่วยจัดการ EB จาก command line ทำให้ deploy/ดู logs/config ได้สะดวก เหมาะกับ automation/CI-CD (CI/CD = ระบบ build และ deploy อัตโนมัติ) คำสั่งหลักที่ควรรู้:"
        },
        {
          "type": "code",
          "text": "eb init        # ตั้งค่า EB CLI / repo ครั้งแรก (เลือก region, platform, app)\neb create      # สร้าง environment ใหม่\neb deploy      # deploy code version ปัจจุบันขึ้น environment ที่ active\neb status      # ดูสถานะ environment\neb health      # ดู health ของ instances\neb config      # ดู/แก้ configuration\neb logs        # ดึง logs\neb open        # เปิด URL ของ app ใน browser\neb terminate   # ลบ environment",
          "lang": "bash"
        },
        {
          "type": "heading",
          "text": "Deployment process และบทบาทของ eb deploy"
        },
        {
          "type": "paragraph",
          "text": "เวลาสั่ง deploy EB ทำหลายขั้นต่อกัน คำสั่ง `eb deploy` รวมให้ในครั้งเดียว:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Deployment process** 4 ขั้น: zip source bundle (พร้อม dependency) -> upload ไป **S3** -> สร้าง **application version** -> deploy ขึ้น environment ตาม deployment policy",
            "`eb deploy` ทำทั้ง 4 ขั้นนี้ในคำสั่งเดียว  |  บน instance EB แกะ zip, ติดตั้ง dependency (จาก `requirements.txt` หรือ `package.json`) แล้ว start application",
            "`eb init` สร้างโฟลเดอร์ **`.elasticbeanstalk/`** (ไฟล์ config.yml) เก็บค่า region/application/platform ที่ root ของโปรเจกต์",
            "`eb create` สร้าง environment (เลือก LB type, single instance ฯลฯ ได้ผ่าน option) และ `eb deploy` ใช้ deploy version ใหม่เข้า environment ที่มีอยู่แล้ว",
            "EB CLI เหมาะกับ **automation / CI/CD** (เช่นเรียกจาก CodeBuild/CodePipeline script)",
            "ต่างจาก AWS CLI ตรงที่ EB CLI เป็นคำสั่งระดับสูงที่ทำมาเพื่อ EB โดยเฉพาะ (คำสั่งเดียวทำหลายขั้น)"
          ]
        },
        {
          "type": "heading",
          "text": "Environment Health (สีบอกสถานะ)"
        },
        {
          "type": "paragraph",
          "text": "EB แสดงสุขภาพของ environment เป็นสี เพื่อให้เห็นทันทีว่าต้องไปตรวจหรือไม่:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Green**: ทำงานปกติ ผ่าน health check",
            "**Yellow**: บาง request fail",
            "**Red**: หลาย request fail / instance unhealthy",
            "**Grey**: กำลัง update หรือ unknown state"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "เปิด **Enhanced Health Reporting** เพื่อดูเมตริกละเอียด (เช่น HTTP status, latency, CPU) มากกว่า Basic health"
        }
      ]
    },
    {
      "id": "app-version-lifecycle",
      "no": "07",
      "title": "Application Version Lifecycle Policy",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ทุกครั้งที่ upload/deploy code ใหม่ EB จะสร้าง **application version** ใหม่ (source bundle เก็บใน **S3**)"
        },
        {
          "type": "paragraph",
          "text": "version สะสมเรื่อยๆ แต่มี quota (เพดานจำนวนที่ AWS กำหนด) จึงต้องมีวิธีล้างของเก่า:"
        },
        {
          "type": "bulletList",
          "items": [
            "quota default คือ **1,000 versions ต่อ Region** (นับรวมทุก application, ขอเพิ่มได้ผ่าน Service Quotas)",
            "ถ้าเต็ม จะสร้าง version ใหม่ไม่ได้",
            "จึงตั้ง **Lifecycle Policy** ให้ลบ version เก่าอัตโนมัติ"
          ]
        },
        {
          "type": "heading",
          "text": "รายละเอียดของ Lifecycle Policy"
        },
        {
          "type": "paragraph",
          "text": "Lifecycle Policy คือกติกาที่ EB ใช้ลบ version เก่าให้เอง รายละเอียดการตั้งและข้อยกเว้น:"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้งกฎได้ 2 แบบ: ตาม **จำนวน version รวม** (เกินแล้วลบตัวเก่า) หรือตาม **อายุ version**",
            "เลือกได้ว่าจะ **ลบ source bundle ใน S3 ด้วยหรือไม่** (default คือ **เก็บไว้ใน S3** เพื่อกันข้อมูลหาย)",
            "ต้องระบุ **service role** (IAM role ที่ให้ EB ทำงานแทนเรา) ที่มีสิทธิ์ลบ version (default `aws-elasticbeanstalk-service-role`)",
            "EB apply policy **ทุกครั้งที่สร้าง version ใหม่** และลบได้ครั้งละไม่เกิน 100 version",
            "**ไม่ลบ version ที่ environment กำลังใช้อยู่**",
            "ถ้าเต็ม quota ไปแล้ว policy จะไม่ทำงาน (เพราะสร้าง version ไม่ได้) ต้องลบเองก่อน",
            "ตั้งผ่าน console, `eb appversion` (EB CLI) หรือ API `UpdateApplicationResourceLifecycle`"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ \"deploy version ใหม่ไม่ได้เพราะเกิน limit application versions\" -> ตั้ง **Application Version Lifecycle Policy**"
        }
      ]
    },
    {
      "id": "ebextensions",
      "no": "08",
      "title": ".ebextensions (Config Files)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**.ebextensions** ใช้ customize environment ตอน deploy เช่น ติดตั้ง packages, ตั้ง environment variables, สร้าง AWS resources เพิ่ม"
        },
        {
          "type": "paragraph",
          "text": "ไฟล์เหล่านี้คือสคริปต์ตั้งค่าที่ใส่มาพร้อมโค้ด EB อ่านแล้วปรับ environment ให้ กติกาการวางไฟล์:"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องอยู่ใน directory ชื่อ **.ebextensions/** ที่ **root ของ source code**",
            "ไฟล์ต้องนามสกุล **.config** (เขียนเป็น **YAML หรือ JSON**)",
            "สามารถสร้าง resources เพิ่มผ่าน key **Resources** (ใช้ CloudFormation syntax)",
            "resources ที่สร้างผ่าน .ebextensions จะถูก **ลบเมื่อ terminate environment**"
          ]
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่างไฟล์ `.config` ที่ตั้งค่า environment variable, จำนวน instance, ติดตั้ง package และสร้าง SQS queue เพิ่ม:"
        },
        {
          "type": "code",
          "text": "# .ebextensions/01-options.config\noption_settings:\n  aws:elasticbeanstalk:application:environment:\n    DB_HOST: mydb.example.com\n    LOG_LEVEL: info\n  aws:autoscaling:asg:\n    MinSize: 2\n    MaxSize: 4\n\npackages:\n  yum:\n    git: []\n\nResources:\n  MyQueue:\n    Type: AWS::SQS::Queue",
          "lang": "yaml"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "สำหรับ platform **Amazon Linux 2 ขึ้นไป** ใช้ directory **.platform/** สำหรับ **platform hooks** (สคริปต์ที่รันก่อน/หลังขั้นตอน deploy: prebuild/predeploy/postdeploy) และ config ของ web server (เช่น nginx) เป็นแนวทางแนะนำเสริมจาก .ebextensions",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "heading",
          "text": "เปิด X-Ray ผ่าน EB"
        },
        {
          "type": "paragraph",
          "text": "**X-Ray** = บริการ trace ว่า request วิ่งผ่านส่วนไหนของระบบบ้างและช้าตรงไหน EB เปิด X-Ray daemon (โปรแกรมที่ส่งข้อมูล trace ไป X-Ray) ให้ได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**X-Ray daemon**: เปิดได้ผ่าน console/option setting `aws:elasticbeanstalk:xray` -> `XRayEnabled: true`",
            "หรือใส่ไฟล์ **`.ebextensions/xray-daemon.config`** ในโค้ด",
            "**เงื่อนไข:** instance profile ต้องมีสิทธิ์เขียน X-Ray และโค้ดต้องใช้ X-Ray SDK",
            "Multicontainer Docker รุ่นเก่าไม่มี daemon ให้"
          ]
        }
      ]
    },
    {
      "id": "eb-cloudformation",
      "no": "09",
      "title": "Beanstalk & CloudFormation",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เบื้องหลัง **ทุก environment ของ EB ถูกสร้างและจัดการด้วย CloudFormation stack** (ชื่อรูปแบบ `awseb-e-xxxxxxxxxx-stack`)"
        },
        {
          "type": "paragraph",
          "text": "**Stack** = ชุด resource ที่ CloudFormation สร้างและจัดการเป็นก้อนเดียว ตัวอย่างสิ่งที่อยู่ใน stack ของ EB:"
        },
        {
          "type": "bulletList",
          "items": [
            "stack นี้รวม Auto Scaling group, load balancer, security group, CloudWatch alarms ฯลฯ",
            "ดูได้ในหน้า CloudFormation console"
          ]
        },
        {
          "type": "heading",
          "text": "เพิ่ม resource เอง และข้อควรระวัง"
        },
        {
          "type": "paragraph",
          "text": "เพราะ EB ใช้ CloudFormation เราจึงเพิ่ม resource ผ่าน `.ebextensions` ได้ แต่ต้องรู้ว่า resource นั้นมีชีวิตผูกกับ environment (`Ref` / `Fn::GetAtt` = ฟังก์ชันของ CloudFormation สำหรับอ้างถึงค่าของ resource อื่น):"
        },
        {
          "type": "bulletList",
          "items": [
            "ใส่ key **`Resources:`** ใน `.ebextensions/*.config` เพื่อ **เพิ่มหรือแก้ resource** (เช่น SQS queue, SNS topic, CloudWatch alarm) ด้วย CloudFormation syntax — EB จะ merge เข้า stack ของ environment",
            "อ้างอิง resource ของ EB เองได้ เช่น `AWSEBAutoScalingGroup`, `AWSEBLoadBalancer` และใช้ `Ref` / `Fn::GetAtt` ส่งค่าเข้า **environment variables** ผ่าน `option_settings`",
            "**อย่าแก้ stack ที่ EB สร้างโดยตรง** ใน CloudFormation (เสี่ยง drift และถูก EB เขียนทับ) ให้ปรับผ่าน EB / ebextensions แทน",
            "resource ที่สร้างผ่าน ebextensions **ถูกลบเมื่อ terminate environment** — อย่าใส่ resource ที่ต้องเก็บถาวร (เช่น production DB, S3 ข้อมูลสำคัญ) ให้แยกไปไว้ใน CloudFormation stack ของตัวเอง",
            "ข้อจำกัดของ CloudFormation (เช่น สูงสุด 500 resources ต่อ template) มีผลกับ stack ของ EB ด้วย"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"เพิ่ม SQS/DynamoDB/alarm ให้ environment ของ EB ด้วย code\" -> **.ebextensions + Resources key**  |  \"EB ใช้อะไรสร้าง infrastructure เบื้องหลัง\" -> **CloudFormation**"
        }
      ]
    },
    {
      "id": "eb-environment-secrets",
      "no": "10",
      "title": "Environment Secrets (Secrets Manager / Parameter Store)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ไม่ควรใส่ password หรือ API key ตรง ๆ ใน source code หรือ plain text ของ environment variable EB ดึงค่าจาก **Secrets Manager** หรือ **SSM Parameter Store** มาเป็น environment variable ให้ได้ โดยเรากำหนดแค่ **ARN** ของ secret"
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "# .ebextensions/secrets.config\noption_settings:\n  aws:elasticbeanstalk:application:environmentsecrets:\n    DB_PASSWORD: arn:aws:secretsmanager:us-east-1:111122223333:secret:prod/db-AbCd12\n    API_KEY: arn:aws:ssm:us-east-1:111122223333:parameter/prod/api-key"
        },
        {
          "type": "paragraph",
          "text": "วิธีทำงานและข้อควรระวัง (**instance profile** = IAM role ที่ผูกกับ EC2, **rotate** = เปลี่ยนรหัสผ่านเป็นระยะ):"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ namespace **`aws:elasticbeanstalk:application:environmentsecrets`** (ตั้งผ่าน console, `.ebextensions`, CLI หรือ SDK ก็ได้)",
            "EB ดึงค่าตอน **instance bootstrap** (ตอน instance เริ่มทำงาน)",
            "**instance profile** ของ EC2 ต้องมีสิทธิ์อ่าน secret/parameter (และ decrypt KMS ถ้าใช้ SecureString)",
            "ค่าไม่ถูก refresh เองเมื่อ secret **หมุน (rotate)** หรือถูกแก้ ต้องสั่ง `UpdateEnvironment` หรือ `RestartAppServer` เพื่อให้ดึงใหม่",
            "ระวัง: instance ใหม่จาก scale out จะได้ค่าใหม่ทันที ส่วน instance เก่ายังถือค่าเก่าจนกว่าจะ refresh — app ต้องรับได้ทั้ง 2 ค่าชั่วคราว (เช่นตอนหมุน DB password)",
            "รองรับเฉพาะ platform version ที่ออกตั้งแต่ **26 มี.ค. 2025** เป็นต้นไป  |  `.ebextensions` container commands และ platform hooks อ่านตัวแปรเหล่านี้ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"EB app ต้องใช้ DB password โดยไม่ hardcode\" -> **environmentsecrets** + สิทธิ์ที่ **instance profile**  |  \"หมุน password แล้ว app ยังใช้ค่าเก่า\" -> **restart app server / update environment**"
        }
      ]
    },
    {
      "id": "cloning-migrations",
      "no": "11",
      "title": "Cloning & Migrations (RDS Decoupling, เปลี่ยน Load Balancer)",
      "blocks": [
        {
          "type": "heading",
          "text": "Environment Cloning"
        },
        {
          "type": "paragraph",
          "text": "**Clone** คือทางลัดสร้าง environment ใหม่ที่หน้าตาเหมือนเดิม แต่ต้องรู้ว่า clone อะไรและไม่ clone อะไร:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Clone** สร้าง environment ใหม่จากของเดิม โดย copy **configuration/resources** เหมือนกัน (instance type, version, env vars, security groups)",
            "เหมาะสร้าง **staging/test** ที่เหมือน production",
            "สำคัญ: **RDS data ไม่ถูก clone** (clone เฉพาะ config)"
          ]
        },
        {
          "type": "heading",
          "text": "RDS Coupling vs Decoupling"
        },
        {
          "type": "paragraph",
          "text": "**Coupled** = RDS ถูกสร้างภายใน EB environment จึงผูกชะตากัน **Decoupled** = RDS สร้างแยกต่างหาก ไม่ขึ้นกับ environment:"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "RDS ภายใน EB (coupled)",
            "RDS แยกต่างหาก (decoupled)"
          ],
          "rows": [
            [
              "Lifecycle",
              "ผูกกับ environment — **ลบ env = ลบ DB**",
              "อิสระจาก environment"
            ],
            [
              "เหมาะกับ",
              "dev / test",
              "**production**"
            ],
            [
              "เชื่อมต่อ",
              "auto env vars (RDS_*)",
              "env properties / connection string"
            ],
            [
              "ความเสี่ยง",
              "ข้อมูลหายตอน terminate",
              "ปลอดภัย คงข้อมูล"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "การสร้าง **RDS ภายใน EB environment** ทำให้ DB lifecycle ผูกกับ environment — **terminate environment แล้ว RDS หายไปด้วย (data loss)**. Production ควร **สร้าง RDS แยก** แล้วเชื่อมผ่าน environment variables เพื่อ decouple",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "heading",
          "text": "Migration: Decouple RDS ออกจาก environment"
        },
        {
          "type": "paragraph",
          "text": "ถ้า RDS ถูกสร้างในแบบ coupled มาแล้ว และต้องการแยกออก มีทางทำ 2 แบบ แบบใหม่คือกดปุ่มใน console ส่วนแบบคลาสสิกคือสร้าง environment ใหม่แล้วสลับ:"
        },
        {
          "type": "bulletList",
          "items": [
            "ปัจจุบัน console มีปุ่ม **Decouple database** (Configuration -> Database) ทำได้โดย **environment ไม่กระทบ**; ผ่าน config ใช้ `aws:rds:dbinstance` -> `HasCoupledDatabase: false`",
            "**Database deletion policy** มี 3 แบบ: **Create snapshot**, **Retain**, **Delete** — ใช้ตัดสินว่า DB เกิดอะไรขึ้นตอน decouple หรือ terminate environment (Retain = DB ยังอยู่ เหมาะ production)",
            "**ต้อง apply deletion policy ให้เสร็จก่อน แล้วค่อย decouple ในอีกรอบแยกกัน**",
            "ถ้าทำพร้อมกัน EB จะใช้ policy เดิมที่ active อยู่ ถ้าเดิมเป็น Delete หรือ Snapshot DB อาจหาย"
          ]
        },
        {
          "type": "paragraph",
          "text": "**วิธีคลาสสิก (ทีละขั้น)** ที่ข้อสอบเก่าชอบถาม (**snapshot** = ภาพถ่ายข้อมูลสำรอง, **security group** = firewall ของ instance):"
        },
        {
          "type": "bulletList",
          "items": [
            "ขั้น 1: สร้าง **RDS snapshot** และเปิด **deletion protection**",
            "ขั้น 2: สร้าง environment ใหม่ที่ต่อ RDS เดิมจากภายนอก (เพิ่ม security group ให้ EC2 ของ EB เข้า RDS ได้)",
            "ขั้น 3: swap CNAME แบบ Blue/Green",
            "ขั้น 4: terminate environment เก่า",
            "DB ที่ decouple แล้วใช้ได้กับ **หลาย environment** และทำ **blue/green deployment** ได้ ซึ่งแบบ coupled ทำไม่ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Migration: เปลี่ยน Load Balancer type"
        },
        {
          "type": "paragraph",
          "text": "บางค่าของ environment แก้ภายหลังไม่ได้ ต้องสร้างใหม่แล้วย้าย ตัวอย่างที่ข้อสอบชอบถาม:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ชนิด Load Balancer (Classic/ALB/NLB) เปลี่ยนไม่ได้** หลังสร้าง environment -> ต้องสร้าง environment ใหม่ด้วย LB ที่ต้องการ แล้ว **swap CNAME** (ใช้ clone ไม่ได้เพราะ clone ได้ LB type เดิม)",
            "ย้าย environment ข้าม region/account ไม่ได้ตรง ๆ — สร้างใหม่จาก application version/saved configuration ใน region ปลายทาง"
          ]
        }
      ]
    },
    {
      "id": "eb-https-architectures",
      "no": "12",
      "title": "HTTPS, Environment Architectures & Packaging",
      "blocks": [
        {
          "type": "heading",
          "text": "รูปแบบ environment"
        },
        {
          "type": "paragraph",
          "text": "เลือกโครงสร้างตามงาน (**Elastic IP** = IP คงที่ที่ผูกกับเครื่อง):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Single instance** (dev): instance เดียว มี **Elastic IP**  |  **High availability with LB** (prod): ASG + Load Balancer  |  **ASG only** (worker/non-web)",
            "**Rolling / Rolling with additional batch**: ตั้ง **`BatchSize`** และ **`BatchSizeType`** (Percentage หรือ Fixed) ได้"
          ]
        },
        {
          "type": "heading",
          "text": "HTTPS"
        },
        {
          "type": "paragraph",
          "text": "การเปิด HTTPS ต่างกันตามรูปแบบ environment (**ACM** = บริการออก/จัดการ SSL certificate, **listener** = ตัวรอรับ traffic ที่ port หนึ่งๆ ของ load balancer):"
        },
        {
          "type": "bulletList",
          "items": [
            "**บน Load Balancer**: ใส่ certificate จาก **ACM** (แนะนำ) ที่ listener port **443** ผ่าน console หรือไฟล์ **`.ebextensions/securelistener-*.config`**",
            "**Single instance**: ต้องเปิดพอร์ต **443** ใน security group และตั้ง proxy ที่ instance เอง",
            "ถ้าตั้ง **redirect HTTP -> HTTPS** health check ต้อง **ตอบ 200** (ห้ามตอบ redirect)"
          ]
        },
        {
          "type": "heading",
          "text": "การ package"
        },
        {
          "type": "paragraph",
          "text": "**Package** = การรวมโค้ดเป็นไฟล์เดียวที่จะส่งให้ EB ทางเลือกต่างกันที่ความเร็ว deploy (**AMI** = image ต้นแบบของเครื่อง EC2):"
        },
        {
          "type": "bulletList",
          "items": [
            "ส่งเป็น **zip** ที่มีไฟล์บอก dependency (เช่น `requirements.txt`, `package.json`) แล้วแต่ละ instance จะโหลด dependency เอง ซึ่งช้า",
            "ถ้าอยากให้ deploy เร็วขึ้น ให้ **bundle dependency มาในแพ็กเกจ** เลย",
            "**Custom platform** (`platform.yaml` + Packer) สร้างแพลตฟอร์มใหม่ทั้งชุด ส่ง **custom image (AMI)** ใช้ปรับ platform ที่มีอยู่"
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทต้องการ deploy แอป Java บน AWS โดยไม่ต้องจัดการ infrastructure เอง แต่ยังต้องการ full control ของ EC2, ASG, ELB ที่อยู่เบื้องหลัง บริการใดเหมาะที่สุด?",
      "options": [
        "AWS Lambda",
        "AWS Elastic Beanstalk",
        "Amazon ECS Fargate",
        "AWS App Runner"
      ],
      "answerIndex": 1,
      "explanation": "Elastic Beanstalk เป็น PaaS (Developer-centric) ที่ deploy แอปให้อัตโนมัติ (provision EC2, ASG, ELB, RDS) แต่ผู้ใช้ยังเข้าถึงและ control resources เบื้องหลังได้เต็มที่ และตัว EB เองฟรี (จ่ายเฉพาะ resources ที่ใช้). Lambda เป็น serverless ไม่มี EC2 ให้ control. Fargate เป็น container แต่ไม่ใช่รูปแบบ deploy แอปแบบ EB. App Runner ซ่อน infrastructure ทั้งหมด ไม่ให้ control EC2."
    },
    {
      "q": "แอปต้องการประมวลผลงานจาก SQS queue แบบ background ที่ใช้เวลานานนอกเหนือจาก HTTP request ควรใช้ EB environment แบบใด?",
      "options": [
        "Web Server Environment",
        "Single Instance Environment",
        "Worker Environment",
        "Load Balanced Environment"
      ],
      "answerIndex": 2,
      "explanation": "Worker Environment ออกแบบมาเพื่อ process งานแบบ background/asynchronous โดย pull message จาก SQS queue มาประมวลผล (มี daemon คอยอ่าน queue ส่งไปยัง local app ผ่าน HTTP POST). Web Server Environment สำหรับรับ HTTP request จากผู้ใช้โดยตรง. อีก 2 ตัวเลือกเป็น architecture model ไม่ใช่ environment tier."
    },
    {
      "q": "deployment policy ใดของ EB ที่ deploy เร็วที่สุดแต่มี downtime และเหมาะกับ dev environment?",
      "options": [
        "Rolling",
        "Immutable",
        "All at once",
        "Rolling with additional batch"
      ],
      "answerIndex": 2,
      "explanation": "All at once deploy version ใหม่ลงทุก instance พร้อมกัน เร็วที่สุดและไม่มีค่าใช้จ่ายเพิ่ม แต่มี downtime (instance ทั้งหมดหยุดให้บริการพร้อมกันชั่วขณะ) เหมาะกับ dev. Rolling และ Rolling with additional batch ไม่มี downtime แต่ช้ากว่า. Immutable ไม่มี downtime แต่ใช้เวลานานและ cost สูงสุดเพราะสร้าง instance ใหม่ทั้งชุด."
    },
    {
      "q": "deployment policy ใดสร้าง instance ใหม่ทั้งหมดบน temporary ASG, deploy version ใหม่, แล้วค่อย swap ทำให้ rollback ทำได้เร็วและปลอดภัยที่สุด?",
      "options": [
        "Rolling",
        "All at once",
        "Rolling with additional batch",
        "Immutable"
      ],
      "answerIndex": 3,
      "explanation": "Immutable deployment สร้าง instances ใหม่ทั้งหมดใน temporary ASG ด้วย version ใหม่ ถ้าผ่าน health check จึง move เข้า ASG เดิมและลบ instance เก่า ข้อดีคือ rollback เร็วมาก (แค่ terminate instance ใหม่) zero downtime และ no reduced capacity แต่ใช้เวลานานสุดและ cost สูง (ต้องมี instance สองชุดพร้อมกัน). Rolling เป็น in-place update ทำให้ rollback ยากกว่า."
    },
    {
      "q": "ระหว่าง Rolling deployment แอปจะอยู่ในสถานะใด?",
      "options": [
        "มี downtime เต็มรูปแบบ",
        "รัน 2 versions พร้อมกันชั่วขณะและ capacity ลดลง",
        "สร้าง environment ใหม่ทั้งหมดแยกกัน",
        "แบ่ง traffic ตาม percentage"
      ],
      "answerIndex": 1,
      "explanation": "Rolling deploy ทีละ batch ของ instance ดังนั้นในช่วง deploy จะมีทั้ง version เก่าและใหม่รันพร้อมกัน และ capacity ลดลงชั่วคราว (เพราะ batch ที่กำลัง update ไม่รับ traffic) แต่ no downtime. ถ้าต้องการไม่ลด capacity ต้องใช้ Rolling with additional batch."
    },
    {
      "q": "ต้องการ deploy แบบ no downtime และรักษา full capacity ตลอด (ไม่ลด capacity) โดยใช้ในหลาย production แต่ไม่อยากเสีย cost เท่า Immutable ควรใช้ policy ใด?",
      "options": [
        "All at once",
        "Rolling",
        "Traffic Splitting",
        "Rolling with additional batch"
      ],
      "answerIndex": 3,
      "explanation": "Rolling with additional batch สร้าง batch เพิ่มขึ้นมาก่อน (เพิ่ม capacity ชั่วคราว) เพื่อรักษา full capacity ตลอดการ deploy จึงไม่มี reduced capacity และ no downtime เหมาะกับ production. มี cost น้อยกว่า Immutable (เพิ่มแค่ 1 batch ไม่ใช่ทั้งชุด) แต่ในระหว่างทางจะมี 2 versions รันพร้อมกัน. Rolling ธรรมดามี reduced capacity."
    },
    {
      "q": "feature ใดของ EB ใช้ deploy version ใหม่ไปยัง instance ใหม่บางส่วนแล้วส่ง traffic เพียงเปอร์เซ็นต์เล็กน้อยไปทดสอบ (canary) ก่อน shift เต็ม?",
      "options": [
        "Immutable",
        "Blue/Green",
        "Rolling",
        "Traffic Splitting"
      ],
      "answerIndex": 3,
      "explanation": "Traffic Splitting deploy เป็น canary โดยสร้าง temporary ASG ของ version ใหม่ และ ALB ส่ง traffic เพียง % เล็กน้อย (เช่น 10%) ไป version ใหม่เพื่อ monitor health/metrics ถ้าผ่านจึง shift 100% rollback เร็วมาก เหมาะกับการทดสอบ version ใหม่กับ real traffic จำนวนน้อย. Immutable/Rolling ไม่ได้แบ่ง traffic แบบ weighted."
    },
    {
      "q": "Blue/Green deployment บน Elastic Beanstalk ทำได้อย่างไร (ไม่ใช่ built-in policy)?",
      "options": [
        "เลือก Blue/Green จาก deployment policy dropdown",
        "ใช้ .ebextensions สั่ง blue/green",
        "เปิดใช้ Immutable deployment",
        "สร้าง environment ใหม่ (green) deploy version ใหม่ แล้วใช้ Swap URLs (CNAME swap)"
      ],
      "answerIndex": 3,
      "explanation": "Blue/Green บน EB ไม่ใช่ deployment policy แบบในตัว แต่ทำโดยสร้าง environment ใหม่ (green) deploy/test version ใหม่ จากนั้น Swap URLs (swap CNAME ของ 2 environments) เพื่อ shift traffic ทั้งหมดทันที zero downtime และ rollback ได้โดย swap กลับ มักใช้ Route 53 weighted policy ได้ด้วย. Blue/Green ไม่อยู่ใน dropdown ของ deployment policy."
    },
    {
      "q": "ต้องการติดตั้ง package เพิ่มเติมและตั้ง environment variables ตอน deploy บน EB โดยใช้ไฟล์ config ต้องวางไฟล์ไว้ที่ใดและนามสกุลอะไร?",
      "options": [
        "root ของ project, นามสกุล .config",
        "โฟลเดอร์ .ebextensions/ ที่ root, นามสกุล .config (YAML หรือ JSON)",
        "โฟลเดอร์ .elasticbeanstalk/, นามสกุล .yml",
        "โฟลเดอร์ .platform/, นามสกุล .json"
      ],
      "answerIndex": 1,
      "explanation": ".ebextensions ต้องเป็น directory ชื่อ .ebextensions ที่ root ของ source code และไฟล์ภายในต้องมีนามสกุล .config (เขียนเป็น YAML หรือ JSON) ใช้สำหรับ customize environment เช่น install packages, set env vars, สร้าง resources ผ่าน Resources key (CloudFormation). .elasticbeanstalk เก็บ config ของ EB CLI ไม่ใช่ .ebextensions."
    },
    {
      "q": "กับดักข้อสอบ: เมื่อสร้าง RDS database ภายใน Elastic Beanstalk environment โดยตรง จะเกิดอะไรขึ้นเมื่อ terminate environment นั้น?",
      "options": [
        "RDS ยังอยู่เพราะแยก lifecycle",
        "RDS ถูก snapshot อัตโนมัติแล้วลบ environment เท่านั้น",
        "RDS เปลี่ยนเป็น standalone อัตโนมัติ",
        "RDS ถูกลบไปด้วยเพราะ lifecycle ผูกกับ environment"
      ],
      "answerIndex": 3,
      "explanation": "ถ้าสร้าง RDS ภายใน EB environment โดยตรง lifecycle ของ RDS จะผูก (coupled) กับ environment เมื่อ delete/terminate environment ตัว RDS จะถูกลบไปด้วย (ข้อมูลหาย) เหมาะเฉพาะ dev/test. สำหรับ production แนะนำให้สร้าง RDS แยกต่างหาก (decoupled) แล้วเชื่อมผ่าน connection string / env vars เพื่อให้ database คงอยู่แม้ลบ environment."
    },
    {
      "q": "แนวทางที่ AWS แนะนำสำหรับ production เพื่อ decouple RDS ออกจาก EB environment คืออะไร?",
      "options": [
        "สร้าง RDS ใน EB console แล้วเปิด deletion protection",
        "ใช้ environment cloning ทุกครั้ง",
        "เปลี่ยน deployment policy เป็น Immutable",
        "สร้าง RDS แยกต่างหาก แล้วส่ง connection info ผ่าน environment properties/variables"
      ],
      "answerIndex": 3,
      "explanation": "แนวทาง production คือสร้าง RDS database แยกต่างหาก (นอก EB) แล้วให้ EB app เชื่อมต่อผ่าน environment variables/properties (เช่น RDS_HOSTNAME, RDS_PASSWORD) วิธีนี้ database lifecycle เป็นอิสระจาก environment สามารถลบ/สร้าง EB environment ใหม่ได้โดยไม่กระทบ data. deletion protection ช่วยได้บ้างแต่ยังไม่ decouple lifecycle อย่างแท้จริง."
    },
    {
      "q": "ทีมต้องการสร้าง environment ใหม่ที่มี config และ resources เหมือน production เป๊ะ ๆ เพื่อทำ test ควรใช้ feature ใดของ EB?",
      "options": [
        "Environment cloning",
        "Swap URLs",
        "Immutable deployment",
        "Saved Configurations เท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "Environment cloning สร้าง environment ใหม่จาก environment เดิมโดย copy การตั้งค่า resources/config เหมือนกัน (เช่น instance type, version, env variables) เหมาะกับการสร้าง test/staging ที่เหมือน production ข้อควรระวัง: RDS data จะไม่ถูก clone (clone แค่ configuration). Swap URLs ใช้สลับ traffic ระหว่าง 2 environments ไม่ใช่การ copy."
    },
    {
      "q": "EB supported platform ใดให้คุณรัน custom application โดย package เป็น container ภาพเดียว และ EB จัดการ EC2/scaling ให้?",
      "options": [
        "Single Docker container platform (รวมถึง deploy ผ่าน Dockerfile หรือ Dockerrun.aws.json)",
        "Multi-container Docker เท่านั้น",
        "Lambda platform",
        "Static website platform"
      ],
      "answerIndex": 0,
      "explanation": "EB รองรับ Docker platform ทั้งแบบ single container (deploy ผ่าน Dockerfile หรือ Dockerrun.aws.json v1) โดยรันบน EC2 ที่ EB จัดการให้ ส่วน multi-container เดิมใช้ Dockerrun.aws.json v2 (รันบน ECS) ปัจจุบัน AWS แนะนำ ECS-managed Docker. EB ไม่มี Lambda/static website platform แบบนั้น (Lambda เป็นบริการแยก)."
    },
    {
      "q": "คำสั่ง EB CLI ใดใช้ deploy application version ปัจจุบันขึ้น environment ที่ active อยู่?",
      "options": [
        "eb init",
        "eb deploy",
        "eb create",
        "eb config"
      ],
      "answerIndex": 1,
      "explanation": "eb deploy ใช้ deploy code version ปัจจุบันขึ้น environment ที่กำลังใช้งานอยู่. eb init ใช้ตั้งค่า EB CLI / repository ครั้งแรก. eb create ใช้สร้าง environment ใหม่. eb config ใช้ดู/แก้ configuration ของ environment."
    },
    {
      "q": "Application Version ใน Elastic Beanstalk หมายถึงอะไร?",
      "options": [
        "instance type ที่เลือก",
        "iteration ของ deployable code ที่ชี้ไปยัง S3 object (source bundle)",
        "environment ที่กำลังรัน",
        "platform version เช่น Java 17"
      ],
      "answerIndex": 1,
      "explanation": "Application Version คือ iteration เฉพาะของ deployable code ของแอป โดย EB เก็บ source bundle (ZIP/WAR) ไว้ใน S3 และ application version ชี้ไปยัง S3 object นั้น เราสามารถ deploy application version ใดก็ได้ไปยัง environment และ promote/rollback ระหว่าง versions ได้. Application เป็น logical collection ของ versions และ environments."
    },
    {
      "q": "ในระหว่าง Immutable deployment ถ้า health check ของ instance ใหม่ fail จะเกิดอะไรขึ้น?",
      "options": [
        "instance เก่าถูกลบไปแล้วทำให้ downtime",
        "traffic ถูก split 50/50 ต่อไป",
        "environment ถูก terminate ทั้งหมด",
        "EB rollback โดย terminate temporary ASG/instances ใหม่ทิ้ง instance เก่าทำงานต่อปกติ"
      ],
      "answerIndex": 3,
      "explanation": "Immutable rollback ทำได้รวดเร็วและปลอดภัย: ถ้า instance ใหม่ใน temporary ASG fail health check EB จะ terminate temporary ASG/instances ใหม่ทิ้ง โดย instance เก่ายังให้บริการต่อปกติ (ไม่เคยถูกแตะ) จึง zero impact ต่อ production. นี่คือเหตุผลที่ Immutable เป็น safest policy."
    },
    {
      "q": "ต้องการให้ traffic 10% ไป version ใหม่และ monitor ก่อน หาก metric ดีจึง shift 100% โดยอัตโนมัติ ภายใน environment เดียว ควรใช้อะไร?",
      "options": [
        "Blue/Green กับ Swap URLs",
        "Traffic Splitting deployment policy",
        "All at once",
        "Rolling"
      ],
      "answerIndex": 1,
      "explanation": "Traffic Splitting เป็น deployment policy ที่ทำ canary ภายใน environment เดียว โดยส่ง % traffic ไป version ใหม่ผ่าน ALB หาก health ผ่านตามเกณฑ์ EB จะ shift 100% อัตโนมัติ ถ้าไม่ผ่านจะ rollback. Blue/Green ต้องมี 2 environments และ swap ทั้งหมดทันที (ไม่ใช่ weighted % แบบ built-in)."
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับค่าใช้จ่ายของ Elastic Beanstalk?",
      "options": [
        "คิดค่าบริการ EB รายชั่วโมงต่อ environment",
        "คิดตามจำนวน application versions",
        "EB ฟรี จ่ายเฉพาะ underlying resources ที่ใช้ (EC2, RDS, ELB)",
        "คิดตามจำนวน deployment ต่อเดือน"
      ],
      "answerIndex": 2,
      "explanation": "Elastic Beanstalk เองไม่มีค่าบริการ (free) ผู้ใช้จ่ายเฉพาะ AWS resources ที่ EB provision ขึ้นมา เช่น EC2 instances, ELB, RDS, S3 (เก็บ source bundle) เป็นต้น."
    },
    {
      "q": "กับดักข้อสอบ: ต้องการ deploy ไฟล์/script ลงในระดับ OS หรือ web server ของ EB platform เวอร์ชันใหม่ (Amazon Linux 2+) แนะนำให้ใช้อะไรแทน .ebextensions packages บางส่วน?",
      "options": [
        "โฟลเดอร์ .platform/ hooks",
        "แก้ Dockerrun.aws.json",
        "ใช้ eb config เท่านั้น",
        "ใช้ user data ของ EC2 โดยตรง"
      ],
      "answerIndex": 0,
      "explanation": "บน platform Amazon Linux 2 ขึ้นไป EB รองรับ .platform directory สำหรับ platform hooks (เช่น prebuild, predeploy, postdeploy scripts) และ config สำหรับ web server (เช่น nginx) ซึ่งเป็นแนวทางที่แนะนำสำหรับ customize ระดับ OS/web server เสริมจาก .ebextensions. การแก้ user data ตรง ๆ ไม่ใช่ best practice และอาจถูก override."
    },
    {
      "q": "ต้องการ lifecycle policy ให้ EB ลบ application versions เก่าอัตโนมัติเมื่อเกินจำนวนที่กำหนด เพื่ออะไร?",
      "options": [
        "ลด downtime",
        "หลีกเลี่ยงการชน application version limit (default 1000 versions ต่อ region)",
        "เพิ่มความเร็ว deploy",
        "เปิด Blue/Green"
      ],
      "answerIndex": 1,
      "explanation": "EB มี limit จำนวน application versions (โดย default 1000 ต่อ region/account) Application Version Lifecycle Policy ช่วยลบ version เก่าอัตโนมัติ (ตามจำนวนหรืออายุ) เพื่อไม่ให้ชน limit และประหยัด S3 storage โดยเลือกได้ว่าจะลบ source bundle ใน S3 ด้วยหรือไม่."
    },
    {
      "q": "environment health ใน EB แสดงเป็นสีใดเมื่อ environment ทำงานปกติและผ่าน health check?",
      "options": [
        "Red",
        "Yellow",
        "Grey",
        "Green"
      ],
      "answerIndex": 3,
      "explanation": "EB ใช้ระบบสีบอก health: Green = ทำงานปกติผ่าน health check, Yellow = บาง request fail, Red = หลาย request fail/instance unhealthy, Grey = environment กำลัง update หรือ unknown state. (enhanced health reporting ให้รายละเอียดเพิ่มเติม)"
    },
    {
      "q": "Elastic Beanstalk environment ใช้ Classic Load Balancer อยู่ ต้องการเปลี่ยนเป็น Application Load Balancer ต้องทำอย่างไร?",
      "options": [
        "เปลี่ยนใน configuration ได้ทันที",
        "สร้าง environment ใหม่ (ไม่ใช่ clone) ด้วย ALB แล้วสลับ CNAME",
        "รัน eb upgrade",
        "ใช้ .ebextensions แก้"
      ],
      "answerIndex": 1,
      "explanation": "**ชนิด load balancer เปลี่ยนไม่ได้หลังสร้าง environment** ต้องสร้างใหม่แล้วใช้ CNAME swap เพื่อย้าย traffic"
    },
    {
      "q": "Elastic Beanstalk environment หลัง Load Balancer ตั้ง redirect HTTP เป็น HTTPS แล้ว health check ล้มเหลวตลอด สาเหตุที่น่าจะเป็นคืออะไร?",
      "options": [
        "health check path ตอบ redirect (3xx) ไม่ใช่ 200",
        "certificate ไม่ได้มาจาก ACM",
        "ใช้ ASG มากกว่าหนึ่งตัว",
        "เปิด single instance"
      ],
      "answerIndex": 0,
      "explanation": "health check ของ ALB ต้องได้ **200 OK** ถ้า path ตอบ redirect จะถือว่าไม่ healthy"
    },
    {
      "q": "Elastic Beanstalk ใช้บริการใดสร้างและจัดการ resource ของ environment (Auto Scaling group, load balancer ฯลฯ) อยู่เบื้องหลัง",
      "options": [
        "AWS CloudFormation",
        "AWS CodeDeploy",
        "AWS Systems Manager",
        "AWS OpsWorks"
      ],
      "answerIndex": 0,
      "explanation": "ทุก environment ของ EB ถูกสร้างเป็น CloudFormation stack (awseb-e-...-stack) และเราเพิ่ม resource เองได้ผ่าน key Resources ใน .ebextensions"
    },
    {
      "q": "ทีมต้องการ decouple RDS ที่ถูกสร้างพร้อม EB environment โดยให้ DB ยังอยู่หลัง decouple ควรทำอย่างไร",
      "options": [
        "ตั้ง Database deletion policy เป็น Retain และ apply ให้เสร็จก่อน แล้ว decouple เป็นอีกขั้นตอนหนึ่ง",
        "กด decouple พร้อมเปลี่ยน deletion policy เป็น Retain ในการ apply ครั้งเดียว",
        "ลบ environment แล้ว restore DB จาก backup อัตโนมัติ",
        "ใช้ eb clone เพื่อแยก DB ออกมา"
      ],
      "answerIndex": 0,
      "explanation": "EB ใช้ deletion policy ที่ active อยู่ ณ ตอน decouple ถ้า apply policy ใหม่พร้อมกันจะถูกเมินและ DB อาจถูกลบหรือ snapshot ตาม policy เดิม จึงต้องแยก 2 ขั้นตอน"
    }
  ],
  "midQuestions": [
    {
      "q": "บริษัทต้องการ deploy เว็บแอป Java ที่ upload เป็นไฟล์ WAR โดยไม่อยากจัดการเอง ทั้ง EC2, Auto Scaling และ Load Balancer แต่ยังต้องการ **เข้าไปปรับ instance type และ configuration ของ resource เบื้องหลังได้เต็มที่** ควรเลือกบริการใด?",
      "options": [
        "AWS Lambda ที่ deploy โค้ดเป็น function โดยไม่มี server ให้ปรับ",
        "AWS Elastic Beanstalk ที่ provision EC2, ASG และ ELB ให้อัตโนมัติ",
        "AWS App Runner ที่ build และรัน container จาก source โดยซ่อน infrastructure",
        "AWS CloudFormation ที่เขียน template ของ EC2, ASG และ ELB ขึ้นมาเองทั้งหมด"
      ],
      "answerIndex": 1,
      "explanation": "**Elastic Beanstalk** เป็น PaaS แบบ developer-centric: upload code แล้ว EB จัดการ EC2/ASG/ELB ให้ แต่ยังเข้าไปควบคุม resource เบื้องหลังได้เต็มที่ · Lambda และ App Runner ซ่อน infrastructure จึงปรับ instance ไม่ได้ · CloudFormation ต้องเขียน template เองทั้งหมด ซึ่งไม่ใช่การ upload code แล้วให้บริการจัดการให้"
    },
    {
      "q": "ทีม finance ถามว่าถ้าใช้ Elastic Beanstalk รันแอป production บน EC2 + ALB + RDS จะมีค่าบริการของ Elastic Beanstalk เองเพิ่มจากค่า resource เหล่านั้นหรือไม่ ข้อใดตอบถูกต้อง?",
      "options": [
        "มี คิดเป็นค่า platform fee รายเดือนต่อ environment ตามขนาด instance",
        "มี คิดค่าธรรมเนียมต่อ application version ที่เก็บไว้ใน S3 เกินโควต้า",
        "ไม่มี จ่ายเฉพาะ underlying resources เช่น EC2, ELB, RDS และ S3",
        "ไม่มี แต่ต้องจ่ายค่า CloudFormation stack ที่ EB สร้างต่อ environment"
      ],
      "answerIndex": 2,
      "explanation": "Elastic Beanstalk **ไม่มีค่าบริการของตัวมันเอง** จ่ายเฉพาะ underlying resources (EC2, ELB, RDS, S3) · ไม่มี platform fee ต่อ environment · version ที่เก็บใน S3 คิดตามค่า storage ของ S3 ไม่ใช่ค่าบริการของ EB · CloudFormation ที่ EB ใช้เบื้องหลังก็ไม่คิดค่าบริการ stack ในกรณีนี้ (จ่ายเฉพาะ resource ที่สร้าง)"
    },
    {
      "q": "แอปเว็บต้องส่งวิดีโอที่ผู้ใช้ upload ไปแปลงไฟล์ ซึ่งใช้เวลานานหลายนาทีต่อไฟล์ ทีมใช้ Elastic Beanstalk อยู่แล้วและต้องการให้ web tier **ส่งงานต่อโดยไม่รอผล** และมีส่วนที่ประมวลผล background แยก scale ตามจำนวนงานที่รอ ควรออกแบบอย่างไร?",
      "options": [
        "เพิ่ม instance ใน Web Server environment แล้วให้ ALB ตั้ง idle timeout เป็น 1 ชั่วโมง",
        "ใช้ Web Server environment เดิมและตั้ง `cron.yaml` ให้ประมวลผลวิดีโอทุกนาที",
        "ใช้ single instance environment ที่ผูก Elastic IP แล้วรันงานแปลงไฟล์ใน thread แยก",
        "ใช้ Worker environment ที่ดึงงานจาก SQS ผ่าน sqsd daemon แล้ว POST ไปยังแอปในเครื่อง"
      ],
      "answerIndex": 3,
      "explanation": "**Worker environment** ดึง message จาก **SQS** ด้วย **sqsd daemon** แล้ว HTTP POST ไปยังแอปในเครื่อง เหมาะกับงาน background/long-running และ scale ตามจำนวน message ได้ (web tier push message เข้า SQS) · ขยาย Web Server tier ยังผูกกับ HTTP request-response · cron.yaml ใช้กำหนด periodic task ของ worker ไม่ใช่ตัวส่งงานจาก web · single instance ไม่ scale ตามจำนวนงาน"
    },
    {
      "q": "ทีมต้องการให้ Elastic Beanstalk worker environment เรียก URL `/cleanup` ของแอปทุกคืนเที่ยงคืนเพื่อล้างข้อมูลชั่วคราว โดยไม่ต้องเพิ่ม scheduler ภายนอก ควรกำหนดอย่างไร?",
      "options": [
        "เพิ่มไฟล์ `cron.yaml` ที่ root ของ source bundle เพื่อกำหนด periodic task",
        "เพิ่มไฟล์ `Dockerrun.aws.json` v2 ที่ root ของ source bundle เพื่อกำหนด periodic task",
        "เพิ่มไฟล์ `.ebextensions/cron.config` ที่ตั้ง option_settings ของ aws:autoscaling:asg",
        "ตั้ง lifecycle policy ของ application version ให้เรียก URL ตามรอบเวลา"
      ],
      "answerIndex": 0,
      "explanation": "**`cron.yaml`** ที่ root ของ source bundle กำหนด **periodic task** ให้ worker เรียก URL ตามเวลาเป็นรอบ ๆ · Dockerrun.aws.json ใช้กำหนด container ไม่ใช่ scheduling · option_settings ของ ASG ปรับ min/max size ไม่ใช่ตั้ง job ตามเวลา · lifecycle policy ใช้ลบ application version เก่า ไม่ใช่ตัวเรียก URL"
    },
    {
      "q": "แอป production ใน Elastic Beanstalk มี EC2 หลายตัวหลัง ALB ทีมต้อง deploy เวอร์ชันใหม่โดย **ไม่มี downtime และ capacity ห้ามลดระหว่าง deploy** ยอมให้มีค่าใช้จ่ายเพิ่มเล็กน้อยจาก instance เพิ่มอีกหนึ่ง batch ควรเลือก deployment policy ใด?",
      "options": [
        "Rolling ที่ deploy ทีละ batch บน instance เดิมที่มีอยู่",
        "Rolling with additional batch ที่เพิ่ม batch ใหม่ก่อนแทนที่",
        "All at once ที่ deploy ทุก instance พร้อมกันในครั้งเดียว",
        "Immutable ที่สร้าง instance ใหม่ทั้งชุดบน temporary ASG"
      ],
      "answerIndex": 1,
      "explanation": "**Rolling with additional batch** เพิ่ม batch ใหม่ก่อนเพื่อรักษา full capacity ตลอด ไม่มี downtime มี cost เพิ่มเล็กน้อย (1 batch) · **Rolling** ไม่มี downtime แต่ capacity ลดลงชั่วคราว · **All at once** deploy ทุก instance พร้อมกันจึงมี downtime · **Immutable** ไม่ลด capacity เช่นกันแต่สร้าง instance ใหม่ทั้งชุดบน ASG ชั่วคราว ใช้เวลานานและ cost สูงกว่าที่โจทย์ยอมรับ"
    },
    {
      "q": "ทีมต้องการ deploy ที่ **rollback เร็วและปลอดภัยที่สุด** ไม่มี 2 version ปนกันบน instance เดิม และยอมจ่ายแพงกว่าและรอนานกว่าได้ เพราะ production เป็นระบบการเงิน ควรเลือก deployment policy ใด?",
      "options": [
        "Rolling ที่ deploy ทีละ batch บน instance เดิม",
        "All at once ที่ deploy ทุก instance พร้อมกันเพื่อให้จบเร็ว",
        "Immutable ที่สร้าง instance ใหม่ทั้งหมดบน temporary ASG",
        "Rolling with additional batch ที่เพิ่ม batch ใหม่ก่อนแล้วแทนที่ทีละ batch"
      ],
      "answerIndex": 2,
      "explanation": "**Immutable** สร้าง instance ชุดใหม่ใน temporary ASG ถ้า healthy จึงย้ายเข้า ASG เดิม — zero downtime, rollback เร็วและปลอดภัยสุด (แค่ทิ้งชุดใหม่) แต่ใช้เวลานานและ cost สูงสุด · Rolling และ Rolling with additional batch มี 2 version ปนกันระหว่าง deploy และ rollback ต้อง deploy ซ้ำ · All at once มี downtime และ rollback ต้อง redeploy"
    },
    {
      "q": "ทีม dev ต้องการ deploy แอปใน environment ทดสอบให้ **เร็วที่สุดและไม่มีค่าใช้จ่ายเพิ่ม** โดยยอมรับ downtime ได้ระหว่าง deploy ควรเลือก deployment policy ใด?",
      "options": [
        "Immutable ที่สร้าง instance ชุดใหม่บน temporary ASG",
        "Rolling with additional batch ที่เพิ่ม batch ใหม่ก่อน",
        "Traffic splitting ที่ส่ง traffic บางส่วนไปเวอร์ชันใหม่",
        "All at once ที่ deploy ทุก instance พร้อมกัน"
      ],
      "answerIndex": 3,
      "explanation": "**All at once** deploy ทุก instance พร้อมกัน เร็วที่สุด ไม่มี cost เพิ่ม แต่มี downtime เหมาะ dev · Immutable สร้าง instance ใหม่ทั้งชุด ช้าและแพงที่สุด · Rolling with additional batch มี cost เพิ่มจาก batch ใหม่และช้ากว่า · Traffic splitting ต้องสร้าง temporary ASG และส่ง traffic บางส่วน ใช้ ALB ซับซ้อนเกินจำเป็นสำหรับ dev"
    },
    {
      "q": "ทีมต้องการทดสอบเวอร์ชันใหม่ด้วย **traffic จริงเพียงส่วนน้อย** (canary) ก่อนย้ายทั้งหมด โดยให้ Elastic Beanstalk ติดตามสุขภาพและ shift traffic เป็น 100% อัตโนมัติถ้าผ่าน ใช้ ALB และต้องการ policy ที่ตั้งได้ในตัว EB เอง ควรเลือกอะไร?",
      "options": [
        "Traffic splitting deployment policy ที่ส่งเปอร์เซ็นต์ traffic เล็กน้อยไป temporary ASG",
        "Rolling update แบบ batch size 10% ที่เปลี่ยนทีละ batch",
        "Blue/Green ด้วย Swap URLs ที่ย้าย traffic ทั้งหมดทันที",
        "Immutable ที่สร้าง ASG ใหม่และ move เข้า ASG เดิมเมื่อ healthy"
      ],
      "answerIndex": 0,
      "explanation": "**Traffic Splitting (Canary)** deploy บน temporary ASG และส่ง % traffic เล็กน้อยผ่าน ALB เพื่อ monitor health แล้ว shift 100% อัตโนมัติถ้าผ่าน rollback เร็ว · Rolling เปลี่ยนทีละ batch ของ instance ไม่ได้ควบคุมสัดส่วน traffic · Blue/Green swap CNAME ย้าย traffic ทั้งหมดทันทีไม่ใช่ canary · Immutable ไม่ได้ทดสอบกับ traffic บางส่วนก่อน"
    },
    {
      "q": "ทีมต้องการ deploy เวอร์ชันใหม่ไปยัง environment ใหม่ (green) ทดสอบให้เสร็จ แล้ว **ย้าย traffic ทั้งหมดทันทีแบบ zero downtime** และ rollback ได้โดยสลับกลับ ผู้จัดการถามว่าเลือกจาก dropdown ของ deployment policy ได้เลยหรือไม่ ข้อใดถูกต้อง?",
      "options": [
        "ได้ เลือก Blue/Green จาก dropdown deployment policy ของ environment เดิม",
        "ไม่ได้ ต้องสร้าง environment ใหม่แล้วใช้ Swap Environment URLs (CNAME swap)",
        "ได้ เลือก Immutable จาก dropdown เพราะมี environment ใหม่ถูกสร้างให้อัตโนมัติ",
        "ไม่ได้ ต้องใช้ clone แล้ว deploy ทับ environment เดิมด้วย All at once"
      ],
      "answerIndex": 1,
      "explanation": "**Blue/Green ไม่ใช่ deployment policy ใน dropdown** ต้องสร้าง environment ใหม่ (green) แล้วใช้ **Swap URLs (CNAME swap)** ย้าย traffic ทันที rollback = swap กลับ · ไม่มีตัวเลือก Blue/Green ใน dropdown · Immutable สร้างแค่ temporary ASG ใน environment เดิม ไม่ใช่ environment ใหม่ · การ deploy All at once ทับเป็นคนละแนวทางและมี downtime"
    },
    {
      "q": "นักพัฒนาต้องการสร้าง environment ใหม่ใน Elastic Beanstalk, deploy โค้ดปัจจุบันของโปรเจกต์ และดู health ของ instance จากเทอร์มินัลใน pipeline CI/CD ครั้งแรกในโฟลเดอร์ที่ยังไม่เคยตั้งค่า ลำดับคำสั่ง EB CLI ใดถูกต้อง?",
      "options": [
        "`eb create` แล้ว `eb init` แล้ว `eb deploy` และใช้ `eb status` ดู health ของ instance",
        "`eb deploy` แล้ว `eb create` โดยไม่ต้องใช้ `eb init` และใช้ `eb logs` ดู health",
        "`eb init` แล้ว `eb create` แล้ว `eb deploy` และใช้ `eb health` ดูสถานะ",
        "`eb init` แล้ว `eb open` เพื่อสร้าง environment และ deploy โค้ดในคำสั่งเดียว"
      ],
      "answerIndex": 2,
      "explanation": "`eb init` ตั้งค่าโปรเจกต์ (สร้าง `.elasticbeanstalk/config.yml` เก็บ region/application/platform) · `eb create` สร้าง environment · `eb deploy` deploy version ใหม่เข้า environment ที่มีอยู่ · `eb health` ดู health ของ instances · การสลับลำดับ init/create ผิด · `eb deploy` ต้องมี environment อยู่ก่อน · `eb open` แค่เปิด URL ของแอป ไม่ได้สร้างหรือ deploy"
    },
    {
      "q": "environment health ใน Elastic Beanstalk แสดงสี **Yellow** ทีมต้องการดูเมตริกละเอียดกว่า basic health เช่น HTTP status code, latency และ CPU ของแต่ละ instance เพื่อหาสาเหตุ ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน deployment policy เป็น Immutable เพื่อให้ health ละเอียดขึ้น",
        "เปิด X-Ray daemon ผ่าน `aws:elasticbeanstalk:xray` แทน health reporting",
        "ตั้ง lifecycle policy ของ application version เพื่อเก็บ log ของ version",
        "เปิด Enhanced Health Reporting ของ environment"
      ],
      "answerIndex": 3,
      "explanation": "**Enhanced Health Reporting** ให้เมตริกละเอียดกว่า Basic (เช่น HTTP status, latency, CPU) สีเหลืองหมายถึงบาง request fail · Immutable เป็น deployment policy ไม่เกี่ยวกับรายละเอียด health · X-Ray daemon ใช้ trace request ไม่ใช่ health reporting (ต้องใช้ X-Ray SDK ด้วย) · lifecycle policy ใช้ลบ application version เก่า"
    },
    {
      "q": "ทีมพบว่า deploy เวอร์ชันใหม่ใน Elastic Beanstalk ไม่ได้ และได้ error ว่าจำนวน application version เกิน limit ของ Region ทีมต้องการ **ป้องกันไม่ให้เกิดซ้ำโดยอัตโนมัติ** ควรทำอย่างไร?",
      "options": [
        "ตั้ง Application Version Lifecycle Policy ให้ลบ version เก่าตามจำนวนหรืออายุ",
        "เปิด Enhanced Health Reporting เพื่อให้ EB ลบ version ที่ไม่ healthy ทิ้ง",
        "ตั้ง S3 lifecycle rule บน bucket ของ EB เพื่อลบ source bundle เก่า",
        "เปลี่ยน deployment policy เป็น Immutable เพื่อไม่ให้สร้าง version ใหม่"
      ],
      "answerIndex": 0,
      "explanation": "quota default คือ **1,000 versions ต่อ Region** ถ้าชนจะสร้างใหม่ไม่ได้ จึงตั้ง **Lifecycle Policy** ลบ version เก่าตามจำนวนรวมหรืออายุ (ไม่ลบ version ที่ environment ใช้อยู่ และลบได้ครั้งละไม่เกิน 100) · Enhanced Health ไม่เกี่ยวกับ version · ลบไฟล์ใน S3 ไม่ลบ record ของ version ใน EB จึงไม่ลดจำนวน · deployment policy ไม่เปลี่ยนการสร้าง version ทุกครั้งที่ deploy"
    },
    {
      "q": "ทีมตั้ง Application Version Lifecycle Policy ให้ลบ version เก่าเกิน 200 รายการ แต่ผู้ดูแลกังวลว่า **source bundle ที่ S3 จะถูกลบไปด้วย** จนกู้ version เก่าไม่ได้ ข้อใดอธิบายพฤติกรรม default ได้ถูกต้อง?",
      "options": [
        "default คือลบ source bundle ใน S3 ทันทีที่ version ถูกลบออกจาก EB",
        "default คือเก็บ source bundle ไว้ใน S3 และเลือกให้ลบด้วยได้เป็นทางเลือก",
        "ลบ source bundle ใน S3 ไม่ได้เลย เพราะ EB ไม่มีสิทธิ์ลบ object ใน bucket",
        "ลบ source bundle ใน S3 เฉพาะของ version ที่ environment กำลังใช้อยู่"
      ],
      "answerIndex": 1,
      "explanation": "ใน lifecycle policy สามารถเลือกว่าจะ **ลบ source bundle ใน S3 ด้วยหรือไม่** โดย **default คือเก็บไว้ใน S3** เพื่อกันข้อมูลหาย (policy ใช้ service role ที่มีสิทธิ์ลบ version) · ไม่ได้ลบ bundle อัตโนมัติเป็นค่า default · ลบได้ถ้าเลือกตัวเลือกและมีสิทธิ์ · policy จะไม่ลบ version ที่ environment กำลังใช้อยู่ จึงไม่มีการลบ bundle ของ version นั้น"
    },
    {
      "q": "ทีมต้องการเพิ่ม SQS queue และ CloudWatch alarm เข้าไปใน Elastic Beanstalk environment ด้วยโค้ดที่ version control ได้ และให้ resource ถูกสร้างพร้อมกับ environment อัตโนมัติ ควรทำอย่างไร?",
      "options": [
        "เพิ่มไฟล์ `cron.yaml` ที่ root ที่ประกาศ SQS queue และ alarm ภายใต้ key resources",
        "เพิ่มไฟล์ `Dockerrun.aws.json` ที่ประกาศ SQS queue และ alarm ในส่วน Resources",
        "เพิ่มไฟล์ `.ebextensions/*.config` ที่มี key `Resources` เขียนด้วยรูปแบบ CloudFormation",
        "แก้ CloudFormation stack ชื่อ `awseb-e-xxxx-stack` โดยตรงใน CloudFormation console"
      ],
      "answerIndex": 2,
      "explanation": "**.ebextensions** (ไฟล์ `.config` YAML/JSON ใน directory `.ebextensions/` ที่ root) ใช้ key **Resources** เพื่อเพิ่ม resource ด้วย CloudFormation syntax ซึ่ง EB merge เข้า stack ของ environment · `cron.yaml` ใช้ตั้ง periodic task ของ worker ไม่ใช่ประกาศ resource · Dockerrun.aws.json กำหนด container · การแก้ stack ที่ EB สร้างโดยตรงเสี่ยง drift และถูก EB เขียนทับ"
    },
    {
      "q": "ทีมประกาศ DynamoDB table สำหรับเก็บข้อมูลลูกค้า production ไว้ใน `.ebextensions` ของ environment ต่อมามีการ terminate environment เก่าตอนย้ายระบบ ผลเป็นอย่างไร และควรออกแบบใหม่อย่างไร?",
      "options": [
        "table ยังอยู่เพราะ EB ไม่ลบ resource ประเภทฐานข้อมูลที่สร้างผ่าน .ebextensions",
        "table ถูกลบพร้อม environment ควรย้ายไปประกาศใน `cron.yaml` แทน",
        "table ยังอยู่ แต่ต้องลบเองใน DynamoDB console ก่อนจึงจะ terminate ได้",
        "table ถูกลบพร้อม environment ควรแยกไปไว้ใน CloudFormation stack ของตัวเอง"
      ],
      "answerIndex": 3,
      "explanation": "resource ที่สร้างผ่าน `.ebextensions` **ถูกลบเมื่อ terminate environment** จึงไม่ควรใส่ resource ที่ต้องเก็บถาวร (เช่น production DB, ข้อมูลสำคัญ) ให้แยกไปไว้ใน CloudFormation stack ของตัวเอง · EB ไม่ได้ยกเว้น resource ประเภทฐานข้อมูล · `cron.yaml` ไม่ใช่ที่ประกาศ resource · EB ไม่ได้บังคับให้ลบ resource เองก่อน terminate"
    },
    {
      "q": "ทีมสร้าง environment ที่ใช้ RDS ซึ่ง **สร้างภายใน Elastic Beanstalk environment** โดยตั้ง database deletion policy เป็น Delete ต่อมาต้องการ terminate environment ทดสอบเมื่อโปรเจกต์จบ แต่ **ต้องเก็บข้อมูลในฐานข้อมูลไว้** ควรทำอย่างไรก่อน?",
      "options": [
        "ตั้ง database deletion policy เป็น Retain หรือ Create snapshot แล้ว apply ก่อน terminate",
        "clone environment เพื่อให้ข้อมูล RDS ถูกคัดลอกไปยัง environment ใหม่ก่อน terminate",
        "swap CNAME ไป environment อื่นก่อน เพราะ RDS จะย้ายตามไปให้อัตโนมัติเสมอ",
        "terminate ได้เลย เพราะ EB จะเก็บ DB instance ไว้ทำงานต่อหลัง environment ถูกลบ"
      ],
      "answerIndex": 0,
      "explanation": "RDS ที่สร้างใน environment **ผูกกับ lifecycle ของ environment** — policy เป็น Delete แล้ว terminate จะลบ DB (data loss) ต้องตั้ง **Database deletion policy** เป็น Create snapshot หรือ Retain และ apply ก่อน แล้วค่อย terminate · clone คัดลอกแค่ configuration ไม่ copy ข้อมูล RDS · การ swap CNAME ไม่ย้าย DB · EB ไม่เก็บ DB instance ไว้เองเมื่อ policy เป็น Delete"
    },
    {
      "q": "ทีมต้องการ decouple RDS ออกจาก Elastic Beanstalk environment production ที่ deletion policy ปัจจุบันเป็น Delete โดยไม่ให้เสียข้อมูล และผู้ดูแลเสนอให้เปลี่ยน deletion policy เป็น Retain พร้อมกดปุ่ม Decouple database ในครั้งเดียว ข้อใดคือขั้นตอนที่ถูกต้อง?",
      "options": [
        "เปลี่ยน deletion policy และ decouple พร้อมกันได้ เพราะ EB ใช้ policy ใหม่ทันที",
        "apply deletion policy เป็น Retain ให้เสร็จก่อน แล้วค่อย decouple แยกอีกรอบ",
        "decouple ก่อนโดยไม่ต้องสนใจ policy เพราะ DB จะถูก snapshot ให้เสมอ",
        "ลบ environment เดิมแล้วสร้างใหม่ เพราะ decouple ผ่านปุ่มไม่รองรับ production"
      ],
      "answerIndex": 1,
      "explanation": "ต้อง **apply deletion policy ให้เสร็จก่อน แล้วค่อย decouple แยกอีกรอบ** เพราะถ้าทำพร้อมกัน EB จะใช้ policy เดิมที่ active (Delete) ทำให้อาจเสีย DB · ไม่ใช่การใช้ policy ใหม่ทันที · EB ไม่ได้ snapshot ให้เสมอเมื่อ decouple (ขึ้นกับ policy) · มีปุ่ม Decouple database ที่ทำได้โดย environment ไม่กระทบ ไม่จำเป็นต้องลบแล้วสร้างใหม่"
    },
    {
      "q": "ทีมสร้าง environment ที่ใช้ Classic Load Balancer แล้วต้องการเปลี่ยนเป็น Application Load Balancer ให้แอปรองรับ path routing และต้อง **ไม่มี downtime** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน load balancer type ในหน้า Configuration ของ environment เดิม",
        "clone environment เดิมแล้วเลือก ALB ตอน clone เพื่อให้ได้ environment ใหม่",
        "สร้าง environment ใหม่ที่ใช้ ALB แล้ว swap CNAME",
        "ใช้ eb deploy กับ source bundle ใหม่ที่ระบุ ALB ใน `.ebextensions`"
      ],
      "answerIndex": 2,
      "explanation": "ชนิด Load Balancer (Classic/ALB/NLB) **เปลี่ยนไม่ได้หลังสร้าง environment** ต้องสร้าง environment ใหม่ด้วย LB ที่ต้องการแล้ว **swap CNAME** เพื่อย้าย traffic แบบไม่มี downtime · แก้ใน environment เดิมไม่ได้ · clone ได้ LB type เดิมกลับมา จึงเปลี่ยนไม่ได้ · `eb deploy` เปลี่ยนโค้ดไม่ใช่ชนิด load balancer"
    },
    {
      "q": "ทีมสร้าง staging environment ที่ต้อง **เหมือน production** ทั้ง instance type, environment variables และ security group เพื่อทดสอบ regression และถามว่าข้อมูลใน RDS ของ production จะถูกคัดลอกมาด้วยหรือไม่ เมื่อใช้ clone ข้อใดถูกต้อง?",
      "options": [
        "clone คัดลอกทั้ง configuration และข้อมูลใน RDS ของ production ไปยัง staging",
        "clone คัดลอกเฉพาะ application version โดยไม่คัดลอก instance type หรือ env vars",
        "clone คัดลอกข้อมูล RDS เฉพาะเมื่อเปิด Multi-AZ ไว้ที่ production",
        "clone คัดลอก configuration/resources แต่ไม่คัดลอกข้อมูลใน RDS"
      ],
      "answerIndex": 3,
      "explanation": "**Clone** สร้าง environment ใหม่โดย copy configuration/resources (instance type, version, env vars, security groups) แต่ **RDS data ไม่ถูก clone** เหมาะสร้าง staging/test ที่เหมือน production · clone ไม่ได้ copy ข้อมูล RDS · ไม่ได้คัดลอกแค่ version · Multi-AZ ไม่เกี่ยวกับการคัดลอกข้อมูลของ clone"
    },
    {
      "q": "ทีมเปิด HTTPS ให้ Elastic Beanstalk environment ที่มี ALB และต้องการใช้ certificate ที่ **AWS แนะนำ** พร้อมตั้ง redirect HTTP ไป HTTPS แต่หลังตั้งค่า environment health กลายเป็น Red ทั้งที่แอปปกติ สาเหตุที่น่าจะเป็นที่สุดคืออะไร?",
      "options": [
        "health check path ตอบ redirect แทนที่จะตอบ 200 เมื่อเปิด redirect HTTP -> HTTPS",
        "ใช้ ACM certificate ที่ listener port 443 ซึ่งทำให้ instance ถูกมองว่า unhealthy",
        "ต้องติดตั้ง certificate บน EC2 ทุกตัวเอง ไม่ใช่ที่ ALB จึงทำให้ health check ล้มเหลว",
        "ต้องเปิด Elastic IP ให้ instance เพราะ ALB ไม่รองรับ HTTPS redirect"
      ],
      "answerIndex": 0,
      "explanation": "ใส่ certificate จาก **ACM** (แนะนำ) ที่ listener **443** ของ load balancer ได้ตามปกติ แต่ถ้าตั้ง **redirect HTTP -> HTTPS** health check ต้อง **ตอบ 200** (ห้ามตอบ redirect) ไม่เช่นนั้น environment จะถูกมองว่า unhealthy · ACM ที่ 443 เป็นวิธีที่ถูก · ไม่จำเป็นต้องติดตั้ง certificate ที่ EC2 เมื่อ terminate ที่ ALB · Elastic IP เป็นของ single instance ไม่เกี่ยวกับ redirect"
    },
    {
      "q": "ทีมใช้ Elastic Beanstalk แบบ single instance สำหรับ dev และต้องการเปิด HTTPS โดยตรงที่ instance เพราะไม่มี load balancer ข้อใดคือสิ่งที่ต้องทำ?",
      "options": [
        "เปิดเฉพาะ listener port 443 บน ALB ที่ EB สร้างให้ใน single instance",
        "เปิดพอร์ต 443 ใน security group และตั้ง proxy ที่ instance เอง",
        "ใส่ ACM certificate ที่ environment แล้ว EB จะ terminate TLS ที่ instance ให้",
        "เปลี่ยนเป็น Classic Load Balancer เพราะ single instance รองรับ HTTPS ไม่ได้"
      ],
      "answerIndex": 1,
      "explanation": "**Single instance** ไม่มี load balancer จึงต้อง **เปิดพอร์ต 443 ใน security group และตั้ง proxy ที่ instance เอง** (ผ่านไฟล์ config ของ web server/ebextensions) · ไม่มี ALB listener ใน single instance · ACM certificate ผูกกับ load balancer ไม่ใช่ instance ตรง ๆ · ไม่จำเป็นต้องเปลี่ยนเป็น Classic LB ก็เปิด HTTPS บน instance ได้"
    },
    {
      "q": "ทีมใช้ platform ตระกูล Amazon Linux 2 ขึ้นไป (เช่น Amazon Linux 2023) บน Elastic Beanstalk และต้องการรันสคริปต์ **ก่อนและหลัง deploy** (prebuild, predeploy, postdeploy) รวมถึงปรับ config ของ nginx ควรใช้อะไรเป็นแนวทางแนะนำเสริมจาก .ebextensions?",
      "options": [
        "ไฟล์ `cron.yaml` ที่ root ของ source bundle สำหรับ hook ก่อนและหลัง deploy",
        "directory `.elasticbeanstalk/` ที่ EB CLI สร้างไว้จาก `eb init`",
        "directory `.platform/` สำหรับ platform hooks และ config ของ web server",
        "ไฟล์ `Dockerrun.aws.json` ที่ระบุ command ก่อนและหลัง deploy"
      ],
      "answerIndex": 2,
      "explanation": "บน **Amazon Linux 2 ขึ้นไป** ใช้ directory **.platform/** สำหรับ **platform hooks** (prebuild/predeploy/postdeploy) และ config ของ web server เช่น nginx เป็นแนวทางเสริมจาก .ebextensions · cron.yaml ใช้กำหนด periodic task ของ worker · `.elasticbeanstalk/` เก็บ config.yml ของ EB CLI ไม่ใช่ hook · Dockerrun.aws.json กำหนด container"
    },
    {
      "q": "แอป Python ใน Elastic Beanstalk deploy ช้ามากเพราะทุก instance ต้องดาวน์โหลดและติดตั้ง dependency จาก `requirements.txt` เองทุกครั้ง ทีมต้องการ **ทำให้ deploy เร็วขึ้นโดยปรับที่ขั้นตอน package** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน deployment policy เป็น Immutable เพื่อให้ instance ใหม่โหลดเร็วกว่าเดิม",
        "เพิ่ม batch size ของ Rolling เป็น 100% เพื่อให้ทุก instance ติดตั้งพร้อมกัน",
        "ย้าย source bundle ไป bucket S3 ใน Region ที่ใกล้ instance กว่า",
        "bundle dependency เข้าไปใน source bundle ที่ zip ก่อน upload"
      ],
      "answerIndex": 3,
      "explanation": "instance แต่ละตัวจะ resolve dependency เอง (ช้า) จึงควร **bundle dependency มาในแพ็กเกจ** เพื่อ deploy เร็วขึ้น · Immutable ไม่ลดเวลาติดตั้ง dependency ต่อ instance (ยังช้าและแพงกว่า) · Rolling ที่ batch 100% ลดความปลอดภัยแต่ไม่ลดงานติดตั้งต่อ instance · EB เก็บ source bundle ใน S3 ของ Region เดียวกับ environment อยู่แล้ว"
    },
    {
      "q": "ทีมต้องการรันแอปที่เขียนด้วย Haskell บน Elastic Beanstalk ซึ่งไม่มี managed platform ของภาษานี้ และต้องการให้ EB สร้างและจัดการ environment ให้ตามปกติ ควรทำอย่างไร?",
      "options": [
        "ใช้ Docker platform ของ EB โดยแพ็กแอปและ Haskell runtime ไว้ใน Dockerfile",
        "สร้าง Custom Platform ด้วย Packer (`platform.yaml`) แล้วใช้กับ environment",
        "ใช้ Multicontainer Docker platform พร้อม Dockerrun.aws.json v2 โดยไม่มี Dockerfile",
        "ใช้ `.ebextensions` ติดตั้ง Haskell runtime บน platform Node.js ที่มีอยู่เดิมทุกครั้ง"
      ],
      "answerIndex": 0,
      "explanation": "ถ้าไม่มี platform ของภาษานั้น ให้ใช้ **Docker platform** ของ EB แล้วใส่ runtime และแอปไว้ใน **Dockerfile** — EB ยังสร้างและจัดการ environment (ASG, ELB, health) ให้ตามปกติ · **Custom Platform (Packer) ถูกยกเลิกแล้ว** (platform ที่อิง Amazon Linux AMI ถูก retire เมื่อ 18 ก.ค. 2022) จึงใช้ไม่ได้ · Dockerrun.aws.json v2 เป็นของ multi-container platform รุ่นเก่า และไม่แทน Dockerfile · ebextensions ติดตั้งซ้ำทุกครั้งเป็น workaround ที่ช้าและไม่เสถียร ไม่ใช่การให้ platform รองรับภาษา"
    }
  ],
  "examQuestions": [
    {
      "q": "A retail company has a Java web application that is already built as a WAR file. The operations team is small and does not want to write templates or manage Auto Scaling groups and load balancers itself, but the performance team wants to be able to adjust the instance type, disk size, and option settings of the underlying resources later in order to tune the JVM workload running on multiple instances. Which service should the company choose to **reduce operational overhead while still allowing access to the underlying resource settings**?",
      "options": [
        "AWS Elastic Beanstalk, which accepts the WAR file and creates the EC2 instances, Auto Scaling group, and load balancer, and allows the options of those resources to be adjusted",
        "AWS App Runner, which builds a container from source and runs it on a managed service without letting you see or adjust the underlying instances",
        "AWS CloudFormation, with templates for the EC2 instances, Auto Scaling group, and load balancer written entirely by the team",
        "AWS Lambda, deploying the WAR as a function with Amazon API Gateway in front for a serverless approach"
      ],
      "answerIndex": 0,
      "explanation": "Elastic Beanstalk accepts the WAR and provisions the EC2 instances, ASG, and ELB while still allowing the instance type and the options of the underlying resources to be adjusted, which meets both conditions · App Runner hides all the infrastructure and does not accept a WAR directly, so instances cannot be adjusted · CloudFormation is the most flexible but the team must write every template, which conflicts with the goal of reducing overhead · Lambda would require adapting the WAR into a function and has no instance type to tune the way EC2 does, as the scenario requires"
    },
    {
      "q": "The finance team asks whether, if the company runs a production application with Elastic Beanstalk on several EC2 instances behind an Application Load Balancer with an RDS database, Elastic Beanstalk itself adds any charge on top of the cost of these resources, so they can estimate this environment's annual budget. Which answer is MOST accurate?",
      "options": [
        "There is a monthly platform fee per environment, calculated from the size of all the instances the environment uses",
        "There is no additional Elastic Beanstalk charge; you pay only for the resources the environment actually uses, such as EC2, ELB, RDS, and S3",
        "There is a fee per application version stored in S3, charged when the number of versions exceeds the account's free quota",
        "There is no Elastic Beanstalk charge, but you pay for the CloudFormation stack that Elastic Beanstalk creates for each environment"
      ],
      "answerIndex": 1,
      "explanation": "Elastic Beanstalk has no additional charge for the service itself; you pay only for the resources it creates, such as EC2, ELB, RDS, and S3 for the bundle · A monthly platform fee per environment does not exist · S3 charges for source bundles are based on normal storage usage, and there is no free version quota with special charges once exceeded · The CloudFormation stack that Elastic Beanstalk creates has no separate charge, although the resources inside it are billed as usual"
    },
    {
      "q": "A web application accepts videos from users and must convert them, which takes several minutes per file. The team already uses Elastic Beanstalk and wants the web tier to respond to users immediately without waiting for the conversion result. Pending work must not be lost and must be handled by the existing server-side code that can receive HTTP. The processing must run on separate instances that scale with the number of pending jobs. How should the environment be designed?",
      "options": [
        "Add instances to the existing Web Server environment and set the ALB idle timeout to 1 hour so the conversion request can finish in a single round trip",
        "Keep the Web Server environment and add a `cron.yaml` file that makes the system call the conversion endpoint every minute to process pending jobs",
        "Create a Worker environment that pulls jobs from the Elastic Beanstalk queue through a daemon on the instance and POSTs each job to the local application",
        "Use a single instance environment with an Elastic IP and have the application start a separate thread for the conversion without passing the work anywhere else"
      ],
      "answerIndex": 2,
      "explanation": "A Worker environment receives jobs from a queue through a daemon on the instance and forwards them to the application, so the web tier is separated from the processing and scales with the number of jobs in the queue · Increasing the idle timeout makes users wait on long-running requests, does not separate the work, and has no queue to prevent lost jobs · `cron.yaml` calls on a schedule rather than receiving work as it arrives, and with a Web Server environment it is not what defines periodic tasks · A single instance cannot scale with the queue, and a thread on one machine loses work if the instance is replaced"
    },
    {
      "q": "An application running in an Elastic Beanstalk Worker environment must call its own `/cleanup` URL every night at midnight to delete temporary data in the database. The team does not want to add a scheduler or cron on any machine outside the environment and wants this configuration to be in the same source bundle as the code. How should this be defined?",
      "options": [
        "Add a `.ebextensions/cron.config` file that sets `option_settings` for `aws:autoscaling:asg` so the instance calls the URL at midnight",
        "Add a `Dockerrun.aws.json` version 2 file at the root of the source bundle to define a container that calls the URL on the desired schedule",
        "Set an application version lifecycle policy to call the URL every night at midnight when that version is deployed to an environment",
        "Add a `cron.yaml` file at the root of the source bundle to define a periodic task for the worker environment"
      ],
      "answerIndex": 3,
      "explanation": "`cron.yaml` at the root of the source bundle defines periodic tasks that a worker environment uses to call a URL on a schedule, which meets the scenario with no external scheduler · `.ebextensions` and ASG options adjust resource configuration and do not define a schedule for calling a URL · `Dockerrun.aws.json` defines the container that runs the application, not a schedule · A lifecycle policy manages deletion of old application versions and has nothing to do with calling a URL"
    },
    {
      "q": "A financial production application runs on Elastic Beanstalk with several EC2 instances behind an ALB. The team wants to deploy a new version with no downtime and with **the number of instances serving traffic never dropping during the deployment**. A small temporary increase in cost during the deployment is acceptable. Which deployment policy should the team choose?",
      "options": [
        "Rolling with additional batch, which launches a new batch first and then replaces the existing instances one batch at a time",
        "Rolling, which deploys one batch at a time on the existing instances without adding instances during the deployment",
        "All at once, which deploys the new version to every instance simultaneously so that the deployment finishes as fast as possible",
        "Immutable, which creates an entirely new set of instances in a temporary Auto Scaling group and moves them into the original group when they are healthy"
      ],
      "answerIndex": 0,
      "explanation": "Rolling with additional batch launches a new batch first, so it maintains full capacity with no downtime, which matches the requirement · Plain Rolling reduces capacity while a batch is being updated · All at once stops every instance from serving at the same time, causing downtime · Immutable does not reduce capacity but creates a full duplicate set of instances, which exceeds the small additional cost that the scenario allows"
    },
    {
      "q": "A team that runs a payment system on Elastic Beanstalk wants to deploy a new version with the fastest and safest rollback, with no mixing of two versions on the existing instances, and is willing to pay for extra instances temporarily and wait longer for the deployment because a single mistake would affect real transactions. Which deployment policy should the team choose?",
      "options": [
        "Rolling, which deploys one batch at a time on the existing instances to save cost and time during each phase of the deployment",
        "Immutable, which creates entirely new instances in a temporary Auto Scaling group before moving them into the main group when healthy",
        "All at once, which deploys to every instance simultaneously to get the new version across the whole system as quickly as possible",
        "Rolling with additional batch, which adds a new batch first and then replaces one batch at a time to maintain capacity during the deployment"
      ],
      "answerIndex": 1,
      "explanation": "Immutable creates a whole new set of instances separate from the existing ones, so two versions never mix on the same machines and rollback is done by discarding the new instances, at the cost of higher expense and time · Rolling and Rolling with additional batch have two versions mixed along the way, and rollback requires deploying back one batch at a time · All at once is fast but has no safe rollback because every machine is replaced at the same time"
    },
    {
      "q": "A dev team wants to deploy a new version to a test environment on Elastic Beanstalk as fast as possible, with no extra cost from any temporary instances during the deployment. The team accepts that the system will be unavailable for a short time during the update. Which deployment policy should the team choose?",
      "options": [
        "Immutable, which creates a new set of instances in a temporary Auto Scaling group before moving them into the original group when healthy",
        "Rolling with additional batch, which adds a new batch first so that the system stays available throughout the deployment",
        "All at once, which deploys the new version to every instance simultaneously",
        "Traffic splitting, which sends a portion of traffic to the new version on a temporary Auto Scaling group to watch the results first"
      ],
      "answerIndex": 2,
      "explanation": "All at once updates every instance simultaneously, which is the fastest and adds no instances, so there is no extra cost, but it has downtime, which the team accepts · Immutable and Rolling with additional batch need extra temporary instances, so they cost more and are slower · Traffic splitting requires a temporary ASG and an ALB to split traffic, which adds cost and time unnecessarily for a test environment"
    },
    {
      "q": "A team wants to test a new version of an e-commerce application with only a small portion of real traffic first, and have Elastic Beanstalk monitor the health of the new version and then automatically shift all traffic to it if it meets the criteria. The environment already uses an Application Load Balancer, and the team wants a deployment policy built into Elastic Beanstalk itself. What should the team choose?",
      "options": [
        "A Rolling update with a 10% batch size that replaces instances one batch at a time and checks the health of each batch after it is replaced",
        "Blue/Green with Swap Environment URLs, which shifts all traffic to the new environment immediately when testing is complete",
        "Immutable, which creates a new Auto Scaling group and moves the instances into the original group when the new instances pass health checks",
        "The Traffic splitting deployment policy, which sends a percentage of traffic to the new version on a temporary Auto Scaling group"
      ],
      "answerIndex": 3,
      "explanation": "Traffic splitting sends a portion of traffic through the ALB to a temporary ASG running the new version and then shifts everything when health passes, which matches the canary the team wants · A 10% rolling batch just replaces instances progressively and is not a canary that sends real traffic to the new version first · Swap URLs shifts all traffic at once with no canary phase, and Blue/Green is not a deployment policy available in the dropdown · Immutable does not send partial traffic to the new version before moving everything"
    },
    {
      "q": "A team has a production environment running the current version and wants to prepare a green environment with the new version so that it can finish testing first, then shift all traffic to green immediately with zero downtime, with the ability to roll back by swapping back. A manager asks whether this can be done by choosing a deployment policy from the dropdown of the existing environment. Which statement is correct?",
      "options": [
        "It cannot be done from the dropdown; you must create a new environment and use Swap Environment URLs (CNAME swap) between the two",
        "It can be done by choosing Blue/Green from the deployment policy dropdown of the existing environment, and the system creates the green environment automatically",
        "It can be done by choosing Immutable from the dropdown, because Immutable creates an entirely new environment and swaps the URL when the deployment completes",
        "It cannot be done; you must clone the environment and then deploy over the existing environment with All at once to get a green environment with the new version"
      ],
      "answerIndex": 0,
      "explanation": "Blue/Green is not in the deployment policy dropdown; you must create a new environment (green) and use **Swap Environment URLs** so the CNAMEs are exchanged, and rollback is swapping back · Immutable creates new instances in the same environment's ASG, does not create a new environment, and does not swap URLs · Cloning and then deploying with All at once does not keep the original environment for rollback, and All at once has downtime, which conflicts with the scenario"
    },
    {
      "q": "A new developer wants to create a test environment on Elastic Beanstalk from code in a folder that has never been linked to any environment, deploying the current code as part of the process, and wants to view instance health from a terminal in a CI pipeline. In what order should the EB CLI commands be run?",
      "options": [
        "`eb create`, then `eb init`, then `eb deploy`, and use `eb status` to see the health of each instance",
        "`eb init` and then `eb create`, which also deploys the current code, and use `eb health` to see instance health",
        "`eb deploy` and then `eb create` without needing `eb init`, and use `eb logs` to see instance health",
        "`eb init` and then `eb open` to create the environment and deploy the code in a single command along with showing instance status"
      ],
      "answerIndex": 1,
      "explanation": "`eb init` links the folder to an application first, then `eb create` creates the environment and deploys the current code (`eb deploy` is for later deployments), and `eb health` shows instance health, which suits CI · Running `eb create` before `eb init` leaves no application to create the environment in · `eb deploy` before an environment exists has no target, and `eb status` shows the overall status of the environment, not detailed instance health · `eb open` opens the site in a browser and neither creates an environment nor deploys code"
    },
    {
      "q": "An Elastic Beanstalk environment running a financial application has shown a **Yellow** status since the afternoon, and basic health does not reveal the cause. The team wants to see detailed per-instance metrics such as the HTTP status codes the instances return, request latency, and the CPU of each instance to find the cause, without changing the deployment policy and without installing an agent themselves. What should the team do?",
      "options": [
        "Enable the X-Ray daemon through the `aws:elasticbeanstalk:xray` option to see the latency and HTTP status of each request",
        "Change the deployment policy to Immutable so that new instances report more detailed health every time a deployment occurs",
        "Enable Enhanced Health Reporting on the environment to get in-depth, per-instance health information",
        "Set an application version lifecycle policy to keep the logs of each version in S3 for later analysis"
      ],
      "answerIndex": 2,
      "explanation": "**Enhanced Health Reporting** reports HTTP status, latency, CPU, and per-instance and environment metrics without installing an agent yourself · The X-Ray daemon provides request traces, which is a tracing tool and not a health reporter for the whole fleet of instances · Immutable changes how deployments are done and does not add health reporting · A lifecycle policy manages how application versions are retained and does not record runtime metrics"
    },
    {
      "q": "A team tries to deploy a new version of an application on Elastic Beanstalk, but every attempt fails with a message that the number of application versions in this Region has reached its limit. Several applications in the same Region upload versions very frequently. The team wants this to **not recur, automatically**, without manually deleting versions every time. What should the team do?",
      "options": [
        "Enable Enhanced Health Reporting so that Elastic Beanstalk automatically removes unhealthy application versions from the system",
        "Set an S3 lifecycle rule on the Elastic Beanstalk bucket to delete old source bundles so that new versions can be created immediately",
        "Change the deployment policy to Immutable so that Elastic Beanstalk does not create a new application version during deployment",
        "Set an Application Version Lifecycle Policy to delete old versions based on a total count or an age that you define"
      ],
      "answerIndex": 3,
      "explanation": "An **Application Version Lifecycle Policy** automatically deletes old versions by count or age each time a new version is created, without deleting versions that an environment is using · Enhanced Health Reporting has no feature to delete versions based on health · An S3 lifecycle rule deletes files in the bucket, but the quota that was hit is counted from the versions managed by Elastic Beanstalk, so it would still be hit, and the remaining versions might not be recoverable · Immutable still creates a new version every time new code is uploaded"
    },
    {
      "q": "A team set an Application Version Lifecycle Policy to delete old versions when the count exceeds 200. The administrator is worried that once a version is deleted from Elastic Beanstalk, its source bundle in S3 will be deleted too, so old versions could not be restored for rollback in the future. Which statement correctly describes the default behavior of this policy?",
      "options": [
        "By default the source bundle is retained in S3, and you can optionally choose to delete the bundle as well",
        "By default the source bundle in S3 is deleted as soon as the version is deleted from Elastic Beanstalk, to save space in the bucket",
        "The source bundle in S3 cannot be deleted at all, because Elastic Beanstalk does not have permission to delete objects in the bucket it created",
        "The source bundle in S3 is deleted only for the version that an environment is currently using, while all other versions are kept permanently"
      ],
      "answerIndex": 0,
      "explanation": "The default for a lifecycle policy is to **retain the source bundle in S3** to avoid data loss, and the administrator can choose to delete the bundle as well when desired · Deleting the bundle immediately is a value you must choose and is not the default · Elastic Beanstalk has permission to delete through the service role specified in the policy and is not prevented from doing so · A version that an environment is using is not deleted by the policy, but that does not mean that other versions are retained permanently as a direct result of the default"
    },
    {
      "q": "An application on Elastic Beanstalk needs an SQS queue for background jobs and a CloudWatch alarm that notifies when the queue length is high. The team wants to keep these settings in source code (version control) and have the resources created along with the environment every time the environment is re-created, without manually editing the CloudFormation stack that Elastic Beanstalk creates itself. What should the team do?",
      "options": [
        "Add a `cron.yaml` file at the root of the source bundle and declare the SQS queue and alarm under a `Resources` key",
        "Add a file in `.ebextensions/` with a `Resources` key written in CloudFormation format",
        "Add a `Dockerrun.aws.json` file that declares the SQS queue and alarm in a `Resources` section so that Elastic Beanstalk creates them at startup",
        "Edit the CloudFormation stack named `awseb-e-xxxx-stack` that Elastic Beanstalk created, directly in the console, to add the new resources"
      ],
      "answerIndex": 1,
      "explanation": "`.ebextensions/*.config` supports a `Resources` key that uses CloudFormation syntax, so SQS and a CloudWatch alarm can be added in version control and created with the environment · `cron.yaml` defines periodic tasks and is not a place to declare resources · `Dockerrun.aws.json` specifies containers and does not merge a `Resources` key · Editing the stack that EB created directly causes drift and may be overwritten by EB, which conflicts with the scenario's requirements"
    },
    {
      "q": "A team declared a DynamoDB table holding production customer data in the `.ebextensions` files of one environment. Later, as part of a migration plan, the team created a new environment to replace it and terminated the original environment. The administrator found that the customer data disappeared along with the table. How should the team redesign this to prevent it from happening again?",
      "options": [
        "The table remains because Elastic Beanstalk does not delete database-type resources created through `.ebextensions` when an environment is terminated",
        "The table was deleted because the environment was terminated, so the table declaration should be moved into a `cron.yaml` file at the root of the source bundle",
        "The table was deleted with the environment because resources created through `.ebextensions` are tied to the environment, so the table should be moved to its own CloudFormation stack",
        "The table remains, but you must delete it yourself from the DynamoDB console before Elastic Beanstalk allows that environment to be terminated"
      ],
      "answerIndex": 2,
      "explanation": "Resources created through `.ebextensions` are part of the environment's CloudFormation stack, so they are deleted when it is terminated, and customer data can be lost; important data should be placed in its own stack whose lifecycle is not tied to the environment · The claim that EB does not delete DynamoDB does not match how the stack behaves · `cron.yaml` defines periodic tasks and should not be where a database is declared · Manual deletion before terminating is not an Elastic Beanstalk requirement and does not fix the structure that caused the data loss"
    },
    {
      "q": "A team's test environment has an RDS database created **inside** the Elastic Beanstalk environment itself. The project is nearly finished and the team will terminate this environment, but wants to keep the data in the database for further analysis. What should the administrator configure on the database before terminating, so that the data is not lost along with the environment?",
      "options": [
        "Clone the environment before terminating so that the RDS data is copied to a new environment created from the clone",
        "Swap the CNAME to another environment before terminating, because RDS moves to the new environment automatically when the URLs are swapped",
        "Terminate the environment right away, because an RDS instance inside the environment is retained by default by the service",
        "Set the database deletion policy to Retain or Snapshot and finish applying it before terminating the environment"
      ],
      "answerIndex": 3,
      "explanation": "Setting the **database deletion policy** to Retain or Snapshot and applying it before terminating keeps the database from being lost with the environment · A clone copies only configuration and resources, not RDS data · Swapping the CNAME changes only the URL and does not move the database · An RDS instance created inside the environment is not retained by default, and terminating deletes it according to the configured policy, so if it is Delete the data is lost"
    },
    {
      "q": "A team wants to decouple RDS from a production environment whose database deletion policy is Delete, without damaging the data. The administrator proposes changing the deletion policy to Retain and clicking the decouple database button in one go to finish faster. Which sequence of steps is correct for data safety?",
      "options": [
        "Apply the deletion policy change to Retain and let it finish first, and then perform the decouple as a separate, later operation",
        "Change the deletion policy and decouple at the same time in one operation, because Elastic Beanstalk uses the new policy immediately when decoupling",
        "Decouple first without worrying about the deletion policy, because Elastic Beanstalk always snapshots the database automatically",
        "Delete the original environment and create a new one, because the decouple database button does not support environments already in production"
      ],
      "answerIndex": 0,
      "explanation": "You must apply the Retain deletion policy so that it takes effect first and then decouple in a separate round, because if both are done together EB uses the existing policy that is still active, which is Delete, and the database could be lost · Decoupling without setting a policy gives no automatic snapshot, and the database can be deleted according to the original value · Deleting and re-creating the environment risks data loss and is unnecessary, because the decouple button can be used on a production environment without affecting the environment"
    },
    {
      "q": "A team uses an Elastic Beanstalk environment that was created with a Classic Load Balancer, and the application now needs path-based routing such as `/api` and `/web`, which requires an Application Load Balancer. The team must change the load balancer type **without downtime** while users keep accessing the application at the same URL. What should the team do?",
      "options": [
        "Change the load balancer type on the Configuration page of the existing environment and apply the setting without creating a new environment",
        "Create a new environment that uses an ALB and swap the CNAMEs between the old and new environments",
        "Clone the existing environment and choose an ALB during the clone to get a new environment with the desired load balancer",
        "Run `eb deploy` with a source bundle that has an `.ebextensions` file specifying an ALB, and let Elastic Beanstalk change the load balancer type itself"
      ],
      "answerIndex": 1,
      "explanation": "The load balancer type (Classic, ALB, or NLB) is set when the environment is created and cannot be changed afterward, so you must create a new environment that uses an ALB and swap the CNAMEs so that the original URL points to the new environment with no downtime · Changing values in the existing environment's Configuration cannot change the load balancer type · A clone keeps the same load balancer type as the environment it was copied from · `eb deploy` sends only code, and `.ebextensions` does not change the load balancer type of an existing environment"
    },
    {
      "q": "A team wants a staging environment that is **identical to production** in instance type, environment variables, and security group to test regressions, and expects it to hold the same data as well. A manager asks whether, when a clone of the production environment is used, the data in production's RDS database will also be copied to staging to prepare test data. Which statement is correct?",
      "options": [
        "A clone copies both the configuration and the data in production's RDS database to staging automatically, making staging identical in every respect",
        "A clone copies only the application version and not the instance type or environment variables, which must be set again manually",
        "A clone copies the environment's configuration and resources but does not copy the data in production's RDS database",
        "A clone copies the RDS data to staging only if production has Multi-AZ enabled, because the replica is used as the source of the copy"
      ],
      "answerIndex": 2,
      "explanation": "A clone copies configuration, including the instance type, environment variables, security group, and declared resources, but does not copy the data in RDS, so you must find another way to prepare test data, such as taking a snapshot or restoring it yourself · The claim that a clone copies RDS data is incorrect · A clone copies the whole configuration, not just the application version · Multi-AZ has nothing to do with copying data through a clone"
    },
    {
      "q": "A team enabled HTTPS on an Elastic Beanstalk environment with an Application Load Balancer using a certificate from the AWS certificate management service, and set up a redirect from HTTP to HTTPS. After the configuration, the environment's health turned **Red** even though the application works normally when accessed through HTTPS in a browser. What is the MOST likely cause?",
      "options": [
        "The certificate is bound to the ALB's port 443 listener, which makes the instance appear unhealthy because the health check fails TLS",
        "The certificate must be installed on each EC2 instance itself rather than on the ALB, which makes the health check sent to the instance fail",
        "ALB does not support redirecting from HTTP to HTTPS, so an Elastic IP must be assigned to the instance so that the health check can reach it",
        "The health check path returns a redirect instead of 200 once the HTTP-to-HTTPS redirect is enabled"
      ],
      "answerIndex": 3,
      "explanation": "When the HTTP to HTTPS redirect is enabled, if the health check path responds with a redirect (such as 301) instead of 200, the ALB considers the instance unhealthy and the environment turns Red even though the application is fine · A certificate on the 443 listener is the correct configuration, and the instance health check does not go through TLS in this case · A certificate managed at the ALB does not need to be installed on the EC2 instances · ALB supports redirects, and an Elastic IP has nothing to do with the ALB health check"
    },
    {
      "q": "A team uses Elastic Beanstalk in single instance mode for a dev environment, which has no load balancer, and wants to enable HTTPS directly to the instance without adding a load balancer, to save cost. What must be done to make HTTPS work with a single instance?",
      "options": [
        "Open port 443 in the instance's security group and configure a proxy or web server on the instance itself to handle TLS",
        "Open only the port 443 listener on the ALB that Elastic Beanstalk creates automatically for single instance environments",
        "Attach an ACM certificate at the environment level, and Elastic Beanstalk will terminate TLS at the instance without configuring a proxy",
        "Switch to a Classic Load Balancer, because a single instance environment supports HTTPS only when a load balancer is present"
      ],
      "answerIndex": 0,
      "explanation": "A single instance environment has no load balancer, so you must open port 443 in the instance's security group and configure a proxy on the instance to handle TLS yourself · Opening a listener on an ALB does not apply because there is no ALB in this environment · Attaching a certificate at the environment level does not make the instance terminate TLS automatically · Adding a Classic Load Balancer contradicts the team's goal of saving cost, and a single instance is not a limitation that prevents HTTPS from being supported"
    },
    {
      "q": "A team uses the Amazon Linux 2023 platform of Elastic Beanstalk and wants to run scripts before and after deployment (prebuild, predeploy, postdeploy) and also adjust the nginx configuration of the web server in front of the application. The team has tried files in `.ebextensions` but wants the approach recommended for this platform generation. Which structure should the team use in addition to `.ebextensions`?",
      "options": [
        "A `cron.yaml` file at the root of the source bundle that defines hooks to run scripts before and after each deployment",
        "The `.platform/` directory containing platform hooks for prebuild, predeploy, and postdeploy, and the web server configuration",
        "The `.elasticbeanstalk/` directory created by the EB CLI from the `eb init` command to store hooks and the web server configuration",
        "A `Dockerrun.aws.json` file that specifies commands for prebuild and postdeploy to run on the application's container"
      ],
      "answerIndex": 1,
      "explanation": "For the Amazon Linux 2023 platform (and the earlier Amazon Linux 2), the **`.platform/`** directory supports platform hooks (prebuild, predeploy, postdeploy) and nginx configuration as required, which is the recommended approach alongside `.ebextensions` · `cron.yaml` defines periodic tasks, not deployment hooks · `.elasticbeanstalk/` stores EB CLI configuration on the developer's machine and is not part of the source bundle that instances use · `Dockerrun.aws.json` is used with the Docker platform and does not define hooks for Amazon Linux platforms"
    },
    {
      "q": "A Python application on Elastic Beanstalk has a `requirements.txt` with dozens of dependencies and deploys very slowly because every instance must download and install the dependencies itself on every deployment. The team wants faster deployments by changing how the application is packaged, without changing the deployment policy and without increasing the number of instances. What should the team do?",
      "options": [
        "Change the deployment policy to Immutable so that newly created instances can use previously installed dependencies faster than before",
        "Increase the Rolling batch size to 100% so that every instance installs dependencies at the same time in one round, reducing total time",
        "Bundle the dependencies in the zip package before uploading so that instances do not have to download and install everything again",
        "Move the source bundle to an S3 bucket in a Region closer to the instances so that downloading the dependencies takes less time"
      ],
      "answerIndex": 2,
      "explanation": "Bundling the dependencies in the zip package means instances do not have to resolve and download them every time, so deployment is faster by changing the packaging step as the scenario requires · Immutable creates a whole new set of instances and still installs the dependencies every time, which makes it slower · Increasing the batch size does not reduce each instance's dependency installation time and removes a lot of capacity · Moving the bucket does not change the fact that instances must install dependencies according to the requirements file"
    },
    {
      "q": "A team must run a Haskell application on Elastic Beanstalk, which has no managed platform that directly supports this language. The team still wants Elastic Beanstalk to create the environment, manage scaling, and deploy as it does for other platforms, with control over making sure the instances have the runtime and dependencies the team needs from the start, and **must use a feature that Elastic Beanstalk still supports today**. What should the team do?",
      "options": [
        "Use the Single Container Docker platform with a `Dockerrun.aws.json` version 2 file and no Dockerfile, because Elastic Beanstalk installs the runtime itself",
        "Build a Custom Platform with Packer defined in `platform.yaml` and create an AMI for the environment to use",
        "Use `.ebextensions` to install the Haskell runtime on the existing Node.js platform every time you deploy so that it works",
        "Use the single container Docker platform with a Dockerfile that installs the Haskell runtime and dependencies, and deploy as usual"
      ],
      "answerIndex": 3,
      "explanation": "The Docker platform lets the team define the runtime and dependencies in a Dockerfile, and Elastic Beanstalk still creates the environment, scaling, and deployment as usual · With Docker but without a Dockerfile or image, nobody installs a runtime, because Elastic Beanstalk does not install it itself · Custom Platform (Packer and `platform.yaml`) is a retired feature, and Elastic Beanstalk no longer supports custom platforms · Installing a runtime with `.ebextensions` on every deployment is slow and unreliable, and the Node.js platform does not include Haskell"
    }
  ]
};

export default topic;
