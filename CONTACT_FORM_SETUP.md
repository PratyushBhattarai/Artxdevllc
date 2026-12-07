# Contact form setup – Cloudflare captcha + email to artxdevllc@gmail.com

The Contact page form now really sends messages:

1. The visitor fills in the form and ticks the Cloudflare **"Verify you are human"** check.
2. The browser sends the form to **`/sendmail.php`** on your cPanel.
3. `sendmail.php` asks Cloudflare whether the check is genuine (using your **secret key**).
4. If it is, it emails the message to **artxdevllc@gmail.com**. You can press **Reply** to answer the client directly.

You only do steps A–D once.

---

## A. Create the Cloudflare Turnstile keys (free)

1. Go to <https://dash.cloudflare.com> and sign in (or create a free account).
2. In the left menu open **Turnstile** → **Add widget** (or **Add site**).
3. Fill in:
   - **Widget name:** `ARTX contact form`
   - **Hostnames:** `artxdevllc.com` and `www.artxdevllc.com`
     (add `localhost` too if you want to test on your computer)
   - **Widget mode:** `Managed`
4. Click **Create**. Cloudflare shows two keys:
   - **Site key** – public, goes in the website code (step B)
   - **Secret key** – private, goes on cPanel only (step C). Never share it or put it in GitHub.

## B. Put the site key in the project

1. In the project folder, open the file **`.env`** (if it doesn't exist, copy `.env.example` and name the copy `.env`).
2. Add this line with your own site key:

   ```
   VITE_TURNSTILE_SITE_KEY=0x4AAAAAAA...your-site-key...
   ```

3. Save. `.env` is not uploaded to GitHub, so build the site on this computer:

   ```
   npx vite build
   ```

## C. Put the secret key on cPanel

1. cPanel → **File Manager**.
2. Go to your **home folder** – the folder that *contains* `public_html` (click **Home** at the top). Do **not** put this file inside `public_html`.
3. Click **+ File**, name it **`artx-mail-config.php`**, then **Edit** it and paste:

   ```php
   <?php
   return [
       'turnstile_secret' => 'PASTE_YOUR_SECRET_KEY_HERE',
       'to'               => 'artxdevllc@gmail.com',
       'from'             => 'no-reply@artxdevllc.com',
   ];
   ```

4. Replace `PASTE_YOUR_SECRET_KEY_HERE` with the **secret key** from step A and click **Save Changes**.
   - `to` = where messages arrive. Change it any time.
   - `from` = the sender address. Keep it on your own domain (`…@artxdevllc.com`) so Gmail doesn't mark it as spam.

## D. Create the sender mailbox (recommended, 1 minute)

So emails from `no-reply@artxdevllc.com` are trusted by Gmail:

1. cPanel → **Email Accounts** → **Create**.
2. Username `no-reply`, domain `artxdevllc.com`, any strong password → **Create**.
3. cPanel → **Email Deliverability** → if `artxdevllc.com` shows a problem, click **Repair** for SPF/DKIM.

## E. Upload the website

Build and zip as usual, then upload to `public_html`:

```
npx vite build
Compress-Archive -Path dist\* -DestinationPath artx-cpanel-upload.zip -Force
```

`sendmail.php` is included in the build automatically (it lives in `public/`).

## F. Test it

1. Open `https://artxdevllc.com/contact`, fill in the form, complete the check, press **Send Message**.
2. You should see **"Message sent!"** and get an email at artxdevllc@gmail.com within a minute.
3. Nothing arrived? Check Gmail's **Spam** folder and mark it **Not spam** once. Still nothing → do step D.

### Messages the visitor may see

| Message | What it means / fix |
|---|---|
| *The contact form is not set up yet* | `artx-mail-config.php` is missing or in the wrong folder (step C – it must be next to `public_html`, not inside). |
| *The security check is not set up yet* | No site key in `.env` when you built (step B), or empty secret in the config file. |
| *The security check failed* | Secret key is wrong, or the hostnames in Cloudflare don't include your domain (step A). |
| *We couldn't send your message right now* | The server's mail function failed – check step D, or ask your host to enable PHP `mail()`. |

**Note:** `sendmail.php` runs only on cPanel (PHP). On the Vercel preview link and on your computer (`npx vite dev`) the form can't send real emails.
