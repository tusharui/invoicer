export type Faq = {
  question: string;
  answer: string;
};


export const faqs: Faq[] = [
  {
    question: "Is Invoicer free to use?",
    answer:
      "Yes. You can create, download, and email invoices for free with Invoicer. No credit card is required, and there is no trial period.",
  },
  {
    question: "Is my invoice data safe on Invoicer?",
    answer:
      "Every invoice belongs to your signed-in account and is protected by Clerk authentication. Only you can see your invoices.",
  },
  {
    question: "Can I customize my invoices?",
    answer:
      "Yes. Business details, client details, line items, tax, discount, currency, notes, and terms are all editable before you send an invoice.",
  },
  {
    question: "How do I send an invoice with Invoicer?",
    answer:
      "Open any saved invoice and choose Email as PDF, or download the invoice as a PNG and share it yourself.",
  },
];
