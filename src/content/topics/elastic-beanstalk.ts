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
      "q": "บริษัทค้าปลีกมีเว็บแอป Java ที่ build เป็นไฟล์ WAR อยู่แล้ว ทีม operation มีคนน้อยและไม่อยากเขียน template หรือดูแล Auto Scaling group กับ load balancer เอง แต่ฝ่าย performance ต้องการปรับ instance type, ขนาด disk และค่า option ของ resource เบื้องหลังได้เองภายหลัง เพื่อจูนระบบ JVM ที่รันบน instance หลายตัว ควรเลือกบริการใดที่ **ลดภาระดูแลแต่ยังเข้าถึงการตั้งค่า resource เบื้องหลังได้**?",
      "options": [
        "AWS Elastic Beanstalk ที่รับไฟล์ WAR แล้วสร้าง EC2, Auto Scaling group และ load balancer ให้ โดยปรับ option ของ resource เหล่านั้นได้",
        "AWS App Runner ที่ build container จากซอร์ส แล้วรันบน managed service โดยไม่ต้องเห็นหรือปรับ instance เบื้องหลัง",
        "AWS CloudFormation ที่เขียน template ของ EC2, Auto Scaling group และ load balancer ขึ้นมาทั้งหมดด้วยตนเอง",
        "AWS Lambda ที่ deploy WAR เป็น function และใช้ API Gateway เป็นหน้าด่านให้ทำงานแบบ serverless"
      ],
      "answerIndex": 0,
      "explanation": "Elastic Beanstalk รับ WAR แล้ว provision EC2, ASG และ ELB ให้ โดยยังปรับ option ของ instance type และ resource เบื้องหลังได้ ตรงทั้งสองเงื่อนไข · App Runner ซ่อน infrastructure ทั้งหมดและไม่รับ WAR โดยตรง จึงปรับ instance ไม่ได้ · CloudFormation ยืดหยุ่นที่สุดแต่ทีมต้องเขียน template เองทั้งหมด ขัดกับเป้าหมายลดภาระ · Lambda ต้องปรับ WAR ให้เป็น function และไม่มี instance type ให้จูนแบบ EC2 ตามที่โจทย์ต้องการ"
    },
    {
      "q": "ทีมการเงินถามว่าถ้าใช้ Elastic Beanstalk รันแอป production บน EC2 หลาย instance หลัง Application Load Balancer และมี RDS อยู่ด้วย ค่าใช้จ่ายของ Elastic Beanstalk เองจะถูกคิดเพิ่มจากค่า resource เหล่านี้หรือไม่ เพื่อใช้ประมาณงบประมาณประจำปีของ environment นี้ ข้อใดตอบได้ถูกต้องที่สุด?",
      "options": [
        "มีค่า platform fee รายเดือนต่อ environment โดยคิดตามขนาด instance ที่ environment ใช้งานอยู่ทั้งหมด",
        "ไม่มีค่าบริการ Elastic Beanstalk เพิ่ม จ่ายเฉพาะ resource ที่ environment ใช้งานจริง เช่น EC2, ELB, RDS และ S3",
        "มีค่าธรรมเนียมต่อ application version ที่เก็บใน S3 และคิดเพิ่มเมื่อจำนวน version เกินโควตาฟรีของบัญชี",
        "ไม่มีค่า Elastic Beanstalk แต่ต้องจ่ายค่า CloudFormation stack ที่ Elastic Beanstalk สร้างขึ้นสำหรับแต่ละ environment"
      ],
      "answerIndex": 1,
      "explanation": "Elastic Beanstalk ไม่คิดค่าบริการเพิ่มสำหรับตัวบริการ ผู้ใช้จ่ายเฉพาะ resource ที่สร้างขึ้น เช่น EC2, ELB, RDS และ S3 สำหรับ bundle · platform fee รายเดือนต่อ environment ไม่มีอยู่จริง · ค่า S3 สำหรับ source bundle คิดตามการใช้พื้นที่ปกติ ไม่มีโควตา version ฟรีที่เกินแล้วคิดพิเศษ · CloudFormation stack ที่ EB สร้างให้ไม่มีค่าบริการแยกต่างหาก แม้ resource ข้างในจะมีค่าใช้จ่ายตามปกติ"
    },
    {
      "q": "แอปเว็บรับวิดีโอจากผู้ใช้แล้วต้องแปลงไฟล์ ซึ่งใช้เวลาหลายนาทีต่อไฟล์ ทีมใช้ Elastic Beanstalk อยู่แล้วและต้องการให้ web tier ตอบผู้ใช้ทันทีโดยไม่รอผลการแปลง งานที่ค้างอยู่ต้องไม่หายและต้องจัดการโดยโค้ดฝั่งเซิร์ฟเวอร์เดิมที่รับ HTTP ได้ ส่วนการประมวลผลต้องมี instance แยกที่เพิ่มหรือลดตามจำนวนงานที่รออยู่ ควรออกแบบ environment อย่างไร?",
      "options": [
        "เพิ่ม instance ใน Web Server environment เดิมและตั้ง idle timeout ของ ALB เป็น 1 ชั่วโมง เพื่อให้ request แปลงไฟล์จบได้ในรอบเดียว",
        "ใช้ Web Server environment เดิมและเพิ่มไฟล์ `cron.yaml` ที่ให้ระบบเรียก endpoint แปลงไฟล์ทุกนาทีเพื่อประมวลผลงานที่ค้างอยู่",
        "สร้าง Worker environment ที่ดึงงานจากคิวของ Elastic Beanstalk ผ่าน daemon บน instance แล้ว POST งานไปยังแอปในเครื่อง",
        "ใช้ single instance environment ที่ผูก Elastic IP แล้วให้แอปเปิด thread แยกสำหรับแปลงไฟล์โดยไม่ส่งต่องานไปที่อื่น"
      ],
      "answerIndex": 2,
      "explanation": "Worker environment รับงานจากคิวผ่าน daemon ที่ instance แล้วส่งต่อไปยังแอป จึงแยก web tier กับการประมวลผล และ scale ตามจำนวนงานในคิวได้ · การเพิ่ม idle timeout ทำให้ผู้ใช้รอ request ที่ค้างนาน ไม่ได้แยกงานและไม่มีคิวกันงานหาย · `cron.yaml` เรียกตามเวลาไม่ได้รับงานตามที่เข้ามา และถ้าใช้กับ Web Server environment ก็ไม่ใช่ตัวกำหนด periodic task · single instance ไม่มี scale ตามคิว และ thread ในเครื่องเดียวทำให้งานหายถ้า instance ถูกแทนที่"
    },
    {
      "q": "แอปที่รันบน Elastic Beanstalk Worker environment ต้องเรียก URL `/cleanup` ของตัวเองทุกคืนเที่ยงคืนเพื่อลบข้อมูลชั่วคราวในฐานข้อมูล ทีมไม่ต้องการเพิ่ม scheduler หรือ cron บนเครื่องอื่นนอก environment และต้องการให้การตั้งค่านี้อยู่ใน source bundle เดียวกับโค้ด ควรกำหนดอย่างไร?",
      "options": [
        "เพิ่มไฟล์ `.ebextensions/cron.config` ที่ตั้ง `option_settings` ของ `aws:autoscaling:asg` ให้ instance เรียก URL นั้นตอนเที่ยงคืน",
        "เพิ่มไฟล์ `Dockerrun.aws.json` รุ่น 2 ที่ root ของ source bundle เพื่อกำหนด container ที่เรียก URL ตามตารางเวลาที่ต้องการ",
        "ตั้ง lifecycle policy ของ application version ให้เรียก URL ทุกคืนเที่ยงคืนเมื่อ version นั้นถูกนำไปใช้ใน environment",
        "เพิ่มไฟล์ `cron.yaml` ที่ root ของ source bundle เพื่อกำหนด periodic task ให้ environment แบบ worker"
      ],
      "answerIndex": 3,
      "explanation": "`cron.yaml` ที่ root ของ source bundle ใช้กำหนด periodic task ที่ worker environment เรียก URL ตามเวลาได้ตรงตามโจทย์โดยไม่มี scheduler ภายนอก · `.ebextensions` กับ option ของ ASG ใช้ปรับ configuration ของ resource ไม่ได้กำหนดตารางการเรียก URL · `Dockerrun.aws.json` ใช้กำหนด container ที่รันแอป ไม่ใช่ตารางเวลา · lifecycle policy ใช้จัดการการลบ application version เก่า ไม่เกี่ยวกับการเรียก URL"
    },
    {
      "q": "แอป production ทางการเงินรันบน Elastic Beanstalk ด้วย EC2 หลายตัวหลัง ALB ทีมต้องการ deploy version ใหม่โดยไม่มี downtime และ **จำนวน instance ที่รับ traffic ต้องไม่ลดลงระหว่าง deploy** ยอมให้มีค่าใช้จ่ายเพิ่มเล็กน้อยชั่วคราวระหว่างที่ deploy ควรเลือก deployment policy ใด?",
      "options": [
        "Rolling with additional batch ที่เพิ่ม batch ใหม่ขึ้นมาก่อนแล้วค่อยแทนที่ instance เดิมทีละ batch",
        "Rolling ที่ deploy ทีละ batch บน instance เดิมที่มีอยู่โดยไม่เพิ่มจำนวน instance ระหว่าง deploy",
        "All at once ที่ deploy version ใหม่ลงทุก instance พร้อมกันในครั้งเดียวเพื่อให้ deploy จบเร็วที่สุด",
        "Immutable ที่สร้างชุด instance ใหม่ทั้งหมดบน temporary Auto Scaling group แล้วย้ายเข้า group เดิมเมื่อ healthy"
      ],
      "answerIndex": 0,
      "explanation": "Rolling with additional batch เพิ่ม batch ใหม่ก่อน จึงรักษา capacity เต็มโดยไม่มี downtime ตรงกับเงื่อนไข · Rolling ทั่วไปลด capacity ระหว่าง batch ที่กำลัง update · All at once ทำให้ทุก instance หยุดรับงานพร้อมกันเกิด downtime · Immutable ไม่ลด capacity แต่สร้าง instance เท่าตัวทั้งชุด เกินกว่าค่าใช้จ่ายเพิ่มเล็กน้อยที่โจทย์กำหนด"
    },
    {
      "q": "ทีมดูแลระบบชำระเงินที่รันบน Elastic Beanstalk ต้องการ deploy version ใหม่ที่ rollback ได้เร็วและปลอดภัยที่สุด โดยห้ามมี instance สองเวอร์ชันผสมกันอยู่บน instance เดิม และยอมจ่ายค่า instance เพิ่มชั่วคราวกับรอ deploy นานขึ้นได้ เพราะการพลาดเพียงครั้งส่งผลต่อธุรกรรมจริง ควรเลือก deployment policy ใด?",
      "options": [
        "Rolling ที่ deploy ทีละ batch บน instance เดิม เพื่อประหยัดค่าใช้จ่ายและเวลาในแต่ละช่วงของ deploy",
        "Immutable ที่สร้าง instance ใหม่ทั้งหมดบน temporary Auto Scaling group ก่อนย้ายเข้า group หลักเมื่อ healthy",
        "All at once ที่ deploy ทุก instance พร้อมกันเพื่อให้ได้เวอร์ชันใหม่ทั้งระบบโดยเร็วที่สุด",
        "Rolling with additional batch ที่เพิ่ม batch ใหม่ก่อนแล้วแทนที่ทีละ batch เพื่อรักษา capacity ระหว่าง deploy"
      ],
      "answerIndex": 1,
      "explanation": "Immutable สร้าง instance ใหม่ทั้งชุดแยกจาก instance เดิม จึงไม่มีสองเวอร์ชันผสมบนเครื่องเดิม และ rollback ทำได้โดยทิ้ง instance ใหม่ แลกกับค่าใช้จ่ายและเวลาที่สูงกว่า · Rolling และ Rolling with additional batch ทำให้มีสองเวอร์ชันผสมระหว่างทาง และ rollback ต้อง deploy ย้อนทีละ batch · All at once เร็วแต่ไม่มี rollback ที่ปลอดภัยเพราะทุกเครื่องถูกแทนที่พร้อมกัน"
    },
    {
      "q": "ทีม dev ต้องการ deploy version ใหม่ไปยัง environment ทดสอบที่ใช้ Elastic Beanstalk เร็วที่สุดเท่าที่จะทำได้ และไม่ต้องการให้มีค่าใช้จ่ายเพิ่มจาก instance ชั่วคราวใด ๆ ระหว่าง deploy ทีมยอมรับได้ว่าระบบจะหยุดให้บริการชั่วขณะระหว่างการอัปเดต ควรเลือก deployment policy ใด?",
      "options": [
        "Immutable ที่สร้าง instance ชุดใหม่บน temporary Auto Scaling group ก่อนย้ายเข้า group เดิมเมื่อ healthy",
        "Rolling with additional batch ที่เพิ่ม batch ใหม่ก่อนเพื่อให้ระบบพร้อมใช้งานตลอดระหว่างการ deploy",
        "All at once ที่ deploy version ใหม่ลงทุก instance พร้อมกันในครั้งเดียว",
        "Traffic splitting ที่ส่ง traffic บางส่วนไปยังเวอร์ชันใหม่บน temporary Auto Scaling group เพื่อเฝ้าดูผลก่อน"
      ],
      "answerIndex": 2,
      "explanation": "All at once อัปเดตทุก instance พร้อมกันเร็วที่สุดและไม่มี instance เพิ่ม จึงไม่มีค่าใช้จ่ายเพิ่ม แต่มี downtime ซึ่งทีมรับได้ · Immutable และ Rolling with additional batch ต้องมี instance เพิ่มชั่วคราวจึงมีค่าใช้จ่ายและช้ากว่า · Traffic splitting ต้องมี temporary ASG และ ALB ที่ใช้แยก traffic จึงเพิ่มค่าใช้จ่ายและเวลาโดยไม่จำเป็นสำหรับ environment ทดสอบ"
    },
    {
      "q": "ทีมต้องการทดสอบเวอร์ชันใหม่ของแอป e-commerce ด้วย traffic จริงเพียงส่วนน้อยก่อน และให้ Elastic Beanstalk ติดตาม health ของเวอร์ชันใหม่แล้วค่อยย้าย traffic ไปยังเวอร์ชันใหม่ทั้งหมดโดยอัตโนมัติหากผ่านเกณฑ์ environment ใช้ Application Load Balancer อยู่แล้ว และทีมต้องการ deployment policy ที่มีให้ในตัว Elastic Beanstalk เอง ควรเลือกอะไร?",
      "options": [
        "Rolling update แบบ batch size 10% ที่เปลี่ยน instance ทีละ batch โดยตรวจ health ของแต่ละ batch เมื่อเปลี่ยนเสร็จ",
        "Blue/Green ด้วย Swap Environment URLs ที่ย้าย traffic ทั้งหมดไปยัง environment ใหม่ทันทีเมื่อการทดสอบเสร็จ",
        "Immutable ที่สร้าง Auto Scaling group ใหม่และย้าย instance เข้า group เดิมเมื่อ instance ใหม่ผ่าน health check",
        "Traffic splitting deployment policy ที่ส่งเปอร์เซ็นต์ traffic บางส่วนไปยังเวอร์ชันใหม่บน temporary Auto Scaling group"
      ],
      "answerIndex": 3,
      "explanation": "Traffic splitting ส่ง traffic บางส่วนไปยัง temporary ASG ที่มีเวอร์ชันใหม่ผ่าน ALB แล้วย้ายทั้งหมดเมื่อ health ผ่าน ตรงกับ canary ที่ต้องการ · Rolling batch 10% เปลี่ยนไปเรื่อยๆ ไม่ใช่ canary ที่ส่ง traffic จริงให้เวอร์ชันใหม่ก่อน · Swap URLs ย้าย traffic ทั้งหมดทันที ไม่มีช่วง canary และ Blue/Green ไม่ใช่ deployment policy ที่มีให้ใน dropdown · Immutable ไม่ได้ส่ง traffic บางส่วนไปหาเวอร์ชันใหม่ก่อนย้ายทั้งหมด"
    },
    {
      "q": "ทีมมี environment production ที่รันเวอร์ชันปัจจุบัน และต้องการเตรียม green environment ที่ใช้ version ใหม่เพื่อทดสอบให้เสร็จก่อน จากนั้นจะย้าย traffic ทั้งหมดไปยัง green ทันทีแบบ zero downtime และถ้ามีปัญหาต้องย้อนกลับได้ด้วยการสลับกลับ ผู้จัดการถามว่าทำได้โดยเลือก deployment policy จาก dropdown ของ environment เดิมหรือไม่ ข้อใดถูกต้อง?",
      "options": [
        "ทำไม่ได้จาก dropdown ต้องสร้าง environment ใหม่แล้วใช้ Swap Environment URLs (CNAME swap) ระหว่างสองชุด",
        "ทำได้ โดยเลือก Blue/Green จาก dropdown deployment policy ของ environment เดิม แล้วระบบจะสร้าง green ให้อัตโนมัติ",
        "ทำได้ โดยเลือก Immutable จาก dropdown เพราะ Immutable สร้าง environment ใหม่ทั้งชุดและสลับ URL ให้เมื่อ deploy จบ",
        "ทำไม่ได้ ต้อง clone environment แล้วใช้ All at once deploy ทับ environment เดิมเพื่อให้ได้ green ที่มีเวอร์ชันใหม่"
      ],
      "answerIndex": 0,
      "explanation": "Blue/Green ไม่มีใน dropdown ของ deployment policy ต้องสร้าง environment ใหม่ (green) แล้วใช้ **Swap Environment URLs** ให้ CNAME สลับกัน rollback คือสลับกลับ · Immutable สร้าง instance ใหม่ใน ASG เดียวกันของ environment ไม่ได้สร้าง environment ใหม่และไม่สลับ URL · การ clone แล้ว All at once ไม่ได้เก็บ environment เดิมให้ rollback และ All at once มี downtime ซึ่งขัดกับโจทย์"
    },
    {
      "q": "นักพัฒนาใหม่ต้องการสร้าง environment ทดสอบบน Elastic Beanstalk จากโค้ดในโฟลเดอร์ที่ยังไม่เคยผูกกับ environment ใด ๆ โดยต้อง deploy โค้ดปัจจุบันขึ้นไปด้วย และอยากดูสถานะสุขภาพ (health) ของ instance จากเทอร์มินัลใน pipeline CI ควรรันคำสั่ง EB CLI ตามลำดับใด?",
      "options": [
        "`eb create` แล้ว `eb init` แล้ว `eb deploy` และใช้ `eb status` เพื่อดู health ของ instance แต่ละตัว",
        "`eb init` แล้ว `eb create` ซึ่งจะ deploy โค้ดปัจจุบันให้ และใช้ `eb health` เพื่อดู health ของ instance",
        "`eb deploy` แล้ว `eb create` โดยไม่ต้องใช้ `eb init` และใช้ `eb logs` เพื่อดู health ของ instance",
        "`eb init` แล้ว `eb open` เพื่อสร้าง environment และ deploy โค้ดในคำสั่งเดียวพร้อมดูสถานะ instance"
      ],
      "answerIndex": 1,
      "explanation": "`eb init` ผูกโฟลเดอร์กับ application ก่อน จากนั้น `eb create` สร้าง environment พร้อม deploy โค้ดปัจจุบันให้ (`eb deploy` ใช้กับการ deploy รอบถัดไป) และ `eb health` แสดง health ของ instance ที่เหมาะกับ CI · `eb create` ก่อน `eb init` ไม่มี application ให้สร้าง environment ใส่ · `eb deploy` ก่อนมี environment ไม่มีเป้าหมาย และ `eb status` แสดงสถานะรวมของ environment ไม่ใช่ health รายละเอียดของ instance · `eb open` เปิดเว็บในเบราว์เซอร์ ไม่ได้สร้าง environment หรือ deploy โค้ด"
    },
    {
      "q": "environment ของ Elastic Beanstalk ที่รันแอปการเงินแสดงสถานะ **Yellow** ตั้งแต่ตอนบ่ายและ basic health ไม่บอกสาเหตุ ทีมต้องการดูเมตริกละเอียดรายตัว เช่น HTTP status code ที่ instance ตอบกลับ, latency ของ request และ CPU ของแต่ละ instance เพื่อหาสาเหตุ โดยไม่เปลี่ยน deployment policy และไม่ต้องติดตั้ง agent เอง ควรทำอย่างไร?",
      "options": [
        "เปิด X-Ray daemon ผ่าน option `aws:elasticbeanstalk:xray` เพื่อดู latency และ HTTP status ของแต่ละ request",
        "เปลี่ยน deployment policy เป็น Immutable เพื่อให้ instance ใหม่รายงาน health ละเอียดขึ้นทุกครั้งที่ deploy",
        "เปิด Enhanced Health Reporting ของ environment เพื่อให้ได้ข้อมูลสุขภาพเชิงลึกรายตัว",
        "ตั้ง lifecycle policy ของ application version ให้เก็บ log ของ version แต่ละตัวไว้ใน S3 เพื่อวิเคราะห์ย้อนหลัง"
      ],
      "answerIndex": 2,
      "explanation": "**Enhanced Health Reporting** รายงาน HTTP status, latency, CPU และเมตริกรายตัวของ instance และ environment ได้โดยไม่ต้องติดตั้ง agent เอง · X-Ray daemon ให้ trace ของ request ซึ่งเป็นเครื่องมือ tracing ไม่ใช่ตัวรายงาน health ของ instance ทั้งชุด · Immutable เปลี่ยนวิธี deploy ไม่ได้เพิ่มการรายงาน health · lifecycle policy จัดการการเก็บ application version ไม่ได้บันทึกเมตริกระหว่างการทำงาน"
    },
    {
      "q": "ทีมพยายาม deploy เวอร์ชันใหม่ของแอปบน Elastic Beanstalk แต่ล้มเหลวทุกครั้งด้วยข้อความว่าจำนวน application version ใน Region นี้ถึงขีดจำกัดแล้ว ทีมมี application หลายตัวใช้ Region เดียวกันและ upload version บ่อยมาก ทีมต้องการให้เรื่องนี้ **ไม่เกิดซ้ำโดยอัตโนมัติ** โดยไม่ต้องไปลบ version ด้วยมือทุกครั้ง ควรทำอย่างไร?",
      "options": [
        "เปิด Enhanced Health Reporting เพื่อให้ Elastic Beanstalk ลบ application version ที่ไม่ healthy ออกจากระบบโดยอัตโนมัติ",
        "ตั้ง S3 lifecycle rule บน bucket ของ Elastic Beanstalk ให้ลบ source bundle เก่า เพื่อให้ version ใหม่ถูกสร้างได้ทันที",
        "เปลี่ยน deployment policy เป็น Immutable เพื่อไม่ให้ Elastic Beanstalk สร้าง application version ใหม่ระหว่าง deploy",
        "ตั้ง Application Version Lifecycle Policy ให้ลบ version เก่าตามจำนวนรวมหรืออายุที่กำหนด"
      ],
      "answerIndex": 3,
      "explanation": "**Application Version Lifecycle Policy** ลบ version เก่าตามจำนวนหรืออายุอัตโนมัติทุกครั้งที่มี version ใหม่ โดยไม่ลบ version ที่ environment ใช้อยู่ · Enhanced Health Reporting ไม่มีฟีเจอร์ลบ version ตามสุขภาพ · S3 lifecycle rule ลบไฟล์ใน bucket แต่ quota ที่ชนนับจาก version ที่ Elastic Beanstalk จัดการ จึงยังชนเหมือนเดิม และอาจทำให้ version ที่เหลือกู้คืนไม่ได้ · Immutable ยังสร้าง version ใหม่ทุกครั้งที่ upload โค้ดใหม่"
    },
    {
      "q": "ทีมตั้ง Application Version Lifecycle Policy ให้ลบ version เก่าเมื่อจำนวนเกิน 200 รายการ ผู้ดูแลกังวลว่าเมื่อ version ถูกลบออกจาก Elastic Beanstalk แล้ว source bundle ที่อยู่ใน S3 จะถูกลบไปด้วย จนกู้ version เก่ามาใช้ซ้ำไม่ได้เมื่อต้องการย้อนกลับในอนาคต ข้อใดอธิบายพฤติกรรม default ของ policy นี้ได้ถูกต้อง?",
      "options": [
        "default คือเก็บ source bundle ใน S3 ไว้ และเลือกเปิดตัวเลือกให้ลบ bundle ด้วยได้เป็นทางเลือก",
        "default คือลบ source bundle ใน S3 ทันทีที่ version ถูกลบออกจาก Elastic Beanstalk เพื่อประหยัดพื้นที่ของ bucket",
        "ลบ source bundle ใน S3 ไม่ได้เลย เพราะ Elastic Beanstalk ไม่มีสิทธิ์ลบ object ใน bucket ที่ตัวเองสร้างไว้",
        "ลบ source bundle ใน S3 เฉพาะ version ที่ environment กำลังใช้อยู่ในขณะนั้นเท่านั้น ส่วน version อื่นจะคงไว้ถาวร"
      ],
      "answerIndex": 0,
      "explanation": "default ของ lifecycle policy คือ **เก็บ source bundle ไว้ใน S3** เพื่อกันข้อมูลหาย และผู้ดูแลเลือกเปิดให้ลบ bundle ด้วยได้เมื่อต้องการ · การลบ bundle ทันทีเป็นค่าที่ต้องเลือกเอง ไม่ใช่ default · Elastic Beanstalk มีสิทธิ์ลบผ่าน service role ที่ระบุใน policy ไม่ได้ถูกห้าม · version ที่ environment ใช้อยู่ไม่ถูกลบจาก policy แต่ไม่ได้หมายความว่า version อื่นคงอยู่ถาวรโดยตรงจาก default"
    },
    {
      "q": "แอปบน Elastic Beanstalk ต้องมี SQS queue สำหรับงานพื้นหลังและ CloudWatch alarm ที่แจ้งเตือนเมื่อความยาวคิวสูง ทีมต้องการเก็บการตั้งค่าเหล่านี้ไว้ใน source code (version control) และต้องการให้ resource ถูกสร้างพร้อมกับ environment ทุกครั้งที่ environment ถูกสร้างใหม่ โดยไม่ต้องแก้ CloudFormation stack ที่ Elastic Beanstalk สร้างเองด้วยมือ ควรทำอย่างไร?",
      "options": [
        "เพิ่มไฟล์ `cron.yaml` ที่ root ของ source bundle แล้วประกาศ SQS queue และ alarm ภายใต้ key `Resources`",
        "เพิ่มไฟล์ใน `.ebextensions/` ที่มี key `Resources` เขียนด้วยรูปแบบของ CloudFormation",
        "เพิ่มไฟล์ `Dockerrun.aws.json` ที่ประกาศ SQS queue และ alarm ในส่วน `Resources` เพื่อให้ Elastic Beanstalk สร้างให้ตอนเริ่มต้น",
        "แก้ CloudFormation stack ชื่อ `awseb-e-xxxx-stack` ที่ Elastic Beanstalk สร้างไว้โดยตรงใน console เพื่อเพิ่ม resource ใหม่"
      ],
      "answerIndex": 1,
      "explanation": "`.ebextensions/*.config` รองรับ key `Resources` ที่ใช้ syntax ของ CloudFormation ทำให้เพิ่ม SQS และ CloudWatch alarm ได้ใน version control และสร้างพร้อม environment · `cron.yaml` ใช้กำหนด periodic task ไม่ใช่ที่ประกาศ resource · `Dockerrun.aws.json` ใช้ระบุ container ไม่ได้ merge key `Resources` · การแก้ stack ที่ EB สร้างโดยตรงทำให้เกิด drift และ EB อาจเขียนทับได้ จึงขัดกับข้อกำหนดของโจทย์"
    },
    {
      "q": "ทีมประกาศ DynamoDB table สำหรับเก็บข้อมูลลูกค้า production ไว้ในไฟล์ `.ebextensions` ของ environment หนึ่ง ต่อมาทีมสร้าง environment ใหม่ขึ้นมาแทนและ terminate environment เดิมตามแผนการย้ายระบบ ผู้ดูแลพบว่าข้อมูลลูกค้าหายไปพร้อม table ทีมควรออกแบบใหม่อย่างไรเพื่อไม่ให้เกิดซ้ำ?",
      "options": [
        "table ยังคงอยู่เพราะ Elastic Beanstalk ไม่ลบ resource ประเภทฐานข้อมูลที่สร้างผ่าน `.ebextensions` ตอน terminate environment",
        "table ถูกลบเพราะ environment ถูก terminate จึงควรย้ายการประกาศ table ไปไว้ในไฟล์ `cron.yaml` ที่ root ของ source bundle",
        "table ถูกลบไปพร้อม environment เพราะ resource ที่สร้างผ่าน `.ebextensions` ผูกกับ environment จึงควรแยก table ไปไว้ใน CloudFormation stack ของตัวเอง",
        "table ยังคงอยู่ แต่ต้องลบเองจาก DynamoDB console ก่อน Elastic Beanstalk จะยอมให้ terminate environment นั้นได้"
      ],
      "answerIndex": 2,
      "explanation": "resource ที่สร้างผ่าน `.ebextensions` เป็นส่วนหนึ่งของ CloudFormation stack ของ environment จึงถูกลบเมื่อ terminate ทำให้ข้อมูลลูกค้าหายได้ ควรแยกข้อมูลสำคัญไปไว้ใน stack ของตัวเองที่วงจรชีวิตไม่ผูกกับ environment · การอ้างว่า EB ไม่ลบ DynamoDB ไม่ตรงกับพฤติกรรมของ stack · `cron.yaml` ใช้กำหนด periodic task ไม่ควรเป็นที่ประกาศ database · การลบด้วยตนเองก่อน terminate ไม่ใช่เงื่อนไขของ Elastic Beanstalk และยังไม่ได้แก้โครงสร้างที่ทำให้ข้อมูลหาย"
    },
    {
      "q": "environment ที่ทีมใช้ทดสอบมี RDS database ที่สร้างอยู่ **ภายใน** Elastic Beanstalk environment โดยตรง โปรเจกต์ใกล้จบและทีมจะ terminate environment นี้ แต่ต้องการเก็บข้อมูลในฐานข้อมูลไว้เพื่อใช้วิเคราะห์ต่อ ผู้ดูแลควรตั้งค่าอะไรใน database ก่อนสั่ง terminate เพื่อให้ข้อมูลไม่หายไปพร้อม environment?",
      "options": [
        "clone environment ก่อน terminate เพื่อให้ข้อมูล RDS ถูกคัดลอกไปยัง environment ใหม่ที่สร้างจาก clone นั้น",
        "สลับ CNAME ไปยัง environment อื่นก่อน terminate เพราะ RDS จะย้ายไปยัง environment ใหม่โดยอัตโนมัติเมื่อ URL ถูกสลับ",
        "terminate environment ได้เลย เพราะ RDS ที่อยู่ภายใน environment จะถูกเก็บไว้เป็นค่า default ของบริการ",
        "ตั้ง database deletion policy เป็น Retain หรือ Snapshot แล้ว apply ให้เสร็จก่อนสั่ง terminate environment"
      ],
      "answerIndex": 3,
      "explanation": "การตั้ง **database deletion policy** เป็น Retain หรือ Snapshot และ apply ให้เสร็จก่อน terminate ทำให้ฐานข้อมูลไม่หายพร้อม environment · การ clone คัดลอกเฉพาะ configuration และ resource ไม่คัดลอกข้อมูล RDS · การสลับ CNAME เปลี่ยนเพียง URL ไม่ได้ย้าย database · RDS ที่สร้างภายใน environment ไม่ได้ถูกเก็บไว้เป็น default และ terminate จะลบตาม policy ที่ตั้งไว้ ซึ่งถ้าเป็น Delete ข้อมูลจะหาย"
    },
    {
      "q": "ทีมต้องการ decouple RDS ออกจาก environment production ที่ใช้ database policy เป็น Delete โดยไม่ให้ข้อมูลเสียหาย ผู้ดูแลเสนอให้เปลี่ยน deletion policy เป็น Retain และกดปุ่ม decouple database ในครั้งเดียวเพื่อให้เสร็จเร็วขึ้น ข้อใดเป็นลำดับขั้นตอนที่ถูกต้องเพื่อความปลอดภัยของข้อมูล?",
      "options": [
        "apply deletion policy เป็น Retain ให้เสร็จก่อนแล้วค่อยทำ decouple เป็นรอบแยกต่างหาก",
        "เปลี่ยน deletion policy และทำ decouple พร้อมกันในครั้งเดียวได้ เพราะ Elastic Beanstalk ใช้ policy ใหม่ทันทีในการ decouple",
        "ทำ decouple ก่อนโดยไม่ต้องสนใจ deletion policy เพราะ Elastic Beanstalk จะ snapshot database ให้โดยอัตโนมัติเสมอ",
        "ลบ environment เดิมแล้วสร้างใหม่ เพราะปุ่ม decouple database ไม่รองรับ environment ที่ใช้งาน production แล้ว"
      ],
      "answerIndex": 0,
      "explanation": "ต้อง apply deletion policy เป็น Retain ให้มีผลก่อน แล้วค่อยกด decouple อีกรอบ เพราะถ้าทำพร้อมกัน EB จะใช้ policy เดิมที่ยัง active ซึ่งเป็น Delete และอาจทำให้ database หาย · decouple ก่อนโดยไม่ตั้ง policy จะไม่มี snapshot อัตโนมัติ และ database ถูกลบได้ตามค่าเดิม · ลบ environment แล้วสร้างใหม่เสี่ยงข้อมูลหายและไม่จำเป็น เพราะปุ่ม decouple ใช้ได้กับ environment production โดยไม่กระทบ environment"
    },
    {
      "q": "ทีมใช้ Elastic Beanstalk environment ที่ถูกสร้างด้วย Classic Load Balancer และแอปต้องการ routing ตาม path เช่น `/api` กับ `/web` ซึ่งต้องใช้ Application Load Balancer ทีมต้องเปลี่ยนชนิด load balancer ให้ได้โดย**ไม่มี downtime** และให้ผู้ใช้ยังเข้าถึงด้วย URL เดิมได้ ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน load balancer type ในหน้า Configuration ของ environment เดิมแล้ว apply การตั้งค่าโดยไม่ต้องสร้าง environment ใหม่",
        "สร้าง environment ใหม่ที่ใช้ ALB แล้วสลับ CNAME ระหว่าง environment เดิมกับใหม่",
        "clone environment เดิมแล้วเลือก ALB ตอน clone เพื่อให้ได้ environment ใหม่ที่มี load balancer ตามที่ต้องการ",
        "ใช้ `eb deploy` กับ source bundle ที่มีไฟล์ `.ebextensions` ระบุ ALB แล้วให้ Elastic Beanstalk เปลี่ยนชนิด load balancer ให้เอง"
      ],
      "answerIndex": 1,
      "explanation": "ชนิด load balancer (Classic/ALB/NLB) กำหนดตอนสร้าง environment เปลี่ยนภายหลังไม่ได้ จึงต้องสร้าง environment ใหม่ที่ใช้ ALB แล้วสลับ CNAME เพื่อให้ URL เดิมชี้ไปที่ environment ใหม่โดยไม่มี downtime · การเปลี่ยนค่าใน Configuration ของ environment เดิมไม่สามารถเปลี่ยนชนิด load balancer ได้ · clone ได้ load balancer ชนิดเดิมจาก environment ที่คัดลอกมา · `eb deploy` ส่งโค้ดเท่านั้น และ `.ebextensions` ไม่เปลี่ยนชนิด load balancer ของ environment ที่มีอยู่"
    },
    {
      "q": "ทีมต้องการ staging environment ที่ **เหมือน production** ทั้ง instance type, environment variables และ security group เพื่อทดสอบ regression และคาดว่าต้องมีข้อมูลเหมือนกันด้วย ผู้จัดการถามว่าเมื่อใช้ clone ของ environment production ข้อมูลใน RDS ของ production จะถูกคัดลอกไปยัง staging ด้วยหรือไม่ เพื่อเตรียมข้อมูลทดสอบ ข้อใดถูกต้อง?",
      "options": [
        "clone คัดลอกทั้ง configuration และข้อมูลใน RDS ของ production ไปยัง staging โดยอัตโนมัติ ทำให้ staging เหมือนกันทุกประการ",
        "clone คัดลอกเฉพาะ application version โดยไม่คัดลอก instance type หรือ environment variables ซึ่งต้องตั้งค่าใหม่เอง",
        "clone คัดลอก configuration และ resource ของ environment แต่ไม่คัดลอกข้อมูลใน RDS ของ production",
        "clone คัดลอกข้อมูล RDS ให้ staging ก็ต่อเมื่อ production เปิด Multi-AZ ไว้ เพราะ replica จะถูกใช้เป็นต้นทางของการคัดลอก"
      ],
      "answerIndex": 2,
      "explanation": "clone คัดลอก configuration ได้แก่ instance type, environment variables, security group และ resource ที่ประกาศไว้ แต่ไม่คัดลอกข้อมูลใน RDS ดังนั้นต้องหาวิธีเตรียมข้อมูลทดสอบแยก เช่น snapshot หรือ restore ด้วยตนเอง · การอ้างว่า clone คัดลอกข้อมูล RDS ไม่ถูกต้อง · clone คัดลอกทั้ง configuration ไม่ใช่แค่ application version · Multi-AZ ไม่เกี่ยวกับการคัดลอกข้อมูลผ่าน clone"
    },
    {
      "q": "ทีมเปิด HTTPS ให้ Elastic Beanstalk environment ที่มี Application Load Balancer โดยใช้ certificate จากบริการจัดการใบรับรองของ AWS และตั้ง redirect HTTP ไป HTTPS หลังตั้งค่าเสร็จ health ของ environment กลายเป็น **Red** ทั้งที่แอปทำงานปกติเมื่อเรียกจากเบราว์เซอร์ผ่าน HTTPS ข้อใดเป็นสาเหตุที่น่าจะเป็นมากที่สุด?",
      "options": [
        "certificate ถูกผูกกับ listener พอร์ต 443 ของ ALB ซึ่งทำให้ instance ถูกมองว่า unhealthy เพราะ health check ไม่ผ่าน TLS",
        "certificate ต้องติดตั้งบน EC2 instance แต่ละตัวเอง ไม่ใช่ที่ ALB จึงทำให้ health check ที่ส่งเข้า instance ล้มเหลว",
        "ALB ไม่รองรับการ redirect จาก HTTP ไป HTTPS จึงต้องเปิด Elastic IP ให้ instance เพื่อให้ health check เข้าถึงได้",
        "health check path ตอบ redirect แทนที่จะตอบ 200 เมื่อเปิด redirect จาก HTTP ไป HTTPS"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อเปิด redirect HTTP → HTTPS ถ้า health check path ตอบ redirect (เช่น 301) แทน 200 ALB จะถือว่า instance ไม่ healthy ทำให้ environment เป็น Red ทั้งที่แอปปกติ · certificate ที่ listener 443 เป็นการตั้งค่าที่ถูกต้องและ health check ของ instance ไม่ได้เข้าผ่าน TLS ในกรณีนี้ · certificate ที่ ALB จัดการ ไม่จำเป็นต้องติดตั้งบน EC2 · ALB รองรับ redirect และ Elastic IP ไม่เกี่ยวกับ health check ของ ALB"
    },
    {
      "q": "ทีมใช้ Elastic Beanstalk แบบ single instance สำหรับ environment dev ซึ่งไม่มี load balancer และต้องการเปิด HTTPS ให้เรียกเข้าที่ instance โดยตรง โดยไม่เพิ่ม load balancer เพื่อประหยัดค่าใช้จ่าย ข้อใดคือสิ่งที่ต้องทำเพื่อให้ HTTPS ทำงานกับ single instance?",
      "options": [
        "เปิดพอร์ต 443 ใน security group ของ instance และตั้ง proxy หรือ web server ที่ instance เองให้จัดการ TLS",
        "เปิดเฉพาะ listener พอร์ต 443 บน ALB ที่ Elastic Beanstalk สร้างให้อัตโนมัติสำหรับ environment แบบ single instance",
        "ใส่ ACM certificate ที่ระดับ environment แล้ว Elastic Beanstalk จะ terminate TLS ที่ instance ให้โดยไม่ต้องตั้ง proxy",
        "เปลี่ยนเป็น Classic Load Balancer เพราะ environment แบบ single instance รองรับ HTTPS ได้ก็ต่อเมื่อมี load balancer เท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "environment แบบ single instance ไม่มี load balancer ดังนั้นต้องเปิดพอร์ต 443 ใน security group ของ instance และตั้ง proxy บน instance เพื่อจัดการ TLS เอง · การเปิด listener บน ALB ไม่ได้มี ALB ใน environment นี้ · การใส่ certificate ที่ระดับ environment ไม่ได้ทำให้ instance terminate TLS ให้โดยอัตโนมัติ · การเพิ่ม Classic Load Balancer ขัดกับเป้าหมายประหยัดค่าใช้จ่ายของทีม และ single instance ยังไม่ใช่ข้อจำกัดที่ทำให้รองรับ HTTPS ไม่ได้"
    },
    {
      "q": "ทีมใช้ platform Amazon Linux 2023 ของ Elastic Beanstalk และต้องการรันสคริปต์ก่อนและหลัง deploy (prebuild, predeploy, postdeploy) รวมทั้งปรับ config ของ nginx ที่เป็น web server หน้าแอป ทีมได้ลองใช้ไฟล์ใน `.ebextensions` แล้วแต่ต้องการวิธีที่เป็นแนวทางแนะนำสำหรับ platform รุ่นนี้ ควรใช้โครงสร้างใดเพิ่มเติมจาก `.ebextensions`?",
      "options": [
        "ไฟล์ `cron.yaml` ที่ root ของ source bundle ซึ่งกำหนด hook ให้รันสคริปต์ก่อนและหลังการ deploy แต่ละครั้ง",
        "directory `.platform/` ที่มี platform hooks สำหรับ prebuild, predeploy, postdeploy และ config ของ web server",
        "directory `.elasticbeanstalk/` ที่ EB CLI สร้างไว้จากคำสั่ง `eb init` เพื่อเก็บ hook และ config ของ web server",
        "ไฟล์ `Dockerrun.aws.json` ที่ระบุ command สำหรับ prebuild และ postdeploy เพื่อรันบน container ของแอป"
      ],
      "answerIndex": 1,
      "explanation": "สำหรับ platform Amazon Linux 2023 (และ Amazon Linux 2 รุ่นก่อนหน้า) directory **`.platform/`** รองรับ platform hooks (prebuild, predeploy, postdeploy) และ config ของ nginx ได้ตรงตามโจทย์ ซึ่งเป็นแนวทางแนะนำเสริมจาก `.ebextensions` · `cron.yaml` กำหนด periodic task ไม่ใช่ hook ของ deploy · `.elasticbeanstalk/` เก็บ config ของ EB CLI ในเครื่องนักพัฒนา ไม่อยู่ใน source bundle ที่ instance ใช้ · `Dockerrun.aws.json` ใช้กับ platform Docker และไม่ได้กำหนด hook ของ platform Amazon Linux"
    },
    {
      "q": "แอป Python บน Elastic Beanstalk มี `requirements.txt` ที่มี dependency หลายสิบตัวและ deploy ช้ามาก เพราะทุก instance ต้องดาวน์โหลดและติดตั้ง dependency เองทุกครั้งที่ deploy ทีมต้องการทำให้ deploy เร็วขึ้นโดยปรับที่ขั้นตอน package ของแอปเอง โดยไม่เปลี่ยน deployment policy และไม่เพิ่มจำนวน instance ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน deployment policy เป็น Immutable เพื่อให้ instance ใหม่ที่ถูกสร้างใช้ dependency ที่ติดตั้งค้างไว้ได้เร็วกว่าเดิม",
        "เพิ่ม batch size ของ Rolling เป็น 100% เพื่อให้ทุก instance ติดตั้ง dependency พร้อมกันในรอบเดียวและลดเวลารวม",
        "bundle dependency ไปด้วยในแพ็กเกจ zip ก่อน upload เพื่อให้ instance ไม่ต้องดาวน์โหลดและติดตั้งใหม่ทั้งหมด",
        "ย้าย source bundle ไปยัง S3 bucket ใน Region ที่ใกล้ instance มากขึ้นเพื่อให้การดาวน์โหลด dependency ใช้เวลาน้อยลง"
      ],
      "answerIndex": 2,
      "explanation": "การ bundle dependency ไว้ในแพ็กเกจ zip ทำให้ instance ไม่ต้อง resolve และดาวน์โหลดเองทุกครั้ง จึง deploy เร็วขึ้นโดยปรับที่ขั้นตอน package ตามโจทย์ · Immutable ต้องสร้าง instance ใหม่ทั้งชุดและยังติดตั้ง dependency ใหม่ทุกครั้ง ทำให้ช้าขึ้น · การเพิ่ม batch size ไม่ลดเวลาติดตั้ง dependency ของแต่ละ instance และทำให้ capacity หายไปมาก · การย้าย bucket ไม่เปลี่ยนว่า instance ต้องติดตั้ง dependency ตามไฟล์ requirements"
    },
    {
      "q": "ทีมต้องรัน Haskell application บน Elastic Beanstalk ซึ่งไม่มี managed platform ที่รองรับภาษานี้โดยตรง แต่ทีมต้องการให้ Elastic Beanstalk ยังคงสร้าง environment, จัดการ scaling และ deploy ให้เหมือน platform อื่นได้ตามปกติ โดยต้องควบคุมให้ instance มี runtime และ dependency ที่ทีมต้องการครบตั้งแต่เริ่มต้น และ **ต้องใช้ฟีเจอร์ที่ Elastic Beanstalk ยังรองรับอยู่ในปัจจุบัน** ควรทำอย่างไร?",
      "options": [
        "ใช้ Single Container Docker platform พร้อม `Dockerrun.aws.json` รุ่น 2 โดยไม่ต้องมี Dockerfile เพราะ Elastic Beanstalk จะติดตั้ง runtime ให้เอง",
        "สร้าง Custom Platform ด้วย Packer โดยกำหนดใน `platform.yaml` แล้วสร้าง AMI ให้ environment ใช้ต่อ",
        "ใช้ `.ebextensions` ติดตั้ง Haskell runtime บน platform Node.js ที่มีอยู่เดิมทุกครั้งที่ deploy เพื่อให้ทำงานได้",
        "ใช้ Docker platform แบบ single container พร้อม Dockerfile ที่ติดตั้ง Haskell runtime และ dependency แล้ว deploy ตามปกติ"
      ],
      "answerIndex": 3,
      "explanation": "Docker platform ให้ทีมกำหนด runtime และ dependency เองใน Dockerfile แล้ว Elastic Beanstalk ยังสร้าง environment, scaling และ deploy ให้ตามปกติ · Docker แบบไม่มี Dockerfile/image ไม่มีใครติดตั้ง runtime ให้ เพราะ Elastic Beanstalk ไม่ได้ติดตั้งให้เอง · Custom Platform (Packer + `platform.yaml`) เป็นฟีเจอร์ที่ถูก retire แล้ว Elastic Beanstalk ไม่รองรับ custom platform อีกต่อไป · ติดตั้ง runtime ด้วย `.ebextensions` ทุกครั้งที่ deploy ช้าและไม่น่าเชื่อถือ และ Node.js platform ไม่ได้มี Haskell อยู่ในตัว"
    }
  ]
};

export default topic;
