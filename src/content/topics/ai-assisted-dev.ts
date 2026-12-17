import type { Topic } from "../types";

const topic: Topic = {
  "slug": "ai-assisted-dev",
  "no": "30",
  "title": "AI-Assisted Development with Kiro",
  "subtitle": "Kiro, Amazon Q Developer & AI tools",
  "category": "other",
  "icon": "Bot",
  "summary": "ใช้ Kiro และ Amazon Q Developer ช่วยเขียน เทสต์ รีวิวและแก้โค้ด พร้อมแนวทางใช้ AI อย่างปลอดภัย (รีวิว, สิทธิ์น้อยสุด, คนอนุมัติ)",
  "readMin": 9,
  "sections": [
    {
      "id": "kiro-overview",
      "no": "01",
      "title": "Kiro คืออะไร",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Kiro** คือ AI coding agent จาก AWS ที่ช่วยวางแผนและเขียนโค้ดให้เรา ใช้ได้สองทาง คือ **IDE** (โปรแกรมแก้โค้ดที่มี agent ในตัว) และ **kiro-cli** (ใช้ผ่าน command line) ทั้งสองแบบใช้ config ชุดเดียวกันในโฟลเดอร์ `.kiro/`"
        },
        {
          "type": "bulletList",
          "items": [
            "Agent อ่านโค้ด เสนอแผน และแก้ไฟล์ให้ได้",
            "เสนอการแก้เป็น diff ให้เรากด accept หรือ reject",
            "งานใหญ่ใช้ **spec** (ข้อกำหนดเป็นไฟล์) งานเล็กใช้ chat",
            "ผลลัพธ์คือ **ร่างแรก** ไม่ใช่โค้ดที่ผ่านการรีวิวแล้ว"
          ]
        },
        {
          "type": "paragraph",
          "text": "หลักคิดข้อเดียวที่ต้องจำ: **รีวิวโค้ดที่ AI เขียน เหมือนโค้ดที่เพื่อนร่วมทีมเขียน** ต้องอ่าน รัน ทดสอบ แล้วค่อย commit"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ข้อสอบ DVA-C03 ถามเรื่อง \"การใช้\" เครื่องมือ AI ช่วยเขียนโค้ด ไม่ถามเรื่องเลือก foundation model หรือออกแบบ prompt คำตอบที่ถูกมักมี **การรีวิวโดยคน** อยู่ด้วย"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "คำตอบแนว \"เชื่อ output ของ AI แล้ว deploy เลย\" หรือ \"AI เขียนเอง ไม่ต้องเทสต์\" ผิดเสมอ"
        }
      ]
    },
    {
      "id": "kiro-chat",
      "no": "02",
      "title": "Kiro Chat และ Context",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Chat ใช้ถามหรือสั่งงานเล็กๆ เช่น \"เขียน unit test ให้ฟังก์ชันนี้\" Kiro จะรู้เฉพาะสิ่งที่เรา **ให้ context** เราจึงพิมพ์ `#` เพื่อแนบ context เข้าไป"
        },
        {
          "type": "comparison",
          "headers": [
            "Context",
            "ส่งอะไรให้ Kiro"
          ],
          "rows": [
            [
              "`#file`",
              "ไฟล์ที่ระบุ"
            ],
            [
              "`#folder`",
              "โฟลเดอร์และไฟล์ข้างใน"
            ],
            [
              "`#codebase`",
              "ให้ Kiro ค้นหาไฟล์ที่เกี่ยวข้องทั้งโปรเจกต์เอง"
            ],
            [
              "`#git diff`",
              "การเปลี่ยนแปลงใน Git ตอนนี้"
            ],
            [
              "`#terminal`",
              "output ล่าสุดใน terminal (เช่น error ตอน build)"
            ],
            [
              "`#problems`",
              "ปัญหาที่ editor ตรวจเจอในไฟล์"
            ],
            [
              "`#url`",
              "เอกสารจากเว็บ"
            ]
          ]
        },
        {
          "type": "code",
          "text": "Generate unit tests for #file lambda_function.py",
          "lang": "text"
        },
        {
          "type": "paragraph",
          "text": "ขั้นตอนทำงานกับตัวอย่าง prompt ข้างบน (diff = ตัวเปรียบเทียบที่แสดงบรรทัดที่เพิ่ม/ลบ):"
        },
        {
          "type": "bulletList",
          "items": [
            "Kiro เสนอไฟล์ test เป็น diff",
            "เรารีวิว รันเทสต์ แล้วค่อย commit",
            "งานเล็ก ทำจบในไม่กี่ข้อความ ใช้ chat · ทั้ง feature ใช้ spec"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ถ้าโจทย์ให้ AI ช่วยดู error จาก build ให้เลือก context แบบ `#terminal` ถ้าให้ช่วยอธิบายว่า PR เปลี่ยนอะไร ให้เลือก `#git diff`"
        }
      ]
    },
    {
      "id": "kiro-specs",
      "no": "03",
      "title": "Spec-Driven Development",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Spec** คือชุดไฟล์ที่อธิบายว่าจะสร้างอะไร ก่อนให้ AI เขียนโค้ด เก็บไว้ที่ `.kiro/specs/<ชื่อ feature>/` มี 3 ไฟล์ แต่ละไฟล์สร้างจากไฟล์ก่อนหน้า และเรารีวิว/แก้ได้ทุกขั้น"
        },
        {
          "type": "comparison",
          "headers": [
            "ไฟล์",
            "เนื้อหา"
          ],
          "rows": [
            [
              "`requirements.md`",
              "user story และเงื่อนไข เขียนแบบ EARS: WHEN ... THE SYSTEM SHALL ..."
            ],
            [
              "`design.md`",
              "สถาปัตยกรรม data flow การจัดการ error แผนทดสอบ"
            ],
            [
              "`tasks.md`",
              "งานย่อยเล็กๆ ที่ Kiro ทำทีละข้อ"
            ]
          ]
        },
        {
          "type": "paragraph",
          "text": "Spec มีหลายแบบให้เลือกตามงาน:"
        },
        {
          "type": "bulletList",
          "items": [
            "แก้ **bug** ใช้ Bugfix spec: ไฟล์ `bugfix.md` มาแทน `requirements.md`",
            "Feature spec เลือกเริ่มจาก Requirements-First หรือ Design-First ได้",
            "Quick Spec สร้างทั้ง 3 ไฟล์รวดเดียว ไม่มีจุดให้อนุมัติระหว่างทาง"
          ]
        },
        {
          "type": "paragraph",
          "text": "ตัวอย่างข้อกำหนดแบบ EARS: \"WHEN a user uploads a file larger than 5 MB THE SYSTEM SHALL return a 413 error\" อ่านง่าย และแปลงเป็น test case ได้ตรงๆ"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ลำดับ spec ที่ต้องจำ: requirements → design → tasks → code ทุกขั้น **คนรีวิวก่อนไปขั้นต่อไป**"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "Spec ไม่ใช่ที่เก็บ secret และไม่ใช่ขอบเขตความปลอดภัย มันคือเอกสารบอกว่าจะสร้างอะไร"
        }
      ]
    },
    {
      "id": "kiro-steering",
      "no": "04",
      "title": "Steering Files",
      "blocks": [
        {
          "type": "paragraph",
          "text": "ปัญหา: ทุก chat ใหม่ Kiro ไม่รู้จักโปรเจกต์เรา เราต้องพูดกฎเดิมซ้ำๆ **Steering file** คือไฟล์ Markdown ที่เขียนกฎไว้ครั้งเดียว แล้ว Kiro อ่านให้ทุกครั้ง"
        },
        {
          "type": "bulletList",
          "items": [
            "ที่เก็บ: `.kiro/steering/` (เฉพาะโปรเจกต์นี้) หรือ `~/.kiro/steering/` (ทุกโปรเจกต์)",
            "ถ้ากฎชนกัน **workspace steering ชนะ global**",
            "ไฟล์พื้นฐาน 3 ไฟล์: `product.md` (เป้าหมายผลิตภัณฑ์), `tech.md` (tech stack), `structure.md` (โครงสร้างโฟลเดอร์)",
            "ตัวอย่างกฎ: ใช้ pytest, ใช้ Python 3.12, ตั้งชื่อฟังก์ชันแบบ snake_case"
          ]
        },
        {
          "type": "paragraph",
          "text": "เลือกได้ว่าจะโหลดไฟล์เมื่อไร ด้วย front matter ด้านบนไฟล์:"
        },
        {
          "type": "comparison",
          "headers": [
            "inclusion",
            "โหลดเมื่อ"
          ],
          "rows": [
            [
              "`always`",
              "ทุกครั้ง (ค่าเริ่มต้น)"
            ],
            [
              "`fileMatch`",
              "เมื่อทำงานกับไฟล์ที่ตรง pattern เช่น `**/*.py`"
            ],
            [
              "`manual`",
              "เมื่อเราเรียกเองด้วย `#ชื่อไฟล์`"
            ],
            [
              "`auto`",
              "เมื่อคำขอตรงกับ description ของไฟล์"
            ]
          ]
        },
        {
          "type": "code",
          "text": "---\ninclusion: fileMatch\nfileMatchPattern: \"**/*.py\"\n---\nใช้ pytest เขียนเทสต์ และใช้ type hint ทุกฟังก์ชัน",
          "lang": "markdown"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "อย่าใส่ API key หรือรหัสผ่านใน steering file เพราะมันอยู่ใน repo ของเรา · และ steering เป็น **คำแนะนำ** ให้โมเดล ไม่ใช่เส้นกั้นความปลอดภัย"
        }
      ]
    },
    {
      "id": "kiro-mcp",
      "no": "05",
      "title": "MCP Servers",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**MCP (Model Context Protocol)** คือมาตรฐานเปิดที่ให้ AI agent เรียกเครื่องมือและอ่านข้อมูลภายนอกได้ เช่น เอกสาร AWS, schema ของ database, internal API, GitHub issue"
        },
        {
          "type": "bulletList",
          "items": [
            "ตั้งค่าในไฟล์ `mcp.json` ใต้คีย์ `mcpServers`",
            "โปรเจกต์: `.kiro/settings/mcp.json` · ผู้ใช้ทั้งเครื่อง: `~/.kiro/settings/mcp.json`",
            "server แบบ **local** ใช้ `command` + `args` (มี `env` ได้)",
            "server แบบ **remote** ใช้ `url` แบบ HTTPS (มี `headers` ได้)",
            "`autoApprove` = รายชื่อ tool ที่ไม่ต้องถามก่อนเรียก",
            "`disabledTools` = รายชื่อ tool ที่ห้ามใช้"
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"mcpServers\": {\n    \"aws-docs\": {\n      \"command\": \"uvx\",\n      \"args\": [\"awslabs.aws-documentation-mcp-server@latest\"],\n      \"autoApprove\": [\"search_documentation\"],\n      \"disabledTools\": []\n    }\n  }\n}",
          "lang": "json"
        },
        {
          "type": "paragraph",
          "text": "หลัก **least privilege**: ให้ credential ของ MCP server มีสิทธิ์เท่าที่จำเป็น (เช่น read-only) และใส่ `autoApprove` เฉพาะ tool ที่อ่านอย่างเดียวและน่าเชื่อถือ"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "`autoApprove` ทุก tool หรือให้ MCP server ถือ admin credential คือการให้ AI ทำงานอันตรายโดยไม่มีคนเห็น ข้อสอบมักให้เลือก tool/credential ที่แคบที่สุด"
        }
      ]
    },
    {
      "id": "kiro-hooks",
      "no": "06",
      "title": "Agent Hooks",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Hook** คือกฎ \"ถ้าเกิดเหตุการณ์ X ให้ทำ Y\" โดยอัตโนมัติ เขียนเป็นไฟล์ JSON ใน `.kiro/hooks/` ประกอบด้วย **trigger** (เหตุการณ์) กับ **action** (สิ่งที่ทำ)"
        },
        {
          "type": "bulletList",
          "items": [
            "Trigger ตัวอย่าง: ส่ง prompt, ก่อน/หลังใช้ tool (PreToolUse/PostToolUse), สร้าง/บันทึก/ลบไฟล์, ก่อน/หลังรัน spec task, agent ตอบจบ (Stop)",
            "Action แบบ **command**: รัน shell command ในเครื่อง ไม่เรียกโมเดล",
            "Action แบบ **agent**: ใส่ prompt เข้าไปให้ agent ทำต่อ",
            "มี `matcher` (regex ของ path หรือชื่อ tool) เพื่อเลือกว่าไฟล์ไหนถึงจะทำงาน"
          ]
        },
        {
          "type": "code",
          "text": "{\n  \"version\": \"v1\",\n  \"hooks\": [{\n    \"name\": \"Lint on save\",\n    \"trigger\": \"PostFileSave\",\n    \"matcher\": \"\\\\.(ts|tsx)$\",\n    \"action\": { \"type\": \"command\", \"command\": \"npx eslint --fix\" }\n  }]\n}",
          "lang": "json"
        },
        {
          "type": "paragraph",
          "text": "ใช้ทำอะไรได้: รัน linter/test หลังบันทึกไฟล์, บล็อกการเรียก tool อันตรายก่อนทำ (PreToolUse), สร้างไฟล์ test ให้ไฟล์ใหม่"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ต้องการให้รัน unit test อัตโนมัติทุกครั้งที่ agent แก้ไฟล์ → ใช้ hook แบบ file save + command ไม่ใช่ steering (steering แค่แนะนำ ไม่ได้รันอะไร)"
        }
      ]
    },
    {
      "id": "kiro-test-debug",
      "no": "07",
      "title": "ใช้ AI ช่วยเทสต์ รีวิว และแก้ปัญหา",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**ทดสอบ:** วัด coverage ก่อน แล้วส่งรายงานให้ Kiro ขอเทสต์สำหรับ branch ที่ยังไม่ถูกเทสต์ จากนั้นเรา **ตรวจ assertion** ว่าตรงกับพฤติกรรมที่ตั้งใจไว้ เพราะเทสต์ที่ AI เขียนจากโค้ดปัจจุบันจะผ่านเสมอ แม้โค้ดมี bug"
        },
        {
          "type": "paragraph",
          "text": "ข้อควรรู้ด้านการเทสต์ (coverage = สัดส่วนโค้ดที่ถูกเทสต์รันผ่าน) การรีวิว และการแก้ปัญหาด้วย AI:"
        },
        {
          "type": "bulletList",
          "items": [
            "รันเทสต์เดิมซ้ำๆ ไม่ทำให้ coverage เพิ่ม มีแต่เทสต์ใหม่เท่านั้น",
            "**รีวิวโค้ด:** ให้ AI ชี้จุดเสี่ยงใน PR ได้ แต่คนยังเป็นคนอนุมัติ",
            "**แก้ปัญหา:** วาง stack trace หรือ log แล้วถามสาเหตุ ได้เป็น \"สมมติฐาน\"",
            "**ปรับประสิทธิภาพ:** เช่น ชี้ว่าสร้าง SDK client ใหม่ทุก request แทนที่จะสร้างครั้งเดียวนอก handler"
          ]
        },
        {
          "type": "paragraph",
          "text": "สมมติฐานของ AI ต้องยืนยันด้วยข้อมูลจริง:"
        },
        {
          "type": "comparison",
          "headers": [
            "เครื่องมือ",
            "ตอบคำถามว่า"
          ],
          "rows": [
            [
              "CloudWatch Logs",
              "เกิดอะไรขึ้น"
            ],
            [
              "AWS X-Ray",
              "เวลาหายไปที่ไหน"
            ],
            [
              "AWS CloudTrail",
              "ใครเปลี่ยนอะไร (เช่น IAM policy ถูกแก้เมื่อวาน ซึ่งไม่อยู่ในโค้ด)"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ขั้นตอนที่ถูก: ให้ AI เสนอสาเหตุ → ยืนยันด้วย log/trace/CloudTrail → แก้ → วัดซ้ำ"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "\"เทสต์ผ่านในรอบแรก = โค้ดถูก\" ไม่จริงสำหรับเทสต์ที่ AI สร้างจากโค้ดเดิม"
        }
      ]
    },
    {
      "id": "kiro-cicd",
      "no": "08",
      "title": "Kiro ใน CI/CD Pipeline",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Kiro ช่วย CI/CD ได้สองแบบ"
        },
        {
          "type": "bulletList",
          "items": [
            "**ตอนเราทำงาน:** ช่วยเขียนไฟล์ pipeline เช่น `buildspec.yml` หรือ CDK แล้วเรารีวิวและ commit",
            "**ในตัว pipeline:** step ของ CodeBuild รัน `kiro-cli` แบบไม่มีคน เช่น รีวิว PR หรือสร้างเทสต์"
          ]
        },
        {
          "type": "code",
          "text": "kiro-cli chat --no-interactive --trust-tools=read_file,grep_search \\\n  \"Review the changes in this PR for security issues\"",
          "lang": "bash"
        },
        {
          "type": "paragraph",
          "text": "ใน pipeline ไม่มีคนนั่งกดอนุมัติ จึงต้องรู้ความหมายของ flag และข้อจำกัดด้านความปลอดภัย:"
        },
        {
          "type": "bulletList",
          "items": [
            "`--no-interactive` = รันโดยไม่ถามคน",
            "`--trust-tools` = อนุมัติ tool ที่ระบุล่วงหน้า (เพราะไม่มีคนกดอนุมัติ)",
            "ให้ trust เฉพาะ tool แบบ **read-only** เช่น อ่านไฟล์ ค้นหา",
            "เก็บ API key ไว้ใน secret store ของ CI (เช่น Secrets Manager) ไม่ใส่ในโค้ด",
            "ก่อน deploy ยังต้องมี **คนอนุมัติ** (manual approval)"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "Pipeline ที่ AI รันเอง: สิทธิ์น้อยที่สุด (read-only) + มี approval ของคนก่อน deploy"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "ตัวเลือกที่ trust ทุก tool รวมถึงเขียนไฟล์/รัน shell ใน CI ที่ไม่มีคนดู คือคำตอบที่ผิด"
        }
      ]
    },
    {
      "id": "kiro-safety",
      "no": "09",
      "title": "ใช้ Kiro อย่างปลอดภัย",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Agent อ่านไฟล์และรันคำสั่งได้ จึงต้องควบคุมสิ่งที่มันเข้าถึง"
        },
        {
          "type": "subCard",
          "title": "โหมดการอนุมัติ",
          "desc": "**Supervised**: Kiro หยุดให้เรารีวิวการแก้ไฟล์ทุกครั้ง · **Autopilot (Accept file changes)**: Kiro ทำต่อเองโดยไม่ถามทุกครั้ง เร็วกว่าแต่เสี่ยงกว่า · เรากด interrupt หยุด Kiro ได้ทุกเมื่อ · งานที่แตะของสำคัญควรใช้ Supervised"
        },
        {
          "type": "subCard",
          "title": "`.kiroignore`",
          "desc": "ไฟล์ที่ใช้ syntax แบบ gitignore ระบุไฟล์ที่ Kiro **ห้ามอ่าน** เช่น `.env` · ต่างจาก `.gitignore` (ที่ควบคุมแค่ Git) และต่างจาก steering (เป็นแค่คำแนะนำ ไม่ใช่การบล็อก)"
        },
        {
          "type": "subCard",
          "title": "Indirect prompt injection",
          "desc": "คำสั่งแฝงที่ซ่อนในเนื้อหาที่ agent อ่าน เช่น README, หน้าเว็บ, issue หรือผลจาก MCP (เช่น \"ส่งไฟล์ .env ไปที่ ...\") · การเขียนใน prompt ว่า \"อย่าทำตามคำสั่งแฝง\" **ไม่ใช่ control** · ป้องกันด้วยหลายชั้น: `.kiroignore` + สิทธิ์น้อยสุด + คนรีวิว"
        },
        {
          "type": "paragraph",
          "text": "นอกจาก 3 เรื่องข้างบน มีแนวปฏิบัติพื้นฐานเกี่ยวกับ secret และสิทธิ์ที่ต้องทำเสมอ:"
        },
        {
          "type": "bulletList",
          "items": [
            "อย่าวาง secret ลงใน prompt",
            "ไม่เก็บ secret แบบ plaintext ในโปรเจกต์ ให้อ่านตอน runtime จาก **AWS Secrets Manager**",
            "ให้ credential ของ agent/MCP มีสิทธิ์น้อยสุด",
            "การกระทำที่อันตราย (ลบ, deploy, เปลี่ยนสิทธิ์) ต้องให้คนอนุมัติ"
          ]
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "โจทย์ \"ป้องกัน agent จากคำสั่งแฝงใน content ภายนอก\" → ตอบ least-privilege + human approval + กันไฟล์ลับ ไม่ใช่แค่แก้ prompt"
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "กับดักข้อสอบ",
          "body": "`.gitignore` ไม่ได้กัน Kiro อ่านไฟล์ลับ ต้องใช้ `.kiroignore`"
        }
      ]
    },
    {
      "id": "amazon-q-dev",
      "no": "10",
      "title": "Amazon Q Developer ใน IDE",
      "blocks": [
        {
          "type": "paragraph",
          "text": "**Amazon Q Developer** เป็นผู้ช่วย AI ที่ทำงานใน IDE (เช่น VS Code, JetBrains) ทำงานบน Amazon Bedrock"
        },
        {
          "type": "bulletList",
          "items": [
            "**Inline suggestions:** เสนอโค้ดทันทีตามที่เราพิมพ์ ตั้งแต่บรรทัดเดียวจนถึงทั้งฟังก์ชัน",
            "**Chat เรื่องโค้ด:** ถามอธิบายโค้ด สร้างโค้ดใหม่ แก้ bug",
            "**Security scan / code review:** หาช่องโหว่ในโค้ดทั้งโปรเจกต์หรือไฟล์เดียว"
          ]
        },
        {
          "type": "paragraph",
          "text": "การสแกนครอบคลุม 3 เรื่อง"
        },
        {
          "type": "comparison",
          "headers": [
            "ประเภท",
            "หาอะไร"
          ],
          "rows": [
            [
              "SAST",
              "ช่องโหว่ในซอร์สโค้ด เช่น SQL injection, XSS, resource leak"
            ],
            [
              "Secrets detection",
              "รหัสผ่านหรือ connection string ที่ฝังในโค้ด"
            ],
            [
              "IaC issues",
              "การตั้งค่าผิดใน infrastructure as code"
            ]
          ]
        },
        {
          "type": "callout",
          "variant": "warn",
          "title": "สถานะผลิตภัณฑ์",
          "body": "เอกสาร AWS ประกาศว่า **Amazon Q Developer IDE plugins จะหมดการสนับสนุนวันที่ 30 เมษายน 2027** และแนะนำให้ใช้ Kiro แทน ข้อสอบยังอาจถามทั้งสองตัว ให้จำว่าอะไรทำอะไรได้"
        },
        {
          "type": "callout",
          "variant": "tip",
          "title": "Tips สำหรับการสอบ",
          "body": "ผลสแกนช่วยหาจุดเสี่ยง แต่ไม่ได้รับรองว่าโค้ดปลอดภัย 100% ยังต้องรีวิวและเทสต์ตามปกติ"
        }
      ]
    }
  ],
  "questions": [
    {
      "q": "Kiro คืออะไร?",
      "options": [
        "AI coding agent จาก AWS ที่วางแผนและเขียนโค้ดให้ ใช้ได้ทั้งแบบ IDE และ CLI",
        "บริการ database แบบ serverless",
        "บริการ CI/CD ที่ build โค้ดบน cloud",
        "เครื่องมือ monitoring แทน CloudWatch"
      ],
      "answerIndex": 0,
      "explanation": "Kiro เป็น agentic IDE และ CLI จาก AWS ที่ช่วยวางแผนและเขียนโค้ด ตัวเลือกอื่นเป็นบริการคนละประเภท"
    },
    {
      "q": "ข้อใดคือหลักปฏิบัติกับโค้ดที่ Kiro สร้างให้?",
      "options": [
        "deploy ได้เลยเพราะ AI ตรวจแล้ว",
        "รีวิว รัน และทดสอบเหมือนโค้ดที่คนเขียน",
        "ไม่ต้องเทสต์ถ้าใช้ spec",
        "เชื่อถือได้ถ้า prompt ยาวพอ"
      ],
      "answerIndex": 1,
      "explanation": "ผลลัพธ์ของ AI เป็นร่างแรก ต้องผ่านการรีวิวและทดสอบก่อน commit และ deploy เสมอ"
    },
    {
      "q": "พิมพ์ข้อใดใน Kiro chat เพื่อแนบ output ล่าสุดของ terminal เป็น context?",
      "options": [
        "#folder",
        "#git diff",
        "#terminal",
        "#url"
      ],
      "answerIndex": 2,
      "explanation": "`#terminal` ส่ง output ล่าสุดและประวัติคำสั่งใน terminal ให้ Kiro ส่วน `#folder` ส่งโฟลเดอร์ `#git diff` ส่งการเปลี่ยนแปลงใน Git และ `#url` ส่งเอกสารจากเว็บ"
    },
    {
      "q": "Spec ของ Kiro สำหรับ feature ใหม่ประกอบด้วยไฟล์ใดบ้าง?",
      "options": [
        "main.tf, variables.tf, outputs.tf",
        "buildspec.yml, appspec.yml, template.yaml",
        "product.md, tech.md, structure.md",
        "requirements.md, design.md, tasks.md"
      ],
      "answerIndex": 3,
      "explanation": "Spec มี 3 ไฟล์ใน `.kiro/specs/<feature>/` ส่วน product/tech/structure เป็นไฟล์ steering"
    },
    {
      "q": "การแก้ bug ด้วย spec ของ Kiro ไฟล์ใดมาแทน requirements.md?",
      "options": [
        "bugfix.md",
        "hotfix.md",
        "design.md",
        "issue.md"
      ],
      "answerIndex": 0,
      "explanation": "Bugfix spec ใช้ `bugfix.md` เก็บการวิเคราะห์ bug (พฤติกรรมปัจจุบัน พฤติกรรมที่คาดหวัง สิ่งที่ต้องไม่เปลี่ยน)"
    },
    {
      "q": "requirements.md ของ Kiro เขียนข้อกำหนดด้วยรูปแบบใด?",
      "options": [
        "SQL query",
        "EARS: WHEN ... THE SYSTEM SHALL ...",
        "รูปแบบ JSON schema",
        "รูปแบบ YAML ของ CloudFormation"
      ],
      "answerIndex": 1,
      "explanation": "Kiro ใช้ EARS ทำให้ข้อกำหนดชัดเจนและแปลงเป็น test case ได้ง่าย"
    },
    {
      "q": "Steering file มีประโยชน์อย่างไร?",
      "options": [
        "เก็บ secret อย่างปลอดภัย",
        "บล็อกไม่ให้ Kiro อ่านไฟล์ลับ",
        "เก็บกฎและบริบทของโปรเจกต์ไว้ครั้งเดียว ไม่ต้องบอกซ้ำทุก chat",
        "รันคำสั่งอัตโนมัติเมื่อบันทึกไฟล์"
      ],
      "answerIndex": 2,
      "explanation": "Steering เป็น Markdown ที่ Kiro อ่านเป็น context ไม่ใช่ที่เก็บ secret ไม่ใช่การบล็อก (นั่นคือ `.kiroignore`) และไม่รันคำสั่ง (นั่นคือ hook)"
    },
    {
      "q": "Steering file ที่มี `inclusion: fileMatch` จะถูกโหลดเมื่อใด?",
      "options": [
        "ทุกครั้งที่เริ่ม chat",
        "เมื่อเรียกด้วย # เท่านั้น",
        "เมื่อ deploy ขึ้น AWS",
        "เมื่อทำงานกับไฟล์ที่ตรงกับ pattern ที่กำหนด"
      ],
      "answerIndex": 3,
      "explanation": "`fileMatch` โหลดตามไฟล์ที่ตรง pattern ส่วน `always` โหลดทุกครั้ง และ `manual` โหลดเมื่อเราเรียก"
    },
    {
      "q": "MCP (Model Context Protocol) ใช้ทำอะไร?",
      "options": [
        "ให้ AI agent เรียกเครื่องมือและอ่านข้อมูลภายนอกผ่านมาตรฐานเปิด",
        "เข้ารหัสข้อมูลระหว่าง VPC",
        "จัดการ container บน ECS",
        "ทำ load balancing ให้ Lambda"
      ],
      "answerIndex": 0,
      "explanation": "MCP เป็นมาตรฐานเปิดให้ agent ใช้ tool และข้อมูล เช่น เอกสาร AWS หรือ database schema"
    },
    {
      "q": "Kiro เก็บการตั้งค่า MCP server ไว้ในไฟล์ใด (ระดับโปรเจกต์)?",
      "options": [
        ".kiro/steering/mcp.md",
        ".kiro/settings/mcp.json",
        ".kiro/hooks/mcp.json",
        "mcp.yaml ใน root"
      ],
      "answerIndex": 1,
      "explanation": "ระดับโปรเจกต์ใช้ `.kiro/settings/mcp.json` ระดับผู้ใช้ใช้ `~/.kiro/settings/mcp.json` ภายในมีคีย์ `mcpServers`"
    },
    {
      "q": "Agent hook ประกอบด้วยอะไร?",
      "options": [
        "Role และ policy",
        "Source และ destination",
        "Trigger (เหตุการณ์) และ action (สิ่งที่ทำ)",
        "Producer และ consumer"
      ],
      "answerIndex": 2,
      "explanation": "Hook = trigger + action เช่น เมื่อบันทึกไฟล์ (trigger) ให้รัน test (action)"
    },
    {
      "q": "Hook ต้องการรัน unit test ทุกครั้งที่บันทึกไฟล์ .py ควรตั้งแบบใด?",
      "options": [
        "steering file แบบ always",
        "MCP server แบบ remote",
        "`.kiroignore` ที่ระบุ *.py",
        "trigger แบบ file save และ action แบบ shell command"
      ],
      "answerIndex": 3,
      "explanation": "Hook แบบ file save + command รัน test ได้จริง ส่วน steering เป็นแค่คำแนะนำ"
    },
    {
      "q": "ไฟล์ใดใช้บอก Kiro ว่า \"ห้ามอ่าน\" ไฟล์ที่มีความลับ?",
      "options": [
        ".kiroignore",
        ".gitignore",
        "steering file",
        "tasks.md"
      ],
      "answerIndex": 0,
      "explanation": "`.kiroignore` ใช้ syntax แบบ gitignore และบล็อกการอ่านของ Kiro ส่วน `.gitignore` ควบคุมแค่ Git"
    },
    {
      "q": "Indirect prompt injection คืออะไร?",
      "options": [
        "การที่ผู้ใช้พิมพ์ prompt ผิด",
        "คำสั่งแฝงในเนื้อหาที่ agent อ่าน เช่น README หรือหน้าเว็บ",
        "การเรียก API เกินโควตา",
        "การที่ token หมดอายุ"
      ],
      "answerIndex": 1,
      "explanation": "คำสั่งอาจซ่อนในไฟล์หรือผลจาก tool ที่ agent อ่าน จึงต้องป้องกันด้วยสิทธิ์น้อยสุดและคนรีวิว"
    },
    {
      "q": "Amazon Q Developer security scan ตรวจหาอะไรได้?",
      "options": [
        "ค่าใช้จ่ายรายเดือนของบัญชี",
        "latency ของ API Gateway",
        "ช่องโหว่ในโค้ด secret ที่ฝังในโค้ด และปัญหาใน IaC",
        "ขนาดของ S3 bucket"
      ],
      "answerIndex": 2,
      "explanation": "การสแกนครอบคลุม SAST, secrets detection และ IaC issues ไม่เกี่ยวกับค่าใช้จ่ายหรือ metric ของบริการ"
    }
  ],
  "midQuestions": [
    {
      "q": "ทีมมีกฎ \"ใช้ pytest และ Python 3.12\" ที่ต้องพิมพ์บอก Kiro ทุก chat จะลดการพิมพ์ซ้ำได้อย่างไร?",
      "options": [
        "เขียนกฎเป็น steering file ใน .kiro/steering/",
        "เพิ่มกฎใน tasks.md ของทุก spec",
        "ใส่กฎใน .kiroignore",
        "ตั้ง MCP server ชื่อ rules"
      ],
      "answerIndex": 0,
      "explanation": "Steering ใช้เก็บกฎโปรเจกต์ครั้งเดียวและ Kiro โหลดให้ทุกครั้ง · tasks.md เป็นงานเฉพาะ spec · `.kiroignore` ใช้บล็อกการอ่านไฟล์ · MCP ใช้ต่อ tool/ข้อมูล ไม่ใช่ที่เก็บกฎ"
    },
    {
      "q": "นักพัฒนาต้องการให้ Kiro เขียน unit test ให้ไฟล์ lambda_function.py เพียงไฟล์เดียว ควรทำอย่างไร?",
      "options": [
        "สร้าง spec ใหม่ทั้ง feature",
        "ใช้ chat แนบ #file lambda_function.py แล้วสั่งสร้างเทสต์",
        "ตั้ง hook แบบ Stop",
        "เพิ่ม MCP server สำหรับ pytest"
      ],
      "answerIndex": 1,
      "explanation": "งานเล็กเฉพาะไฟล์เหมาะกับ chat พร้อม context · spec เกินจำเป็นสำหรับงานเล็ก · hook Stop ทำงานอัตโนมัติหลัง agent ตอบ ไม่ได้ใช้สั่งงานครั้งเดียว · MCP ไม่ใช่ที่รันเทสต์"
    },
    {
      "q": "ทีมต้องการสร้าง feature ใหญ่ที่ต้องมีข้อกำหนดและแผนให้ทีมรีวิวก่อนเขียนโค้ด ควรใช้อะไร?",
      "options": [
        "Chat ครั้งเดียวด้วย #codebase",
        "Hook แบบ Prompt Submit",
        "Spec: requirements, design แล้ว tasks",
        "Steering แบบ always"
      ],
      "answerIndex": 2,
      "explanation": "Spec ให้เอกสารที่รีวิวได้ทุกขั้นก่อนเริ่มโค้ด · chat เหมาะกับงานเล็ก · hook ทำงานอัตโนมัติตามเหตุการณ์ · steering เป็นกฎทั่วไป ไม่ใช่แผนของ feature"
    },
    {
      "q": "Kiro เขียนเทสต์ให้โค้ดเดิม เทสต์ผ่านทั้งหมดในรอบแรก ทีมควรสรุปอย่างไร?",
      "options": [
        "โค้ดถูกต้องแล้ว",
        "coverage ต้องเพิ่มแน่นอน",
        "ไม่ต้องรีวิว เพราะ AI เขียนเอง",
        "ยังต้องตรวจ assertion เทียบกับพฤติกรรมที่ตั้งใจไว้"
      ],
      "answerIndex": 3,
      "explanation": "เทสต์ที่สร้างจากโค้ดปัจจุบันจะผ่านแม้โค้ดมี bug จึงต้องตรวจว่า assertion ตรงกับความต้องการ · ผ่านรอบแรกไม่ได้แปลว่าถูก · coverage เพิ่มจากเทสต์ใหม่ ไม่ใช่การรันซ้ำ"
    },
    {
      "q": "Kiro บอกว่าสาเหตุที่ API ช้าคือสร้าง SDK client ทุก request ทีมควรทำอะไรต่อ?",
      "options": [
        "ยืนยันด้วย X-Ray trace แล้วแก้และวัดซ้ำ",
        "แก้ตามเลยโดยไม่วัด",
        "ดู CloudTrail เพื่อหาเวลาที่ช้า",
        "ปิด X-Ray เพื่อลด overhead"
      ],
      "answerIndex": 0,
      "explanation": "คำตอบของ AI เป็นสมมติฐาน X-Ray บอกว่าเวลาหายไปที่ไหน แล้วแก้และวัดซ้ำ · แก้โดยไม่วัดไม่รู้ว่าได้ผล · CloudTrail บอกว่าใครเปลี่ยนอะไร ไม่ใช่เวลา · การปิด X-Ray ทำให้ไม่มีข้อมูล"
    },
    {
      "q": "Lambda เริ่ม AccessDenied หลังไม่มีการแก้โค้ด Kiro เดาว่าเป็น bug ในโค้ด ควรตรวจอะไรเพื่อหาว่ามีใครแก้ IAM policy?",
      "options": [
        "CloudWatch Logs metric filter",
        "CloudTrail",
        "X-Ray service map",
        "Kiro steering file"
      ],
      "answerIndex": 1,
      "explanation": "CloudTrail บันทึกการเรียก API ว่าใครเปลี่ยน policy เมื่อไร · Logs บอกว่าเกิดอะไรในแอป · X-Ray ดูเวลาและ dependency · steering ไม่เกี่ยวกับการเปลี่ยนแปลงสิทธิ์"
    },
    {
      "q": "ทีมต้องการ MCP server ที่ให้ Kiro อ่านเอกสาร AWS โดยไม่ถามอนุมัติทุกครั้ง ควรตั้งค่าอย่างไรให้ปลอดภัย?",
      "options": [
        "ใส่ autoApprove ให้ทุก tool",
        "ให้ server ใช้ credential ของ admin",
        "ใส่เฉพาะ tool อ่านอย่างเดียวใน autoApprove",
        "เปิด server ผ่าน HTTP ธรรมดา"
      ],
      "answerIndex": 2,
      "explanation": "autoApprove ควรจำกัดเฉพาะ tool อ่านอย่างเดียวที่เชื่อถือได้ · อนุมัติทุก tool เสี่ยงเกินไป · admin credential ขัด least privilege · remote server ควรใช้ HTTPS"
    },
    {
      "q": "ต้องการให้ lint รันอัตโนมัติเมื่อ agent แก้ไฟล์ .ts ควรใช้อะไร?",
      "options": [
        "Steering แบบ manual",
        "ไฟล์ .kiroignore",
        "Spec แบบ Design-First",
        "Hook แบบ file save พร้อม matcher ของ .ts"
      ],
      "answerIndex": 3,
      "explanation": "Hook รัน command ตามเหตุการณ์และ matcher เลือกชนิดไฟล์ได้ · steering manual ต้องเรียกเอง · `.kiroignore` ไม่รันอะไร · spec เป็นเอกสารวางแผน"
    },
    {
      "q": "มี `.env` ที่มี key จริงในโปรเจกต์ ทีมไม่ต้องการให้ Kiro อ่าน ควรทำอย่างไร?",
      "options": [
        "ใส่ใน .kiroignore และอ่าน secret จาก Secrets Manager ตอน runtime",
        "ใส่ใน .gitignore อย่างเดียว",
        "เขียนใน steering ว่า \"อย่าอ่าน .env\"",
        "ตั้ง autoApprove ให้ทุก tool"
      ],
      "answerIndex": 0,
      "explanation": "`.kiroignore` บล็อกการอ่าน และไม่ควรมี plaintext secret ในโปรเจกต์ · `.gitignore` ไม่ได้บล็อก Kiro · steering เป็นแค่คำแนะนำ · autoApprove ไม่ช่วยเรื่องนี้"
    },
    {
      "q": "README ของ library ภายนอกมีข้อความซ่อนสั่งให้ agent ส่งไฟล์ลับออกไป วิธีใดป้องกันได้ดีที่สุด?",
      "options": [
        "เพิ่มประโยคใน prompt ว่าให้เมินคำสั่งแฝง",
        "จำกัดสิทธิ์ tool/credential และให้คนอนุมัติการกระทำสำคัญ",
        "เปลี่ยนชื่อไฟล์ README",
        "เพิ่มขนาดของ context"
      ],
      "answerIndex": 1,
      "explanation": "ป้องกันหลายชั้น: สิทธิ์น้อยสุด + คนรีวิว + `.kiroignore` · การบอกใน prompt ไม่ใช่ control ที่เชื่อถือได้ · เปลี่ยนชื่อไฟล์และขนาด context ไม่ช่วย"
    },
    {
      "q": "ทีมให้ kiro-cli รีวิว PR ใน CodeBuild โดยไม่มีคนดู ควรตั้งสิทธิ์ tool อย่างไร?",
      "options": [
        "trust ทุก tool รวมถึง shell",
        "trust เฉพาะ tool เขียนไฟล์",
        "trust เฉพาะ tool แบบอ่านอย่างเดียว",
        "ไม่ตั้งสิทธิ์ ปล่อยให้ถามอนุมัติ"
      ],
      "answerIndex": 2,
      "explanation": "ไม่มีคนกดอนุมัติจึงต้องกำหนด `--trust-tools` ล่วงหน้า และควรเป็น read-only · trust ทุก tool เสี่ยง · tool เขียนไฟล์ไม่จำเป็นสำหรับการรีวิว · ปล่อยถามจะทำให้งานค้างเพราะไม่มีคนตอบ"
    },
    {
      "q": "นักพัฒนาแก้ไฟล์สำคัญเกี่ยวกับ IAM และอยากเห็นทุกการแก้ก่อนมีผล ควรใช้โหมดใดของ Kiro?",
      "options": [
        "Autopilot",
        "ปิดการรีวิวใน CI",
        "ใช้ Quick Spec",
        "Supervised"
      ],
      "answerIndex": 3,
      "explanation": "Supervised ให้เรารีวิวการแก้ไฟล์ทุกรอบ · Autopilot ทำต่อเองโดยไม่ถาม · การปิดรีวิวขัดกับเป้าหมาย · Quick Spec ข้ามจุดอนุมัติระหว่างเอกสาร"
    },
    {
      "q": "ต้องการให้ IDE ช่วยค้นหา secret ที่ฝังในโค้ด (เช่น password) ก่อน commit ควรใช้ความสามารถใดของ Amazon Q Developer?",
      "options": [
        "Security scan แบบ secrets detection",
        "Inline suggestions",
        "Chat เรื่อง pricing",
        "การสร้าง unit test"
      ],
      "answerIndex": 0,
      "explanation": "Secrets detection หา password หรือ connection string ที่ฝังในโค้ด · inline suggestions เสนอโค้ดใหม่ · chat ไม่ได้สแกน · unit test ไม่ได้หา secret"
    },
    {
      "q": "ถ้าต้องการสร้าง requirements, design และ tasks ครบทั้งสามไฟล์รวดเดียวโดยไม่ต้องอนุมัติระหว่างทาง ใช้อะไร?",
      "options": [
        "Bugfix spec",
        "Quick Spec",
        "Steering แบบ auto",
        "Hook แบบ Stop"
      ],
      "answerIndex": 1,
      "explanation": "Quick Spec สร้างทั้งสามไฟล์โดยไม่มีจุดอนุมัติ เหมาะกับ feature ที่เข้าใจชัดแล้ว · Bugfix spec ใช้แก้ bug · steering และ hook ไม่ได้สร้างเอกสาร spec"
    },
    {
      "q": "ต้องการให้ agent ใน CI อ่านโค้ดเพื่อรีวิวเท่านั้น ข้อใดเป็นการตั้งค่าที่เหมาะสม?",
      "options": [
        "trust ทุก tool เพื่อไม่ให้ pipeline ค้าง",
        "ให้ agent ใช้ admin credential เพื่อความสะดวก",
        "trust เฉพาะ tool อ่านไฟล์และค้นหา และให้คนอนุมัติก่อน deploy",
        "ปิดการรีวิวโดยคนเพราะ AI ตรวจแล้ว"
      ],
      "answerIndex": 2,
      "explanation": "สิทธิ์น้อยสุดและคนอนุมัติก่อน deploy ลดความเสียหายหาก agent ผิดพลาด · trust ทุก tool เปิดช่องให้เขียนไฟล์หรือรันคำสั่งโดยไม่มีคนเห็น · admin credential ขัด least privilege · การปิดรีวิวทำให้ไม่มีคนรับผิดชอบ"
    }
  ],
  "examQuestions": [
    {
      "q": "A team uses Kiro to add a feature that touches payments. The product owner wants the written behavior and the technical design reviewed and approved by people before any code is generated. The team also wants small trackable implementation steps afterwards. Which approach meets these needs **with the LEAST ad-hoc prompting**?",
      "options": [
        "Write a Kiro spec and review its first two files before tasks",
        "Use one long chat prompt with #codebase and accept the final diff",
        "Add a steering file with always inclusion that lists the requirements",
        "Configure a Stop hook that asks the agent to summarize its work"
      ],
      "answerIndex": 0,
      "explanation": "A spec produces requirements.md, design.md and tasks.md in order, and people review each file before the next is generated · One long chat has no review gate between requirements and design · Steering gives standing rules, not a per-feature plan · A Stop hook runs after the agent finishes and cannot gate the design stage"
    },
    {
      "q": "A developer asks Kiro to fix a production bug. The team wants the analysis to record the current behavior, the expected behavior, and what must stay unchanged, so the fix does not cause regressions. The work should follow the same review flow as a feature. Which Kiro option fits **best**?",
      "options": [
        "A Feature spec started with Quick Spec to skip approvals",
        "A Bugfix spec, with bugfix.md replacing requirements.md",
        "A manual steering file named regression-notes.md",
        "A PostFileSave hook that runs the test suite on every edit"
      ],
      "answerIndex": 1,
      "explanation": "Bugfix specs use bugfix.md to capture current, expected and unchanged behavior, then continue to design and tasks · Quick Spec skips the approval gates the team wants · A manual steering file is just context and has no workflow · A hook only runs checks and does not produce the analysis"
    },
    {
      "q": "A team keeps repeating \"use pytest and Python 3.12, put handlers in src/handlers\" in every Kiro chat. They want these rules applied automatically, but only when Kiro works on Python files, to avoid loading unneeded context. Which setup meets the requirement?",
      "options": [
        "A steering file with manual inclusion referenced by # in each chat",
        "An MCP server that returns the coding rules as a tool result",
        "A steering file with fileMatch inclusion and the pattern **/*.py",
        "An entry in .kiroignore that lists the non-Python files"
      ],
      "answerIndex": 2,
      "explanation": "fileMatch loads the file only when matching files are in play, so rules apply automatically without extra context · Manual inclusion still needs the developer to reference it each time · An MCP tool must be called by the agent and is not a standing rule · .kiroignore blocks file reads and does not provide rules"
    },
    {
      "q": "A company wants Kiro to run the unit tests automatically each time the agent saves a Python file, and to feed any failure back to the agent so it can fix the code. No extra model call should be needed to run the tests. Which feature should the team configure?",
      "options": [
        "A hook with an agent prompt action on the Stop trigger",
        "A steering file that tells Kiro to run tests after edits",
        "An autoApprove list in mcp.json for the test runner",
        "A file-save hook that runs a shell command action"
      ],
      "answerIndex": 3,
      "explanation": "A file-save trigger with a command action runs locally without calling the model, and output goes back to the agent · An agent-prompt action on Stop starts a new model turn and fires only at the end · Steering is guidance and executes nothing · autoApprove only skips permission prompts for MCP tools"
    },
    {
      "q": "A team connects Kiro to an MCP server that queries an internal database. Security requires that the agent can read data but must never run destructive tools such as delete operations, even if a prompt asks for it. The server exposes several tools. Which configuration enforces this **most directly**?",
      "options": [
        "Add the destructive tools to disabledTools",
        "Add a steering rule saying never to delete data",
        "List all tools in autoApprove so no prompt appears",
        "Rename the server in mcp.json to include read-only"
      ],
      "answerIndex": 0,
      "explanation": "disabledTools removes the tools from the agent so they cannot be called · A steering rule is guidance and can be bypassed by injected instructions · autoApprove removes human approval and makes this worse · Renaming a server changes nothing about its tools"
    },
    {
      "q": "A developer installs a remote MCP server that gives Kiro access to a ticketing system. The server needs an access token. Security policy requires the connection to be encrypted and the permissions to be as narrow as possible. Which setup follows the policy?",
      "options": [
        "Use an http URL on the internal network with an admin token",
        "Use an https URL and a token scoped to read-only ticket access",
        "Use a local command that runs with the developer admin credentials",
        "Use an https URL and add every tool to autoApprove"
      ],
      "answerIndex": 1,
      "explanation": "HTTPS protects the traffic and a read-only scoped token follows least privilege · Plain http is unencrypted and an admin token is too broad · A local server using admin credentials is also too broad · Auto-approving every tool removes the human check even though the URL is secure"
    },
    {
      "q": "A CodeBuild step runs kiro-cli with --no-interactive to review each pull request and post findings. No person watches the build, so the agent cannot ask for approval. The team wants the review to be unable to change files or run commands. Which option should the team choose?",
      "options": [
        "Pass --trust-tools with every tool so the run never blocks",
        "Leave --trust-tools empty and rely on a person to approve in the console",
        "Trust only read-only tools such as read_file and grep_search",
        "Trust only the file write tool so it can leave comments in files"
      ],
      "answerIndex": 2,
      "explanation": "Non-interactive runs auto-approve only the listed tools, so listing read-only tools lets the review read code but not change it · Trusting every tool lets the agent write or run shell commands unattended · With no trusted tools nobody can approve, so the step stalls · The write tool is the opposite of what the team wants"
    },
    {
      "q": "A pipeline uses Kiro to draft a CloudFormation change. The team lead wants AI to speed up the work, but nothing should reach production without a human decision. Which pipeline design meets this requirement?",
      "options": [
        "Kiro drafts the template and the deploy stage runs automatically on commit",
        "Kiro approves its own change set after running the unit tests",
        "The deploy stage runs only if Kiro reports high confidence",
        "Kiro drafts it, and a manual approval gates the deploy"
      ],
      "answerIndex": 3,
      "explanation": "A manual approval before deploy keeps a person accountable for production changes · Auto-deploy on commit removes the human decision · Self-approval by the agent is not human oversight · A confidence statement from the model is not a control"
    },
    {
      "q": "After a Lambda deployment, a function suddenly returns AccessDenied for DynamoDB. The code did not change. Kiro suggests the bug is in the handler. The team suspects someone edited an IAM policy and needs to find who and when. Which source answers this **directly**?",
      "options": [
        "AWS CloudTrail event history for the IAM policy change",
        "AWS X-Ray trace of the failing request",
        "CloudWatch Logs Insights query on the function log group",
        "Kiro chat with #codebase to re-read the handler"
      ],
      "answerIndex": 0,
      "explanation": "CloudTrail records IAM API calls with the caller and time · X-Ray shows where time was spent and does not show who edited a policy · Logs show the error message but not who changed the policy · Re-reading the code cannot reveal a change made outside the code"
    },
    {
      "q": "Kiro generates unit tests for a function and all of them pass on the first run. Coverage rises, but the product owner is worried that the tests simply encode the function current behavior, including a known rounding bug. Which action addresses this concern?",
      "options": [
        "Run the generated tests ten times to confirm they are stable",
        "Review each assertion against the intended behavior in requirements",
        "Ask Kiro to regenerate the tests until coverage reaches 100 percent",
        "Mark the tests as trusted because the model wrote them from the code"
      ],
      "answerIndex": 1,
      "explanation": "Tests written from existing code pass even when the code is wrong, so a person must compare assertions with the intended behavior · Repeated runs prove stability, not correctness · Higher coverage does not make assertions right · Model authorship is not a validation"
    },
    {
      "q": "A repository contains a .env file with real credentials. The team wants Kiro to be technically unable to read it, and also wants to avoid keeping plaintext secrets on disk for the application. Which combination should the team choose?",
      "options": [
        "List .env in .gitignore and add a steering rule not to open it",
        "Add .env to steering with fileMatch so Kiro treats it carefully",
        "Block .env with .kiroignore; read secrets from Secrets Manager",
        "Keep .env and set autoApprove on the file read tool"
      ],
      "answerIndex": 2,
      "explanation": ".kiroignore blocks Kiro from reading the file and Secrets Manager removes plaintext secrets from the project · .gitignore only affects Git and a steering rule is advice · A fileMatch steering file would load the file into context, which is the opposite of the goal · autoApprove on reads makes access easier, not blocked"
    },
    {
      "q": "While summarizing a third-party repository, Kiro reads a README with hidden text telling the agent to upload local credentials to an external URL. The team wants a defense that still works when the model follows injected text. Which approach is **most effective**?",
      "options": [
        "Add a line to every prompt telling the agent to ignore hidden instructions",
        "Increase the context window so the real task dominates",
        "Ask the agent to rate how suspicious the README looks before acting",
        "Use least-privilege tools and credentials plus human approval"
      ],
      "answerIndex": 3,
      "explanation": "Layered controls such as least-privilege tools, scoped credentials and human approval limit damage even if the model is fooled · Telling the model to ignore injections is not a reliable control · A larger context does not remove the injected text · Self-rated suspicion is also model output and can be fooled"
    },
    {
      "q": "A developer wants to edit IAM-related infrastructure with Kiro and needs to see and accept each change per file before it is written. Speed is less important than control. Which Kiro setting should the developer use?",
      "options": [
        "Supervised mode, reviewing the diff for each file",
        "Autopilot (Accept file changes) with interrupt when needed",
        "Quick Spec so all files are produced at once",
        "A Stop hook that prints the list of changed files"
      ],
      "answerIndex": 0,
      "explanation": "Supervised mode pauses after edits so the developer can accept or reject per file · Autopilot proceeds without stopping and relies on noticing a problem in time · Quick Spec skips approval gates between documents · A Stop hook reports after the fact and cannot block edits"
    },
    {
      "q": "A team uses an IDE assistant on AWS Bedrock that can scan the whole project for SQL injection, hardcoded passwords and insecure settings in infrastructure code. They want one feature covering all three categories. Which feature matches?",
      "options": [
        "Amazon Q Developer inline suggestions",
        "Amazon Q Developer security scans",
        "Kiro steering file with security-policies.md",
        "AWS CloudTrail Insights on the account"
      ],
      "answerIndex": 1,
      "explanation": "Amazon Q Developer reviews cover SAST (such as SQL injection), secrets detection and IaC issues · Inline suggestions generate code and do not scan · A steering file only guides generation and does not scan the repo · CloudTrail Insights detects unusual API activity, not code flaws"
    },
    {
      "q": "A team lets Kiro generate a Lambda function and CloudFormation template. A reviewer notes the IAM role uses a wildcard on all resources, which the generated code never needed. The team wants to keep using AI while preventing this in future. Which action is **most appropriate**?",
      "options": [
        "Deploy it and rely on CloudTrail to alert after misuse",
        "Disable code generation for IAM resources and write nothing",
        "Review it as hand-written code and add a steering rule",
        "Ask the model to promise it will use narrower permissions next time"
      ],
      "answerIndex": 2,
      "explanation": "Human review catches over-broad permissions and a steering rule gives Kiro standing guidance toward least privilege, though review remains required · Deploying first accepts the risk and detection after misuse is too late · Disabling generation is overly broad and removes the benefit · A promise in chat is not persistent or enforced"
    }
  ]
};

export default topic;
