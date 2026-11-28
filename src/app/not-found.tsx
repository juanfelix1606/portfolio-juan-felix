import { ButtonLink, Section } from "@/components/ui";
export default function NotFound() {
  return <Section><p className="eyebrow">404</p><h1>Page not found.</h1><p className="lead">That page doesn&apos;t exist or has moved.</p><ButtonLink href="/">Back home</ButtonLink></Section>;
}
