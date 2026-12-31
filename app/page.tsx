import { CATEGORIES, MENU, OPENING_HOURS } from '@/lib/data';
import { ChatPanel } from './ChatPanel';

export default function Home() {
  const categories = Object.keys(CATEGORIES);
  return (
    <main className="page">
      <header className="hero">
        <div>
          <p className="eyebrow">مطعم النيل · Nile Restaurant</p>
          <h1>منيو النيل</h1>
          <p className="lede">
            {OPENING_HOURS.note.ar} — اطلب أو احجز من المساعد الذكي، والإجابة بتشتغل على حساب الذكاء الاصطناعي بتاعك.
          </p>
        </div>
        <ChatPanel />
      </header>

      {categories.map((key) => (
        <section key={key} className="section">
          <h2>{CATEGORIES[key].ar} <span>{CATEGORIES[key].en}</span></h2>
          <div className="grid">
            {MENU.filter((item) => item.category === key).map((item) => (
              <article key={item.slug} className={`card${item.available ? '' : ' card--out'}`}>
                <h3>{item.name.ar}</h3>
                <p className="en">{item.name.en}</p>
                <p className="desc">{item.description.ar}</p>
                <div className="row">
                  <span className="price">{item.price} ج.م</span>
                  <span className="tags">{item.tags.join(' · ')}</span>
                </div>
                {!item.available && <p className="out">غير متوفر اليوم</p>}
              </article>
            ))}
          </div>
        </section>
      ))}

      <footer className="foot">
        <p>
          الموقع بيستخدم <strong>AI Connect</strong> من TensorPass: المحادثة بتشتغل على حساب ChatGPT أو Claude أو Gemini
          بتاع الزائر، والمطعم مش بيدفع تكلفة أي إجابة ومش بيشوف مفاتيح أي حد.
        </p>
        <p className="muted">
          أدوات الموقع على خادم MCP واحد: <code>/api/mcp</code> — البحث في المنيو، تفاصيل طبق، توفر الترابيزات (قراءة فقط)
          + الحجز والطلب (بيحتاجوا موافقة الزائر).
        </p>
      </footer>
    </main>
  );
}
