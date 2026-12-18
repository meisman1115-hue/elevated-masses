import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { PageHeader } from '../components/ui.jsx'
import { LegalDocument, LegalItem, LegalList, LegalSection, LegalSubhead } from '../components/LegalPage.jsx'

const toc = [
  { id: 'who-we-are', label: 'Who we are' },
  { id: 'information-we-collect', label: 'Information we collect' },
  { id: 'how-we-use-information', label: 'How we use information' },
  { id: 'third-parties', label: 'Third-party services and affiliate links' },
  { id: 'cookies', label: 'Cookies and local storage' },
  { id: 'age', label: 'Age requirement' },
  { id: 'your-choices', label: 'Your choices and data deletion' },
  { id: 'changes', label: 'Changes to this policy' },
  { id: 'contact', label: 'Contact' },
]

export default function Privacy() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
        description="How Elevated Masses LLC collects, uses, and shares information when you visit elevatedmasses.com."
      />

      <LegalDocument
        toc={toc}
        intro={
          <>
            <p>
              This policy explains what information Elevated Masses LLC collects on elevatedmasses.com,
              why we collect it, and the choices you have. It covers the public site, forum accounts,
              and messages you send us.
            </p>
            <p>
              Elevated Masses LLC is based in Washington, DC. We do not sell personal data.
            </p>
          </>
        }
      >
        <LegalSection id="who-we-are" title="Who we are">
          <p>
            The site at <span className="text-fg">elevatedmasses.com</span> is operated by Elevated
            Masses LLC (“Elevated Masses,” “we,” “us”). For privacy questions, email{' '}
            <a href="mailto:info@elevatedmasses.com" className="text-green hover:underline">
              info@elevatedmasses.com
            </a>
            .
          </p>
          <p>
            This policy works together with our <Link to="/terms" className="text-green hover:underline">Terms of Service</Link>.
          </p>
        </LegalSection>

        <LegalSection id="information-we-collect" title="Information we collect">
          <LegalSubhead>Account and forum data</LegalSubhead>
          <p>
            If you create a forum account, we collect the email address you sign up with, the password
            you choose, and the username you pick. Supabase provides authentication and the database
            that stores this information. Passwords are handled by Supabase Auth so you can sign in;
            we use your username as the public name on your posts.
          </p>
          <p>When you use the forum, we also store:</p>
          <LegalList>
            <LegalItem>Threads and replies you post, which are visible to other visitors when published</LegalItem>
            <LegalItem>Content reports you submit, including the reason you give</LegalItem>
            <LegalItem>Moderation and suspension status, including whether an account is suspended from posting</LegalItem>
          </LegalList>

          <LegalSubhead>Messages you send us</LegalSubhead>
          <p>
            If you email <span className="text-fg">info@elevatedmasses.com</span>, we receive the
            address you write from and the contents of your message, including any attachments you
            choose to include. Sending a message is optional.
          </p>

          <LegalSubhead>Hosting and server logs</LegalSubhead>
          <p>
            The site is hosted on Vercel. Hosting produces standard server logs, which can include
            your IP address, browser type, the page requested, the date and time, and a referring
            address. We use those logs to keep the site online and to investigate abuse or errors.
          </p>

          <LegalSubhead>Age-gate acknowledgment</LegalSubhead>
          <p>
            The site asks you to confirm that you are 21 or older before you browse. If you confirm,
            your browser stores that acknowledgment in <span className="text-fg">localStorage</span> on
            that device (the key <span className="text-fg">em-age-verified-21</span>). It is a yes/no
            flag so the age gate does not ask again on the same browser. It does not include your name,
            email, or account details, and it stays on your device.
          </p>
          <p>
            You can read guides, the legal map, recipes, and other public pages without an account.
            We only collect account and forum data when you sign up, post, report content, or email us.
          </p>
        </LegalSection>

        <LegalSection id="how-we-use-information" title="How we use information">
          <p>We use the information described above to:</p>
          <LegalList>
            <LegalItem>Provide forum accounts and community features, including showing your username with posts you publish</LegalItem>
            <LegalItem>Moderate spam, harassment, and other content that breaks the community rules, and to enforce suspensions</LegalItem>
            <LegalItem>Respond to support and contact inquiries sent to info@elevatedmasses.com</LegalItem>
            <LegalItem>Maintain site security and reliability, including diagnosing technical problems and abuse</LegalItem>
          </LegalList>
          <p>
            We do not sell personal data, and we do not share it with data brokers or for
            cross-context behavioral advertising.
          </p>
        </LegalSection>

        <LegalSection id="third-parties" title="Third-party services and affiliate links">
          <p>We use the following services to operate the site:</p>
          <LegalList>
            <LegalItem>
              <span className="font-600 text-fg">Supabase</span> provides authentication and the
              database for accounts, forum threads, replies, content reports, and moderation status.
              How Supabase handles that data is described in{' '}
              <a href="https://supabase.com/privacy" target="_blank" rel="noopener noreferrer" className="text-green hover:underline">
                Supabase’s privacy policy
              </a>
              .
            </LegalItem>
            <LegalItem>
              <span className="font-600 text-fg">Vercel</span> hosts the site and processes the
              standard server logs described above. Details are in{' '}
              <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-green hover:underline">
                Vercel’s privacy policy
              </a>
              .
            </LegalItem>
            <LegalItem>
              <span className="font-600 text-fg">Amazon Associates and other retailers.</span> The{' '}
              <Link to="/gear" className="text-green hover:underline">Gear</Link> and{' '}
              <Link to="/seeds" className="text-green hover:underline">Seeds</Link> pages may include
              links to external retailers, including Amazon Associates links when that program is
              active. If you follow a link,
              that site collects information under its own privacy policy — for example,{' '}
              <a href="https://www.amazon.com/privacy" target="_blank" rel="noopener noreferrer" className="text-green hover:underline">
                Amazon’s privacy notice
              </a>
              . We do not control those sites, and a purchase there is between you and the retailer.
            </LegalItem>
          </LegalList>
          <p>
            An affiliate commission, when one is earned, is paid by the retailer. It is not a sale
            of your personal data by Elevated Masses.
          </p>
        </LegalSection>

        <LegalSection id="cookies" title="Cookies and local storage">
          <p>
            The site uses functional browser storage so sign-in and the age gate work. We do not use
            advertising cookies or third-party analytics cookies.
          </p>
          <LegalList>
            <LegalItem>
              <span className="font-600 text-fg">Supabase auth session.</span> When you sign in,
              Supabase stores a session in your browser so you stay signed in as you move between
              pages. Signing out clears that session on the device you used.
            </LegalItem>
            <LegalItem>
              <span className="font-600 text-fg">21+ age gate.</span> After you confirm you are 21
              or older, the site stores that acknowledgment in localStorage on the device, as
              described above.
            </LegalItem>
          </LegalList>
          <p>
            You can clear cookies and site data in your browser settings. Clearing them signs you
            out and shows the age gate again. Blocking this storage can prevent sign-in or cause
            the age gate to appear on every visit.
          </p>
        </LegalSection>

        <LegalSection id="age" title="Age requirement">
          <p>
            Elevated Masses is intended for adults 21 and older. We do not knowingly collect
            personal information from anyone under 21. If you believe someone under 21 has created
            an account or sent us personal information, email{' '}
            <a href="mailto:info@elevatedmasses.com" className="text-green hover:underline">
              info@elevatedmasses.com
            </a>{' '}
            and we will delete it.
          </p>
        </LegalSection>

        <LegalSection id="your-choices" title="Your choices and data deletion">
          <p>
            You can request deletion of your account and the personal data associated with it, or
            ask a privacy question, by emailing{' '}
            <a href="mailto:info@elevatedmasses.com" className="text-green hover:underline">
              info@elevatedmasses.com
            </a>
            . Include the email address on the account so we can find the right record.
          </p>
          <p>
            We may retain a limited amount of information when we need it to finish your request,
            comply with the law, resolve a dispute, protect the security of the site, or enforce a
            suspension — for example, a record that an account was suspended for breaking the
            community rules. If you want published posts removed as well, say so in your email and
            we will take them down when we can.
          </p>
        </LegalSection>

        <LegalSection id="changes" title="Changes to this policy">
          <p>
            We may update this policy as the site changes. When we do, we will change the “Last
            updated” date at the top of this page. The current version is the one posted at{' '}
            <span className="text-fg">elevatedmasses.com/privacy</span>.
          </p>
        </LegalSection>

        <LegalSection id="contact" title="Contact">
          <p>Privacy requests and questions go to:</p>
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
