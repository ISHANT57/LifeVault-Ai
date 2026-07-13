-- Logs which AI provider actually served a scan, how long it took, and why
-- (if any) it fell back past the first-choice provider. Lets us see
-- provider reliability over time instead of only "it worked" / "it didn't".

alter table item_scans
  add column provider_used text,
  add column latency_ms integer,
  add column fallback_reason text;
