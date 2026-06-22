
// =================== Supabase Initialization ===================
const supbaseUrl = "https://ntemuldvycqyjketsnve.supabase.co";

const supbaseKey = "sb_publishable_Oe9SSe1kpEDutwxEFdal5g_QNSEiQMJ";

const db = window.supabase.createClient(
  supbaseUrl,
  supbaseKey
);
//console.log("Supabase client initialized:", db);
let pendingChanges = {};



// =================== LOGIN ===================

async function login() {

  const email =
    document.getElementById("email").value.trim();

  const password =
    document.getElementById("password").value.trim();

  const msg =
    document.getElementById("loginMessage");

  msg.textContent = "";

  if (!email) {

    msg.className = "error-message";

    msg.textContent =
      "البريد الإلكتروني مطلوب";

    return;
  }

  if (!password) {

    msg.className = "error-message";

    msg.textContent =
      "كلمة المرور مطلوبة";

    return;
  }






 const { error } =
  await db.auth.signInWithPassword({
    email,
    password
  });

if (error) {

  msg.className = "error-message";

  msg.textContent =
    "البريد الإلكتروني أو كلمة المرور غير صحيحة";

  return;
}

msg.className = "success-message";

msg.textContent =
  "تم تسجيل الدخول بنجاح";
  

 setTimeout(() => {

  window.location.href =
    "admin.html";

}, 1000);
}

// =================== CHECK AUTH ===================

async function checkAuth() {

  const {
    data: { session }
  } = await db.auth.getSession();

  if (!session) {

    window.location.href = "login.html";

    return false;
  }
//console.log("SESSION FOUND");
  return true;
}
loadLands();

// =================== LOGOUT ===================

async function logout() {

  await db.auth.signOut();

  window.location.href = "login.html";
}

// =================== LOAD LANDS ===================
async function loadLands() {
  //console.log("Loading lands...");
  const { data, error } = await db
    .from("landData")
    .select("*")
    .order("id");
   // console.log("DATA:", data);
//console.log("ERROR:", error);

  if (error) {

    console.error(error);

    return;
  }

  // الإحصائيات
// console.log(
//   document.getElementById("totalCount")
// );

// console.log(
//   document.getElementById("availableCount")
// );

// console.log(
//   document.getElementById("soldCount")
// );

// console.log(
//   document.getElementById("landsGrid")
// );
  document.getElementById("totalCount").textContent =
    data.length;

  document.getElementById("availableCount").textContent =
    data.filter(
      land => land.status === "available"
    ).length;

  document.getElementById("soldCount").textContent =
    data.filter(
      land => land.status === "sold"
    ).length;

  const grid =
    document.getElementById("landsGrid");

  grid.innerHTML = "";

  data.forEach(land => {

    grid.innerHTML += `

      <div class="land-row">

        <div class="land-number">
          ${land.land_NO}
        </div>

        <div class="current-status ${land.status}">
          ${
            land.status === "available"
              ? "متاحة"
              : "مباعة"
          }
        </div>

        <div>

          <select
            class="status-select"
            onchange="trackChange(${land.id}, this.value)"
          >

            <option
              value="available"
              ${land.status === "available"
                ? "selected"
                : ""}
            >
              متاحة
            </option>

            <option
              value="sold"
              ${land.status === "sold"
                ? "selected"
                : ""}
            >
              مباعة
            </option>

          </select>

        </div>

      </div>

    `;
  });

}
// =================== TRACK CHANGE ===================

function trackChange(id, status) {

  pendingChanges[id] = status;

 // console.log( "Pending Changes:", pendingChanges);

}
// =================== UPDATE ===================
async function saveAllChanges() {

  const msg =
    document.getElementById("adminMessage");

  const entries =
    Object.entries(pendingChanges);

  if (entries.length === 0) {

    msg.className = "error-message";

    msg.textContent =
      "لا توجد تغييرات للحفظ";

    return;
  }

  for (const [id, status] of entries) {

    const { error } = await db
      .from("landData")
      .update({
        status: status
      })
      .eq("id", id);

    if (error) {

      console.error(error);

      msg.className = "error-message";

      msg.textContent =
        `فشل تحديث الأرض رقم ${id}`;

      return;
    }
  }

  msg.className = "success-message";

  msg.textContent =
    "تم حفظ التغييرات بنجاح";

  pendingChanges = {};

  //console.log("RELOADING...");

  await loadLands();
}