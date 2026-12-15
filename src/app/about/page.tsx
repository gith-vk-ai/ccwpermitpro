import type { Metadata } from "next";
import Link from "next/link";
import { InfoPage } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "About",
  description: "CCWPermitPro is an independent website for adults thinking about getting a concealed carry permit.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <InfoPage title="About CCWPermitPro">
      <p>
        CCWPermitPro is an independent educational website for adults who are thinking about
        getting a concealed carry permit — and want to do it the responsible way.
      </p>
      <p>
        Many people who want to carry put it off because the process looks confusing: every state
        has its own rules, training requirements, and paperwork. We believe the right starting
        point is good information and quality training.
      </p>
      <h2>What we do</h2>
      <p>
        Our short quiz asks for your state and then compares your answers with the basic
        requirements of the training program we work with: age, court rulings on mental
        competency, protective or restraining orders, felony convictions, illegal drug use or
        distribution, and dishonorable military discharge. If you appear to meet them, you can
        choose to explore that external program — an online firearm safety course that ends with a
        certificate of completion, not a permit — and decide for yourself whether it fits your
        needs.
      </p>
      <h2>What we don&apos;t do</h2>
      <ul>
        <li>We don&apos;t give legal advice. Laws differ by state and change over time — always check your state&apos;s official sources or consult a licensed attorney.</li>
        <li>We don&apos;t issue permits, sell firearms, or sell training courses ourselves.</li>
        <li>We don&apos;t guarantee that any course will be accepted for your state&apos;s permit.</li>
        <li>
          Our quiz is not a complete list of legal requirements and does not determine whether you
          are eligible for a permit — only your state&apos;s issuing authority can.
        </li>
      </ul>
      <h2>Who this site is for</h2>
      <p>This website is intended for adults 18 and older in the United States.</p>
      <h2>How we&apos;re funded</h2>
      <p>
        Some links on this site are affiliate links. If you make a purchase after following one, we
        may earn a commission at no additional cost to you. See our{" "}
        <Link href="/affiliate-disclosure/">Affiliate Disclosure</Link> for details.
      </p>
    </InfoPage>
  );
}
