# Requirements audit

Checked against the workbook export (210 requirements). Each row shows what the code does today. Re-audited after the five missing items were built.

## Status legend

- **Built**: the feature exists in the code. Not every path has been tested on a real device or live payment.
- **Partial**: part of the requirement is built; the note says what is left.
- **Missing**: not built.
- **Client input**: needs a decision or content from the client.
- **On hold**: the client has paused it.
- **Not a build item**: timeline or process item.

## Totals

| Status | Count |
|---|---|
| Built | 198 |
| Partial | 7 |
| Missing | 0 |
| Client input | 3 |
| On hold | 1 |
| Not a build item | 1 |

## Items to build next

None. Every requirement is built, partly built, or waiting on client input.

## Partial items

- **CHK-09**: Built for phones; needs device test
- **GEN-01**: Stripe adapter built; needs Stripe keys and live test
- **GEN-02**: Resend sending built; needs API key and client domain
- **GEN-04**: Docker, compose, Caddy and Render configs present; not deployed or run here
- **GEN-09**: Demo placeholder copy on pages; full copy pass pending
- **GEN-10**: Responsive layouts; device testing pending
- **WEB-07**: Video rotation built; three videos to be supplied by client

## By area

### Admin

| ID | Requirement | Status | Notes |
|---|---|---|---|
| ADM-01 |  | Built | Dashboard cards |
| ADM-02 |  | Built | Chart compares pre-registered guests with walk-ins per market; table and season trend kept |
| ADM-03 |  | Built | Vendor analytics charts present |
| ADM-04 |  | Built | Most viewed listings and vendors shown; listing views are counted |
| ADM-05 |  | Built | Filters, CSV download and side-by-side comparison of two markets |
| ADM-06 |  | Built | Markets list with status |
| ADM-07 |  | Built | Create and edit market |
| ADM-08 |  | Built | Vendor capacity enforced on booth selection (added this audit cycle); guest capacity already enforced |
| ADM-09 |  | Built | Application window enforced |
| ADM-10 |  | Built | Floor plan upload on market |
| ADM-11 |  | Built | Booth range setup with four types |
| ADM-12 |  | Built | Reserve booth route and status |
| ADM-13 |  | Built | Terms per market shown before payment |
| ADM-14 |  | Built | Publish and unpublish |
| ADM-15 |  | Built | Close keeps history |
| ADM-16 |  | Built | Applications list with filters |
| ADM-17 |  | Built | Unfinished applications and reminders |
| ADM-18 |  | Built | Application detail |
| ADM-19 |  | Built | Approve issues QR and notifies |
| ADM-20 |  | Built | Request more information and resubmit |
| ADM-21 |  | Built | Decline refunds via Stripe; simulated without a Stripe key |
| ADM-22 |  | Built | Food flag from category; kitchen address and certificate checks |
| ADM-23 |  | Built | Photo permission asked with terms; stored per application; admin filter, list column and detail line |
| ADM-24 |  | Built | Private internal notes |
| ADM-25 |  | Built | Booth overview with statuses |
| ADM-26 |  | Built | Move vendor to another booth |
| ADM-27 |  | Built | Waitlist and offer route |
| ADM-28 |  | Built | Guest list with walk-in flag |
| ADM-29 |  | Built | Add walk-in |
| ADM-30 |  | Built | Camera QR scanner in admin check-in |
| ADM-31 |  | Built | Check-in button after scan |
| ADM-32 |  | Built | Duplicate and wrong-market warnings |
| ADM-33 |  | Built | Manual lookup by name or email |
| ADM-34 |  | Built | Vendor check-out |
| ADM-35 |  | Built | No-show marking at market close |
| ADM-36 |  | Built | Manual attendance toggle with actor and time |
| ADM-37 |  | Built | Stripe payments and refunds link to the Stripe dashboard; simulated payments are labelled |
| ADM-38 |  | Built | Manual refund route plus automatic decline refund |
| ADM-39 |  | Built | Automatic directory per market |
| ADM-40 |  | Built | Hide or show an entry, and correct its name and category for that market only |
| ADM-41 |  | Built | Send directory to guests |
| ADM-42 |  | Built | Subscriptions list |
| ADM-43 |  | Built | Access follows subscription automatically |
| ADM-44 |  | Built | Plans editable in admin |
| ADM-45 |  | Built | Hide listing |
| ADM-46 |  | Built | Scheduler for reminders |
| ADM-47 |  | Built | Notification template editor with audiences |
| ADM-48 |  | Built | Separate guest and vendor templates |
| ADM-49 |  | Built | Bulk email with preview |
| ADM-50 |  | Client input | SMS exists behind a setting; awaiting client confirmation to enable |
| ADM-51 |  | Built | Banner upload |
| ADM-52 |  | Built | Placement, frequency and dates |
| ADM-53 |  | Built | Slots per city enforced |
| ADM-54 |  | Built | Admin create and manage events |
| ADM-55 |  | Built | Blog posts with publish date and status |
| ADM-56 |  | Built | Gallery entries per market |
| ADM-57 |  | Built | Resources links and FAQ |
| ADM-58 |  | Built | Sponsors list |
| ADM-59 |  | Built | Inquiries inbox with handled status |
| ADM-60 |  | Built | Newsletter subscribers with remove |
| ADM-61 |  | Built | Market report and CSV |
| ADM-62 |  | Built | Users list with role and status filters |
| ADM-63 |  | Built | User profile with activity |
| ADM-64 |  | Built | Invite admins and staff; assign markets |
| ADM-65 |  | Built | Role-based screens and API guards |
| ADM-66 |  | Built | Suspend, reactivate, reset, remove |
| ADM-67 |  | Built | Activity record |
| ADM-68 |  | Built | Settings show Stripe connection status and the last four key characters (never the full key); sender and disclaimer editable |
| ADM-69 |  | Built | Dec 18: admin, vendor and buyer use the V1 design system: dark palm-green side menu with turmeric highlights, cream pages, same fonts and buttons as the public site |

