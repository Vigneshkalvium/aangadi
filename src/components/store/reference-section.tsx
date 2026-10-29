import { sections } from "@/design/sections";
export function ReferenceSection({
  section,
  whatsapp = "",
}: {
  section: 0 | 3 | 4 | 5;
  whatsapp?: string;
}) {
  let html: string = sections[section];
  if (section === 5 && /^[1-9]\d{7,14}$/.test(whatsapp)) {
    html = html
      .replace(
        'href="/shop"',
        'href="https://wa.me/' +
          whatsapp +
          '" target="_blank" rel="noopener noreferrer"',
      )
      .replace(
        "WhatsApp Assistance · Coming Soon",
        "Chat with SheFits on WhatsApp",
      )
      .replace(
        "Send your enquiry on WhatsApp once the store number is configured.",
        "Send your enquiry on WhatsApp for personal assistance.",
      );
  }
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
