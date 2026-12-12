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
  "examQuestions": [
    {
      "q": "สตาร์ทอัพมีทีม developer 3 คนที่ต้องการรัน REST API แบบ container บน AWS ทีมไม่มีความรู้ด้านการดูแล server และไม่อยาก patch OS หรือดูแลจำนวน instance เอง ต้องการ **operational overhead น้อยที่สุด** ควรเลือกแบบใด?",
      "options": [
        "ECS บน EC2 launch type พร้อม Auto Scaling Group และ ECS-optimized AMI",
        "ECS บน Fargate launch type โดยกำหนด CPU/memory ใน task definition",
        "EKS พร้อม self-managed nodes ที่ register เข้า cluster เอง",
        "EC2 instance ที่ติดตั้ง Docker daemon แล้วรัน container ด้วย docker run"
      ],
      "answerIndex": 1,
      "explanation": "**Fargate** เป็น serverless ไม่ต้อง provision หรือ manage EC2 เลย แค่กำหนด task definition (CPU/RAM) และ scale ด้วยจำนวน task · EC2 launch type ต้องดูแล instance และ ECS Agent เอง · EKS self-managed nodes ต้องดูแล node และต้องรู้ Kubernetes · EC2 + Docker ต้องดูแลทั้ง server และ orchestration เอง"
    },
    {
      "q": "บริษัทรัน ECS บน EC2 launch type และมีหลาย task จากคนละทีมรันบน instance เดียวกัน task ของทีม billing ต้องเขียน DynamoDB table หนึ่ง ทีม security ต้องการให้สิทธิ์ตามหลัก **least privilege** ควรทำอย่างไร?",
      "options": [
        "เพิ่มสิทธิ์ DynamoDB ให้ EC2 instance profile role ของ container instance ทุกตัวในคลัสเตอร์ ECS นี้",
        "เพิ่มสิทธิ์ DynamoDB ให้ Task Execution Role ที่ทุก task ในคลัสเตอร์ใช้ร่วมกันอยู่แล้ว",
        "สร้าง Task Role ที่มีสิทธิ์ DynamoDB table นั้น แล้วตั้ง taskRoleArn ใน task definition",
        "เก็บ access key ของ IAM user ที่มีสิทธิ์ DynamoDB เป็น environment variable ใน task definition"
      ],
      "answerIndex": 2,
      "explanation": "**Task Role** (`taskRoleArn`) ให้สิทธิ์กับ application ใน container ระดับ task แต่ละ task มี role ต่างกันได้ จึงเป็น least privilege (บน EC2 ต้องตั้ง `ECS_ENABLE_TASK_IAM_ROLE=true`) · instance role ถูกแชร์ให้ทุก task บน instance · Task Execution Role ใช้กับ ECS agent สำหรับ pull image/push log/ดึง secret ไม่ใช่สิทธิ์ของ application · access key แบบ hardcode เป็น anti-pattern"
    },
    {
      "q": "Developer deploy task ใหม่บน Fargate แต่ task หยุดทันทีพร้อม error ว่า **pull image จาก ECR ไม่ได้** ทั้งที่ image มีอยู่จริง และ Task Role ของ application มีสิทธิ์ S3 ครบถ้วน ควรแก้ที่จุดใด?",
      "options": [
        "เพิ่มสิทธิ์ ECR ให้ Task Role ของ application เพราะเป็น role ที่ container ใช้งานอยู่ตอนรัน",
        "เพิ่มสิทธิ์ ECR ให้ EC2 instance profile role ของ Fargate host ที่เป็นผู้รัน task นั้น",
        "เปลี่ยน ECR repository เป็น public เพราะ Fargate pull จาก private repo ไม่ได้",
        "เพิ่มสิทธิ์ `ecr:GetAuthorizationToken` และ `ecr:BatchGetImage` ให้ Task Execution Role"
      ],
      "answerIndex": 3,
      "explanation": "การ pull image และ push log เป็นงานของ **Task Execution Role** (`executionRoleArn`) ซึ่ง Fargate ต้องมี · Task Role ให้สิทธิ์ application code ไม่ได้ใช้ตอน pull image · Fargate ไม่มี instance role ให้เราจัดการ (instance role ใช้กับ EC2 launch type) · Fargate pull จาก private ECR ได้ปกติเมื่อ role มีสิทธิ์ ไม่ต้องเปิด public"
    },
    {
      "q": "ทีมต้องการรัน container เดียวกันหลายตัวบน **EC2 instance เดียว** ในคลัสเตอร์ ECS EC2 launch type โดยแต่ละ container listen ที่ port 80 ภายใน และให้ load balancer กระจาย traffic ไปทุกตัวได้ ควรทำอย่างไร?",
      "options": [
        "ตั้ง host port เป็น 0 ใช้ dynamic host port mapping แล้วผูกกับ ALB",
        "ตั้ง host port = 80 ทุก container แล้วผูกกับ Classic Load Balancer",
        "ใช้ network mode host เพื่อให้ทุก container ใช้ port 80 ของ instance ร่วมกัน",
        "ใช้ dynamic host port mapping แล้วผูกกับ Classic Load Balancer แทน ALB"
      ],
      "answerIndex": 0,
      "explanation": "**Dynamic Host Port Mapping** (host port = 0) ให้ ECS สุ่ม host port ทำให้รันหลาย container ของ image เดียวกันบน instance เดียวได้ และ **ALB** route ไปยัง dynamic port ได้ · host port 80 ซ้ำกันบน instance เดียวไม่ได้ · network mode host ใช้ port ของ instance ตรง ๆ ทำให้ชนกัน · CLB ไม่ support dynamic host port mapping"
    },
    {
      "q": "ระบบ microservices บน ECS Fargate ต้องรองรับ path-based routing (`/orders`, `/users`) ไปยังคนละ service ทีม legacy เสนอให้ใช้ load balancer ตัวเดิมที่เป็น Classic Load Balancer ควรเลือก load balancer แบบใดที่ **ใช้งานได้จริงกับ Fargate และ routing แบบนี้**?",
      "options": [
        "Classic Load Balancer ตัวเดิมพร้อม listener แยกตาม port ต่อ service แต่ละตัวในระบบ",
        "ALB ที่มี listener rule แยกตาม path ไปยังแต่ละ target group",
        "Network Load Balancer พร้อม listener rule แยกตาม path ไปยังแต่ละ target group",
        "Gateway Load Balancer ที่ส่ง traffic ไปยัง appliance ก่อนเข้า ECS service"
      ],
      "answerIndex": 1,
      "explanation": "**ALB** รองรับ HTTP/HTTPS, path/host-based routing และใช้กับ Fargate ได้ จึงเหมาะกับ microservices · **CLB ไม่ support Fargate** และไม่มี routing ขั้นสูง · NLB ทำงาน layer 4 (TCP/UDP) ไม่มี path-based rule · Gateway Load Balancer ใช้กับ network appliance ไม่ใช่การ route ไป microservices"
    },
    {
      "q": "ECS service บน EC2 launch type ตั้ง Service Auto Scaling แบบ target tracking ที่ CPU 60% ไว้แล้ว ช่วง peak พบว่า task ใหม่ค้างสถานะ PENDING เพราะ **ไม่มี instance ว่างพอ** ทีมต้องการให้ capacity ของ instance scale ตาม task อัตโนมัติ ควรทำอย่างไร?",
      "options": [
        "เพิ่ม step scaling policy อีกตัวบน ECS service ตาม memory utilization ของ task",
        "เปลี่ยน placement strategy เป็น binpack เพื่ออัด task ให้เต็ม instance ที่มีอยู่ตอนนี้",
        "ใช้ ECS Cluster Capacity Provider ที่ผูกกับ Auto Scaling Group",
        "เพิ่ม maximumPercent ของ deploymentConfiguration เป็น 200 เพื่อให้ task ใหม่เปิดได้"
      ],
      "answerIndex": 2,
      "explanation": "Service Auto Scaling scale **tasks** ไม่ได้ scale **EC2 instances** ให้ ต้องใช้ **Capacity Providers** (แนะนำ) ที่จัดการ scaling ของ ASG ตามความต้องการของ task · step scaling ที่ service ยังเพิ่มแค่ task ซึ่งค้าง PENDING เหมือนเดิม · binpack จัดวาง task บน instance ที่มี แต่ไม่ได้เพิ่ม capacity · maximumPercent เกี่ยวกับ deployment ไม่ใช่ capacity"
    },
    {
      "q": "แอป e-commerce บน ECS รู้ล่วงหน้าว่า traffic จะพุ่งทุกวันเวลา 9:00 น. และลดลงหลัง 18:00 น. ทีมต้องการให้จำนวน task พร้อมก่อน traffic มาถึง **โดยไม่ต้องรอให้ metric ขึ้นก่อน** ควรใช้ scaling แบบใด?",
      "options": [
        "Target Tracking Scaling ที่ CPU utilization 60%",
        "Step Scaling ตาม CloudWatch Alarm ของ ALB request count",
        "EC2 Auto Scaling ของ instance ที่ตั้ง scheduled action ไว้ 9:00",
        "Scheduled Scaling ของ ECS Service Auto Scaling ตามเวลาที่กำหนด"
      ],
      "answerIndex": 3,
      "explanation": "**Scheduled Scaling** ปรับจำนวน task ตามตารางเวลาล่วงหน้า เหมาะเมื่อรู้ pattern แน่นอน · Target Tracking และ Step Scaling ตอบสนองหลัง metric เปลี่ยนแล้ว จึงไม่พร้อมก่อน traffic มาถึง · EC2 Auto Scaling เพิ่ม instance ไม่ได้เพิ่ม **task** (Service Auto Scaling ใช้ Application Auto Scaling คนละตัว)"
    },
    {
      "q": "ECS service มี desiredCount = 4 ทีมต้อง deploy task definition revision ใหม่แบบ rolling update โดย **capacity ของ service ห้ามลดต่ำกว่า 4 task ระหว่าง deploy** และใช้ Fargate ควรตั้ง deploymentConfiguration อย่างไร?",
      "options": [
        "minimumHealthyPercent = 100 และ maximumPercent = 200",
        "minimumHealthyPercent = 50 และ maximumPercent = 100 ตามค่าที่ใช้บ่อย",
        "minimumHealthyPercent = 0 และ maximumPercent = 100 เพื่อประหยัดทรัพยากร",
        "minimumHealthyPercent = 50 และ maximumPercent = 200 เพื่อให้ deploy เร็วขึ้น"
      ],
      "answerIndex": 0,
      "explanation": "`minimumHealthyPercent = 100` ทำให้ต้องมี task healthy ครบ 4 ตลอด และ `maximumPercent = 200` ให้เปิด task ใหม่ได้ก่อนปิดของเก่า (Fargate ไม่มีปัญหาเรื่อง capacity ของ instance) · min 50/max 100 ปิด task เก่า 2 ตัวก่อน ทำให้ capacity ลด · min 0 ปิดทั้งหมดได้ · min 50/max 200 ยังยอมให้ healthy เหลือ 2 ตัว"
    },
    {
      "q": "ทีม deploy ECS service ด้วย rolling update แล้วบางครั้ง task ใหม่ start ไม่สำเร็จวนซ้ำ ทำให้ deployment ค้างนาน ทีมต้องการให้ ECS **ตรวจจับ deployment ที่ล้มเหลวและ rollback ไปเวอร์ชันที่สำเร็จล่าสุดอัตโนมัติ** โดยไม่เพิ่มบริการอื่น ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน deployment controller เป็น CODE_DEPLOY แล้วตั้ง deployment group ขึ้นมาใหม่",
        "เปิด deployment circuit breaker พร้อมตั้ง rollback เป็น true",
        "ตั้ง EventBridge rule จับ task STOPPED แล้วเรียก Lambda ให้ update service กลับ",
        "ตั้ง minimumHealthyPercent = 100 เพื่อไม่ให้ task เก่าถูกหยุดไปในระหว่าง deploy"
      ],
      "answerIndex": 1,
      "explanation": "**Deployment circuit breaker** (`enable`, `rollback`) จะตีว่า deployment failed เมื่อ task ใหม่ start ไม่สำเร็จซ้ำ ๆ และ rollback ไป deployment ล่าสุดที่สำเร็จ (ใช้กับ rolling update) · CodeDeploy เป็นบริการเพิ่มและเปลี่ยนวิธี deploy · EventBridge + Lambda ต้องเขียนโค้ดและเพิ่มบริการ · minimumHealthyPercent กัน capacity ลด แต่ไม่ rollback"
    },
    {
      "q": "ทีมต้องการ deploy เวอร์ชันใหม่ของ ECS service โดย **ส่ง traffic จริงเพียง 10% ไปยังเวอร์ชันใหม่ก่อน** แล้วค่อยสลับทั้งหมดหลังสังเกตผล 5 นาที และ service อยู่หลัง ALB ควรเลือกแบบใด?",
      "options": [
        "ใช้ rolling update ด้วย minimumHealthyPercent = 90 และ maximumPercent = 110 ตามปกติ",
        "ใช้ deployment circuit breaker พร้อม CloudWatch alarm ของ ALB 5xx ตรวจจับปัญหา",
        "ใช้ canary ผ่าน CodeDeploy (`ECSCanary10Percent5Minutes`) หรือ ECS native canary",
        "ใช้ Scheduled Scaling เพิ่ม task เวอร์ชันใหม่ทีละ 10% ทุก 5 นาทีตามตารางเวลา"
      ],
      "answerIndex": 2,
      "explanation": "**Canary** ส่ง traffic บางส่วนไปเวอร์ชันใหม่ก่อน เช่น `CodeDeployDefault.ECSCanary10Percent5Minutes` หรือ strategy `CANARY` ของ ECS (ต้องมี load balancer) · rolling update ค่อย ๆ แทน task แต่ไม่ได้ควบคุมสัดส่วน traffic 10% อย่างแน่นอน · circuit breaker/alarm ใช้ตรวจจับความล้มเหลว ไม่ได้แบ่ง traffic · Scheduled Scaling ปรับจำนวน task ไม่ใช่การ deploy เวอร์ชัน"
    },
    {
      "q": "เมื่อผู้ใช้ upload ไฟล์ CSV ขึ้น S3 bucket ระบบต้องรัน container บน Fargate เพื่อประมวลผลไฟล์และเขียนผลลง DynamoDB งานนาน 30 นาทีต่อไฟล์ ทีมต้องการ **ให้เกิดจาก event โดยไม่ต้องมี service ที่รันตลอด** ควรออกแบบอย่างไร?",
      "options": [
        "สร้าง ECS service desiredCount = 1 ที่ poll S3 bucket ทุกนาทีเพื่อหาไฟล์ใหม่",
        "ตั้ง ECS task ให้ subscribe S3 event notification โดยตรงโดยไม่มีตัวกลาง",
        "ใช้ EventBridge Scheduler รัน ECS task ทุกชั่วโมงเพื่อตรวจไฟล์ใหม่ใน bucket",
        "S3 ส่ง event ไป EventBridge แล้ว rule ตั้ง target เป็น ECS task บน Fargate"
      ],
      "answerIndex": 3,
      "explanation": "Pattern ที่ถูกคือ **S3 -> EventBridge rule -> ECS task (Fargate)** โดย task ใช้ Task Role เข้าถึง S3/DynamoDB และ EventBridge ใช้ role ของตัวเองสั่ง RunTask · service ที่ poll ตลอดเวลาขัดกับเงื่อนไขไม่ให้รันตลอด · ECS ไม่ได้ trigger เองจาก S3 ต้องมี EventBridge สั่ง · การรันตามตารางเวลาไม่ได้ตอบสนองตาม event และอาจหน่วงถึงหนึ่งชั่วโมง"
    },
    {
      "q": "worker บน ECS service อ่านงานจาก SQS queue ปริมาณงานผันผวนมากระหว่างวัน ทีมต้องการให้จำนวน task **เพิ่ม/ลดตามจำนวน message ที่รออยู่ใน queue** ควรตั้งค่าอย่างไร?",
      "options": [
        "Application Auto Scaling ตาม metric `ApproximateNumberOfMessagesVisible`",
        "ใช้ ECS Service Auto Scaling ตาม ECS Service Average CPU Utilization ของ service",
        "ตั้ง SQS เป็น event source mapping ของ ECS service เพื่อให้ scale ตาม batch size",
        "ใช้ ECS Capacity Provider ตาม metric ALB Request Count Per Target ของ target group"
      ],
      "answerIndex": 0,
      "explanation": "รูปแบบ **ECS service + SQS + Application Auto Scaling** scale task ตาม `ApproximateNumberOfMessagesVisible` ผ่าน CloudWatch ซึ่งสะท้อนปริมาณงานจริง · CPU อาจไม่สัมพันธ์กับจำนวน message ที่ค้าง · event source mapping เป็นของ Lambda ไม่ใช่ ECS · Capacity Provider scale instance และ ALB request count ไม่เกี่ยวกับ worker ที่อ่าน queue"
    },
    {
      "q": "ทีม SRE ต้องการ **แจ้งเตือนทีมทันทีเมื่อ ECS task หยุดทำงานผิดปกติ** (สถานะ STOPPED) ในคลัสเตอร์ production โดยใช้บริการที่ ECS ส่งข้อมูลให้อยู่แล้ว และตั้งค่าน้อยที่สุด ควรทำอย่างไร?",
      "options": [
        "เปิด CloudTrail แล้วสร้าง metric filter จับ API StopTask ทุกครั้งที่มีการเรียกใช้",
        "EventBridge rule จับ Task state change ที่ STOPPED แล้วส่งไป SNS",
        "ให้ application ใน container เรียก SNS เองก่อนที่ process จะจบการทำงานทุกครั้ง",
        "ตั้ง CloudWatch alarm บน ECS Service Average CPU ที่ต่ำกว่า 1% ติดต่อกันหลายนาที"
      ],
      "answerIndex": 1,
      "explanation": "ECS ส่ง event **Task state change** (รวมถึง Service action, Deployment state change) ไป **EventBridge** อัตโนมัติ ตั้ง rule จับ STOPPED แล้วส่ง SNS/Lambda ได้เลย · CloudTrail จับ API call แต่ task ที่ crash เองไม่ได้เกิดจาก StopTask · application อาจ crash ก่อนได้เรียก SNS · CPU ต่ำไม่ได้บ่งบอกว่า task หยุด และหน่วงเวลา"
    },
    {
      "q": "container ใน ECS ต้องใช้ DB password ที่ต้อง **หมุนอัตโนมัติทุก 30 วัน** ทีมไม่ต้องการ hardcode รหัสผ่านใน image หรือ task definition ควรส่งค่าเข้า container อย่างไร?",
      "options": [
        "เก็บใน field `environment` ของ task definition แล้วอัปเดต revision ทุก 30 วัน",
        "เก็บเป็น SSM Parameter Store SecureString แล้วอ้างผ่าน field `environment`",
        "เก็บใน Secrets Manager แล้วอ้างผ่าน field `secrets` ใน task definition",
        "เก็บไฟล์ password ใน EFS แล้ว mount เข้า container ทุก task"
      ],
      "answerIndex": 2,
      "explanation": "**Secrets Manager** รองรับ **automatic rotation** ของ DB credentials และ inject เข้า container ผ่าน field `secrets` ตอน container start (Task Execution Role ต้องมีสิทธิ์อ่าน/decrypt) · field `environment` เป็นค่า plain ที่เห็นใน task definition · Parameter Store ต้องอ้างผ่าน `secrets` ไม่ใช่ `environment` และไม่มี rotation ในตัว · ไฟล์ใน EFS ต้องจัดการ rotation และสิทธิ์เอง"
    },
    {
      "q": "ทีมเก็บค่า config ทั่วไปและ API key ไม่กี่ตัวสำหรับ ECS task และต้องการ **ค่าใช้จ่ายต่ำที่สุด** โดยไม่ต้องหมุน secret อัตโนมัติ แต่ task ยังได้รับค่า SecureString ได้ตอน start ปรากฏว่า task start ไม่ขึ้นพร้อม error AccessDenied ข้อใดคือการออกแบบที่ถูกต้อง?",
      "options": [
        "ใช้ SSM Parameter Store และให้สิทธิ์อ่าน parameter + decrypt KMS แก่ Task Role ของ application ที่รันอยู่",
        "ใช้ Secrets Manager และให้สิทธิ์ secretsmanager:GetSecretValue แก่ Task Role ของ app",
        "ใช้ Secrets Manager และเปิด rotation ทุก 30 วันเพื่อแก้ปัญหา AccessDenied",
        "SSM Parameter Store และให้สิทธิ์อ่าน parameter กับ KMS decrypt แก่ Task Execution Role"
      ],
      "answerIndex": 3,
      "explanation": "**SSM Parameter Store** ประหยัด (standard parameter ฟรี) เหมาะกับ config/secret ที่ไม่ต้อง rotate และ ECS ดึงค่าตอน container start ด้วย **Task Execution Role** ซึ่งต้องมีสิทธิ์อ่านและ decrypt KMS · Task Role เป็นสิทธิ์ของ application ไม่ใช่ตัวดึงค่า `secrets` · Secrets Manager แพงกว่าและยังผิด role อยู่ · rotation ไม่เกี่ยวกับ AccessDenied"
    },
    {
      "q": "แอป CMS บน ECS Fargate รันหลาย task กระจายหลาย AZ และทุก task ต้องอ่านเขียนไฟล์ upload ชุดเดียวกันแบบ **persistent ข้าม AZ** โดยยังเป็น serverless ทั้งระบบ ควรใช้ storage แบบใด?",
      "options": [
        "mount Amazon EFS เข้าเป็น volume ใน task definition ของทุก task",
        "attach Amazon EBS volume ตัวเดียวให้ทุก task ร่วมกันใช้งาน",
        "เพิ่ม Fargate ephemeral storage เป็น 200 GiB ผ่าน `ephemeralStorage`",
        "mount S3 bucket เป็น file system ผ่าน volume ของ task definition"
      ],
      "answerIndex": 0,
      "explanation": "**EFS** เป็น network file system แบบ serverless ที่ share ได้หลาย task หลาย AZ และใช้ได้ทั้ง EC2 และ Fargate (Fargate + EFS = fully serverless) · EBS ผูกกับ AZ เดียวและ attach ได้จำกัด · ephemeral storage หายเมื่อ task หยุดและไม่แชร์ข้าม task · ในบริบทข้อสอบ S3 mount เป็น file system ให้ ECS tasks ไม่ได้"
    },
    {
      "q": "task บน Fargate ต้องแตกไฟล์ข้อมูลชั่วคราวขนาด ~120 GiB ระหว่างประมวลผล และไม่ต้องเก็บไว้หลัง task จบ ทีมต้องการวิธีที่ **ง่ายที่สุดและไม่ต้องเพิ่มบริการอื่น** ควรทำอย่างไร?",
      "options": [
        "mount Amazon EFS เพื่อเก็บไฟล์ชั่วคราวระหว่างประมวลผลแทนการใช้ local disk ของ task",
        "ตั้ง `ephemeralStorage` ใน task definition (สูงสุด 200 GiB)",
        "เปลี่ยนเป็น EC2 launch type แล้ว attach EBS volume ขนาด 150 GiB ให้กับ instance",
        "ใช้ bind mount ระหว่าง container เพื่อขยายพื้นที่ใช้งานของ task ให้ใหญ่ขึ้นตามต้องการ"
      ],
      "answerIndex": 1,
      "explanation": "Fargate มี ephemeral storage ค่าเริ่มต้นอย่างน้อย **20 GiB** (platform 1.4.0+) และเพิ่มได้ถึง **200 GiB** ผ่าน `ephemeralStorage` ข้อมูลหายเมื่อ task หยุด ตรงกับงานชั่วคราว · EFS เป็นบริการเพิ่มสำหรับ persistent shared storage · เปลี่ยนเป็น EC2 + EBS เพิ่มภาระดูแล · bind mount แค่แชร์พื้นที่เดิมระหว่าง container ไม่ได้เพิ่มขนาด"
    },
    {
      "q": "คลัสเตอร์ ECS บน EC2 launch type ต้องการวาง task ให้ **กระจายข้าม AZ ก่อนเพื่อ availability** แล้วภายในแต่ละ AZ ให้อัด task ให้เต็ม instance ตาม memory เพื่อ **ประหยัดค่าใช้จ่าย** ควรตั้ง placement strategy อย่างไร?",
      "options": [
        "`binpack` ตาม memory ตามด้วย `spread` ตาม `attribute:ecs.availability-zone`",
        "`random` อย่างเดียวเพื่อให้ ECS กระจาย task และประหยัดไปพร้อมกัน",
        "`spread` ตาม `attribute:ecs.availability-zone` ตามด้วย `binpack` ตาม memory",
        "constraint `distinctInstance` ตามด้วย strategy `binpack` ตาม cpu"
      ],
      "answerIndex": 2,
      "explanation": "strategy ใส่ต่อกันได้และประเมินตามลำดับ: **spread ตาม AZ** ก่อนเพื่อ availability แล้ว **binpack ตาม memory** เพื่ออัด instance ให้เต็มลดค่าใช้จ่าย · สลับลำดับจะให้ความสำคัญกับการอัดก่อน ทำให้ไม่กระจาย AZ · random ไม่รับประกันทั้งสองเป้าหมาย · distinctInstance ห้าม task อยู่ instance เดียวกัน ขัดกับการ binpack"
    },
    {
      "q": "ECR repository ของทีมมี image เก่าที่ไม่มี tag สะสมหลายพันตัวทำให้ค่า storage สูงขึ้นเรื่อย ๆ ทีมต้องการ **ลบ untagged image ที่เก่ากว่า 14 วันอัตโนมัติ** โดยไม่ต้องเขียนสคริปต์ ควรใช้อะไร?",
      "options": [
        "เปิด tag immutability ของ repository เพื่อกันไม่ให้มี untagged image ใหม่",
        "ตั้ง S3 lifecycle rule บน bucket ที่ ECR ใช้เก็บ image เบื้องหลัง",
        "เปิด ECR replication ไป Region อื่นแล้วลบ repository ต้นทางทุกเดือน",
        "ตั้ง ECR lifecycle policy ให้ expire untagged image ที่เก่ากว่า 14 วัน"
      ],
      "answerIndex": 3,
      "explanation": "**ECR lifecycle policy** ลบ image อัตโนมัติตามกฎ เช่น untagged ที่เก่ากว่า X วัน หรือเก็บแค่ N ตัวล่าสุด (ทดสอบ rule ก่อน apply ได้) ช่วยลดค่า storage · tag immutability กันการ push ทับ tag ไม่ได้ลบ image เก่า · bucket S3 เบื้องหลัง ECR ไม่ได้ให้ลูกค้าจัดการโดยตรง · replication เพิ่มสำเนาและค่าใช้จ่าย ไม่ใช่การลบ"
    },
    {
      "q": "ทีม release พบว่ามีคน push image ทับ tag `v1.4.2` ที่ production อ้างอยู่ ทำให้ deploy ได้เวอร์ชันผิด ทีมต้องการ **ป้องกันไม่ให้ tag ที่มีอยู่แล้วถูกเขียนทับ** ใน repository นั้น ควรทำอย่างไร?",
      "options": [
        "เปิด tag immutability ของ ECR repository",
        "ตั้ง ECR lifecycle policy ให้เก็บเฉพาะ image ล่าสุดที่มี tag",
        "เปิด scan on push ด้วย enhanced scanning ของ Amazon Inspector",
        "ตั้ง repository policy ให้ account อื่น pull image ได้อย่างเดียว"
      ],
      "answerIndex": 0,
      "explanation": "**Tag immutability** ห้าม push ทับ tag เดิม จึงกันการ overwrite tag ที่ production อ้างอยู่ · lifecycle policy ใช้ลบ image เก่า ไม่ได้กันการเขียนทับ · scan on push ตรวจ vulnerability ไม่ได้ควบคุม tag · repository policy ควบคุมว่าใคร pull/push ได้ แต่ทีมภายในที่มีสิทธิ์ push ยังเขียนทับได้"
    },
    {
      "q": "บริษัทมีหลาย AWS account และต้องการให้ ECS ใน account B **pull image จาก private ECR ใน account A** ได้โดยไม่ต้องเปิด repository เป็น public และไม่ต้องคัดลอก image เอง ควรทำอย่างไร?",
      "options": [
        "ย้าย image ไป ECR Public Gallery แล้วให้ account B pull จากที่นั่นโดยไม่ต้องมีสิทธิ์",
        "เพิ่ม ECR repository policy ใน account A ที่ให้ role ของ account B pull",
        "แชร์ access key ของ IAM user ใน account A ให้ account B ใช้ docker login",
        "ใช้ pull through cache ใน account B ชี้ไป private repository ของ account A"
      ],
      "answerIndex": 1,
      "explanation": "**Repository policy** (resource-based) อนุญาต account/role อื่นให้ pull ได้แบบ cross-account โดยไม่ต้องเปิด public · ECR Public ทำให้ image เป็นสาธารณะ ผิดเงื่อนไข · แชร์ access key เป็น anti-pattern ด้าน security · pull through cache ใช้ cache image จาก upstream registry เช่น Docker Hub หรือ ECR Public ไม่ใช่กลไกให้สิทธิ์ cross-account"
    },
    {
      "q": "ทีม security ต้องการให้ image ใน ECR ถูกสแกนหาช่องโหว่ **ทั้งระดับ OS และ language packages** และสแกนต่อเนื่องเมื่อมี CVE ใหม่ ไม่ใช่แค่ตอน push ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด ECR basic scanning แบบ scan on push ต่อ repository",
        "เปิด tag immutability และ lifecycle policy เพื่อเก็บเฉพาะ image ที่ปลอดภัย",
        "เปิด ECR enhanced scanning ที่ทำงานร่วมกับ Amazon Inspector แบบ continuous",
        "ใช้ Amazon GuardDuty สแกน image ใน ECR ทุกครั้งที่มีการ pull"
      ],
      "answerIndex": 2,
      "explanation": "**Enhanced scanning** (powered by **Amazon Inspector**) สแกนลึกทั้ง OS และ language packages และเลือก scan on push หรือ **continuous** ได้ · basic scanning ใช้ CVE ของ open source และไม่ครอบคลุม language packages ลึกเท่า · tag immutability/lifecycle ไม่ได้สแกนช่องโหว่ · GuardDuty ตรวจจับภัยคุกคาม ไม่ใช่ตัวสแกน vulnerability ของ image ใน ECR ตามบทเรียน"
    },
    {
      "q": "องค์กรรัน workload บน Kubernetes ใน data center อยู่แล้ว ใช้ Helm chart และ operators หลายตัว และต้องการย้ายมา AWS โดย **คงความ portable ข้าม cloud** และไม่ต้องเขียน deployment ใหม่ ควรเลือกบริการใด?",
      "options": [
        "Amazon ECS บน Fargate พร้อมแปลง Helm chart เป็น task definition",
        "AWS Copilot เพื่อสร้าง ALB, ECR และ ECS ให้จาก Helm chart เดิม",
        "AWS App Runner เพื่อ deploy container จาก image ได้โดยไม่ต้องรู้ infra",
        "Amazon EKS พร้อม managed node groups หรือ Fargate profiles"
      ],
      "answerIndex": 3,
      "explanation": "**EKS** เป็น managed Kubernetes (open standard, cloud-agnostic) รองรับ ecosystem เช่น Helm/operators และย้าย K8s เดิมจาก on-premises ได้ · ECS เป็น orchestrator ของ AWS เอง ต้องเขียน deployment ใหม่และไม่ portable · Copilot เป็น CLI ที่ deploy บน ECS/Fargate ไม่ได้อ่าน Helm chart · App Runner เน้น web app ง่าย ๆ ไม่ใช่ Kubernetes workload"
    },
    {
      "q": "ทีม developer ต้องการเครื่องมือ **command line** ที่สร้าง infrastructure ที่จำเป็น (ALB, ECR, ECS service) ให้อัตโนมัติจาก config ง่าย ๆ เพื่อ build และ release containerized app บน ECS/Fargate โดยไม่ต้องเขียน CloudFormation เอง ควรใช้อะไร?",
      "options": [
        "AWS Copilot CLI สำหรับสร้างและ deploy application บน ECS และ Fargate",
        "Amazon EKS พร้อม kubectl ที่สร้าง ALB, ECR และ ECS service ให้อัตโนมัติ",
        "Amazon ECR CLI ที่สร้าง ECS service และ ALB ให้หลัง docker push",
        "AWS App Runner ที่สร้าง ECS cluster และ ALB ใน account ของเราให้จัดการต่อ"
      ],
      "answerIndex": 0,
      "explanation": "**AWS Copilot** เป็น **CLI** ที่ช่วย build, release และ operate containerized app บน **ECS/Fargate** โดยสร้าง ALB, ECR, ECS ให้จาก config ง่าย ๆ · EKS/kubectl เป็นโลก Kubernetes ไม่ได้สร้าง ECS service · ECR เป็น registry เก็บ image ไม่ได้สร้าง ECS/ALB · App Runner เป็นบริการ managed ไม่ได้สร้าง ECS cluster ให้เราจัดการ"
    },
    {
      "q": "บน EC2 launch type ทีมตั้ง taskRoleArn ใน task definition แล้ว แต่ application ใน container ยังได้รับสิทธิ์ของ EC2 instance role แทน Task Role ที่กำหนด instance ถูกสร้างด้วย user data ที่ตั้งแค่ `ECS_CLUSTER=prod` ควรแก้อย่างไร?",
      "options": [
        "เปลี่ยน network mode ของ task เป็น host เพื่อให้ task มองเห็น role ของตัวเองได้",
        "เพิ่ม `ECS_ENABLE_TASK_IAM_ROLE=true` ใน `/etc/ecs/ecs.config`",
        "ย้าย policy ของ Task Role ไปแนบที่ Task Execution Role แทนเพื่อให้ agent ใช้งาน",
        "เพิ่ม `ECS_CLUSTER=prod` ซ้ำใน ecs.config แล้ว restart ECS Agent ที่ instance นั้น"
      ],
      "answerIndex": 1,
      "explanation": "บน EC2 launch type ต้องตั้ง **`ECS_ENABLE_TASK_IAM_ROLE=true`** ใน `/etc/ecs/ecs.config` (ผ่าน user data) task จึงจะใช้ **Task Role** ได้ · network mode host ไม่ได้เปิดการใช้ Task Role · Task Execution Role เป็นสิทธิ์ของ ECS agent ไม่ใช่ application · `ECS_CLUSTER` แค่ผูก instance เข้า cluster ไม่เกี่ยวกับ Task Role"
    },
    {
      "q": "ทีมต้องการรัน log collector agent **หนึ่ง task ต่อทุก container instance** ในคลัสเตอร์ ECS EC2 launch type และเมื่อเพิ่ม instance ใหม่ agent ต้องถูกวางให้อัตโนมัติ ควรใช้แบบใด?",
      "options": [
        "สร้าง ECS service แบบ Replica ที่ desiredCount เท่ากับจำนวน instance",
        "รัน standalone task ด้วย RunTask บนทุก instance ครั้งเดียว",
        "สร้าง ECS service แบบ Daemon scheduling strategy",
        "ใช้ placement constraint distinctInstance กับ service แบบ Replica"
      ],
      "answerIndex": 2,
      "explanation": "**Daemon** รัน task 1 ตัวต่อ container instance เหมาะกับ agent เก็บ log/metrics และวางให้ instance ใหม่อัตโนมัติ · Replica ระบุจำนวน task คงที่ ต้องคอยปรับ desiredCount เองเมื่อ instance เปลี่ยน · standalone task รันครั้งเดียวไม่ถูกแทนที่และไม่ครอบคลุม instance ใหม่ · distinctInstance กันซ้ำ instance แต่ไม่รับประกันว่าครบทุก instance"
    }
  ]
};

export default topic;
