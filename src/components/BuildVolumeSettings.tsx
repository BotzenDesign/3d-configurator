import {useEffect,useState} from "react";
import {supabase} from "@/integrations/supabase/client";
import {BUILD_VOLUME_KEYS,DEFAULT_BUILD_VOLUMES,volumesFromSettings,type PrintTechnology,type BuildVolumes} from "@/lib/buildVolume";
const types:PrintTechnology[]=["FDM","SLA"];
const axes=["x","y","z"] as const;
const titles={x:"Width (X)",y:"Depth (Y)",z:"Height (Z)"};
export default function BuildVolumeSettings(){
  const [values,setValues]=useState<Record<PrintTechnology,Record<string,string>>>(()=>({
    FDM:Object.fromEntries(axes.map(a=>[a,String(DEFAULT_BUILD_VOLUMES.FDM[a])])),
    SLA:Object.fromEntries(axes.map(a=>[a,String(DEFAULT_BUILD_VOLUMES.SLA[a])])),
  }));
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState<PrintTechnology|null>(null);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  useEffect(()=>{let active=true;supabase.from("app_settings").select("key,value").like("key","build_volume_%")
    .then(({data,error})=>{
      if(!active)return;
      if(error) setError("Unable to load saved printer volumes: "+error.message);
      else if(data){const v=volumesFromSettings(data);setValues({FDM:Object.fromEntries(axes.map(a=>[a,String(v.FDM[a])])),SLA:Object.fromEntries(axes.map(a=>[a,String(v.SLA[a])]))});}
      setLoading(false);
    });return()=>{active=false}},[]);
  async function save(t:PrintTechnology){
    setError("");setMessage("");
    const dims=axes.map(a=>Number(values[t][a]));
    if(axes.some((a,i)=>values[t][a].trim()==="" || !Number.isFinite(dims[i])||dims[i]<=0||dims[i]>10000)){setError("Enter a positive X, Y and Z dimension up to 10,000 mm.");return;}
    setSaving(t);
    const rows=axes.map((a,i)=>({key:BUILD_VOLUME_KEYS[t][a],value:dims[i],description:`${t} active printer ${titles[a]} in mm`}));
    const {error}=await supabase.from("app_settings").upsert(rows,{onConflict:"key"});
    if(error) setError(`Failed to save ${t}: ${error.message}`);else setMessage(`${t} build volume saved. Reload the configurator to see the new volume.`);
    setSaving(null);
  }
  return <section className="bg-card rounded-xl shadow-sm border border-border p-6 mb-6">
    <h2 className="text-lg font-semibold">Printer Build Volume</h2>
    <p className="text-sm text-muted-foreground mt-1 mb-4">Set the maximum X, Y and Z dimensions (mm) of the currently used printer. One active build volume per printing type.</p>
    {error && <p role="alert" className="text-sm text-red-600 mb-2">{error}</p>}
    {message && <p role="status" className="text-sm text-green-700 mb-2">{message}</p>}
    {types.map(t=><div className="border-t border-border py-4" key={t}>
      <h3 className="text-sm font-semibold mb-3">{t} Build Volume</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {axes.map(a=><label key={a} className="text-xs font-medium">{titles[a]} (mm)<input className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" type="number" min="0.001" max="10000" step="any" value={values[t][a]} disabled={loading||!!saving} onChange={e=>setValues(old=>({...old,[t]:{...old[t],[a]:e.target.value}}))}/></label>)}
      </div>
      <button type="button" className="mt-3 rounded-md bg-primary text-primary-foreground px-4 py-2 text-sm disabled:opacity-50" disabled={loading||!!saving} onClick={()=>save(t)}>{saving===t?"Saving...":`Save ${t} Build Volume`}</button>
    </div>)}
  </section>;
}
