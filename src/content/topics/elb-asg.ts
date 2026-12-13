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
          "text": "ก่อนเข้าเรื่อง ELB และ ASG ต้องเข้าใจสองคำนี้ก่อน **Scalability** คือความสามารถในการรองรับ load ที่เพิ่มขึ้น ส่วน **High Availability (HA)** คือการทำให้ระบบยังทำงานต่อได้แม้บางส่วนล่ม (เช่น AZ ล่ม) ทั้งสองมักทำงานคู่กันแต่เป็นคนละแนวคิด"
        },
        {
          "type": "heading",
          "text": "Scalability มี 2 แบบ"
        },
        {
          "type": "subCard",
          "title": "Vertical Scalability (Scale Up/Down)",
          "desc": "เพิ่มขนาดของ instance เดียว (เช่น t2.micro -> m5.large) เหมาะกับ non-distributed system เช่น database (RDS, ElastiCache) มีเพดานจำกัดด้วย hardware"
        },
        {
          "type": "subCard",
          "title": "Horizontal Scalability (Scale Out/In)",
          "desc": "เพิ่ม/ลดจำนวน instances ใช้ได้กับ distributed system เช่น web app นี่คือสิ่งที่ Auto Scaling Group + ELB ทำให้เกิดขึ้น"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำให้แม่น: **Vertical = scale up/down (instance ใหญ่ขึ้น)**, **Horizontal = scale out/in (จำนวนเพิ่ม)**, **HA = ทนต่อการล่ม (มักรันข้ามหลาย AZ)**. ข้อสอบชอบสลับคำว่า scale up กับ scale out เพื่อหลอก",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "**High Availability** มักหมายถึงการรัน application อย่างน้อย 2 AZ เป้าหมายคือรอดจาก data center / AZ failure ส่วน ELB และ ASG เป็นเครื่องมือหลักที่ทำให้ได้ทั้ง scalability และ HA พร้อมกัน"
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
          "text": "**Load Balancer** คือ server ที่กระจาย traffic ไปยัง backend (EC2 instances) หลายตัว ประโยชน์คือกระจาย load, เปิด single point of access (DNS), จัดการ failure ของ instance ได้อย่าง transparent, ทำ regular health checks, และ terminate SSL/TLS"
        },
        {
          "type": "paragraph",
          "text": "**ELB** เป็น managed load balancer ของ AWS ดูแล availability และ scaling ให้เอง integrate กับ EC2, ASG, ECS, ACM (certificates), CloudWatch, Route 53 และอื่น ๆ มี 4 ชนิด"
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
          "body": "ELB ทำ health check ที่ port + protocol + path (เช่น HTTP 200 ที่ /health) ถ้า instance ตอบไม่ผ่าน healthy threshold/unhealthy threshold จะถูกถือว่า unhealthy และหยุดส่ง traffic ไปให้ จนกว่าจะกลับมา healthy",
          "title": "Health Checks"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ระวัง! เมื่อใช้ ELB ควรตั้งให้ EC2 security group **อนุญาต traffic จาก security group ของ load balancer** (ไม่ใช่จาก client IP โดยตรง) เพราะ traffic จริงมาจาก ELB และ ELB security group ต้องเปิดรับจาก internet (0.0.0.0/0 สำหรับ ALB HTTP/HTTPS)",
          "title": "กับดักข้อสอบ: Security Group"
        },
        {
          "type": "bulletList",
          "items": [
            "**Classic Load Balancer (CLB)** = รุ่นเก่า (2009) deprecated — **ข้อสอบมักให้เลือก ALB/NLB แทน** (ไม่รองรับ path/host routing, 1 cert ต่อ LB); ได้ DNS name แบบ `*.region.elb.amazonaws.com`",
            "ELB เป็น **internal (private)** หรือ **internet-facing (public)** ได้ — ทั้งสองแบบมี DNS name; หลัง LB ใช้ **private IP** ของ target",
            "ALB/NLB/GLB สร้างในหลาย AZ (ต้องเลือก subnets อย่างน้อย 2 AZ สำหรับ ALB); ตั้ง **Access logs** ไปเก็บใน S3 ได้"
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
          "text": "**ALB** ทำงานที่ **Layer 7** เหมาะกับ HTTP/HTTPS micro-services และ container-based applications จุดเด่นคือ routing ที่ฉลาดและรองรับ target หลายแบบ"
        },
        {
          "type": "heading",
          "text": "Listeners & Rules — routing ฉลาดได้แค่ไหน"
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
          "body": "ALB ให้ **fixed hostname (DNS name)** ไม่ใช่ static IP. ถ้าโจทย์ถามหา **static IP** ให้นึกถึง **NLB** ทันที. นอกจากนี้ ALB เห็น client IP ผ่าน header **X-Forwarded-For**, client port ผ่าน **X-Forwarded-Port**, protocol ผ่าน **X-Forwarded-Proto** (เพราะ ALB terminate connection จึงต้องส่งต่อใน header)",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "**Routing algorithm** default ของ ALB คือ **round robin** สามารถเปลี่ยนเป็น **least outstanding requests** ได้ (เหมาะเมื่อแต่ละ request ใช้เวลาประมวลผลต่างกันมาก)"
        },
        {
          "type": "heading",
          "text": "ขั้นตอนสร้าง ALB (Hands-on สรุป)"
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
          "type": "bulletList",
          "items": [
            "**Dynamic port mapping**: ECS ตั้ง host port = **0** แล้ว port จริงถูกสุ่มจาก ephemeral range ของ instance จากนั้น register เข้า target group เป็นคู่ **instance ID + port** ทำให้ **หลาย task ของ service เดียวกันรันบน instance เดียวกันได้** (รองรับทั้ง **ALB และ NLB**; Classic Load Balancer ไม่รองรับ)",
            "**502 Bad Gateway**: target ตอบกลับไม่ถูกรูปแบบ  |  **503 Service Unavailable**: target group **ไม่มี target ที่ register** (หรือทุกตัวเป็น unused)  |  **504 Gateway Timeout**: target ตอบไม่ทันเวลา",
            "**4xx** ที่ ALB ส่งคืนมักมาจากฝั่ง client  |  **5xx** มาจาก ALB หรือ target — ดูแยกใน CloudWatch metrics (`HTTPCode_ELB_5XX_Count` กับ `HTTPCode_Target_5XX_Count`)"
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
          "text": "**NLB** ทำงานที่ **Layer 4** (TCP, UDP, TLS) ออกแบบมาเพื่อ **performance สูงสุด** รองรับได้ระดับล้าน requests/วินาที latency ต่ำมาก (~100 ms vs ~400 ms ของ ALB)"
        },
        {
          "type": "bulletList",
          "items": [
            "มี **static IP per AZ** และรองรับการ assign **Elastic IP** (ข้อได้เปรียบเหนือ ALB)",
            "Target types: instance, IP, และ Application Load Balancer",
            "Health check รองรับทั้ง TCP, HTTP, HTTPS",
            "ใช้ **flow hash algorithm** ในการกระจาย traffic"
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
          "text": "**GLB** ใช้สำหรับ deploy, scale, manage **third-party network virtual appliances** เช่น firewalls, IDS/IPS, deep packet inspection ทำงานที่ **Layer 3 (Network layer, IP packets)** ใช้ **GENEVE protocol บน port 6081**. มันทำหน้าที่ทั้ง transparent network gateway และ load balancer ส่ง traffic ผ่าน appliance ก่อนถึงปลายทาง"
        },
        {
          "type": "bulletList",
          "items": [
            "NLB รองรับ **TLS termination**, **preserve client source IP** (ไม่มี X-Forwarded-For เพราะเป็น L4), **long-lived TCP connections**, และ **PrivateLink** (VPC endpoint service) — security group เป็น optional",
            "**NLB ต้อง allow traffic บน SG ของ target** — ถ้าไม่มี SG ที่ NLB, target เห็น source IP ของ client โดยตรง",
            "**GLB** = **GWLB endpoint** + transparent gateway: route table ส่ง traffic ไป GWLBE -> GLB -> appliance (target group เป็น instance/IP) -> กลับมา"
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
          "body": "Keyword mapping เร็ว ๆ: เห็น **HTTP/path/host/microservice/Lambda** -> **ALB**; เห็น **static IP / TCP / UDP / extreme performance / millions of requests** -> **NLB**; เห็น **third-party firewall/IDS/IPS appliance / GENEVE** -> **GLB**; เห็น **Classic Load Balancer** ในตัวเลือก มักเป็น distractor",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "sticky-sessions",
      "title": "Sticky Sessions (Session Affinity)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Sticky sessions** ทำให้ client เดิมถูกส่งไป instance เดิมเสมอ ใช้ได้กับ CLB และ ALB ผ่าน **cookie**. มีกับดักว่าอาจทำให้ load ไม่สมดุล"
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
          "text": "**Cross-zone load balancing** ทำให้แต่ละ LB node ใน AZ หนึ่งกระจาย traffic ไปยัง **ทุก target ในทุก AZ** เท่าๆ กัน แทนที่จะกระจายเฉพาะ target ใน AZ ของตัวเอง (ถ้าปิด: traffic แบ่งเท่ากันต่อ AZ ก่อน ทำให้ AZ ที่มี instance น้อยแบกภาระหนัก)"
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
          "text": "Client ติดต่อ LB ผ่าน HTTPS ได้โดย **LB terminate TLS** (**SSL termination**) แล้วคุยกับ EC2 ด้วย HTTP ภายใน private network. Certificate เป็น **X.509** ที่ออก/นำเข้าที่ **AWS Certificate Manager (ACM)** (หรืออัปโหลด certificate เอง) แต่ละ HTTPS listener ต้องระบุ **default certificate** และเพิ่ม **certificate list** สำหรับหลายโดเมนได้ + กำหนด **security policy** (TLS version/ciphers)"
        },
        {
          "type": "paragraph",
          "text": "ELB terminate SSL ได้โดยใช้ X.509 certificate (จัดการผ่าน **ACM**). **SNI (Server Name Indication)** แก้ปัญหาการ load หลาย SSL certificate บน server เดียว โดย client ระบุ hostname ใน TLS handshake. **SNI รองรับเฉพาะ ALB และ NLB (และ CloudFront) ไม่รองรับ CLB**"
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
          "text": "**Connection Draining** (ชื่อใน CLB) หรือ **Deregistration Delay** (ชื่อใน ALB/NLB target group) คือเวลาที่ ELB ให้ in-flight requests ทำงานจนเสร็จ ก่อนจะถอด instance ที่กำลัง **draining/deregistering** หรือ **unhealthy** ออกจริง"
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
          "text": "**Auto Scaling Group (ASG)** จัดการการ scale out/in EC2 instances อัตโนมัติ เป้าหมายคือรักษาจำนวน instance ตาม load, ลงทะเบียน instance ใหม่กับ load balancer ให้อัตโนมัติ, และ **replace instance ที่ unhealthy**. ตัว ASG เองฟรี จ่ายแค่ค่า resource ที่ launch"
        },
        {
          "type": "heading",
          "text": "ค่าหลัก 3 ตัว"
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
          "text": "ASG ต้องมี template บอกว่าจะ launch instance แบบไหน (AMI, instance type, EC2 user data, EBS, security groups, key pair, IAM role). AWS แนะนำให้ใช้ **Launch Template** แทน **Launch Configuration** (legacy)"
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
          "type": "bulletList",
          "items": [
            "ASG **ลงทะเบียน instance เข้า target group/CLB ให้อัตโนมัติ** เมื่อผูก load balancer (attach target group ที่ ASG)",
            "เลือก **subnets หลาย AZ** ให้ ASG กระจาย instance สมดุล (AZ rebalancing)",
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
          "desc": "ตั้งง่ายสุด — ระบุ target ของ metric เช่น Average CPU = 50% แล้ว AWS สร้าง CloudWatch alarm และจัดการ scale in/out ให้เอง"
        },
        {
          "type": "subCard",
          "title": "Simple Scaling",
          "desc": "ผูกกับ CloudWatch alarm 1 ตัว -> ปรับ capacity 1 ครั้ง (เช่น CPU > 70% เพิ่ม 2 instances) ต้องรอ cooldown ก่อนทำซ้ำ ตอบสนองช้ากว่า step"
        },
        {
          "type": "subCard",
          "title": "Step Scaling",
          "desc": "ปรับ capacity เป็นขั้น ๆ ตามขนาดของ alarm breach (เช่น CPU 60-70% +1, CPU >70% +3) ละเอียดและตอบสนองดีกว่า simple"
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
          "text": "**Metrics ที่ใช้ scale บ่อย**: CPUUtilization, RequestCountPerTarget (ต่อ instance ของ ALB target), Average Network In/Out, หรือ custom CloudWatch metric"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "แยกให้ออก: **รู้เวลาแน่นอน** -> Scheduled; **มี pattern ตามประวัติแต่ไม่เป๊ะเวลา** -> Predictive; **อยากรักษา metric ที่ค่าหนึ่ง** -> Target Tracking; **ต้องการ step ละเอียดตาม breach size** -> Step. โจทย์ชอบให้ scenario แล้วถามว่า policy ไหนเหมาะ/ตั้งง่ายสุด",
          "title": "กับดักข้อสอบ: เลือก policy ให้ถูก"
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
          "type": "bulletList",
          "items": [
            "1) แอปพลิเคชันเรียก **`PutMetricData`** ส่ง **custom metric** เข้า CloudWatch",
            "2) สร้าง **CloudWatch Alarm** บน metric นั้น",
            "3) ให้ alarm เป็น **trigger ของ scaling policy** (step / simple scaling) ของ ASG",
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
          "text": "**Cooldown** (default **300 วินาที**) เป็นช่วงหลังเกิด scaling activity ที่ ASG จะไม่ launch/terminate เพิ่ม เพื่อให้ metric ปรับตัวนิ่ง ป้องกัน scale ซ้ำซ้อน. **Tip**: ใช้ AMI ที่ติดตั้งของพร้อมแล้ว (golden AMI) เพื่อให้ instance boot เร็ว ลดเวลาที่ต้องรอใน cooldown"
        },
        {
          "type": "heading",
          "text": "Lifecycle Hooks"
        },
        {
          "type": "paragraph",
          "text": "**Lifecycle hooks** ให้ instance หยุดที่สถานะ wait ก่อนเปลี่ยนสถานะ เพื่อทำงานเตรียม/ทำความสะอาด"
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
          "type": "bulletList",
          "items": [
            "**EC2 status checks** (default) — ตรวจระดับ instance/hypervisor เท่านั้น",
            "**ELB health checks** — ถือ unhealthy เมื่อ target group health check fail (ตรวจถึง application layer)",
            "**Custom health check** — ส่งสถานะเข้ามาเองผ่าน API/CLI (SetInstanceHealth)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "**Health check grace period** (default **300 วินาที**) คือเวลาที่ ASG รอให้ instance ใหม่ boot และ start application ก่อนเริ่มนับ health เพื่อไม่ให้ ASG terminate instance ที่ยัง bootstrap ไม่เสร็จทิ้งโดยเข้าใจผิด",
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
          "text": "เมื่อ scale in ASG ต้องเลือกว่าจะ terminate instance ตัวไหน **ลำดับแรกเสมอคือรักษาความสมดุลข้าม AZ** (เลือก AZ ที่มี instance มากที่สุด) แล้วจึงใช้ termination policy"
        },
        {
          "type": "paragraph",
          "text": "**Default termination policy** (ภายใน AZ นั้น): (1) instance ที่ใช้ **configuration เก่า** (launch configuration -> launch template คนละตัว -> launch template เวอร์ชันเก่าสุด) (2) ถ้ายังมีหลายตัว เลือกตัวที่ **ใกล้ billing hour ถัดไปที่สุด** (3) สุ่ม — สำหรับ mixed instances group จะดู purchase option (Spot/On-Demand) และ allocation strategy ก่อน"
        },
        {
          "type": "bulletList",
          "items": [
            "**Predefined policies**: `Default`, `AllocationStrategy`, `OldestLaunchTemplate`, `OldestLaunchConfiguration`, `ClosestToNextInstanceHour`, `NewestInstance`, `OldestInstance`",
            "**Scale-in protection** — instance ที่ protected จะไม่ถูกเลือก terminate ตอน scale in (แต่ยังถูกแทนที่ได้ถ้า unhealthy หรือถูก terminate เองด้วยมือ/Spot interruption)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "อยากให้ instance รุ่นเก่า (AMI/launch template เก่า) ถูกถอดออกก่อน -> `OldestLaunchTemplate` / default policy. อยากไล่ instance type เก่าออก -> `OldestInstance`. หลัง scale-out ที่ทดลอง config ใหม่และไม่อยากเก็บ -> `NewestInstance`"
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
          "text": "**Instance Refresh** ใช้ **อัปเดต instance ทั้งหมดใน ASG** ให้ตรงกับ **Launch Template ใหม่** (เช่น AMI ใหม่) แบบทยอยแทนที่ โดยกำหนด **minimum healthy percentage** ได้ และตั้ง **warm-up time** ให้ instance ใหม่พร้อมก่อนแทนตัวถัดไป"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้เมื่อ **แก้ Launch Template แล้ว** instance เดิมยังเป็นของเก่า (การแก้ template ไม่เปลี่ยน instance ที่รันอยู่)",
            "ต่างจาก scaling policy: ไม่ได้เปลี่ยนจำนวน แต่ **แทนที่ instance เดิม**"
          ]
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
          "body": "จำตัวเลข default ที่ออกบ่อย: **cooldown = 300s**, **health check grace period = 300s**, **deregistration delay = 300s (range 0-3600)**, **CLB = 1 cert**, **SNI = ALB/NLB only**. และจำว่า ASG จะ register/deregister instance กับ target group ให้อัตโนมัติเมื่อผูก ASG เข้ากับ load balancer",
          "title": "Tips สำหรับการสอบ"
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
      "q": "บริษัทค้าปลีกออนไลน์รันเว็บแอปแบบ stateless บน EC2 ตัวใหญ่ตัวเดียวใน AZ เดียว ช่วงแคมเปญ CPU เต็มและผู้ใช้เจอ error ทีมต้องการให้ระบบรองรับ traffic ที่เพิ่มขึ้นหลายเท่า และ **ยังให้บริการได้เมื่อ AZ ใด AZ หนึ่งล่มทั้ง AZ** โดยไม่ต้องมีคน failover เอง สถาปัตยกรรมใดตอบโจทย์ทั้งสองข้อ?",
      "options": [
        "เปลี่ยนเป็น instance type ที่ใหญ่ขึ้นและย้าย instance ไปอยู่หลัง ALB ที่เปิดใช้งาน cross-zone",
        "ทำ AMI และ EBS snapshot ของ instance เดิมไว้ใน AZ อื่น แล้วให้ CloudWatch alarm สั่ง launch ใหม่เมื่อ AZ ล่ม",
        "รัน instances หลายตัวใน Auto Scaling group ที่ครอบคลุมอย่างน้อย 2 AZ หลัง load balancer",
        "ผูก Elastic IP กับ instance ตัวใหญ่ แล้ว script ย้าย Elastic IP ไปยัง instance สำรองใน AZ อื่นเมื่อมีปัญหา"
      ],
      "answerIndex": 2,
      "explanation": "ทางออกคือ **horizontal scaling**: หลาย instance ใน ASG ที่กระจาย 2 AZ ขึ้นไปหลัง load balancer ซึ่งรองรับ traffic ที่เพิ่มและตัด AZ ที่ล่มออกจาก routing อัตโนมัติ · instance เดี่ยวที่ใหญ่ขึ้นยังเป็น single point of failure ต่อให้มี ALB (ALB ไม่ทำให้ instance เดียวทน AZ ล่ม) · AMI/snapshot + alarm launch ใหม่ใช้เวลานาน มี downtime และต้องมีขั้นตอนเพิ่ม ไม่ใช่การทน AZ ล่มแบบอัตโนมัติ · ย้าย Elastic IP ด้วย script เป็นการ failover แบบ manual-ish ที่ยังมี instance เดียวรับ traffic และไม่ scale"
    },
    {
      "q": "บริษัทประกันรันเว็บแอปบน EC2 หลายตัวใน private subnet หลัง ALB ที่อยู่ใน public subnet ทีม security พบว่า Security Group ของ EC2 เปิด port 80 จาก 0.0.0.0/0 อยู่ ต้องการให้ instance รับ HTTP traffic **เฉพาะที่ผ่าน ALB เท่านั้น** และไม่ต้องกลับมาแก้ rule ทุกครั้งที่ ALB scale หรือเปลี่ยน IP ของ node ควรตั้งค่าอย่างไร?",
      "options": [
        "ตั้ง inbound rule ของ EC2 Security Group โดยให้ source เป็น CIDR ของ public subnet ที่ ALB อยู่",
        "ตั้ง inbound rule ของ EC2 Security Group เป็น IP ของ ALB node ที่ resolve ได้จาก DNS name ในปัจจุบัน",
        "ปล่อย 0.0.0.0/0 ไว้ แล้วเพิ่ม NACL deny rule สำหรับทุก IP ที่ไม่ใช่ ALB ที่ระดับ subnet",
        "ตั้ง inbound rule ของ EC2 Security Group โดยให้ source เป็น Security Group ของ ALB"
      ],
      "answerIndex": 3,
      "explanation": "อ้างอิง **Security Group ของ ALB เป็น source** ใน inbound rule ของ EC2 ทำให้รับเฉพาะ traffic ที่มาจาก ALB และไม่ต้องแก้เมื่อ IP ของ ALB node เปลี่ยน · CIDR ของ public subnet อนุญาตทุก resource ใน subnet นั้น (ไม่ใช่เฉพาะ ALB) จึงกว้างเกินไป · IP ของ ALB node เปลี่ยนได้ตลอดเมื่อ scale (ALB ไม่มี IP คงที่) ต้องแก้ rule บ่อยซึ่งขัดเงื่อนไข · NACL ระบุ IP รายตัวและ stateless ไล่บล็อกไม่ครบ และไม่ใช่แนวทางที่แนะนำ"
    },
    {
      "q": "แอป e-commerce แยกเป็น microservice หลายตัว: `/users` กับ `/orders` รันบน EC2 คนละ target group และมีโดเมน `api.example.com` กับ `www.example.com` ที่ต้องส่งไป backend คนละชุด ทีมมี ACM certificate สำหรับทั้งสองโดเมน และต้องการใช้ **load balancer ตัวเดียว** ที่ route ตาม path และ hostname ได้ โดย terminate TLS ที่ load balancer ควรเลือกอะไร?",
      "options": [
        "Application Load Balancer ที่ใช้ listener rules แบบ path-based และ host-based",
        "Network Load Balancer ที่ใช้ TLS listener หลายตัวและ route ตาม port ของแต่ละบริการ",
        "Classic Load Balancer ที่ผูก instances ของทุกบริการและเลือก backend ตาม SNI ของ client",
        "Gateway Load Balancer ที่ส่ง traffic ผ่าน appliance ก่อนกระจายไปยัง target group ของแต่ละบริการ"
      ],
      "answerIndex": 0,
      "explanation": "**ALB** (Layer 7) route ตาม path, host header, query string, HTTP header ได้ใน load balancer เดียวด้วย listener rules และรองรับหลาย certificate ผ่าน SNI · NLB (Layer 4) ไม่เห็น path/host ของ HTTP ต้องแยก port หรือใช้ NLB หลายตัว · CLB ไม่มี path/host routing และ listener เดียวรองรับ certificate เดียว · GWLB ใช้ส่ง traffic ผ่าน virtual appliance (firewall/IDS) ไม่ใช่ตัว route ระดับ application"
    },
    {
      "q": "ทีมของสถาบันการเงินมีเว็บ `app.example.com` ที่ให้บริการบน ALB พอร์ต HTTP:80 และ HTTPS:443 (certificate จาก ACM) ข้อกำหนดใหม่ระบุว่าผู้ใช้ที่เข้าด้วย `http://` ต้องถูกส่งต่อไป HTTPS อัตโนมัติ โดย instance ต้องไม่เห็น request HTTP ใด ๆ เลย และทีมพัฒนาไม่อนุญาตให้แก้โค้ดแอป ควรตั้งค่าอย่างไรบน ALB?",
      "options": [
        "ตั้ง listener HTTP:80 ให้ forward ไป target group เดิม แล้วให้ web server ของแอปตอบ redirect เอง",
        "ตั้ง listener HTTP:80 ให้มี action แบบ redirect ไป HTTPS:443 ด้วย status code 301",
        "ตั้ง listener HTTP:80 ให้ใช้ fixed-response ที่ตอบข้อความแจ้งให้ผู้ใช้พิมพ์ URL แบบ HTTPS ใหม่",
        "ลบ listener HTTP:80 ออกจาก ALB แล้วให้ Route 53 alias ชี้เฉพาะ HTTPS ที่พอร์ต 443"
      ],
      "answerIndex": 1,
      "explanation": "ALB รองรับ action แบบ **redirect** ที่ listener (เช่น HTTP:80 → HTTPS:443 ด้วย 301) ทำงานที่ load balancer โดย request ไม่ถึง instance และไม่ต้องแก้โค้ด · forward ไป target group แล้วให้แอป redirect ต้องแก้โค้ด/config ของแอปและ instance ยังเห็น HTTP request · fixed-response ตอบข้อความคงที่ ไม่ใช่การพาผู้ใช้ไป HTTPS อัตโนมัติ · ลบ listener 80 ทำให้ผู้ใช้ที่พิมพ์ http:// เชื่อมต่อไม่ได้ (connection refused) ไม่ใช่การ redirect"
    },
    {
      "q": "บริษัทมี on-premises server ที่เชื่อมกับ VPC ผ่าน Direct Connect และต้องการให้ ALB กระจาย request ส่วนหนึ่งไปยัง server เหล่านั้นด้วย รวมถึงมี Lambda function ที่ต้องรับ request ของ path `/report` ด้วย ทีมต้องสร้าง target group ให้ถูกชนิดสำหรับทั้งสองกรณี ควรเลือก target type อย่างไร?",
      "options": [
        "ใช้ target type แบบ instance สำหรับ server on-premises และ target type แบบ Lambda function สำหรับ function",
        "ใช้ target type แบบ IP สำหรับทั้ง server on-premises และ Lambda function โดยระบุ IP ของ function",
        "ใช้ target type แบบ IP (private IP) สำหรับ on-premises และ target type แบบ Lambda สำหรับ function",
        "ใช้ target type แบบ Application Load Balancer สำหรับ on-premises และ target type แบบ instance สำหรับ Lambda"
      ],
      "answerIndex": 2,
      "explanation": "ALB target group รองรับ target type: **instance, IP, Lambda** เซิร์ฟเวอร์ on-premises ที่เข้าถึงผ่าน private connection ลงทะเบียนด้วย **private IP** (RFC 1918) ได้ ส่วน Lambda ใช้ target type แบบ Lambda function · instance target ใช้ได้เฉพาะ EC2 ที่มี instance ID ใน VPC ไม่ใช่ server on-premises · Lambda ไม่มี IP ให้ลงทะเบียน ต้องใช้ target type Lambda · target type ALB ใช้ได้เฉพาะ target group ของ NLB ที่ชี้ไปยัง ALB ไม่ใช่การลงทะเบียน on-premises server"
    },
    {
      "q": "แอป Java ที่อยู่หลัง ALB ต้องบันทึก IP ต้นทางของผู้ใช้เพื่อทำ geo-analytics แต่ access log ของ application server เห็นแต่ private IP ของ ALB node ทีมต้องการดึง IP จริงของ client **โดยไม่เปลี่ยนชนิด load balancer และไม่ต้องติดตั้ง agent เพิ่ม** ควรอ่านค่าจากที่ใด?",
      "options": [
        "HTTP header `X-Forwarded-Port` ที่ ALB ส่งต่อมาพร้อม request",
        "TCP source address ของ connection ที่ ALB ส่งมายัง target ตามที่ preserve ไว้",
        "header ของ Proxy Protocol v2 ที่เปิดไว้บน ALB เพื่อส่ง client IP ถึง target",
        "HTTP header `X-Forwarded-For` ที่ ALB ส่งต่อมาพร้อม request"
      ],
      "answerIndex": 3,
      "explanation": "ALB ปิดและเปิด connection ใหม่ไปยัง target จึงเห็น source เป็น IP ของ ALB และใส่ IP ของ client ใน header **`X-Forwarded-For`** (พร้อม `X-Forwarded-Proto` และ `X-Forwarded-Port`) · `X-Forwarded-Port` เก็บ port ที่ client เชื่อมต่อ ไม่ใช่ IP · TCP source IP ของ connection ที่ถึง target คือ IP ของ ALB ไม่ใช่ของ client · Proxy Protocol v2 ใช้กับ NLB ไม่ใช่ ALB (ALB ส่ง client IP ผ่าน `X-Forwarded-For`)"
    },
    {
      "q": "บริษัทเกมต้องให้ partner whitelist **IP address คงที่** ของ endpoint บริการ TCP ของ game server ซึ่งต้องรับ connection หลายล้านต่อวินาทีด้วย latency ต่ำมาก และ client ไม่ใช่เว็บเบราว์เซอร์ ทีมต้องการ load balancer ที่ผูก Elastic IP ต่อ AZ ได้ และ preserve source IP ของ client ไปถึง target ควรเลือกอะไร?",
      "options": [
        "Network Load Balancer พร้อม Elastic IP หนึ่งตัวต่อ AZ",
        "Application Load Balancer พร้อม Elastic IP ที่ associate กับ load balancer ตรง ๆ",
        "Application Load Balancer แล้วให้ partner whitelist DNS name ของ ALB แทน IP",
        "Gateway Load Balancer ที่ expose ผ่าน GWLB endpoint ใน VPC ของ partner"
      ],
      "answerIndex": 0,
      "explanation": "**NLB** (Layer 4) รับ TCP/UDP ปริมาณหลายล้าน request ต่อวินาที latency ต่ำ รองรับ **Elastic IP ต่อ AZ** (static IP) และ preserve client source IP · ALB ไม่รองรับ Elastic IP ผูกโดยตรง (IP ของ ALB เปลี่ยนได้) และเป็น Layer 7 · whitelist DNS name ไม่ได้เพราะ firewall ฝั่ง partner ส่วนใหญ่ทำงานตาม IP และ IP ของ ALB เปลี่ยนตามการ scale · GWLB ใช้สำหรับ transparent network appliance ไม่ใช่ endpoint ให้บริการแก่ partner"
    },
    {
      "q": "ทีม security ของบริษัทโทรคมนาคมต้อง deploy firewall และ IDS/IPS appliance จากผู้ผลิตภายนอกเพื่อตรวจ traffic ทุกอย่างก่อนถึงแอปใน VPC โดยต้องการให้ appliance **scale ได้ตามปริมาณ traffic** และทำหน้าที่เป็น transparent network gateway ที่ traffic ผ่านแบบไม่ถูกเปลี่ยนแปลง ควรใช้ load balancer ชนิดใด?",
      "options": [
        "Network Load Balancer ที่ใช้ TLS listener ส่งต่อ traffic ไปยัง target group ของ appliance",
        "Gateway Load Balancer ที่ส่ง traffic ไป appliance ด้วย GENEVE protocol บน port 6081",
        "Application Load Balancer ที่ route ตาม HTTP header ไปยัง target group ของ appliance",
        "Network Load Balancer ที่ใช้ TCP listener พร้อม preserve source IP ส่งไปยัง appliance"
      ],
      "answerIndex": 1,
      "explanation": "**Gateway Load Balancer** ทำงานที่ Layer 3 เป็น transparent gateway + load balancer ใช้กระจาย traffic ไปยัง virtual appliance (firewall, IDS/IPS, deep packet inspection) ด้วย **GENEVE port 6081** และ scale appliance ได้ · NLB TLS/TCP ส่งต่อ traffic แบบ proxy เป็น Layer 4 ไม่ทำหน้าที่ transparent inline inspection ของ IP packet · ALB เป็น Layer 7 รองรับเฉพาะ HTTP/HTTPS/gRPC ไม่รองรับ appliance แบบ inline"
    },
    {
      "q": "บริษัทมี **Network Load Balancer** ที่มี instance 6 ตัวใน AZ-a และ 2 ตัวใน AZ-b และทุก client มีโอกาสถูกส่งเข้า AZ ใดก็ได้เท่า ๆ กัน ทีมพบว่า instance ใน AZ-b รับ load หนักกว่าตัวใน AZ-a อย่างชัดเจน ต้องการให้ traffic กระจายเท่ากันทุก instance **โดยยอมรับค่าใช้จ่ายเพิ่มได้** ควรทำอย่างไร?",
      "options": [
        "ไม่ต้องทำอะไร เพราะ cross-zone เปิดเป็น default และไม่มีค่าใช้จ่ายสำหรับ NLB อยู่แล้ว",
        "เปลี่ยนเป็น ALB เพราะ NLB ไม่รองรับการกระจาย traffic ข้าม AZ ไม่ว่าจะตั้งค่าอย่างไร",
        "เปิด cross-zone load balancing บน NLB ซึ่งจะมีค่า inter-AZ data transfer",
        "เปิด sticky sessions แบบ source IP บน target group เพื่อให้ NLB กระจายโหลดได้สมดุลขึ้น"
      ],
      "answerIndex": 2,
      "explanation": "NLB มี **cross-zone load balancing ปิดเป็น default** ทำให้แต่ละ AZ รับ traffic เท่ากันแล้วกระจายให้ instance ใน AZ ตัวเอง จึงไม่สมดุลเมื่อจำนวน instance ต่างกัน เปิดเองได้และมี **ค่า inter-AZ data transfer** · ที่ default ของ NLB ไม่ได้เปิดและไม่ฟรี (ส่วน ALB เปิดเป็น default และไม่คิดค่า) · NLB รองรับ cross-zone แล้ว ไม่จำเป็นต้องเปลี่ยนเป็น ALB · sticky sessions ทำให้ client เกาะ target ตัวเดิม ไม่ได้ช่วยกระจายโหลดให้สมดุลระหว่าง AZ"
    },
    {
      "q": "ทีมมี Application Load Balancer ที่ target อยู่ใน 2 AZ จำนวน instance ไม่เท่ากัน (4 ตัวและ 2 ตัว) และ CFO กังวลว่าการเปิด cross-zone load balancing จะทำให้ค่า inter-AZ data transfer สูงขึ้น ทีมต้องการทราบพฤติกรรมเริ่มต้นของ ALB ก่อนตัดสินใจตั้งค่าเพิ่มหรือไม่ ข้อใดเกี่ยวกับ cross-zone load balancing ของ ALB ถูกต้อง?",
      "options": [
        "ปิดเป็น default ต้องเปิดเองและมีค่า inter-AZ data transfer เหมือนกับ NLB",
        "เปิดเป็น default แต่คิดค่า inter-AZ data transfer ตามปริมาณข้อมูลที่ข้าม AZ ไปยัง target",
        "ปิดเป็น default เมื่อสร้างผ่าน CLI และเปิดเป็น default เมื่อสร้างผ่าน Console เหมือน CLB",
        "เปิดเป็น default อยู่แล้ว และไม่มีค่า inter-AZ data transfer สำหรับ traffic ระหว่าง ALB กับ target"
      ],
      "answerIndex": 3,
      "explanation": "**ALB เปิด cross-zone load balancing เป็น default** (ปิดไม่ได้ในระดับ load balancer แต่ปิดที่ target group ได้) และไม่คิดค่า inter-AZ data transfer สำหรับ traffic ระหว่าง ALB และ target ในกรณีนี้ · NLB และ GWLB ปิดเป็น default และต้องจ่ายเมื่อเปิด จึงไม่เหมือน ALB · ALB ไม่คิดค่าข้าม AZ ส่วนนี้ · ความต่างระหว่าง CLI/Console เป็นพฤติกรรมของ CLB (เปิด default ผ่าน Console แต่ปิดผ่าน CLI) ไม่ใช่ ALB"
    },
    {
      "q": "บริษัท web hosting ให้บริการเว็บไซต์ของลูกค้า 20 โดเมน โดยแต่ละโดเมนมี SSL certificate ของตัวเองที่ออกผ่าน ACM ปัจจุบันใช้ Classic Load Balancer ที่รองรับได้เพียงหนึ่ง certificate ต่อ listener ทำให้ต้องมี CLB จำนวนมาก ผู้จัดการต้องการรวมทุกโดเมนไว้หลัง load balancer **ตัวเดียว** เพื่อลดภาระการดูแล ควรทำอย่างไร?",
      "options": [
        "ย้ายไปใช้ ALB และเพิ่ม certificate ของทุกโดเมนใน listener ให้ SNI เลือกตาม hostname",
        "คงใช้ CLB และอัปโหลด certificate ของทั้ง 20 โดเมนไว้ใน HTTPS listener เดียวกัน",
        "ย้ายไปใช้ Gateway Load Balancer เพื่อ terminate TLS แล้วเลือก certificate ตาม hostname",
        "ใช้ CLB 20 ตัวตัวละหนึ่งโดเมน แล้วให้ Route 53 weighted routing กระจายไปยังแต่ละตัว"
      ],
      "answerIndex": 0,
      "explanation": "**ALB รองรับ SNI** (Server Name Indication) จึงผูกหลาย certificate ไว้ใน listener เดียวและเลือก certificate ตาม hostname ที่ client ส่งมา ใช้ load balancer เดียวได้ (โควตา default 25 certificate ต่อ ALB ขอเพิ่มได้) (NLB ก็รองรับ SNI แต่ CLB ไม่รองรับ) · CLB รองรับ 1 certificate ต่อ listener · GWLB ไม่ terminate TLS และไม่เกี่ยวกับ certificate ของเว็บ · CLB 20 ตัวคือสิ่งที่ปัจจุบันเป็นปัญหา และ Route 53 weighted ไม่ใช่การเลือก certificate ตาม hostname"
    },
    {
      "q": "ผู้ใช้ shopping cart ของเว็บ e-commerce หลัง ALB ถูกสลับไปคนละ instance ในแต่ละ request จึงเจอตะกร้าว่างและต้อง login ใหม่เป็นระยะ session เก็บอยู่ใน memory ของแต่ละ instance และทีมยังแก้โค้ดไม่ได้ในเร็ว ๆ นี้ ต้องการให้ client เดิมถูกส่งไป instance เดิมต่อเนื่องภายใน 1 ชั่วโมง **โดยไม่แก้โค้ดแอป** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด cross-zone load balancing ที่ ALB เพื่อให้ client เดิมถูกส่งไป instance เดิมเสมอ",
        "เปิด stickiness ที่ target group ด้วย load balancer generated cookie ที่มี duration 1 ชั่วโมง",
        "เปลี่ยน routing algorithm ของ target group เป็น least outstanding requests เพื่อให้ session คงที่",
        "ตั้ง deregistration delay ของ target group เป็น 3600 วินาที เพื่อให้ session อยู่กับ instance เดิม"
      ],
      "answerIndex": 1,
      "explanation": "**Stickiness (session affinity)** ที่ target group ใช้ cookie (`AWSALB`) ผูก client กับ target ตัวเดิมตามช่วงเวลาที่กำหนด (1 วินาที - 7 วัน) ไม่ต้องแก้โค้ด · cross-zone load balancing เกี่ยวกับการกระจาย traffic ข้าม AZ ไม่เกี่ยวกับการผูก client กับ target · least outstanding requests เลือก target ที่มี request ค้างน้อยสุด ซึ่งอาจเปลี่ยน target ทุก request ทำให้ session ย้ายได้มากขึ้น · deregistration delay เป็นเวลารอ in-flight request ตอนถอด target ไม่เกี่ยวกับ stickiness"
    },
    {
      "q": "แอป e-commerce ใช้ ALB sticky sessions เพื่อเก็บ session ไว้ใน memory ของแต่ละ instance แต่เกิด 2 ปัญหา: ผู้ใช้ที่ทำรายการหนัก ๆ ทำให้บาง instance รับ load สูงกว่าตัวอื่นมาก และเมื่อ instance ล่ม ผู้ใช้ที่ผูกกับตัวนั้นเสีย session ทั้งหมด ทีมต้องการ **แก้ปัญหาทั้งสองที่ต้นเหตุ** ตามแนวทางที่ดีกว่าการพึ่ง stickiness ควรทำอย่างไร?",
      "options": [
        "เก็บ session ใน EBS volume ของแต่ละ instance และ snapshot ทุกนาทีเพื่อกู้คืนเมื่อ instance ล่ม",
        "เก็บ session ใน Instance Store ของแต่ละ instance เพื่อให้อ่านเขียนเร็วขึ้นและลด load",
        "ย้าย session ไปเก็บใน ElastiCache หรือ DynamoDB ที่ทุก instance เข้าถึงร่วมกัน แล้วปิด stickiness",
        "เพิ่ม duration ของ stickiness cookie เป็น 7 วัน เพื่อให้ client ผูกกับ instance เดิมนานขึ้น"
      ],
      "answerIndex": 2,
      "explanation": "แนวทางมาตรฐานคือทำให้แอปเป็น **stateless** โดยเก็บ session ใน shared store เช่น **ElastiCache (Redis)** หรือ **DynamoDB** ทุก instance อ่านได้ ทำให้ load กระจายสม่ำเสมอและ instance ล่มก็ไม่เสีย session · EBS ต่อ instance ยังเป็น state ผูกกับเครื่องนั้น (และ snapshot ทุกนาทีไม่ใช่วิธีกู้ session) · Instance Store ยิ่งเสี่ยงเพราะหายเมื่อ instance หยุด · เพิ่ม duration ของ cookie ทำให้ผูกนานขึ้น ปัญหาเดิมแย่ลง"
    },
    {
      "q": "ทีม DevOps ของบริษัทค้าปลีก deploy เวอร์ชันใหม่ด้วยการ deregister instances ออกจาก target group ทั้งหมดก่อน แล้วค่อย register กลับหลังติดตั้งเสร็จ ในช่วงที่ deploy ผู้ใช้เห็น **503 Service Unavailable** จาก ALB ทันที ขณะที่ CloudWatch ไม่มีสัญญาณว่าแอปตอบช้า ทีมควรตีความอาการและแก้ไขอย่างไร?",
      "options": [
        "target ตอบกลับด้วยรูปแบบผิด ให้แก้ response header ของแอปให้เป็น HTTP/1.1 ที่ถูกต้อง",
        "target ตอบไม่ทันเวลา ให้เพิ่ม idle timeout ของ ALB เป็นค่าที่สูงขึ้น",
        "ปัญหามาจากฝั่ง client ให้ตรวจ request ที่ browser ส่งว่าถูกต้องตาม HTTP spec หรือไม่",
        "target group ไม่มี registered target ที่พร้อมรับ traffic ให้ register instances กลับและหลีกเลี่ยงการถอดทั้งหมดพร้อมกัน"
      ],
      "answerIndex": 3,
      "explanation": "**503** จาก ALB มักแปลว่า **target group ไม่มี registered target เลย** ซึ่งตรงกับการถอดทุก instance ระหว่าง deploy ควรใช้ rolling deploy ที่เหลือ target รับ traffic ตลอด · response ผิดรูปแบบจาก target ให้ **502 Bad Gateway** · target ตอบไม่ทันจนเกิน idle timeout ให้ **504 Gateway Timeout** · ปัญหาฝั่ง client จะเป็น **4xx** ไม่ใช่ 503"
    },
    {
      "q": "บริษัทรัน container หลาย task ของ service เดียวกันบน **EC2 instance เพียงตัวเดียว** ผ่าน ECS (EC2 launch type) ทุก task ฟัง container port 8080 เหมือนกัน และต้องการให้ทุก task รับ traffic ผ่าน load balancer โดยไม่ชนกันที่ host port ทีมไม่ต้องการแก้ port ใน task definition ทีละ task ควรใช้ load balancer และกลไกใด?",
      "options": [
        "Application Load Balancer ร่วมกับ dynamic port mapping โดยตั้ง host port เป็น 0",
        "Network Load Balancer ร่วมกับ target ชนิด IP และตั้ง host port เป็น 8080 ให้ทุก task",
        "Classic Load Balancer ที่ register instance ด้วย port เดียว แล้วให้ ECS สลับ task ที่ฟัง port นั้น",
        "ALB โดยกำหนด static host port คนละค่าให้แต่ละ task ผ่าน task definition หลายฉบับ"
      ],
      "answerIndex": 0,
      "explanation": "**ALB + dynamic port mapping** (host port = 0) ให้ ECS กำหนด host port สุ่มให้แต่ละ task แล้ว register `instance:port` เข้า target group อัตโนมัติ ทำให้หลาย task บน instance เดียวรับ traffic ได้โดยไม่ชน · NLB + host port เดียวกัน (8080) ชนกันที่ host · CLB register ได้เพียง port เดียวต่อ instance จึงรองรับหลาย task ที่ port ต่างกันไม่ได้ (CLB ไม่รองรับ dynamic port mapping) · static host port ต่างกันต้องแก้ task definition ทีละตัว ซึ่งขัดข้อกำหนด"
    },
    {
      "q": "แอป e-commerce มี request ที่ใช้เวลาประมวลผลต่างกันมาก (report ใช้หลายวินาที ส่วน health ping ใช้เสี้ยววินาที) ทำให้บาง instance มีคิว request ค้างยาวทั้งที่ ALB กระจายแบบ round robin เท่า ๆ กัน ทีมต้องการให้ ALB ส่ง request ถัดไปไปยัง target ที่ **ว่างที่สุดตอนนั้น** โดยไม่เปลี่ยนชนิด load balancer ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน routing algorithm ของ target group เป็น flow hash ให้กระจายตาม hash ของ connection",
        "เปลี่ยน routing algorithm ของ target group เป็น least outstanding requests",
        "เปิด sticky sessions เพื่อให้ client ที่ส่ง request หนักไปเกาะ instance เดิมโดยตรง",
        "ปิด cross-zone load balancing เพื่อให้แต่ละ ALB node กระจายเฉพาะ target ใน AZ ของตัวเอง"
      ],
      "answerIndex": 1,
      "explanation": "ALB target group รองรับ algorithm แบบ **least outstanding requests** ที่ส่ง request ไปยัง target ที่มี request ค้างน้อยที่สุด เหมาะกับ request ที่ใช้เวลาต่างกัน (default คือ round robin) · flow hash เป็น algorithm ของ NLB ไม่ใช่ ALB · sticky sessions ทำให้ client เกาะ instance เดิม ยิ่งทำให้ load เอียง · ปิด cross-zone ทำให้การกระจายไม่สมดุลตามจำนวน target ต่อ AZ ไม่ช่วยเลือกตัวที่ว่างที่สุด"
    },
    {
      "q": "ทีม deploy เวอร์ชันใหม่ของระบบดาวน์โหลดไฟล์ โดย deregister instance เดิมออกจาก target group ของ ALB พบว่ามี request ดาวน์โหลดไฟล์ขนาดใหญ่ที่ใช้เวลาถึง 20 นาที ถูกตัด connection หลังจากประมาณ 5 นาที ทีมต้องการให้ request ที่กำลังทำงานอยู่เสร็จก่อนถอด instance จริง **โดยไม่ส่ง request ใหม่ไปที่ instance นั้น** ควรปรับอะไร?",
      "options": [
        "ตั้ง deregistration delay เป็น 0 เพื่อให้ ALB รอ request เดิมจนเสร็จอัตโนมัติ",
        "เพิ่ม health check grace period ของ ASG เป็น 1,800 วินาที เพื่อให้ instance ไม่ถูกตัดจนกว่าจะเสร็จ",
        "เพิ่ม deregistration delay ของ target group ให้มากกว่า 20 นาที (ตั้งได้สูงสุด 3,600 วินาที)",
        "เพิ่ม default cooldown ของ ASG เป็น 1,800 วินาที เพื่อไม่ให้ instance ถูก terminate ระหว่างนั้น"
      ],
      "answerIndex": 2,
      "explanation": "**Deregistration delay** (connection draining) คือเวลาที่ ALB รอให้ in-flight request เสร็จหลัง deregister (default 300 วินาที = 5 นาที ซึ่งตรงกับอาการที่ถูกตัด) ตั้งได้ 0-3,600 วินาที โดย ALB หยุดส่ง request ใหม่ให้ target นั้น · ตั้งเป็น 0 คือไม่รอเลย ตัด connection ทันที · health check grace period เป็นเวลารอก่อนเริ่มตรวจ health ของ instance **ใหม่** ไม่เกี่ยวกับ instance ที่ถูกถอด · cooldown ควบคุมระยะห่างระหว่าง scaling activity ไม่ได้ป้องกัน request ค้าง"
    },
    {
      "q": "ทีมวิศวกรรมของบริษัทแอปจองตั๋วใช้ Auto Scaling group ที่ผูกกับ Launch Configuration ปัจจุบันต้องการลดค่าใช้จ่ายด้วยการใช้ **ทั้ง On-Demand และ Spot** ใน ASG เดียวกัน พร้อมระบุ instance type หลายแบบเพื่อเพิ่มโอกาสได้ capacity ควรทำอย่างไร?",
      "options": [
        "คง Launch Configuration และเพิ่ม instance type หลายแบบพร้อมเลือก purchase option เป็น Spot บางส่วน",
        "สร้าง Launch Configuration สองตัวในกลุ่มเดียวกัน ตัวหนึ่งเป็น On-Demand อีกตัวเป็น Spot",
        "คง Launch Configuration แล้วเปิด versioning เพื่อสลับระหว่าง Spot และ On-Demand ตามความต้องการ",
        "สร้าง Launch Template และตั้ง ASG ให้ใช้ mixed instances policy"
      ],
      "answerIndex": 3,
      "explanation": "**Launch Template** รองรับหลาย instance type, Spot + On-Demand ผสม (mixed instances policy), versioning และฟีเจอร์ใหม่ ๆ · Launch Configuration เป็นของเก่า (ไม่รองรับ mixed instances policy, versioning และฟีเจอร์ใหม่ และ AWS แนะนำให้เลิกใช้) · ASG ผูกกับ Launch Configuration ได้ตัวเดียวเท่านั้น จึงสร้างสองตัวในกลุ่มเดียวไม่ได้ · Launch Configuration ไม่มี versioning และแก้ไขไม่ได้หลังสร้าง"
    },
    {
      "q": "เว็บไซต์ข่าวมี CPU เฉลี่ยที่เปลี่ยนไปตามช่วงเวลาของวัน ทีมต้องการ scaling policy ที่ **ตั้งค่าง่ายที่สุด** โดยรักษา average CPU ของ ASG ไว้ใกล้ 50% และไม่ต้องตั้ง threshold หรือจัดการ alarm เองทั้ง scale out และ scale in ควรเลือก policy ใด?",
      "options": [
        "Target tracking scaling policy ที่ตั้ง metric `ASGAverageCPUUtilization` เป็น 50",
        "Step scaling policy ที่ผูก CloudWatch alarm ของ CPU และกำหนดจำนวน instance ที่เพิ่มในแต่ละช่วง",
        "Simple scaling policy ที่ผูก alarm CPU ตัวเดียวและรอ cooldown ก่อนทำซ้ำ",
        "Scheduled scaling ที่ปรับ min/max/desired ตามช่วงเวลาที่เคยพบว่า CPU สูง"
      ],
      "answerIndex": 0,
      "explanation": "**Target tracking** เหมือนตั้ง thermostat: ระบุ metric และค่าเป้าหมาย (เช่น `ASGAverageCPUUtilization` = 50) แล้ว ASG สร้างและจัดการ alarm ให้ทั้ง scale out/in เอง · Step scaling ต้องสร้าง alarm และกำหนด step เอง · Simple scaling ต้องมี alarm และรอ cooldown ระหว่าง action ตั้งค่ายุ่งกว่าและตอบสนองช้ากว่า · Scheduled ไม่ตอบสนองต่อ CPU จริง แต่ปรับตามเวลา"
    },
    {
      "q": "ร้านค้าออนไลน์รู้จากสถิติหลายเดือนว่าทุกวันศุกร์เวลา 17:00 น. traffic จะพุ่งสูงทันทีและลดลงหลัง 22:00 น. เป็นรูปแบบเดิมทุกสัปดาห์ และ instance ใหม่ใช้เวลา warm-up นาน ทีมต้องการเพิ่ม capacity **ล่วงหน้าตามเวลาที่ระบุไว้แน่นอน** ก่อน traffic มาถึง และกำหนดเองได้ทั้ง min/max/desired ควรใช้ scaling แบบใด?",
      "options": [
        "Predictive scaling ที่ใช้ ML forecast จาก historical load แล้วสร้าง schedule ให้โดยอัตโนมัติ",
        "Scheduled scaling แบบ recurring schedule ที่ปรับ min/max/desired ตามวันและเวลา",
        "Target tracking ที่รักษา `ALBRequestCountPerTarget` ให้คงที่เมื่อ traffic เริ่มมา",
        "Step scaling ที่เพิ่ม instance เป็นขั้นตามขนาดที่ CloudWatch alarm ถูก breach"
      ],
      "answerIndex": 1,
      "explanation": "เมื่อรู้เวลาแน่นอนล่วงหน้า **Scheduled scaling** (recurring) ปรับ min/max/desired ตามเวลาที่ระบุได้ ตรงกับ 'ตามเวลาที่ระบุแน่นอน' และ capacity พร้อมก่อน traffic มา · Predictive scaling ให้ ML คาดการณ์เอง ไม่ใช่ผู้ใช้กำหนดเวลาเอง จึงไม่ตรงกับข้อกำหนด 'ระบุแน่นอน' · target tracking และ step scaling เป็น reactive: ทำงานหลัง metric/alarm เปลี่ยน instance จึงมาช้ากว่า traffic เมื่อ warm-up นาน"
    },
    {
      "q": "บริการ video processing ของบริษัทสื่อมี load เป็นรอบรายสัปดาห์ที่เปลี่ยนเล็กน้อยทุกสัปดาห์ และจุดพีคไม่ตรงเวลาเป๊ะ ทีมต้องการให้ระบบ **มี capacity พร้อมก่อนช่วงพีคมาถึง** โดยไม่ต้องกำหนดเวลาหรือสร้าง alarm เอง ควรเลือกอะไร?",
      "options": [
        "Scheduled scaling แบบ recurring ที่กำหนดเวลาเริ่มและสิ้นสุดตายตัวต่อสัปดาห์",
        "Target tracking ที่ตั้ง average network in เป็นเป้าหมายแล้วให้ AWS ปรับ capacity ตามจริง",
        "Predictive scaling ที่ใช้ machine learning forecast จาก historical load",
        "Step scaling ที่ผูก CloudWatch alarm หลายระดับเพื่อเพิ่ม instance เป็นขั้นตามความรุนแรง"
      ],
      "answerIndex": 2,
      "explanation": "**Predictive scaling** วิเคราะห์ load ย้อนหลัง (อย่างน้อย 24 ชั่วโมง) ด้วย ML เพื่อ forecast และเพิ่ม capacity **ล่วงหน้า** ให้ตาม pattern ที่เป็นรอบ ตรงโจทย์ · Scheduled ต้องกำหนดเวลาเอง และเวลาพีคไม่ตรงเป๊ะจึงพลาดง่าย · target tracking และ step scaling เป็นแบบ reactive ตอบสนองหลัง metric เปลี่ยน ไม่ได้เตรียมล่วงหน้า"
    },
    {
      "q": "ทีมของบริษัท SaaS ต้องการให้ ASG ของ worker ปรับจำนวนตาม **จำนวนงานค้างใน queue ภายในแอป** ซึ่งเป็นค่าที่แอปรู้เองและไม่ใช่ metric สำเร็จรูปของ AWS ต้องการใช้บริการของ AWS ล้วน ๆ ตามลำดับขั้นที่ถูกต้องเพื่อให้ ASG scale ตาม metric นี้ ควรทำอย่างไร?",
      "options": [
        "ใช้ Target tracking กับ `ASGAverageCPUUtilization` แทน เพราะ CPU สะท้อนจำนวนงานค้างใน queue ของแอปได้ตรงที่สุด",
        "สร้าง CloudWatch alarm บน metric ชื่อที่ยังไม่มีข้อมูล แล้วให้ AWS สร้าง custom metric ให้อัตโนมัติ",
        "ใช้ scheduled scaling ปรับ desired capacity ตามค่าคิวที่ผู้ดูแลอ่านจากแอปทุกชั่วโมง",
        "ให้แอปเรียก `PutMetricData` ส่ง custom metric เข้า CloudWatch แล้วสร้าง alarm และผูกกับ scaling policy ของ ASG"
      ],
      "answerIndex": 3,
      "explanation": "ASG scale ตาม CloudWatch metric/alarm ได้ ดังนั้นลำดับที่ถูกคือ แอปส่ง **custom metric ด้วย `PutMetricData`** → สร้าง **CloudWatch alarm** บน metric นั้น → ผูกเป็น trigger ของ **scaling policy** (หรือใช้ target tracking กับ custom metric) · CPU ไม่ใช่ตัวแทนของจำนวนงานค้างใน queue ภายในแอป จึงไม่ตรงกับ metric ที่ต้อง scale ตาม · alarm จะสร้าง custom metric ให้เองไม่ได้ ต้องมีข้อมูลที่ส่งเข้ามาเอง · scheduled scaling ตามเวลา ไม่ตอบสนองต่อค่าคิวจริง"
    },
    {
      "q": "แอปของบริษัทประกันที่อยู่หลัง ALB เจอ error เป็นระยะ ๆ ในช่วงที่ ASG launch instance ใหม่ เพราะ ASG ใช้ ELB health check และมองว่า instance ใหม่ unhealthy แล้ว terminate ทิ้งก่อนที่แอปจะ start เสร็จ เนื่องจาก User Data ติดตั้งนานประมาณ 7 นาที ทีมต้องการให้ instance ใหม่มีเวลาเพียงพอ **โดยยังคงตรวจ health ระดับ application ไว้** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม health check grace period ของ ASG ให้ยาวกว่าเวลา bootstrap เช่น 600 วินาที",
        "เปลี่ยน health check type ของ ASG กลับเป็น EC2 status checks เพื่อไม่ให้ตรวจระดับ application",
        "เพิ่ม default cooldown ของ ASG เป็น 600 วินาที เพื่อไม่ให้ ASG launch instance ใหม่ขณะ bootstrap",
        "เพิ่ม deregistration delay ของ target group เป็น 600 วินาที เพื่อให้ ALB รอ instance ที่ยังไม่พร้อม"
      ],
      "answerIndex": 0,
      "explanation": "**Health check grace period** คือเวลาที่ ASG รอก่อนเริ่มตรวจ health ของ instance ที่เพิ่ง launch (default 300 วินาทีเมื่อสร้างผ่าน console แต่ 0 เมื่อสร้างผ่าน CLI/SDK) ตั้งให้ยาวกว่าเวลา bootstrap (7 นาที = 420 วินาที) จึงตั้ง 600 วินาทีได้ และยังตรวจระดับ application ต่อไป · EC2 status checks ตรวจเฉพาะ hardware/OS ไม่ตรวจ application ซึ่งขัดกับเงื่อนไข · cooldown ควบคุมระยะห่างของ scaling activity ไม่เกี่ยวกับการตรวจ health · deregistration delay ใช้ตอนถอด target ออก ไม่ใช่ตอน register instance ใหม่"
    },
    {
      "q": "เว็บแอปของบริษัทค้าปลีกรันใน ASG ที่ผูกกับ target group ของ ALB วันหนึ่ง process ของแอปบน instance ตัวหนึ่ง hang และไม่ตอบ HTTP แต่ instance ยัง running และผ่าน EC2 status checks ปกติ ALB รายงาน target นั้นเป็น unhealthy แล้ว แต่ ASG ไม่ replace instance นั้นเลยเพราะใช้ค่า default อยู่ ทีมต้องการให้ **ASG replace instance ที่ application ตายอัตโนมัติ** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม health check grace period ของ ASG เป็น 3,600 วินาที เพื่อให้ ASG ตรวจสอบนานขึ้น",
        "เปิดใช้ ELB health check type บน ASG ที่ผูก target group ไว้",
        "ตั้ง ALB health check path ให้ถี่ขึ้นและ threshold ต่ำลง เพื่อให้ ALB ถอด target ออกเร็วขึ้น",
        "ตั้ง deregistration delay ของ target group เป็น 0 เพื่อให้ ASG ถอด instance ทันที"
      ],
      "answerIndex": 1,
      "explanation": "ค่า default ของ ASG ใช้ **EC2 health check** (ตรวจสถานะของ instance) ซึ่งไม่เห็นว่า application ค้าง ต้องเปิด **ELB health check** เพื่อให้ ASG ถือว่า instance ที่ ALB รายงาน unhealthy เป็น unhealthy แล้ว terminate/replace ให้ · grace period แค่เลื่อนเวลาเริ่มตรวจสำหรับ instance ใหม่ ไม่เปลี่ยนชนิด health check · ปรับความถี่ health check ของ ALB ทำให้ ALB ถอด target เร็วขึ้นแต่ ASG ยังไม่ replace instance เพราะยังใช้ EC2 health check · deregistration delay เป็นการรอ in-flight request ตอนถอดออกจาก target group"
    },
    {
      "q": "ระบบประมวลผลคำสั่งซื้อของบริษัทค้าปลีกรันบน instance ใน ASG ที่เก็บ log ชั่วคราวไว้ในดิสก์ก่อนส่งไป S3 ทีมต้องการให้ instance มีเวลาอัปโหลด log ที่ค้างอยู่ไปยัง S3 ให้เสร็จก่อนที่ ASG จะ terminate ตอน scale in และ instance **ไม่ถูกลบจนกว่าจะส่งเสร็จ** ควรใช้อะไร?",
      "options": [
        "Lifecycle hook ที่ transition Pending:Wait ที่พัก instance ก่อนเข้าสู่ InService",
        "Scale-in protection บน instance ที่ป้องกันไม่ให้ instance ถูกเลือก terminate เลยระหว่าง scale in",
        "Lifecycle hook ที่ transition Terminating:Wait เพื่อพัก instance ก่อน terminate จนกว่าจะส่งสัญญาณ complete",
        "Deregistration delay ของ target group ที่ให้ ALB รอ request ค้างก่อนถอด target ออก"
      ],
      "answerIndex": 2,
      "explanation": "**Lifecycle hook** ที่ `Terminating:Wait` พัก instance ในสถานะ wait ก่อน terminate เพื่อให้รัน script (เช่น ส่ง log ไป S3) แล้วส่ง `complete-lifecycle-action` จึงค่อย terminate · `Pending:Wait` ทำงานตอน launch (ก่อน InService) ไม่ใช่ตอน terminate · scale-in protection ทำให้ instance ไม่ถูกเลือก terminate เลย ไม่ใช่การพักเพื่อทำงานก่อนถูกลบ · deregistration delay รอเฉพาะ in-flight request ของ ALB ไม่ใช่งานของ instance เอง"
    },
    {
      "q": "บริษัทมี ASG ที่ใช้ Launch Template v1 และผู้ดูแลเพิ่ง publish v2 ที่ใช้ AMI ใหม่ พร้อมตั้ง ASG ให้ใช้ `$Latest` แต่พบว่า instance เดิมทั้งหมดยังรันบน AMI เก่าเพราะ ASG ใช้ template ใหม่กับ instance ที่ launch ต่อไปเท่านั้น ทีมต้องการแทนที่ instance เดิมทั้งหมดเป็น AMI ใหม่แบบทยอย โดย **รักษา instance ที่ healthy ไว้อย่างน้อย 90%** ตลอดการเปลี่ยน ควรทำอย่างไร?",
      "options": [
        "ปรับ desired capacity ขึ้นแล้วลง เพื่อให้ ASG ทยอยแทนที่ instance เก่าตามนโยบาย termination",
        "ตั้ง scheduled scaling ลด desired เป็น 0 แล้วเพิ่มกลับเพื่อ launch ด้วย template ใหม่ทั้งหมด",
        "เปิด scale-in protection บน instance เก่าเพื่อให้ ASG เปลี่ยนมาใช้ template ใหม่",
        "เริ่ม Instance Refresh โดยกำหนด MinHealthyPercentage เป็น 90"
      ],
      "answerIndex": 3,
      "explanation": "**Instance Refresh** แทนที่ instance ใน ASG ทยอยเป็น batch ตาม launch template/AMI ใหม่ และกำหนด **MinHealthyPercentage** (เช่น 90) เพื่อรักษา capacity ที่ healthy ระหว่างการเปลี่ยน · การปรับ desired ขึ้น-ลงไม่มีกลไกรับประกันสัดส่วน healthy ขั้นต่ำและต้องควบคุมจำนวนเองทุกขั้น ต่างจาก Instance Refresh ที่กำหนด MinHealthyPercentage=90 ได้ · ลด desired เป็น 0 ทำให้ไม่มี instance healthy เลย (downtime) · scale-in protection ไม่ทำให้เกิดการแทนที่เลย"
    },
    {
      "q": "ทีมกำลังทำ Instance Refresh เพื่อเปลี่ยน AMI ของ ASG ที่รับ traffic production และต้องการให้ระบบ **ย้อนกลับไปใช้ config เดิมโดยอัตโนมัติ** หาก error rate ของแอปที่วัดจาก CloudWatch สูงเกินเกณฑ์ระหว่างที่กำลังแทนที่ instance ควรตั้งค่าอะไรกับ Instance Refresh?",
      "options": [
        "เปิด auto rollback โดยผูก CloudWatch alarms กับ Instance Refresh",
        "ตั้ง checkpoints ที่ 50% และ 100% เพื่อให้ ASG ย้อนกลับเองเมื่อ error rate สูงที่ checkpoint",
        "ตั้ง skip matching เพื่อให้ ASG ข้าม instance ที่ใช้ AMI ใหม่แล้วล้มเหลวและกลับ AMI เดิมให้",
        "ลด MinHealthyPercentage เป็น 0 เพื่อให้ ASG ถอยกลับ config เดิมเมื่อพบ instance ที่ไม่ healthy"
      ],
      "answerIndex": 0,
      "explanation": "Instance Refresh รองรับ **auto rollback** ที่ผูกกับ **CloudWatch alarms**: ถ้า alarm เข้าสู่ ALARM ระหว่าง refresh ระบบจะ rollback ไปใช้ config เดิมให้อัตโนมัติ · **checkpoints** แค่หยุดพักที่เปอร์เซ็นต์ที่กำหนดเพื่อให้ตรวจสอบ ไม่ rollback เอง · **skip matching** ข้ามการแทนที่ instance ที่ config ตรงกับเป้าหมายอยู่แล้ว ไม่เกี่ยวกับ rollback · MinHealthyPercentage กำหนด capacity ขั้นต่ำระหว่าง refresh ตั้งเป็น 0 ยิ่งเสี่ยงและไม่ย้อนกลับ"
    },
    {
      "q": "ASG ของบริการ checkout ครอบคลุม 2 AZ โดยมี instance ใน AZ-a จำนวน 5 ตัวและ AZ-b จำนวน 3 ตัว (ทั้งหมดใช้ launch template เวอร์ชันเดียวกัน) เมื่อ CloudWatch alarm สั่ง scale in ลง 1 ตัว ทีมงุนงงว่า ASG จะ terminate instance ตัวไหน เมื่อใช้ **default termination policy** ข้อใดถูกต้อง?",
      "options": [
        "เลือก instance ที่เก่าที่สุดจากทั้ง 8 ตัวก่อน โดยไม่คำนึงถึงความสมดุลระหว่าง AZ",
        "เลือก AZ ที่มี instance มากที่สุดก่อน (AZ-a) แล้วใช้เกณฑ์ของ default policy เลือกตัวภายใน AZ นั้น",
        "เลือก instance ที่ใกล้รอบ billing hour ถัดไปที่สุดจากทั้ง 8 ตัวก่อนจะพิจารณา AZ",
        "เลือกแบบสุ่มจากทุก instance เพราะ default policy ไม่พิจารณา AZ"
      ],
      "answerIndex": 1,
      "explanation": "Default termination policy ทำงานเป็นลำดับ: (1) เลือก **AZ ที่มี instance มากที่สุด** เพื่อรักษาความสมดุลข้าม AZ (2) ใน AZ นั้น ดู instance ที่ใช้ launch template/configuration เก่ากว่า (3) แล้วเลือกตัวที่ใกล้รอบ billing hour ถัดไป · การเลือก instance เก่าสุดทั้งกลุ่มข้ามไปโดยไม่ดู AZ ผิดลำดับ · การดู billing hour ก่อน AZ ผิดลำดับ · default policy ไม่ได้สุ่ม และให้ความสำคัญกับ AZ balance เป็นอันดับแรก"
    },
    {
      "q": "ทีมเพิ่งทดลอง launch template เวอร์ชันใหม่ใน ASG ที่รับ traffic production และต้องการให้ตอน scale in **ตัวทดลองที่เพิ่ง launch ถูกถอดก่อนตัวเดิมที่เสถียร** โดยไม่ต้องไล่ terminate เอง ควรกำหนด termination policy ใด?",
      "options": [
        "OldestInstance",
        "OldestLaunchTemplate",
        "NewestInstance",
        "ClosestToNextInstanceHour"
      ],
      "answerIndex": 2,
      "explanation": "**NewestInstance** เลือก terminate instance ที่ launch ล่าสุดก่อน เหมาะเมื่อต้องการทดสอบ launch configuration/template ใหม่แล้วเก็บ instance เดิมไว้ · ASG รักษาสมดุล AZ ก่อนเสมอ แล้วจึงใช้ termination policy ภายใน AZ ที่ไม่สมดุล · OldestInstance เลือกตัวเก่าที่สุดก่อน ตรงกันข้าม จึงจะลบ instance เสถียรทิ้ง · OldestLaunchTemplate เลือก instance ที่ใช้ launch template เก่าที่สุดก่อน ซึ่งจะลบตัวเดิมที่เสถียรและเก็บตัวทดลองไว้ · ClosestToNextInstanceHour เลือกตามรอบ billing hour เพื่อประหยัดค่าใช้จ่าย ไม่ได้ดูความใหม่ของ instance"
    }
  ]
};

export default topic;
