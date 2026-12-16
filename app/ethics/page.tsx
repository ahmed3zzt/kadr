import { Ban, Database, ExternalLink, Film, Scale, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "الأخلاقيات وسياسات الاستخدام",
  description: "سياسة كادر بشأن عدم استضافة الأفلام والمسلسلات، وحقوق الملكية، ومصادر البيانات.",
};

const sections = [
  {
    icon: Film,
    title: "كادر دليل اكتشاف، وليس منصة مشاهدة",
    body: [
      "لا يستضيف كادر أي فيلم أو مسلسل أو حلقة على خوادمه، ولا يرفع أو يخزن نسخًا من الأعمال الفنية.",
      "لا يوفر كادر بثًا مباشرًا أو تحميلًا أو روابط لمصادر غير مرخصة. ما يظهر داخل الموقع هو معلومات تعريفية تساعدك على اكتشاف العمل، مثل العنوان والملصق والقصة والتقييم وطاقم العمل.",
      "عند توفر منصات مشاهدة قانونية، يعرض كادر أسماء المنصات وروابط خارجية للوصول إليها. المشاهدة نفسها تتم لدى المنصة صاحبة الحق، ووفق شروطها واشتراكاتها.",
    ],
  },
  {
    icon: Ban,
    title: "ما لا يفعله كادر",
    body: [
      "لا يتجاوز كادر أنظمة الحماية أو قيود المناطق أو الاشتراكات المدفوعة.",
      "لا ينشر كادر روابط قرصنة أو نسخًا مسربة أو وسائل للوصول غير المصرح به إلى الأعمال.",
      "لا يدّعي كادر ملكية الأفلام أو المسلسلات أو الملصقات أو العلامات التجارية الظاهرة في صفحاته؛ جميع الحقوق محفوظة لأصحابها.",
    ],
  },
  {
    icon: ShieldCheck,
    title: "التريلرات والمحتوى الخارجي",
    body: [
      "التريلرات المعروضة داخل كادر تأتي من قنوات أو مصادر رسمية على YouTube، وتُعرض عبر مشغل YouTube دون إعادة استضافتها على خوادم كادر.",
      "قد تتغير بيانات التوفر والأسعار والمنصات من وقت لآخر أو من بلد لآخر، لذلك يجب التأكد من التفاصيل النهائية لدى منصة المشاهدة قبل الشراء أو الاشتراك.",
    ],
  },
  {
    icon: Scale,
    title: "حقوق الملكية وطلبات الإزالة",
    body: [
      "إذا كنت صاحب حق وترى أن معلومة أو صورة أو رابطًا داخل كادر ينتهك حقوقك، تواصل مع إدارة الموقع عبر قنواتها الرسمية مع رابط الصفحة ووصف واضح للمحتوى محل الطلب وإثبات صفتك أو تفويضك.",
      "تتم مراجعة طلبات الإزالة الجدية والتعامل معها في أقرب وقت ممكن، وقد يُحذف المحتوى أو الرابط محل الطلب أثناء المراجعة عند الحاجة.",
    ],
  },
];

export default function EthicsPage() {
  return (
    <div className={`page-container ${styles.page}`}>
      <header className={styles.header}>
        <p>شفافية واحترام للحقوق</p>
        <h1>الأخلاقيات وسياسات الاستخدام</h1>
        <span>
          كادر يساعدك على اكتشاف الأفلام والمسلسلات ومعرفة أين يمكن مشاهدتها قانونيًا، دون استضافة أي عمل فني.
        </span>
      </header>

      <div className={styles.notice}>
        <ShieldCheck size={26} aria-hidden="true" />
        <strong>لا يوجد أي فيلم أو مسلسل مستضاف على هذا الموقع.</strong>
      </div>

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
            </section>
          );
        })}

        <section className={styles.card}>
          <div className={styles.cardTitle}>
            <span aria-hidden="true">
              <Database size={23} />
            </span>
            <h2>مصادر البيانات والإسناد</h2>
          </div>
          <p>
            يعتمد كادر على بيانات وصفية وصور وروابط توفر مقدمة من مصادر خارجية متخصصة. ذكر هذه المصادر هنا
            للإسناد والشفافية فقط، ولا يعني وجود شراكة أو اعتماد رسمي من أي منها.
          </p>
          <p dir="ltr" lang="en" className={styles.attribution}>
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
          <p>
            بيانات منصات المشاهدة مقدمة عبر{" "}
            <a href="https://www.justwatch.com" target="_blank" rel="noopener noreferrer">
              JustWatch
              <ExternalLink size={15} aria-hidden="true" />
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
