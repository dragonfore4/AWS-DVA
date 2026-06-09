// Fill empty subCard descriptions in content-v2.json with accurate content.
// Keyed by `${slug}::${cardTitle}`.
import { readFileSync, writeFileSync } from "fs";

const FILL = {
  "vpc::Public Subnet":
    "Subnet ที่มี route ไปยัง **Internet Gateway (IGW)** ใน route table จึงเข้าถึง internet ได้และถูกเข้าถึงจาก internet โดยตรง มักใช้วาง **Load Balancer**, **NAT Gateway** และ bastion host",
  "vpc::Private Subnet":
    "Subnet ที่**ไม่มี** route ตรงไปยัง IGW จึงเข้าถึงจาก internet ภายนอกไม่ได้ ใช้วาง application servers และ databases หากต้องออก internet (เช่นดึง update) ต้องผ่าน **NAT Gateway** ที่อยู่ใน public subnet",
  "s3-security::SSE-S3 (Amazon S3-Managed Keys)":
    "เข้ารหัสฝั่ง server ด้วย key ที่ **Amazon S3 จัดการให้ทั้งหมด** (AES-256) เป็นค่า **default** ของทุก bucket ระบุผ่าน header `x-amz-server-side-encryption: AES256` ไม่ต้องดูแล key เอง แต่ก็ควบคุม/audit การใช้ key ไม่ได้",
  "s3-security::SSE-KMS (AWS KMS-Managed Keys)":
    "เข้ารหัสด้วย **AWS KMS key** ทำให้ควบคุมสิทธิ์ผ่าน key policy และ **audit ผ่าน CloudTrail** ได้ ระบุ header `aws:kms` ข้อควรระวัง: ทุกครั้งที่ upload/download จะเรียก **KMS API** ซึ่งมี quota และอาจโดน throttling",
  "s3-security::S3 Bucket Key (ลดการเรียก KMS)":
    "ฟีเจอร์ที่ให้ S3 สร้าง **bucket-level key** ไว้เข้ารหัส object ภายใน ลดจำนวนการเรียก **KMS API** ได้ถึง ~99% ช่วยลดค่าใช้จ่ายและปัญหา throttling เมื่อใช้ SSE-KMS กับ object จำนวนมาก",
  "s3-security::DSSE-KMS (Dual-layer)":
    "**Dual-layer** server-side encryption ด้วย KMS — เข้ารหัสข้อมูลสองชั้นเพื่อให้ตรงตามข้อกำหนด compliance ที่เข้มงวด (เช่นงานภาครัฐ)",
  "s3-security::SSE-C (Customer-Provided Keys)":
    "ลูกค้า **ส่ง encryption key มาเองในทุก request** (S3 ไม่เก็บ key) S3 ใช้ key เข้ารหัส/ถอดรหัสแล้วทิ้งทันที **บังคับใช้ HTTPS** และต้องแนบ key มากับทุกครั้งที่อ่าน/เขียน",
  "s3-security::Client-Side Encryption":
    "เข้ารหัสข้อมูล**ที่ฝั่ง client ก่อน**อัปโหลดขึ้น S3 (S3 เห็นเป็น ciphertext ล้วน) ลูกค้าจัดการ key และการเข้ารหัส/ถอดรหัสเองทั้งหมด",
  "s3-security::S3 MFA Delete":
    "บังคับใส่รหัส **MFA** เมื่อจะ **ลบ object version ถาวร** หรือปิด versioning เพื่อกันการลบโดยไม่ตั้งใจ/ประสงค์ร้าย ต้องเปิด **versioning** ก่อน และเปิด/ปิดได้เฉพาะ **root account** ผ่าน **CLI** เท่านั้น",
  "s3-security::S3 Access Logs":
    "บันทึก log ทุก request ที่เข้าถึง bucket ไปเก็บใน **bucket ปลายทางอีกใบ** (ห้ามชี้กลับ bucket เดิมเพราะจะเกิด loop) ใช้สำหรับ audit และวิเคราะห์การเข้าถึง",
  "cdk::App":
    "หน่วยบนสุดของ CDK application — root construct ที่บรรจุ **Stacks** หนึ่งหรือหลายตัว เมื่อรัน `cdk synth` จะสังเคราะห์ทุก stack ออกมาเป็น CloudFormation templates",
  "cdk::Stack":
    "หน่วย deploy ที่ map ตรงกับ **CloudFormation stack** หนึ่งตัว — resource ภายใน stack ถูก provision/อัปเดต/ลบไปด้วยกัน และกำหนด environment (account/region) ได้",
  "cdk::Construct":
    "หน่วยพื้นฐาน (building block) ของ CDK แทน AWS resource หนึ่งตัวหรือกลุ่ม resource ที่ประกอบกัน นำมาซ้อนกันเป็น construct tree ภายใน stack",
  "cdk::L1 Constructs (CFN Resources)":
    "Constructs ระดับต่ำสุด (ขึ้นต้นด้วย **Cfn**) map ตรง 1:1 กับ CloudFormation resource ต้องกำหนดทุก property เอง — ควบคุมละเอียดสุดแต่เขียนเยอะ",
  "cdk::L2 Constructs (Curated / AWS-curated)":
    "Constructs ที่ **AWS curate** มาให้ มี **default ที่ปลอดภัย** และ helper methods (เช่น `bucket.grantRead()`) ลด boilerplate — เป็นระดับที่ใช้บ่อยที่สุด",
  "cdk::L3 Constructs (Patterns)":
    "**Patterns** ที่รวมหลาย resource เป็นสถาปัตยกรรมสำเร็จรูป (เช่น `ApplicationLoadBalancedFargateService`) deploy ทั้งชุดได้ในไม่กี่บรรทัด",
  "cdk::Fine-grained assertions":
    "ทดสอบว่า template ที่ synth ออกมามี resource/property ตามที่คาด (เช่น `template.hasResourceProperties(...)`) — ตรวจเฉพาะจุดที่สนใจ",
  "cdk::Snapshot tests":
    "เก็บ **snapshot** ของ CloudFormation template แล้วเทียบกับครั้งก่อน ถ้าต่างจะ fail ช่วยจับการเปลี่ยนแปลงที่ไม่ตั้งใจ",
};

const path = "scripts/content-v2.json";
const data = JSON.parse(readFileSync(path, "utf8"));
let filled = 0;
const unmatched = [];

for (const t of data) {
  for (const s of t.data.sections || []) {
    for (const b of s.blocks || []) {
      if (b.type === "subCard" && (!b.desc || !b.desc.trim())) {
        const key = `${t.slug}::${b.title}`;
        if (FILL[key]) {
          b.desc = FILL[key];
          filled++;
        } else {
          unmatched.push(key);
        }
      }
    }
  }
}

writeFileSync(path, JSON.stringify(data));
console.log(`Filled ${filled} subCard descriptions`);
if (unmatched.length) console.log("UNMATCHED (still empty):", unmatched);
