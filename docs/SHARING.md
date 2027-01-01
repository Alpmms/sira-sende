# Locked sharing

There is no server. A static page cannot offer accounts, so results travel through whatever the family already uses (a message, an e-mail) and are locked before they leave the phone.

1. **The specialist** opens `portal.html` and creates a link. Their browser makes a P-256 key pair. The link holds the public half and the name they typed.
2. **The family** opens the link. The app shows an eight-digit check number derived from the key and asks them to compare it with the specialist by phone or face to face. This is what stops somebody else from posing as the specialist.
3. **Sending.** The app builds the case or the research copy, compresses it, and encrypts it with AES-256-GCM. The key comes from ECDH with a fresh sender key and HKDF-SHA-256. The result is a link (up to 7,000 characters) or a file.
4. **Opening.** Only the browser that made the link can open it. The review goes back in the same way, to a key of the family's phone that was inside the locked case.

The data sit after the `#` of the link, which browsers do not send to the web server.

## Limits

- The private key is stored in the browser and inside the backup file. Anybody with the unlocked device or the backup can open the results.
- The sender is not proved: anybody who has the specialist's link can send something. Files are checked field by field before they are stored.
- If the browser data are cleared and there is no backup, results already sent cannot be opened. Create a new link.
- On an iPhone the app on the Home Screen and Safari have separate storage. If a link opens in the wrong one, copy it and paste it under "Paste a link or open a file".
- Nobody outside this project has reviewed this code. Before using it in a study, ask your institution's data protection officer.
