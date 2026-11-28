import { ContactForm } from "@/components/contact-form";
import { Section } from "@/components/ui";
import { pageMetadata } from "@/lib/site";
export const metadata = pageMetadata("Contact", "Contact Juan Felix.", "/contact");
export default function ContactPage() {
  return <Section><p className="eyebrow">Say hello</p><h1>Contact</h1><p className="lead">Have a question or an idea? Send me a message.</p><ContactForm /></Section>;
}
