import { json } from "@remix-run/node";
import { authenticate } from "../shopify.server";
import { supabaseAdmin } from "../supabase.server";
import {
  parseBuildVolumeRows,
  settingKey,
  settingKeys,
  validateBuildVolumeInput,
} from "../lib/build-volume";

const KEYS = settingKeys();

async function readBuildVolumes() {
  const { data, error } = await supabaseAdmin
    .from("app_settings")
    .select("key,value")
    .in("key", KEYS);
  if (error) {
    console.error("[build-volume] Could not load settings:", error.code);
    throw new Error("Unable to load build-volume settings");
  }
  return parseBuildVolumeRows(data || []);
}

/** Only authenticated Shopify Admin users can view or change printer limits. */
export async function loader({ request }) {
  await authenticate.admin(request);
  try {
    return json({ settings: await readBuildVolumes() });
  } catch {
    return json({ error: "Unable to load build-volume settings" }, { status: 500 });
  }
}

export async function action({ request }) {
  await authenticate.admin(request);
  if (request.method.toUpperCase() !== "POST") {
    return json({ error: "Method not allowed" }, { status: 405 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request body" }, { status: 400 });
  }

  let dimensions;
  try {
    dimensions = validateBuildVolumeInput(body?.technology, body?.dimensions);
  } catch (error) {
    return json({ error: error.message }, { status: 400 });
  }

  // Existing Botzen app_settings is a *shared* table. This phase intentionally
  // implements one active FDM and SLA envelope for Botzen, NOT public multi-store
  // merchant isolation. Migrate keys to merchant-scoped storage before App Store launch.
  const records = Object.entries(dimensions).map(([axis, value]) => ({
    key: settingKey(body.technology, axis),
    value,
  }));

  const { error } = await supabaseAdmin
    .from("app_settings")
    .upsert(records, { onConflict: "key" });

  if (error) {
    console.error("[build-volume] Could not save settings:", error.code);
    return json({ error: "Unable to save settings. Check app_settings key uniqueness and server database access." }, { status: 500 });
  }

  try {
    return json({ saved: body.technology, settings: await readBuildVolumes() });
  } catch {
    return json({ saved: body.technology, warning: "Saved, but could not reload the settings" });
  }
}
