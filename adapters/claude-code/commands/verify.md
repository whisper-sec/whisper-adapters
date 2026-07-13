---
description: "Verify whether an address or FQDN is a real Whisper agent, and whose."
---

Verify whether a network peer is a real Whisper agent - and, if so, whose.

Target: **$ARGUMENTS** (an IPv6 `/128` address or an agent FQDN). If no target was given,
ask the user for the address or hostname to verify.

Do this:
1. Call the `whisper_verify` tool with `target` set to the value above. This is **keyless** - it
   needs no API key and runs the full public trust chain (reverse-DNS + DANE-EE TLSA pin +
   DNSSEC + JWS identity document).
2. If the target is an IPv6 address, also call `whisper_rdap` on it to show the registration
   (who operates the identity, since when, under which tenant).
3. Summarize plainly: is it a genuine Whisper agent? What is its name / operator? Would you
   trust it? Quote the decisive fields (the verdict, the DANE/DNSSEC result, the RDAP holder).

Never assert an identity the tools did not confirm.