### Buyer

| ID | Requirement | Status | Notes |
|---|---|---|---|
| BUY-01 |  | Built | Account required for cart and chat |
| BUY-02 |  | Built | Marketing consent at signup |
| BUY-03 |  | Built | Cart holds several vendors |
| BUY-04 |  | Built | Cart grouped by store |
| BUY-05 |  | Built | Proceed one store at a time |
| BUY-06 |  | Built | Disclaimer before proceeding |
| BUY-07 |  | Built | Chat opens with item summary |
| BUY-08 |  | Built | Vendor reply emails buyer |
| BUY-09 |  | Built | Reply time setting shown in chat |
| BUY-10 |  | Built | Chat history kept |
| BUY-11 |  | Built | My requests lists vendor, items, date and Sent or Vendor replied; each row opens its chat |
| BUY-12 |  | Built | Edit account |

### Check-in staff

| ID | Requirement | Status | Notes |
|---|---|---|---|
| CHK-01 |  | Built | Staff see assigned markets only |
| CHK-02 |  | Built | Camera scanning in check-in screen; needs phone test |
| CHK-03 |  | Built | Scan result shows guest or vendor and booth |
| CHK-04 |  | Built | Check-in recorded once with time and staff |
| CHK-05 |  | Built | Warnings for used, unknown and wrong-market QR |
| CHK-06 |  | Built | Manual lookup |
| CHK-07 |  | Built | Walk-in registration |
| CHK-08 |  | Built | Vendor check-out |
| CHK-09 |  | Partial | Built for phones; needs device test |

### General

| ID | Requirement | Status | Notes |
|---|---|---|---|
| GEN-01 |  | Partial | Stripe adapter built; needs Stripe keys and live test |
| GEN-02 |  | Partial | Resend sending built; needs API key and client domain |
| GEN-03 |  | Built | Unique QR per guest and vendor |
| GEN-04 |  | Partial | Docker, compose, Caddy and Render configs present; not deployed or run here |
| GEN-05 |  | Built | Daily backup from the scheduler when BACKUP_DIR is set, keeps 14 days; restore not yet rehearsed on the server |
| GEN-06 |  | Client input | Account list is a documentation task |
| GEN-07 |  | Client input | Layout approval by client |
| GEN-08 |  | Built | Dec 18: V1 design system site-wide (palm green, garri cream, ink black, turmeric yellow); awning stripe and woven pattern from the design files. Client approval at review still needed |
| GEN-09 |  | Partial | Demo placeholder copy on pages; full copy pass pending |
| GEN-10 |  | Partial | Responsive layouts; device testing pending |
| GEN-11 |  | Built | Hashed passwords, role guards, HTTPS via Caddy on VPS |
| GEN-12 |  | Built | Consent recorded, unsubscribe link |
| GEN-13 |  | Built | CSV downloads |
| GEN-14 |  | Built | Activity record |
| GEN-15 |  | Not a build item | Timeline |

