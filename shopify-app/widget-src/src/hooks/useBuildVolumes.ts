import {useEffect,useState} from "react";
import {WidgetConfig} from "../../widget-main";
import {DEFAULT_BUILD_VOLUMES,buildVolumeKeyList,volumesFromSettings,type BuildVolumes} from "@/lib/buildVolume";
export function useBuildVolumes(): BuildVolumes {
  const [volumes,setVolumes]=useState<BuildVolumes>(DEFAULT_BUILD_VOLUMES);
  useEffect(()=>{
    const {supabaseUrl,supabaseAnonKey}=WidgetConfig;
    if(!supabaseUrl||!supabaseAnonKey) return;
    const controller=new AbortController();
    const q=new URL(supabaseUrl.replace(/\/$/,"")+"/rest/v1/app_settings");
    q.searchParams.set("select","key,value");
    q.searchParams.set("key",`in.(${buildVolumeKeyList.join(",")})`);
    fetch(q.toString(),{headers:{apikey:supabaseAnonKey,Authorization:`Bearer ${supabaseAnonKey}`},signal:controller.signal})
      .then(async res=>{if(!res.ok) throw Error(`Settings HTTP ${res.status}`);return res.json()})
      .then(rows=>setVolumes(volumesFromSettings(rows)))
      .catch(err=>{if(err.name!=="AbortError") console.warn("Build volume settings unavailable; using existing defaults",err.message)});
    return ()=>controller.abort();
  },[]);
  return volumes;
}
