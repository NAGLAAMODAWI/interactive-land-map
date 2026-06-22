
const supbaseUrl = "https://ntemuldvycqyjketsnve.supabase.co";

const supbaseKey = "sb_publishable_Oe9SSe1kpEDutwxEFdal5g_QNSEiQMJ";

const supabase = window.supabase.createClient(
  supbaseUrl,
  supbaseKey
);
//console.log("Supabase client initialized:", supabase);

const channel = supabase
  .channel('lands-changes')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'landData'
    },
    (payload) => {

      const updatedLand = payload.new;
      updateHotspotStatus(updatedLand);

    }
  )
  .subscribe();
// انتظر تحميل blazeIT
const waitForBlazeIT = setInterval(async () => {
  if (window.blazeIT && typeof window.blazeIT.getAllHotspots === "function") {
    clearInterval(waitForBlazeIT);

    const allhotspots = window.blazeIT.getAllHotspots();
  // جلب بيانات الأراضي من Supabase
    const { data: lands, error } = await supabase
  .from("landData")
  .select("*");
//   console.log("LANDS:", lands);
// console.log("ERROR:", error);

if (error) {
  console.error(error);
  return;
}

        allhotspots.forEach(hotspot => {

          const hotspotData = hotspot.get("data");
          const rawLabel = hotspotData.label;

          // تجاهل أي شيء ليس رقم
          if (!rawLabel || isNaN(rawLabel.split("_")[0])) return;

          const label = rawLabel;
          const landId = parseInt(label.split("_")[0]);

          const land = lands.find(l => l.id === landId);
          if (!land) return;


// ===== AVAILABLE =====
if (land.status === "available") {
  if (!label.includes("_sold")) {
    hotspot.set("enabled", true);
  } else {
    hotspot.set("enabled", false);
  }
}

if (land.status === "sold") {
  if (label.includes("_sold")) {
    hotspot.set("enabled", true);
  } else {
    hotspot.set("enabled", false);
  }
}


//console.log("clicked", label);
        });
     

  }
}, 1000);


    /*Dynamic Container Loading content*/
window.showLandDetails = async function(unitId) {

  try {

    //console.log("Loading unit:", unitId);

    // جلب ملف JSON
/*************************** */
    const { data: unit, error } = await supabase
  .from("landData")
  .select("*")
  .eq("id", parseInt(unitId))
  .single();

if (error) {
  console.error(error);
  return;
}


/*************************** */

    // حفظ البيانات

    window.selectedUnit = unit;

    localStorage.setItem(
      "selectedUnit",
      JSON.stringify(unit)
    );

    // مكونات Vista

    const unitnum  = window.blazeIT.getComponentByName("unitNumber");

    const landSpace = window.blazeIT.getComponentByName("landSpace");

    const landprice = window.blazeIT.getComponentByName("landPrice");

    const landlength = window.blazeIT.getComponentByName("landLength");

    const landdirections = window.blazeIT.getComponentByName("landDirections");
      
    // تعبئة البيانات

   if (unitnum)
  unitnum.set("text", `${unit.land_NO ?? "--"} رقم الأرض`);

if (landSpace)
  landSpace.set("text", `${unit.land_Space ?? "--"} m²`);

if (landprice)
  landprice.set("text", `${unit.land_Price ?? "--"} SAR`);

if (landlength)
  landlength.set("text", `${unit.land_Lenght ?? "--"}`);

if (landdirections)
  landdirections.set("text", `${unit.land_Directions ?? "--"}`);


  }

  catch (error) {
  console.error("ERROR:", error);

  }

};


function updateHotspotStatus(land) {

  const allhotspots =
    window.blazeIT.getAllHotspots();

  allhotspots.forEach(hotspot => {

    const hotspotData =
      hotspot.get("data");

    const rawLabel =
      hotspotData.label;

    if (!rawLabel) return;

    const hotspotId =
      parseInt(rawLabel.split("_")[0]);

    if (hotspotId !== land.id) return;

    const label = rawLabel;

    // AVAILABLE
    if (land.status === "available") {

      if (!label.includes("_sold")) {

        hotspot.set("enabled", true);

      } else {

        hotspot.set("enabled", false);

      }
    }

    // SOLD
    if (land.status === "sold") {

      if (label.includes("_sold")) {

        hotspot.set("enabled", true);

      } else {

        hotspot.set("enabled", false);

      }
    }

    //console.log( `Updated hotspot ${land.id} -> ${land.status}`);

  });

}
// import { client } from "client.js";
// console.log("Supabase client initialized:");