### Notifications

| ID | Requirement | Status | Notes |
|---|---|---|---|
| NOT-01 |  | Built | Guest confirmation email with QR (sends once email key is set) |
| NOT-02 |  | Built | Guest reminder template and scheduler |
| NOT-03 |  | Built | Vendor welcome with password link |
| NOT-04 |  | Built | Unfinished reminder repeats on schedule |
| NOT-05 |  | Built | Payment receipt email; Stripe sends receipts |
| NOT-06 |  | Built | Application received template |
| NOT-07 |  | Built | Admin new application template |
| NOT-08 |  | Built | More info requested template |
| NOT-09 |  | Built | Approved template with booth and QR |
| NOT-10 |  | Built | Declined template with refund |
| NOT-11 |  | Built | Waitlist joined template |
| NOT-12 |  | Built | Waitlist offer template with pay link |
| NOT-13 |  | Built | Vendor reminder template |
| NOT-14 |  | Built | Guest thank-you with directory |
| NOT-15 |  | Built | Vendor after-market template with audience |
| NOT-16 |  | Built | Subscription update template |
| NOT-17 |  | Built | Buyer chat started template |
| NOT-18 |  | Built | Vendor replied template |
| NOT-19 |  | Built | Contact inquiry and thank-you templates |
| NOT-20 |  | Built | Newsletter confirmation template |
| NOT-21 |  | Built | Bulk message template (email) |

### Public website

| ID | Requirement | Status | Notes |
|---|---|---|---|
| WEB-01 |  | Built | Header navigation items |
| WEB-02 |  | Built | Footer with newsletter, social, contact, terms |
| WEB-03 |  | Built | No sideways scrolling at 375, 768 and 1280px on the main public pages, checked in a browser; a real phone check is still advisable |
| WEB-04 |  | Built | Vendor and User sign in buttons with forgot link |
| WEB-05 |  | Built | Admin sign-in not linked from public site |
| WEB-06 |  | Built | Hero with next market and two buttons |
| WEB-07 |  | Partial | Video rotation built; three videos to be supplied by client |
| WEB-08 |  | Built | Sponsor strip from admin |
| WEB-09 |  | Built | Upcoming markets preview |
| WEB-10 |  | Built | Live banners rotate in the home page slot; the public site did not show them before this round |
| WEB-11 |  | Built | Newsletter prompt, dismissal remembered |
| WEB-12 |  | Built | Markets list |
| WEB-13 |  | Built | Market detail with both buttons |
| WEB-14 |  | Built | Gallery per past market |
| WEB-15 |  | Built | Guest registration form |
| WEB-16 |  | Built | Confirmation with QR |
| WEB-17 |  | Built | Closed or full message |
| WEB-18 |  | Built | Directory by city and market |
| WEB-19 |  | Built | Vendor list with search and category |
| WEB-20 |  | Built | Vendor profile with contact links |
| WEB-21 |  | Built | No export on public directory |
| WEB-22 |  | Built | Per-market directory from approvals |
| WEB-23 |  | Built | Browse listings from active subscriptions |
| WEB-24 |  | Built | Listing detail with sale price |
| WEB-25 |  | Built | Cart requires sign-in |
| WEB-26 |  | Built | Open an online store page (plan, card payment, no market application); button on Online Stores and footer link |
| WEB-27 |  | Built | Liability disclaimer on stores |
| WEB-28 |  | Built | Blog list and posts (Blog page) |
| WEB-29 |  | Built | Blog slot on the news list and post pages, filled from Banner ads with the Blog location |
| WEB-30 |  | Built | Events page separate from markets |
| WEB-31 |  | Built | No submission form; contact prompt |
| WEB-32 |  | Built | Resources with FAQ, insurance, training, health forms |
| WEB-33 |  | Built | Contact form to inbox and admin email |
| WEB-34 |  | Built | Signup with consent and unsubscribe |
| WEB-35 |  | Built | Titles, sitemap and robots |
| WEB-36 |  | Built | Simulated slow 4G: home page loads in 3.0 seconds, other public pages under 2 seconds. Hero image sized for phones, listing and blog images lazy-loaded. Test on a real phone still advisable |
| WEB-37 |  | On hold | Merchandise shop on hold until client answers |

