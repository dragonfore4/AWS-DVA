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
  "examQuestions": [
    {
      "q": "บริษัทสตาร์ทอัพสร้างแอปมือถือที่ผู้ใช้หลายแสนคนสมัครและล็อกอินด้วย email/password และต้องการจัดการ user directory, password policy และ MFA แบบ serverless ต้องการให้แอปได้รับ token เพื่อยืนยันตัวตน **โดยไม่ต้องดูแล server เอง** ควรเลือกอะไร?",
      "options": [
        "Cognito User Pool ซึ่งเป็น user directory ที่ออก JWT หลัง authenticate สำเร็จ",
        "Cognito Identity Pool ซึ่งเก็บ user directory และออก JWT ให้แอปโดยตรง",
        "Cognito Identity Pool ซึ่งเก็บ user directory พร้อม password policy และออก JWT ให้แอปโดยตรง",
        "AWS Directory Service Simple AD บน EC2 ที่ทีมต้อง patch และดูแลเอง"
      ],
      "answerIndex": 0,
      "explanation": "**Cognito User Pool** คือ serverless user directory ที่จัดการ sign-up/sign-in, password policy, MFA และออก **JWT** หลัง authenticate · Identity Pool ไม่เก็บ user และไม่ออก JWT แต่แลก token เป็น AWS credentials · IAM user ออกแบบสำหรับคนในองค์กรระดับหลักร้อย ไม่เหมาะกับผู้ใช้นับแสน · Simple AD ต้องมี infrastructure ให้ดูแล ขัดกับ serverless"
    },
    {
      "q": "แอปมือถือของบริษัทให้ผู้ใช้ที่ล็อกอินแล้วอัปโหลดรูปไปที่ S3 bucket ของตัวเองโดยตรงจาก client ทีมต้องการให้ client ได้สิทธิ์เข้าถึง S3 แบบชั่วคราว **โดยไม่ฝัง access key ถาวรในแอป** ควรใช้อะไร?",
      "options": [
        "Cognito User Pool ออก access token แล้วให้แอปแนบ token นั้นเรียก S3 PutObject API ได้โดยตรง",
        "Cognito Identity Pool แลก token ของผู้ใช้เป็น temporary AWS credentials ผ่าน STS",
        "สร้าง IAM user กลางหนึ่งคนแล้วเก็บ access key ไว้ใน environment ของแอปมือถือ",
        "ใช้ Cognito Sync เพื่อซิงก์ AWS credentials ไปยังทุกอุปกรณ์ของผู้ใช้"
      ],
      "answerIndex": 1,
      "explanation": "**Identity Pool** แลก identity (เช่น JWT จาก User Pool) เป็น **temporary credentials ผ่าน STS** ตาม IAM role ที่กำหนด จึงเข้า S3 ตรงได้โดยไม่มี key ถาวร · JWT จาก User Pool **ไม่ใช่ AWS credentials** เรียก S3 ตรงไม่ได้ · key ถาวรในแอปไม่ปลอดภัยและขัดโจทย์ · Cognito Sync ใช้ sync ข้อมูล preference (และ deprecated) ไม่ใช่แจก credentials"
    },
    {
      "q": "นักพัฒนาต้องการให้ผู้ใช้ล็อกอินผ่าน Cognito User Pool แล้วเรียก DynamoDB ตรงจากเบราว์เซอร์ ทีมเขียน flow ไว้ 4 ขั้นตอน ข้อใดเรียงลำดับ **ถูกต้อง**?",
      "options": [
        "ล็อกอินกับ Identity Pool ได้ JWT, ส่ง JWT ให้ User Pool, User Pool เรียก STS, ใช้ credentials เรียก DynamoDB",
        "ล็อกอินกับ User Pool ได้ JWT, ส่ง JWT ให้ DynamoDB ตรง, DynamoDB เรียก STS, ใช้ credentials เรียก S3",
        "ล็อกอินกับ User Pool ได้ JWT, ส่ง JWT ให้ Identity Pool, Identity Pool เรียก STS, ใช้ temporary credentials เรียก DynamoDB",
        "ล็อกอินกับ User Pool ได้ AWS credentials, ส่ง credentials ให้ Identity Pool, Identity Pool ออก JWT, เรียก DynamoDB ด้วย JWT"
      ],
      "answerIndex": 2,
      "explanation": "ลำดับที่ถูกคือ **User Pool (authentication, ได้ JWT) → Identity Pool (รับ JWT) → STS AssumeRoleWithWebIdentity (ได้ temporary credentials) → เรียก AWS resource** · Identity Pool ไม่ใช่ตัวที่ออก JWT และ User Pool ไม่เรียก STS ให้ · DynamoDB ไม่รับ JWT ตรง ๆ และไม่เรียก STS ให้ client · User Pool ออก JWT ไม่ใช่ AWS credentials"
    },
    {
      "q": "ทีมพัฒนา web app ต้องการให้ผู้ใช้เข้า S3 ได้เฉพาะ prefix ของตัวเอง เช่น `my-bucket/<identity-id>/*` โดย **ไม่สร้าง IAM role ต่อผู้ใช้** และ role เดียวต้องใช้ได้กับผู้ใช้ทุกคน ควรทำอย่างไร?",
      "options": [
        "สร้าง S3 bucket policy แยกต่อผู้ใช้หนึ่ง statement โดยเขียน principal เป็น Cognito username ของแต่ละคน",
        "ใช้ Rules-based role mapping สร้าง IAM role ใหม่ให้ผู้ใช้ทุกคนที่สมัครเข้ามา",
        "ใส่ `${aws:username}` ใน Resource ของ policy เพื่ออ้างถึงชื่อ Cognito user",
        "ใช้ IAM policy variable `${cognito-identity.amazonaws.com:sub}` ใน Resource ของ role ที่ผูกกับ Identity Pool"
      ],
      "answerIndex": 3,
      "explanation": "**IAM policy variable `${cognito-identity.amazonaws.com:sub}`** จะถูกแทนด้วย identity id ของผู้ใช้ตอน evaluate ทำให้ role เดียว จำกัดสิทธิ์ราย prefix ได้ (DynamoDB ใช้ `dynamodb:LeadingKeys`) · bucket policy ต่อผู้ใช้จัดการยากและไม่ scale · role mapping เลือก role ตาม claim ไม่ได้ทำ per-user ใน role เดียว · `aws:username` ใช้กับ IAM user ไม่ใช่ Cognito identity"
    },
    {
      "q": "แอปแสดงเนื้อหาสาธารณะบางส่วนให้ผู้เยี่ยมชมที่ยังไม่ล็อกอิน โดยต้องอ่านไฟล์จาก S3 ได้ แต่ผู้ใช้ที่ล็อกอินแล้วต้องเขียนได้ด้วย ต้องการให้ผู้ใช้ทั้งสองกลุ่มได้สิทธิ์ต่างกัน **ใน Identity Pool เดียวกัน** ควรตั้งค่าอย่างไร?",
      "options": [
        "เปิด unauthenticated identities และกำหนด IAM role แยกสำหรับ guest กับ authenticated",
        "เปิดเฉพาะ authenticated identities แล้วใช้ IAM role เดียวที่อนุญาตทั้งอ่านและเขียน S3 ให้ทุกคน",
        "สร้าง Identity Pool สองอันและให้ผู้เยี่ยมชมล็อกอินด้วย root account ของ AWS",
        "ใช้ User Pool ออก JWT ให้ผู้เยี่ยมชม แล้วเรียก S3 ตรงด้วย token นั้น"
      ],
      "answerIndex": 0,
      "explanation": "Identity Pool รองรับ **unauthenticated (guest) identities** ได้ role จำกัดสิทธิ์ และ **authenticated** ได้ role ที่สิทธิ์มากกว่า ในพูลเดียวกัน · role เดียวทั้งสองกลุ่มทำให้ guest เขียนได้ ผิด least privilege · ใช้ root account เป็นอันตรายและไม่ใช่ guest flow · JWT เรียก S3 ตรงไม่ได้ และผู้เยี่ยมชมไม่ได้ authenticate กับ User Pool"
    },
    {
      "q": "บริษัทต้องการให้ผู้ใช้ใน Identity Pool ได้ IAM role ต่างกันตามค่า claim ใน token เช่น ถ้า email ลงท้ายด้วย `@admin.com` ให้ได้ admin role นอกนั้นได้ role ปกติ **โดยไม่เขียนโค้ดเลือก role เอง** ควรใช้อะไร?",
      "options": [
        "Pre Token Generation Lambda trigger ที่สลับ role ของ Identity Pool ให้อัตโนมัติ",
        "Rules-based role mapping ของ Identity Pool ที่จับคู่ค่า claim กับ IAM role",
        "ตั้ง default authenticated role เป็น admin แล้วใช้ S3 bucket policy จำกัดผู้ใช้ปกติ",
        "ใช้ Cognito Hosted UI กำหนด IAM role ต่อกลุ่มผู้ใช้ในหน้า sign-in"
      ],
      "answerIndex": 1,
      "explanation": "**Rules-based role mapping** เลือก IAM role ตามค่า claim ใน token (เช่น email) ได้โดยตรงในการตั้งค่า Identity Pool ไม่ต้องเขียนโค้ด · Pre Token Generation เพิ่ม/แก้ claim ใน token ได้ แต่ไม่ได้เลือก role ของ Identity Pool ให้เอง · default role เป็น admin เป็นการให้สิทธิ์เกินจำเป็น · Hosted UI ใช้จัดหน้า login ไม่ได้กำหนด role"
    },
    {
      "q": "ทีมต้องการเพิ่ม custom claim เช่น `department` และ `tenant_id` ลงใน ID token ที่ Cognito User Pool ออกให้ผู้ใช้ทุกครั้งที่ล็อกอิน ข้อมูลอยู่ใน DynamoDB และต้องการทำ **ฝั่ง User Pool โดยไม่แก้ client app** ควรใช้อะไร?",
      "options": [
        "Post Confirmation Lambda trigger ที่เขียน claim ลง token หลังผู้ใช้ยืนยันบัญชี",
        "Custom Message Lambda trigger ที่แทรก claim ลงในข้อความ verification",
        "Pre Token Generation Lambda trigger ที่ดึงข้อมูลจาก DynamoDB แล้วเพิ่ม claim",
        "Pre Sign-up Lambda trigger ที่ดึงข้อมูลจาก DynamoDB มาใส่ใน token ตอนสมัคร"
      ],
      "answerIndex": 2,
      "explanation": "**Pre Token Generation** ทำงานก่อนออก token และเพิ่ม/แก้ claim ได้ จึงเหมาะกับโจทย์นี้ · Post Confirmation ทำงานหลังยืนยันบัญชีแค่ครั้งเดียว ไม่ได้แก้ token ที่ออกทุกครั้ง · Custom Message ปรับข้อความ verification/MFA เท่านั้น · Pre Sign-up ใช้ validate ก่อนสมัคร ไม่ได้ออก token"
    },
    {
      "q": "บริษัทมีฐานผู้ใช้เดิมในระบบฐานข้อมูลเก่านับล้านคน และต้องการย้ายมาใช้ Cognito User Pool โดย **ไม่ให้ผู้ใช้ต้อง reset password** และไม่ต้อง import ทั้งหมดล่วงหน้า ควรใช้อะไร?",
      "options": [
        "Pre Authentication Lambda trigger ที่ import ผู้ใช้ทั้งหมดจากฐานข้อมูลเดิมเข้า User Pool ครั้งเดียว",
        "Post Authentication Lambda trigger ที่คัดลอก password hash ของผู้ใช้เข้า User Pool",
        "Custom Message Lambda trigger ที่ส่งอีเมลให้ผู้ใช้ตั้งรหัสผ่านใหม่ทุกคน",
        "Migrate User Lambda trigger ที่ตรวจสอบกับระบบเดิมแล้วสร้างผู้ใช้ใน User Pool ตอนล็อกอิน"
      ],
      "answerIndex": 3,
      "explanation": "**Migrate User trigger** ย้ายผู้ใช้แบบ on-the-fly: ตอนล็อกอินครั้งแรกจะตรวจกับ directory เดิมแล้วสร้างผู้ใช้ใน User Pool โดยไม่ต้อง reset password · Pre Authentication ใช้ validate ก่อน login ไม่ใช่ย้ายผู้ใช้ · Post Authentication ทำงานหลัง login สำเร็จ ไม่สามารถนำ hash เข้ามาได้ · Custom Message ขัดกับโจทย์เพราะบังคับ reset password"
    },
    {
      "q": "ทีมความปลอดภัยต้องการให้ Cognito User Pool ตรวจพบพฤติกรรมล็อกอินผิดปกติ เช่น ล็อกอินจากประเทศที่ไกลผิดปกติ และสั่งให้ผู้ใช้ยืนยัน MFA เพิ่มเฉพาะกรณีเสี่ยง **โดยไม่เขียนโค้ดตรวจเอง** ควรเปิดใช้อะไร?",
      "options": [
        "Adaptive authentication ที่ประเมิน risk score แล้ว Allow, Optional MFA, Require MFA หรือ Block",
        "Pre Authentication Lambda trigger ที่ตรวจ IP และตำแหน่งเองด้วยโค้ด แล้วบังคับ MFA กับผู้ใช้ทุกครั้งที่ล็อกอิน",
        "ตั้ง password policy ให้ซับซ้อนขึ้นและหมดอายุทุก 30 วันสำหรับทุกบัญชี",
        "เปิด AWS WAF rate-based rule เพื่อปิดกั้นผู้ใช้จากประเทศที่ไม่คุ้นเคย"
      ],
      "answerIndex": 0,
      "explanation": "**Adaptive authentication** (Advanced Security) ให้ risk score จาก IP, user agent และระยะทางภูมิศาสตร์ แล้วตอบสนองได้ 4 แบบ: **Allow, Optional MFA, Require MFA, Block** โดยไม่ต้องเขียนโค้ด · Pre Authentication trigger ต้องเขียนโค้ดเองซึ่งขัดโจทย์ · password policy ไม่ได้ตรวจพฤติกรรมเสี่ยง · WAF rate-based rule จำกัดอัตรา request ไม่ได้ประเมินความเสี่ยงล็อกอินรายผู้ใช้"
    },
    {
      "q": "ทีมต้องการเรียก REST API บน API Gateway ที่ป้องกันด้วย Cognito โดย client ส่ง token มาใน header ต้องการ validate JWT ของ User Pool **โดยไม่ต้องเขียนและดูแลโค้ด authorizer** ควรเลือกแบบใด?",
      "options": [
        "Lambda authorizer แบบ TOKEN ที่ตรวจลายเซ็น JWT ด้วยโค้ดของทีมเอง",
        "Cognito User Pools authorizer ที่ติดมากับ API Gateway",
        "IAM authorization (SigV4) โดยให้ client เซ็น request ด้วย access key ของตน",
        "API key และ usage plan ที่ออกให้ผู้ใช้แต่ละคนเพื่อระบุตัวตน"
      ],
      "answerIndex": 1,
      "explanation": "**Cognito User Pools authorizer** validate JWT จาก User Pool ได้ในตัว ไม่ต้องเขียน Lambda · Lambda authorizer ทำได้แต่ต้องเขียน/ดูแลโค้ดเอง ขัดโจทย์ · IAM (SigV4) ต้องใช้ AWS credentials ไม่ใช่ JWT · API key ใช้ควบคุม usage/throttle ไม่ใช่กลไก authentication ผู้ใช้"
    },
    {
      "q": "ทีมมี web app หลัง Application Load Balancer และต้องการให้ผู้ใช้ล็อกอินผ่าน Cognito User Pool ก่อนถึง EC2 backend โดย **backend ไม่ต้องเขียนโค้ด login เอง** ควรตั้งค่า ALB อย่างไร?",
      "options": [
        "เพิ่ม action authenticate-cognito บน HTTP listener พอร์ต 80 แล้วตามด้วย forward",
        "เพิ่ม action authenticate-oidc ชี้ไป User Pool เพราะ Cognito ต้องใช้ OIDC เสมอ",
        "เพิ่ม action authenticate-cognito บน HTTPS listener rule แล้วตามด้วย forward ไป target group",
        "ตั้ง ALB เป็น Network Load Balancer ที่ใช้ TLS listener แล้วเพิ่ม action authenticate-cognito ใน rule"
      ],
      "answerIndex": 2,
      "explanation": "ALB ทำ authentication ด้วย action **`authenticate-cognito`** ตามด้วย `forward` และ **ต้องใช้ HTTPS listener** · HTTP listener ใช้ไม่ได้ · `authenticate-oidc` ใช้กับ IdP แบบ OIDC ทั่วไป ส่วน User Pool ใช้ authenticate-cognito โดยตรง · authentication action เป็นฟีเจอร์ของ ALB ไม่ใช่ NLB"
    },
    {
      "q": "ทีมตั้งค่า ALB `authenticate-cognito` แล้วแต่ผู้ใช้ล็อกอินแล้ว redirect กลับมาไม่สำเร็จ ตรวจพบว่า Cognito app client ยังไม่ได้ตั้ง callback URL ของ ALB ต้องแก้โดย **ไม่เปลี่ยน architecture** ควรเพิ่ม callback URL ใดใน app client?",
      "options": [
        "`https://<ALB DNS หรือ CNAME>/callback` ตามที่ Hosted UI ใช้ทั่วไปทุกกรณี",
        "`allow` ซึ่งส่ง request ต่อไป backend โดยไม่มี user claims และไม่ redirect ไป IdP เลย",
        "`https://<User Pool domain>/login` ซึ่งเป็นหน้า Hosted UI ของ User Pool",
        "`https://<ALB DNS หรือ CNAME>/oauth2/idpresponse` โดยเขียนเป็นตัวพิมพ์เล็กทั้งหมด"
      ],
      "answerIndex": 3,
      "explanation": "ALB ต้องการ callback URL **`https://<ALB DNS หรือ CNAME>/oauth2/idpresponse`** (ตัวพิมพ์เล็กทั้งหมด) ใน app client · `/callback` ไม่ใช่ path ที่ ALB ใช้ · HTTP ใช้ไม่ได้เพราะต้อง HTTPS listener · URL ของ Hosted UI คือหน้า login ไม่ใช่ปลายทาง redirect กลับไปยัง ALB"
    },
    {
      "q": "แอปบน ALB เป็น SPA ที่เรียก API ทุกไม่กี่วินาที ถ้า session หมดอายุ ทีมไม่ต้องการให้ ALB redirect ไปหน้า IdP กลางคัน แต่ให้ตอบ error เพื่อให้ JavaScript จัดการ re-login เอง ควรตั้ง `OnUnauthenticatedRequest` เป็นอะไร?",
      "options": [
        "`deny` ซึ่งตอบ HTTP 401 Unauthorized เมื่อยังไม่ authenticate",
        "`authenticate` ซึ่ง redirect ผู้ใช้ไป IdP เพื่อ login ใหม่ทุกครั้ง",
        "`allow` ซึ่งส่ง request ต่อไป backend โดยไม่มี user claims",
        "`redirect` ซึ่ง redirect ไป URL ที่กำหนดแล้วตอบ HTTP 302 เสมอ"
      ],
      "answerIndex": 0,
      "explanation": "**`deny`** ตอบ **401** จึงเหมาะกับ AJAX/SPA ที่ต้องการจัดการ re-login เอง · `authenticate` (ค่า default) redirect ไป IdP ซึ่งจะรบกวน request แบบ AJAX · `allow` ปล่อย request ผ่านโดยไม่มี claims เหมาะกับหน้าที่เป็นทั้ง public/personalized · `redirect` ไม่ใช่ค่าที่ ALB รองรับสำหรับ OnUnauthenticatedRequest"
    },
    {
      "q": "EC2 backend หลัง ALB ที่ใช้ authenticate-cognito ต้องการอ่านข้อมูล claims ของผู้ใช้ และต้อง **ยืนยันว่า claims ไม่ถูกปลอม** ก่อนนำไปใช้ตัดสินสิทธิ์ ควรใช้ header ใดและทำอย่างไร?",
      "options": [
        "อ่าน `x-amzn-oidc-identity` แล้วเชื่อค่า sub ได้ทันทีเพราะ ALB เซ็นกำกับไว้แล้ว",
        "อ่าน `x-amzn-oidc-data` แล้ว verify ลายเซ็น JWT (ES256) และตรวจ signer ให้ตรงกับ ARN ของ ALB",
        "อ่าน `x-amzn-oidc-accesstoken` แล้ว verify ลายเซ็นด้วย public key ของ User Pool",
        "อ่าน `Authorization` header ซึ่ง ALB แนบ ID token ของ User Pool ที่เซ็นด้วย RS256 ไว้ให้ทุก request"
      ],
      "answerIndex": 1,
      "explanation": "`x-amzn-oidc-data` คือ claims ในรูป **JWT ที่ ALB เซ็นด้วย ES256** ต้อง verify signature และตรวจ `signer` ตรงกับ ARN ของ ALB (public key ดึงจาก endpoint ของ ELB) · `x-amzn-oidc-identity` และ `x-amzn-oidc-accesstoken` เป็น plaintext ไม่ได้เซ็นโดย ALB · ALB ไม่ได้ส่ง ID token ใน Authorization header แบบนั้น"
    },
    {
      "q": "ทีมสร้าง SPA ที่ล็อกอินผ่าน Cognito Hosted UI และสร้าง app client ใหม่สำหรับ SPA ซึ่งทำงานบนเบราว์เซอร์ของผู้ใช้ ต้องการเลือกการตั้งค่า **ที่ปลอดภัย** สำหรับ public client ควรทำอย่างไร?",
      "options": [
        "สร้าง client secret แล้วฝังไว้ใน JavaScript bundle ของ SPA เพื่อให้ Hosted UI ยืนยันตัวแอปได้ทุกครั้ง",
        "สร้าง client secret แล้วเก็บใน localStorage ของเบราว์เซอร์เพื่อใช้ตอนขอ token",
        "ไม่สร้าง client secret สำหรับ app client เพราะ secret ในโค้ดฝั่ง browser ไม่ได้เป็นความลับ",
        "ใช้ client secret ร่วมกันทุก app client เพื่อไม่ต้องจัดการหลายค่า"
      ],
      "answerIndex": 2,
      "explanation": "**client secret** ใช้กับ server-side app เท่านั้น — ไม่ควรใช้ใน public client เช่น SPA/mobile เพราะผู้ใช้ดูโค้ดและดึงค่าได้ จึงไม่ใช่ความลับ · การฝังใน bundle หรือเก็บใน localStorage เปิดเผย secret ให้ผู้ใช้ทุกคน · ใช้ secret ร่วมกันหลาย client ยิ่งเพิ่มความเสี่ยงและไม่ได้ช่วยความปลอดภัย"
    },
    {
      "q": "แอปของบริษัทต้องการให้ผู้ใช้ไม่ต้องล็อกอินซ้ำทุกชั่วโมงเมื่อ ID/Access token หมดอายุ โดยแอปจะขอ token ใหม่ให้เองเบื้องหลัง และผู้ใช้ต้องไม่ถูกถามรหัสผ่านอีกเป็นเวลาประมาณ 30 วัน ควรใช้อะไร?",
      "options": [
        "ตั้ง ID token ให้มีอายุเป็นปีเพราะเป็น token เดียวที่ใช้ขอ token ใหม่ได้",
        "เก็บรหัสผ่านของผู้ใช้ไว้ในแอปแล้วล็อกอินใหม่อัตโนมัติทุกชั่วโมงเบื้องหลัง",
        "ใช้ access token ขอ token ชุดใหม่ เพราะ access token มีอายุยาวที่สุดในสามชนิด",
        "ใช้ refresh token (อายุค่าเริ่มต้น 30 วัน) เพื่อขอ ID และ access token ใหม่"
      ],
      "answerIndex": 3,
      "explanation": "**Refresh token** มีอายุยาวที่สุด (ค่าเริ่มต้น **30 วัน** ตั้งได้ถึง 10 ปี) ใช้ขอ ID/Access token ใหม่โดยไม่ต้อง login ซ้ำ · ID token และ access token ค่าเริ่มต้น 1 ชั่วโมง และไม่ใช่ token สำหรับต่ออายุ · เก็บรหัสผ่านในแอปเป็น anti-pattern ด้านความปลอดภัย"
    },
    {
      "q": "บริษัทต้องการให้พนักงานล็อกอินเข้าแอปภายในด้วยบัญชีองค์กรจาก ADFS (SAML 2.0) โดยแอปต้องรับ token รูปแบบเดียวกัน ไม่ว่าผู้ใช้จะมาจาก IdP ไหน และ **ไม่ต้องเขียนโค้ดเชื่อม IdP แต่ละราย** ควรทำอย่างไร?",
      "options": [
        "ตั้ง SAML identity provider ใน Cognito User Pool ให้ User Pool เป็น broker แล้วออก JWT มาตรฐาน",
        "ให้แอปรับ SAML assertion จาก ADFS เองแล้วแปลงเป็น JWT ด้วยโค้ดของทีม",
        "สร้าง IAM user ให้พนักงานทุกคน แล้วให้ล็อกอินผ่าน AWS Management Console",
        "ตั้ง Identity Pool เป็น user directory หลักของพนักงาน แล้วให้ ADFS ออก Cognito JWT ให้แอปเอง"
      ],
      "answerIndex": 0,
      "explanation": "User Pool ทำหน้าที่ **identity broker** รองรับ Social, OIDC และ **SAML 2.0 (เช่น ADFS, Okta)** แล้วออก **JWT มาตรฐานของ Cognito** ให้แอป · เขียนโค้ดเชื่อม IdP เองขัดโจทย์ · IAM user ต่อพนักงานไม่ scale และไม่ใช่การ federate · Identity Pool ไม่ใช่ user directory และ ADFS ไม่ออก JWT ของ Cognito"
    },
    {
      "q": "ทีมใช้ Lambda trigger ของ User Pool ชนิด Pre Sign-up เพื่อตรวจสอบโดเมนอีเมลกับระบบภายนอก แต่พบว่าบางครั้งการสมัครล้มเหลวเพราะ Lambda ทำงานนาน 8 วินาที ต้องแก้ปัญหาโดย **ยังคงตรวจสอบก่อนสมัครได้** ควรทำอย่างไร?",
      "options": [
        "เพิ่ม timeout ของ Lambda เป็น 15 นาทีเพื่อให้ Cognito รอผลการตรวจสอบจากระบบภายนอกได้นานขึ้นตามต้องการ",
        "ปรับให้ฟังก์ชันตอบภายใน 5 วินาที เพราะ Cognito เรียก trigger แบบ synchronous และ timeout ปรับไม่ได้",
        "เปลี่ยน trigger เป็นแบบ asynchronous เพื่อให้ Cognito ไม่ต้องรอผลจากฟังก์ชัน",
        "เปิด Provisioned Concurrency เพื่อให้ Cognito ขยายเวลารอได้เป็น 30 วินาที"
      ],
      "answerIndex": 1,
      "explanation": "Lambda triggers ของ User Pool ถูกเรียกแบบ **synchronous** และต้องตอบ **ภายใน 5 วินาที** (ปรับไม่ได้) จึงต้องทำให้ฟังก์ชันเร็วขึ้น · เพิ่ม Lambda timeout ไม่เปลี่ยนเพดาน 5 วินาทีฝั่ง Cognito · trigger ไม่มีโหมด asynchronous ให้เลือก · Provisioned Concurrency ลด cold start ได้แต่ไม่ขยายเวลารอของ Cognito"
    },
    {
      "q": "ทีมต้องการใช้ custom domain เช่น `login.example.com` กับ Cognito Hosted UI ต้องเตรียม TLS certificate ให้ถูกต้อง โดยทีมทำงานอยู่ใน region ap-southeast-1 ควรออก certificate อย่างไร?",
      "options": [
        "ขอ certificate จาก ACM ใน ap-southeast-1 เพราะ User Pool อยู่ region เดียวกัน",
        "อัปโหลด certificate ไปที่ IAM server certificate store ใน ap-southeast-1",
        "ขอ certificate จาก ACM ใน region us-east-1 แล้วผูกกับ custom domain ของ User Pool",
        "ใช้ access token ขอ token ชุดใหม่ เพราะ access token มีอายุยาวที่สุดในบรรดา token ทั้งสามชนิด"
      ],
      "answerIndex": 2,
      "explanation": "Hosted UI custom domain ต้องใช้ **ACM certificate ใน us-east-1** ไม่ว่า User Pool จะอยู่ region ใด · ACM ใน ap-southeast-1 ใช้กับ custom domain ของ Hosted UI ไม่ได้ · IAM certificate store ไม่ใช่วิธีที่ Cognito ใช้ · Hosted UI เป็นบริการที่ AWS host ให้ ไม่ได้ทำงานผ่าน ALB ของทีม"
    },
    {
      "q": "นักพัฒนาเก็บ IAM access key ถาวรของ account ไว้ในโค้ดแอปมือถือเพื่อให้ผู้ใช้อัปโหลดไป S3 ทีมความปลอดภัยสั่งให้แก้ให้ปลอดภัยขึ้นและ **ให้สิทธิ์ตามผู้ใช้แต่ละคนด้วยสิทธิ์ที่จำกัด** ควรเปลี่ยนเป็นอะไร?",
      "options": [
        "เปลี่ยน key เป็น access key ของ IAM user ที่มีสิทธิ์ AdministratorAccess แล้วหมุนทุกเดือน",
        "เข้ารหัส access key ด้วย KMS แล้วฝังไว้ในแอปให้แอปถอดรหัสเองตอนใช้งาน",
        "เก็บ access key ไว้ใน SharedPreferences ของแอปที่ผู้ใช้เข้าถึงไม่ได้ตามปกติ",
        "ให้ผู้ใช้ล็อกอินแล้วรับ temporary credentials ที่จำกัดสิทธิ์จาก Cognito Identity Pool ผ่าน STS"
      ],
      "answerIndex": 3,
      "explanation": "ต้องใช้ **Identity Pool + temporary credentials จาก STS** ที่ผูกกับ IAM role สิทธิ์จำกัด (และใช้ policy variable แยกตามผู้ใช้ได้) · Administrator เกินความจำเป็นและยังเป็น key ถาวร · เข้ารหัสด้วย KMS แต่ฝังในแอปยังต้องถอดรหัส key ได้ จึงไม่แก้ปัญหา · SharedPreferences ไม่ใช่ที่ปลอดภัยสำหรับ secret เพราะแกะ/root อ่านได้"
    },
    {
      "q": "ทีมมี custom login server ของตัวเองที่ยืนยันตัวตนผู้ใช้อยู่แล้ว และต้องการให้ผู้ใช้เหล่านี้ได้ AWS temporary credentials ผ่าน Cognito **โดยไม่ย้ายผู้ใช้เข้า User Pool และไม่ใช้ social/SAML IdP** ควรใช้แนวทางใด?",
      "options": [
        "Developer authenticated identities ใน Identity Pool ที่ใช้ระบบล็อกอินของทีมเป็น provider",
        "Cognito Sync ที่ซิงก์ session ของ login server เดิมเข้า Identity Pool ให้อัตโนมัติทุกครั้ง",
        "Unauthenticated identities ใน Identity Pool แล้วให้ login server ส่ง role ARN มาให้",
        "สร้าง Hosted UI ให้ผู้ใช้เดิมสมัครใหม่ทั้งหมดใน User Pool ก่อนจึงแลก credentials"
      ],
      "answerIndex": 0,
      "explanation": "**Developer authenticated identities** ให้ Identity Pool ใช้ระบบ login ของทีมเองเป็น provider แล้วออก temporary credentials ได้โดยไม่ต้องย้ายผู้ใช้ · Cognito Sync เป็นบริการ sync ข้อมูลผู้ใช้ (deprecated) ไม่ใช่ federation · unauthenticated identity ได้ guest role ไม่แยกตามผู้ใช้ · ให้สมัครใหม่ทั้งหมดขัดโจทย์ที่ไม่ย้ายผู้ใช้"
    },
    {
      "q": "ทีมสร้าง IAM role ให้ Identity Pool แต่ผู้ใช้เรียก AssumeRoleWithWebIdentity แล้วถูกปฏิเสธ ตรวจพบว่า trust policy ของ role ยังไม่ได้ตั้งค่า ควรกำหนด trust policy ให้ role อย่างไรให้ **จำกัดเฉพาะ Identity Pool นี้** ?",
      "options": [
        "Principal เป็น cognito-idp.amazonaws.com, action sts:AssumeRole และเงื่อนไข aud เท่ากับ user pool ID ของแอป",
        "Principal เป็น cognito-identity.amazonaws.com, action sts:AssumeRoleWithWebIdentity และเงื่อนไข aud เท่ากับ identity pool ID",
        "Principal เป็น account root ของ AWS, action sts:AssumeRole และไม่มีเงื่อนไขเพิ่มเติม",
        "Principal เป็น lambda.amazonaws.com, action sts:AssumeRole และเงื่อนไข aud เท่ากับ identity pool ID"
      ],
      "answerIndex": 1,
      "explanation": "trust policy ต้องให้ **`cognito-identity.amazonaws.com`** assume ผ่าน **`sts:AssumeRoleWithWebIdentity`** พร้อมเงื่อนไข **`aud`** = identity pool ID (และ `amr` = authenticated/unauthenticated) · `cognito-idp` คือ User Pool ซึ่งไม่ assume role แทน Identity Pool · root principal ไม่มีเงื่อนไข จึงกว้างเกินไป · lambda.amazonaws.com ใช้กับ execution role ของ Lambda"
    }
  ]
};

export default topic;
