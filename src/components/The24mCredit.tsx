// "Website by THE 24/M GROUP" agency credit, per the agency's footer-credit
// spec. Always English (the site is Hebrew), always LTR. The logo is a CSS
// mask over currentColor (styles in index.css, .t24m-credit*), so it takes
// the colour of the surrounding footer text. The logo stays inside the <a>:
// a click on either the words or the logo opens the agency site. On hover
// the logo turns the agency lavender.

const CREDIT_HREF =
  "https://www.the24m.co.il/?utm_source=ragidenergy.com&utm_medium=referral&utm_campaign=site_credit";

const The24mCredit = ({ className = "" }: { className?: string }) => (
  <a
    className={`t24m-credit ${className}`.trim()}
    dir="ltr"
    href={CREDIT_HREF}
    target="_blank"
    rel="noopener nofollow"
    aria-label="Website by THE 24/M GROUP (opens in a new tab)"
  >
    <span>Website by</span>
    <span className="t24m-credit__logo" aria-hidden="true" />
  </a>
);

export default The24mCredit;
