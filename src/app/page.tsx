import type { Metadata } from "next";
import { AtAGlance } from "@/components/home/AtAGlance";
import { ContactClose } from "@/components/home/ContactClose";
import { Experience } from "@/components/home/Experience";
import { OpenSource } from "@/components/home/OpenSource";
import { Projects } from "@/components/home/Projects";
import { SectionRail } from "@/components/home/SectionRail";
import { Skills } from "@/components/home/Skills";
import { education } from "@/content/experience";
import { profile } from "@/content/profile";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const SECTIONS = [
  { id: "hello", label: "At a glance" },
  { id: "open-source", label: "Open source" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

/*
 * The homepage, direct: who Himanshu is, first (name, what he does, the way
 * to the work, the portrait and the facts), then his open-source pull
 * requests, then
 * the Cleartrip role, every project (the main one in a spotlight, three
 * flagships as stacking cards, then the rest as a bento wall), the skills
 * tied to that work, and
 * contact. The deeper walkthroughs live on the case studies, /about and
 * /lab.
 */
/** Who the page is about, for search engines: schema.org Person. */
const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.role,
  description: profile.intro,
  url: siteUrl,
  email: profile.email,
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
  sameAs: [profile.links.github.href, profile.links.linkedin.href],
  knowsAbout: ["Java", "Spring Boot", "Distributed systems", "Full-stack development", "Open source"],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <AtAGlance />
      <OpenSource />
      <Experience />
      <Projects />
      <Skills />
      <ContactClose />
      <SectionRail sections={SECTIONS} />
    </>
  );
}
