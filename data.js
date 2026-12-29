/* APX Parts: product data. This is the only file you edit to add or change parts.
   There is no limit on the number of rows. Loaded before app.js.

   FIELDS
   id        Required, unique, used in product.html?id=   e.g. "p01". Never a part number.
   name      Required. { ar: "...", en: "..." }
   category  One of: "engine", "cooling", "fuel", "belts", "suspension", "brakes", "body"
   fits      Models the part fits, only where you know it. One entry per model:
             { brand: "range-rover" | "land-rover" | "jaguar", en: "...", ar: "..." }
             Spell each model the same way every time, or the model filter lists it twice.
   years     null, or [from, to] such as [2022, 2024]. Leave null if not known.
   note      { ar: "", en: "" } short detail such as the engine. Empty if unknown.
   images    Required. Real photos of this part, first one is the main photo.
             File names are case-sensitive on GitHub Pages.
   parts     Part numbers, used for search only and never shown on the site.
   featured  true = may appear on the homepage (the first six are shown).
   example   Only on the sample row below. Rows with example: true are hidden.
*/
window.APX_PRODUCTS = [

  {
    id: "p01",
    name: { ar: "رادياتير", en: "Radiator" },
    category: "cooling",
    fits: [
      { brand: "range-rover", en: "Range Rover L405", ar: "رينج روفر L405" },
      { brand: "range-rover", en: "Range Rover Sport L494", ar: "رينج روفر سبورت L494" },
      { brand: "land-rover", en: "Discovery 5", ar: "ديسكفري 5" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img/p01-1.jpg"],
    ph: ["c71bc8f5807626f3"],
    featured: true
  },
  {
    id: "p02",
    name: { ar: "طلمبة وقود", en: "Fuel Pump" },
    category: "fuel",
    fits: [
      { brand: "range-rover", en: "Range Rover Evoque", ar: "رينج روفر إيفوك" }
    ],
    years: null,
    note: { ar: "ديزل 2.2", en: "Diesel 2.2" },
    images: ["img-placeholder.svg"],
    ph: ["46212dfc89b476a4"],
    featured: true
  },
  {
    id: "p03",
    name: { ar: "مشد سير", en: "Belt Tensioner" },
    category: "engine",
    fits: [
      { brand: "range-rover", en: "Range Rover Evoque", ar: "رينج روفر إيفوك" },
      { brand: "land-rover", en: "Discovery Sport", ar: "ديسكفري سبورت" },
      { brand: "land-rover", en: "Freelander 2", ar: "فريلاندر 2" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["02a23d57e0bbf185"],
    featured: true
  },
  {
    id: "p04",
    name: { ar: "بالون هواء خلفي يمين", en: "Rear Right Air Spring" },
    category: "suspension",
    fits: [
      { brand: "range-rover", en: "Range Rover Sport L494", ar: "رينج روفر سبورت L494" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img/p04-1.jpg", "img/p04-2.jpg"],
    ph: ["54fe944be2574889"],
    featured: true
  },
  {
    id: "p05",
    name: { ar: "كالون باب أمامي يمين", en: "Front Right Door Latch" },
    category: "body",
    fits: [
      { brand: "range-rover", en: "Range Rover L405", ar: "رينج روفر L405" },
      { brand: "range-rover", en: "Range Rover Sport L494", ar: "رينج روفر سبورت L494" },
      { brand: "jaguar", en: "Jaguar XJ", ar: "جاكوار XJ" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["a909defc09bdac9c"],
    featured: true
  },
  {
    id: "p06",
    name: { ar: "طلمبة وقود ضغط عالي", en: "High Pressure Fuel Pump" },
    category: "fuel",
    fits: [
      { brand: "land-rover", en: "Discovery 4", ar: "ديسكفري 4" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img/p06-1.jpg","img/p06-2.jpg","img/p06-3.jpg"],
    ph: ["d7105747027d34e9"],
    featured: true
  },
  {
    id: "p07",
    name: { ar: "مساعد أمامي يسار", en: "Front Left Shock Absorber" },
    category: "suspension",
    fits: [
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img/p07-1.jpg", "img/p07-2.jpg"],
    ph: ["d331bbf52cf60fdb"],
    featured: false
  },
  {
    id: "p08",
    name: { ar: "كرسي موتور يمين", en: "Right Engine Mount" },
    category: "engine",
    fits: [
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["db6c6d5f22b8e241"],
    featured: false
  },
  {
    id: "p09",
    name: { ar: "ثرموستات بالهوزنج", en: "Thermostat Assembly" },
    category: "cooling",
    fits: [
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" },
      { brand: "range-rover", en: "Range Rover Sport L494", ar: "رينج روفر سبورت L494" },
      { brand: "land-rover", en: "Defender", ar: "ديفندر" }
    ],
    years: null,
    note: { ar: "بنزين 3.0", en: "Petrol 3.0" },
    images: ["img/p09-1.jpg", "img/p09-2.jpg", "img/p09-3.jpg"],
    ph: ["c1b4d6db6b2e9645"],
    featured: false
  },
  {
    id: "p10",
    name: { ar: "طلمبة مياه", en: "Water Pump" },
    category: "cooling",
    fits: [
      { brand: "land-rover", en: "Defender", ar: "ديفندر" },
      { brand: "land-rover", en: "Discovery 5", ar: "ديسكفري 5" },
      { brand: "land-rover", en: "Discovery Sport", ar: "ديسكفري سبورت" },
      { brand: "range-rover", en: "Range Rover Sport", ar: "رينج روفر سبورت" },
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" },
      { brand: "jaguar", en: "Jaguar F-Pace", ar: "جاكوار F-Pace" },
      { brand: "jaguar", en: "Jaguar XE", ar: "جاكوار XE" },
      { brand: "jaguar", en: "Jaguar XF", ar: "جاكوار XF" }
    ],
    years: null,
    note: { ar: "بنزين 2.0 إنجينيوم", en: "Petrol 2.0 Ingenium" },
    images: ["img-placeholder.svg"],
    ph: ["116ea2beb539f756"],
    featured: false
  },
  {
    id: "p11",
    name: { ar: "طلمبة مياه", en: "Water Pump" },
    category: "cooling",
    fits: [
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" },
      { brand: "jaguar", en: "Jaguar F-Pace", ar: "جاكوار F-Pace" },
      { brand: "jaguar", en: "Jaguar XE", ar: "جاكوار XE" },
      { brand: "jaguar", en: "Jaguar XF", ar: "جاكوار XF" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["7dbdf2fda2085ddf"],
    featured: false
  },
  {
    id: "p12",
    name: { ar: "كرسي موتور", en: "Engine Mount" },
    category: "engine",
    fits: [
      { brand: "jaguar", en: "Jaguar XF", ar: "جاكوار XF" },
      { brand: "jaguar", en: "Jaguar XJ", ar: "جاكوار XJ" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img/p12-1.jpg","img/p12-2.jpg","img/p12-3.jpg"],
    ph: ["e4f46f6fcafd5071"],
    featured: false
  },
  {
    id: "p13",
    name: { ar: "موتور فرامل اليد الكهربائي", en: "Parking Brake Actuator" },
    category: "brakes",
    fits: [
      { brand: "range-rover", en: "Range Rover L405", ar: "رينج روفر L405" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["7b8d2231b455d6e7"],
    featured: false
  },
  {
    id: "p14",
    name: { ar: "جوان مانيفولد السحب", en: "Intake Manifold Gasket" },
    category: "engine",
    fits: [
      { brand: "land-rover", en: "Discovery 4", ar: "ديسكفري 4" },
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" }
    ],
    years: null,
    note: { ar: "3.0 V6", en: "3.0 V6" },
    images: ["img-placeholder.svg"],
    ph: ["080fd48fa2e13fe1"],
    featured: false
  },
  {
    id: "p15",
    name: { ar: "طلمبة وقود بالعوامة", en: "Fuel Pump Module" },
    category: "fuel",
    fits: [
      { brand: "range-rover", en: "Range Rover Sport", ar: "رينج روفر سبورت" },
      { brand: "land-rover", en: "Discovery 4", ar: "ديسكفري 4" }
    ],
    years: null,
    note: { ar: "ديزل", en: "Diesel" },
    images: ["img-placeholder.svg"],
    ph: ["22209a3cd96e6b7c"],
    featured: false
  },
  {
    id: "p16",
    name: { ar: "كالون الشنطة الخلفية", en: "Tailgate Latch" },
    category: "body",
    fits: [
      { brand: "range-rover", en: "Range Rover Sport L320", ar: "رينج روفر سبورت L320" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["b6fab7ff295a3ed5"],
    featured: false
  },
  {
    id: "p17",
    name: { ar: "طلمبة وقود", en: "Fuel Pump" },
    category: "fuel",
    fits: [
      { brand: "range-rover", en: "Range Rover Evoque", ar: "رينج روفر إيفوك" }
    ],
    years: null,
    note: { ar: "بنزين 2.0", en: "Petrol 2.0" },
    images: ["img/p17-1.jpg","img/p17-2.jpg","img/p17-3.jpg","img/p17-4.jpg"],
    ph: ["39cd5be1bccd6f27"],
    featured: false
  },
  {
    id: "p18",
    name: { ar: "مشد سير", en: "Belt Tensioner" },
    category: "engine",
    fits: [
      { brand: "range-rover", en: "Range Rover L405", ar: "رينج روفر L405" },
      { brand: "range-rover", en: "Range Rover Sport L494", ar: "رينج روفر سبورت L494" },
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" },
      { brand: "land-rover", en: "Defender", ar: "ديفندر" },
      { brand: "land-rover", en: "Discovery 4", ar: "ديسكفري 4" },
      { brand: "land-rover", en: "Discovery 5", ar: "ديسكفري 5" },
      { brand: "jaguar", en: "Jaguar XE", ar: "جاكوار XE" },
      { brand: "jaguar", en: "Jaguar XF", ar: "جاكوار XF" },
      { brand: "jaguar", en: "Jaguar XJ", ar: "جاكوار XJ" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img/p18-1.jpg","img/p18-2.jpg"],
    ph: ["424e39e76e33a819"],
    featured: false
  },
  {
    id: "p19",
    name: { ar: "كالون باب أمامي", en: "Front Door Latch" },
    category: "body",
    fits: [
      { brand: "range-rover", en: "Range Rover Sport L494", ar: "رينج روفر سبورت L494" },
      { brand: "land-rover", en: "Discovery Sport", ar: "ديسكفري سبورت" },
      { brand: "jaguar", en: "Jaguar XE", ar: "جاكوار XE" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["ad09e5480536e238"],
    featured: false
  },
  {
    id: "p20",
    name: { ar: "كالون باب أمامي", en: "Front Door Latch" },
    category: "body",
    fits: [
      { brand: "range-rover", en: "Range Rover L405", ar: "رينج روفر L405" },
      { brand: "range-rover", en: "Range Rover Sport L494", ar: "رينج روفر سبورت L494" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["3204a679c309c4cf"],
    featured: false
  },
  {
    id: "p21",
    name: { ar: "مشد سير", en: "Belt Tensioner" },
    category: "engine",
    fits: [
      { brand: "land-rover", en: "Discovery 4", ar: "ديسكفري 4" },
      { brand: "land-rover", en: "Discovery 5", ar: "ديسكفري 5" },
      { brand: "range-rover", en: "Range Rover Sport", ar: "رينج روفر سبورت" }
    ],
    years: null,
    note: { ar: "ديزل 3.0 V6", en: "Diesel 3.0 V6" },
    images: ["img-placeholder.svg"],
    ph: ["a0d4620913d265f3"],
    featured: false
  },
  {
    id: "p22",
    name: { ar: "كرسي مساعد خلفي علوي", en: "Rear Upper Shock Mount" },
    category: "suspension",
    fits: [
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["4436eb0668dc02ba"],
    featured: false
  },
  {
    id: "p23",
    name: { ar: "كرسي مساعد خلفي علوي يمين", en: "Rear Right Upper Shock Mount" },
    category: "suspension",
    fits: [
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" },
      { brand: "jaguar", en: "Jaguar F-Pace", ar: "جاكوار F-Pace" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["4536ec99e2f0384f"],
    featured: false
  },
  {
    id: "p24",
    name: { ar: "طلمبة وقود بالعوامة", en: "Fuel Pump and Sender" },
    category: "fuel",
    fits: [
      { brand: "range-rover", en: "Range Rover L405", ar: "رينج روفر L405" },
      { brand: "range-rover", en: "Range Rover Sport L494", ar: "رينج روفر سبورت L494" }
    ],
    years: null,
    note: { ar: "بنزين 3.0 و 5.0", en: "Petrol 3.0 and 5.0" },
    images: ["img-placeholder.svg"],
    ph: ["219464b6a4063ec6"],
    featured: false
  },
  {
    id: "p25",
    name: { ar: "موتور فرامل اليد الكهربائي", en: "Parking Brake Actuator" },
    category: "brakes",
    fits: [
      { brand: "range-rover", en: "Range Rover L405", ar: "رينج روفر L405" },
      { brand: "range-rover", en: "Range Rover Sport", ar: "رينج روفر سبورت" },
      { brand: "land-rover", en: "Discovery 5", ar: "ديسكفري 5" },
      { brand: "land-rover", en: "Defender", ar: "ديفندر" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["b042543022c0b7e8"],
    featured: false
  },
  {
    id: "p26",
    name: { ar: "جوان راس يمين", en: "Right Cylinder Head Gasket" },
    category: "engine",
    fits: [
      { brand: "land-rover", en: "Discovery 4", ar: "ديسكفري 4" },
      { brand: "land-rover", en: "Discovery 5", ar: "ديسكفري 5" },
      { brand: "range-rover", en: "Range Rover Sport", ar: "رينج روفر سبورت" },
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" },
      { brand: "jaguar", en: "Jaguar F-Pace", ar: "جاكوار F-Pace" },
      { brand: "jaguar", en: "Jaguar XE", ar: "جاكوار XE" },
      { brand: "jaguar", en: "Jaguar XF", ar: "جاكوار XF" },
      { brand: "jaguar", en: "Jaguar XJ", ar: "جاكوار XJ" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["ef44604a49edeed6"],
    featured: false
  },
  {
    id: "p27",
    name: { ar: "طقم بخاخ بنزين", en: "Fuel Injection Kit" },
    category: "fuel",
    fits: [
      { brand: "range-rover", en: "Range Rover Evoque", ar: "رينج روفر إيفوك" },
      { brand: "land-rover", en: "Discovery Sport", ar: "ديسكفري سبورت" },
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" }
    ],
    years: null,
    note: { ar: "2.0 إنجينيوم", en: "2.0 Ingenium" },
    images: ["img-placeholder.svg"],
    ph: ["4b5d1f87adaa3a11"],
    featured: false
  },
  {
    id: "p28",
    name: { ar: "مساعد خلفي", en: "Rear Shock Absorber" },
    category: "suspension",
    fits: [
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["d743b5365822d12e"],
    featured: false
  },
  {
    id: "p29",
    name: { ar: "جنزير تايمنج", en: "Timing Chain" },
    category: "engine",
    fits: [
      { brand: "land-rover", en: "Defender", ar: "ديفندر" },
      { brand: "land-rover", en: "Discovery 5", ar: "ديسكفري 5" },
      { brand: "range-rover", en: "Range Rover Sport", ar: "رينج روفر سبورت" },
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" }
    ],
    years: null,
    note: { ar: "بنزين 3.0", en: "Petrol 3.0" },
    images: ["img-placeholder.svg"],
    ph: ["ebeacf5030eb9b14"],
    featured: false
  },
  {
    id: "p30",
    name: { ar: "دليل جنزير التايمنج", en: "Timing Chain Guide" },
    category: "engine",
    fits: [
      { brand: "land-rover", en: "Defender", ar: "ديفندر" },
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" }
    ],
    years: null,
    note: { ar: "3.0", en: "3.0" },
    images: ["img-placeholder.svg"],
    ph: ["19642e0a8a54ff32"],
    featured: false
  },
  {
    id: "p31",
    name: { ar: "دليل جنزير التايمنج", en: "Timing Chain Guide" },
    category: "engine",
    fits: [
      { brand: "land-rover", en: "Defender", ar: "ديفندر" },
      { brand: "range-rover", en: "Range Rover Velar", ar: "رينج روفر فيلار" },
      { brand: "range-rover", en: "Range Rover Sport", ar: "رينج روفر سبورت" }
    ],
    years: null,
    note: { ar: "3.0", en: "3.0" },
    images: ["img-placeholder.svg"],
    ph: ["17642ae47e7d6a5c"],
    featured: false
  },
  {
    id: "p32",
    name: { ar: "طلمبة مياه", en: "Water Pump" },
    category: "cooling",
    fits: [
      { brand: "range-rover", en: "Range Rover Evoque", ar: "رينج روفر إيفوك" },
      { brand: "land-rover", en: "Discovery Sport", ar: "ديسكفري سبورت" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["759130e1b8cffd4f"],
    featured: false
  },
  {
    id: "p33",
    name: { ar: "وصلة ميزان", en: "Stabilizer Link" },
    category: "suspension",
    fits: [
      { brand: "range-rover", en: "Range Rover Sport 2022-2024", ar: "رينج روفر سبورت 2022-2024" }
    ],
    years: null,
    note: { ar: "", en: "" },
    images: ["img-placeholder.svg"],
    ph: ["cbfc056baed3c6bd"],
    featured: false
  }

];
