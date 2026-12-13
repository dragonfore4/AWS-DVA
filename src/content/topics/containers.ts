import type { Topic } from "../types";

const topic: Topic = {
  "slug": "containers",
  "no": "13",
  "title": "Containers — ECS, ECR & EKS",
  "subtitle": "ECS, ECR, Fargate & EKS",
  "category": "compute",
  "icon": "Container",
  "summary": "ECS task definition, Fargate vs EC2, task role, auto scaling, ECR, EKS, Copilot",
  "readMin": 11,
  "sections": [
    {
      "id": "overview-docker-ecs",
      "no": "01",
      "title": "ภาพรวม Docker & Amazon ECS",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ก่อนเข้าเรื่อง container บน AWS ต้องเข้าใจว่า **Docker** คือ platform สำหรับ run application แบบ **containers** โดย container จะ run บน **Docker daemon** บน host ใดก็ได้ ทำให้ deploy ได้สม่ำเสมอ (predictable) ไม่ว่าจะ machine ไหน ต่างจาก **Virtual Machines (VM)** ตรงที่ container **share kernel** ของ host เดียวกัน จึงเบากว่า เร็วกว่า ใช้ resource น้อยกว่า"
        },
        {
          "type": "paragraph",
          "text": "**Amazon ECS (Elastic Container Service)** คือ container orchestration service ของ AWS ที่ช่วย launch Docker containers ให้เรา โดยมี **launch types** หลัก 2 แบบที่ต้องแยกให้ออกในข้อสอบคือ **EC2 Launch Type** และ **Fargate**"
        },
        {
          "type": "subCard",
          "title": "EC2 Launch Type",
          "desc": "เราต้อง provision และ manage **EC2 instances** เอง (infrastructure ของเราเอง) แต่ละ EC2 instance ต้อง run **ECS Agent** เพื่อ register เข้ากับ ECS Cluster จากนั้น AWS จะ start/stop containers ให้ เหมาะกับงานที่ต้องการ control ระดับ instance"
        },
        {
          "type": "subCard",
          "title": "Fargate Launch Type",
          "desc": "เป็นแบบ **serverless** ไม่ต้อง provision หรือ manage EC2 instances เลย แค่กำหนด **task definition** (CPU/RAM) แล้ว AWS จะ run container ให้ตาม spec การ scale ก็แค่เพิ่มจำนวน **tasks** ไม่ต้องเพิ่ม instance"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เมื่อโจทย์เน้นคำว่า **no infrastructure to manage / serverless / simplest** สำหรับ container ให้เลือก **Fargate** เกือบทุกครั้ง ส่วน EC2 launch type จะเลือกเมื่อโจทย์ต้องการ control instance, ใช้ GPU แบบเฉพาะ, หรือ optimize cost ด้วย Reserved/Spot instances",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "ecs-network-service",
      "no": "02",
      "title": "ECS Network Modes, Service & Task Roles บน EC2",
      "blocks": [
        {
          "type": "heading",
          "text": "Network Modes"
        },
        {
          "type": "bulletList",
          "items": [
            "**awsvpc**: task ได้ **ENI และ private IP ของตัวเอง** (Fargate ใช้ **awsvpc เท่านั้น**) แนะนำให้ใช้",
            "**bridge**: ใช้ Docker virtual network ในแต่ละ instance (default บน Linux EC2)",
            "**host**: ใช้ network ของ instance ตรง ๆ  |  **none**: ไม่มี network ภายนอก"
          ]
        },
        {
          "type": "heading",
          "text": "ECS Service vs Standalone Task"
        },
        {
          "type": "bulletList",
          "items": [
            "**Service** รักษา **desired count** ของ task และ **แทนที่ task ที่ล้ม** อัตโนมัติ (ต่อ ALB ได้) ส่ง **standalone task** (RunTask) รันครั้งเดียวและไม่ถูกแทนที่",
            "**Replica**: ระบุจำนวน task  |  **Daemon**: รัน task 1 ตัวต่อ container instance (เช่น agent เก็บ log/metrics)"
          ]
        },
        {
          "type": "heading",
          "text": "Task IAM Role บน EC2 launch type"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องตั้ง **`ECS_ENABLE_TASK_IAM_ROLE=true`** ใน `/etc/ecs/ecs.config` (ผ่าน user data) เพื่อให้ task ใช้ **Task Role** ได้",
            "`ECS_CLUSTER=<name>` ใน `ecs.config` ใช้ผูก instance เข้า cluster"
          ]
        }
      ]
    },
    {
      "id": "ecs-auto-scaling",
      "no": "03",
      "title": "ECS Service Auto Scaling",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**ECS Service Auto Scaling** หมายถึงการเพิ่ม/ลดจำนวน **ECS Tasks** อัตโนมัติ โดยใช้ **AWS Application Auto Scaling** (คนละตัวกับ EC2 Auto Scaling) สังเกตคำว่า service auto scaling = scale tasks"
        },
        {
          "type": "heading",
          "text": "Metrics ที่ใช้ scale ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**ECS Service Average CPU Utilization**",
            "**ECS Service Average Memory Utilization** — scale ตาม RAM",
            "**ALB Request Count Per Target** — metric จาก ALB"
          ]
        },
        {
          "type": "subCard",
          "title": "Target Tracking Scaling",
          "desc": "scale โดยตั้ง **target value** ของ CloudWatch metric (เช่น keep CPU ที่ 60%) ระบบจะปรับจำนวน task เองให้ถึง target — ง่ายและนิยมที่สุด"
        },
        {
          "type": "subCard",
          "title": "Step Scaling",
          "desc": "scale ตาม **CloudWatch Alarm** เป็นขั้น ๆ (steps) เช่น CPU > 70% เพิ่ม 2 task, > 90% เพิ่ม 4 task ให้ control ละเอียดกว่า"
        },
        {
          "type": "subCard",
          "title": "Scheduled Scaling",
          "desc": "scale ตาม **เวลา/ตารางที่กำหนดล่วงหน้า** เหมาะเมื่อรู้ pattern การใช้งานแน่นอน เช่น traffic พุ่งทุกวันเวลา 9 โมง"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "การ scale **tasks** (ECS Service Auto Scaling) ไม่ได้ scale **EC2 instances** อัตโนมัติให้ด้วย! บน EC2 launch type ต้อง scale capacity ของ instance แยกต่างหาก โดยใช้ **ECS Cluster Capacity Providers** (แนะนำ, จัดการ scaling ของ ASG ให้อัตโนมัติ) หรือ Auto Scaling Group scaling ปกติ ส่วน **Fargate** ไม่มีปัญหานี้เพราะ serverless",
          "title": "กับดักข้อสอบ (EC2 launch type)"
        }
      ]
    },
    {
      "id": "ecs-rolling-update",
      "no": "04",
      "title": "ECS Rolling Updates & Deployment Strategies",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เมื่อ update **ECS Service** (เช่น เปลี่ยน task definition revision ใหม่) ค่า default ของ deployment คือ **rolling update** (deployment controller = `ECS`) ที่ service scheduler ค่อย ๆ แทน task เก่าด้วย task ใหม่ ปริมาณ task ที่เพิ่ม/ลดคุมด้วย 2 พารามิเตอร์ใน `deploymentConfiguration`"
        },
        {
          "type": "comparison",
          "headers": [
            "พารามิเตอร์",
            "ความหมาย",
            "Default (replica service)"
          ],
          "rows": [
            [
              "minimumHealthyPercent",
              "ขอบล่างของจำนวน task ที่ต้อง RUNNING/healthy ระหว่าง deploy (% ของ desiredCount, ปัดขึ้น)",
              "100%"
            ],
            [
              "maximumPercent",
              "ขอบบนของจำนวน task ที่ RUNNING + PENDING ระหว่าง deploy (% ของ desiredCount, ปัดลง)",
              "200%"
            ]
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "ตัวอย่าง: desiredCount=4, min=50%, max=100% -> หยุด task เก่าได้ 2 ตัวก่อนเริ่ม task ใหม่ 2 ตัว (**ไม่ต้องใช้ capacity เพิ่ม** แต่ capacity ลดลงชั่วคราว)",
            "ตัวอย่าง: desiredCount=4, min=100%, max=200% -> เปิด task ใหม่ได้ 4 ตัวก่อนปิดของเก่า (**capacity ไม่ลด** แต่ต้องมีทรัพยากรรองรับ 2 เท่า)",
            "บน **EC2 launch type** ถ้า instance ไม่มีที่ว่างพอสำหรับ task เพิ่ม ต้องใช้ min ต่ำลง (หรือเพิ่ม capacity) ไม่เช่นนั้น deployment ติด; **Fargate** ไม่มีปัญหานี้"
          ]
        },
        {
          "type": "heading",
          "text": "ตรวจจับ deployment ที่ล้มเหลว"
        },
        {
          "type": "bulletList",
          "items": [
            "**Deployment circuit breaker** (`deploymentCircuitBreaker: {enable, rollback}`) — ถ้า task ใหม่ start ไม่สำเร็จซ้ำ ๆ จะตีว่า deployment failed และ **rollback ไปยัง deployment ล่าสุดที่สำเร็จ** อัตโนมัติ (ใช้ได้กับ rolling update เท่านั้น)",
            "**CloudWatch alarms** (`deploymentConfiguration.alarms`) — ให้ deployment fail/rollback เมื่อ alarm ของ application metric เข้า ALARM",
            "ใช้ร่วมกันได้ — ตัวไหนเข้าเงื่อนไขก่อนจะทำให้ deployment fail"
          ]
        },
        {
          "type": "heading",
          "text": "Deployment strategies อื่น"
        },
        {
          "type": "bulletList",
          "items": [
            "ปัจจุบัน ECS controller รองรับ strategy **`ROLLING`, `BLUE_GREEN`, `LINEAR`, `CANARY`** (ตั้งผ่าน `deploymentConfiguration.strategy`) — blue/green ต้องใช้ load balancer (ALB/NLB), Service Connect หรือ VPC Lattice, มี **bake time** และ lifecycle hooks (Lambda) ให้ทดสอบ green ก่อนสลับ traffic",
            "แบบเดิม: deployment controller **`CODE_DEPLOY`** ให้ **AWS CodeDeploy** ทำ blue/green (canary / linear / all-at-once เช่น `CodeDeployDefault.ECSCanary10Percent5Minutes`) และ **`EXTERNAL`** ใช้ controller ภายนอกจัดการเอง",
            "ECS blue/green ใช้ resource เป็น 2 เท่าชั่วคราว แต่ rollback เร็วเพราะ blue ยังรันอยู่จนหมด bake time"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ \"deploy ใหม่โดย **capacity ห้ามลด**\" -> `minimumHealthyPercent = 100` และ `maximumPercent > 100`  |  \"deploy ล้มเหลวแล้วอยากให้ **rollback อัตโนมัติ**\" -> **deployment circuit breaker (rollback)**  |  \"ทดสอบเวอร์ชันใหม่ด้วย traffic จริงบางส่วนก่อน\" -> **canary/linear (CodeDeploy หรือ ECS native)**"
        }
      ]
    },
    {
      "id": "load-balancer-integration",
      "no": "05",
      "title": "Load Balancer Integration",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ECS Service มักวางหลัง Load Balancer เพื่อกระจาย traffic และทำ health check การเลือก LB ขึ้นกับ protocol และ feature ที่ต้องการ"
        },
        {
          "type": "comparison",
          "headers": [
            "Load Balancer",
            "เหมาะกับ",
            "หมายเหตุ"
          ],
          "rows": [
            [
              "Application Load Balancer (ALB)",
              "HTTP/HTTPS, web app, microservices",
              "แนะนำเกือบทุกกรณี, support dynamic port mapping, path/host-based routing"
            ],
            [
              "Network Load Balancer (NLB)",
              "high throughput / high performance, TCP/UDP, หรือ pair กับ AWS PrivateLink",
              "เมื่อต้องการ static IP / ultra-low latency"
            ],
            [
              "Classic Load Balancer (CLB)",
              "legacy เท่านั้น",
              "ไม่แนะนำ, ไม่ support advanced features และ Fargate"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**Classic Load Balancer (CLB) ไม่ support Fargate** และไม่ support dynamic host port mapping ถ้าโจทย์ใช้ Fargate หรือ microservices ที่ต้องการ routing ขั้นสูง ให้ตัด CLB ทิ้งทันทีและเลือก **ALB**",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "ecs-solutions-architectures",
      "no": "06",
      "title": "ECS Solutions Architectures (EventBridge, SQS, Monitoring)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ข้อสอบมักให้ scenario ที่ ECS ทำงานร่วมกับ service อื่น — จำ pattern ต่อไปนี้ (ทุกแบบรันบน Fargate ได้ ไม่ต้องดูแล server)"
        },
        {
          "type": "subCard",
          "title": "ECS tasks ถูกเรียกโดย event (EventBridge)",
          "desc": "เช่น ผู้ใช้ upload ไฟล์ขึ้น **S3** -> S3 ส่ง event ไป **Amazon EventBridge** -> EventBridge rule ตั้ง target เป็น **ECS task** (Fargate) -> task ประมวลผลไฟล์แล้วเขียนผลลง **DynamoDB** (task ใช้ **Task Role** เข้าถึง S3/DynamoDB, EventBridge ใช้ role ของตัวเองเพื่อสั่ง RunTask)"
        },
        {
          "type": "subCard",
          "title": "Scheduled tasks (EventBridge Scheduler / cron)",
          "desc": "รัน ECS task **ตามเวลา** เช่น batch job ทุก 1 ชม. ตั้ง schedule แบบ **rate** หรือ **cron expression** ใน EventBridge (Scheduler) โดย target = ECS task — เหมาะกับงาน backup, log scan, batch ที่ไม่ต้องรันตลอดเวลา (ไม่ใช่ service)"
        },
        {
          "type": "subCard",
          "title": "SQS queue + ECS Service Auto Scaling",
          "desc": "**ECS service** ที่ทำหน้าที่ worker อ่านงานจาก **SQS queue** แล้ว scale จำนวน task ตาม **ApproximateNumberOfMessagesVisible** (CloudWatch metric/alarm -> Application Auto Scaling) — decouple ผู้ส่งงานกับผู้ประมวลผลและ scale ตามปริมาณงานจริง"
        },
        {
          "type": "subCard",
          "title": "Monitor ECS ด้วย EventBridge events",
          "desc": "ECS ส่ง event ไป EventBridge เมื่อสถานะเปลี่ยน เช่น **Task state change**, **Service action**, **Deployment state change**, **Container instance state change** — ตั้ง rule จับ event เช่น task หยุดผิดปกติ (`STOPPED`) แล้วส่งไป **SNS / Lambda** แจ้งเตือนทีม"
        },
        {
          "type": "subCard",
          "title": "ALB + ECS Service (web/microservices)",
          "desc": "ผู้ใช้ -> **ALB** -> ECS service หลาย task (หลาย AZ) พร้อม **dynamic port mapping** บน EC2 หรือ awsvpc บน Fargate (ดูหัวข้อ Load Balancer Integration)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "งานที่ต้อง **รันตามเวลา** -> EventBridge schedule/cron -> ECS task  |  งานที่ **เกิดจาก event** (เช่น S3 upload) -> EventBridge rule -> ECS task  |  worker ที่ scale ตาม **จำนวน message ใน queue** -> ECS service + SQS + Application Auto Scaling  |  ECS ไม่ได้ trigger เอง ต้องมี EventBridge เป็นตัวสั่ง RunTask"
        }
      ]
    },
    {
      "id": "task-definition-container",
      "no": "07",
      "title": "Task Definitions & Container Definitions",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Task Definition** คือ JSON metadata ที่บอก ECS ว่าจะ run container อย่างไร — เปรียบเหมือน blueprint โดยใน task definition จะมี **container definitions** (run ได้สูงสุด **10 containers** ต่อ 1 task definition) กำหนดสิ่งต่าง ๆ เช่น image name, port binding, memory/CPU, environment variables, IAM roles, logging config, data volumes"
        },
        {
          "type": "heading",
          "text": "Port Binding: EC2 vs Fargate"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2 Launch Type** ใช้ได้ทั้ง static และ **Dynamic Host Port Mapping** ถ้าตั้ง **host port = 0** (หรือไม่กำหนด) ECS จะสุ่ม host port ให้ ทำให้ run หลาย container ของ image เดียวกันบน instance เดียวได้ ALB จะ route ผ่าน dynamic port ได้",
            "**Fargate** แต่ละ task ได้ **ENI (Elastic Network Interface)** และ private IP ของตัวเอง จึงใช้ awsvpc network mode, container port ตรงกับที่ ALB ชี้ไป ไม่มีเรื่อง host port"
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"family\": \"my-web-app\",\n  \"taskRoleArn\": \"arn:aws:iam::123456789012:role/ecsTaskRole\",\n  \"executionRoleArn\": \"arn:aws:iam::123456789012:role/ecsTaskExecutionRole\",\n  \"requiresCompatibilities\": [\"FARGATE\"],\n  \"networkMode\": \"awsvpc\",\n  \"cpu\": \"256\",\n  \"memory\": \"512\",\n  \"containerDefinitions\": [\n    {\n      \"name\": \"web\",\n      \"image\": \"123456789012.dkr.ecr.us-east-1.amazonaws.com/web:latest\",\n      \"portMappings\": [{ \"containerPort\": 8080, \"protocol\": \"tcp\" }],\n      \"environment\": [{ \"name\": \"ENV\", \"value\": \"prod\" }],\n      \"secrets\": [\n        {\n          \"name\": \"DB_PASSWORD\",\n          \"valueFrom\": \"arn:aws:secretsmanager:us-east-1:123456789012:secret:db-pass\"\n        }\n      ]\n    }\n  ]\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ที่ถามว่าจะ run **multiple instances ของ container เดียวกันบน EC2 instance เดียว** ได้อย่างไร -> คำตอบคือ **Dynamic Host Port Mapping** ร่วมกับ **Application Load Balancer** (ALB support dynamic port ส่วน Classic Load Balancer ไม่ support)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "ecs-iam-roles",
      "no": "08",
      "title": "IAM Roles ใน ECS (กับดักข้อสอบ)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เรื่อง IAM Roles ของ ECS เป็นจุดที่ข้อสอบชอบหลอกมาก เพราะมี role หลายตัวที่ใช้คนละจุดประสงค์ ต้องแยกให้ออกชัดเจนระหว่าง role ระดับ **EC2 instance** และ role ระดับ **task**"
        },
        {
          "type": "comparison",
          "headers": [
            "Role",
            "Launch Type",
            "ใช้ทำอะไร"
          ],
          "rows": [
            [
              "EC2 Instance Profile",
              "EC2 only",
              "ECS Agent ใช้ call ECS API, ส่ง log ไป CloudWatch, pull image จาก ECR, อ่าน secret จาก Secrets Manager/SSM"
            ],
            [
              "ECS Task Role (taskRoleArn)",
              "EC2 & Fargate",
              "ให้สิทธิ์แก่ตัว application/container เอง เช่น call S3, DynamoDB — กำหนดในระดับ task definition แต่ละ task มี role ต่างกันได้"
            ],
            [
              "ECS Task Execution Role (executionRoleArn)",
              "EC2 & Fargate (Fargate ต้องมี)",
              "ให้ ECS Agent pull image จาก ECR และ push log ไป CloudWatch รวมถึงดึง secrets ตอน start container"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "อย่าสับสน! **Task Role** ให้สิทธิ์แก่ application code ที่ run อยู่ใน container (เช่น write S3) ส่วน **Task Execution Role** ให้สิทธิ์แก่ ECS infrastructure ในการ pull image และ push log โจทย์มักถามว่า container ตัวหนึ่งต้อง access DynamoDB ต้องแก้อะไร -> คำตอบคือกำหนด **ECS Task Role** ใน task definition ไม่ใช่ EC2 instance role",
          "title": "กับดักข้อสอบที่พบบ่อย"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "บน EC2 launch type ถ้าหลาย task แชร์ instance เดียวกัน การใช้ **Task Role** ทำให้แต่ละ task มีสิทธิ์เฉพาะตัว (least privilege) ดีกว่าให้สิทธิ์ที่ EC2 instance role เพราะ role ที่ instance จะถูก share ให้ทุก task"
        }
      ]
    },
    {
      "id": "env-vars-secrets",
      "no": "09",
      "title": "Environment Variables & Secrets",
      "blocks": [
        {
          "type": "paragraph",
          "text": "container ใน ECS รับ config ผ่าน **environment variables** ได้หลายแบบ: hardcoded (เช่น URL), จาก **SSM Parameter Store**, และจาก **Secrets Manager** สำหรับ sensitive data"
        },
        {
          "type": "bulletList",
          "items": [
            "**Environment variables (plain)** — กำหนดตรง ๆ ใน task definition ผ่าน field `environment` สำหรับค่าที่ไม่เป็นความลับ",
            "**SSM Parameter Store** — ใช้ field `secrets` ดึง parameter (รวม SecureString) มาเป็น env var ตอน start container เหมาะกับ API keys, config, password ทั่วไป",
            "**Secrets Manager** — ใช้ field `secrets` เช่นกัน เหมาะกับ DB credentials ที่ต้องการ **automatic rotation**",
            "ECS ดึง secret ตอน **container start** โดยใช้ **Task Execution Role** ที่ต้องมีสิทธิ์อ่าน parameter/secret และ decrypt KMS"
          ]
        },
        {
          "type": "code",
          "text": "\"secrets\": [\n  {\n    \"name\": \"DB_PASSWORD\",\n    \"valueFrom\": \"arn:aws:ssm:us-east-1:123456789012:parameter/prod/db-password\"\n  },\n  {\n    \"name\": \"API_KEY\",\n    \"valueFrom\": \"arn:aws:secretsmanager:us-east-1:123456789012:secret:prod/api-key\"\n  }\n]",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ต้องการ **rotation อัตโนมัติ** ของ DB credentials -> **Secrets Manager** เก็บ config/secret ทั่วไปแบบประหยัด (ฟรีระดับ standard parameter) -> **SSM Parameter Store** ทั้งคู่ inject เข้า container ผ่าน field `secrets` และต้องให้สิทธิ์ที่ **Task Execution Role**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "data-volumes-efs",
      "no": "10",
      "title": "Data Volumes & EFS",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ตามปกติ container ใน ECS เป็น **stateless** เมื่อ task ถูก stop ข้อมูลก็หายไป ถ้าต้องการ **persistent / shared storage** ระหว่าง tasks (หรือข้าม AZ) ให้ mount **Amazon EFS (Elastic File System)**"
        },
        {
          "type": "bulletList",
          "items": [
            "**Amazon EFS** ใช้ได้กับทั้ง **EC2 Launch Type และ Fargate** — เป็น network file system ที่ share ได้หลาย task หลาย AZ พร้อมกัน",
            "EFS เป็น **serverless, pay-per-use** เหมาะกับ persistent multi-AZ shared storage เช่น data ที่ต้อง share ระหว่าง container",
            "**Fargate + EFS** = fully serverless stack (ไม่มี server ให้ดูแล + มี persistent storage)",
            "ใช้ **bind mounts** (ephemeral) สำหรับ share ข้อมูลระหว่าง containers ใน task เดียวกัน (sidecar pattern)"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**Amazon S3 ไม่สามารถ mount เป็น file system ให้ ECS tasks ได้** (ในบริบทข้อสอบ DVA) ถ้าโจทย์ถามถึง persistent shared file storage ที่ mount เข้า container หลายตัว/หลาย AZ -> คำตอบคือ **EFS** ไม่ใช่ S3 หรือ EBS (EBS ผูกกับ AZ เดียวและ attach ได้จำกัด)",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Fargate ephemeral storage**: ค่าเริ่มต้นอย่างน้อย **20 GiB** (platform version 1.4.0 ขึ้นไป) เพิ่มได้ถึง **200 GiB** ผ่านพารามิเตอร์ **`ephemeralStorage`** ใน task definition ข้อมูลหายเมื่อ task หยุด"
          ]
        }
      ]
    },
    {
      "id": "ecs-task-placement",
      "no": "11",
      "title": "ECS Task Placement (EC2 launch type)",
      "blocks": [
        {
          "type": "heading",
          "text": "Task Placement (EC2 launch type)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Strategies**: **binpack** (อัดให้เต็ม instance เพื่อประหยัดค่า), **random**, **spread** (กระจายตาม AZ/instance เพื่อ availability)",
            "**Constraints**: **distinctInstance** (ห้าม task อยู่ instance เดียวกัน), **memberOf** (เงื่อนไขด้วย Cluster Query Language)",
            "**Fargate** ไม่ต้องกังวลเรื่อง placement"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "Placement ทำงานตอน **launch task ใหม่** และตอน **terminate task**",
            "ขั้นตอนเลือก instance: ตรวจ CPU/memory/port ที่ต้องการ -> กรองด้วย **constraints** -> กรองด้วย **strategies** -> เลือก instance — strategy ใส่ต่อกันได้หลายตัว เช่น `spread` ตาม AZ แล้วค่อย `binpack` ตาม memory"
          ]
        },
        {
          "type": "code",
          "lang": "json",
          "text": "\"placementStrategy\": [\n  { \"type\": \"spread\", \"field\": \"attribute:ecs.availability-zone\" },\n  { \"type\": \"binpack\", \"field\": \"memory\" }\n],\n\"placementConstraints\": [\n  { \"type\": \"memberOf\", \"expression\": \"attribute:ecs.instance-type =~ t3.*\" }\n]"
        }
      ]
    },
    {
      "id": "ecr",
      "no": "12",
      "title": "Amazon ECR — Container Registry",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon ECR (Elastic Container Registry)** คือที่เก็บ Docker images บน AWS โดย image จริง ๆ ถูกเก็บไว้ใน **Amazon S3** เบื้องหลัง รองรับทั้ง **Private** และ **Public** registry (Public คือ ECR Public Gallery)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Authentication** ใช้ผ่าน **IAM** — ต้องมีสิทธิ์ IAM ก่อนจึงจะ push/pull ได้ (ปัญหาเรื่อง pull image fail บ่อยมาจาก IAM permission ไม่พอ)",
            "**Image Scanning** — scan หา **vulnerabilities** ใน image ได้ มี **Basic scanning** (CVE จาก open source) และ **Enhanced scanning** (powered by **Amazon Inspector** สแกนลึกทั้ง OS และ language packages, scan on push หรือ continuous)",
            "support **lifecycle policies** ลบ image เก่าอัตโนมัติ และ image versioning / immutable tags"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Lifecycle policy** = กฎลบ image อัตโนมัติ เช่น เก็บ image ล่าสุดแค่ N ตัว หรือลบ untagged image ที่เก่ากว่า X วัน (ทดสอบ rule ก่อน apply ได้ — ช่วยลดค่า storage)",
            "**Tag immutability** — ห้าม push ทับ tag เดิม (กันการ overwrite เช่น `latest` ที่ทำให้ deploy ผิดเวอร์ชัน)",
            "**Repository policy** (resource-based) — ให้ account/role อื่น pull ได้ (cross-account) นอกเหนือจาก IAM; ไม่ต้องเปิด public",
            "**Replication** แบบ **cross-Region และ cross-account** ตั้งที่ระดับ registry — เหมาะกับ DR และลด latency ของการ pull",
            "**Pull through cache** — cache image จาก upstream registry (เช่น Docker Hub, ECR Public) ไว้ใน private ECR และ sync ให้ทันสมัยเป็นระยะ",
            "**Scan on push** เปิดได้ต่อ repository; image เข้ารหัส at-rest ด้วย SSE-S3 (default) หรือ KMS"
          ]
        },
        {
          "type": "code",
          "text": "# 1) Login เข้า ECR ด้วย IAM credentials\naws ecr get-login-password --region us-east-1 | \\\n  docker login --username AWS \\\n  --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com\n\n# 2) Tag และ push image\ndocker tag my-app:latest \\\n  123456789012.dkr.ecr.us-east-1.amazonaws.com/my-app:latest\ndocker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/my-app:latest",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้า ECS task **pull image จาก ECR ไม่ได้** สาเหตุที่พบบ่อยคือ **Task Execution Role** (บน Fargate) หรือ **EC2 Instance Role** (บน EC2) ขาดสิทธิ์ ECR (`ecr:GetDownloadUrlForLayer`, `ecr:BatchGetImage`, `ecr:GetAuthorizationToken`) — ไม่ใช่ปัญหาที่ Task Role ของ application",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "eks-overview",
      "no": "13",
      "title": "Amazon EKS Overview",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon EKS (Elastic Kubernetes Service)** คือ managed **Kubernetes** บน AWS ใช้เมื่อองค์กรมีมาตรฐาน Kubernetes อยู่แล้ว หรืออยากได้ portability ข้าม cloud (Kubernetes เป็น cloud-agnostic) ต่างจาก ECS ตรงที่ ECS เป็น proprietary ของ AWS"
        },
        {
          "type": "heading",
          "text": "EKS Node Types"
        },
        {
          "type": "subCard",
          "title": "Managed Node Groups",
          "desc": "EKS สร้างและจัดการ **EC2 instances** (worker nodes) ให้ผ่าน Auto Scaling Group support ทั้ง On-Demand และ Spot Instances"
        },
        {
          "type": "subCard",
          "title": "Self-Managed Nodes",
          "desc": "เราสร้าง EC2 nodes เองแล้ว register เข้า EKS cluster ควบคุมได้มากกว่า แต่ดูแลเองมากกว่า"
        },
        {
          "type": "subCard",
          "title": "AWS Fargate",
          "desc": "run pods แบบ serverless ไม่ต้อง manage node ใด ๆ บน EKS เหมือนกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**Data Volumes** บน EKS ต้องระบุ **StorageClass** ผ่าน CSI driver รองรับ **EBS, EFS** (ใช้กับ Fargate ได้), **FSx for Lustre**, FSx for NetApp ONTAP",
            "EKS เหมาะกับ workload ที่ต้องการ Kubernetes ecosystem (Helm, operators) หรือ migrate K8s เดิมจาก on-premises"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "มิติ",
            "ECS",
            "EKS"
          ],
          "rows": [
            [
              "ประเภท",
              "AWS proprietary orchestrator",
              "Managed Kubernetes (open standard)"
            ],
            [
              "ความซับซ้อน",
              "ง่ายกว่า, integrate AWS แน่น",
              "ซับซ้อนกว่า, ต้องรู้ Kubernetes"
            ],
            [
              "Portability",
              "ผูกกับ AWS",
              "Cloud-agnostic / multi-cloud"
            ],
            [
              "Serverless option",
              "Fargate",
              "Fargate (ผ่าน Fargate profiles)"
            ]
          ]
        }
      ]
    },
    {
      "id": "copilot",
      "no": "14",
      "title": "AWS Copilot",
      "blocks": [
        {
          "type": "paragraph",
          "text": "AWS Copilot อยู่ในรายการ Containers ของ exam guide DVA-C02 และปรากฏในหัวข้อ deployment (เช่น Copilot environments สำหรับ integration testing)"
        },
        {
          "type": "subCard",
          "title": "AWS Copilot",
          "desc": "**CLI tool** ที่ช่วย build, release, operate production-ready containerized applications บน **ECS และ Fargate** ช่วยสร้าง infrastructure (ALB, ECR, ECS) ให้อัตโนมัติจาก config ง่าย ๆ โฟกัสที่ application ไม่ต้องเขียน infra เยอะ"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "**AWS Copilot** คือ **CLI** ที่ช่วยทีม dev สร้างและจัดการ containerized app บน **ECS / Fargate** (สร้าง ALB, ECR, ECS ให้จาก config ง่าย ๆ) ไม่ใช่ service ที่รัน container เอง"
        }
      ]
    },
    {
      "id": "exam-summary",
      "no": "15",
      "title": "สรุปก่อนสอบ (Cheat Sheet)",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "**Fargate** = serverless container, ไม่ต้อง manage EC2 — โจทย์ \"no infrastructure management\" เลือกตัวนี้",
            "**Task Role** = สิทธิ์ของ application (เช่น access S3/DynamoDB); **Task Execution Role** = ECS pull image + push logs + ดึง secrets",
            "**Dynamic Host Port Mapping** + **ALB** = run หลาย container เดียวกันบน EC2 instance เดียว (CLB ทำไม่ได้)",
            "Persistent shared storage หลาย task/หลาย AZ = **EFS** (ใช้กับ Fargate ได้, S3 mount ไม่ได้)",
            "**ECS Service Auto Scaling** = scale tasks ผ่าน Application Auto Scaling (Target Tracking / Step / Scheduled); scale EC2 capacity ใช้ **Capacity Providers**",
            "Secrets injection ผ่าน field `secrets` จาก **SSM Parameter Store** หรือ **Secrets Manager** (rotation = Secrets Manager)",
            "**ECR** เก็บ image ใน S3, auth ผ่าน **IAM**, scan vulnerabilities ด้วย Basic หรือ Enhanced (Amazon Inspector)",
            "**EKS** = managed Kubernetes (cloud-agnostic); **App Runner** = deploy web app ง่ายสุดไม่ต้องรู้ infra; **Copilot** = CLI ช่วย deploy บน ECS"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "จำลำดับการ decode โจทย์: (1) ดูว่าต้อง manage infra ไหม -> Fargate vs EC2 (2) ปัญหาสิทธิ์ -> แยก Task Role / Execution Role / Instance Role (3) storage -> EFS (4) scaling -> tasks vs capacity (5) เครื่องมือ deploy -> App Runner/Copilot"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ทีม dev ต้องการ run containerized microservices บน ECS โดยไม่ต้อง provision หรือ patch EC2 instances ใด ๆ เลย ควรเลือก launch type ใด",
      "options": [
        "EC2 Launch Type พร้อม Auto Scaling Group",
        "EC2 Launch Type พร้อม Capacity Providers",
        "Fargate Launch Type",
        "External Launch Type"
      ],
      "answerIndex": 2,
      "explanation": "Fargate เป็น serverless launch type ที่ AWS จัดการ infrastructure ให้ทั้งหมด ไม่ต้อง provision/patch EC2 ส่วน EC2 launch type ทุกแบบยังต้องดูแล instance เอง"
    },
    {
      "q": "Container ใน ECS task ตัวหนึ่งต้องเขียนข้อมูลลง Amazon S3 ควรกำหนดสิทธิ์ที่ใด",
      "options": [
        "ECS Task Role ใน task definition",
        "EC2 Instance Profile",
        "ECS Task Execution Role",
        "S3 bucket policy ให้ ECS service principal"
      ],
      "answerIndex": 0,
      "explanation": "สิทธิ์ของ application code ที่ run ใน container กำหนดผ่าน ECS Task Role (taskRoleArn) ในระดับ task definition ส่วน Task Execution Role ใช้ pull image/push log เท่านั้น และ EC2 Instance Profile ไม่ใช่แนวทาง least-privilege สำหรับ task"
    },
    {
      "q": "ต้องการ run หลาย instance ของ container เดียวกัน (image เดียวกัน) บน EC2 instance เดียวกันใน ECS โดยให้ ALB กระจาย traffic ได้ ต้องทำอย่างไร",
      "options": [
        "ใช้ static host port mapping และ Classic Load Balancer",
        "เพิ่มจำนวน EC2 instance ให้เท่าจำนวน container",
        "ใช้ Dynamic Host Port Mapping กับ Application Load Balancer",
        "ใช้ Network Load Balancer กับ fixed port เดียวกันทุก container"
      ],
      "answerIndex": 2,
      "explanation": "Dynamic Host Port Mapping (host port = 0) ทำให้ ECS สุ่ม port ให้แต่ละ container ทำให้ run หลาย container ของ image เดียวกันบน instance เดียวได้ และ ALB รองรับ dynamic port (CLB ไม่รองรับ)"
    },
    {
      "q": "Application บน ECS Fargate ต้องการ persistent shared storage ที่หลาย tasks ในหลาย AZ เข้าถึงพร้อมกันได้ ควรใช้บริการใด",
      "options": [
        "Amazon EFS",
        "Amazon EBS volume",
        "Instance store",
        "Mount Amazon S3 bucket เป็น file system"
      ],
      "answerIndex": 0,
      "explanation": "Amazon EFS เป็น network file system ที่ share ได้หลาย task หลาย AZ และใช้กับ Fargate ได้ ส่วน EBS ผูก AZ เดียว, instance store ไม่ persistent และ S3 mount เป็น file system ไม่ได้ในบริบทนี้"
    },
    {
      "q": "ใน task definition ของ Fargate ต้องการดึง DB password จาก AWS Secrets Manager มาเป็น environment variable ของ container role ใดต้องมีสิทธิ์อ่าน secret นี้",
      "options": [
        "ECS Task Role",
        "ECS Task Execution Role",
        "EC2 Instance Role",
        "ECS Service-Linked Role"
      ],
      "answerIndex": 1,
      "explanation": "ECS ดึง secret ตอน container start ผ่าน Task Execution Role ดังนั้น role นี้ต้องมีสิทธิ์ secretsmanager:GetSecretValue และ kms:Decrypt (ถ้าใช้ CMK) — Task Role ใช้สำหรับ runtime ของ application"
    },
    {
      "q": "ต้องการให้ ECS Service เพิ่ม/ลดจำนวน tasks อัตโนมัติเพื่อรักษา CPU utilization ไว้ที่ประมาณ 60% ควรใช้ scaling policy แบบใด",
      "options": [
        "Step Scaling",
        "Target Tracking Scaling",
        "Scheduled Scaling",
        "Manual Scaling"
      ],
      "answerIndex": 1,
      "explanation": "Target Tracking Scaling ให้กำหนด target value ของ metric (เช่น CPU 60%) แล้วระบบปรับจำนวน task ให้ถึงเป้าเอง ง่ายและเหมาะที่สุด ส่วน Step ใช้ alarm เป็นขั้น Scheduled ใช้ตามเวลา"
    },
    {
      "q": "บน ECS EC2 launch type จำนวน tasks ถูก scale ด้วย Service Auto Scaling แล้ว แต่ task ใหม่ขึ้นไม่ได้เพราะ EC2 capacity ไม่พอ วิธีจัดการ EC2 capacity ให้ scale อัตโนมัติที่แนะนำคืออะไร",
      "options": [
        "ECS Cluster Capacity Providers",
        "เพิ่ม desired count ของ ECS service",
        "เปลี่ยนไปใช้ Target Tracking ของ task",
        "เพิ่ม CPU ของ task definition"
      ],
      "answerIndex": 0,
      "explanation": "การ scale tasks ไม่ได้ scale EC2 instances ให้อัตโนมัติ ต้องใช้ ECS Cluster Capacity Providers ที่จัดการ Auto Scaling Group เพิ่ม/ลด EC2 capacity ตามความต้องการของ tasks"
    },
    {
      "q": "ECS task บน Fargate pull image จาก Amazon ECR ไม่สำเร็จ โดยขึ้น error เกี่ยวกับ authorization สาเหตุที่เป็นไปได้มากที่สุดคือ",
      "options": [
        "ECS Task Role ขาดสิทธิ์ S3",
        "Security group บล็อก port 443",
        "Image tag ไม่ใช่ latest",
        "ECS Task Execution Role ขาดสิทธิ์ ECR"
      ],
      "answerIndex": 3,
      "explanation": "บน Fargate การ pull image จาก ECR ทำผ่าน Task Execution Role ที่ต้องมีสิทธิ์ ecr:GetAuthorizationToken, ecr:BatchGetImage, ecr:GetDownloadUrlForLayer หากขาดจะ pull ไม่ได้ ไม่ใช่ปัญหาที่ Task Role"
    },
    {
      "q": "บริษัทมี Kubernetes workload อยู่บน on-premises อยู่แล้วและต้องการ migrate ขึ้น AWS โดยคงมาตรฐาน Kubernetes และ portability ข้าม cloud ควรเลือกบริการใด",
      "options": [
        "Amazon ECS",
        "Amazon EKS",
        "AWS App Runner",
        "AWS Lambda"
      ],
      "answerIndex": 1,
      "explanation": "Amazon EKS เป็น managed Kubernetes ที่ใช้มาตรฐาน Kubernetes (cloud-agnostic) เหมาะกับ workload ที่ต้องการ portability ส่วน ECS เป็น proprietary ของ AWS"
    },
    {
      "q": "องค์กรต้องการ scan Docker images ใน ECR หา vulnerabilities ทั้งระดับ OS packages และ programming language dependencies แบบ continuous ควรเปิดใช้คุณสมบัติใด",
      "options": [
        "ECR Basic Scanning",
        "ECR Enhanced Scanning powered by Amazon Inspector",
        "Amazon GuardDuty",
        "AWS Config Rules"
      ],
      "answerIndex": 1,
      "explanation": "ECR Enhanced Scanning ใช้ Amazon Inspector สแกนลึกทั้ง OS และ language packages และทำ continuous scanning ได้ ส่วน Basic Scanning จะตรวจ CVE จาก open source database แบบจำกัดกว่า"
    },
    {
      "q": "ต้องการให้ DB credentials ที่ inject เข้า ECS container มีการ rotate อัตโนมัติเป็นระยะ ควรเก็บ credentials ไว้ที่ใด",
      "options": [
        "SSM Parameter Store standard tier",
        "Plaintext environment variable",
        "AWS Secrets Manager",
        "S3 bucket ที่ encrypt ด้วย KMS"
      ],
      "answerIndex": 2,
      "explanation": "AWS Secrets Manager รองรับ automatic rotation ของ secrets (เช่น DB credentials) ในตัว ส่วน SSM Parameter Store ไม่มี rotation built-in สำหรับกรณีนี้จึงเลือก Secrets Manager"
    },
    {
      "q": "ใน task definition จำนวน container definitions สูงสุดต่อ 1 task definition คือเท่าใด",
      "options": [
        "1 container",
        "5 containers",
        "10 containers",
        "ไม่จำกัด"
      ],
      "answerIndex": 2,
      "explanation": "ECS อนุญาตให้ระบุได้สูงสุด 10 container definitions ต่อ 1 task definition"
    },
    {
      "q": "Application ต้องการ ALB ที่ทำ path-based routing และ host-based routing สำหรับ ECS Fargate microservices ควรเลือก Load Balancer ใด และเพราะอะไร",
      "options": [
        "Classic Load Balancer เพราะตั้งค่าง่าย",
        "Application Load Balancer เพราะรองรับ path/host-based routing และ Fargate",
        "Network Load Balancer เพราะรองรับ HTTP routing",
        "Gateway Load Balancer เพราะรองรับ container"
      ],
      "answerIndex": 1,
      "explanation": "ALB ออกแบบมาสำหรับ HTTP/HTTPS รองรับ path/host-based routing และทำงานกับ Fargate ได้ ส่วน CLB ไม่รองรับ Fargate และ NLB ทำงานระดับ Layer 4 ไม่ใช่ HTTP routing"
    },
    {
      "q": "ใน Fargate แต่ละ task ได้รับสิ่งใดในด้าน networking",
      "options": [
        "share ENI ของ host เดียวกัน",
        "dynamic host port บน EC2 instance",
        "ไม่มี networking ต้องใช้ NAT",
        "Elastic Network Interface (ENI) และ private IP ของตัวเอง"
      ],
      "answerIndex": 3,
      "explanation": "Fargate ใช้ awsvpc network mode แต่ละ task ได้ ENI และ private IP ของตัวเอง ทำให้ container port map ตรงไป ไม่มีเรื่อง host port mapping แบบ EC2"
    },
    {
      "q": "บน EC2 launch type สิ่งใดที่ EC2 instance ต้อง run เพื่อ register เข้ากับ ECS Cluster",
      "options": [
        "kubelet",
        "Docker Swarm manager",
        "CloudWatch Agent",
        "ECS Agent"
      ],
      "answerIndex": 3,
      "explanation": "บน EC2 launch type แต่ละ instance ต้อง run ECS Agent (มากับ ECS-optimized AMI) เพื่อ register เข้า cluster และให้ ECS สั่ง start/stop containers ได้"
    },
    {
      "q": "ต้องการ scale จำนวน ECS tasks ล่วงหน้าตามรูปแบบ traffic ที่รู้แน่ชัด เช่น เพิ่ม task ทุกวันเวลา 8:00 ก่อนชั่วโมงเร่งด่วน ควรใช้ scaling policy ใด",
      "options": [
        "Target Tracking Scaling",
        "Step Scaling",
        "Predictive Scaling",
        "Scheduled Scaling"
      ],
      "answerIndex": 3,
      "explanation": "Scheduled Scaling ให้ตั้ง scale ตามเวลา/ตารางที่กำหนดล่วงหน้า เหมาะกับ pattern ที่รู้แน่ชัด ส่วน Target Tracking/Step ตอบสนองตาม metric แบบ reactive"
    },
    {
      "q": "ข้อใดอธิบายความแตกต่างระหว่าง ECS Task Role และ ECS Task Execution Role ได้ถูกต้อง",
      "options": [
        "Task Role ให้สิทธิ์ application code, Task Execution Role ให้สิทธิ์ ECS agent ในการ pull image และ push logs",
        "ทั้งสองทำหน้าที่เดียวกัน เลือกใช้อันไหนก็ได้",
        "Task Execution Role ให้สิทธิ์ application code, Task Role ให้สิทธิ์ pull image",
        "Task Role ใช้เฉพาะ EC2, Task Execution Role ใช้เฉพาะ Fargate"
      ],
      "answerIndex": 0,
      "explanation": "Task Role = สิทธิ์สำหรับ application ที่ run ใน container (เช่น access AWS services) ส่วน Task Execution Role = สิทธิ์ของ ECS infrastructure ในการ pull image จาก ECR และ push log ไป CloudWatch รวมถึงดึง secrets"
    },
    {
      "q": "บน Amazon EKS หากต้องการ run pods แบบ serverless โดยไม่ต้อง manage worker nodes ควรใช้สิ่งใด",
      "options": [
        "Self-managed nodes",
        "Managed node groups",
        "EC2 Spot Instances",
        "AWS Fargate (Fargate profiles)"
      ],
      "answerIndex": 3,
      "explanation": "EKS รองรับ AWS Fargate ผ่าน Fargate profiles ทำให้ run pods แบบ serverless ไม่ต้อง provision/manage worker nodes ส่วน node groups และ self-managed nodes ยังต้องดูแล EC2"
    },
    {
      "q": "การ authenticate เพื่อ push/pull image จาก Amazon ECR private registry ใช้กลไกใด",
      "options": [
        "Username/password ที่ตั้งใน ECR",
        "IAM permissions",
        "API key แบบ static",
        "Cognito user pool"
      ],
      "answerIndex": 1,
      "explanation": "ECR ใช้ IAM ในการ authenticate และ authorize การ push/pull image โดยต้องใช้ aws ecr get-login-password เพื่อ login Docker ปัญหา push/pull ส่วนใหญ่มาจาก IAM permission ไม่พอ"
    },
    {
      "q": "ต้องการ share ไฟล์ชั่วคราวระหว่าง 2 containers ใน task เดียวกัน (sidecar pattern) บน ECS ควรใช้วิธีใด",
      "options": [
        "Amazon EFS mount",
        "Amazon S3",
        "Bind mounts (shared volume ใน task)",
        "Amazon EBS multi-attach"
      ],
      "answerIndex": 2,
      "explanation": "การ share ข้อมูลระหว่าง containers ใน task เดียวกันใช้ bind mounts / shared volume ที่ระบุใน task definition (เหมาะกับ ephemeral data แบบ sidecar) ส่วน EFS เหมาะกับ persistent shared storage ข้าม task/AZ"
    },
    {
      "q": "ต้องการให้ ECS (EC2 launch type) กระจาย task ไปคนละ AZ เพื่อเพิ่ม availability ควรใช้ placement strategy ใด?",
      "options": [
        "binpack",
        "spread",
        "random เสมอ",
        "distinctInstance"
      ],
      "answerIndex": 1,
      "explanation": "**spread** กระจาย task ตามค่าที่ระบุ เช่น AZ เพื่อเพิ่ม availability ส่วน **binpack** อัดให้เต็มเพื่อประหยัดค่าใช้จ่าย และ **distinctInstance** เป็น constraint ไม่ใช่ strategy"
    },
    {
      "q": "ต้องการรัน ECS task บน Fargate ให้แต่ละ task มี private IP และ security group ของตัวเอง ใช้ network mode ใด?",
      "options": [
        "bridge",
        "host",
        "awsvpc",
        "none"
      ],
      "answerIndex": 2,
      "explanation": "**awsvpc** ให้แต่ละ task มี ENI + private IP ของตัวเอง และเป็น network mode **เดียว** ที่ Fargate รองรับ"
    },
    {
      "q": "Fargate task ต้องการพื้นที่ชั่วคราวมากกว่า 20 GiB สำหรับประมวลผลไฟล์ ควรทำอย่างไร?",
      "options": [
        "ติดตั้ง EBS volume ด้วยตนเองในเครื่อง Fargate",
        "mount S3 เป็น file system",
        "ตั้ง ephemeralStorage ใน task definition (สูงสุด 200 GiB)",
        "เปลี่ยนไปใช้ Instance Store"
      ],
      "answerIndex": 2,
      "explanation": "Fargate ให้ ephemeral storage ขั้นต่ำ **20 GiB** และ **เพิ่มได้ถึง 200 GiB** ด้วย `ephemeralStorage` ใน task definition"
    },
    {
      "q": "ต้องการ deploy task definition revision ใหม่ให้ ECS service (desiredCount = 4) โดย **จำนวน task ที่ healthy ต้องไม่ต่ำกว่า 4 ตลอดการ deploy** ควรตั้ง deploymentConfiguration อย่างไร",
      "options": [
        "minimumHealthyPercent = 50, maximumPercent = 100",
        "minimumHealthyPercent = 100, maximumPercent = 200",
        "minimumHealthyPercent = 0, maximumPercent = 100",
        "minimumHealthyPercent = 100, maximumPercent = 100"
      ],
      "answerIndex": 1,
      "explanation": "min = 100% ทำให้ task healthy ไม่ต่ำกว่า desiredCount และต้องมี max > 100% (เช่น default 200%) เพื่อให้ scheduler เปิด task ใหม่ก่อนปิดของเก่าได้ ถ้า max = 100% ด้วย scheduler จะหยุดหรือเริ่ม task ไม่ได้ deployment จะติด"
    },
    {
      "q": "ทีมต้องการให้ ECS rolling deployment ที่ task ใหม่ start ไม่ขึ้นซ้ำ ๆ ถูกยกเลิกและย้อนกลับไปเวอร์ชันก่อนหน้าอัตโนมัติ โดยไม่ต้องเขียน script เพิ่ม ควรใช้อะไร",
      "options": [
        "เปิด ECS deployment circuit breaker พร้อม rollback",
        "ตั้ง placement constraint distinctInstance",
        "เปลี่ยน network mode เป็น awsvpc",
        "ใช้ EC2 Auto Scaling lifecycle hook"
      ],
      "answerIndex": 0,
      "explanation": "Deployment circuit breaker (enable + rollback) ตรวจว่า deployment ไปไม่ถึง steady state แล้วตีว่า failed และ rollback ไป deployment ล่าสุดที่สำเร็จให้อัตโนมัติ ใช้ได้กับ rolling update (ECS controller)"
    },
    {
      "q": "บริษัทต้องรัน batch job บน container ทุกคืนเวลา 02:00 โดยไม่ต้องการให้มี container รันค้างทั้งวัน ควรออกแบบอย่างไร",
      "options": [
        "ECS Service ที่ desiredCount = 1 ตลอดเวลา",
        "Amazon EventBridge schedule (cron) ที่มี target เป็น ECS task บน Fargate",
        "ECS Daemon service บนทุก instance",
        "CloudFront scheduled invalidation"
      ],
      "answerIndex": 1,
      "explanation": "EventBridge (Scheduler/rule) รองรับ cron/rate expression และตั้ง target เป็น ECS task ให้ RunTask ตามเวลา แล้ว task จบเองเมื่อทำงานเสร็จ จ่ายเฉพาะเวลาที่รัน"
    },
    {
      "q": "ทีมต้องการลดค่า storage ของ Amazon ECR โดยลบ image ที่ไม่มี tag และเก่ากว่า 30 วันออกอัตโนมัติ ควรใช้ฟีเจอร์ใด",
      "options": [
        "ECR image scanning",
        "ECR lifecycle policy",
        "ECR tag immutability",
        "ECR pull through cache"
      ],
      "answerIndex": 1,
      "explanation": "ECR lifecycle policy กำหนดกฎ (เช่น ลบ untagged image ที่เก่ากว่า X วัน หรือเก็บแค่ N image ล่าสุด) ให้ลบ image อัตโนมัติ"
    },
    {
      "q": "ข้อใดอธิบาย AWS Copilot ได้ถูกต้องที่สุด",
      "options": [
        "บริการ serverless function สำหรับ run code",
        "Managed Kubernetes control plane",
        "CLI tool สำหรับ build, release, operate containerized apps บน ECS/Fargate",
        "บริการ database สำหรับ container"
      ],
      "answerIndex": 2,
      "explanation": "AWS Copilot คือ CLI tool ที่ช่วยสร้าง/จัดการ infrastructure และ deploy containerized applications บน ECS และ Fargate ได้ง่ายขึ้น"
    }
  ],
  "midQuestions": [
    {
      "q": "สตาร์ทอัพมีทีม developer 3 คนที่ต้องการรัน REST API แบบ container บน AWS ทีมไม่มีความรู้ด้านการดูแล server และไม่อยาก patch OS หรือดูแลจำนวน instance เอง ต้องการ **operational overhead น้อยที่สุด** ควรเลือกแบบใด?",
      "options": [
        "ECS บน EC2 launch type พร้อม Auto Scaling Group และ ECS-optimized AMI",
        "EKS พร้อม self-managed nodes ที่ register เข้า cluster เอง",
        "ECS บน Fargate launch type โดยกำหนด CPU/memory ใน task definition",
        "EC2 instance ที่ติดตั้ง Docker daemon แล้วรัน container ด้วย docker run"
      ],
      "answerIndex": 2,
      "explanation": "**Fargate** เป็น serverless ไม่ต้อง provision หรือ manage EC2 เลย แค่กำหนด task definition (CPU/RAM) และ scale ด้วยจำนวน task · EC2 launch type ต้องดูแล instance และ ECS Agent เอง · EKS self-managed nodes ต้องดูแล node และต้องรู้ Kubernetes · EC2 + Docker ต้องดูแลทั้ง server และ orchestration เอง"
    },
    {
      "q": "บริษัทรัน ECS บน EC2 launch type และมีหลาย task จากคนละทีมรันบน instance เดียวกัน task ของทีม billing ต้องเขียน DynamoDB table หนึ่ง ทีม security ต้องการให้สิทธิ์ตามหลัก **least privilege** ควรทำอย่างไร?",
      "options": [
        "เพิ่มสิทธิ์ DynamoDB ให้ EC2 instance profile role ของ container instance ทุกตัวในคลัสเตอร์ ECS นี้",
        "เพิ่มสิทธิ์ DynamoDB ให้ Task Execution Role ที่ทุก task ในคลัสเตอร์ใช้ร่วมกันอยู่แล้ว",
        "เก็บ access key ของ IAM user ที่มีสิทธิ์ DynamoDB เป็น environment variable ใน task definition",
        "สร้าง Task Role ที่มีสิทธิ์ DynamoDB table นั้น แล้วตั้ง taskRoleArn ใน task definition"
      ],
      "answerIndex": 3,
      "explanation": "**Task Role** (`taskRoleArn`) ให้สิทธิ์กับ application ใน container ระดับ task แต่ละ task มี role ต่างกันได้ จึงเป็น least privilege (บน AMI ที่ไม่ใช่ ECS-optimized ต้องตั้ง `ECS_ENABLE_TASK_IAM_ROLE=true` ให้ agent) · instance role ถูกแชร์ให้ทุก task บน instance · Task Execution Role ใช้กับ ECS agent สำหรับ pull image/push log/ดึง secret ไม่ใช่สิทธิ์ของ application · access key แบบ hardcode เป็น anti-pattern"
    },
    {
      "q": "Developer deploy task ใหม่บน Fargate แต่ task หยุดทันทีพร้อม error ว่า **pull image จาก ECR ไม่ได้** ทั้งที่ image มีอยู่จริง และ Task Role ของ application มีสิทธิ์ S3 ครบถ้วน ควรแก้ที่จุดใด?",
      "options": [
        "เพิ่มสิทธิ์ `ecr:GetAuthorizationToken` และ `ecr:BatchGetImage` ให้ Task Execution Role",
        "เพิ่มสิทธิ์ ECR ให้ Task Role ของ application เพราะเป็น role ที่ container ใช้งานอยู่ตอนรัน",
        "เพิ่มสิทธิ์ ECR ให้ EC2 instance profile role ของ Fargate host ที่เป็นผู้รัน task นั้น",
        "เปลี่ยน ECR repository เป็น public เพราะ Fargate pull จาก private repo ไม่ได้"
      ],
      "answerIndex": 0,
      "explanation": "การ pull image และ push log เป็นงานของ **Task Execution Role** (`executionRoleArn`) ซึ่ง Fargate ต้องมี · Task Role ให้สิทธิ์ application code ไม่ได้ใช้ตอน pull image · Fargate ไม่มี instance role ให้เราจัดการ (instance role ใช้กับ EC2 launch type) · Fargate pull จาก private ECR ได้ปกติเมื่อ role มีสิทธิ์ ไม่ต้องเปิด public"
    },
    {
      "q": "ทีมต้องการรัน container เดียวกันหลายตัวบน **EC2 instance เดียว** ในคลัสเตอร์ ECS EC2 launch type โดยแต่ละ container listen ที่ port 80 ภายใน และให้ load balancer กระจาย traffic ไปทุกตัวได้ ควรทำอย่างไร?",
      "options": [
        "ตั้ง host port = 80 ทุก container แล้วผูกกับ Classic Load Balancer",
        "ตั้ง host port เป็น 0 ใช้ dynamic host port mapping แล้วผูกกับ ALB",
        "ใช้ network mode host เพื่อให้ทุก container ใช้ port 80 ของ instance ร่วมกัน",
        "ใช้ dynamic host port mapping แล้วผูกกับ Classic Load Balancer แทน ALB"
      ],
      "answerIndex": 1,
      "explanation": "**Dynamic Host Port Mapping** (host port = 0) ให้ ECS สุ่ม host port ทำให้รันหลาย container ของ image เดียวกันบน instance เดียวได้ และ **ALB** route ไปยัง dynamic port ได้ · host port 80 ซ้ำกันบน instance เดียวไม่ได้ · network mode host ใช้ port ของ instance ตรง ๆ ทำให้ชนกัน · CLB ไม่ support dynamic host port mapping"
    },
    {
      "q": "ระบบ microservices บน ECS Fargate ต้องรองรับ path-based routing (`/orders`, `/users`) ไปยังคนละ service ทีม legacy เสนอให้ใช้ load balancer ตัวเดิมที่เป็น Classic Load Balancer ควรเลือก load balancer แบบใดที่ **ใช้งานได้จริงกับ Fargate และ routing แบบนี้**?",
      "options": [
        "Classic Load Balancer ตัวเดิมพร้อม listener แยกตาม port ต่อ service แต่ละตัวในระบบ",
        "Network Load Balancer พร้อม listener rule แยกตาม path ไปยังแต่ละ target group",
        "ALB ที่มี listener rule แยกตาม path ไปยังแต่ละ target group",
        "Gateway Load Balancer ที่ส่ง traffic ไปยัง appliance ก่อนเข้า ECS service"
      ],
      "answerIndex": 2,
      "explanation": "**ALB** รองรับ HTTP/HTTPS, path/host-based routing และใช้กับ Fargate ได้ จึงเหมาะกับ microservices · **CLB ไม่ support Fargate** และไม่มี routing ขั้นสูง · NLB ทำงาน layer 4 (TCP/UDP) ไม่มี path-based rule · Gateway Load Balancer ใช้กับ network appliance ไม่ใช่การ route ไป microservices"
    },
    {
      "q": "ECS service บน EC2 launch type ตั้ง Service Auto Scaling แบบ target tracking ที่ CPU 60% ไว้แล้ว ช่วง peak พบว่า task ใหม่ค้างสถานะ PENDING เพราะ **ไม่มี instance ว่างพอ** ทีมต้องการให้ capacity ของ instance scale ตาม task อัตโนมัติ ควรทำอย่างไร?",
      "options": [
        "เพิ่ม step scaling policy อีกตัวบน ECS service ตาม memory utilization ของ task",
        "เปลี่ยน placement strategy เป็น binpack เพื่ออัด task ให้เต็ม instance ที่มีอยู่ตอนนี้",
        "เพิ่ม maximumPercent ของ deploymentConfiguration เป็น 200 เพื่อให้ task ใหม่เปิดได้",
        "ใช้ ECS Cluster Capacity Provider ที่ผูกกับ Auto Scaling Group"
      ],
      "answerIndex": 3,
      "explanation": "Service Auto Scaling scale **tasks** ไม่ได้ scale **EC2 instances** ให้ ต้องใช้ **Capacity Providers** (แนะนำ) ที่จัดการ scaling ของ ASG ตามความต้องการของ task · step scaling ที่ service ยังเพิ่มแค่ task ซึ่งค้าง PENDING เหมือนเดิม · binpack จัดวาง task บน instance ที่มี แต่ไม่ได้เพิ่ม capacity · maximumPercent เกี่ยวกับ deployment ไม่ใช่ capacity"
    },
    {
      "q": "แอป e-commerce บน ECS รู้ล่วงหน้าว่า traffic จะพุ่งทุกวันเวลา 9:00 น. และลดลงหลัง 18:00 น. ทีมต้องการให้จำนวน task พร้อมก่อน traffic มาถึง **โดยไม่ต้องรอให้ metric ขึ้นก่อน** ควรใช้ scaling แบบใด?",
      "options": [
        "Scheduled Scaling ของ ECS Service Auto Scaling ตามเวลาที่กำหนด",
        "Target Tracking Scaling ที่ CPU utilization 60%",
        "Step Scaling ตาม CloudWatch Alarm ของ ALB request count",
        "EC2 Auto Scaling ของ instance ที่ตั้ง scheduled action ไว้ 9:00"
      ],
      "answerIndex": 0,
      "explanation": "**Scheduled Scaling** ปรับจำนวน task ตามตารางเวลาล่วงหน้า เหมาะเมื่อรู้ pattern แน่นอน · Target Tracking และ Step Scaling ตอบสนองหลัง metric เปลี่ยนแล้ว จึงไม่พร้อมก่อน traffic มาถึง · EC2 Auto Scaling เพิ่ม instance ไม่ได้เพิ่ม **task** (Service Auto Scaling ใช้ Application Auto Scaling คนละตัว)"
    },
    {
      "q": "ECS service มี desiredCount = 4 ทีมต้อง deploy task definition revision ใหม่แบบ rolling update โดย **capacity ของ service ห้ามลดต่ำกว่า 4 task ระหว่าง deploy** และใช้ Fargate ควรตั้ง deploymentConfiguration อย่างไร?",
      "options": [
        "minimumHealthyPercent = 50 และ maximumPercent = 100 ตามค่าที่ใช้บ่อย",
        "minimumHealthyPercent = 100 และ maximumPercent = 200",
        "minimumHealthyPercent = 0 และ maximumPercent = 100 เพื่อประหยัดทรัพยากร",
        "minimumHealthyPercent = 50 และ maximumPercent = 200 เพื่อให้ deploy เร็วขึ้น"
      ],
      "answerIndex": 1,
      "explanation": "`minimumHealthyPercent = 100` ทำให้ต้องมี task healthy ครบ 4 ตลอด และ `maximumPercent = 200` ให้เปิด task ใหม่ได้ก่อนปิดของเก่า (Fargate ไม่มีปัญหาเรื่อง capacity ของ instance) · min 50/max 100 ปิด task เก่า 2 ตัวก่อน ทำให้ capacity ลด · min 0 ปิดทั้งหมดได้ · min 50/max 200 ยังยอมให้ healthy เหลือ 2 ตัว"
    },
    {
      "q": "ทีม deploy ECS service ด้วย rolling update แล้วบางครั้ง task ใหม่ start ไม่สำเร็จวนซ้ำ ทำให้ deployment ค้างนาน ทีมต้องการให้ ECS **ตรวจจับ deployment ที่ล้มเหลวและ rollback ไปเวอร์ชันที่สำเร็จล่าสุดอัตโนมัติ** โดยไม่เพิ่มบริการอื่น ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน deployment controller เป็น CODE_DEPLOY แล้วตั้ง deployment group ขึ้นมาใหม่",
        "ตั้ง EventBridge rule จับ task STOPPED แล้วเรียก Lambda ให้ update service กลับ",
        "เปิด deployment circuit breaker พร้อมตั้ง rollback เป็น true",
        "ตั้ง minimumHealthyPercent = 100 เพื่อไม่ให้ task เก่าถูกหยุดไปในระหว่าง deploy"
      ],
      "answerIndex": 2,
      "explanation": "**Deployment circuit breaker** (`enable`, `rollback`) จะตีว่า deployment failed เมื่อ task ใหม่ start ไม่สำเร็จซ้ำ ๆ และ rollback ไป deployment ล่าสุดที่สำเร็จ (ใช้กับ rolling update) · CodeDeploy เป็นบริการเพิ่มและเปลี่ยนวิธี deploy · EventBridge + Lambda ต้องเขียนโค้ดและเพิ่มบริการ · minimumHealthyPercent กัน capacity ลด แต่ไม่ rollback"
    },
    {
      "q": "ทีมต้องการ deploy เวอร์ชันใหม่ของ ECS service โดย **ส่ง traffic จริงเพียง 10% ไปยังเวอร์ชันใหม่ก่อน** แล้วค่อยสลับทั้งหมดหลังสังเกตผล 5 นาที และ service อยู่หลัง ALB ควรเลือกแบบใด?",
      "options": [
        "ใช้ rolling update ด้วย minimumHealthyPercent = 90 และ maximumPercent = 110 ตามปกติ",
        "ใช้ deployment circuit breaker พร้อม CloudWatch alarm ของ ALB 5xx ตรวจจับปัญหา",
        "ใช้ Scheduled Scaling เพิ่ม task เวอร์ชันใหม่ทีละ 10% ทุก 5 นาทีตามตารางเวลา",
        "ใช้ canary ผ่าน CodeDeploy (`ECSCanary10Percent5Minutes`) หรือ ECS native canary"
      ],
      "answerIndex": 3,
      "explanation": "**Canary** ส่ง traffic บางส่วนไปเวอร์ชันใหม่ก่อน เช่น `CodeDeployDefault.ECSCanary10Percent5Minutes` หรือ strategy `CANARY` ของ ECS (ต้องมี load balancer) · rolling update ค่อย ๆ แทน task แต่ไม่ได้ควบคุมสัดส่วน traffic 10% อย่างแน่นอน · circuit breaker/alarm ใช้ตรวจจับความล้มเหลว ไม่ได้แบ่ง traffic · Scheduled Scaling ปรับจำนวน task ไม่ใช่การ deploy เวอร์ชัน"
    },
    {
      "q": "เมื่อผู้ใช้ upload ไฟล์ CSV ขึ้น S3 bucket ระบบต้องรัน container บน Fargate เพื่อประมวลผลไฟล์และเขียนผลลง DynamoDB งานนาน 30 นาทีต่อไฟล์ ทีมต้องการ **ให้เกิดจาก event โดยไม่ต้องมี service ที่รันตลอด** ควรออกแบบอย่างไร?",
      "options": [
        "S3 ส่ง event ไป EventBridge แล้ว rule ตั้ง target เป็น ECS task บน Fargate",
        "สร้าง ECS service desiredCount = 1 ที่ poll S3 bucket ทุกนาทีเพื่อหาไฟล์ใหม่",
        "ตั้ง ECS task ให้ subscribe S3 event notification โดยตรงโดยไม่มีตัวกลาง",
        "ใช้ EventBridge Scheduler รัน ECS task ทุกชั่วโมงเพื่อตรวจไฟล์ใหม่ใน bucket"
      ],
      "answerIndex": 0,
      "explanation": "Pattern ที่ถูกคือ **S3 -> EventBridge rule -> ECS task (Fargate)** โดย task ใช้ Task Role เข้าถึง S3/DynamoDB และ EventBridge ใช้ role ของตัวเองสั่ง RunTask · service ที่ poll ตลอดเวลาขัดกับเงื่อนไขไม่ให้รันตลอด · ECS ไม่ได้ trigger เองจาก S3 ต้องมี EventBridge สั่ง · การรันตามตารางเวลาไม่ได้ตอบสนองตาม event และอาจหน่วงถึงหนึ่งชั่วโมง"
    },
    {
      "q": "worker บน ECS service อ่านงานจาก SQS queue ปริมาณงานผันผวนมากระหว่างวัน ทีมต้องการให้จำนวน task **เพิ่ม/ลดตามจำนวน message ที่รออยู่ใน queue** ควรตั้งค่าอย่างไร?",
      "options": [
        "ใช้ ECS Service Auto Scaling ตาม ECS Service Average CPU Utilization ของ service",
        "Application Auto Scaling ตาม metric `ApproximateNumberOfMessagesVisible`",
        "ตั้ง SQS เป็น event source mapping ของ ECS service เพื่อให้ scale ตาม batch size",
        "ใช้ ECS Capacity Provider ตาม metric ALB Request Count Per Target ของ target group"
      ],
      "answerIndex": 1,
      "explanation": "รูปแบบ **ECS service + SQS + Application Auto Scaling** scale task ตาม `ApproximateNumberOfMessagesVisible` ผ่าน CloudWatch ซึ่งสะท้อนปริมาณงานจริง · CPU อาจไม่สัมพันธ์กับจำนวน message ที่ค้าง · event source mapping เป็นของ Lambda ไม่ใช่ ECS · Capacity Provider scale instance และ ALB request count ไม่เกี่ยวกับ worker ที่อ่าน queue"
    },
    {
      "q": "ทีม SRE ต้องการ **แจ้งเตือนทีมทันทีเมื่อ ECS task หยุดทำงานผิดปกติ** (สถานะ STOPPED) ในคลัสเตอร์ production โดยใช้บริการที่ ECS ส่งข้อมูลให้อยู่แล้ว และตั้งค่าน้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "เปิด CloudTrail แล้วสร้าง metric filter จับ API StopTask ทุกครั้งที่มีการเรียกใช้",
        "ให้ application ใน container เรียก SNS เองก่อนที่ process จะจบการทำงานทุกครั้ง",
        "EventBridge rule จับ Task state change ที่ STOPPED แล้วส่งไป SNS",
        "ตั้ง CloudWatch alarm บน ECS Service Average CPU ที่ต่ำกว่า 1% ติดต่อกันหลายนาที"
      ],
      "answerIndex": 2,
      "explanation": "ECS ส่ง event **Task state change** (รวมถึง Service action, Deployment state change) ไป **EventBridge** อัตโนมัติ ตั้ง rule จับ STOPPED แล้วส่ง SNS/Lambda ได้เลย · CloudTrail จับ API call แต่ task ที่ crash เองไม่ได้เกิดจาก StopTask · application อาจ crash ก่อนได้เรียก SNS · CPU ต่ำไม่ได้บ่งบอกว่า task หยุด และหน่วงเวลา"
    },
    {
      "q": "container ใน ECS ต้องใช้ DB password ที่ต้อง **หมุนอัตโนมัติทุก 30 วัน** ทีมไม่ต้องการ hardcode รหัสผ่านใน image หรือ task definition ควรส่งค่าเข้า container อย่างไร?",
      "options": [
        "เก็บใน field `environment` ของ task definition แล้วอัปเดต revision ทุก 30 วัน",
        "เก็บเป็น SSM Parameter Store SecureString แล้วอ้างผ่าน field `environment`",
        "เก็บไฟล์ password ใน EFS แล้ว mount เข้า container ทุก task",
        "เก็บใน Secrets Manager แล้วอ้างผ่าน field `secrets` ใน task definition"
      ],
      "answerIndex": 3,
      "explanation": "**Secrets Manager** รองรับ **automatic rotation** ของ DB credentials และ inject เข้า container ผ่าน field `secrets` ตอน container start (Task Execution Role ต้องมีสิทธิ์อ่าน/decrypt) · field `environment` เป็นค่า plain ที่เห็นใน task definition · Parameter Store ต้องอ้างผ่าน `secrets` ไม่ใช่ `environment` และไม่มี rotation ในตัว · ไฟล์ใน EFS ต้องจัดการ rotation และสิทธิ์เอง"
    },
    {
      "q": "ทีมเก็บค่า config ทั่วไปและ API key ไม่กี่ตัวสำหรับ ECS task และต้องการ **ค่าใช้จ่ายต่ำที่สุด** โดยไม่ต้องหมุน secret อัตโนมัติ แต่ task ยังได้รับค่า SecureString ได้ตอน start ปรากฏว่า task start ไม่ขึ้นพร้อม error AccessDenied ข้อใดคือการออกแบบที่ถูกต้อง?",
      "options": [
        "SSM Parameter Store และให้สิทธิ์อ่าน parameter กับ KMS decrypt แก่ Task Execution Role",
        "ใช้ SSM Parameter Store และให้สิทธิ์อ่าน parameter + decrypt KMS แก่ Task Role ของ application ที่รันอยู่",
        "ใช้ Secrets Manager และให้สิทธิ์ secretsmanager:GetSecretValue แก่ Task Role ของ app",
        "ใช้ Secrets Manager และเปิด rotation ทุก 30 วันเพื่อแก้ปัญหา AccessDenied"
      ],
      "answerIndex": 0,
      "explanation": "**SSM Parameter Store** ประหยัด (standard parameter ฟรี) เหมาะกับ config/secret ที่ไม่ต้อง rotate และ ECS ดึงค่าตอน container start ด้วย **Task Execution Role** ซึ่งต้องมีสิทธิ์อ่านและ decrypt KMS · Task Role เป็นสิทธิ์ของ application ไม่ใช่ตัวดึงค่า `secrets` · Secrets Manager แพงกว่าและยังผิด role อยู่ · rotation ไม่เกี่ยวกับ AccessDenied"
    },
    {
      "q": "แอป CMS บน ECS Fargate รันหลาย task กระจายหลาย AZ และทุก task ต้องอ่านเขียนไฟล์ upload ชุดเดียวกันแบบ **persistent ข้าม AZ** โดยยังเป็น serverless ทั้งระบบ ควรใช้ storage แบบใด?",
      "options": [
        "attach Amazon EBS volume ตัวเดียวให้ทุก task ร่วมกันใช้งาน",
        "mount Amazon EFS เข้าเป็น volume ใน task definition ของทุก task",
        "เพิ่ม Fargate ephemeral storage เป็น 200 GiB ผ่าน `ephemeralStorage`",
        "ใช้ bind mount จาก host path ให้ทุก task ใช้ร่วมกันข้าม AZ"
      ],
      "answerIndex": 1,
      "explanation": "**EFS** เป็น network file system แบบ serverless ที่ share ได้หลาย task หลาย AZ และใช้ได้ทั้ง EC2 และ Fargate (Fargate + EFS = fully serverless) · EBS ผูกกับ AZ เดียวและ attach ได้จำกัด · ephemeral storage หายเมื่อ task หยุดและไม่แชร์ข้าม task · bind mount แชร์ได้เฉพาะ container ใน task เดียวกัน ไม่ข้าม task/AZ"
    },
    {
      "q": "task บน Fargate ต้องแตกไฟล์ข้อมูลชั่วคราวขนาด ~120 GiB ระหว่างประมวลผล และไม่ต้องเก็บไว้หลัง task จบ ทีมต้องการวิธีที่ **ง่ายที่สุดและไม่ต้องเพิ่มบริการอื่น** ควรทำอย่างไร?",
      "options": [
        "mount Amazon EFS เพื่อเก็บไฟล์ชั่วคราวระหว่างประมวลผลแทนการใช้ local disk ของ task",
        "เปลี่ยนเป็น EC2 launch type แล้ว attach EBS volume ขนาด 150 GiB ให้กับ instance",
        "ตั้ง `ephemeralStorage` ใน task definition (สูงสุด 200 GiB)",
        "ใช้ bind mount ระหว่าง container เพื่อขยายพื้นที่ใช้งานของ task ให้ใหญ่ขึ้นตามต้องการ"
      ],
      "answerIndex": 2,
      "explanation": "Fargate มี ephemeral storage ค่าเริ่มต้นอย่างน้อย **20 GiB** (platform 1.4.0+) และเพิ่มได้ถึง **200 GiB** ผ่าน `ephemeralStorage` ข้อมูลหายเมื่อ task หยุด ตรงกับงานชั่วคราว · EFS เป็นบริการเพิ่มสำหรับ persistent shared storage · เปลี่ยนเป็น EC2 + EBS เพิ่มภาระดูแล · bind mount แค่แชร์พื้นที่เดิมระหว่าง container ไม่ได้เพิ่มขนาด"
    },
    {
      "q": "คลัสเตอร์ ECS บน EC2 launch type ต้องการวาง task ให้ **กระจายข้าม AZ ก่อนเพื่อ availability** แล้วภายในแต่ละ AZ ให้อัด task ให้เต็ม instance ตาม memory เพื่อ **ประหยัดค่าใช้จ่าย** ควรตั้ง placement strategy อย่างไร?",
      "options": [
        "`binpack` ตาม memory ตามด้วย `spread` ตาม `attribute:ecs.availability-zone`",
        "`random` อย่างเดียวเพื่อให้ ECS กระจาย task และประหยัดไปพร้อมกัน",
        "constraint `distinctInstance` ตามด้วย strategy `binpack` ตาม cpu",
        "`spread` ตาม `attribute:ecs.availability-zone` ตามด้วย `binpack` ตาม memory"
      ],
      "answerIndex": 3,
      "explanation": "strategy ใส่ต่อกันได้และประเมินตามลำดับ: **spread ตาม AZ** ก่อนเพื่อ availability แล้ว **binpack ตาม memory** เพื่ออัด instance ให้เต็มลดค่าใช้จ่าย · สลับลำดับจะให้ความสำคัญกับการอัดก่อน ทำให้ไม่กระจาย AZ · random ไม่รับประกันทั้งสองเป้าหมาย · distinctInstance ห้าม task อยู่ instance เดียวกัน ขัดกับการ binpack"
    },
    {
      "q": "ECR repository ของทีมมี image เก่าที่ไม่มี tag สะสมหลายพันตัวทำให้ค่า storage สูงขึ้นเรื่อย ๆ ทีมต้องการ **ลบ untagged image ที่เก่ากว่า 14 วันอัตโนมัติ** โดยไม่ต้องเขียนสคริปต์ ควรใช้อะไร?",
      "options": [
        "ตั้ง ECR lifecycle policy ให้ expire untagged image ที่เก่ากว่า 14 วัน",
        "เปิด tag immutability ของ repository เพื่อกันไม่ให้มี untagged image ใหม่",
        "ตั้ง S3 lifecycle rule บน bucket ที่ ECR ใช้เก็บ image เบื้องหลัง",
        "เปิด ECR replication ไป Region อื่นแล้วลบ repository ต้นทางทุกเดือน"
      ],
      "answerIndex": 0,
      "explanation": "**ECR lifecycle policy** ลบ image อัตโนมัติตามกฎ เช่น untagged ที่เก่ากว่า X วัน หรือเก็บแค่ N ตัวล่าสุด (ทดสอบ rule ก่อน apply ได้) ช่วยลดค่า storage · tag immutability กันการ push ทับ tag ไม่ได้ลบ image เก่า · bucket S3 เบื้องหลัง ECR ไม่ได้ให้ลูกค้าจัดการโดยตรง · replication เพิ่มสำเนาและค่าใช้จ่าย ไม่ใช่การลบ"
    },
    {
      "q": "ทีม release พบว่ามีคน push image ทับ tag `v1.4.2` ที่ production อ้างอยู่ ทำให้ deploy ได้เวอร์ชันผิด ทีมต้องการ **ป้องกันไม่ให้ tag ที่มีอยู่แล้วถูกเขียนทับ** ใน repository นั้น ควรทำอย่างไร?",
      "options": [
        "ตั้ง ECR lifecycle policy ให้เก็บเฉพาะ image ล่าสุดที่มี tag",
        "เปิด tag immutability ของ ECR repository",
        "เปิด scan on push ด้วย enhanced scanning ของ Amazon Inspector",
        "ตั้ง repository policy ให้ account อื่น pull image ได้อย่างเดียว"
      ],
      "answerIndex": 1,
      "explanation": "**Tag immutability** ห้าม push ทับ tag เดิม จึงกันการ overwrite tag ที่ production อ้างอยู่ · lifecycle policy ใช้ลบ image เก่า ไม่ได้กันการเขียนทับ · scan on push ตรวจ vulnerability ไม่ได้ควบคุม tag · repository policy ควบคุมว่าใคร pull/push ได้ แต่ทีมภายในที่มีสิทธิ์ push ยังเขียนทับได้"
    },
    {
      "q": "บริษัทมีหลาย AWS account และต้องการให้ ECS ใน account B **pull image จาก private ECR ใน account A** ได้โดยไม่ต้องเปิด repository เป็น public และไม่ต้องคัดลอก image เอง ควรทำอย่างไร?",
      "options": [
        "ย้าย image ไป ECR Public Gallery แล้วให้ account B pull จากที่นั่นโดยไม่ต้องมีสิทธิ์",
        "แชร์ access key ของ IAM user ใน account A ให้ account B ใช้ docker login",
        "เพิ่ม ECR repository policy ใน account A ที่ให้ role ของ account B pull",
        "ตั้ง VPC endpoint ของ ECR ใน account B ชี้ไปยัง repository ของ account A"
      ],
      "answerIndex": 2,
      "explanation": "**Repository policy** (resource-based) อนุญาต account/role อื่นให้ pull ได้แบบ cross-account โดยไม่ต้องเปิด public · ECR Public ทำให้ image เป็นสาธารณะ ผิดเงื่อนไข · แชร์ access key เป็น anti-pattern ด้าน security · VPC endpoint ให้เส้นทางเครือข่าย ไม่ได้ให้สิทธิ์ cross-account (ยังต้องมี repository policy)"
    },
    {
      "q": "ทีม security ต้องการให้ image ใน ECR ถูกสแกนหาช่องโหว่ **ทั้งระดับ OS และ language packages** และสแกนต่อเนื่องเมื่อมี CVE ใหม่ ไม่ใช่แค่ตอน push ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด ECR basic scanning แบบ scan on push ต่อ repository",
        "เปิด tag immutability และ lifecycle policy เพื่อเก็บเฉพาะ image ที่ปลอดภัย",
        "ใช้ Amazon GuardDuty สแกน image ใน ECR ทุกครั้งที่มีการ pull",
        "เปิด ECR enhanced scanning ที่ทำงานร่วมกับ Amazon Inspector แบบ continuous"
      ],
      "answerIndex": 3,
      "explanation": "**Enhanced scanning** (powered by **Amazon Inspector**) สแกนลึกทั้ง OS และ language packages และเลือก scan on push หรือ **continuous** ได้ · basic scanning ใช้ CVE ของ open source และไม่ครอบคลุม language packages ลึกเท่า · tag immutability/lifecycle ไม่ได้สแกนช่องโหว่ · GuardDuty ตรวจจับภัยคุกคาม ไม่ใช่ตัวสแกน vulnerability ของ image ใน ECR ตามบทเรียน"
    },
    {
      "q": "องค์กรรัน workload บน Kubernetes ใน data center อยู่แล้ว ใช้ Helm chart และ operators หลายตัว และต้องการย้ายมา AWS โดย **คงความ portable ข้าม cloud** และไม่ต้องเขียน deployment ใหม่ ควรเลือกบริการใด?",
      "options": [
        "Amazon EKS พร้อม managed node groups หรือ Fargate profiles",
        "Amazon ECS บน Fargate พร้อมแปลง Helm chart เป็น task definition",
        "AWS Copilot เพื่อสร้าง ALB, ECR และ ECS ให้จาก Helm chart เดิม",
        "AWS App Runner เพื่อ deploy container จาก image ได้โดยไม่ต้องรู้ infra"
      ],
      "answerIndex": 0,
      "explanation": "**EKS** เป็น managed Kubernetes (open standard, cloud-agnostic) รองรับ ecosystem เช่น Helm/operators และย้าย K8s เดิมจาก on-premises ได้ · ECS เป็น orchestrator ของ AWS เอง ต้องเขียน deployment ใหม่และไม่ portable · Copilot เป็น CLI ที่ deploy บน ECS/Fargate ไม่ได้อ่าน Helm chart · App Runner เน้น web app ง่าย ๆ ไม่ใช่ Kubernetes workload"
    },
    {
      "q": "ทีม developer ต้องการเครื่องมือ **command line** ที่สร้าง infrastructure ที่จำเป็น (ALB, ECR, ECS service) ให้อัตโนมัติจาก config ง่าย ๆ เพื่อ build และ release containerized app บน ECS/Fargate โดยไม่ต้องเขียน CloudFormation เอง ควรใช้อะไร?",
      "options": [
        "Amazon EKS พร้อม kubectl ที่สร้าง ALB, ECR และ ECS service ให้อัตโนมัติ",
        "AWS Copilot CLI สำหรับสร้างและ deploy application บน ECS และ Fargate",
        "Amazon ECR CLI ที่สร้าง ECS service และ ALB ให้หลัง docker push",
        "AWS App Runner ที่สร้าง ECS cluster และ ALB ใน account ของเราให้จัดการต่อ"
      ],
      "answerIndex": 1,
      "explanation": "**AWS Copilot** เป็น **CLI** ที่ช่วย build, release และ operate containerized app บน **ECS/Fargate** โดยสร้าง ALB, ECR, ECS ให้จาก config ง่าย ๆ · EKS/kubectl เป็นโลก Kubernetes ไม่ได้สร้าง ECS service · ECR เป็น registry เก็บ image ไม่ได้สร้าง ECS/ALB · App Runner เป็นบริการ managed ไม่ได้สร้าง ECS cluster ให้เราจัดการ · หมายเหตุ AWS ประกาศ end-of-support ของ Copilot CLI วันที่ 12 มิ.ย. 2026 (ทางย้ายที่ AWS แนะนำคือ ECS Express Mode หรือ CDK) แต่เนื้อหาคอร์สและคลังข้อสอบยังอ้าง Copilot"
    },
    {
      "q": "บน EC2 launch type ที่ใช้ AMI ซึ่งไม่ใช่ ECS-optimized AMI ทีมตั้ง taskRoleArn ใน task definition แล้ว แต่ application ใน container ยังได้รับสิทธิ์ของ EC2 instance role แทน Task Role ที่กำหนด instance ถูกสร้างด้วย user data ที่ตั้งแค่ `ECS_CLUSTER=prod` ควรแก้อย่างไร?",
      "options": [
        "เปลี่ยน network mode ของ task เป็น host เพื่อให้ task มองเห็น role ของตัวเองได้",
        "ย้าย policy ของ Task Role ไปแนบที่ Task Execution Role แทนเพื่อให้ agent ใช้งาน",
        "เพิ่ม `ECS_ENABLE_TASK_IAM_ROLE=true` ใน `/etc/ecs/ecs.config`",
        "เพิ่ม `ECS_CLUSTER=prod` ซ้ำใน ecs.config แล้ว restart ECS Agent ที่ instance นั้น"
      ],
      "answerIndex": 2,
      "explanation": "บน instance ที่ไม่ใช้ ECS-optimized AMI ต้องตั้ง **`ECS_ENABLE_TASK_IAM_ROLE=true`** ใน `/etc/ecs/ecs.config` (ผ่าน user data) task จึงจะใช้ **Task Role** ได้ · network mode host ไม่ได้เปิดการใช้ Task Role · Task Execution Role เป็นสิทธิ์ของ ECS agent ไม่ใช่ application · `ECS_CLUSTER` แค่ผูก instance เข้า cluster ไม่เกี่ยวกับ Task Role"
    },
    {
      "q": "ทีมต้องการรัน log collector agent **หนึ่ง task ต่อทุก container instance** ในคลัสเตอร์ ECS EC2 launch type และเมื่อเพิ่ม instance ใหม่ agent ต้องถูกวางให้อัตโนมัติ ควรใช้แบบใด?",
      "options": [
        "สร้าง ECS service แบบ Replica ที่ desiredCount เท่ากับจำนวน instance",
        "รัน standalone task ด้วย RunTask บนทุก instance ครั้งเดียว",
        "ใช้ placement constraint distinctInstance กับ service แบบ Replica",
        "สร้าง ECS service แบบ Daemon scheduling strategy"
      ],
      "answerIndex": 3,
      "explanation": "**Daemon** รัน task 1 ตัวต่อ container instance เหมาะกับ agent เก็บ log/metrics และวางให้ instance ใหม่อัตโนมัติ · Replica ระบุจำนวน task คงที่ ต้องคอยปรับ desiredCount เองเมื่อ instance เปลี่ยน · standalone task รันครั้งเดียวไม่ถูกแทนที่และไม่ครอบคลุม instance ใหม่ · distinctInstance กันซ้ำ instance แต่ไม่รับประกันว่าครบทุก instance"
    }
  ],
  "examQuestions": [
    {
      "q": "บริษัทฟินเทคแห่งหนึ่งรัน REST API แบบ container บน EC2 สองเครื่องด้วย `docker run` ทีมมี developer เพียง 3 คน และต้อง patch OS ทุกเดือนพร้อมเฝ้าดูจำนวนเครื่องช่วง peak API ต้องอยู่ใน private subnet เพื่อเชื่อมต่อ RDS และต้องกำหนด CPU/memory ต่อ container ได้ ทีมต้องการย้ายไปใช้ container orchestration บน AWS ที่มี **operational overhead น้อยที่สุด** ควรเลือกแบบใด",
      "options": [
        "Amazon ECS ที่ใช้ EC2 launch type พร้อม capacity provider แบบ managed scaling บน ASG ที่ใช้ ECS-optimized AMI",
        "Amazon ECS ที่ใช้ Fargate launch type โดยกำหนด CPU และ memory ใน task definition",
        "Amazon EKS ที่ใช้ managed node groups พร้อม Cluster Autoscaler เพื่อปรับจำนวน worker node ตามโหลด",
        "AWS Elastic Beanstalk แบบ Docker platform ใน VPC ที่เปิด managed platform updates ให้ทำงานรายสัปดาห์"
      ],
      "answerIndex": 1,
      "explanation": "Fargate launch type ไม่มี EC2 instance ให้ทีมดูแล จึงไม่ต้อง patch OS หรือ scale เครื่อง เพียงกำหนด CPU/memory ต่อ task แล้ว AWS จัดการ compute ให้ · ECS บน EC2 แม้มี capacity provider ช่วย scale ASG แต่ยังต้องดูแล AMI และ patch instance เอง · EKS managed node groups ลดงาน node บางส่วนแต่ยังเป็น EC2 ที่ต้องจัดการ และ Kubernetes เองก็เพิ่มความซับซ้อนให้ทีมเล็ก · Elastic Beanstalk ยังรันบน EC2 instance ที่ต้องดูแล capacity และ platform ซึ่ง overhead สูงกว่า Fargate"
    },
    {
      "q": "บริษัทรัน ECS cluster แบบ EC2 launch type ที่มี task จากทีม billing และทีม reporting ปะปนกันบน container instance ชุดเดียวกัน task ของทีม billing ต้องเขียน DynamoDB table `Invoices` ส่วน task ของทีม reporting ต้องอ่านได้เฉพาะ S3 bucket หนึ่งเท่านั้น ทีม security ต้องการให้แต่ละ task ได้สิทธิ์ตามงานของตนเอง และไม่ให้ task หนึ่งใช้สิทธิ์ของอีก task ได้ โดยยึดหลัก **least privilege** ควรทำอย่างไร",
      "options": [
        "เพิ่ม policy ของทั้งสองทีมเข้า instance profile role ของ container instance เพื่อให้ ECS agent ส่งต่อสิทธิ์ให้ task",
        "เพิ่ม policy ของทั้งสองทีมเข้า Task Execution Role กลางที่ทุก task ใน cluster ใช้เพื่อ pull image อยู่แล้ว",
        "สร้าง IAM role แยกให้แต่ละ task definition แล้วระบุใน `taskRoleArn` ของ task นั้น",
        "สร้าง IAM user ของแต่ละทีมและเก็บ access key ไว้ใน Secrets Manager ให้ task ดึงมาใช้ตอน start"
      ],
      "answerIndex": 2,
      "explanation": "`taskRoleArn` ผูก IAM role กับ task definition แต่ละตัว ทำให้ container ได้เฉพาะสิทธิ์ของงานนั้น จึงเป็น least privilege · instance profile role ถูกแชร์ให้ทุก task บน instance เดียวกัน จึงให้สิทธิ์เกินความจำเป็นกับ task ที่ไม่เกี่ยวข้อง · Task Execution Role มีไว้ให้ ECS agent ใช้ pull image และส่ง log ไม่ใช่ role ที่ application ใช้เรียก AWS API และการรวม policy ก็ยิ่งผิดหลัก least privilege · access key ของ IAM user เป็น long-term credentials ที่ต้อง rotate เองและเสี่ยงรั่ว ขณะที่ task role ให้ temporary credentials หมุนอัตโนมัติ"
    },
    {
      "q": "developer deploy task definition revision ใหม่บน Fargate แต่ task หยุดทันทีหลังสถานะ PROVISIONING พร้อมข้อความ stopped reason ว่า `CannotPullContainerError ... is not authorized to perform: ecr:GetAuthorizationToken` ทั้งที่ image มีอยู่ใน private repository ใน account เดียวกัน และ Task Role ของแอปมีสิทธิ์ S3 และ DynamoDB ครบแล้ว ควรแก้ไขที่จุดใด",
      "options": [
        "เพิ่ม `ecr:GetAuthorizationToken` และ `ecr:BatchGetImage` ให้ Task Role เพราะเป็น role ที่ container ใช้ระหว่างรัน",
        "เพิ่ม repository policy ของ ECR ให้ Task Role ใช้ `ecr:BatchGetImage` และ `ecr:GetDownloadUrlForLayer` แทน",
        "เพิ่ม ECR permission ให้ instance profile role ที่ผูกกับ Fargate host เพราะ host เป็นผู้ pull image ให้ task",
        "เพิ่มสิทธิ์ ECR ให้ Task Execution Role ผ่าน identity policy เช่น `AmazonECSTaskExecutionRolePolicy`"
      ],
      "answerIndex": 3,
      "explanation": "การ pull image จาก ECR และการส่ง log ทำโดย ECS agent ก่อน container เริ่ม จึงใช้ Task Execution Role ซึ่งต้องมี `ecr:GetAuthorizationToken` และสิทธิ์อ่าน layer · Task Role เป็นสิทธิ์ที่ application code ใช้หลัง container start แล้ว ไม่เกี่ยวกับการ pull image · repository policy ใช้ให้สิทธิ์ข้าม account เป็นหลัก และ `GetAuthorizationToken` ไม่ใช่ action ที่ผูกกับ resource ใน repository จึงต้องให้ผ่าน identity policy ของ execution role · Fargate ไม่มี instance profile ที่ลูกค้าจัดการ เพราะ host อยู่ในความดูแลของ AWS"
    },
    {
      "q": "ทีมรัน ECS บน EC2 launch type และ task definition ใช้ network mode `bridge` เพื่อให้ container ของ service เดียวกันสามตัวรันบน instance เดียวกัน โดยทุกตัว listen ที่ port 80 ภายใน container ปัจจุบัน task ตัวที่สองและสามไม่ถูกวางบน instance นั้นเพราะ port ที่ host ชนกัน ทีมต้องให้ traffic จากภายนอกกระจายไปทุก task ได้ ควรตั้งค่าอย่างไร",
      "options": [
        "ตั้ง `hostPort` เป็น 0 ใน port mapping แล้วลงทะเบียน service กับ target group ของ ALB",
        "ตั้ง `hostPort` เป็น 80 ในทุก task แล้วลงทะเบียน service กับ Classic Load Balancer ที่ port เดียวกัน",
        "เปลี่ยน network mode เป็น `host` เพื่อให้ทุก container ใช้ port 80 ของ instance ร่วมกันและกระจายโดย load balancer",
        "ตั้ง `hostPort` เป็น 0 แล้วลงทะเบียน service กับ Classic Load Balancer เพื่อให้ port ที่สุ่มได้ถูก register ให้อัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "เมื่อ `hostPort` เป็น 0 ECS จะสุ่ม ephemeral port ให้แต่ละ task และ ALB ผ่าน target group รองรับ dynamic port mapping จึงรันหลาย task ที่ container port เดียวกันบน instance เดียวได้ · hostPort 80 ตายตัวทำให้ task ที่สองชนพอร์ตและวางไม่ได้ ไม่ว่าจะใช้ load balancer ชนิดใด · network mode host ผูก container เข้ากับ port ของ instance โดยตรง จึงรันสอง container ที่ port 80 พร้อมกันไม่ได้ · Classic Load Balancer ไม่รองรับ dynamic port mapping เพราะ register instance ด้วย port เดียว จึงใช้ hostPort 0 ร่วมกับ CLB ไม่ได้"
    },
    {
      "q": "ระบบ microservices ของบริษัทขายตั๋วรัน service `orders` และ `users` บน ECS Fargate โดยต้องการให้ URL เดียวกัน `/orders/*` และ `/users/*` ถูกส่งไปยัง service คนละตัว พร้อม terminate HTTPS ที่ load balancer ทีมโครงสร้างพื้นฐานเดิมใช้ Classic Load Balancer หนึ่งตัวต่อ service และเสนอให้ใช้ต่อ ควรเลือก load balancer แบบใดที่ **ตอบโจทย์ routing ตาม path โดยใช้ load balancer ตัวเดียว**",
      "options": [
        "Network Load Balancer ที่มี TLS listener และ rule แยกตาม path ไปยัง target group ของแต่ละ service",
        "Application Load Balancer ที่มี listener rule แยกตาม path ไปยัง target group ของแต่ละ service",
        "Classic Load Balancer ตัวเดียวที่ตั้ง listener หลาย port แล้วจับคู่แต่ละ port กับ service ที่ต้องการ",
        "Gateway Load Balancer ที่ส่ง traffic เข้า appliance ก่อนกระจายต่อไปยัง service ตาม path ที่ร้องขอ"
      ],
      "answerIndex": 1,
      "explanation": "ALB ทำงานที่ Layer 7 รองรับ listener rule ตาม path/host และ route ไปยัง target group หลายชุดจาก load balancer ตัวเดียว ใช้กับ Fargate ได้ผ่าน IP target · NLB ทำงานที่ Layer 4 ไม่มี path-based rule แม้จะ terminate TLS ได้ · Classic Load Balancer ไม่รองรับ path routing และไม่รองรับ target แบบ IP ของ Fargate ตัวเดียวต่อหลาย service จึงต้องแยก port ซึ่งไม่ใช่ URL เดียวกัน · Gateway Load Balancer ออกแบบมาส่ง traffic ผ่าน virtual appliance เช่น firewall ไม่ใช่ routing ของ application"
    },
    {
      "q": "แอปประมวลผลคำสั่งซื้อรันบน ECS EC2 launch type และตั้ง Service Auto Scaling แบบ target tracking ที่ CPU 60% ช่วงแคมเปญลดราคา service พยายามเพิ่มจำนวน task แต่ task ใหม่ค้างสถานะ PENDING พร้อม event ว่า `insufficient memory available` ในขณะที่ Auto Scaling Group ของ cluster ยังมี instance เท่าเดิม ทีมต้องการให้จำนวน container instance ปรับตามความต้องการของ task อัตโนมัติ โดยไม่ต้องเขียนโค้ดควบคุมเอง ควรทำอย่างไร",
      "options": [
        "เพิ่ม target tracking policy บน ASG ที่อิง `CPUUtilization` เฉลี่ยของ instance เพื่อเพิ่มเครื่องเมื่อ CPU สูง",
        "สร้าง Lambda ที่ตั้งเวลาตรวจจำนวน task สถานะ PENDING แล้วเรียก `SetDesiredCapacity` ของ ASG ตามจำนวนที่ขาด",
        "สร้าง ECS Capacity Provider จาก Auto Scaling Group แล้วเปิด managed scaling และกำหนดเป็น default strategy ของ cluster",
        "เปลี่ยน placement strategy เป็น `binpack` ตาม memory เพื่ออัด task ให้เต็ม instance ที่มีอยู่ก่อนขอ capacity เพิ่ม"
      ],
      "answerIndex": 2,
      "explanation": "Capacity Provider แบบ managed scaling ทำให้ ECS ส่งสัญญาณ `CapacityProviderReservation` ให้ ASG เพิ่มหรือลด instance ตามความต้องการจริงของ task รวมถึงกรณี task PENDING เพราะ memory ไม่พอ · ASG scale ตาม CPU ของ instance ไม่เห็นว่ามี task รอ จึงอาจไม่ scale ทั้งที่ memory เต็ม · Lambda ตรวจ PENDING ได้ผลแต่ต้องเขียนและดูแลโค้ดเอง ขัดกับเงื่อนไขไม่เขียนโค้ด · binpack ช่วยใช้ที่ว่างให้คุ้ม แต่ไม่เพิ่มจำนวน instance เมื่อ capacity หมดแล้ว"
    },
    {
      "q": "เว็บไซต์ข่าวรันบน ECS service หลัง ALB พบ pattern ที่คาดการณ์ได้ว่า traffic พุ่งขึ้นทันทีทุกวันเวลา 07:00 น. จนทำให้ target tracking ที่ CPU 50% ตอบสนองช้ากว่าที่ผู้ใช้เข้ามา ส่งผลให้ response time สูงใน 10 นาทีแรก ทีมต้องการให้จำนวน task พร้อมก่อน traffic มาถึง และลดลงอัตโนมัติหลังเวลาเลิกงาน ควรใช้การตั้งค่า scaling แบบใดร่วมกับ service",
      "options": [
        "Target tracking ที่ลดเป้าหมาย CPU เหลือ 30% เพื่อให้ตอบสนองไวขึ้นตั้งแต่เริ่มมี request",
        "Step scaling จาก CloudWatch alarm ของ `RequestCountPerTarget` บน ALB เพื่อเพิ่ม task เป็นขั้นเมื่อ request สูง",
        "Scheduled action ของ EC2 Auto Scaling Group ที่เพิ่มจำนวน instance ล่วงหน้าเวลา 06:45 น. ของทุกวัน",
        "Scheduled scaling ของ Application Auto Scaling ที่ปรับ min/max capacity ของ service ตามเวลา"
      ],
      "answerIndex": 3,
      "explanation": "Scheduled scaling ของ Application Auto Scaling ปรับ min/max capacity ของ ECS service ตามเวลาที่กำหนด จึงมี task พร้อมก่อน traffic มาถึงโดยไม่ต้องรอ metric · ลดเป้าหมาย CPU ของ target tracking ยังคงเป็น reactive ต้องรอให้ metric ขยับก่อน แม้จะไวขึ้นก็ยังช้ากว่า pre-warm · step scaling จาก alarm ก็ต้องรอให้ metric ผ่าน threshold เช่นกัน · scheduled action ของ ASG เพิ่ม instance ได้แต่ไม่ได้เพิ่ม desired count ของ ECS service จึงไม่มี task ใหม่เกิดขึ้น"
    },
    {
      "q": "ECS service บน Fargate มี `desiredCount` เท่ากับ 4 และอยู่หลัง ALB ทีมต้องปล่อย task definition revision ใหม่แบบ rolling update ข้อกำหนดของ SLA คือ ระหว่าง deploy ต้องมี task ที่ healthy อย่างน้อย 4 ตัวตลอดเวลา และบัญชีมี quota Fargate เพียงพอสำหรับ task เพิ่มชั่วคราว ควรตั้ง `deploymentConfiguration` อย่างไร",
      "options": [
        "`minimumHealthyPercent` = 100 และ `maximumPercent` = 200",
        "`minimumHealthyPercent` = 100 และ `maximumPercent` = 100 เพื่อควบคุมจำนวน task ไม่ให้เกิน desired count",
        "`minimumHealthyPercent` = 50 และ `maximumPercent` = 200 เพื่อให้ ECS แทนที่ task เก่าได้เร็วขึ้นระหว่าง deploy",
        "`minimumHealthyPercent` = 75 และ `maximumPercent` = 150 เพื่อสมดุลระหว่างความเร็วกับ capacity ที่เหลือ"
      ],
      "answerIndex": 0,
      "explanation": "ต้องมี healthy 4 ตัวตลอดเวลาจึงต้องตั้ง minimum 100% และต้องมีที่ว่างให้ task ใหม่เกิดก่อนหยุด task เก่า จึงต้องตั้ง maximum มากกว่า 100% เช่น 200% · maximum 100% คู่กับ minimum 100% ไม่เหลือ capacity ให้เริ่ม task ใหม่ ECS จึง deploy ต่อไม่ได้ · minimum 50% อนุญาตให้ลดเหลือ 2 task ซึ่งละเมิด SLA · minimum 75% ลดเหลือ 3 task ได้ จึงต่ำกว่าข้อกำหนด 4 ตัวเช่นกัน"
    },
    {
      "q": "ทีมแพลตฟอร์มปล่อย ECS service ด้วย rolling update ซึ่งบางครั้ง task ใหม่ crash ตอน start ซ้ำ ๆ ทำให้ deployment ค้างอยู่หลายสิบนาทีและทีมต้องคอยสังเกตแล้ว rollback ด้วยมือ ผู้บริหารต้องการให้ระบบตรวจจับ deployment ที่ล้มเหลวและย้อนกลับไปยัง revision ที่เสถียรล่าสุดโดยอัตโนมัติ โดยใช้ ECS deployment controller เดิมและ **ไม่เพิ่มบริการอื่น** ควรทำอย่างไร",
      "options": [
        "เปลี่ยน deployment controller เป็น `CODE_DEPLOY` แล้วสร้าง application และ deployment group พร้อม alarm สำหรับ rollback",
        "เปิด deployment circuit breaker ใน deployment configuration พร้อมกำหนด rollback ให้ทำงาน",
        "สร้าง EventBridge rule จับ task state change ที่ STOPPED แล้วเรียก Lambda เพื่อเรียก `UpdateService` กลับ revision เดิม",
        "ตั้ง `minimumHealthyPercent` เป็น 100 และเพิ่ม health check grace period เพื่อให้ task ใหม่มีเวลาเริ่มต้นนานขึ้น"
      ],
      "answerIndex": 1,
      "explanation": "deployment circuit breaker เป็นความสามารถของ ECS rolling update ที่ตรวจว่า task ใหม่ start ไม่สำเร็จซ้ำจนเกิน threshold แล้ว mark deployment เป็น failed และ rollback อัตโนมัติ ไม่ต้องมีบริการเสริม · CodeDeploy controller ใช้ blue/green และต้องตั้งค่าบริการและ deployment group เพิ่ม ขัดกับเงื่อนไขไม่เพิ่มบริการ · EventBridge ร่วมกับ Lambda ทำได้แต่ต้องเขียนและดูแลโค้ดเพิ่ม · minimumHealthyPercent และ grace period ช่วยไม่ให้ task เก่าหายหรือ task ใหม่ถูกฆ่าเร็วเกินไป แต่ไม่ได้ตรวจความล้มเหลวหรือ rollback"
    },
    {
      "q": "แพลตฟอร์ม e-commerce รัน ECS service หลัง ALB ที่มี target group สองชุด (blue และ green) ทีมต้องการ deploy เวอร์ชันใหม่โดยส่ง traffic จริงเพียง 10% ไปยังเวอร์ชันใหม่ก่อน รอสังเกต 5 นาที หากไม่มี alarm ผิดปกติจึงย้าย traffic ที่เหลือทั้งหมด และต้องการใช้ deployment configuration สำเร็จรูปของ AWS ควรเลือกแบบใด",
      "options": [
        "CodeDeploy blue/green สำหรับ ECS ด้วย `CodeDeployDefault.ECSLinear10PercentEvery1Minutes`",
        "CodeDeploy blue/green สำหรับ ECS ด้วย `CodeDeployDefault.ECSAllAtOnce` แล้วรอ 5 นาทีก่อน terminate task เดิม",
        "CodeDeploy blue/green สำหรับ ECS ด้วย deployment configuration `CodeDeployDefault.ECSCanary10Percent5Minutes`",
        "ECS rolling update ที่ตั้ง `minimumHealthyPercent` 90 และ `maximumPercent` 110 ให้เพิ่ม task ใหม่ทีละน้อยตามเปอร์เซ็นต์"
      ],
      "answerIndex": 2,
      "explanation": "`ECSCanary10Percent5Minutes` ส่ง traffic 10% ไปยัง task set ใหม่ รอ 5 นาที แล้วย้ายอีก 90% ในครั้งเดียว ตรงกับรูปแบบ canary ที่ระบุ · `ECSLinear10PercentEvery1Minutes` เป็นแบบ linear ที่เพิ่มทีละ 10% ทุกนาทีจนครบ ไม่ใช่ 10% แล้วรอแล้วสลับทั้งหมด · `ECSAllAtOnce` ย้าย traffic ทั้งหมดทันที การรอ 5 นาทีเกิดหลังสลับแล้วจึงไม่มี traffic ทดสอบบางส่วน · rolling update ปรับจำนวน task ไม่ได้ควบคุมสัดส่วน traffic จริงระหว่าง target group"
    },
    {
      "q": "แอปแปลงไฟล์ CSV ที่ลูกค้าอัปโหลดขึ้น S3 bucket ต้องรันงานประมวลผลประมาณ 45 นาทีต่อไฟล์ใน container แล้วเขียนผลลง DynamoDB ปริมาณไฟล์ไม่แน่นอน บางวันไม่มีเลย ทีมใช้ ECS บน Fargate อยู่แล้วและต้องการให้งานเริ่มเมื่อไฟล์มาถึงเท่านั้น โดยไม่มี service ที่รันค้างและ **แก้โค้ดประมวลผลน้อยที่สุด** ควรออกแบบอย่างไร",
      "options": [
        "ตั้ง S3 event notification เรียก Lambda ให้ประมวลผลไฟล์ด้วยโค้ดเดิมที่ย้ายเข้า function",
        "สร้าง ECS service ที่ `desiredCount` เท่ากับ 1 แล้วให้ task โพลล์ S3 bucket ทุกนาทีเพื่อหาไฟล์ใหม่",
        "ตั้ง EventBridge Scheduler ให้รัน ECS task ทุกชั่วโมงเพื่อสแกน bucket หาไฟล์ที่ยังไม่ได้ประมวลผล",
        "เปิด S3 event ไป EventBridge แล้วสร้าง rule ที่มี target เป็น ECS task บน Fargate"
      ],
      "answerIndex": 3,
      "explanation": "EventBridge รับ event จาก S3 และใช้ ECS `RunTask` เป็น target ได้ งานจึงเริ่มเมื่อมีไฟล์และจบแล้วไม่มีค่าใช้จ่ายค้าง ใช้ container เดิมได้โดยไม่แก้โค้ด · Lambda มี timeout สูงสุด 30 นาที จึงรองรับงาน 45 นาทีไม่ได้ และต้องย้ายโค้ดเข้า function · service ที่โพลล์ตลอดเวลาขัดกับเงื่อนไขไม่มี service ค้างและเสียค่า Fargate ตลอด · Scheduler รายชั่วโมงเริ่มงานตามเวลา ไม่ใช่ตามไฟล์ จึงมี latency และต้องเขียนโค้ดติดตามไฟล์ที่ยังไม่ได้ประมวลผล"
    },
    {
      "q": "ทีมรัน worker บน ECS Fargate ที่อ่านงานจาก SQS standard queue ปริมาณ message ผันผวนมากตามช่วงเวลาของวัน บางครั้งสะสมหลายหมื่นรายการ แต่ CPU ของ worker ต่ำเพราะรอ I/O เป็นหลัก ทีมต้องการให้จำนวน task เพิ่มและลดตามงานที่ค้างใน queue โดยจัดการผ่าน configuration ไม่ใช่การเขียนระบบเอง ควรตั้งค่าอย่างไร",
      "options": [
        "ตั้ง target tracking ของ Application Auto Scaling ด้วย custom metric backlog per task ที่คำนวณจาก `ApproximateNumberOfMessagesVisible`",
        "ตั้ง target tracking ด้วย predefined metric `ECSServiceAverageCPUUtilization` ที่เป้าหมาย 60% ให้เพิ่ม task เมื่อ worker ทำงานหนัก",
        "ตั้ง target tracking ด้วย predefined metric `ALBRequestCountPerTarget` ผ่าน target group ที่ worker ลงทะเบียนอยู่",
        "สร้าง Lambda ที่ถูก trigger จาก SQS เพื่อเรียก `UpdateService` ปรับ `desiredCount` ตามจำนวน message ที่เข้ามา"
      ],
      "answerIndex": 0,
      "explanation": "target tracking บน custom metric backlog per task (จำนวน message ที่ค้าง หารด้วยจำนวน task) ทำให้จำนวน worker ปรับตามงานใน queue จริง โดยใช้ `ApproximateNumberOfMessagesVisible` เป็นฐาน · CPU ต่ำเพราะงานเป็น I/O bound จึงไม่สะท้อนปริมาณ backlog และไม่ scale ทั้งที่ queue เต็ม · `ALBRequestCountPerTarget` ใช้กับ service ที่รับ request ผ่าน ALB ซึ่ง worker นี้ไม่ได้ใช้ · Lambda เรียก UpdateService ทำได้แต่ต้องเขียนและดูแลโค้ด ซึ่งขัดกับเงื่อนไขใช้ configuration"
    },
    {
      "q": "ทีม SRE ของบริษัทโลจิสติกส์ต้องการแจ้งเตือนทาง SNS ทันทีเมื่อ task ใน ECS cluster production หยุดทำงานผิดปกติ (STOPPED) ซึ่งรวมถึงกรณี container crash และ OOM kill ไม่ใช่เฉพาะกรณีที่คนสั่งหยุด ทีมต้องการใช้ข้อมูลที่ ECS ส่งออกมาให้อยู่แล้วโดยไม่แก้โค้ดแอป และตั้งค่า **น้อยที่สุด** ควรทำอย่างไร",
      "options": [
        "เปิด CloudTrail แล้วสร้าง metric filter จับ API `StopTask` พร้อม CloudWatch alarm ส่งแจ้งเตือนไปยัง SNS topic",
        "สร้าง EventBridge rule จับ event `ECS Task State Change` ที่ `lastStatus` เป็น STOPPED แล้วตั้ง target เป็น SNS topic",
        "ตั้ง subscription filter บน CloudWatch Logs ของ container ให้จับข้อความ `exit` แล้วส่งไป SNS ผ่าน Lambda",
        "ตั้ง CloudWatch alarm บน `UnHealthyHostCount` ของ ALB target group แล้วส่งแจ้งเตือนเมื่อค่ามากกว่า 0 ต่อเนื่อง"
      ],
      "answerIndex": 1,
      "explanation": "ECS ส่ง Task State Change event ไป EventBridge ทุกครั้งที่สถานะเปลี่ยน รวมถึง STOPPED จาก crash หรือ OOM จึงตั้ง rule ให้ส่งไป SNS ได้โดยไม่ต้องแก้แอป · CloudTrail บันทึก API ที่คนหรือระบบเรียก `StopTask` เท่านั้น task ที่ crash เองไม่ผ่าน API นี้จึงไม่ถูกจับ · การจับข้อความใน log ต้องพึ่งแอปเขียน log ตอนจบและเพิ่ม Lambda ซึ่งตั้งค่ามากกว่าและพลาดกรณี OOM kill · `UnHealthyHostCount` สะท้อนเฉพาะ target ที่ health check ไม่ผ่านและใช้กับ service หลัง ALB ไม่ใช่ทุกสถานะ STOPPED"
    },
    {
      "q": "container ของ service ชำระเงินบน ECS ต้องใช้รหัสผ่านฐานข้อมูลที่ต้อง **หมุนเปลี่ยนอัตโนมัติทุก 30 วัน** โดยไม่ให้ค่าถูก hardcode ใน image หรือใน task definition ทีม security ยังกำหนดให้ค่านี้ต้องไม่ปรากฏใน plain text ที่หน้า console ของ task definition ควรส่งค่าเข้า container อย่างไร",
      "options": [
        "เก็บเป็น SecureString ใน SSM Parameter Store แล้วอ้างผ่าน field `secrets` โดยตั้ง rotation ผ่าน parameter policy",
        "เข้ารหัสรหัสผ่านด้วย KMS ใส่ในตัวแปร `environment` ของ task definition แล้วให้ application ถอดรหัสเองตอนเริ่มทำงาน",
        "เก็บใน Secrets Manager พร้อมเปิด rotation แล้วอ้างผ่าน field `secrets` ใน container definition",
        "เก็บไฟล์รหัสผ่านใน S3 bucket แบบ SSE-KMS แล้วให้ entrypoint script ดาวน์โหลดมาใช้ตอน start ทุกครั้ง"
      ],
      "answerIndex": 2,
      "explanation": "Secrets Manager รองรับ rotation อัตโนมัติสำหรับ database credentials และ ECS inject ค่าเข้า container ผ่าน field `secrets` โดยไม่เก็บค่าใน task definition · Parameter Store SecureString ใช้ใน `secrets` ได้แต่ไม่มีกลไก rotation อัตโนมัติ parameter policy มีเพียง expiration/notification · KMS blob ใน environment ทำให้ต้องเขียนโค้ดถอดรหัสและ rotation ต้องทำเอง · ไฟล์ใน S3 ก็ไม่มี rotation และเพิ่มขั้นตอนใน entrypoint ที่ต้องดูแลเอง"
    },
    {
      "q": "ทีมพัฒนาเก็บ config ทั่วไปและ API key ไม่กี่ตัวของบริการบน ECS Fargate ไว้ใน SSM Parameter Store แบบ `SecureString` ที่เข้ารหัสด้วย customer managed KMS key โดยไม่ต้องการ rotation อัตโนมัติและต้องการ **ค่าใช้จ่ายต่ำที่สุด** หลัง deploy task หยุดตอน start ด้วย `ResourceInitializationError: unable to retrieve secret from ssm ... AccessDeniedException` ทั้งที่ task definition อ้าง parameter ผ่าน field `secrets` ถูกต้อง ควรแก้อย่างไร",
      "options": [
        "เพิ่ม `ssm:GetParameters` และ `kms:Decrypt` ให้ Task Role ของ application เพราะเป็น role ที่ container ใช้อยู่ตอนรัน",
        "เพิ่มเฉพาะ `ssm:GetParameters` ให้ Task Execution Role เพราะ SSM จะถอดรหัส SecureString ให้เองโดยไม่ต้องมีสิทธิ์ KMS",
        "ย้าย secret ไปไว้ใน Secrets Manager แล้วให้ Task Role มี `secretsmanager:GetSecretValue` เพื่อแก้ปัญหา AccessDenied",
        "เพิ่ม `ssm:GetParameters` และ `kms:Decrypt` สำหรับ key นั้นให้ Task Execution Role"
      ],
      "answerIndex": 3,
      "explanation": "ค่าใน field `secrets` ถูกดึงโดย ECS agent ตอน task เริ่ม จึงใช้ Task Execution Role ซึ่งต้องมีทั้ง `ssm:GetParameters` และ `kms:Decrypt` บน customer managed key · Task Role ใช้โดย application code หลัง start แล้วจึงไม่ช่วยให้ task เริ่มได้ · การให้เฉพาะ ssm โดยไม่มี kms:Decrypt จะยังถูกปฏิเสธเมื่อใช้ customer managed key เพราะ SSM ไม่ได้ข้ามสิทธิ์ KMS ให้ · Secrets Manager มีค่าใช้จ่ายต่อ secret และเป็นการเปลี่ยนสถาปัตยกรรมโดยไม่จำเป็น อีกทั้ง Task Role ก็ไม่ใช่ role ที่ inject ค่า"
    },
    {
      "q": "แอป CMS รันหลาย task บน ECS Fargate กระจายอยู่ใน 3 AZ ผู้ใช้อัปโหลดรูปภาพผ่าน task ใดก็ได้ และทุก task ต้องอ่านเขียนไฟล์ชุดเดียวกันผ่าน file system path ปกติ ข้อมูลต้องคงอยู่หลัง task ถูกแทนที่ และทีมไม่ต้องการจัดการ server หรือ instance เอง ควรเลือก storage แบบใดสำหรับ task",
      "options": [
        "Mount Amazon EFS เป็น volume ใน task definition ให้ทุก task ใช้ร่วมกัน",
        "กำหนด Amazon EBS volume ผ่าน configuration ตอนเริ่ม service เพื่อ attach ให้แต่ละ task ใช้งานร่วมกัน",
        "เพิ่ม Fargate ephemeral storage เป็น 200 GiB ใน `ephemeralStorage` แล้วแชร์ระหว่าง task ด้วย bind mount",
        "ให้ sidecar container ซิงก์ไฟล์ระหว่าง ephemeral storage ของแต่ละ task กับ S3 bucket ทุก 30 วินาที"
      ],
      "answerIndex": 0,
      "explanation": "EFS เป็น shared file system แบบ NFS ที่เข้าถึงข้าม AZ ได้ และ Fargate รองรับการ mount เป็น volume ทำให้หลาย task อ่านเขียนไฟล์เดียวกันและข้อมูลคงอยู่หลัง task ถูกแทนที่ · EBS volume ที่ attach กับ Fargate task ผูกกับ AZ และใช้ต่อ task ไม่ใช่ shared storage ให้หลาย task ใน AZ ต่างกัน · ephemeral storage เป็นพื้นที่ชั่วคราวของแต่ละ task และข้อมูลหายเมื่อ task หยุด ไม่มีการแชร์ข้าม task · sidecar ซิงก์กับ S3 ทำให้ไฟล์ไม่ตรงกันชั่วขณะและเป็นการสร้างระบบเองซึ่งไม่ใช่ file system ที่แชร์จริง"
    },
    {
      "q": "งานประมวลผลข้อมูลของทีม analytics รันเป็น task บน ECS Fargate ต้องแตกไฟล์ archive ขนาดประมาณ 120 GiB ไปยัง local disk ระหว่างประมวลผล ไฟล์เหล่านี้ไม่ต้องเก็บไว้หลัง task จบ และทีมต้องการวิธีที่ **ง่ายที่สุดโดยไม่เพิ่มบริการ storage** ปัจจุบัน task ล้มเหลวด้วย error ว่าพื้นที่ดิสก์เต็มเพราะค่า default ใช้ได้ไม่พอ ควรทำอย่างไร",
      "options": [
        "Mount Amazon EFS เป็น volume ของ task แล้วให้ container แตกไฟล์ลงใน mount point ของ EFS นั้น",
        "ตั้ง `ephemeralStorage` ใน task definition ให้ใหญ่ขึ้นตามต้องการ (สูงสุด 200 GiB)",
        "เปลี่ยนไปใช้ EC2 launch type และ attach Amazon EBS ขนาด 150 GiB ให้ container instance แล้ว bind mount เข้า task",
        "เพิ่ม container ที่สองใน task definition เพื่อแชร์ volume แบบ bind mount ให้พื้นที่รวมของ task ใหญ่ขึ้น"
      ],
      "answerIndex": 1,
      "explanation": "Fargate ให้ ephemeral storage ขั้นต่ำ 20 GiB และปรับเพิ่มได้ถึง 200 GiB ผ่าน `ephemeralStorage` ใน task definition ข้อมูลหายเมื่อ task หยุด ตรงกับงานชั่วคราวและไม่ต้องใช้บริการอื่น · EFS ใช้ได้แต่เพิ่มบริการและค่าใช้จ่าย รวมถึง latency ของ network file system ซึ่งไม่จำเป็นกับข้อมูลชั่วคราว · เปลี่ยนเป็น EC2 launch type + EBS ต้องกลับไปจัดการ instance เองซึ่งยากกว่า · bind mount แชร์พื้นที่ภายใน task เดิม ไม่เพิ่มขนาดรวมของ ephemeral storage"
    },
    {
      "q": "คลัสเตอร์ ECS แบบ EC2 launch type ของบริษัทสื่อมี container instance กระจายอยู่ 3 AZ task ส่วนใหญ่ใช้ memory มากแต่ใช้ CPU น้อย ทีมต้องการให้การวาง task ทำให้ service ทนต่อการล่มของ AZ ก่อน แล้วภายในแต่ละ AZ ให้อัด task ลงบน instance ให้เต็มเพื่อให้ ASG ลดจำนวน instance ลงได้ ควรกำหนด placement strategy อย่างไร",
      "options": [
        "`binpack` ตาม `memory` ตามด้วย `spread` ตาม `attribute:ecs.availability-zone` เพื่อให้ใช้ instance น้อยที่สุดก่อน",
        "`spread` ตาม `attribute:ecs.availability-zone` ตามด้วย `spread` ตาม `instanceId` เพื่อกระจายให้เท่ากันที่สุด",
        "`spread` ตาม `attribute:ecs.availability-zone` ตามด้วย `binpack` ตาม `memory`",
        "`spread` ตาม `attribute:ecs.availability-zone` ตามด้วย `binpack` ตาม `cpu` เพื่อให้ใช้ instance คุ้มที่สุด"
      ],
      "answerIndex": 2,
      "explanation": "strategy ถูกประเมินตามลำดับ จึงต้อง spread ข้าม AZ ก่อนเพื่อ availability แล้ว binpack ตาม memory ซึ่งเป็นทรัพยากรที่ task ใช้มากเพื่อให้เหลือ instance ว่างให้ลดได้ · การ binpack ก่อนจะรวม task ไว้ใน instance/AZ ไม่กี่จุดและทำลายเป้าหมายด้านความทนทาน · spread ตาม instanceId ให้การกระจายเท่ากันแต่ไม่อัด task จึงไม่ช่วยลดจำนวน instance · binpack ตาม cpu ไม่ตรงกับทรัพยากรที่เป็นคอขวด คือ memory จึงอาจเหลือ memory ว่างกระจัดกระจายและอัดได้น้อยกว่า"
    },
    {
      "q": "ECR repository ของทีม CI/CD สะสม image ที่ไม่มี tag จากการ build ซ้ำหลายพันตัว ทำให้ค่า storage เพิ่มขึ้นทุกเดือน ขณะที่ image ที่มี tag เช่น `release-*` ต้องเก็บไว้ทั้งหมดเพื่อ rollback ทีมต้องการลบเฉพาะ untagged image ที่เก่ากว่า 14 วันโดยอัตโนมัติ และไม่ต้องการเขียนหรือดูแลสคริปต์เอง ควรทำอย่างไร",
      "options": [
        "ตั้ง ECR lifecycle policy ด้วย rule `imageCountMoreThan` 30 ให้เหลือเฉพาะ image ล่าสุดทั้งหมดไม่ว่าจะมี tag หรือไม่",
        "เปิด tag immutability ของ repository เพื่อไม่ให้ push ซ้ำแล้วเกิด image ที่หลุดจาก tag ขึ้นอีกในอนาคต",
        "สร้าง Lambda ที่ตั้งเวลาเรียก `BatchDeleteImage` กับ image ที่ไม่มี tag ซึ่งเก่ากว่า 14 วันทุกคืน",
        "ตั้ง ECR lifecycle policy ด้วย rule `tagStatus` เป็น `untagged` และ `sinceImagePushed` มากกว่า 14 วัน"
      ],
      "answerIndex": 3,
      "explanation": "lifecycle policy ที่เลือก `tagStatus: untagged` พร้อมอายุตั้งแต่ push ครบ 14 วัน ลบเฉพาะ untagged ตามต้องการ และ ECR ทำให้เองโดยไม่ต้องมีสคริปต์ · rule แบบ `imageCountMoreThan` นับ image รวมที่ถูกเลือกและอาจลบ tagged release ที่ต้องเก็บไว้ rollback · tag immutability ป้องกันการเขียนทับ tag เท่านั้น ไม่ลบ image เก่าและไม่ได้กัน untagged ที่เกิดจากสาเหตุอื่น · Lambda ตามเวลาทำงานได้แต่ต้องเขียนและดูแลโค้ดเอง ขัดกับเงื่อนไข"
    },
    {
      "q": "ทีม release พบเหตุการณ์ที่ pipeline ของอีกทีม push image ใหม่ด้วย tag `v1.4.2` ซ้ำ ทำให้ production ซึ่งอ้าง tag นี้ใน task definition ดึงเวอร์ชันที่ไม่ได้ทดสอบไปรัน ทีมต้องการ **ป้องกันไม่ให้ tag ที่มีอยู่แล้วถูกเขียนทับ** ใน repository นี้ แต่ยังต้องให้ push tag ใหม่ที่ยังไม่เคยมีได้ปกติ ควรทำอย่างไร",
      "options": [
        "เปิด tag immutability ใน ECR repository นี้",
        "เพิ่ม repository policy ที่ deny `ecr:PutImage` ให้ role ของ pipeline ทีมอื่นทั้งหมดตลอดเวลา",
        "แก้ task definition ให้อ้าง image ด้วย digest `sha256` แทน tag เพื่อให้ production ได้ image เดิมเสมอ",
        "เปิด image scanning แบบ scan on push เพื่อให้ push ที่ผิดปกติถูกตรวจพบและปฏิเสธโดยอัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "tag immutability ทำให้ ECR ปฏิเสธการ push ที่ใช้ tag ซ้ำกับ image เดิม แต่ยังอนุญาต tag ใหม่ ตรงกับเงื่อนไข · deny `PutImage` กับทีมอื่นบล็อกการ push ทุกครั้งรวม tag ใหม่ จึงเกินความต้องการและทำให้ pipeline ใช้งานไม่ได้ · การอ้าง digest ช่วยให้ production คงเวอร์ชันเดิมได้ แต่ไม่ได้ป้องกันการเขียนทับ tag ใน repository ซึ่งเป็นโจทย์ของข้อนี้ · scan on push ตรวจช่องโหว่ ไม่ได้ปฏิเสธการ push หรือกันเขียนทับ tag"
    },
    {
      "q": "บริษัทมีหลาย AWS account โดย account A เป็น shared services ที่เก็บ image มาตรฐานใน private ECR repository ส่วน ECS service ของ account B ต้อง pull image เหล่านี้ไปรัน ทีม security ต้องการให้ image มี source of truth ชุดเดียวใน account A ไม่เปิด repository เป็น public และไม่แชร์ long-term credentials ระหว่าง account ควรทำอย่างไร",
      "options": [
        "เปิด cross-account replication ของ ECR ให้คัดลอก image จาก account A ไปยัง private registry ของ account B",
        "เพิ่ม ECR repository policy ใน account A ให้ Task Execution Role ของ account B pull ได้ และให้ role นั้นมีสิทธิ์ ECR ใน account B",
        "ย้าย image ทั้งหมดไป Amazon ECR Public แล้วให้ ECS ใน account B pull จาก public repository นั้น",
        "สร้าง IAM user ใน account A พร้อมสิทธิ์ pull แล้วให้ account B เก็บ access key ไว้ใน Secrets Manager เพื่อใช้ docker login"
      ],
      "answerIndex": 1,
      "explanation": "การเข้าถึงข้าม account ต้องมีทั้งฝั่ง resource (repository policy ใน account A อนุญาต principal ของ account B) และฝั่ง identity (role ใน account B มีสิทธิ์ ECR) ทำให้ใช้ image ชุดเดียวโดยไม่แชร์ credentials · replication คัดลอก image ไปมี copy ที่สองใน account B ซึ่งเกิดต้นทุน storage และไม่ใช่ source of truth เดียว · ECR Public เปิด image ให้ทุกคน ขัดกับข้อกำหนดไม่เปิด public · access key ของ IAM user เป็น long-term credentials ที่ห้ามแชร์ตามเงื่อนไข"
    },
    {
      "q": "ทีม security ของบริษัทประกันภัยกำหนดให้ image ใน ECR ต้องถูกสแกนหาช่องโหว่ทั้งระดับ OS package และ language package (เช่น pip, npm) และต้องตรวจซ้ำโดยอัตโนมัติเมื่อมี CVE ใหม่ประกาศ แม้ image นั้นจะ push มาหลายเดือนแล้วและไม่มีการ push ซ้ำ ควรตั้งค่าอย่างไร",
      "options": [
        "เปิด ECR basic scanning แบบ scan on push สำหรับทุก repository ใน registry",
        "ใช้ ECR basic scanning แล้วตั้ง EventBridge schedule เรียก `StartImageScan` ทุกคืนเพื่อตรวจ image เดิมซ้ำ",
        "เปิด ECR enhanced scanning ที่ทำงานร่วมกับ Amazon Inspector แบบ continuous scanning",
        "เปิด GuardDuty ECS Runtime Monitoring เพื่อตรวจ container ที่กำลังรันและแจ้งเตือนเมื่อพบ CVE ใหม่"
      ],
      "answerIndex": 2,
      "explanation": "enhanced scanning ใช้ Amazon Inspector สแกนทั้ง OS และ language package และสแกนต่อเนื่องเมื่อมี CVE ใหม่ จึงครอบคลุม image เดิมที่ไม่ถูก push ซ้ำ · basic scanning แบบ on push สแกนครั้งเดียวตอน push และไม่ครอบคลุม CVE ที่ประกาศภายหลัง · การตั้ง `StartImageScan` ตามเวลายังเป็น basic scanning ที่ครอบคลุมเฉพาะ OS package และต้องจัดการ schedule เอง · GuardDuty Runtime Monitoring ตรวจพฤติกรรมน่าสงสัยของ workload ที่รันอยู่ ไม่ใช่การสแกนช่องโหว่ของ image ใน repository"
    },
    {
      "q": "องค์กรรัน Kubernetes ใน data center ของตนเอง ใช้ Helm chart และ operator หลายตัวที่ทีมพัฒนาเองสำหรับ workload ชุดใหญ่ ผู้บริหารตัดสินใจย้ายขึ้น AWS แต่ต้องการคง manifest และ tooling เดิม เพื่อให้ย้ายกลับหรือไปคลาวด์อื่นได้ภายหลังโดยไม่ต้องเขียน deployment ใหม่ ควรเลือกบริการใด",
      "options": [
        "Amazon ECS บน Fargate โดยแปลง Helm chart เป็น task definition และ service ของ ECS",
        "Amazon ECS Anywhere เพื่อรัน ECS task บนเซิร์ฟเวอร์เดิมที่ลงทะเบียนเข้าเป็น external instance",
        "AWS App Runner ที่ deploy จาก container image ได้โดยไม่ต้องกำหนด cluster หรือ node ใด ๆ",
        "Amazon EKS ที่ใช้ managed node groups หรือ Fargate profiles"
      ],
      "answerIndex": 3,
      "explanation": "EKS เป็น Kubernetes ที่ AWS จัดการ control plane ให้ จึงใช้ Helm chart, operator และ kubectl เดิมได้โดยแทบไม่ต้องแก้ และคง portability ข้าม cloud · ECS ใช้ task definition ของ AWS เอง ต้องแปลง manifest ใหม่และผูกกับ AWS มากขึ้น · ECS Anywhere ขยาย ECS ไปรันบนเครื่องของลูกค้า แต่ยังเป็น ECS API ไม่ใช่ Kubernetes ซึ่งไม่ได้ใช้ Helm chart · App Runner สร้างมาเพื่อ deploy web app/API จาก image อย่างง่าย ไม่รองรับ operator และ resource ของ Kubernetes"
    },
    {
      "q": "ทีมสตาร์ทอัพต้องการเครื่องมือ command line ที่ช่วยสร้างและ deploy containerized web service บน ECS/Fargate พร้อม infrastructure ที่เกี่ยวข้อง เช่น ECR repository, load balancer และ CI/CD pipeline จากคำสั่งไม่กี่ตัวที่ตอบคำถามแบบ interactive ทีมไม่มีความชำนาญด้านเขียน template infrastructure และต้องการ best practice สำเร็จรูป ควรใช้เครื่องมือใด",
      "options": [
        "AWS Copilot CLI ที่สร้าง application, environment และ service บน ECS/Fargate ให้",
        "`eksctl` ที่สร้าง cluster EKS และ node group จาก configuration แล้ว deploy service ผ่าน Kubernetes manifest",
        "AWS SAM CLI ที่ build และ deploy application แบบ serverless โดยสร้างทรัพยากรผ่าน template ที่ทีมต้องเขียนเอง",
        "Elastic Beanstalk CLI (`eb`) ที่สร้าง environment แบบ Docker บน EC2 พร้อม load balancer และ Auto Scaling Group"
      ],
      "answerIndex": 0,
      "explanation": "AWS Copilot CLI ออกแบบมาสำหรับ ECS/Fargate โดยตรง สร้าง ECR, ALB, ECS service และ pipeline ให้จากคำสั่งสั้น ๆ ภายใต้ best practice ของ AWS (หมายเหตุ: AWS Copilot CLI สิ้นสุดการสนับสนุนวันที่ 12 มิ.ย. 2026 แต่ชุดข้อสอบเก่ายังอ้างถึง) · `eksctl` ใช้กับ Kubernetes บน EKS ไม่ได้สร้าง ECS service · SAM CLI เหมาะกับ Lambda/API Gateway และ serverless application ไม่ใช่ service บน ECS และต้องเขียน template เอง · `eb` CLI สร้างสภาพแวดล้อมบน EC2 ของ Elastic Beanstalk ไม่ใช่ ECS/Fargate"
    },
    {
      "q": "ทีมรัน ECS บน EC2 launch type โดยใช้ custom AMI (ไม่ใช่ ECS-optimized AMI) ด้วย network mode `bridge` และตั้ง `taskRoleArn` ใน task definition ให้ task ชำระเงินใช้ role ที่มีสิทธิ์ DynamoDB เท่านั้น แต่ audit log พบว่า container ยังเรียก S3 ได้สำเร็จซึ่งเป็นสิทธิ์ของ instance role instance ถูกสร้างจาก launch template ที่ user data เขียนแค่ `ECS_CLUSTER=prod` ลงใน `/etc/ecs/ecs.config` ควรแก้อย่างไร",
      "options": [
        "เปลี่ยน network mode ของ task เป็น `host` เพื่อให้ agent ส่ง credentials ของ task role ให้ container โดยตรง",
        "เพิ่ม `ECS_ENABLE_TASK_IAM_ROLE=true` ใน `/etc/ecs/ecs.config` ของ instance แล้ว restart ECS agent",
        "ย้าย policy ของ DynamoDB ไปไว้ที่ Task Execution Role แล้วให้ agent ส่งต่อสิทธิ์ให้ application",
        "เพิ่มสิทธิ์ DynamoDB ให้ instance profile role แล้วลบ `taskRoleArn` ออกเพื่อให้ทุก task ใช้ role เดียวกัน"
      ],
      "answerIndex": 1,
      "explanation": "บน EC2 launch type ต้องเปิดให้ ECS agent จัดการ IAM role ของ task ด้วย `ECS_ENABLE_TASK_IAM_ROLE=true` (สำหรับ bridge mode) เมื่อไม่เปิด (เช่น custom AMI ที่ไม่ได้ตั้งค่านี้ ส่วน ECS-optimized AMI เปิดไว้ให้แล้ว) container จะตกไปใช้ credentials ของ instance role ผ่าน instance metadata · network mode host ต้องใช้การตั้งค่าอีกตัวและไม่ใช่การแก้ปัญหานี้ในโหมด bridge · Task Execution Role มีไว้ pull image/ส่ง log ไม่ได้ส่งต่อสิทธิ์ให้ application · การบล็อก IMDS (169.254.169.254) จาก container เป็นแนวป้องกันเสริม แต่ไม่ได้เปิดฟีเจอร์ task role ที่ขาดอยู่ · การให้ instance profile role ใช้ร่วมกันทุก task ทำลาย least privilege ซึ่งเป็นเหตุผลที่ตั้ง task role แต่แรก"
    },
    {
      "q": "ทีม observability ต้องการรัน log collector agent เป็น container หนึ่งตัวต่อ container instance ทุกเครื่องในคลัสเตอร์ ECS บน EC2 launch type ซึ่งมี ASG เพิ่มลดจำนวน instance อัตโนมัติตามโหลด เมื่อมี instance ใหม่เข้ามา agent ต้องถูกวางให้โดยอัตโนมัติ และเมื่อ instance หายไป ไม่ต้องมีการปรับ configuration ของ service ใด ๆ ควรใช้แบบใด",
      "options": [
        "สร้าง ECS service แบบ Replica ที่ตั้ง `desiredCount` เท่ากับจำนวน instance ปัจจุบันและวางแบบ spread ตาม `instanceId`",
        "สร้าง ECS service แบบ Replica พร้อม placement constraint `distinctInstance` เพื่อให้ task ไม่ซ้ำเครื่อง",
        "สร้าง ECS service แบบ Daemon scheduling strategy",
        "เรียก `RunTask` จาก user data ของ launch template เพื่อเริ่ม agent เมื่อ instance ใหม่ถูกสร้างขึ้น"
      ],
      "answerIndex": 2,
      "explanation": "Daemon scheduling strategy ให้ ECS วาง task หนึ่งตัวบนทุก container instance ที่ลงทะเบียนในคลัสเตอร์ และวางให้อัตโนมัติเมื่อมี instance ใหม่ · Replica ที่กำหนด desiredCount ตายตัวต้องมีคนปรับตัวเลขเมื่อจำนวน instance เปลี่ยน ซึ่งไม่ตอบเงื่อนไขไม่ต้องปรับ configuration · `distinctInstance` กันไม่ให้ task ซ้ำเครื่อง แต่ไม่ได้บังคับให้ทุกเครื่องมี task และยังต้องมี desiredCount ที่ถูกต้อง · `RunTask` จาก user data เป็น standalone task ที่ ECS ไม่ได้ดูแลให้เริ่มใหม่เมื่อ crash และต้องดูแลสคริปต์เอง"
    }
  ]
};

export default topic;
