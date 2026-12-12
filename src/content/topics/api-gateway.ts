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
          "text": "**Amazon API Gateway** เป็น **fully managed service** ที่ให้เราสร้าง publish maintain monitor และ secure APIs ได้ในระดับ scale ใหญ่ ทำหน้าที่เป็น **front door** เข้าสู่ backend เช่น **Lambda**, **HTTP endpoints (EC2/ALB/ภายนอก)** หรือ **AWS service** อื่น ๆ จุดเด่นคือ **serverless** ไม่ต้องดูแล infrastructure, รองรับ **versioning/stages**, **authentication**, **throttling**, **caching**, **API keys** และ generate **SDK/API specs** ได้"
        },
        {
          "type": "paragraph",
          "text": "**ขนาด payload สูงสุด** ที่ API Gateway รับได้คือ **10 MB** และ **integration timeout** สูงสุดโดย default คือ **29 วินาที** (เป็นเลขที่ออกสอบบ่อยมาก) ตั้งแต่ **มิถุนายน 2024** Regional/Private REST API ขอ quota increase ให้เกิน 29 วินาทีได้ (ดูรายละเอียดใน section Key Numbers)"
        },
        {
          "type": "bulletList",
          "items": [
            "**Expose API** ให้ client เรียกผ่าน HTTPS โดยมี backend เป็น Lambda, HTTP endpoint หรือ AWS service",
            "รองรับ **API versioning**, หลาย **environment (stages)**, **authentication/authorization**, **API keys + throttling**, **import/export Swagger/OpenAPI**, **request/response transformation & validation**, **SDK/API spec generation**, และ **caching**",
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
          "desc": "request ถูก route ผ่าน **CloudFront Edge locations** ทั่วโลก ช่วยลด latency ให้ผู้ใช้ที่กระจายตามภูมิภาคต่าง ๆ ตัว API Gateway ยังอยู่ใน region เดียว (เช่น us-east-1) แต่ใช้ CloudFront เป็นตัวกระจาย"
        },
        {
          "type": "subCard",
          "title": "Regional",
          "desc": "เหมาะกับ client ที่อยู่ใน region เดียวกับ API ลด overhead ของ CloudFront สามารถ **จับคู่กับ CloudFront ที่เราจัดการเอง** ได้เพื่อควบคุม caching/distribution มากขึ้น"
        },
        {
          "type": "subCard",
          "title": "Private",
          "desc": "เข้าถึงได้เฉพาะภายใน **VPC** ผ่าน **Interface VPC Endpoint (ENI)** เท่านั้น ใช้ **resource policy** กำหนดสิทธิ์การเข้าถึง เหมาะกับ internal API ที่ไม่ต้องการ expose สู่ public internet"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "Edge-Optimized **ไม่ได้** deploy API ไปหลาย region — API ยังอยู่ region เดียว เพียงแต่ใช้ CloudFront Edge เป็นทางเข้าเพื่อลด latency. อย่าสับสนว่าเป็น multi-region. ส่วน **Private endpoint** เข้าถึงผ่าน VPC Interface Endpoint และต้องตั้ง **resource policy** ไม่งั้น request จะถูก deny",
          "title": "กับดักข้อสอบ"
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
          "text": "การเปลี่ยนแปลงใน API Gateway **จะไม่มีผลจนกว่าจะ deploy** ไปยัง **stage** หนึ่ง ๆ (เช่น dev, test, prod). แต่ละ stage มี **invoke URL** ของตัวเอง และเก็บ history ของ deployment ทำให้ **rollback** ได้ง่ายโดยเปลี่ยน deployment ที่ stage ชี้ไป"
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
          "text": "**Stage variables** เปรียบเหมือน environment variables ของ API Gateway ใช้เปลี่ยนค่าตาม stage โดยไม่ต้องแก้โค้ด เช่นชี้ไป Lambda alias หรือ HTTP endpoint คนละตัวตาม stage. Use case คลาสสิก: ใช้ stage variable ชี้ **Lambda alias** ที่ตรงกับ stage (เช่น `${stageVariables.lambdaAlias}`) เพื่อให้ prod เรียก prod alias, dev เรียก dev alias"
        },
        {
          "type": "code",
          "text": "// ใช้ stage variable ใน Lambda integration ARN\narn:aws:lambda:us-east-1:123456789012:function:myFunction:${stageVariables.lambdaAlias}\n\n// ใช้ใน HTTP integration URL\nhttp://${stageVariables.url}/resource",
          "lang": "text"
        },
        {
          "type": "bulletList",
          "items": [
            "**Stage variables** ส่งเข้า Lambda ผ่าน **`context`** ได้ (เช่น `stageVariables` ใช้เลือก alias ของ Lambda)",
            "Stage variables ใช้ได้ใน **Lambda function ARN/alias**, **HTTP endpoint URL** และ **mapping templates** (`$stageVariables.name`) — ห้ามเก็บ secret ไว้ที่นี่",
            "ตั้งค่าต่อ stage ได้เช่น **caching, logging, throttling, X-Ray tracing, WAF, client certificate**"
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
          "text": "**Canary deployment** ทำได้ที่ระดับ **stage** โดยกำหนด % ของ traffic ให้ไปยัง **canary** (version ใหม่) ที่เหลือไปยัง production version เดิม เหมาะกับการทดสอบ release ใหม่กับ traffic ส่วนน้อยก่อน promote เต็ม. metrics และ logs ของ canary แยกได้ และมี stage variables เฉพาะของ canary ได้"
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "Canary deployment เป็น feature ของ **REST API** โดยทั่วไป กำหนด traffic split (เช่น 10% ไป canary) แล้วค่อย **promote** canary ขึ้นเป็น production เมื่อมั่นใจ"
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
          "desc": "ส่ง **request ทั้งหมด** (headers, query string, path, body) เข้า Lambda เป็น input event ตามฟอร์แมตที่กำหนด และ Lambda ต้องคืน response ในฟอร์แมตเฉพาะ (statusCode, headers, body). **ไม่ใช้ mapping template** — เหมาะกับงานง่าย flexible สุด"
        },
        {
          "type": "subCard",
          "title": "Lambda Non-Proxy (Custom) Integration",
          "desc": "ต้องตั้งค่า **integration request/response mapping templates (VTL)** เพื่อแปลง request ก่อนส่งเข้า Lambda และแปลง response ก่อนส่งกลับ client — ควบคุมรูปแบบข้อมูลได้ละเอียด"
        },
        {
          "type": "subCard",
          "title": "HTTP Integration",
          "desc": "ส่งต่อไปยัง **HTTP backend** เช่น internal HTTP API, on-premises, ALB ใช้ได้ทั้งแบบ proxy และ custom (mapping template)"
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
          "type": "bulletList",
          "items": [
            "ค่า **`type`** ของ integration ที่ต้องจำ: **`AWS_PROXY`** = Lambda proxy  |  **`AWS`** = Lambda custom (non-proxy) และ AWS service integration อื่น  |  **`HTTP_PROXY`** = HTTP proxy  |  **`HTTP`** = HTTP custom (ต้องตั้ง mapping เอง)  |  **`MOCK`** = ตอบกลับเองโดยไม่ไป backend"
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
          "text": "**Mapping templates** เขียนด้วยภาษา **VTL (Velocity Template Language)** ใช้แปลง/reshape ข้อมูลระหว่าง client และ backend ใช้ได้กับ **non-proxy integration** เท่านั้น (proxy ส่งทุกอย่างตามเดิม). ใช้ได้ทั้ง **request** (แปลงก่อนเข้า backend) และ **response** (แปลงก่อนคืน client)"
        },
        {
          "type": "bulletList",
          "items": [
            "เปลี่ยน **JSON เป็น XML (SOAP)** หรือกลับกัน",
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
          "text": "API Gateway รองรับ **import/export OpenAPI (Swagger) spec** ได้ ทำให้ define API จากไฟล์ spec เดียว และ generate **SDK** ให้ client ภาษาต่าง ๆ ได้ (JavaScript, iOS, Android เป็นต้น). ยัง export เป็น OpenAPI 3 ได้เพื่อ documentation"
        },
        {
          "type": "bulletList",
          "items": [
            "**Import** OpenAPI 2.0/3.0 เพื่อสร้าง/อัปเดต REST API (`aws apigateway import-rest-api`) — ใช้กับ **SAM/CloudFormation** ผ่าน `DefinitionBody`/`DefinitionUri` ได้",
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
          "type": "bulletList",
          "items": [
            "Cache ตั้งค่าที่ระดับ **stage** (และ override per-method ได้)",
            "**Default TTL = 300 วินาที**, ตั้งได้ตั้งแต่ **0 ถึง 3600 วินาที** (0 = ปิด cache)",
            "ขนาด cache ตั้งแต่ **0.5 GB ถึง 237 GB**",
            "Cache มี **ค่าใช้จ่าย** จึงแนะนำให้เปิดเฉพาะ production",
            "Cache key default มาจาก request parameters; กำหนด **cache key parameters** ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Cache Invalidation"
        },
        {
          "type": "paragraph",
          "text": "client สามารถ **invalidate (flush)** cache ได้โดยส่ง header **`Cache-Control: max-age=0`** แต่ต้องมี **IAM authorization** ที่อนุญาต action `InvalidateCache` มิฉะนั้นใคร ๆ ก็ flush cache ได้. สามารถ flush cache ทั้ง stage ได้จาก console เช่นกัน"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าไม่ตั้ง IAM policy ที่ require authorization สำหรับ cache invalidation ทุก client จะ flush cache ได้อิสระ ทำให้ backend โดน load หนัก. ต้องเพิ่ม policy ที่อนุญาต `execute-api:InvalidateCache` ให้เฉพาะ caller ที่ควรทำได้",
          "title": "กับดักข้อสอบ"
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
          "type": "bulletList",
          "items": [
            "**Account-level limit (soft, default ~10,000 RPS)** ต่อ region — ขอเพิ่มได้",
            "**Burst limit default ~5,000 requests** (ใช้ token bucket)",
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
          "text": "**Usage plan** กำหนด **throttle (rate/burst)** และ **quota (จำนวน request ต่อ วัน/สัปดาห์/เดือน)** ให้กับ **API keys**. **API key** เป็น string ที่ client ส่งผ่าน header **`x-api-key`** เพื่อระบุตัวตน customer แล้วผูกกับ usage plan. เหมาะกับการขาย API ให้ลูกค้าหลายราย โดยจำกัดโควต้าต่างกัน"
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
          "type": "bulletList",
          "items": [
            "**Execution logging**: log การทำงานภายใน (request/response ไป backend, error) เปิดต่อ stage ได้ระดับ **ERROR / INFO** (เก็บใน log group `API-Gateway-Execution-Logs_{api-id}/{stage}`)",
            "**Access logging**: log ว่าใครเรียก API อย่างไร กำหนด **format** เอง (เช่น `$context.requestId`, `$context.identity.sourceIp`) และREST API ส่งไป **CloudWatch Logs หรือ Amazon Data Firehose** ได้ (HTTP API ส่งได้เฉพาะ CloudWatch Logs)",
            "ต้องตั้ง **CloudWatch Logs role ARN** ใน API Gateway account settings ก่อน (ให้ API Gateway เขียน log ได้)"
          ]
        },
        {
          "type": "heading",
          "text": "CloudWatch Metrics (namespace AWS/ApiGateway)"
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
          "type": "bulletList",
          "items": [
            "เปิด **X-Ray tracing** ต่อ stage ของ **REST API** เพื่อ trace request ตั้งแต่ API Gateway ผ่าน Lambda/backend และดู service map",
            "**HTTP API ไม่รองรับ X-Ray tracing และไม่มี execution logs** (มีแค่ access logs ไป CloudWatch Logs + metrics)",
            "ใช้ร่วมกับ **X-Ray sampling rules** เพื่อควบคุมปริมาณ trace"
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
          "text": "**CORS** ต้องเปิดเมื่อ browser เรียก API จาก **domain ต่างจาก API**. browser จะส่ง **preflight request (OPTIONS)** ก่อน แล้วคาดหวัง header **`Access-Control-Allow-Origin`**, **`Access-Control-Allow-Methods`**, **`Access-Control-Allow-Headers`** กลับมา. ใน API Gateway สามารถ enable CORS ได้จาก console (สร้าง OPTIONS method ให้อัตโนมัติ)"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "เมื่อใช้ **Lambda Proxy integration** API Gateway จะ **ไม่ inject CORS headers ให้อัตโนมัติ** สำหรับ actual response — Lambda function ต้องคืน header **`Access-Control-Allow-Origin`** เอง (แม้ preflight OPTIONS จะถูกจัดการให้ก็ตาม). นี่คือสาเหตุยอดฮิตของ CORS error ในข้อสอบ scenario",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "heading",
          "text": "Request Validation"
        },
        {
          "type": "paragraph",
          "text": "**REST API** ทำ **request validation** ได้ที่ระดับ API Gateway ก่อนส่งไป backend ตรวจได้ว่า required **query string params / headers** มีครบ และ **request body** ตรงตาม **JSON Schema (request model)** ที่กำหนด ช่วยลดการ invoke Lambda ที่ไม่จำเป็น (ลด cost) และคืน error เร็วขึ้น"
        },
        {
          "type": "heading",
          "text": "Gateway Responses"
        },
        {
          "type": "paragraph",
          "text": "**Gateway Responses** ใช้ปรับแต่ง response ที่ API Gateway สร้างเองเมื่อเกิด error **ก่อนถึง backend** (เช่น 4XX/5XX, ACCESS_DENIED, UNAUTHORIZED, THROTTLED, missing authentication, DEFAULT_4XX). สามารถ override status code, body, และเพิ่ม header (เช่น CORS headers ในกรณี error) ได้ เพื่อให้ client ได้ response ที่สม่ำเสมอ"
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
          "desc": "เหมาะกับ user/role ภายใน AWS หรือ application ที่มี AWS credentials. client เซ็น request ด้วย **Signature v4** API Gateway ตรวจ IAM policy. ใช้ทำ **resource policy** ร่วมได้ (cross-account, IP filtering, VPC restriction). leverage IAM ได้เต็มที่"
        },
        {
          "type": "subCard",
          "title": "Cognito User Pools Authorizer",
          "desc": "API Gateway ตรวจ **token (JWT) จาก Cognito User Pool** ให้อัตโนมัติ ไม่ต้องเขียนโค้ด custom. เหมาะกับ user ภายนอก (web/mobile app users). client ส่ง token ใน Authorization header. API Gateway จัดการ verify/lifecycle ของ token เอง"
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
          "body": "จำ mapping: ผู้ใช้ภายนอก managed → **Cognito User Pools authorizer**; AWS internal/service-to-service → **IAM + Sig v4**; ต้องการ OAuth/3rd-party/token แปลก ๆ → **Lambda authorizer**. ถ้าต้องการ cross-account หรือ IP/VPC restriction ใช้ **resource policy + IAM**",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "heading",
          "text": "Resource Policy & Lambda Authorizer"
        },
        {
          "type": "bulletList",
          "items": [
            "**Resource policy**: JSON ผูกกับ API ใช้ **อนุญาต cross-account**, **จำกัด source IP/CIDR** และ **จำกัดผ่าน VPC endpoint** (ใช้ได้กับ API ทุก endpoint type)",
            "**Lambda authorizer** มี 2 แบบ: **TOKEN** (รับ bearer token/JWT เดียว) และ **REQUEST** (รับ header/query/stage variable/context หลายค่า — แนะนำ) ผลลัพธ์เป็น **IAM policy** ที่ **cache ตาม TTL** ได้ (ค่า default 300 วินาที, สูงสุด 3600)",
            "**Cognito User Pools authorizer**: Cognito ทำ authentication และ API Gateway ทำ authorization ตาม method  |  Cognito **Identity Pool** ใช้เป็น authorizer ตรง ๆ ไม่ได้",
            "**Custom domain + HTTPS**: ใช้ certificate จาก **ACM** (edge-optimized ต้องอยู่ที่ **us-east-1**) และสร้าง **Route 53 alias/CNAME** ชี้มาที่ API"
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
          "desc": "ฟีเจอร์ครบที่สุด รองรับ API keys, usage plans, request/response transformation (mapping templates), caching, edge-optimized endpoints, WAF, request validation เหมาะกับ API ที่ต้องการ fine-grained control. ราคาแพงกว่า HTTP API"
        },
        {
          "type": "subCard",
          "title": "HTTP API",
          "desc": "ใหม่กว่า ราคาถูกกว่า (ลดได้ถึง ~70%) latency ต่ำกว่า รองรับ proxy integration และ OIDC/OAuth2 authorization ได้ดี แต่ตัดฟีเจอร์บางอย่างออก เช่น ไม่มี mapping templates, ไม่มี API keys/usage plans, ไม่มี caching เหมาะกับ Lambda/HTTP backend ง่าย ๆ"
        },
        {
          "type": "subCard",
          "title": "WebSocket API",
          "desc": "รองรับการสื่อสารแบบ two-way real-time (server push ได้) เหมาะกับ chat apps, real-time dashboards, multiplayer games ใช้ routes ที่ map ด้วย route selection expression"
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
          "body": "ถ้าโจทย์เน้น **cost-effective / low latency / proxy ง่าย ๆ** เลือก **HTTP API**. ถ้าต้องการ **API keys, usage plans, request validation, caching หรือ mapping templates** ต้องใช้ **REST API**. ถ้าต้องการ **two-way / real-time push** เลือก **WebSocket API**",
          "title": "Tips สำหรับการสอบ"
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
          "type": "bulletList",
          "items": [
            "**Route selection expression** เช่น `$request.body.action` ใช้เลือก route จากข้อความที่ client ส่งมา",
            "**Route keys พิเศษ**: `$connect` (ตอนเริ่มเชื่อมต่อ), `$disconnect` (ตอนตัด), `$default` (ไม่ตรง route ใด)",
            "API Gateway เก็บ **connection ID** ของแต่ละ client ฝั่ง backend ใช้ **callback URL** `https://{api-id}.execute-api.{region}.amazonaws.com/{stage}/@connections/{connectionId}` ส่งข้อมูลกลับ: **POST** = ส่งข้อความ, **GET** = ดูสถานะ connection, **DELETE** = ตัด connection"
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
          "text": "รูปแบบสถาปัตยกรรมที่ใช้ API Gateway บ่อยในข้อสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Serverless web/mobile backend**: Client -> **API Gateway** -> **Lambda** -> **DynamoDB** (+ **Cognito** authorizer สำหรับ user login)",
            "**Static site + API**: **S3 + CloudFront** เสิร์ฟหน้าเว็บ, เรียก API ผ่าน API Gateway (ต้องจัดการ **CORS**)",
            "**Decouple ด้วย queue**: API Gateway -> **AWS service integration** ส่งตรงเข้า **SQS / Kinesis Data Streams / SNS / Step Functions** โดยไม่ต้องมี Lambda (ใช้ mapping template แปลง request) หรือ Lambda -> SQS เพื่อรองรับงานยาว (async pattern)",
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
          "body": "**Integration timeout default สูงสุด 29 วินาที** ของ REST API. ถ้า Lambda/backend ใช้เวลานานกว่านั้น client จะได้ **504 (Gateway Timeout)**. งานที่ยาวกว่านี้ทางแก้มาตรฐานคือเปลี่ยนเป็น **asynchronous pattern** (เช่น คืน 202 ทันทีแล้วประมวลผลเบื้องหลังด้วย SQS/Step Functions แล้ว poll/notify ผล)",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "อัปเดต มิ.ย. 2024: 29 วินาทีไม่ใช่ hard limit อีกต่อไป (บางประเภท)",
          "body": "ตั้งแต่ **มิถุนายน 2024** **Regional REST API** และ **Private REST API** สามารถขอ **quota increase** ผ่าน Service Quotas ให้ integration timeout **เกิน 29 วินาที** ได้ (เหมาะกับงานอย่าง generative AI/LLM) แต่ **อาจต้องแลกกับการลด account-level (Region-level) throttle quota** ส่วน **Edge-optimized REST API** ยังจำกัดที่ 29 วินาที และ **HTTP API** จำกัดที่ **30 วินาที** ขอเพิ่มไม่ได้. ในข้อสอบ: ถ้าโจทย์เห็นงานนานกว่า 29s แล้วได้ **504** คำตอบหลักยังคือ **async pattern** — การขอเพิ่ม timeout เป็นทางเลือกเฉพาะ Regional/Private REST API เท่านั้น"
        }
      ]
    },
    {
      "id": "error-codes",
      "title": "HTTP Error Codes ที่ต้องแยกให้ออก",
      "blocks": [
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
  "examQuestions": [
    {
      "q": "บริษัทเกมมี REST API บน API Gateway ใน us-east-1 ที่มีผู้เล่นทั่วโลก ผู้ใช้ในเอเชียและยุโรปบ่นเรื่อง latency ทีมต้องการลด latency ให้ผู้ใช้ที่กระจายทั่วโลกโดย **operational overhead น้อยที่สุด** และยังคง API ไว้ใน Region เดียว ควรทำอย่างไร?",
      "options": [
        "เปลี่ยน endpoint type ของ REST API เป็น Edge-optimized",
        "deploy Regional API ซ้ำในหลาย Region แล้วใช้ Route 53 latency routing",
        "ใช้ Regional endpoint แล้วสร้าง CloudFront distribution ของตัวเองครอบไว้",
        "ย้ายไปเป็น HTTP API แบบ Regional เพราะ latency ต่ำกว่า REST API"
      ],
      "answerIndex": 0,
      "explanation": "**Edge-optimized** route request ผ่าน **CloudFront Edge locations** ให้อัตโนมัติ ตัว API ยังอยู่ Region เดียวและไม่ต้องจัดการอะไรเพิ่ม · deploy หลาย Region ทำงานได้แต่เพิ่ม overhead มากและไม่ใช่ Region เดียว · Regional + CloudFront ของตัวเองได้ผลคล้ายกันแต่ต้องดูแล distribution เอง · HTTP API มีแค่ Regional ไม่มี edge จึงไม่ช่วยผู้ใช้ข้ามทวีป"
    },
    {
      "q": "ทีมสร้าง Private REST API สำหรับระบบภายใน และสร้าง Interface VPC Endpoint ของ `execute-api` ใน VPC แล้ว แต่เมื่อ EC2 ใน VPC เรียก API กลับได้ 403 ทุกครั้ง โดยยังต้องการให้ API **ไม่ถูก expose สู่ public internet** ควรแก้อย่างไร?",
      "options": [
        "เปลี่ยน endpoint type เป็น Regional แล้วจำกัดด้วย security group ของ EC2",
        "แนบ resource policy ที่ allow การเรียกผ่าน VPC endpoint นั้นให้กับ API",
        "เพิ่ม Cognito User Pools authorizer ให้ทุก method แล้วส่ง JWT จาก EC2",
        "เปิด CORS ที่ทุก resource เพราะ request มาจากต่าง origin กับ API"
      ],
      "answerIndex": 1,
      "explanation": "**Private API** ต้องมี **resource policy** ที่อนุญาต VPC endpoint/VPC ไม่เช่นนั้น request จะถูก deny (403) · เปลี่ยนเป็น Regional ทำให้ API เป็น public ผิดเงื่อนไข และ security group ไม่ได้คุม API Gateway · Cognito authorizer เป็นเรื่อง authentication ไม่ได้แก้ policy ที่ขาด · CORS มีผลกับ browser เท่านั้น ไม่เกี่ยวกับ 403 จาก EC2"
    },
    {
      "q": "Developer แก้ integration ของ method `GET /orders` ใน REST API ผ่าน console ให้ชี้ไป Lambda ตัวใหม่ แล้วทดสอบด้วย invoke URL ของ stage `prod` แต่ยังได้ผลลัพธ์จาก Lambda ตัวเดิม stage นี้ไม่ได้เปิด caching ไว้ สาเหตุและวิธีแก้ที่ถูกต้องคืออะไร?",
      "options": [
        "CloudFront edge ยังเก็บ config เดิม ต้องรอ propagation ประมาณ 15–20 นาที",
        "ต้อง flush stage cache ด้วยการส่ง header Cache-Control: max-age=0 ก่อน",
        "ยังไม่ได้ deploy API การแก้จะมีผลเมื่อสร้าง deployment ไปที่ stage prod",
        "ต้องเพิ่ม stage variable ใหม่ชี้ไปที่ Lambda ตัวใหม่ก่อนจึงจะเปลี่ยนได้"
      ],
      "answerIndex": 2,
      "explanation": "การเปลี่ยนแปลงใน API Gateway **ไม่มีผลจนกว่าจะ Deploy** ไปยัง stage · ไม่มีขั้น propagation ของ CloudFront ที่ต้องรอ การเปลี่ยนจะเห็นทันทีหลัง deploy · stage ไม่ได้เปิด cache จึงไม่มีอะไรให้ flush · stage variable เป็นทางเลือกในการชี้ backend ไม่ใช่สิ่งบังคับก่อนแก้ integration"
    },
    {
      "q": "หลัง deploy REST API เวอร์ชันใหม่ไปยัง stage `prod` พบว่า mapping template ใหม่ทำให้ลูกค้าได้ response ผิดรูปแบบ ทีมต้องการกลับไปใช้ API configuration ก่อนหน้า **เร็วที่สุด** โดยไม่ต้องแก้ resource ใด ๆ กลับเอง ควรทำอย่างไร?",
      "options": [
        "แก้ mapping template กลับเป็นแบบเดิมใน console แล้ว deploy ใหม่",
        "import ไฟล์ OpenAPI เวอร์ชันเก่าเข้าไปทับ API แล้วสร้าง deployment ใหม่",
        "เปิด canary บน prod ที่ส่ง traffic 100% ไปยัง Lambda alias เวอร์ชันเดิม",
        "ชี้ stage prod กลับไปที่ deployment ก่อนหน้าจาก deployment history"
      ],
      "answerIndex": 3,
      "explanation": "แต่ละ stage เก็บ **deployment history** และ **rollback** ได้โดยเปลี่ยน deployment ที่ stage ชี้ไป ทำได้ทันที · แก้ template กลับเองต้องแก้ resource และเสี่ยงผิดพลาด · import OpenAPI เก่าได้ผลแต่ช้ากว่าและทับ config อื่น · canary ทดสอบ deployment ใหม่ และ Lambda alias ไม่ได้ย้อน mapping template ของ API"
    },
    {
      "q": "ทีมมี REST API ตัวเดียวที่มี stage `dev` และ `prod` และ Lambda function ที่มี alias `dev` และ `prod` ต้องการให้แต่ละ stage เรียก alias ที่ตรงกันโดย **ไม่ต้องสร้าง API แยกต่อ environment** และไม่ต้องแก้ integration ทุกครั้งที่ deploy ควรทำอย่างไร?",
      "options": [
        "ใช้ ${stageVariables.lambdaAlias} ใน integration ARN และตั้งค่าตัวแปรนี้ต่อ stage",
        "สร้าง REST API แยกสองตัวสำหรับ dev และ prod แล้วชี้แต่ละตัวไปที่ alias ของตัวเอง",
        "ตั้ง canary บน stage prod ให้ส่ง traffic 0% ไป alias dev และ 100% ไป alias prod",
        "ใช้ mapping template ใส่ชื่อ alias ลงใน body แล้วให้ Lambda $LATEST เลือกเอง"
      ],
      "answerIndex": 0,
      "explanation": "**Stage variables** ใช้ใน Lambda integration ARN ได้ เช่น `function:myFunction:${stageVariables.lambdaAlias}` ให้แต่ละ stage ชี้ alias คนละตัว · API แยกสองตัวทำงานได้แต่ผิดเงื่อนไข · canary ใช้แบ่ง traffic release ใหม่ ไม่ใช่แยก environment · mapping template ส่งค่าเข้า body แต่ยังเรียก function version เดียวกัน ไม่ได้แยก alias"
    },
    {
      "q": "ทีมแก้ทั้ง mapping template และ integration ของ REST API ใน release ใหม่ ต้องการปล่อยให้ traffic จริง 10% ไปที่ API deployment ใหม่ก่อน ดู **log และ metric ของ release ใหม่แยกจากของเดิม** แล้วค่อย promote โดยไม่ต้องให้ client เปลี่ยน URL ควรใช้อะไร?",
      "options": [
        "สร้าง stage ใหม่ชื่อ prod-v2 แล้วแจ้งลูกค้า 10% ให้เปลี่ยนไปใช้ invoke URL ใหม่",
        "ตั้ง canary บน stage prod ด้วย 10% traffic แล้ว promote เมื่อผ่าน",
        "ใช้ weighted routing ของ Lambda alias ส่ง 10% ไปยัง function version ใหม่",
        "สร้าง API ใหม่อีกตัวแล้วใช้ Route 53 weighted record แบ่ง traffic 90/10"
      ],
      "answerIndex": 1,
      "explanation": "**Canary deployment** ที่ระดับ stage แบ่ง % traffic ไป deployment ใหม่ แยก **log/metric** ของ canary ได้ และ **promote** หรือลบ canary เพื่อ rollback · stage ใหม่ต้องให้ client เปลี่ยน URL ผิดเงื่อนไข · Lambda alias weighting แบ่งแค่โค้ด Lambda ไม่ครอบคลุม mapping template/integration ที่เปลี่ยน · Route 53 + API ใหม่ทำได้แต่ต้องจัดการ API สองชุดและบริการเพิ่ม"
    },
    {
      "q": "บริษัทรับ event จาก IoT device หลายพันตัวผ่าน REST API แล้วต้องเก็บลง Amazon SQS เพื่อประมวลผลภายหลัง ตอนนี้ใช้ Lambda รับ request แล้วเรียก SendMessage ทีมต้องการ **ลดค่าใช้จ่ายและจุด failure ให้มากที่สุด** ควรเปลี่ยนเป็นอะไร?",
      "options": [
        "เปลี่ยนเป็น HTTP API ที่ใช้ Lambda proxy integration เดิมเพื่อลดราคา API ซึ่งยังคงมี Lambda อยู่",
        "ใช้ HTTP_PROXY integration ส่ง request ไปที่ queue URL ของ SQS โดยตรง",
        "AWS service integration กับ SQS พร้อม mapping template แปลง request เป็น SendMessage",
        "เปิด Provisioned Concurrency ให้ Lambda เพื่อลด cold start และ error"
      ],
      "answerIndex": 2,
      "explanation": "**AWS service integration** ให้ API Gateway เรียก SQS action ได้เองโดยไม่ผ่าน Lambda ใช้ **mapping template** แปลง request เป็น SendMessage จึงตัดค่า Lambda และจุด failure ออก · HTTP API ถูกลงแต่ยังมี Lambda อยู่ · HTTP_PROXY ไม่ได้แปลง request เป็น SQS action และไม่ใช่วิธีที่ใช้กับ AWS service · Provisioned Concurrency เพิ่มค่าใช้จ่ายและยังมี Lambda"
    },
    {
      "q": "ระบบ legacy ของธนาคารเป็น SOAP service ที่รับเฉพาะ XML แต่ mobile app ใหม่ส่ง JSON ทีมต้องการ expose REST endpoint ที่รับ JSON แปลงเป็น XML ก่อนส่งไป backend และแปลงผลกลับเป็น JSON **โดยไม่เขียนโค้ดหรือเพิ่ม Lambda** ควรตั้งค่าอย่างไร?",
      "options": [
        "HTTP API + HTTP proxy integration แล้วใช้ parameter mapping แปลง body เป็น XML",
        "REST API + HTTP_PROXY integration ที่ตั้ง header Content-Type เป็น application/xml",
        "REST API + Lambda proxy integration ที่ให้ function แปลง JSON และ XML เอง",
        "REST API + HTTP integration แบบ non-proxy พร้อม request/response mapping template"
      ],
      "answerIndex": 3,
      "explanation": "การ reshape payload (JSON↔XML) ต้องใช้ **mapping template (VTL)** ซึ่งมีเฉพาะ **REST API + non-proxy integration** · HTTP API **ไม่มี mapping template** · HTTP_PROXY ส่ง payload ผ่านตามเดิม การเปลี่ยน header ไม่ได้แปลงเนื้อหา · Lambda proxy ใช้ได้แต่ต้องเขียนโค้ดและเพิ่ม Lambda ผิดเงื่อนไข"
    },
    {
      "q": "Developer เขียน mapping template ใน Integration Request ของ REST API (non-proxy) เพื่อเปลี่ยนชื่อ field ก่อนส่งเข้า Lambda client ส่ง body JSON พร้อม header `Content-Type: application/json` แต่ Lambda ได้รับ body เดิมที่ไม่ถูกแปลง ทั้งที่ template ถูกบันทึกไว้แล้ว สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?",
      "options": [
        "template ไม่ได้ผูกกับ Content-Type application/json ที่ตรงกับ request",
        "method ใช้ Lambda proxy integration อยู่ ทำให้ template ถูกส่งต่อไปแบบไม่แปลง",
        "ยังไม่ได้เปิด request validation ด้วย JSON Schema model ที่ method นี้",
        "ต้องใช้ stage variable อ้างชื่อ template ใน integration ARN ก่อนจึงจะทำงาน"
      ],
      "answerIndex": 0,
      "explanation": "mapping template ทำงานตาม **Content-Type** ที่ตั้งไว้ใน Integration Request/Response ต้องตรงกับ request (เช่น `application/json`) · โจทย์ระบุว่าเป็น non-proxy อยู่แล้ว (ถ้าเป็น proxy จะตั้ง template ไม่ได้เลย) · request validation ใช้ตรวจความถูกต้อง ไม่เกี่ยวกับการแปลง · stage variable ไม่ได้ใช้เลือก template"
    },
    {
      "q": "ทีม frontend ต้องเริ่มพัฒนาหน้าจอที่เรียก `GET /profile` ทันที แต่ทีม backend ยังไม่ได้สร้าง service จริง ทีมต้องการให้ API Gateway คืน JSON ตัวอย่างแบบคงที่ **โดยไม่สร้าง backend หรือ compute ใด ๆ** และค่าใช้จ่ายน้อยที่สุด ควรใช้ integration แบบใด?",
      "options": [
        "Lambda proxy integration กับ function สั้น ๆ ที่ return JSON ตัวอย่าง",
        "Mock integration ที่ตั้ง integration response คืน JSON ตัวอย่าง",
        "HTTP integration ที่ชี้ไปยังไฟล์ JSON บน S3 static website endpoint",
        "AWS service integration ที่อ่าน item ตัวอย่างจาก DynamoDB table โดยตรง"
      ],
      "answerIndex": 1,
      "explanation": "**Mock integration** ให้ API Gateway ตอบเองโดย **ไม่ส่งไป backend** เหมาะกับทดสอบหรือ static response · Lambda ทำได้แต่สร้าง compute และมีค่า invoke · S3 website ต้องสร้าง bucket/ไฟล์เป็น backend เพิ่ม · DynamoDB integration ต้องมี table และ mapping เป็น backend จริง"
    },
    {
      "q": "ทีมเก็บนิยาม REST API ทั้งหมดไว้ในไฟล์ OpenAPI 3.0 ที่ deploy ผ่าน SAM `DefinitionBody` ต้องการให้ API Gateway ปฏิเสธ request ที่ขาด required header หรือ body ไม่ตรง schema ก่อนถึง backend โดยกำหนด **ไว้ในไฟล์ spec เดียวกัน** ควรใช้อะไร?",
      "options": [
        "ส่วนขยาย x-amazon-apigateway-integration ที่ตั้ง type เป็น AWS_PROXY ทุก path",
        "mapping template ใน integration request ที่ตรวจ field แล้วคืน 400 เอง",
        "ส่วนขยาย x-amazon-apigateway-request-validator คู่กับ request model ใน spec",
        "Lambda authorizer แบบ REQUEST ที่ตรวจ header และ body ก่อนเรียก backend"
      ],
      "answerIndex": 2,
      "explanation": "**`x-amazon-apigateway-request-validator`** กำหนด request validation ใน OpenAPI spec ได้ โดยตรวจ required params/headers และ body กับ **JSON Schema model** · `x-amazon-apigateway-integration` ใช้กำหนด integration ไม่ใช่ validation · mapping template ใช้ transform ข้อมูล ไม่ใช่ validator · Lambda authorizer ทำ authorization และต้องเขียนโค้ดเอง"
    },
    {
      "q": "API `GET /catalog` ของร้านค้าออนไลน์ถูกเรียกหลายพันครั้งต่อนาทีและ query DynamoDB ทุกครั้ง ข้อมูล catalog อัปเดตทุก 1 ชั่วโมง และธุรกิจยอมรับข้อมูลเก่าได้ **ไม่เกิน 1 ชั่วโมง** ทีมต้องการลดจำนวน Lambda invocation ให้มากที่สุดบน REST API ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด API cache ที่ stage prod และตั้ง TTL 7200 วินาทีเพื่อลด invocation ให้มากขึ้น",
        "ย้ายเป็น HTTP API แล้วเปิด response caching ที่ route GET /catalog",
        "เปิด Provisioned Concurrency ให้ Lambda เพื่อให้ตอบเร็วขึ้นเมื่อมี request",
        "เปิด API cache ที่ stage prod และตั้ง TTL เป็น 3600 วินาที"
      ],
      "answerIndex": 3,
      "explanation": "API Gateway cache ตั้งที่ระดับ **stage** TTL ได้ **0–3600 วินาที** (default 300) การตั้ง 3600 ตรงกับข้อมูลที่เก่าได้ 1 ชั่วโมงและลด invocation มากที่สุด · TTL 7200 เกินค่าสูงสุดที่ตั้งได้ · **HTTP API ไม่มี caching** · Provisioned Concurrency ลด cold start แต่ไม่ได้ลดจำนวน invocation"
    },
    {
      "q": "หลังเปิด caching บน REST API ทีมพบว่า `GET /products?category=shoes` และ `GET /products?category=bags` ได้ผลลัพธ์เดียวกันจาก cache ทีมต้องการให้แต่ละ category ได้ผลที่ถูกต้อง **โดยยังได้ประโยชน์จาก cache** ควรแก้อย่างไร?",
      "options": [
        "เพิ่ม query string category เป็น cache key parameter ของ method",
        "ตั้ง cache TTL ของ method GET /products เป็น 0 วินาที",
        "ให้ client ส่ง header Cache-Control: max-age=0 มากับทุก request",
        "ลดขนาด cache cluster ของ stage ลงเหลือ 0.5 GB เพื่อ refresh บ่อยขึ้น"
      ],
      "answerIndex": 0,
      "explanation": "cache key กำหนดได้ด้วย **cache key parameters** การเพิ่ม `category` ทำให้แต่ละค่าถูกเก็บแยกกันและยังใช้ cache ได้ · TTL 0 คือ **ปิด cache** เสียประโยชน์ · `Cache-Control: max-age=0` เป็นการ invalidate ทุกครั้ง เท่ากับไม่ใช้ cache · ขนาด cache ไม่เกี่ยวกับการแยก key"
    },
    {
      "q": "REST API ที่เปิด cache อยู่ถูก client ภายนอกบางรายส่ง header `Cache-Control: max-age=0` มาทุก request ทำให้ cache ถูก flush และ backend รับ load หนัก ทีมต้องการให้ **เฉพาะ admin role ภายใน** ยัง invalidate cache ได้ ควรทำอย่างไร?",
      "options": [
        "ใช้ AWS WAF rule บล็อกทุก request ที่มี header Cache-Control ก่อนเข้าถึง API",
        "บังคับ authorization ของ cache invalidation และให้ execute-api:InvalidateCache เฉพาะ admin role",
        "ลด cache TTL เหลือ 60 วินาทีเพื่อให้การ flush มีผลกระทบน้อยลง ให้ cache ทำงานต่อไปได้",
        "ปิด caching ที่ stage แล้วใช้ Lambda เก็บผลลัพธ์ไว้ใน memory แทน"
      ],
      "answerIndex": 1,
      "explanation": "การ invalidate ผ่าน `Cache-Control: max-age=0` ควบคุมได้ด้วย **IAM authorization** โดยอนุญาต `execute-api:InvalidateCache` เฉพาะ caller ที่ควรทำ · WAF บล็อก header จะทำให้ admin flush ไม่ได้ด้วย · ลด TTL ไม่ได้หยุดการ flush และทำให้ cache miss มากขึ้น · ปิด cache ทำให้ backend load หนักกว่าเดิม"
    },
    {
      "q": "บริษัท SaaS ขาย API ให้ลูกค้าสองแพ็กเกจ: Basic ได้ 1,000 request/วัน และ Premium ได้ 50,000 request/วัน พร้อม rate limit ต่างกัน ทีมต้องการบังคับโควต้าและ throttle ต่อลูกค้า **โดยไม่เขียนโค้ดนับจำนวน request เอง** ควรใช้อะไร?",
      "options": [
        "ตั้ง stage-level throttling ให้ stage prod ตามโควต้าของแพ็กเกจ Premium",
        "Lambda authorizer ที่นับ request ต่อลูกค้าลง DynamoDB แล้ว deny เมื่อเกิน",
        "REST API กับ Usage Plan สองแผน และออก API key ให้ลูกค้าแต่ละราย",
        "HTTP API กับ JWT authorizer และแยก route ตามแพ็กเกจของลูกค้า"
      ],
      "answerIndex": 2,
      "explanation": "**Usage Plan** กำหนด throttle (rate/burst) และ **quota ต่อวัน/สัปดาห์/เดือน** ผูกกับ **API key** (`x-api-key`) ของลูกค้าแต่ละราย · stage throttling ใช้กับทุกคนรวมกัน ไม่แยกลูกค้าและไม่มี quota รายวัน · authorizer + DynamoDB ทำได้แต่ต้องเขียนโค้ดนับเอง · HTTP API **ไม่มี API keys/usage plans**"
    },
    {
      "q": "บริษัทเปิด API ให้พาร์ตเนอร์ภายนอกที่ใช้ OAuth 2.0 identity provider ของตัวเอง (ไม่มี AWS account และไม่ใช้ Cognito) ทีมต้องการทั้ง **ยืนยันตัวตนพาร์ตเนอร์จริง** และจำกัด quota รายเดือนต่อพาร์ตเนอร์ ควรออกแบบอย่างไร?",
      "options": [
        "ออก API key ให้พาร์ตเนอร์แต่ละรายและผูก usage plan โดยไม่ต้องมี authorizer",
        "ใช้ Cognito User Pools authorizer ตรวจ token ที่พาร์ตเนอร์ออกจาก IdP ของตัวเอง",
        "ใช้ IAM authorization (Sig v4) และให้พาร์ตเนอร์เซ็น request ด้วย access key",
        "ใช้ Lambda authorizer ตรวจ OAuth token และใช้ API key กับ usage plan คุม quota"
      ],
      "answerIndex": 3,
      "explanation": "**Lambda authorizer** รองรับ OAuth/3rd-party token ด้วย logic ที่เราเขียน ส่วน **API key + usage plan** ใช้คุม quota · **API key อย่างเดียวไม่ใช่ authentication** · Cognito authorizer ตรวจได้เฉพาะ token จาก Cognito User Pool · IAM/Sig v4 ต้องใช้ AWS credentials ซึ่งพาร์ตเนอร์ไม่มี"
    },
    {
      "q": "บัญชีหนึ่งมีหลาย REST API ใน Region เดียวกัน API `reports` ถูก batch job ของลูกค้าเรียกพร้อมกันจำนวนมาก จน API `checkout` ซึ่งสำคัญกว่าเริ่มได้ 429 ทีมต้องการ **ป้องกันไม่ให้ API reports กระทบ API อื่นในบัญชี** ควรทำอย่างไร?",
      "options": [
        "ตั้ง throttling ระดับ stage หรือ method ให้ API reports",
        "ขอเพิ่ม account-level throttle limit ของ Region ผ่าน Service Quotas",
        "เปิด API cache ที่ stage ของ API checkout เพื่อลดจำนวน request",
        "ให้ client ของ checkout retry ด้วย exponential backoff เมื่อได้ 429"
      ],
      "answerIndex": 0,
      "explanation": "throttle ระดับ account ใช้ร่วมกันทุก API ใน Region การตั้ง **stage/method throttling** ให้ API ที่ใช้หนักป้องกันไม่ให้มันกินโควต้าของ API อื่น · เพิ่ม account limit ไม่ได้กันไม่ให้ reports กินเพิ่มอีก · cache ที่ checkout ไม่ได้ลด traffic ของ reports · backoff ช่วยลด error ฝั่ง client แต่ไม่ได้แก้ต้นเหตุ"
    },
    {
      "q": "ทีม security ต้องการเก็บข้อมูลทุก request ที่เรียก REST API (requestId, source IP, status) แบบกำหนด format เอง แล้วส่งต่อแบบ streaming ไปเก็บใน S3 เพื่อวิเคราะห์ **โดยไม่ต้องเขียน Lambda ส่งต่อ log เอง** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด execution logging ระดับ INFO แล้วใช้ subscription filter กับ Lambda ส่งต่อไป S3",
        "เปิด access logging ที่ stage และตั้ง destination เป็น Amazon Data Firehose",
        "เปิด CloudTrail data trail เพื่อบันทึก request ทุกครั้งที่ client เรียก API ไปยัง S3",
        "ย้ายเป็น HTTP API แล้วตั้ง access log destination เป็น Amazon Data Firehose"
      ],
      "answerIndex": 1,
      "explanation": "**Access logging** ของ REST API กำหนด format เองด้วย `$context` variables และส่งไป **CloudWatch Logs หรือ Amazon Data Firehose** ได้ Firehose ส่งต่อเข้า S3 ได้เลย · execution logs เป็น log การทำงานภายใน และต้องเขียน Lambda ส่งต่อ · CloudTrail ไม่ใช่เครื่องมือบันทึก access ของ client ตามที่ lesson แนะนำ · HTTP API ส่ง access log ได้เฉพาะ CloudWatch Logs"
    },
    {
      "q": "Developer เปิด execution logging ระดับ ERROR ที่ stage `prod` ของ REST API ใน account ใหม่ แต่ไม่มี log group `API-Gateway-Execution-Logs_{api-id}/prod` ถูกสร้างขึ้นเลยแม้มี error เกิดขึ้น ควรแก้อย่างไร?",
      "options": [
        "เพิ่มสิทธิ์ logs:CreateLogGroup ให้ execution role ของ Lambda backend",
        "เปิด Detailed CloudWatch metrics ที่ stage prod ก่อนจึงจะมี log",
        "ตั้ง CloudWatch Logs role ARN ใน API Gateway account settings",
        "เปิด X-Ray tracing ที่ stage prod เพื่อให้ API Gateway ส่ง log ออกไป"
      ],
      "answerIndex": 2,
      "explanation": "API Gateway ต้องมี **CloudWatch Logs role ARN** ใน account settings ก่อนจึงจะเขียน log ได้ · สิทธิ์ของ Lambda role ใช้กับ log ของ Lambda เอง ไม่ใช่ของ API Gateway · Detailed metrics เป็น metric ระดับ method ไม่เกี่ยวกับ log · X-Ray เป็น tracing แยกจาก execution logs"
    },
    {
      "q": "REST API มีค่า metric `Latency` เฉลี่ย 2,100 ms และ `IntegrationLatency` เฉลี่ย 2,050 ms ผู้ใช้บ่นว่า API ช้า ทีมต้องการแก้ที่ **ต้นเหตุจริง** ของความช้า ข้อสรุปใดถูกต้องที่สุด?",
      "options": [
        "overhead ของ API Gateway สูงมาก ควรย้ายเป็น HTTP API ที่ latency ต่ำกว่า",
        "client อยู่ไกลจาก Region ควรเปลี่ยน endpoint เป็น Edge-optimized แทน",
        "API ถูก throttle อยู่ ควรขอเพิ่ม account-level limit ของ Region นั้น",
        "เวลาเกือบทั้งหมดอยู่ที่ backend จึงควรปรับปรุง Lambda หรือ backend"
      ],
      "answerIndex": 3,
      "explanation": "**Latency − IntegrationLatency ≈ overhead ของ API Gateway** ซึ่งที่นี่แค่ ~50 ms ส่วนใหญ่จึงเป็นเวลารอ **backend** · overhead ของ API Gateway ต่ำอยู่แล้ว เปลี่ยนเป็น HTTP API ไม่ช่วย · Latency วัดจากตอนรับ request ระยะทางของ client ไม่ได้ทำให้ IntegrationLatency สูง · throttle จะได้ 429 ไม่ได้ทำให้ latency สูง"
    },
    {
      "q": "ทีม SRE ต้องการ CloudWatch alarm เมื่อ `5XXError` ของ method `POST /orders` สูงผิดปกติเท่านั้น โดยไม่นับ method อื่นใน API เดียวกัน และต้องการ **operational overhead น้อยที่สุด** ควรทำอย่างไร?",
      "options": [
        "เปิด Detailed metrics ที่ stage แล้วตั้ง alarm บน 5XXError ของ method นั้น",
        "ตั้ง alarm บน metric 5XXError ระดับ API/stage ที่มีให้ตั้งแต่ default",
        "เปิด access logging แล้วสร้าง metric filter กรองเฉพาะ POST /orders ที่ได้ 5xx",
        "เปิด X-Ray tracing แล้วสร้าง alarm จาก service map ของ method นั้น"
      ],
      "answerIndex": 0,
      "explanation": "metric ระดับ **method/resource** ต้องเปิด **Detailed metrics** ต่อ stage แล้วจึง alarm ที่ method ได้โดยตรง · metric default เป็นระดับ API/stage รวมทุก method · metric filter จาก access log ทำได้แต่ต้องดูแล format และ filter เอง · X-Ray ใช้ trace หา bottleneck ไม่ใช่แหล่ง metric สำหรับ alarm นี้"
    },
    {
      "q": "ทีมกำลังเลือกประเภท API สำหรับ backend ใหม่ ข้อกำหนดคือต้องเห็น trace ตั้งแต่ API Gateway ไปจนถึง Lambda ใน X-Ray service map และต้องมี execution logs สำหรับ debug ส่วนราคาเป็นเรื่องรอง ควรเลือกแบบใด?",
      "options": [
        "HTTP API และเปิด X-Ray tracing พร้อม execution logs ที่ stage",
        "REST API และเปิด X-Ray tracing กับ execution logging ที่ stage",
        "HTTP API และเปิด active tracing ที่ Lambda ให้ trace ครอบคลุมทั้งเส้นทาง",
        "WebSocket API และใช้ access logs ไป CloudWatch Logs แทน execution logs"
      ],
      "answerIndex": 1,
      "explanation": "**REST API** รองรับ **X-Ray tracing ต่อ stage** และ **execution logs** · **HTTP API ไม่รองรับ X-Ray tracing และไม่มี execution logs** (มีแค่ access logs + metrics) · active tracing ที่ Lambda ให้แค่ฝั่ง Lambda ไม่มี segment ของ API Gateway · WebSocket API ใช้กับ two-way real-time และ access logs ไม่ใช่ execution logs"
    },
    {
      "q": "เว็บ React บน S3 + CloudFront (คนละ domain กับ API) เรียก REST API ที่ใช้ Lambda proxy integration ทีมเปิด CORS ใน console แล้ว preflight OPTIONS ผ่าน แต่ request GET จริงยังขึ้น CORS error ใน browser ควรแก้ที่ใดโดย **ไม่เปลี่ยน integration type**?",
      "options": [
        "เพิ่ม Access-Control-Allow-Origin ใน Gateway Responses DEFAULT_4XX และ DEFAULT_5XX",
        "เพิ่ม mapping template ใน integration response เพื่อใส่ header CORS ให้ GET",
        "แก้ Lambda ให้คืน header Access-Control-Allow-Origin ใน response",
        "กด Enable CORS ใน console ซ้ำอีกครั้งแล้ว deploy ไปยัง stage เดิม"
      ],
      "answerIndex": 2,
      "explanation": "เมื่อใช้ **Lambda proxy** API Gateway **ไม่ inject CORS header** ให้ actual response Lambda ต้องคืน `Access-Control-Allow-Origin` เอง · Gateway Responses ใช้กับ error ที่ API Gateway สร้างเองก่อนถึง backend ไม่ใช่ response ปกติ · proxy integration ใช้ mapping template ไม่ได้ · enable CORS ซ้ำแก้ได้แค่ preflight ซึ่งผ่านอยู่แล้ว"
    },
    {
      "q": "SPA เรียก REST API ที่มี Cognito authorizer เมื่อ token หมดอายุ browser แสดงแค่ CORS error แทนที่จะเห็น 401 ทำให้ frontend ไม่รู้ว่าต้อง refresh token ทั้งที่ response ปกติของ Lambda ใส่ CORS header ไว้ครบแล้ว ควรแก้อย่างไร?",
      "options": [
        "แก้โค้ด Lambda backend ให้คืน CORS header ทั้งใน response ปกติและ response error",
        "เพิ่ม Mock integration ให้ method OPTIONS คืน CORS header ทั้งหมดให้ครบ ที่ method OPTIONS",
        "เปลี่ยน authorizer เป็น Lambda authorizer ที่คืน CORS header เมื่อ deny",
        "เพิ่ม Access-Control-Allow-Origin ใน Gateway Responses ของ UNAUTHORIZED หรือ DEFAULT_4XX"
      ],
      "answerIndex": 3,
      "explanation": "error 401 เกิดที่ API Gateway **ก่อนถึง backend** จึงต้องปรับที่ **Gateway Responses** เพิ่ม CORS header ใน UNAUTHORIZED/DEFAULT_4XX · request ไม่ถึง Lambda backend โค้ดใน Lambda จึงไม่ช่วย · OPTIONS mock จัดการเฉพาะ preflight · Lambda authorizer คืน IAM policy ไม่ได้ควบคุม response 401/403 ที่ API Gateway ส่ง"
    },
    {
      "q": "REST API `POST /orders` ได้ request ผิดรูปแบบจำนวนมาก (ขาด field `customerId` หรือชนิดข้อมูลผิด) ทุก request ทำให้ Lambda ถูก invoke แล้วคืน 400 เอง ทีมต้องการ **ลดค่า Lambda invocation** จาก request ที่ผิดเหล่านี้ ควรทำอย่างไร?",
      "options": [
        "เปิด request validator ของ method และผูก request model (JSON Schema) กับ body",
        "เพิ่มโค้ดตรวจ schema ที่ต้น handler ของ Lambda ให้คืน 400 เร็วขึ้นกว่าเดิม",
        "ใช้ mapping template ใน integration request ลบ field ที่ไม่ถูกต้องออกก่อนส่ง",
        "ตั้ง usage plan จำกัด quota ของ client ที่ส่ง request ผิดบ่อยเป็นพิเศษ"
      ],
      "answerIndex": 0,
      "explanation": "**Request validation** ของ REST API ตรวจ body กับ **JSON Schema model** และ required params ที่ API Gateway ก่อนถึง backend จึงไม่ invoke Lambda · ตรวจใน handler ยังถูก invoke และเสียเงิน · mapping template ใช้ transform ไม่ได้ validate และยังส่งต่อไป Lambda · usage plan จำกัดปริมาณ ไม่ได้กรอง request ที่ผิด"
    },
    {
      "q": "Mobile app ให้ผู้ใช้ sign-in ผ่าน Amazon Cognito User Pool และส่ง ID token ใน header `Authorization` ทีมต้องการให้ REST API ตรวจ token ก่อนเรียก backend **โดยไม่ต้องเขียนโค้ดตรวจ token เอง** ควรใช้อะไร?",
      "options": [
        "Lambda authorizer แบบ TOKEN ที่ใช้ library ตรวจ JWT ของ Cognito เอง",
        "Cognito User Pools authorizer ที่ผูกกับ User Pool นั้นบน method",
        "ตั้ง Cognito Identity Pool เป็น authorizer ของ API Gateway โดยตรง",
        "ใช้ API key ที่ผูกกับ usage plan และให้ app ส่งผ่าน header x-api-key"
      ],
      "answerIndex": 1,
      "explanation": "**Cognito User Pools authorizer** ให้ API Gateway verify JWT จาก User Pool เองโดยไม่ต้องเขียนโค้ด · Lambda authorizer ทำได้แต่ต้องเขียนและดูแลโค้ด · **Identity Pool ใช้เป็น authorizer ตรง ๆ ไม่ได้** · API key ไม่ใช่ authentication"
    },
    {
      "q": "บริษัทต้องตัดสินใจ allow/deny request โดยดูจาก header `X-Tenant-Id` ร่วมกับ query string `region` และ stage variable ของ stage ที่ถูกเรียก ต้องการให้ API Gateway ส่งค่าทั้งหมดนี้ไปยังฟังก์ชันที่ตรวจสิทธิ์ ควรเลือก authorizer แบบใด?",
      "options": [
        "Lambda authorizer แบบ TOKEN ที่รับค่าทั้งหมดผ่าน bearer token ใน header",
        "Cognito User Pools authorizer ที่ใช้ custom attribute ของผู้ใช้แทน header",
        "Lambda authorizer แบบ REQUEST ที่รับ header, query string และ stage variable",
        "Resource policy ที่ใช้ condition กับ header X-Tenant-Id และ query string"
      ],
      "answerIndex": 2,
      "explanation": "Lambda authorizer แบบ **REQUEST** รับ **header/query/stage variable/context** หลายค่า และเป็นแบบที่แนะนำ · แบบ **TOKEN** รับ bearer token เดียว ไม่ได้รับค่าอื่น · Cognito authorizer ตรวจ JWT ไม่ได้ใช้ header/query เหล่านี้ตัดสิน · resource policy ใช้จำกัด account/IP/VPC endpoint ไม่ใช่ logic ตาม header"
    },
    {
      "q": "Lambda authorizer ของ REST API ถูก invoke ทุก request ทำให้ค่าใช้จ่ายสูง ทั้งที่ client แต่ละรายใช้ token เดิมซ้ำหลายพันครั้งต่อชั่วโมง ทีมต้องการ **ลดจำนวนครั้งที่ authorizer ถูกเรียก** โดยยังใช้ logic เดิม ควรทำอย่างไร?",
      "options": [
        "เปิด Provisioned Concurrency ให้ authorizer function เพื่อลด cold start",
        "เปลี่ยนไปใช้ API key กับ usage plan แทนการตรวจ token ด้วย Lambda ของลูกค้าทุกราย",
        "ตั้ง TTL ของ authorizer cache เป็น 86400 วินาทีเพื่อลดการเรียกให้มากที่สุด",
        "เปิด authorizer caching ตั้ง TTL (เช่น 300 วินาที) ให้ใช้ policy ซ้ำตาม token"
      ],
      "answerIndex": 3,
      "explanation": "ผลลัพธ์ของ Lambda authorizer (IAM policy) **cache ได้ตาม TTL** (default 300, สูงสุด 3600 วินาที) ลดการเรียก Lambda ซ้ำ · Provisioned Concurrency ลด cold start แต่ไม่ลดจำนวน invocation และเพิ่มค่าใช้จ่าย · API key ไม่ใช่ authentication และเปลี่ยน logic เดิม · TTL 86400 เกินค่าสูงสุด 3600"
    },
    {
      "q": "แอปพลิเคชันใน AWS account B ต้องเรียก REST API ที่อยู่ใน account A โดยใช้ IAM role ของตัวเอง ทีมใน account A ต้องการควบคุมการเข้าถึงด้วย IAM และอนุญาตเฉพาะ account B **โดยไม่เขียนโค้ด auth** ควรตั้งค่าอย่างไร?",
      "options": [
        "ใช้ IAM authorization (Sig v4) และ resource policy ที่ allow principal ของ account B",
        "ใช้ Cognito User Pools authorizer และสร้าง user ให้ application ของ account B",
        "ออก API key ให้ account B และผูกกับ usage plan ที่ allow เฉพาะ key นั้น",
        "ใช้ Lambda authorizer ตรวจ account ID จาก header ที่ account B ส่งมา ของ request ก่อนอนุญาต"
      ],
      "answerIndex": 0,
      "explanation": "**IAM + Sig v4** เหมาะกับ AWS principal และ **resource policy** ใช้อนุญาต **cross-account** ได้โดยไม่เขียนโค้ด · Cognito เหมาะกับ end user ภายนอกและต้องจัดการ user เพิ่ม · API key ไม่ใช่ authentication · Lambda authorizer ต้องเขียนโค้ด และ header ปลอมได้"
    },
    {
      "q": "ทีมสร้าง custom domain `api.example.com` ให้ Edge-optimized REST API โดยขอ certificate จาก ACM ใน Region ap-southeast-1 ซึ่งเป็น Region เดียวกับ API แต่เลือก certificate นั้นตอนตั้ง custom domain ไม่ได้ ควรแก้อย่างไร?",
      "options": [
        "เปลี่ยน certificate เป็นแบบ import จากภายนอกใน ap-southeast-1 แทน ACM public",
        "ขอหรือ import certificate ใน ACM ที่ us-east-1 แล้วใช้กับ custom domain",
        "สร้าง Route 53 alias ชี้ไปที่ invoke URL ก่อน แล้วจึงเลือก certificate",
        "เปิด canary บน stage prod ก่อน แล้ว custom domain จะเลือก certificate ได้"
      ],
      "answerIndex": 1,
      "explanation": "custom domain แบบ **Edge-optimized** ต้องใช้ certificate ของ ACM ที่ **us-east-1** เพราะใช้ CloudFront · certificate ที่ import ใน ap-southeast-1 ก็ยังผิด Region · Route 53 alias สร้างหลังได้ custom domain และไม่เกี่ยวกับการเลือก certificate · canary ไม่เกี่ยวกับ custom domain"
    },
    {
      "q": "แอปแชทใช้ API Gateway WebSocket API เมื่อผู้ใช้คนหนึ่งส่งข้อความ backend Lambda ต้องส่งข้อความนั้นไปให้ผู้ใช้อื่นในห้องที่เชื่อมต่ออยู่ทันที **โดยไม่ให้ client ต้อง poll** ควรทำอย่างไร?",
      "options": [
        "เรียก GET ที่ @connections/{connectionId} ของแต่ละคนเพื่อส่งข้อความเข้าไป",
        "ให้ client เรียก REST API endpoint ทุก 2 วินาทีเพื่อดึงข้อความใหม่",
        "เก็บ connectionId ตอน $connect แล้ว POST ไปที่ @connections/{connectionId}",
        "ส่งข้อความเข้า SNS topic แล้วให้ WebSocket client subscribe topic นั้น"
      ],
      "answerIndex": 2,
      "explanation": "backend ส่งข้อความหา client ด้วย **POST** ไปที่ callback URL `@connections/{connectionId}` โดยเก็บ connection ID ไว้ตอน `$connect` · **GET** ใช้ดูสถานะ connection ไม่ใช่ส่งข้อความ · polling ผิดเงื่อนไขและเปลือง request · SNS ไม่ได้ส่งข้อความผ่าน connection ของ WebSocket API"
    },
    {
      "q": "WebSocket API ใช้ route selection expression `$request.body.action` มี route `sendMessage` และ `joinRoom` เมื่อ client เวอร์ชันเก่าส่ง action ที่ไม่มี route รองรับ ข้อความถูกทิ้งไป ทีมต้องการให้ฟังก์ชันหนึ่งรับข้อความที่ **ไม่ตรง route ใดเลย** ควรเพิ่มอะไร?",
      "options": [
        "route $connect ที่ integrate กับ Lambda เพื่อตรวจ action ของทุกข้อความ",
        "route $disconnect ที่เก็บข้อความที่ถูกทิ้งไว้ก่อนตัด connection ของ client",
        "เปลี่ยน route selection expression เป็น $request.body.message แทน action",
        "route $default ที่ integrate กับ Lambda สำหรับจัดการข้อความที่ไม่ตรง route"
      ],
      "answerIndex": 3,
      "explanation": "**`$default`** ใช้เมื่อข้อความไม่ตรง route ใด เหมาะเป็น catch-all · `$connect` ทำงานตอนเริ่มเชื่อมต่อเท่านั้น ไม่ใช่ทุกข้อความ · `$disconnect` ทำงานตอนตัดการเชื่อมต่อ · เปลี่ยน expression ไม่ได้ทำให้มี route รับค่าที่ไม่รองรับ"
    },
    {
      "q": "บริษัทใช้ Edge-optimized REST API หน้า Lambda ที่สร้างรายงาน PDF ซึ่งใช้เวลา 2–3 นาที client ได้ 504 ทุกครั้ง ทีมต้องการให้ผู้ใช้ได้รายงานครบ **โดยไม่เปลี่ยน endpoint type** ควรออกแบบอย่างไร?",
      "options": [
        "คืน 202 ทันที ส่งงานเข้า SQS ให้ worker ทำเบื้องหลัง แล้วให้ client poll หรือรับแจ้งผล",
        "ขอ quota increase ของ integration timeout ให้ Edge-optimized REST API เป็น 5 นาที ตามเวลาที่ต้องการ",
        "เพิ่ม Lambda timeout เป็น 15 นาที เพื่อให้ฟังก์ชันทำงานจนเสร็จก่อนตอบกลับ",
        "ย้ายไป HTTP API ที่มี integration timeout ยาวกว่าและขอเพิ่มได้ตามต้องการ"
      ],
      "answerIndex": 0,
      "explanation": "integration timeout ของ REST API default สูงสุด **29 วินาที** เกินแล้วได้ **504** ทางแก้มาตรฐานคือ **asynchronous pattern** (202 + SQS/Step Functions แล้ว poll/notify) · การขอเพิ่ม timeout ทำได้เฉพาะ **Regional/Private** REST API **Edge-optimized ขอเพิ่มไม่ได้** · Lambda timeout ยาวขึ้นแต่ API Gateway ยังตัดที่ 29 วินาที · HTTP API จำกัด **30 วินาที** ขอเพิ่มไม่ได้"
    },
    {
      "q": "ทีมมี Regional REST API หน้า Lambda ที่เรียก LLM ใช้เวลาตอบประมาณ 50 วินาที client ได้ 504 แต่ทีม **ต้องคง synchronous request/response** ไว้และยอมรับข้อแลกเปลี่ยนด้านโควต้าได้ ควรทำอย่างไร?",
      "options": [
        "ย้ายไป HTTP API แล้วขอ quota increase ให้ integration timeout เป็น 60 วินาที",
        "ขอ quota increase ให้ integration timeout เกิน 29 วินาที และยอมรับว่า throttle quota อาจลดลง",
        "เปลี่ยน endpoint เป็น Edge-optimized แล้วขอ quota increase ให้เกิน 29 วินาที",
        "เพิ่ม Lambda timeout เป็น 120 วินาที เพื่อให้ API Gateway รอจนได้คำตอบ ตามที่ Lambda ต้องใช้"
      ],
      "answerIndex": 1,
      "explanation": "ตั้งแต่ **มิ.ย. 2024** **Regional/Private REST API** ขอ quota increase ให้ integration timeout **เกิน 29 วินาที** ได้ แต่ **อาจต้องลด account-level throttle quota** · HTTP API จำกัด 30 วินาทีและขอเพิ่มไม่ได้ · Edge-optimized ยังจำกัด 29 วินาที · Lambda timeout ไม่ได้เปลี่ยน integration timeout ของ API Gateway"
    },
    {
      "q": "หลัง refactor โค้ด Lambda ที่อยู่หลัง REST API แบบ Lambda proxy integration client ได้ 502 Bad Gateway ทุกครั้ง ทั้งที่ CloudWatch Logs ของ Lambda แสดงว่าฟังก์ชันจบโดยไม่มี error และ return เป็น JSON ของข้อมูลสินค้าโดยตรง สาเหตุคืออะไร?",
      "options": [
        "integration timeout เกิน 29 วินาที ทำให้ API Gateway ตัดการรอ backend",
        "API ถูก throttle เพราะเกิน burst limit ของ account ระหว่างทดสอบโหลด",
        "Lambda คืน response ผิดรูปแบบ proxy ต้องมี statusCode, headers และ body",
        "resource policy ปฏิเสธ request เพราะยังไม่ได้ allow principal ของ client"
      ],
      "answerIndex": 2,
      "explanation": "**502** เกิดเมื่อ backend ตอบ **รูปแบบไม่ถูกต้อง** Lambda proxy ต้องคืน `statusCode`, `headers`, `body` · timeout จะได้ **504** · throttle จะได้ **429** · resource policy ปฏิเสธจะได้ **403** และ Lambda จะไม่ถูกเรียกเลย"
    },
    {
      "q": "Startup สร้าง backend ใหม่เป็น Lambda หลาย route ใช้ JWT จาก OIDC provider ภายนอก ไม่ต้องการ API keys, usage plans, caching หรือ mapping template ทีมต้องการ **ค่าใช้จ่ายต่ำที่สุดและ latency ต่ำ** ควรเลือกอะไร?",
      "options": [
        "REST API แบบ Regional พร้อม Lambda authorizer ที่ตรวจ JWT ของ OIDC",
        "REST API แบบ Edge-optimized พร้อม Cognito User Pools authorizer",
        "WebSocket API ที่ใช้ $connect route ตรวจ JWT ก่อนรับ request",
        "HTTP API พร้อม JWT authorizer และ Lambda proxy integration"
      ],
      "answerIndex": 3,
      "explanation": "**HTTP API** ถูกกว่า REST API (ราว 70%) latency ต่ำกว่า และรองรับ **JWT/OIDC** authorization กับ proxy integration ได้ดี · REST API ทำได้แต่แพงกว่าและมีฟีเจอร์ที่ไม่ได้ใช้ · Edge-optimized REST + Cognito ไม่ตรงกับ OIDC ภายนอกและแพงกว่า · WebSocket ใช้กับ two-way real-time ไม่ใช่ request/response ปกติ"
    }
  ]
};

export default topic;
