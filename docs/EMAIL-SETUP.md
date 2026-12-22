# Turning on real emails (EmailJS)

The website sends 3 kinds of email:

| Email | When | Goes to |
| --- | --- | --- |
| **Tour request** | Someone fills in *Book A Tour* | The office |
| **Reminder request** | Someone clicks *Request a reminder* on an occupied suite | The office |
| **Suite available** | An admin marks a suite *Available* and clicks *Email people* | Each person who asked for a reminder |

Until this is set up, the site only *pretends* to send them. The requests still appear in the dashboard under
**Enquiries**, so nothing is lost.

The site uses **EmailJS**, a free service (200 emails a month) that sends email from a normal mailbox, like
the sales@ address. The setup takes about 15 minutes. You'll collect **4 codes** along the way. Write them down as you go:

```
Public key:            __________
Service ID:            __________
Office template ID:    __________
Available template ID: __________
```

---

## Step 1: Make an account

1. Go to **https://www.emailjs.com** and click **Sign Up**. The free plan is fine.
2. Confirm the email they send you, then log in. You'll land on the **dashboard**.

## Step 2: Connect the mailbox (gives you the Service ID)

This is the mailbox the emails are sent **from**.

1. In the left menu click **Email Services**, then **Add New Service**.
2. Pick the type that matches the mailbox:
   - The office email is in Gmail or Google Workspace: choose **Gmail** and sign in with it.
   - The office email is in Outlook or Microsoft 365: choose **Outlook** and sign in with it.
   - The office email is hosted by Vodien (you check it in Vodien webmail): choose **SMTP server**, then fill in:
     - **Host**, **Port**, and whether to use **SSL**: in Vodien's cPanel, open **Email Accounts**, then click
       **Connect Devices** next to the sales@ address. The "Outgoing Server" details are there (usually
       a host like `mail.yourdomain.com`, port `465`, SSL on).
     - **Username**: the full email address.
     - **Password**: that mailbox's password.
3. Click **Create Service**. Leave "Send test email" ticked so you can check it works.
4. Copy the **Service ID** shown on the service (it looks like `service_ab12cd3`). That's **code 2**.

## Step 3: Make the 2 email templates (gives you the 2 template IDs)

The free plan allows **2 templates**, so tour requests and reminder requests share one "office" template.
The website fills in the subject and wording for each.

For each template:

1. In the left menu click **Email Templates**, then **Create New Template**. Pick any starting design
   (e.g. *Contact Us*) and click **Create Template**.
2. On the **Content** tab, fill in the **Subject**, and on the right side **To Email**, **From Name** and **Reply To**,
   exactly as shown below. Leave **Use Default Email Address** ticked.
3. Click **Edit Content**, select everything in the editor (**Ctrl + A**), and paste in the whole matching file from
   [`email-templates/`](email-templates/). Click **Apply Changes**.
4. Click **Save**. On the **Settings** tab, give the template a clear name, save again, and copy its **Template ID**
   (looks like `template_x1y2z3`).

Copy the `{{double curly brackets}}` exactly. The website fills them in.

### Template 1: Office request (code 3)

Used for both *Book A Tour* and *Request a reminder*. Goes to the office.

- **Subject:** `{{subject}}`
- **To Email:** `{{to_email}}`
- **From Name:** `Areta website`
- **Reply To:** `{{reply_to}}`
- **Content:** [`email-templates/1-office-request.html`](email-templates/1-office-request.html)

### Template 2: Suite available (code 4)

Goes to the customer when an admin marks their suite available.

- **Subject:** `Good news: suite {{suite}} is now available`
- **To Email:** `{{to_email}}`
- **From Name:** `Areta Fitted Offices`
- **Reply To:** `{{reply_to}}`
- **Content:** [`email-templates/2-suite-available.html`](email-templates/2-suite-available.html)

## Step 4: Get the Public key (code 1)

Click your name or **Account** (top right), then the **General** tab. Copy the **Public Key**.

