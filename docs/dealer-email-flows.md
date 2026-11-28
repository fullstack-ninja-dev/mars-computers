# Dealer invitation and recovery flows

Implementation status: password setup and recovery forms/actions exist behind `DEALER_AUTH_ENABLED`. Local action tests are not live Auth/email verification. Staff invitation provisioning, production SMTP, rate-limit validation, and account onboarding remain pending.

## Configuration before enabling

- Keep public signup disabled. Setting a password never creates database membership or approval.
- Set server-only `AUTH_SITE_URL` to the intended application origin (HTTPS in production), without paths, query strings, or credentials. Recovery does not trust request headers or submitted redirect destinations.
- Configure the Supabase Site URL and exact redirect allowlist.
- Configure custom SMTP, sender authentication, provider quotas, and abuse controls. Recovery responses are generic even on delivery/configuration failure; operators must independently verify delivery.
- Apply/test database security and current account-status checks before enabling authentication.

## Required Supabase email templates

These forms consume `token_hash` and `type`, not the default implicit-session URL or a PKCE code callback. Configure the invitation email link as:

`{{ .SiteURL }}/dealer/password?token_hash={{ .TokenHash }}&type=invite`

Configure password recovery as:

`{{ .SiteURL }}/dealer/password?token_hash={{ .TokenHash }}&type=recovery`

Use your configured Site URL only, never an email sender's arbitrary redirect input. Review current Supabase template semantics in the target project before use. Default ConfirmationURL links are not supported by this implementation.

The password page does not verify/consume a token on GET, to avoid consuming it during link scanning. The server action verifies the token on password submission, requires a verified user and session, updates the password, and attempts local sign-out in a finally block. A fresh password login is then required. Tokens are never retained in error redirects. An expired/used token requires a new invitation or recovery email.

A provider outage may prevent sign-out or make an update succeed while reporting failure; users may need to try password login or request recovery. RLS still controls access. Global session revocation after password reset remains to be verified with Supabase; local sign-out does not claim to revoke other devices.

## Privacy and abuse review

Dealer routes send private/no-store, no-referrer, and noindex headers. Tokens still appear in the initial URL and browser history: configure hosting/proxy/access-log redaction for query strings and never add analytics to these routes. Do not record email URLs, passwords, tokens, or response bodies in screenshots, logs, or support tickets.

Supabase Auth rate limits and SMTP restrictions must be validated. Application-wide/distributed throttling and CAPTCHA are not implemented; review protection against recovery email abuse before public enablement. Generic response text reduces explicit account enumeration but does not guarantee identical network timing.

## Live acceptance tests

Using synthetic staff-provisioned accounts in development:

1. Confirm unknown-account recovery produces the same public message.
2. Confirm real recovery and invitation emails arrive at approved origins with correct templates.
3. Confirm opening a link does not consume it; submit a matching 12–128 character password.
4. Confirm malformed, expired, and reused links cannot change passwords.
5. Confirm provider password policy errors do not expose account details or tokens.
6. Confirm fresh login with the new password; verify session revocation expectations across devices.
7. Confirm password setup never self-approves a dealer and revoked accounts still cannot retrieve prices.
8. Confirm disabled feature flags expose no credential forms and perform no Auth operations.

Do not mark onboarding or recovery production-ready until these checks and SMTP/abuse controls are verified.