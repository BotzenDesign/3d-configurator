/** Botzen: one active build envelope per print technology (millimetres).
 * Defaults match historical dimensions until Supabase migration and configuration.
 * Values are shared Botzen settings, not per-merchant App Store settings. */
export type PrintTechnology = "FDM" | "SLA";
export interface BuildVolume { x: number; y: number; z: number; }
export type BuildVolumes = Record<PrintTechnology, BuildVolume>;
export const DEFAULT_BUILD_VOLUMES: BuildVolumes = {
  FDM: { x: 330, y: 240, z: 300 },
  SLA: { x: 200, y: 125, z: 210 },
};
export const BUILD_VOLUME_KEYS: Record<PrintTechnology, Record<keyof BuildVolume, string>> = {
  FDM: {x:"build_volume_fdm_x_mm",y:"build_volume_fdm_y_mm",z:"build_volume_fdm_z_mm"},
  SLA: {x:"build_volume_sla_x_mm",y:"build_volume_sla_y_mm",z:"build_volume_sla_z_mm"},
};
export const buildVolumeKeyList = Object.values(BUILD_VOLUME_KEYS).flatMap(a=>Object.values(a));
function validMm(raw: unknown): number | null {
  if (raw === "" || raw === null || raw === undefined) return null;
  const v = Number(raw);
  return Number.isFinite(v) && v > 0 && v <= 10000 ? v : null;
}
export function volumesFromSettings(rows: {key:string;value:unknown}[]): BuildVolumes {
  const map = new Map(rows.map(({key,value})=>[key,value]));
  const output: BuildVolumes = {FDM:{...DEFAULT_BUILD_VOLUMES.FDM},SLA:{...DEFAULT_BUILD_VOLUMES.SLA}};
  for(const t of ["FDM","SLA"] as const) {
    for(const a of ["x","y","z"] as const) {
      output[t][a] = validMm(map.get(BUILD_VOLUME_KEYS[t][a])) ?? DEFAULT_BUILD_VOLUMES[t][a];
    }
  }
  return output;
}
/** Check fit in any orthogonal axis orientation, matching existing Botzen manual-review logic. */
export function modelFitsBuildVolume(dimensionsMm: number[], volume: BuildVolume): boolean {
  if(dimensionsMm.length !== 3 || !dimensionsMm.every(n=>Number.isFinite(n) && n > 0)) return true;
  const model = [...dimensionsMm].sort((a,b)=>a-b);
  const bed = [volume.x, volume.y, volume.z].sort((a,b)=>a-b);
  return model.every((v,i)=>v <= bed[i]);
}
export function parseDimensionString(input: string): number[] | null {
  const parts = input.split(/\s*[x×]\s*/i).map(s=>Number.parseFloat(s));
  return parts.length===3 && parts.every(n=>Number.isFinite(n) && n > 0) ? parts : null;
}