> While you're in **Account**, look at the **Security** tab. If it has a setting to only allow requests from certain
> websites (an allow-list of domains), add the live site's domain. That stops anyone else from using your
> account's free emails.

## Step 5: Put the codes into the website

Open the file **`.env.local`** in the project folder (in VS Code) and fill in these lines with your 4 codes:

```
VITE_EMAILJS_PUBLIC_KEY=code 1
VITE_EMAILJS_SERVICE_ID=code 2
VITE_EMAILJS_TOUR_TEMPLATE_ID=code 3
VITE_EMAILJS_REMINDER_TEMPLATE_ID=
VITE_EMAILJS_AVAILABLE_TEMPLATE_ID=code 4
```

Leave the REMINDER line empty: reminder requests use the office template too.

```
```

No spaces and no quotes. For example: `VITE_EMAILJS_SERVICE_ID=service_ab12cd3`. Save the file.

`.env.local` never goes to GitHub, so the codes stay private and the GitHub demo keeps *pretending* to send. That's on purpose.

## Step 6: Test it on your computer

1. If `npm run dev` is running, stop it with **Ctrl + C** and start it again. It only reads `.env.local` when it starts.
2. Open http://localhost:5173/book-a-tour and send a tour request using **your own** email address.
3. Within a minute, the office inbox should get "New tour request from ...". Reply to it, and the reply goes to the
   email you typed into the form.
4. Delete the test request from the dashboard **Enquiries** page afterwards.

To check if something failed: open **History** (or **Email History**) in the EmailJS dashboard. It shows every email
and any error.

## Step 7: Put it on the live site

Run `npm run package:site` and upload the new zip, the same way as in [HOSTING.md](HOSTING.md). The live site can only
send emails after this re-upload.

---

## Step 8: Bot protection ("I'm not a robot")

The forms already have invisible bot traps. This adds Google's free "I'm not a robot" checkbox, which EmailJS
checks on its own servers, so bots can't send emails through your account even if they skip the website.

1. Go to **https://www.google.com/recaptcha/admin/create** and sign in with a Google account.
2. Fill in:
   - **Label:** `Areta website`
   - **reCAPTCHA type:** **Challenge (v2)** → **"I'm not a robot" Checkbox**
   - **Domains:** add `aretaoffices.com`, `www.aretaoffices.com` and `localhost` (for testing on your computer)
3. Click **Submit**. You get two keys:
   - **Site key**: put it in `.env.local` as `VITE_RECAPTCHA_SITE_KEY=...`
   - **Secret key**: goes into EmailJS (next step). Never put it in the website.
4. In EmailJS, open **each** template → **Settings** tab → tick **Enable reCAPTCHA V2 verification** → paste the
   **Secret key** → **Save**.
5. Lock where the emails can go, so nobody can use your account to email strangers:
   - **Office template:** set **To Email** to `sales@aretaofficespace.com` (instead of `{{to_email}}`).
   - **Suite available template:** set **To Email** to `sales@aretaofficespace.com` and **Bcc** to `{{bcc}}`,
     paste the updated [`email-templates/2-suite-available.html`](email-templates/2-suite-available.html)
     into **Edit Content**, and save. The website now sends this as **one** email to the whole waitlist in Bcc
     (people can't see each other's addresses), with a copy to the office.
6. Restart `npm run dev` and send a test tour request. You should see the checkbox above the Send button.

The GitHub demo never gets these keys, so it shows no checkbox and keeps pretending to send.

---

### If something goes wrong

| Problem | Fix |
| --- | --- |
| The site says "Email could not be sent" | A code is wrong or has a space in it. Check `.env.local`, then restart `npm run dev`. |
| Nothing arrives, but EmailJS History says "sent" | Check the spam folder. With Gmail, make sure the right account was connected. |
| EmailJS shows an error about the service | The mailbox connection broke (for example the password changed). Open **Email Services** and reconnect it. |
| Emails stop after a while | The free plan allows 200 a month. EmailJS shows usage on the dashboard. |
