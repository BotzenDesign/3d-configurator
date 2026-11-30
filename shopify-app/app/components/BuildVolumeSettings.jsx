import { useEffect, useState } from "react";
import { useFetcher } from "@remix-run/react";
import { BUILD_VOLUME_TYPES, BUILD_VOLUME_AXES } from "../lib/build-volume";

const blank = () => ({ FDM: { x: "", y: "", z: "" }, SLA: { x: "", y: "", z: "" } });
const axisNames = { x: "Width (X)", y: "Depth (Y)", z: "Height (Z)" };
const inputStyle = {
  width: "100%", minWidth: 0, padding: "8px 10px", border: "1px solid #b7b7b7",
  borderRadius: 5, background: "#fff", boxSizing: "border-box", font: "inherit",
};

/** Drop-in for the existing Global Settings panel in app._index.jsx. */
export default function BuildVolumeSettings() {
  const fetcher = useFetcher();
  const [values, setValues] = useState(blank);
  const [localError, setLocalError] = useState("");
  const [saving, setSaving] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetcher.load("/api/build-volume");
    // Intentional one-time initial fetch; no background polling.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (fetcher.data?.settings) {
      const settings = fetcher.data.settings;
      setValues({
        FDM: Object.fromEntries(BUILD_VOLUME_AXES.map((axis) => [axis, settings.FDM?.[axis] ?? ""])),
        SLA: Object.fromEntries(BUILD_VOLUME_AXES.map((axis) => [axis, settings.SLA?.[axis] ?? ""])),
      });
      if (fetcher.data.saved) {
        setNotice(`${fetcher.data.saved} build volume saved`);
        setSaving("");
      }
    }
    if (fetcher.data?.error) {
      setLocalError(fetcher.data.error);
      setSaving("");
    }
  }, [fetcher.data]);

  const setField = (technology, axis, value) => {
    setLocalError("");
    setNotice("");
    setValues((old) => ({
      ...old,
      [technology]: { ...old[technology], [axis]: value },
    }));
  };

  const save = (technology) => {
    const dimensions = values[technology];
    if (BUILD_VOLUME_AXES.some((axis) => !Number.isFinite(Number(dimensions[axis])) || Number(dimensions[axis]) <= 0)) {
      setLocalError(`${technology}: Enter positive X, Y and Z dimensions (mm)`);
      return;
    }
    setSaving(technology);
    setNotice("");
    setLocalError("");
    fetcher.submit(
      { technology, dimensions },
      { method: "post", action: "/api/build-volume", encType: "application/json" }
    );
  };

  return (
    <section aria-labelledby="build-volume-heading" style={{ borderTop: "1px solid #e3e3e3", paddingTop: 18, marginTop: 22 }}>
      <h3 id="build-volume-heading" style={{ fontSize: 15, margin: "0 0 5px", fontWeight: 650 }}>Printer Build Volume</h3>
      <p style={{ fontSize: 12, color: "#616161", margin: "0 0 16px" }}>
        Enter the maximum printable X, Y and Z dimensions in millimetres for the currently used FDM and SLA printers.
        Change these values when switching printers. One active volume per technology.
      </p>
      {localError ? <p role="alert" style={{ color: "#b42318", fontSize: 12 }}>{localError}</p> : null}
      {notice ? <p role="status" style={{ color: "#067647", fontSize: 12 }}>{notice}</p> : null}
      {BUILD_VOLUME_TYPES.map((technology) => (
        <div key={technology} style={{ padding: "12px 0", borderTop: "1px solid #ededed" }}>
          <strong style={{ fontSize: 13 }}>{technology} Build Volume</strong>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: 9, marginTop: 10 }}>
            {BUILD_VOLUME_AXES.map((axis) => (
              <label key={axis} style={{ fontSize: 12, display: "grid", gap: 5 }}>
                {axisNames[axis]} (mm)
                <input
                  type="number"
                  min="0.001"
                  step="any"
                  inputMode="decimal"
                  aria-label={`${technology} ${axisNames[axis]} in millimetres`}
                  value={values[technology][axis]}
                  onChange={(event) => setField(technology, axis, event.target.value)}
                  style={inputStyle}
                />
              </label>
            ))}
          </div>
          <button
            type="button"
            disabled={fetcher.state !== "idle"}
            onClick={() => save(technology)}
            style={{ marginTop: 12, padding: "7px 14px", border: 0, borderRadius: 5, background: "#303030", color: "white", cursor: "pointer" }}
          >
            {saving === technology && fetcher.state !== "idle" ? "Saving..." : `Save ${technology}`}
          </button>
        </div>
      ))}
    </section>
  );
}
