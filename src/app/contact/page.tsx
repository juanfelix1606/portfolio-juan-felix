import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { Section } from "@/components/ui";
export const metadata: Metadata = { title: "Contact", description: "Contact Juan Felix." };
export default function ContactPage() {
  return <Section><p className="eyebrow">Say hello</p><h1>Contact</h1><p className="lead">Have a question or an idea? Send me a message.</p><ContactForm /></Section>;
}
