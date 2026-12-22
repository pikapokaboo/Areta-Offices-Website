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
the sales@ address. The setup takes about 15 minutes. You'll collect **5 codes** along the way. Write them down as you go:

```
Public key:            __________
Service ID:            __________
Tour template ID:      __________
Reminder template ID:  __________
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

## Step 3: Make the 3 email templates (gives you the 3 template IDs)

For each template below:

1. In the left menu click **Email Templates**, then **Create New Template**.
2. On the **Content** tab, paste in the **Subject** and the **Content** (body).
3. On the right side, fill in **To Email**, **From Name** and **Reply To** exactly as shown.
4. Click **Save**.
5. Open the template's **Settings** tab and copy the **Template ID** (looks like `template_x1y2z3`).

The words in `{{double curly brackets}}` get filled in by the website. Copy them exactly as written.
You can change any of the other wording.

### Template A: Tour request (code 3)

- **To Email:** `{{to_email}}`
- **From Name:** `Areta website`
- **Reply To:** `{{reply_to}}`
- **Subject:**
  ```
  New tour request from {{from_name}}
  ```
- **Content:**
  ```
  Someone has asked for a tour on the website.

  Name: {{from_name}}
  Email: {{reply_to}}
  Phone: {{phone}}
  Suite interested in: {{suite}}
  Preferred date: {{preferred_date}}

  Message:
  {{message}}

  Reply to this email to answer them directly.
  ```

### Template B: Reminder request (code 4)

- **To Email:** `{{to_email}}`
- **From Name:** `Areta website`
- **Reply To:** `{{reply_to}}`
- **Subject:**
  ```
  Reminder request for suite {{suite}}
  ```
- **Content:**
  ```
  Someone wants to be told when suite {{suite}} ({{capacity}}) becomes available.

  Name: {{from_name}}
  Email: {{reply_to}}

  Message:
  {{message}}

  They are on the waitlist in the dashboard (Enquiries). When the suite is free, mark it
  Available in Suites & pricing and the site will offer to email them.
  ```

### Template C: Suite available (code 5)

This one goes to the customer, so it's friendlier.

- **To Email:** `{{to_email}}`
- **From Name:** `Areta Fitted Offices`
- **Reply To:** `{{reply_to}}`
- **Subject:**
  ```
  Good news: suite {{suite}} is now available
  ```
- **Content:**
  ```
  Hi {{to_name}},

  You asked us to let you know when suite {{suite}} became available, and it now is.

  Suite: {{suite}}
  Capacity: {{capacity}}
  Price: {{price}}

  Suites go quickly, so reply to this email or call us on {{phone}} to arrange a viewing.

  Areta Fitted Offices
  ```

## Step 4: Get the Public key (code 1)

Click your name or **Account** (top right), then the **General** tab. Copy the **Public Key**.

> While you're in **Account**, look at the **Security** tab. If it has a setting to only allow requests from certain
> websites (an allow-list of domains), add the live site's domain. That stops anyone else from using your
> account's free emails.

## Step 5: Put the codes into the website

Open the file **`.env.local`** in the project folder (in VS Code) and fill in these lines with your 5 codes:

```
VITE_EMAILJS_PUBLIC_KEY=code 1
VITE_EMAILJS_SERVICE_ID=code 2
VITE_EMAILJS_TOUR_TEMPLATE_ID=code 3
VITE_EMAILJS_REMINDER_TEMPLATE_ID=code 4
VITE_EMAILJS_AVAILABLE_TEMPLATE_ID=code 5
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

### If something goes wrong

| Problem | Fix |
| --- | --- |
| The site says "Email could not be sent" | A code is wrong or has a space in it. Check `.env.local`, then restart `npm run dev`. |
| Nothing arrives, but EmailJS History says "sent" | Check the spam folder. With Gmail, make sure the right account was connected. |
| EmailJS shows an error about the service | The mailbox connection broke (for example the password changed). Open **Email Services** and reconnect it. |
| Emails stop after a while | The free plan allows 200 a month. EmailJS shows usage on the dashboard. |
