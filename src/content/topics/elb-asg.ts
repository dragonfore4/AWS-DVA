import type { Topic } from "../types";

const topic: Topic = {
  "slug": "elb-asg",
  "no": "04",
  "title": "ELB & Auto Scaling Groups",
  "subtitle": "Load balancing & elastic scaling for EC2",
  "category": "compute",
  "icon": "Scale",
  "summary": "ELB 4 ชนิด (ALB/NLB/GLB/CLB), target groups, health checks, sticky sessions, SNI, cross-zone, deregistration delay และ ASG (launch template, scaling policies, cooldown, lifecycle hooks)",
  "readMin": 10,
  "sections": [
    {
      "id": "ha-scalability-concepts",
      "no": "01",
      "title": "แนวคิดพื้นฐาน: High Availability & Scalability",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ก่อนเข้าเรื่อง ELB และ ASG ต้องเข้าใจสองคำนี้ก่อน **Scalability** คือระบบรองรับ load ที่เพิ่มขึ้นได้ **High Availability (HA)** คือระบบยังทำงานต่อได้แม้บางส่วนล่ม (เช่น AZ ล่ม) สองคำนี้มักใช้คู่กัน แต่เป็นคนละแนวคิด"
        },
        {
          "type": "heading",
          "text": "Scalability มี 2 แบบ"
        },
        {
          "type": "subCard",
          "title": "Vertical Scalability (Scale Up/Down)",
          "desc": "เพิ่มขนาดของ instance เดียว (เช่น t2.micro -> m5.large = เปลี่ยนเป็นเครื่องที่แรงกว่า) เหมาะกับ non-distributed system (ระบบที่รันเป็นก้อนเดียว) เช่น database (RDS, ElastiCache) มีเพดานจำกัดด้วย hardware"
        },
        {
          "type": "subCard",
          "title": "Horizontal Scalability (Scale Out/In)",
          "desc": "เพิ่ม/ลดจำนวน instances ใช้ได้กับ distributed system (ระบบที่แบ่งงานให้หลายเครื่องช่วยกันได้) เช่น web app นี่คือสิ่งที่ Auto Scaling Group + ELB ทำให้เกิดขึ้น"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำให้แม่น: **Vertical = scale up/down (instance ใหญ่ขึ้น)**, **Horizontal = scale out/in (จำนวนเพิ่ม)**, **HA = ทนต่อการล่ม (มักรันข้ามหลาย AZ)**. ข้อสอบชอบสลับคำว่า scale up กับ scale out เพื่อหลอก",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "**High Availability** มักหมายถึงการรัน application อย่างน้อย 2 AZ (Availability Zone = data center แยกกันในแต่ละ Region) เป้าหมายคือรอดจาก data center / AZ failure ส่วน ELB และ ASG เป็นเครื่องมือหลักที่ทำให้ได้ทั้ง scalability และ HA พร้อมกัน"
        }
      ]
    },
    {
      "id": "elb-overview",
      "no": "02",
      "title": "Elastic Load Balancer (ELB) ภาพรวม",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Load Balancer** คือ server ที่รับ traffic แล้วกระจายไปยัง backend (เช่น EC2 หลายตัว) ประโยชน์ที่ได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "กระจาย load ไปหลาย instance",
            "เปิดทางเข้าเดียว (single DNS name) ให้ผู้ใช้",
            "ถ้า instance ตัวใดล่ม ผู้ใช้ไม่รู้สึก เพราะ LB ข้ามไปส่งตัวอื่น",
            "ตรวจ health ของ instance เป็นระยะ",
            "terminate SSL/TLS แทน instance (ถอดรหัส HTTPS ที่ LB)",
            "ทำ sticky session ด้วย cookie และ HA ข้ามหลาย AZ ได้"
          ]
        },
        {
          "type": "paragraph",
          "text": "**ELB** (Elastic Load Balancing) เป็น managed load balancer ของ AWS คือ AWS ดูแล availability, scaling, การ upgrade ให้ มี option ให้ตั้งน้อยแต่ใช้ง่าย และ integrate กับ EC2, ASG, ECS, ACM (certificates), CloudWatch, Route 53 และอื่น ๆ"
        },
        {
          "type": "heading",
          "text": "ELB 4 ชนิด"
        },
        {
          "type": "paragraph",
          "text": "ชนิดต่างกันที่ \"Layer\" (ชั้นของโปรโตคอล: Layer 7 = HTTP เห็นเนื้อหา request, Layer 4 = TCP/UDP เห็นแค่การเชื่อมต่อ) ซึ่งเป็นตัวกำหนดว่าเลือกชนิดไหน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Application Load Balancer (ALB)** — Layer 7 (HTTP/HTTPS/gRPC/WebSocket)",
            "**Network Load Balancer (NLB)** — Layer 4 (TCP/UDP/TLS), performance สูง",
            "**Gateway Load Balancer (GLB)** — Layer 3 (IP packets), สำหรับ network appliances",
            "**Classic Load Balancer (CLB)** — legacy (Layer 4 และ 7), AWS แนะนำให้เลิกใช้"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "Health Checks",
          "body": "ELB ส่ง request ทดสอบไปที่ port + protocol + path (เช่น ต้องได้ HTTP 200 จาก /health) เป็นระยะ เพื่อรู้ว่า instance ยังรับงานได้หรือไม่ ถ้าไม่ผ่านจะถูกเลิกส่ง traffic ให้ (เงื่อนไขอยู่ในรายการถัดไป)"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้า instance ตอบไม่ผ่านตามจำนวนครั้งที่กำหนด (unhealthy threshold) จะถูกมองว่า unhealthy และ LB หยุดส่ง traffic ให้",
            "จนกว่าจะผ่านตามจำนวนครั้งที่กำหนด (healthy threshold) แล้วกลับมา healthy"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: Security Group",
          "body": "ตั้ง security group (SG = firewall ระดับ instance ที่กำหนดว่าใครเข้าได้) 2 ชั้น คือ SG ของ ELB และ SG ของ EC2 โดย EC2 ต้องรับเฉพาะจาก ELB (รายละเอียดด้านล่าง)"
        },
        {
          "type": "bulletList",
          "items": [
            "SG ของ ELB เปิดรับจาก internet (0.0.0.0/0 ที่ port HTTP/HTTPS สำหรับ ALB)",
            "SG ของ EC2 **อนุญาตเฉพาะ traffic จาก SG ของ load balancer** ไม่ใช่จาก client IP โดยตรง เพราะ traffic ถึง EC2 มาจาก ELB"
          ]
        },
        {
          "type": "heading",
          "text": "ข้อควรรู้เพิ่มเติมของ ELB"
        },
        {
          "type": "paragraph",
          "text": "รายการนี้รวมคุณสมบัติที่ใช้กับ ELB ทุกชนิด และจุดต่างของ CLB ที่ออกสอบ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Classic Load Balancer (CLB)** = รุ่นเก่า (2009) และ deprecated ข้อสอบมักให้เลือก ALB/NLB แทน (CLB ไม่รองรับ path/host routing และใช้ได้ 1 cert ต่อ LB)",
            "ELB ทุกตัวได้ DNS name แบบ `*.region.elb.amazonaws.com`",
            "ELB เป็น **internal (private)** หรือ **internet-facing (public)** ได้ ทั้งสองแบบมี DNS name และ LB คุยกับ target ผ่าน **private IP**",
            "ALB ต้องเลือก subnets อย่างน้อย 2 AZ (ALB/NLB/GLB ใช้หลาย AZ ได้)",
            "ตั้ง **Access logs** (บันทึกทุก request ที่ผ่าน LB) ให้เก็บลง S3 ได้",
            "**CLB** รองรับ listener protocol **TCP, SSL, HTTP, HTTPS**",
            "**ALB** รองรับ HTTP/HTTPS (HTTP/2 บน HTTPS listener) และ WebSocket (`ws`/`wss`)",
            "**AWS WAF** ผูกกับ **ALB** ได้ เพื่อ allow/block request ตามกฎใน web ACL",
            "**AWS Global Accelerator** (บริการที่ให้ static IP และส่ง traffic เข้าสู่ AWS ทางเครือข่ายของ AWS) ใช้กระจาย traffic ไปยัง load balancer หลายตัวใน Region เดียวหรือหลาย Region"
          ]
        }
      ]
    },
    {
      "id": "alb-deep-dive",
      "no": "03",
      "title": "Application Load Balancer (ALB) เจาะลึก",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**ALB** ทำงานที่ **Layer 7** เหมาะกับ HTTP/HTTPS micro-services (แอปที่แยกเป็นบริการย่อยๆ) และ container-based applications จุดเด่นคือ routing ที่ฉลาดและรองรับ target หลายแบบ"
        },
        {
          "type": "heading",
          "text": "Listeners & Rules — routing ฉลาดได้แค่ไหน"
        },
        {
          "type": "paragraph",
          "text": "**Listener** = ส่วนที่คอยรับ connection ตาม protocol/port (เช่น HTTPS:443) ส่วน **rule** บอกว่า request แบบไหนให้ส่งไปไหน ALB เลือกปลายทางได้จากหลายเงื่อนไข:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Path-based routing** — route ตาม URL path เช่น /users -> target group A, /posts -> target group B",
            "**Host-based routing** — route ตาม hostname เช่น api.example.com vs www.example.com",
            "**Query string / header-based routing** — route ตาม query parameter หรือ HTTP header",
            "**Routing actions** — forward, redirect (เช่น HTTP -> HTTPS), fixed-response"
          ]
        },
        {
          "type": "heading",
          "text": "Target Groups — ปลายทางของ ALB"
        },
        {
          "type": "paragraph",
          "text": "**Target group** = กลุ่มปลายทางที่ ALB ส่ง request ไปให้ (และใช้ตรวจ health) ปลายทางเป็นได้ 4 แบบ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Instance** — EC2 instances (รองรับใช้กับ ASG ได้)",
            "**IP address** — ต้องเป็น private IP (รองรับ on-premises ผ่าน Direct Connect/VPN, peered VPC)",
            "**Lambda function** — request ถูกแปลงเป็น JSON event ส่งเข้า Lambda",
            "**Application Load Balancer** — กรณี ALB เป็น target ของ NLB"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ALB ให้ **fixed hostname (DNS name)** ไม่ใช่ static IP ถ้าโจทย์ต้องการ IP คงที่ ให้นึกถึง NLB (รายละเอียดด้านล่าง)"
        },
        {
          "type": "heading",
          "text": "ALB กับ IP ของ client"
        },
        {
          "type": "paragraph",
          "text": "เพราะ ALB เป็นตัวกลางที่รับ connection แทน server จึงมีผลต่อ IP ที่ server เห็น:"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้าโจทย์ถามหา **static IP** ให้นึกถึง **NLB**",
            "ALB terminate connection ของ client เอง เซิร์ฟเวอร์หลัง ALB จึงเห็น IP ของ ALB ไม่ใช่ของ client",
            "ข้อมูล client ส่งมาใน header: IP = **X-Forwarded-For**, port = **X-Forwarded-Port**, protocol = **X-Forwarded-Proto**"
          ]
        },
        {
          "type": "paragraph",
          "text": "**Routing algorithm** default ของ ALB คือ **round robin** (ส่งวนไปทีละตัว) เปลี่ยนเป็น **least outstanding requests** ได้ (ส่งให้ตัวที่มีงานค้างน้อยที่สุด) เหมาะเมื่อแต่ละ request ใช้เวลาไม่เท่ากันมาก"
        },
        {
          "type": "heading",
          "text": "ขั้นตอนสร้าง ALB (Hands-on สรุป)"
        },
        {
          "type": "paragraph",
          "text": "ลำดับที่ทำจริงในคอนโซล เรียงจากสร้างปลายทางไปจนตั้งกฎ routing:"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้าง **target group** (instance) -> register EC2 instances ตั้ง **health check path/port/threshold**",
            "สร้าง **ALB** เลือก scheme (internet-facing), เลือก subnets หลาย AZ, ผูก **security group** (เปิด 80/443 จากภายนอก) และสร้าง **listener** (HTTP:80 / HTTPS:443) ชี้ไป target group",
            "แก้ SG ของ EC2 ให้รับ traffic **จาก SG ของ ALB** แทน public",
            "เพิ่ม **listener rules** (priority, conditions: path/host/header/query/source IP -> actions: forward (weighted target groups), redirect, fixed-response); rule `Default` ใช้เมื่อไม่ match",
            "ALB รองรับ **HTTP/2, WebSocket, gRPC** และ integrate กับ **Cognito/OIDC** เพื่อ authenticate ที่ listener"
          ]
        }
      ]
    },
    {
      "id": "alb-ecs-http-errors",
      "title": "ALB: Dynamic Port Mapping (ECS) & HTTP Errors",
      "blocks": [
        {
          "type": "heading",
          "text": "Dynamic port mapping (ECS)"
        },
        {
          "type": "paragraph",
          "text": "ECS (บริการรัน container) อาจรัน container หลายตัวบนเครื่องเดียว ซึ่งต้องใช้ port ไม่ซ้ำกัน ALB จึงรองรับ dynamic port mapping:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Dynamic port mapping**: ECS ตั้ง host port = **0** แล้ว port จริงถูกสุ่มจาก ephemeral range ของ instance จากนั้น register เข้า target group เป็นคู่ **instance ID + port**",
            "ผลของ dynamic port mapping: **หลาย task ของ service เดียวกันรันบน instance เดียวกันได้** (รองรับ **ALB และ NLB** ส่วน Classic Load Balancer ไม่รองรับ)"
          ]
        },
        {
          "type": "heading",
          "text": "HTTP errors ที่ ALB ส่งคืน"
        },
        {
          "type": "paragraph",
          "text": "รหัส error บอกว่าปัญหาอยู่ฝั่งไหน (Gateway ในที่นี้คือ ALB เอง) ข้อสอบชอบถามให้จับคู่รหัสกับสาเหตุ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**502 Bad Gateway**: target ตอบกลับมาในรูปแบบที่ ALB อ่านไม่ได้",
            "**503 Service Unavailable**: target group **ไม่มี target ที่ register** (หรือทุกตัวเป็น unused)",
            "**504 Gateway Timeout**: target ตอบไม่ทันเวลา",
            "**4xx** ที่ ALB ส่งคืนมักมาจากฝั่ง client ส่วน **5xx** มาจาก ALB หรือ target",
            "แยกดูต้นตอ 5xx ได้ใน CloudWatch metrics: `HTTPCode_ELB_5XX_Count` (ALB เอง) กับ `HTTPCode_Target_5XX_Count` (target)"
          ]
        }
      ],
      "no": "04"
    },
    {
      "id": "nlb-glb",
      "no": "05",
      "title": "Network LB (NLB) & Gateway LB (GLB)",
      "blocks": [
        {
          "type": "heading",
          "text": "Network Load Balancer (NLB)"
        },
        {
          "type": "paragraph",
          "text": "**NLB** ทำงานที่ **Layer 4** (TCP, UDP, TLS) ออกแบบมาเพื่อ **performance สูงสุด** รองรับได้ระดับล้าน requests/วินาที latency (ความหน่วง) ต่ำมาก (~100 ms vs ~400 ms ของ ALB)"
        },
        {
          "type": "paragraph",
          "text": "NLB ไม่เห็นเนื้อหา HTTP จึงทำ path routing ไม่ได้ แต่แลกมาด้วยความเร็วและ IP คงที่ จุดเด่นที่ต้องจำ:"
        },
        {
          "type": "bulletList",
          "items": [
            "มี **static IP per AZ** และรองรับการ assign **Elastic IP** (IP สาธารณะคงที่ที่เราจองไว้) (ข้อได้เปรียบเหนือ ALB)",
            "Target types: instance, IP, และ Application Load Balancer",
            "Health check รองรับทั้ง TCP, HTTP, HTTPS",
            "ใช้ **flow hash algorithm** (คำนวณจาก IP/port ของ connection เพื่อเลือก target) ในการกระจาย traffic"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "NLB และ GLB **ปิด cross-zone load balancing เป็น default** และเมื่อเปิดจะ **มีค่า inter-AZ data transfer**. ตรงข้ามกับ ALB ที่ **เปิด default และฟรี**. ถ้าโจทย์บอก traffic ไม่สมดุลข้าม AZ บน NLB คำตอบคือเปิด cross-zone",
          "title": "กับดักข้อสอบ: NLB cross-zone ปิด default"
        },
        {
          "type": "heading",
          "text": "Gateway Load Balancer (GLB)"
        },
        {
          "type": "paragraph",
          "text": "**GLB** ใช้สำหรับ deploy, scale, manage **third-party network virtual appliances** เช่น firewalls, IDS/IPS (ระบบตรวจจับ/ป้องกันการบุกรุก), deep packet inspection (ตรวจเนื้อใน packet) โดยส่ง traffic ทั้งหมดผ่านเครื่องเหล่านี้ก่อนถึงปลายทาง"
        },
        {
          "type": "bulletList",
          "items": [
            "ทำงานที่ **Layer 3 (Network layer, IP packets)**",
            "ใช้ **GENEVE protocol บน port 6081** (GENEVE = โปรโตคอลที่ห่อ packet ส่งไปให้ appliance)",
            "ทำหน้าที่ทั้ง transparent network gateway และ load balancer",
            "ส่ง traffic ผ่าน appliance ก่อนถึงปลายทาง"
          ]
        },
        {
          "type": "heading",
          "text": "ข้อควรรู้เพิ่มเติมของ NLB และ GLB"
        },
        {
          "type": "paragraph",
          "text": "รายการนี้เก็บรายละเอียดที่ข้อสอบชอบถามเรื่องการเก็บ IP ของ client, security group และการเชื่อมต่อ:"
        },
        {
          "type": "bulletList",
          "items": [
            "NLB รองรับ **TLS termination**",
            "NLB **คง client source IP ไว้** จึงไม่ต้องใช้ X-Forwarded-For (เพราะทำงาน L4)",
            "NLB รองรับ **long-lived TCP connections** และ **PrivateLink** (VPC endpoint service = เปิดบริการของเราให้ VPC อื่นเรียกแบบ private) ส่วน security group ของ NLB เป็น optional",
            "**NLB ต้อง allow traffic บน SG ของ target** — ถ้าไม่มี SG ที่ NLB, target เห็น source IP ของ client โดยตรง",
            "**GLB** = **GWLB endpoint** (GWLBE = จุดเชื่อมใน VPC ที่ส่ง traffic เข้า GLB) + transparent gateway: route table ส่ง traffic ไป GWLBE -> GLB -> appliance (target group เป็น instance/IP) -> กลับมา"
          ]
        }
      ]
    },
    {
      "id": "lb-comparison",
      "no": "06",
      "title": "เปรียบเทียบ Load Balancer ทั้ง 4 ชนิด",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ตารางสรุปที่ออกสอบบ่อยที่สุด อ่านให้ขึ้นใจ เพราะข้อสอบเกือบทุกชุดมีคำถามแนว \"เลือก LB ให้เหมาะกับ scenario\""
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "ALB",
            "NLB",
            "GLB",
            "CLB"
          ],
          "rows": [
            [
              "OSI Layer",
              "7 (HTTP/S)",
              "4 (TCP/UDP/TLS)",
              "3 (IP/GENEVE)",
              "4 & 7 (legacy)"
            ],
            [
              "Static IP",
              "ไม่ (DNS name)",
              "ใช่ (per AZ + EIP)",
              "ไม่",
              "ไม่ (DNS name)"
            ],
            [
              "Path/Host routing",
              "ได้",
              "ไม่ได้",
              "ไม่ได้",
              "ไม่ได้"
            ],
            [
              "Target: Lambda",
              "ได้",
              "ไม่ได้",
              "ไม่ได้",
              "ไม่ได้"
            ],
            [
              "Cross-zone default",
              "เปิด (ฟรี)",
              "ปิด (มีค่า)",
              "ปิด (มีค่า)",
              "เปิด (ฟรี)"
            ],
            [
              "Use case",
              "web/microservice",
              "high perf, TCP/UDP",
              "firewall/IDS appliance",
              "อย่าใช้ของใหม่"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ใช้ keyword ในโจทย์จับคู่กับ LB ให้เร็ว (รายการด้านล่าง): HTTP/path/Lambda = ALB, static IP/TCP/UDP = NLB, firewall appliance = GLB"
        },
        {
          "type": "paragraph",
          "text": "Keyword mapping ฉบับละเอียด:"
        },
        {
          "type": "bulletList",
          "items": [
            "เห็น **HTTP/path/host/microservice/Lambda** -> **ALB**",
            "เห็น **static IP / TCP / UDP / extreme performance / millions of requests** -> **NLB**",
            "เห็น **third-party firewall/IDS/IPS appliance / GENEVE** -> **GLB**",
            "เห็น **Classic Load Balancer** ในตัวเลือก มักเป็น distractor"
          ]
        }
      ]
    },
    {
      "id": "sticky-sessions",
      "title": "Sticky Sessions (Session Affinity)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Sticky sessions** ทำให้ client เดิมถูกส่งไป instance เดิมเสมอ ใช้ได้กับ CLB และ ALB ผ่าน **cookie** (ไฟล์เล็กที่ LB ฝากไว้ในเบราว์เซอร์เพื่อจำว่าเคยส่งไป instance ไหน). มีกับดักว่าอาจทำให้ load ไม่สมดุล เพราะผู้ใช้บางคนติดอยู่กับ instance เดิม"
        },
        {
          "type": "paragraph",
          "text": "cookie ที่ใช้ทำ stickiness มี 2 แบบ ต่างกันที่ใครเป็นคนสร้าง cookie:"
        },
        {
          "type": "subCard",
          "title": "Application-based cookie",
          "desc": "Custom cookie สร้างโดย target (กำหนดชื่อเองได้ ห้ามชื่อ AWSALB, AWSALBAPP, AWSALBTG) หรือ application cookie ของ ALB เอง"
        },
        {
          "type": "subCard",
          "title": "Duration-based cookie",
          "desc": "Cookie สร้างโดย ELB อัตโนมัติ ชื่อ AWSALB (ALB) หรือ AWSELB (CLB) หมดอายุตาม duration ที่ตั้ง"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "NLB ทำ stickiness ด้วย **source IP** ที่ Layer 4 (ไม่ใช้ cookie) เพราะมันไม่เห็น HTTP cookie",
          "title": "NLB stickiness ต่างออกไป"
        },
        {
          "type": "heading",
          "text": "การตั้งค่าและข้อควรระวัง"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้งที่ **target group** attribute (ALB/NLB) — ต้องเปิด stickiness แล้วเลือก cookie type",
            "cookie **มีวันหมดอายุ (duration 1 วินาที - 7 วัน)** เมื่อหมดแล้ว client อาจถูกส่งไป instance อื่น",
            "ใช้เมื่อไม่อยากให้ user ต้อง login ใหม่/เสีย session data — แต่ทางที่ดีกว่าคือเก็บ session ใน **ElastiCache/DynamoDB**"
          ]
        }
      ],
      "no": "07"
    },
    {
      "id": "cross-zone-lb",
      "title": "Cross-Zone Load Balancing",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Cross-zone load balancing** คือการให้ LB node (ตัว LB ที่รันอยู่ใน AZ นั้นๆ) ในแต่ละ AZ กระจาย traffic ไปยัง **ทุก target ในทุก AZ** เท่าๆ กัน"
        },
        {
          "type": "paragraph",
          "text": "ผลต่างระหว่างเปิดกับปิดเห็นชัดเมื่อแต่ละ AZ มีจำนวน instance ไม่เท่ากัน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ถ้าเปิด:** traffic กระจายเท่ากันทุก target",
            "**ถ้าปิด:** LB node ส่งเฉพาะ target ใน AZ ของตัวเอง ผลคือ traffic ถูกแบ่งเท่ากันต่อ AZ ก่อน",
            "**ตัวอย่าง (ปิด):** AZ-A มี 2 instance, AZ-B มี 8 instance ได้ traffic AZ ละ 50% ดังนั้น instance ใน AZ-A จะรับตัวละ 25% แต่ใน AZ-B ตัวละ 6.25%"
          ]
        },
        {
          "type": "paragraph",
          "text": "ค่า default และค่าใช้จ่ายของแต่ละ LB ต่างกัน (inter-AZ data = ข้อมูลที่ส่งข้าม AZ ซึ่ง AWS คิดเงิน):"
        },
        {
          "type": "comparison",
          "headers": [
            "Load Balancer",
            "Default",
            "ค่าใช้จ่าย inter-AZ data"
          ],
          "rows": [
            [
              "**ALB**",
              "**เปิดเสมอ** (ปิดที่ระดับ LB ไม่ได้ ปรับได้ที่ target group)",
              "**ฟรี**"
            ],
            [
              "**NLB**",
              "**ปิด**",
              "**เสียค่า** inter-AZ data transfer เมื่อเปิด"
            ],
            [
              "**GLB**",
              "**ปิด**",
              "**เสียค่า** เมื่อเปิด"
            ],
            [
              "**CLB**",
              "ปิดเมื่อสร้างผ่าน CLI/API (**เปิด**เมื่อสร้างผ่าน Console)",
              "ฟรี"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ถ้าโจทย์บอก traffic กระจายไม่เท่ากันระหว่าง instance ใน 2 AZ ที่มีจำนวนไม่เท่ากัน -> **เปิด cross-zone load balancing** (ALB เปิดอยู่แล้ว ส่วน NLB/GLB ต้องเปิดเองและเสียค่า data)"
        }
      ],
      "no": "08"
    },
    {
      "id": "ssl-sni",
      "title": "SSL/TLS Certificates & SNI",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Client ติดต่อ LB ผ่าน HTTPS (HTTP ที่เข้ารหัสด้วย TLS/SSL) โดย **LB เป็นตัวถอดรหัส TLS** (**SSL termination**) แล้วคุยกับ EC2 ด้วย HTTP ภายใน private network ฝั่ง EC2 จึงไม่ต้องจัดการ certificate"
        },
        {
          "type": "heading",
          "text": "Certificate บน HTTPS listener"
        },
        {
          "type": "bulletList",
          "items": [
            "Certificate เป็นแบบ **X.509** (มาตรฐานใบรับรองดิจิทัล) ออกหรือนำเข้าที่ **AWS Certificate Manager (ACM)** หรืออัปโหลด certificate เองก็ได้",
            "แต่ละ HTTPS listener ต้องระบุ **default certificate** 1 ตัว",
            "เพิ่ม **certificate list** เพื่อรองรับหลายโดเมนได้",
            "กำหนด **security policy** (ชุดกติกาว่าใช้ TLS version/ciphers แบบไหน) เพื่อรองรับ client รุ่นเก่าได้"
          ]
        },
        {
          "type": "paragraph",
          "text": "**SNI (Server Name Indication)** แก้ปัญหา \"server เดียวมีหลาย certificate\" (เช่น LB ตัวเดียวรับทั้ง a.com และ b.com แต่ต้องเลือก cert ให้ตรงโดเมน)"
        },
        {
          "type": "bulletList",
          "items": [
            "client บอก hostname ที่ต้องการตั้งแต่เริ่ม TLS handshake แล้ว LB เลือก certificate ให้ตรงชื่อ",
            "**จำไว้สอบ:** SNI รองรับ ALB และ NLB (และ CloudFront) แต่ไม่รองรับ CLB"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "CLB รองรับได้แค่ **1 SSL certificate ต่อ load balancer** ถ้าต้องการหลายโดเมน/หลาย cert ต้องสร้างหลาย CLB หรือ (ดีกว่า) ใช้ ALB/NLB + SNI. โจทย์มักให้ scenario multi-domain แล้วถามว่าจะแก้อย่างไร",
          "title": "กับดักข้อสอบ: CLB กับหลาย certificate"
        }
      ],
      "no": "09"
    },
    {
      "id": "connection-draining",
      "no": "10",
      "title": "Connection Draining (Deregistration Delay)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Connection Draining** (ชื่อใน CLB) หรือ **Deregistration Delay** (ชื่อใน ALB/NLB target group) คือเวลาที่ ELB ให้ in-flight requests ทำงานจนเสร็จ ก่อนจะถอด instance ที่กำลัง **draining/deregistering** หรือ **unhealthy** ออกจริง (in-flight request = request ที่กำลังประมวลผลอยู่)"
        },
        {
          "type": "paragraph",
          "text": "ช่วงนี้ทำให้ผู้ใช้ไม่โดนตัดกลางคันตอน scale in หรือถอด instance:"
        },
        {
          "type": "bulletList",
          "items": [
            "ระหว่าง draining ELB จะ **หยุดส่ง request ใหม่** ไปยัง instance นั้น แต่ปล่อยให้ request เดิมเสร็จ",
            "ค่า default = **300 วินาที**, ตั้งได้ระหว่าง **0 ถึง 3600 วินาที**",
            "ตั้งเป็น **0** = ปิด feature นี้ (ตัด connection ทันที)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้า request แต่ละครั้งสั้น ตั้งค่าต่ำ (เช่น 30 วินาที) เพื่อ deregister เร็ว; ถ้า request ยาว (long-running) ตั้งสูงเพื่อไม่ตัดงานกลางคัน. ค่า default 300s เป็นตัวเลขที่ออกสอบ",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "asg-basics",
      "no": "11",
      "title": "Auto Scaling Group (ASG) พื้นฐาน",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Auto Scaling Group (ASG)** จัดการการ scale out/in EC2 instances อัตโนมัติ (scale out = เพิ่มจำนวน, scale in = ลดจำนวน) เป้าหมายมีดังนี้"
        },
        {
          "type": "bulletList",
          "items": [
            "รักษาจำนวน instance ตาม load",
            "ลงทะเบียน instance ใหม่กับ load balancer ให้อัตโนมัติ",
            "**replace instance ที่ unhealthy**",
            "ตัว ASG เองฟรี จ่ายแค่ค่า resource ที่ launch"
          ]
        },
        {
          "type": "heading",
          "text": "ค่าหลัก 3 ตัว"
        },
        {
          "type": "paragraph",
          "text": "ASG ทำงานภายในช่วงที่เรากำหนดด้วยค่า 3 ตัวนี้ (capacity = จำนวน instance):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Minimum capacity** — จำนวน instance ขั้นต่ำที่ต้องมีเสมอ",
            "**Desired capacity** — จำนวนที่ ASG พยายามรักษาในภาวะปกติ",
            "**Maximum capacity** — เพดานบนที่ scaling จะปรับ desired ขึ้นไปได้"
          ]
        },
        {
          "type": "heading",
          "text": "Launch Template (แทน Launch Configuration)"
        },
        {
          "type": "paragraph",
          "text": "ASG ต้องมี template บอกว่าจะ launch instance แบบไหน (AMI = image ต้นแบบของเครื่อง, instance type = ขนาดเครื่อง, EC2 user data = สคริปต์ที่รันตอนเครื่องเริ่ม, EBS = ดิสก์, security groups, key pair, IAM role). AWS แนะนำให้ใช้ **Launch Template** แทน **Launch Configuration** (legacy)"
        },
        {
          "type": "comparison",
          "headers": [
            "คุณสมบัติ",
            "Launch Template",
            "Launch Configuration"
          ],
          "rows": [
            [
              "สถานะ",
              "แนะนำ (ปัจจุบัน)",
              "legacy (ไม่แนะนำ)"
            ],
            [
              "Versioning",
              "มี (สร้างหลาย version)",
              "ไม่มี (immutable)"
            ],
            [
              "Multiple instance types",
              "ได้",
              "ไม่ได้"
            ],
            [
              "Mix On-Demand + Spot",
              "ได้ (mixed instances policy)",
              "ไม่ได้"
            ],
            [
              "T2/T3 unlimited",
              "รองรับ",
              "ไม่รองรับ"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์พูดถึง **mixed instances (On-Demand + Spot)**, **multiple instance types**, หรือ **versioning** ต้องเป็น **Launch Template** เท่านั้น. Launch Configuration ทำไม่ได้และกำลังถูก deprecate",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "heading",
          "text": "ASG ทำงานร่วมกับ load balancer"
        },
        {
          "type": "paragraph",
          "text": "ASG กับ ELB ถูกออกแบบให้ใช้คู่กัน รายการนี้บอกว่า ASG ช่วยอะไรบ้าง:"
        },
        {
          "type": "bulletList",
          "items": [
            "ASG **ลงทะเบียน instance เข้า target group/CLB ให้อัตโนมัติ** เมื่อผูก load balancer (attach target group ที่ ASG)",
            "เลือก **subnets หลาย AZ** ให้ ASG กระจาย instance สมดุล (AZ rebalancing = ปรับจำนวนให้เท่าๆ กันในแต่ละ AZ)",
            "ใช้ **ELB health check** type เพื่อ replace instance ที่ app ไม่ตอบ (ดูหัวข้อ Health Checks)",
            "ใช้ **Scale-in protection** ป้องกัน instance ถูก terminate ตอน scale in (ตั้งต่อ instance หรือเป็น default ของ group)"
          ]
        }
      ]
    },
    {
      "id": "asg-scaling-policies",
      "no": "12",
      "title": "Scaling Policies",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ASG ปรับ desired capacity ได้หลายวิธี เลือกให้ตรงกับ scenario"
        },
        {
          "type": "subCard",
          "title": "Target Tracking Scaling",
          "desc": "ตั้งง่ายสุด — ระบุ target ของ metric (ตัวเลขวัดผล) เช่น Average CPU = 50% แล้ว AWS สร้าง CloudWatch alarm (สัญญาณเตือนเมื่อ metric เกินเกณฑ์) และจัดการ scale in/out ให้เอง"
        },
        {
          "type": "subCard",
          "title": "Simple Scaling",
          "desc": "ผูกกับ CloudWatch alarm 1 ตัว -> ปรับ capacity 1 ครั้ง (เช่น CPU > 70% เพิ่ม 2 instances) ต้องรอ cooldown (ช่วงพักก่อน scale ซ้ำ ดูหัวข้อ Cooldown) ก่อนทำซ้ำ ตอบสนองช้ากว่า step"
        },
        {
          "type": "subCard",
          "title": "Step Scaling",
          "desc": "ปรับ capacity เป็นขั้น ๆ ตามขนาดของ alarm breach (ค่า metric เกินเกณฑ์มากแค่ไหน) (เช่น CPU 60-70% +1, CPU >70% +3) ละเอียดและตอบสนองดีกว่า simple"
        },
        {
          "type": "subCard",
          "title": "Scheduled Scaling",
          "desc": "ตั้ง min/max/desired ตามเวลาที่รู้ล่วงหน้า เช่น เพิ่ม capacity ทุกวันศุกร์ 17:00 (recurring schedule)"
        },
        {
          "type": "subCard",
          "title": "Predictive Scaling",
          "desc": "ใช้ Machine Learning วิเคราะห์ historical load เพื่อ forecast และ schedule scaling ล่วงหน้า เหมาะกับ load ที่มี pattern เป็นรอบ ๆ"
        },
        {
          "type": "paragraph",
          "text": "**Metrics ที่ใช้ scale บ่อย**: CPUUtilization, RequestCountPerTarget (จำนวน request ต่อ instance ของ ALB target), Average Network In/Out, หรือ custom CloudWatch metric"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ: เลือก policy ให้ถูก",
          "body": "ข้อสอบให้ scenario แล้วถามว่า policy ไหนเหมาะ ต้องแยกให้ออกว่าโจทย์ต้องการแบบไหน (ตามรายการด้านล่าง: รู้เวลา = Scheduled, มี pattern = Predictive, รักษาค่า metric = Target Tracking, ต้องการขั้นละเอียด = Step)"
        },
        {
          "type": "paragraph",
          "text": "จับคู่ keyword ในโจทย์กับ policy ดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**รู้เวลาแน่นอน** -> Scheduled",
            "**มี pattern ตามประวัติแต่ไม่เป๊ะเวลา** -> Predictive",
            "**อยากรักษา metric ที่ค่าหนึ่ง** -> Target Tracking",
            "**ต้องการ step ละเอียดตาม breach size** -> Step",
            "โจทย์ชอบให้ scenario แล้วถามว่า policy ไหนเหมาะ/ตั้งง่ายสุด"
          ]
        }
      ]
    },
    {
      "id": "asg-custom-metric-flow",
      "title": "Custom Metric Scaling (PutMetricData)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ถ้าต้องการ scale ตามตัวชี้วัดที่ AWS ไม่มีให้ (เช่น จำนวน user ที่ล็อกอิน, ความยาวของงานค้าง) ให้ทำตามลำดับนี้:"
        },
        {
          "type": "paragraph",
          "text": "`PutMetricData` คือ API ของ CloudWatch ที่แอปเรียกเพื่อส่งตัวเลขของเราเองเข้าไปเป็น metric ลำดับการทำงานเป็นดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "1) แอปพลิเคชันเรียก **`PutMetricData`** ส่ง **custom metric** เข้า CloudWatch",
            "2) สร้าง **CloudWatch Alarm** บน metric นั้น",
            "3) ให้ alarm เป็น **trigger ของ scaling policy** (step / simple scaling) ของ ASG"
          ]
        },
        {
          "type": "heading",
          "text": "ค่าใช้จ่ายและ IAM role"
        },
        {
          "type": "bulletList",
          "items": [
            "**ASG ไม่มีค่าใช้จ่าย** จ่ายเฉพาะ resource ที่สร้าง และ **IAM role** ใน launch template จะถูกใช้กับ instance ทุกตัวที่ ASG เปิด"
          ]
        }
      ],
      "no": "13"
    },
    {
      "id": "asg-cooldown-lifecycle-health",
      "no": "14",
      "title": "Cooldown, Lifecycle Hooks & Health Checks",
      "blocks": [
        {
          "type": "heading",
          "text": "Cooldown Period"
        },
        {
          "type": "paragraph",
          "text": "**Cooldown** (default **300 วินาที**) คือช่วงเวลาหลัง scale ครั้งหนึ่งเสร็จ ที่ ASG จะไม่ launch/terminate เพิ่ม เพื่อรอให้ metric นิ่งก่อน ป้องกัน scale ซ้ำซ้อน"
        },
        {
          "type": "paragraph",
          "text": "ยิ่ง instance ใหม่พร้อมใช้เร็ว ยิ่งตั้ง cooldown สั้นได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Tip**: ใช้ AMI ที่ติดตั้งของพร้อมแล้ว (golden AMI) ให้ instance boot เร็ว จะลด cooldown ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Lifecycle Hooks"
        },
        {
          "type": "paragraph",
          "text": "**Lifecycle hooks** ให้ instance หยุดที่สถานะ wait ก่อนเปลี่ยนสถานะ เพื่อทำงานเตรียม/ทำความสะอาด (InService = สถานะที่ instance พร้อมรับงาน) มี 2 จุดที่หยุดได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Pending:Wait** — ก่อน instance เข้า InService (ติดตั้ง config, ดึงข้อมูล, warm-up)",
            "**Terminating:Wait** — ก่อน instance ถูก terminate (drain logs, ดึงข้อมูลออก, debug)"
          ]
        },
        {
          "type": "heading",
          "text": "Health Checks ใน ASG"
        },
        {
          "type": "paragraph",
          "text": "ASG ต้องรู้ว่า instance ไหนเสียเพื่อ replace ให้ มี 3 วิธีตรวจ ซึ่งตรวจลึกไม่เท่ากัน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2 status checks** (default) — ตรวจระดับ instance/hypervisor (ซอฟต์แวร์ที่ AWS ใช้รันเครื่องเสมือน) เท่านั้น ไม่รู้ว่าแอปในเครื่องตอบหรือไม่",
            "**ELB health checks** — ถือ unhealthy เมื่อ target group health check fail (ตรวจถึง application layer)",
            "**Custom health check** — ส่งสถานะเข้ามาเองผ่าน API/CLI (SetInstanceHealth)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "**Health check grace period** (default **300 วินาที**) คือเวลาที่ ASG รอให้ instance ใหม่ boot และ start application ก่อนเริ่มนับ health เพื่อไม่ให้ ASG terminate instance ที่ยัง bootstrap (ติดตั้ง/เริ่มระบบ) ไม่เสร็จทิ้งโดยเข้าใจผิด",
          "title": "Health check grace period"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้า application ค้าง (ไม่ตอบ HTTP) แต่ instance ยังรันอยู่ — **EC2 status check ยังถือว่า healthy** จะไม่ replace ให้! ต้องเปิด **ELB health checks** ใน ASG เพื่อให้ตรวจถึง app และ replace instance ที่ app ตายได้",
          "title": "กับดักข้อสอบ: EC2 vs ELB health check"
        }
      ]
    },
    {
      "id": "asg-termination-policy",
      "title": "Termination Policy & Scale-in Protection",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เมื่อ scale in (ลดจำนวน instance) ASG ต้องเลือกว่าจะ terminate instance ตัวไหน **ลำดับแรกเสมอคือรักษาความสมดุลข้าม AZ** (เลือก AZ ที่มี instance มากที่สุด) แล้วจึงใช้ termination policy"
        },
        {
          "type": "paragraph",
          "text": "**Default termination policy** (ภายใน AZ ที่ถูกเลือก) เลือกตามลำดับนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "1) instance ที่ใช้ **configuration เก่าสุด** (launch configuration ก่อน, แล้ว launch template คนละตัว, แล้ว launch template เวอร์ชันเก่าสุด)",
            "2) ถ้ายังเหลือหลายตัว เลือกตัวที่ **ใกล้ billing hour ถัดไปที่สุด**",
            "3) ถ้ายังเท่ากัน สุ่ม",
            "ถ้าเป็น mixed instances group จะดู purchase option (Spot/On-Demand) และ allocation strategy ก่อนข้อ 1"
          ]
        },
        {
          "type": "heading",
          "text": "Policy สำเร็จรูปและ Scale-in protection"
        },
        {
          "type": "paragraph",
          "text": "นอกจาก default ยังเลือก policy อื่นได้ และป้องกัน instance สำคัญไม่ให้ถูกลบได้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Predefined policies**: `Default`, `AllocationStrategy`, `OldestLaunchTemplate`, `OldestLaunchConfiguration`, `ClosestToNextInstanceHour`, `NewestInstance`, `OldestInstance`",
            "**Scale-in protection** — instance ที่ protected จะไม่ถูกเลือก terminate ตอน scale in",
            "แต่ instance ที่ protected ยังถูกแทนที่ได้ถ้า unhealthy, ถูก terminate ด้วยมือ หรือโดน Spot interruption"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "เลือก termination policy ตามเป้าหมายว่าอยากถอด instance แบบไหนก่อน (รุ่นเก่า / เก่าสุด / ใหม่สุด — ตัวอย่างอยู่ในรายการด้านล่าง)"
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่างโจทย์และ policy ที่ควรเลือก:"
        },
        {
          "type": "bulletList",
          "items": [
            "อยากให้ instance รุ่นเก่า (AMI/launch template เก่า) ถูกถอดออกก่อน -> `OldestLaunchTemplate` / default policy",
            "อยากไล่ instance type เก่าออก -> `OldestInstance`",
            "หลัง scale-out ที่ทดลอง config ใหม่และไม่อยากเก็บ -> `NewestInstance`"
          ]
        }
      ],
      "no": "15"
    },
    {
      "id": "asg-instance-refresh",
      "title": "ASG Instance Refresh",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Instance Refresh** ใช้ **เปลี่ยน instance ทั้งหมดใน ASG** ให้ตรงกับ **Launch Template ใหม่** (เช่น AMI ใหม่) โดยทยอยแทนทีละส่วน ไม่ทำพร้อมกันทั้งหมด"
        },
        {
          "type": "paragraph",
          "text": "ระหว่าง refresh ต้องไม่ให้บริการล่ม จึงมี 2 ค่าที่ควบคุมจังหวะการแทน:"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้ง **minimum healthy percentage** เพื่อกำหนดว่าต้องเหลือ instance ที่ healthy อย่างน้อยกี่ % ระหว่างทำ",
            "ตั้ง **warm-up time** ให้ instance ใหม่พร้อมก่อนแทนตัวถัดไป"
          ]
        },
        {
          "type": "heading",
          "text": "Instance Refresh ใช้เมื่อไร"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้เมื่อ **แก้ Launch Template แล้ว** instance เดิมยังเป็นของเก่า (การแก้ template ไม่เปลี่ยน instance ที่รันอยู่)",
            "ต่างจาก scaling policy: ไม่ได้เปลี่ยนจำนวน แต่ **แทนที่ instance เดิม**"
          ]
        },
        {
          "type": "heading",
          "text": "ตัวเลือกขั้นสูงและคำสั่ง CLI"
        },
        {
          "type": "bulletList",
          "items": [
            "กำหนด **MinHealthyPercentage** (ค่า default ใน console 90%) และ **Instance warmup**; ตั้ง **MaxHealthyPercentage** เพื่อให้ launch ก่อน terminate ได้",
            "**Checkpoints** — หยุดรอที่ % ที่กำหนดเพื่อตรวจสอบก่อนไปต่อ; **Skip matching** — ข้าม instance ที่ใช้ launch template/AMI ตรงกับเป้าหมายอยู่แล้ว",
            "**Auto rollback** ด้วย CloudWatch alarms — ถ้า alarm ทำงานระหว่าง refresh ให้ย้อนกลับ config เดิม",
            "เริ่มด้วย CLI: `aws autoscaling start-instance-refresh --auto-scaling-group-name my-asg --preferences '{\"MinHealthyPercentage\":90,\"InstanceWarmup\":120}'`"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "ดูเพิ่ม",
          "body": "ASG ทำงานร่วมกับ **CloudWatch alarms/metrics** (CPU, `RequestCountPerTarget`, custom metrics) และ **SNS notifications** เมื่อ launch/terminate instance ได้"
        }
      ],
      "no": "16"
    },
    {
      "id": "asg-cli-config-examples",
      "no": "17",
      "title": "ตัวอย่าง CLI & Config",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ตัวอย่าง command ที่เกี่ยวข้อง (ระดับที่ออกสอบมักเป็นแนวคิดมากกว่า syntax เป๊ะ แต่ควรคุ้นรูปแบบ)"
        },
        {
          "type": "heading",
          "text": "สร้าง ASG ด้วย launch template"
        },
        {
          "type": "code",
          "text": "aws autoscaling create-auto-scaling-group \\\n  --auto-scaling-group-name my-asg \\\n  --launch-template LaunchTemplateName=my-template,Version='$Latest' \\\n  --min-size 2 \\\n  --max-size 10 \\\n  --desired-capacity 2 \\\n  --vpc-zone-identifier \"subnet-aaa,subnet-bbb\" \\\n  --target-group-arns arn:aws:elasticloadbalancing:...:targetgroup/my-tg/abc \\\n  --health-check-type ELB \\\n  --health-check-grace-period 300",
          "lang": "bash"
        },
        {
          "type": "heading",
          "text": "Target tracking policy (รักษา CPU 50%)"
        },
        {
          "type": "code",
          "text": "{\n  \"TargetValue\": 50.0,\n  \"PredefinedMetricSpecification\": {\n    \"PredefinedMetricType\": \"ASGAverageCPUUtilization\"\n  }\n}",
          "lang": "json"
        },
        {
          "type": "code",
          "text": "aws autoscaling put-scaling-policy \\\n  --auto-scaling-group-name my-asg \\\n  --policy-name cpu50-target-tracking \\\n  --policy-type TargetTrackingScaling \\\n  --target-tracking-configuration file://config.json",
          "lang": "bash"
        },
        {
          "type": "heading",
          "text": "เพิ่ม lifecycle hook (Terminating:Wait)"
        },
        {
          "type": "code",
          "text": "aws autoscaling put-lifecycle-hook \\\n  --lifecycle-hook-name drain-logs-hook \\\n  --auto-scaling-group-name my-asg \\\n  --lifecycle-transition autoscaling:EC2_INSTANCE_TERMINATING \\\n  --heartbeat-timeout 300",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ตัวเลข default ที่ออกสอบบ่อย: cooldown, health check grace period และ deregistration delay ล้วนเป็น 300 วินาที (รายการด้านล่าง)"
        },
        {
          "type": "paragraph",
          "text": "สรุปค่า default และข้อจำกัดที่ต้องจำ:"
        },
        {
          "type": "bulletList",
          "items": [
            "**cooldown = 300s**",
            "**health check grace period = 300s**",
            "**deregistration delay = 300s (range 0-3600)**",
            "**CLB = 1 cert**",
            "**SNI = ALB/NLB only**",
            "ASG จะ register/deregister instance กับ target group ให้อัตโนมัติเมื่อผูก ASG เข้ากับ load balancer"
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทรัน HTTP/HTTPS web application และต้องการ route traffic ไปยัง microservices ต่างกันตาม URL path (เช่น /users vs /orders) ควรใช้ Load Balancer ชนิดใด?",
      "options": [
        "Network Load Balancer (NLB)",
        "Application Load Balancer (ALB)",
        "Gateway Load Balancer (GLB)",
        "Classic Load Balancer (CLB)"
      ],
      "answerIndex": 1,
      "explanation": "ALB ทำงานที่ Layer 7 และรองรับ path-based / host-based routing rules จึง route ตาม URL path ได้ NLB เป็น Layer 4 (TCP/UDP) ไม่เห็น HTTP path; GLB ใช้สำหรับ third-party virtual appliances (firewall/IDS); CLB เป็น legacy ที่ AWS แนะนำให้เลิกใช้และไม่มี advanced routing"
    },
    {
      "q": "แอปต้องการ static IP per Availability Zone และรองรับ throughput สูงระดับล้าน requests/sec ที่ latency ต่ำมาก (TCP) ควรใช้อะไร?",
      "options": [
        "Application Load Balancer",
        "Classic Load Balancer",
        "Network Load Balancer",
        "Gateway Load Balancer"
      ],
      "answerIndex": 2,
      "explanation": "NLB ทำงานที่ Layer 4 ให้ performance สูงและ latency ต่ำมาก และมี static IP ต่อ AZ (รองรับ Elastic IP) ALB ไม่ให้ static IP (ได้แค่ static DNS name); CLB เป็น legacy; GLB ใช้กับ network appliances"
    },
    {
      "q": "ใน ALB การส่ง client IP จริงไปยัง backend instance ทำได้อย่างไร?",
      "options": [
        "ดูจาก source IP ของ TCP packet โดยตรง",
        "เปิด Proxy Protocol v2",
        "ใช้ header X-Forwarded-For",
        "อ่านจาก cookie AWSALB"
      ],
      "answerIndex": 2,
      "explanation": "เพราะ ALB เป็น Layer 7 และทำ connection termination เอง backend จะเห็น private IP ของ ALB ไม่ใช่ client จึงต้องอ่าน client IP จาก header X-Forwarded-For (และมี X-Forwarded-Proto, X-Forwarded-Port) ส่วน Proxy Protocol ใช้กับ NLB/CLB ที่ Layer 4"
    },
    {
      "q": "Sticky sessions (session affinity) ของ ALB ใช้กลไกอะไรในการผูก client กับ instance เดิม?",
      "options": [
        "Source IP hashing",
        "Connection ID",
        "Cookie",
        "Elastic IP mapping"
      ],
      "answerIndex": 2,
      "explanation": "ALB และ CLB ใช้ cookie-based stickiness โดย ALB มี application-based cookie (custom) และ duration-based cookie (AWSALB ที่สร้างโดย ELB) NLB ทำ stickiness ด้วย source IP ที่ Layer 4 ไม่ใช้ cookie ข้อนี้ถามเฉพาะ ALB"
    },
    {
      "q": "Cross-zone load balancing ของ ALB มีลักษณะอย่างไรเรื่องการกระจาย traffic และค่าใช้จ่าย?",
      "options": [
        "เปิดโดย default และมีค่า inter-AZ data charge",
        "ปิดโดย default ต้องเปิดเองและฟรี",
        "เปิดโดย default และไม่มีค่า inter-AZ data charge",
        "ไม่รองรับ cross-zone load balancing"
      ],
      "answerIndex": 2,
      "explanation": "ALB เปิด cross-zone load balancing เป็น default และไม่คิดค่า inter-AZ data transfer สำหรับ ALB ส่วน NLB และ GLB ปิด default และเปิดได้แต่จะมีค่า inter-AZ data transfer cross-zone ทำให้ traffic กระจายเท่ากันทุก instance ข้าม AZ"
    },
    {
      "q": "ต้องการ terminate SSL/TLS หลายโดเมน (multiple certificates) บน ALB ตัวเดียว โดย client เลือก cert ตาม hostname ต้องใช้อะไร?",
      "options": [
        "Multiple listeners แยกตาม port",
        "SNI (Server Name Indication)",
        "Sticky sessions",
        "Connection draining"
      ],
      "answerIndex": 1,
      "explanation": "SNI ให้ ALB/NLB host หลาย TLS certificate บน listener เดียว และเลือก cert ที่ถูกต้องตาม hostname ที่ client ส่งมาใน TLS handshake ใช้กับ ALB และ NLB (ไม่ใช่ CLB) จึงรองรับ multiple domains/certs บน load balancer เดียว"
    },
    {
      "q": "Deregistration delay (connection draining) มีหน้าที่อะไร?",
      "options": [
        "เพิ่ม timeout ของ health check",
        "รอให้ in-flight requests เสร็จก่อนถอด instance ออก",
        "หน่วงการเพิ่ม instance ใหม่เข้า ASG",
        "เปลี่ยน routing algorithm เป็น least outstanding requests"
      ],
      "answerIndex": 1,
      "explanation": "Deregistration delay (เดิมเรียก connection draining ใน CLB) ให้เวลา in-flight / active requests เสร็จสิ้นก่อนที่ instance ที่กำลัง deregister หรือ unhealthy จะถูกถอดออกจริง ค่า default 300 วินาที ตั้งได้ 0-3600 วินาที ตั้ง 0 = ปิด draining ทันที"
    },
    {
      "q": "ใน Auto Scaling Group ค่าใดเป็นจำนวน instance ที่ ASG พยายามรักษาไว้ในภาวะปกติ?",
      "options": [
        "Desired capacity",
        "Minimum capacity",
        "Maximum capacity",
        "Cooldown count"
      ],
      "answerIndex": 0,
      "explanation": "Desired capacity คือจำนวน instance ที่ ASG ตั้งเป้าจะรักษา ส่วน Minimum/Maximum เป็นขอบเขตล่าง-บนที่ scaling policy จะปรับ desired ได้ภายในนั้น ASG จะ launch/terminate ให้ actual = desired เสมอ"
    },
    {
      "q": "ต้องการให้ ASG รักษา average CPU utilization ของ group ไว้ที่ 50% โดยไม่ต้องกำหนด threshold ขึ้น/ลงเอง ควรใช้ scaling policy ใด?",
      "options": [
        "Simple scaling policy",
        "Target tracking scaling policy",
        "Step scaling policy",
        "Scheduled scaling"
      ],
      "answerIndex": 1,
      "explanation": "Target tracking ให้เราระบุ target value ของ metric (เช่น Average CPU = 50%) แล้ว AWS จัดการ scale in/out ให้อัตโนมัติ ตั้งง่ายที่สุด Simple/Step ต้องผูกกับ CloudWatch Alarm และกำหนด adjustment เอง; Scheduled ใช้กับเวลาที่รู้ล่วงหน้า"
    },
    {
      "q": "ทีมรู้ว่าทุกวันศุกร์ 18:00 มี traffic peak จึงอยากเพิ่ม capacity ล่วงหน้าตามเวลา ควรใช้อะไร?",
      "options": [
        "Predictive scaling",
        "Scheduled scaling action",
        "Target tracking on CPU",
        "Lifecycle hook"
      ],
      "answerIndex": 1,
      "explanation": "Scheduled scaling เหมาะกับ load ที่คาดการณ์ตามเวลาได้แน่นอน (recurring schedule) สามารถตั้ง min/max/desired ตามเวลาที่กำหนด ส่วน Predictive scaling ใช้ ML วิเคราะห์ historical metrics เพื่อ forecast แต่ข้อนี้รู้เวลาแน่นอนอยู่แล้วจึงใช้ scheduled ตรงไปตรงมา"
    },
    {
      "q": "ก่อนที่ instance ใหม่จะเข้าสถานะ InService ต้องการรันสคริปต์ติดตั้ง config และดึงข้อมูลก่อน หรือก่อน terminate ต้องการ drain logs ควรใช้อะไรใน ASG?",
      "options": [
        "Cooldown period",
        "Lifecycle hooks",
        "Health check grace period",
        "Deregistration delay"
      ],
      "answerIndex": 1,
      "explanation": "Lifecycle hooks ให้ instance หยุดที่สถานะ Pending:Wait (ก่อน InService) หรือ Terminating:Wait (ก่อน Terminated) เพื่อทำงานเตรียม/ทำความสะอาดให้เสร็จก่อนเปลี่ยนสถานะ Cooldown เป็นช่วงพักหลัง scaling; grace period คือเวลารอก่อนเริ่มเช็ค health"
    },
    {
      "q": "Health check grace period ใน ASG มีไว้เพื่ออะไร?",
      "options": [
        "ให้เวลา instance ใหม่ boot และ start app ก่อนเริ่มนับ health check",
        "รอ cooldown ระหว่าง scaling activity",
        "หน่วง deregistration ของ unhealthy instance",
        "กำหนด interval ระหว่าง health check"
      ],
      "answerIndex": 0,
      "explanation": "Health check grace period (default 300 วินาที) คือเวลาที่ ASG รอให้ instance ที่เพิ่ง launch ทำการ bootstrap / start application ก่อนจะเริ่มตรวจ health เพื่อไม่ให้ ASG เข้าใจผิดว่า unhealthy แล้ว terminate ทิ้งระหว่างที่ยัง boot ไม่เสร็จ"
    },
    {
      "q": "ASG ควรใช้ health check แบบใดเพื่อตรวจว่า application ตอบสนองได้จริง ไม่ใช่แค่ instance ยังรันอยู่?",
      "options": [
        "EC2 status checks เท่านั้น",
        "CloudWatch alarm health check",
        "ELB health checks",
        "Route 53 health check"
      ],
      "answerIndex": 2,
      "explanation": "การเปิด ELB health checks ใน ASG ทำให้ ASG ถือว่า instance unhealthy เมื่อ load balancer target group health check ล้มเหลว (ตรวจถึง application layer เช่น HTTP 200 ที่ /health) ส่วน EC2 status check ตรวจแค่ระดับ instance/hypervisor ไม่รู้ว่า app ตายหรือไม่"
    },
    {
      "q": "AWS แนะนำให้สร้าง EC2 instance config สำหรับ ASG ด้วยอะไร แทนของเดิมที่ deprecated?",
      "options": [
        "Launch templates",
        "Launch configurations",
        "AMI snapshots",
        "CloudFormation stacks เท่านั้น"
      ],
      "answerIndex": 0,
      "explanation": "Launch templates เป็นรุ่นใหม่ที่ AWS แนะนำ รองรับ versioning, multiple instance types, mix of On-Demand/Spot, T2/T3 unlimited และฟีเจอร์ใหม่ ๆ ส่วน Launch configurations เป็นของเก่าที่ immutable และ AWS ไม่พัฒนาต่อ (no longer recommended)"
    },
    {
      "q": "คุณต้องการ scale อย่างละเอียดตามขนาดของการเบี่ยงเบน metric เช่น CPU 60-70% เพิ่ม 1 instance แต่ CPU >70% เพิ่ม 3 instances ควรใช้ policy ใด?",
      "options": [
        "Step scaling policy",
        "Simple scaling policy",
        "Target tracking policy",
        "Predictive scaling"
      ],
      "answerIndex": 0,
      "explanation": "Step scaling ให้กำหนดหลาย step adjustment ตามขนาดของ alarm breach (เช่นช่วง metric ต่าง ๆ เพิ่ม instance ต่างกัน) Simple scaling ทำได้แค่ปรับเดียวต่อ alarm และต้องรอ cooldown ก่อนทำซ้ำ จึงตอบสนองช้ากว่าและไม่ละเอียดเท่า step"
    },
    {
      "q": "GLB (Gateway Load Balancer) ทำงานที่ Layer ใด และใช้ protocol อะไรในการส่ง traffic ไป appliance?",
      "options": [
        "Layer 7, HTTP",
        "Layer 4, TCP",
        "Layer 3, GENEVE protocol บน port 6081",
        "Layer 2, ARP"
      ],
      "answerIndex": 2,
      "explanation": "GLB ทำงานที่ Layer 3 (Network layer, IP packets) ใช้ GENEVE protocol บน port 6081 เพื่อส่ง traffic ไปยัง third-party virtual appliances เช่น firewall, IDS/IPS, deep packet inspection แล้วส่งกลับ มัน transparent ต่อ traffic flow"
    },
    {
      "q": "NLB ต้องการให้ target ทุกตัวรับ traffic เท่ากันข้าม AZ แต่ทีมพบว่า traffic ไม่สมดุล สาเหตุที่เป็นไปได้และวิธีแก้คือ?",
      "options": [
        "NLB ไม่รองรับ cross-zone จึงแก้ไม่ได้",
        "cross-zone load balancing ของ NLB ปิด default ต้องเปิดเอง",
        "ต้องเปลี่ยนเป็น CLB",
        "ต้องเพิ่ม sticky sessions"
      ],
      "answerIndex": 1,
      "explanation": "NLB (และ GLB) ปิด cross-zone load balancing เป็น default ดังนั้น traffic ที่เข้า node ของ AZ หนึ่งจะกระจายเฉพาะ target ใน AZ นั้น ถ้า target แต่ละ AZ ไม่เท่ากันจะไม่สมดุล แก้โดยเปิด cross-zone (จะมีค่า inter-AZ data transfer สำหรับ NLB) ต่างจาก ALB ที่เปิด default และฟรี"
    },
    {
      "q": "Default cooldown period ของ ASG (simple scaling) คือเท่าไร และมีหน้าที่อะไร?",
      "options": [
        "60 วินาที, รอ health check",
        "300 วินาที, ป้องกัน scaling เพิ่มเติมจน metric นิ่งหลัง scaling activity",
        "30 วินาที, รอ instance boot",
        "900 วินาที, รอ lifecycle hook"
      ],
      "answerIndex": 1,
      "explanation": "Default cooldown ของ ASG คือ 300 วินาที (5 นาที) เป็นช่วงเวลาหลังจากเกิด scaling activity ที่ ASG จะไม่เริ่ม scaling เพิ่ม เพื่อให้ metric ปรับตัวนิ่งก่อน (โดยเฉพาะกับ simple scaling) ป้องกันการ scale ซ้ำซ้อนเกินจำเป็น"
    },
    {
      "q": "ALB target group รองรับ target type แบบใดบ้าง?",
      "options": [
        "EC2 instances เท่านั้น",
        "เฉพาะ IP address",
        "เฉพาะ container ใน ECS",
        "Instance, IP address, Lambda function, และ Application Load Balancer"
      ],
      "answerIndex": 3,
      "explanation": "ALB target group รองรับ target types: instance (EC2), ip (private IP รวมถึง on-prem ผ่าน Direct Connect/VPN, peered VPC), lambda (invoke Lambda function), และ application load balancer (ALB เป็น target ของ NLB ก็มีกรณีพิเศษ) จึงยืดหยุ่นกว่าแค่ EC2"
    },
    {
      "q": "ใน scenario ASG ใช้ launch template และต้องการให้รองรับทั้ง On-Demand และ Spot Instances แบบผสมเพื่อลดต้นทุน ต้องทำอย่างไร?",
      "options": [
        "ใช้ mixed instances policy ใน ASG ร่วมกับ launch template",
        "ใช้ launch configuration ที่กำหนด Spot",
        "สร้าง ASG แยกกันสอง group",
        "ใช้ scheduled scaling"
      ],
      "answerIndex": 0,
      "explanation": "Mixed instances policy ใน ASG (ทำได้กับ launch template เท่านั้น ไม่ใช่ launch configuration) ให้ผสม On-Demand และ Spot และหลาย instance type ในกลุ่มเดียว กำหนดสัดส่วน base/percentage ได้ ช่วยประหยัดและเพิ่มความทนทาน นี่คือเหตุผลหนึ่งที่ AWS แนะนำ launch template"
    },
    {
      "q": "ALB routing algorithm แบบ default คืออะไร และมีทางเลือกอะไรอีก?",
      "options": [
        "Least outstanding requests เป็น default",
        "Source IP hash เป็น default",
        "Random เป็น default",
        "Round robin เป็น default, เลือก least outstanding requests ได้"
      ],
      "answerIndex": 3,
      "explanation": "ALB ใช้ round robin เป็น default routing algorithm และสามารถเปลี่ยนเป็น least outstanding requests ได้ (เหมาะเมื่อ request มี processing time ไม่เท่ากัน) ส่วน NLB ใช้ flow hash algorithm ที่ Layer 4"
    },
    {
      "q": "ทีมสร้าง AMI ใหม่และอัปเดต Launch Template ของ ASG แล้ว แต่ instance เดิมยังรัน AMI เก่า ควรทำอะไรเพื่อทยอยแทนที่ instance ทั้งหมดโดยไม่ downtime?",
      "options": [
        "เพิ่ม Desired capacity เป็นสองเท่าเท่านั้น",
        "เริ่ม Instance Refresh พร้อมกำหนด minimum healthy percentage",
        "เปลี่ยน Security Group",
        "ปิด ASG"
      ],
      "answerIndex": 1,
      "explanation": "การแก้ Launch Template ไม่กระทบ instance ที่รันอยู่ **Instance Refresh** จะทยอยแทนที่ด้วย template ใหม่ โดยคง healthy percentage ที่ตั้งไว้"
    },
    {
      "q": "ALB คืน HTTP 503 ตลอดเวลา สาเหตุที่เป็นไปได้มากที่สุดคือข้อใด?",
      "options": [
        "Security Group เปิดพอร์ต 22 ไม่ได้",
        "SSL certificate หมดอายุ",
        "target group ไม่มี target ที่ register (หรือไม่มี healthy target)",
        "client ส่ง header ผิดรูปแบบ"
      ],
      "answerIndex": 2,
      "explanation": "**503** จาก ALB มักแปลว่า target group **ไม่มี target ที่ใช้งานได้** ส่ง **502** คือ response จาก target ผิดรูปแบบ และ **504** คือ target timeout"
    },
    {
      "q": "ต้องการรันหลาย task ของ ECS service เดียวกันบน EC2 instance เดียว โดยแต่ละ task ใช้ container port 80 เหมือนกัน ควรใช้อะไร?",
      "options": [
        "Classic Load Balancer ที่ port คงที่",
        "NLB พร้อม Elastic IP เดียว",
        "Route 53 weighted routing",
        "ALB ร่วมกับ dynamic port mapping (host port = 0)"
      ],
      "answerIndex": 3,
      "explanation": "**ALB dynamic port mapping** สุ่ม host port ให้แต่ละ task แล้ว register เป็น instance ID + port จึงรันหลาย task บน instance เดียวกันได้"
    },
    {
      "q": "ASG ต้อง terminate instance ตอน scale in โดยใช้ default termination policy ลำดับการตัดสินใจเริ่มจากข้อใด?",
      "options": [
        "เลือก AZ ที่มี instance มากที่สุดเพื่อรักษาสมดุล แล้วเลือก instance ที่ใช้ config เก่าสุด",
        "terminate instance ที่ใหม่ที่สุดเสมอ",
        "สุ่มเลือกจากทุก AZ",
        "terminate instance ที่ CPU สูงสุด"
      ],
      "answerIndex": 0,
      "explanation": "ASG รักษาสมดุลระหว่าง AZ ก่อน แล้วใช้ default policy: config เก่าก่อน -> ใกล้ billing hour -> สุ่ม"
    },
    {
      "q": "ต้องการไม่ให้ instance บางตัวใน ASG ถูก terminate ตอน scale in ควรทำอย่างไร?",
      "options": [
        "เปิด scale-in protection บน instance นั้น",
        "เพิ่ม cooldown เป็น 3600 วินาที",
        "ลด max capacity",
        "เปลี่ยนเป็น Launch Configuration"
      ],
      "answerIndex": 0,
      "explanation": "Scale-in protection ป้องกันไม่ให้ instance ถูกเลือกตอน scale in"
    },
    {
      "q": "ข้อใดถูกต้องเกี่ยวกับ cross-zone load balancing?",
      "options": [
        "ALB เปิดอยู่เสมอและฟรี ส่วน NLB ปิดเป็น default และเสียค่า inter-AZ data เมื่อเปิด",
        "NLB เปิดเป็น default และฟรี",
        "ALB ต้องเปิดเองและเสียค่า data",
        "CLB เปิดเสมอทุกกรณี"
      ],
      "answerIndex": 0,
      "explanation": "ALB: เปิดเสมอ ฟรี. NLB/GLB: ปิดเป็น default เสียค่า data เมื่อเปิด. CLB: ขึ้นกับวิธีสร้าง (console เปิด, CLI/API ปิด)"
    },
    {
      "q": "HTTPS listener ของ ALB ที่ต้องรองรับหลายโดเมน (หลาย certificate) ทำได้อย่างไร?",
      "options": [
        "เพิ่ม certificates เข้า listener certificate list โดย ALB เลือกด้วย SNI",
        "สร้าง ALB หนึ่งตัวต่อหนึ่งโดเมนเท่านั้น",
        "ใช้ได้ certificate เดียวต่อ ALB",
        "ต้องใช้ Classic Load Balancer"
      ],
      "answerIndex": 0,
      "explanation": "ALB/NLB รองรับ SNI และ certificate list หลายใบ; CLB รองรับได้ 1 cert"
    }
  ],
  "midQuestions": [
    {
      "q": "บริษัทมีเว็บแอปบน EC2 ตัวเดียวที่ CPU เต็มช่วงโปรโมชัน ทีมต้องการให้ระบบรองรับ traffic ที่เพิ่มขึ้นหลายเท่า และ **ทนต่อการล่มของ AZ ทั้ง AZ** โดยแอปเป็น stateless ทั้งหมด ข้อใดตอบโจทย์ทั้งสองข้อ?",
      "options": [
        "เปลี่ยนเป็น instance type ที่ใหญ่ขึ้นและเปิด Multi-AZ ให้ instance ตัวเดียวนั้น",
        "เพิ่มขนาด instance เป็นสองเท่าแล้วทำ snapshot ไว้ใน AZ อื่นเพื่อ restore เมื่อ AZ ล่ม",
        "รัน instance ตัวใหญ่ตัวเดียวใน AZ เดียวแล้วตั้ง Elastic IP ให้ย้ายไปใช้ใน AZ สำรอง",
        "รัน instances หลายตัวข้ามอย่างน้อย 2 AZ ใน ASG หลัง load balancer (horizontal scaling)"
      ],
      "answerIndex": 3,
      "explanation": "**Horizontal scaling** (เพิ่มจำนวน instance) ผ่าน **ASG + ELB** ได้ทั้ง scalability และ **HA** เมื่อรันข้ามอย่างน้อย 2 AZ · instance ใหญ่ขึ้นคือ vertical scaling มีเพดานและ instance เดียวไม่ HA · EC2 ไม่มี Multi-AZ ให้ instance เดียว · snapshot restore ต้องใช้เวลาและมี downtime ไม่ใช่ HA"
    },
    {
      "q": "เว็บแอปของบริษัทรันบน EC2 หลายตัวหลัง ALB ทีม security พบว่า EC2 security group เปิด port 80 จาก 0.0.0.0/0 อยู่ ต้องการให้ instance รับ traffic **เฉพาะที่ผ่าน ALB** เท่านั้น และไม่ต้องแก้ rule เมื่อ ALB เปลี่ยน IP ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง inbound rule ของ EC2 SG โดยให้ source เป็น security group ของ ALB",
        "ตั้ง inbound rule ของ EC2 SG ให้ source เป็น CIDR ของ subnet ที่ ALB อยู่",
        "ตั้ง inbound rule ของ EC2 SG ให้ source เป็น public IP ที่ ALB ได้รับตอนสร้าง",
        "ปล่อย 0.0.0.0/0 ไว้ แล้วใช้ NACL บล็อก IP ที่ไม่ใช่ของ ALB ที่ระดับ subnet"
      ],
      "answerIndex": 0,
      "explanation": "ควรให้ EC2 SG **อนุญาต traffic จาก security group ของ load balancer** เพราะ traffic จริงมาจาก ELB (ส่วน SG ของ ALB เปิดรับจาก internet) และ rule ไม่ผูกกับ IP · CIDR ของ subnet กว้างเกินและครอบ resource อื่นด้วย · ALB ไม่มี public IP คงที่ (เป็น DNS name) · NACL ต้องระบุ IP ซึ่งเปลี่ยนได้"
    },
    {
      "q": "แอปมีบริการ `/users` และ `/posts` เป็น microservice แยกกัน แต่ละตัวรันบน target group ของตัวเอง และมี `api.example.com` กับ `www.example.com` ที่ต้องแยก backend ทีมต้องการ **load balancer ตัวเดียว** ที่ route ตาม path และ hostname ได้ ควรเลือกอะไร?",
      "options": [
        "Network Load Balancer ที่ใช้ listener แยก port ต่อบริการแต่ละตัว",
        "Application Load Balancer ที่ใช้ listener rules แบบ path-based และ host-based",
        "Classic Load Balancer ที่ผูก backend instances ของทุกบริการไว้ใน LB เดียว",
        "Gateway Load Balancer ที่ส่ง traffic ผ่าน appliance ก่อนกระจายไปยังบริการ"
      ],
      "answerIndex": 1,
      "explanation": "**ALB** ทำงานที่ Layer 7 รองรับ **path-based และ host-based routing** (รวมถึง header/query string) ด้วย listener rules · NLB เป็น Layer 4 ไม่เห็น path/host · CLB **ไม่รองรับ path/host routing** (และ legacy) · GLB เป็น Layer 3 สำหรับ network appliances ไม่ใช่การ route ตาม URL"
    },
    {
      "q": "ทีมต้องการให้ผู้ใช้ที่เข้า `http://app.example.com` ถูกส่งต่อไป HTTPS อัตโนมัติ โดยไม่ต้องมี instance ใดตอบ HTTP และ **ไม่แก้โค้ดของแอป** ควรตั้งค่าอย่างไรบน ALB?",
      "options": [
        "ตั้ง listener rule HTTP:80 ที่มี fixed-response 301 พร้อมข้อความให้เข้า HTTPS เอง",
        "ตั้ง listener HTTP:80 ให้ forward ไป target group เดิมแล้วให้แอปส่ง redirect เอง",
        "ตั้ง listener rule HTTP:80 ที่มี redirect action ไป HTTPS:443",
        "เปลี่ยนเป็น NLB ที่ terminate TLS แล้วส่ง HTTP ไปยัง instance ตรง ๆ"
      ],
      "answerIndex": 2,
      "explanation": "ALB มี **routing actions** ได้แก่ **forward, redirect (เช่น HTTP → HTTPS), fixed-response** — redirect action ทำให้ ALB ตอบ redirect เองโดยไม่ถึง instance · fixed-response ตอบข้อความคงที่ ไม่ใช่การ redirect ที่ถูกต้อง · forward ไป instance ต้องแก้แอปหรือให้ instance รับ HTTP · NLB ไม่ได้ทำ redirect ระดับ HTTP"
    },
    {
      "q": "บริษัทมี on-premises server ที่เชื่อมกับ VPC ผ่าน Direct Connect และต้องการให้ ALB กระจาย request บางส่วนไปยัง server เหล่านั้นด้วย รวมถึงมี Lambda function ที่ต้องรับ request บางเส้นทาง ต้องเลือก target type ของ target group อย่างไร?",
      "options": [
        "ใช้ instance target สำหรับ on-premises เพราะ ALB register server ผ่าน instance ID ได้",
        "ใช้ public IP ของ server ที่ on-premises เป็น IP target และ Lambda ผ่าน instance target",
        "ใช้ Application Load Balancer target type ซ้อนกับ ALB อีกตัวหน้า on-premises server",
        "ใช้ IP address (private IP) สำหรับ on-premises และ Lambda function target สำหรับ function"
      ],
      "answerIndex": 3,
      "explanation": "target group ของ ALB รองรับ **IP address (ต้องเป็น private IP** รวม on-premises ผ่าน Direct Connect/VPN) และ **Lambda function** (request แปลงเป็น JSON event) · instance target ใช้ได้กับ EC2 เท่านั้น · ต้องเป็น private IP ไม่ใช่ public · ALB เป็น target ได้เฉพาะของ NLB ไม่ใช่ของ ALB"
    },
    {
      "q": "แอป backend ที่อยู่หลัง ALB ต้องบันทึก IP ต้นทางของผู้ใช้เพื่อทำ geo-analytics แต่ log กลับเห็นแต่ private IP ของ ALB ทีมต้องการดึง IP จริงของ client **โดยไม่เปลี่ยนชนิด load balancer** ควรอ่านค่าจากที่ใด?",
      "options": [
        "HTTP header X-Forwarded-For ที่ ALB ส่งต่อมา",
        "HTTP header X-Forwarded-Port ซึ่ง ALB ใส่ IP ของ client ไว้ด้วย",
        "เปิด proxy protocol v2 บน ALB เพื่อให้ client IP ถูกส่งถึง target",
        "ค่า source IP ของ TCP connection ซึ่ง ALB ส่ง client IP ผ่านโดยไม่เปลี่ยน"
      ],
      "answerIndex": 0,
      "explanation": "ALB terminate connection จึงส่ง client IP ผ่าน **X-Forwarded-For**, port ผ่าน **X-Forwarded-Port**, protocol ผ่าน **X-Forwarded-Proto** · X-Forwarded-Port เก็บ port ไม่ใช่ IP · proxy protocol เป็นแนวทางของ NLB/CLB ไม่ใช่วิธีของ ALB · source IP ของ TCP จะเป็นของ ALB เนื่องจาก ALB เป็นผู้เปิด connection ใหม่ไป target"
    },
    {
      "q": "บริษัทต้องให้ partner whitelist **IP address คงที่** ของ endpoint บริการ TCP ที่เป็น game server ที่ต้องรองรับหลายล้าน requests ต่อวินาที และ latency ต่ำมาก ต้องการ load balancer ที่ตอบข้อกำหนดทั้งหมดนี้ ควรเลือกอะไร?",
      "options": [
        "Application Load Balancer พร้อม Elastic IP ผูกกับ load balancer โดยตรง",
        "Network Load Balancer พร้อม Elastic IP ต่อ AZ",
        "Application Load Balancer แล้วให้ partner whitelist DNS name ของ ALB",
        "Gateway Load Balancer ที่ expose endpoint ผ่าน GWLB endpoint ใน VPC"
      ],
      "answerIndex": 1,
      "explanation": "**NLB** (Layer 4 TCP/UDP) performance สูง รองรับระดับ **ล้าน requests/วินาที**, มี **static IP ต่อ AZ** และ assign **Elastic IP** ได้ · ALB ให้ DNS name เท่านั้น ผูก Elastic IP ไม่ได้ · IP ของ DNS name ของ ALB เปลี่ยนได้ whitelist ไม่ได้ · GLB ใช้กับ network appliances ไม่ใช่บริการ TCP ของแอป"
    },
    {
      "q": "ทีม security ต้อง deploy firewall และ IDS/IPS appliance จากผู้ผลิตภายนอกเพื่อตรวจ traffic ทุกอย่างก่อนถึงแอปใน VPC และต้องการ **scale appliance ได้** พร้อมทำหน้าที่เป็น transparent gateway ควรใช้ load balancer ชนิดใด?",
      "options": [
        "Network Load Balancer ที่ใช้ TLS listener ส่งต่อ traffic ไปยัง appliance",
        "Application Load Balancer ที่ route ตาม header ไปยัง target group ของ appliance",
        "Gateway Load Balancer ที่ใช้ GENEVE protocol บน port 6081",
        "Classic Load Balancer ที่ผูก appliance instances ผ่าน TCP listener"
      ],
      "answerIndex": 2,
      "explanation": "**GLB** ทำงาน Layer 3 ใช้สำหรับ deploy/scale **third-party network virtual appliances** (firewall, IDS/IPS, DPI) ด้วย **GENEVE port 6081** เป็นทั้ง transparent gateway และ load balancer · NLB/ALB ไม่ทำหน้าที่ transparent gateway ให้ traffic ผ่าน appliance · CLB เป็น legacy และไม่รองรับกรณีนี้"
    },
    {
      "q": "ทีมมี instance 6 ตัวใน AZ-a และ 2 ตัวใน AZ-b หลัง **NLB** พบว่า instance ใน AZ-b รับ load หนักกว่ามาก ต้องการให้ traffic กระจายเท่า ๆ กันทุก instance **โดยยอมรับค่าใช้จ่ายเพิ่มได้** ควรทำอย่างไร?",
      "options": [
        "ไม่ต้องทำอะไร เพราะ cross-zone เปิดเป็น default และฟรีบน NLB อยู่แล้ว",
        "เปลี่ยนเป็น ALB เพราะ NLB ไม่มีทางกระจาย traffic ข้าม AZ ได้เลย",
        "เปิด sticky sessions แบบ source IP เพื่อให้ NLB กระจาย traffic ให้สมดุลขึ้น",
        "เปิด cross-zone load balancing บน NLB ซึ่งจะมีค่า inter-AZ data transfer"
      ],
      "answerIndex": 3,
      "explanation": "**NLB ปิด cross-zone เป็น default** — traffic แบ่งเท่ากันต่อ AZ ก่อน AZ ที่มี instance น้อยจึงรับหนัก เปิดได้แต่ **เสียค่า inter-AZ data transfer** · ที่ว่าเปิดเป็น default และฟรีนั้นเป็นของ **ALB** · NLB เปิด cross-zone ได้ ไม่ต้องเปลี่ยนชนิด · stickiness ทำให้ request ของ client เดิมไปที่เดิม ยิ่งไม่สมดุล"
    },
    {
      "q": "ทีมมี ALB ที่ target ใน 2 AZ มีจำนวน instance ไม่เท่ากัน และกังวลว่าการ cross-zone จะทำให้ค่า inter-AZ data transfer สูงขึ้น ข้อใดเกี่ยวกับ cross-zone load balancing ของ ALB ถูกต้อง?",
      "options": [
        "เปิดเป็น default และไม่คิดค่า inter-AZ data transfer สำหรับ ALB",
        "ปิดเป็น default และต้องเปิดเองโดยเสียค่า inter-AZ data transfer เหมือน NLB",
        "เปิดเป็น default แต่คิดค่า inter-AZ data transfer ตามปริมาณข้อมูลที่ข้าม AZ",
        "ปิดเป็น default ถ้าสร้างผ่าน CLI และเปิดเมื่อสร้างผ่าน Console เหมือน CLB"
      ],
      "answerIndex": 0,
      "explanation": "**ALB เปิด cross-zone เสมอ (ปิดที่ระดับ LB ไม่ได้ ปรับได้ที่ target group) และฟรี** · NLB/GLB ปิดเป็น default และเสียค่าเมื่อเปิด · ALB ไม่คิดค่า inter-AZ จาก cross-zone · พฤติกรรมที่ขึ้นกับว่าสร้างผ่าน CLI/Console เป็นของ **CLB** ไม่ใช่ ALB"
    },
    {
      "q": "บริษัทโฮสต์เว็บของลูกค้า 20 โดเมน แต่ละโดเมนมี SSL certificate ของตัวเองและต้องการรวมไว้หลัง load balancer **ตัวเดียว** เพื่อลด operational overhead ปัจจุบันใช้ Classic Load Balancer อยู่ ควรทำอย่างไร?",
      "options": [
        "คงใช้ CLB แล้วอัปโหลด certificate ของทั้ง 20 โดเมนไว้ใน listener HTTPS เดียว",
        "ย้ายไปใช้ ALB และเพิ่ม certificate ของทุกโดเมนใน certificate list ให้ใช้ SNI",
        "สร้าง CLB 20 ตัว ตัวละหนึ่งโดเมนเพื่อให้แต่ละตัวมี certificate ของตัวเอง",
        "ใช้ Gateway Load Balancer เพื่อ terminate TLS และเลือก certificate ตาม hostname"
      ],
      "answerIndex": 1,
      "explanation": "**SNI** ให้ client ระบุ hostname ใน TLS handshake ทำให้โหลดหลาย certificate บน LB เดียว — รองรับ **ALB และ NLB (และ CloudFront)** ไม่รองรับ CLB · CLB รองรับ **1 certificate ต่อ LB** · สร้าง CLB 20 ตัวใช้ได้แต่เพิ่มงานดูแลและค่าใช้จ่าย · GLB ไม่ได้ terminate TLS ของแอป"
    },
    {
      "q": "ผู้ใช้ shopping cart ของเว็บหลัง ALB ถูกสลับไปคนละ instance ทุกครั้งจนต้อง login ใหม่ ทีมต้องการให้ client เดิมไป instance เดิมในช่วง 1 ชั่วโมง **โดยไม่แก้โค้ดแอป** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด cross-zone load balancing เพื่อให้ client เดิมถูกส่งไป instance เดิมเสมอ",
        "เปลี่ยน routing algorithm เป็น least outstanding requests เพื่อให้ session คงที่",
        "เปิด stickiness ที่ target group ด้วย duration-based cookie อายุ 1 ชั่วโมง",
        "ตั้ง deregistration delay เป็น 3600 วินาทีเพื่อให้ session ไม่ย้าย instance"
      ],
      "answerIndex": 2,
      "explanation": "**Sticky sessions** ตั้งที่ **target group** ด้วย cookie แบบ **duration-based** (ELB สร้าง cookie ชื่อ AWSALB เอง) จึงไม่ต้องแก้โค้ด และ duration ตั้งได้ 1 วินาที–7 วัน · cross-zone กระจาย traffic ข้าม AZ ไม่เกี่ยวกับ session · least outstanding requests ส่ง request ไปยัง target ที่ว่างที่สุด · deregistration delay เกี่ยวกับการถอด instance ไม่ใช่ affinity"
    },
    {
      "q": "แอปมี session เก็บบน instance และใช้ sticky sessions ผ่าน ALB แต่พบว่า load ไม่สมดุลและเมื่อ instance ล่ม ผู้ใช้เสีย session ทีมต้องการ **ลบปัญหานี้ที่ต้นเหตุ** ตามแนวทางที่ดีกว่าการใช้ stickiness ควรทำอย่างไร?",
      "options": [
        "เก็บ session ไว้ใน EBS volume ของแต่ละ instance แล้วทำ snapshot ทุกนาที",
        "ใช้ NLB source IP affinity แทน cookie เพื่อให้ session ของ client คงอยู่กับ instance เดิม",
        "เพิ่ม duration ของ cookie เป็น 7 วันเพื่อให้ client เกาะ instance เดิมนานขึ้น",
        "เก็บ session ไว้ใน ElastiCache หรือ DynamoDB ที่ทุก instance เข้าถึงร่วมกัน"
      ],
      "answerIndex": 3,
      "explanation": "ทางที่ดีกว่า stickiness คือ **เก็บ session ใน ElastiCache/DynamoDB** ทำให้ instance เป็น stateless และ load สมดุล · EBS ผูกกับ instance เดียวจึงแชร์ไม่ได้ · NLB source IP affinity ยังผูก client กับ instance เดียวเหมือนเดิม จึงเสีย session เมื่อ instance ล่ม · cookie ยาวขึ้นทำให้ไม่สมดุลหนักขึ้นและยังเสีย session เมื่อ instance ล่ม"
    },
    {
      "q": "ผู้ใช้เว็บของบริษัทเห็น **503 Service Unavailable** จาก ALB ทันทีหลัง deploy เวอร์ชันใหม่ ทีมตรวจแล้วพบว่า instance ทั้งหมดถูกถอดออกจาก target group ระหว่าง deploy ควรตีความและแก้อย่างไร?",
      "options": [
        "target group ไม่มี target ที่ register ให้ register instances กลับเข้า target group",
        "target ตอบกลับผิดรูปแบบ ให้แก้ response header ของแอปให้ถูกต้อง",
        "target ตอบไม่ทันเวลา ให้เพิ่ม idle timeout ของ ALB",
        "ปัญหามาจากฝั่ง client ให้ตรวจ request ที่ browser ส่งมา"
      ],
      "answerIndex": 0,
      "explanation": "**503** = target group **ไม่มี target ที่ register** (หรือทุกตัวเป็น unused) · **502** = target ตอบไม่ถูกรูปแบบ · **504** = target ตอบไม่ทันเวลา · 4xx เท่านั้นที่มักมาจาก client ส่วน 5xx มาจาก ALB หรือ target — ดูแยกด้วย `HTTPCode_ELB_5XX_Count` กับ `HTTPCode_Target_5XX_Count`"
    },
    {
      "q": "ทีมรัน container หลาย task ของ service เดียวกันบน **EC2 instance ตัวเดียว** ผ่าน ECS และต้องการให้ทุก task ได้ traffic ผ่าน load balancer โดยไม่ชนกันที่ port ควรใช้ load balancer และกลไกใด?",
      "options": [
        "Gateway Load Balancer ร่วมกับ dynamic port mapping โดยตั้ง host port เป็น 0",
        "ALB ร่วมกับ dynamic port mapping โดยตั้ง host port เป็น 0",
        "ALB โดยกำหนด static host port เดียวกันให้ทุก task แล้วใช้ listener rule แยก",
        "CLB ที่ register instance ด้วย port เดียว แล้วให้ ECS สลับ task ที่ port นั้น"
      ],
      "answerIndex": 1,
      "explanation": "**Dynamic port mapping** ตั้ง host port = **0** ให้ ECS สุ่ม ephemeral port แล้ว register เป็นคู่ **instance ID + port** ทำให้หลาย task บน instance เดียวกันได้ ใช้กับ **ALB** (และ NLB ก็รองรับเช่นกัน) · Gateway Load Balancer ใช้กับ virtual appliance ไม่ใช่ใช้กระจาย traffic ไป ECS task · static port เดียวกันทำให้ task ชนกัน · CLB register ได้ port เดียวต่อ instance จึงไม่รองรับ dynamic port"
    },
    {
      "q": "แอปมีเว็บ request ที่ใช้เวลาประมวลผลต่างกันมาก (บางอันหลายวินาที บางอันเสี้ยววินาที) ทำให้ instance บางตัวคิวยาวทั้งที่ ALB กระจายแบบ round robin อยู่ ต้องการปรับให้ส่ง request ไป target ที่ว่างที่สุด **โดยไม่เปลี่ยนชนิด LB** ควรทำอย่างไร?",
      "options": [
        "เปิดใช้ flow hash algorithm ที่ target group เพื่อกระจายตาม hash ของ connection",
        "เปิด sticky sessions เพื่อให้ request ที่หนักไปอยู่ที่ instance เดียวกันเสมอ",
        "เปลี่ยน routing algorithm ของ target group เป็น least outstanding requests",
        "ปิด cross-zone load balancing เพื่อให้ ALB node กระจายเฉพาะ target ใน AZ ตัวเอง"
      ],
      "answerIndex": 2,
      "explanation": "ALB default เป็น **round robin** เปลี่ยนเป็น **least outstanding requests** ได้ เหมาะเมื่อ request ใช้เวลาต่างกันมาก · **flow hash** เป็นอัลกอริทึมของ **NLB** · stickiness ทำให้ไม่สมดุลหนักขึ้น · ALB ปิด cross-zone ไม่ได้ที่ระดับ LB และการปิดก็ไม่ช่วยเรื่องคิวยาว"
    },
    {
      "q": "ทีมกำลัง deploy เวอร์ชันใหม่โดย deregister instance ออกจาก target group แต่มี request ดาวน์โหลดไฟล์ยาวถึง 20 นาทีที่ยังทำงานอยู่ และถูกตัดทิ้งหลังประมาณ 5 นาที ต้องการให้ request เหล่านั้นเสร็จก่อนถอด instance **โดยไม่รับ request ใหม่** ควรปรับอะไร?",
      "options": [
        "ตั้ง deregistration delay เป็น 0 เพื่อให้ ALB รอ request เดิมจนเสร็จอัตโนมัติ",
        "เพิ่ม health check grace period ของ ASG เป็น 1800 วินาที",
        "เพิ่ม cooldown ของ ASG เป็น 1800 วินาทีเพื่อไม่ให้ instance ถูก terminate",
        "เพิ่ม deregistration delay ของ target group ให้ยาวกว่า 20 นาที (สูงสุด 3600 วินาที)"
      ],
      "answerIndex": 3,
      "explanation": "**Deregistration delay** (Connection Draining ใน CLB) คือเวลาให้ in-flight request เสร็จ **default 300 วินาที** ตั้งได้ **0–3600** ระหว่างนั้น ELB หยุดส่ง request ใหม่ · ค่า **0** = ปิด feature ตัด connection ทันที · grace period ใช้กับ instance ใหม่ที่เพิ่ง boot · cooldown ควบคุมการ scale ซ้ำ ไม่เกี่ยวกับการรอ request เดิม"
    },
    {
      "q": "ทีมต้องการ ASG ที่ใช้ **ทั้ง On-Demand และ Spot** ผสมกันโดยใช้ instance type หลายแบบเพื่อลดค่าใช้จ่ายและเพิ่มโอกาสได้ capacity ปัจจุบันใช้ Launch Configuration อยู่ ควรทำอย่างไร?",
      "options": [
        "เปลี่ยนไปใช้ Launch Template พร้อม mixed instances policy",
        "คงใช้ Launch Configuration และเพิ่ม Spot instance type ลงในรายการ instance types",
        "ใช้ Launch Configuration หลายตัวใน ASG เดียวโดยแยก On-Demand กับ Spot",
        "ใช้ Launch Configuration แล้วเปิด versioning เพื่อสลับ Spot กับ On-Demand ได้"
      ],
      "answerIndex": 0,
      "explanation": "**Launch Template** รองรับ **mixed instances policy (On-Demand + Spot)**, หลาย instance types และ **versioning** · Launch Configuration เป็น legacy **ทำสิ่งเหล่านี้ไม่ได้** · ASG ใช้ template/configuration ได้ตัวเดียว · Launch Configuration เป็น immutable ไม่มี versioning"
    },
    {
      "q": "ทีมมีเว็บที่ใช้ CPU เฉลี่ยต่างกันตลอดวัน และต้องการ policy ที่ **ตั้งง่ายที่สุด** รักษา average CPU ไว้ที่ 50% โดยไม่ต้องสร้าง CloudWatch alarm หรือกำหนด step เอง ควรเลือก scaling policy ใด?",
      "options": [
        "Step scaling policy ที่มี alarm CPU และกำหนดจำนวน instance ที่เพิ่มต่อแต่ละช่วง",
        "Target tracking scaling policy ที่ตั้ง ASGAverageCPUUtilization เป็น 50",
        "Simple scaling policy ที่ผูก alarm ตัวเดียวและรอ cooldown ก่อนทำซ้ำ",
        "Scheduled scaling ที่ปรับ min/max/desired ตามเวลาเดิมทุกวัน"
      ],
      "answerIndex": 1,
      "explanation": "**Target tracking** ตั้งง่ายสุด — ระบุค่าเป้าหมายของ metric แล้ว AWS **สร้าง CloudWatch alarm และจัดการ scale in/out ให้เอง** · step scaling ต้องสร้าง alarm และกำหนด step เอง · simple scaling ก็ต้องมี alarm และตอบสนองช้ากว่า (ต้องรอ cooldown) · scheduled ใช้เมื่อรู้เวลาล่วงหน้า ไม่ปรับตาม CPU จริง"
    },
    {
      "q": "ร้านค้าออนไลน์รู้ว่า traffic จะพุ่งทุกวันศุกร์เวลา 17:00 และลดหลัง 22:00 เป็นประจำทุกสัปดาห์ ทีมต้องการเพิ่ม capacity ล่วงหน้า **ตามเวลาที่ระบุแน่นอน** ก่อน traffic มาถึง ควรใช้ scaling แบบใด?",
      "options": [
        "Predictive scaling ที่ใช้ ML forecast จาก historical load แล้ว schedule ให้เอง",
        "Target tracking ที่รักษา RequestCountPerTarget ให้คงที่เมื่อ traffic มา",
        "Scheduled scaling แบบ recurring schedule ปรับ min/max/desired ตามเวลา",
        "Step scaling ที่เพิ่ม instance เป็นขั้นตามขนาดที่ alarm ถูก breach"
      ],
      "answerIndex": 2,
      "explanation": "**รู้เวลาแน่นอน → Scheduled scaling** (recurring schedule ตั้ง min/max/desired) · Predictive ใช้เมื่อ load มี pattern ตามประวัติแต่ไม่เป๊ะเวลา · target tracking และ step scaling ตอบสนองหลัง metric เปลี่ยน ไม่ได้เพิ่มล่วงหน้าก่อน traffic มาถึง"
    },
    {
      "q": "ASG ของบริการ video processing มี load เป็นรอบที่เปลี่ยนไปเล็กน้อยทุกสัปดาห์ ไม่ตรงเวลาเป๊ะ ทีมต้องการให้ระบบ **เรียนรู้ pattern จากข้อมูลย้อนหลังและเพิ่ม capacity ล่วงหน้าให้เอง** ควรเลือกอะไร?",
      "options": [
        "Scheduled scaling แบบ recurring ที่กำหนดเวลาเริ่มและสิ้นสุดแน่นอนต่อสัปดาห์",
        "Simple scaling ที่ผูกกับ CloudWatch alarm CPU ตัวเดียวและเพิ่มทีละ 2 instance",
        "Target tracking ที่ตั้ง average network in เป็นเป้าหมายแล้วปล่อยให้ AWS ปรับ",
        "Predictive scaling ที่ใช้ Machine Learning forecast จาก historical load"
      ],
      "answerIndex": 3,
      "explanation": "**Predictive scaling** ใช้ ML วิเคราะห์ historical load เพื่อ forecast และ schedule ล่วงหน้า เหมาะกับ load ที่มี pattern เป็นรอบแต่ไม่เป๊ะเวลา · scheduled ต้องรู้เวลาแน่นอน · simple และ target tracking เป็น reactive (ตอบสนองหลัง metric เปลี่ยน) จึงไม่ได้เตรียมล่วงหน้า"
    },
    {
      "q": "ทีมต้องการ scale ASG ตาม **จำนวนงานค้างใน application queue ภายในระบบ** ซึ่งไม่ใช่ metric สำเร็จรูปของ AWS ต้องการทำโดยใช้เครื่องมือของ AWS ตามลำดับขั้นที่ถูกต้อง ควรทำอย่างไร?",
      "options": [
        "แอปเรียก PutMetricData ส่ง custom metric สร้าง CloudWatch alarm แล้วผูกเป็น trigger ของ scaling policy",
        "สร้าง scaling policy ก่อนแล้วให้ ASG อ่านค่าคิวจากแอปโดยตรงผ่าน lifecycle hook",
        "สร้าง CloudWatch alarm บน metric ที่ยังไม่มีข้อมูล แล้วให้ AWS สร้าง custom metric ให้เอง",
        "ใช้ scheduled scaling ปรับ desired capacity ตามค่าคิวที่อ่านจากแอปทุกชั่วโมง"
      ],
      "answerIndex": 0,
      "explanation": "ลำดับคือ **(1) แอปเรียก `PutMetricData` ส่ง custom metric เข้า CloudWatch → (2) สร้าง CloudWatch Alarm บน metric นั้น → (3) ให้ alarm เป็น trigger ของ scaling policy (step/simple)** · lifecycle hook ใช้หยุดรอตอน instance launch/terminate ไม่ใช่การอ่านค่า · alarm ไม่สร้าง metric ให้ · scheduled ไม่ตอบสนองต่อค่าคิวจริง"
    },
    {
      "q": "ผู้ใช้เว็บเจอ error เป็นระยะเพราะ ASG ที่ผูกกับ ALB ถือว่า instance ใหม่ unhealthy และ terminate ทิ้งก่อนที่แอปจะ start เสร็จ เนื่องจาก User Data ใช้เวลาติดตั้งนาน 7 นาที ต้องการแก้ให้ instance ใหม่มีเวลาพอ **โดยยังคงตรวจ health ระดับ application ไว้** ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน health check type กลับเป็น EC2 status checks เพื่อไม่ให้ตรวจ application",
        "เพิ่ม health check grace period ให้ยาวกว่าเวลา bootstrap เช่น 600 วินาที",
        "เพิ่ม cooldown เป็น 600 วินาทีเพื่อให้ ASG ไม่ launch instance ใหม่ขณะ bootstrap",
        "เพิ่ม deregistration delay เป็น 600 วินาทีเพื่อให้ ALB รอ instance ใหม่ที่ยังไม่พร้อม"
      ],
      "answerIndex": 1,
      "explanation": "**Health check grace period** (default 300 วินาที) คือเวลาที่ ASG รอให้ instance ใหม่ boot และ start app ก่อนเริ่มนับ health จึงไม่ถูก terminate ทิ้ง · EC2 status check ไม่ตรวจถึง application จึงเสีย health check ระดับ app · cooldown ควบคุมการ scale ซ้ำ ไม่ใช่การนับ health · deregistration delay เกี่ยวกับ instance ที่ถูกถอด ไม่ใช่ instance ใหม่"
    },
    {
      "q": "แอปบน instance ใน ASG ค้างและไม่ตอบ HTTP แต่ instance ยัง running ปกติ ASG ไม่ replace instance นั้นเลยแม้ ALB ตรวจว่า target unhealthy แล้ว ASG ใช้ค่า default อยู่ ทีมต้องการให้ **ASG replace instance ที่ app ตายอัตโนมัติ** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม health check grace period ของ ASG เป็น 3600 วินาที",
        "เปิด scale-in protection บน instance ทุกตัวเพื่อให้ ASG ดูแลอัตโนมัติ",
        "เปิด ELB health check type บน ASG ที่ผูก target group ไว้",
        "ตั้ง deregistration delay เป็น 0 บน target group เพื่อให้ ASG ถอด instance ทันที"
      ],
      "answerIndex": 2,
      "explanation": "ASG ใช้ **EC2 status checks** เป็น default ซึ่งตรวจแค่ระดับ instance — app ค้างแต่ instance รันอยู่ยังถือว่า healthy · ต้องเปิด **ELB health checks** เพื่อให้ replace instance ที่ app ตาย · grace period แค่เลื่อนการเริ่มนับ · scale-in protection กัน terminate ตอน scale in ไม่เกี่ยวกับ health · deregistration delay ไม่ทำให้ ASG replace instance"
    },
    {
      "q": "ก่อนที่ ASG จะ terminate instance ตอน scale in ทีมต้องการให้ instance ส่ง log ที่ค้างอยู่ไปเก็บใน S3 ให้เสร็จก่อน โดย instance ยังไม่ถูกลบจนกว่าจะส่งเสร็จ ควรใช้อะไร?",
      "options": [
        "Lifecycle hook แบบ Pending:Wait ที่หยุด instance ก่อนเข้า InService",
        "Scale-in protection ที่ป้องกัน instance ไม่ให้ถูกเลือก terminate เลย",
        "Deregistration delay ที่ให้ ALB รอ request ค้างก่อนถอดออกจาก target group",
        "Lifecycle hook แบบ Terminating:Wait ที่หยุด instance ไว้ก่อน terminate"
      ],
      "answerIndex": 3,
      "explanation": "**Terminating:Wait** หยุด instance ไว้ก่อนถูก terminate เพื่อ drain logs/ดึงข้อมูลออก/debug · **Pending:Wait** ทำงานตอน launch (ก่อน InService) ไม่ใช่ตอน terminate · scale-in protection ทำให้ instance ไม่ถูก terminate เลย ไม่ได้เปิดช่วงทำงานก่อนถูกลบ · deregistration delay จัดการ in-flight request ไม่ใช่งานส่ง log"
    },
    {
      "q": "ASG ที่รัน Launch Template v1 และผู้ดูแลเพิ่ง publish v2 ที่ใช้ AMI ใหม่ พบว่า instance เดิมทั้งหมดยังรัน AMI เก่า ทีมต้องการให้ instance ทั้งหมดถูกแทนที่เป็น AMI ใหม่แบบทยอย โดย **รักษาจำนวน instance ที่ healthy อย่างน้อย 90%** ควรทำอย่างไร?",
      "options": [
        "เริ่ม Instance Refresh พร้อมกำหนด MinHealthyPercentage เป็น 90",
        "ปรับ desired capacity ขึ้นแล้วลงเพื่อให้ ASG แทนที่ instance เก่าเอง",
        "ตั้ง scheduled scaling ลด desired เป็น 0 แล้วเพิ่มกลับให้ launch ด้วย template ใหม่",
        "เปิด scale-in protection บน instance เก่าเพื่อให้ ASG เปลี่ยนมาใช้ template ใหม่"
      ],
      "answerIndex": 0,
      "explanation": "การแก้ Launch Template **ไม่เปลี่ยน instance ที่รันอยู่** ต้องใช้ **Instance Refresh** ซึ่งทยอยแทนที่ instance ตาม template ใหม่ และกำหนด **MinHealthyPercentage** กับ warm-up ได้ · ปรับ desired ขึ้นลงไม่รับประกันว่าจะลบตัวเก่า · ลดเป็น 0 ทำให้เกิด downtime · scale-in protection กันไม่ให้ instance ถูก terminate ซึ่งตรงข้ามกับสิ่งที่ต้องการ"
    },
    {
      "q": "ทีมกำลังทำ Instance Refresh เพื่อเปลี่ยน AMI และต้องการให้ระบบ **ย้อนกลับเป็น config เดิมอัตโนมัติ** หาก error rate ของแอปสูงเกินเกณฑ์ระหว่างกำลังแทนที่ instance ควรตั้งค่าอะไร?",
      "options": [
        "ตั้ง checkpoints ที่ 100% เพื่อให้ ASG ย้อนกลับเองเมื่อพบ error",
        "ใช้ auto rollback โดยผูก CloudWatch alarms กับ Instance Refresh",
        "ตั้ง skip matching เพื่อให้ ASG ข้าม instance ที่ใช้ AMI ใหม่ที่ล้มเหลว",
        "ลด MinHealthyPercentage เป็น 0 เพื่อให้ ASG ถอย config กลับอัตโนมัติ"
      ],
      "answerIndex": 1,
      "explanation": "Instance Refresh มี **auto rollback ด้วย CloudWatch alarms** — ถ้า alarm ทำงานระหว่าง refresh จะย้อนกลับ config เดิม · **Checkpoints** แค่หยุดรอที่ % ที่กำหนดให้ตรวจสอบก่อนไปต่อ ไม่ย้อนกลับเอง · **Skip matching** ข้าม instance ที่ใช้ template/AMI ตรงเป้าหมายอยู่แล้ว · MinHealthyPercentage ต่ำทำให้เสี่ยงมากขึ้น ไม่เกี่ยวกับ rollback"
    },
    {
      "q": "ASG ข้าม 2 AZ ที่มี instance AZ-a 5 ตัว และ AZ-b 3 ตัว ต้องการ scale in ลง 1 ตัว ทีมงงว่า ASG จะเลือก terminate ตัวไหน ด้วย default termination policy ข้อใดถูกต้อง?",
      "options": [
        "เลือก instance ที่เก่าที่สุดในทั้ง 2 AZ ก่อนโดยไม่คำนึงถึงความสมดุลระหว่าง AZ",
        "เลือก instance ที่ใกล้ billing hour ถัดไปที่สุดจากทั้ง 8 ตัวก่อนจะดู AZ",
        "เลือก AZ ที่มี instance มากที่สุดก่อน (AZ-a) แล้วค่อยใช้ default policy เลือกตัวภายใน AZ นั้น",
        "เลือกแบบสุ่มจากทุก instance เพราะ default policy ไม่ดูเรื่อง AZ เลย"
      ],
      "answerIndex": 2,
      "explanation": "ตอน scale in **ลำดับแรกเสมอคือรักษาความสมดุลข้าม AZ** (เลือก AZ ที่มี instance มากที่สุด) แล้วจึงใช้ termination policy ภายใน AZ นั้น: configuration เก่า → ใกล้ billing hour ถัดไป → สุ่ม · การเลือกตัวเก่าสุดข้าม AZ จะทำให้เสียสมดุล · billing hour เป็นเกณฑ์ลำดับรองภายใน AZ · default policy คำนึงถึง AZ เป็นอันดับแรก"
    },
    {
      "q": "ทีมต้องการให้ ASG ที่เพิ่งทดลอง launch template ใหม่ **terminate instance ที่ใหม่ที่สุดก่อน** ตอน scale in เพื่อกำจัดตัวทดลองและเก็บตัวเดิมที่เสถียรไว้ ควรกำหนด termination policy ใด?",
      "options": [
        "OldestInstance",
        "OldestLaunchTemplate",
        "ClosestToNextInstanceHour",
        "NewestInstance"
      ],
      "answerIndex": 3,
      "explanation": "**NewestInstance** terminate instance ที่ใหม่ที่สุดก่อน เหมาะหลัง scale-out ที่ทดลอง config ใหม่และไม่อยากเก็บ · **OldestInstance** ไล่ตัวเก่าออกก่อน (ตรงข้าม) · **OldestLaunchTemplate** ไล่ instance ที่ใช้ template เก่าก่อน ซึ่งเก็บตัวทดลองใหม่ไว้ · **ClosestToNextInstanceHour** เลือกตามรอบ billing ไม่ใช่ตามอายุ"
    }
  ],
  "examQuestions": [
    {
      "q": "An online retailer runs a stateless web application on a single large EC2 instance in one Availability Zone. During promotions, CPU reaches 100% and users receive errors. The team wants the system to handle several times more traffic and to **keep serving requests even if an entire Availability Zone fails**, without any manual failover. Which architecture meets both requirements?",
      "options": [
        "Move to a larger instance type and place the instance behind an ALB with cross-zone load balancing enabled",
        "Keep an AMI and EBS snapshot of the instance in another AZ, and use a CloudWatch alarm to launch a new instance when the AZ fails",
        "Run multiple instances in an Auto Scaling group that spans at least two Availability Zones behind a load balancer",
        "Associate an Elastic IP with the large instance and use a script to move the Elastic IP to a standby instance in another AZ when a problem occurs"
      ],
      "answerIndex": 2,
      "explanation": "The solution is **horizontal scaling**: multiple instances in an Auto Scaling group spread across two or more AZs behind a load balancer, which absorbs the increased traffic and automatically stops routing to a failed AZ · A larger single instance is still a single point of failure even with an ALB (an ALB does not make one instance survive an AZ failure) · Relaunching from an AMI/snapshot after an alarm is slow, causes downtime, and is not automatic AZ fault tolerance · Moving an Elastic IP with a script is a semi-manual failover, still sends all traffic to one instance, and does not scale"
    },
    {
      "q": "An insurance company runs a web application on multiple EC2 instances in private subnets behind an ALB in public subnets. The security team finds that the EC2 security group allows port 80 from 0.0.0.0/0. The company wants the instances to accept HTTP traffic **only from the ALB** and does not want to update the rules every time the ALB scales or its node IP addresses change. How should this be configured?",
      "options": [
        "Set the source of the EC2 security group inbound rule to the CIDR block of the public subnets where the ALB resides",
        "Set the source of the EC2 security group inbound rule to the current IP addresses of the ALB nodes, resolved from its DNS name",
        "Leave 0.0.0.0/0 in place and add subnet-level network ACL deny rules for every IP address that is not an ALB node",
        "Set the source of the EC2 security group inbound rule to the ALB's security group"
      ],
      "answerIndex": 3,
      "explanation": "Referencing the **ALB's security group as the source** in the EC2 inbound rule allows only traffic that comes from the ALB and requires no changes when the ALB node IPs change · A public subnet CIDR allows every resource in that subnet, not just the ALB, so it is too broad · ALB node IPs change whenever it scales (an ALB has no fixed IP), so the rules would need constant updates, which violates the requirement · Network ACLs work on individual IPs and are stateless, cannot block everything reliably, and are not the recommended approach"
    },
    {
      "q": "An e-commerce application is split into microservices: `/users` and `/orders` run on EC2 instances in separate target groups, and the domains `api.example.com` and `www.example.com` must route to different backends. The team has ACM certificates for both domains and wants to use a **single load balancer** that can route by path and by hostname and terminate TLS. Which load balancer should the team choose?",
      "options": [
        "An Application Load Balancer with path-based and host-based listener rules",
        "A Network Load Balancer with multiple TLS listeners that route by the port of each service",
        "A Classic Load Balancer that registers the instances of all services and selects a backend by the client's SNI",
        "A Gateway Load Balancer that sends traffic through an appliance before distributing it to each service's target group"
      ],
      "answerIndex": 0,
      "explanation": "An **ALB** (Layer 7) can route by path, host header, query string, and HTTP header within a single load balancer by using listener rules, and supports multiple certificates through SNI · An NLB (Layer 4) cannot see the HTTP path or host, so services would need separate ports or multiple NLBs · A CLB has no path or host routing and supports only one certificate per listener · A GWLB sends traffic through virtual appliances (firewall/IDS) and is not an application-level router"
    },
    {
      "q": "A financial services team serves `app.example.com` through an ALB with HTTP:80 and HTTPS:443 listeners (using an ACM certificate). A new requirement states that users who connect with `http://` must be automatically sent to HTTPS, the instances must never see any HTTP request, and the developers are not allowed to change the application code. How should the ALB be configured?",
      "options": [
        "Configure the HTTP:80 listener to forward to the existing target group, and have the application's web server issue the redirect",
        "Configure the HTTP:80 listener with a redirect action to HTTPS:443 that returns status code 301",
        "Configure the HTTP:80 listener with a fixed-response action that tells users to retype the URL using HTTPS",
        "Delete the HTTP:80 listener from the ALB and have the Route 53 alias point only to HTTPS on port 443"
      ],
      "answerIndex": 1,
      "explanation": "An ALB supports a **redirect** action on a listener (for example HTTP:80 to HTTPS:443 with a 301). It runs at the load balancer, so the request never reaches the instances and no code change is needed · Forwarding to the target group and letting the application redirect requires changing the application code or configuration, and the instances still see HTTP requests · A fixed-response action returns static text and does not automatically send users to HTTPS · Deleting the port 80 listener means users who type http:// cannot connect (connection refused) rather than being redirected"
    },
    {
      "q": "A company has on-premises servers connected to a VPC through AWS Direct Connect. The company wants an ALB to distribute some requests to those servers, and also wants a Lambda function to handle requests for the `/report` path. The team must create target groups of the correct type for both cases. Which target types should the team choose?",
      "options": [
        "Use the instance target type for the on-premises servers and the Lambda function target type for the function",
        "Use the IP target type for both the on-premises servers and the Lambda function, specifying the function's IP address",
        "Use the IP target type (private IP addresses) for the on-premises servers and the Lambda target type for the function",
        "Use the Application Load Balancer target type for the on-premises servers and the instance target type for the Lambda function"
      ],
      "answerIndex": 2,
      "explanation": "ALB target groups support the target types **instance, IP, and Lambda**. On-premises servers reachable over a private connection can be registered by **private IP** (RFC 1918), and Lambda uses the Lambda function target type · The instance target type works only with EC2 instances that have an instance ID in the VPC, not on-premises servers · A Lambda function has no IP address to register, so the Lambda target type is required · The ALB target type is used only for an NLB target group that points to an ALB, not for registering on-premises servers"
    },
    {
      "q": "A Java application behind an ALB must record the original IP address of each user for geo-analytics, but the application server's access log shows only the private IP addresses of the ALB nodes. The team wants to retrieve the real client IP **without changing the load balancer type and without installing any additional agent**. Where should the application read the value from?",
      "options": [
        "The `X-Forwarded-Port` HTTP header that the ALB forwards with the request",
        "The TCP source address of the connection from the ALB to the target, which is preserved by the ALB",
        "The Proxy Protocol v2 header that is enabled on the ALB to pass the client IP to the target",
        "The `X-Forwarded-For` HTTP header that the ALB forwards with the request"
      ],
      "answerIndex": 3,
      "explanation": "An ALB terminates the client connection and opens a new one to the target, so the target sees the ALB's IP as the source. The ALB puts the client IP in the **`X-Forwarded-For`** header (along with `X-Forwarded-Proto` and `X-Forwarded-Port`) · `X-Forwarded-Port` holds the port the client connected to, not the IP · The TCP source IP of the connection that reaches the target is the ALB's IP, not the client's · Proxy Protocol v2 is used with an NLB, not an ALB (an ALB passes the client IP through `X-Forwarded-For`)"
    },
    {
      "q": "A gaming company must give a partner a **static IP address** to allow-list for the endpoint of a TCP game-server service. The service must handle millions of connections per second with very low latency, and the clients are not web browsers. The team needs a load balancer that can use one Elastic IP address per AZ and preserve the client's source IP address to the targets. Which load balancer should the team choose?",
      "options": [
        "A Network Load Balancer with one Elastic IP address per AZ",
        "An Application Load Balancer with an Elastic IP address associated directly with the load balancer",
        "An Application Load Balancer, with the partner allow-listing the ALB's DNS name instead of an IP address",
        "A Gateway Load Balancer exposed through a GWLB endpoint in the partner's VPC"
      ],
      "answerIndex": 0,
      "explanation": "An **NLB** (Layer 4) handles millions of TCP/UDP requests per second with low latency, supports **one Elastic IP per AZ** (static IP), and preserves the client source IP · An ALB cannot have an Elastic IP associated directly (its IPs can change) and operates at Layer 7 · The partner cannot allow-list a DNS name because most firewalls filter by IP address, and ALB IPs change as it scales · A GWLB is for transparent network appliances and is not an endpoint for serving a partner"
    },
    {
      "q": "The security team at a telecommunications company must deploy third-party firewall and IDS/IPS appliances to inspect all traffic before it reaches applications in a VPC. The appliances must **scale with traffic volume** and act as a transparent network gateway that passes traffic through unmodified. Which type of load balancer should the team use?",
      "options": [
        "A Network Load Balancer with a TLS listener that forwards traffic to the appliances' target group",
        "A Gateway Load Balancer, which sends traffic to the appliances using the GENEVE protocol on port 6081",
        "An Application Load Balancer that routes by HTTP header to the appliances' target group",
        "A Network Load Balancer with a TCP listener and source IP preservation that sends traffic to the appliances"
      ],
      "answerIndex": 1,
      "explanation": "A **Gateway Load Balancer** operates at Layer 3 as a transparent gateway plus load balancer, distributing traffic to virtual appliances (firewall, IDS/IPS, deep packet inspection) using **GENEVE on port 6081**, and the appliances can scale · An NLB with TLS/TCP forwards traffic as a Layer 4 proxy and does not provide transparent inline inspection of IP packets · An ALB is Layer 7, supports only HTTP/HTTPS/gRPC, and does not support inline appliances"
    },
    {
      "q": "A company has a **Network Load Balancer** with 6 instances in AZ-a and 2 instances in AZ-b. Every client is equally likely to be sent to either AZ. The team notices that the instances in AZ-b are under much heavier load than those in AZ-a. The team wants traffic spread evenly across all instances and **can accept additional cost**. What should the team do?",
      "options": [
        "Do nothing, because cross-zone load balancing is enabled by default and is already free of charge for an NLB",
        "Switch to an ALB, because an NLB cannot distribute traffic across AZs regardless of how it is configured",
        "Enable cross-zone load balancing on the NLB, which incurs inter-AZ data transfer charges",
        "Enable source IP sticky sessions on the target group so that the NLB balances the load better"
      ],
      "answerIndex": 2,
      "explanation": "An NLB has **cross-zone load balancing disabled by default**, so each AZ receives an equal share of traffic and spreads it across its own instances, which is unbalanced when the instance counts differ. It can be enabled manually and incurs **inter-AZ data transfer charges** · It is neither enabled by default nor free on an NLB (an ALB has it enabled by default with no charge) · An NLB does support cross-zone, so switching to an ALB is unnecessary · Sticky sessions pin clients to one target and do not help balance load across AZs"
    },
    {
      "q": "A team has an Application Load Balancer with targets in two AZs and an uneven number of instances (4 and 2). The CFO is concerned that enabling cross-zone load balancing will increase inter-AZ data transfer costs, so the team wants to understand the ALB's default behavior before deciding whether to configure anything. Which statement about cross-zone load balancing on an ALB is correct?",
      "options": [
        "It is disabled by default and must be enabled manually, with inter-AZ data transfer charges, the same as an NLB",
        "It is enabled by default, but inter-AZ data transfer is charged based on the volume of data that crosses AZs to the targets",
        "It is disabled by default when created through the CLI and enabled by default when created through the Console, like a CLB",
        "It is enabled by default, and there is no inter-AZ data transfer charge for traffic between the ALB and its targets"
      ],
      "answerIndex": 3,
      "explanation": "**An ALB has cross-zone load balancing enabled by default** (it cannot be turned off at the load balancer level but can be turned off at the target group level), and there is no inter-AZ data transfer charge for traffic between the ALB and its targets in this case · An NLB and a GWLB have it disabled by default and charge when it is enabled, so they differ from an ALB · An ALB does not charge for this cross-AZ traffic · The CLI versus Console difference is CLB behavior (enabled by default through the Console but disabled through the CLI), not ALB behavior"
    },
    {
      "q": "A web hosting company serves 20 customer domains, each with its own SSL certificate issued through ACM. The company currently uses Classic Load Balancers, which support only one certificate per listener, so it needs many CLBs. A manager wants to consolidate all the domains behind a **single** load balancer to reduce management overhead. What should the company do?",
      "options": [
        "Migrate to an ALB and add the certificates for all domains to the listener so that SNI selects one based on the hostname",
        "Keep the CLB and upload the certificates for all 20 domains to the same HTTPS listener",
        "Migrate to a Gateway Load Balancer to terminate TLS and select the certificate based on the hostname",
        "Use 20 CLBs, one per domain, and use Route 53 weighted routing to distribute traffic to each"
      ],
      "answerIndex": 0,
      "explanation": "An **ALB supports SNI** (Server Name Indication), so multiple certificates can be attached to a single listener and the correct one is chosen based on the hostname the client sends, allowing a single load balancer (the default quota is 25 certificates per ALB, and it can be increased) (an NLB also supports SNI, but a CLB does not) · A CLB supports one certificate per listener · A GWLB does not terminate TLS and has nothing to do with web certificates · Using 20 CLBs is the current problem, and Route 53 weighted routing does not select certificates by hostname"
    },
    {
      "q": "Users of an e-commerce shopping cart behind an ALB are sent to a different instance on each request, so they see an empty cart and are periodically forced to log in again. Sessions are stored in each instance's memory, and the team cannot change the code in the near term. The team wants each client to keep going to the same instance for 1 hour **without changing the application code**. How should this be configured?",
      "options": [
        "Enable cross-zone load balancing on the ALB so that the same client is always sent to the same instance",
        "Enable stickiness on the target group using a load balancer generated cookie with a duration of 1 hour",
        "Change the target group's routing algorithm to least outstanding requests to keep sessions stable",
        "Set the target group's deregistration delay to 3600 seconds so that sessions stay on the same instance"
      ],
      "answerIndex": 1,
      "explanation": "**Stickiness (session affinity)** on the target group uses a cookie (`AWSALB`) to bind a client to the same target for a configurable period (1 second to 7 days) with no code changes · Cross-zone load balancing relates to distributing traffic across AZs, not binding a client to a target · Least outstanding requests picks the target with the fewest pending requests, which can change the target on every request and make sessions move more · Deregistration delay is the time to wait for in-flight requests when a target is removed and is unrelated to stickiness"
    },
    {
      "q": "An e-commerce application uses ALB sticky sessions and keeps sessions in each instance's memory, but two problems have appeared: users who perform heavy transactions cause some instances to receive much more load than others, and when an instance fails, all users bound to it lose their sessions. The team wants to **fix both problems at the root cause**, following a better approach than relying on stickiness. What should the team do?",
      "options": [
        "Store sessions on each instance's EBS volume and take a snapshot every minute to recover when an instance fails",
        "Store sessions on each instance's instance store for faster reads and writes and reduced load",
        "Move session data to ElastiCache or DynamoDB, which all instances share, and disable stickiness",
        "Increase the stickiness cookie duration to 7 days so that clients stay bound to the same instance longer"
      ],
      "answerIndex": 2,
      "explanation": "The standard approach is to make the application **stateless** by storing sessions in a shared store such as **ElastiCache (Redis)** or **DynamoDB** that every instance can read, which spreads load evenly and avoids losing sessions when an instance fails · A per-instance EBS volume is still state tied to that machine (and per-minute snapshots are not a way to recover sessions) · Instance store is even riskier because the data is lost when the instance stops · A longer cookie duration binds clients for longer and makes the original problems worse"
    },
    {
      "q": "A DevOps team at a retail company deploys a new version by deregistering all instances from the target group and then registering them again after installation completes. During the deployment, users immediately receive **503 Service Unavailable** responses from the ALB, while CloudWatch shows no sign that the application is slow. How should the team interpret the symptom and fix it?",
      "options": [
        "The targets are returning malformed responses, so fix the application's response headers to valid HTTP/1.1",
        "The targets are not responding in time, so increase the ALB idle timeout to a higher value",
        "The problem is on the client side, so check whether the requests sent by the browser comply with the HTTP specification",
        "The target group has no registered targets ready to receive traffic, so register the instances again and avoid deregistering all of them at once"
      ],
      "answerIndex": 3,
      "explanation": "A **503** from an ALB usually means the **target group has no registered targets at all**, which matches deregistering every instance during the deployment. Use a rolling deployment so that some targets keep serving traffic · A malformed response from a target produces a **502 Bad Gateway** · A target that does not respond before the idle timeout produces a **504 Gateway Timeout** · Client-side problems appear as **4xx** errors, not 503"
    },
    {
      "q": "A company runs several tasks of the same service as containers on **a single EC2 instance** using Amazon ECS (EC2 launch type). Every task listens on container port 8080, and the company wants all tasks to receive traffic through a load balancer without host port conflicts. The team does not want to edit the port in the task definition for each task. Which load balancer and mechanism should the team use?",
      "options": [
        "An Application Load Balancer with dynamic port mapping, setting the host port to 0",
        "A Network Load Balancer with the IP target type, setting the host port to 8080 for every task",
        "A Classic Load Balancer that registers the instance with a single port, with ECS rotating which task listens on that port",
        "An ALB with a different static host port assigned to each task through multiple task definitions"
      ],
      "answerIndex": 0,
      "explanation": "An **ALB with dynamic port mapping** (host port = 0) lets ECS assign a random host port to each task and automatically register `instance:port` in the target group, so multiple tasks on one instance can receive traffic without conflicts · An NLB with the same host port (8080) causes a conflict on the host · A CLB can register only one port per instance, so it cannot support multiple tasks on different ports (a CLB does not support dynamic port mapping) · Different static host ports require editing each task definition, which violates the requirement"
    },
    {
      "q": "An e-commerce application receives requests whose processing times vary greatly (a report takes several seconds, while a health ping takes a fraction of a second). Some instances build long request queues even though the ALB distributes requests evenly using round robin. The team wants the ALB to send the next request to the target that is **least busy at that moment**, without changing the load balancer type. What should the team do?",
      "options": [
        "Change the target group's routing algorithm to flow hash so that traffic is distributed by a hash of the connection",
        "Change the target group's routing algorithm to least outstanding requests",
        "Enable sticky sessions so that clients sending heavy requests stay directly on the same instance",
        "Disable cross-zone load balancing so that each ALB node distributes traffic only to targets in its own AZ"
      ],
      "answerIndex": 1,
      "explanation": "An ALB target group supports the **least outstanding requests** algorithm, which sends each request to the target with the fewest pending requests and suits requests with varying processing times (the default is round robin) · Flow hash is an NLB algorithm, not an ALB one · Sticky sessions keep a client on the same instance, which skews the load further · Disabling cross-zone makes distribution depend on the number of targets per AZ and does not help pick the least busy target"
    },
    {
      "q": "A team is deploying a new version of a file download system by deregistering the old instances from an ALB target group. Large file downloads that take up to 20 minutes are being cut off after about 5 minutes. The team wants in-flight requests to finish before the instance is actually removed, **without sending any new requests to that instance**. What should the team adjust?",
      "options": [
        "Set the deregistration delay to 0 so that the ALB automatically waits for existing requests to finish",
        "Increase the ASG health check grace period to 1,800 seconds so that the instance is not cut off until it finishes",
        "Increase the target group's deregistration delay to more than 20 minutes (up to a maximum of 3,600 seconds)",
        "Increase the ASG default cooldown to 1,800 seconds so that instances are not terminated during that time"
      ],
      "answerIndex": 2,
      "explanation": "**Deregistration delay** (connection draining) is how long the ALB waits for in-flight requests to complete after deregistration (the default is 300 seconds = 5 minutes, which matches the cutoff observed). It can be set from 0 to 3,600 seconds, and the ALB stops sending new requests to that target · Setting it to 0 means not waiting at all, so connections are cut immediately · The health check grace period is the wait before health checking a **new** instance and is unrelated to an instance being removed · The cooldown controls the interval between scaling activities and does not protect in-flight requests"
    },
    {
      "q": "The engineering team at a ticket-booking company uses an Auto Scaling group attached to a launch configuration. The team wants to reduce costs by using **both On-Demand and Spot Instances** in the same ASG, and to specify multiple instance types to improve the chance of obtaining capacity. What should the team do?",
      "options": [
        "Keep the launch configuration and add multiple instance types with Spot as the purchase option for part of the capacity",
        "Create two launch configurations in the same group, one On-Demand and one Spot",
        "Keep the launch configuration and enable versioning to switch between Spot and On-Demand as needed",
        "Create a launch template and configure the ASG to use a mixed instances policy"
      ],
      "answerIndex": 3,
      "explanation": "A **launch template** supports multiple instance types, mixing Spot and On-Demand (mixed instances policy), versioning, and newer features · A launch configuration is legacy (it does not support a mixed instances policy, versioning, or newer features, and AWS recommends no longer using it) · An ASG can be associated with only one launch configuration, so two cannot be used in the same group · A launch configuration has no versioning and cannot be modified after it is created"
    },
    {
      "q": "A news website's average CPU utilization varies by time of day. The team wants the **simplest-to-configure** scaling policy that keeps the ASG's average CPU close to 50%, without setting thresholds or managing alarms manually for either scale out or scale in. Which policy should the team choose?",
      "options": [
        "A target tracking scaling policy with the `ASGAverageCPUUtilization` metric set to 50",
        "A step scaling policy tied to a CloudWatch CPU alarm that defines how many instances to add at each step",
        "A simple scaling policy tied to a single CPU alarm that waits for the cooldown before acting again",
        "Scheduled scaling that adjusts min/max/desired capacity at times when CPU has previously been high"
      ],
      "answerIndex": 0,
      "explanation": "**Target tracking** works like a thermostat: you specify a metric and a target value (for example `ASGAverageCPUUtilization` = 50), and the ASG creates and manages the alarms for both scale out and scale in · Step scaling requires creating the alarms and defining the steps yourself · Simple scaling needs an alarm and waits for the cooldown between actions, so it is more complex to set up and slower to respond · Scheduled scaling does not react to actual CPU and adjusts by time instead"
    },
    {
      "q": "An online store knows from several months of statistics that every Friday at 17:00 traffic spikes immediately and then drops after 22:00, the same pattern every week, and new instances take a long time to warm up. The team wants to add capacity **in advance at specific, fixed times** before the traffic arrives, and to set the min/max/desired values itself. Which type of scaling should the team use?",
      "options": [
        "Predictive scaling, which uses ML to forecast from historical load and automatically creates the schedule",
        "Scheduled scaling with a recurring schedule that adjusts min/max/desired by day and time",
        "Target tracking that keeps `ALBRequestCountPerTarget` constant once traffic starts to arrive",
        "Step scaling that adds instances in steps based on how far a CloudWatch alarm is breached"
      ],
      "answerIndex": 1,
      "explanation": "When the exact times are known in advance, **scheduled scaling** (recurring) can adjust min/max/desired at the specified times, which matches the \"fixed times\" requirement and has capacity ready before the traffic arrives · Predictive scaling uses ML to forecast on its own rather than letting the user set the times, so it does not match the \"fixed times\" requirement · Target tracking and step scaling are reactive: they act after a metric or alarm changes, so instances arrive late relative to the traffic when warm-up is long"
    },
    {
      "q": "A media company's video processing service has a weekly load cycle that varies slightly from week to week, and the peak does not occur at exactly the same time. The team wants the system to **have capacity ready before the peak arrives**, without having to define schedules or create alarms itself. What should the team choose?",
      "options": [
        "Recurring scheduled scaling with fixed start and end times each week",
        "Target tracking with average network in as the target, letting AWS adjust capacity to actual load",
        "Predictive scaling, which uses machine learning to forecast from historical load",
        "Step scaling tied to multiple CloudWatch alarms to add instances in steps based on severity"
      ],
      "answerIndex": 2,
      "explanation": "**Predictive scaling** analyzes historical load (at least 24 hours) with ML to forecast it and adds capacity **in advance** following the recurring pattern, which matches the requirement · Scheduled scaling requires defining the times yourself, and a peak that does not occur at exactly the same time is easy to miss · Target tracking and step scaling are reactive: they respond after a metric changes and do not prepare in advance"
    },
    {
      "q": "A SaaS company wants the ASG of its worker fleet to scale based on the **number of pending jobs in an internal application queue**, a value that only the application knows and that is not a built-in AWS metric. The company wants to use only AWS services. In what order should the team proceed so that the ASG scales on this metric?",
      "options": [
        "Use target tracking with `ASGAverageCPUUtilization` instead, because CPU reflects the application's pending queue most directly",
        "Create a CloudWatch alarm on a metric name that has no data yet and let AWS create the custom metric automatically",
        "Use scheduled scaling to adjust desired capacity based on the queue value that an administrator reads from the application every hour",
        "Have the application call `PutMetricData` to publish a custom metric to CloudWatch, then create an alarm and attach it to an ASG scaling policy"
      ],
      "answerIndex": 3,
      "explanation": "An ASG can scale on CloudWatch metrics and alarms, so the correct order is: the application publishes a **custom metric with `PutMetricData`** → create a **CloudWatch alarm** on that metric → attach it as the trigger of a **scaling policy** (or use target tracking with the custom metric) · CPU is not a proxy for the number of pending jobs in an internal queue, so it does not match the metric that must drive scaling · An alarm cannot create a custom metric itself; data must be published first · Scheduled scaling is time-based and does not respond to the actual queue value"
    },
    {
      "q": "An insurance company's application behind an ALB experiences intermittent errors while the ASG launches new instances. The ASG uses ELB health checks and considers the new instances unhealthy, terminating them before the application finishes starting because the User Data installation takes about 7 minutes. The team wants new instances to have enough time **while still checking health at the application level**. What should the team do?",
      "options": [
        "Increase the ASG health check grace period to longer than the bootstrap time, for example 600 seconds",
        "Change the ASG health check type back to EC2 status checks so that application-level checks are not performed",
        "Increase the ASG default cooldown to 600 seconds so that the ASG does not launch new instances during bootstrap",
        "Increase the target group's deregistration delay to 600 seconds so that the ALB waits for instances that are not yet ready"
      ],
      "answerIndex": 0,
      "explanation": "The **health check grace period** is how long the ASG waits before checking the health of a newly launched instance (the default is 300 seconds when created through the console, but 0 when created through the CLI/SDK). Set it longer than the bootstrap time (7 minutes = 420 seconds), so 600 seconds works, and application-level checks continue · EC2 status checks cover only hardware/OS and not the application, which violates the requirement · Cooldown controls the interval between scaling activities and is unrelated to health checking · Deregistration delay applies when a target is removed, not when a new instance is registered"
    },
    {
      "q": "A retail company's web application runs in an ASG attached to an ALB target group. One day the application process on one instance hangs and stops responding to HTTP, but the instance is still running and passes the EC2 status checks. The ALB reports that target as unhealthy, but the ASG does not replace the instance because it is using the default settings. The team wants the **ASG to automatically replace instances whose application has failed**. What should the team do?",
      "options": [
        "Increase the ASG health check grace period to 3,600 seconds so that the ASG checks for longer",
        "Enable the ELB health check type on the ASG that is attached to the target group",
        "Make the ALB health check path run more frequently with a lower threshold so that the ALB removes the target sooner",
        "Set the target group's deregistration delay to 0 so that the ASG removes the instance immediately"
      ],
      "answerIndex": 1,
      "explanation": "The ASG default uses the **EC2 health check** (instance status), which cannot see that the application is hung. Enable the **ELB health check** so the ASG treats an instance that the ALB reports as unhealthy as unhealthy and terminates and replaces it · The grace period only delays when checks begin for new instances and does not change the health check type · Making ALB health checks more frequent makes the ALB remove the target sooner, but the ASG still does not replace the instance because it still uses the EC2 health check · Deregistration delay is the wait for in-flight requests when removing from a target group"
    },
    {
      "q": "A retail company's order processing system runs on instances in an ASG that temporarily store logs on disk before sending them to S3. The team wants each instance to have time to finish uploading any pending logs to S3 before the ASG terminates it during scale in, and the instance **must not be deleted until the upload is complete**. What should the team use?",
      "options": [
        "A lifecycle hook for the Pending:Wait transition, which pauses the instance before it enters InService",
        "Scale-in protection on the instance, which prevents the instance from ever being selected for termination during scale in",
        "A lifecycle hook for the Terminating:Wait transition, which pauses the instance before termination until a complete signal is sent",
        "The target group's deregistration delay, which lets the ALB wait for pending requests before removing the target"
      ],
      "answerIndex": 2,
      "explanation": "A **lifecycle hook** on `Terminating:Wait` holds the instance in a wait state before termination so that a script can run (for example, uploading logs to S3), and the instance is terminated after `complete-lifecycle-action` is sent · `Pending:Wait` runs at launch (before InService), not at termination · Scale-in protection stops the instance from being terminated at all and does not pause it to do work before deletion · Deregistration delay waits only for the ALB's in-flight requests and not for the instance's own work"
    },
    {
      "q": "A company has an ASG using launch template v1, and an administrator has just published v2 with a new AMI and set the ASG to use `$Latest`. However, all existing instances are still running the old AMI, because the ASG applies the new template only to instances launched afterward. The team wants to replace all existing instances with the new AMI gradually while **keeping at least 90% of instances healthy** throughout. What should the team do?",
      "options": [
        "Raise and then lower the desired capacity so that the ASG gradually replaces old instances according to its termination policy",
        "Use scheduled scaling to reduce desired capacity to 0 and then increase it again to launch everything with the new template",
        "Enable scale-in protection on the old instances so that the ASG switches to the new template",
        "Start an instance refresh with MinHealthyPercentage set to 90"
      ],
      "answerIndex": 3,
      "explanation": "**Instance refresh** gradually replaces instances in an ASG in batches according to the new launch template/AMI, and the **MinHealthyPercentage** setting (for example 90) maintains healthy capacity during the replacement · Raising and lowering desired capacity has no mechanism to guarantee a minimum healthy percentage and requires controlling the counts manually at every step, unlike instance refresh with MinHealthyPercentage=90 · Reducing desired capacity to 0 leaves no healthy instances at all (downtime) · Scale-in protection does not cause any replacement"
    },
    {
      "q": "A team is running an instance refresh to change the AMI of an ASG that serves production traffic. The team wants the system to **automatically roll back to the previous configuration** if the application's error rate, measured in CloudWatch, exceeds a threshold while instances are being replaced. What should the team configure on the instance refresh?",
      "options": [
        "Enable auto rollback by associating CloudWatch alarms with the instance refresh",
        "Set checkpoints at 50% and 100% so that the ASG rolls back on its own if the error rate is high at a checkpoint",
        "Set skip matching so that the ASG skips instances that failed on the new AMI and reverts them to the old AMI",
        "Reduce MinHealthyPercentage to 0 so that the ASG reverts to the previous configuration when it finds unhealthy instances"
      ],
      "answerIndex": 0,
      "explanation": "Instance refresh supports **auto rollback** tied to **CloudWatch alarms**: if an alarm enters the ALARM state during the refresh, the system automatically rolls back to the previous configuration · **Checkpoints** only pause at specified percentages so that you can verify, and do not roll back on their own · **Skip matching** skips replacing instances whose configuration already matches the target and has nothing to do with rollback · MinHealthyPercentage sets the minimum capacity during a refresh; setting it to 0 is riskier and does not roll back"
    },
    {
      "q": "A checkout service's ASG spans two AZs with 5 instances in AZ-a and 3 instances in AZ-b (all using the same launch template version). When a CloudWatch alarm triggers a scale in of one instance, the team is unsure which instance the ASG will terminate under the **default termination policy**. Which statement is correct?",
      "options": [
        "It first selects the oldest instance of all 8 without regard to the balance between AZs",
        "It first selects the AZ with the most instances (AZ-a) and then applies the default policy criteria to choose an instance within that AZ",
        "It first selects the instance closest to the next billing hour among all 8 before considering AZs",
        "It selects randomly from all instances because the default policy does not consider AZs"
      ],
      "answerIndex": 1,
      "explanation": "The default termination policy works in order: (1) select the **AZ with the most instances** to maintain balance across AZs, (2) within that AZ, consider instances using the older launch template/configuration, (3) then select the one closest to the next billing hour · Selecting the oldest instance across the whole group without looking at AZs is the wrong order · Looking at the billing hour before the AZ is the wrong order · The default policy is not random and gives AZ balance the highest priority"
    },
    {
      "q": "A team has just tested a new launch template version in an ASG that serves production traffic and wants, during scale in, **the newly launched test instances to be removed before the existing stable instances**, without having to terminate instances manually. Which termination policy should the team configure?",
      "options": [
        "OldestInstance",
        "OldestLaunchTemplate",
        "NewestInstance",
        "ClosestToNextInstanceHour"
      ],
      "answerIndex": 2,
      "explanation": "**NewestInstance** terminates the most recently launched instance first, which suits testing a new launch configuration/template while keeping the existing instances · An ASG always maintains AZ balance first and then applies the termination policy within the AZ that needs to shrink · OldestInstance terminates the oldest instance first, the opposite behavior, so it would remove the stable instances · OldestLaunchTemplate terminates the instance using the oldest launch template first, which would remove the stable existing instances and keep the test instances · ClosestToNextInstanceHour selects by billing hour to save cost and does not consider how new an instance is"
    }
  ]
};

export default topic;
