# Wedding Invitation

Personal wedding invitation website. Each guest gets a unique link and a 6-digit invitation code. Guests can RSVP and leave a wish in the guestbook.

Built with Vue 3, Tailwind CSS, Firebase, and Cloudflare Pages.

## Local development

```powershell
npm install
npm run dev
```

## Wedding details

Edit `src/config/wedding.ts` with the couple names, date, venue, and map link.

## Admin

Open `/admin` and sign in with `georgeshokry5@gmail.com`. From there you can set the wedding date, place, and Google Maps link, and create guest invitations. Each invitation shows its code and a share message with the link and the code.

To let someone else open `/admin`, add that person in Firebase Authentication, then add the same email under Admin accounts on the admin page.

For local admin sign-in, use `http://localhost:5174/admin`.

## Firebase

- Project: `wedding-invite-gm`
- Firestore database: `invites`
- Guests enter the invitation code before the invitation, pictures, or music appear
- If an invitation is deleted, the guest page closes it immediately
- Copy invitation in admin copies a share message with the link and the code

## Cloudflare Pages

Live site: https://wedding-invite-768.pages.dev

Connect this GitHub repository to Cloudflare Pages:

- Build command: `npm run build`
- Output directory: `dist`
- Root directory: `/`
- Node version: 20 or newer
