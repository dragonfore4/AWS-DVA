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
          "text": "**AWS Elastic Beanstalk** คือบริการแบบ **PaaS (Platform as a Service)** ที่ช่วยให้ developer **deploy และจัดการ application** ได้ง่ายโดยไม่ต้อง provision/จัดการ infrastructure ด้วยมือ เราแค่ upload code (เช่น JAR, WAR, ZIP) ส่วน EB จะจัดการ **EC2, Auto Scaling Group (ASG), Elastic Load Balancer (ELB), RDS** ฯลฯ ให้อัตโนมัติ"
        },
        {
          "type": "paragraph",
          "text": "จุดเด่นคือเป็น **developer-centric** — เราโฟกัสที่ code แต่ยังคง **เข้าถึงและ control resources เบื้องหลังได้เต็มที่** (ต่างจาก Lambda/App Runner ที่ซ่อน infra). EB ใช้ **CloudFormation** เบื้องหลังในการ provision resources"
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
          "desc": "**iteration ของ deployable code** เฉพาะหนึ่ง ๆ โดย EB เก็บ **source bundle (ZIP/WAR) ไว้ใน S3** และ version ชี้ไปยัง S3 object นั้น สามารถ deploy / rollback ระหว่าง versions ได้"
        },
        {
          "type": "subCard",
          "title": "Environment",
          "desc": "**collection ของ AWS resources** ที่รัน application version หนึ่ง ๆ (เช่น EC2, ASG, ELB) แต่ละ environment รันได้เพียง **1 application version ในแต่ละช่วงเวลา** แต่ deploy version เดียวกันไปหลาย environment ได้"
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
          "text": "EB มี environment **2 tiers** ที่ออกแบบงานต่างกัน"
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
          "type": "bulletList",
          "items": [
            "**Worker environment** อ่านงานจาก **SQS queue** (EB สร้าง queue ให้ หรือใช้ queue ที่มีอยู่) โดย **sqsd daemon** บน instance ดึง message แล้ว POST ไปยัง app ของเราในเครื่อง; scale ตามจำนวน message ได้",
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
          "type": "bulletList",
          "items": [
            "**Languages**: Go, Java (SE และ Tomcat), .NET (Core บน Linux, .NET บน Windows Server), Node.js, PHP, Python, Ruby",
            "**Web servers/containers**: Tomcat, Nginx, Passenger",
            "**Docker**: Single Container Docker และ Multi-container (ECS managed)",
            "ถ้าไม่มี platform ที่ต้องการ -> สร้าง **Custom Platform** (ใช้ Packer)"
          ]
        },
        {
          "type": "heading",
          "text": "Docker บน EB"
        },
        {
          "type": "bulletList",
          "items": [
            "**Single Docker Container**: deploy ผ่าน **Dockerfile** หรือ **Dockerrun.aws.json (v1)** รันบน EC2 ที่ EB จัดการ (ไม่ใช้ ECS)",
            "**Multi-container Docker**: ใช้ **Dockerrun.aws.json (v2)** รันบน **ECS** ที่ EB สร้าง cluster ให้"
          ]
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
          "text": "นี่คือหัวข้อที่ **ออกสอบบ่อยที่สุด** ของ EB ต้องจำว่าแต่ละ policy มี **downtime ไหม, ลด capacity ไหม, rollback เร็วไหม, cost เท่าไหร่**"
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
          "desc": "สร้าง instance ใหม่ทั้งหมดบน **temporary ASG** ใหม่ ถ้า healthy จึง move เข้า ASG เดิม — **zero downtime, rollback เร็วและปลอดภัยสุด** แต่ **ใช้เวลานานสุด, cost สูงสุด** (instance 2 ชุด). ไม่มีปัญหา 2 versions ผสมกัน"
        },
        {
          "type": "subCard",
          "title": "Blue/Green (ไม่ใช่ built-in policy)",
          "desc": "สร้าง **environment ใหม่ (green)** deploy/test แล้วใช้ **Swap URLs (CNAME swap)** ย้าย traffic ทันที zero downtime, rollback = swap กลับ"
        },
        {
          "type": "subCard",
          "title": "Traffic Splitting (Canary)",
          "desc": "deploy version ใหม่บน temporary ASG แล้วส่ง **% traffic เล็กน้อย** (canary) ผ่าน ALB เพื่อ monitor health/metrics ถ้าผ่านจึง shift 100% อัตโนมัติ rollback เร็ว"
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
          "body": "อย่าสับสน **Rolling** กับ **Rolling with additional batch**: ตัวแรก **ลด capacity** ระหว่าง deploy, ตัวหลัง **ไม่ลด capacity** (เพิ่ม batch ก่อน). และจำว่า **Blue/Green ไม่ใช่ deployment policy ใน dropdown** ต้องทำเองด้วยการสร้าง env ใหม่ + Swap URLs",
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
          "text": "**EB CLI** ช่วยจัดการ EB จาก command line ทำให้ deploy/ดู logs/config ได้สะดวก เหมาะกับ automation/CI-CD"
        },
        {
          "type": "code",
          "text": "eb init        # ตั้งค่า EB CLI / repo ครั้งแรก (เลือก region, platform, app)\neb create      # สร้าง environment ใหม่\neb deploy      # deploy code version ปัจจุบันขึ้น environment ที่ active\neb status      # ดูสถานะ environment\neb health      # ดู health ของ instances\neb config      # ดู/แก้ configuration\neb logs        # ดึง logs\neb open        # เปิด URL ของ app ใน browser\neb terminate   # ลบ environment",
          "lang": "bash"
        },
        {
          "type": "bulletList",
          "items": [
            "**Deployment process**: zip source bundle (+ dependencies) -> upload ไป **S3** -> สร้าง **application version** -> deploy ขึ้น environment ตาม deployment policy ที่เลือก (`eb deploy` ทำให้ทั้งหมดนี้ในคำสั่งเดียว)",
            "`eb init` สร้างโฟลเดอร์ **`.elasticbeanstalk/`** (ไฟล์ config.yml) เก็บค่า region/application/platform ที่ root ของโปรเจกต์",
            "`eb create` สร้าง environment (เลือก LB type, single instance ฯลฯ ได้ผ่าน option) และ `eb deploy` ใช้ deploy version ใหม่เข้า environment ที่มีอยู่แล้ว",
            "EB CLI เหมาะกับ **automation / CI/CD** (เช่นเรียกจาก CodeBuild/CodePipeline script) — ต่างจาก AWS CLI ตรงที่คำสั่งระดับสูงสำหรับ EB โดยเฉพาะ"
          ]
        },
        {
          "type": "heading",
          "text": "Environment Health (สีบอกสถานะ)"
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
          "text": "ทุกครั้งที่ upload/deploy code ใหม่ EB จะสร้าง **application version** ใหม่ (source bundle เก็บใน **S3**) quota default คือ **1,000 versions ต่อ Region** (นับรวมทุก application, ขอเพิ่มได้ผ่าน Service Quotas) ถ้าชนจะสร้าง version ใหม่ไม่ได้ จึงตั้ง **Lifecycle Policy** ให้ลบ version เก่าอัตโนมัติ"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้งกฎได้ 2 แบบ: ตาม **จำนวน version รวม** (เกินแล้วลบตัวเก่า) หรือตาม **อายุ version**",
            "เลือกได้ว่าจะ **ลบ source bundle ใน S3 ด้วยหรือไม่** (default คือ **เก็บไว้ใน S3** เพื่อกันข้อมูลหาย)",
            "ต้องระบุ **service role** ที่มีสิทธิ์ลบ version (default `aws-elasticbeanstalk-service-role`)",
            "EB apply policy **ทุกครั้งที่สร้าง version ใหม่** และลบได้ครั้งละไม่เกิน 100 version; **จะไม่ลบ version ที่ environment กำลังใช้อยู่**",
            "ถ้าชน quota ไปแล้ว policy จะไม่ทำงาน (เพราะสร้าง version ไม่สำเร็จ) ต้องลบเองก่อน; ตั้งผ่าน console, `eb appversion` (EB CLI) หรือ API `UpdateApplicationResourceLifecycle`"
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
          "type": "bulletList",
          "items": [
            "ต้องอยู่ใน directory ชื่อ **.ebextensions/** ที่ **root ของ source code**",
            "ไฟล์ต้องนามสกุล **.config** (เขียนเป็น **YAML หรือ JSON**)",
            "สามารถสร้าง resources เพิ่มผ่าน key **Resources** (ใช้ CloudFormation syntax)",
            "resources ที่สร้างผ่าน .ebextensions จะถูก **ลบเมื่อ terminate environment**"
          ]
        },
        {
          "type": "code",
          "text": "# .ebextensions/01-options.config\noption_settings:\n  aws:elasticbeanstalk:application:environment:\n    DB_HOST: mydb.example.com\n    LOG_LEVEL: info\n  aws:autoscaling:asg:\n    MinSize: 2\n    MaxSize: 4\n\npackages:\n  yum:\n    git: []\n\nResources:\n  MyQueue:\n    Type: AWS::SQS::Queue",
          "lang": "yaml"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "สำหรับ platform **Amazon Linux 2 ขึ้นไป** ใช้ directory **.platform/** สำหรับ **platform hooks** (prebuild/predeploy/postdeploy) และ config ของ web server (เช่น nginx) เป็นแนวทางแนะนำเสริมจาก .ebextensions",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**X-Ray daemon**: เปิดได้ผ่าน console/option setting `aws:elasticbeanstalk:xray` -> `XRayEnabled: true` หรือใส่ไฟล์ **`.ebextensions/xray-daemon.config`** ในโค้ด (instance profile ต้องมีสิทธิ์เขียน X-Ray และโค้ดต้องใช้ X-Ray SDK; Multicontainer Docker รุ่นเก่าไม่มี daemon ให้)"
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
          "text": "เบื้องหลัง **ทุก environment ของ EB ถูกสร้างและจัดการด้วย CloudFormation stack** (ชื่อรูปแบบ `awseb-e-xxxxxxxxxx-stack`) ซึ่งรวม Auto Scaling group, load balancer, security group, CloudWatch alarms ฯลฯ — ดูได้ในหน้า CloudFormation console"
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
      "id": "cloning-migrations",
      "no": "10",
      "title": "Cloning & Migrations (RDS Decoupling, เปลี่ยน Load Balancer)",
      "blocks": [
        {
          "type": "heading",
          "text": "Environment Cloning"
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
          "type": "bulletList",
          "items": [
            "ปัจจุบัน console มีปุ่ม **Decouple database** (Configuration -> Database) ทำได้โดย **environment ไม่กระทบ**; ผ่าน config ใช้ `aws:rds:dbinstance` -> `HasCoupledDatabase: false`",
            "**Database deletion policy** มี 3 แบบ: **Create snapshot**, **Retain**, **Delete** — ใช้ตัดสินว่า DB เกิดอะไรขึ้นตอน decouple หรือ terminate environment (Retain = DB ยังอยู่ เหมาะ production)",
            "**ต้อง apply deletion policy ให้เสร็จก่อน แล้วค่อย decouple แยกอีกรอบ** — ถ้าทำพร้อมกัน EB จะใช้ policy เดิมที่ active อยู่ ถ้าเดิมเป็น Delete/Snapshot อาจเสีย DB",
            "ขั้นตอนทางเลือกแบบคลาสสิก: สร้าง **RDS snapshot** + เปิด **deletion protection** -> สร้าง environment ใหม่ที่เชื่อม RDS เดิมจากภายนอก (เพิ่ม security group ให้ EC2 ของ EB เข้า RDS ได้) -> swap CNAME (Blue/Green) -> terminate environment เก่า",
            "DB ที่ decouple แล้วใช้ได้กับ **หลาย environment** และทำ **blue/green deployment** ได้ ซึ่งแบบ coupled ทำไม่ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Migration: เปลี่ยน Load Balancer type"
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
      "no": "11",
      "title": "HTTPS, Environment Architectures & Packaging",
      "blocks": [
        {
          "type": "heading",
          "text": "รูปแบบ environment"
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
          "type": "bulletList",
          "items": [
            "ส่งเป็น **zip** ที่มี **dependency** (เช่น `requirements.txt`, `package.json`) — instance แต่ละตัวจะ resolve เอง (ช้า) จึงควร **bundle dependency มาในแพ็กเกจ** เพื่อ deploy เร็วขึ้น",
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
  ]
};

export default topic;
