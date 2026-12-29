# Mindmap Desktop Privacy Policy

Mindmap Desktop is a local-first desktop application. Your indexed documents and local search indexes stay on your computer.

## Supporter purchases and license delivery

- Payments are processed by Stripe. Stripe handles payment card details and its own privacy policy applies to checkout.
- When you purchase a Mindmap Desktop supporter license, Stripe notifies our Cloudflare Worker with the checkout session ID, purchase amount, currency, and the email address you entered at checkout.
- We use that email address solely to deliver your signed license file and download instructions. We do not sell or share your email address for marketing.
- Our delivery database (Cloudflare D1) stores only the Stripe checkout session ID, delivery status, license ID, Gmail message ID, attempt count, and timestamps — it does not store your email address or payment card details. Customer email is used in memory during delivery and is retained in your email inbox only as your copy of the delivery message.
- License delivery uses Gmail's `gmail.send` permission only. Our sender authorization cannot read, search, or modify any mailbox contents.
- Our public product and confirmation web pages use no advertising trackers or analytics cookies.

## Contact

Questions or refund/support requests: open an issue or contact the maintainer through https://github.com/peterfulco/mindmap-desktop .
