# MORE AI partner pages

The original homepage is the shared template. Updating index.html, styles.css, data.js,
app.js, i18n.js or the other shared resources automatically updates every partner URL.
No duplicate homepage or CSS/JS copies are needed.

- Original: https://yh-xd.github.io/more-ai/
- Test profile (Hong, existing photo): https://yh-xd.github.io/more-ai/?partner=hong
- Example short path: /more-ai/hong/ redirects to the query URL.
- Unknown or missing partner keys leave the original website unchanged.

Add an approved profile:
1. Upload the approved portrait to assets/partners/NAME.jpg.
2. Add a new slug under profiles in partners.js:
   name: 'Approved name', photo: './assets/partners/NAME.jpg'.
   Optional: whatsappNumber (international digits, no +), and role, bio, caption as
   objects with zh, en and ms strings. If contact is omitted the main MORE AI contact
   remains. If a name is supplied without a biography, a neutral introduction is used.
3. Share /more-ai/?partner=NAME. For a short slash URL, add NAME/index.html
   using hong/index.html as a template and replace the slug.
4. Verify the original URL, partner URL, all three languages, navigation and contact
   links after the GitHub Pages deployment.

Only put information approved for public display in this public repository. 
The preview branch is not the live site. Merge only after review.
