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
          "text": "**Docker** ห่อ application ไว้ใน **container** (กล่องที่มีทั้งโค้ดและของที่โค้ดต้องใช้) กล่องนี้รันบน **Docker daemon** ของเครื่องไหนก็ได้ และทำงานเหมือนกันทุกที่ ต่างจาก **VM** ที่ต้องมี OS ของตัวเอง เพราะ container **ใช้ kernel ของ host ร่วมกัน** จึงเบา เร็ว และกิน resource น้อยกว่า"
        },
        {
          "type": "paragraph",
          "text": "**Amazon ECS (Elastic Container Service)** คือ container orchestration service ของ AWS ที่ช่วย launch Docker containers ให้เรา โดยมี **launch types** หลัก 2 แบบที่ต้องแยกให้ออกในข้อสอบคือ **EC2 Launch Type** และ **Fargate**"
        },
        {
          "type": "heading",
          "text": "จาก Dockerfile ถึง container ที่รันอยู่"
        },
        {
          "type": "bulletList",
          "items": [
            "**Dockerfile** = ไฟล์ข้อความที่เขียนสูตรสร้าง image (ใช้ base image อะไร, copy โค้ดอะไร, รันคำสั่งอะไร)",
            "`docker build` อ่าน Dockerfile แล้วได้ **image** -> `docker push` ส่ง image ไปเก็บใน repository -> เครื่องที่จะรัน `docker pull` ลงมา แล้ว `docker run` เป็น **container**",
            "repository มี 2 แบบหลัก: **Docker Hub** (public) และ **Amazon ECR** (private หรือ public)"
          ]
        },
        {
          "type": "code",
          "lang": "dockerfile",
          "text": "# Dockerfile ตัวอย่างของ web app เล็ก ๆ\nFROM node:20-alpine        # base image\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev      # ติดตั้ง dependency ตอน build\nCOPY . .\nEXPOSE 8080                # port ที่ app ฟังอยู่\nCMD [\"node\", \"server.js\"]   # คำสั่งที่รันตอน container start"
        },
        {
          "type": "subCard",
          "title": "EC2 Launch Type",
          "desc": "เราสร้างและดูแล **EC2 instances** เอง ทุก instance ต้องรัน **ECS Agent** เพื่อลงทะเบียนเข้า ECS Cluster หลังจากนั้น AWS จะ start/stop containers ให้ เหมาะกับงานที่ต้องควบคุมระดับ instance"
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
          "type": "paragraph",
          "text": "**Network mode** คือวิธีที่ task ต่อเข้าเครือข่าย ซึ่งกำหนดใน task definition (ไฟล์บอกวิธีรัน container ดูหัวข้อ 07) มี 4 แบบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**awsvpc**: task ได้ **ENI (Elastic Network Interface = การ์ดเครือข่ายเสมือน) และ private IP ของตัวเอง** (Fargate ใช้ **awsvpc เท่านั้น**) แนะนำให้ใช้",
            "**bridge**: ใช้ Docker virtual network ในแต่ละ instance (default บน Linux EC2)",
            "**host**: ใช้ network ของ instance ตรง ๆ  |  **none**: ไม่มี network ภายนอก"
          ]
        },
        {
          "type": "heading",
          "text": "ECS Service vs Standalone Task"
        },
        {
          "type": "paragraph",
          "text": "**Task** = container ที่รันอยู่ 1 ชุดตาม task definition ส่วน **Service** คือตัวคอยดูแลให้ task รันครบจำนวนอยู่เสมอ ส่วนต่างระหว่างสองอย่างนี้ออกสอบบ่อย"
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
          "type": "paragraph",
          "text": "บน EC2 launch type ต้องตั้งค่า ECS Agent (โปรแกรมบน instance ที่คุยกับ ECS) ให้รองรับ Task Role ก่อน ผ่านไฟล์ config ดังนี้ (Task Role อธิบายในหัวข้อ 08)"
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
          "type": "paragraph",
          "text": "metric คือตัวเลขวัดภาระของ service (ส่งไป CloudWatch) ที่ระบบใช้ตัดสินใจว่าจะเพิ่มหรือลด task มี 3 ตัวที่ใช้ได้"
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
          "type": "heading",
          "text": "นโยบาย scaling 3 แบบ"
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
          "body": "scale **tasks** ไม่ได้เพิ่ม **EC2 instances** ให้เอง ถ้า instance เต็ม task ใหม่ก็ไม่มีที่รัน | บน EC2 launch type ต้อง scale instance แยก ด้วย **Capacity Providers** (ตัวเชื่อม ECS กับ Auto Scaling Group (ASG) เพื่อเพิ่ม/ลด instance ตามความต้องการของ task) (แนะนำ) หรือ ASG scaling ปกติ | **Fargate** ไม่มีปัญหานี้ เพราะไม่มี instance ให้ดูแล",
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
          "text": "เมื่อ update **ECS Service** (เช่น ใช้ task definition revision ใหม่) ค่า default คือ **rolling update** (deployment controller = `ECS`) ECS จะค่อย ๆ แทน task เก่าด้วย task ใหม่ทีละส่วน จำนวน task ที่เปิด/ปิดได้พร้อมกันคุมด้วย 2 พารามิเตอร์ใน `deploymentConfiguration`"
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
          "type": "paragraph",
          "text": "`desiredCount` คือจำนวน task ที่ต้องการให้รัน ลองดู 2 ตัวอย่างที่เลือก min/max ต่างกันเพื่อแลกระหว่าง capacity กับ resource"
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
          "type": "paragraph",
          "text": "ถ้า task เวอร์ชันใหม่พัง เราไม่อยากให้ deployment ค้างหรือทำให้ service ล่ม ECS มี 2 กลไกช่วยตัดสินว่า deployment ล้มเหลวและย้อนกลับ"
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
          "type": "paragraph",
          "text": "นอกจาก rolling update ECS ยังมีวิธี deploy อื่น เช่น **blue/green** = รัน version ใหม่ (green) คู่กับเก่า (blue) แล้วค่อยสลับ traffic, **canary** = ส่ง traffic ส่วนน้อยไปก่อน, **linear** = ค่อย ๆ เพิ่มเท่า ๆ กัน"
        },
        {
          "type": "bulletList",
          "items": [
            "ปัจจุบัน ECS รองรับ strategy **`ROLLING`, `BLUE_GREEN`, `LINEAR`, `CANARY`** (ตั้งที่ `deploymentConfiguration.strategy`)",
            "แบบ blue/green ต้องมี load balancer (ALB/NLB), Service Connect หรือ VPC Lattice (ทั้งสองคือบริการที่ช่วยให้ service เรียกหากันได้ภายใน)",
            "**bake time** = ช่วงเวลาที่รอดูว่า green ปกติดีก่อนปิด blue  |  lifecycle hooks (Lambda) ใช้ทดสอบ green ก่อนสลับ traffic",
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
          "text": "ECS Service มักวางหลัง Load Balancer (ตัวกระจาย traffic ไปยังหลาย task) เพื่อกระจาย traffic และทำ health check (ตรวจว่า task ยังปกติ) การเลือก LB ขึ้นกับ protocol และ feature ที่ต้องการ"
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
          "desc": "**EventBridge** = บริการรับ event แล้วส่งไปทำงานต่อตาม rule ลำดับ: upload ไฟล์ขึ้น **S3** -> S3 ส่ง event ไป **EventBridge** -> rule สั่งรัน **ECS task** (Fargate) -> task ประมวลผลแล้วเขียนผลลง **DynamoDB** | task ใช้ **Task Role** เข้า S3/DynamoDB | EventBridge ใช้ role ของตัวเองสั่ง RunTask"
        },
        {
          "type": "subCard",
          "title": "Scheduled tasks (EventBridge Scheduler / cron)",
          "desc": "รัน ECS task **ตามเวลา** เช่น batch ทุก 1 ชม. ตั้ง schedule แบบ **rate** หรือ **cron** ใน EventBridge (Scheduler) โดย target = ECS task เหมาะกับ backup, log scan, batch ที่ไม่ต้องรันตลอด (ไม่ใช่ service)"
        },
        {
          "type": "subCard",
          "title": "SQS queue + ECS Service Auto Scaling",
          "desc": "**SQS** = คิวข้อความที่พักงานรอประมวลผล **ECS service** เป็น worker อ่านงานจาก **SQS queue** แล้ว scale จำนวน task ตาม **ApproximateNumberOfMessagesVisible** (CloudWatch alarm -> Application Auto Scaling) แยกผู้ส่งงานออกจากผู้ประมวลผล และ scale ตามงานจริง"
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
          "body": "**ตามเวลา** -> EventBridge schedule/cron -> ECS task | **เกิดจาก event** (เช่น S3 upload) -> EventBridge rule -> ECS task | **scale ตามจำนวน message ใน queue** -> ECS service + SQS + Application Auto Scaling | ECS trigger เองไม่ได้ ต้องมี EventBridge สั่ง RunTask"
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
          "text": "**Task Definition** คือ JSON ที่บอก ECS ว่าจะ run container อย่างไร (เหมือน blueprint) ข้างในมี **container definitions** (สูงสุด **10 containers** ต่อ 1 task definition) ระบุ image, port, memory/CPU, environment variables, IAM roles, logging, data volumes"
        },
        {
          "type": "heading",
          "text": "Port Binding: EC2 vs Fargate"
        },
        {
          "type": "paragraph",
          "text": "**Port binding** คือการต่อ port ของ container ออกมาให้คนอื่นเรียกได้ (container port = port ที่ app ฟังข้างใน, host port = port บนเครื่องที่รับ) วิธีต่างกันระหว่าง EC2 กับ Fargate"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2 Launch Type** ใช้ port แบบ static หรือแบบ **Dynamic Host Port Mapping** ก็ได้",
            "ถ้าตั้ง **host port = 0** (หรือกำหนดแค่ container port) ECS จะสุ่ม host port ให้ ทำให้รันหลาย container ของ image เดียวกันบน instance เดียวได้ และ ALB ก็หา port ที่สุ่มได้เอง",
            "Security Group ของ EC2 instance ต้องอนุญาต **ทุก port จาก Security Group ของ ALB** เพราะ port เปลี่ยนไปเรื่อย ๆ",
            "**Fargate** แต่ละ task ได้ **ENI (Elastic Network Interface)** และ private IP ของตัวเอง (ใช้ awsvpc network mode) กำหนดแค่ container port ที่ ALB ชี้ไป ไม่มีเรื่อง host port",
            "ฝั่ง Fargate ตั้ง Security Group ของ task ให้รับ port ของ app (เช่น 80) จาก Security Group ของ ALB เท่านั้น",
            "**Fargate task definition** ต้องมี `requiresCompatibilities: [\"FARGATE\"]` และต้องระบุ **`cpu` / `memory` ระดับ task** โดยใช้ได้เฉพาะชุดค่าที่ AWS กำหนด (เช่น 256 CPU units ใช้คู่กับ 512 MiB, 1 GB หรือ 2 GB) ส่วน network mode เป็น `awsvpc` เสมอ"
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
          "body": "อย่าสับสน! **Task Role** = สิทธิ์ของโค้ดในแอป (เช่น เขียน S3) | **Task Execution Role** = สิทธิ์ของ ECS เองตอน pull image และ push log | โจทย์ \"container ต้อง access DynamoDB\" -> กำหนด **ECS Task Role** ใน task definition ไม่ใช่ EC2 instance role",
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
          "text": "container ใน ECS รับ config ผ่าน **environment variables** ได้หลายแบบ: hardcoded (เช่น URL), จาก **SSM Parameter Store** (ที่เก็บ config), และจาก **Secrets Manager** (ที่เก็บความลับพร้อม rotate) สำหรับ sensitive data"
        },
        {
          "type": "heading",
          "text": "แหล่งของค่า env var และ secrets"
        },
        {
          "type": "bulletList",
          "items": [
            "**Environment variables (plain)** — กำหนดตรง ๆ ใน task definition ผ่าน field `environment` สำหรับค่าที่ไม่เป็นความลับ",
            "**SSM Parameter Store** — ใช้ field `secrets` ดึง parameter (รวม SecureString) มาเป็น env var ตอน start container เหมาะกับ API keys, config, password ทั่วไป",
            "**Secrets Manager** — ใช้ field `secrets` เช่นกัน เหมาะกับ DB credentials ที่ต้องการ **automatic rotation**",
            "ECS ดึง secret ตอน **container start** โดยใช้ **Task Execution Role** ที่ต้องมีสิทธิ์อ่าน parameter/secret และ decrypt KMS",
            "**Environment files จาก S3** — (ใช้เมื่ออยากใส่ env vars จำนวนมากโดยไม่เขียนทีละตัวใน task definition) ใส่ `environmentFiles` (`type: s3`) ชี้ไปที่ไฟล์ `.env` (UTF-8, บรรทัดละ `VARIABLE=VALUE`) เพื่อใส่ env vars ทีละหลายตัวในครั้งเดียว",
            "ข้อจำกัดของ environment files: ได้สูงสุด **10 ไฟล์ต่อ task definition**  |  Fargate ต้อง platform 1.4.0 ขึ้นไป  |  ใช้กับ Windows container ไม่ได้",
            "ต้องให้ **Task Execution Role** อ่านไฟล์จาก S3 ได้",
            "ถ้าตัวแปรชื่อซ้ำ: ค่าใน `environment` ชนะค่าในไฟล์ และถ้าซ้ำกันระหว่างไฟล์ จะใช้ค่าจากไฟล์แรก",
            "environment files **ไม่เหมาะกับ secret** — ให้ใช้ Secrets Manager / SSM แทน"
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
          "type": "paragraph",
          "text": "EFS เป็นดิสก์เครือข่ายที่หลาย task เมานต์ร่วมกันได้ และข้อมูลไม่หายเมื่อ task หยุด จึงเป็นคำตอบหลักของโจทย์ shared storage"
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
          "body": "S3 bucket ธรรมดา **mount เป็น file system ให้ ECS tasks ไม่ได้** | โจทย์ \"shared storage ที่ mount เข้า container หลายตัว/หลาย AZ\" -> **EFS** ไม่ใช่ S3 หรือ EBS (EBS ผูกกับ AZ เดียว) | ข้อยกเว้นคือ **S3 Files** (ดูด้านบน) ซึ่งทำให้ bucket ดูเป็น file system",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "subCard",
          "title": "S3 Files (ใหม่)",
          "desc": "ทำให้ **S3 bucket ดูเป็น file system** แล้ว mount เข้า task ได้ | ตั้งใน task definition ที่ `s3filesVolumeConfiguration` (ระบุ ARN ของ file system) | ข้อมูลที่เปลี่ยน sync กลับ bucket เอง | ต้องมี **Task Role** และเปิด transit encryption เสมอ | รองรับ Fargate, ECS Managed Instances, EC2"
        },
        {
          "type": "paragraph",
          "text": "ถ้าไม่ใช้ EFS task บน Fargate จะมีพื้นที่ชั่วคราว (ephemeral = หายเมื่อ task หยุด) ให้ใช้ ขนาดตั้งได้ดังนี้"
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
          "type": "paragraph",
          "text": "**Task placement** คือกฎที่ ECS ใช้เลือกว่าจะวาง task ใหม่ลงบน EC2 instance ตัวไหน (Fargate ไม่มีเรื่องนี้เพราะไม่มี instance ให้เลือก) แบ่งเป็น strategy (ความชอบ) กับ constraint (ข้อบังคับ)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Strategies**: **binpack** (อัดให้เต็ม instance เพื่อประหยัดค่า), **random**, **spread** (กระจายตาม AZ/instance เพื่อ availability)",
            "**Constraints**: **distinctInstance** (ห้าม task อยู่ instance เดียวกัน), **memberOf** (เงื่อนไขด้วย Cluster Query Language)",
            "**Fargate** ไม่ต้องกังวลเรื่อง placement",
            "**Strategy เป็น best effort** = ถ้าตัวเลือกที่ดีที่สุดไม่ว่าง ECS ก็ยังวาง task ให้ที่อื่น",
            "**Constraint เป็นข้อบังคับ** = ถ้าไม่มี instance ที่ผ่านเงื่อนไข task จะค้างที่สถานะ `PENDING`"
          ]
        },
        {
          "type": "heading",
          "text": "ลำดับการทำงานของ placement"
        },
        {
          "type": "bulletList",
          "items": [
            "Placement ทำงานตอน **launch task ใหม่** และตอน **terminate task**",
            "ขั้นตอนเลือก instance: ตรวจ CPU/memory/port ที่ต้องการ -> กรองด้วย **constraints** -> เรียงด้วย **strategies** -> เลือก instance",
            "strategy ใส่ต่อกันได้หลายตัว เช่น `spread` ตาม AZ ก่อน แล้วค่อย `binpack` ตาม memory"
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
          "type": "paragraph",
          "text": "ECR คุมสิทธิ์ด้วย IAM และมีฟีเจอร์ตรวจช่องโหว่ในตัว ข้อสำคัญคือ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Authentication** ใช้ผ่าน **IAM** — ต้องมีสิทธิ์ IAM ก่อนจึงจะ push/pull ได้ (ปัญหาเรื่อง pull image fail บ่อยมาจาก IAM permission ไม่พอ)",
            "**Image Scanning** — scan หา **vulnerabilities** (ช่องโหว่ความปลอดภัย) ใน image ได้ 2 แบบ",
            "**Basic scanning** = ตรวจ CVE จาก open source  |  **Enhanced scanning** = ใช้ **Amazon Inspector** สแกนลึกทั้ง OS และ language packages ได้ทั้ง scan on push และ continuous",
            "support **lifecycle policies** ลบ image เก่าอัตโนมัติ และ image versioning / immutable tags"
          ]
        },
        {
          "type": "heading",
          "text": "การจัดการ image ใน ECR: lifecycle, tag, replication"
        },
        {
          "type": "paragraph",
          "text": "รายการนี้อธิบายเครื่องมือจัดการ image ที่เก็บไว้ ตั้งแต่ลบของเก่า ตั้ง tag ไปจนถึงแชร์ข้าม account/Region"
        },
        {
          "type": "bulletList",
          "items": [
            "**Lifecycle policy** = กฎลบ image อัตโนมัติ เช่น เก็บ image ล่าสุดแค่ N ตัว หรือลบ untagged image ที่เก่ากว่า X วัน ช่วยลดค่า storage",
            "policy มีได้หลาย **rule** — ทุก rule ถูกประเมินพร้อมกัน แล้วนำไปใช้ตาม **priority** (เลขน้อย = สำคัญกว่า)",
            "image ที่เข้าเงื่อนไขจะถูกลบ **ภายใน 24 ชั่วโมง** (ไม่ใช่ทันที)  |  ใช้ **lifecycle policy preview** ดูก่อนว่า image ไหนจะถูกลบ ก่อนสั่งใช้จริง",
            "**Image tag** — image หนึ่งตัวมีได้หลาย tag เช่น `v1.4.2`, `git-9fc3a1`, `latest` แนะนำให้ tag ด้วยเลข build หรือ Git commit เพื่อหา image และ rollback ได้ อย่าพึ่ง `latest` อย่างเดียว เพราะ `latest` ถูกย้ายไปชี้ image ตัวใหม่ได้ทุกครั้งที่ push",
            "**Tag immutability** — ห้าม push ทับ tag เดิม ถ้าพยายาม push ECR จะตอบ error `ImageTagAlreadyExistsException` (กัน `latest` ถูกเขียนทับจน deploy ผิดเวอร์ชัน) เลือกยกเว้นบาง tag ได้ด้วย exclusion filter แบบ wildcard",
            "**Repository policy** (resource-based) — ให้ account/role อื่น pull ได้ (cross-account) นอกเหนือจาก IAM; ไม่ต้องเปิด public",
            "**Replication** แบบ **cross-Region และ cross-account** ตั้งที่ระดับ registry — เหมาะกับ DR และลด latency ของการ pull",
            "**Pull through cache** (ECR ทำหน้าที่ตัวกลางดึง image จาก registry ภายนอกมาเก็บให้) — cache image จาก upstream registry (เช่น Docker Hub, ECR Public) ไว้ใน private ECR และ sync ให้ทันสมัยเป็นระยะ (ถ้าใช้ interface VPC endpoint การ pull ครั้งแรกต้องออกอินเทอร์เน็ตผ่าน NAT gateway ครั้งถัดไปไม่ต้อง)",
            "**Scan on push** เปิดได้ต่อ repository; image เข้ารหัส at-rest ด้วย SSE-S3 (default) หรือ KMS"
          ]
        },
        {
          "type": "heading",
          "text": "ดึง image แบบ private ไม่ผ่านอินเทอร์เน็ต (VPC endpoints)"
        },
        {
          "type": "paragraph",
          "text": "ถ้า task อยู่ใน **private subnet** ที่ไม่มี NAT gateway ก็ยัง pull image จาก ECR ได้ โดยสร้าง **interface VPC endpoint** ซึ่งใช้ **AWS PrivateLink** (ทำให้ traffic ระหว่าง VPC กับ ECR วิ่งในเครือข่ายของ AWS ไม่ออกอินเทอร์เน็ต)"
        },
        {
          "type": "paragraph",
          "text": "endpoint ที่ต้องสร้างมีหลายตัว เพราะการดึง image ใช้หลายบริการร่วมกัน (ECR เองสำหรับ manifest, S3 สำหรับ layer, CloudWatch Logs สำหรับ log)"
        },
        {
          "type": "bulletList",
          "items": [
            "`com.amazonaws.<region>.ecr.dkr` — ใช้กับคำสั่ง Docker เช่น push / pull",
            "`com.amazonaws.<region>.ecr.api` — ใช้กับ ECR API เช่น `DescribeImages`, `CreateRepository`",
            "`com.amazonaws.<region>.s3` แบบ **gateway endpoint** — ต้องมีด้วย เพราะ ECR เก็บ image layer ไว้ใน S3 (ดึง manifest จาก ECR แล้วดึง layer จาก S3)",
            "Security Group ของ endpoint ต้องเปิดรับ **TCP 443** จาก private subnet ของ VPC",
            "ถ้า task บน Fargate ใน VPC ที่ไม่มี internet gateway และใช้ log driver `awslogs` ต้องมี endpoint `com.amazonaws.<region>.logs` (CloudWatch Logs) ด้วย  |  ถ้าดึง secret จาก Secrets Manager ต้องมี endpoint ของ Secrets Manager",
            "ใส่ **endpoint policy** (IAM resource policy ที่แปะบน endpoint) ที่ endpoint เพื่อจำกัดว่า role ไหนทำอะไรได้ เช่น อนุญาตให้ pull อย่างเดียว"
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
          "body": "ECS task **pull image จาก ECR ไม่ได้** มักเพราะ **Task Execution Role** (Fargate) หรือ **EC2 Instance Role** (EC2) ขาดสิทธิ์ ECR (`ecr:GetDownloadUrlForLayer`, `ecr:BatchGetImage`, `ecr:GetAuthorizationToken`) ไม่ใช่ปัญหาของ Task Role",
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
          "type": "heading",
          "text": "ข้อควรรู้เพิ่มเติมของ EKS"
        },
        {
          "type": "paragraph",
          "text": "**Pod** = หน่วยเล็กสุดของ Kubernetes ที่ห่อ container 1 ตัวขึ้นไป เทียบได้กับ task ของ ECS ส่วน **node** = เครื่อง (EC2) ที่ pod ไปรัน"
        },
        {
          "type": "bulletList",
          "items": [
            "**Data Volumes** บน EKS ต้องระบุ **StorageClass** (ชนิดของ storage ที่ขอใช้) ผ่าน CSI driver (ปลั๊กอินที่เชื่อม Kubernetes กับ storage) รองรับ **EBS, EFS** (ใช้กับ Fargate ได้), **FSx for Lustre**, FSx for NetApp ONTAP",
            "EKS เหมาะกับ workload ที่ต้องการ Kubernetes ecosystem (Helm, operators) หรือ migrate K8s เดิมจาก on-premises",
            "ถ้าใช้หลาย Region ให้สร้าง **EKS cluster แยกต่อ Region**",
            "Self-managed nodes ใช้ **Amazon EKS Optimized AMI** ที่ AWS เตรียมไว้ให้ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Kubernetes manifest คืออะไร"
        },
        {
          "type": "bulletList",
          "items": [
            "**Manifest** = ไฟล์ **YAML** ที่บอก Kubernetes ว่าอยากให้ cluster หน้าตาเป็นอย่างไร (declarative) เช่น กี่ **Pod**, ใช้ image อะไร, เปิด port อะไร",
            "**Deployment** = manifest ที่ดูแลจำนวน Pod (replicas) และแทน Pod ที่ล้มให้เอง  |  **Service** = จุดเข้าถึง Pod ทั้งชุดผ่าน IP/ชื่อเดียว",
            "ส่ง manifest เข้า cluster ด้วย `kubectl apply -f <file>.yaml`",
            "**StorageClass** ที่ใช้กับ data volumes ก็เขียนเป็น manifest เช่นกัน",
            "EKS ไม่ใช้ task definition ของ ECS — จึงต้องเขียน manifest แทน (นี่คือเหตุที่ย้ายจาก K8s เดิมมา EKS ได้โดยไม่ต้องเขียนใหม่)"
          ]
        },
        {
          "type": "code",
          "lang": "yaml",
          "text": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: web\nspec:\n  replicas: 3          # ให้มี 3 Pod เสมอ\n  selector:\n    matchLabels: { app: web }\n  template:\n    metadata:\n      labels: { app: web }\n    spec:\n      containers:\n      - name: web\n        image: 123456789012.dkr.ecr.us-east-1.amazonaws.com/web:v1.4.2\n        ports:\n        - containerPort: 80"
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
          "text": "AWS Copilot อยู่ในรายการ Containers ของ exam guide DVA-C03 และปรากฏในหัวข้อ deployment (เช่น Copilot environments สำหรับ integration testing)"
        },
        {
          "type": "subCard",
          "title": "AWS Copilot",
          "desc": "**CLI** (เครื่องมือ command-line) ช่วย build, release และ operate containerized app บน **ECS และ Fargate** สร้าง ALB, ECR, ECS ให้จาก config ง่าย ๆ ไม่ต้องเขียน infra เอง"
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
      "id": "container-logging-monitoring",
      "no": "15",
      "title": "Logging, Monitoring & ข้อมูลอ่อนไหวใน Container",
      "blocks": [
        {
          "type": "heading",
          "text": "CloudWatch Container Insights"
        },
        {
          "type": "paragraph",
          "text": "**Container Insights** เป็นฟีเจอร์ของ CloudWatch ที่เก็บ metrics และ logs ของ container ให้อัตโนมัติ เพื่อดูสุขภาพของ cluster"
        },
        {
          "type": "bulletList",
          "items": [
            "รวบรวม metrics และ logs ของ container (CPU, memory, network, disk, จำนวน task) ให้ดูใน CloudWatch โดย **ไม่ต้องใส่ sidecar** เอง",
            "ใช้ได้กับ **ECS (EC2 และ Fargate)**, **EKS** และ Red Hat OpenShift on AWS (ROSA)",
            "เปิดได้ระดับ **account** หรือระดับ **cluster** ตอนสร้าง cluster",
            "ค่าเริ่มต้นให้ metrics ระดับ cluster และ service  |  **enhanced observability** ให้ละเอียดลงถึงระดับ **task และ container** (ใช้หาปัญหา resource สูง, throttling, performance)",
            "บน **EKS** ติดตั้งผ่าน add-on ชื่อ **Amazon CloudWatch Observability** (`amazon-cloudwatch-observability`) ซึ่งรัน CloudWatch agent ทุก node",
            "ตั้ง CloudWatch Alarm บน metrics ได้ เช่น CPU ของ pod สูงเกิน 80% -> แจ้งเตือนผ่าน SNS"
          ]
        },
        {
          "type": "heading",
          "text": "ส่ง log ไปปลายทางอื่นด้วย FireLens (รวมถึง Amazon Data Firehose)"
        },
        {
          "type": "paragraph",
          "text": "log driver คือตัวกำหนดว่า log ของ container จะไปที่ไหน ค่าพื้นฐานไป CloudWatch Logs ถ้าอยากส่งไปที่อื่นให้ใช้ FireLens"
        },
        {
          "type": "bulletList",
          "items": [
            "ค่าพื้นฐาน: log driver `awslogs` ส่ง stdout/stderr ของ container ไป **CloudWatch Logs**",
            "**FireLens** = ให้ ECS task มี **log router** (Fluent Bit หรือ Fluentd) เป็น sidecar container คอยเก็บ log แล้วส่งต่อไป AWS service หรือ partner อื่น ใช้ log driver `awsfirelens` ใน task definition",
            "ตัวอย่างปลายทาง: **Amazon Data Firehose** (ชื่อเดิม Kinesis Data Firehose) เพื่อส่ง log ต่อไปเก็บที่ S3 หรือระบบวิเคราะห์  |  task ต้องมีสิทธิ์ `firehose:PutRecordBatch` ใน **Task Role**",
            "FireLens ใช้ได้กับ Linux บน Fargate และ EC2 (**Windows container ไม่รองรับ**)",
            "อย่าเปิด port `24224` (port ที่ FireLens ฟังอยู่) ใน Security Group ให้คนนอก task เข้าถึง"
          ]
        },
        {
          "type": "heading",
          "text": "ซ่อนข้อมูลส่วนบุคคลใน log (PII / PHI masking)"
        },
        {
          "type": "paragraph",
          "text": "log ของแอปอาจมีข้อมูลส่วนตัวหลุดเข้ามาโดยไม่ตั้งใจ CloudWatch Logs ช่วยตรวจและปิดบังให้โดยไม่ต้องแก้โค้ด"
        },
        {
          "type": "bulletList",
          "items": [
            "**PII** = ข้อมูลระบุตัวบุคคล (เช่น เลขบัตรประชาชน เลขพาสปอร์ต)  |  **PHI** = ข้อมูลสุขภาพ (เช่น เลขประกันสุขภาพ)",
            "**CloudWatch Logs data protection policy** ตรวจและ **mask** ข้อมูลอ่อนไหวใน log events ได้ โดยเลือก **managed data identifiers** (credit card, AWS secret key, PII, PHI, IP address ฯลฯ) หรือสร้าง custom data identifier เอง",
            "ตั้งได้ทั้งระดับ **log group** (1 policy ต่อ log group) และระดับ **account** (ครอบคลุม log group เดิมและใหม่)",
            "ข้อมูลถูก mask ตอน **ingest** — log ที่เข้ามาก่อนตั้ง policy จะไม่ถูก mask ย้อนหลัง",
            "คนที่ดูข้อมูลจริง (unmasked) ได้ต้องมีสิทธิ์ IAM **`logs:Unmask`** เท่านั้น",
            "เมื่อเจอข้อมูลตรงตาม identifier จะมี metric **`LogEventsWithFindings`** (namespace `AWS/Logs`) ให้ตั้ง alarm ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"ไม่อยากให้เลขบัตร/ข้อมูลสุขภาพโผล่ใน log โดยไม่แก้โค้ด\" -> **CloudWatch Logs data protection policy**  |  \"ส่ง log ของ ECS task ไป Firehose/ปลายทางอื่น\" -> **FireLens**  |  \"task ใน private subnet pull image จาก ECR ไม่ได้ ทั้งที่ไม่มี NAT\" -> เพิ่ม **VPC endpoints** (`ecr.dkr`, `ecr.api`, S3 gateway และ `logs`)"
        }
      ]
    },
    {
      "id": "exam-summary",
      "no": "16",
      "title": "สรุปก่อนสอบ (Cheat Sheet)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "สรุปประเด็นที่ออกสอบบ่อยของทั้งบท ท่องรายการนี้ก่อนเข้าห้องสอบ (App Runner = บริการ deploy web app/container แบบง่ายที่สุด ไม่ต้องตั้ง cluster)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Fargate** = serverless container, ไม่ต้อง manage EC2 — โจทย์ \"no infrastructure management\" เลือกตัวนี้",
            "**Task Role** = สิทธิ์ของ application (เช่น access S3/DynamoDB); **Task Execution Role** = ECS pull image + push logs + ดึง secrets",
            "**Dynamic Host Port Mapping** + **ALB** = run หลาย container เดียวกันบน EC2 instance เดียว (CLB ทำไม่ได้)",
            "Persistent shared storage หลาย task/หลาย AZ = **EFS** (ใช้กับ Fargate ได้, S3 mount ไม่ได้)",
            "**ECS Service Auto Scaling** = scale tasks ผ่าน Application Auto Scaling (Target Tracking / Step / Scheduled); scale EC2 capacity ใช้ **Capacity Providers**",
            "Secrets injection ผ่าน field `secrets` จาก **SSM Parameter Store** หรือ **Secrets Manager** (rotation = Secrets Manager)",
            "**ECR** เก็บ image ใน S3, auth ผ่าน **IAM**, scan vulnerabilities ด้วย Basic หรือ Enhanced (Amazon Inspector); tag immutability กัน push ทับ tag เดิม; lifecycle policy ลบ image เก่าใน 24 ชม.; private subnet ใช้ VPC endpoints (`ecr.dkr`, `ecr.api`, S3 gateway)",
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
      "q": "A fintech company runs a containerized REST API on two EC2 instances by using `docker run`. The team has only 3 developers, must patch the operating system every month, and must monitor the number of instances during peak hours. The API must run in a private subnet to connect to Amazon RDS, and the team must be able to set CPU and memory for each container. The team wants to migrate to a container orchestration service on AWS. Which solution will meet these requirements with the **LEAST operational overhead**?",
      "options": [
        "Amazon ECS with the EC2 launch type and a capacity provider that uses managed scaling on an Auto Scaling group with the ECS-optimized AMI",
        "Amazon ECS with the Fargate launch type, specifying CPU and memory in the task definition",
        "Amazon EKS with managed node groups and the Cluster Autoscaler to adjust the number of worker nodes based on load",
        "AWS Elastic Beanstalk with the Docker platform in a VPC, with managed platform updates enabled to run weekly"
      ],
      "answerIndex": 1,
      "explanation": "The Fargate launch type has no EC2 instances for the team to manage, so there is no OS patching or instance scaling. The team only specifies CPU and memory per task and AWS manages the compute · ECS on EC2 with a capacity provider helps scale the Auto Scaling group, but the team must still maintain the AMI and patch the instances · EKS managed node groups reduce some node work, but the nodes are still EC2 instances that must be managed, and Kubernetes adds complexity for a small team · Elastic Beanstalk still runs on EC2 instances whose capacity and platform must be managed, which is more overhead than Fargate"
    },
    {
      "q": "A company runs an Amazon ECS cluster that uses the EC2 launch type. Tasks from the billing team and the reporting team run together on the same container instances. The billing tasks must write to the DynamoDB table `Invoices`. The reporting tasks must be able to read from only one specific Amazon S3 bucket. The security team wants each task to receive only the permissions required for its own job, and no task to be able to use another task's permissions, following the principle of **least privilege**. What should the company do?",
      "options": [
        "Add both teams' policies to the instance profile role of the container instances so that the ECS agent passes the permissions to the tasks",
        "Add both teams' policies to a single shared Task Execution Role that all tasks in the cluster already use to pull images",
        "Create a separate IAM role for each task definition and specify it in the `taskRoleArn` of that task definition",
        "Create an IAM user for each team and store the access keys in AWS Secrets Manager for the tasks to retrieve at startup"
      ],
      "answerIndex": 2,
      "explanation": "`taskRoleArn` binds an IAM role to each task definition, so each container receives only the permissions for its own job, which is least privilege · The instance profile role is shared by every task on the same instance, so it grants unrelated tasks more permissions than they need · The Task Execution Role is for the ECS agent to pull images and send logs, not for the application to call AWS APIs, and combining the policies further violates least privilege · IAM user access keys are long-term credentials that must be rotated manually and can leak, whereas a task role provides temporary credentials that rotate automatically"
    },
    {
      "q": "A developer deploys a new task definition revision on AWS Fargate. The task stops immediately after the PROVISIONING state, and the stopped reason shows `CannotPullContainerError ... is not authorized to perform: ecr:GetAuthorizationToken`. The image exists in a private repository in the same account, and the application's Task Role already has complete permissions for Amazon S3 and DynamoDB. Where should the developer fix this problem?",
      "options": [
        "Add `ecr:GetAuthorizationToken` and `ecr:BatchGetImage` to the Task Role, because it is the role the container uses while running",
        "Add an ECR repository policy that allows the Task Role to use `ecr:BatchGetImage` and `ecr:GetDownloadUrlForLayer` instead",
        "Add the ECR permissions to the instance profile role attached to the Fargate host, because the host pulls the image for the task",
        "Add the ECR permissions to the Task Execution Role through an identity policy, such as `AmazonECSTaskExecutionRolePolicy`"
      ],
      "answerIndex": 3,
      "explanation": "Pulling the image from ECR and sending logs are performed by the ECS agent before the container starts, so they use the Task Execution Role, which needs `ecr:GetAuthorizationToken` and permission to read image layers · The Task Role is used by the application code after the container starts and is unrelated to pulling the image · A repository policy is mainly used to grant cross-account access, and `GetAuthorizationToken` is not an action tied to a resource in a repository, so it must be granted through the execution role's identity policy · Fargate has no customer-managed instance profile because the host is managed by AWS"
    },
    {
      "q": "A team runs Amazon ECS with the EC2 launch type. The task definition uses the `bridge` network mode so that three containers of the same service can run on one instance, and each container listens on port 80 inside the container. Currently, the second and third tasks are not placed on that instance because of host port conflicts. The team must distribute external traffic across all of the tasks. How should the team configure the service?",
      "options": [
        "Set `hostPort` to 0 in the port mapping and register the service with an Application Load Balancer target group",
        "Set `hostPort` to 80 in every task and register the service with a Classic Load Balancer on the same port",
        "Change the network mode to `host` so that all containers share port 80 on the instance, and distribute traffic by using a load balancer",
        "Set `hostPort` to 0 and register the service with a Classic Load Balancer so that the randomly assigned ports are registered automatically"
      ],
      "answerIndex": 0,
      "explanation": "When `hostPort` is 0, ECS assigns a random ephemeral port to each task, and an ALB target group supports dynamic port mapping, so multiple tasks that use the same container port can run on one instance · A fixed hostPort of 80 causes the second task to conflict on the port and not be placed, regardless of the load balancer type · The host network mode binds the container directly to the instance's port, so two containers cannot use port 80 at the same time · A Classic Load Balancer does not support dynamic port mapping because it registers an instance on a single port, so hostPort 0 cannot be used with a CLB"
    },
    {
      "q": "A ticketing company runs the `orders` and `users` services of its microservices system on Amazon ECS with Fargate. The company wants the same URL host to route `/orders/*` and `/users/*` to different services, and to terminate HTTPS at the load balancer. The infrastructure team currently uses one Classic Load Balancer per service and proposes to keep using them. Which load balancer should the company choose to **meet the path-based routing requirement by using a single load balancer**?",
      "options": [
        "A Network Load Balancer with a TLS listener and rules that route by path to a target group for each service",
        "An Application Load Balancer with listener rules that route by path to a target group for each service",
        "A single Classic Load Balancer with multiple listener ports, mapping each port to the required service",
        "A Gateway Load Balancer that sends traffic through an appliance before distributing it to the services by requested path"
      ],
      "answerIndex": 1,
      "explanation": "An ALB operates at Layer 7, supports listener rules based on path or host, and routes to multiple target groups from a single load balancer. It works with Fargate through IP targets · An NLB operates at Layer 4 and has no path-based rules, even though it can terminate TLS · A Classic Load Balancer does not support path routing or the IP targets used by Fargate, and a single one for multiple services would require separate ports, which is not the same URL · A Gateway Load Balancer is designed to send traffic through virtual appliances such as firewalls, not for application routing"
    },
    {
      "q": "An order-processing application runs on Amazon ECS with the EC2 launch type and uses Service Auto Scaling with target tracking at 60% CPU. During a sale campaign, the service tries to increase the number of tasks, but the new tasks remain in the PENDING state with the event `insufficient memory available`, while the cluster's Auto Scaling group still has the same number of instances. The team wants the number of container instances to adjust automatically to the tasks' needs without writing custom control code. What should the team do?",
      "options": [
        "Add a target tracking policy on the Auto Scaling group based on the average `CPUUtilization` of the instances to add instances when CPU is high",
        "Create a Lambda function that runs on a schedule, checks the number of PENDING tasks, and calls `SetDesiredCapacity` on the Auto Scaling group for the missing amount",
        "Create an ECS capacity provider from the Auto Scaling group, enable managed scaling, and set it as the cluster's default capacity provider strategy",
        "Change the placement strategy to `binpack` on memory to pack tasks onto existing instances before requesting more capacity"
      ],
      "answerIndex": 2,
      "explanation": "A capacity provider with managed scaling makes ECS publish the `CapacityProviderReservation` metric so that the Auto Scaling group adds or removes instances based on actual task demand, including when tasks are PENDING due to insufficient memory · Scaling the group on instance CPU cannot see the waiting tasks, so it may not scale even when memory is full · A Lambda function that checks PENDING tasks can work but requires writing and maintaining code, which violates the no-code requirement · binpack uses available space efficiently but does not add instances after capacity runs out"
    },
    {
      "q": "A news website runs an Amazon ECS service behind an Application Load Balancer. Traffic predictably surges every day at 07:00, so target tracking at 50% CPU reacts more slowly than users arrive, and response times are high for the first 10 minutes. The team wants the number of tasks to be ready **before** the traffic arrives and to decrease automatically after business hours. Which scaling configuration should the team use with the service?",
      "options": [
        "Target tracking with the CPU target lowered to 30% so that it responds faster as soon as requests begin",
        "Step scaling from a CloudWatch alarm on the ALB `RequestCountPerTarget` metric to add tasks in steps when requests are high",
        "A scheduled action on the EC2 Auto Scaling group that increases the number of instances in advance at 06:45 every day",
        "Application Auto Scaling scheduled scaling that adjusts the service's minimum and maximum capacity by time"
      ],
      "answerIndex": 3,
      "explanation": "Application Auto Scaling scheduled scaling adjusts the ECS service's minimum and maximum capacity at specified times, so tasks are ready before the traffic arrives without waiting for a metric · Lowering the CPU target of target tracking is still reactive and must wait for the metric to move; it is faster but still slower than pre-warming · Step scaling from an alarm must also wait for the metric to cross a threshold · A scheduled action on an Auto Scaling group can add instances but does not increase the ECS service's desired count, so no new tasks are created"
    },
    {
      "q": "An Amazon ECS service on Fargate has a `desiredCount` of 4 and runs behind an Application Load Balancer. The team must release a new task definition revision by using a rolling update. The SLA requires at least 4 healthy tasks at all times during deployment, and the account has enough Fargate quota for temporary additional tasks. How should the team set the `deploymentConfiguration`?",
      "options": [
        "`minimumHealthyPercent` = 100 and `maximumPercent` = 200",
        "`minimumHealthyPercent` = 100 and `maximumPercent` = 100 to keep the number of tasks from exceeding the desired count",
        "`minimumHealthyPercent` = 50 and `maximumPercent` = 200 so that ECS can replace old tasks faster during deployment",
        "`minimumHealthyPercent` = 75 and `maximumPercent` = 150 to balance speed with remaining capacity"
      ],
      "answerIndex": 0,
      "explanation": "Having 4 healthy tasks at all times requires a minimum of 100%, and room for new tasks to start before old ones stop requires a maximum above 100%, such as 200% · A maximum of 100% together with a minimum of 100% leaves no capacity to start new tasks, so ECS cannot continue the deployment · A minimum of 50% allows the count to drop to 2 tasks, which violates the SLA · A minimum of 75% allows the count to drop to 3 tasks, which is also below the required 4"
    },
    {
      "q": "A platform team releases an Amazon ECS service by using rolling updates. Sometimes the new tasks crash repeatedly at startup, which leaves the deployment stuck for tens of minutes, and the team must watch it and roll back manually. Management wants the system to detect a failed deployment and automatically roll back to the last stable revision, by using the existing ECS deployment controller and **without adding other services**. What should the team do?",
      "options": [
        "Change the deployment controller to `CODE_DEPLOY` and create an application and deployment group with alarms for rollback",
        "Enable the deployment circuit breaker in the deployment configuration with rollback turned on",
        "Create an EventBridge rule that matches task state changes to STOPPED and invokes a Lambda function that calls `UpdateService` to return to the previous revision",
        "Set `minimumHealthyPercent` to 100 and increase the health check grace period to give new tasks more time to start"
      ],
      "answerIndex": 1,
      "explanation": "The deployment circuit breaker is an ECS rolling update capability that detects when new tasks repeatedly fail to start beyond a threshold, marks the deployment as failed, and rolls back automatically, with no additional service needed · The CodeDeploy controller uses blue/green and requires additional service and deployment group configuration, which violates the no-additional-services requirement · EventBridge with Lambda can work but requires writing and maintaining more code · minimumHealthyPercent and the grace period keep old tasks from disappearing or new tasks from being killed too early, but they do not detect failure or roll back"
    },
    {
      "q": "An e-commerce platform runs an Amazon ECS service behind an Application Load Balancer that has two target groups (blue and green). The team wants to deploy a new version by first sending only 10% of production traffic to the new version, waiting 5 minutes, and, if no alarm fires, shifting all remaining traffic. The team wants to use a predefined AWS deployment configuration. Which option should the team choose?",
      "options": [
        "CodeDeploy blue/green for Amazon ECS with `CodeDeployDefault.ECSLinear10PercentEvery1Minutes`",
        "CodeDeploy blue/green for Amazon ECS with `CodeDeployDefault.ECSAllAtOnce`, waiting 5 minutes before terminating the original tasks",
        "CodeDeploy blue/green for Amazon ECS with the deployment configuration `CodeDeployDefault.ECSCanary10Percent5Minutes`",
        "An ECS rolling update with `minimumHealthyPercent` of 90 and `maximumPercent` of 110 to add new tasks gradually by percentage"
      ],
      "answerIndex": 2,
      "explanation": "`ECSCanary10Percent5Minutes` sends 10% of traffic to the new task set, waits 5 minutes, and then shifts the remaining 90% at once, which matches the canary pattern described · `ECSLinear10PercentEvery1Minutes` is a linear pattern that adds 10% every minute until complete, not 10%, a wait, and then a full switch · `ECSAllAtOnce` shifts all traffic immediately, so the 5-minute wait happens after the switch and no partial traffic is tested · A rolling update changes the number of tasks and does not control the share of live traffic between target groups"
    },
    {
      "q": "An application converts CSV files that customers upload to an Amazon S3 bucket. Each file requires about 45 minutes of processing in a container, and the results are written to DynamoDB. The file volume is unpredictable, and on some days there are none. The team already uses Amazon ECS on Fargate and wants processing to start only when a file arrives, with no always-running service and **minimal changes to the processing code**. How should the team design the solution?",
      "options": [
        "Configure an S3 event notification to invoke a Lambda function that processes the file with the existing code moved into the function",
        "Create an ECS service with a `desiredCount` of 1 whose task polls the S3 bucket every minute for new files",
        "Configure EventBridge Scheduler to run an ECS task every hour to scan the bucket for files that have not been processed",
        "Enable S3 event notifications to Amazon EventBridge and create a rule that targets an ECS task on Fargate"
      ],
      "answerIndex": 3,
      "explanation": "EventBridge receives events from S3 and can use ECS `RunTask` as a target, so the job starts when a file arrives, incurs no charges once finished, and uses the existing container without code changes · Lambda has a maximum timeout of 30 minutes, so it cannot support a 45-minute job, and the code would have to be moved into a function · A service that polls constantly violates the no-always-running-service requirement and incurs Fargate charges all the time · An hourly Scheduler starts jobs by time, not by file, so it adds latency and requires code to track which files have not yet been processed"
    },
    {
      "q": "A team runs workers on Amazon ECS with Fargate that read jobs from an SQS standard queue. The message volume fluctuates widely throughout the day and sometimes accumulates tens of thousands of messages, but the workers' CPU is low because they mostly wait on I/O. The team wants the number of tasks to increase and decrease with the backlog in the queue, by using configuration rather than building a custom system. How should the team configure scaling?",
      "options": [
        "Configure Application Auto Scaling target tracking with a custom backlog-per-task metric calculated from `ApproximateNumberOfMessagesVisible`",
        "Configure target tracking with the predefined metric `ECSServiceAverageCPUUtilization` at a 60% target to add tasks when workers are busy",
        "Configure target tracking with the predefined metric `ALBRequestCountPerTarget` through the target group in which the workers are registered",
        "Create a Lambda function triggered from SQS that calls `UpdateService` to adjust `desiredCount` based on the number of incoming messages"
      ],
      "answerIndex": 0,
      "explanation": "Target tracking on a custom backlog-per-task metric (messages in the queue divided by the number of tasks) adjusts the number of workers to the actual work in the queue, using `ApproximateNumberOfMessagesVisible` as the basis · CPU is low because the work is I/O bound, so it does not reflect the backlog and would not scale even when the queue is full · `ALBRequestCountPerTarget` applies to services that receive requests through an ALB, which these workers do not use · A Lambda function calling UpdateService can work but requires writing and maintaining code, which violates the requirement to use configuration"
    },
    {
      "q": "The SRE team at a logistics company wants to be notified through Amazon SNS immediately when a task in the production ECS cluster stops abnormally (STOPPED), including when a container crashes or is OOM-killed, not only when a person stops it. The team wants to use the data that ECS already emits, without changing the application code, with the **LEAST** configuration. What should the team do?",
      "options": [
        "Enable CloudTrail and create a metric filter that matches the `StopTask` API with a CloudWatch alarm that sends notifications to an SNS topic",
        "Create an EventBridge rule that matches `ECS Task State Change` events where `lastStatus` is STOPPED and set the target to an SNS topic",
        "Configure a CloudWatch Logs subscription filter on the container logs to match the text `exit` and send it to SNS through Lambda",
        "Create a CloudWatch alarm on the ALB target group `UnHealthyHostCount` that sends a notification when the value stays above 0"
      ],
      "answerIndex": 1,
      "explanation": "ECS sends Task State Change events to EventBridge every time the status changes, including STOPPED from a crash or OOM kill, so a rule can send them to SNS without changing the application · CloudTrail records only API calls made by people or systems, such as `StopTask`; a task that crashes on its own does not go through this API and is not captured · Matching log text depends on the application writing a log at exit and adds a Lambda function, which is more configuration and misses OOM kills · `UnHealthyHostCount` reflects only targets that fail health checks and applies to services behind an ALB, not every STOPPED state"
    },
    {
      "q": "A container of a payment service on Amazon ECS needs a database password that must **rotate automatically every 30 days**, without the value being hardcoded in the image or in the task definition. The security team also requires that the value must not appear in plain text on the task definition page of the console. How should the value be passed to the container?",
      "options": [
        "Store it as a SecureString in SSM Parameter Store and reference it through the `secrets` field, configuring rotation by using a parameter policy",
        "Encrypt the password with AWS KMS, place it in the `environment` variables of the task definition, and have the application decrypt it at startup",
        "Store it in AWS Secrets Manager with rotation enabled and reference it through the `secrets` field in the container definition",
        "Store the password file in an S3 bucket with SSE-KMS and have the entrypoint script download it at every startup"
      ],
      "answerIndex": 2,
      "explanation": "Secrets Manager supports automatic rotation for database credentials, and ECS injects the value into the container through the `secrets` field without storing it in the task definition · A Parameter Store SecureString can be used in `secrets` but has no automatic rotation mechanism; parameter policies provide only expiration and notification · A KMS-encrypted blob in environment requires code to decrypt it, and rotation must be done manually · A file in S3 also has no rotation and adds an entrypoint step that must be maintained"
    },
    {
      "q": "A development team stores general configuration and a few API keys for a service on Amazon ECS with Fargate in SSM Parameter Store as `SecureString` parameters encrypted with a customer managed KMS key. The team does not need automatic rotation and wants the **LOWEST cost**. After deployment, the task stops at startup with `ResourceInitializationError: unable to retrieve secret from ssm ... AccessDeniedException`, even though the task definition references the parameter correctly through the `secrets` field. How should the team fix this?",
      "options": [
        "Add `ssm:GetParameters` and `kms:Decrypt` to the application's Task Role, because it is the role the container uses while running",
        "Add only `ssm:GetParameters` to the Task Execution Role, because SSM decrypts SecureString values itself without requiring KMS permissions",
        "Move the secrets to AWS Secrets Manager and give the Task Role `secretsmanager:GetSecretValue` to resolve the AccessDenied error",
        "Add `ssm:GetParameters` and `kms:Decrypt` for that key to the Task Execution Role"
      ],
      "answerIndex": 3,
      "explanation": "Values in the `secrets` field are retrieved by the ECS agent when the task starts, so the Task Execution Role is used, and it needs both `ssm:GetParameters` and `kms:Decrypt` on the customer managed key · The Task Role is used by application code after startup, so it does not help the task start · Granting only ssm without kms:Decrypt is still denied when a customer managed key is used, because SSM does not bypass KMS permissions · Secrets Manager charges per secret and is an unnecessary architectural change, and the Task Role is not the role that injects the values"
    },
    {
      "q": "A CMS application runs multiple tasks on Amazon ECS with Fargate spread across 3 Availability Zones. Users upload images through any task, and every task must read and write the same set of files through a normal file system path. The data must persist after a task is replaced, and the team does not want to manage servers or instances. Which storage should the team choose for the tasks?",
      "options": [
        "Mount Amazon EFS as a volume in the task definition, shared by all tasks",
        "Configure an Amazon EBS volume at service launch to attach to each task so that the tasks use it together",
        "Increase the Fargate ephemeral storage to 200 GiB with `ephemeralStorage` and share it between tasks by using a bind mount",
        "Use a sidecar container to sync files between each task's ephemeral storage and an S3 bucket every 30 seconds"
      ],
      "answerIndex": 0,
      "explanation": "EFS is an NFS shared file system accessible across Availability Zones, and Fargate supports mounting it as a volume, so multiple tasks can read and write the same files and the data persists after a task is replaced · An EBS volume attached to a Fargate task is tied to an AZ and used per task, so it is not shared storage for tasks in different AZs · Ephemeral storage is temporary space for each task, and the data is lost when the task stops, with no sharing across tasks · A sidecar that syncs with S3 causes momentary inconsistency and is a self-built system rather than a true shared file system"
    },
    {
      "q": "A data-processing job for an analytics team runs as a task on Amazon ECS with Fargate and must extract an archive of about 120 GiB to local disk during processing. The files do not need to be kept after the task finishes, and the team wants the **simplest approach that adds no storage service**. Currently, the task fails with a disk-full error because the default value is insufficient. What should the team do?",
      "options": [
        "Mount Amazon EFS as a task volume and have the container extract the files into the EFS mount point",
        "Set `ephemeralStorage` in the task definition to the larger size needed (up to 200 GiB)",
        "Switch to the EC2 launch type and attach a 150 GiB Amazon EBS volume to the container instance with a bind mount into the task",
        "Add a second container to the task definition that shares a bind mount volume so that the task's total space is larger"
      ],
      "answerIndex": 1,
      "explanation": "Fargate provides a minimum of 20 GiB of ephemeral storage that can be increased up to 200 GiB through `ephemeralStorage` in the task definition. The data is lost when the task stops, which fits temporary work and requires no other service · EFS can work but adds a service and cost, plus network file system latency that is unnecessary for temporary data · Switching to the EC2 launch type with EBS means going back to managing instances, which is harder · A bind mount shares space within the same task and does not increase the total ephemeral storage"
    },
    {
      "q": "A media company's Amazon ECS cluster uses the EC2 launch type, with container instances spread across 3 Availability Zones. Most tasks use a lot of memory but little CPU. The team wants task placement to first make the service tolerant of an AZ failure, and then, within each AZ, to pack tasks tightly onto instances so that the Auto Scaling group can reduce the number of instances. Which placement strategy should the team define?",
      "options": [
        "`binpack` on `memory` followed by `spread` on `attribute:ecs.availability-zone` to use the fewest instances first",
        "`spread` on `attribute:ecs.availability-zone` followed by `spread` on `instanceId` to distribute as evenly as possible",
        "`spread` on `attribute:ecs.availability-zone` followed by `binpack` on `memory`",
        "`spread` on `attribute:ecs.availability-zone` followed by `binpack` on `cpu` to use the instances most efficiently"
      ],
      "answerIndex": 2,
      "explanation": "Strategies are evaluated in order, so the tasks must first spread across AZs for availability and then binpack on memory, the resource the tasks use most, to leave empty instances that can be removed · Binpacking first concentrates tasks on a few instances or AZs and defeats the resilience goal · Spreading on instanceId distributes evenly but does not pack tasks, so it does not help reduce the number of instances · Binpacking on cpu does not match the bottleneck resource, which is memory, so leftover memory may be scattered and packing is less effective"
    },
    {
      "q": "A CI/CD team's Amazon ECR repository accumulates thousands of untagged images from repeated builds, and storage costs increase every month. Tagged images such as `release-*` must all be kept for rollback. The team wants to automatically delete only untagged images older than 14 days, without writing or maintaining its own scripts. What should the team do?",
      "options": [
        "Configure an ECR lifecycle policy with an `imageCountMoreThan` rule of 30 to keep only the latest images, whether or not they have tags",
        "Enable tag immutability on the repository so that repeated pushes no longer create images that lose their tags in the future",
        "Create a Lambda function that runs nightly on a schedule and calls `BatchDeleteImage` on untagged images older than 14 days",
        "Configure an ECR lifecycle policy with a rule where `tagStatus` is `untagged` and `sinceImagePushed` is more than 14 days"
      ],
      "answerIndex": 3,
      "explanation": "A lifecycle policy with `tagStatus: untagged` and an age of 14 days since push deletes only untagged images as required, and ECR does this itself without scripts · An `imageCountMoreThan` rule counts the images selected in total and could delete tagged releases that must be kept for rollback · Tag immutability only prevents tags from being overwritten; it does not delete old images and does not stop untagged images from other causes · A scheduled Lambda function works but requires writing and maintaining code, which violates the requirement"
    },
    {
      "q": "A release team finds that another team's pipeline pushed a new image with the tag `v1.4.2` again, which caused production, whose task definition references this tag, to pull an untested version. The team wants to **prevent an existing tag from being overwritten** in this repository, while still allowing new tags that have never existed to be pushed normally. What should the team do?",
      "options": [
        "Enable tag immutability on this ECR repository",
        "Add a repository policy that denies `ecr:PutImage` to all other teams' pipeline roles at all times",
        "Change the task definition to reference the image by `sha256` digest instead of by tag so that production always gets the same image",
        "Enable image scanning on push so that abnormal pushes are detected and automatically rejected"
      ],
      "answerIndex": 0,
      "explanation": "Tag immutability makes ECR reject any push that reuses a tag of an existing image while still allowing new tags, which matches the requirement · Denying `PutImage` for other teams blocks every push, including new tags, which goes beyond the requirement and makes their pipelines unusable · Referencing a digest keeps production on the same version, but it does not prevent tags in the repository from being overwritten, which is what this question asks · Scan on push checks for vulnerabilities and does not reject pushes or prevent tag overwrites"
    },
    {
      "q": "A company has multiple AWS accounts. Account A is a shared services account that stores standard images in a private ECR repository, and the ECS service in account B must pull these images to run them. The security team wants a single source of truth for the images in account A, no public repository, and no sharing of long-term credentials between accounts. What should the company do?",
      "options": [
        "Enable ECR cross-account replication to copy images from account A to the private registry of account B",
        "Add an ECR repository policy in account A that allows account B's Task Execution Role to pull, and give that role ECR permissions in account B",
        "Move all images to Amazon ECR Public and have ECS in account B pull from that public repository",
        "Create an IAM user in account A with pull permissions and have account B store the access key in Secrets Manager to use for docker login"
      ],
      "answerIndex": 1,
      "explanation": "Cross-account access requires both the resource side (a repository policy in account A that allows account B's principal) and the identity side (a role in account B with ECR permissions), so a single set of images is used without sharing credentials · Replication copies the images, creating a second copy in account B with storage costs and no single source of truth · ECR Public exposes the images to everyone, which violates the no-public requirement · An IAM user's access key is a long-term credential, which the requirements prohibit sharing"
    },
    {
      "q": "The security team at an insurance company requires that images in Amazon ECR be scanned for vulnerabilities at both the OS package level and the language package level (for example, pip and npm), and be rescanned automatically when a new CVE is published, even if the image was pushed months ago and is not pushed again. How should the team configure this?",
      "options": [
        "Enable ECR basic scanning with scan on push for every repository in the registry",
        "Use ECR basic scanning and create an EventBridge schedule that calls `StartImageScan` every night to rescan existing images",
        "Enable ECR enhanced scanning, which integrates with Amazon Inspector for continuous scanning",
        "Enable GuardDuty ECS Runtime Monitoring to inspect running containers and alert when a new CVE is found"
      ],
      "answerIndex": 2,
      "explanation": "Enhanced scanning uses Amazon Inspector to scan both OS and language packages and scans continuously when a new CVE is published, so it covers existing images that are not pushed again · Basic scanning on push scans once at push time and does not cover CVEs published later · Scheduling `StartImageScan` is still basic scanning, which covers only OS packages and requires managing the schedule yourself · GuardDuty Runtime Monitoring detects suspicious behavior of running workloads and does not scan images in a repository for vulnerabilities"
    },
    {
      "q": "An organization runs Kubernetes in its own data center, using Helm charts and several operators that the team developed for a large set of workloads. Management decides to migrate to AWS but wants to keep its existing manifests and tooling so that it can later move back or to another cloud without rewriting its deployments. Which service should the organization choose?",
      "options": [
        "Amazon ECS on Fargate, converting the Helm charts into ECS task definitions and services",
        "Amazon ECS Anywhere to run ECS tasks on the existing servers registered as external instances",
        "AWS App Runner, which deploys from a container image without defining any cluster or node",
        "Amazon EKS with managed node groups or Fargate profiles"
      ],
      "answerIndex": 3,
      "explanation": "EKS is Kubernetes with an AWS-managed control plane, so the existing Helm charts, operators, and kubectl work with almost no changes and portability across clouds is preserved · ECS uses AWS's own task definitions, which requires converting the manifests and ties the workloads more closely to AWS · ECS Anywhere extends ECS to run on customer machines, but it is still the ECS API and not Kubernetes, so Helm charts cannot be used · App Runner is built for simple deployment of web apps and APIs from an image and does not support Kubernetes operators and resources"
    },
    {
      "q": "A startup team wants a command line tool that helps create and deploy a containerized web service on Amazon ECS with Fargate, together with related infrastructure such as an ECR repository, a load balancer, and a CI/CD pipeline, from a few commands that ask interactive questions. The team has no expertise in writing infrastructure templates and wants ready-made best practices. Which tool should the team use?",
      "options": [
        "AWS Copilot CLI, which creates the application, environment, and service on ECS with Fargate",
        "`eksctl`, which creates an EKS cluster and node groups from configuration and then deploys services through Kubernetes manifests",
        "AWS SAM CLI, which builds and deploys serverless applications by creating resources from a template that the team must write",
        "The Elastic Beanstalk CLI (`eb`), which creates a Docker environment on EC2 with a load balancer and an Auto Scaling group"
      ],
      "answerIndex": 0,
      "explanation": "AWS Copilot CLI is designed specifically for ECS with Fargate and creates ECR, an ALB, an ECS service, and a pipeline from short commands, following AWS best practices (note: AWS Copilot CLI reaches end of support on June 12, 2026, but older exam question pools still reference it) · `eksctl` is for Kubernetes on EKS and does not create ECS services · SAM CLI suits Lambda, API Gateway, and serverless applications, not ECS services, and requires writing templates · The `eb` CLI creates Elastic Beanstalk environments on EC2, not ECS with Fargate"
    },
    {
      "q": "A team runs Amazon ECS with the EC2 launch type on a custom AMI (not the ECS-optimized AMI) with the `bridge` network mode, and sets `taskRoleArn` in the task definition so that the payment task uses a role with DynamoDB permissions only. However, an audit log shows that the container can still call Amazon S3 successfully, which is a permission of the instance role. The instances were created from a launch template whose user data writes only `ECS_CLUSTER=prod` to `/etc/ecs/ecs.config`. How should the team fix this?",
      "options": [
        "Change the task's network mode to `host` so that the agent passes the task role's credentials directly to the container",
        "Add `ECS_ENABLE_TASK_IAM_ROLE=true` to `/etc/ecs/ecs.config` on the instance and restart the ECS agent",
        "Move the DynamoDB policy to the Task Execution Role so that the agent passes the permissions on to the application",
        "Add the DynamoDB permissions to the instance profile role and remove `taskRoleArn` so that all tasks use the same role"
      ],
      "answerIndex": 1,
      "explanation": "On the EC2 launch type, the ECS agent must be enabled to manage task IAM roles with `ECS_ENABLE_TASK_IAM_ROLE=true` (for bridge mode). When it is not enabled (for example, on a custom AMI that does not set it, whereas the ECS-optimized AMI enables it by default), the container falls back to the instance role's credentials through the instance metadata service · The host network mode requires a different setting and does not solve this problem in bridge mode · The Task Execution Role is for pulling images and sending logs and does not pass permissions to the application · Blocking IMDS (169.254.169.254) from containers is an additional defense but does not enable the missing task role feature · Sharing the instance profile role across all tasks defeats least privilege, which is the reason the task role was set in the first place"
    },
    {
      "q": "An observability team wants to run a log collector agent as one container on every container instance in an Amazon ECS cluster that uses the EC2 launch type and has an Auto Scaling group that adds and removes instances automatically with load. When a new instance joins, the agent must be placed automatically, and when an instance goes away, no service configuration should need to be adjusted. Which approach should the team use?",
      "options": [
        "Create an ECS service that uses the Replica strategy with `desiredCount` equal to the current number of instances and a spread placement on `instanceId`",
        "Create an ECS service that uses the Replica strategy with a `distinctInstance` placement constraint so that tasks do not share an instance",
        "Create an ECS service that uses the Daemon scheduling strategy",
        "Call `RunTask` from the launch template's user data to start the agent when a new instance is created"
      ],
      "answerIndex": 2,
      "explanation": "The Daemon scheduling strategy makes ECS place one task on every container instance registered in the cluster and place it automatically when a new instance joins · Replica with a fixed desiredCount requires someone to adjust the number when the instance count changes, which does not meet the no-configuration-change requirement · `distinctInstance` prevents tasks from sharing an instance but does not force every instance to have a task, and it still needs a correct desiredCount · `RunTask` from user data creates a standalone task that ECS does not restart after a crash and requires maintaining a script"
    }
  ]
};

export default topic;
