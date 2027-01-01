# The letter box server

Optional. The app works without it. With it, results reach the specialist by themselves and the review comes back the same way.

**Who should run it:** a university, hospital or clinic, under its own data protection rules. The letters are locked, but they are still data about children. Ask your data protection officer first, and write the server into the ethics application and the parents' consent form.

## What it stores

Locked letters that only one specialist's browser can open, in a folder named after a random number. No names, no accounts, no log of requests. Letters are deleted when the specialist's browser has read them, or after 30 days.

It cannot protect against a specialist's computer being lost or stolen, and it can see when and from which network address something arrives.

## Run it

Node 18 or newer, no packages:

```
DATA_DIR=/var/lib/sira-sende KEEP_DAYS=30 BEHIND_PROXY=1 node relay.js
```

or with Docker:

```
docker build -t sira-sende-relay . && docker run -d -p 127.0.0.1:8787:8787 -e BEHIND_PROXY=1 -v letters:/letters sira-sende-relay
```

It must stand behind HTTPS, for example with Caddy:

```
letters.example.edu {
  reverse_proxy 127.0.0.1:8787
}
```

| Setting | Meaning | Default |
|---|---|---|
| `PORT`, `HOST` | where it listens | 8787, 127.0.0.1 |
| `DATA_DIR` | folder for the letters | ./letters |
| `KEEP_DAYS` | days until an unread letter is deleted | 30 |
| `ALLOW_ORIGIN` | address of the app | https://alpmms.github.io |
| `BEHIND_PROXY` | `1` if a proxy sets X-Forwarded-For | off |

Turn off access logs in the proxy, or keep them short. Then open the portal, enter the address under "Receive by itself", and share your link with families again.

Limits: 2 MB a letter, 300 letters a box, 240 requests an hour from one address. Tests: `node --test tests/relay.test.js`.
