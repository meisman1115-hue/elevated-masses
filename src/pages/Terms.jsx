import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { PageHeader } from '../components/ui.jsx'
import { LegalDocument, LegalItem, LegalList, LegalSection } from '../components/LegalPage.jsx'

const toc = [
  { id: 'agreement', label: 'Agreement' },
  { id: 'age', label: '21+ age requirement' },
  { id: 'educational', label: 'Educational content only' },
  { id: 'forum', label: 'Forum accounts and community rules' },
  { id: 'intellectual-property', label: 'Intellectual property' },
  { id: 'affiliates', label: 'Affiliate disclosure' },
  { id: 'warranties', label: 'Disclaimer of warranties' },
  { id: 'liability', label: 'Limitation of liability' },
  { id: 'changes', label: 'Changes to these terms' },
  { id: 'contact', label: 'Contact' },
]

export default function Terms() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Terms of Service"
        description="The rules for using elevatedmasses.com, operated by Elevated Masses LLC."
      />

      <LegalDocument
        toc={toc}
        intro={
          <p>
            These terms are an agreement between you and Elevated Masses LLC for your use of
            elevatedmasses.com. Please read them before you browse, create an account, or post in
            the forum. If you do not agree, do not use the site.
          </p>
        }
      >
        <LegalSection id="agreement" title="Agreement">
          <p>
            The site at <span className="text-fg">elevatedmasses.com</span> is operated by Elevated
            Masses LLC (“Elevated Masses,” “we,” “us”), based in Washington, DC. By accessing the
            site, you agree to these terms and to our{' '}
            <Link to="/privacy" className="text-green hover:underline">Privacy Policy</Link>.
          </p>
          <p>
            We may refuse service, close an account, or block access when we believe these terms
            have been broken or when we need to protect the site or its community.
          </p>
        </LegalSection>

        <LegalSection id="age" title="21+ age requirement">
          <p>
            Elevated Masses is for adults 21 and older only. By entering the site, you confirm that
            you are at least 21 years old and that you are allowed to view this material where you
            live. If we learn that an account belongs to someone under 21, we will close it and
            delete the personal information associated with it.
          </p>
        </LegalSection>

        <LegalSection id="educational" title="Educational content only">
          <p>
            Growing guides, the legal map, recipes, downloads, and forum posts are for general
            educational purposes. They are not legal advice, medical advice, or agricultural advice,
            and they are not a substitute for guidance from a qualified professional who knows your
            situation.
          </p>
          <p>
            Cannabis and cultivation laws differ by city, county, state, and country, and they
            change. You are solely responsible for knowing and following the local, state, and
            national laws that apply to you. Do not treat anything on this site as a statement that
            an activity is legal where you are.
          </p>
        </LegalSection>

        <LegalSection id="forum" title="Forum accounts and community rules">
          <p>
            A forum account is required to start a thread, reply, or report a post. You are
            responsible for activity under your account and for keeping your password to yourself.
            Tell us at{' '}
            <a href="mailto:info@elevatedmasses.com" className="text-green hover:underline">
              info@elevatedmasses.com
            </a>{' '}
            if you believe someone else is using your account.
          </p>
          <p>Be respectful. You agree not to:</p>
          <LegalList>
            <LegalItem>Harass, threaten, or dox anyone</LegalItem>
            <LegalItem>Post hate speech</LegalItem>
            <LegalItem>Spam the forum, run a scam, or mislead other people</LegalItem>
            <LegalItem>Offer, arrange, or complete illegal sales or other illegal transactions</LegalItem>
            <LegalItem>Post content you do not have the right to share</LegalItem>
          </LegalList>
          <p>
            Elevated Masses LLC may review, hide, or remove content, and may suspend or ban
            accounts, when we believe a post or an account breaks these rules or these terms, or
            when it puts the community or the site at risk. We may do this with or without prior
            notice.
          </p>
          <p>
            Some educational content, and some moderation workflows, may be assisted by automated
            or AI tools. The site owner reviews material published as Elevated Masses content and
            is responsible for moderation decisions on the forum.
          </p>
          <p>
            You keep ownership of the text you post. You give Elevated Masses LLC permission to
            host, display, and moderate that content on the site for as long as it remains posted,
            including in backups made in the ordinary course of operating the site.
          </p>
        </LegalSection>

        <LegalSection id="intellectual-property" title="Intellectual property">
          <p>
            Guides, blueprints, downloads, the site design, and other original content on
            elevatedmasses.com belong to Elevated Masses LLC and MrGrowUrOwn, unless a page says
            otherwise. You may use them for your own personal, non-commercial use. You may not
            copy them for sale, republish them as your own, or use them to build a competing
            product, without written permission from us.
          </p>
          <p>
            The Elevated Masses name and wordmark, and the MrGrowUrOwn name, are ours. Names and
            logos of seed companies, Amazon, and other third parties belong to those companies.
          </p>
        </LegalSection>

        <LegalSection id="affiliates" title="Affiliate disclosure">
          <p>
            Some links on <Link to="/seeds" className="text-green hover:underline">/seeds</Link> are
            affiliate links. <Link to="/gear" className="text-green hover:underline">/gear</Link> may
            also include Amazon Associates links when that program is active. If you buy through an
            affiliate link, Elevated Masses may earn a commission at no extra cost to you.
          </p>
          <p>
            We recommend gear and seed companies we think are useful for indoor and hydroponic
            growing. An affiliate relationship does not mean the other company endorses Elevated
            Masses. Prices, availability, and product details are set by the seller, and a purchase
            is a transaction between you and that seller.
          </p>
        </LegalSection>

        <LegalSection id="warranties" title="Disclaimer of warranties">
          <p>
            The site and everything on it — including guides, the legal map, recipes, downloads,
            forum posts, and affiliate links — are provided “as&nbsp;is” and “as&nbsp;available.” To the
            fullest extent allowed by law, Elevated Masses LLC disclaims all warranties, whether
            express or implied, including warranties of merchantability, fitness for a particular
            purpose, title, and non-infringement, and any warranty that the site will be
            uninterrupted, secure, accurate, or error-free.
          </p>
          <p>
            Educational material can be incomplete or out of date. Growing results depend on your
            setup, inputs, and conditions. You use the site, and you rely on anything you read
            here, at your own risk.
          </p>
        </LegalSection>

        <LegalSection id="liability" title="Limitation of liability">
          <p>
            To the fullest extent allowed by law, Elevated Masses LLC and its owner will not be
            liable for any indirect, incidental, special, consequential, or punitive damages, or
            for lost profits, lost data, crop loss, personal injury, or legal penalties, arising
            out of your use of the site or your reliance on its content, whether or not we have
            been told that those damages were possible.
          </p>
          <p>
            Our total liability for a claim relating to the site will not exceed the greater of
            the amount you paid Elevated Masses to use the site during the twelve months before
            the claim, or fifty U.S. dollars (US $50). The site is offered free of charge, so that
            amount may be zero except for the fifty-dollar cap.
          </p>
          <p>
            Some places do not allow certain disclaimers or limits on liability. In those places,
            the limits in these terms apply only as far as the law allows. Nothing here limits
            liability that cannot legally be limited.
          </p>
        </LegalSection>

        <LegalSection id="changes" title="Changes to these terms">
          <p>
            We may update these terms. When we do, we will change the “Last updated” date at the
            top of this page. If you keep using the site after an update is posted, you agree to
            the revised terms. These terms are governed by the laws of the District of Columbia,
            without regard to conflict-of-law rules.
          </p>
        </LegalSection>

        <LegalSection id="contact" title="Contact">
          <p>Questions about these terms go to:</p>
          <address className="not-italic">
            <p className="font-600 text-fg">Elevated Masses LLC</p>
            <p>Washington, DC</p>
            <p>elevatedmasses.com</p>
          </address>
          <a
            href="mailto:info@elevatedmasses.com"
            className="card-hover flex items-center gap-4 p-5"
          >
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green/10 text-green">
              <Mail size={20} />
            </span>
            <span>
              <span className="block font-600 text-fg">Email</span>
              <span className="block text-sm text-green">info@elevatedmasses.com</span>
            </span>
          </a>
        </LegalSection>
      </LegalDocument>
    </>
  )
}
