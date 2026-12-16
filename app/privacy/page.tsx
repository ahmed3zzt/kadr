import { Cookie, Database, HardDrive, Megaphone, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import styles from "../ethics/page.module.css";

export const metadata: Metadata = {
  title: "سياسة الخصوصية",
  description:
    "سياسة خصوصية كادر: التخزين المحلي على جهازك، وملفات تعريف الارتباط الإعلانية من Google AdSense، وخيارات إيقاف الإعلانات المخصصة.",
  alternates: { canonical: "/privacy" },
};

const sections = [
  {
    icon: ShieldCheck,
    title: "لا حسابات ولا بيانات شخصية مطلوبة",
    body: [
      "لا يطلب كادر إنشاء حساب، ولا يجمع اسمك أو بريدك الإلكتروني أو رقم هاتفك لتصفح الموقع.",
      "كادر دليل لاكتشاف الأفلام والمسلسلات، ولا يستضيف أي فيلم أو مسلسل على خوادمه.",
    ],
  },
  {
    icon: HardDrive,
    title: "بيانات تُحفظ على جهازك فقط",
    body: [
      "تُحفظ قائمتك المفضلة، وسجل «شاهدته مؤخرًا»، وآخر حلقة أو فيلم اخترته، وآخر عمليات البحث، داخل متصفح جهازك باستخدام LocalStorage.",
      "هذه البيانات لا تُرسل إلى كادر ولا ترتبط بحساب، ويمكنك حذفها في أي وقت من صفحة «قائمتي» أو بمسح بيانات الموقع من إعدادات المتصفح.",
    ],
  },
  {
    icon: Megaphone,
    title: "الإعلانات وGoogle AdSense",
    body: [
      "عند تفعيل الإعلانات، يستخدم كادر Google AdSense لعرض الإعلانات. يستخدم موردون خارجيون، ومنهم Google، ملفات تعريف الارتباط لعرض إعلانات بناءً على زياراتك السابقة لهذا الموقع أو لمواقع أخرى.",
      "يتيح استخدام Google لملفات تعريف ارتباط الإعلانات لها ولشركائها عرض إعلانات لك بناءً على زيارتك لهذا الموقع و/أو مواقع أخرى على الإنترنت. وقد يضع هؤلاء الموردون ملفات تعريف ارتباط في متصفحك أو يقرؤونها، أو يستخدمون إشارات ويب أو عناوين IP أو معرّفات مشابهة، نتيجة عرض الإعلانات في هذا الموقع.",
    ],
  },
  {
    icon: Cookie,
    title: "إيقاف الإعلانات المخصصة",
    body: [
      "يمكنك إيقاف الإعلانات المخصصة من إعدادات إعلانات Google، أو إيقاف استخدام مورد خارجي لملفات تعريف الارتباط للإعلانات المخصصة من موقع aboutads.info. يمكنك أيضًا حظر ملفات تعريف الارتباط أو حذفها من إعدادات متصفحك، مع ملاحظة أن بعض وظائف المواقع قد تتأثر.",
    ],
  },
  {
    icon: Database,
    title: "خدمات خارجية أخرى",
    body: [
      "تأتي بيانات الأعمال والصور من مصادر بيانات خارجية متخصصة، وتُعرض التريلرات عبر مشغل YouTube الرسمي عند تشغيلها. تخضع هذه الخدمات لسياسات الخصوصية الخاصة بها، وقد تعالج بيانات تقنية مثل عنوان IP ونوع المتصفح عند طلب الصور أو تشغيل التريلر.",
      "قد تعالج جهة الاستضافة سجلات تقنية معتادة، مثل عنوان IP ووقت الطلب ونوع المتصفح، لأغراض تشغيل الموقع وحمايته وإصلاح الأعطال.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className={`page-container ${styles.page}`}>
      <header className={styles.header}>
        <p>شفافية واضحة</p>
        <h1>سياسة الخصوصية</h1>
        <span>
          آخر تحديث: ديسمبر 2026. توضح هذه الصفحة ما يُحفظ على جهازك، ومتى تستخدم
          خدمات الإعلانات ملفات تعريف الارتباط، وكيف توقف الإعلانات المخصصة.
        </span>
      </header>

      <div className={styles.sections}>
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <section key={section.title} className={styles.card}>
              <div className={styles.cardTitle}>
                <span aria-hidden="true">
                  <Icon size={23} />
                </span>
                <h2>{section.title}</h2>
              </div>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {section.title === "إيقاف الإعلانات المخصصة" ? (
                <p>
                  <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
                    إعدادات إعلانات Google
                  </a>{" "}
                  ·{" "}
                  <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer">
                    aboutads.info
                  </a>{" "}
                  ·{" "}
                  <a
                    href="https://policies.google.com/technologies/partner-sites"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    كيف تستخدم Google البيانات في مواقع الشركاء
                  </a>
                </p>
              ) : null}
            </section>
          );
        })}

        <section className={styles.card}>
          <div className={styles.cardTitle}>
            <span aria-hidden="true">
              <ShieldCheck size={23} />
            </span>
            <h2>التواصل وتحديث السياسة</h2>
          </div>
          <p>
            لأسئلة الخصوصية أو طلبات حقوق الملكية، تواصل مع إدارة الموقع عبر قنواتها
            الرسمية. قد تُحدّث هذه السياسة عند تغيير طريقة عمل الموقع أو خدمات الإعلانات،
            ويظهر تاريخ آخر تحديث في أعلى الصفحة.
          </p>
        </section>
      </div>
    </div>
  );
}
