---
description: "Query the whisper.security graph: a named recipe from the catalog, or your own Cypher."
---

Query the Whisper security graph: 3.67B nodes, 30.8B relationships, 3.86M threat indicators of
live internet infrastructure (hostnames, IPs, prefixes, ASNs, certs, WHOIS, threat feeds).

Request: **$ARGUMENTS**. Dispatch on what it is:

- empty or `list`  ->  show the recipe catalog below (and point at `recipes.json` for the full set).
- a recipe id (`assess`, `identify`, `attack-surface`, `indicator`, ...) with any inputs  ->  run that recipe.
- anything else  ->  treat it as raw Cypher and run it verbatim.

This is a **keyed** power verb. Read the key from `$WHISPER_API_KEY` (or the `whisper login` file)
and send it as `X-API-Key`. Raw Cypher and the full recipe library need a key; the enrichment
procedures (`assess`, `identify`, `explain`, `variants`, `walk`, `origins`, `history`, `db-schema`)
also answer keyless up to a small taste cap (about 100 rows per window). For a keyless posture check
of one host, prefer `/whisper:assess`.

How to run each kind:

- Raw Cypher or a `direct` recipe (one query):
  ```
  POST https://graph.whisper.security/api/query
  content-type: application/json ; X-API-Key: $WHISPER_API_KEY
  {"query":"<cypher>","parameters":{}}   ->   {columns, rows, statistics}
  ```
  Cypher map keys are UNQUOTED (`{name:$h}`). Rows are objects keyed by column name.
- A `flow` recipe (a multi-step investigation, keyed only): stream it from the run endpoint.
  ```
  POST https://console.whisper.security/api/gallery/run
  content-type: application/json ; X-API-Key: $WHISPER_API_KEY
  {"slug":"<recipe-id>","inputs":{...},"params":{}}   ->   SSE: start / graph / step-start / step ...
  ```
  Read the streamed `step` events; each carries the bound `cypher`, `columns`, and `rows`.

Curated recipes (the full 29, with their Cypher and doc links, are in this adapter's `recipes.json`):

| Recipe | Mode | What it answers |
|---|---|---|
| `assess` | direct | Threat posture (malicious / benign / unknown) for a host or IP. |
| `identify` | direct | The vendor and operator role behind a host or IP. |
| `explain` | direct | Score an indicator against the threat feeds, with cited evidence. |
| `origins` | direct | The real origin IPs behind a CDN-fronted domain. |
| `db-schema` | direct | Every node and relationship type in the graph, with live counts. |
| `attack-surface` | flow | The full external footprint of a domain, scored for risk. |
| `indicator` | flow | Investigate one suspicious domain / IP / network in depth. |
| `infrastructure-mapping` | flow | Trace an indicator to its true owner and estate, behind CDNs. |
| `typosquat` | flow | Registered look-alikes of a brand, ranked by danger. |
| `bgp-hijack-exposure` | flow | Grade a network's routing hygiene and hijack exposure. |

Cite the columns and `statistics.rowCount` you got back; treat coverage gaps as no-data, not benign.
On a 400 the body is Problem+JSON with a clear `detail` and `suggestions`: read it and fix the query.

Docs: https://www.whisper.security/docs/cypher-api and https://www.whisper.security/docs/recipes
