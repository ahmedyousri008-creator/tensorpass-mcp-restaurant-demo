'use client';

// The chat module. It is the visitor's own AI account that answers: the page
// holds no provider key and pays for no inference. `approval="ask"` makes the
// visitor settle every tool call that changes data (book_table, place_order)
// on a card with Approve and Decline, while the read tools run straight away.

import { useState } from 'react';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiChatPanel, AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';

const SYSTEM = [
  'أنت مساعد مطعم النيل. تجيب بالعربية لو سأل الزائر بالعربية، وبالإنجليزية لو سأل بالإنجليزية.',
  'قبل أي إجابة عن المنيو أو الأسعار أو التوفر استخدم الأدوات: list_facets ثم search_menu أو get_item.',
  'لو الأداة رجّعت قائمة فاضية، وسّع البحث بدل ما تخترع طبقًا.',
  'الحجز والطلب بيتنفذوا بأداتي book_table و place_order، والزائر بيوافق عليهم بنفسه قبل التنفيذ.',
  'متعملش أي حجز أو طلب من غير ما الزائر يطلبه صريح. الأسعار بالجنيه المصري.',
  'ممنوع تدي أي معلومة عن مطعم تاني أو تتكلم في مواضيع بره المطعم.',
].join('\n');

export function ChatPanel() {
  const [client] = useState(() => new AiConnect({}));

  return (
    <AiConnectProvider client={client}>
      <AiChatPanel
        system={SYSTEM}
        mcp="/api/mcp"
        approval="ask"
        title="اسأل مساعد النيل"
        intro="اطلب من المطعم بأي طريقة تحب. الإجابة بتشتغل على حساب الذكاء الاصطناعي بتاعك انت، والمطعم مش بيدفع حاجة."
        placeholder="مثال: عايز حاجة vegan تحت ١٠٠ جنيه"
        suggestions={[
          'إيه أطباق المقبلات النباتية عندكم؟',
          'فيه ترابيزة لـ٤ بكرة الساعة ٨ بالليل؟',
          'عايز أطلب مشويات مشكلة وكشري على ترابيزة ٣',
        ]}
        toolLabels={{
          list_facets: 'بيقرأ أقسام المنيو',
          search_menu: 'بيدوّر في المنيو',
          get_item: 'بيقرأ تفاصيل طبق',
          check_table_availability: 'بيشوف الترابيزات الفاضية',
          book_table: 'بيحجز ترابيزة',
          place_order: 'بيعمل طلب',
        }}
      />
    </AiConnectProvider>
  );
}
