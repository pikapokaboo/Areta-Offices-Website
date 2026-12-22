# Putting the live site online

The live site is a folder of static files (HTML, JavaScript, images) that talks to Firebase from the browser.
Any normal web host can serve it. These steps are for a cPanel host such as Vodien.

## 1. Make the upload file

With `.env.local` set up for Firebase (`VITE_DATA_MODE=firebase` and the Firebase config), run:

```
npm run package:site
```

This checks the settings, builds the site, and creates **`release/areta-website.zip`**. The zip includes a hidden
`.htaccess` file, which makes links like `/pricing` or `/dashboard/book` work when they're opened directly or refreshed.

## 2. Back up the current website

In cPanel, open **File Manager** and go to **`public_html`**. Select everything, then click **Compress** and save the
zip somewhere safe (also download it to your computer). If anything goes wrong, extract it again to restore the old site.

Email isn't affected: it doesn't live in `public_html`.

## 3. Upload the new site

1. In File Manager **Settings**, tick **Show Hidden Files (dotfiles)**.
2. In `public_html`, delete or move the old website files (you have the backup from step 2).
3. Click **Upload** and choose `release/areta-website.zip`.
4. Right-click the uploaded zip, choose **Extract** and extract it into `public_html`. Then delete the zip.

`public_html` should now contain `index.html`, `.htaccess`, and the `assets` and `images` folders.

## 4. Allow the domain in Firebase

Open **Firebase console > Authentication > Settings > Authorized domains**, click **Add domain**, and add the site's
domain, both with and without `www.` (for example `example.com` and `www.example.com`). Without this, Google sign-in
won't work on the live site.

## 5. Check it

Open the site and try the home page, the gallery, signing in, and refreshing on a page like `/pricing`.

## Updating the site later

Website text, photos, suites and rooms are edited from the dashboard and don't need a re-upload. Only code changes
do: run `npm run package:site` again and repeat step 3 (no need to delete `.htaccess` or redo step 4).

## If something goes wrong

- **"Internal Server Error" (500) on every page:** usually the `.htaccess` file. Open it in File Manager (**Edit**) and
  remove any line the host doesn't allow (older versions of this site had `Options -MultiViews`, which some hosts reject).
- **Wrong folder:** if the domain is an *addon domain*, its files may not live in `public_html`. In cPanel, open
  **Domains** and check the **Document Root** next to the domain; upload there instead.
- **To undo everything:** delete the new files and extract the backup from step 2 back into the same folder.

## Sending a second domain to the site

If the hosting account's main domain should forward to the site's domain (here aretaofficespace.com →
aretaoffices.com), put only this in the main domain's `public_html/.htaccess`, and remove the site files
(`index.html`, `assets`, `images`) from `public_html` itself. Keep `.well-known` and the site's own folder.

```
RewriteEngine On
RewriteCond %{HTTP_HOST} ^(www\.)?aretaofficespace\.com$ [NC]
RewriteCond %{REQUEST_URI} !^/\.well-known/
RewriteRule ^(.*)$ https://aretaoffices.com/$1 [R=301,L]
```

Only the website forwards: email, webmail and cPanel on that domain keep working.
