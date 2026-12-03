# Publish with GitHub Pages (free static hosting)

This project contains only HTML, CSS and JavaScript, so GitHub Pages can host it directly.

## A. Create a GitHub repository

1. Sign in at https://github.com/.
2. Click **New repository**.
3. Enter a repository name, for example `online-food-donation-algorithm-explorer`.
4. Choose **Public**, then create the repository.
5. Upload `index.html`, `style.css`, `script.js`, `README.md` and `DEPLOYMENT.md` from the extracted project folder. Keep all files in the repository root (not inside another nested folder).
6. Commit the files.

## B. Enable GitHub Pages

1. Open your repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**.
5. Click **Save**.
6. Wait a minute or two and refresh the Pages settings page. GitHub will show your public website URL.

Your URL will usually look like:

`https://YOUR-GITHUB-USERNAME.github.io/REPOSITORY-NAME/`

Replace the placeholders with your own username and repository name.

## C. Check before submission

- Open the public URL in a private/incognito browser window.
- Test the sample data and all four algorithm tabs.
- Test invalid input (for example, blank donation name or zero weight) and confirm the validation message appears.
- Submit both the live website URL and the GitHub repository URL.

## Optional: upload using Git in PowerShell

Open PowerShell in the extracted project folder and run these commands one by one. Replace the URL with your own repository URL.

```powershell
git init
git add .
git commit -m "Add FoodShare algorithm explorer"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

If Git asks you to sign in, complete the GitHub authentication flow.
