# Editable wedding invitation (original template preserved)

## Setup
1. Create a Firebase project and register a Web app. Paste its configuration into `firebase-config.js`.
2. Enable **Authentication > Sign-in method > Google**. Add your hosted domain to Authorized domains.
3. Create **Cloud Firestore** and **Cloud Storage**. Publish the contents of `firestore.rules` and `storage.rules` in the respective Firebase consoles.
4. Host the entire folder using Firebase Hosting or GitHub Pages (HTTPS). Do not open HTML directly as `file://` because JavaScript modules and Firebase require a web server.
5. Visit `editor.html`, sign in with Google, and copy the displayed UID. In Firestore Console create collection `editors`, document ID = that UID, field `active` (boolean) = `true`. Repeat for each friend. Only someone with Firebase Console/Admin SDK permissions can add editors.
6. Reload `editor.html`, enter details, upload photos, and click **Save & Publish**. Share the guest link (`index.html?invite=<unique-id>`). Guests do not log in.

## Notes
- The original `index.html` without `?invite=` remains the original invitation. Images, CSS and animations are kept.
- The separate invitation data lives in Firestore, and uploaded photos in Storage. Each editor owns their invitation; other editors cannot modify it.
- Firebase configuration is required before login, publishing and guest links work. This ZIP is source code, not a deployed site.
- The original photographer/gift-registry links remain unchanged. Review them before sharing personalized invitations.
- For new invitations, upload photos to replace the original engagement album. The calendar links use the supplied wedding start time in India time; verify them before distributing invitations.
- Use original artwork/music only with appropriate permission from its owner.
