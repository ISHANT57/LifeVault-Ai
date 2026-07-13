import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { extractWithFallback } from "@/lib/ai/orchestrator";
import { allProviders } from "@/lib/ai/providers";

const DAILY_SCAN_LIMIT = 50;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    return NextResponse.json(
      { error: "No store found for this account" },
      { status: 401 },
    );
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const { count } = await supabase
    .from("item_scans")
    .select("id", { count: "exact", head: true })
    .eq("store_id", membership.store_id)
    .gte("created_at", startOfDay.toISOString());

  if ((count ?? 0) >= DAILY_SCAN_LIMIT) {
    return NextResponse.json(
      { error: `Daily scan limit (${DAILY_SCAN_LIMIT}) reached for this store` },
      { status: 429 },
    );
  }

  const formData = await req.formData();
  const file = formData.get("image");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image provided" }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File must be an image" }, { status: 400 });
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json({ error: "Image too large (max 8MB)" }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = file.type.split("/")[1] || "jpg";
  const imagePath = `${membership.store_id}/${crypto.randomUUID()}.${extension}`;
  const vertical = (membership.stores as unknown as { vertical: string } | null)
    ?.vertical;

  // The AI extraction and the storage upload don't depend on each other —
  // running them concurrently instead of sequentially cuts wall-clock time
  // by roughly whichever one is faster.
  const [extractionResult, uploadResult] = await Promise.allSettled([
    extractWithFallback(bytes, file.type, vertical, allProviders),
    supabase.storage.from("scans").upload(imagePath, bytes, { contentType: file.type }),
  ]);

  if (extractionResult.status === "rejected") {
    console.error("AI extraction failed on every provider:", extractionResult.reason);
    return NextResponse.json(
      { error: "AI extraction failed. Try a clearer photo or enter details manually." },
      { status: 502 },
    );
  }
  if (uploadResult.status === "rejected") {
    console.error("Storage upload failed:", uploadResult.reason);
    return NextResponse.json({ error: "Failed to store image" }, { status: 500 });
  }
  if (uploadResult.value.error) {
    return NextResponse.json(
      { error: uploadResult.value.error.message },
      { status: 500 },
    );
  }

  const { output, providerUsed, latencyMs, fallbackReason, raw } = extractionResult.value;

  console.log(
    JSON.stringify({
      event: "scan_extraction",
      provider: providerUsed,
      latencyMs,
      fallbackReason,
      confidence: output.confidence,
    }),
  );

  const { data: scan, error: insertError } = await supabase
    .from("item_scans")
    .insert({
      store_id: membership.store_id,
      image_path: imagePath,
      ai_raw_response: raw,
      extracted_product_name: output.productName,
      extracted_batch_number: output.batchNumber,
      extracted_mfg_date: output.mfgDate,
      extracted_expiry_date: output.expiryDate,
      confidence: output.confidence,
      provider_used: providerUsed,
      latency_ms: latencyMs,
      fallback_reason: fallbackReason,
      created_by: user!.id,
    })
    .select("id")
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  return NextResponse.json({
    scanId: scan.id,
    productName: output.productName,
    batchNumber: output.batchNumber,
    mfgDate: output.mfgDate,
    expiryDate: output.expiryDate,
    confidence: output.confidence,
  });
}
