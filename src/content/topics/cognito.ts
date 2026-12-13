import type { Topic } from "../types";

const topic: Topic = {
  "slug": "cognito",
  "no": "24",
  "title": "Amazon Cognito",
  "subtitle": "Authentication & federated identity",
  "category": "foundations",
  "icon": "Users",
  "summary": "User Pools ออก JWT, Identity Pools แลกเป็น AWS credentials ผ่าน STS, federation, ALB/API GW authorizer",
  "readMin": 10,
  "sections": [
    {
      "id": "overview",
      "no": "01",
      "title": "ภาพรวม Amazon Cognito",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Cognito** คือบริการจัดการ identity สำหรับ web/mobile app ช่วยให้ผู้ใช้ภายนอก (external users) ลงทะเบียนและล็อกอินได้แบบ serverless โดยไม่ต้องดูแล server เอง แตกต่างจาก **IAM** ที่ออกแบบสำหรับ user ภายในองค์กร (จำนวนหลักร้อย) ส่วน Cognito รองรับ user นับล้านได้"
        },
        {
          "type": "paragraph",
          "text": "Cognito แบ่งเป็น 2 บริการหลักที่มักสับสนกันในข้อสอบ และมัก **ใช้ร่วมกัน** เป็น chain"
        },
        {
          "type": "bulletList",
          "items": [
            "**Cognito User Pools (CUP)** = serverless user directory ทำหน้าที่ **authentication** (sign-up/sign-in) และออก **JWT tokens**",
            "**Cognito Identity Pools (CIP / Federated Identities)** = แลก identity/token เป็น **temporary AWS credentials** ผ่าน **STS** เพื่อเข้าถึง AWS resources โดยตรง",
            "**Cognito Sync** = sync ข้อมูล user preferences ข้ามอุปกรณ์ — ปัจจุบัน **deprecated** (ใช้ AWS AppSync แทน)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำประโยคทอง: **CUP ออก JWT (authentication), CIP ออก AWS credentials (authorization)** ข้อสอบ DVA-C02 ชอบถามว่าควรใช้บริการไหนตาม scenario ถ้าโจทย์พูดถึง login/sign-up เลือก CUP ถ้าพูดถึงเข้าถึง S3/DynamoDB โดยตรงจาก client เลือก CIP",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "user-pools",
      "no": "02",
      "title": "Cognito User Pools (CUP) - Authentication",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Cognito User Pools (CUP)** เป็น **serverless user directory** ที่จัดการ database ของผู้ใช้สำหรับ web/mobile app รองรับ sign-up/sign-in ทั้งแบบ username/password และผ่าน external IdP เมื่อ login สำเร็จ CUP จะออก **JWT tokens** กลับมา"
        },
        {
          "type": "heading",
          "text": "ฟีเจอร์หลักของ User Pools"
        },
        {
          "type": "bulletList",
          "items": [
            "รองรับ **simple login** (username/email + password)",
            "**Password policy** กำหนดความยาวขั้นต่ำและประเภทตัวอักษร (uppercase/lowercase/number/special)",
            "**MFA** (Multi-Factor Authentication) รองรับ SMS และ TOTP (software token)",
            "**Email & phone number verification**",
            "รองรับ **federation** กับ Social (Google/Facebook/Amazon/Apple), **OIDC** และ **SAML**",
            "**Hosted UI** หน้า login/sign-up สำเร็จรูป",
            "**Lambda triggers** รันโค้ด custom ในจังหวะต่างๆ ของ auth flow",
            "**Account takeover protection** / Adaptive authentication (Advanced Security)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "CUP integrate ได้กับ **API Gateway** และ **Application Load Balancer (ALB)** โดยตรง เพื่อ offload การ authenticate user ออกจาก backend"
        },
        {
          "type": "bulletList",
          "items": [
            "**Adaptive authentication**: Cognito ให้ **risk score** จาก IP, user agent, ระยะห่างทางภูมิศาสตร์ แล้วตอบสนองได้ 4 แบบ: **Allow, Optional MFA, Require MFA, Block**",
            "รองรับ **compromised credentials check** (ตรวจรหัสผ่านที่รั่วไหลจากที่อื่นแล้วบล็อกหรือบังคับ MFA)"
          ]
        }
      ]
    },
    {
      "id": "jwt-tokens",
      "no": "03",
      "title": "JWT Tokens: ID / Access / Refresh",
      "blocks": [
        {
          "type": "paragraph",
          "text": "เมื่อ authenticate กับ CUP สำเร็จ จะได้ **JWT (JSON Web Tokens)** 3 ประเภท ซึ่งข้อสอบชอบถามความแตกต่างของหน้าที่และอายุ"
        },
        {
          "type": "subCard",
          "title": "ID Token",
          "desc": "มี claims เกี่ยวกับ identity ของผู้ใช้ (เช่น email, name, sub) ใช้พิสูจน์ว่าผู้ใช้คือใคร ดีฟอลต์มีอายุ 1 ชั่วโมง มักใช้กับ API Gateway Cognito authorizer"
        },
        {
          "type": "subCard",
          "title": "Access Token",
          "desc": "ใช้ authorize การเข้าถึง resources / OAuth 2.0 scopes (เช่นเรียก Resource Server) ดีฟอลต์มีอายุ 1 ชั่วโมง"
        },
        {
          "type": "subCard",
          "title": "Refresh Token",
          "desc": "อายุยาวที่สุด ใช้ขอ ID/Access token ใหม่โดยไม่ต้อง login ซ้ำ ดีฟอลต์ 30 วัน ตั้งได้สูงสุดถึง 10 ปี"
        },
        {
          "type": "comparison",
          "headers": [
            "Token",
            "หน้าที่หลัก",
            "อายุ default"
          ],
          "rows": [
            [
              "ID token",
              "identity ของ user (claims)",
              "1 ชั่วโมง"
            ],
            [
              "Access token",
              "authorize resource / OAuth scopes",
              "1 ชั่วโมง"
            ],
            [
              "Refresh token",
              "ขอ token ใหม่ ไม่ต้อง login ซ้ำ",
              "30 วัน (สูงสุด 10 ปี)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "JWT token จาก CUP **ไม่ใช่ AWS credentials** จึงเรียก AWS API (S3/DynamoDB) โดยตรงไม่ได้ ถ้าต้องการเข้าถึง AWS resources ต้องนำ token ไปแลกเป็น temporary credentials ผ่าน **Identity Pool + STS** ก่อน",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "hosted-ui-appclient",
      "no": "04",
      "title": "Hosted UI, App Clients & Lambda Triggers",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Hosted UI** เป็นหน้าเว็บ sign-in/sign-up สำเร็จรูปที่ AWS host ให้ ปรับแต่ง logo และ CSS ได้ ใช้ **custom domain** ได้ (ต้องมี ACM certificate ใน us-east-1) และรองรับ social/SAML/OIDC federation ในตัว ช่วยลดงานสร้าง frontend authentication"
        },
        {
          "type": "paragraph",
          "text": "**App Client** คือ entity ที่ represent แต่ละแอปที่เชื่อมกับ User Pool กำหนด config เช่น **token validity**, **allowed OAuth flows & scopes**, callback/logout URLs และ **client secret** (สำหรับ server-side app — ไม่ควรใช้ใน public/SPA/mobile)"
        },
        {
          "type": "heading",
          "text": "Lambda Triggers ที่พบบ่อย"
        },
        {
          "type": "bulletList",
          "items": [
            "**Pre Sign-up** / **Pre Authentication** — validate ก่อนสมัคร/ก่อน login",
            "**Post Confirmation** / **Post Authentication** — ทำงานหลังยืนยัน/login สำเร็จ",
            "**Custom Message** — customize ข้อความ verification/MFA",
            "**Pre Token Generation** — เพิ่ม/แก้ claims ใน token",
            "**Migrate User** — ย้าย user จาก directory เดิมแบบ on-the-fly"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์ถามว่าจะ **เพิ่ม custom claims เข้าไปใน token** หรือ **validate ข้อมูลก่อน sign-up** คำตอบคือ **Lambda trigger** (Pre Token Generation / Pre Sign-up)",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**Lambda triggers ถูกเรียกแบบ synchronous** (ยกเว้น custom sender) และต้องตอบ **ภายใน 5 วินาที** (ปรับไม่ได้) มิฉะนั้นจะ timeout/ถูก retry"
          ]
        }
      ]
    },
    {
      "id": "federation",
      "no": "05",
      "title": "Federation: Social / OIDC / SAML",
      "blocks": [
        {
          "type": "paragraph",
          "text": "CUP ทำหน้าที่เป็น **identity broker** ให้ผู้ใช้ login ด้วย external IdP โดยที่ CUP ยังคงเป็นตัวออก JWT token กลางให้แอปใช้งาน — แอปจึงไม่ต้องเขียนโค้ดต่อ IdP แต่ละราย"
        },
        {
          "type": "bulletList",
          "items": [
            "**Social federation** — Google, Facebook, Amazon, Apple (เหมาะกับ consumer app)",
            "**OIDC federation** — IdP ที่รองรับ OpenID Connect",
            "**SAML 2.0 federation** — corporate directory เช่น ADFS, Okta (เหมาะกับพนักงานองค์กร SSO)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "แม้ user จะ login ผ่าน Google หรือ corporate SAML แต่ CUP ก็ยังออก **JWT มาตรฐานของ Cognito** ให้ ทำให้ฝั่งแอปจัดการ token แบบเดียวไม่ว่ามาจาก IdP ไหน"
        }
      ]
    },
    {
      "id": "alb-user-auth",
      "no": "06",
      "title": "ALB User Authentication & API Gateway Integration",
      "blocks": [
        {
          "type": "paragraph",
          "text": "CUP integrate กับ service หน้าบ้านได้เพื่อ offload การ authenticate ก่อนถึง backend"
        },
        {
          "type": "heading",
          "text": "API Gateway"
        },
        {
          "type": "paragraph",
          "text": "ใช้ **Cognito User Pools authorizer** ที่ติดมากับ API Gateway เพื่อ validate JWT token อัตโนมัติ โดยไม่ต้องเขียน Lambda authorizer เอง — ง่ายและไม่ต้องดูแลโค้ด ถ้าต้องการ logic ซับซ้อนกว่านั้นค่อยใช้ Lambda authorizer"
        },
        {
          "type": "heading",
          "text": "Application Load Balancer (ALB) User Authentication"
        },
        {
          "type": "paragraph",
          "text": "ALB ทำ authentication แทน backend ได้ด้วย listener rule action **`authenticate-cognito`** (ใช้กับ Cognito User Pool) หรือ **`authenticate-oidc`** (ใช้กับ OIDC-compliant IdP ใดๆ) แล้วตามด้วย action `forward` ไปยัง target group — backend ไม่ต้องเขียน login เอง การ login ผ่าน **Social IdP** (Amazon/Facebook/Google) หรือ **corporate identity** (SAML/OIDC) ทำผ่าน federation ของ User Pool ที่ผูกกับ ALB"
        },
        {
          "type": "bulletList",
          "items": [
            "**ต้องใช้ HTTPS listener เท่านั้น** (ทั้ง authenticate-cognito และ authenticate-oidc)",
            "ฝั่ง Cognito ต้องมี **User Pool, App client (ตั้ง generate client secret + authorization code grant + scope ที่ตรงกับ ALB), และ User Pool domain**; scope ต้องได้ ID token (เช่น `openid`)",
            "ต้องเพิ่ม callback URL `https://<ALB DNS หรือ CNAME>/oauth2/idpresponse` ใน app client (ตัวพิมพ์เล็กทั้งหมด)",
            "ALB ต้องติดต่อ IdP token endpoint / user info endpoint ได้ — ถ้า ALB อยู่ใน private/ไม่มี public IP ต้องมี **NAT gateway** และ security group/NACL ต้องอนุญาต",
            "ALB เก็บ session ด้วย cookie `AWSELB...` (ค่า default **SessionTimeout = 7 วัน** ปรับได้ต่ำสุด 1 วินาที) และ client ต้อง login ให้เสร็จภายใน **15 นาที** ไม่งั้นได้ HTTP 401"
          ]
        },
        {
          "type": "comparison",
          "headers": [
            "OnUnauthenticatedRequest",
            "พฤติกรรมเมื่อ user ยังไม่ login",
            "เหมาะกับ"
          ],
          "rows": [
            [
              "`authenticate` (default)",
              "redirect ไป IdP เพื่อ login",
              "แอปที่บังคับ login"
            ],
            [
              "`allow`",
              "ส่ง request ต่อไป backend โดยไม่มี user claims",
              "หน้าที่มีทั้งแบบ personalized และ public"
            ],
            [
              "`deny`",
              "ตอบ HTTP 401 Unauthorized",
              "AJAX/SPA ที่เรียก API ทุกไม่กี่วินาที"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Headers ที่ ALB ส่งไปให้ target"
        },
        {
          "type": "bulletList",
          "items": [
            "**`x-amzn-oidc-data`** — user claims ในรูป **JWT ที่ ALB เซ็นด้วย ES256** (ต้อง verify signature และตรวจว่า `signer` ใน header ตรงกับ ARN ของ ALB; public key ดึงจาก `https://public-keys.auth.elb.<region>.amazonaws.com/<key-id>`)",
            "**`x-amzn-oidc-accesstoken`** — access token จาก token endpoint (plaintext, unsigned)",
            "**`x-amzn-oidc-identity`** — ค่า `sub` จาก user info endpoint (plaintext, unsigned)",
            "ควรจำกัด security group ของ target ให้รับ traffic เฉพาะจาก ALB เพื่อกัน header ปลอม"
          ]
        },
        {
          "type": "code",
          "text": "[{\n  \"Type\": \"authenticate-cognito\",\n  \"Order\": 1,\n  \"AuthenticateCognitoConfig\": {\n    \"UserPoolArn\": \"arn:aws:cognito-idp:ap-southeast-1:111122223333:userpool/ap-southeast-1_abc\",\n    \"UserPoolClientId\": \"abcdefghijklmnopqrstuvwxyz\",\n    \"UserPoolDomain\": \"my-domain\",\n    \"SessionCookieName\": \"AWSELBAuthSessionCookie\",\n    \"SessionTimeout\": 604800,\n    \"Scope\": \"openid\",\n    \"OnUnauthenticatedRequest\": \"authenticate\"\n  }\n},\n{ \"Type\": \"forward\", \"Order\": 2, \"TargetGroupArn\": \"arn:aws:elasticloadbalancing:...:targetgroup/my-tg/123\" }]",
          "lang": "json"
        },
        {
          "type": "comparison",
          "headers": [
            "บริการหน้าบ้าน",
            "วิธี integrate กับ CUP",
            "ข้อดี"
          ],
          "rows": [
            [
              "API Gateway",
              "Cognito User Pools authorizer",
              "validate JWT ในตัว ไม่ต้องเขียนโค้ด"
            ],
            [
              "API Gateway",
              "Lambda authorizer",
              "ยืดหยุ่น custom logic ได้เต็มที่"
            ],
            [
              "ALB",
              "action authenticate-cognito / authenticate-oidc",
              "authenticate ที่ระดับ LB ไม่แตะ backend (ต้อง HTTPS listener)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "validate Cognito JWT ที่ API Gateway แบบ **ไม่ต้องเขียน code** → **Cognito User Pools authorizer**. ต้องการ login ผ่าน Cognito/Google/SAML ที่หน้า **ALB** โดย app ไม่แตะ login → **authenticate-cognito** บน HTTPS listener. ใช้ IdP ที่ไม่ใช่ Cognito → **authenticate-oidc**",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "identity-pools",
      "no": "07",
      "title": "Cognito Identity Pools - AWS Credentials",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Cognito Identity Pools (Federated Identities)** ทำหน้าที่แลก identity (token จาก CUP, social IdP, SAML, OIDC หรือแม้แต่ developer-authenticated) เป็น **temporary, limited-privilege AWS credentials** ผ่าน **STS** (AssumeRoleWithWebIdentity) เพื่อให้ client เข้าถึง AWS resources โดยตรง เช่น S3, DynamoDB"
        },
        {
          "type": "heading",
          "text": "Authenticated vs Guest"
        },
        {
          "type": "bulletList",
          "items": [
            "**Authenticated identities** — user ที่ login แล้ว ได้ IAM role ที่กำหนดสิทธิ์มากกว่า",
            "**Unauthenticated (guest) identities** — user ที่ยังไม่ login ได้ guest IAM role ที่จำกัดสิทธิ์ (เช่น เข้าถึงข้อมูลสาธารณะ)"
          ]
        },
        {
          "type": "paragraph",
          "text": "Identity Pool จะกำหนด **default IAM roles** แยกสำหรับ authenticated และ unauthenticated และรองรับ **Role Mapping** เพื่อเลือก role ตาม claim ของ user"
        },
        {
          "type": "subCard",
          "title": "Rules-based role mapping",
          "desc": "เลือก IAM role ตาม value ของ claim ใน token (เช่น ถ้า email ลงท้ายด้วย @admin.com ให้ admin role)"
        },
        {
          "type": "subCard",
          "title": "Token-based role mapping",
          "desc": "ใช้ claim cognito:roles และ cognito:preferred_role จาก token เพื่อกำหนด role"
        },
        {
          "type": "bulletList",
          "items": [
            "**IAM role ของ Identity Pool** ต้องมี **trust policy** ให้ **`cognito-identity.amazonaws.com`** assume ผ่าน `sts:AssumeRoleWithWebIdentity` พร้อมเงื่อนไข **`aud`** = identity pool ID (และ `amr` = authenticated/unauthenticated)",
            "**Developer authenticated identities**: ใช้ระบบล็อกอินของเราเอง (custom login server) เป็น provider ของ Identity Pool"
          ]
        }
      ]
    },
    {
      "id": "iam-policy-variables",
      "no": "08",
      "title": "IAM Role Mapping & Policy Variables",
      "blocks": [
        {
          "type": "paragraph",
          "text": "จุดแข็งของ Identity Pool คือทำ **fine-grained access control** ให้ user แต่ละคนเข้าถึงเฉพาะ resource ของตัวเองได้ โดยใช้ **IAM policy variables** ร่วมกับ identity id โดยไม่ต้องสร้าง role ต่อ user"
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่าง: จำกัดให้ user เข้าถึงเฉพาะ S3 prefix ที่ตรงกับ identity ของตน ด้วยตัวแปร **${cognito-identity.amazonaws.com:sub}**"
        },
        {
          "type": "code",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\", \"s3:PutObject\"],\n      \"Resource\": [\n        \"arn:aws:s3:::my-bucket/${cognito-identity.amazonaws.com:sub}/*\"\n      ]\n    }\n  ]\n}",
          "lang": "json"
        },
        {
          "type": "paragraph",
          "text": "สำหรับ DynamoDB ใช้ condition **dynamodb:LeadingKeys** เพื่อจำกัด row-level access ตาม identity id"
        },
        {
          "type": "code",
          "text": "{\n  \"Effect\": \"Allow\",\n  \"Action\": [\"dynamodb:GetItem\", \"dynamodb:Query\", \"dynamodb:PutItem\"],\n  \"Resource\": \"arn:aws:dynamodb:us-east-1:123456789012:table/MyTable\",\n  \"Condition\": {\n    \"ForAllValues:StringEquals\": {\n      \"dynamodb:LeadingKeys\": [\"${cognito-identity.amazonaws.com:sub}\"]\n    }\n  }\n}",
          "lang": "json"
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ห้าม **ฝัง IAM access key ระยะยาวในแอป mobile** เด็ดขาด ถ้าโจทย์ถามวิธี secure ให้ mobile app เข้า AWS resources คำตอบที่ถูกคือ **Identity Pool + temporary credentials จาก STS** เสมอ",
          "title": "กับดักข้อสอบ"
        }
      ]
    },
    {
      "id": "cup-vs-cip",
      "no": "09",
      "title": "CUP vs CIP และการใช้ร่วมกัน",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ความสับสนระหว่าง User Pools กับ Identity Pools คือหัวข้อที่ออกสอบบ่อยที่สุด ต้องแยกหน้าที่ให้ชัด และเข้าใจว่ามัก **ใช้ร่วมกันเป็น chain**"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "Cognito User Pools (CUP)",
            "Cognito Identity Pools (CIP)"
          ],
          "rows": [
            [
              "หน้าที่",
              "Authentication (ใครคือ user)",
              "Authorization (เข้าถึง AWS อะไรได้)"
            ],
            [
              "ผลลัพธ์ที่ได้",
              "JWT tokens (ID/Access/Refresh)",
              "Temporary AWS credentials (ผ่าน STS)"
            ],
            [
              "เป็น",
              "Serverless user directory",
              "Token exchange / credential broker"
            ],
            [
              "เข้าถึง AWS resource ตรงๆ",
              "ไม่ได้",
              "ได้ (S3/DynamoDB ฯลฯ)"
            ],
            [
              "รองรับ guest",
              "ไม่ใช่จุดประสงค์หลัก",
              "รองรับ unauthenticated (guest) role"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "flow เมื่อใช้ร่วมกัน"
        },
        {
          "type": "bulletList",
          "items": [
            "1. User login ที่ **CUP** (หรือผ่าน social/SAML) → ได้ **JWT token**",
            "2. แอปส่ง JWT นั้นเป็น login ให้ **Identity Pool**",
            "3. CIP เรียก **STS AssumeRoleWithWebIdentity** → ได้ **temporary AWS credentials**",
            "4. แอปใช้ credentials เข้าถึง AWS resources (เช่น S3, DynamoDB) ตาม IAM role"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "สรุปสั้น: **CUP จัดการว่า user เป็นใคร, CIP จัดการว่า user ทำอะไรกับ AWS ได้บ้าง** ทั้งสองทำงานต่อกันเป็น authentication-to-authorization pipeline"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "แอปพลิเคชันต้องการให้ผู้ใช้ลงทะเบียนและล็อกอินด้วย username/password โดยไม่ต้องดูแล server เอง และต้องการ JWT token เพื่อยืนยันตัวตน ควรใช้บริการใด?",
      "options": [
        "Cognito Identity Pools",
        "AWS IAM Users",
        "Cognito User Pools",
        "STS GetSessionToken"
      ],
      "answerIndex": 2,
      "explanation": "Cognito User Pools (CUP) คือ serverless user directory ที่จัดการ sign-up/sign-in และออก JWT tokens (ID/Access/Refresh) ส่วน Identity Pools มีหน้าที่แลก token เป็น temporary AWS credentials ไม่ใช่จัดการ login โดยตรง"
    },
    {
      "q": "หลังจาก User Pool authenticate สำเร็จ แอปต้องการ temporary AWS credentials เพื่อให้ user เข้าถึง S3 bucket โดยตรง ควรทำอย่างไร?",
      "options": [
        "ใช้ ID token เรียก S3 API ได้เลย",
        "แลก token ผ่าน Cognito Identity Pool เพื่อรับ credentials จาก STS",
        "สร้าง IAM User ให้ทุกคน",
        "ใช้ Access token เป็น AWS Access Key"
      ],
      "answerIndex": 1,
      "explanation": "Identity Pools (Federated Identities) รับ token จาก identity provider (เช่น CUP) แล้วแลกเป็น temporary AWS credentials ผ่าน STS (AssumeRoleWithWebIdentity) เพื่อเข้าถึง AWS resources โดยตรง JWT token จาก CUP เองใช้เรียก AWS API ไม่ได้"
    },
    {
      "q": "token ใดของ Cognito User Pool ที่มีอายุยาวที่สุดและใช้สำหรับขอ token ใหม่โดยไม่ต้อง login ซ้ำ?",
      "options": [
        "Refresh token",
        "ID token",
        "Access token",
        "Session token"
      ],
      "answerIndex": 0,
      "explanation": "Refresh token มีอายุยาวที่สุด (ตั้งได้สูงสุดถึง 10 ปี ดีฟอลต์ 30 วัน) ใช้สำหรับขอ ID/Access token ใหม่ ส่วน ID และ Access token ดีฟอลต์มีอายุสั้น (1 ชั่วโมง)"
    },
    {
      "q": "ต้องการให้ user login ผ่าน Google และ Facebook โดยไม่เก็บ password ใน directory ของตัวเอง ควรตั้งค่าอะไรใน CUP?",
      "options": [
        "เปิด MFA",
        "ตั้งค่า Identity Providers แบบ social federation",
        "ใช้ Cognito Sync",
        "สร้าง Lambda authorizer"
      ],
      "answerIndex": 1,
      "explanation": "CUP รองรับ federation กับ social IdPs (Google, Facebook, Amazon, Apple), OIDC และ SAML ผ่านการตั้งค่า Identity Providers ทำให้ user login ด้วย external IdP โดย CUP ทำหน้าที่เป็น broker"
    },
    {
      "q": "ต้องการ validate JWT token จาก Cognito User Pool ที่ API Gateway โดยไม่ต้องเขียน custom code ควรใช้ authorizer แบบใด?",
      "options": [
        "Lambda authorizer (custom)",
        "IAM authorizer",
        "Resource policy",
        "Cognito User Pools authorizer"
      ],
      "answerIndex": 3,
      "explanation": "API Gateway มี Cognito User Pools authorizer ในตัว ที่ validate JWT token (ID token) ให้อัตโนมัติโดยไม่ต้องเขียน Lambda เอง เป็นวิธีที่ง่ายที่สุดในการป้องกัน API ด้วย CUP"
    },
    {
      "q": "ต้องการรันโค้ดเพื่อ validate หรือแก้ไขข้อมูลผู้ใช้ก่อนยืนยันการสมัครสมาชิก (sign-up) ควรใช้ฟีเจอร์ใดของ CUP?",
      "options": [
        "Cognito Sync",
        "Identity Pool role mapping",
        "Hosted UI",
        "Lambda triggers"
      ],
      "answerIndex": 3,
      "explanation": "Lambda triggers ของ CUP (เช่น Pre Sign-up, Pre Authentication, Post Confirmation, Custom Message, Pre Token Generation) ให้รันโค้ดในจังหวะต่างๆ ของ authentication flow เพื่อ customize หรือ validate ข้อมูล"
    },
    {
      "q": "ใน Identity Pool ต้องการให้ user เข้าถึงเฉพาะ S3 prefix ที่ตรงกับ identity ของตัวเองเท่านั้น ควรใช้อะไรใน IAM policy?",
      "options": [
        "ใช้ wildcard ทั้ง bucket",
        "ใช้ policy variable ${cognito-identity.amazonaws.com:sub}",
        "สร้าง role แยกทุก user",
        "ใช้ aws:username"
      ],
      "answerIndex": 1,
      "explanation": "Identity Pool รองรับ IAM policy variables เช่น ${cognito-identity.amazonaws.com:sub} เพื่อจำกัดการเข้าถึง resource เฉพาะของ identity นั้นๆ (fine-grained access) โดยไม่ต้องสร้าง role ต่อ user"
    },
    {
      "q": "แอปต้องการให้ผู้ใช้ที่ยังไม่ login (guest) เข้าถึงข้อมูลสาธารณะใน AWS ได้แบบจำกัด ควรตั้งค่าอะไรใน Identity Pool?",
      "options": [
        "Authenticated role เท่านั้น",
        "ปิดการใช้งาน Identity Pool",
        "Unauthenticated (guest) role",
        "ใช้ Refresh token"
      ],
      "answerIndex": 2,
      "explanation": "Identity Pool รองรับทั้ง authenticated และ unauthenticated (guest) identities โดยกำหนด IAM role แยกกัน guest role ให้สิทธิ์จำกัดสำหรับ user ที่ยังไม่ได้ login"
    },
    {
      "q": "ข้อใดอธิบายความแตกต่างหลักระหว่าง Cognito User Pools และ Identity Pools ได้ถูกต้องที่สุด?",
      "options": [
        "CUP ออก AWS credentials, CIP ออก JWT",
        "ทั้งสองทำงานเหมือนกัน",
        "CUP เป็น user directory + authentication, CIP แลก identity เป็น AWS credentials",
        "CIP จัดการ password, CUP จัดการ federation เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "CUP = authentication / user directory ออก JWT tokens. CIP = authorization สำหรับเข้า AWS resources โดยแลก identity (จาก CUP หรือ IdP อื่น) เป็น temporary AWS credentials ผ่าน STS มักใช้ร่วมกันเป็น chain"
    },
    {
      "q": "ต้องการหน้า login/sign-up สำเร็จรูปที่ AWS host ให้โดยไม่ต้องสร้าง UI เอง ควรใช้อะไร?",
      "options": [
        "Lambda trigger",
        "Identity Pool console",
        "Hosted UI ของ CUP",
        "STS endpoint"
      ],
      "answerIndex": 2,
      "explanation": "CUP มี Hosted UI เป็นหน้าเว็บ login/sign-up สำเร็จรูปที่ปรับแต่ง logo/CSS และ custom domain ได้ รองรับ social/SAML/OIDC federation ในตัว ลดงานสร้าง frontend authentication"
    },
    {
      "q": "Application Load Balancer (ALB) ต้องการ authenticate user ก่อนส่ง request ไป target ควร integrate กับอะไร?",
      "options": [
        "Identity Pool โดยตรง",
        "STS",
        "Cognito User Pool ผ่าน authenticate-cognito action",
        "Cognito Sync"
      ],
      "answerIndex": 2,
      "explanation": "ALB รองรับการ offload authentication ผ่าน listener rule action 'authenticate-cognito' ที่เชื่อมกับ CUP (หรือ OIDC IdP) โดยตรง user จะถูก redirect ไป login ก่อนเข้าถึง backend"
    },
    {
      "q": "token ใดของ CUP ที่ควรใช้ในการเรียก Resource Server / API ที่มี OAuth 2.0 scopes?",
      "options": [
        "ID token",
        "Refresh token",
        "SAML assertion",
        "Access token"
      ],
      "answerIndex": 3,
      "explanation": "Access token ใช้สำหรับ authorize การเข้าถึง resources/scopes (OAuth 2.0) ส่วน ID token ใช้สำหรับ identity ของ user (มี claims เช่น email) แม้ API Gateway CUP authorizer มักรับ ID token แต่ในบริบท OAuth scopes จะใช้ Access token"
    },
    {
      "q": "app client ใน CUP มีหน้าที่หลักคืออะไร?",
      "options": [
        "เก็บข้อมูล user",
        "กำหนด config การเข้าถึง User Pool ของแต่ละแอป เช่น token expiry, allowed OAuth flows",
        "สร้าง AWS credentials",
        "sync ข้อมูลข้ามอุปกรณ์"
      ],
      "answerIndex": 1,
      "explanation": "App client เป็น entity ที่ representing แอปที่เชื่อมกับ User Pool กำหนด config เช่น token validity, allowed OAuth flows/scopes, callback URLs, และ client secret (สำหรับ server-side app)"
    },
    {
      "q": "องค์กรใช้ Active Directory และต้องการให้พนักงาน login เข้าแอปด้วย corporate credentials ผ่าน Cognito ควรตั้งค่า federation แบบใด?",
      "options": [
        "Social federation",
        "Guest access",
        "SAML 2.0 federation",
        "Cognito Sync"
      ],
      "answerIndex": 2,
      "explanation": "สำหรับ corporate directory (เช่น ADFS, Okta) ที่รองรับ SAML 2.0 ให้ตั้งค่า SAML federation ใน CUP เพื่อให้พนักงาน SSO ด้วย corporate credentials"
    },
    {
      "q": "เมื่อ Identity Pool มีหลาย IdP และต้องการเลือก IAM role ตาม claim ใน token (เช่น group) ควรใช้อะไร?",
      "options": [
        "Policy variables เท่านั้น",
        "Role mapping (rules-based หรือ token-based)",
        "สร้าง Identity Pool หลายอัน",
        "ใช้ Hosted UI"
      ],
      "answerIndex": 1,
      "explanation": "Identity Pool รองรับ role mapping ที่เลือก IAM role ได้จาก rules-based (ตาม claim values) หรือใช้ cognito:roles/cognito:preferred_role claim (token-based) ทำให้ assign role ต่างกันตาม attribute ของ user"
    },
    {
      "q": "ต้องการบังคับให้ user ทุกคนตั้ง password อย่างน้อย 8 ตัวอักษร มีตัวเลขและตัวพิมพ์ใหญ่ ควรตั้งค่าที่ไหน?",
      "options": [
        "Identity Pool role",
        "Password policy ใน User Pool",
        "Lambda authorizer",
        "STS policy"
      ],
      "answerIndex": 1,
      "explanation": "CUP มี password policy ที่กำหนดความยาวขั้นต่ำและประเภทตัวอักษร (uppercase, lowercase, number, special) ได้ในระดับ User Pool"
    },
    {
      "q": "flow การทำงานเมื่อใช้ CUP + CIP ร่วมกันเรียงลำดับอย่างไร?",
      "options": [
        "CIP ออก JWT → CUP แลกเป็น credentials",
        "CIP login → CUP authorize",
        "STS → CUP → CIP",
        "User login ที่ CUP ได้ JWT → ส่ง JWT ให้ CIP → CIP แลกเป็น AWS credentials ผ่าน STS"
      ],
      "answerIndex": 3,
      "explanation": "flow มาตรฐาน: user authenticate ที่ CUP ได้ JWT token → แอปส่ง token นั้นเป็น login ให้ Identity Pool → CIP เรียก STS AssumeRoleWithWebIdentity → ได้ temporary AWS credentials เพื่อเข้าถึง AWS resources"
    },
    {
      "q": "ต้องการเพิ่มความปลอดภัยให้ login ของ CUP ด้วยรหัส OTP จาก SMS หรือ TOTP app ควรเปิดใช้อะไร?",
      "options": [
        "MFA (Multi-Factor Authentication)",
        "Password policy",
        "Refresh token rotation",
        "Guest access"
      ],
      "answerIndex": 0,
      "explanation": "CUP รองรับ MFA ทั้งแบบ SMS และ TOTP (software token) สามารถตั้งเป็น optional หรือ required เพื่อเพิ่ม security layer ในการ login"
    },
    {
      "q": "แอป mobile ต้องการ access DynamoDB table โดยให้แต่ละ user เห็นเฉพาะ items ของตัวเอง วิธีที่ปลอดภัยและ scalable ที่สุดคือ?",
      "options": [
        "ใช้ Identity Pool credentials + IAM policy ด้วย dynamodb LeadingKeys condition และ policy variable",
        "ฝัง IAM access key ในแอป",
        "สร้าง IAM user ต่อ user",
        "ใช้ ID token เรียก DynamoDB โดยตรง"
      ],
      "answerIndex": 0,
      "explanation": "วิธีปลอดภัยคือใช้ temporary credentials จาก Identity Pool + IAM policy ที่ใช้ condition dynamodb:LeadingKeys ร่วมกับ policy variable ${cognito-identity.amazonaws.com:sub} เพื่อจำกัด row-level access ห้ามฝัง long-term key ในแอป"
    },
    {
      "q": "ข้อใดเป็นกับดักข้อสอบที่พบบ่อยเกี่ยวกับ Cognito?",
      "options": [
        "CUP ออก temporary AWS credentials โดยตรง",
        "CIP เป็น user directory สำหรับ sign-up/sign-in",
        "CUP ออก JWT ส่วน CIP ออก AWS credentials",
        "Cognito Sync เป็นบริการที่แนะนำให้ใช้"
      ],
      "answerIndex": 2,
      "explanation": "กับดักที่พบบ่อยคือสับสนหน้าที่: CUP = authentication ออก JWT, CIP = authorization ออก AWS credentials ตัวเลือกอื่นกลับหน้าที่กันหรืออ้างถึงบริการ deprecated (Cognito Sync)"
    },
    {
      "q": "ต้องการให้ผู้ใช้ login ผ่าน Cognito User Pool ที่หน้า Application Load Balancer โดยแอปหลังบ้านไม่ต้องเขียนโค้ด login ต้องตั้งค่า ALB อย่างไร?",
      "options": [
        "ใช้ listener rule action authenticate-cognito บน HTTPS listener แล้ว forward ไป target group",
        "ใช้ authenticate-cognito บน HTTP listener พอ",
        "ติดตั้ง Lambda authorizer ที่ ALB",
        "ใช้ Identity Pool เป็น listener action"
      ],
      "answerIndex": 0,
      "explanation": "authenticate-cognito และ authenticate-oidc รองรับเฉพาะ HTTPS listener ต้องมี User Pool, app client (client secret + authorization code grant) และ User Pool domain พร้อม callback URL https://<ALB DNS>/oauth2/idpresponse. Lambda authorizer เป็นของ API Gateway."
    },
    {
      "q": "ALB ที่ตั้ง authenticate-cognito ส่งข้อมูล user ไปให้ target ใน header ใดที่เป็น JWT ซึ่ง ALB เซ็นให้ และต้อง verify ก่อนใช้งาน?",
      "options": [
        "x-amzn-oidc-identity",
        "x-amzn-oidc-accesstoken",
        "x-amzn-oidc-data",
        "Authorization"
      ],
      "answerIndex": 2,
      "explanation": "x-amzn-oidc-data คือ user claims ในรูป JWT เซ็นด้วย ES256 โดย ALB (ตรวจ signer = ARN ของ ALB และดึง public key จาก endpoint ของ ELB ตาม region). อีกสอง header เป็น plaintext ที่ไม่ได้เซ็น."
    },
    {
      "q": "SPA ที่เรียก API ผ่าน ALB ซ้ำๆ ต้องการให้ request ที่ยังไม่ login ได้ HTTP 401 แทนการ redirect ไปหน้า login ควรตั้ง OnUnauthenticatedRequest เป็นค่าใด?",
      "options": [
        "authenticate",
        "allow",
        "deny",
        "redirect"
      ],
      "answerIndex": 2,
      "explanation": "deny ตอบ 401 สำหรับ request ที่ไม่มีข้อมูลการ authenticate (authenticate = redirect ไป IdP เป็น default, allow = ส่งต่อโดยไม่มี claims)."
    }
  ],
  "midQuestions": [
    {
      "q": "บริษัทสตาร์ทอัพสร้างแอปมือถือที่ผู้ใช้หลายแสนคนสมัครและล็อกอินด้วย email/password และต้องการจัดการ user directory, password policy และ MFA แบบ serverless ต้องการให้แอปได้รับ token เพื่อยืนยันตัวตน **โดยไม่ต้องดูแล server เอง** ควรเลือกอะไร?",
      "options": [
        "Cognito Identity Pool ซึ่งเก็บ user directory และออก JWT ให้แอปโดยตรง",
        "Cognito User Pool ซึ่งเป็น user directory ที่ออก JWT หลัง authenticate สำเร็จ",
        "IAM user หนึ่งคนต่อผู้ใช้แอปแต่ละคน พร้อมกำหนด password policy ผ่าน IAM",
        "AWS Directory Service Simple AD บน EC2 ที่ทีมต้อง patch และดูแลเอง"
      ],
      "answerIndex": 1,
      "explanation": "**Cognito User Pool** คือ serverless user directory ที่จัดการ sign-up/sign-in, password policy, MFA และออก **JWT** หลัง authenticate · Identity Pool ไม่เก็บ user และไม่ออก JWT แต่แลก token เป็น AWS credentials · IAM user ออกแบบสำหรับคนในองค์กรระดับหลักร้อย ไม่เหมาะกับผู้ใช้นับแสน · Simple AD ต้องมี infrastructure ให้ดูแล ขัดกับ serverless"
    },
    {
      "q": "แอปมือถือของบริษัทให้ผู้ใช้ที่ล็อกอินแล้วอัปโหลดรูปไปที่ S3 bucket ของตัวเองโดยตรงจาก client ทีมต้องการให้ client ได้สิทธิ์เข้าถึง S3 แบบชั่วคราว **โดยไม่ฝัง access key ถาวรในแอป** ควรใช้อะไร?",
      "options": [
        "Cognito User Pool ออก access token แล้วให้แอปแนบ token นั้นเรียก S3 PutObject API ได้โดยตรง",
        "สร้าง IAM user กลางหนึ่งคนแล้วเก็บ access key ไว้ใน environment ของแอปมือถือ",
        "Cognito Identity Pool แลก token ของผู้ใช้เป็น temporary AWS credentials ผ่าน STS",
        "ใช้ AWS IAM Identity Center ออก credentials ให้ผู้ใช้แอปมือถือของลูกค้า"
      ],
      "answerIndex": 2,
      "explanation": "**Identity Pool** แลก identity (เช่น JWT จาก User Pool) เป็น **temporary credentials ผ่าน STS** ตาม IAM role ที่กำหนด จึงเข้า S3 ตรงได้โดยไม่มี key ถาวร · JWT จาก User Pool **ไม่ใช่ AWS credentials** เรียก S3 ตรงไม่ได้ · key ถาวรในแอปไม่ปลอดภัยและขัดโจทย์ · IAM Identity Center ออกแบบสำหรับ workforce ไม่ใช่ผู้ใช้แอปของลูกค้า"
    },
    {
      "q": "นักพัฒนาต้องการให้ผู้ใช้ล็อกอินผ่าน Cognito User Pool แล้วเรียก DynamoDB ตรงจากเบราว์เซอร์ ทีมเขียน flow ไว้ 4 ขั้นตอน ข้อใดเรียงลำดับ **ถูกต้อง**?",
      "options": [
        "ล็อกอินกับ Identity Pool ได้ JWT, ส่ง JWT ให้ User Pool, User Pool เรียก STS, ใช้ credentials เรียก DynamoDB",
        "ล็อกอินกับ User Pool ได้ JWT, ส่ง JWT ให้ DynamoDB ตรง, DynamoDB เรียก STS, ใช้ credentials เรียก DynamoDB",
        "ล็อกอินกับ User Pool ได้ AWS credentials, ส่ง credentials ให้ Identity Pool, Identity Pool ออก JWT, เรียก DynamoDB ด้วย JWT",
        "ล็อกอินกับ User Pool ได้ JWT, ส่ง JWT ให้ Identity Pool, Identity Pool เรียก STS, ใช้ temporary credentials เรียก DynamoDB"
      ],
      "answerIndex": 3,
      "explanation": "ลำดับที่ถูกคือ **User Pool (authentication, ได้ JWT) → Identity Pool (รับ JWT) → STS AssumeRoleWithWebIdentity (ได้ temporary credentials) → เรียก AWS resource** · Identity Pool ไม่ใช่ตัวที่ออก JWT และ User Pool ไม่เรียก STS ให้ · DynamoDB ไม่รับ JWT ตรง ๆ และไม่เรียก STS ให้ client · User Pool ออก JWT ไม่ใช่ AWS credentials"
    },
    {
      "q": "ทีมพัฒนา web app ต้องการให้ผู้ใช้เข้า S3 ได้เฉพาะ prefix ของตัวเอง เช่น `my-bucket/<identity-id>/*` โดย **ไม่สร้าง IAM role ต่อผู้ใช้** และ role เดียวต้องใช้ได้กับผู้ใช้ทุกคน ควรทำอย่างไร?",
      "options": [
        "ใช้ IAM policy variable `${cognito-identity.amazonaws.com:sub}` ใน Resource ของ role ที่ผูกกับ Identity Pool",
        "สร้าง S3 bucket policy แยกต่อผู้ใช้หนึ่ง statement โดยเขียน principal เป็น Cognito username ของแต่ละคน",
        "ใช้ Rules-based role mapping สร้าง IAM role ใหม่ให้ผู้ใช้ทุกคนที่สมัครเข้ามา",
        "ใส่ `${aws:username}` ใน Resource ของ policy เพื่ออ้างถึงชื่อ Cognito user"
      ],
      "answerIndex": 0,
      "explanation": "**IAM policy variable `${cognito-identity.amazonaws.com:sub}`** จะถูกแทนด้วย identity id ของผู้ใช้ตอน evaluate ทำให้ role เดียว จำกัดสิทธิ์ราย prefix ได้ (DynamoDB ใช้ `dynamodb:LeadingKeys`) · bucket policy ต่อผู้ใช้จัดการยากและไม่ scale · role mapping เลือก role ตาม claim ไม่ได้ทำ per-user ใน role เดียว · `aws:username` ใช้กับ IAM user ไม่ใช่ Cognito identity"
    },
    {
      "q": "แอปแสดงเนื้อหาสาธารณะบางส่วนให้ผู้เยี่ยมชมที่ยังไม่ล็อกอิน โดยต้องอ่านไฟล์จาก S3 ได้ แต่ผู้ใช้ที่ล็อกอินแล้วต้องเขียนได้ด้วย ต้องการให้ผู้ใช้ทั้งสองกลุ่มได้สิทธิ์ต่างกัน **ใน Identity Pool เดียวกัน** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิดเฉพาะ authenticated identities แล้วใช้ IAM role เดียวที่อนุญาตทั้งอ่านและเขียน S3 ให้ทุกคน",
        "เปิด unauthenticated identities และกำหนด IAM role แยกสำหรับ guest กับ authenticated",
        "เปิดเฉพาะ authenticated identities แล้วสร้างบัญชี guest ร่วมใน User Pool ให้ผู้เยี่ยมชมล็อกอิน",
        "ใช้ User Pool ออก JWT ให้ผู้เยี่ยมชม แล้วเรียก S3 ตรงด้วย token นั้น"
      ],
      "answerIndex": 1,
      "explanation": "Identity Pool รองรับ **unauthenticated (guest) identities** ได้ role จำกัดสิทธิ์ และ **authenticated** ได้ role ที่สิทธิ์มากกว่า ในพูลเดียวกัน · role เดียวทั้งสองกลุ่มทำให้ guest เขียนได้ ผิด least privilege · บัญชี guest ร่วมใน User Pool ยังได้ authenticated role เดียวกัน จึงแยกสิทธิ์ไม่ได้ · JWT เรียก S3 ตรงไม่ได้ และผู้เยี่ยมชมไม่ได้ authenticate กับ User Pool"
    },
    {
      "q": "บริษัทต้องการให้ผู้ใช้ใน Identity Pool ได้ IAM role ต่างกันตามค่า claim ใน token เช่น ถ้า email มี `@admin.com` ให้ได้ admin role นอกนั้นได้ role ปกติ **โดยไม่เขียนโค้ดเลือก role เอง** ควรใช้อะไร?",
      "options": [
        "Pre Token Generation Lambda trigger ที่เขียนโค้ดสลับ role ให้ Identity Pool",
        "ตั้ง default authenticated role เป็น admin แล้วใช้ S3 bucket policy จำกัดผู้ใช้ปกติ",
        "Rules-based role mapping ของ Identity Pool ที่จับคู่ค่า claim กับ IAM role",
        "ใช้ Cognito Hosted UI กำหนด IAM role ต่อกลุ่มผู้ใช้ในหน้า sign-in"
      ],
      "answerIndex": 2,
      "explanation": "**Rules-based role mapping** เลือก IAM role ตามค่า claim ใน token (match type Equals, NotEqual, StartsWith, Contains) ได้ในการตั้งค่า Identity Pool ไม่ต้องเขียนโค้ด · Pre Token Generation ต้องเขียนโค้ดเพื่อแก้ claim ซึ่งขัดโจทย์ · default role เป็น admin เป็นการให้สิทธิ์เกินจำเป็น · Hosted UI ใช้จัดหน้า login ไม่ได้กำหนด role"
    },
    {
      "q": "ทีมต้องการเพิ่ม custom claim เช่น `department` และ `tenant_id` ลงใน ID token ที่ Cognito User Pool ออกให้ผู้ใช้ทุกครั้งที่ล็อกอิน ข้อมูลอยู่ใน DynamoDB และต้องการทำ **ฝั่ง User Pool โดยไม่แก้ client app** ควรใช้อะไร?",
      "options": [
        "Post Confirmation Lambda trigger ที่เขียน claim ลง token หลังผู้ใช้ยืนยันบัญชี",
        "Custom Message Lambda trigger ที่แทรก claim ลงในข้อความ verification",
        "Pre Sign-up Lambda trigger ที่ดึงข้อมูลจาก DynamoDB มาใส่ใน token ตอนสมัคร",
        "Pre Token Generation Lambda trigger ที่ดึงข้อมูลจาก DynamoDB แล้วเพิ่ม claim"
      ],
      "answerIndex": 3,
      "explanation": "**Pre Token Generation** ทำงานก่อนออก token และเพิ่ม/แก้ claim ได้ จึงเหมาะกับโจทย์นี้ · Post Confirmation ทำงานหลังยืนยันบัญชีแค่ครั้งเดียว ไม่ได้แก้ token ที่ออกทุกครั้ง · Custom Message ปรับข้อความ verification/MFA เท่านั้น · Pre Sign-up ใช้ validate ก่อนสมัคร ไม่ได้ออก token"
    },
    {
      "q": "บริษัทมีฐานผู้ใช้เดิมในระบบฐานข้อมูลเก่านับล้านคน และต้องการย้ายมาใช้ Cognito User Pool โดย **ไม่ให้ผู้ใช้ต้อง reset password** และไม่ต้อง import ทั้งหมดล่วงหน้า ควรใช้อะไร?",
      "options": [
        "Migrate User Lambda trigger ที่ตรวจสอบกับระบบเดิมแล้วสร้างผู้ใช้ใน User Pool ตอนล็อกอิน",
        "Pre Authentication Lambda trigger ที่ import ผู้ใช้ทั้งหมดจากฐานข้อมูลเดิมเข้า User Pool ครั้งเดียว",
        "Post Authentication Lambda trigger ที่คัดลอก password hash ของผู้ใช้เข้า User Pool",
        "Custom Message Lambda trigger ที่ส่งอีเมลให้ผู้ใช้ตั้งรหัสผ่านใหม่ทุกคน"
      ],
      "answerIndex": 0,
      "explanation": "**Migrate User trigger** ย้ายผู้ใช้แบบ on-the-fly: ตอนล็อกอินครั้งแรกจะตรวจกับ directory เดิมแล้วสร้างผู้ใช้ใน User Pool โดยไม่ต้อง reset password · Pre Authentication ใช้ validate ก่อน login ไม่ใช่ย้ายผู้ใช้ · Post Authentication ทำงานหลัง login สำเร็จ ไม่สามารถนำ hash เข้ามาได้ · Custom Message ขัดกับโจทย์เพราะบังคับ reset password"
    },
    {
      "q": "ทีมความปลอดภัยต้องการให้ Cognito User Pool ตรวจพบพฤติกรรมล็อกอินผิดปกติ เช่น ล็อกอินจากประเทศที่ไกลผิดปกติ และสั่งให้ผู้ใช้ยืนยัน MFA เพิ่มเฉพาะกรณีเสี่ยง **โดยไม่เขียนโค้ดตรวจเอง** ควรเปิดใช้อะไร?",
      "options": [
        "Pre Authentication Lambda trigger ที่ตรวจ IP และตำแหน่งเองด้วยโค้ด แล้วบังคับ MFA กับผู้ใช้ทุกครั้งที่ล็อกอิน",
        "Adaptive authentication ที่ประเมิน risk score แล้ว Allow, Optional MFA, Require MFA หรือ Block",
        "ตั้ง password policy ให้ซับซ้อนขึ้นและหมดอายุทุก 30 วันสำหรับทุกบัญชี",
        "เปิด AWS WAF rate-based rule เพื่อปิดกั้นผู้ใช้จากประเทศที่ไม่คุ้นเคย"
      ],
      "answerIndex": 1,
      "explanation": "**Adaptive authentication** (threat protection ในแผน Plus เดิมเรียก Advanced Security) ให้ risk score จาก IP, device และพฤติกรรมล็อกอิน แล้วตอบสนองได้ 4 แบบ: **Allow, Optional MFA, Require MFA, Block** โดยไม่ต้องเขียนโค้ด · Pre Authentication trigger ต้องเขียนโค้ดเองซึ่งขัดโจทย์ · password policy ไม่ได้ตรวจพฤติกรรมเสี่ยง · WAF rate-based rule จำกัดอัตรา request ไม่ได้ประเมินความเสี่ยงล็อกอินรายผู้ใช้"
    },
    {
      "q": "ทีมต้องการเรียก REST API บน API Gateway ที่ป้องกันด้วย Cognito โดย client ส่ง token มาใน header ต้องการ validate JWT ของ User Pool **โดยไม่ต้องเขียนและดูแลโค้ด authorizer** ควรเลือกแบบใด?",
      "options": [
        "Lambda authorizer แบบ TOKEN ที่ตรวจลายเซ็น JWT ด้วยโค้ดของทีมเอง",
        "IAM authorization (SigV4) โดยให้ client เซ็น request ด้วย access key ของตน",
        "Cognito User Pools authorizer ที่ติดมากับ API Gateway",
        "API key และ usage plan ที่ออกให้ผู้ใช้แต่ละคนเพื่อระบุตัวตน"
      ],
      "answerIndex": 2,
      "explanation": "**Cognito User Pools authorizer** validate JWT จาก User Pool ได้ในตัว ไม่ต้องเขียน Lambda · Lambda authorizer ทำได้แต่ต้องเขียน/ดูแลโค้ดเอง ขัดโจทย์ · IAM (SigV4) ต้องใช้ AWS credentials ไม่ใช่ JWT · API key ใช้ควบคุม usage/throttle ไม่ใช่กลไก authentication ผู้ใช้"
    },
    {
      "q": "ทีมมี web app หลัง Application Load Balancer และต้องการให้ผู้ใช้ล็อกอินผ่าน Cognito User Pool ก่อนถึง EC2 backend โดย **backend ไม่ต้องเขียนโค้ด login เอง** ควรตั้งค่า ALB อย่างไร?",
      "options": [
        "เพิ่ม action authenticate-cognito บน HTTP listener พอร์ต 80 แล้วตามด้วย forward",
        "เพิ่ม action authenticate-cognito บน HTTPS listener โดยไม่ต้องมี action อื่นตามหลัง",
        "ตั้ง ALB เป็น Network Load Balancer ที่ใช้ TLS listener แล้วเพิ่ม action authenticate-cognito ใน rule",
        "เพิ่ม action authenticate-cognito บน HTTPS listener rule แล้วตามด้วย forward ไป target group"
      ],
      "answerIndex": 3,
      "explanation": "ALB ทำ authentication ด้วย action **`authenticate-cognito`** ตามด้วย `forward` (ต้องมี action ถัดไป) และ **ต้องใช้ HTTPS listener** · HTTP listener ใช้ไม่ได้ · authenticate-cognito เพียงอย่างเดียวไม่มีที่ส่ง request ต่อ · `authenticate-oidc` ใช้กับ IdP แบบ OIDC ทั่วไป ส่วน User Pool ใช้ authenticate-cognito โดยตรง · authentication action เป็นฟีเจอร์ของ ALB ไม่ใช่ NLB"
    },
    {
      "q": "ทีมตั้งค่า ALB `authenticate-cognito` แล้วแต่ผู้ใช้ล็อกอินแล้ว redirect กลับมาไม่สำเร็จ ตรวจพบว่า Cognito app client ยังไม่ได้ตั้ง callback URL ของ ALB ต้องแก้โดย **ไม่เปลี่ยน architecture** ควรเพิ่ม callback URL ใดใน app client?",
      "options": [
        "`https://<ALB DNS หรือ CNAME>/oauth2/idpresponse` (ตัวพิมพ์เล็ก)",
        "`https://<ALB DNS หรือ CNAME>/callback` ตามที่ Hosted UI ใช้ทั่วไปทุกกรณี",
        "`http://<ALB DNS หรือ CNAME>/oauth2/idpresponse` บน HTTP listener พอร์ต 80",
        "`https://<User Pool domain>/login` ซึ่งเป็นหน้า Hosted UI ของ User Pool"
      ],
      "answerIndex": 0,
      "explanation": "ALB ต้องการ callback URL **`https://<ALB DNS หรือ CNAME>/oauth2/idpresponse`** (ตัวพิมพ์เล็กทั้งหมด) ใน app client · `/callback` ไม่ใช่ path ที่ ALB ใช้ · HTTP ใช้ไม่ได้เพราะต้อง HTTPS listener · URL ของ Hosted UI คือหน้า login ไม่ใช่ปลายทาง redirect กลับไปยัง ALB"
    },
    {
      "q": "แอปบน ALB เป็น SPA ที่เรียก API ทุกไม่กี่วินาที ถ้า session หมดอายุ ทีมไม่ต้องการให้ ALB redirect ไปหน้า IdP กลางคัน แต่ให้ตอบ error เพื่อให้ JavaScript จัดการ re-login เอง ควรตั้ง `OnUnauthenticatedRequest` เป็นอะไร?",
      "options": [
        "`authenticate` ซึ่ง redirect ผู้ใช้ไป IdP เพื่อ login ใหม่ทุกครั้ง",
        "`deny` ซึ่งตอบ HTTP 401 Unauthorized เมื่อยังไม่ authenticate",
        "`allow` ซึ่งส่ง request ต่อไป backend โดยไม่มี user claims",
        "`redirect` ซึ่ง redirect ไป URL ที่กำหนดแล้วตอบ HTTP 302 เสมอ"
      ],
      "answerIndex": 1,
      "explanation": "**`deny`** ตอบ **401** จึงเหมาะกับ AJAX/SPA ที่ต้องการจัดการ re-login เอง · `authenticate` (ค่า default) redirect ไป IdP ซึ่งจะรบกวน request แบบ AJAX · `allow` ปล่อย request ผ่านโดยไม่มี claims เหมาะกับหน้าที่เป็นทั้ง public/personalized · `redirect` ไม่ใช่ค่าที่ ALB รองรับสำหรับ OnUnauthenticatedRequest"
    },
    {
      "q": "EC2 backend หลัง ALB ที่ใช้ authenticate-cognito ต้องการอ่านข้อมูล claims ของผู้ใช้ และต้อง **ยืนยันว่า claims ไม่ถูกปลอม** ก่อนนำไปใช้ตัดสินสิทธิ์ ควรใช้ header ใดและทำอย่างไร?",
      "options": [
        "อ่าน `x-amzn-oidc-identity` แล้วเชื่อค่า sub ได้ทันทีเพราะ ALB เซ็นกำกับไว้แล้ว",
        "อ่าน `x-amzn-oidc-accesstoken` แล้ว verify ลายเซ็นด้วย public key ของ User Pool",
        "อ่าน `x-amzn-oidc-data` แล้ว verify ลายเซ็น JWT (ES256) และตรวจ signer ให้ตรงกับ ARN ของ ALB",
        "อ่าน `Authorization` header ซึ่ง ALB แนบ ID token ของ User Pool ที่เซ็นด้วย RS256 ไว้ให้ทุก request"
      ],
      "answerIndex": 2,
      "explanation": "`x-amzn-oidc-data` คือ claims ในรูป **JWT ที่ ALB เซ็นด้วย ES256** ต้อง verify signature และตรวจ `signer` ตรงกับ ARN ของ ALB (public key ดึงจาก endpoint ของ ELB) · `x-amzn-oidc-identity` และ `x-amzn-oidc-accesstoken` เป็น plaintext ไม่ได้เซ็นโดย ALB · ALB ไม่ได้ส่ง ID token ใน Authorization header แบบนั้น"
    },
    {
      "q": "ทีมสร้าง SPA ที่ล็อกอินผ่าน Cognito Hosted UI และสร้าง app client ใหม่สำหรับ SPA ซึ่งทำงานบนเบราว์เซอร์ของผู้ใช้ ต้องการเลือกการตั้งค่า **ที่ปลอดภัย** สำหรับ public client ควรทำอย่างไร?",
      "options": [
        "สร้าง client secret แล้วฝังไว้ใน JavaScript bundle ของ SPA เพื่อให้ Hosted UI ยืนยันตัวแอปได้ทุกครั้ง",
        "สร้าง client secret แล้วเก็บใน localStorage ของเบราว์เซอร์เพื่อใช้ตอนขอ token",
        "ใช้ client secret ร่วมกันทุก app client เพื่อไม่ต้องจัดการหลายค่า",
        "ไม่สร้าง client secret สำหรับ app client เพราะ secret ในโค้ดฝั่ง browser ไม่ได้เป็นความลับ"
      ],
      "answerIndex": 3,
      "explanation": "**client secret** ใช้กับ server-side app เท่านั้น — ไม่ควรใช้ใน public client เช่น SPA/mobile เพราะผู้ใช้ดูโค้ดและดึงค่าได้ จึงไม่ใช่ความลับ · การฝังใน bundle หรือเก็บใน localStorage เปิดเผย secret ให้ผู้ใช้ทุกคน · ใช้ secret ร่วมกันหลาย client ยิ่งเพิ่มความเสี่ยงและไม่ได้ช่วยความปลอดภัย"
    },
    {
      "q": "แอปของบริษัทต้องการให้ผู้ใช้ไม่ต้องล็อกอินซ้ำทุกชั่วโมงเมื่อ ID/Access token หมดอายุ โดยแอปจะขอ token ใหม่ให้เองเบื้องหลัง และผู้ใช้ต้องไม่ถูกถามรหัสผ่านอีกเป็นเวลาประมาณ 30 วัน ควรใช้อะไร?",
      "options": [
        "ใช้ refresh token (อายุค่าเริ่มต้น 30 วัน) เพื่อขอ ID และ access token ใหม่",
        "ตั้ง ID token ให้มีอายุเป็นปีเพราะเป็น token เดียวที่ใช้ขอ token ใหม่ได้",
        "เก็บรหัสผ่านของผู้ใช้ไว้ในแอปแล้วล็อกอินใหม่อัตโนมัติทุกชั่วโมงเบื้องหลัง",
        "ใช้ access token ขอ token ชุดใหม่ เพราะ access token มีอายุยาวที่สุดในสามชนิด"
      ],
      "answerIndex": 0,
      "explanation": "**Refresh token** มีอายุยาวที่สุด (ค่าเริ่มต้น **30 วัน** ตั้งได้ถึง 10 ปี) ใช้ขอ ID/Access token ใหม่โดยไม่ต้อง login ซ้ำ · ID token และ access token ค่าเริ่มต้น 1 ชั่วโมง และไม่ใช่ token สำหรับต่ออายุ · เก็บรหัสผ่านในแอปเป็น anti-pattern ด้านความปลอดภัย"
    },
    {
      "q": "บริษัทต้องการให้พนักงานล็อกอินเข้าแอปภายในด้วยบัญชีองค์กรจาก ADFS (SAML 2.0) โดยแอปต้องรับ token รูปแบบเดียวกัน ไม่ว่าผู้ใช้จะมาจาก IdP ไหน และ **ไม่ต้องเขียนโค้ดเชื่อม IdP แต่ละราย** ควรทำอย่างไร?",
      "options": [
        "ให้แอปรับ SAML assertion จาก ADFS เองแล้วแปลงเป็น JWT ด้วยโค้ดของทีม",
        "ตั้ง SAML identity provider ใน Cognito User Pool ให้ User Pool เป็น broker แล้วออก JWT มาตรฐาน",
        "สร้าง IAM user ให้พนักงานทุกคน แล้วให้ล็อกอินผ่าน AWS Management Console",
        "ตั้ง Identity Pool เป็น user directory หลักของพนักงาน แล้วให้ ADFS ออก Cognito JWT ให้แอปเอง"
      ],
      "answerIndex": 1,
      "explanation": "User Pool ทำหน้าที่ **identity broker** รองรับ Social, OIDC และ **SAML 2.0 (เช่น ADFS, Okta)** แล้วออก **JWT มาตรฐานของ Cognito** ให้แอป · เขียนโค้ดเชื่อม IdP เองขัดโจทย์ · IAM user ต่อพนักงานไม่ scale และไม่ใช่การ federate · Identity Pool ไม่ใช่ user directory และ ADFS ไม่ออก JWT ของ Cognito"
    },
    {
      "q": "ทีมใช้ Lambda trigger ของ User Pool ชนิด Pre Sign-up เพื่อตรวจสอบโดเมนอีเมลกับระบบภายนอก แต่พบว่าบางครั้งการสมัครล้มเหลวเพราะ Lambda ทำงานนาน 8 วินาที ต้องแก้ปัญหาโดย **ยังคงตรวจสอบก่อนสมัครได้** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม timeout ของ Lambda เป็น 15 นาทีเพื่อให้ Cognito รอผลการตรวจสอบจากระบบภายนอกได้นานขึ้นตามต้องการ",
        "เปลี่ยน trigger เป็นแบบ asynchronous เพื่อให้ Cognito ไม่ต้องรอผลจากฟังก์ชัน",
        "ปรับให้ฟังก์ชันตอบภายใน 5 วินาที เพราะ Cognito เรียก trigger แบบ synchronous และ timeout ปรับไม่ได้",
        "เปิด Provisioned Concurrency เพื่อให้ Cognito ขยายเวลารอได้เป็น 30 วินาที"
      ],
      "answerIndex": 2,
      "explanation": "Lambda triggers ของ User Pool ถูกเรียกแบบ **synchronous** และต้องตอบ **ภายใน 5 วินาที** (ปรับไม่ได้) จึงต้องทำให้ฟังก์ชันเร็วขึ้น · เพิ่ม Lambda timeout ไม่เปลี่ยนเพดาน 5 วินาทีฝั่ง Cognito · trigger ไม่มีโหมด asynchronous ให้เลือก · Provisioned Concurrency ลด cold start ได้แต่ไม่ขยายเวลารอของ Cognito"
    },
    {
      "q": "ทีมต้องการใช้ custom domain เช่น `login.example.com` กับ Cognito Hosted UI ต้องเตรียม TLS certificate ให้ถูกต้อง โดยทีมทำงานอยู่ใน region ap-southeast-1 ควรออก certificate อย่างไร?",
      "options": [
        "ขอ certificate จาก ACM ใน ap-southeast-1 เพราะ User Pool อยู่ region เดียวกัน",
        "อัปโหลด certificate ไปที่ IAM server certificate store ใน ap-southeast-1",
        "ขอ certificate จาก ACM ใน us-east-1 แล้วติดตั้งบน ALB ที่อยู่หน้า Hosted UI",
        "ขอ certificate จาก ACM ใน us-east-1 แล้วผูกกับ custom domain"
      ],
      "answerIndex": 3,
      "explanation": "Hosted UI custom domain ต้องใช้ **ACM certificate ใน us-east-1** ไม่ว่า User Pool จะอยู่ region ใด · ACM ใน ap-southeast-1 ใช้กับ custom domain ของ Hosted UI ไม่ได้ · IAM certificate store ไม่ใช่วิธีที่ Cognito ใช้ · Hosted UI เป็นบริการที่ AWS host ให้ ไม่ได้ทำงานผ่าน ALB ของทีม"
    },
    {
      "q": "นักพัฒนาเก็บ IAM access key ถาวรของ account ไว้ในโค้ดแอปมือถือเพื่อให้ผู้ใช้อัปโหลดไป S3 ทีมความปลอดภัยสั่งให้แก้ให้ปลอดภัยขึ้นและ **ให้สิทธิ์ตามผู้ใช้แต่ละคนด้วยสิทธิ์ที่จำกัด** ควรเปลี่ยนเป็นอะไร?",
      "options": [
        "ให้ผู้ใช้ล็อกอินแล้วรับ temporary credentials ที่จำกัดสิทธิ์จาก Cognito Identity Pool ผ่าน STS",
        "เปลี่ยน key เป็น access key ของ IAM user ที่มีสิทธิ์ AdministratorAccess แล้วหมุนทุกเดือน",
        "เข้ารหัส access key ด้วย KMS แล้วฝังไว้ในแอปให้แอปถอดรหัสเองตอนใช้งาน",
        "เก็บ access key ไว้ใน SharedPreferences ของแอปที่ผู้ใช้เข้าถึงไม่ได้ตามปกติ"
      ],
      "answerIndex": 0,
      "explanation": "ต้องใช้ **Identity Pool + temporary credentials จาก STS** ที่ผูกกับ IAM role สิทธิ์จำกัด (และใช้ policy variable แยกตามผู้ใช้ได้) · Administrator เกินความจำเป็นและยังเป็น key ถาวร · เข้ารหัสด้วย KMS แต่ฝังในแอปยังต้องถอดรหัส key ได้ จึงไม่แก้ปัญหา · SharedPreferences ไม่ใช่ที่ปลอดภัยสำหรับ secret เพราะแกะ/root อ่านได้"
    },
    {
      "q": "ทีมมี custom login server ของตัวเองที่ยืนยันตัวตนผู้ใช้อยู่แล้ว และต้องการให้ผู้ใช้เหล่านี้ได้ AWS temporary credentials ผ่าน Cognito **โดยไม่ย้ายผู้ใช้เข้า User Pool และไม่ใช้ social/SAML IdP** ควรใช้แนวทางใด?",
      "options": [
        "Cognito Sync ที่ซิงก์ session ของ login server เดิมเข้า Identity Pool ให้อัตโนมัติทุกครั้ง",
        "Developer authenticated identities ใน Identity Pool ที่ใช้ระบบล็อกอินของทีมเป็น provider",
        "Unauthenticated identities ใน Identity Pool แล้วให้ login server ส่ง role ARN มาให้",
        "สร้าง Hosted UI ให้ผู้ใช้เดิมสมัครใหม่ทั้งหมดใน User Pool ก่อนจึงแลก credentials"
      ],
      "answerIndex": 1,
      "explanation": "**Developer authenticated identities** ให้ Identity Pool ใช้ระบบ login ของทีมเองเป็น provider แล้วออก temporary credentials ได้โดยไม่ต้องย้ายผู้ใช้ · Cognito Sync เป็นบริการ sync ข้อมูลผู้ใช้ (deprecated) ไม่ใช่ federation · unauthenticated identity ได้ guest role ไม่แยกตามผู้ใช้ · ให้สมัครใหม่ทั้งหมดขัดโจทย์ที่ไม่ย้ายผู้ใช้"
    },
    {
      "q": "ทีมสร้าง IAM role ให้ Identity Pool แต่ผู้ใช้เรียก AssumeRoleWithWebIdentity แล้วถูกปฏิเสธ ตรวจพบว่า trust policy ของ role ยังไม่ได้ตั้งค่า ควรกำหนด trust policy ให้ role อย่างไรให้ **จำกัดเฉพาะ Identity Pool นี้** ?",
      "options": [
        "Principal เป็น cognito-idp.amazonaws.com, action sts:AssumeRole และเงื่อนไข aud เท่ากับ user pool ID ของแอป",
        "Principal เป็น cognito-identity.amazonaws.com, action sts:AssumeRole และไม่มีเงื่อนไขเพิ่มเติม",
        "Principal เป็น cognito-identity.amazonaws.com, action sts:AssumeRoleWithWebIdentity และเงื่อนไข aud เท่ากับ identity pool ID",
        "Principal เป็น cognito-identity.amazonaws.com, action sts:AssumeRoleWithWebIdentity และเงื่อนไข amr เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "trust policy ต้องให้ **`cognito-identity.amazonaws.com`** assume ผ่าน **`sts:AssumeRoleWithWebIdentity`** พร้อมเงื่อนไข **`aud`** = identity pool ID (และ `amr` = authenticated/unauthenticated) · `cognito-idp` คือ User Pool ซึ่งไม่ assume role แทน Identity Pool · ใช้ `sts:AssumeRole` แบบไม่มีเงื่อนไขไม่ถูกต้องและกว้างเกินไป · เงื่อนไข `amr` อย่างเดียวไม่จำกัดว่าเป็น Identity Pool ตัวใด"
    }
  ],
  "examQuestions": [
    {
      "q": "สตาร์ทอัพสร้างแอปมือถือสำหรับร้านอาหาร ผู้ใช้หลายแสนคนสมัครและล็อกอินด้วย email และ password ทีมต้องการ user directory ที่จัดการ sign-up/sign-in, password policy และ MFA ให้ในตัว และต้องการให้แอปได้รับ token สำหรับยืนยันตัวตนกับ backend API โดย **ไม่ต้องดูแล server หรือ database ของ user เอง** ควรเลือกอะไร?",
      "options": [
        "Cognito User Pool ซึ่งเป็น serverless user directory และออก JWT หลัง authenticate",
        "Cognito Identity Pool ที่เก็บข้อมูลผู้ใช้และออก ID token ให้แอปหลังจากผู้ใช้ล็อกอินสำเร็จ",
        "IAM user หนึ่งคนต่อผู้ใช้แอป พร้อมกำหนด account password policy และบังคับ MFA ผ่าน IAM",
        "AWS Managed Microsoft AD ที่ AWS ดูแล domain controller และให้แอปยืนยันตัวตนผ่าน LDAP"
      ],
      "answerIndex": 0,
      "explanation": "User Pool เป็น serverless user directory ที่จัดการ sign-up/sign-in, password policy, MFA และออก JWT · Identity Pool ไม่ใช่ user directory และไม่ใช่ตัวออก JWT สำหรับ authenticate ผู้ใช้กับ backend API แต่ใช้แลก identity เป็น AWS credentials · IAM user ออกแบบสำหรับคนในองค์กรจำนวนน้อยและไม่ scale ถึงหลายแสน · Managed Microsoft AD เป็น directory สำหรับ Windows/องค์กร มีค่าใช้จ่ายและ overhead สูง ไม่เหมาะกับแอปมือถือที่ต้องการ JWT"
    },
    {
      "q": "แอปมือถือของบริษัทถ่ายภาพให้ผู้ใช้ที่ล็อกอินแล้วอัปโหลดรูปไปยัง S3 bucket โดยตรงจากเครื่อง ผู้ใช้ล็อกอินผ่าน Cognito User Pool อยู่แล้วและแอปมี ID token จาก User Pool อยู่ในมือ ทีมต้องการให้ client ได้สิทธิ์เข้าถึง S3 แบบชั่วคราว **โดยไม่ฝัง access key ถาวรในแอป** ควรทำอย่างไร?",
      "options": [
        "แนบ ID token จาก User Pool ในการเรียก S3 `PutObject` โดยตรง แล้วตั้ง bucket policy ให้เชื่อ token นั้น",
        "ใช้ Cognito Identity Pool แลก token ของผู้ใช้เป็น temporary AWS credentials ผ่าน STS ตาม IAM role ที่กำหนด",
        "สร้าง IAM user กลางหนึ่งคนแล้วเก็บ access key ไว้ใน AWS Secrets Manager ให้แอปดึงตอนเริ่มใช้งาน",
        "ใช้ Cognito Sync เพื่อซิงก์ credentials ไปยังทุกอุปกรณ์ของผู้ใช้ที่ล็อกอินด้วย User Pool เดียวกัน"
      ],
      "answerIndex": 1,
      "explanation": "Identity Pool แลก identity (Identity Pool รับ ID token จาก User Pool) เป็น temporary credentials ผ่าน STS จึงเรียก S3 ได้โดยไม่มี key ถาวร · JWT ไม่ใช่ AWS credentials จึงใช้เซ็น/เรียก S3 โดยตรงไม่ได้ · ดึง key ถาวรของ IAM user กลางจาก Secrets Manager ยังเป็น long-term credentials ที่ client ถือ และผู้ใช้ทุกคนใช้สิทธิ์เดียวกัน · Cognito Sync ใช้ซิงก์ข้อมูลผู้ใช้ (ถูก deprecated แล้ว) ไม่ใช่แจก credentials"
    },
    {
      "q": "นักพัฒนาต้องการให้ผู้ใช้ web app ล็อกอินผ่าน Cognito User Pool แล้วเรียก DynamoDB โดยตรงจากเบราว์เซอร์ด้วย AWS SDK for JavaScript โดยไม่มี backend คั่น ทีมวาง flow ไว้ 4 ขั้นตอน ข้อใดเรียงลำดับ **ถูกต้อง**?",
      "options": [
        "ล็อกอินกับ Identity Pool ได้ JWT, ส่ง JWT ให้ User Pool, User Pool เรียก STS, ใช้ credentials เรียก DynamoDB",
        "ล็อกอินกับ User Pool ได้ JWT, ส่ง JWT ให้ DynamoDB ตรง, DynamoDB เรียก STS ให้, ใช้ credentials ที่ได้เรียก API ต่อ",
        "ล็อกอินกับ User Pool ได้ JWT, ส่ง JWT ให้ Identity Pool, Identity Pool แลก token กับ STS, ใช้ temporary credentials เรียก DynamoDB",
        "ล็อกอินกับ User Pool ได้ AWS credentials, ส่ง credentials ให้ Identity Pool, Identity Pool ออก JWT, เรียก DynamoDB ด้วย JWT"
      ],
      "answerIndex": 2,
      "explanation": "ลำดับที่ถูกต้อง: User Pool (authentication ได้ JWT) → Identity Pool รับ JWT → STS `AssumeRoleWithWebIdentity` ได้ temporary credentials → เรียก AWS resource · Identity Pool ไม่ใช่ตัวออก JWT และ User Pool ไม่เรียก STS ให้ · DynamoDB ไม่รับ JWT ตรงและไม่เรียก STS ให้ client · User Pool ออก JWT ไม่ใช่ AWS credentials และ Identity Pool ไม่ออก JWT"
    },
    {
      "q": "ทีมพัฒนา web app ให้ผู้ใช้อัปโหลดไฟล์ส่วนตัวไปยัง S3 bucket เดียวกัน โดยแต่ละคนต้องเข้าถึงได้เฉพาะ prefix `my-bucket/<identity-id>/*` ของตน ทีมใช้ Cognito Identity Pool อยู่แล้วและต้องการให้ **ใช้ IAM role เดียวสำหรับผู้ใช้ทุกคน** ไม่สร้าง role หรือ policy ต่อผู้ใช้ ควรทำอย่างไร?",
      "options": [
        "ใช้ policy variable `${aws:userid}` ใน Resource ของ role เพราะค่าจะถูกแทนด้วย identity id ของผู้ใช้ Cognito",
        "ใช้ rules-based role mapping สร้าง role ใหม่ให้ผู้ใช้แต่ละคนที่ล็อกอินโดยอัตโนมัติ แล้วระบุ prefix ใน role นั้น",
        "เขียน bucket policy หนึ่ง statement ต่อผู้ใช้ โดยระบุ principal เป็น Cognito username และจำกัด prefix ของตนเอง",
        "ใช้ policy variable `${cognito-identity.amazonaws.com:sub}` ใน Resource ของ role ที่ผูกกับ Identity Pool"
      ],
      "answerIndex": 3,
      "explanation": "`${cognito-identity.amazonaws.com:sub}` ถูกแทนด้วย identity id ของผู้ใช้ตอน evaluate ทำให้ role เดียวจำกัดสิทธิ์ราย prefix ได้ (สำหรับ DynamoDB ใช้ `dynamodb:LeadingKeys`) · `aws:userid` เป็นค่าของ IAM principal/role session ไม่ใช่ identity id ของ Cognito · role mapping เลือก role ตาม claim ไม่ได้สร้าง role รายคนหรือแบ่ง prefix · bucket policy ต่อผู้ใช้ไม่ scale และ principal ของ Identity Pool คือ role ไม่ใช่ username"
    },
    {
      "q": "แอปข่าวออนไลน์มีเนื้อหาสาธารณะที่ผู้เยี่ยมชมที่ยังไม่ล็อกอินต้องอ่านไฟล์จาก S3 ได้ ส่วนสมาชิกที่ล็อกอินแล้วต้องอัปโหลดความคิดเห็นแนบไฟล์ไป S3 ได้ด้วย ทีมใช้ Cognito อยู่แล้วและต้องการให้ผู้ใช้ทั้งสองกลุ่มได้สิทธิ์ต่างกันตาม **หลัก least privilege** ภายใน **Identity Pool เดียวกัน** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด unauthenticated identities และกำหนด IAM role แยกสำหรับ guest (อ่านอย่างเดียว) กับ authenticated (อ่านและเขียน)",
        "เปิดเฉพาะ authenticated identities และใช้ IAM role เดียวที่อนุญาตทั้งอ่านและเขียน S3 แล้วควบคุมการเขียนด้วยโค้ดแอป",
        "สร้าง Identity Pool สองอัน อันแรกสำหรับ guest อันที่สองสำหรับสมาชิก แล้วให้แอปเลือก pool ตามสถานะล็อกอิน",
        "ให้ผู้เยี่ยมชมเข้าผ่าน User Pool ด้วยบัญชี guest ที่แชร์กัน แล้วเรียก S3 ด้วย JWT ที่ได้โดยตรง"
      ],
      "answerIndex": 0,
      "explanation": "Identity Pool รองรับ unauthenticated (guest) identities พร้อม role ที่สิทธิ์จำกัด และ authenticated identities ที่ได้ role สิทธิ์มากกว่าในพูลเดียวกัน · role เดียวที่เขียนได้ทำให้สิทธิ์เกินจำเป็นและอาศัยโค้ดฝั่ง client ซึ่งเชื่อถือไม่ได้ · สอง pool ขัดโจทย์ที่ให้ใช้พูลเดียวและเพิ่มภาระ · JWT เรียก S3 ตรงไม่ได้และบัญชีแชร์ละเมิดหลักความปลอดภัย"
    },
    {
      "q": "บริษัทใช้ Cognito Identity Pool กับผู้ใช้ที่ล็อกอินผ่าน User Pool และต้องการให้ผู้ใช้ได้ IAM role ต่างกันตามค่า claim ใน token เช่น ถ้า email มี `@admin.example.com` ให้ได้ admin role นอกนั้นได้ role ปกติ ทีมต้องการตั้งค่าที่ Identity Pool **โดยไม่เขียนโค้ดเลือก role เอง** ควรใช้อะไร?",
      "options": [
        "Pre Token Generation Lambda trigger ที่ User Pool เพื่อใส่ role ARN ลงใน claim แล้วให้ Identity Pool ใช้ตาม",
        "Rules-based role mapping ของ Identity Pool ที่จับคู่ค่า claim กับ IAM role",
        "Token-based role mapping โดยใช้ claim `cognito:preferred_role` ที่ User Pool ใส่ให้ผู้ใช้ทุกคนอัตโนมัติ",
        "ตั้ง default authenticated role เป็น admin role แล้วใช้ S3 bucket policy จำกัดผู้ใช้ที่ email ไม่ตรงเงื่อนไข"
      ],
      "answerIndex": 1,
      "explanation": "Rules-based role mapping เลือก IAM role จากค่า claim ได้โดยตรงในการตั้งค่า Identity Pool ไม่ต้องเขียนโค้ด (match type: Equals, NotEqual, StartsWith, Contains เช่น Contains กับโดเมนใน email) · Pre Token Generation ต้องเขียน Lambda และต้องตั้ง token-based mapping ร่วมด้วย ซึ่งไม่ใช่ทางที่ไม่ต้องเขียนโค้ด · token-based mapping อาศัย `cognito:roles`/`cognito:preferred_role` ซึ่ง User Pool ตั้งจาก group ของผู้ใช้ ไม่ได้ตั้งตาม email ให้เอง · default role เป็น admin ให้สิทธิ์เกินจำเป็นกับทุกคนก่อน"
    },
    {
      "q": "ทีม SaaS ต้องการเพิ่ม custom claim `department` และ `tenant_id` ลงใน ID token ที่ Cognito User Pool ออกให้ผู้ใช้ทุกครั้งที่ล็อกอิน ข้อมูลของผู้ใช้เก็บอยู่ใน DynamoDB ทีมต้องการทำฝั่ง User Pool เท่านั้น **โดยไม่แก้ client app** และข้อมูลต้องสดทุกครั้งที่ออก token ควรใช้อะไร?",
      "options": [
        "Post Authentication Lambda trigger ที่ดึงข้อมูลจาก DynamoDB แล้วเขียนค่าเป็น custom attribute ของผู้ใช้หลังล็อกอินสำเร็จ",
        "Post Confirmation Lambda trigger ที่ดึงข้อมูลจาก DynamoDB แล้วเขียน claim ลง token หลังผู้ใช้ยืนยันบัญชี",
        "Pre Token Generation Lambda trigger ที่ดึงข้อมูลจาก DynamoDB แล้วเพิ่ม claim ก่อนออก token",
        "Pre Sign-up Lambda trigger ที่ดึงข้อมูลจาก DynamoDB มาใส่ในข้อมูลผู้ใช้ตอนสมัคร"
      ],
      "answerIndex": 2,
      "explanation": "Pre Token Generation ทำงานก่อน Cognito ออก token และเพิ่ม/แก้ claim ได้ จึงให้ข้อมูลสดทุกครั้งโดยไม่แก้ client · Post Authentication ทำงานหลัง token ถูกออกแล้ว แก้ token ของ session นั้นไม่ได้ การเขียน attribute จะมีผลกับ token ครั้งถัดไป ไม่ตรงโจทย์ · Post Confirmation ทำงานครั้งเดียวหลังยืนยันบัญชี · Pre Sign-up ใช้ validate/auto-confirm ตอนสมัครและทำงานก่อนที่ token จะมี"
    },
    {
      "q": "บริษัทมีฐานผู้ใช้ในระบบ authentication เดิมกว่า 2 ล้านบัญชีและต้องการย้ายมาใช้ Cognito User Pool ทีมไม่ต้องการ import ข้อมูลทั้งหมดล่วงหน้า และกำหนดว่า **ผู้ใช้ห้ามต้อง reset password** ระบบเดิมสามารถตรวจ username/password ได้ผ่าน API ภายใน ควรใช้อะไร?",
      "options": [
        "Pre Authentication Lambda trigger ที่เรียก API ระบบเดิมแล้วสร้างผู้ใช้ใน User Pool ผ่าน `AdminCreateUser` พร้อม password เดิม",
        "User Import Job ด้วย CSV ที่มี password hash จากระบบเดิม แล้วให้ผู้ใช้ล็อกอินต่อโดยไม่ต้องรีเซ็ต",
        "Post Authentication Lambda trigger ที่คัดลอกข้อมูลผู้ใช้จากระบบเดิมเข้า User Pool หลังล็อกอินผ่านระบบเดิมสำเร็จ",
        "Migrate User Lambda trigger ที่ตรวจกับระบบเดิมตอนผู้ใช้ล็อกอินครั้งแรก แล้วสร้างผู้ใช้ใน User Pool"
      ],
      "answerIndex": 3,
      "explanation": "Migrate User trigger ย้ายผู้ใช้แบบ on-the-fly: ตอนล็อกอินครั้งแรก Cognito เรียก Lambda ตรวจกับระบบเดิม แล้วสร้างผู้ใช้พร้อม password โดยไม่ต้อง reset · Pre Authentication ใช้ validate ก่อน login และทำงานเมื่อผู้ใช้อยู่ใน pool แล้ว · CSV import นำ password hash เข้าไม่ได้ ผู้ใช้ต้องตั้งรหัสใหม่ และขัดข้อกำหนดไม่ import ล่วงหน้า · Post Authentication ทำงานหลัง login ของ Cognito สำเร็จ ซึ่งผู้ใช้ยังไม่มีใน pool"
    },
    {
      "q": "ทีมความปลอดภัยของแอปธนาคารต้องการให้ Cognito User Pool ตรวจพบพฤติกรรมล็อกอินที่ผิดปกติ เช่น ล็อกอินจากประเทศไกลจากปกติหรือจาก device ใหม่ แล้วขอ MFA เพิ่มเฉพาะกรณีเสี่ยง ผู้ใช้ปกติไม่ควรถูกถาม MFA ทุกครั้ง และทีม **ไม่ต้องการเขียนโค้ดตรวจเอง** ควรเปิดใช้อะไร?",
      "options": [
        "Adaptive authentication ใน Threat protection ที่ประเมิน risk score แล้วตอบสนองอัตโนมัติ เช่น บังคับ MFA หรือ block",
        "Pre Authentication Lambda trigger ที่ตรวจ IP และตำแหน่ง แล้วบังคับ MFA โดยเรียก API ของ Cognito เฉพาะกรณีเสี่ยง",
        "ตั้ง MFA เป็น Required สำหรับทุกผู้ใช้ใน User Pool พร้อม password policy ที่เข้มขึ้นและหมดอายุทุก 30 วัน",
        "เปิด AWS WAF ที่หน้า User Pool endpoint พร้อม geo-match rule เพื่อบล็อกประเทศที่ไม่คุ้นเคย"
      ],
      "answerIndex": 0,
      "explanation": "Adaptive authentication ใน Threat protection (เดิมเรียก Advanced security อยู่ใน Plus feature plan) ประเมิน risk score จาก IP, device และพฤติกรรม แล้วตอบสนองอัตโนมัติ เช่น บังคับ MFA, block หรือแค่บันทึก log โดยไม่ต้องเขียนโค้ด · Pre Authentication ต้องเขียนโค้ดเอง ขัดโจทย์ · MFA Required บังคับทุกคนทุกครั้งกว่าที่ต้องการ และ password policy ไม่ตรวจพฤติกรรมเสี่ยง · WAF geo-match บล็อกตามประเทศแบบตายตัวทั้งหมด ไม่ได้ประเมินความเสี่ยงรายผู้ใช้"
    },
    {
      "q": "ทีมมี REST API บน Amazon API Gateway ที่ให้ผู้ใช้ web app เรียกโดยส่ง token ที่ได้จากการล็อกอินผ่าน Cognito User Pool ใน header `Authorization` ทีมต้องการ validate JWT ของ User Pool ก่อนถึง Lambda backend **โดยไม่ต้องเขียนและดูแลโค้ด authorizer** และไม่ต้องใช้ SigV4 ฝั่ง client ควรเลือกอะไร?",
      "options": [
        "Lambda authorizer แบบ TOKEN ที่ตรวจลายเซ็น JWT ด้วยโค้ดของทีมโดยดึง JWKS ของ User Pool มา verify",
        "Cognito User Pools authorizer ที่ติดมากับ API Gateway",
        "IAM authorization (SigV4) โดยให้ client ได้ credentials ผ่าน Identity Pool แล้วเซ็นทุก request",
        "API key และ usage plan ที่ออกให้ผู้ใช้แต่ละคนเพื่อระบุตัวตนก่อนถึง Lambda backend"
      ],
      "answerIndex": 1,
      "explanation": "Cognito User Pools authorizer validate JWT จาก User Pool ได้ในตัว ไม่ต้องเขียน Lambda · Lambda authorizer ทำได้แต่ต้องเขียน/ดูแลโค้ดเอง ขัดโจทย์ · IAM (SigV4) ต้องใช้ AWS credentials และเพิ่มขั้นตอนฝั่ง client ซึ่งโจทย์ไม่ต้องการ · API key/usage plan ใช้ควบคุม throttle/quota ไม่ใช่ authentication ของผู้ใช้"
    },
    {
      "q": "ทีมมี web application บน EC2 หลัง Application Load Balancer และมี Cognito User Pool สำหรับผู้ใช้อยู่แล้ว ทีมต้องการให้ผู้ใช้ต้องล็อกอินก่อนเข้าถึง backend โดย **backend ไม่ต้องเขียนโค้ด login เอง** และ ALB เป็นผู้จัดการ redirect ไปหน้า login และต้องการใช้ **action type เฉพาะของ Cognito** ควรตั้งค่า ALB อย่างไร?",
      "options": [
        "เพิ่ม action `authenticate-cognito` บน HTTP listener พอร์ต 80 แล้วตามด้วย `forward` และใช้ redirect ของ ALB ไป HTTPS ภายหลัง",
        "เพิ่ม action `authenticate-oidc` ที่ชี้ไป issuer ของ User Pool โดยตรง แล้วตามด้วย `forward` ไป target group",
        "เพิ่ม action `authenticate-cognito` บน HTTPS listener rule แล้วตามด้วย action `forward` ไป target group",
        "เปลี่ยนไปใช้ Network Load Balancer ที่มี TLS listener แล้วเพิ่ม action `authenticate-cognito` ในกฎ listener"
      ],
      "answerIndex": 2,
      "explanation": "ALB ทำ authentication ด้วย action `authenticate-cognito` ตามด้วย `forward` และต้องใช้ HTTPS listener · authentication action บน HTTP listener ใช้ไม่ได้ · `authenticate-oidc` ใช้กับ IdP แบบ OIDC ทั่วไป ส่วน User Pool มี action เฉพาะของ Cognito ที่ตั้งค่าง่ายกว่า · NLB ไม่มี authentication action ซึ่งเป็นฟีเจอร์ของ ALB"
    },
    {
      "q": "ทีมตั้งค่า ALB listener rule ด้วย action `authenticate-cognito` เรียบร้อยแล้ว แต่ผู้ใช้ล็อกอินที่ Hosted UI สำเร็จแล้ว redirect กลับมายัง ALB ไม่สำเร็จ และขึ้น error เกี่ยวกับ redirect URI ตรวจพบว่า Cognito app client ยังไม่ได้ลงทะเบียน callback URL ของ ALB ทีมต้องแก้ **โดยไม่เปลี่ยน architecture** ควรเพิ่ม callback URL ใดใน app client?",
      "options": [
        "`https://<ALB DNS หรือ CNAME>/callback` ซึ่งเป็น path มาตรฐานสำหรับ authorization code flow",
        "`https://<User Pool domain>/oauth2/idpresponse` ซึ่งเป็น endpoint ที่ User Pool ใช้รับ response จาก IdP",
        "`https://<ALB DNS หรือ CNAME>/saml2/idpresponse` ซึ่งเป็น path ที่ใช้รับ response จาก IdP แบบ SAML",
        "`https://<ALB DNS หรือ CNAME>/oauth2/idpresponse`"
      ],
      "answerIndex": 3,
      "explanation": "ALB ใช้ callback `https://<ALB DNS หรือ CNAME>/oauth2/idpresponse` (ตัวพิมพ์เล็ก) ต้องลงทะเบียนใน app client · `/callback` ไม่ใช่ path ที่ ALB ใช้ · `<User Pool domain>/oauth2/idpresponse` เป็นปลายทางของ User Pool สำหรับ IdP ภายนอก ไม่ใช่ ALB · `/saml2/idpresponse` เป็น path ของ SAML ไม่ใช่ของ ALB กับ OIDC/Cognito (callback URL ต้องตรงกับที่ลงทะเบียนทุกตัวอักษร)"
    },
    {
      "q": "ทีมมี single-page app ที่อยู่หลัง ALB ซึ่งตั้ง `authenticate-cognito` และเรียก API ด้วย AJAX ทุกไม่กี่วินาที เมื่อ session ของ ALB หมดอายุ ALB ตอบ redirect 302 ไปหน้า IdP ทำให้ AJAX ล้มเหลวแบบ CORS ทีมต้องการให้ ALB **ตอบ error ตรง ๆ** เพื่อให้ JavaScript จัดการ re-login เอง ควรตั้ง `OnUnauthenticatedRequest` เป็นอะไร?",
      "options": [
        "`deny` ซึ่ง ALB ตอบ HTTP 401 Unauthorized เมื่อผู้ใช้ยังไม่ได้ authenticate",
        "`authenticate` ซึ่ง redirect ผู้ใช้ไป IdP เพื่อ login ใหม่ทุกครั้งที่ session หมดอายุ",
        "`allow` ซึ่งส่ง request ต่อไปยัง backend โดยไม่แนบ user claims ให้ backend ตัดสินเอง",
        "`authenticate` พร้อมเพิ่ม `SessionTimeout` ให้ยาวสูงสุด 7 วัน เพื่อให้ session ไม่หมดอายุระหว่างใช้งาน"
      ],
      "answerIndex": 0,
      "explanation": "`deny` ทำให้ ALB ตอบ 401 เมื่อยังไม่ authenticate จึงเหมาะกับ AJAX/SPA ที่จัด re-login เอง · `authenticate` (ค่า default) redirect ไป IdP ซึ่งรบกวน XHR · `allow` ปล่อย request ผ่านโดยไม่มี claims เหมาะกับหน้า public/personalized ไม่ใช่การบังคับ login · การขยาย `SessionTimeout` แค่ชะลอการหมดอายุ ไม่ทำให้ ALB หยุด redirect เมื่อหมดอายุ ค่าที่ใช้ได้คือ authenticate, allow, deny"
    },
    {
      "q": "EC2 backend หลัง ALB ที่ใช้ `authenticate-cognito` ต้องอ่านข้อมูล claims ของผู้ใช้ (เช่น email และ group) เพื่อตัดสินสิทธิ์ในแอป เนื่องจาก backend อยู่ใน VPC เดียวกันแต่ security group อาจถูกตั้งค่าผิดให้เรียกตรงได้ ทีมจึงต้อง **ยืนยันว่า claims ไม่ถูกปลอม** ก่อนนำไปใช้ ควรใช้ header ใดและทำอย่างไร?",
      "options": [
        "อ่าน `x-amzn-oidc-identity` ซึ่ง ALB เซ็นกำกับไว้ จึงเชื่อค่า `sub` ได้ทันทีโดยไม่ต้องตรวจเพิ่ม",
        "อ่าน `x-amzn-oidc-data` แล้ว verify ลายเซ็น JWT (ES256) และตรวจ signer ให้ตรงกับ ARN ของ ALB",
        "อ่าน `x-amzn-oidc-accesstoken` เพื่อดึง email และ group แล้ว verify ลายเซ็นด้วย public key ของ User Pool ผ่าน JWKS endpoint",
        "อ่าน `Authorization` header ซึ่ง ALB แนบ ID token ของ User Pool ที่เซ็นด้วย RS256 ไว้ให้ทุก request"
      ],
      "answerIndex": 1,
      "explanation": "`x-amzn-oidc-data` คือ claims ในรูป JWT ที่ ALB เซ็นด้วย ES256 ต้อง verify signature และตรวจ `signer` ให้ตรงกับ ARN ของ ALB (public key ดึงจาก regional endpoint ของ ELB) · `x-amzn-oidc-identity` เป็นค่า plaintext ไม่ได้เซ็น จึงถูกปลอมได้ถ้า request ถึง backend ตรง · ALB เซ็นเฉพาะ `x-amzn-oidc-data` ส่วน `x-amzn-oidc-accesstoken` และ `x-amzn-oidc-identity` เป็น header แบบ plaintext ที่ไม่ได้เซ็น และ access token ไม่มี claim ด้านผู้ใช้ เช่น email ที่โจทย์ต้องการ · ALB ไม่ได้แนบ ID token ใน Authorization header ตามที่อ้าง"
    },
    {
      "q": "ทีมสร้าง single-page application ที่ล็อกอินผ่าน Cognito Hosted UI และกำลังสร้าง app client ใหม่ใน User Pool สำหรับ SPA ซึ่งโค้ด JavaScript ทั้งหมดถูกส่งไปทำงานบนเบราว์เซอร์ของผู้ใช้ ทีมต้องเลือกการตั้งค่า app client ที่ **ปลอดภัยสำหรับ public client** ใช้ authorization code grant พร้อม PKCE ควรทำอย่างไร?",
      "options": [
        "สร้าง client secret แล้วเก็บใน environment variable ของ build pipeline ที่ฝังค่าลง JavaScript bundle ตอน build",
        "สร้าง client secret แล้วให้ SPA เก็บใน `sessionStorage` ของเบราว์เซอร์เพื่อใช้ตอนขอ token",
        "ไม่สร้าง client secret สำหรับ app client เพราะ secret ในโค้ดฝั่ง browser ไม่ได้เป็นความลับ",
        "ใช้ implicit grant แทนเพื่อไม่ต้องมี client secret โดยให้ token ถูกส่งกลับมาใน URL fragment ของเบราว์เซอร์"
      ],
      "answerIndex": 2,
      "explanation": "Client secret ใช้กับ server-side confidential client เท่านั้น ไม่ควรใช้กับ SPA/mobile ซึ่งผู้ใช้ดูโค้ดและดึงค่าไปได้ ใช้ authorization code + PKCE โดยไม่มี secret · ฝังใน bundle ตอน build ยังถูกเปิดเผยในไฟล์ที่ browser ดาวน์โหลด · เก็บใน sessionStorage ถูกอ่านได้ด้วย JavaScript/XSS · implicit grant ไม่ใช้ authorization code + PKCE ตามที่โจทย์กำหนด และ token ถูกเปิดเผยใน URL"
    },
    {
      "q": "แอปภายในของบริษัทใช้ Cognito User Pool ซึ่ง ID token และ access token ใช้ค่า default (1 ชั่วโมง) ผู้ใช้ไม่ต้องการล็อกอินใหม่ทุกชั่วโมง ทีมต้องการให้แอปขอ token ใหม่เองเบื้องหลัง และผู้ใช้ไม่ต้องถูกถามรหัสผ่านอีกเป็นเวลาประมาณ 30 วันโดยไม่เปลี่ยนค่าใด ๆ ใน User Pool ควรใช้อะไร?",
      "options": [
        "ใช้ access token เดิมเรียก token endpoint เพื่อขอ ID token ชุดใหม่ เพราะมีสิทธิ์ครอบคลุมกว่า",
        "ตั้ง ID token validity ให้ยาวเป็น 30 วัน เพราะ ID token ใช้ขอ access token ใหม่ได้",
        "เก็บ username และ password ใน secure storage ของอุปกรณ์แล้วเรียก `InitiateAuth` ซ้ำทุกชั่วโมงเบื้องหลัง",
        "ใช้ refresh token (ค่าเริ่มต้นอายุ 30 วัน) เพื่อขอ ID token และ access token ใหม่"
      ],
      "answerIndex": 3,
      "explanation": "Refresh token มีอายุยาวสุด (ค่าเริ่มต้น 30 วัน ตั้งได้ถึง 10 ปี) ใช้ขอ ID/access token ใหม่โดยไม่ต้อง login ซ้ำ · access token ใช้ authorize การเข้าถึง ไม่ใช่ขอ token ใหม่ · ID token ไม่ใช้ต่ออายุ และการยืด validity ทำให้ token ที่รั่วมีความเสี่ยงนานขึ้น (และไม่ใช่ค่า default ตามโจทย์) · เก็บรหัสผ่านไว้ในเครื่องเป็น anti-pattern ด้านความปลอดภัย"
    },
    {
      "q": "บริษัทต้องการให้พนักงานล็อกอินเข้าแอปภายในด้วยบัญชีองค์กรจาก ADFS (SAML 2.0) และมีแผนเพิ่ม IdP แบบ OIDC ของพาร์ตเนอร์ในอนาคต แอป backend ต้องรับ token รูปแบบเดียวกันไม่ว่าผู้ใช้มาจาก IdP ใด และทีม **ไม่ต้องการเขียนโค้ดเชื่อม IdP แต่ละราย** ควรทำอย่างไร?",
      "options": [
        "ตั้ง SAML identity provider (และ OIDC ภายหลัง) ใน Cognito User Pool ให้ User Pool เป็น broker ที่ออก JWT มาตรฐานของ Cognito",
        "ให้แอปรับ SAML assertion จาก ADFS เองแล้วแปลงเป็น JWT ด้วยโค้ดของทีม ส่วน IdP ใหม่ให้เพิ่ม module แยกต่อราย พร้อมดูแลการต่ออายุ certificate ของแต่ละ IdP",
        "ตั้ง Cognito Identity Pool ให้รับ SAML assertion จาก ADFS แล้วให้แอปใช้ token ที่ Identity Pool ออกให้",
        "สร้าง IAM SAML provider ใน account แล้วให้พนักงานล็อกอินผ่าน ADFS เพื่อรับ role แล้วส่ง role credentials ให้แอป"
      ],
      "answerIndex": 0,
      "explanation": "User Pool ทำหน้าที่ identity broker รองรับ Social, OIDC และ SAML 2.0 (เช่น ADFS) แล้วออก JWT มาตรฐานเดียวให้แอป ไม่ต้องเขียนโค้ดต่อ IdP รายตัว · เขียนโค้ดแปลง SAML เองขัดโจทย์ · Identity Pool ออก AWS credentials ไม่ใช่ token สำหรับแอปทั่วไป · IAM SAML provider ให้สิทธิ์เข้า AWS ไม่ใช่การล็อกอินแอปภายในด้วย token แบบเดียวกัน"
    },
    {
      "q": "ทีมใช้ Pre Sign-up Lambda trigger ของ Cognito User Pool เพื่อตรวจโดเมนอีเมลของผู้สมัครกับ API ของระบบภายนอก ช่วงที่ API ภายนอกช้า การสมัครบางครั้งล้มเหลวเพราะ Lambda ทำงานนานประมาณ 8 วินาที ทั้งที่ทีมตั้ง Lambda timeout ไว้ 30 วินาทีแล้ว ต้องแก้โดย **ยังคงตรวจสอบก่อนสมัครได้** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม Lambda timeout เป็น 15 นาที เพื่อให้ Cognito รอผลจากระบบภายนอกได้นานตามต้องการ",
        "ปรับให้ฟังก์ชันตอบภายใน 5 วินาที เพราะ trigger เป็น synchronous และเพดานนี้ปรับไม่ได้",
        "เปิด Provisioned Concurrency ให้ฟังก์ชัน เพื่อให้ Cognito ขยายเวลารอผลของ trigger เป็น 30 วินาที",
        "เปลี่ยนการเรียก trigger เป็นแบบ asynchronous ผ่านการตั้งค่า invocation type ของ User Pool trigger"
      ],
      "answerIndex": 1,
      "explanation": "Lambda triggers ของ User Pool ถูกเรียกแบบ synchronous และต้องตอบภายใน 5 วินาที (ปรับไม่ได้) จึงต้องทำฟังก์ชันให้เร็ว เช่น cache หรือเรียก API แบบเร็วขึ้น · Lambda timeout ที่ยาวไม่เปลี่ยนเพดานฝั่ง Cognito · Provisioned Concurrency ลด cold start ได้แต่ไม่ขยายเวลารอของ Cognito · trigger ไม่มีโหมด asynchronous ให้เลือก"
    },
    {
      "q": "ทีมต้องการให้ผู้ใช้เข้าสู่ระบบผ่านโดเมน `login.example.com` บน Cognito Hosted UI แทนโดเมน `amazoncognito.com` ของ AWS User Pool ของทีมอยู่ใน region `ap-southeast-1` และทีมมีโดเมนใน Route 53 อยู่แล้ว ต้องเตรียม TLS certificate ให้ถูกต้องก่อนตั้ง custom domain ควรออก certificate อย่างไร?",
      "options": [
        "ขอ public certificate จาก ACM ใน `ap-southeast-1` เพราะ User Pool และ Hosted UI อยู่ใน region เดียวกัน",
        "อัปโหลด certificate ที่ซื้อจาก CA ภายนอกไปยัง IAM server certificate store ใน `ap-southeast-1`",
        "ขอ public certificate จาก ACM ใน `us-east-1` สำหรับโดเมนนั้น แล้วผูกกับ custom domain ของ User Pool",
        "ขอ certificate จาก ACM ใน `us-east-1` แล้วติดตั้งบน ALB ที่ทีมสร้างไว้หน้า Hosted UI เพื่อ terminate TLS"
      ],
      "answerIndex": 2,
      "explanation": "Hosted UI custom domain ใช้ CloudFront ที่ AWS ดูแล จึงต้องใช้ ACM certificate ใน `us-east-1` ไม่ว่า User Pool จะอยู่ region ใด · ACM ใน ap-southeast-1 ใช้กับ custom domain ของ Hosted UI ไม่ได้ · IAM certificate store ไม่ใช่วิธีที่ Cognito ใช้ · Hosted UI ถูก host โดย AWS จึงไม่ผ่าน ALB ของทีม"
    },
    {
      "q": "นักพัฒนาของแอปแชร์ภาพเก็บ IAM access key ถาวรของ account ไว้ในโค้ดแอปมือถือเพื่อให้ผู้ใช้อัปโหลดไป S3 ได้ ทีมความปลอดภัยพบเรื่องนี้ในการ scan และสั่งแก้ให้ปลอดภัยขึ้น โดยต้อง **ให้สิทธิ์ตามผู้ใช้แต่ละคนด้วยสิทธิ์ที่จำกัด** และ credentials ต้องหมดอายุเอง ผู้ใช้ล็อกอินด้วย email ผ่าน Cognito User Pool อยู่แล้ว ควรเปลี่ยนเป็นอะไร?",
      "options": [
        "เก็บ access key ไว้ใน AWS Secrets Manager แล้วให้แอปดึงค่าตอนเริ่มทำงานผ่าน endpoint ที่ตรวจสอบด้วย API key",
        "เข้ารหัส access key ด้วย KMS แล้วฝังไว้ในแอปให้แอปถอดรหัสเองตอนใช้งาน เพื่อให้ key ไม่อยู่ในรูป plaintext",
        "ลดสิทธิ์ของ IAM user เจ้าของ key ให้เหลือเฉพาะ `s3:PutObject` บน bucket ของแอป แล้วหมุน key ทุกเดือน",
        "ให้ผู้ใช้ล็อกอินแล้วรับ temporary credentials ที่จำกัดสิทธิ์จาก Cognito Identity Pool ผ่าน STS"
      ],
      "answerIndex": 3,
      "explanation": "Identity Pool ออก temporary credentials ผ่าน STS ตาม IAM role สิทธิ์จำกัด และใช้ policy variable แยกสิทธิ์รายผู้ใช้ได้ ไม่มี key ถาวรในแอป · ดึง key จาก Secrets Manager ยังเป็น long-term key ที่ client ถือและทุกคนใช้ร่วมกัน · เข้ารหัส key ด้วย KMS แต่ฝังในแอป ต้องมีสิทธิ์ถอดรหัสซึ่งแอปก็ต้องถือ จึงไม่แก้ปัญหา · ลดสิทธิ์และหมุนรายเดือนยังเป็น key ถาวรร่วมกันทุกผู้ใช้ ไม่แยกตามผู้ใช้"
    },
    {
      "q": "ทีมมี custom login server ของตัวเองที่ยืนยันตัวตนผู้ใช้อยู่แล้ว และต้องการให้ผู้ใช้เหล่านี้ได้ AWS temporary credentials ผ่าน Cognito เพื่อเข้าถึง S3 โดยตรง ทีม **ไม่ต้องการย้ายผู้ใช้เข้า User Pool** และระบบนี้ไม่ใช่ social IdP, OIDC หรือ SAML ที่ Cognito รองรับโดยตรง ควรใช้แนวทางใด?",
      "options": [
        "Developer authenticated identities ใน Identity Pool ที่ให้ backend ของทีมขอ token จาก Cognito สำหรับผู้ใช้ที่ยืนยันตัวตนแล้ว",
        "Unauthenticated identities ใน Identity Pool แล้วให้ login server ส่ง role ARN มาแนบกับ request ของผู้ใช้เพื่อเลือก role",
        "สร้าง SAML provider ใน IAM ที่ชี้ไปยัง login server ของทีม แล้วให้ผู้ใช้เรียก `AssumeRoleWithSAML` จากแอป",
        "ใช้ Cognito Sync ซิงก์ session ของ login server เข้า Identity Pool ให้ผู้ใช้ได้ credentials อัตโนมัติ"
      ],
      "answerIndex": 0,
      "explanation": "Developer authenticated identities ให้ Identity Pool ใช้ระบบ login ของทีมเป็น provider: backend ที่ยืนยันตัวตนแล้วขอ token จาก Cognito ให้ผู้ใช้แล้วแลกเป็น temporary credentials โดยไม่ย้ายผู้ใช้ · unauthenticated identity ได้เฉพาะ guest role ไม่แยกตามผู้ใช้และไม่รับ role ARN จาก client · `AssumeRoleWithSAML` ต้องมี SAML 2.0 IdP ซึ่ง login server นี้ไม่ใช่ · Cognito Sync ใช้ซิงก์ข้อมูล ไม่ใช่ federation"
    },
    {
      "q": "ทีมสร้าง IAM role ให้ Cognito Identity Pool ใช้กับผู้ใช้ที่ authenticate แล้ว แต่เมื่อผู้ใช้เรียกใช้งาน กลับถูกปฏิเสธตอนแลก credentials เพราะ trust policy ของ role ยังไม่ได้ตั้งค่า ทีมต้องการกำหนด trust policy ให้ **จำกัดเฉพาะ Identity Pool นี้** และเฉพาะ identity ที่ authenticated เท่านั้น ควรเขียนอย่างไร?",
      "options": [
        "Principal เป็น `cognito-idp.amazonaws.com`, action `sts:AssumeRoleWithWebIdentity`, เงื่อนไข `aud` เท่ากับ user pool ID ของแอป",
        "Federated principal `cognito-identity.amazonaws.com` กับ `sts:AssumeRoleWithWebIdentity` เงื่อนไข `aud` = identity pool ID และ `amr` = authenticated",
        "Principal เป็น root ของ account เดียวกัน, action `sts:AssumeRole` และเงื่อนไข `aws:SourceArn` เท่ากับ ARN ของ identity pool",
        "Principal เป็น `cognito-identity.amazonaws.com`, action `sts:AssumeRoleWithWebIdentity` และไม่ระบุเงื่อนไขเพิ่มเติมเพื่อให้ใช้ได้กับทุก pool"
      ],
      "answerIndex": 1,
      "explanation": "trust policy ต้องให้ `cognito-identity.amazonaws.com` assume ผ่าน `sts:AssumeRoleWithWebIdentity` พร้อมเงื่อนไข `cognito-identity.amazonaws.com:aud` = identity pool ID และ `amr` = authenticated (หรือ unauthenticated ตามบทบาท) · `cognito-idp` คือ User Pool ซึ่งไม่ใช่ผู้ assume role และ user pool ID ไม่ใช่ค่า aud ของ Identity Pool · root principal กับ `AssumeRole` ไม่ใช่เส้นทางของ web identity federation · ไม่ระบุเงื่อนไขทำให้ pool ใดก็ assume role นี้ได้ ไม่จำกัดเฉพาะ pool เดียว"
    }
  ]
};

export default topic;
