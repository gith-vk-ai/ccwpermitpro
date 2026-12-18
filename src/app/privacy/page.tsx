import type { Metadata } from "next";
import { InfoPage } from "@/components/InfoPage";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How CCWPermitPro handles information collected from visitors.",
  alternates: { canonical: "/privacy/" },
};

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy Policy" updated="December 19, 2026">
      <p>
        This Privacy Policy explains what information CCWPermitPro.com (&quot;CCWPermitPro,&quot;
        &quot;we,&quot; &quot;us&quot;) collects, how it is used, and the choices available to you.
      </p>
      <h2>Information we don&apos;t ask for</h2>
      <p>
        You don&apos;t need to create an account or give us your name or email address to take our
        quiz or see your results.
      </p>
      <h2>Information collected automatically</h2>
      <p>
        Like most websites, our hosting provider (Cloudflare) processes technical information when
        you visit, such as your IP address, browser and device type, pages requested, referring
        page, and time of visit. This is used to deliver the site, keep it secure, and maintain
        performance.
      </p>
      <h2>Approximate location</h2>
      <p>
        To pre-select your state in the quiz, our site asks our hosting provider (Cloudflare) for
        the approximate location it derives from your connection — country, state, and city. We
        don&apos;t use GPS or any outside location service, and we don&apos;t store this
        information. You can always confirm or change the suggested state.
      </p>
      <h2>Quiz answers</h2>
      <p>
        Your state of residence is kept in your browser&apos;s session storage so you can move
        between questions; it is cleared when you close the tab. Unless you have opted out (see
        below), it is also sent to our analytics tools along with quiz progress.
      </p>
      <p>
        Your answers to the qualification questions (age, court rulings, protective orders,
        convictions, drug use, and military discharge) are sensitive. They are kept only in the
        open page&apos;s memory to show your result, are deleted when you reload or close the page,
        and are never stored or sent to us, our analytics tools, advertising networks, or our
        affiliate partners. Your result is not sent anywhere either.
      </p>
      <p>
        The quiz is not legal advice and does not determine whether you are eligible for a permit.
      </p>
      <h2>Analytics, advertising, and campaign data</h2>
      <p>
        We may use Google Analytics 4 and Google Tag Manager, including conversion tags from the
        advertising networks we work with (such as NewsBreak and Revcontent). If your browser sends
        a Global Privacy Control (GPC) signal, we don&apos;t load these tools. We also read campaign parameters from the link that brought you here (for
        example, UTM tags or ad identifiers) to measure which campaigns perform well. Details are in
        our <a href="/cookies/">Cookie Policy</a>.
      </p>
      <h2>Ad click tracking (CPV One)</h2>
      <p>
        If you arrive through one of our ads, the ad link first passes through our click-tracking
        service, CPV One, at go.ccwpermitpro.com, before you reach our site. CPV One records that ad
        click, including your approximate geographic location (such as country, region, and city),
        device and browser information (such as device type and model, operating system, browser,
        and browser language), your internet service provider, your screen resolution, the source
        of your visit (the ad, campaign, and referring page), and the advertising network&apos;s
        click reference. It also sets a cookie with a random click reference on ccwpermitpro.com.
      </p>
      <p>
        Like any web server, CPV One necessarily processes your IP address to handle each request,
        for example to determine your approximate location and internet service provider. Our CPV
        One campaign is set not to store IP addresses, so your IP address is not saved with the
        click record.
      </p>
      <p>
        While you are on our site, CPV One&apos;s script may record your screen size, whether you
        stayed on the page, and how long you stayed. When you click through to our partner, the link
        passes through CPV One so that a later purchase can be matched to your ad click. If you
        complete a purchase with our partner, the affiliate network reports the completed purchase
        to CPV One, which passes the completed purchase and the value of our affiliate commission to
        the advertising network (such as NewsBreak) directly between servers.
      </p>
      <p>
        This report travels through our own server (hosted by Cloudflare) before it reaches the
        advertising network. Our server forwards only what the network needs to credit the ad: its
        click reference, the type of event (a completed purchase), and the value of our affiliate
        commission. To avoid reporting the same purchase twice, we keep a record in our Cloudflare
        database with CPV One&apos;s random click reference, the commission value, whether the
        report was delivered, and when. We don&apos;t store the advertising network&apos;s click
        reference, and this record contains no quiz answers or results.
      </p>
      <p>
        We do not pass any of your quiz answers to CPV One. We never pass your individual answers to
        the qualification questions or your quiz result to CPV One, to advertising networks, or to
        our affiliate partners.
      </p>
      <p>
        If your browser sends a Global Privacy Control (GPC) signal, we don&apos;t load CPV
        One&apos;s script on our site, and our partner links don&apos;t pass through CPV One. GPC
        can&apos;t prevent CPV One from recording the original ad click, because that happens before
        you reach our site.
      </p>
      <h2>External websites and affiliate links</h2>
      <p>
        Our site links to external websites that we do not operate. Some of these links are
        affiliate links, which may pass a non-personal campaign reference so that a resulting
        purchase can be attributed to us. Once you leave CCWPermitPro, the external website&apos;s
        own privacy policy applies.
      </p>
      <h2>How we share information</h2>
      <p>
        We do not sell your personal information. We share data only with the service providers
        described above (hosting, analytics, click tracking, advertising measurement, and affiliate networks) for
        the purposes described in this policy.
      </p>
      <h2>Your rights</h2>
      <p>
        Depending on where you live (for example, California or the European Economic Area), you
        may have rights to access, delete, or object to the processing of your personal
        information, and to opt out of targeted advertising, including by enabling Global Privacy
        Control in your browser. Contact us to make a request.
      </p>
      <h2>Children</h2>
      <p>This website is intended for adults 18 and older and is not directed at minors.</p>
      <h2>Changes</h2>
      <p>We may update this policy from time to time. The date above shows when it last changed.</p>
      <h2>Contact</h2>
      <p>
        Email <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
      </p>
    </InfoPage>
  );
}
