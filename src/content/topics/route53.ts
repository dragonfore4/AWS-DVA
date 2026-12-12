import type { Topic } from "../types";

const topic: Topic = {
  "slug": "route53",
  "no": "06",
  "title": "Route 53",
  "subtitle": "เจาะลึก DNS, Hosted Zones, Records, Routing Policies และ Health Checks สำหรับสอบ DVA-C02",
  "category": "networking",
  "icon": "Globe",
  "summary": "Route 53 คือ managed authoritative DNS และ domain registrar ของ AWS ที่ให้ 100% SLA บทนี้ปูพื้นฐาน DNS แล้วเจาะลึกหัวข้อที่ออกสอบบ่อย ได้แก่ Public vs Private Hosted Zones, record types, ความต่างระหว่าง Alias vs CNAME (จุดออกสอบสำคัญ), TTL, Routing Policies ทั้ง 8 แบบพร้อมสถานการณ์ที่ควรเลือกใช้แต่ละแบบ และ Health Checks 3 ประเภทที่ใช้คู่กับ Failover",
  "readMin": 22,
  "sections": [
    {
      "id": "dns-fundamentals",
      "no": "01",
      "title": "DNS Fundamentals (พื้นฐาน DNS)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**DNS (Domain Name System)** คือระบบที่แปลง human-friendly hostnames (เช่น www.google.com) ไปเป็น machine IP addresses (เช่น 172.217.18.36) เปรียบเสมือนสมุดโทรศัพท์ของอินเทอร์เน็ต DNS ใช้ **hierarchical naming structure** ที่เริ่มจาก root ลงมา"
        },
        {
          "type": "heading",
          "text": "ส่วนประกอบของ DNS"
        },
        {
          "type": "bulletList",
          "items": [
            "**Domain Registrar** - ผู้รับจดทะเบียน domain เช่น Amazon Route 53, GoDaddy",
            "**DNS Records** - เช่น A, AAAA, CNAME, NS ใช้กำหนดว่า domain resolve ไปที่ใด",
            "**Zone File** - ไฟล์ที่เก็บ DNS records ทั้งหมด",
            "**Name Server (NS)** - server ที่ทำหน้าที่ resolve DNS queries (Authoritative หรือ Non-Authoritative)",
            "**TLD (Top Level Domain)** - ส่วนขวาสุด เช่น .com, .org, .gov, .in",
            "**SLD (Second Level Domain)** - เช่น amazon.com, google.com"
          ]
        },
        {
          "type": "code",
          "text": "http://api.www.example.com.\n         |   |    |     | |\n      sub  sub  SLD  TLD  root (trailing dot)\n\nFQDN = api.www.example.com.\nTLD  = .com\nSLD  = example.com\nSubdomain = www, api",
          "lang": "text"
        },
        {
          "type": "paragraph",
          "text": "กระบวนการ resolve: Web Browser ถาม **Local DNS Server** (มักจัดการโดย ISP/บริษัท) ซึ่งจะไปถาม **Root DNS Server (ICANN)** > **TLD DNS Server (IANA)** > **SLD DNS Server (Domain Registrar)** จนได้ IP address กลับมาแล้ว cache ไว้ตาม TTL"
        }
      ]
    },
    {
      "id": "route53-overview",
      "no": "02",
      "title": "Amazon Route 53 Overview",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Route 53** เป็น highly available, scalable, fully managed และ **Authoritative DNS** (ลูกค้าสามารถ update DNS records ได้เอง) นอกจากนี้ยังเป็น **Domain Registrar** ด้วย ชื่อ 53 มาจาก port มาตรฐานของ DNS"
        },
        {
          "type": "bulletList",
          "items": [
            "ความสามารถในการ **check health ของ resources** ผ่าน Health Checks",
            "เป็น AWS service เดียวที่ให้ **100% availability SLA**",
            "สามารถใช้เป็นได้ทั้ง DNS service และ Domain Registrar"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Authoritative หมายถึงลูกค้า (เรา) สามารถ update DNS records ได้เอง Route 53 เป็น authoritative DNS server สำหรับ domains ที่เราจัดการผ่าน Hosted Zone",
          "title": "Authoritative คืออะไร"
        }
      ]
    },
    {
      "id": "hosted-zones",
      "no": "03",
      "title": "Hosted Zones (Public vs Private)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Hosted Zone** คือ container ที่เก็บ records ซึ่งกำหนดว่าจะ route traffic ไปยัง domain และ subdomains อย่างไร มี 2 ประเภท"
        },
        {
          "type": "subCard",
          "title": "Public Hosted Zone",
          "desc": "ใช้กับ records ที่ระบุวิธี route traffic บน **อินเทอร์เน็ต (public domain names)** เช่น application1.mypublicdomain.com ใครก็ตามบนอินเทอร์เน็ตสามารถ query ได้"
        },
        {
          "type": "subCard",
          "title": "Private Hosted Zone",
          "desc": "ใช้กับ records ที่ระบุวิธี route traffic **ภายใน VPC** (private domain names) สามารถ resolve ได้เฉพาะภายใน VPC ที่ associate ไว้ เช่น application1.company.internal ใช้กับ private resources เท่านั้น"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Route 53 คิดเงิน $0.50 ต่อ hosted zone ต่อเดือน (ตัวเลขอาจเปลี่ยนได้ โฟกัสที่แนวคิดมากกว่าตัวเลขในการสอบ)",
          "title": "ค่าใช้จ่าย"
        }
      ]
    },
    {
      "id": "record-types",
      "no": "04",
      "title": "DNS Record Types",
      "blocks": [
        {
          "type": "paragraph",
          "text": "แต่ละ record มีองค์ประกอบ: **Domain/subdomain name**, **Record Type**, **Value**, **Routing Policy**, และ **TTL** Route 53 รองรับ record types หลายแบบ แต่ที่ออกสอบหลักคือ A, AAAA, CNAME, NS"
        },
        {
          "type": "bulletList",
          "items": [
            "**A record** - map hostname ไปยัง **IPv4** address",
            "**AAAA record** - map hostname ไปยัง **IPv6** address",
            "**CNAME record** - map hostname ไปยัง hostname อื่น (target ต้องเป็น A หรือ AAAA) ใช้กับ **root domain ไม่ได้**",
            "**NS record** - ระบุ Name Servers ของ Hosted Zone ควบคุมว่า traffic ถูก route ไปอย่างไร"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "CNAME ไม่สามารถสร้างบน top node ของ DNS namespace (zone apex / root domain) ได้ เช่น สร้าง CNAME สำหรับ example.com ไม่ได้ แต่สร้างสำหรับ www.example.com ได้ ถ้าโจทย์ต้องการชี้ root domain ไปยัง AWS resource ต้องใช้ Alias",
          "title": "กับดักข้อสอบ: CNAME กับ root domain"
        }
      ]
    },
    {
      "id": "ttl",
      "no": "05",
      "title": "TTL (Time To Live)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**TTL** คือระยะเวลา (วินาที) ที่ client/DNS resolver จะ **cache** คำตอบ DNS ไว้ก่อนถาม Route 53 ใหม่ เป็นข้อบังคับสำหรับทุก record ยกเว้น Alias"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "High TTL (เช่น 24 ชม.)",
            "Low TTL (เช่น 60 วินาที)"
          ],
          "rows": [
            [
              "Traffic ไป Route 53",
              "น้อย (ประหยัด)",
              "มาก (แพงขึ้น)"
            ],
            [
              "ความเร็วในการ update record",
              "ช้า (เป็นไปได้ที่ client มีข้อมูลเก่า)",
              "เร็ว (update มีผลเร็ว)"
            ],
            [
              "เหมาะกับ",
              "record ที่ไม่ค่อยเปลี่ยน",
              "record ที่เปลี่ยนบ่อย"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "แนวปฏิบัติที่ดีคือลด TTL ลงล่วงหน้า (เช่นเป็น 60s) ก่อนวางแผนเปลี่ยน record เพื่อให้ client cache ข้อมูลเก่าสั้นที่สุด เมื่อเปลี่ยนเสร็จค่อยปรับ TTL กลับขึ้นได้ สำหรับ Alias records ไม่ต้องตั้ง TTL เพราะ Route 53 จัดการให้",
          "title": "Tip: ลด TTL ก่อนเปลี่ยน record"
        }
      ]
    },
    {
      "id": "alias-vs-cname",
      "no": "06",
      "title": "Alias Records vs CNAME (จุดออกสอบสำคัญ)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Alias record** เป็น record เฉพาะของ Route 53 ที่ชี้ hostname ไปยัง **AWS resources** ทำงานเสมือน extension ของ DNS โดย Route 53 จัดการ mapping IP ที่เปลี่ยนแปลงให้อัตโนมัติ และ **ไม่มีค่าใช้จ่ายต่อ query**"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเด็น",
            "Alias Record",
            "CNAME Record"
          ],
          "rows": [
            [
              "ใช้กับ Zone Apex (root domain)",
              "ได้",
              "ไม่ได้"
            ],
            [
              "ค่าใช้จ่าย query",
              "ฟรี",
              "ปกติ (มีค่าใช้จ่าย)"
            ],
            [
              "ชี้ไปที่",
              "AWS resources เท่านั้น",
              "hostname ใดก็ได้"
            ],
            [
              "Record Type",
              "เป็น type A หรือ AAAA",
              "type CNAME"
            ],
            [
              "TTL",
              "Route 53 กำหนดให้อัตโนมัติ (set เองไม่ได้)",
              "กำหนดเองได้"
            ],
            [
              "Health Check",
              "รองรับ",
              "-"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Alias Targets ที่ใช้ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "Elastic Load Balancers (ALB/NLB/CLB)",
            "CloudFront Distributions",
            "API Gateway",
            "Elastic Beanstalk environments",
            "S3 Websites (S3 static website)",
            "VPC Interface Endpoints",
            "Global Accelerator",
            "Route 53 record ในอีก hosted zone เดียวกัน"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ไม่สามารถสร้าง Alias record ชี้ไปยัง EC2 DNS name โดยตรงได้ ถ้าโจทย์ให้ชี้ root domain ไปที่ EC2 ต้องใช้ A record กับ IP หรือผ่าน ELB",
          "title": "กับดักข้อสอบ: Alias ชี้ EC2 ไม่ได้"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์พูดถึงการชี้ root domain (เช่น example.com ไม่มี www) ไปยัง ALB, CloudFront, หรือ S3 website คำตอบคือ Alias record (type A) เสมอ เพราะ CNAME ใช้กับ root ไม่ได้และ Alias ฟรี",
          "title": "Tip สอบ: เห็น root/apex domain + AWS resource = Alias"
        }
      ]
    },
    {
      "id": "routing-policies",
      "no": "07",
      "title": "Routing Policies (8 แบบ)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Routing Policy** กำหนดว่า Route 53 ตอบ DNS queries อย่างไร (ไม่ได้ route traffic จริงเหมือน Load Balancer แต่ตอบกลับ IP/hostname) มี 8 แบบที่ออกสอบ"
        },
        {
          "type": "subCard",
          "title": "1. Simple",
          "desc": "route traffic ไปยัง single resource สามารถใส่หลายค่าใน record เดียวได้ (client สุ่มเลือก) **ไม่สามารถ associate Health Check ได้** ใช้เมื่อ redirect ไป resource เดียว"
        },
        {
          "type": "subCard",
          "title": "2. Weighted",
          "desc": "ควบคุม **สัดส่วน (%)** ของ requests ไปยังแต่ละ resource ผ่านค่า weight (relative ไม่จำเป็นต้องรวมเป็น 100) ใช้กับ load balancing ระหว่าง regions, A/B testing, canary deployment รองรับ Health Checks; weight=0 หยุดส่ง traffic"
        },
        {
          "type": "subCard",
          "title": "3. Latency-based",
          "desc": "route ไปยัง resource ที่มี **latency ต่ำสุด** เทียบกับตำแหน่งผู้ใช้ ดีเมื่อสนใจ performance latency อิงจาก traffic ระหว่าง users กับ AWS Regions"
        },
        {
          "type": "subCard",
          "title": "4. Failover (Active-Passive)",
          "desc": "ใช้ **Health Check** กับ primary record เมื่อ primary unhealthy จะ failover ไป secondary อัตโนมัติ"
        },
        {
          "type": "subCard",
          "title": "5. Geolocation",
          "desc": "route ตาม **ตำแหน่งของผู้ใช้** (Continent, Country, US State) เลือกที่เจาะจงที่สุดก่อน ควรสร้าง **default record** เผื่อ location ที่ไม่ match ใช้กับ website localization, content distribution"
        },
        {
          "type": "subCard",
          "title": "6. Geoproximity",
          "desc": "route ตามตำแหน่งทางภูมิศาสตร์ของ users และ resources โดยใช้ค่า **bias** (positive=ขยายพื้นที่, negative=ย่อพื้นที่) ต้องใช้ **Route 53 Traffic Flow**"
        },
        {
          "type": "subCard",
          "title": "7. IP-based",
          "desc": "route ตาม **client IP ranges (CIDR)** ที่กำหนด ใช้ optimize performance หรือลดต้นทุน network โดย map IP block ไป endpoint"
        },
        {
          "type": "subCard",
          "title": "8. Multi-Value Answer",
          "desc": "ตอบกลับได้สูงสุด **8 healthy records** ต่อ query (สุ่ม) ใช้กับ Health Checks ทำ client-side load balancing **ไม่ใช่สิ่งทดแทน ELB**"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "% หรือ A/B test = Weighted, performance/response time = Latency-based, DR/disaster recovery = Failover, ตาม country/continent = Geolocation, ขยาย/ย่อพื้นที่ด้วย bias = Geoproximity, client-side LB หลาย record = Multi-Value Answer",
          "title": "Tip สอบ: จับคู่ keyword กับ policy"
        }
      ]
    },
    {
      "id": "weighted-geoproximity-details",
      "no": "08",
      "title": "Weighted & Geoproximity: รายละเอียด",
      "blocks": [
        {
          "type": "bulletList",
          "items": [
            "**Weighted**: record ต้อง **ชื่อและ type เดียวกัน** น้ำหนัก **0 = ไม่ได้ traffic** และถ้า **ทุก record = 0** traffic จะกระจายเท่า ๆ กัน",
            "**Geoproximity bias**: ขยายพื้นที่ **+1 ถึง +99**, ลดพื้นที่ **-1 ถึง -99** (ต้องใช้ **Traffic Flow**)",
            "**Alias record** มี health check ในตัวผ่าน **Evaluate Target Health**"
          ]
        },
        {
          "type": "heading",
          "text": "Health Check & Traffic Flow"
        },
        {
          "type": "bulletList",
          "items": [
            "**Request interval**: default **30 วินาที** หรือ **Fast = 10 วินาที** (**คิดเงินเพิ่ม**) และตั้งแล้วเปลี่ยนไม่ได้ ส่วน **failure threshold** คือจำนวนครั้งติดกันที่ต้องผ่าน/ไม่ผ่านก่อนเปลี่ยนสถานะ",
            "Health check ของ HTTP/HTTPS ใช้ได้กับ **endpoint ที่ public** และ firewall ต้องอนุญาต IP ของ Route 53 health checker",
            "**Traffic Flow**: ตัวแก้ไขแบบ visual สร้าง **traffic policy** (มี version) เพื่อวาง routing หลายชั้น เช่น geolocation + failover ได้"
          ]
        }
      ]
    },
    {
      "id": "health-checks",
      "no": "09",
      "title": "Route 53 Health Checks",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Health Checks ใช้ตรวจสอบสุขภาพของ resources (ส่วนใหญ่ใช้สำหรับ public resources) ช่วยทำ **automated DNS failover** มี 3 ประเภทหลัก"
        },
        {
          "type": "subCard",
          "title": "1. Monitor an Endpoint",
          "desc": "ตรวจ application/server/AWS resource ผ่าน endpoint โดยมี health checkers ~15 ตัวจากทั่วโลก ส่ง request ถ้า >18% รายงานว่า healthy ถือว่า Healthy รองรับ HTTP/HTTPS/TCP สามารถตั้ง threshold เช่น 3 (default) **endpoint ต้องตอบ status code 2xx/3xx**"
        },
        {
          "type": "subCard",
          "title": "2. Calculated Health Checks",
          "desc": "**รวมผลของหลาย child health checks** เป็น parent เดียว ใช้ logic OR/AND/NOT และกำหนดจำนวนที่ต้อง pass ได้ ใช้เมื่อต้องการ maintenance website โดยไม่ทำให้ทุก health check fail"
        },
        {
          "type": "subCard",
          "title": "3. CloudWatch Alarm based",
          "desc": "สร้าง Health Check ที่อิง **CloudWatch Alarm** เหมาะกับ **private resources** เพราะ Route 53 health checkers อยู่นอก VPC เข้าถึง private endpoints ไม่ได้ จึงสร้าง CloudWatch Metric + Alarm แล้วผูก Health Check กับ Alarm นั้น"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "Route 53 health checkers อยู่บนอินเทอร์เน็ต (นอก VPC) จึง monitor private endpoint โดยตรงไม่ได้ ถ้าโจทย์พูดถึง private VPC หรือ on-premises คำตอบคือ CloudWatch Alarm based Health Check",
          "title": "กับดักข้อสอบ: Private resources"
        },
        {
          "type": "code",
          "text": "aws route53 create-health-check \\\n  --caller-reference 2024-health-1 \\\n  --health-check-config '{\n    \"IPAddress\": \"203.0.113.10\",\n    \"Port\": 443,\n    \"Type\": \"HTTPS\",\n    \"ResourcePath\": \"/health\",\n    \"RequestInterval\": 30,\n    \"FailureThreshold\": 3\n  }'",
          "lang": "bash"
        }
      ]
    },
    {
      "id": "third-party-and-cli",
      "no": "10",
      "title": "3rd Party Domains & CLI",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Domain Registrar != DNS Service** เราสามารถซื้อ domain จาก registrar ภายนอก (เช่น GoDaddy, Google Domains) แล้วยังใช้ Route 53 เป็น DNS service ได้"
        },
        {
          "type": "bulletList",
          "items": [
            "สร้าง **Public Hosted Zone** ใน Route 53",
            "Route 53 จะให้ชุด **NS records (Name Servers)** มา",
            "นำ NS records เหล่านั้นไป update ที่ registrar ภายนอก (3rd party website)",
            "จากนั้น Route 53 จะทำหน้าที่จัดการ DNS records ทั้งหมด"
          ]
        },
        {
          "type": "code",
          "text": "aws route53 change-resource-record-sets \\\n  --hosted-zone-id Z123456ABCDEFG \\\n  --change-batch '{\n    \"Changes\": [{\n      \"Action\": \"UPSERT\",\n      \"ResourceRecordSet\": {\n        \"Name\": \"app.example.com\",\n        \"Type\": \"A\",\n        \"AliasTarget\": {\n          \"HostedZoneId\": \"Z35SXDOTRQ7X7K\",\n          \"DNSName\": \"my-alb-123.us-east-1.elb.amazonaws.com\",\n          \"EvaluateTargetHealth\": true\n        }\n      }\n    }]\n  }'",
          "lang": "bash"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "1) Alias ใช้กับ root domain + ฟรี, CNAME ใช้ root ไม่ได้ 2) เลือก Routing Policy ตาม keyword ในโจทย์ 3) Failover ต้องใช้ Health Check 4) Private resources ใช้ CloudWatch Alarm based Health Check 5) Route 53 ให้ 100% SLA",
          "title": "สรุปจุดออกสอบสำคัญ"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "คุณต้องการให้ root domain (zone apex) เช่น example.com ชี้ไปยัง Application Load Balancer ใน Route 53 คุณควรใช้ record type ใด?",
      "options": [
        "Alias record (type A)",
        "CNAME record",
        "NS record",
        "TXT record"
      ],
      "answerIndex": 0,
      "explanation": "CNAME ไม่สามารถใช้กับ zone apex (root domain) ได้ ต้องใช้ Alias record ซึ่งสามารถชี้ root domain ไปยัง AWS resources เช่น ALB ได้ และยังฟรีด้วย"
    },
    {
      "q": "ข้อใดอธิบายความแตกต่างระหว่าง Alias record และ CNAME record ได้ถูกต้อง?",
      "options": [
        "Alias ใช้ได้เฉพาะ subdomain ส่วน CNAME ใช้กับ root ได้",
        "Alias มีค่าใช้จ่ายต่อ query ส่วน CNAME ฟรี",
        "Alias ใช้กับ zone apex ได้และฟรี ส่วน CNAME ใช้กับ root domain ไม่ได้",
        "CNAME ชี้ไป AWS resources เท่านั้น ส่วน Alias ชี้ไปที่ไหนก็ได้"
      ],
      "answerIndex": 2,
      "explanation": "Alias record ใช้กับ zone apex/root domain ได้ ฟรี (ไม่คิดค่า query) และชี้ไปยัง AWS resources ส่วน CNAME ไม่สามารถใช้กับ root domain ได้ ใช้ได้เฉพาะ non-root (เช่น www)"
    },
    {
      "q": "บริษัทต้องการกระจาย traffic ไปยัง 2 servers โดยให้ 70% ไป server A และ 30% ไป server B เพื่อทดสอบเวอร์ชันใหม่ ควรใช้ Routing Policy ใด?",
      "options": [
        "Latency-based",
        "Failover",
        "Geolocation",
        "Weighted"
      ],
      "answerIndex": 3,
      "explanation": "Weighted Routing Policy ให้กำหนดสัดส่วน (weight) ของ traffic ไปยังแต่ละ resource ได้ เหมาะกับการทำ load balancing ระหว่าง regions, A/B testing หรือ canary deployment"
    },
    {
      "q": "แอปพลิเคชันมี endpoint ในหลาย AWS regions และต้องการให้ผู้ใช้เชื่อมต่อไป region ที่ให้ response time ต่ำที่สุด ควรใช้ Routing Policy ใด?",
      "options": [
        "Latency-based",
        "Geolocation",
        "Weighted",
        "Multi-Value Answer"
      ],
      "answerIndex": 0,
      "explanation": "Latency-based Routing Policy จะ redirect ผู้ใช้ไปยัง resource ที่มี latency ต่ำสุดเมื่อเทียบกับตำแหน่งผู้ใช้ เหมาะเมื่อเมื่อสนใจ performance/latency เป็นหลัก"
    },
    {
      "q": "Failover Routing Policy ของ Route 53 ทำงานร่วมกับสิ่งใดเพื่อตรวจสอบว่า primary resource ยัง healthy หรือไม่?",
      "options": [
        "CloudFront distribution",
        "Health Check",
        "Auto Scaling Group",
        "Elastic IP"
      ],
      "answerIndex": 1,
      "explanation": "Failover Routing Policy ต้องใช้คู่กับ Health Check บน primary record เมื่อ primary unhealthy Route 53 จะ failover ไปยัง secondary record อัตโนมัติ"
    },
    {
      "q": "ข้อใดคือ TTL (Time To Live) ใน Route 53 record?",
      "options": [
        "ระยะเวลาที่ DNS resolver จะ cache คำตอบไว้ก่อน query ใหม่",
        "ระยะเวลาที่ domain registration หมดอายุ",
        "จำนวน query สูงสุดต่อวินาที",
        "เวลา latency ระหว่าง regions"
      ],
      "answerIndex": 0,
      "explanation": "TTL คือระยะเวลาที่ client/resolver จะ cache DNS record ไว้ ค่า TTL สูงประหยัด query แต่ update ช้า ค่า TTL ต่ำ update เร็วแต่ query เยอะ หมายเหตุ: Alias records จะกำหนด TTL อัตโนมัติโดย Route 53"
    },
    {
      "q": "องค์กรต้องการ DNS resolution สำหรับ resources ภายใน VPC เท่านั้น โดยไม่เปิดเผยสู่อินเทอร์เน็ต ควรใช้อะไร?",
      "options": [
        "Public Hosted Zone",
        "Private Hosted Zone",
        "Geolocation routing",
        "Public NS records"
      ],
      "answerIndex": 1,
      "explanation": "Private Hosted Zone ให้ DNS resolution เฉพาะภายใน VPC ที่ระบุ (one or more VPCs) ไม่สามารถ resolve จากอินเทอร์เน็ตได้ ส่วน Public Hosted Zone ใช้สำหรับ public domain names"
    },
    {
      "q": "คุณต้องการ route traffic ตามตำแหน่งทางภูมิศาสตร์ของผู้ใช้ เช่น ผู้ใช้จากยุโรปไปยัง EU servers และต้องการกำหนด default record สำหรับ location ที่ไม่ตรง ควรใช้ Routing Policy ใด?",
      "options": [
        "Latency-based",
        "Geoproximity",
        "Geolocation",
        "Weighted"
      ],
      "answerIndex": 2,
      "explanation": "Geolocation Routing Policy route ตามตำแหน่งของผู้ใช้ (continent, country, US state) และสามารถสร้าง default record สำหรับ location ที่ไม่ match ได้ เหมาะกับ localization, content distribution, load balancing ตามภูมิภาค"
    },
    {
      "q": "Routing Policy ใดใช้ bias เพื่อขยายหรือย่อขนาดพื้นที่ที่ทางภูมิศาสตร์ที่ traffic จะถูก route ไปยัง resource หนึ่งๆ?",
      "options": [
        "Geolocation",
        "IP-based",
        "Latency-based",
        "Geoproximity"
      ],
      "answerIndex": 3,
      "explanation": "Geoproximity Routing Policy route ตามตำแหน่งทางภูมิศาสตร์ของ resources และ users และใช้ค่า bias (positive เพื่อขยาย, negative เพื่อย่อ) เพื่อปรับขนาดพื้นที่ที่ที่ traffic ถูกส่งไป ต้องใช้ Route 53 Traffic Flow"
    },
    {
      "q": "Multi-Value Answer Routing Policy ทำหน้าที่อะไร?",
      "options": [
        "แทนที่ ELB ในการทำ load balancing แบบเต็มรูปแบบ",
        "route ตาม latency เท่านั้น",
        "ส่งกลับหลาย records (สูงสุด 8) ที่ healthy เพื่อทำ client-side load balancing",
        "ใช้สำหรับ private hosted zone เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "Multi-Value Answer ส่งกลับได้สูงสุด 8 healthy records ต่อ query (สุ่ม) ใช้ร่วมกับ Health Checks ทำ client-side load balancing แต่ไม่ใช่สิ่งทดแทน ELB"
    },
    {
      "q": "ข้อใดเกี่ยวกับ Amazon Route 53 SLA ถูกต้อง?",
      "options": [
        "99.9% availability",
        "99.99% availability",
        "ไม่มี SLA",
        "100% availability SLA"
      ],
      "answerIndex": 3,
      "explanation": "Route 53 เป็นบริการเดียวของ AWS ที่ให้ 100% availability SLA"
    },
    {
      "q": "Health Check ประเภทใดของ Route 53 ที่รวมผลของ child health checks หลายตัวเข้าด้วยกัน?",
      "options": [
        "Health checks that monitor an endpoint",
        "Calculated Health Checks",
        "CloudWatch Alarm based Health Checks",
        "Latency Health Checks"
      ],
      "answerIndex": 1,
      "explanation": "Calculated Health Checks รวม (combine) ผลลัพธ์ของหลาย child health checks เป็น parent health check เดียว โดยกำหนดจำนวนที่ต้อง pass ได้ (OR/AND/NOT)"
    },
    {
      "q": "เมื่อต้องการ monitor metric ที่ private resources (เช่น private VPC หรือ on-premises) ที่ Route 53 health checker ไม่สามารถเข้าถึงได้โดยตรง ควรใช้ Health Check แบบใด?",
      "options": [
        "CloudWatch Alarm based Health Check",
        "Endpoint health check ที่ public IP",
        "Calculated health check เท่านั้น",
        "ไม่สามารถทำได้"
      ],
      "answerIndex": 0,
      "explanation": "เนื่องจาก Route 53 health checkers อยู่นอก VPC จึงเข้าถึง private endpoints ไม่ได้ วิธีแก้คือสร้าง CloudWatch Metric + Alarm แล้วสร้าง Health Check ที่อิงกับ CloudWatch Alarm นั้น"
    },
    {
      "q": "FQDN (Fully Qualified Domain Name) เช่น api.www.example.com. ส่วนใดคือ TLD (Top Level Domain)?",
      "options": [
        "api",
        "www",
        "example",
        "com"
      ],
      "answerIndex": 3,
      "explanation": "com คือ TLD (Top Level Domain), example.com คือ SLD (Second Level Domain), www คือ subdomain และทั้งหมดต่อกันเป็น FQDN โดยมี trailing dot แทน root"
    },
    {
      "q": "record type ใดที่ map hostname ไปยัง IPv6 address?",
      "options": [
        "A record",
        "AAAA record",
        "CNAME record",
        "NS record"
      ],
      "answerIndex": 1,
      "explanation": "AAAA record map hostname ไปยัง IPv6 address ส่วน A record map ไปยัง IPv4, CNAME map hostname ไปยัง hostname อื่น, NS ระบุ name servers ของ hosted zone"
    },
    {
      "q": "คุณซื้อ domain จาก registrar ภายนอก (เช่น GoDaddy) แต่ต้องการใช้ Route 53 จัดการ DNS records ต้องทำอย่างไร?",
      "options": [
        "ย้าย domain มาที่ Route 53 เท่านั้นจึงจะใช้ได้",
        "สร้าง Private Hosted Zone และ peer VPC",
        "สร้าง Public Hosted Zone ใน Route 53 แล้วอัปเดต NS records ที่ registrar ภายนอกให้ชี้มาที่ Route 53",
        "ใช้ CNAME ชี้ไป registrar"
      ],
      "answerIndex": 2,
      "explanation": "คุณสามารถใช้ Route 53 เป็น DNS service สำหรับ domain ที่ซื้อจาก registrar อื่นได้ โดยสร้าง Public Hosted Zone แล้วนำ NS records ของ Route 53 ไปตั้งค่าที่ registrar ภายนอก (domain registrar กับ DNS service เป็นคนละหน้าที่กัน)"
    },
    {
      "q": "Alias records สามารถชี้ไปยัง target ใดได้บ้าง? (เลือกที่ถูกที่สุด)",
      "options": [
        "EC2 instance public DNS โดยตรง",
        "RDS DB instance endpoint",
        "NAT Gateway",
        "ELB, CloudFront, S3 website, API Gateway, Elastic Beanstalk environment"
      ],
      "answerIndex": 3,
      "explanation": "Alias records ชี้ไปยัง AWS managed resources เช่น ELB, CloudFront distributions, S3 website buckets, API Gateway, Elastic Beanstalk, VPC interface endpoints แต่ไม่สามารถสร้าง Alias ชี้ไปยัง EC2 DNS name โดยตรงได้"
    },
    {
      "q": "ทีมต้องการให้ DNS update มีผลเร็วที่สุดเมื่อเปลี่ยน IP ของ server ที่อาจเปลี่ยนบ่อย ควรตั้งค่า TTL อย่างไร?",
      "options": [
        "ตั้ง TTL สูง เช่น 86400 วินาที",
        "ไม่ต้องตั้ง TTL",
        "ตั้ง TTL ต่ำ เช่น 60 วินาที",
        "ใช้ Alias เพื่อหลีกเลี่ยง TTL"
      ],
      "answerIndex": 2,
      "explanation": "TTL ต่ำ (เช่น 60s) ทำให้ resolver cache สั้น update มีผลเร็ว แต่แลกกับ query ที่ Route 53 มากขึ้น (ค่าใช้จ่ายสูงขึ้น) TTL สูงประหยัดแต่ update ช้า"
    },
    {
      "q": "Simple Routing Policy มีข้อจำกัดใดที่สำคัญ?",
      "options": [
        "ไม่สามารถใช้กับ A record",
        "สามารถ associate กับ Health Check ได้",
        "route ตาม latency เท่านั้น",
        "ไม่สามารถ associate กับ Health Check ได้"
      ],
      "answerIndex": 3,
      "explanation": "Simple Routing Policy ไม่สามารถ associate กับ Health Checks ได้ ถ้ามีหลายค่าใน record เดียว client จะสุ่มเลือกเอง ถ้าต้องการ health check ต้องใช้ policy อื่น"
    },
    {
      "q": "ผู้ใช้รายงานว่า website ยังชี้ IP เก่าหลังจากเปลี่ยน record ไปแล้วหลายชั่วโมง สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?",
      "options": [
        "Route 53 ล่ม",
        "ต้อง restart EC2",
        "ต้องใช้ Alias record เท่านั้น",
        "TTL ของ record เดิมตั้งไว้สูง ทำให้ resolver ยัง cache ค่าเก่า"
      ],
      "answerIndex": 3,
      "explanation": "ถ้า TTL ของ record เดิมสูง resolver จะยัง cache ค่าเก่าจน TTL หมดอายุ ทำให้ดูเหมือน update ยังไม่มีผล แนวปฏิบัติคือลด TTL ล่วงหน้าก่อนทำการเปลี่ยน record"
    },
    {
      "q": "Weighted routing ที่ตั้งน้ำหนักทุก record เป็น 0 จะเกิดอะไรขึ้น?",
      "options": [
        "ไม่มี traffic ไปที่ใดเลย",
        "ใช้ record แรกเท่านั้น",
        "DNS ล้มเหลว",
        "traffic กระจายเท่า ๆ กันทุก record"
      ],
      "answerIndex": 3,
      "explanation": "น้ำหนัก 0 ปกติคือไม่ส่ง traffic แต่ถ้า **ทุก record เป็น 0** Route 53 จะ route แบบเท่า ๆ กัน"
    }
  ],
  "examQuestions": [
    {
      "q": "บริษัทอีคอมเมิร์ซใช้โดเมน example.com บน Route 53 และต้องการให้ผู้ใช้ที่เข้า `example.com` (ไม่มี www) ไปที่ Application Load Balancer โดย **ไม่เสียค่า query เพิ่มและไม่ต้องจัดการ IP เอง** ควรสร้าง record แบบใด?",
      "options": [
        "สร้าง CNAME record ที่ zone apex ชี้ไปยัง DNS name ของ ALB",
        "สร้าง A record ที่ zone apex ชี้ไปยัง IP ปัจจุบันของ ALB",
        "สร้าง Alias record (type A) ที่ zone apex ชี้ไปยัง ALB",
        "สร้าง NS record ที่ zone apex ชี้ไปยัง DNS name ของ ALB"
      ],
      "answerIndex": 2,
      "explanation": "**Alias record** ใช้ได้ที่ zone apex ชี้ไป AWS resource ได้ ฟรีค่า query และ Route 53 ตามการเปลี่ยน IP ของ ALB ให้เอง · CNAME สร้างบน root domain **ไม่ได้** · A record ชี้ IP ตรง ๆ ต้องแก้เองเมื่อ IP ของ ALB เปลี่ยนและมีค่า query · NS record ใช้ระบุ name server ของ hosted zone ไม่ได้ใช้ชี้ไป load balancer"
    },
    {
      "q": "ทีมมี EC2 instance เดียวที่มี Elastic IP ทำหน้าที่เป็น web server ของ `example.com` และต้องการชี้ root domain ไปที่ instance นี้บน Route 53 โดย **ไม่เพิ่ม load balancer** ควรทำอย่างไร?",
      "options": [
        "สร้าง Alias record ที่ root domain ชี้ไปที่ public DNS name ของ EC2 instance",
        "สร้าง CNAME record ที่ root domain ชี้ไปที่ public DNS name ของ EC2 instance",
        "สร้าง Alias record แบบ AAAA ที่ root domain ชี้ไปที่ EC2 instance โดยตรง",
        "สร้าง A record ที่ root domain ชี้ไปที่ Elastic IP ของ instance"
      ],
      "answerIndex": 3,
      "explanation": "Alias **ชี้ไปที่ EC2 DNS name โดยตรงไม่ได้** ถ้าไม่ใช้ ELB ต้องใช้ **A record กับ IP** (Elastic IP จะไม่เปลี่ยนเมื่อ stop/start) · CNAME ใช้กับ root domain ไม่ได้ · Alias AAAA ก็ไม่รองรับ EC2 เป็น target เช่นกัน"
    },
    {
      "q": "ทีมจะย้าย record `api.example.com` ไปชี้ endpoint ใหม่ตอนเที่ยงคืนวันพรุ่งนี้ ปัจจุบัน record ตั้ง TTL 86,400 วินาที และต้องการให้ผู้ใช้ส่วนใหญ่เห็นปลายทางใหม่ **เร็วที่สุดหลังย้าย** ควรทำอะไรล่วงหน้า?",
      "options": [
        "ลด TTL ของ record ลงเหลือ 60 วินาทีก่อนวันย้าย แล้วค่อยเปลี่ยนค่า record",
        "เปลี่ยนค่า record ทันทีแล้วรอให้ resolver ทุกตัวหมดอายุ cache เอง ตามเวลาเดิม",
        "เพิ่ม TTL เป็น 604,800 วินาทีเพื่อให้ resolver ถาม Route 53 น้อยลง",
        "เปลี่ยน record เป็น Alias เพราะ Alias ไม่มี cache ฝั่ง client เลย"
      ],
      "answerIndex": 0,
      "explanation": "TTL คือเวลาที่ resolver/client **cache** คำตอบ การ **ลด TTL ล่วงหน้า** ทำให้ cache เก่าหมดอายุเร็วเมื่อเปลี่ยน record · เปลี่ยนทันทีโดยไม่ลด TTL ทำให้ client เห็นค่าเก่านานถึง 24 ชม. · เพิ่ม TTL ยิ่งทำให้ช้าลง · Alias แค่ไม่ต้องตั้ง TTL เอง แต่ไม่ได้ทำให้ cache หายไป และใช้ไม่ได้กับปลายทางที่ไม่ใช่ AWS resource"
    },
    {
      "q": "ทีมต้องการ rollout เวอร์ชันใหม่ของเว็บไซต์แบบ canary โดยให้ผู้ใช้ 10% เข้า ALB ใหม่และ 90% เข้า ALB เดิม ภายใต้ชื่อโดเมนเดียวกัน และสามารถปรับสัดส่วนได้ภายหลัง **โดยไม่เพิ่มบริการอื่น** ควรใช้ routing policy ใด?",
      "options": [
        "Latency-based routing โดยตั้ง latency ของ ALB ใหม่ให้สูงกว่า",
        "Weighted routing โดยกำหนด weight 10 และ 90 ให้ record สองตัว",
        "Multi-Value Answer routing โดยใส่ ALB ทั้งสองไว้ในชุดคำตอบ",
        "Failover routing โดยตั้ง ALB ใหม่เป็น secondary ของ ALB เดิม"
      ],
      "answerIndex": 1,
      "explanation": "**Weighted** ควบคุมสัดส่วนของ query ที่ตอบไปแต่ละ resource ได้ตาม weight (relative ไม่ต้องรวม 100) เหมาะกับ canary/A-B test · Latency-based เลือกตาม latency ไม่ใช่สัดส่วนที่กำหนด · Multi-Value ตอบหลายค่าแบบสุ่ม ควบคุมสัดส่วนไม่ได้ · Failover ส่ง traffic ไป secondary เฉพาะตอน primary unhealthy"
    },
    {
      "q": "ทีมตั้ง Weighted routing ให้ record ชื่อเดียวกันสามตัวชี้ไปสามภูมิภาค แต่ระหว่างทดสอบเผลอตั้ง weight เป็น 0 ให้ **ทั้งสามตัว** ผู้ใช้จะเจอพฤติกรรมใด?",
      "options": [
        "Route 53 ตอบ NXDOMAIN เพราะไม่มี record ที่มี weight มากกว่า 0",
        "Route 53 ตอบเฉพาะ record แรกที่สร้างเป็น default ของชุดนี้",
        "Route 53 ตอบโดยกระจาย traffic ไปทั้งสาม record เท่า ๆ กัน",
        "Route 53 ตอบ record ที่มี latency ต่ำสุดจากตำแหน่งของผู้ใช้"
      ],
      "answerIndex": 2,
      "explanation": "weight = 0 ทำให้ record นั้น **ไม่ได้ traffic** แต่ถ้า **ทุก record เป็น 0** Route 53 จะกระจายเท่า ๆ กัน · ไม่ตอบ NXDOMAIN เพราะ record ยังอยู่ · ไม่มีการเลือก record แรกเป็น default ของ Weighted · การเลือกตาม latency เป็นพฤติกรรมของ Latency-based policy ไม่ใช่ Weighted"
    },
    {
      "q": "แอปพลิเคชันถูก deploy ใน us-east-1 และ ap-southeast-1 ผู้ใช้ทั่วโลกบ่นว่าช้า ทีมต้องการให้ DNS ตอบ endpoint ที่ **ตอบสนองเร็วที่สุดสำหรับผู้ใช้แต่ละคน** โดยไม่ผูกกับประเทศ ควรใช้ routing policy ใด?",
      "options": [
        "Geolocation routing โดยแยก record ตามประเทศของผู้ใช้แต่ละคน",
        "Weighted routing โดยตั้ง weight เท่ากันให้ทั้งสอง Region",
        "Simple routing โดยใส่ทั้งสอง endpoint ไว้ใน record เดียวกัน",
        "Latency-based routing โดยสร้าง record ต่อ Region ที่มี endpoint"
      ],
      "answerIndex": 3,
      "explanation": "**Latency-based** ตอบ resource ที่มี latency ต่ำสุดเมื่อเทียบกับตำแหน่งผู้ใช้ เหมาะกับโจทย์ที่เน้น performance · Geolocation ผูกกับตำแหน่งที่ตั้งผู้ใช้ ไม่ได้วัดความเร็ว · Weighted แบ่งสัดส่วนคงที่ ไม่สนใจความเร็ว · Simple ที่มีหลายค่า client สุ่มเลือกเองจึงอาจได้ Region ที่ไกลกว่า"
    },
    {
      "q": "เว็บไซต์ใช้ ALB หลักใน us-east-1 และต้องสลับไป ALB สำรองใน us-west-2 อัตโนมัติเมื่อตัวหลักไม่ตอบสนอง (active-passive) ทีมจะตั้งค่า Route 53 อย่างไร?",
      "options": [
        "ใช้ Failover routing โดยผูก health check กับ primary record",
        "ใช้ Simple routing แล้วผูก health check กับ record ทั้งสอง",
        "ใช้ Latency-based routing โดยไม่ต้องมี health check",
        "ใช้ Geolocation routing โดยกำหนด default record เป็น ALB สำรอง"
      ],
      "answerIndex": 0,
      "explanation": "**Failover (active-passive)** ใช้ health check บน primary เมื่อ unhealthy Route 53 จะตอบ secondary ให้อัตโนมัติ · Simple routing **ผูก health check ไม่ได้** · Latency-based ไม่มีแนวคิด primary/secondary และถ้าไม่มี health check ก็จะยังตอบ endpoint ที่ล่ม · Geolocation แบ่งตามที่ตั้งผู้ใช้ ไม่ใช่สถานะสุขภาพ"
    },
    {
      "q": "บริษัทต้องแสดงเว็บภาษาไทยให้ผู้ใช้ในประเทศไทย ภาษาญี่ปุ่นให้ผู้ใช้ในญี่ปุ่น และต้องมีเวอร์ชันภาษาอังกฤษสำหรับผู้ใช้จากที่อื่นทุกแห่งที่ไม่ตรงกับสองประเทศ ควรตั้งค่า Route 53 อย่างไร?",
      "options": [
        "ใช้ Geolocation routing เฉพาะไทยและญี่ปุ่น โดยไม่ต้องมี default record เพิ่ม",
        "ใช้ Geolocation routing สร้าง record ของไทยและญี่ปุ่น และเพิ่ม default record",
        "ใช้ Latency-based routing แล้วหวังว่า Region ใกล้ผู้ใช้จะตรงกับภาษาที่ต้องการ",
        "ใช้ Geoproximity routing โดยตั้ง bias 99 ให้ endpoint ภาษาอังกฤษเป็นหลัก"
      ],
      "answerIndex": 1,
      "explanation": "**Geolocation** ตอบตามที่ตั้งผู้ใช้ (continent/country/US state) และ **ควรมี default record** สำหรับตำแหน่งที่ไม่ match ไม่เช่นนั้นผู้ใช้อื่นจะไม่ได้คำตอบ · Latency-based วัดความเร็ว ไม่ได้ผูกกับประเทศ · Geoproximity ต้องใช้ Traffic Flow และแค่ขยาย/ย่อพื้นที่ด้วย bias ซึ่งไม่ใช่การกำหนดตามประเทศ"
    },
    {
      "q": "บริษัทมี endpoint ใน eu-west-1 และ us-east-1 ต้องการส่งผู้ใช้ไปยัง Region ที่ใกล้ที่สุดในเชิงภูมิศาสตร์ และ **ขยายพื้นที่ที่ eu-west-1 รับดูแลให้กว้างขึ้น** เพราะ capacity มากกว่า ควรใช้อะไร?",
      "options": [
        "Geolocation routing แล้วเพิ่ม default record ที่ชี้ไปยัง eu-west-1 อย่างเดียว",
        "Weighted routing โดยตั้ง weight ของ eu-west-1 ให้สูงกว่า us-east-1 มาก ๆ",
        "Geoproximity routing ผ่าน Route 53 Traffic Flow พร้อมตั้ง bias เป็นค่าบวกให้ eu-west-1",
        "Latency-based routing แล้วปรับค่า latency ของ eu-west-1 ให้ต่ำลงด้วยตนเอง"
      ],
      "answerIndex": 2,
      "explanation": "**Geoproximity** เลือกตามตำแหน่งผู้ใช้และ resource พร้อม **bias** (+1 ถึง +99 ขยาย, -1 ถึง -99 ย่อ) และต้องใช้ **Traffic Flow** · Geolocation ผูกกับขอบเขต continent/country ที่ตายตัว ไม่มี bias · Weighted ไม่สนใจตำแหน่งทางภูมิศาสตร์ · Latency-based วัดความเร็ว และไม่มีค่าให้ปรับ latency เอง"
    },
    {
      "q": "บริษัทรู้ช่วง CIDR ของ ISP พันธมิตรที่ใช้ peering เชื่อมตรงกับ endpoint หนึ่ง และต้องการให้ผู้ใช้จาก CIDR เหล่านั้นถูกส่งไป endpoint นั้นเพื่อลดต้นทุน network ควรใช้ routing policy ใด?",
      "options": [
        "Geolocation routing โดยเลือกประเทศของ ISP พันธมิตรเป็นเงื่อนไขหลัก",
        "Latency-based routing โดยหวังให้ endpoint นั้นมี latency ต่ำสุดเอง",
        "Weighted routing โดยให้ endpoint นั้นมี weight สูงสุดเมื่อเทียบกับตัวอื่น",
        "IP-based routing โดย map CIDR block ของ ISP ไปยัง endpoint ดังกล่าว"
      ],
      "answerIndex": 3,
      "explanation": "**IP-based routing** ตอบตาม client IP range (CIDR) ที่กำหนด ใช้ optimize performance หรือลดต้นทุน network ได้ตรงตามโจทย์ · Geolocation ใช้ขอบเขตภูมิศาสตร์ ไม่ใช่ CIDR ที่ระบุ · Latency-based ไม่รับประกันว่า CIDR นั้นไปที่ endpoint ที่ต้องการ · Weighted ไม่ได้แยกตามแหล่งที่มาของ client"
    },
    {
      "q": "ทีมมี web server 12 ตัวที่มี public IP ต้องการให้ DNS ตอบเฉพาะ IP ของตัวที่ **ผ่าน health check** กลับไปให้ client หลายค่าในครั้งเดียวเพื่อกระจายโหลดฝั่ง client ควรใช้ routing policy ใด และตอบได้สูงสุดกี่ค่า?",
      "options": [
        "Multi-Value Answer ซึ่งตอบได้สูงสุด 8 healthy records ต่อ query",
        "Simple routing ซึ่งใส่หลายค่าได้และผูก health check ได้ทุกค่า",
        "Weighted routing ซึ่งตอบ healthy record ได้สูงสุด 12 ค่าต่อ query",
        "Failover routing ซึ่งตอบ healthy record ได้ครั้งละ 8 ค่า"
      ],
      "answerIndex": 0,
      "explanation": "**Multi-Value Answer** ใช้ร่วมกับ health check ตอบ healthy record ได้สูงสุด **8** ค่าต่อ query (สุ่ม) เป็น client-side load balancing ไม่ใช่สิ่งทดแทน ELB · Simple routing **ผูก health check ไม่ได้** · Weighted ตอบทีละ record ตาม weight · Failover ตอบ primary หรือ secondary ไม่ใช่ชุดหลายค่า"
    },
    {
      "q": "แอปพลิเคชันรันบน EC2 ใน private subnet ที่ไม่มี public endpoint ทีมต้องการ Route 53 failover เมื่อแอปล่ม แต่ health checker ของ Route 53 เข้า endpoint ภายใน VPC ไม่ได้ ควรทำอย่างไร?",
      "options": [
        "สร้าง health check แบบ endpoint ที่ชี้ไปยัง private IP ของ instance โดยตรง",
        "สร้าง CloudWatch metric และ alarm แล้วสร้าง health check แบบอิง CloudWatch Alarm",
        "สร้าง Calculated health check ที่รวม child ซึ่งเป็น private endpoint ภายใน VPC",
        "เปิด Fast interval 10 วินาทีเพื่อให้ health checker เข้าถึง private IP ได้"
      ],
      "answerIndex": 1,
      "explanation": "Route 53 health checker อยู่ **นอก VPC** เข้า private endpoint ไม่ได้ จึงใช้ **health check ที่อิง CloudWatch Alarm** ให้ alarm สะท้อนสถานะแอป · endpoint health check ชี้ private IP ก็ยังเข้าไม่ถึง · Calculated health check แค่รวมผล child ที่ยังต้องตรวจได้ · Fast interval เปลี่ยนความถี่ ไม่ได้เปลี่ยนตำแหน่งเครือข่าย"
    },
    {
      "q": "ทีมต้องทำ maintenance เว็บไซต์ที่มี health check หลายตัว (web, API, database) และไม่อยากให้ Route 53 failover เมื่อปิดบริการย่อยตัวเดียวชั่วคราว ควรใช้ health check ประเภทใด?",
      "options": [
        "Endpoint health check เดี่ยว ผูกกับแต่ละ record ที่ใช้ชื่อเดียวกันของเว็บไซต์",
        "CloudWatch Alarm based health check ที่ปล่อยให้ alarm อยู่ในสถานะ INSUFFICIENT_DATA",
        "Calculated health check ที่รวมผล child health checks ด้วย logic และจำนวนที่ต้อง pass",
        "Endpoint health check ที่ตั้ง failure threshold เป็นค่าสูงมากเพื่อกัน fail"
      ],
      "answerIndex": 2,
      "explanation": "**Calculated health check** รวมผลหลาย child เป็น parent เดียวด้วย OR/AND/NOT และกำหนดจำนวนที่ต้อง pass จึงปิดบริการย่อยบางตัวได้โดยไม่ fail ทั้งหมด · health check เดี่ยวหลายตัวบน record เดียวกันไม่ได้ให้การรวมผลแบบนี้ · alarm ที่อยู่ในสถานะไม่แน่นอนไม่ใช่วิธีควบคุมที่เชื่อถือได้ · threshold สูงแค่หน่วงการตรวจพบ ไม่ได้ยกเว้นบริการ"
    },
    {
      "q": "บริษัทต้องการ hostname `db.corp.internal` ที่ resolve ได้เฉพาะจาก EC2 ภายใน VPC ของตนและ **ไม่เปิดให้เห็นบนอินเทอร์เน็ต** ควรสร้างอะไรใน Route 53?",
      "options": [
        "Public Hosted Zone แล้วสร้าง record ที่มีค่าเป็น private IP",
        "Public Hosted Zone พร้อม Geolocation record จำกัดเฉพาะ Region ของ VPC",
        "Private Hosted Zone ที่ไม่ต้อง associate กับ VPC ใด",
        "Private Hosted Zone ที่ associate กับ VPC แล้วสร้าง record ในนั้น"
      ],
      "answerIndex": 3,
      "explanation": "**Private Hosted Zone** ตอบ query ได้เฉพาะจาก VPC ที่ associate ไว้ เหมาะกับชื่อภายในองค์กร · Public Hosted Zone ใครก็ query ได้ แม้ค่าเป็น private IP ชื่อก็ยังเปิดเผย · Geolocation ไม่ได้จำกัดตาม VPC · ถ้าไม่ associate กับ VPC จะไม่มี VPC ใด resolve ชื่อนี้ได้"
    },
    {
      "q": "บริษัทจดโดเมนไว้กับ registrar ภายนอกและต้องการให้ Route 53 จัดการ DNS records ทั้งหมดของโดเมนนั้น หลังสร้าง Public Hosted Zone แล้วต้องทำอะไรต่อ?",
      "options": [
        "นำ NS records ที่ Route 53 ให้มาไปอัปเดตที่ registrar ภายนอก",
        "ย้ายการจดทะเบียนโดเมนมายัง Route 53 Registrar ก่อนจึงจะใช้ได้",
        "สร้าง Private Hosted Zone ชื่อเดียวกันแล้ว associate กับ VPC",
        "คัดลอกค่า A record ทั้งหมดไปตั้งที่ registrar ภายนอก"
      ],
      "answerIndex": 0,
      "explanation": "**Domain Registrar ≠ DNS service** ใช้ registrar อื่นได้ โดยสร้าง Public Hosted Zone แล้วนำ **NS records** ไปตั้งที่ registrar เพื่อให้ Route 53 เป็น authoritative · ไม่จำเป็นต้องโอนโดเมนมา Route 53 · Private Hosted Zone ใช้ภายใน VPC ไม่ได้ทำให้อินเทอร์เน็ตถาม Route 53 · การคัดลอก A record ไปที่ registrar ไม่ได้ย้ายหน้าที่ DNS"
    },
    {
      "q": "ทีมใช้ Alias record ชี้ `app.example.com` ไปยัง ALB และต้องการให้ Route 53 ตอบ endpoint สำรองอัตโนมัติเมื่อ ALB ไม่มี target ที่ healthy โดย **ไม่ต้องสร้าง health check แยก** ควรเปิดตัวเลือกใด?",
      "options": [
        "ตั้ง TTL ของ Alias record เป็น 5 วินาทีเพื่อให้ failover ทำงานเร็วขึ้น",
        "เปิด Evaluate Target Health บน Alias record พร้อมตั้ง Failover routing",
        "เปลี่ยน Alias record เป็น CNAME เพื่อให้ผูก health check ได้ตามปกติ",
        "เปิด Fast interval 10 วินาทีบน Alias record นี้โดยตรงเพื่อตรวจ ALB"
      ],
      "answerIndex": 1,
      "explanation": "Alias record มี health check ในตัวผ่าน **Evaluate Target Health** จึงใช้คู่กับ Failover ได้โดยไม่ต้องสร้าง health check แยก · Alias ไม่มี TTL ให้ตั้งเอง (Route 53 กำหนดให้) · เปลี่ยนเป็น CNAME จะเสีย Alias และไม่ได้ประเมินสถานะ target ให้ · Fast interval เป็นตัวเลือกของ health check แยก ไม่ใช่ของ Alias record"
    },
    {
      "q": "ทีมต้องตรวจจับ endpoint ที่ล่มให้เร็วขึ้นกว่าค่าเริ่มต้น 30 วินาที และยอมจ่ายเพิ่มเพื่อให้ failover เกิดเร็วขึ้น ควรตั้ง health check อย่างไร?",
      "options": [
        "เลือก request interval 5 วินาทีซึ่งไม่มีค่าใช้จ่ายเพิ่มจากค่าเริ่มต้น",
        "ลด TTL ของ health check เป็น 5 วินาทีเพื่อให้ตรวจพบไวขึ้นมาก",
        "เลือก request interval แบบ Fast (10 วินาที) ตอนสร้าง health check ซึ่งคิดเงินเพิ่ม",
        "เพิ่ม failure threshold เป็น 10 ครั้งเพื่อให้ตรวจพบความล้มเหลวไว"
      ],
      "answerIndex": 2,
      "explanation": "health check มี interval ค่าเริ่มต้น **30 วินาที** หรือ **Fast = 10 วินาที** ซึ่ง **คิดเงินเพิ่ม** (และตั้งแล้วเปลี่ยนไม่ได้) · ไม่มีตัวเลือก 5 วินาทีฟรี · health check ไม่ได้ใช้ TTL แบบ DNS record · การเพิ่ม failure threshold ทำให้ต้องล้มเหลวติดกันหลายครั้งขึ้น จึงตรวจพบ **ช้าลง**"
    },
    {
      "q": "health check แบบ HTTPS ของ Route 53 ชี้ไปที่ public endpoint ของแอปที่อยู่หลัง firewall แต่สถานะเป็น unhealthy ตลอด แม้ตัวแอปทำงานปกติ สาเหตุที่น่าจะเป็นที่สุดคืออะไร?",
      "options": [
        "Route 53 health check รองรับเฉพาะ private endpoint ที่อยู่ใน VPC เท่านั้น",
        "endpoint ต้องตอบ status code 5xx ตลอดเวลาจึงจะนับว่าเป็น healthy",
        "ต้องใช้ Alias record เท่านั้นจึงจะตรวจสอบ HTTPS ของ endpoint ได้",
        "firewall ยังไม่ได้อนุญาต IP ของ Route 53 health checker"
      ],
      "answerIndex": 3,
      "explanation": "health check แบบ HTTP/HTTPS ตรวจ **public endpoint** จากภายนอก firewall จึงต้องอนุญาต IP ของ Route 53 health checker และ endpoint ต้องตอบ **2xx/3xx** · Route 53 ตรวจ private endpoint ในเครือข่ายภายในไม่ได้ ไม่ใช่ตรงข้าม · 5xx ถือว่า unhealthy · health check ไม่ต้องใช้ Alias record"
    },
    {
      "q": "บริษัทต้องการ routing หลายชั้น เช่น แยกตามประเทศก่อนด้วย Geolocation แล้วในแต่ละประเทศให้มี Failover ระหว่าง primary และ secondary พร้อมเก็บเป็น version เพื่อ rollback ได้ ควรใช้เครื่องมือใด?",
      "options": [
        "Route 53 Traffic Flow สร้าง traffic policy แบบ visual ซึ่งมี version",
        "ใช้ Simple record หลายตัวแล้วปรับ weight เองตามประเทศที่ต้องการ",
        "ใช้ Multi-Value Answer ร่วมกับ health check ในทุก record ของโดเมน",
        "ใช้ Latency-based record ซ้อนกันหลายชั้นโดยไม่ต้องมี Traffic Flow"
      ],
      "answerIndex": 0,
      "explanation": "**Traffic Flow** เป็น visual editor สร้าง **traffic policy** (มี version) เพื่อวาง routing หลายชั้น เช่น geolocation + failover · Simple record ไม่มี weight และซ้อนนโยบายไม่ได้ · Multi-Value Answer เป็นชุดคำตอบแบบ client-side ไม่ใช่การซ้อนนโยบาย · Latency-based เพียงอย่างเดียวไม่ครอบคลุมการแยกตามประเทศและ failover"
    },
    {
      "q": "ทีมต้องชี้ `www.example.com` ไปที่ CloudFront distribution และต้องการ **ลดค่า query ของ Route 53** ให้ต่ำที่สุด โดยไม่มีข้อจำกัดเรื่อง zone apex ควรสร้าง record ใด?",
      "options": [
        "CNAME record ชี้ไปที่ domain name ของ CloudFront distribution นั้นโดยตรง",
        "Alias record (type A หรือ AAAA) ชี้ไปที่ CloudFront distribution",
        "A record ที่ชี้ไปยัง IP ของ edge location ที่อยู่ใกล้ผู้ใช้ที่สุด",
        "NS record ที่ชี้ไปยัง domain name ของ CloudFront distribution นั้น"
      ],
      "answerIndex": 1,
      "explanation": "**Alias record** ชี้ CloudFront ได้ และ **query ไม่มีค่าใช้จ่าย** ต่างจาก CNAME ที่คิดตามปกติ ทั้งที่ใช้ได้กับ subdomain ทั้งคู่ · A record ชี้ IP edge ตรง ๆ ไม่ได้เพราะ IP เปลี่ยนและมีหลายตัว · NS ใช้ระบุ name server ไม่ใช่ปลายทางของเว็บ"
    }
  ]
};

export default topic;
