import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Contact information" };

export default function ContactPage() {
  return (
    <section className="section narrow">
      <p className="eyebrow accent">CONTACT DETAILS PENDING</p>
      <h1 className="page-title">Contact information</h1>
      <p>This is a development preview. Verified enquiry destinations and the legal business identity must be supplied before launch.</p>
      <div className="notice">
        <h2>Enquiry channels</h2>
        <dl>
          <dt>Telephone</dt><dd>Pending verification — calls are unavailable.</dd>
          <dt>WhatsApp</dt><dd>Pending verification — messaging is unavailable.</dd>
          <dt>Email</dt><dd>Pending verification — email enquiries are unavailable.</dd>
        </dl>
        <p>No enquiry form is active. Please do not enter personal information into catalogue search or demo fields.</p>
      </div>
      <h2>Product enquiries</h2>
      <p>When verified channels are available, quote the product name and catalogue URL. Confirm actual specifications, availability, warranty and GST treatment with staff. Browsing does not place an order or reserve a product.</p>
      <div className="actions">
        <Link className="text-link" href="/visit">Store visit information</Link>
        <Link className="text-link" href="/privacy">Draft privacy notice</Link>
      </div>
    </section>
  );
}