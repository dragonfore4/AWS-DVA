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
          "text": "**Amazon Cognito** คือบริการจัดการ identity สำหรับ web/mobile app (identity = ตัวตนของผู้ใช้ ใครสมัคร ใครล็อกอิน และมีสิทธิ์ทำอะไร)"
        },
        {
          "type": "paragraph",
          "text": "Cognito แบ่งเป็น 2 บริการหลักที่มักสับสนกันในข้อสอบ และมัก **ใช้ร่วมกัน** เป็น chain"
        },
        {
          "type": "bulletList",
          "items": [
            "**Cognito User Pools (CUP)** = serverless user directory ทำหน้าที่ **authentication** (ยืนยันว่าคุณคือใคร: sign-up/sign-in) และออก **JWT tokens** (JSON Web Token = บัตรดิจิทัลที่ลงลายเซ็นแล้ว ใช้พิสูจน์ตัวตน)",
            "**Cognito Identity Pools (CIP / Federated Identities)** = แลก identity/token เป็น **temporary AWS credentials** ผ่าน **STS** (Security Token Service = บริการออก credentials ชั่วคราว) เพื่อเข้าถึง AWS resources โดยตรง",
            "**Cognito Sync** = sync ข้อมูล user preferences ข้ามอุปกรณ์ — ปัจจุบัน **deprecated** (ใช้ AWS AppSync แทน)"
          ]
        },
        {
          "type": "paragraph",
          "text": "ทำไมต้องใช้ Cognito แทน IAM:"
        },
        {
          "type": "bulletList",
          "items": [
            "ช่วยให้ผู้ใช้ภายนอก (external users) ลงทะเบียนและล็อกอินได้แบบ serverless โดยไม่ต้องดูแล server เอง",
            "ต่างจาก **IAM** ที่ออกแบบสำหรับ user ภายในองค์กร (จำนวนหลักร้อย) ส่วน Cognito รองรับ user นับล้านได้"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำประโยคทอง: **CUP ออก JWT (authentication), CIP ออก AWS credentials (authorization)**. ข้อสอบ DVA-C03 ชอบถามว่าควรใช้บริการไหนตาม scenario. ถ้าโจทย์พูดถึง login/sign-up เลือก CUP. ถ้าพูดถึงเข้าถึง S3/DynamoDB โดยตรงจาก client เลือก CIP",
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
          "text": "**Cognito User Pools (CUP)** คือ **serverless user directory** (ที่เก็บรายชื่อผู้ใช้แบบ serverless) ที่จัดการ database ของผู้ใช้สำหรับ web/mobile app"
        },
        {
          "type": "heading",
          "text": "ฟีเจอร์หลักของ User Pools"
        },
        {
          "type": "paragraph",
          "text": "**IdP** (Identity Provider) = ผู้ให้บริการยืนยันตัวตนภายนอก เช่น Google หรือระบบ SSO ขององค์กร"
        },
        {
          "type": "bulletList",
          "items": [
            "รองรับ sign-up/sign-in ทั้งแบบ username/password และผ่าน external IdP",
            "เมื่อ login สำเร็จ CUP จะออก **JWT tokens** กลับมา"
          ]
        },
        {
          "type": "paragraph",
          "text": "รายการฟีเจอร์ที่ User Pools มีให้ (ไม่ต้องเขียนเอง):"
        },
        {
          "type": "bulletList",
          "items": [
            "รองรับ **simple login** (username/email + password)",
            "**Password policy** กำหนดความยาวขั้นต่ำและประเภทตัวอักษร (uppercase/lowercase/number/special)",
            "**MFA** (Multi-Factor Authentication = ยืนยันตัวตนมากกว่า 1 ขั้น) รองรับ SMS และ TOTP (รหัสเปลี่ยนทุกไม่กี่วินาทีจากแอปบนมือถือ)",
            "**Email & phone number verification**",
            "รองรับ **federation** (ให้ login ด้วยบัญชีจากที่อื่น) กับ Social (Google/Facebook/Amazon/Apple), **OIDC** และ **SAML** (สองมาตรฐานสำหรับ login ผ่าน IdP ดูหัวข้อ 05)",
            "**Managed login / Hosted UI** หน้า login/sign-up สำเร็จรูป (ดูหัวข้อ Hosted UI)",
            "**Lambda triggers** รันโค้ด custom ในจังหวะต่างๆ ของ auth flow (ดูหัวข้อ 04)",
            "**Account takeover protection** / Adaptive authentication (Advanced Security)"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "CUP integrate ได้กับ **API Gateway** และ **Application Load Balancer (ALB)** โดยตรง เพื่อ offload การ authenticate user ออกจาก backend (ให้ด่านหน้าตรวจ login แทน ไม่ต้องเขียนในแอป ดูหัวข้อ 06)"
        },
        {
          "type": "heading",
          "text": "Threat protection (Advanced Security)"
        },
        {
          "type": "paragraph",
          "text": "ฟีเจอร์ป้องกันการเข้าสู่ระบบที่น่าสงสัย โดยประเมินความเสี่ยงของแต่ละ login แล้วเลือกว่าจะอนุญาต ขอ MFA หรือบล็อก:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Adaptive authentication**: Cognito ให้ **risk score** จาก IP, user agent, ระยะห่างทางภูมิศาสตร์ แล้วตอบสนองได้ 4 แบบ: **Allow, Optional MFA, Require MFA, Block**",
            "รองรับ **compromised credentials check** (ตรวจรหัสผ่านที่รั่วไหลจากที่อื่นแล้วบล็อกหรือบังคับ MFA)",
            "Cognito จัดระดับ risk ของแต่ละ session เป็น **High / Medium / Low / No Risk** แล้วเลือก action ต่อระดับได้",
            "**publish metrics ไปที่ CloudWatch**",
            "ส่ง user activity log ออกไป **CloudWatch Logs, S3 หรือ Data Firehose** ได้",
            "ปัจจุบัน AWS เรียกชุดฟีเจอร์นี้ว่า **threat protection** (เดิมคือ Advanced Security)"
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
        },
        {
          "type": "paragraph",
          "text": "ฝั่ง backend ที่รับ token ต้องตรวจว่า token ไม่ปลอม (**claims** = ข้อมูลที่อยู่ใน token เช่น email, **JWKS** = ชุด public key ที่ใช้ตรวจลายเซ็น):"
        },
        {
          "type": "bulletList",
          "items": [
            "ID token และ access token เป็น JWT ที่เข้ารหัสแบบ **base64url** (header.payload.signature) ถอดเป็น JSON อ่านได้ ส่วน **refresh token ถูกเข้ารหัส** อ่านไม่ได้ มีแต่ User Pool เปิดอ่านได้",
            "ฝั่ง backend ต้อง **verify signature** ของ JWT ก่อนเชื่อ claims",
            "ใช้ public key ใน JWKS ที่ `https://cognito-idp.<region>.amazonaws.com/<userPoolId>/.well-known/jwks.json`",
            "endpoint นี้ **ไม่ได้อยู่บน custom/prefix domain** ของ User Pool",
            "API Gateway Cognito authorizer ทำขั้นตอน verify นี้ให้อัตโนมัติ ไม่ต้องเขียนโค้ดเอง"
          ]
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
          "text": "**Hosted UI** เป็นหน้าเว็บ sign-in/sign-up สำเร็จรูปที่ AWS host ให้ ช่วยลดงานสร้าง frontend authentication"
        },
        {
          "type": "heading",
          "text": "Domain และรุ่นของหน้า login"
        },
        {
          "type": "paragraph",
          "text": "Hosted UI ต้องมี **User Pool domain** (ชื่อเว็บที่หน้า login อยู่) และมีสองรุ่นให้เลือก (**feature plan** Lite/Essentials/Plus = แพ็กเกจฟีเจอร์ของ User Pool):"
        },
        {
          "type": "bulletList",
          "items": [
            "User Pool domain มี 2 แบบ: **Cognito prefix domain** (ชื่อห้ามมีคำว่า `aws`, `amazon`, `cognito`) หรือ **custom domain** ของเราเอง ซึ่งต้องจัดการ SSL certificate และ DNS เอง",
            "domain เดียวกันนี้ host ทั้งหน้า login (managed login / classic hosted UI) และ OIDC endpoints อย่าง `authorize`, `token`, `userInfo` ทำให้ user pool ทำหน้าที่เป็น OAuth 2.0 / OIDC authorization server ได้",
            "**Managed login** (รุ่นใหม่) — มี branding editor แบบ visual ใช้ได้ใน feature plan **Essentials / Plus**",
            "**classic hosted UI** (รุ่นเก่า) — ปรับแต่งด้วยไฟล์ logo + CSS และเป็นตัวเลือกเดียวของ plan **Lite**",
            "domain หนึ่งเลือกใช้ได้อย่างใดอย่างหนึ่ง ไม่ใช้พร้อมกัน",
            "domain ใหม่/ที่แก้ไขอาจใช้เวลา propagate (custom domain ใหม่ได้ถึง 1 ชั่วโมง) จึงอย่าตกใจถ้าเปิดไม่ได้ทันที"
          ]
        },
        {
          "type": "paragraph",
          "text": "สิ่งที่ Hosted UI ทำได้ (**ACM** = AWS Certificate Manager บริการออก SSL certificate):"
        },
        {
          "type": "bulletList",
          "items": [
            "ปรับแต่ง logo และ CSS ได้",
            "ใช้ **custom domain** ได้ (ต้องมี ACM certificate ใน us-east-1)",
            "รองรับ social/SAML/OIDC federation ในตัว"
          ]
        },
        {
          "type": "heading",
          "text": "App Client"
        },
        {
          "type": "paragraph",
          "text": "**App Client** คือ entity ที่ represent แต่ละแอปที่เชื่อมกับ User Pool (เช่น เว็บ 1 ตัว มือถือ 1 ตัว แยก app client กัน)"
        },
        {
          "type": "paragraph",
          "text": "สิ่งที่ตั้งค่าที่ App Client (**OAuth flow** = ขั้นตอนขอ token ตามมาตรฐาน OAuth, **scope** = ขอบเขตสิทธิ์ที่ขอ):"
        },
        {
          "type": "bulletList",
          "items": [
            "กำหนด config เช่น **token validity**, **allowed OAuth flows & scopes**, callback/logout URLs",
            "**client secret** ใช้กับ server-side app — ไม่ควรใช้ใน public/SPA/mobile (เพราะ secret จะรั่วจากโค้ดฝั่ง client)"
          ]
        },
        {
          "type": "heading",
          "text": "Lambda Triggers ที่พบบ่อย"
        },
        {
          "type": "paragraph",
          "text": "**Lambda trigger** = ฟังก์ชัน Lambda ที่ Cognito เรียกให้อัตโนมัติ ณ จังหวะหนึ่งของการสมัคร/ล็อกอิน เพื่อให้เราแทรก logic เอง ตัวที่พบบ่อย:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Pre Sign-up** / **Pre Authentication** — validate ก่อนสมัคร/ก่อน login",
            "**Post Confirmation** / **Post Authentication** — ทำงานหลังยืนยัน/login สำเร็จ",
            "**Custom Message** — customize ข้อความ verification/MFA",
            "**Pre Token Generation** — ปรับ claims ใน token ก่อนออก token (ดูหัวข้อถัดไป)",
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
          "type": "paragraph",
          "text": "ข้อจำกัดด้านเวลาของ Lambda trigger ที่ต้องรู้:"
        },
        {
          "type": "bulletList",
          "items": [
            "**Lambda triggers ถูกเรียกแบบ synchronous** (ยกเว้น custom sender) และต้องตอบ **ภายใน 5 วินาที** (ปรับไม่ได้) มิฉะนั้นจะ timeout/ถูก retry"
          ]
        },
        {
          "type": "heading",
          "text": "Pre Token Generation: ใส่ข้อมูลเพิ่มลงใน token"
        },
        {
          "type": "paragraph",
          "text": "**ปัญหา:** backend อยากรู้ข้อมูลของ user (เช่น plan หรือ tenant) ทุก request ถ้าให้ backend ไปค้น database ทุกครั้งจะช้าและซ้ำซ้อน"
        },
        {
          "type": "paragraph",
          "text": "**ทางออก** คือใช้ trigger นี้ และมี event หลายเวอร์ชัน (**V1_0/V2_0/V3_0**) ที่ปรับ token ได้ไม่เท่ากัน:"
        },
        {
          "type": "bulletList",
          "items": [
            "**V1_0** — ปรับได้เฉพาะ **ID token** (เพิ่ม/แก้/ซ่อน claim และ override group กับ role) ส่วน group override มีผลกับ `cognito:groups` ใน access token ด้วย",
            "**V2_0** — ปรับ **access token** ได้ด้วย เช่น เพิ่ม/ซ่อน **scope** และใส่ claim ที่เป็น JSON หรือ array ได้",
            "**V3_0** — เหมือน V2_0 แต่ใช้กับ access token ของ **machine-to-machine (client credentials)** ได้ด้วย",
            "V2_0 และ V3_0 ใช้ได้ใน feature plan **Essentials / Plus** (V1_0 เป็นค่า default)",
            "ใน response ใช้ `claimsToAddOrOverride` เพื่อเพิ่ม/แก้ claim และ `claimsToSuppress` เพื่อซ่อน claim",
            "claim บางตัวแก้ไม่ได้ เช่น `sub`, `iss`, `exp` และ claim ที่ขึ้นต้นด้วย `cognito:` (ยกเว้น `cognito:groups`, `cognito:roles`, `cognito:preferred_role`)"
          ]
        },
        {
          "type": "paragraph",
          "text": "ลำดับการทำงานของวิธีแก้ปัญหาข้างต้น:"
        },
        {
          "type": "bulletList",
          "items": [
            "**ทางออก:** ให้ Cognito เรียก Lambda **ก่อนออก token**",
            "Lambda ไปอ่านข้อมูล (เช่นจาก DynamoDB) แล้วใส่เป็น **claim** ใน token",
            "ฝั่ง backend อ่าน claim จาก token ได้เลยโดยไม่ต้องค้นซ้ำ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ \"อยากให้ token มี plan ของ user โดย backend ไม่ต้องค้น database ทุก request\" → **Pre Token Generation Lambda trigger** (เพิ่ม claim) ไม่ใช่ Post Authentication เพราะ trigger นั้นทำงานหลัง token ถูกออกแล้ว"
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
          "type": "paragraph",
          "text": "ชนิดของ IdP ที่เชื่อมได้ (**OpenID Connect (OIDC)** และ **SAML 2.0** คือมาตรฐานเปิดสำหรับ login ผ่าน IdP, **SSO** = login ครั้งเดียวใช้ได้หลายระบบ):"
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
          "text": "ALB ทำ authentication แทน backend ได้ ด้วย listener rule action 2 แบบ (**listener rule** = กฎของ ALB ว่า request แบบไหนให้ทำอะไร) ก่อนใช้ต้องเตรียมสิ่งเหล่านี้:"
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
          "type": "paragraph",
          "text": "2 action ที่เลือกใช้ได้ (ตัวที่สองใช้กับ IdP อื่นที่ไม่ใช่ Cognito):"
        },
        {
          "type": "bulletList",
          "items": [
            "**`authenticate-cognito`** — ใช้กับ Cognito User Pool",
            "**`authenticate-oidc`** — ใช้กับ OIDC-compliant IdP ใดๆ",
            "ตามด้วย action `forward` ไปยัง target group — backend ไม่ต้องเขียน login เอง",
            "การ login ผ่าน **Social IdP** (Amazon/Facebook/Google) หรือ **corporate identity** (SAML/OIDC) ทำผ่าน federation ของ User Pool ที่ผูกกับ ALB"
          ]
        },
        {
          "type": "paragraph",
          "text": "ถ้า user ยังไม่ login ALB จะทำอะไร ขึ้นกับค่า `OnUnauthenticatedRequest`:"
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
          "type": "paragraph",
          "text": "หลัง login สำเร็จ ALB ใส่ข้อมูลผู้ใช้ไว้ใน HTTP header 3 ตัวนี้ให้ backend อ่าน (target = server ที่อยู่หลัง ALB):"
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
          "type": "paragraph",
          "text": "สรุปวิธี integrate กับแต่ละบริการหน้าบ้าน:"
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
          "body": "**API Gateway:** validate Cognito JWT แบบ **ไม่ต้องเขียน code** → **Cognito User Pools authorizer**. **ALB:** ต้องการ login ผ่าน Cognito/Google/SAML ที่หน้า ALB โดย app ไม่แตะ login → **authenticate-cognito** บน HTTPS listener. **IdP ที่ไม่ใช่ Cognito** → **authenticate-oidc**",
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
          "text": "**Cognito Identity Pools (Federated Identities)** แลก identity เป็น **temporary, limited-privilege AWS credentials** (credentials ชั่วคราวสิทธิ์จำกัด) เพื่อให้ client เข้าถึง AWS resources โดยตรง เช่น S3, DynamoDB"
        },
        {
          "type": "heading",
          "text": "Authenticated vs Guest"
        },
        {
          "type": "paragraph",
          "text": "Identity Pool รับ identity จากหลายแหล่ง แล้วแลกเป็น credentials ผ่าน STS:"
        },
        {
          "type": "bulletList",
          "items": [
            "identity ที่รับได้: token จาก CUP, social IdP, SAML, OIDC หรือแม้แต่ developer-authenticated",
            "แลกผ่าน **STS** (AssumeRoleWithWebIdentity)"
          ]
        },
        {
          "type": "paragraph",
          "text": "แบ่งผู้ใช้เป็น 2 กลุ่ม แต่ละกลุ่มได้ IAM role ต่างกัน (**IAM role** = ชุดสิทธิ์ที่สวมใช้ชั่วคราว):"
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
          "type": "paragraph",
          "text": "รายละเอียดการตั้งค่า role (**trust policy** = ข้อกำหนดว่าใครมีสิทธิ์ assume role นี้) และกติกาของ rules-based mapping:"
        },
        {
          "type": "bulletList",
          "items": [
            "**IAM role ของ Identity Pool** ต้องมี **trust policy** ให้ **`cognito-identity.amazonaws.com`** assume ผ่าน `sts:AssumeRoleWithWebIdentity` พร้อมเงื่อนไข **`aud`** = identity pool ID (และ `amr` = authenticated/unauthenticated)",
            "**Developer authenticated identities**: ใช้ระบบล็อกอินของเราเอง (custom login server) เป็น provider ของ Identity Pool",
            "**Rules-based mapping**: แต่ละ rule = claim + match type (**Equals / NotEqual / StartsWith / Contains**) + value + IAM role",
            "ประเมินตามลำดับ และใช้ role ของ **rule แรกที่ match**",
            "ตั้งได้สูงสุด **25 rules ต่อ provider**",
            "ถ้าไม่มี rule ใดตรง ให้เลือกได้ว่าจะ **ใช้ default authenticated role** หรือ **Deny request**",
            "ระวัง: ห้าม map claim ที่ **user แก้เองได้** ไปยัง role สิทธิ์สูง เพราะ user จะให้ตัวเองได้ role นั้น. ถ้าใช้ role จาก group ของ User Pool ต้องเลือก **Choose role from token** ที่ Identity Pool"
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
          "text": "ตัวอย่าง: จำกัดให้ user เข้าถึงเฉพาะ S3 prefix (โฟลเดอร์ใน bucket) ที่ตรงกับ identity ของตน ด้วยตัวแปร **${cognito-identity.amazonaws.com:sub}** ซึ่ง AWS จะแทนที่ด้วย ID ของ user คนที่เรียกจริงตอน evaluate policy"
        },
        {
          "type": "code",
          "text": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [\n    {\n      \"Effect\": \"Allow\",\n      \"Action\": [\"s3:GetObject\", \"s3:PutObject\"],\n      \"Resource\": [\n        \"arn:aws:s3:::my-bucket/${cognito-identity.amazonaws.com:sub}/*\"\n      ]\n    }\n  ]\n}",
          "lang": "json"
        },
        {
          "type": "paragraph",
          "text": "สำหรับ DynamoDB ใช้ condition **dynamodb:LeadingKeys** (ค่า partition key ของ item) เพื่อจำกัด row-level access ตาม identity id"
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
          "type": "paragraph",
          "text": "ลำดับ 4 ขั้นจาก login จนได้ใช้ AWS:"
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
      "q": "A startup builds a mobile app for restaurants. Hundreds of thousands of users sign up and sign in with an email and password. The team wants a user directory that handles sign-up/sign-in, password policy, and MFA out of the box, and wants the app to receive tokens to authenticate with a backend API, **without managing servers or a user database itself**. What should it choose?",
      "options": [
        "A Cognito User Pool, a serverless user directory that issues JWTs after authentication.",
        "A Cognito Identity Pool that stores user data and issues ID tokens to the app after users sign in successfully.",
        "One IAM user per app user, with an account password policy and MFA enforced through IAM.",
        "AWS Managed Microsoft AD, with AWS operating the domain controllers and the app authenticating through LDAP."
      ],
      "answerIndex": 0,
      "explanation": "A User Pool is a serverless user directory that handles sign-up/sign-in, password policy, and MFA and issues JWTs · An Identity Pool is not a user directory and is not an issuer of JWTs for authenticating users to a backend API; it exchanges an identity for AWS credentials · IAM users are designed for a small number of people in an organization and do not scale to hundreds of thousands · Managed Microsoft AD is a directory for Windows/enterprise use with high cost and overhead and is not suitable for a mobile app that needs JWTs"
    },
    {
      "q": "A company's photo mobile app lets signed-in users upload photos directly from the device to an S3 bucket. Users already sign in through a Cognito User Pool, and the app holds an ID token from the User Pool. The team wants the client to get temporary access to S3 **without embedding a permanent access key in the app**. What should it do?",
      "options": [
        "Attach the User Pool ID token to S3 `PutObject` calls directly and configure the bucket policy to trust that token.",
        "Use a Cognito Identity Pool to exchange the user's token for temporary AWS credentials through STS under a designated IAM role.",
        "Create a single shared IAM user and store its access key in AWS Secrets Manager for the app to retrieve when it starts.",
        "Use Cognito Sync to synchronize credentials to every device of users who sign in with the same User Pool."
      ],
      "answerIndex": 1,
      "explanation": "An Identity Pool exchanges an identity (it accepts the ID token from the User Pool) for temporary credentials through STS, so S3 can be called without a permanent key · A JWT is not AWS credentials, so it cannot be used to sign or call S3 directly · Retrieving the permanent key of a shared IAM user from Secrets Manager is still a long-term credential held by the client, and every user gets the same permissions · Cognito Sync synchronizes user data (and is deprecated) and does not distribute credentials"
    },
    {
      "q": "A developer wants users of a web app to sign in through a Cognito User Pool and then call DynamoDB directly from the browser using the AWS SDK for JavaScript, with no backend in between. The team laid out a flow in 4 steps. Which option has the steps in the **correct order**?",
      "options": [
        "Sign in to the Identity Pool and get a JWT, send the JWT to the User Pool, the User Pool calls STS, use the credentials to call DynamoDB.",
        "Sign in to the User Pool and get a JWT, send the JWT directly to DynamoDB, DynamoDB calls STS, use the resulting credentials to call APIs.",
        "Sign in to the User Pool and get a JWT, send the JWT to the Identity Pool, the Identity Pool exchanges the token with STS, use the temporary credentials to call DynamoDB.",
        "Sign in to the User Pool and get AWS credentials, send the credentials to the Identity Pool, the Identity Pool issues a JWT, call DynamoDB with the JWT."
      ],
      "answerIndex": 2,
      "explanation": "The correct order: User Pool (authentication, yielding a JWT) → the Identity Pool receives the JWT → STS `AssumeRoleWithWebIdentity` returns temporary credentials → call the AWS resource · An Identity Pool does not issue JWTs and a User Pool does not call STS for you · DynamoDB does not accept a JWT directly and does not call STS for the client · A User Pool issues JWTs, not AWS credentials, and an Identity Pool does not issue JWTs"
    },
    {
      "q": "A team builds a web app where users upload personal files to the same S3 bucket, and each person must access only their own prefix `my-bucket/<identity-id>/*`. The team already uses a Cognito Identity Pool and wants to **use a single IAM role for all users**, without creating a role or policy per user. What should it do?",
      "options": [
        "Use the policy variable `${aws:userid}` in the role's Resource, because the value is replaced with the Cognito user's identity ID.",
        "Use rules-based role mapping to automatically create a new role for each signed-in user and specify the prefix in that role.",
        "Write one bucket policy statement per user, naming the Cognito username as the principal and restricting the user's own prefix.",
        "Use the policy variable `${cognito-identity.amazonaws.com:sub}` in the Resource of the role attached to the Identity Pool."
      ],
      "answerIndex": 3,
      "explanation": "`${cognito-identity.amazonaws.com:sub}` is replaced with the user's identity ID at evaluation time, so a single role can restrict access by prefix (for DynamoDB, use `dynamodb:LeadingKeys`) · `aws:userid` is the value for an IAM principal/role session, not the Cognito identity ID · Role mapping selects a role based on a claim and does not create per-user roles or partition prefixes · A bucket policy per user does not scale, and the principal for an Identity Pool is the role, not a username"
    },
    {
      "q": "A news app has public content that visitors who are not signed in must be able to read from S3, while signed-in members must also be able to upload comment attachments to S3. The team already uses Cognito and wants both groups of users to receive different permissions following **least privilege** within a **single Identity Pool**. How should it configure this?",
      "options": [
        "Enable unauthenticated identities and define separate IAM roles for guests (read-only) and authenticated users (read and write).",
        "Enable only authenticated identities and use a single IAM role that allows both read and write on S3, controlling writes in the app code.",
        "Create two Identity Pools, one for guests and one for members, and have the app choose the pool based on sign-in status.",
        "Have visitors enter through a User Pool with a shared guest account and call S3 directly with the resulting JWT."
      ],
      "answerIndex": 0,
      "explanation": "An Identity Pool supports unauthenticated (guest) identities with a limited-permission role, and authenticated identities that get a role with more permissions, in the same pool · A single role that can write grants excess permissions and relies on client-side code, which cannot be trusted · Two pools conflict with the requirement for one pool and add overhead · A JWT cannot call S3 directly, and a shared account violates security principles"
    },
    {
      "q": "A company uses a Cognito Identity Pool with users who sign in through a User Pool and wants users to receive different IAM roles depending on a claim value in the token. For example, if the email contains `@admin.example.com` the user gets the admin role, and otherwise gets the standard role. The team wants to configure this in the Identity Pool **without writing code to select the role**. What should it use?",
      "options": [
        "A Pre Token Generation Lambda trigger on the User Pool to put a role ARN in a claim for the Identity Pool to use.",
        "Rules-based role mapping of the Identity Pool, which matches claim values to IAM roles.",
        "Token-based role mapping using the `cognito:preferred_role` claim, which the User Pool automatically adds for every user.",
        "Set the default authenticated role to the admin role and use an S3 bucket policy to restrict users whose email does not match the condition."
      ],
      "answerIndex": 1,
      "explanation": "Rules-based role mapping selects an IAM role from a claim value directly in the Identity Pool configuration with no code (match types: Equals, NotEqual, StartsWith, Contains, for example Contains with the domain in the email) · Pre Token Generation requires writing a Lambda and also requires token-based mapping, which is not a no-code path · Token-based mapping relies on `cognito:roles`/`cognito:preferred_role`, which the User Pool sets from the user's groups, not from the email automatically · A default admin role gives everyone excessive permissions first"
    },
    {
      "q": "A SaaS team wants to add the custom claims `department` and `tenant_id` to the ID token that a Cognito User Pool issues to users on every sign-in. The user data is stored in DynamoDB. The team wants to do this on the User Pool side only, **without modifying the client app**, and the data must be fresh each time a token is issued. What should it use?",
      "options": [
        "A Post Authentication Lambda trigger that fetches the data from DynamoDB and writes the values as custom attributes of the user after a successful sign-in.",
        "A Post Confirmation Lambda trigger that fetches the data from DynamoDB and writes the claims into the token after the user confirms the account.",
        "A Pre Token Generation Lambda trigger that fetches the data from DynamoDB and adds the claims before the token is issued.",
        "A Pre Sign-up Lambda trigger that fetches the data from DynamoDB and puts it into the user's data at sign-up."
      ],
      "answerIndex": 2,
      "explanation": "Pre Token Generation runs before Cognito issues the token and can add/modify claims, so the data is fresh each time without modifying the client · Post Authentication runs after the token has already been issued and cannot alter that session's token; writing an attribute affects only the next token, which does not match the requirement · Post Confirmation runs once after account confirmation · Pre Sign-up is used to validate/auto-confirm at sign-up and runs before any token exists"
    },
    {
      "q": "A company has more than 2 million user accounts in an existing authentication system and wants to migrate to a Cognito User Pool. The team does not want to import all the data up front and requires that **users must not have to reset their passwords**. The old system can verify username/password through an internal API. What should it use?",
      "options": [
        "A Pre Authentication Lambda trigger that calls the old system's API and creates the user in the User Pool through `AdminCreateUser` with the original password.",
        "A CSV User Import Job that includes password hashes from the old system, so that users continue to sign in without resetting.",
        "A Post Authentication Lambda trigger that copies user data from the old system into the User Pool after the user signs in successfully through the old system.",
        "A Migrate User Lambda trigger that validates against the old system at the user's first sign-in and then creates the user in the User Pool."
      ],
      "answerIndex": 3,
      "explanation": "The Migrate User trigger migrates users on the fly: at first sign-in Cognito calls the Lambda to verify against the old system and then creates the user with the password, with no reset needed · Pre Authentication is used to validate before sign-in and runs when the user is already in the pool · A CSV import cannot bring in password hashes, so users must set a new password, and it violates the requirement not to import up front · Post Authentication runs after a successful Cognito sign-in, at which point the user does not yet exist in the pool"
    },
    {
      "q": "A bank app's security team wants a Cognito User Pool to detect unusual sign-in behavior, such as signing in from a country far from the usual one or from a new device, and request additional MFA only in risky cases. Normal users should not be prompted for MFA every time, and the team **does not want to write its own detection code**. What should it enable?",
      "options": [
        "Adaptive authentication in Threat protection, which evaluates a risk score and responds automatically, for example by requiring MFA or blocking.",
        "A Pre Authentication Lambda trigger that checks IP and location and enforces MFA by calling the Cognito API only in risky cases.",
        "Set MFA to Required for all users in the User Pool, with a stricter password policy that expires every 30 days.",
        "Enable AWS WAF in front of the User Pool endpoint with a geo-match rule to block unfamiliar countries."
      ],
      "answerIndex": 0,
      "explanation": "Adaptive authentication in Threat protection (formerly called Advanced security, part of the Plus feature plan) evaluates a risk score from IP, device, and behavior and responds automatically, such as requiring MFA, blocking, or just logging, with no code · Pre Authentication requires custom code, which violates the requirement · MFA Required enforces MFA on everyone every time, which is more than needed, and a password policy does not detect risky behavior · WAF geo-match blocks by country in a fixed way and does not assess risk per user"
    },
    {
      "q": "A team has a REST API on Amazon API Gateway that web app users call by sending a token obtained from signing in through a Cognito User Pool in the `Authorization` header. The team wants to validate the User Pool JWT before the request reaches the Lambda backend **without writing and maintaining authorizer code**, and without using SigV4 on the client. What should it choose?",
      "options": [
        "A TOKEN-type Lambda authorizer that verifies the JWT signature with the team's code by fetching the User Pool's JWKS.",
        "The Cognito User Pools authorizer that is built into API Gateway.",
        "IAM authorization (SigV4), with the client obtaining credentials through an Identity Pool and signing every request.",
        "An API key and usage plan issued to each user to identify them before the request reaches the Lambda backend."
      ],
      "answerIndex": 1,
      "explanation": "The Cognito User Pools authorizer validates User Pool JWTs natively without writing a Lambda · A Lambda authorizer works but requires writing and maintaining code yourself, which violates the requirement · IAM (SigV4) requires AWS credentials and adds steps on the client, which the scenario does not want · API keys/usage plans control throttling/quota and are not user authentication"
    },
    {
      "q": "A team has a web application on EC2 behind an Application Load Balancer and already has a Cognito User Pool for its users. The team wants users to have to sign in before reaching the backend, with **no sign-in code in the backend**, with the ALB handling the redirect to the sign-in page, and it wants to use **the Cognito-specific action type**. How should the ALB be configured?",
      "options": [
        "Add an `authenticate-cognito` action to the HTTP listener on port 80, followed by `forward`, and use the ALB's redirect to HTTPS afterward.",
        "Add an `authenticate-oidc` action that points directly to the User Pool's issuer, followed by `forward` to the target group.",
        "Add an `authenticate-cognito` action to the HTTPS listener rule, followed by a `forward` action to the target group.",
        "Switch to a Network Load Balancer with a TLS listener and add an `authenticate-cognito` action to the listener rule."
      ],
      "answerIndex": 2,
      "explanation": "An ALB performs authentication with the `authenticate-cognito` action followed by `forward`, and it requires an HTTPS listener · Authentication actions cannot be used on an HTTP listener · `authenticate-oidc` is for generic OIDC IdPs, whereas the User Pool has a dedicated Cognito action that is easier to configure · An NLB has no authentication action, which is an ALB feature"
    },
    {
      "q": "A team configured an ALB listener rule with the `authenticate-cognito` action, but after users sign in successfully at the Hosted UI, the redirect back to the ALB fails with an error about the redirect URI. The team finds that the Cognito app client has not registered the ALB's callback URL. The team must fix this **without changing the architecture**. Which callback URL should be added to the app client?",
      "options": [
        "`https://<ALB DNS or CNAME>/callback`, which is the standard path for the authorization code flow",
        "`https://<User Pool domain>/oauth2/idpresponse`, which is the endpoint the User Pool uses to receive responses from an IdP",
        "`https://<ALB DNS or CNAME>/saml2/idpresponse`, which is the path used to receive responses from a SAML IdP",
        "`https://<ALB DNS or CNAME>/oauth2/idpresponse`"
      ],
      "answerIndex": 3,
      "explanation": "The ALB uses the callback `https://<ALB DNS or CNAME>/oauth2/idpresponse` (lowercase), which must be registered in the app client · `/callback` is not a path the ALB uses · `<User Pool domain>/oauth2/idpresponse` is the User Pool's endpoint for external IdPs, not the ALB's · `/saml2/idpresponse` is a SAML path, not one used by an ALB with OIDC/Cognito (the callback URL must match the registered value character for character)"
    },
    {
      "q": "A team has a single-page app behind an ALB configured with `authenticate-cognito`, and the app calls an API with AJAX every few seconds. When the ALB session expires, the ALB responds with a 302 redirect to the IdP page, which makes the AJAX calls fail with a CORS error. The team wants the ALB to **return an error directly** so that the JavaScript can handle re-login itself. What should `OnUnauthenticatedRequest` be set to?",
      "options": [
        "`deny`, which makes the ALB return HTTP 401 Unauthorized when the user is not authenticated.",
        "`authenticate`, which redirects the user to the IdP to sign in again every time the session expires.",
        "`allow`, which passes the request to the backend without user claims and lets the backend decide.",
        "`authenticate` with `SessionTimeout` set to the maximum of 7 days so that the session does not expire during use."
      ],
      "answerIndex": 0,
      "explanation": "`deny` makes the ALB return 401 when the request is unauthenticated, which suits AJAX/SPAs that manage re-login themselves · `authenticate` (the default) redirects to the IdP, which disrupts XHR · `allow` lets requests through without claims and suits public/personalized pages, not enforcing sign-in · Extending `SessionTimeout` only delays expiry and does not stop the ALB from redirecting when it expires; the valid values are authenticate, allow, and deny"
    },
    {
      "q": "An EC2 backend behind an ALB that uses `authenticate-cognito` must read user claims (such as email and group) to decide permissions in the app. The backend is in the same VPC, but a security group might be misconfigured to allow direct calls, so the team must **verify that the claims have not been forged** before using them. Which header should it use and what should it do?",
      "options": [
        "Read `x-amzn-oidc-identity`, which the ALB signs, so the `sub` value can be trusted immediately without further checks.",
        "Read `x-amzn-oidc-data`, verify the JWT signature (ES256), and check that the signer matches the ALB's ARN.",
        "Read `x-amzn-oidc-accesstoken` to get the email and group, and verify the signature with the User Pool's public key through the JWKS endpoint.",
        "Read the `Authorization` header, in which the ALB attaches the User Pool's ID token signed with RS256 on every request."
      ],
      "answerIndex": 1,
      "explanation": "`x-amzn-oidc-data` carries the claims as a JWT that the ALB signs with ES256, so the signature must be verified and the `signer` must match the ALB's ARN (the public key is fetched from the regional ELB endpoint) · `x-amzn-oidc-identity` is a plaintext value that is not signed, so it can be forged if a request reaches the backend directly · The ALB signs only `x-amzn-oidc-data`, while `x-amzn-oidc-accesstoken` and `x-amzn-oidc-identity` are unsigned plaintext headers, and an access token has no user claims such as the email that the scenario needs · The ALB does not attach an ID token in the Authorization header as claimed"
    },
    {
      "q": "A team is building a single-page application that signs in through the Cognito Hosted UI and is creating a new app client in the User Pool for the SPA, whose JavaScript runs entirely in the user's browser. The team must choose an app client configuration that is **safe for a public client**, using the authorization code grant with PKCE. What should it do?",
      "options": [
        "Generate a client secret and keep it in an environment variable of the build pipeline that embeds the value in the JavaScript bundle at build time.",
        "Generate a client secret and have the SPA keep it in the browser's `sessionStorage` to use when requesting tokens.",
        "Do not generate a client secret for the app client, because a secret in browser-side code is not confidential.",
        "Use the implicit grant instead to avoid needing a client secret, with tokens returned in the browser's URL fragment."
      ],
      "answerIndex": 2,
      "explanation": "A client secret is for server-side confidential clients only and should not be used with SPAs/mobile apps, where users can inspect the code and extract the value; use authorization code + PKCE with no secret · Embedding it in a bundle at build time still exposes it in the file the browser downloads · Storing it in sessionStorage allows it to be read by JavaScript/XSS · The implicit grant is not authorization code + PKCE as the scenario specifies, and the tokens are exposed in the URL"
    },
    {
      "q": "An internal company app uses a Cognito User Pool whose ID token and access token use the default validity (1 hour). Users do not want to sign in again every hour. The team wants the app to obtain new tokens in the background and users not to be asked for their password again for about 30 days, **without changing any User Pool settings**. What should it use?",
      "options": [
        "Use the existing access token to call the token endpoint and request a new set of ID tokens, because it has broader permissions.",
        "Set the ID token validity to 30 days, because an ID token can be used to request a new access token.",
        "Store the username and password in the device's secure storage and call `InitiateAuth` again in the background every hour.",
        "Use the refresh token (default validity 30 days) to request a new ID token and access token."
      ],
      "answerIndex": 3,
      "explanation": "The refresh token has the longest lifetime (default 30 days, configurable up to 10 years) and is used to request new ID/access tokens without signing in again · An access token is used to authorize access, not to request new tokens · An ID token is not used for renewal, and lengthening its validity increases the risk window for a leaked token (and is not the default as the scenario states) · Keeping the password on the device is a security anti-pattern"
    },
    {
      "q": "A company wants employees to sign in to an internal app with their corporate accounts from ADFS (SAML 2.0), and it plans to add a partner's OIDC IdP in the future. The backend app must accept tokens in the same format regardless of which IdP the user comes from, and the team **does not want to write integration code for each IdP**. What should it do?",
      "options": [
        "Configure a SAML identity provider (and OIDC later) in a Cognito User Pool so that the User Pool acts as a broker that issues standard Cognito JWTs.",
        "Have the app receive the SAML assertion from ADFS itself and convert it to a JWT with the team's code, adding a separate module for each new IdP and managing certificate renewal for each IdP.",
        "Configure a Cognito Identity Pool to accept the SAML assertion from ADFS and have the app use the token that the Identity Pool issues.",
        "Create an IAM SAML provider in the account so that employees sign in through ADFS to receive a role, and pass the role credentials to the app."
      ],
      "answerIndex": 0,
      "explanation": "A User Pool acts as an identity broker that supports social, OIDC, and SAML 2.0 (such as ADFS) and issues a single standard JWT to the app, with no per-IdP code · Writing your own SAML conversion code violates the requirement · An Identity Pool issues AWS credentials, not tokens for a general app · An IAM SAML provider grants access to AWS, not sign-in to an internal app with the same kind of token"
    },
    {
      "q": "A team uses a Pre Sign-up Lambda trigger of a Cognito User Pool to check applicants' email domains against an external system's API. When the external API is slow, sign-ups sometimes fail because the Lambda runs for about 8 seconds, even though the team set the Lambda timeout to 30 seconds. The fix must **still allow validation before sign-up**. What should it do?",
      "options": [
        "Increase the Lambda timeout to 15 minutes so that Cognito can wait as long as needed for the external system's result.",
        "Make the function respond within 5 seconds, because the trigger is synchronous and that limit cannot be changed.",
        "Enable Provisioned Concurrency on the function so that Cognito extends the wait time for the trigger result to 30 seconds.",
        "Change the trigger invocation to asynchronous through the User Pool's trigger invocation type setting."
      ],
      "answerIndex": 1,
      "explanation": "User Pool Lambda triggers are invoked synchronously and must respond within 5 seconds (not adjustable), so the function must be made faster, for example by caching or making a faster API call · A longer Lambda timeout does not change the Cognito-side limit · Provisioned Concurrency reduces cold starts but does not extend Cognito's wait time · Triggers have no asynchronous mode to choose"
    },
    {
      "q": "A team wants users to sign in through the domain `login.example.com` on the Cognito Hosted UI instead of AWS's `amazoncognito.com` domain. The team's User Pool is in the `ap-southeast-1` Region, and the team already has the domain in Route 53. It must prepare the TLS certificate correctly before setting up the custom domain. How should it obtain the certificate?",
      "options": [
        "Request a public certificate from ACM in `ap-southeast-1`, because the User Pool and Hosted UI are in the same Region.",
        "Upload a certificate bought from an external CA to the IAM server certificate store in `ap-southeast-1`.",
        "Request a public certificate from ACM in `us-east-1` for that domain and associate it with the User Pool's custom domain.",
        "Request a certificate from ACM in `us-east-1` and install it on an ALB that the team creates in front of the Hosted UI to terminate TLS."
      ],
      "answerIndex": 2,
      "explanation": "A Hosted UI custom domain uses a CloudFront distribution that AWS manages, so the ACM certificate must be in `us-east-1` regardless of which Region the User Pool is in · An ACM certificate in ap-southeast-1 cannot be used for a Hosted UI custom domain · The IAM certificate store is not the method Cognito uses · The Hosted UI is hosted by AWS, so it does not pass through the team's ALB"
    },
    {
      "q": "A photo-sharing app's developer stored the account's permanent IAM access key in the mobile app code so that users could upload to S3. The security team found this in a scan and ordered a fix that makes it more secure, which must **grant permissions per user with limited permissions** and have credentials that expire on their own. Users already sign in with their email through a Cognito User Pool. What should it change to?",
      "options": [
        "Store the access key in AWS Secrets Manager and have the app fetch it at startup through an endpoint protected by an API key.",
        "Encrypt the access key with KMS and embed it in the app, with the app decrypting it itself when used so that the key is not in plaintext.",
        "Reduce the permissions of the IAM user that owns the key to only `s3:PutObject` on the app's bucket and rotate the key monthly.",
        "Have users sign in and receive temporary, permission-limited credentials from a Cognito Identity Pool through STS."
      ],
      "answerIndex": 3,
      "explanation": "An Identity Pool issues temporary credentials through STS under a limited-permission IAM role and can use policy variables to separate permissions per user, so no permanent key is in the app · Retrieving the key from Secrets Manager is still a long-term key that the client holds and everyone shares · Encrypting the key with KMS but embedding it in the app means decryption permission, which the app must also hold, so it does not solve the problem · Reducing permissions and rotating monthly is still a permanent key shared by all users and is not per user"
    },
    {
      "q": "A team has its own custom login server that already authenticates users, and it wants these users to obtain AWS temporary credentials through Cognito to access S3 directly. The team **does not want to migrate users into a User Pool**, and this system is not a social IdP, OIDC, or SAML provider that Cognito supports directly. What approach should it use?",
      "options": [
        "Developer authenticated identities in an Identity Pool, where the team's backend requests a token from Cognito for users who have already been authenticated.",
        "Unauthenticated identities in an Identity Pool, with the login server passing a role ARN along with the user's request to select the role.",
        "Create a SAML provider in IAM pointing to the team's login server and have users call `AssumeRoleWithSAML` from the app.",
        "Use Cognito Sync to synchronize the login server's sessions into the Identity Pool so that users automatically receive credentials."
      ],
      "answerIndex": 0,
      "explanation": "Developer authenticated identities let an Identity Pool use the team's own login system as a provider: the backend that has authenticated the user requests a token from Cognito for the user and exchanges it for temporary credentials, with no user migration · An unauthenticated identity gets only the guest role, is not separated per user, and does not accept a role ARN from the client · `AssumeRoleWithSAML` requires a SAML 2.0 IdP, which this login server is not · Cognito Sync synchronizes data and is not federation"
    },
    {
      "q": "A team created an IAM role for a Cognito Identity Pool to use with authenticated users, but when users try to use it they are denied when exchanging credentials because the role's trust policy has not been configured. The team wants to define the trust policy to **restrict it to this Identity Pool only** and only to authenticated identities. How should it be written?",
      "options": [
        "A principal of `cognito-idp.amazonaws.com`, the action `sts:AssumeRoleWithWebIdentity`, and a condition that `aud` equals the app's user pool ID.",
        "A federated principal `cognito-identity.amazonaws.com` with `sts:AssumeRoleWithWebIdentity`, with the condition `aud` = the identity pool ID and `amr` = authenticated.",
        "A principal of the same account's root, the action `sts:AssumeRole`, and a condition that `aws:SourceArn` equals the identity pool's ARN.",
        "A principal of `cognito-identity.amazonaws.com`, the action `sts:AssumeRoleWithWebIdentity`, and no additional conditions so that it works with every pool."
      ],
      "answerIndex": 1,
      "explanation": "The trust policy must let `cognito-identity.amazonaws.com` assume the role through `sts:AssumeRoleWithWebIdentity` with the conditions `cognito-identity.amazonaws.com:aud` = the identity pool ID and `amr` = authenticated (or unauthenticated, depending on the role's purpose) · `cognito-idp` is the User Pool, which is not what assumes the role, and a user pool ID is not the aud value for an Identity Pool · The root principal with `AssumeRole` is not the web identity federation path · Omitting conditions lets any pool assume this role, so it is not restricted to a single pool"
    }
  ]
};

export default topic;