### Vendor

| ID | Requirement | Status | Notes |
|---|---|---|---|
| VEN-01 |  | Built | Account created after first confirmed payment; password link emailed |
| VEN-02 |  | Built | Apply starts with email |
| VEN-03 |  | Built | Several businesses per vendor |
| VEN-04 |  | Built | Code rules: account email only, expiry, one use, attempt limit, cooldown |
| VEN-05 |  | Built | One step per screen with progress |
| VEN-06 |  | Built | Vendor sign in |
| VEN-07 |  | Built | Dismissible phone note in the vendor portal |
| VEN-08 |  | Built | Switch between businesses |
| VEN-09 |  | Built | Vendor dashboard cards |
| VEN-10 |  | Built | Markets in application window |
| VEN-11 |  | Built | Four categories with booth types and fees |
| VEN-12 |  | Built | Application form with category questions |
| VEN-13 |  | Built | Save and return via emailed link |
| VEN-14 |  | Built | Apply to several markets |
| VEN-15 |  | Built | Returning vendor applies again |
| VEN-16 |  | Built | Unfinished reminders stop on submit |
| VEN-17 |  | Built | Floor plan viewable full size in the booth step of the wizard and the vendor booth screen |
| VEN-18 |  | Built | Booths colour-coded, taken greyed out, price shown |
| VEN-19 |  | Built | Waitlist when booth gone |
| VEN-20 |  | Built | Booth hold with expiry |
| VEN-21 |  | Built | Terms accepted and recorded before payment |
| VEN-22 |  | Built | Card payment marks submitted and paid |
| VEN-23 |  | Built | Failed payment does not confirm booth |
| VEN-24 |  | Built | Statuses shown |
| VEN-25 |  | Built | Resubmit returns to review |
| VEN-26 |  | Built | Approved booth and QR by email and portal |
| VEN-27 |  | Built | Listed in market directory on approval |
| VEN-28 |  | Built | Decline notice with refund in receipts |
| VEN-29 |  | Built | Reminder templates |
| VEN-30 |  | Built | Arrival and departure recorded |
| VEN-31 |  | Built | Waitlist status and offer |
| VEN-32 |  | Built | Subscribe in the portal, with payment confirmed on return; also from the public site (WEB-26) |
| VEN-33 |  | Built | Public signup creates the vendor account and business, starts the plan or takes payment, emails a set-password link |
| VEN-34 |  | Built | Monthly or annual plan with free period |
| VEN-35 |  | Built | Manage and cancel subscription |
| VEN-36 |  | Built | Listings with sale price |
| VEN-37 |  | Built | My businesses section |
| VEN-38 |  | Built | Auto-fill from saved business |
| VEN-39 |  | Built | Save changes prompt and automatic save |
| VEN-40 |  | Built | Saved food certificate reused while valid |
| VEN-41 |  | Built | Business edits flow into directory |
| VEN-42 |  | Built | Buyer chats inbox with email |
| VEN-43 |  | Built | Vendor reply with payment link |
| VEN-44 |  | Built | Messages gated by subscription |
| VEN-45 |  | Built | Notification bell for every vendor |
| VEN-46 |  | Built | Booth fee receipts list |
| VEN-47 |  | Built | Resources link in portal menu |


## Design (Dec 18)

Built from the V1 design files (Home v1, SiteHeader, SiteFooter, about, admin pages): styles/v1.css holds the tokens and components; the homepage and a new About page follow the design; header and footer restyled; admin, vendor and buyer portals use the same tokens, fonts and buttons.
The header keeps the WEB-01 menu (Home, Upcoming Markets, Past Markets, Directory, Online Stores, Blog, Events, Vendor Resources, Contact). The design's header has a shorter menu with About; About is linked from the footer instead.
Guessed: display font Bricolage Grotesque, mono font Space Mono (read from the screenshots); turmeric and ink shades not given in the files.
