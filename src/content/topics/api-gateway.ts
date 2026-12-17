import type { Topic } from "../types";

const topic: Topic = {
  "slug": "api-gateway",
  "no": "20",
  "title": "Amazon API Gateway",
  "subtitle": "Managed API hosting & integration",
  "category": "integration",
  "icon": "Network",
  "summary": "API Gateway: REST/HTTP/WebSocket, integration types, stages, caching, throttling, auth, CORS, mapping templates",
  "readMin": 11,
  "sections": [
    {
      "id": "overview-api-types",
      "no": "01",
      "title": "ภาพรวม API Gateway",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon API Gateway** คือ **fully managed service** (AWS ดูแล server ให้) สำหรับสร้างและเปิด API ให้ client เรียกใช้"
        },
        {
          "type": "paragraph",
          "text": "ข้างล่างคือหน้าที่หลักของมัน: รับ request จากภายนอก แล้วส่งต่อให้ backend ที่เหมาะสม"
        },
        {
          "type": "bulletList",
          "items": [
            "**ทำหน้าที่:** เป็น **front door** (ประตูหน้าบ้าน) ก่อนถึง backend เช่น **Lambda**, **HTTP endpoints (EC2/ALB/ภายนอก)** หรือ **AWS service** อื่น ๆ",
            "เป็น **serverless** คือไม่ต้องดูแล server เอง",
            "**ของที่มีให้ใช้:** **versioning/stages** (แยก API เป็นหลาย version/environment), **authentication** (ตรวจว่าใครเรียก), **throttling** (จำกัดจำนวน request), **caching** (เก็บ response ไว้ตอบซ้ำ), **API keys** (รหัสที่ client ส่งมาเพื่อระบุตัว)",
            "สร้าง **SDK/API specs** ได้ (SDK = โค้ดสำเร็จรูปให้ client เรียก API ง่ายขึ้น, API spec = ไฟล์อธิบายว่า API มี endpoint อะไรบ้าง)"
          ]
        },
        {
          "type": "paragraph",
          "text": "**ตัวเลขที่ต้องจำ** (เป็นเลขที่ออกสอบบ่อยมาก):"
        },
        {
          "type": "bulletList",
          "items": [
            "**ขนาด payload สูงสุด** ที่ API Gateway รับได้: **10 MB** (payload = ขนาดข้อมูลใน request/response หนึ่งครั้ง)",
            "**integration timeout** สูงสุดโดย default: **29 วินาที** (integration timeout = เวลาที่ API Gateway รอ backend ตอบ ถ้าเกินจะตัดและ client ได้ error 504)",
            "ตั้งแต่ **มิถุนายน 2024** Regional/Private REST API ขอ quota increase ให้เกิน 29 วินาทีได้ (ดูรายละเอียดใน section Key Numbers)"
          ]
        },
        {
          "type": "paragraph",
          "text": "สรุปความสามารถรวมของ API Gateway อีกครั้ง (ยังไม่ต้องจำรายละเอียด เพราะแต่ละข้อมี section อธิบายต่อไป):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Expose API** ให้ client เรียกผ่าน HTTPS โดยมี backend เป็น Lambda, HTTP endpoint หรือ AWS service",
            "รองรับ **API versioning**, หลาย **environment (stages)**, **authentication/authorization**, **API keys + throttling**, **import/export Swagger/OpenAPI** (ไฟล์มาตรฐานอธิบาย API), **request/response transformation & validation** (แปลงรูปแบบและตรวจความถูกต้องของข้อมูล), **SDK/API spec generation**, และ **caching**",
            "Lambda + API Gateway = **serverless API** ที่ไม่ต้องจัดการ server เลย"
          ]
        }
      ]
    },
    {
      "id": "endpoint-types",
      "no": "02",
      "title": "Endpoint Types (Edge / Regional / Private)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "API Gateway มี endpoint type 3 แบบ ซึ่งกำหนดว่า request จะเข้าถึง API จากที่ไหนและผ่าน infrastructure อะไร"
        },
        {
          "type": "subCard",
          "title": "Edge-Optimized (default สำหรับ REST API)",
          "desc": "request เข้าผ่าน **CloudFront Edge locations** ที่อยู่ใกล้ผู้ใช้ จึงลด latency ให้ client ที่อยู่ทั่วโลก. ตัว API ยังอยู่ใน region เดียว (เช่น us-east-1) แค่ใช้ CloudFront เป็นทางเข้า"
        },
        {
          "type": "subCard",
          "title": "Regional",
          "desc": "เหมาะกับ client ที่อยู่ใน region เดียวกับ API ลด overhead ของ CloudFront สามารถ **จับคู่กับ CloudFront ที่เราจัดการเอง** ได้เพื่อควบคุม caching/distribution มากขึ้น"
        },
        {
          "type": "subCard",
          "title": "Private",
          "desc": "เข้าถึงได้เฉพาะจากใน **VPC** ผ่าน **Interface VPC Endpoint (ENI)** ซึ่งใช้ **AWS PrivateLink** (traffic วิ่งในเครือข่าย AWS ไม่ออก internet). ใช้ **resource policy** กำหนดว่าใครเข้าได้. เหมาะกับ internal API ที่ไม่ต้องการเปิดสู่ public internet"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "Edge-Optimized **ไม่ได้** deploy API ไปหลาย region — API ยังอยู่ region เดียว แค่ใช้ CloudFront Edge เป็นทางเข้าเพื่อลด latency. อย่าสับสนว่าเป็น multi-region",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "paragraph",
          "text": "ข้อควรจำของ Private endpoint ที่ออกสอบบ่อย:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Private endpoint** เข้าถึงผ่าน VPC Interface Endpoint (ทางเชื่อมจาก VPC ไปยัง service ของ AWS โดยตรง)",
            "ต้องตั้ง **resource policy** (policy ที่ผูกกับ API เองเพื่อบอกว่าใครเข้าได้) ไม่งั้น request จะถูก deny"
          ]
        }
      ]
    },
    {
      "id": "stages-deployments",
      "no": "03",
      "title": "Stages & Deployments",
      "blocks": [
        {
          "type": "paragraph",
          "text": "การเปลี่ยนแปลงใน API Gateway **จะไม่มีผลจนกว่าจะ deploy** ไปยัง **stage** หนึ่ง ๆ (เช่น dev, test, prod)"
        },
        {
          "type": "paragraph",
          "text": "**Stage** คือ \"สถานะที่เปิดใช้งานจริง\" ของ API หนึ่ง version เช่น dev หรือ prod ลักษณะของ stage มีดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "แต่ละ stage มี **invoke URL** ของตัวเอง (URL ที่ client ใช้เรียก)",
            "แต่ละ stage เก็บ history ของ deployment",
            "**rollback** ได้ง่าย โดยเปลี่ยน deployment ที่ stage ชี้ไป"
          ]
        },
        {
          "type": "paragraph",
          "text": "สิ่งที่ข้อสอบชอบถามเกี่ยวกับ deployment:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ทุกครั้งที่แก้ API ต้อง Deploy** ไปที่ stage ใหม่/เดิม ไม่เช่นนั้นการเปลี่ยนแปลงไม่มีผล (ข้อสอบชอบถามว่า 'แก้แล้วแต่ไม่เห็นผล')",
            "แต่ละ stage เก็บ **deployment history** และ **rollback** ได้โดยชี้ stage ไป deployment เดิม",
            "Invoke URL: `https://{api-id}.execute-api.{region}.amazonaws.com/{stage}`"
          ]
        }
      ]
    },
    {
      "id": "stage-variables",
      "no": "04",
      "title": "Stage Configurations & Stage Variables",
      "blocks": [
        {
          "type": "heading",
          "text": "Stage Variables"
        },
        {
          "type": "paragraph",
          "text": "**Stage variables** เปรียบเหมือน environment variables ของ API Gateway คือค่าที่เปลี่ยนได้ตาม stage โดยไม่ต้องแก้โค้ด"
        },
        {
          "type": "bulletList",
          "items": [
            "**ใช้เมื่อ:** แต่ละ stage ชี้ไป Lambda alias (ชื่อเรียก version ของ Lambda เช่น dev/prod) หรือ HTTP endpoint คนละตัว",
            "ตัวอย่างคลาสสิก: ตั้ง `${stageVariables.lambdaAlias}` ใน integration",
            "stage prod ใส่ค่า `prod`, stage dev ใส่ค่า `dev`",
            "ผลคือ prod เรียก prod alias และ dev เรียก dev alias เอง"
          ]
        },
        {
          "type": "code",
          "text": "// ใช้ stage variable ใน Lambda integration ARN\narn:aws:lambda:us-east-1:123456789012:function:myFunction:${stageVariables.lambdaAlias}\n\n// ใช้ใน HTTP integration URL\nhttp://${stageVariables.url}/resource",
          "lang": "text"
        },
        {
          "type": "paragraph",
          "text": "ข้อควรรู้เพิ่มเติมเกี่ยวกับ stage variables และการตั้งค่าต่อ stage:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Stage variables** ส่งเข้า Lambda ผ่าน **`context`** ได้ (เช่น `stageVariables` ใช้เลือก alias ของ Lambda)",
            "Stage variables ใช้ได้ใน **Lambda function ARN/alias**, **HTTP endpoint URL** และ **mapping templates** (`$stageVariables.name`) — ห้ามเก็บ secret ไว้ที่นี่",
            "ตั้งค่าต่อ stage ได้เช่น **caching, logging, throttling, X-Ray tracing** (เครื่องมือตามรอย request ข้าม service), **WAF** (firewall กันโจมตีเว็บ), **client certificate** (ใบรับรองที่ API Gateway ใช้ยืนยันตัวกับ backend)"
          ]
        }
      ]
    },
    {
      "id": "canary-deployments",
      "no": "05",
      "title": "Canary Deployments",
      "blocks": [
        {
          "type": "heading",
          "text": "Canary Deployments"
        },
        {
          "type": "paragraph",
          "text": "**Canary deployment** ทำที่ระดับ **stage** ใช้ทดสอบ release ใหม่กับผู้ใช้กลุ่มเล็กก่อน แล้วค่อย promote ให้ใช้เต็ม"
        },
        {
          "type": "bulletList",
          "items": [
            "แบ่ง traffic บางส่วน (เช่น 10%) ไปยัง **canary** ซึ่งเป็น version ใหม่ ส่วนที่เหลือยังไป version เดิม",
            "metrics และ logs ของ canary แยกดูได้",
            "ตั้ง stage variables เฉพาะ canary ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Canary deployment เป็น feature ของ **REST API** โดยทั่วไป กำหนด traffic split (เช่น 10% ไป canary) แล้วค่อย **promote** canary ขึ้นเป็น production เมื่อมั่นใจ"
        },
        {
          "type": "paragraph",
          "text": "วิธีใช้ canary ในทางปฏิบัติ และวิธีถอยกลับเมื่อมีปัญหา:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Canary**: แยก **log และ metric** ของ canary ออกจาก stage หลักได้ และ override stage variable เฉพาะ canary ได้",
            "ตั้ง **% traffic ไป canary** แล้ว **promote canary** เมื่อมั่นใจ หรือ **ลบ canary** เพื่อ rollback",
            "ตัวอย่าง: ใช้ stage variable ชี้ Lambda alias ต่างกันสำหรับ canary"
          ]
        }
      ]
    },
    {
      "id": "integration-types",
      "no": "06",
      "title": "Integration Types (Lambda Proxy/Non-Proxy, HTTP, AWS, Mock)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Integration คือวิธีที่ API Gateway ส่งต่อ request ไปยัง backend และรับ response กลับมา มี integration types หลายแบบ ต่างกันที่ระดับการ transform ข้อมูล"
        },
        {
          "type": "subCard",
          "title": "Lambda Proxy Integration",
          "desc": "ส่ง **request ทั้งหมด** (headers, query string, path, body) เข้า Lambda เป็น event ก้อนเดียว. Lambda ต้องคืน response รูปแบบที่กำหนด คือมี `statusCode`, `headers`, `body`. **ไม่ใช้ mapping template** — ตั้งค่าง่ายและยืดหยุ่นสุด"
        },
        {
          "type": "subCard",
          "title": "Lambda custom integration (`AWS`)",
          "desc": "ต้องตั้งค่า **integration request/response mapping templates (VTL)** เพื่อแปลง request ก่อนส่งเข้า Lambda และแปลง response ก่อนส่งกลับ client — ควบคุมรูปแบบข้อมูลได้ละเอียด (เดิมเรียก Lambda Non-Proxy)"
        },
        {
          "type": "subCard",
          "title": "HTTP Proxy (`HTTP_PROXY`)",
          "desc": "ส่งต่อ request ไปยัง HTTP backend (เช่น ALB) โดยไม่มี mapping template และ API Gateway ส่ง response กลับตามเดิม เพิ่ม HTTP header ได้ เช่น API key ที่ backend ได้รับ แต่ client ไม่เห็น"
        },
        {
          "type": "subCard",
          "title": "HTTP custom integration (`HTTP`)",
          "desc": "ส่งต่อไปยัง **HTTP backend** เช่น internal HTTP API, on-premises, ALB และใช้ **mapping template** แปลง request/response ได้ เช่น JSON↔XML สำหรับ SOAP"
        },
        {
          "type": "subCard",
          "title": "AWS Service Integration",
          "desc": "เรียก **AWS service action โดยตรง** เช่น expose REST API ที่เขียน message ลง **SQS** หรือ start **Step Functions** workflow โดยไม่ต้องผ่าน Lambda — ลด cost และ point of failure"
        },
        {
          "type": "subCard",
          "title": "Mock Integration",
          "desc": "API Gateway คืน response เองโดย **ไม่ส่งไป backend** ใด ๆ ใช้ทดสอบ, ทำ health check, หรือ return static response (เช่นใช้ตอบ CORS preflight)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์แนว 'expose API ที่เก็บข้อความลง SQS โดยไม่ใช้ Lambda เพื่อลด cost' คำตอบคือ **AWS Service Integration** (มักคู่กับ mapping template เพื่อแปลง request เป็น SQS SendMessage action)",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "เวลาสร้าง API ด้วย CloudFormation/OpenAPI จะต้องระบุค่า **`type`** ของ integration ซึ่งตรงกับแบบข้างบน:"
        },
        {
          "type": "bulletList",
          "items": [
            "ค่า **`type`** ของ integration ที่ต้องจำ:",
            "**`AWS_PROXY`** = Lambda proxy",
            "**`AWS`** = Lambda custom (non-proxy) และ AWS service integration อื่น",
            "**`HTTP_PROXY`** = HTTP proxy",
            "**`HTTP`** = HTTP custom (ต้องตั้ง mapping เอง)",
            "**`MOCK`** = ตอบกลับเองโดยไม่ไป backend"
          ]
        }
      ]
    },
    {
      "id": "mapping-templates",
      "no": "07",
      "title": "Mapping Templates (VTL) & Request/Response Transformation",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Mapping template** คือแม่แบบที่ใช้แปลงรูปร่างข้อมูลระหว่าง client กับ backend เขียนด้วยภาษา **VTL (Velocity Template Language)**"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ได้กับ **non-proxy integration** เท่านั้น เพราะ proxy ส่งข้อมูลต่อตามเดิม",
            "แปลงได้สองทาง: **request** (ก่อนเข้า backend) และ **response** (ก่อนคืน client)"
          ]
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่างงานที่ mapping template ทำได้ (ใช้ตอบโจทย์ว่า \"ต้องแปลงข้อมูลโดยไม่แก้ backend\"):"
        },
        {
          "type": "bulletList",
          "items": [
            "เปลี่ยน **JSON เป็น XML (SOAP)** หรือกลับกัน (SOAP = โปรโตคอลเก่าที่ใช้ XML)",
            "เปลี่ยนชื่อ field / renaming keys",
            "filter ข้อมูลบาง field ออก",
            "ดึงค่าจาก **query string / path / headers** มาประกอบเป็น body",
            "เปลี่ยน **Content-Type** ของ response",
            "map request ให้กลายเป็น AWS service action (เช่น SQS SendMessage)"
          ]
        },
        {
          "type": "paragraph",
          "text": "การจะให้ mapping template ทำงาน ต้องตั้งค่า **Content-Type** (เช่น `application/json`) ใน Integration Request และ Integration Response ให้ตรง"
        },
        {
          "type": "code",
          "text": "## ตัวอย่าง VTL mapping template ดึงค่ามาประกอบ\n#set($inputRoot = $input.path('$'))\n{\n  \"orderId\": \"$input.params('orderId')\",\n  \"customer\": \"$inputRoot.name\",\n  \"region\": \"$context.identity.sourceIp\"\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**Mapping templates ใช้ไม่ได้กับ Lambda Proxy integration** และ **ไม่มีใน HTTP API** ทั้งสิ้น. ถ้าโจทย์ต้อง transform/reshape payload (เช่น SOAP-to-REST, JSON-to-XML) ต้องใช้ **REST API + non-proxy integration + mapping template**",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "openapi-import",
      "no": "08",
      "title": "OpenAPI (Swagger) Import/Export",
      "blocks": [
        {
          "type": "paragraph",
          "text": "API Gateway รองรับ **import/export OpenAPI (Swagger) spec** ได้"
        },
        {
          "type": "paragraph",
          "text": "**OpenAPI (เดิมชื่อ Swagger)** คือไฟล์มาตรฐานที่อธิบาย API ทั้งตัว ใช้ประโยชน์ได้ดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "define API จากไฟล์ spec เดียวได้",
            "generate **SDK** ให้ client ภาษาต่าง ๆ ได้ (JavaScript, iOS, Android เป็นต้น)",
            "export เป็น OpenAPI 3 ได้เพื่อ documentation"
          ]
        },
        {
          "type": "paragraph",
          "text": "รายละเอียดที่ใช้จริงตอน import/export และข้อสอบมักถามชื่อ extension:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Import** OpenAPI 2.0/3.0 เพื่อสร้าง/อัปเดต REST API (`aws apigateway import-rest-api`) — ใช้กับ **SAM/CloudFormation** (เครื่องมือเขียน infrastructure เป็นโค้ด) ผ่าน `DefinitionBody`/`DefinitionUri` ได้",
            "ส่วนขยาย **`x-amazon-apigateway-integration`** ใช้กำหนด integration, **`x-amazon-apigateway-request-validator`** ใช้กำหนด request validation ใน spec",
            "**Export** เป็น OpenAPI/Swagger เพื่อทำ documentation, และ **Generate SDK** สำหรับ client (JavaScript, iOS, Android, Java ฯลฯ)"
          ]
        }
      ]
    },
    {
      "id": "caching",
      "no": "09",
      "title": "Caching (Per-Stage, TTL, Invalidation)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "API Gateway **caching** ช่วยลดจำนวน request ที่ส่งไป backend ทำให้ลด latency และ load. cache เป็นการเก็บ **response** ของ endpoint ไว้"
        },
        {
          "type": "paragraph",
          "text": "ค่าและข้อจำกัดของ cache ที่ต้องรู้ก่อนเปิดใช้:"
        },
        {
          "type": "bulletList",
          "items": [
            "Cache ตั้งค่าที่ระดับ **stage** (และ override per-method ได้)",
            "**Default TTL** (time-to-live = อายุของ response ใน cache ก่อนหมดอายุ) **= 300 วินาที**, ตั้งได้ตั้งแต่ **0 ถึง 3600 วินาที** (0 = ปิด cache)",
            "ขนาด cache ตั้งแต่ **0.5 GB ถึง 237 GB**",
            "Cache มี **ค่าใช้จ่าย** จึงแนะนำให้เปิดเฉพาะ production",
            "Cache key (ตัวระบุว่า request ไหนใช้ response ที่ cache ไว้ตัวเดียวกัน) default มาจาก request parameters; กำหนด **cache key parameters** ได้",
            "เมื่อเปิด cache ที่ stage จะ cache เฉพาะ method **GET** เป็น default (method อื่นต้อง override per-method) · response ที่ cache ได้ใหญ่สุด **1 MB** (วัดหลัง compress)",
            "ถ้า response มีข้อมูลอ่อนไหว เลือก **Encrypt cache data** (ตั้งต่อ method ได้) · การสร้าง/ลบ cache ใช้เวลาราว **4 นาที** และเปลี่ยนขนาด cache จะล้างข้อมูลเดิมทั้งหมด",
            "ตรวจว่า cache ทำงานด้วย CloudWatch metrics (กราฟตัวเลขสถิติของ AWS) **`CacheHitCount`** / **`CacheMissCount`**"
          ]
        },
        {
          "type": "heading",
          "text": "Cache Invalidation"
        },
        {
          "type": "paragraph",
          "text": "**Invalidate** = สั่งล้าง cache เพื่อให้ดึงข้อมูลใหม่จาก backend. client สามารถ **invalidate (flush)** cache ได้โดยส่ง header **`Cache-Control: max-age=0`**"
        },
        {
          "type": "bulletList",
          "items": [
            "ต้องมี **IAM authorization** ที่อนุญาต action `InvalidateCache` มิฉะนั้นใคร ๆ ก็ flush cache ได้",
            "flush cache ทั้ง stage ได้จาก console เช่นกัน"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าไม่ตั้ง policy คุม cache invalidation ใครก็ flush cache ได้ แล้ว backend จะโดน request ถล่ม",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "paragraph",
          "text": "วิธีป้องกันปัญหาข้างบน:"
        },
        {
          "type": "bulletList",
          "items": [
            "ทางแก้: เพิ่ม policy ที่อนุญาต `execute-api:InvalidateCache` ให้เฉพาะ caller ที่ควรทำได้ (ไม่รองรับ cross-account)",
            "request ที่ไม่ได้รับอนุญาต เลือกได้ 2 แบบ: **fail ด้วย 403** หรือ **ละเว้น header** (จะแนบ warning header หรือไม่ก็ได้)"
          ]
        }
      ]
    },
    {
      "id": "throttling-usage-plans",
      "no": "10",
      "title": "Throttling, Usage Plans & API Keys",
      "blocks": [
        {
          "type": "paragraph",
          "text": "API Gateway มี throttling หลายระดับเพื่อป้องกัน backend จาก traffic ที่มากเกิน และใช้ usage plans + API keys เพื่อ monetize/จำกัดการใช้งานต่อ customer"
        },
        {
          "type": "heading",
          "text": "Account-level & Stage/Method Throttling"
        },
        {
          "type": "paragraph",
          "text": "**Throttling** = จำกัดอัตรา request ที่เข้ามา เพื่อไม่ให้ backend ล่ม. มีกติกาหลายระดับ ตั้งแต่ทั้ง account ลงมาถึงแต่ละ method:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Account-level limit (soft, default ~10,000 RPS)** ต่อ region — ขอเพิ่มได้ (RPS = requests per second, soft = ขอเพิ่มได้)",
            "**Burst limit default ~5,000 requests** (burst = จำนวน request ที่รับได้พร้อมกันช่วงสั้น ๆ ใช้ token bucket)",
            "ตั้ง throttling per **stage** หรือ per **method** ได้",
            "ถ้าเกิน limit จะได้ **429 Too Many Requests** (client ควร retry แบบ exponential backoff)",
            "หนึ่ง API ที่ throttle หนักอาจทำให้ทั้ง account ถูกกระทบ — ใช้ stage/method limit เพื่อป้องกัน"
          ]
        },
        {
          "type": "heading",
          "text": "Usage Plans & API Keys"
        },
        {
          "type": "paragraph",
          "text": "**Usage plan** คือชุดกติกาที่ผูกกับ **API keys** มี 2 ส่วน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**throttle (rate/burst)** = เรียกได้เร็วแค่ไหน",
            "**quota** = เรียกได้กี่ request ต่อ วัน/สัปดาห์/เดือน",
            "**API key** คือ string ที่ client ส่งใน header **`x-api-key`** เพื่อบอกว่าเป็นลูกค้ารายไหน แล้ว API Gateway จะใช้ usage plan ของรายนั้น",
            "เหมาะกับการขาย API ให้ลูกค้าหลายราย โดยแต่ละรายได้โควต้าไม่เท่ากัน"
          ]
        },
        {
          "type": "paragraph",
          "text": "ขั้นตอนตั้งค่า และข้อจำกัดของ usage plan / API key:"
        },
        {
          "type": "bulletList",
          "items": [
            "ลำดับตั้งค่า: สร้าง **API key** -> สร้าง **usage plan** (throttle + quota) -> **เพิ่ม API stage** เข้า usage plan -> **เพิ่ม API key** เข้า usage plan (และตั้ง method ให้ **require API key**)",
            "API key ผูกกับหลาย usage plan ได้ และ usage plan ผูกกับหลาย stage ได้ แต่ key หนึ่งอยู่ได้ **แค่ 1 usage plan ต่อ 1 stage**",
            "Usage plan, API key ใช้ได้เฉพาะ **REST API** (HTTP API ไม่มี)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "**API key เพียงอย่างเดียวไม่ใช่ authentication** — มันใช้ identify/throttle/quota เท่านั้น ไม่ได้พิสูจน์ตัวตนเชิง security. ถ้าโจทย์ถาม 'จำกัดจำนวน request ต่อเดือนต่อลูกค้า + meter การใช้งาน' คำตอบคือ **Usage Plan + API Keys**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "monitoring-logging-tracing",
      "no": "11",
      "title": "Monitoring, Logging & Tracing",
      "blocks": [
        {
          "type": "heading",
          "text": "CloudWatch Logs"
        },
        {
          "type": "paragraph",
          "text": "API Gateway เขียน log ลง **CloudWatch Logs** ได้ 2 แบบ ที่ใช้ต่างจุดประสงค์กัน (ข้อสอบชอบถามให้แยก):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Execution logging**: log การทำงานภายใน (request/response ไป backend, error) เปิดต่อ stage ได้ระดับ **ERROR / INFO** (เก็บใน log group `API-Gateway-Execution-Logs_{api-id}/{stage}`)",
            "**Access logging**: log ว่าใครเรียก API อย่างไร กำหนด **format** เอง (เช่น `$context.requestId`, `$context.identity.sourceIp`) และREST API ส่งไป **CloudWatch Logs หรือ Amazon Data Firehose** (บริการส่งข้อมูลสตรีมต่อไปยังที่เก็บ เช่น S3) ได้ (HTTP API ส่งได้เฉพาะ CloudWatch Logs)",
            "ต้องตั้ง **CloudWatch Logs role ARN** ใน API Gateway account settings ก่อน (ให้ API Gateway เขียน log ได้)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "ปกปิดข้อมูลส่วนตัว (PII) ใน log",
          "body": "PII = ข้อมูลที่ระบุตัวบุคคลได้. log ของ API อาจมีข้อมูลอ่อนไหว เช่น อีเมล เลขบัตร. อย่า log body ทั้งก้อนถ้าไม่จำเป็น และถ้าต้อง log ให้ใช้ data protection policy ตามรายการข้างล่าง"
        },
        {
          "type": "bulletList",
          "items": [
            "ใช้ **CloudWatch Logs data protection policy** ที่ log group เพื่อ **ตรวจและ mask** ข้อมูลตามชนิดที่เลือก (managed data identifiers)",
            "ระบบ mask ตอน log เข้ามา (log เก่าก่อนตั้ง policy ไม่ถูก mask)",
            "มีแค่คนที่ได้สิทธิ์ `logs:Unmask` เท่านั้นที่เห็นค่าจริง"
          ]
        },
        {
          "type": "heading",
          "text": "CloudWatch Metrics (namespace AWS/ApiGateway)"
        },
        {
          "type": "paragraph",
          "text": "**Metrics** คือตัวเลขสถิติที่ API Gateway ส่งให้ CloudWatch อัตโนมัติ (namespace = หมวดที่เก็บ metric ของ service นี้). ใช้ตั้ง alarm และดูสุขภาพ API:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Count**: จำนวน request ทั้งหมด | **4XXError** (client) / **5XXError** (server)",
            "**Latency**: เวลารวมจากรับ request ถึงตอบ client | **IntegrationLatency**: เวลาที่รอ backend (Latency − IntegrationLatency ≈ overhead ของ API Gateway)",
            "**CacheHitCount / CacheMissCount**: วัดประสิทธิภาพ cache",
            "metric ระดับ **method/resource** ต้องเปิด **Detailed metrics** ต่อ stage (มีค่าใช้จ่ายเพิ่ม) — ค่า default ระดับ API/stage ส่งทุก 1 นาที"
          ]
        },
        {
          "type": "heading",
          "text": "AWS X-Ray"
        },
        {
          "type": "paragraph",
          "text": "**X-Ray** คือบริการ tracing: ตามรอย 1 request ว่าวิ่งผ่าน service ไหนบ้างและช้าที่จุดใด (service map = แผนภาพแสดง service ที่เชื่อมกัน)"
        },
        {
          "type": "bulletList",
          "items": [
            "เปิด **X-Ray tracing** ต่อ stage ของ **REST API** เพื่อ trace request ตั้งแต่ API Gateway ผ่าน Lambda/backend และดู service map",
            "**HTTP API ไม่รองรับ X-Ray tracing และไม่มี execution logs** (มีแค่ access logs ไป CloudWatch Logs + metrics)",
            "ใช้ร่วมกับ **X-Ray sampling rules** (กติกาเลือกว่าจะ trace กี่ % ของ request) เพื่อควบคุมปริมาณ trace"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ต้องการดู **ว่า API ถูกเรียกโดยใครบ้าง** -> **access logs** | debug request ภายใน -> **execution logs** | หา bottleneck ข้าม service -> **X-Ray** | alarm เมื่อ error สูง -> **CloudWatch metrics (4XXError/5XXError) + alarm**",
          "title": "Tips: เลือกเครื่องมือ"
        }
      ]
    },
    {
      "id": "cors-validation-responses",
      "no": "12",
      "title": "CORS, Request Validation & Gateway Responses",
      "blocks": [
        {
          "type": "heading",
          "text": "CORS (Cross-Origin Resource Sharing)"
        },
        {
          "type": "paragraph",
          "text": "**CORS** ต้องเปิดเมื่อ browser เรียก API จาก **domain ที่ต่างจาก API** (เช่น เว็บบน S3 เรียก API คนละ domain) เพราะ browser บล็อกการเรียกข้าม domain โดย default เพื่อความปลอดภัย"
        },
        {
          "type": "bulletList",
          "items": [
            "ก่อนเรียกจริง browser จะส่ง **preflight request (OPTIONS)** ไปถามก่อน",
            "ต้องตอบกลับ 3 header: **`Access-Control-Allow-Origin`** (domain ไหนเรียกได้), **`Access-Control-Allow-Methods`** (method ไหนใช้ได้), **`Access-Control-Allow-Headers`** (header ไหนส่งมาได้)",
            "กดเปิด CORS ใน console ได้ ระบบจะสร้าง OPTIONS method ให้เอง"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "เมื่อใช้ **Lambda Proxy integration** API Gateway **ไม่ inject CORS headers ให้อัตโนมัติ** สำหรับ actual response (แม้ preflight OPTIONS จะถูกจัดการให้) — Lambda ต้องคืน header **`Access-Control-Allow-Origin`** เอง. นี่คือสาเหตุยอดฮิตของ CORS error ในข้อสอบ scenario",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "heading",
          "text": "Request Validation"
        },
        {
          "type": "paragraph",
          "text": "**REST API** ทำ **request validation** ได้ที่ระดับ API Gateway ก่อนส่งไป backend"
        },
        {
          "type": "bulletList",
          "items": [
            "ตรวจว่า required **query string params / headers** มีครบ",
            "ตรวจว่า **request body** ตรงตาม **JSON Schema (request model)** ที่กำหนด",
            "ช่วยลดการ invoke Lambda ที่ไม่จำเป็น (ลด cost) และคืน error เร็วขึ้น"
          ]
        },
        {
          "type": "paragraph",
          "text": "พฤติกรรมของ validation และวิธีตั้งค่า:"
        },
        {
          "type": "bulletList",
          "items": [
            "ถ้า validation ไม่ผ่าน API Gateway ตอบ **400** ทันที โดยไม่เรียก backend",
            "ตรวจ parameter แค่ว่า **มีและไม่ว่าง** เท่านั้น ไม่ตรวจ type หรือ format",
            "ตั้งผ่าน **request validator** แล้วผูกกับแต่ละ method (ใส่ใน OpenAPI ด้วย `x-amazon-apigateway-request-validator` ได้) เช่น validator แบบตรวจเฉพาะ parameter หรือตรวจทั้ง parameter + body"
          ]
        },
        {
          "type": "heading",
          "text": "Gateway Responses"
        },
        {
          "type": "paragraph",
          "text": "**Gateway Responses** ใช้ปรับแต่ง response ที่ API Gateway สร้างเองเมื่อเกิด error **ก่อนถึง backend**"
        },
        {
          "type": "bulletList",
          "items": [
            "ชนิด error ที่ปรับแต่งได้ เช่น 4XX/5XX, ACCESS_DENIED, UNAUTHORIZED, THROTTLED, missing authentication, DEFAULT_4XX",
            "override status code, body และเพิ่ม header ได้ (เช่น CORS headers ในกรณี error)",
            "ทำให้ client ได้ response ที่สม่ำเสมอ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "อยากให้ **CORS headers ปรากฏแม้ตอน error (เช่น 4XX)** ต้องไปแก้ที่ **Gateway Responses** เพิ่ม `Access-Control-Allow-Origin` ใน DEFAULT_4XX/DEFAULT_5XX. และ request validation ที่ตรวจ body ต้องผูกกับ **request model (JSON Schema)**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "authorization",
      "no": "13",
      "title": "Authorization (IAM/Sig v4, Cognito, Lambda Authorizer)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "API Gateway รองรับการ authorize/authenticate request หลายแบบ ออกสอบบ่อยมากเรื่อง 'เลือก authorizer ตาม use case'"
        },
        {
          "type": "subCard",
          "title": "IAM Permissions + Sig v4",
          "desc": "เหมาะกับ user/role ภายใน AWS หรือแอปที่มี AWS credentials. client **เซ็น request ด้วย Signature v4** (ลายเซ็นจาก credentials) แล้ว API Gateway ตรวจสิทธิ์จาก IAM policy. ใช้ร่วมกับ **resource policy** ได้ (เปิดให้ account อื่น, จำกัด IP, จำกัดให้เข้าผ่าน VPC เท่านั้น)"
        },
        {
          "type": "subCard",
          "title": "Cognito User Pools Authorizer",
          "desc": "API Gateway ตรวจ **token (JWT) จาก Cognito User Pool** ให้อัตโนมัติ ไม่ต้องเขียนโค้ด custom. เหมาะกับ user ภายนอก (web/mobile app users). client ส่ง token ใน Authorization header"
        },
        {
          "type": "subCard",
          "title": "Lambda Authorizer (Custom Authorizer)",
          "desc": "ใช้ **Lambda function** เป็นตัวตรวจ token/auth logic เอง — flexible ที่สุด รองรับ OAuth, SAML, 3rd-party auth, token แบบ custom. Lambda คืน **IAM policy** ที่ allow/deny. ผลลัพธ์ **cache ได้** (TTL) เพื่อลดการเรียก Lambda ซ้ำ"
        },
        {
          "type": "comparison",
          "headers": [
            "Authorizer",
            "เหมาะกับ",
            "พิสูจน์ตัวตน?",
            "Custom logic?"
          ],
          "rows": [
            [
              "IAM + Sig v4",
              "AWS users/roles, internal apps",
              "ใช่ (AWS creds)",
              "ผ่าน IAM/resource policy"
            ],
            [
              "Cognito User Pools",
              "external app users (managed)",
              "ใช่ (JWT)",
              "ไม่ (จัดการให้)"
            ],
            [
              "Lambda Authorizer",
              "3rd-party / OAuth / custom token",
              "ใช่ (logic เราเขียน)",
              "ใช่ เต็มที่"
            ],
            [
              "API Key (usage plan)",
              "metering/throttling",
              "ไม่ใช่ auth จริง",
              "-"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เลือก authorizer ตามชนิดผู้เรียก (ดูรายการ mapping ด้านล่าง) โดยดูว่าผู้เรียกเป็นใคร: user ภายนอก, ระบบใน AWS หรือ token แบบพิเศษ",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "**Authorizer** = ด่านตรวจที่ API Gateway ใช้เช็คสิทธิ์ก่อนปล่อย request เข้า backend. จับคู่ตามผู้เรียกดังนี้:"
        },
        {
          "type": "bulletList",
          "items": [
            "ผู้ใช้ภายนอก managed → **Cognito User Pools authorizer**",
            "AWS internal/service-to-service → **IAM + Sig v4**",
            "ต้องการ OAuth/3rd-party/token แปลก ๆ → **Lambda authorizer**",
            "ต้องการ cross-account หรือ IP/VPC restriction → ใช้ **resource policy + IAM**"
          ]
        },
        {
          "type": "heading",
          "text": "Resource Policy & Lambda Authorizer"
        },
        {
          "type": "paragraph",
          "text": "รายละเอียดเพิ่มของ authorizer แต่ละแบบ รวมถึงเรื่อง custom domain (ชื่อเว็บของเราเองแทน URL ยาว ๆ ของ AWS) ที่มักออกสอบคู่กัน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Resource policy**: JSON ผูกกับ API ใช้ **อนุญาต cross-account**, **จำกัด source IP/CIDR** และ **จำกัดผ่าน VPC endpoint** (ใช้ได้กับ API ทุก endpoint type)",
            "**Lambda authorizer** มี 2 แบบ: **TOKEN** (ดูแค่ bearer token/JWT ตัวเดียว) และ **REQUEST** (ดู header, query string, stage variable, context ได้หลายค่า — แนะนำ)",
            "Lambda authorizer คืนผลเป็น **IAM policy** (Allow/Deny) และ API Gateway **cache ผลไว้ตาม TTL** (default 300 วินาที, สูงสุด 3600) จะได้ไม่ต้องเรียก Lambda ทุก request",
            "**Cognito User Pools authorizer**: Cognito ทำ authentication และ API Gateway ทำ authorization ตาม method  |  Cognito **Identity Pool** ใช้เป็น authorizer ตรง ๆ ไม่ได้",
            "**Custom domain + HTTPS**: ใช้ certificate จาก **ACM** (AWS Certificate Manager = บริการออก/จัดการใบรับรอง HTTPS) — edge-optimized ต้องขอ/import ที่ **us-east-1**, ส่วน Regional ต้องอยู่ **Region เดียวกับ API**",
            "จากนั้นสร้าง **Route 53 alias/CNAME** (record ใน DNS ของ AWS ที่ชี้ชื่อ domain ไปยังปลายทาง) ชี้ domain มาที่ API",
            "ถ้าอยากให้ client เข้าได้เฉพาะผ่าน custom domain ให้ **ปิด default `execute-api` endpoint** (`disableExecuteApiEndpoint`) — ใครเรียก URL เดิมจะได้ **403 Forbidden** และต้อง deploy ใหม่ก่อนมีผล (ใช้ได้ทั้ง REST และ HTTP API)"
          ]
        }
      ]
    },
    {
      "id": "rest-vs-http-api",
      "no": "14",
      "title": "REST API vs HTTP API vs WebSocket API",
      "blocks": [
        {
          "type": "heading",
          "text": "3 ประเภทของ API"
        },
        {
          "type": "subCard",
          "title": "REST API",
          "desc": "ฟีเจอร์ครบที่สุด เหมาะกับ API ที่ต้องการ fine-grained control. รองรับ API keys, usage plans, request/response transformation (mapping templates), caching, edge-optimized endpoints, WAF, request validation. ราคาแพงกว่า HTTP API"
        },
        {
          "type": "subCard",
          "title": "HTTP API",
          "desc": "ใหม่กว่า ราคาถูกกว่า (ลดได้ถึง ~70%) latency ต่ำกว่า เหมาะกับ Lambda/HTTP backend ง่าย ๆ. รองรับ proxy integration และ OIDC/OAuth2 authorization ได้ดี. ตัดฟีเจอร์บางอย่างออก: ไม่มี mapping templates, ไม่มี API keys/usage plans, ไม่มี caching"
        },
        {
          "type": "subCard",
          "title": "WebSocket API",
          "desc": "รองรับการสื่อสารแบบ two-way real-time (server push ได้) เหมาะกับ chat apps, real-time dashboards, multiplayer games ใช้ routes ที่ map ด้วย route selection expression (นิพจน์ที่อ่านข้อความของ client เพื่อเลือกว่าจะส่งไป route ไหน)"
        },
        {
          "type": "comparison",
          "headers": [
            "ฟีเจอร์",
            "REST API",
            "HTTP API"
          ],
          "rows": [
            [
              "ราคา",
              "แพงกว่า",
              "ถูกกว่า (~70%)"
            ],
            [
              "API keys / Usage plans",
              "มี",
              "ไม่มี"
            ],
            [
              "Mapping templates (VTL)",
              "มี",
              "ไม่มี"
            ],
            [
              "Caching",
              "มี",
              "ไม่มี"
            ],
            [
              "Edge-optimized endpoint",
              "มี",
              "Regional เท่านั้น"
            ],
            [
              "Cognito authorizer",
              "มี",
              "มี (JWT/OIDC ด้วย)"
            ],
            [
              "Lambda authorizer",
              "มี",
              "มี"
            ],
            [
              "IAM authorizer",
              "มี",
              "มี"
            ],
            [
              "Request validation",
              "มี",
              "ไม่มี"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "เลือกชนิด API ตามคีย์เวิร์ดในโจทย์ (ดูรายการด้านล่าง): ถ้าเน้นราคา/ความเร็วให้คิดถึง HTTP API ถ้าต้องการฟีเจอร์ครบให้คิดถึง REST API",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "paragraph",
          "text": "คีย์เวิร์ดในโจทย์กับ API ที่ควรเลือก:"
        },
        {
          "type": "bulletList",
          "items": [
            "**cost-effective / low latency / proxy ง่าย ๆ** → เลือก **HTTP API**",
            "ต้องการ **API keys, usage plans, request validation, caching หรือ mapping templates** → ต้องใช้ **REST API**",
            "ต้องการ **two-way / real-time push** → เลือก **WebSocket API**"
          ]
        }
      ]
    },
    {
      "id": "websocket-api",
      "title": "WebSocket API",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**WebSocket API** ใช้สำหรับ **two-way, stateful, real-time** เช่น chat, dashboard, เกม ต่างจาก REST API ที่เป็น request/response ลูกค้าเชื่อมต่อด้วย URL แบบ **wss://**"
        },
        {
          "type": "paragraph",
          "text": "องค์ประกอบของ WebSocket API ที่ต้องรู้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Route selection expression** เช่น `$request.body.action` ใช้เลือก route จากข้อความที่ client ส่งมา",
            "**Route keys พิเศษ**: `$connect` (ตอนเริ่มเชื่อมต่อ), `$disconnect` (ตอนตัด), `$default` (ไม่ตรง route ใด)",
            "API Gateway เก็บ **connection ID** (รหัสประจำการเชื่อมต่อของ client แต่ละคน) ของแต่ละ client",
            "ฝั่ง backend ใช้ **callback URL** `https://{api-id}.execute-api.{region}.amazonaws.com/{stage}/@connections/{connectionId}` ส่งข้อมูลกลับ",
            "**POST** = ส่งข้อความ, **GET** = ดูสถานะ connection, **DELETE** = ตัด connection"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"real-time two-way / push จาก server ไปหา client หลายคน\" -> **API Gateway WebSocket API** (backend ส่งข้อความด้วย `@connections` callback URL)"
        }
      ],
      "no": "15"
    },
    {
      "id": "architecture-patterns",
      "no": "16",
      "title": "Architecture Patterns",
      "blocks": [
        {
          "type": "paragraph",
          "text": "รูปแบบสถาปัตยกรรมที่ใช้ API Gateway บ่อยในข้อสอบ (ลูกศร -> คือทิศทางที่ request/ข้อมูลไหล):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Serverless web/mobile backend**: Client -> **API Gateway** -> **Lambda** -> **DynamoDB** (+ **Cognito** authorizer สำหรับ user login)",
            "**Static site + API**: **S3 + CloudFront** เสิร์ฟหน้าเว็บ, เรียก API ผ่าน API Gateway (ต้องจัดการ **CORS**)",
            "**Decouple ด้วย queue**: API Gateway -> **AWS service integration** ส่งตรงเข้า **SQS / Kinesis Data Streams / SNS / Step Functions** โดยไม่ต้องมี Lambda (ใช้ mapping template แปลง request)",
            "หรือ Lambda -> SQS เพื่อรองรับงานยาว (async pattern)",
            "**Multi-environment**: stage (dev/test/prod) + stage variables ชี้ Lambda alias | **canary** สำหรับ release ใหม่",
            "**ป้องกัน**: **AWS WAF** (บน REST API), **throttling + usage plans**, **resource policy** / **Private endpoint** + VPC endpoint สำหรับ API ภายใน"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "โจทย์ 'ลด Lambda invocation/ cost' -> **caching, request validation** | 'ส่งข้อมูลเข้า SQS/Kinesis โดยไม่เขียนโค้ด' -> **AWS service integration + mapping template** | 'API ภายในองค์กรเท่านั้น' -> **Private API + VPC endpoint**",
          "title": "Tips: Architecture"
        }
      ]
    },
    {
      "id": "limits-key-numbers",
      "no": "17",
      "title": "Key Numbers & Limits",
      "blocks": [
        {
          "type": "comparison",
          "headers": [
            "Limit / ค่า",
            "ตัวเลขที่ต้องจำ"
          ],
          "rows": [
            [
              "Integration timeout (REST API)",
              "50 ms – **29 วินาที** (default สูงสุด); Regional/Private ขอเพิ่มเกิน 29s ได้, Edge-optimized ขอเพิ่มไม่ได้"
            ],
            [
              "Integration timeout (HTTP API)",
              "สูงสุด **30 วินาที** (ขอเพิ่มไม่ได้)"
            ],
            [
              "Payload สูงสุด",
              "10 MB"
            ],
            [
              "Cache TTL (default / range)",
              "300 วินาที / 0–3600 วินาที"
            ],
            [
              "Account throttle (soft default)",
              "~10,000 RPS"
            ],
            [
              "Burst (default)",
              "~5,000 requests"
            ],
            [
              "API key header",
              "x-api-key"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "**Integration timeout default สูงสุด 29 วินาที** ของ REST API. ถ้า Lambda/backend ใช้เวลานานกว่านั้น client จะได้ **504 (Gateway Timeout)**",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "paragraph",
          "text": "ถ้างานใช้เวลานานเกินกำหนด ทางออกมาตรฐานคือ:"
        },
        {
          "type": "bulletList",
          "items": [
            "ทางแก้มาตรฐานสำหรับงานที่ยาวกว่านี้: เปลี่ยนเป็น **asynchronous pattern** (เช่น คืน 202 ทันทีแล้วประมวลผลเบื้องหลังด้วย SQS/Step Functions แล้ว poll/notify ผล)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "อัปเดต มิ.ย. 2024: 29 วินาทีไม่ใช่ hard limit อีกต่อไป (บางประเภท)",
          "body": "**Regional REST API** และ **Private REST API** ขอ **quota increase** ผ่าน Service Quotas ให้ integration timeout **เกิน 29 วินาที** ได้ (ตั้งแต่ **มิถุนายน 2024**)"
        },
        {
          "type": "paragraph",
          "text": "ข้อยกเว้นและรายละเอียดของการขยาย timeout (ใครขยายได้/ไม่ได้):"
        },
        {
          "type": "bulletList",
          "items": [
            "เหมาะกับงานอย่าง generative AI/LLM แต่อาจต้องแลกด้วย **throttle quota ระดับ account/Region ที่ลดลง**",
            "**Edge-optimized REST API** ยังจำกัดที่ 29 วินาที",
            "**HTTP API** จำกัดที่ **30 วินาที** ขอเพิ่มไม่ได้",
            "ในข้อสอบ: ถ้างานนานกว่า 29 วินาทีแล้วได้ **504** คำตอบหลักยังคือ **async pattern** ส่วนการขอเพิ่ม timeout เป็นทางเลือกเฉพาะ Regional/Private REST API"
          ]
        }
      ]
    },
    {
      "id": "error-codes",
      "title": "HTTP Error Codes ที่ต้องแยกให้ออก",
      "blocks": [
        {
          "type": "paragraph",
          "text": "โจทย์มักให้ error code มาแล้วถามสาเหตุ ดังนั้นควรแยกว่า 4XX = ฝั่ง client ผิด ส่วน 5XX = ฝั่ง server/backend มีปัญหา:"
        },
        {
          "type": "bulletList",
          "items": [
            "**400** Bad Request: request ผิดรูปแบบ  |  **403** Access Denied: ถูกปฏิเสธโดย authorizer / resource policy / WAF  |  **429** Too Many Requests: โดน throttle",
            "**502 Bad Gateway**: backend ตอบ **รูปแบบไม่ถูกต้อง** เช่น Lambda proxy integration ส่ง response ผิด format (ขาด `statusCode`/`body`)",
            "**503 Service Unavailable**: service ใช้งานไม่ได้ชั่วคราว",
            "**504 Gateway Timeout**: integration **ตอบช้าเกิน timeout** (default สูงสุด 29 วินาทีของ REST API)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "\"Lambda proxy integration แล้วได้ 502\" -> ตรวจ **รูปแบบ response ของ Lambda** (ต้องมี statusCode, headers, body) ส่ง \"504\" -> **integration timeout**"
        }
      ],
      "no": "18"
    },
    {
      "id": "http-api-routes-jwt",
      "no": "19",
      "title": "HTTP API: Routes, AWS Integration & JWT Authorizer",
      "blocks": [
        {
          "type": "heading",
          "text": "Routes ของ HTTP API"
        },
        {
          "type": "paragraph",
          "text": "HTTP API ใช้ **route** เป็นตัวบอกว่า request แบบไหนไปที่ integration ตัวไหน (คล้าย resource + method ของ REST API แต่เขียนสั้นกว่า):"
        },
        {
          "type": "bulletList",
          "items": [
            "**Route** = HTTP method + path เช่น `GET /items`. ใช้ `ANY` แทน method ทุกตัวที่ยังไม่ได้กำหนด",
            "ถ้า request ตรงหลาย route จะเลือกแบบเจาะจงที่สุดก่อน: ตรงเป๊ะ -> ตรงแบบ greedy path `{proxy+}` (path ที่จับ URL ส่วนที่เหลือทั้งหมด) -> route **`$default`** (catch-all)",
            "**Integration** ของ HTTP API เป็นได้ทั้ง Lambda, HTTP endpoint, private integration (ต่อเข้า resource ใน VPC เช่น ALB ภายใน) หรือ AWS service",
            "**Parameter mapping** แก้ค่า header/query string/status code ได้ แต่ **แก้ body ไม่ได้** (ต่างจาก mapping template ของ REST API)"
          ]
        },
        {
          "type": "heading",
          "text": "เรียก AWS service โดยไม่ผ่าน Lambda"
        },
        {
          "type": "paragraph",
          "text": "HTTP API มี **first-class integration** คือผูก route เข้ากับ action ของ AWS service ตรง ๆ"
        },
        {
          "type": "bulletList",
          "items": [
            "เช่น **SQS SendMessage**, **EventBridge PutEvents**, **Kinesis PutRecord**, **Step Functions StartExecution**, **AppConfig GetConfiguration**",
            "ต้องสร้าง **IAM role** (ชุดสิทธิ์ที่ service สวมใช้) ให้ API Gateway มีสิทธิ์เรียก service นั้น"
          ]
        },
        {
          "type": "heading",
          "text": "JWT Authorizer (HTTP API)"
        },
        {
          "type": "paragraph",
          "text": "**JWT (JSON Web Token)** คือ token ที่ identity provider ออกให้หลัง login. **JWT authorizer** ให้ API Gateway ตรวจ token เอง **ไม่ต้องเขียน Lambda**. ใช้กับ HTTP API กับ provider ที่เป็น OIDC/OAuth 2.0 (รวมถึง Cognito User Pool)"
        },
        {
          "type": "paragraph",
          "text": "สิ่งที่ JWT authorizer ตรวจ (claim = ข้อมูลที่ฝังอยู่ใน token) และตัวเลือกเมื่อต้องการตรวจแบบอื่น:"
        },
        {
          "type": "bulletList",
          "items": [
            "ตรวจลายเซ็น (signature) ของ token และ claim: **issuer (`iss`)**, **audience (`aud`)**, **วันหมดอายุ (`exp`)** และ **scope** ที่ route ต้องการ — ผิดข้อใดข้อหนึ่งจะถูกปฏิเสธ",
            "ถ้าผ่าน API Gateway ส่ง **claims** ต่อให้ backend (เช่น Lambda) ไปตัดสินสิทธิ์ละเอียดต่อได้",
            "ถ้าต้องมี logic เอง เช่น เช็คกับระบบภายนอก หรือ token รูปแบบพิเศษ ให้ใช้ **Lambda authorizer** แทน (REST API ก็ใช้ Lambda authorizer ตรวจ JWT ได้)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Multi-tenant API",
          "body": "แอปที่หลายลูกค้า (tenant) ใช้ร่วมกัน: **อย่าเชื่อ tenant ID ที่ client ส่งมาใน body** เพราะแก้ปลอมได้"
        },
        {
          "type": "paragraph",
          "text": "วิธีที่ปลอดภัยคือให้ค่า tenant มาจาก token ที่ผ่านการตรวจแล้ว:"
        },
        {
          "type": "bulletList",
          "items": [
            "ให้ User Pool ใส่ claim เช่น `custom:tenantId` ใน token",
            "backend อ่านค่านี้จาก claims ของ authorizer เพื่อกรองข้อมูลเฉพาะ tenant นั้น"
          ]
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "บริษัทต้องการสร้าง REST API ที่ cost ต่ำที่สุด, latency ต่ำ, ทำ proxy ไป Lambda แบบง่าย ๆ ไม่ต้องการ API keys, usage plans หรือ caching ควรเลือก API type ใด?",
      "options": [
        "REST API (edge-optimized)",
        "WebSocket API",
        "HTTP API",
        "REST API (private)"
      ],
      "answerIndex": 2,
      "explanation": "HTTP API ราคาถูกกว่า REST API ราว 70%, latency ต่ำกว่า และเหมาะกับ proxy integration ง่าย ๆ. โจทย์ระบุชัดว่าไม่ต้องการ API keys/usage plans/caching ซึ่งเป็นฟีเจอร์ของ REST API พอดี จึงเลือก HTTP API. WebSocket ใช้สำหรับ two-way real-time ไม่ตรงโจทย์"
    },
    {
      "q": "ทีมต้องการ expose REST API ที่รับ request แล้วเขียน message ลง SQS queue โดยตรง โดยไม่ใช้ Lambda เพื่อลด cost และจุด failure ควรใช้ integration แบบใด?",
      "options": [
        "Lambda proxy integration",
        "Mock integration",
        "AWS Service integration",
        "HTTP integration"
      ],
      "answerIndex": 2,
      "explanation": "AWS Service integration ให้ API Gateway เรียก AWS service action โดยตรง (เช่น SQS SendMessage) โดยไม่ต้องผ่าน Lambda มักใช้คู่กับ mapping template เพื่อแปลง request เป็นรูปแบบที่ SQS ต้องการ. Lambda proxy ต้องมี Lambda, Mock ไม่ส่งไป backend จริง, HTTP integration ใช้กับ HTTP endpoint"
    },
    {
      "q": "Application web ที่โฮสต์บน S3 (domain ต่างจาก API) เรียก API ที่ใช้ Lambda Proxy integration แล้วเจอ CORS error ทั้งที่เปิด CORS ใน console แล้ว สาเหตุน่าจะมาจากอะไร?",
      "options": [
        "Lambda function ไม่ได้คืน header Access-Control-Allow-Origin ใน response",
        "ต้องเปลี่ยนเป็น WebSocket API",
        "API Gateway ไม่รองรับ CORS เมื่อใช้ Lambda",
        "ต้องเพิ่ม API key ใน request"
      ],
      "answerIndex": 0,
      "explanation": "เมื่อใช้ Lambda Proxy integration API Gateway จะไม่ inject CORS headers ให้กับ actual response อัตโนมัติ — Lambda ต้องคืน Access-Control-Allow-Origin เองในทุก response. การเปิด CORS ใน console จะจัดการ OPTIONS preflight ให้ แต่ response จริงต้องมาจาก Lambda. นี่คือกับดักยอดฮิต"
    },
    {
      "q": "Mobile app มี user ภายนอกจำนวนมาก ต้องการ authentication ที่ AWS managed ให้ ไม่อยากเขียนโค้ด verify token เอง ควรใช้ authorizer แบบใด?",
      "options": [
        "IAM authorization + Sig v4",
        "Cognito User Pools authorizer",
        "Lambda authorizer",
        "API Key เท่านั้น"
      ],
      "answerIndex": 1,
      "explanation": "Cognito User Pools authorizer ให้ API Gateway ตรวจ JWT token จาก Cognito ให้อัตโนมัติ เหมาะกับ external app users และไม่ต้องเขียนโค้ด custom. IAM/Sig v4 เหมาะกับ AWS users/internal, Lambda authorizer ใช้เมื่อต้อง custom logic (OAuth/3rd-party), API key ไม่ใช่ authentication จริง"
    },
    {
      "q": "API ต้อง integrate กับระบบ OAuth 2.0 ของบริษัทอื่นและต้อง custom token validation logic ที่ซับซ้อน ควรเลือก authorizer ใด?",
      "options": [
        "Cognito User Pools authorizer",
        "IAM authorization",
        "Resource policy เท่านั้น",
        "Lambda authorizer (custom authorizer)"
      ],
      "answerIndex": 3,
      "explanation": "Lambda authorizer ยืดหยุ่นที่สุด ให้เราเขียน logic ตรวจ token เอง รองรับ OAuth, SAML, 3rd-party token และคืน IAM policy allow/deny ผลลัพธ์ยัง cache ได้. Cognito ใช้เฉพาะ token จาก Cognito User Pool, IAM ใช้ AWS credentials"
    },
    {
      "q": "บริษัทขาย API ให้ลูกค้าหลายราย ต้องการจำกัดจำนวน request ต่อเดือนต่อลูกค้าและ throttle rate ต่างกันตามแพ็กเกจ ควรใช้ฟีเจอร์ใด?",
      "options": [
        "Stage variables",
        "Usage Plans + API Keys",
        "Gateway responses",
        "Canary deployment"
      ],
      "answerIndex": 1,
      "explanation": "Usage Plan กำหนด throttle (rate/burst) และ quota (request ต่อวัน/สัปดาห์/เดือน) ผูกกับ API keys ของลูกค้าแต่ละราย เหมาะกับการ monetize API. Stage variables ใช้เปลี่ยน config ตาม stage, Gateway responses ปรับ error response, Canary ใช้ deploy ทยอย traffic"
    },
    {
      "q": "Lambda function ที่ทำงานเบื้องหลัง API Gateway (REST API ที่ใช้ค่า timeout default) ใช้เวลานานราว 45 วินาที ทำให้ client ได้ error อะไร และควรแก้อย่างไร?",
      "options": [
        "ได้ 429, เพิ่ม throttle limit",
        "ได้ 403, เพิ่ม IAM permission",
        "ได้ 504 (Gateway Timeout) เพราะเกิน integration timeout 29s ควรเปลี่ยนเป็น async pattern",
        "ได้ 502, เพิ่มขนาด payload limit"
      ],
      "answerIndex": 2,
      "explanation": "Integration timeout ของ API Gateway REST API มีค่า default สูงสุดที่ 29 วินาที งานที่นานกว่านั้นจะได้ 504 Gateway Timeout. ทางแก้มาตรฐานคือเปลี่ยนเป็น asynchronous pattern เช่นคืน 202 ทันทีแล้วประมวลผลด้วย SQS/Step Functions แล้วแจ้งผลภายหลัง (ตั้งแต่ มิ.ย. 2024 Regional/Private REST API ขอ quota increase ให้เกิน 29s ได้ แต่แลกกับ throttle quota ที่อาจลดลง และใช้กับ edge-optimized ไม่ได้). 429 คือ throttling ไม่ใช่ timeout, 403 คือสิทธิ์, 502 มักเป็น response format ผิดจาก Lambda proxy"
    },
    {
      "q": "ต้องการเปิด caching ที่ API Gateway เพื่อลด load ที่ backend ค่า default TTL ของ cache คือเท่าใด และตั้งได้ในช่วงใด?",
      "options": [
        "Default 300s, range 0–3600s",
        "Default 60s, range 0–300s",
        "Default 3600s, range 0–86400s",
        "Default 0s, range 0–600s"
      ],
      "answerIndex": 0,
      "explanation": "API Gateway cache มี default TTL = 300 วินาที และตั้งได้ตั้งแต่ 0 (ปิด cache) ถึง 3600 วินาที. cache ตั้งที่ระดับ stage และ override per-method ได้ มีค่าใช้จ่ายจึงแนะนำเปิดเฉพาะ production"
    },
    {
      "q": "ทีมพบว่า client บางรายส่ง header Cache-Control: max-age=0 มา flush cache ได้อิสระทำให้ backend โดน load หนัก ควรทำอย่างไร?",
      "options": [
        "ปิด caching ทั้งหมด",
        "เพิ่ม IAM policy ที่ require authorization สำหรับ execute-api:InvalidateCache",
        "เพิ่ม TTL เป็น 3600s",
        "เปลี่ยนเป็น HTTP API"
      ],
      "answerIndex": 1,
      "explanation": "การ invalidate cache ผ่าน Cache-Control: max-age=0 จะถูกควบคุมด้วย IAM authorization. ถ้าไม่ตั้ง policy ที่ require authorization (execute-api:InvalidateCache) client ทุกรายจะ flush cache ได้อิสระ ต้องเพิ่ม policy ให้เฉพาะ caller ที่ควรทำได้ ไม่จำเป็นต้องปิด cache ทั้งหมด"
    },
    {
      "q": "ต้องการให้ API Gateway ตรวจสอบว่า request body ตรงตามโครงสร้างที่กำหนดและมี required query string ครบ ก่อนส่งไป Lambda เพื่อลดการ invoke ที่ไม่จำเป็น ควรใช้อะไร?",
      "options": [
        "Request validation ด้วย request model (JSON Schema)",
        "Mapping template",
        "Gateway response",
        "Lambda authorizer"
      ],
      "answerIndex": 0,
      "explanation": "REST API มี request validation ที่ตรวจ required parameters/headers และ validate body ด้วย request model (JSON Schema) ที่ระดับ API Gateway ก่อนถึง backend ช่วยลด invoke Lambda ที่ไม่จำเป็นและคืน error เร็ว. Mapping template ใช้ transform ไม่ใช่ validate"
    },
    {
      "q": "ต้องการให้ CORS headers ปรากฏใน response แม้ในกรณีที่เกิด error 4XX จาก API Gateway เอง (เช่น UNAUTHORIZED) ควรปรับที่ไหน?",
      "options": [
        "Lambda function code",
        "Stage variables",
        "Usage plan",
        "Gateway Responses (เพิ่ม header ใน DEFAULT_4XX)"
      ],
      "answerIndex": 3,
      "explanation": "Gateway Responses ใช้ปรับแต่ง response ที่ API Gateway สร้างเองตอน error ก่อนถึง backend สามารถเพิ่ม Access-Control-Allow-Origin ใน DEFAULT_4XX/DEFAULT_5XX เพื่อให้ CORS header ปรากฏแม้ตอน error. Lambda code จัดการได้เฉพาะ response ที่ไปถึง Lambda เท่านั้น"
    },
    {
      "q": "ทีมต้องการ deploy version ใหม่ของ API แล้วส่ง traffic แค่ 10% ไปทดสอบก่อน promote เต็ม ควรใช้ฟีเจอร์ใดของ API Gateway?",
      "options": [
        "Canary deployment",
        "Stage variables",
        "Usage plan",
        "Mock integration"
      ],
      "answerIndex": 0,
      "explanation": "Canary deployment ทำที่ระดับ stage โดยกำหนด % ของ traffic ให้ไป canary (version ใหม่) เช่น 10% ที่เหลือไป production เดิม แล้วค่อย promote เมื่อมั่นใจ metrics/logs ของ canary แยกได้. Stage variables ใช้เปลี่ยน config ไม่ใช่ traffic split"
    },
    {
      "q": "ต้องการให้ API Gateway integration ชี้ไป Lambda alias ที่ตรงกับ stage (prod ชี้ prod alias, dev ชี้ dev alias) โดยไม่ต้องแก้ config ซ้ำ ควรใช้อะไร?",
      "options": [
        "Stage variables ใน integration ARN",
        "Canary deployment",
        "Mapping template",
        "Resource policy"
      ],
      "answerIndex": 0,
      "explanation": "Stage variables เปรียบเหมือน environment variables ของ API Gateway ใช้ใน Lambda integration ARN เช่น ...function:myFunction:${stageVariables.lambdaAlias} เพื่อให้แต่ละ stage ชี้ Lambda alias คนละตัวโดยไม่ต้องแก้โค้ด/config ใหม่"
    },
    {
      "q": "API ต้องเข้าถึงได้เฉพาะภายใน VPC ของบริษัทเท่านั้น ห้าม expose สู่ public internet ควรใช้ endpoint type ใด?",
      "options": [
        "Edge-optimized endpoint",
        "Regional endpoint",
        "Private endpoint (ผ่าน Interface VPC Endpoint)",
        "WebSocket endpoint"
      ],
      "answerIndex": 2,
      "explanation": "Private endpoint เข้าถึงได้เฉพาะภายใน VPC ผ่าน Interface VPC Endpoint (ENI) เท่านั้น และใช้ resource policy ควบคุมการเข้าถึง เหมาะกับ internal API. Edge-optimized และ Regional เป็น public endpoint"
    },
    {
      "q": "ระบบ legacy ต้องการให้ REST API รับ JSON จาก client แล้วแปลงเป็น XML (SOAP) ก่อนส่งไป backend และแปลง response กลับเป็น JSON ควรใช้อะไร และ API type ใด?",
      "options": [
        "REST API + non-proxy integration + mapping template (VTL)",
        "HTTP API + proxy integration",
        "REST API + Lambda proxy integration",
        "WebSocket API + mock integration"
      ],
      "answerIndex": 0,
      "explanation": "การ transform/reshape payload (JSON-to-XML/SOAP) ต้องใช้ mapping template (VTL) ซึ่งทำงานได้เฉพาะกับ non-proxy integration ของ REST API. Lambda proxy ส่ง payload ตามเดิม (ใช้ mapping ไม่ได้) และ HTTP API ไม่มี mapping templates เลย"
    },
    {
      "q": "client หลายรายเริ่มได้ HTTP 429 จาก API Gateway สาเหตุคืออะไร และ client ควรทำอย่างไร?",
      "options": [
        "Integration timeout เกิน 29s, เพิ่ม timeout",
        "Token หมดอายุ, refresh token",
        "Payload เกิน 10 MB, ลดขนาด",
        "ถูก throttle (เกิน rate/burst limit), client ควร retry แบบ exponential backoff"
      ],
      "answerIndex": 3,
      "explanation": "429 Too Many Requests หมายถึงถูก throttle เพราะเกิน rate/burst limit (ระดับ account/stage/method หรือ usage plan). แนวทางที่ถูกคือให้ client retry ด้วย exponential backoff และ/หรือปรับ throttle limit. 429 ไม่เกี่ยวกับ timeout หรือ payload"
    },
    {
      "q": "Service-to-service ภายใน AWS ต้องการเรียก API Gateway โดยใช้ AWS credentials ที่มีอยู่และอยากควบคุมสิทธิ์ด้วย IAM รวมถึงจำกัดการเข้าถึงจาก IP/VPC เฉพาะ ควรใช้อะไร?",
      "options": [
        "IAM authorization (Sig v4) + resource policy",
        "Cognito User Pools authorizer",
        "Lambda authorizer",
        "API Key + usage plan"
      ],
      "answerIndex": 0,
      "explanation": "IAM authorization ใช้ Signature v4 ที่เซ็นด้วย AWS credentials เหมาะกับ internal/service-to-service และสามารถใช้ resource policy เพื่อจำกัด cross-account, IP range หรือ VPC ได้. Cognito เหมาะกับ external users, API key ไม่ใช่ auth จริง"
    },
    {
      "q": "ขนาด payload สูงสุดที่ API Gateway รองรับต่อ request คือเท่าใด?",
      "options": [
        "1 MB",
        "10 MB",
        "6 MB",
        "256 KB"
      ],
      "answerIndex": 1,
      "explanation": "API Gateway รองรับ payload สูงสุด 10 MB. (อย่าสับสนกับ Lambda ที่ synchronous payload limit 6 MB และ SQS message 1 MiB — เดิม 256 KB ก่อน ส.ค. 2025)"
    },
    {
      "q": "ทีมต้องการ generate client SDK สำหรับ iOS/Android/JavaScript และ define API จาก spec ไฟล์เดียว ควรใช้ฟีเจอร์ใดของ API Gateway?",
      "options": [
        "Import/Export OpenAPI (Swagger) spec และ generate SDK",
        "Stage variables",
        "Mapping templates",
        "Gateway responses"
      ],
      "answerIndex": 0,
      "explanation": "API Gateway รองรับ import/export OpenAPI (Swagger) spec เพื่อ define API จากไฟล์เดียว และ generate SDK ให้ client หลายภาษา (JS, iOS, Android). ฟีเจอร์อื่นไม่เกี่ยวกับ SDK generation"
    },
    {
      "q": "ใน metric ของ API Gateway ที่ใช้ดู latency ฝั่ง backend integration โดยเฉพาะ (ไม่รวม overhead ของ API Gateway) คือ metric ใด?",
      "options": [
        "Latency",
        "IntegrationLatency",
        "Count",
        "CacheHitCount"
      ],
      "answerIndex": 1,
      "explanation": "IntegrationLatency วัดเวลาที่ใช้ระหว่าง API Gateway ส่ง request ไป backend จนได้ response กลับ (เน้น backend). ส่วน Latency วัด end-to-end รวม overhead ของ API Gateway เอง. Count คือจำนวน request, CacheHitCount คือจำนวน cache hit"
    },
    {
      "q": "ต้องการ return static/mock response สำหรับการทดสอบ frontend โดยยังไม่มี backend จริง ควรใช้ integration แบบใด?",
      "options": [
        "HTTP integration",
        "Mock integration",
        "Lambda non-proxy integration",
        "AWS Service integration"
      ],
      "answerIndex": 1,
      "explanation": "Mock integration ให้ API Gateway คืน response เองโดยไม่ส่งไป backend ใด ๆ เหมาะกับการทดสอบ, health check หรือ return static response (รวมถึงใช้ตอบ CORS preflight). integration อื่น ๆ ต้องมี backend จริง"
    },
    {
      "q": "ข้อใดอธิบาย API key ใน API Gateway ได้ถูกต้องที่สุด?",
      "options": [
        "ใช้ identify client เพื่อผูกกับ usage plan สำหรับ throttling/quota ไม่ใช่ authentication",
        "เป็น authentication mechanism ที่พิสูจน์ตัวตนผู้ใช้อย่างปลอดภัย",
        "ใช้แทน IAM credentials ในการเซ็น request",
        "ใช้ encrypt payload ระหว่างทาง"
      ],
      "answerIndex": 0,
      "explanation": "API key (ส่งผ่าน header x-api-key) ใช้เพื่อ identify client และผูกกับ usage plan สำหรับ throttling/quota/metering เท่านั้น ไม่ใช่ authentication เชิง security จริง. การพิสูจน์ตัวตนต้องใช้ IAM/Cognito/Lambda authorizer ควบคู่"
    },
    {
      "q": "ทีมมี generative AI API ที่เรียก LLM ผ่าน Lambda บางครั้งใช้เวลา ~60 วินาที และต้องการคง synchronous request/response ไว้ ข้อใดถูกต้องเกี่ยวกับการเลือกประเภท API Gateway?",
      "options": [
        "ใช้ HTTP API แล้วขอ quota increase ให้ integration timeout เป็น 60 วินาที",
        "ใช้ Edge-optimized REST API แล้วขอ quota increase ให้ timeout เกิน 29 วินาที",
        "ใช้ Regional (หรือ Private) REST API แล้วขอ quota increase ให้ integration timeout เกิน 29 วินาที โดยยอมรับว่า account-level throttle quota อาจถูกลดลง",
        "integration timeout ของ API Gateway ทุกประเภทเป็น hard limit 29 วินาที จึงทำไม่ได้แน่นอน"
      ],
      "answerIndex": 2,
      "explanation": "ตั้งแต่ มิ.ย. 2024 AWS ให้ Regional และ Private REST API ขอเพิ่ม integration timeout เกิน 29 วินาทีได้ผ่าน Service Quotas แต่อาจต้องลด Region-level throttle quota ของ account ลง. HTTP API จำกัดสูงสุด 30 วินาทีและขอเพิ่มไม่ได้, Edge-optimized REST API ขอเพิ่มเกิน 29 วินาทีไม่ได้, และข้อที่บอกว่าเป็น hard limit ทุกประเภทเป็นข้อมูลเก่า. ถ้าไม่จำเป็นต้อง synchronous แนวทาง async (202 + SQS/Step Functions) ก็ยังเป็นคำตอบที่ดี"
    },
    {
      "q": "แอปแชทต้องให้ backend Lambda ส่งข้อความไปหา client ที่เชื่อมต่ออยู่ผ่าน API Gateway WebSocket API ต้องทำอย่างไร?",
      "options": [
        "เรียก GET ที่ stage URL",
        "ใช้ Usage Plan",
        "เปิด API cache",
        "เรียก POST ไปที่ @connections/{connectionId} ของ callback URL"
      ],
      "answerIndex": 3,
      "explanation": "WebSocket API เก็บ **connection ID** ไว้ backend ส่งข้อความหา client ด้วย **POST** ไปที่ `@connections/{connectionId}` (GET = ดูสถานะ, DELETE = ตัด connection)"
    },
    {
      "q": "API Gateway กับ Lambda proxy integration คืน 502 Bad Gateway ทั้งที่ Lambda ทำงานสำเร็จ สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?",
      "options": [
        "Lambda timeout",
        "ถูก throttle",
        "Lambda คืน response ที่ไม่อยู่ในรูปแบบที่ API Gateway ต้องการ",
        "API key ไม่ถูกต้อง"
      ],
      "answerIndex": 2,
      "explanation": "**502** มักเกิดจาก backend คืน response ผิดรูปแบบ (เช่น ไม่มี statusCode/body ใน Lambda proxy) ส่ง **504** คือ timeout และ **429** คือ throttle"
    },
    {
      "q": "ต้องการให้ API Gateway ตรวจ token แล้วสร้างนโยบาย Allow/Deny เองและ cache ผลไว้ ควรใช้อะไร?",
      "options": [
        "Lambda authorizer (TOKEN หรือ REQUEST)",
        "Cognito Identity Pool",
        "API key",
        "Usage plan"
      ],
      "answerIndex": 0,
      "explanation": "**Lambda authorizer** คืน IAM policy และ cache ผลตาม TTL ได้ ส่ง API key/usage plan ใช้จำกัดปริมาณ ไม่ใช่การยืนยันตัวตน"
    },
    {
      "q": "ทีมต้องการดูว่า client IP ใดเรียก API Gateway บ้างและ request ID ใด ควรเปิดอะไรที่ stage?",
      "options": [
        "Execution logging",
        "Access logging พร้อมกำหนด log format",
        "Detailed metrics",
        "Canary"
      ],
      "answerIndex": 1,
      "explanation": "Access logging บันทึกว่าใครเรียก API อย่างไร โดยกำหนด format ด้วย $context variables ส่วน execution logging เป็น log การทำงานภายใน"
    },
    {
      "q": "ต้องการ trace request จาก API Gateway ไป Lambda ด้วย X-Ray ข้อใดถูกต้อง?",
      "options": [
        "เปิด X-Ray tracing ที่ stage ของ REST API",
        "ต้องใช้ CloudTrail แทน X-Ray",
        "X-Ray ใช้ไม่ได้กับ API Gateway",
        "เปิด access logging แล้ว X-Ray จะทำงานอัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "REST API เปิด X-Ray tracing ได้ต่อ stage เพื่อดู trace ตั้งแต่ API Gateway ถึง backend. CloudTrail บันทึก API call ไม่ใช่ request trace"
    },
    {
      "q": "ต้องการดู metric แยกตาม method/resource ของ REST API ต้องทำอะไร?",
      "options": [
        "เปิด Detailed metrics ที่ stage",
        "เปิด access logging",
        "เปิด caching",
        "ใช้ stage variable"
      ],
      "answerIndex": 0,
      "explanation": "metric ระดับ method/resource ต้องเปิด Detailed CloudWatch metrics (มีค่าใช้จ่ายเพิ่ม)"
    },
    {
      "q": "นักพัฒนาแก้ไข resource ใน REST API แล้วแต่ client ยังเห็นพฤติกรรมเดิม สาเหตุที่เป็นไปได้มากที่สุดคือ?",
      "options": [
        "ยังไม่ได้ deploy API ไปยัง stage",
        "ต้อง restart API Gateway",
        "ต้องเปิด X-Ray",
        "ต้อง flush Lambda"
      ],
      "answerIndex": 0,
      "explanation": "การเปลี่ยนแปลงใน API Gateway มีผลหลังจาก Deploy ไปยัง stage เท่านั้น"
    },
    {
      "q": "ต้องการให้ API Gateway ส่ง request ทั้งก้อนไปยัง Lambda โดยไม่ต้องเขียน mapping template ต้องตั้ง integration type เป็นค่าใด?",
      "options": [
        "AWS",
        "HTTP",
        "AWS_PROXY",
        "MOCK"
      ],
      "answerIndex": 2,
      "explanation": "**AWS_PROXY** คือ Lambda proxy integration (ส่ง request ทั้งหมดเข้า event) ส่วน **AWS** คือ non-proxy ที่ต้องตั้ง mapping template, **HTTP** สำหรับ HTTP backend และ **MOCK** ไม่ไป backend"
    }
  ],
  "midQuestions": [
    {
      "q": "บริษัทเกมมี REST API บน API Gateway ใน us-east-1 ที่มีผู้เล่นทั่วโลก ผู้ใช้ในเอเชียและยุโรปบ่นเรื่อง latency ทีมต้องการลด latency ให้ผู้ใช้ที่กระจายทั่วโลกโดย **operational overhead น้อยที่สุด** และยังคง API ไว้ใน Region เดียว ควรทำอย่างไร?",
      "options": [
        "deploy Regional API ซ้ำในหลาย Region แล้วใช้ Route 53 latency routing",
        "เปลี่ยน endpoint type ของ REST API เป็น Edge-optimized",
        "ใช้ Regional endpoint แล้วสร้าง CloudFront distribution ของตัวเองครอบไว้",
        "ย้ายไปเป็น HTTP API แบบ Regional เพราะ latency ต่ำกว่า REST API"
      ],
      "answerIndex": 1,
      "explanation": "**Edge-optimized** route request ผ่าน **CloudFront Edge locations** ให้อัตโนมัติ ตัว API ยังอยู่ Region เดียวและไม่ต้องจัดการอะไรเพิ่ม · deploy หลาย Region ทำงานได้แต่เพิ่ม overhead มากและไม่ใช่ Region เดียว · Regional + CloudFront ของตัวเองได้ผลคล้ายกันแต่ต้องดูแล distribution เอง · HTTP API มีแค่ Regional ไม่มี edge จึงไม่ช่วยผู้ใช้ข้ามทวีป"
    },
    {
      "q": "ทีมสร้าง Private REST API สำหรับระบบภายใน และสร้าง Interface VPC Endpoint ของ `execute-api` ใน VPC แล้ว แต่เมื่อ EC2 ใน VPC เรียก API กลับได้ 403 ทุกครั้ง โดยยังต้องการให้ API **ไม่ถูก expose สู่ public internet** ควรแก้อย่างไร?",
      "options": [
        "เปลี่ยน endpoint type เป็น Regional แล้วจำกัดด้วย security group ของ EC2",
        "เพิ่ม Cognito User Pools authorizer ให้ทุก method แล้วส่ง JWT จาก EC2",
        "แนบ resource policy ที่ allow การเรียกผ่าน VPC endpoint นั้นให้กับ API",
        "เปิด CORS ที่ทุก resource เพราะ request มาจากต่าง origin กับ API"
      ],
      "answerIndex": 2,
      "explanation": "**Private API** ต้องมี **resource policy** ที่อนุญาต VPC endpoint/VPC ไม่เช่นนั้น request จะถูก deny (403) · เปลี่ยนเป็น Regional ทำให้ API เป็น public ผิดเงื่อนไข และ security group ไม่ได้คุม API Gateway · Cognito authorizer เป็นเรื่อง authentication ไม่ได้แก้ policy ที่ขาด · CORS มีผลกับ browser เท่านั้น ไม่เกี่ยวกับ 403 จาก EC2"
    },
    {
      "q": "Developer แก้ integration ของ method `GET /orders` ใน REST API ผ่าน console ให้ชี้ไป Lambda ตัวใหม่ แล้วทดสอบด้วย invoke URL ของ stage `prod` แต่ยังได้ผลลัพธ์จาก Lambda ตัวเดิม stage นี้ไม่ได้เปิด caching ไว้ สาเหตุและวิธีแก้ที่ถูกต้องคืออะไร?",
      "options": [
        "CloudFront edge ยังเก็บ config เดิม ต้องรอ propagation ประมาณ 15–20 นาที",
        "ต้อง flush stage cache ด้วยการส่ง header Cache-Control: max-age=0 ก่อน",
        "ต้องเพิ่ม stage variable ใหม่ชี้ไปที่ Lambda ตัวใหม่ก่อนจึงจะเปลี่ยนได้",
        "ยังไม่ได้ deploy API การแก้จะมีผลเมื่อสร้าง deployment ไปที่ stage prod"
      ],
      "answerIndex": 3,
      "explanation": "การเปลี่ยนแปลงใน API Gateway **ไม่มีผลจนกว่าจะ Deploy** ไปยัง stage · ไม่มีขั้น propagation ของ CloudFront ที่ต้องรอ การเปลี่ยนจะเห็นทันทีหลัง deploy · stage ไม่ได้เปิด cache จึงไม่มีอะไรให้ flush · stage variable เป็นทางเลือกในการชี้ backend ไม่ใช่สิ่งบังคับก่อนแก้ integration"
    },
    {
      "q": "หลัง deploy REST API เวอร์ชันใหม่ไปยัง stage `prod` พบว่า mapping template ใหม่ทำให้ลูกค้าได้ response ผิดรูปแบบ ทีมต้องการกลับไปใช้ API configuration ก่อนหน้า **เร็วที่สุด** โดยไม่ต้องแก้ resource ใด ๆ กลับเอง ควรทำอย่างไร?",
      "options": [
        "ชี้ stage prod กลับไปที่ deployment ก่อนหน้าจาก deployment history",
        "แก้ mapping template กลับเป็นแบบเดิมใน console แล้ว deploy ใหม่",
        "import ไฟล์ OpenAPI เวอร์ชันเก่าเข้าไปทับ API แล้วสร้าง deployment ใหม่",
        "สร้าง stage ใหม่ชื่อ prod-rollback จาก deployment เก่า แล้วให้ลูกค้าเปลี่ยนไปใช้ invoke URL ใหม่"
      ],
      "answerIndex": 0,
      "explanation": "แต่ละ stage เก็บ **deployment history** และ **rollback** ได้โดยเปลี่ยน deployment ที่ stage ชี้ไป ทำได้ทันที · แก้ template กลับเองต้องแก้ resource และเสี่ยงผิดพลาด · import OpenAPI เก่าได้ผลแต่ช้ากว่าและทับ config อื่น · stage ใหม่ทำให้ URL เปลี่ยนและลูกค้าต้องแก้ client"
    },
    {
      "q": "ทีมมี REST API ตัวเดียวที่มี stage `dev` และ `prod` และ Lambda function ที่มี alias `dev` และ `prod` ต้องการให้แต่ละ stage เรียก alias ที่ตรงกันโดย **ไม่ต้องสร้าง API แยกต่อ environment** และไม่ต้องแก้ integration ทุกครั้งที่ deploy ควรทำอย่างไร?",
      "options": [
        "สร้าง REST API แยกสองตัวสำหรับ dev และ prod แล้วชี้แต่ละตัวไปที่ alias ของตัวเอง",
        "ใช้ ${stageVariables.lambdaAlias} ใน integration ARN และตั้งค่าตัวแปรนี้ต่อ stage",
        "ชี้ integration ARN ไปที่ alias prod แล้วแก้เป็น alias dev ด้วยมือก่อน deploy ไป stage dev ทุกครั้ง",
        "ใช้ mapping template ใส่ชื่อ alias ลงใน body แล้วให้ Lambda $LATEST เลือกเอง"
      ],
      "answerIndex": 1,
      "explanation": "**Stage variables** ใช้ใน Lambda integration ARN ได้ เช่น `function:myFunction:${stageVariables.lambdaAlias}` ให้แต่ละ stage ชี้ alias คนละตัว · API แยกสองตัวทำงานได้แต่ผิดเงื่อนไข · การแก้ ARN ด้วยมือทุกครั้งที่ deploy ขัดกับเงื่อนไข · mapping template ส่งค่าเข้า body แต่ยังเรียก function version เดียวกัน ไม่ได้แยก alias"
    },
    {
      "q": "ทีมแก้ทั้ง mapping template และ integration ของ REST API ใน release ใหม่ ต้องการปล่อยให้ traffic จริง 10% ไปที่ API deployment ใหม่ก่อน ดู **log และ metric ของ release ใหม่แยกจากของเดิม** แล้วค่อย promote โดยไม่ต้องให้ client เปลี่ยน URL ควรใช้อะไร?",
      "options": [
        "สร้าง stage ใหม่ชื่อ prod-v2 แล้วแจ้งลูกค้า 10% ให้เปลี่ยนไปใช้ invoke URL ใหม่",
        "ใช้ weighted routing ของ Lambda alias ส่ง 10% ไปยัง function version ใหม่",
        "ตั้ง canary บน stage prod ด้วย 10% traffic แล้ว promote เมื่อผ่าน",
        "สร้าง API ใหม่อีกตัวแล้วใช้ Route 53 weighted record แบ่ง traffic 90/10"
      ],
      "answerIndex": 2,
      "explanation": "**Canary deployment** ที่ระดับ stage แบ่ง % traffic ไป deployment ใหม่ แยก **log/metric** ของ canary ได้ และ **promote** หรือลบ canary เพื่อ rollback · stage ใหม่ต้องให้ client เปลี่ยน URL ผิดเงื่อนไข · Lambda alias weighting แบ่งแค่โค้ด Lambda ไม่ครอบคลุม mapping template/integration ที่เปลี่ยน · Route 53 + API ใหม่ทำได้แต่ต้องจัดการ API สองชุดและบริการเพิ่ม"
    },
    {
      "q": "บริษัทรับ event จาก IoT device หลายพันตัวผ่าน REST API แล้วต้องเก็บลง Amazon SQS เพื่อประมวลผลภายหลัง ตอนนี้ใช้ Lambda รับ request แล้วเรียก SendMessage ทีมต้องการ **ลดค่าใช้จ่ายและจุด failure ให้มากที่สุด** ควรเปลี่ยนเป็นอะไร?",
      "options": [
        "เปลี่ยนเป็น HTTP API ที่ใช้ Lambda proxy integration เดิมเพื่อลดราคา API ซึ่งยังคงมี Lambda อยู่",
        "ใช้ HTTP_PROXY integration ส่ง request ไปที่ queue URL ของ SQS โดยตรง",
        "เปิด Provisioned Concurrency ให้ Lambda เพื่อลด cold start และ error",
        "AWS service integration กับ SQS พร้อม mapping template แปลง request เป็น SendMessage"
      ],
      "answerIndex": 3,
      "explanation": "**AWS service integration** ให้ API Gateway เรียก SQS action ได้เองโดยไม่ผ่าน Lambda ใช้ **mapping template** แปลง request เป็น SendMessage จึงตัดค่า Lambda และจุด failure ออก · HTTP API ถูกลงแต่ยังมี Lambda อยู่ · HTTP_PROXY ไม่ได้แปลง request เป็น SQS action และไม่ใช่วิธีที่ใช้กับ AWS service · Provisioned Concurrency เพิ่มค่าใช้จ่ายและยังมี Lambda"
    },
    {
      "q": "ระบบ legacy ของธนาคารเป็น SOAP service ที่รับเฉพาะ XML แต่ mobile app ใหม่ส่ง JSON ทีมต้องการ expose REST endpoint ที่รับ JSON แปลงเป็น XML ก่อนส่งไป backend และแปลงผลกลับเป็น JSON **โดยไม่เขียนโค้ดหรือเพิ่ม Lambda** ควรตั้งค่าอย่างไร?",
      "options": [
        "REST API + HTTP integration แบบ non-proxy พร้อม request/response mapping template",
        "HTTP API + HTTP proxy integration แล้วใช้ parameter mapping แปลง body เป็น XML",
        "REST API + HTTP_PROXY integration ที่ตั้ง header Content-Type เป็น application/xml",
        "REST API + Lambda proxy integration ที่ให้ function แปลง JSON และ XML เอง"
      ],
      "answerIndex": 0,
      "explanation": "การ reshape payload (JSON↔XML) ต้องใช้ **mapping template (VTL)** ซึ่งมีเฉพาะ **REST API + non-proxy integration** · HTTP API **ไม่มี mapping template** · HTTP_PROXY ส่ง payload ผ่านตามเดิม การเปลี่ยน header ไม่ได้แปลงเนื้อหา · Lambda proxy ใช้ได้แต่ต้องเขียนโค้ดและเพิ่ม Lambda ผิดเงื่อนไข"
    },
    {
      "q": "Developer เขียน mapping template ใน Integration Request ของ REST API (non-proxy) เพื่อเปลี่ยนชื่อ field ก่อนส่งเข้า Lambda client ส่ง body JSON พร้อม header `Content-Type: application/json` แต่ Lambda ได้รับ body เดิมที่ไม่ถูกแปลง ทั้งที่ template ถูกบันทึกไว้แล้ว สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?",
      "options": [
        "method ใช้ Lambda proxy integration อยู่ ทำให้ template ถูกส่งต่อไปแบบไม่แปลง",
        "template ไม่ได้ผูกกับ Content-Type application/json ที่ตรงกับ request",
        "ยังไม่ได้เปิด request validation ด้วย JSON Schema model ที่ method นี้",
        "ต้องใช้ stage variable อ้างชื่อ template ใน integration ARN ก่อนจึงจะทำงาน"
      ],
      "answerIndex": 1,
      "explanation": "mapping template ทำงานตาม **Content-Type** ที่ตั้งไว้ใน Integration Request/Response ต้องตรงกับ request (เช่น `application/json`) · โจทย์ระบุว่าเป็น non-proxy อยู่แล้ว (ถ้าเป็น proxy จะตั้ง template ไม่ได้เลย) · request validation ใช้ตรวจความถูกต้อง ไม่เกี่ยวกับการแปลง · stage variable ไม่ได้ใช้เลือก template"
    },
    {
      "q": "ทีม frontend ต้องเริ่มพัฒนาหน้าจอที่เรียก `GET /profile` ทันที แต่ทีม backend ยังไม่ได้สร้าง service จริง ทีมต้องการให้ API Gateway คืน JSON ตัวอย่างแบบคงที่ **โดยไม่สร้าง backend หรือ compute ใด ๆ** และค่าใช้จ่ายน้อยที่สุด ควรใช้ integration แบบใด?",
      "options": [
        "Lambda proxy integration กับ function สั้น ๆ ที่ return JSON ตัวอย่าง",
        "HTTP integration ที่ชี้ไปยังไฟล์ JSON บน S3 static website endpoint",
        "Mock integration ที่ตั้ง integration response คืน JSON ตัวอย่าง",
        "AWS service integration ที่อ่าน item ตัวอย่างจาก DynamoDB table โดยตรง"
      ],
      "answerIndex": 2,
      "explanation": "**Mock integration** ให้ API Gateway ตอบเองโดย **ไม่ส่งไป backend** เหมาะกับทดสอบหรือ static response · Lambda ทำได้แต่สร้าง compute และมีค่า invoke · S3 website ต้องสร้าง bucket/ไฟล์เป็น backend เพิ่ม · DynamoDB integration ต้องมี table และ mapping เป็น backend จริง"
    },
    {
      "q": "ทีมเก็บนิยาม REST API ทั้งหมดไว้ในไฟล์ OpenAPI 3.0 ที่ deploy ผ่าน SAM `DefinitionBody` ต้องการให้ API Gateway ปฏิเสธ request ที่ขาด required header หรือ body ไม่ตรง schema ก่อนถึง backend โดยกำหนด **ไว้ในไฟล์ spec เดียวกัน** ควรใช้อะไร?",
      "options": [
        "ส่วนขยาย x-amazon-apigateway-integration ที่ตั้ง type เป็น AWS_PROXY ทุก path",
        "mapping template ใน integration request ที่ตรวจ field แล้วคืน 400 เอง",
        "Lambda authorizer แบบ REQUEST ที่ตรวจ header และ body ก่อนเรียก backend",
        "ส่วนขยาย x-amazon-apigateway-request-validator คู่กับ request model ใน spec"
      ],
      "answerIndex": 3,
      "explanation": "**`x-amazon-apigateway-request-validator`** กำหนด request validation ใน OpenAPI spec ได้ โดยตรวจ required params/headers และ body กับ **JSON Schema model** · `x-amazon-apigateway-integration` ใช้กำหนด integration ไม่ใช่ validation · mapping template ใช้ transform ข้อมูล ไม่ใช่ validator · Lambda authorizer ทำ authorization และต้องเขียนโค้ดเอง"
    },
    {
      "q": "API `GET /catalog` ของร้านค้าออนไลน์ถูกเรียกหลายพันครั้งต่อนาทีและ query DynamoDB ทุกครั้ง ข้อมูล catalog อัปเดตทุก 1 ชั่วโมง และธุรกิจยอมรับข้อมูลเก่าได้ **ไม่เกิน 1 ชั่วโมง** ทีมต้องการลดจำนวน Lambda invocation ให้มากที่สุดบน REST API ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด API cache ที่ stage prod และตั้ง TTL เป็น 3600 วินาที",
        "เปิด API cache ที่ stage prod และตั้ง TTL 7200 วินาทีเพื่อลด invocation ให้มากขึ้น",
        "ย้ายเป็น HTTP API แล้วเปิด response caching ที่ route GET /catalog",
        "เปิด Provisioned Concurrency ให้ Lambda เพื่อให้ตอบเร็วขึ้นเมื่อมี request"
      ],
      "answerIndex": 0,
      "explanation": "API Gateway cache ตั้งที่ระดับ **stage** TTL ได้ **0–3600 วินาที** (default 300) การตั้ง 3600 ตรงกับข้อมูลที่เก่าได้ 1 ชั่วโมงและลด invocation มากที่สุด · TTL 7200 เกินค่าสูงสุดที่ตั้งได้ · **HTTP API ไม่มี caching** · Provisioned Concurrency ลด cold start แต่ไม่ได้ลดจำนวน invocation"
    },
    {
      "q": "หลังเปิด caching บน REST API ทีมพบว่า `GET /products?category=shoes` และ `GET /products?category=bags` ได้ผลลัพธ์เดียวกันจาก cache ทีมต้องการให้แต่ละ category ได้ผลที่ถูกต้อง **โดยยังได้ประโยชน์จาก cache** ควรแก้อย่างไร?",
      "options": [
        "ตั้ง cache TTL ของ method GET /products เป็น 0 วินาที",
        "เพิ่ม query string category เป็น cache key parameter ของ method",
        "ให้ client ส่ง header Cache-Control: max-age=0 มากับทุก request",
        "ตั้ง cache TTL ของ method GET /products เป็น 1 วินาที เพื่อให้ผลลัพธ์ refresh บ่อยพอ"
      ],
      "answerIndex": 1,
      "explanation": "cache key กำหนดได้ด้วย **cache key parameters** การเพิ่ม `category` ทำให้แต่ละค่าถูกเก็บแยกกันและยังใช้ cache ได้ · TTL 0 คือ **ปิด cache** เสียประโยชน์ · `Cache-Control: max-age=0` เป็นการ invalidate ทุกครั้ง เท่ากับไม่ใช้ cache · TTL 1 วินาทียังคืนผลของ category ผิดภายในวินาทีนั้นและแทบไม่ได้ประโยชน์จาก cache"
    },
    {
      "q": "REST API ที่เปิด cache อยู่ถูก client ภายนอกบางรายส่ง header `Cache-Control: max-age=0` มาทุก request ทำให้ cache ถูก flush และ backend รับ load หนัก ทีมต้องการให้ **เฉพาะ admin role ภายใน** ยัง invalidate cache ได้ ควรทำอย่างไร?",
      "options": [
        "ใช้ AWS WAF rule บล็อกทุก request ที่มี header Cache-Control ก่อนเข้าถึง API",
        "ลด cache TTL เหลือ 60 วินาทีเพื่อให้การ flush มีผลกระทบน้อยลง ให้ cache ทำงานต่อไปได้",
        "บังคับ authorization ของ cache invalidation และให้ execute-api:InvalidateCache เฉพาะ admin role",
        "ปิด caching ที่ stage แล้วใช้ Lambda เก็บผลลัพธ์ไว้ใน memory แทน"
      ],
      "answerIndex": 2,
      "explanation": "การ invalidate ผ่าน `Cache-Control: max-age=0` ควบคุมได้ด้วย **IAM authorization** โดยอนุญาต `execute-api:InvalidateCache` เฉพาะ caller ที่ควรทำ · WAF บล็อก header จะทำให้ admin flush ไม่ได้ด้วย · ลด TTL ไม่ได้หยุดการ flush และทำให้ cache miss มากขึ้น · ปิด cache ทำให้ backend load หนักกว่าเดิม"
    },
    {
      "q": "บริษัท SaaS ขาย API ให้ลูกค้าสองแพ็กเกจ: Basic ได้ 1,000 request/วัน และ Premium ได้ 50,000 request/วัน พร้อม rate limit ต่างกัน ทีมต้องการบังคับโควต้าและ throttle ต่อลูกค้า **โดยไม่เขียนโค้ดนับจำนวน request เอง** ควรใช้อะไร?",
      "options": [
        "ตั้ง stage-level throttling ให้ stage prod ตามโควต้าของแพ็กเกจ Premium",
        "Lambda authorizer ที่นับ request ต่อลูกค้าลง DynamoDB แล้ว deny เมื่อเกิน",
        "HTTP API กับ JWT authorizer และแยก route ตามแพ็กเกจของลูกค้า",
        "REST API กับ Usage Plan สองแผน และออก API key ให้ลูกค้าแต่ละราย"
      ],
      "answerIndex": 3,
      "explanation": "**Usage Plan** กำหนด throttle (rate/burst) และ **quota ต่อวัน/สัปดาห์/เดือน** ผูกกับ **API key** (`x-api-key`) ของลูกค้าแต่ละราย · stage throttling ใช้กับทุกคนรวมกัน ไม่แยกลูกค้าและไม่มี quota รายวัน · authorizer + DynamoDB ทำได้แต่ต้องเขียนโค้ดนับเอง · HTTP API **ไม่มี API keys/usage plans**"
    },
    {
      "q": "บริษัทเปิด API ให้พาร์ตเนอร์ภายนอกที่ใช้ OAuth 2.0 identity provider ของตัวเอง (ไม่มี AWS account และไม่ใช้ Cognito) ทีมต้องการทั้ง **ยืนยันตัวตนพาร์ตเนอร์จริง** และจำกัด quota รายเดือนต่อพาร์ตเนอร์ ควรออกแบบอย่างไร?",
      "options": [
        "ใช้ Lambda authorizer ตรวจ OAuth token และใช้ API key กับ usage plan คุม quota",
        "ออก API key ให้พาร์ตเนอร์แต่ละรายและผูก usage plan โดยไม่ต้องมี authorizer",
        "ใช้ Cognito User Pools authorizer ตรวจ token ที่พาร์ตเนอร์ออกจาก IdP ของตัวเอง",
        "ใช้ IAM authorization (Sig v4) และให้พาร์ตเนอร์เซ็น request ด้วย access key"
      ],
      "answerIndex": 0,
      "explanation": "**Lambda authorizer** รองรับ OAuth/3rd-party token ด้วย logic ที่เราเขียน ส่วน **API key + usage plan** ใช้คุม quota · **API key อย่างเดียวไม่ใช่ authentication** · Cognito authorizer ตรวจได้เฉพาะ token จาก Cognito User Pool · IAM/Sig v4 ต้องใช้ AWS credentials ซึ่งพาร์ตเนอร์ไม่มี"
    },
    {
      "q": "บัญชีหนึ่งมีหลาย REST API ใน Region เดียวกัน API `reports` ถูก batch job ของลูกค้าเรียกพร้อมกันจำนวนมาก จน API `checkout` ซึ่งสำคัญกว่าเริ่มได้ 429 ทีมต้องการ **ป้องกันไม่ให้ API reports กระทบ API อื่นในบัญชี** ควรทำอย่างไร?",
      "options": [
        "ขอเพิ่ม account-level throttle limit ของ Region ผ่าน Service Quotas",
        "ตั้ง throttling ระดับ stage หรือ method ให้ API reports",
        "เปิด API cache ที่ stage ของ API checkout เพื่อลดจำนวน request",
        "ให้ client ของ checkout retry ด้วย exponential backoff เมื่อได้ 429"
      ],
      "answerIndex": 1,
      "explanation": "throttle ระดับ account ใช้ร่วมกันทุก API ใน Region การตั้ง **stage/method throttling** ให้ API ที่ใช้หนักป้องกันไม่ให้มันกินโควต้าของ API อื่น · เพิ่ม account limit ไม่ได้กันไม่ให้ reports กินเพิ่มอีก · cache ที่ checkout ไม่ได้ลด traffic ของ reports · backoff ช่วยลด error ฝั่ง client แต่ไม่ได้แก้ต้นเหตุ"
    },
    {
      "q": "ทีม security ต้องการเก็บข้อมูลทุก request ที่เรียก REST API (requestId, source IP, status) แบบกำหนด format เอง แล้วส่งต่อแบบ streaming ไปเก็บใน S3 เพื่อวิเคราะห์ **โดยไม่ต้องเขียน Lambda ส่งต่อ log เอง** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด execution logging ระดับ INFO แล้วใช้ subscription filter กับ Lambda ส่งต่อไป S3",
        "เปิด access logging ไป CloudWatch Logs แล้ว export ไป S3 เป็นรอบ ๆ ด้วย CreateExportTask",
        "เปิด access logging ที่ stage และตั้ง destination เป็น Amazon Data Firehose",
        "ย้ายเป็น HTTP API แล้วตั้ง access log destination เป็น Amazon Data Firehose"
      ],
      "answerIndex": 2,
      "explanation": "**Access logging** ของ REST API กำหนด format เองด้วย `$context` variables และส่งไป **CloudWatch Logs หรือ Amazon Data Firehose** ได้ Firehose ส่งต่อเข้า S3 ได้เลย · execution logs เป็น log การทำงานภายใน และต้องเขียน Lambda ส่งต่อ · export จาก CloudWatch Logs เป็นงาน batch ไม่ใช่ streaming · HTTP API ส่ง access log ไป Firehose ไม่ได้ (มีแค่ CloudWatch Logs)"
    },
    {
      "q": "Developer เปิด execution logging ระดับ ERROR ที่ stage `prod` ของ REST API ใน account ใหม่ แต่ไม่มี log group `API-Gateway-Execution-Logs_{api-id}/prod` ถูกสร้างขึ้นเลยแม้มี error เกิดขึ้น ควรแก้อย่างไร?",
      "options": [
        "เพิ่มสิทธิ์ logs:CreateLogGroup ให้ execution role ของ Lambda backend",
        "เปิด Detailed CloudWatch metrics ที่ stage prod ก่อนจึงจะมี log",
        "เปิด X-Ray tracing ที่ stage prod เพื่อให้ API Gateway ส่ง log ออกไป",
        "ตั้ง CloudWatch Logs role ARN ใน API Gateway account settings"
      ],
      "answerIndex": 3,
      "explanation": "API Gateway ต้องมี **CloudWatch Logs role ARN** ใน account settings ก่อนจึงจะเขียน log ได้ · สิทธิ์ของ Lambda role ใช้กับ log ของ Lambda เอง ไม่ใช่ของ API Gateway · Detailed metrics เป็น metric ระดับ method ไม่เกี่ยวกับ log · X-Ray เป็น tracing แยกจาก execution logs"
    },
    {
      "q": "REST API มีค่า metric `Latency` เฉลี่ย 2,100 ms และ `IntegrationLatency` เฉลี่ย 2,050 ms ผู้ใช้บ่นว่า API ช้า ทีมต้องการแก้ที่ **ต้นเหตุจริง** ของความช้า ข้อสรุปใดถูกต้องที่สุด?",
      "options": [
        "เวลาเกือบทั้งหมดอยู่ที่ backend จึงควรปรับปรุง Lambda หรือ backend",
        "overhead ของ API Gateway สูงมาก ควรย้ายเป็น HTTP API ที่ latency ต่ำกว่า",
        "client อยู่ไกลจาก Region ควรเปลี่ยน endpoint เป็น Edge-optimized แทน",
        "API ถูก throttle อยู่ ควรขอเพิ่ม account-level limit ของ Region นั้น"
      ],
      "answerIndex": 0,
      "explanation": "**Latency − IntegrationLatency ≈ overhead ของ API Gateway** ซึ่งที่นี่แค่ ~50 ms ส่วนใหญ่จึงเป็นเวลารอ **backend** · overhead ของ API Gateway ต่ำอยู่แล้ว เปลี่ยนเป็น HTTP API ไม่ช่วย · Latency วัดจากตอนรับ request ระยะทางของ client ไม่ได้ทำให้ IntegrationLatency สูง · throttle จะได้ 429 ไม่ได้ทำให้ latency สูง"
    },
    {
      "q": "ทีม SRE ต้องการ CloudWatch alarm เมื่อ `5XXError` ของ method `POST /orders` สูงผิดปกติเท่านั้น โดยไม่นับ method อื่นใน API เดียวกัน และต้องการ **operational overhead น้อยที่สุด** ควรทำอย่างไร?",
      "options": [
        "ตั้ง alarm บน metric 5XXError ระดับ API/stage ที่มีให้ตั้งแต่ default",
        "เปิด Detailed metrics ที่ stage แล้วตั้ง alarm บน 5XXError ของ method นั้น",
        "เปิด access logging แล้วสร้าง metric filter กรองเฉพาะ POST /orders ที่ได้ 5xx",
        "เปิด X-Ray tracing แล้วสร้าง alarm จาก service map ของ method นั้น"
      ],
      "answerIndex": 1,
      "explanation": "metric ระดับ **method/resource** ต้องเปิด **Detailed metrics** ต่อ stage แล้วจึง alarm ที่ method ได้โดยตรง · metric default เป็นระดับ API/stage รวมทุก method · metric filter จาก access log ทำได้แต่ต้องดูแล format และ filter เอง · X-Ray ใช้ trace หา bottleneck ไม่ใช่แหล่ง metric สำหรับ alarm นี้"
    },
    {
      "q": "ทีมกำลังเลือกประเภท API สำหรับ backend ใหม่ ข้อกำหนดคือต้องเห็น trace ตั้งแต่ API Gateway ไปจนถึง Lambda ใน X-Ray service map และต้องมี execution logs สำหรับ debug ส่วนราคาเป็นเรื่องรอง ควรเลือกแบบใด?",
      "options": [
        "HTTP API และเปิด X-Ray tracing พร้อม execution logs ที่ stage",
        "HTTP API และเปิด active tracing ที่ Lambda ให้ trace ครอบคลุมทั้งเส้นทาง",
        "REST API และเปิด X-Ray tracing กับ execution logging ที่ stage",
        "WebSocket API และใช้ access logs ไป CloudWatch Logs แทน execution logs"
      ],
      "answerIndex": 2,
      "explanation": "**REST API** รองรับ **X-Ray tracing ต่อ stage** และ **execution logs** · **HTTP API ไม่รองรับ X-Ray tracing และไม่มี execution logs** (มีแค่ access logs + metrics) · active tracing ที่ Lambda ให้แค่ฝั่ง Lambda ไม่มี segment ของ API Gateway · WebSocket API ใช้กับ two-way real-time และ access logs ไม่ใช่ execution logs"
    },
    {
      "q": "เว็บ React บน S3 + CloudFront (คนละ domain กับ API) เรียก REST API ที่ใช้ Lambda proxy integration ทีมเปิด CORS ใน console แล้ว preflight OPTIONS ผ่าน แต่ request GET จริงยังขึ้น CORS error ใน browser ควรแก้ที่ใดโดย **ไม่เปลี่ยน integration type**?",
      "options": [
        "เพิ่ม Access-Control-Allow-Origin ใน Gateway Responses DEFAULT_4XX และ DEFAULT_5XX",
        "เพิ่ม mapping template ใน integration response เพื่อใส่ header CORS ให้ GET",
        "กด Enable CORS ใน console ซ้ำอีกครั้งแล้ว deploy ไปยัง stage เดิม",
        "แก้ Lambda ให้คืน header Access-Control-Allow-Origin ใน response"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อใช้ **Lambda proxy** API Gateway **ไม่ inject CORS header** ให้ actual response Lambda ต้องคืน `Access-Control-Allow-Origin` เอง · Gateway Responses ใช้กับ error ที่ API Gateway สร้างเองก่อนถึง backend ไม่ใช่ response ปกติ · proxy integration ใช้ mapping template ไม่ได้ · enable CORS ซ้ำแก้ได้แค่ preflight ซึ่งผ่านอยู่แล้ว"
    },
    {
      "q": "SPA เรียก REST API ที่มี Cognito authorizer เมื่อ token หมดอายุ browser แสดงแค่ CORS error แทนที่จะเห็น 401 ทำให้ frontend ไม่รู้ว่าต้อง refresh token ทั้งที่ response ปกติของ Lambda ใส่ CORS header ไว้ครบแล้ว ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม Access-Control-Allow-Origin ใน Gateway Responses ของ UNAUTHORIZED หรือ DEFAULT_4XX",
        "แก้โค้ด Lambda backend ให้คืน CORS header ทั้งใน response ปกติและ response error",
        "เพิ่ม Mock integration ให้ method OPTIONS คืน CORS header ทั้งหมดให้ครบ ที่ method OPTIONS",
        "เปลี่ยน authorizer เป็น Lambda authorizer ที่คืน CORS header เมื่อ deny"
      ],
      "answerIndex": 0,
      "explanation": "error 401 เกิดที่ API Gateway **ก่อนถึง backend** จึงต้องปรับที่ **Gateway Responses** เพิ่ม CORS header ใน UNAUTHORIZED/DEFAULT_4XX · request ไม่ถึง Lambda backend โค้ดใน Lambda จึงไม่ช่วย · OPTIONS mock จัดการเฉพาะ preflight · Lambda authorizer คืน IAM policy ไม่ได้ควบคุม response 401/403 ที่ API Gateway ส่ง"
    },
    {
      "q": "REST API `POST /orders` ได้ request ผิดรูปแบบจำนวนมาก (ขาด field `customerId` หรือชนิดข้อมูลผิด) ทุก request ทำให้ Lambda ถูก invoke แล้วคืน 400 เอง ทีมต้องการ **ลดค่า Lambda invocation** จาก request ที่ผิดเหล่านี้ ควรทำอย่างไร?",
      "options": [
        "เพิ่มโค้ดตรวจ schema ที่ต้น handler ของ Lambda ให้คืน 400 เร็วขึ้นกว่าเดิม",
        "เปิด request validator ของ method และผูก request model (JSON Schema) กับ body",
        "ใช้ mapping template ใน integration request ลบ field ที่ไม่ถูกต้องออกก่อนส่ง",
        "ตั้ง usage plan จำกัด quota ของ client ที่ส่ง request ผิดบ่อยเป็นพิเศษ"
      ],
      "answerIndex": 1,
      "explanation": "**Request validation** ของ REST API ตรวจ body กับ **JSON Schema model** และ required params ที่ API Gateway ก่อนถึง backend จึงไม่ invoke Lambda · ตรวจใน handler ยังถูก invoke และเสียเงิน · mapping template ใช้ transform ไม่ได้ validate และยังส่งต่อไป Lambda · usage plan จำกัดปริมาณ ไม่ได้กรอง request ที่ผิด"
    },
    {
      "q": "Mobile app ให้ผู้ใช้ sign-in ผ่าน Amazon Cognito User Pool และส่ง ID token ใน header `Authorization` ทีมต้องการให้ REST API ตรวจ token ก่อนเรียก backend **โดยไม่ต้องเขียนโค้ดตรวจ token เอง** ควรใช้อะไร?",
      "options": [
        "Lambda authorizer แบบ TOKEN ที่ใช้ library ตรวจ JWT ของ Cognito เอง",
        "ตั้ง Cognito Identity Pool เป็น authorizer ของ API Gateway โดยตรง",
        "Cognito User Pools authorizer ที่ผูกกับ User Pool นั้นบน method",
        "ใช้ API key ที่ผูกกับ usage plan และให้ app ส่งผ่าน header x-api-key"
      ],
      "answerIndex": 2,
      "explanation": "**Cognito User Pools authorizer** ให้ API Gateway verify JWT จาก User Pool เองโดยไม่ต้องเขียนโค้ด · Lambda authorizer ทำได้แต่ต้องเขียนและดูแลโค้ด · **Identity Pool ใช้เป็น authorizer ตรง ๆ ไม่ได้** · API key ไม่ใช่ authentication"
    },
    {
      "q": "บริษัทต้องตัดสินใจ allow/deny request โดยดูจาก header `X-Tenant-Id` ร่วมกับ query string `region` และ stage variable ของ stage ที่ถูกเรียก ต้องการให้ API Gateway ส่งค่าทั้งหมดนี้ไปยังฟังก์ชันที่ตรวจสิทธิ์ ควรเลือก authorizer แบบใด?",
      "options": [
        "Lambda authorizer แบบ TOKEN ที่รับค่าทั้งหมดผ่าน bearer token ใน header",
        "Cognito User Pools authorizer ที่ใช้ custom attribute ของผู้ใช้แทน header",
        "Resource policy ที่ใช้ condition กับ header X-Tenant-Id และ query string",
        "Lambda authorizer แบบ REQUEST ที่รับ header, query string และ stage variable"
      ],
      "answerIndex": 3,
      "explanation": "Lambda authorizer แบบ **REQUEST** รับ **header/query/stage variable/context** หลายค่า และเป็นแบบที่แนะนำ · แบบ **TOKEN** รับ bearer token เดียว ไม่ได้รับค่าอื่น · Cognito authorizer ตรวจ JWT ไม่ได้ใช้ header/query เหล่านี้ตัดสิน · resource policy ใช้จำกัด account/IP/VPC endpoint ไม่ใช่ logic ตาม header"
    },
    {
      "q": "Lambda authorizer ของ REST API ถูก invoke ทุก request ทำให้ค่าใช้จ่ายสูง ทั้งที่ client แต่ละรายใช้ token เดิมซ้ำหลายพันครั้งต่อชั่วโมง ทีมต้องการ **ลดจำนวนครั้งที่ authorizer ถูกเรียก** โดยยังใช้ logic เดิม ควรทำอย่างไร?",
      "options": [
        "เปิด authorizer caching ตั้ง TTL (เช่น 300 วินาที) ให้ใช้ policy ซ้ำตาม token",
        "เปิด Provisioned Concurrency ให้ authorizer function เพื่อลด cold start",
        "เปลี่ยนไปใช้ API key กับ usage plan แทนการตรวจ token ด้วย Lambda ของลูกค้าทุกราย",
        "ตั้ง TTL ของ authorizer cache เป็น 86400 วินาทีเพื่อลดการเรียกให้มากที่สุด"
      ],
      "answerIndex": 0,
      "explanation": "ผลลัพธ์ของ Lambda authorizer (IAM policy) **cache ได้ตาม TTL** (default 300, สูงสุด 3600 วินาที) ลดการเรียก Lambda ซ้ำ · Provisioned Concurrency ลด cold start แต่ไม่ลดจำนวน invocation และเพิ่มค่าใช้จ่าย · API key ไม่ใช่ authentication และเปลี่ยน logic เดิม · TTL 86400 เกินค่าสูงสุด 3600"
    },
    {
      "q": "แอปพลิเคชันใน AWS account B ต้องเรียก REST API ที่อยู่ใน account A โดยใช้ IAM role ของตัวเอง ทีมใน account A ต้องการควบคุมการเข้าถึงด้วย IAM และอนุญาตเฉพาะ account B **โดยไม่เขียนโค้ด auth** ควรตั้งค่าอย่างไร?",
      "options": [
        "ใช้ Cognito User Pools authorizer และสร้าง user ให้ application ของ account B",
        "ใช้ IAM authorization (Sig v4) และ resource policy ที่ allow principal ของ account B",
        "ออก API key ให้ account B และผูกกับ usage plan ที่ allow เฉพาะ key นั้น",
        "ใช้ Lambda authorizer ตรวจ account ID จาก header ที่ account B ส่งมา ของ request ก่อนอนุญาต"
      ],
      "answerIndex": 1,
      "explanation": "**IAM + Sig v4** เหมาะกับ AWS principal และ **resource policy** ใช้อนุญาต **cross-account** ได้โดยไม่เขียนโค้ด · Cognito เหมาะกับ end user ภายนอกและต้องจัดการ user เพิ่ม · API key ไม่ใช่ authentication · Lambda authorizer ต้องเขียนโค้ด และ header ปลอมได้"
    },
    {
      "q": "ทีมสร้าง custom domain `api.example.com` ให้ Edge-optimized REST API โดยขอ certificate จาก ACM ใน Region ap-southeast-1 ซึ่งเป็น Region เดียวกับ API แต่เลือก certificate นั้นตอนตั้ง custom domain ไม่ได้ ควรแก้อย่างไร?",
      "options": [
        "เปลี่ยน certificate เป็นแบบ import จากภายนอกใน ap-southeast-1 แทน ACM public",
        "สร้าง Route 53 alias ชี้ไปที่ invoke URL ก่อน แล้วจึงเลือก certificate",
        "ขอหรือ import certificate ใน ACM ที่ us-east-1 แล้วใช้กับ custom domain",
        "เปิด canary บน stage prod ก่อน แล้ว custom domain จะเลือก certificate ได้"
      ],
      "answerIndex": 2,
      "explanation": "custom domain แบบ **Edge-optimized** ต้องใช้ certificate ของ ACM ที่ **us-east-1** เพราะใช้ CloudFront · certificate ที่ import ใน ap-southeast-1 ก็ยังผิด Region · Route 53 alias สร้างหลังได้ custom domain และไม่เกี่ยวกับการเลือก certificate · canary ไม่เกี่ยวกับ custom domain"
    },
    {
      "q": "แอปแชทใช้ API Gateway WebSocket API เมื่อผู้ใช้คนหนึ่งส่งข้อความ backend Lambda ต้องส่งข้อความนั้นไปให้ผู้ใช้อื่นในห้องที่เชื่อมต่ออยู่ทันที **โดยไม่ให้ client ต้อง poll** ควรทำอย่างไร?",
      "options": [
        "เรียก GET ที่ @connections/{connectionId} ของแต่ละคนเพื่อส่งข้อความเข้าไป",
        "ให้ client เรียก REST API endpoint ทุก 2 วินาทีเพื่อดึงข้อความใหม่",
        "ส่งข้อความเข้า SNS topic แล้วให้ WebSocket client subscribe topic นั้น",
        "เก็บ connectionId ตอน $connect แล้ว POST ไปที่ @connections/{connectionId}"
      ],
      "answerIndex": 3,
      "explanation": "backend ส่งข้อความหา client ด้วย **POST** ไปที่ callback URL `@connections/{connectionId}` โดยเก็บ connection ID ไว้ตอน `$connect` · **GET** ใช้ดูสถานะ connection ไม่ใช่ส่งข้อความ · polling ผิดเงื่อนไขและเปลือง request · SNS ไม่ได้ส่งข้อความผ่าน connection ของ WebSocket API"
    },
    {
      "q": "WebSocket API ใช้ route selection expression `$request.body.action` มี route `sendMessage` และ `joinRoom` เมื่อ client เวอร์ชันเก่าส่ง action ที่ไม่มี route รองรับ ข้อความถูกทิ้งไป ทีมต้องการให้ฟังก์ชันหนึ่งรับข้อความที่ **ไม่ตรง route ใดเลย** ควรเพิ่มอะไร?",
      "options": [
        "route $default ที่ integrate กับ Lambda สำหรับจัดการข้อความที่ไม่ตรง route",
        "route $connect ที่ integrate กับ Lambda เพื่อตรวจ action ของทุกข้อความ",
        "route $disconnect ที่เก็บข้อความที่ถูกทิ้งไว้ก่อนตัด connection ของ client",
        "เปลี่ยน route selection expression เป็น $request.body.message แทน action"
      ],
      "answerIndex": 0,
      "explanation": "**`$default`** ใช้เมื่อข้อความไม่ตรง route ใด เหมาะเป็น catch-all · `$connect` ทำงานตอนเริ่มเชื่อมต่อเท่านั้น ไม่ใช่ทุกข้อความ · `$disconnect` ทำงานตอนตัดการเชื่อมต่อ · เปลี่ยน expression ไม่ได้ทำให้มี route รับค่าที่ไม่รองรับ"
    },
    {
      "q": "บริษัทใช้ Edge-optimized REST API หน้า Lambda ที่สร้างรายงาน PDF ซึ่งใช้เวลา 2–3 นาที client ได้ 504 ทุกครั้ง ทีมต้องการให้ผู้ใช้ได้รายงานครบ **โดยไม่เปลี่ยน endpoint type** ควรออกแบบอย่างไร?",
      "options": [
        "ขอ quota increase ของ integration timeout ให้ Edge-optimized REST API เป็น 5 นาที ตามเวลาที่ต้องการ",
        "คืน 202 ทันที ส่งงานเข้า SQS ให้ worker ทำเบื้องหลัง แล้วให้ client poll หรือรับแจ้งผล",
        "เพิ่ม Lambda timeout เป็น 30 นาที เพื่อให้ฟังก์ชันทำงานจนเสร็จก่อนตอบกลับ",
        "ย้ายไป HTTP API ที่มี integration timeout ยาวกว่าและขอเพิ่มได้ตามต้องการ"
      ],
      "answerIndex": 1,
      "explanation": "integration timeout ของ REST API default สูงสุด **29 วินาที** เกินแล้วได้ **504** ทางแก้มาตรฐานคือ **asynchronous pattern** (202 + SQS/Step Functions แล้ว poll/notify) · การขอเพิ่ม timeout ทำได้เฉพาะ **Regional/Private** REST API **Edge-optimized ขอเพิ่มไม่ได้** · Lambda timeout ยาวขึ้นแต่ API Gateway ยังตัดที่ 29 วินาที · HTTP API จำกัด **30 วินาที** ขอเพิ่มไม่ได้"
    },
    {
      "q": "ทีมมี Regional REST API หน้า Lambda ที่เรียก LLM ใช้เวลาตอบประมาณ 50 วินาที client ได้ 504 แต่ทีม **ต้องคง synchronous request/response** ไว้และยอมรับข้อแลกเปลี่ยนด้านโควต้าได้ ควรทำอย่างไร?",
      "options": [
        "ย้ายไป HTTP API แล้วขอ quota increase ให้ integration timeout เป็น 60 วินาที",
        "เปลี่ยน endpoint เป็น Edge-optimized แล้วขอ quota increase ให้เกิน 29 วินาที",
        "ขอ quota increase ให้ integration timeout เกิน 29 วินาที และยอมรับว่า throttle quota อาจลดลง",
        "เพิ่ม Lambda timeout เป็น 120 วินาที เพื่อให้ API Gateway รอจนได้คำตอบ ตามที่ Lambda ต้องใช้"
      ],
      "answerIndex": 2,
      "explanation": "ตั้งแต่ **มิ.ย. 2024** **Regional/Private REST API** ขอ quota increase ให้ integration timeout **เกิน 29 วินาที** ได้ แต่ **อาจต้องลด account-level throttle quota** · HTTP API จำกัด 30 วินาทีและขอเพิ่มไม่ได้ · Edge-optimized ยังจำกัด 29 วินาที · Lambda timeout ไม่ได้เปลี่ยน integration timeout ของ API Gateway"
    },
    {
      "q": "หลัง refactor โค้ด Lambda ที่อยู่หลัง REST API แบบ Lambda proxy integration client ได้ 502 Bad Gateway ทุกครั้ง ทั้งที่ CloudWatch Logs ของ Lambda แสดงว่าฟังก์ชันจบโดยไม่มี error และ return เป็น JSON ของข้อมูลสินค้าโดยตรง สาเหตุคืออะไร?",
      "options": [
        "integration timeout เกิน 29 วินาที ทำให้ API Gateway ตัดการรอ backend",
        "API ถูก throttle เพราะเกิน burst limit ของ account ระหว่างทดสอบโหลด",
        "resource policy ปฏิเสธ request เพราะยังไม่ได้ allow principal ของ client",
        "Lambda คืน response ผิดรูปแบบ proxy ต้องมี statusCode, headers และ body"
      ],
      "answerIndex": 3,
      "explanation": "**502** เกิดเมื่อ backend ตอบ **รูปแบบไม่ถูกต้อง** Lambda proxy ต้องคืน `statusCode`, `headers`, `body` · timeout จะได้ **504** · throttle จะได้ **429** · resource policy ปฏิเสธจะได้ **403** และ Lambda จะไม่ถูกเรียกเลย"
    },
    {
      "q": "Startup สร้าง backend ใหม่เป็น Lambda หลาย route ใช้ JWT จาก OIDC provider ภายนอก ไม่ต้องการ API keys, usage plans, caching หรือ mapping template ทีมต้องการ **ค่าใช้จ่ายต่ำที่สุดและ latency ต่ำ** ควรเลือกอะไร?",
      "options": [
        "HTTP API พร้อม JWT authorizer และ Lambda proxy integration",
        "REST API แบบ Regional พร้อม Lambda authorizer ที่ตรวจ JWT ของ OIDC",
        "REST API แบบ Edge-optimized พร้อม Cognito User Pools authorizer",
        "WebSocket API ที่ใช้ $connect route ตรวจ JWT ก่อนรับ request"
      ],
      "answerIndex": 0,
      "explanation": "**HTTP API** ถูกกว่า REST API อย่างมีนัยสำคัญ latency ต่ำกว่า และรองรับ **JWT/OIDC** authorization กับ proxy integration ได้ดี · REST API ทำได้แต่แพงกว่าและมีฟีเจอร์ที่ไม่ได้ใช้ · Edge-optimized REST + Cognito ไม่ตรงกับ OIDC ภายนอกและแพงกว่า · WebSocket ใช้กับ two-way real-time ไม่ใช่ request/response ปกติ"
    }
  ],
  "examQuestions": [
    {
      "q": "A mobile gaming company runs a Regional REST API in us-east-1 that is fronted by Lambda and DynamoDB. Players are located around the world. The monitoring team finds that users in Asia and Europe experience noticeably higher latency than users in North America. The team does not want to add new infrastructure that it must maintain, and it wants to keep the API in a single Region. Which solution will reduce latency for global users with the **LEAST operational overhead**?",
      "options": [
        "Change the REST API endpoint type to the one that routes requests through the CloudFront edge network that AWS manages.",
        "Deploy the same API to several additional Regions and use Route 53 latency-based routing to send users to the closest Region.",
        "Create the team's own CloudFront distribution in front of the Regional endpoint and configure the origin and cache behavior manually.",
        "Enable a 0.5 GB API cache on the API stage so that responses are stored closer to users."
      ],
      "answerIndex": 0,
      "explanation": "An edge-optimized endpoint routes requests through CloudFront edge locations that AWS manages, so changing only the endpoint type improves latency while the API stays in one Region · Deploying to multiple Regions with Route 53 works, but it requires maintaining several copies, including deployment, data replication, and routing, so it has the highest overhead · A team-managed CloudFront distribution works and offers finer control, but the team must create and maintain the distribution, which conflicts with the least-overhead requirement · The API cache is stored in the API's own Region and is not distributed close to users, so it does not help with cross-continent latency"
    },
    {
      "q": "A company's finance department builds a Private REST API that EC2 instances inside a VPC call internally. The team creates an interface VPC endpoint for `execute-api` with private DNS enabled. The endpoint's security group allows port 443 from the EC2 subnet, and the endpoint policy is still the default (full access). However, every call from EC2 to the API returns `403 Forbidden`. The team needs to fix the problem while the API **remains accessible only from inside the VPC**. What should the team do?",
      "options": [
        "Add an inbound rule to the VPC endpoint's security group that again covers the entire VPC CIDR.",
        "Attach a resource policy to the API that allows `execute-api:Invoke` from that VPC endpoint.",
        "Edit the VPC endpoint policy to specify `execute-api:Invoke` for this API ID only.",
        "Change the API endpoint type to Regional and restrict access with a WAF IP set that contains the NAT gateway address."
      ],
      "answerIndex": 1,
      "explanation": "A Private API rejects requests with 403 until a resource policy allows calls from that VPC or VPC endpoint, even when network connectivity is in place · A faulty security group would cause a connection timeout rather than a 403, and the scenario states that port 443 is already open · The endpoint policy is already full access, so it is not the cause, and changing it would not replace the API's resource policy · Regional plus WAF exposes the API to the public internet, which violates the main requirement"
    },
    {
      "q": "A development team for an e-commerce company edits the integration of the `GET /orders` method in a REST API in the console so that it points to a new Lambda function. The team then tests by calling the invoke URL of the `prod` stage with curl, but the response still comes from the old Lambda function. The team has verified that caching is not enabled on this stage and that the client calls the API directly without any proxy. What is the cause, and how should the team fix it?",
      "options": [
        "The CloudFront edge location still holds the old configuration. The team must wait about 15-20 minutes after saving for propagation.",
        "The new Lambda function has no resource-based policy that lets API Gateway invoke it. The team must add the permission, and requests will then reach the new function.",
        "The console edit changes only the working copy of the API. The team must create a deployment to the `prod` stage for the change to take effect.",
        "The team must first create a new stage variable that points to the new Lambda function before the `prod` stage will pick up the changed integration."
      ],
      "answerIndex": 2,
      "explanation": "Editing an API in the console changes the API's working copy, and the change must be deployed to a stage before the stage's invoke URL uses it · Waiting for CloudFront propagation is irrelevant because a stage configuration change does not depend on an edge cache, and the client calls the API directly · A missing resource-based policy would produce a 500 error from the integration, not a response from the old function · A stage variable is an optional way to vary values per stage, not a requirement for the new integration to work"
    },
    {
      "q": "A team releases a new version of a REST API to the `prod` stage, which has a custom domain and is used by many customers. After the deployment, a new mapping template produces malformed responses, and customers start complaining. The team needs to return to the previous API configuration **as quickly as possible**, without clients changing the URL and without manually editing each resource or method. What should the team do?",
      "options": [
        "Revert the mapping template to its original form in the console and create a new deployment to the `prod` stage.",
        "Import the previous version's OpenAPI file over the current API and create a new deployment to the `prod` stage.",
        "Create a new stage from the previous deployment and ask customers to switch to the invoke URL of the new stage.",
        "Change the deployment that the `prod` stage points to back to the previous deployment from the deployment history."
      ],
      "answerIndex": 3,
      "explanation": "Each deployment stores a snapshot of the API, so the team can roll back immediately by changing the deployment the stage points to, with the same URL and no resource edits · Manually reverting the template requires knowing everything that changed and is error-prone, so it is not the fastest option · Importing an old OpenAPI file over the API risks overwriting other configuration that has since changed and requires a spec that matches the previous release exactly · Creating a new stage changes the invoke URL, which violates the requirement that clients must not change"
    },
    {
      "q": "A team has a single REST API with `dev` and `prod` stages. The Lambda function `orders-fn` has aliases `dev` and `prod` that point to different versions. The integration currently has the ARN of the `prod` alias hard-coded, so the `dev` stage invokes production code. The team wants each stage to invoke the alias that matches its stage name, **without creating an additional API per environment** and without editing the integration on every deployment. What should the team do?",
      "options": [
        "Use a stage variable for the alias portion of the integration ARN and set that variable's value separately for each stage.",
        "Create a separate REST API for `dev` and point each API's integration to its own alias.",
        "Create `/dev/orders` and `/prod/orders` resources in a single stage and point each resource to a different alias.",
        "Configure a canary on the `prod` stage to send 100% of traffic to the desired alias, and promote it when finished."
      ],
      "answerIndex": 0,
      "explanation": "A stage variable (for example `${stageVariables.lambdaAlias}` in the integration ARN) lets the same API select the alias per stage without editing the integration · Separate APIs work but violate the requirement not to create an additional API per environment · Separate resource paths within one stage change the URLs and the client contract and are not tied to the stage name · A canary splits traffic for a new release within a single stage and does not map each stage to a matching alias"
    },
    {
      "q": "A logistics company releases a new version of a REST API that changes both the mapping template and the integration on the `prod` stage, which has live customers. The team wants about 10% of real traffic to go to the new API configuration first so that it can compare logs and metrics of the new configuration separately from the old one, and then switch everything over when it is confident. Customers **must not have to change the URL**. Which approach should the team use?",
      "options": [
        "Create a new stage named `prod-v2` and ask some customers to call the invoke URL of the new stage.",
        "Configure a 10% traffic split at the `prod` stage level, and promote the new version when the results are satisfactory.",
        "Configure a Lambda weighted alias to send 10% of traffic to the new function version, and then change the weight to 100%.",
        "Create a second API and use Route 53 weighted records to split traffic between the two APIs on the existing custom domain."
      ],
      "answerIndex": 1,
      "explanation": "A stage canary sends a percentage of traffic to the new deployment under the same URL, keeps canary logs and metrics separate, and can be promoted when ready · A new stage changes the URL, which violates the requirement · A Lambda weighted alias splits traffic only between function versions, does not cover changes to the API's mapping template and integration, and does not separate metrics at the API level · Route 53 weighted records across two APIs work but require creating and maintaining an entire second API, which adds overhead and complicates the custom domain"
    },
    {
      "q": "A factory's IoT system sends events from thousands of devices to a REST API. Currently, API Gateway invokes a Lambda function that calls `SendMessage` on an SQS queue so that workers can process the events later. The function has no other business logic and only forwards the body. The team wants to **minimize cost and points of failure** without changing the request format that the devices send. How should the team change the architecture?",
      "options": [
        "Switch to an HTTP API and keep the existing Lambda proxy integration to lower the monthly request cost.",
        "Enable reserved concurrency and configure a dead-letter queue on the existing Lambda function to reduce the chance of failed requests.",
        "Have the API call SQS directly by using the API Gateway IAM role, with a mapping template that builds the `SendMessage` request.",
        "Configure an HTTP proxy integration to the SQS queue URL and have each device send requests that it signs with Signature Version 4."
      ],
      "answerIndex": 2,
      "explanation": "An AWS service integration lets API Gateway call SQS directly, which removes both the Lambda cost and the function as a point of failure, and a mapping template converts the body into the `SendMessage` action · An HTTP API still has Lambda in the path, so it lowers only the API price and does not reduce points of failure · Reserved concurrency and a DLQ make Lambda more resilient but keep the compute cost and the extra hop · An HTTP proxy to the queue URL does not produce the correct action and forces every device to sign with SigV4, which changes the request format that must be preserved"
    },
    {
      "q": "A bank has a legacy SOAP web service that accepts and returns only XML over HTTPS. A new mobile app sends only JSON, and the client already has a parser that can read XML responses. The team wants to expose an endpoint that accepts JSON, converts it to XML before sending it to the legacy system, and passes the XML response back for the app to handle, **without writing any code and without adding any compute**. How should the team configure this?",
      "options": [
        "An HTTP API that uses an HTTP proxy integration, with parameter mapping configured to convert the body to XML.",
        "A REST API that uses an HTTP proxy integration and sets the `Content-Type: application/xml` header on the forwarded request.",
        "A REST API that uses a Lambda proxy integration, where the function converts between JSON and XML by using a library and then calls the legacy system.",
        "A REST API that uses a custom (non-proxy) integration to the HTTP endpoint, with a mapping template (VTL) on the request side."
      ],
      "answerIndex": 3,
      "explanation": "A REST API with a non-proxy (custom) HTTP integration can use a VTL mapping template to convert the request body from JSON to XML without any code · An HTTP API has parameter mapping that only adjusts headers, path, and query strings, and it has no mapping template to convert a JSON body to XML · An HTTP proxy forwards the payload unchanged and only changes a header, so it does not actually convert JSON to XML · A Lambda proxy would work but requires code and compute, which violates the requirements"
    },
    {
      "q": "A developer configures a mapping template in the Integration Request of the `POST /users` method to rename fields before the request is sent to Lambda in the console. The method uses a Lambda function integration without Lambda proxy integration selected, and the API has been deployed to a stage. A client sends a JSON body with the header `Content-Type: application/json`, but Lambda receives the original body untransformed, even though the template was saved successfully. What is the MOST likely cause?",
      "options": [
        "The template is defined under a different content type that does not match the request's application/json, so it is skipped.",
        "Binary media types must be enabled for application/json on the API before the mapping template will process the request body.",
        "The method has no request model (JSON Schema) attached to the body, which VTL needs to reference fields before it can map them.",
        "The Lambda function has not been granted permission by API Gateway, so it receives only the raw payload without transformation."
      ],
      "answerIndex": 0,
      "explanation": "A mapping template is selected by the request's Content-Type. If the template is defined under a different content type and the passthrough behavior allows it, the original body passes through untransformed · Binary media types apply to binary payloads and are not a precondition for a JSON template to run · A request model is used for validation and is not a prerequisite for VTL mapping · A missing Lambda permission would cause a 500 error rather than untransformed execution"
    },
    {
      "q": "A frontend team must start building a profile page that calls `GET /profile` this week, but the backend team has not yet designed the database or the actual service. The team wants the endpoint to return fixed sample JSON to serve as a contract, without adding any other resources to maintain and at the **LOWEST cost**. How should the team configure the integration for this method?",
      "options": [
        "A Lambda proxy integration that points to a short function that returns hard-coded sample JSON.",
        "Have API Gateway respond by itself with an integration that has a sample response configured, without calling any backend.",
        "An HTTP integration that points to a sample JSON file on an S3 static website endpoint.",
        "An AWS service integration that reads a sample item directly from a DynamoDB table by using a mapping template."
      ],
      "answerIndex": 1,
      "explanation": "A mock integration lets API Gateway return a configured response without calling a backend, so there are no additional resources and no compute charges · Lambda requires creating a function and adds invocation charges · An S3 website requires creating a bucket and a file, which adds resources to maintain · A DynamoDB integration also requires creating a table and an IAM role, and all three alternatives are real backends that violate the requirement of no other resources"
    },
    {
      "q": "A team stores its REST API definition in an OpenAPI 3.0 file and deploys it through SAM by using `DefinitionBody`. Currently, requests that lack the `x-tenant-id` header or have a body with the wrong structure still reach Lambda, which incurs invocation charges. The team wants API Gateway to reject these requests before they reach the backend, defined **in the same spec file**. What should the team add?",
      "options": [
        "Define the body schema in `components/schemas` of the OpenAPI file only, without adding any API Gateway extension.",
        "Add `x-amazon-apigateway-gateway-responses` to define a custom 400 response for invalid requests.",
        "The `x-amazon-apigateway-request-validators` extension, with a validator attached to the method and a schema for the body.",
        "Add a REQUEST-type Lambda authorizer that inspects the headers and body and denies the request before the backend is called."
      ],
      "answerIndex": 2,
      "explanation": "`x-amazon-apigateway-request-validators` (together with `x-amazon-apigateway-request-validator` at the API or method level) makes API Gateway check required parameters and the body against a model before forwarding to the backend, all within the same spec · A schema in components alone does not trigger validation, because API Gateway uses it as a model only when a validator is attached · gateway-responses only defines the shape of error responses and does not cause any validation · A Lambda authorizer cannot see the request body and also adds authorizer invocation charges"
    },
    {
      "q": "The `GET /catalog` API of an online store on a REST API is called thousands of times per minute, and each call invokes a Lambda function that queries DynamoDB. The catalog data is updated only once an hour, and the business accepts data that is up to 1 hour stale. The team wants to **minimize the number of Lambda invocations** by using API Gateway's own capabilities. How should the team configure this?",
      "options": [
        "Enable the stage cache on the API stage and use the default TTL of 300 seconds.",
        "Switch to an HTTP API and enable response caching on the `GET /catalog` route with a TTL of 3600 seconds.",
        "Place DynamoDB Accelerator (DAX) in front of the table and keep Lambda calling the DAX endpoint instead of the table directly.",
        "Enable the stage cache on the API stage and set the TTL to 3600 seconds, which is the maximum value allowed."
      ],
      "answerIndex": 3,
      "explanation": "The REST API stage cache supports a TTL of up to 3600 seconds, which matches the maximum acceptable staleness and therefore reduces invocations the most within the constraint · A 300-second TTL also works, but the function would be invoked about 12 times more often, so it does not minimize invocations · HTTP APIs have no built-in caching · DAX reduces the load on DynamoDB, but Lambda is still invoked on every request, so it does not reduce the number of invocations"
    },
    {
      "q": "After enabling the stage cache on a shoe store's REST API, the team finds that the requests `GET /products?category=shoes` and `GET /products?category=bags` return the same cached response, even though Lambda returns different data when the cache is bypassed. The team wants each category to return the correct result while **still benefiting from the cache**, without changing the URLs that clients use. How should the team fix this?",
      "options": [
        "Make the `category` query string part of the cache key for the relevant method.",
        "Set the TTL for the `GET /products` method to 0 seconds so that every request gets the latest data from the backend.",
        "Configure an integration request parameter mapping to pass `category` to Lambda on every cache miss.",
        "Change the URL format to a path such as `/products/shoes` and have all clients use the new form."
      ],
      "answerIndex": 0,
      "explanation": "The API Gateway cache key includes only the parameters that are defined as cache key parameters. Adding `category` stores each value as a separate entry and keeps the cache in use · A TTL of 0 disables caching for the method, which loses the benefit the team wants to keep · Parameter mapping passes values to the backend but does not change the cache key, so hits and misses remain incorrect · Moving to a path would produce distinct cache keys, but every client would have to change, which violates the requirement to keep the URLs"
    },
    {
      "q": "A company's REST API has a stage cache enabled. The team notices that some external clients send the header `Cache-Control: max-age=0` with every request, which causes the cache to be invalidated constantly and puts abnormally heavy load on the backend. The team wants to stop this behavior, but **only internal admin roles** must still be able to invalidate the cache when necessary. What should the team do?",
      "options": [
        "Use AWS WAF on the stage to block every request that has a `Cache-Control` header before it reaches the API.",
        "Require authorization for cache invalidation and allow `execute-api:InvalidateCache` only for the admin role.",
        "Configure a usage plan that gives that group of external clients a lower rate and burst to reduce the impact of the flushes.",
        "Disable the stage cache and have Lambda keep results in a variable outside the handler for reuse across invocations."
      ],
      "answerIndex": 1,
      "explanation": "Requiring authorization for cache invalidation and allowing `execute-api:InvalidateCache` only for admins means a general client's header cannot flush the cache, while admins can still do so as needed · Blocking all such headers with WAF would also block admins and affect legitimate clients that use the header · A usage plan lowers the rate, but clients could still flush on every request, so the cause is not addressed · Disabling the cache and relying on Lambda memory loses the benefit of a shared cache and does not control invalidation"
    },
    {
      "q": "A SaaS company sells API access to customers in two packages: Basic allows 1,000 requests per day, and Premium allows 50,000 requests per day, with a different rate limit for each package. Each customer must be metered separately. The team already uses a REST API and wants to **avoid writing its own request-counting code** and to avoid maintaining a database for the counters. Which approach should the team use?",
      "options": [
        "Set the stage-level throttling of the API to the Premium package's limit and share it across all customers.",
        "Use a Lambda authorizer that counts requests per customer in DynamoDB and denies requests when the package quota is exceeded.",
        "Create two usage plans that define the quota and throttle, and issue each customer an API key associated with the plan they purchased.",
        "Move to an HTTP API that uses a JWT authorizer and separate the routes by each customer group's package."
      ],
      "answerIndex": 2,
      "explanation": "A REST API usage plan defines a quota (per day, week, or month) and throttle that are tied to each customer's API key, and API Gateway does the counting, so no code or database is needed · Stage-level throttling is a shared ceiling for the stage, is not per customer, and has no daily quota · A Lambda authorizer with DynamoDB works but requires the team to write and maintain it, which violates the requirement · HTTP APIs have no API keys or usage plans, and separating routes does not enforce a per-customer quota"
    },
    {
      "q": "A company exposes a REST API to several external partners. Each partner uses its own OAuth 2.0 identity provider, has no AWS account in our organization, and does not use Amazon Cognito. The team needs to both **reliably authenticate each partner** and limit each partner's monthly quota, using mainly API Gateway features. How should the team design this?",
      "options": [
        "Issue API keys to every partner and associate them with a usage plan without adding any authorizer.",
        "Use a Cognito User Pools authorizer with the issuer set to each partner's IdP.",
        "Use IAM authorization (Signature Version 4) and create an IAM user for each partner who signs requests with an access key.",
        "Use a Lambda authorizer to validate the token against each partner's IdP, and use a usage plan with API keys to control quotas."
      ],
      "answerIndex": 3,
      "explanation": "A Lambda authorizer can validate an OAuth token against any IdP, and API keys with a usage plan control each partner's quota, which covers both authentication and quota (note: REST APIs now also offer a JWT authorizer, but a Lambda authorizer still supports any IdP as the scenario requires) · An API key alone identifies and throttles but is not real authentication · A Cognito User Pools authorizer validates only tokens issued by our own user pool and does not accept an external IdP directly · IAM with SigV4 requires creating and managing IAM users with access keys for partners, which does not fit their use of OAuth"
    },
    {
      "q": "An AWS account has several REST APIs in the same Region. The `reports` API is called by one customer's batch job with a large number of concurrent requests at the end of each month, which causes the more critical `checkout` API to start receiving `429 Too Many Requests` even though checkout's own traffic is normal. The team wants to **prevent the reports API from affecting the other APIs in the account**. What should the team do?",
      "options": [
        "Set a stage-level or method-level throttling limit on the `reports` API that is lower than the account-wide ceiling.",
        "Request a higher account-level throttle quota for this Region through Service Quotas, doubling the current value.",
        "Enable the stage cache on the `checkout` API to reduce the number of requests that reach API Gateway.",
        "Have `checkout` clients use exponential backoff and retry when they receive a 429."
      ],
      "answerIndex": 0,
      "explanation": "The account-level throttle is a quota that all APIs in a Region share. Setting a stage or method throttle on `reports` stops it from consuming the whole account ceiling · Requesting a higher quota only raises the ceiling, and the batch job could still consume all of it · A stage cache on checkout reduces backend load, but it does not protect checkout from reports exhausting the account-level quota, so it does not address the root cause · Backoff and retry helps on the client side but does not stop reports from consuming the quota"
    },
    {
      "q": "A security team needs to record every request to a REST API, including the requestId, source IP, status, and latency, in a custom JSON format, and deliver the records in near real time to S3 for later analysis. The team has no capacity to maintain additional code and wants to **avoid writing its own Lambda function to forward logs**. How should the team configure this?",
      "options": [
        "Enable execution logging at the INFO level and create a subscription filter that sends the log group to a Lambda function that writes to S3.",
        "Enable access logging on the stage with a custom log format and choose an Amazon Data Firehose delivery stream as the destination.",
        "Enable access logging to CloudWatch Logs and create a nightly export task to send the logs to S3.",
        "Enable CloudTrail data events to record every client call to the API and deliver the trail to S3."
      ],
      "answerIndex": 1,
      "explanation": "REST API access logging supports a custom format and can deliver directly to Firehose, which delivers to S3 without any code · Execution logging is for debugging internal behavior, and a subscription filter to Lambda violates the requirement not to write a Lambda function · A CloudWatch Logs export task is a batch job and is not near real time · CloudTrail records API calls that manage the API, not clients' invocations of the API"
    },
    {
      "q": "A developer enables execution logging at the ERROR level on the `prod` stage of a REST API in a newly created AWS account. The developer then sends several requests that cause errors, but the log group `API-Gateway-Execution-Logs_{api-id}/prod` does not appear in CloudWatch Logs at all, even though the API's Lambda backend writes logs normally. How should the developer fix this?",
      "options": [
        "Manually create the log group named `API-Gateway-Execution-Logs_{api-id}/prod` in advance and then re-enable logging.",
        "Enable detailed CloudWatch metrics on the `prod` stage, because execution logs require method-level metrics first.",
        "Set the IAM role that API Gateway uses to write to CloudWatch Logs in the API Gateway account settings.",
        "Add `logs:CreateLogGroup` to the execution role of the Lambda backend so that the function can create the API's log group."
      ],
      "answerIndex": 2,
      "explanation": "API Gateway must have an IAM role (the CloudWatch Logs role ARN) configured at the account level before it can create the log group and write execution logs · Creating the log group manually does not help because API Gateway still lacks permission to write to it · Detailed metrics are a metrics feature and are unrelated to logs · The Lambda execution role's permissions apply only to Lambda's own logs, not to API Gateway's logs"
    },
    {
      "q": "Users complain that a REST API is responding slowly. The team looks at the API's CloudWatch metrics for the same period and finds an average `Latency` of about 2,100 ms and an average `IntegrationLatency` of about 2,050 ms. The API shows no abnormal `4XXError` or `5XXError`, and Count is steady. The team wants to fix the **actual root cause** of the slowness. Which conclusion and fix is MOST correct?",
      "options": [
        "API Gateway overhead is high, so the team should move to an HTTP API, which has lower proxy latency.",
        "Users are far from the API's Region, so the team should change the endpoint to use an edge location close to users.",
        "The API is being throttled in the account, so the team should request a higher Region-level throttle quota through Service Quotas.",
        "Almost all of the time is spent in the backend, so the team should investigate and optimize the Lambda function or the integration behind the API."
      ],
      "answerIndex": 3,
      "explanation": "Latency minus IntegrationLatency is about 50 ms, which shows that almost all of the time is spent waiting for the backend, so the fix belongs in the backend · API Gateway's own overhead is only about 50 ms, so moving to an HTTP API would save very little and is not the cause · Moving to an edge endpoint reduces network time from users, but the high IntegrationLatency on the backend side would not change · Throttling returns a 429 immediately rather than slowing requests, and the metrics show no 4XX errors"
    },
    {
      "q": "An SRE team for an ordering system wants to create a CloudWatch alarm when `5XXError` for the `POST /orders` method is abnormally high, without counting errors from other methods in the same REST API, because the other methods frequently have errors from deployments. The team wants the approach with the **LEAST operational overhead** that requires no code. What should the team do?",
      "options": [
        "Enable detailed metrics on the stage so that method-level metrics are available, and then create an alarm on `5XXError` for that method.",
        "Create an alarm on the default API-level or stage-level `5XXError` and use metric math to subtract the errors of the other methods.",
        "Enable access logging to CloudWatch Logs and create a metric filter that counts only `POST /orders` requests with a 5xx status.",
        "Enable X-Ray tracing on the stage and create an alarm from the service map for the `POST /orders` method."
      ],
      "answerIndex": 0,
      "explanation": "Detailed metrics make API Gateway publish method-level and resource-level metrics to CloudWatch, so an alarm for a single method can be created right away with one setting · API-level and stage-level metrics do not break out methods, and there are no other-method error metrics to subtract · Access logs with a metric filter work but require designing a log format and a filter pattern, which adds more overhead · An X-Ray service map cannot be used directly to create a CloudWatch alarm"
    },
    {
      "q": "A team is choosing an API type for a new Lambda backend. The platform team requires that traces be visible from API Gateway through Lambda and DynamoDB in an AWS X-Ray service map, and that execution logs be available for debugging requests internally. API pricing is a secondary concern. Which choice and configuration should the team use?",
      "options": [
        "An HTTP API with X-Ray tracing and execution logging enabled on the stage.",
        "A REST API with X-Ray tracing and execution logging enabled on the stage.",
        "An HTTP API with active tracing enabled on Lambda and access logs sent to CloudWatch Logs for debugging.",
        "A WebSocket API with execution logging enabled on the stage and access logs sent to CloudWatch Logs."
      ],
      "answerIndex": 1,
      "explanation": "A REST API supports both per-stage X-Ray tracing (API Gateway appears as a node in the service map) and execution logging · An HTTP API supports neither X-Ray tracing nor execution logs, so configuring both on an HTTP API is not possible · Active tracing on Lambda starts the trace at Lambda with no API Gateway segment, and access logs are not execution logs · A WebSocket API is for real-time two-way communication, does not fit a request/response backend, and does not provide the full service map that is required"
    },
    {
      "q": "A React web app hosted on S3 and CloudFront (on a different domain from the API) calls a REST API that uses a Lambda proxy integration. The team chooses Enable CORS in the console and deploys. As a result, the preflight `OPTIONS` request succeeds, but the actual `GET` request still shows a CORS error in the browser because the response has no `Access-Control-Allow-Origin` header. Where should the team fix this **without changing the integration type**?",
      "options": [
        "Add `Access-Control-Allow-Origin` to the Gateway Responses for `DEFAULT_4XX` and `DEFAULT_5XX`.",
        "Add a mapping template to the integration response of the `GET` method to add the CORS header to the actual response.",
        "Change the Lambda code to include the `Access-Control-Allow-Origin` header in the response it returns in the proxy format.",
        "Choose Enable CORS in the console again, select all methods, and deploy to the same stage."
      ],
      "answerIndex": 2,
      "explanation": "In a Lambda proxy integration, API Gateway does not modify the Lambda response, so the CORS header on the actual response must come from the Lambda code itself, while Enable CORS handles the preflight · Gateway Responses apply to errors that API Gateway generates before reaching the backend, not to Lambda's normal response · An integration response mapping template does not work with a proxy integration · Choosing Enable CORS again only creates the `OPTIONS` method and the preflight headers, which already succeed"
    },
    {
      "q": "A SPA calls a REST API that uses a Cognito User Pools authorizer and a Lambda proxy integration. The Lambda code already adds `Access-Control-Allow-Origin` to its normal responses. However, when the token expires, the browser shows only a CORS error instead of a `401`, so the frontend does not know it must refresh the token. The team wants the frontend to be able to read the error status. What should the team do?",
      "options": [
        "Change the Lambda code to return the CORS headers in both normal responses and every error response.",
        "Add a Mock integration on the `OPTIONS` method that returns all the CORS headers: `Allow-Origin`, `Allow-Methods`, and `Allow-Headers`.",
        "Switch to a Lambda authorizer that validates the JWT itself and returns the CORS headers in the policy when it denies.",
        "Add `Access-Control-Allow-Origin` to the Gateway Response of type `UNAUTHORIZED` or `DEFAULT_4XX`."
      ],
      "answerIndex": 3,
      "explanation": "The 401 response is generated by the authorizer in API Gateway before the request reaches the backend, so Lambda has no opportunity to add a CORS header, and the header must be defined in the Gateway Responses for `UNAUTHORIZED` or `DEFAULT_4XX` · Changing the Lambda code does not help because the request never reaches Lambda · An `OPTIONS` mock only helps the preflight, which already succeeds · A Lambda authorizer returns only an IAM policy and cannot define the response headers of an error"
    },
    {
      "q": "The REST API `POST /orders` receives many malformed requests, such as a missing `customerId` field or a `quantity` sent as a string. Each request causes Lambda to be fully invoked just to return a `400` itself, which wastes both invocation charges and time. The team wants to **reduce Lambda invocation charges** from these requests without changing the clients. What should the team do?",
      "options": [
        "Attach a JSON Schema request model to the method's body and enable a request validator to validate the body.",
        "Add schema-checking code at the top of the Lambda handler to return a 400 as early as possible.",
        "Configure a mapping template in the integration request to remove or fix invalid fields before sending to Lambda.",
        "Configure an AWS WAF rule that checks the data types and required fields in the request body and blocks at the stage."
      ],
      "answerIndex": 0,
      "explanation": "A request validator checks the body against the model and required parameters in API Gateway, so it returns a 400 before Lambda is called and there is no invocation for invalid requests · Checking inside the handler still invokes the function and incurs the same invocation cost · A mapping template modifies the data but still passes it to Lambda, so it does not reduce invocations · WAF inspects with string, regex, and size rules and does not validate the JSON Schema of a body"
    },
    {
      "q": "A mobile app lets users sign in through an Amazon Cognito user pool and then sends the ID token in the `Authorization` header to a company's REST API. The team wants the API to verify the token's validity and expiration before calling the backend and to allow only users who hold a token issued by this user pool, **without writing its own token-validation code**. What should the team use?",
      "options": [
        "A TOKEN-type Lambda authorizer that uses a library inside the function to validate the Cognito JWT.",
        "A Cognito User Pools authorizer that is associated with that user pool on the API's method.",
        "Configure a Cognito identity pool as the API Gateway authorizer and send the ID token with the call.",
        "IAM authorization (Signature Version 4), where the app exchanges the token with an identity pool for temporary credentials to sign requests."
      ],
      "answerIndex": 1,
      "explanation": "A Cognito User Pools authorizer validates JWTs issued by the user pool automatically with no code (note: REST APIs now also offer a JWT authorizer, but this scenario uses a user pool, for which the Cognito authorizer is the most direct fit) · A TOKEN-type Lambda authorizer requires writing and maintaining its own JWT validation code · An identity pool cannot be used directly as an API Gateway authorizer · IAM with SigV4 through an identity pool works but is a different pattern that requires the app to sign requests and manage IAM roles, which does not match sending an ID token in a header as the scenario describes"
    },
    {
      "q": "A multi-tenant system must decide whether to allow or deny a request by considering the `X-Tenant-Id` header together with the `region` query string and the stage variable value of the stage being called, and then it must return an IAM policy based on the decision. The team wants API Gateway to pass all of this information to the authorization function **without bundling it into a single token**. Which type of authorizer should the team choose?",
      "options": [
        "A TOKEN-type Lambda authorizer that receives all values through a bearer token in the `Authorization` header.",
        "A Cognito User Pools authorizer that uses the user's custom attributes in place of the header and query string values.",
        "A REQUEST-type Lambda authorizer with the header, query string, and stage variable specified as identity sources.",
        "A resource policy that uses condition keys to check the `X-Tenant-Id` header and the `region` query string at invocation time."
      ],
      "answerIndex": 2,
      "explanation": "A REQUEST-type Lambda authorizer can receive multiple headers, query strings, stage variables, and context values and return an IAM policy, which matches the requirement · A TOKEN-type authorizer receives a single token from a specified header and does not support multiple data sources as needed · A Cognito authorizer decides from claims in the JWT and does not look at the request's headers, query strings, or stage variables · A resource policy can use conditions such as IP, VPC, and principal, but it does not support conditions on custom headers (such as X-Tenant-Id) or query strings (only aws:Referer and aws:UserAgent are available)"
    },
    {
      "q": "A REST API's Lambda authorizer is invoked on every request, which makes the cost high, even though each client reuses the same token thousands of times per hour and the authorization logic for each token does not change during that period. The team wants to **reduce the number of times the authorizer function is called**, while still using the existing logic and still being able to deny invalid tokens. What should the team do?",
      "options": [
        "Enable provisioned concurrency on the authorizer function so that it responds faster and lowers the cost per invocation.",
        "Enable the API Gateway stage cache so that the authorization decisions made by the authorizer are stored and reused.",
        "Move the authorization logic into the Lambda backend and configure the method to use no authorizer.",
        "Configure authorizer result caching with a TTL (for example 300 seconds) so that the same policy is reused for the same token."
      ],
      "answerIndex": 3,
      "explanation": "Authorizer caching stores the policy that the authorizer returns, keyed by identity source, for the TTL (default 300, maximum 3600), so the function is not called again for the same token · Provisioned concurrency reduces cold starts, but the function is still invoked on every request and adds cost · The stage cache stores integration responses, not authorizer results · Moving the logic to the backend lets invalid requests reach the backend and changes the architecture instead of reducing calls"
    },
    {
      "q": "An application in AWS account B must call a REST API in account A by using its own IAM role in account B. Account A's team wants to control access with IAM and allow only principals from account B, does not want to distribute secrets to users outside the organization, and **does not want to write authorization code**. How should the team configure this?",
      "options": [
        "Set the method to IAM authorization (Signature Version 4) and attach a resource policy that allows the principal from account B.",
        "Use a Cognito User Pools authorizer and create a user in the user pool for the account B app to sign in before calling.",
        "Issue an API key to account B and associate it with a usage plan, treating that key as the only way to call the API.",
        "Use a Lambda authorizer that checks the account ID from a header that account B sends with the request."
      ],
      "answerIndex": 0,
      "explanation": "IAM authorization uses Signature Version 4 with account B's IAM role plus a resource policy that allows that principal (account B must also have an identity policy granting `execute-api:Invoke`), which covers cross-account access with no code · Cognito is for end users, not an application's role · An API key is not authentication and is not tied to IAM · A Lambda authorizer that reads a header is easy to spoof and requires custom code, which violates the requirements"
    },
    {
      "q": "A team creates the custom domain `api.example.com` for an edge-optimized REST API that is deployed in ap-southeast-1. The team requests a public certificate from ACM in ap-southeast-1, which validates successfully, but the certificate does not appear in the list of options when creating the custom domain. The team wants to solve this while keeping the API edge-optimized. What should the team do?",
      "options": [
        "Import a certificate from an external issuer into ACM in ap-southeast-1 instead of requesting a public certificate.",
        "Request or import a certificate in ACM in us-east-1 and select it for the custom domain.",
        "Request a wildcard certificate `*.example.com` in ap-southeast-1 so that every domain name can use it.",
        "Change the certificate validation method to DNS validation through Route 53 and wait for the status to become Issued again."
      ],
      "answerIndex": 1,
      "explanation": "An edge-optimized custom domain uses CloudFront behind the scenes, so it must use a certificate in us-east-1, regardless of the API's Region · Importing in ap-southeast-1 is still the wrong Region · A wildcard covers more domain names but does not change the certificate's Region · The validation method is irrelevant because the scenario's certificate has already validated and is in a usable state"
    },
    {
      "q": "A chat app uses an API Gateway WebSocket API. When one user sends a message to a room, the Lambda function attached to the `sendMessage` route must immediately deliver that message to the other users connected to the same room, where each client keeps a persistent connection. The team stored each user's connection in DynamoDB when the connection was established. How should Lambda send the message to the other users?",
      "options": [
        "Send a GET to each user's connection URL to push the message into that connection.",
        "Return the message as the integration response of the `sendMessage` route so that API Gateway distributes it to every connection in the room.",
        "Use the stored connection ID of each user and send a POST to the API's connection URL through the `@connections` path.",
        "Publish the message to an SNS topic for the room and have every client subscribe to that topic through its WebSocket connection."
      ],
      "answerIndex": 2,
      "explanation": "When a client connects, API Gateway provides a connection ID, which the backend uses to POST to `@connections/{connectionId}` to push a message to that client, so the function can loop over everyone in the room · GET is used to read connection status, not to send messages · A route's integration response replies only to the sender and does not broadcast · A client connected to an API Gateway WebSocket cannot subscribe to an SNS topic directly through that connection"
    },
    {
      "q": "A chat app's WebSocket API uses the route selection expression `$request.body.action` and has the routes `sendMessage` and `joinRoom`. Some older clients send an action that has no matching route, so their messages are silently dropped and no one is aware. The team wants one function to receive and handle every message that **does not match any route**, and to log it for auditing. What should the team add?",
      "options": [
        "Add a `$connect` route that integrates with Lambda to inspect the action value of every incoming message.",
        "Add a `$disconnect` route that stores messages that do not match a route before the client's connection is closed.",
        "Change the route selection expression to `$request.body.message` and create routes based on the values in that field.",
        "Add a `$default` route that integrates with Lambda to receive messages that do not match any other route."
      ],
      "answerIndex": 3,
      "explanation": "`$default` is a special route that receives messages when the route selection expression matches no route, so it suits logging or replying to older clients · `$connect` runs once when the connection is established and is not invoked per message · `$disconnect` runs when the connection closes and does not receive messages that fail to match a route · Changing the expression to a different field does not solve the problem, because unsupported values would still have no route to handle them"
    },
    {
      "q": "A company uses an edge-optimized REST API in front of a Lambda function that generates large PDF reports, each taking about 2-3 minutes. Clients currently receive a `504 Gateway Timeout` every time they request a report, even though Lambda eventually completes successfully. The team wants users to receive the complete report **without changing the API's endpoint type**. How should the team design the solution?",
      "options": [
        "Return 202 immediately, queue the job for a worker to generate the report in the background, and let the client poll or be notified of the result later.",
        "Request an integration timeout increase for this API to 5 minutes through Service Quotas to match the time each report needs.",
        "Increase the Lambda timeout to 15 minutes so that the function runs to completion before responding to the user's client.",
        "Move to an HTTP API, which has a longer integration timeout that can be raised beyond the maximum as needed."
      ],
      "answerIndex": 0,
      "explanation": "An edge-optimized REST API has a maximum integration timeout of 29 seconds that cannot be increased, so the standard solution is an asynchronous pattern: return 202 immediately, let a worker process in the background, and then deliver the result · A quota increase is available only for Regional and Private REST APIs, not edge-optimized · Raising the Lambda timeout does not help because API Gateway stops waiting at 29 seconds anyway · An HTTP API is limited to 30 seconds and cannot be increased"
    },
    {
      "q": "A team has a Regional REST API in front of Lambda that calls an external generative AI model and must wait about 50 seconds for the result. Clients currently receive a `504` because API Gateway stops waiting. The team decides to **keep the synchronous request/response pattern** because existing clients wait for the result in a single call, and it is willing to accept a reduction in some account quotas. What should the team do?",
      "options": [
        "Move to an HTTP API and request an integration timeout increase to 60 seconds through Service Quotas.",
        "Request an integration timeout greater than 29 seconds through Service Quotas, accepting that the Region-level throttle quota may be reduced.",
        "Change the API's endpoint to edge-optimized and request an integration timeout greater than 29 seconds.",
        "Increase the Lambda timeout to 120 seconds so that API Gateway waits until the function returns an answer."
      ],
      "answerIndex": 1,
      "explanation": "Since June 2024, Regional and Private REST APIs can request an integration timeout greater than 29 seconds, possibly at the cost of a lower Region-level throttle quota, which matches the team's constraints · An HTTP API is limited to 30 seconds and cannot be increased · An edge-optimized REST API is still limited to 29 seconds and cannot be increased · Raising only the Lambda timeout does not help because API Gateway stops waiting first and returns a 504"
    },
    {
      "q": "After refactoring the Lambda code behind a REST API that uses a Lambda proxy integration, a team finds that clients receive a `502 Bad Gateway` on every request, even though the Lambda CloudWatch Logs show that the function finishes within 200 ms without errors and returns the correct product data directly as a JSON object, as it did with the old integration style. What is the MOST likely cause?",
      "options": [
        "The API's integration timeout exceeds 29 seconds, so API Gateway stops waiting for the backend and returns an error to the client.",
        "The Lambda resource-based policy no longer allows API Gateway to invoke this function after the refactor.",
        "Lambda returns a value that does not match the format the proxy integration requires, which must include a statusCode and a string body.",
        "The stage cache still holds an incorrect response from the version before the refactor and keeps returning it to clients."
      ],
      "answerIndex": 2,
      "explanation": "In a Lambda proxy integration, the function must return an object with `statusCode` and `body` (as a string), and optionally `headers`. If the format is wrong, API Gateway returns a 502 even when the function succeeds · A timeout beyond 29 seconds produces a 504, and the logs show the function finished in 200 ms · A missing resource-based policy would prevent invocation, and no Lambda logs would appear at all · A stale cache would return the response it previously stored, not a 502, and the scenario does not enable caching"
    },
    {
      "q": "A startup builds a new backend with Lambda that is invoked through several routes. Users sign in with an external OIDC identity provider and send a JWT. The team does not need API keys, usage plans, caching, or mapping templates, and has no edge-optimized requirement. The team wants an API with the **LOWEST cost and low latency** that can validate the JWT without writing its own code. Which option should the team choose?",
      "options": [
        "An HTTP API that uses a Lambda authorizer with code written to validate the OIDC provider's JWT inside the function.",
        "A Regional REST API that uses a Lambda authorizer with code written to validate the OIDC provider's JWT.",
        "An edge-optimized REST API that uses a Cognito User Pools authorizer configured to use an external IdP.",
        "An HTTP API that uses a JWT authorizer pointing to the OIDC issuer and a Lambda proxy integration."
      ],
      "answerIndex": 3,
      "explanation": "An HTTP API is cheaper than a REST API and has a built-in JWT authorizer that validates tokens against an OIDC issuer with no code (REST APIs now also have a JWT authorizer, but they cost more), which fits the low-cost and low-latency requirements · An HTTP API with a Lambda authorizer requires writing and maintaining JWT validation code, which adds overhead and invocation charges · A Regional REST API with a Lambda authorizer costs more and also requires custom code · Edge-optimized with a Cognito authorizer validates only tokens from a user pool and is a more expensive type that does not fit an external OIDC provider"
    }
  ]
};

export default topic;
