# Setup guide: Resend, Vercel and Firebase

Until parts 1 and 2 are done, people who register for a webinar get no emails, and new accounts are created without an email code.

Until part 5 is done, the **Continue with Google** button shows "Google sign-in isn't available right now".

**You need:** logins for Resend, GoDaddy (it runs the domain's DNS), Vercel and Firebase.
**Time:** about 20 minutes of clicking, plus up to a few hours of waiting for part 1.
**Nothing to upload.** You only click, copy and paste.

| Part | Where | What it does |
|---|---|---|
| 1 | Resend + GoDaddy | Proves you own the domain, so emails can reach everyone |
| 2 | Vercel | Tells the site which address to send from, and turns on the daily email job |
| 3 | Your website | Checks that it all works |
| 4 | Firebase | Publishes the safer CC Club rules |
| 5 | Firebase | Turns on **Continue with Google** |

---

## Part 1: verify your domain in Resend

`theconsistentacademy.in` is already added in Resend. It only needs verifying.

### The quick way

1. Go to <https://resend.com/domains> and sign in.
2. Click **theconsistentacademy.in**.
3. If you see **Auto Configure**, click it. GoDaddy opens.
4. Sign in to GoDaddy and approve the change. This adds all the records for you.
5. Go to **Wait for verification** below.

No **Auto Configure** button? Add the records by hand.

### By hand

1. In Resend, open the domain and find the **Records** tab. Keep this browser tab open.
2. In a second tab, sign in to <https://www.godaddy.com>. Open the **DNS** page for `theconsistentacademy.in`.
3. Click **Add New Record** and add these three, one at a time. Copy each value from Resend with its copy button, then click **Save**.

| Type | Name | Value | Priority |
|---|---|---|---|
| TXT | `resend._domainkey` | the long text starting with `p=` | none |
| MX | `send` | `feedback-smtp.ap-northeast-1.amazonses.com` | `10` |
| TXT | `send` | `v=spf1 include:amazonses.com ~all` | none |

- Leave TTL as it is.
- Type the name exactly as shown. Don't add `.theconsistentacademy.in` to it, because GoDaddy does that itself.
- If Resend shows something different from this table, follow Resend.
- **Don't edit or delete any other record.** Your website depends on them. There is already a record called `_dmarc`; leave that alone too.

### Wait for verification

1. In Resend, on the domain's page, click **Verify DNS Records**.
2. Wait until the status says **Verified**. This often takes about 15 minutes, but can take up to 72 hours.

**Still not verified after a few hours?** Compare the names and values in GoDaddy with the **Records** tab, letter by letter. Then click **Restart verification** if Resend offers it.

---

## Part 2: add two settings in Vercel

### Make a secret

You need one long random password. Open a terminal and run:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the result. Don't share it or put it in the code.

### Add the settings

1. Go to <https://vercel.com/dashboard> and open the website's project.
2. Click **Environment Variables** in the sidebar. If you don't see it, look under **Settings**.
3. Add the first one:
   - **Name:** `EMAIL_FROM`
   - **Value:** `The Consistent Academy <webinars@theconsistentacademy.in>`
   - **Type:** Config
   - **Environment:** Production
   - Click **Save**.
4. Add the second one:
   - **Name:** `CRON_SECRET`
   - **Value:** the random text you copied
   - **Type:** Secret
   - **Environment:** Production
   - Click **Save**.

You don't need to create a mailbox for `webinars@`. When someone replies to a webinar email, the reply goes to `theconsistentacademy@gmail.com`.

### Check the Resend key

In the same list, look for `RESEND_API_KEY`. If it is there, move on. If it is missing:

1. In Resend, open **API Keys** and create a new key.
2. Choose **Full access**. With "Sending access" the site can't cancel emails when you change or delete a webinar.
3. Copy the key straight away, because Resend shows it only once.
4. Add it in Vercel as `RESEND_API_KEY`, type **Secret**, environment **Production**.

### Redeploy

New settings only work after a redeploy. **Finish part 1 first**: if `EMAIL_FROM` goes live before the domain is verified, Resend refuses the emails.

1. In the Vercel project, click **Deployments** in the sidebar.
2. Find the newest **Production** deployment, usually the top one.
3. Click the **three dots (⋯)** next to it, then **Redeploy**.
4. Click **Redeploy** again in the window that opens. Wait until it says **Ready**.

---

## Part 3: check that it works

### Emails

1. On your website, sign in as an admin and open **Admin > Webinars > New webinar**.
2. Create a free webinar that starts in about 20 minutes. Add any Google Meet link.
3. Open the Webinars page and register with an email address that is **not** your Resend login. This matters, because your own address works even when the setup is wrong.
4. A confirmation should arrive within a minute. Check spam too.
5. 10 minutes before the start, the meeting link should arrive, and the page should ask for a name and email.
6. Delete the test webinar.

No reminder arrives in this test. It is normally sent a day before, and that time has already passed.

### Sign-up codes

There is nothing to switch on. As soon as `EMAIL_FROM` is live, everyone who signs up with an email address has to enter a 6-digit code first. This covers the Tests page, the login page and CC Club.

1. Open your website in a private window, go to **Tests** and click **Register**.
2. Fill in the form with an email address that has no account yet and is **not** your Resend login. Click **Create Account**.
3. The page should say **Check Your Email**, and a code should arrive within a minute. Check spam too.
4. Enter the code. You should land on the list of tests.

**It created the account without asking for a code?** Then the site could not send the email. Check that the domain says **Verified** in Resend, that `EMAIL_FROM` is spelled exactly as in part 2, and that you redeployed.

This is on purpose: if emails stop working, or the daily limit is used up, people can still sign up. They just aren't asked for a code.

People who already have an account are never asked for a code, and neither is anyone who uses Google.

### The daily job

Run this in a terminal, with your own secret in place of `YOUR_SECRET`:

```
curl.exe -H "Authorization: Bearer YOUR_SECRET" https://www.theconsistentacademy.in/api/webinar-reminders
```

- `{"webinars":0,"remaining":0,"failed":0}` means it works. The first number is how many webinars are coming up.
- `{"error":"Unauthorized"}` means the secret is different or you haven't redeployed yet.

To see it in Vercel, open the project, then **Observability > Schedules > Cron Jobs**.

### Paid webinars

There is nothing extra to set up: they use the same Razorpay account as your courses. If the keys are missing or are test keys, the webinar form shows a warning when you choose **Paid**.

Before you announce the first one, create a ₹1 webinar and pay for it yourself. Check that you get the receipt, then refund it in Razorpay. Deleting a webinar never refunds anyone, so refunds are always done in Razorpay.

---

## Part 4: publish the Firestore rules

This stops CC Club members from giving themselves points or a Trainer role. It also lets trainers approve speeches, which the current rules block.

1. Open [firestore.rules](../firestore.rules) in this project. Select everything and copy it.
2. Go to <https://console.firebase.google.com> and open **the-consistent-academy**.
3. Open **Firestore Database**, then the **Rules** tab.
4. Copy the rules that are there now into a text file, as a backup.
5. Delete everything in the editor, paste the new rules, and click **Publish**.
6. Check it: sign in to the club as a trainer and approve a speech.

If something goes wrong, paste your backup and click **Publish** again.

---

## Part 5: turn on Google sign-in

It is free and takes about 3 minutes. You need to be an owner of the Firebase project.

### Switch it on

1. Go to <https://console.firebase.google.com> and open **the-consistent-academy**.
2. Open **Authentication** in the left menu, then the **Sign-in method** tab.
3. Click **Add new provider**, then **Google**.
4. Turn on the **Enable** switch.
5. **Public-facing name:** `The Consistent Academy`
6. **Support email:** choose your address from the list. People can see it in Google's window.
7. Click **Save**.

### Allow your website

Google sign-in only works on websites that are on this list, and yours isn't on it yet.

1. Still in **Authentication**, open the **Settings** tab, then **Authorized domains**.
2. Click **Add domain**, enter `www.theconsistentacademy.in` and click **Add**.
3. Do the same for `theconsistentacademy.in`.
4. Leave the other entries as they are.

No redeploy is needed.

### Check it

1. Open your website in a private window, go to **Tests** and click **Continue with Google**.
2. Choose an account. The first time, the page asks for your company. After that you should see the list of tests.
3. In Firebase, **Authentication > Users** should now show that account with a Google icon.

### What to expect

- Google's window says "to continue to the-consistent-academy.firebaseapp.com". That is your Firebase project, and it is normal.
- Someone who already has an account with the same email keeps that account and all their results.
- **Their old password stops working once they use Google**, if they signed up before email codes existed. Firebase does this for safety, because nobody had checked the email. They can keep using Google, or set a password again with **Forgot password?**. This also applies to your own admin account.
- The button is hidden inside the browsers of Instagram, Facebook and LinkedIn, because Google doesn't allow sign-in there. People can use their email instead.

---

## Good to know

- **Email limit:** Resend's free plan allows 100 emails a day and 3,000 a month. Each registration uses up to 4 (confirmation or receipt, reminder, link, and a notice to you). That is about 25 registrations a day. For a bigger webinar, upgrade first at <https://resend.com/pricing>.
- **Sign-up codes use the same limit**, one email per new account (more if someone asks for another code). If a company of 80 people signs up on one day, most of the free 100 are gone, and webinar emails that day may not go out. Upgrade before a big batch.
- **An email didn't arrive?** Open **Emails** in Resend to see whether it was sent, is scheduled, or bounced.
