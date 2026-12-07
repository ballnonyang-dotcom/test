# v30 - Trade system

X = Trade window (also button "เทรด" and chat /trade name). Request -> accept -> add items (max 8) + gold -> both Lock -> both Confirm -> both clients deduct and report tr_give -> server delivers via mailbox (market mail, auto-claimed). If anyone leaves/fails mid-way, anything already deducted is returned by mail. Server: server/trade.js. Client: public/trade.js. GM and jailed accounts cannot trade; quest items cannot be traded.

# v28b - Party menu fix (input handler + cache-bust)

Fix v28b: typing a name in the Party invite box no longer overwrites the Invite button text with "name%"; script tags carry ?v=28b so browsers never use a stale cached build (stale cache = P still opening Auto).

# v28 - GM access + Party menu

## Hotkeys changed
- P = Party menu (member count X/4, invite / kick / promote / leave / disband, online list with Invite buttons)
- O = Auto Play settings (was P). T still toggles auto on/off.
- Menu on the right now has a "Party" button showing the live count (e.g. 3/4).

## GM login
- Name: admin | Password: env var GM_PASS (min 8 chars)
  Local:  GM_PASS="your-long-code" npm start     Render: Environment > add GM_PASS
- If unset, a random temporary code is printed in the server log at boot.

## Party commands (chat)
/invite name, /accept, /decline, /leave, /party (/pl), /p message
Leader only: /kick name, /promote name, /disband.  Max 4 members, invites expire in 60s.
