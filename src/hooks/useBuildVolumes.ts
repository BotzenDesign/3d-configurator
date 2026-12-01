import {useEffect,useState} from "react";
import {supabase} from "@/integrations/supabase/client";
import {DEFAULT_BUILD_VOLUMES,buildVolumeKeyList,volumesFromSettings,type BuildVolumes} from "@/lib/buildVolume";
export function useBuildVolumes(): BuildVolumes {
  const [volumes,setVolumes]=useState<BuildVolumes>(DEFAULT_BUILD_VOLUMES);
  useEffect(()=>{
    let active=true;
    supabase.from("app_settings").select("key,value").in("key",buildVolumeKeyList).then(({data,error})=>{
      if(error) console.warn("Build volume settings unavailable; using existing defaults",error.message);
      if(active && data && !error) setVolumes(volumesFromSettings(data));
    });
    return ()=>{active=false};
  },[]);
  return volumes;
}
