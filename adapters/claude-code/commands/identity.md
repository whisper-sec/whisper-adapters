---
description: "Show or mint this project's Whisper agent identity (its routable /128)."
---

Show or mint this project's Whisper agent identity - its routable IPv6 `/128`.

Requested agent name (optional): **$ARGUMENTS**

This is a **keyed** action: it needs a Whisper API key (`WHISPER_API_KEY` in the environment,
or `whisper login`). If the `whisper_register` / `whisper_list` tools are not available, tell the
user their key is not set and how to set it, then stop.

Do this:
1. Call `whisper_list` (kind: `agents`) to see what already exists in the tenant.
2. If the user named an agent above and no agent by that name exists, call `whisper_register`
   with that `name` to mint a new one. Otherwise report the existing identity.
3. Show the agent's **name**, its routable **`/128`**, and its **DNS name**.
4. Offer the next step: run `/whisper:connect` to route this project's egress through that `/128`,
   or verify it from anywhere with `dig -x <the /128>` / `whisper_rdap`.

Do not mint a second agent if a suitable one already exists - confirm with the user first.
