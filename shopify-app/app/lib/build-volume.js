/**
 * Botzen — one active build envelope for each printing technology.
 * Dimensions are in millimetres. A value of null means not configured.
 * Not a multi-printer-profile system.
 */
export const BUILD_VOLUME_TYPES = Object.freeze(["FDM", "SLA"]);
export const BUILD_VOLUME_AXES = Object.freeze(["x", "y", "z"]);
const KEY_PREFIX = "build_volume";

export function settingKey(technology, axis) {
  if (!BUILD_VOLUME_TYPES.includes(technology) || !BUILD_VOLUME_AXES.includes(axis)) {
    throw new Error("Unknown build-volume setting");
  }
  return `${KEY_PREFIX}_${technology.toLowerCase()}_${axis}_mm`;
}

export function settingKeys() {
  return BUILD_VOLUME_TYPES.flatMap((technology) =>
    BUILD_VOLUME_AXES.map((axis) => settingKey(technology, axis))
  );
}

export function emptyBuildVolumes() {
  return {
    FDM: { x: null, y: null, z: null },
    SLA: { x: null, y: null, z: null },
  };
}

function parsePositiveNumber(value) {
  if (value === "" || value === null || value === undefined) return null;
  const num = typeof value === "number" ? value : Number(String(value).trim());
  return Number.isFinite(num) && num > 0 && num <= 10000 ? num : null;
}

/** Preserve nulls for unset dimensions; ignore invalid database records. */
export function parseBuildVolumeRows(rows = []) {
  const out = emptyBuildVolumes();
  for (const record of rows) {
    for (const technology of BUILD_VOLUME_TYPES) {
      for (const axis of BUILD_VOLUME_AXES) {
        if (record.key === settingKey(technology, axis)) {
          out[technology][axis] = parsePositiveNumber(record.value);
        }
      }
    }
  }
  return out;
}

/** Returns normalized numbers or throws user-friendly validation errors. */
export function validateBuildVolumeInput(technology, dimensions) {
  if (!BUILD_VOLUME_TYPES.includes(technology)) {
    throw new Error("Select FDM or SLA");
  }
  if (!dimensions || typeof dimensions !== "object" || Array.isArray(dimensions)) {
    throw new Error("Enter X, Y and Z dimensions");
  }
  const normalized = {};
  for (const axis of BUILD_VOLUME_AXES) {
    const raw = dimensions[axis];
    if (raw === "" || raw === null || raw === undefined) {
      throw new Error(`Enter a ${axis.toUpperCase()} dimension in millimetres`);
    }
    const number = Number(raw);
    if (!Number.isFinite(number) || number <= 0 || number > 10000) {
      throw new Error(`${axis.toUpperCase()} must be between 0 and 10,000 mm`);
    }
    normalized[axis] = number;
  }
  return normalized;
}

/**
 * Compare an already-measured model's axis-aligned bounding-box dimensions.
 * No unit conversion and no automatic rotation are performed here.
 * Returns null if the printer envelope isn't fully configured.
 */
export function checkModelFitsBuildVolume(modelDimensionsMm, buildVolumeMm) {
  if (!modelDimensionsMm || !buildVolumeMm) return null;
  const envelope = BUILD_VOLUME_AXES.map((axis) => parsePositiveNumber(buildVolumeMm[axis]));
  if (envelope.some((value) => value === null)) return null;
  const model = BUILD_VOLUME_AXES.map((axis) => parsePositiveNumber(modelDimensionsMm[axis]));
  if (model.some((value) => value === null)) {
    throw new Error("Model dimensions must be positive numbers in millimetres");
  }
  const oversizedAxes = BUILD_VOLUME_AXES.filter((axis, index) => model[index] > envelope[index]);
  return { fits: oversizedAxes.length === 0, oversizedAxes };
}
