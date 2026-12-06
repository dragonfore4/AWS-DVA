import type { Topic } from "../types";

const topic: Topic = {
  "slug": "cicd",
  "no": "21",
  "title": "AWS CICD",
  "subtitle": "AWS Developer Tools & CI/CD Pipeline",
  "category": "devtools",
  "icon": "GitBranch",
  "summary": "CodeCommit, CodeBuild (buildspec), CodeDeploy (appspec/lifecycle hooks), CodePipeline, CodeArtifact, CodeGuru",
  "readMin": 11,
  "sections": [
    {
      "id": "cicd-concepts",
      "no": "01",
      "title": "แนวคิด CI/CD (Continuous Integration / Delivery / Deployment)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CI/CD** คือแนวคิดที่ทำให้การ build, test, และ deploy โค้ดเป็นแบบอัตโนมัติ เพื่อปล่อยซอฟต์แวร์ได้บ่อยและปลอดภัยขึ้น ก่อนจะเข้าบริการแต่ละตัวของ AWS ต้องแยกให้ออกว่า **CI**, **Continuous Delivery**, และ **Continuous Deployment** ต่างกันตรงไหน เพราะข้อสอบชอบถามเชิงนิยาม"
        },
        {
          "type": "subCard",
          "title": "Continuous Integration (CI)",
          "desc": "นักพัฒนา push โค้ดเข้า code repository (เช่น CodeCommit/GitHub) บ่อยๆ จากนั้น build server (เช่น **CodeBuild**) จะ build + test โค้ดอัตโนมัติ แล้วรายงานผล feedback กลับให้เร็ว เป้าหมายคือ หา bug เร็ว, release เร็ว, deliver บ่อย"
        },
        {
          "type": "subCard",
          "title": "Continuous Delivery",
          "desc": "ทำให้ซอฟต์แวร์ release ออกได้ \"บ่อยและเชื่อถือได้\" โดยทำ deployment ให้เป็นอัตโนมัติ แต่ขั้นตอน push สู่ production ยังต้องมี **manual approval** (มนุษย์กดอนุมัติ)"
        },
        {
          "type": "subCard",
          "title": "Continuous Deployment",
          "desc": "ทุกอย่างอัตโนมัติเต็มรูปแบบ ไปจนถึง production โดย **ไม่มี manual approval** ถ้าผ่าน test ทั้งหมด โค้ดจะ deploy ขึ้น production เอง"
        },
        {
          "type": "comparison",
          "headers": [
            "บริการ AWS",
            "หน้าที่หลัก",
            "เทียบกับเครื่องมือทั่วไป"
          ],
          "rows": [
            [
              "CodeCommit",
              "Source / Git repository (managed)",
              "GitHub / GitLab"
            ],
            [
              "CodeBuild",
              "Build & Test โค้ด",
              "Jenkins build / CircleCI"
            ],
            [
              "CodeDeploy",
              "Deploy ไปยัง EC2/Lambda/ECS/On-prem",
              "Ansible / manual deploy"
            ],
            [
              "CodePipeline",
              "Orchestrate ทุก stage เข้าด้วยกัน",
              "Jenkins Pipeline"
            ],
            [
              "CodeArtifact",
              "เก็บ & แชร์ software packages/dependencies",
              "Nexus / Artifactory"
            ],
            [
              "CodeGuru",
              "ML-powered code review & profiling",
              "SonarQube + APM"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำสูตร: Continuous Delivery = มี manual approval ก่อนขึ้น prod, Continuous Deployment = ไม่มี manual approval (อัตโนมัติเต็มถึง prod). ข้อสอบชอบสลับสองคำนี้",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "codecommit",
      "no": "02",
      "title": "CodeCommit (Git Repository & Authentication)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodeCommit** เป็น managed Git repository บน AWS — โค้ดเก็บใน private repos, scalable, integrate กับ IAM, และ encrypted (KMS) โดยอัตโนมัติ ไม่มี size limit ของ repo ตามที่ต้องจำเชิงตัวเลข แต่จุดที่ออกสอบจริงคือ **การ authenticate** และ **notifications**"
        },
        {
          "type": "heading",
          "text": "วิธี Authentication เข้า CodeCommit"
        },
        {
          "type": "bulletList",
          "items": [
            "**SSH Keys** — ผู้ใช้ configure SSH key ที่ผูกกับ IAM User (จัดการในหน้า IAM)",
            "**HTTPS** — ใช้ AWS CLI Credential helper หรือ **Git Credentials** (HTTPS Git credentials ที่ generate ให้ IAM User)",
            "**ห้าม** ใช้ username/password ของ AWS Console ตรงๆ และ **ไม่ใช้** access keys ในการ git clone โดยตรง"
          ]
        },
        {
          "type": "heading",
          "text": "Authorization & Encryption"
        },
        {
          "type": "bulletList",
          "items": [
            "ควบคุมสิทธิ์ด้วย **IAM Policies** (เช่น จำกัด branch ที่ push ได้ด้วย IAM condition)",
            "Encryption at rest ด้วย **AWS KMS**, in transit ด้วย HTTPS/SSH",
            "Cross-account access ทำผ่าน **IAM Roles + STS (AssumeRole)** — ไม่ใช่การแชร์ credentials"
          ]
        },
        {
          "type": "heading",
          "text": "Notifications & Integrations"
        },
        {
          "type": "paragraph",
          "text": "CodeCommit ส่ง event ได้ผ่าน **SNS / AWS Lambda / EventBridge** เช่น เมื่อมีคน push, มี pull request, หรือ comment. เคสที่ใช้ SNS/Lambda มักเป็น: ป้องกัน branch หลัก, แจ้งเตือน deletion, trigger external build."
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์ถามว่าจะให้ user เข้าถึง CodeCommit อย่างปลอดภัย อย่าเลือกคำตอบที่ใช้ IAM access key/secret key กับ git clone หรือใช้ root user — คำตอบที่ถูกคือ Git credentials over HTTPS หรือ SSH keys associated กับ IAM user",
          "title": "กับดักข้อสอบ"
        },
        {
          "type": "callout",
          "variant": "note",
          "title": "สถานะ CodeCommit และ CodeConnections",
          "body": "**กรกฎาคม 2024** AWS ปิด CodeCommit สำหรับ **ลูกค้าใหม่** (สร้าง repo ใหม่ไม่ได้ถ้าไม่เคยใช้มาก่อน) ส่วน **ลูกค้าเดิมยังใช้งานได้ตามปกติ** ต่อมาเมื่อ **24 พฤศจิกายน 2025** AWS ประกาศให้ CodeCommit **กลับมาเป็น General Availability** และเปิดรับลูกค้าใหม่อีกครั้ง. ในทางปฏิบัติ source ที่พบบ่อยของ CodePipeline คือ **GitHub / GitLab / Bitbucket** ที่เชื่อมผ่าน **AWS CodeConnections** (เดิมชื่อ **CodeStar Connections** — resource เก่าที่ใช้ namespace `codestar-connections` ยังใช้ได้) ซึ่งเป็น resource ที่มี ARN ใช้ร่วมกับ CodePipeline/CodeBuild/CodeDeploy ได้โดยไม่ต้องเก็บ token เอง. เนื้อหา CodeCommit (authentication, IAM, notifications) ยังอยู่ในขอบเขต DVA-C02"
        }
      ]
    },
    {
      "id": "codepipeline",
      "no": "03",
      "title": "CodePipeline (Orchestration)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodePipeline** เป็นเครื่องมือ orchestrate workflow CI/CD แบบ visual — ร้อย stage ต่างๆ เข้าด้วยกัน: **Source → Build → Test → Deploy** (และ stage อื่นๆ ที่กำหนดเอง) เป็น backbone ที่เชื่อม CodeCommit/CodeBuild/CodeDeploy เข้าด้วยกัน"
        },
        {
          "type": "heading",
          "text": "องค์ประกอบหลัก"
        },
        {
          "type": "bulletList",
          "items": [
            "**Stages** — ขั้นตอนใน pipeline (Source, Build, Deploy ฯลฯ) แต่ละ stage มี action ได้หลายตัว (sequential/parallel)",
            "**Artifacts** — output ของแต่ละ stage ถูกเก็บใน **Amazon S3** แล้วส่งต่อเป็น input ให้ stage ถัดไป (ผ่าน artifact store ที่เป็น S3 bucket)",
            "**Manual Approval** — เพิ่ม action ประเภท approval เพื่อให้คนกดอนุมัติก่อนไป stage ถัดไป (= Continuous Delivery)",
            "**EventBridge** — trigger pipeline เมื่อมี event (เช่น push เข้า CodeCommit) เป็นวิธีที่แนะนำแทน polling"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้า pipeline ทำงาน fail ให้ตรวจ CloudWatch Events/EventBridge และ IAM Role/Service Role ของ CodePipeline ก่อน. ถ้า stage ไม่ trigger เมื่อ push code คำตอบมักเป็น EventBridge rule (ไม่ใช่ periodic polling). ปัญหา 'pipeline ทำไม่ได้บาง action' มักเป็น permission ใน service role",
          "title": "กับดักข้อสอบ: pipeline หยุดที่ stage หนึ่ง"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Artifacts ระหว่าง stage เก็บใน S3 เสมอ (ต้องให้ S3 bucket encryption/permission ถูก). ใช้ EventBridge เพื่อ start pipeline แบบ event-driven. Manual approval action เป็นกุญแจของ Continuous Delivery",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "codepipeline-triggers-actions",
      "title": "CodePipeline: Triggers, Action Types & Troubleshooting",
      "blocks": [
        {
          "type": "heading",
          "text": "วิธี trigger pipeline"
        },
        {
          "type": "bulletList",
          "items": [
            "**Events (EventBridge / connection)**: **แนะนำ** ตรวจจับการเปลี่ยนแปลงทันที  |  **Webhooks**: สำหรับ GitHub/Bitbucket/GitLab ผ่าน connection  |  **Polling**: ไม่แนะนำ (ใช้กับ S3/CodeCommit แบบเดิม)"
          ]
        },
        {
          "type": "heading",
          "text": "Action types"
        },
        {
          "type": "bulletList",
          "items": [
            "**Source**: CodeCommit, S3, ECR, GitHub/Bitbucket  |  **Build**: CodeBuild, Jenkins  |  **Test**: CodeBuild, Device Farm",
            "**Deploy**: CloudFormation, CodeDeploy, ECS, Elastic Beanstalk, S3  |  **Invoke**: Lambda, Step Functions",
            "**Manual approval**: ผู้อนุมัติต้องมี `codepipeline:GetPipeline` และ `codepipeline:PutApprovalResult` (ใส่ที่ **source stage ไม่ได้**)",
            "**CloudFormation action**: `CREATE_UPDATE`, `DELETE_ONLY` ฯลฯ ใช้ deploy stack จาก pipeline"
          ]
        },
        {
          "type": "heading",
          "text": "Troubleshooting"
        },
        {
          "type": "bulletList",
          "items": [
            "pipeline/stage/action fail จะส่ง **EventBridge event** ให้ตั้ง alarm/notification ได้  |  **CloudTrail** บันทึก API call ของ pipeline เพื่อ audit"
          ]
        }
      ],
      "no": "04"
    },
    {
      "id": "codebuild-buildspec",
      "no": "05",
      "title": "CodeBuild & buildspec.yml (จุดออกสอบหนัก)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodeBuild** เป็น fully managed build service — compile source, run tests, สร้าง artifacts. ไม่ต้องจัดการ build server เอง, จ่ายตามเวลาที่ใช้ (per-minute). Source มาจาก CodeCommit/S3/GitHub/Bitbucket. คำสั่ง build ถูกนิยามใน **buildspec.yml** ที่อยู่ที่ **root ของ source code** (หรือกำหนด inline ก็ได้)"
        },
        {
          "type": "heading",
          "text": "Phases ใน buildspec.yml (ต้องจำลำดับ)"
        },
        {
          "type": "bulletList",
          "items": [
            "**install** — ติดตั้ง dependencies/packages ที่ build environment ต้องใช้",
            "**pre_build** — คำสั่งก่อน build เช่น login เข้า ECR, npm install",
            "**build** — คำสั่ง build จริง เช่น mvn package, docker build",
            "**post_build** — งานหลัง build เช่น docker push, สร้าง artifact, ส่ง notification",
            "**env** — กำหนด environment variables (plaintext / parameter-store / secrets-manager)",
            "**artifacts** — ระบุไฟล์ output ที่จะส่งไปเก็บใน S3",
            "**cache** — ระบุไฟล์/โฟลเดอร์ที่จะ cache ไป S3 เพื่อ build ครั้งหน้าเร็วขึ้น"
          ]
        },
        {
          "type": "code",
          "text": "version: 0.2\n\nenv:\n  variables:\n    JAVA_HOME: \"/usr/lib/jvm/java-11\"\n  parameter-store:\n    LOGIN_PASSWORD: /CodeBuild/dockerLoginPassword   # จาก SSM Parameter Store\n  secrets-manager:\n    DB_PASSWORD: prod/db:password                    # จาก Secrets Manager\n\nphases:\n  install:\n    runtime-versions:\n      java: corretto11\n    commands:\n      - echo Installing dependencies...\n  pre_build:\n    commands:\n      - echo Logging in to Amazon ECR...\n      - aws ecr get-login-password | docker login --username AWS --password-stdin $REPO_URI\n  build:\n    commands:\n      - echo Build started\n      - mvn package\n  post_build:\n    commands:\n      - echo Build completed, pushing image...\n      - docker push $REPO_URI:latest\n\nartifacts:\n  files:\n    - target/my-app.jar\n    - appspec.yml\n  base-directory: .\n\ncache:\n  paths:\n    - '/root/.m2/**/*'",
          "lang": "yaml"
        },
        {
          "type": "heading",
          "text": "Environment Variables & Secrets"
        },
        {
          "type": "bulletList",
          "items": [
            "**variables** — ค่า plaintext (ห้ามเก็บ secret ที่นี่)",
            "**parameter-store** — ดึงค่าจาก **SSM Parameter Store**",
            "**secrets-manager** — ดึงค่าจาก **AWS Secrets Manager** (เหมาะกับ password/credential ที่ rotate)"
          ]
        },
        {
          "type": "heading",
          "text": "Local Build, VPC & Caching"
        },
        {
          "type": "bulletList",
          "items": [
            "**Local Build** — ทำได้โดยติดตั้ง **CodeBuild Agent** บนเครื่อง (รันใน Docker) เพื่อ debug buildspec ลึกๆ ก่อน push",
            "CodeBuild สามารถรันใน **VPC** เพื่อเข้าถึง resource ส่วนตัว (RDS, ElastiCache, internal service)",
            "Caching เก็บได้ที่ **S3** (เช่น dependencies) หรือ **local cache** เพื่อลดเวลา build",
            "Build environment เป็น Docker — ใช้ image ของ AWS หรือ custom image ของเราเองจาก ECR ได้"
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "body": "ถ้าโจทย์ให้เก็บ DB password/API key สำหรับใช้ตอน build อย่าเลือก plaintext variables ใน buildspec — เลือก parameter-store (SSM) หรือ secrets-manager. ถ้าต้องการ rotation อัตโนมัติ ตอบ Secrets Manager",
          "title": "กับดักข้อสอบ (env vars vs secrets)"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "จำว่า buildspec.yml ต้องอยู่ที่ root ของ source. ถ้า build ช้าเพราะ download dependencies ทุกครั้ง คำตอบคือเพิ่ม cache (S3/local). ถ้า build ต้องเข้าถึง RDS ภายใน VPC ต้อง configure ให้ CodeBuild รันใน VPC",
          "title": "Tips สำหรับการสอบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**CodeBuild ใน VPC**: default build รัน **นอก VPC** ถ้าต้องเข้าถึง RDS/ElastiCache ใน private subnet ต้องตั้ง VPC config และเลือก **private subnet** + **NAT gateway** (เพื่อออก internet) ห้ามใช้ internet gateway แทน NAT",
            "**Logs**: ส่งไป **CloudWatch Logs** และ/หรือ **S3**  |  **Artifacts** ใน S3 เข้ารหัสด้วย **KMS**  |  ความล้มเหลวแจ้งผ่าน **EventBridge/alarm**"
          ]
        }
      ]
    },
    {
      "id": "codedeploy-appspec",
      "no": "06",
      "title": "CodeDeploy: appspec.yml, Deployment Types & Configs",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodeDeploy** ทำหน้าที่ deploy application อัตโนมัติไปยัง **EC2, on-premises, AWS Lambda, และ ECS** ต้องติดตั้ง **CodeDeploy Agent** บน EC2/on-prem (ไม่ต้องสำหรับ Lambda/ECS). ไฟล์คุม deploy คือ **appspec.yml** — ตำแหน่งและเนื้อหาขึ้นกับ compute platform"
        },
        {
          "type": "heading",
          "text": "Deployment Type: In-place vs Blue/Green"
        },
        {
          "type": "comparison",
          "headers": [
            "หัวข้อ",
            "In-place",
            "Blue/Green"
          ],
          "rows": [
            [
              "วิธีทำ",
              "deploy ทับ instances เดิม",
              "สร้างชุดใหม่ (green) แล้วสลับ traffic"
            ],
            [
              "รองรับ platform",
              "EC2/On-prem เท่านั้น",
              "EC2 (ผ่าน ASG/ELB), Lambda, ECS"
            ],
            [
              "Downtime/ความเสี่ยง",
              "มีโอกาส downtime ระหว่าง deploy",
              "ลด downtime, rollback ง่าย (สลับกลับ)"
            ],
            [
              "ค่าใช้จ่าย",
              "ถูกกว่า (ไม่เพิ่ม instance)",
              "แพงกว่าชั่วคราว (รันสองชุด)"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "Deployment Configurations (ความเร็วในการกระจาย traffic)"
        },
        {
          "type": "bulletList",
          "items": [
            "**AllAtOnce** — deploy ทุก instance พร้อมกัน เร็วสุด แต่ downtime สูง เสี่ยงสุด",
            "**HalfAtATime** — ครั้งละ 50% ของ instances",
            "**OneAtATime** — ครั้งละ 1 instance ช้าสุด แต่ปลอดภัยสุด",
            "**Canary** (Lambda/ECS) — ปล่อย traffic เป็น 2 ก้อน เช่น Canary10Percent5Minutes (10% ก่อน รอ 5 นาที แล้วปล่อยที่เหลือ)",
            "**Linear** (Lambda/ECS) — ปล่อย traffic เพิ่มเท่าๆ กันทุกช่วงเวลา เช่น Linear10PercentEvery3Minutes",
            "**AllAtOnce** สำหรับ Lambda/ECS = สลับทั้งหมดทันที"
          ]
        },
        {
          "type": "callout",
          "variant": "note",
          "body": "สำหรับ Lambda/ECS, appspec.yml ใช้ระบุ resource (function/task definition) และ hooks ต่างกัน เช่น Lambda มี BeforeAllowTraffic, AfterAllowTraffic; ECS มี BeforeInstall, AfterInstall, AfterAllowTestTraffic, BeforeAllowTraffic, AfterAllowTraffic. EC2 hooks (BeforeInstall/ApplicationStart) ใช้ไม่ได้กับ Lambda/ECS",
          "title": "appspec สำหรับ Lambda / ECS"
        },
        {
          "type": "bulletList",
          "items": [
            "**EC2/on-prem**: ไฟล์ต้องชื่อ **`appspec.yml`** (YAML) และอยู่ที่ **root ของ revision/source** ไม่เช่นนั้น deployment fail (ใช้ section `files` + `hooks`) | **Lambda/ECS**: ใช้ YAML หรือ JSON ก็ได้ (`Resources` + `Hooks`)",
            "**On-premises**: ต้องลง CodeDeploy agent และ **register instance** (`aws deploy register-on-premises-instance`) | **Deployment group** ระบุเป้าหมายด้วย **tag** ได้"
          ]
        },
        {
          "type": "heading",
          "text": "Rollback"
        },
        {
          "type": "bulletList",
          "items": [
            "Rollback เกิดได้ทั้ง **อัตโนมัติ** (เมื่อ deployment fail หรือ CloudWatch Alarm trigger) หรือ **manual**",
            "CodeDeploy rollback = deploy revision ที่ดี \"ก่อนหน้า\" ใหม่อีกครั้ง (re-deploy last known good) ไม่ใช่การ restore snapshot"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**CodeDeploy กับ ECS** ทำ **blue/green เท่านั้น** (ไม่มี in-place) config สำเร็จรูป เช่น `ECSLinear10PercentEvery3Minutes`, `ECSCanary10Percent5Minutes`, `ECSAllAtOnce`",
            "**CodeDeploy กับ Lambda** (เปลี่ยน traffic ระหว่าง version ผ่าน alias) เช่น `LambdaLinear10PercentEvery3Minutes`, `LambdaCanary10Percent5Minutes`, `LambdaAllAtOnce`",
            "**CodePipeline Manual Approval**: หยุด pipeline รอคนอนุมัติ ผู้อนุมัติต้องมีสิทธิ์ **codepipeline:PutApprovalResult**",
            "**CodeDeploy agent** บน EC2 ต้องมี instance profile ที่อ่าน **S3** (ดึง bundle) ได้",
            "error **InvalidSignatureException – Signature expired** มักเกิดจาก **นาฬิกา instance คลาดเคลื่อน (clock skew)**"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "Canary/Linear ใช้กับ Lambda และ ECS (traffic shifting). HalfAtATime/OneAtATime/AllAtOnce ใช้กับ EC2/On-prem. ถ้าโจทย์ถามว่า script ตรวจ health หลัง deploy ใส่ที่ hook ไหน = ValidateService. ถ้า backup ก่อนติดตั้ง = BeforeInstall",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "codedeploy-ec2-asg",
      "no": "07",
      "title": "CodeDeploy for EC2 & Auto Scaling Group (Lifecycle Hooks)",
      "blocks": [
        {
          "type": "heading",
          "text": "Lifecycle Hooks สำหรับ EC2/On-prem (ออกสอบบ่อยที่สุด)"
        },
        {
          "type": "paragraph",
          "text": "ลำดับ hooks สำคัญมาก: **ApplicationStop → DownloadBundle → BeforeInstall → Install → AfterInstall → ApplicationStart → ValidateService**. หมายเหตุ: **DownloadBundle** และ **Install** เป็น step ที่ CodeDeploy agent ทำเอง เราเขียน script ใส่ hooks อื่นได้"
        },
        {
          "type": "bulletList",
          "items": [
            "**BeforeInstall** — งานก่อนติดตั้ง เช่น backup ไฟล์เดิม, decrypt files",
            "**AfterInstall** — งานหลังไฟล์ลงแล้ว เช่น config, set permission",
            "**ApplicationStart** — สั่งเริ่ม service/แอป",
            "**ValidateService** — ตรวจว่า deploy สำเร็จ/health check (hook สุดท้าย)"
          ]
        },
        {
          "type": "code",
          "text": "version: 0.0\nos: linux\nfiles:\n  - source: /\n    destination: /var/www/html/\nhooks:\n  BeforeInstall:\n    - location: scripts/backup.sh\n      timeout: 300\n      runas: root\n  AfterInstall:\n    - location: scripts/configure.sh\n      timeout: 180\n      runas: root\n  ApplicationStart:\n    - location: scripts/start_server.sh\n      timeout: 60\n      runas: root\n  ValidateService:\n    - location: scripts/health_check.sh\n      timeout: 60\n      runas: root",
          "lang": "yaml"
        },
        {
          "type": "heading",
          "text": "CodeDeploy บน EC2 / ASG"
        },
        {
          "type": "bulletList",
          "items": [
            "**องค์ประกอบ**: application, **deployment group** (เลือก instance ด้วย tag หรือ ASG), **deployment configuration**, **revision** (appspec + code), **IAM service role** (ให้ CodeDeploy เรียก API) และ **instance profile** (ให้ agent อ่าน S3)",
            "**CodeDeploy agent** บน instance เป็นฝ่าย **poll** หา deployment และดึง revision จาก S3/GitHub",
            "**Custom config** เช่น `minimum healthy hosts = 75%` และถ้า instance ล้มเหลว deploy ครั้งถัดไปจะทำ **instance ที่ล้มเหลวก่อน**",
            "**ผูกกับ ASG**: instance ใหม่ที่ ASG เปิดจะถูก deploy อัตโนมัติ  |  **blue/green** จะสร้าง **ASG ใหม่** และ **ต้องมี Load Balancer**",
            "ใน hook script ใช้ตัวแปร **`DEPLOYMENT_GROUP_NAME`** ได้"
          ]
        },
        {
          "type": "bulletList",
          "items": [
            "**Auto Scaling lifecycle hooks**: CodeDeploy ติดตั้งให้เองใน ASG — **launch hook** (เปิดตลอด) deploy revision ให้ instance ใหม่ขณะอยู่ `Pending:Wait` **ก่อนเข้า InService** ถ้า deploy ล้มเหลวจะ **ABANDON** (ASG ยุติ instance แล้วเปิดใหม่) | **termination hook** (optional) รัน lifecycle events เช่น `ApplicationStop` ก่อน instance ถูก terminate",
            "**In-place + ELB**: CodeDeploy จะ **deregister instance ออกจาก load balancer** ระหว่าง deploy แล้ว register กลับหลัง ValidateService",
            "**Blue/green บน EC2**: เลือก **copy ASG** หรือ **manually provision instances** | traffic เปลี่ยนที่ **load balancer** | มีตัวเลือกให้ **terminate instances เดิมหลังรอตามเวลา**"
          ]
        }
      ]
    },
    {
      "id": "codeartifact",
      "no": "08",
      "title": "CodeArtifact (Package Management)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**CodeArtifact** เป็น artifact/package repository แบบ managed สำหรับเก็บและแชร์ **software dependencies** ทำงานร่วมกับ package manager มาตรฐาน: **npm, Maven/Gradle, pip, NuGet, yarn, twine** ฯลฯ ช่วยให้ทีมไม่ต้องตั้ง Nexus/Artifactory เอง"
        },
        {
          "type": "bulletList",
          "items": [
            "สามารถตั้งเป็น **proxy ของ public repository** (เช่น npmjs, PyPI, Maven Central) — เมื่อขอ package ที่ไม่มี จะดึงจาก upstream มา cache ไว้",
            "ควบคุมสิทธิ์ด้วย **IAM** และ **resource policies (domain/repository policy)**",
            "Integrate กับ **CodeBuild** เพื่อดึง dependency ภายในขั้น build อย่างปลอดภัย",
            "**EventBridge** สามารถ trigger เมื่อมี package version ใหม่ถูก publish (เช่น trigger pipeline ให้ build ใหม่)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "ถ้าโจทย์พูดถึงการ host/แชร์ dependencies ภายในองค์กร, proxy ของ public package registry, หรือเก็บ private npm/pip/Maven packages = CodeArtifact. ถ้าเป็น container image = Amazon ECR (ไม่ใช่ CodeArtifact)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    },
    {
      "id": "codeguru-codestar",
      "no": "09",
      "title": "CodeGuru & CodeStar (ยุติบริการแล้ว)",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon CodeGuru** เป็นบริการ ML สองส่วน: **CodeGuru Reviewer** (วิเคราะห์โค้ดเชิงสถิติหา bug/ช่องโหว่/แนวทางที่ดี) และ **CodeGuru Profiler** (วิเคราะห์ runtime performance ของแอปที่กำลังรัน เพื่อหา bottleneck และลดต้นทุน CPU)"
        },
        {
          "type": "comparison",
          "headers": [
            "บริการ",
            "ทำงานช่วงไหน",
            "หน้าที่"
          ],
          "rows": [
            [
              "CodeGuru Reviewer",
              "ก่อน deploy (static analysis)",
              "หา bug, security issue, resource leak, แนะนำปรับปรุงโค้ด"
            ],
            [
              "CodeGuru Profiler",
              "ขณะ runtime (production)",
              "หา performance bottleneck, CPU/heap usage, ลดต้นทุน"
            ]
          ]
        },
        {
          "type": "heading",
          "text": "CodeStar (ยุติบริการ 31 ก.ค. 2024)"
        },
        {
          "type": "paragraph",
          "text": "**AWS CodeStar** เคยเป็น unified UI ที่รวมเครื่องมือ CI/CD (CodeCommit, CodeBuild, CodeDeploy, CodePipeline) ไว้ในที่เดียว ช่วยตั้ง project + CI/CD pipeline ได้เร็วผ่าน template แต่ **AWS ยุติบริการ (discontinued) CodeStar แล้วเมื่อวันที่ 31 กรกฎาคม 2024** — ไม่สามารถสร้างหรือใช้ CodeStar project ได้อีก ปัจจุบันให้ประกอบ pipeline เองจาก **CodePipeline + CodeBuild + CodeDeploy** (นิยาม pipeline เป็น IaC ด้วย CloudFormation/CDK) และเชื่อม source จาก GitHub/GitLab/Bitbucket ผ่าน **AWS CodeConnections**"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "ระวังชื่อ \"CodeStar\" ในข้อสอบ",
          "body": "**AWS CodeStar** (บริการ project/dashboard) ยุติแล้ว อย่าเลือกเป็นคำตอบที่แนะนำสำหรับสร้างระบบใหม่ แต่ **CodeStar Connections** เป็นคนละเรื่อง — เปลี่ยนชื่อเป็น **AWS CodeConnections** และยังใช้งานอยู่ ข้อสอบ/แบบฝึกหัดเก่าอาจยังมีชื่อ CodeStar อยู่"
        },
        {
          "type": "callout",
          "variant": "tip",
          "body": "คำใบ้: 'หา bug/ช่องโหว่ในโค้ด อัตโนมัติด้วย ML' = CodeGuru Reviewer. 'หา bottleneck/ลด CPU cost ตอน runtime' = CodeGuru Profiler. 'เชื่อม GitHub/Bitbucket เป็น source ของ CodePipeline' = CodeConnections (เดิม CodeStar Connections)",
          "title": "Tips สำหรับการสอบ"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "ทีมพัฒนาต้องการให้ทุก commit ที่ผ่าน automated test ถูก deploy ขึ้น production โดยอัตโนมัติ ไม่มีการกดอนุมัติโดยมนุษย์ แนวทางนี้เรียกว่าอะไร?",
      "options": [
        "Continuous Integration",
        "Continuous Deployment",
        "Continuous Delivery",
        "Continuous Monitoring"
      ],
      "answerIndex": 1,
      "explanation": "Continuous Deployment คือการ deploy ถึง production อัตโนมัติเต็มรูปแบบโดยไม่มี manual approval. ถ้ามี manual approval ก่อนขึ้น prod จะเป็น Continuous Delivery. CI เน้นแค่ build/test เมื่อ push code."
    },
    {
      "q": "นักพัฒนาต้องการ clone repository ใน CodeCommit ผ่าน HTTPS อย่างปลอดภัยโดยผูกกับ IAM user วิธีใดเหมาะสมที่สุด?",
      "options": [
        "สร้าง Git credentials (HTTPS) สำหรับ IAM user",
        "ใช้ AWS root account username/password",
        "ฝัง access key/secret key ใน URL ของ git clone",
        "ใช้ EC2 instance metadata token"
      ],
      "answerIndex": 0,
      "explanation": "CodeCommit รองรับ HTTPS Git credentials ที่ generate ให้กับ IAM user (หรือ SSH keys). ไม่ควรใช้ root account และไม่ฝัง access key/secret ใน URL โดยตรง ซึ่งไม่ปลอดภัยและไม่ใช่กลไกที่ออกแบบไว้."
    },
    {
      "q": "ใน buildspec.yml นักพัฒนาต้องการ login เข้า Amazon ECR ก่อน build Docker image ควรวางคำสั่งนี้ใน phase ใด?",
      "options": [
        "pre_build",
        "post_build",
        "build",
        "install"
      ],
      "answerIndex": 0,
      "explanation": "pre_build เป็น phase สำหรับคำสั่งก่อน build เช่น login ECR, npm install. ตัว build จริง (docker build) อยู่ใน build, และ docker push มักอยู่ post_build."
    },
    {
      "q": "บริษัทต้องการเก็บ database password ที่ใช้ตอน build ใน CodeBuild โดยรองรับการ rotate อัตโนมัติ ควรอ้างอิงค่าใน buildspec.yml จากแหล่งใด?",
      "options": [
        "env/variables (plaintext)",
        "env/parameter-store",
        "artifacts/files",
        "env/secrets-manager"
      ],
      "answerIndex": 3,
      "explanation": "Secrets Manager เหมาะกับ credential ที่ต้อง rotate อัตโนมัติ และอ้างอิงผ่าน env/secrets-manager ใน buildspec. SSM Parameter Store ใช้ได้แต่ไม่ทำ native rotation แบบ Secrets Manager. ห้ามเก็บใน plaintext variables."
    },
    {
      "q": "การ build ใน CodeBuild ช้ามากเพราะต้อง download Maven dependencies ใหม่ทุกครั้ง ควรทำอย่างไรเพื่อลดเวลา build?",
      "options": [
        "กำหนด cache (เช่น S3) สำหรับโฟลเดอร์ .m2 ใน buildspec",
        "เพิ่มขนาด instance ของ CodeBuild เป็นสองเท่า",
        "เปลี่ยนไปใช้ AllAtOnce deployment config",
        "ย้าย source ไปไว้ใน CodeArtifact"
      ],
      "answerIndex": 0,
      "explanation": "การกำหนด cache ใน buildspec (เช่น path /root/.m2) ให้เก็บ dependencies ไว้บน S3/local ช่วยให้ build ครั้งถัดไปไม่ต้อง download ใหม่. การเพิ่ม instance ไม่ได้แก้สาเหตุ download ซ้ำ และ deployment config ไม่เกี่ยวกับ build."
    },
    {
      "q": "build ของ CodeBuild ต้องเชื่อมต่อกับ RDS database ที่อยู่ใน private subnet ของ VPC จะ configure อย่างไร?",
      "options": [
        "ใช้ buildspec phase install เพื่อเปิด public IP ให้ RDS",
        "ใช้ CodeDeploy agent เชื่อมต่อ RDS แทน",
        "ตั้งค่าให้ CodeBuild project รันภายใน VPC โดยระบุ subnets และ security groups",
        "ตั้ง RDS เป็น publicly accessible เท่านั้น"
      ],
      "answerIndex": 2,
      "explanation": "CodeBuild สามารถ configure ให้รันภายใน VPC โดยระบุ VPC ID, subnets, และ security groups เพื่อเข้าถึง resource ส่วนตัวเช่น RDS, ElastiCache ได้. ไม่ควรเปิด RDS เป็น public เพื่อความปลอดภัย."
    },
    {
      "q": "ใน appspec.yml สำหรับ EC2 นักพัฒนาต้องการรัน script ตรวจ health check หลังจากแอปเริ่มทำงานแล้ว เพื่อยืนยันว่า deploy สำเร็จ ควรใส่ใน lifecycle hook ใด?",
      "options": [
        "ValidateService",
        "BeforeInstall",
        "AfterInstall",
        "ApplicationStart"
      ],
      "answerIndex": 0,
      "explanation": "ValidateService เป็น hook สุดท้ายสำหรับตรวจสอบว่า deployment สำเร็จ/แอปทำงานถูกต้อง. ApplicationStart ใช้สั่งเริ่ม service, AfterInstall ใช้ config หลังไฟล์ลง, BeforeInstall ใช้ backup ก่อนติดตั้ง."
    },
    {
      "q": "บริษัทต้องการ deploy แอปบน EC2 โดยลดความเสี่ยง downtime และสามารถ rollback ได้ทันทีโดยสลับ traffic กลับ deployment type ใดเหมาะสม?",
      "options": [
        "In-place deployment",
        "Rolling with additional batch บน Elastic Beanstalk",
        "Blue/Green deployment",
        "AllAtOnce in-place"
      ],
      "answerIndex": 2,
      "explanation": "Blue/Green deployment สร้าง environment ใหม่ (green) แล้วสลับ traffic ทำให้ลด downtime และ rollback ง่ายโดยสลับกลับไป blue. In-place deploy ทับ instance เดิมจึงเสี่ยง downtime และ rollback ช้ากว่า."
    },
    {
      "q": "ทีมต้องการ deploy Lambda function เวอร์ชันใหม่โดยปล่อย traffic 10% ก่อน รอ 5 นาที แล้วค่อยปล่อยที่เหลือทั้งหมด ควรใช้ deployment configuration ใด?",
      "options": [
        "Linear10PercentEvery3Minutes",
        "HalfAtATime",
        "Canary10Percent5Minutes",
        "AllAtOnce"
      ],
      "answerIndex": 2,
      "explanation": "Canary แบ่งการปล่อย traffic เป็น 2 ก้อน คือปล่อยเปอร์เซ็นต์แรก รอช่วงเวลาหนึ่ง แล้วปล่อยที่เหลือทั้งหมด เช่น Canary10Percent5Minutes. Linear ปล่อยเพิ่มเท่าๆ กันหลายรอบ. HalfAtATime/AllAtOnce เป็น config ของ EC2."
    },
    {
      "q": "Deployment บน EC2 ต้องการความปลอดภัยสูงสุด ยอมให้ deploy ช้าได้ โดย deploy ทีละ instance เพื่อให้ service ยังคงพร้อมใช้งานเสมอ ควรเลือก deployment config ใด?",
      "options": [
        "AllAtOnce",
        "HalfAtATime",
        "OneAtATime",
        "Canary10Percent10Minutes"
      ],
      "answerIndex": 2,
      "explanation": "OneAtATime deploy ทีละ 1 instance ช้าที่สุดแต่ปลอดภัยที่สุด เพราะ instance อื่นยังให้บริการได้. AllAtOnce เร็วสุดแต่เสี่ยง downtime, Canary ใช้กับ Lambda/ECS."
    },
    {
      "q": "ใน CodePipeline artifacts ที่ส่งต่อระหว่าง stage ถูกจัดเก็บที่ใด?",
      "options": [
        "Amazon EFS",
        "Amazon S3 bucket (artifact store)",
        "CodeArtifact repository",
        "Instance store ของ build server"
      ],
      "answerIndex": 1,
      "explanation": "CodePipeline เก็บ output artifacts ของแต่ละ stage ใน Amazon S3 bucket (artifact store) แล้วส่งต่อเป็น input ให้ stage ถัดไป. CodeArtifact ใช้สำหรับ package dependencies ไม่ใช่ pipeline artifacts."
    },
    {
      "q": "ต้องการให้ CodePipeline เริ่มทำงานทันทีเมื่อมีการ push code เข้า CodeCommit แทนการ poll เป็นระยะ ควรใช้บริการใด?",
      "options": [
        "Amazon EventBridge rule",
        "AWS Config rule",
        "AWS CloudTrail digest",
        "S3 lifecycle policy"
      ],
      "answerIndex": 0,
      "explanation": "วิธีที่แนะนำคือใช้ Amazon EventBridge (CloudWatch Events) rule ตรวจจับ event การ push แล้ว trigger pipeline แบบ event-driven ซึ่งเร็วและมีประสิทธิภาพกว่า polling."
    },
    {
      "q": "บริษัทใช้ Continuous Delivery และต้องการให้มีคนตรวจสอบก่อน deploy ขึ้น production จะเพิ่มอะไรใน CodePipeline?",
      "options": [
        "Source action เพิ่มอีกตัว",
        "Canary deployment config",
        "Manual approval action",
        "Cross-region replication"
      ],
      "answerIndex": 2,
      "explanation": "Manual approval action ใน CodePipeline ทำให้ pipeline หยุดรอให้คนกดอนุมัติก่อนไป stage ถัดไป ซึ่งเป็นหัวใจของ Continuous Delivery."
    },
    {
      "q": "องค์กรต้องการ host private npm และ pip packages ภายในและตั้งเป็น proxy ของ public registry เพื่อ cache dependencies ควรใช้บริการใด?",
      "options": [
        "Amazon ECR",
        "Amazon S3 static hosting",
        "AWS CodeArtifact",
        "AWS CodeCommit"
      ],
      "answerIndex": 2,
      "explanation": "CodeArtifact เป็น managed artifact repository รองรับ npm, pip, Maven ฯลฯ และตั้ง upstream proxy ของ public registry เพื่อ cache ได้. ECR ใช้กับ container image, CodeCommit ใช้กับ source code."
    },
    {
      "q": "ทีมต้องการให้มีการวิเคราะห์โค้ดอัตโนมัติด้วย ML เพื่อหา bug, resource leak, และช่องโหว่ด้านความปลอดภัย ก่อน merge ควรใช้บริการใด?",
      "options": [
        "CodeGuru Profiler",
        "AWS X-Ray",
        "Amazon Inspector",
        "CodeGuru Reviewer"
      ],
      "answerIndex": 3,
      "explanation": "CodeGuru Reviewer ทำ static analysis ด้วย ML หา bug, security issue, resource leak และแนะนำการปรับปรุงโค้ด. CodeGuru Profiler วิเคราะห์ performance ตอน runtime ต่างหาก."
    },
    {
      "q": "แอปที่รันใน production ใช้ CPU สูงและมี cost มาก ทีมต้องการหา bottleneck ของ performance ขณะ runtime ควรใช้บริการใด?",
      "options": [
        "CodeGuru Profiler",
        "CodeGuru Reviewer",
        "CodeDeploy",
        "CodeArtifact"
      ],
      "answerIndex": 0,
      "explanation": "CodeGuru Profiler วิเคราะห์ runtime behavior ของแอปที่กำลังรัน หา performance bottleneck และ optimize CPU/heap เพื่อลดต้นทุน. Reviewer วิเคราะห์โค้ดเชิง static ก่อน deploy."
    },
    {
      "q": "ใน appspec.yml ของ deployment บน EC2 นักพัฒนาต้องการ backup ไฟล์เดิมก่อนที่ไฟล์ใหม่จะถูกติดตั้ง ควรใส่ script ใน hook ใด?",
      "options": [
        "AfterInstall",
        "BeforeInstall",
        "ValidateService",
        "ApplicationStart"
      ],
      "answerIndex": 1,
      "explanation": "BeforeInstall ทำงานก่อน step Install (ก่อนคัดลอกไฟล์ใหม่) จึงเหมาะกับการ backup ไฟล์เดิมหรือ decrypt. AfterInstall ทำงานหลังไฟล์ลงแล้ว."
    },
    {
      "q": "CodeDeploy ทำ deployment ไปยัง EC2 fleet แล้วล้มเหลว ระบบควรกลับสู่เวอร์ชันที่ทำงานได้ก่อนหน้าโดยอัตโนมัติ กลไก rollback ของ CodeDeploy ทำงานอย่างไร?",
      "options": [
        "Restore EBS snapshot ของ instance",
        "Rollback transaction ของ database",
        "Re-deploy revision ที่ดีล่าสุด (last known good) ใหม่",
        "ลบ deployment group ทั้งหมด"
      ],
      "answerIndex": 2,
      "explanation": "CodeDeploy rollback คือการ deploy revision เก่าที่ทำงานได้ (last known good) ขึ้นใหม่อีกครั้ง ไม่ใช่การ restore snapshot. สามารถตั้งให้ rollback อัตโนมัติเมื่อ deployment fail หรือ CloudWatch Alarm trigger."
    },
    {
      "q": "ก่อน push buildspec.yml ขึ้นจริง นักพัฒนาต้องการ debug และทดสอบ build steps บนเครื่อง local จะทำอย่างไร?",
      "options": [
        "ต้อง deploy ขึ้น CodePipeline เท่านั้น",
        "ใช้ CodeDeploy agent บนเครื่อง local",
        "ใช้ CodeBuild local agent (รันใน Docker)",
        "ใช้ SAM CLI sam local invoke"
      ],
      "answerIndex": 2,
      "explanation": "AWS มี CodeBuild agent ที่รันใน Docker บนเครื่อง local เพื่อทดสอบ buildspec ก่อนใช้งานจริง ช่วย debug ได้เร็วโดยไม่ต้องรันบน cloud ทุกครั้ง."
    },
    {
      "q": "deployment บน ECS แบบ Blue/Green ต้องการรัน script ทดสอบกับ task ใหม่ (green) ผ่าน test listener ก่อนสลับ production traffic ควรใช้ hook ใดใน appspec.yml ของ ECS?",
      "options": [
        "BeforeInstall",
        "ValidateService",
        "ApplicationStart",
        "AfterAllowTestTraffic"
      ],
      "answerIndex": 3,
      "explanation": "สำหรับ ECS Blue/Green, hook AfterAllowTestTraffic ทำงานหลังจาก traffic ถูก route ไปยัง test listener ใช้สำหรับ run validation ก่อน production traffic. ส่วน ValidateService/ApplicationStart เป็น hook ของ EC2/On-prem."
    },
    {
      "q": "ทีมต้องการ trigger CodePipeline ให้ build ใหม่อัตโนมัติเมื่อมี package version ใหม่ถูก publish ใน CodeArtifact จะทำอย่างไร?",
      "options": [
        "ตั้ง S3 event notification บน CodeArtifact",
        "เปิด CodeCommit trigger",
        "ใช้ EventBridge rule จับ event ของ CodeArtifact แล้ว trigger pipeline",
        "ตั้ง CloudWatch Logs subscription filter"
      ],
      "answerIndex": 2,
      "explanation": "CodeArtifact ส่ง event ไปยัง EventBridge เมื่อมี package version ใหม่ถูก publish เราจึงสร้าง EventBridge rule เพื่อ trigger CodePipeline ได้ตรงตามต้องการ."
    },
    {
      "q": "นักพัฒนาต้องการให้แต่ละ IAM user เข้าถึง CodeCommit ผ่าน SSH การ associate SSH public key ทำที่ใด?",
      "options": [
        "ในหน้า CodeCommit repository settings",
        "ใน IAM user ภายใต้ security credentials (Upload SSH public key)",
        "ใน EC2 key pairs",
        "ใน Secrets Manager"
      ],
      "answerIndex": 1,
      "explanation": "การ upload SSH public key สำหรับ CodeCommit ทำในส่วน Security Credentials ของ IAM user ซึ่ง AWS จะ generate SSH Key ID ให้ใช้ในการเชื่อมต่อ. ไม่ใช่ EC2 key pairs ซึ่งใช้กับ instance access."
    },
    {
      "q": "CodePipeline ทำงานล้มเหลวที่ Deploy stage โดยขึ้น error ว่าไม่มีสิทธิ์เรียก CodeDeploy สาเหตุที่เป็นไปได้มากที่สุดคืออะไร?",
      "options": [
        "buildspec.yml ผิด syntax",
        "S3 bucket ของ artifact ถูกลบ",
        "Lambda function timeout",
        "CodePipeline service role ขาด IAM permission ที่จำเป็น"
      ],
      "answerIndex": 3,
      "explanation": "เมื่อ pipeline ไม่มีสิทธิ์เรียกบริการปลายทาง (เช่น CodeDeploy) สาเหตุหลักคือ service role ของ CodePipeline ขาด IAM permission. ต้องเพิ่ม policy ที่อนุญาต action ของ CodeDeploy ใน role นั้น."
    },
    {
      "q": "บทความเก่าแนะนำให้ใช้ AWS CodeStar สร้างโปรเจกต์พร้อม CI/CD pipeline อัตโนมัติ แต่ทีมเริ่มโปรเจกต์ใหม่ในปัจจุบัน ควรทำอย่างไร?",
      "options": [
        "สร้าง CodeStar project ตามบทความได้เลย เพราะเป็นบริการที่ AWS แนะนำ",
        "ใช้ AWS Service Catalog แทน CodeStar โดยตรงเพราะเป็นบริการเดียวกัน",
        "ประกอบ pipeline เองด้วย CodePipeline + CodeBuild + CodeDeploy (นิยามเป็น IaC ด้วย CloudFormation/CDK) เพราะ CodeStar ยุติบริการแล้วเมื่อ 31 ก.ค. 2024",
        "ใช้ AWS Systems Manager Automation แทน CodePipeline"
      ],
      "answerIndex": 2,
      "explanation": "AWS CodeStar ถูกยุติบริการ (discontinued) เมื่อ 31 กรกฎาคม 2024 จึงไม่ใช่คำตอบสำหรับงานใหม่อีกต่อไป แนวทางปัจจุบันคือประกอบ CI/CD ด้วย CodePipeline + CodeBuild + CodeDeploy และนิยามเป็น IaC. Service Catalog ใช้แจกจ่าย product/template ที่อนุมัติแล้ว ไม่ใช่ตัวแทนของ CodeStar โดยตรง และ Systems Manager Automation ใช้ทำ operational runbook ไม่ใช่ CI/CD orchestration."
    },
    {
      "q": "ทีมเก็บโค้ดบน GitHub และต้องการให้ CodePipeline เริ่มทำงานอัตโนมัติเมื่อมีการ push เข้า branch main โดยไม่ต้องเก็บ GitHub personal access token ไว้เอง ควรใช้สิ่งใดเป็น source action?",
      "options": [
        "AWS CodeStar project ที่ผูกกับ GitHub",
        "AWS CodeConnections (เดิมชื่อ CodeStar Connections) connection ไปยัง GitHub",
        "Mirror repo ไปยัง S3 แล้วให้ pipeline poll ทุก 1 นาที",
        "เก็บ IAM access key ของ pipeline ไว้ใน GitHub Secrets"
      ],
      "answerIndex": 1,
      "explanation": "AWS CodeConnections (เปลี่ยนชื่อจาก CodeStar Connections) สร้าง connection resource ที่มี ARN ใช้เป็น source ของ CodePipeline สำหรับ GitHub/GitLab/Bitbucket และ trigger เมื่อมี code change ได้โดยไม่ต้องจัดการ token เอง. CodeStar project ยุติบริการแล้ว (คนละอย่างกับ CodeStar Connections), การ mirror ไป S3 แล้ว poll ซับซ้อนและช้ากว่า, และการเอา IAM access key ไปเก็บใน GitHub ไม่ได้ทำให้ CodePipeline trigger และเสี่ยงด้านความปลอดภัย."
    },
    {
      "q": "ต้องการ deploy Lambda ที่ย้าย traffic 10% ทุก 3 นาทีจนครบ 100% ควรเลือก deployment config อะไร?",
      "options": [
        "LambdaCanary10Percent5Minutes",
        "LambdaAllAtOnce",
        "ECSLinear10PercentEvery3Minutes",
        "LambdaLinear10PercentEvery3Minutes"
      ],
      "answerIndex": 3,
      "explanation": "**Linear** เพิ่ม traffic ทีละเท่า ๆ กันตามช่วงเวลา (10% ทุก 3 นาที) ส่วน **Canary** ส่งเปอร์เซ็นต์เล็กน้อยก่อน แล้วย้ายที่เหลือทีเดียว และชื่อที่ขึ้นต้น ECS ใช้กับ ECS"
    },
    {
      "q": "CodeDeploy deploy ไปยัง Auto Scaling group แบบ in-place ที่อยู่หลัง ELB ระหว่าง deploy CodeDeploy จัดการ instance กับ load balancer อย่างไร?",
      "options": [
        "ไม่ทำอะไร",
        "deregister instance ออกจาก load balancer ระหว่าง deploy แล้ว register กลับหลัง deploy",
        "ลบ load balancer ทิ้ง",
        "ย้าย instance ไป AZ อื่น"
      ],
      "answerIndex": 1,
      "explanation": "ถ้า deployment group ผูกกับ load balancer CodeDeploy จะนำ instance ออกจาก LB ระหว่าง deploy และนำกลับเมื่อเสร็จ"
    },
    {
      "q": "ไฟล์ appspec ของ CodeDeploy สำหรับ EC2/On-premises ต้องตั้งชื่อและวางไว้ที่ใด?",
      "options": [
        "ชื่อ appspec.yml วางที่ root ของ revision",
        "ชื่อใดก็ได้ วางที่ใดก็ได้ใน bundle",
        "ชื่อ appspec.json วางใน /etc",
        "วางใน S3 bucket แยกต่างหาก"
      ],
      "answerIndex": 0,
      "explanation": "EC2/On-prem ต้องใช้ appspec.yml ที่ root ของ revision มิฉะนั้น deployment fail"
    }
  ]
};

export default topic;
