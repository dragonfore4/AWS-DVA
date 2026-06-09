import { ArrowUpRight } from "lucide-react";
import { topics, totalQuestions } from "@/content";
import { CourseNav } from "@/components/CourseNav";

export default function Home() {
  return (
    <>
      {/* full-width navigation panel (course order + by category) */}
      <CourseNav />

      {/* centered hero */}
      <div className="mx-auto max-w-[1100px] px-5 md:px-8">
        <section className="mx-auto max-w-2xl py-16 text-center md:py-24">
          <div className="text-[0.72rem] font-medium uppercase tracking-[0.18em] text-[var(--ink-faint)]">
            AWS Certification · DVA-C02
          </div>
          <h1 className="mt-5 font-serif text-[2.1rem] font-semibold leading-[1.12] tracking-tight text-[var(--ink)] sm:text-[2.9rem]">
            AWS Developer Associate
            <br />
            <span className="text-[var(--ink-muted)]">— บันทึกย่อทบทวนสอบ</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-[1.02rem] leading-7 text-[var(--ink-muted)]">
            บันทึกย่อระหว่างเตรียมสอบ <strong className="text-[var(--ink)]">AWS Certified
            Developer – Associate (DVA-C02)</strong> อิงโครงสร้างคอร์ส{" "}
            <a
              href="https://www.udemy.com/course/aws-certified-developer-associate-dva-c01/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-[var(--rule-strong)] underline-offset-2 hover:text-[var(--ink)]"
            >
              Ultimate AWS Certified Developer Associate
            </a>{" "}
            ของ Stephane Maarek บน Udemy แบ่งเป็น {topics.length} หัวข้อตามลำดับในคอร์ส
            แต่ละหัวข้อมีคำถามท้ายบทสำหรับทดสอบความเข้าใจ
          </p>

          {/* stats */}
          <div className="mt-9 flex items-center justify-center gap-8">
            {[
              { label: "หัวข้อ", value: topics.length },
              { label: "คำถามฝึก", value: totalQuestions },
              { label: "ภาษา", value: "ไทย / อังกฤษ" },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="font-serif text-[1.7rem] font-semibold text-[var(--ink)]">
                  {s.value}
                </div>
                <div className="mt-0.5 text-[0.74rem] uppercase tracking-wide text-[var(--ink-faint)]">
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </section>

        <footer data-site-footer className="border-t border-[var(--rule)] py-8 text-center text-[0.82rem] leading-7 text-[var(--ink-faint)]">
          <p>
            จัดทำเพื่อทบทวนสอบ AWS Certified Developer – Associate (DVA-C02) · โครงสร้างอิงคอร์ส
            Stephane Maarek
            <a
              href="https://www.udemy.com/course/aws-certified-developer-associate-dva-c01/"
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex items-center gap-0.5 hover:text-[var(--ink)]"
            >
              <ArrowUpRight size={12} />
            </a>
          </p>
          <p className="mt-1">เนื้อหาเป็นโน้ตสรุปเพื่อการทบทวน ควรอ้างอิงเอกสารทางการของ AWS ประกอบ</p>
        </footer>
      </div>
    </>
  );
}
