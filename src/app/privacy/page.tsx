import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Draft privacy notice" };

export default function PrivacyPage() {
  return (
    <section className="section narrow">
      <p className="eyebrow accent">DRAFT — NOT APPROVED FOR PRODUCTION</p>
      <h1 className="page-title">Draft privacy notice</h1>
      <p>This notice describes the development preview, not an approved production privacy policy. The business operator, privacy contact, hosting provider, retention periods and applicable rights process require confirmation before launch.</p>
      <h2>Public browsing and search</h2>
      <p>Catalogue search terms and filters appear in the page URL. URLs may be retained in browser history and server or hosting logs. Do not include personal information, passwords or confidential prices in search terms or shared URLs.</p>
      <p>The preview has no active contact form, checkout or payment collection. Contact destinations remain unavailable until verified. No analytics or embedded map is intentionally included in this preview.</p>
      <h2>Dealer and staff accounts</h2>
      <p>Authentication is disabled by default. If enabled after verification, Supabase Auth processes sign-in and recovery requests and session cookies are used to maintain access. Dealer profile and staff membership records determine protected access. The operator must confirm data fields, lawful handling, providers and retention before enabling these features.</p>
      <h2>CSV preview and administration</h2>
      <p>The local stock CSV preview reads the selected file in the browser without uploading it. A separate optional database comparison sends pasted CSV to the server after staff confirmation and reads current stock/publication fields; it does not write records. Do not include private prices or personal data in either CSV workflow. Protected administration, once enabled, processes staff submissions and product change records. Never put private prices or personal data into public product fields.</p>
      <h2>Infrastructure and retention</h2>
      <p>Hosting and database services may process technical request information such as IP addresses and timestamps. Actual provider configuration, logging, retention, backups and international processing arrangements must be reviewed and documented before production use. This draft does not promise a retention or deletion period that has not been verified.</p>
      <h2>Privacy questions and requests</h2>
      <p>A verified privacy contact and procedures for access, correction and deletion requests are pending owner confirmation. Do not send identity documents or other sensitive information through this demo.</p>
      <Link className="text-link" href="/contact">Contact information status</Link>
    </section>
  );
}