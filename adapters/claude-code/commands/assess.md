---
description: "Assess any host, IP, or domain against the whisper.security graph: threat posture, operator, and why."
---

Assess any host, IP, or domain against the Whisper security graph (3.67B nodes, 30.8B
relationships, 3.86M threat indicators): its threat posture, who operates it, and why.

Target: **$ARGUMENTS** (a hostname, IPv6/IPv4 address, or domain). If none was given, ask for one.

This is **keyless**: no API key needed. A Whisper key only raises the rate limit and unlocks the
deeper recipes and raw Cypher in `/whisper:graph`.

POST JSON to the public graph endpoint (add `-H "X-API-Key: $WHISPER_API_KEY"` ONLY if that
variable is set; without it you still get answers). Run these, in order:

1. Posture: `CALL whisper.assess([$v]) YIELD host, label, band, sub_labels, coverage, evidence`
2. Operator: `CALL whisper.identify([$v]) YIELD host, vendor_id, canonical_name, roles, confidence, category`
3. If it looks malicious: `CALL whisper.explain($v) YIELD indicator, score, level, explanation, sources` for the evidence.

```
POST https://graph.whisper.security/api/query
content-type: application/json
{"query":"<cypher>","parameters":{"v":"<target>"}}   ->   {columns, rows, statistics}
```

Read `label` + `band` + `coverage` TOGETHER: `no-data` is NOT "safe", and `benign-allowlisted` is a
vouch, not the absence of a listing. Report the posture, the operator, and the decisive evidence.
Never assert a verdict the procedures did not return. On a 400 the body is Problem+JSON with a clear
`detail` (for example an unknown YIELD column): read it and correct the call.

Go deeper (named recipes, raw Cypher over the whole graph): `/whisper:graph`.
Docs: https://www.whisper.security/docs/whisper-graph/procedures
