import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { Section } from "@/components/ui";
export const metadata: Metadata = { title: "Contact", description: "Contact Juan Felix." };
export default function ContactPage() {
  return <Section><p className="eyebrow">Say hello</p><h1>Contact</h1><p className="lead">This form is a demonstration: it validates your input but does not deliver messages. Please use GitHub to connect for now.</p><ContactForm /></Section>;
}
