import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with CCWPermitPro.",
  alternates: { canonical: "/contact/" },
};

export default function ContactPage() {
  return (
    <InfoPage title="Contact">
      <p>Questions, feedback, or a privacy request? We&apos;d love to hear from you.</p>
      <p>
        Email:{" "}
        <a href={`mailto:${site.contactEmail}`} className="font-semibold">
          {site.contactEmail}
        </a>
      </p>
      <p>
        We don&apos;t sell courses or issue permits. For course or billing questions, please contact
        the provider directly. For eligibility questions, contact your state or local permit office
        or a licensed attorney.
      </p>
    </InfoPage>
  );
}
