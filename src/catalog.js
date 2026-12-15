// Starter catalogue (inserted into an empty products table) and default settings.
const SEED_PRODUCTS=[
{id:1,n:'Wild Salmon & Sweet Potato Dog Food',cat:'food',pet:'dog',art:'bag',c:['#0e4f54','#ffc845'],sz:[['5 kg',44.99],['10 kg',74.99],['15 kg',99.99]],stock:42,tag:'Best seller',d:'A grain-free recipe with salmon as the first ingredient, sweet potato for steady energy, and omega-3 and 6 fatty acids for a healthy skin and coat.',f:['Salmon is the first ingredient','No corn, wheat or soy','Omega-3 and 6 for skin and coat','For adult dogs of all sizes']},
{id:2,n:'Prairie Chicken Puppy Formula',cat:'food',pet:'dog',art:'bag',c:['#ef4b3f','#ffc845'],sz:[['2 kg',24.99],['5 kg',42.99]],stock:30,tag:'New',d:'Small, easy-to-chew kibble for growing puppies, made with chicken, oats and DHA.',f:['DHA for brain and eye development','Small kibble for small mouths','Balanced calcium for growing bones']},
{id:3,n:'Indoor Cat Turkey & Rice Recipe',cat:'food',pet:'cat',art:'bag',c:['#2f6f9f','#ffc845'],sz:[['1.8 kg',22.99],['4 kg',39.99]],stock:25,tag:'Best seller',d:'Made for indoor cats, with real turkey, fibre for hairball control and a lower calorie count for a healthy weight.',f:['Real turkey first','Fibre blend for hairball control','Supports a healthy weight']},
{id:4,n:'Pâté Variety Pack, 12 × 85 g',cat:'food',pet:'cat',art:'can',c:['#ef4b3f','#ffd27a'],p:24.99,was:29.99,stock:60,tag:'Deal',d:'Twelve smooth pâtés in chicken, salmon and turkey for a rotation your cat won’t get bored of.',f:['Three flavours, four cans each','Added moisture for hydration','Easy-open lids']},
{id:5,n:'Freeze-Dried Beef Liver Treats',cat:'treats',pet:'both',art:'treats',c:['#8a3b2f','#ffc845'],p:15.99,stock:80,tag:'Best seller',d:'Single-ingredient beef liver, freeze-dried to keep the flavour in. Easy to break into small training rewards.',f:['One ingredient: beef liver','Breaks into small pieces','Resealable pouch']},
{id:6,n:'Salmon Crunch Cat Treats',cat:'treats',pet:'cat',art:'treats',c:['#2f6f9f','#ffc845'],p:7.99,stock:120,tag:'New',d:'Crunchy outside, soft inside, with real salmon. A bite-sized reward for cats.',f:['Real salmon','Under 2 calories per treat','Resealable pouch']},
{id:7,n:'Trail Tough Rope Ball',cat:'toys',pet:'dog',art:'ball',c:['#ffc845','#ef4b3f'],p:14.99,stock:55,d:'A bouncy rubber ball with a rope tail for throwing further and playing tug.',f:['Rope tail for easy throws','Floats in water','Durable natural rubber']},
{id:8,n:'Long-Lasting Nylon Chew Bone',cat:'toys',pet:'dog',art:'bone',c:['#63c7bc','#0e4f54'],sz:[['Medium',12.99],['Large',16.99]],stock:40,d:'A tough nylon chew for dogs that love to gnaw, textured to help clean teeth.',f:['For strong chewers','Textured surface','Choose the size larger than your dog’s mouth']},
{id:9,n:'Feather Wand & Mouse Set',cat:'toys',pet:'cat',art:'mouse',c:['#ef4b3f','#ffc845'],p:11.99,stock:70,tag:'Best seller',d:'A feather wand for interactive play plus a soft mouse with a catnip pocket.',f:['Wand with replaceable feathers','Plush mouse with catnip pocket','Great for indoor exercise']},
{id:10,n:'Catnip Fish Kicker',cat:'toys',pet:'cat',art:'fish',c:['#ff8a3d','#ffe0b0'],p:9.99,was:12.99,stock:90,tag:'Deal',d:'A long, soft fish filled with catnip for hugging, kicking and pouncing.',f:['Filled with dried catnip','30 cm long for bunny kicks','Soft, durable fabric']},
{id:11,n:'Orthopedic Memory Foam Dog Bed',cat:'beds',pet:'dog',art:'bed',c:['#0e4f54','#d9e7e5'],sz:[['Medium',119.99],['Large',149.99],['X-Large',179.99]],stock:12,tag:'Best seller',d:'Thick memory foam with raised bolsters to support joints. The cover zips off for washing.',f:['10 cm memory foam base','Removable, machine-washable cover','Non-slip bottom']},
{id:12,n:'Cozy Donut Calming Bed',cat:'beds',pet:'both',art:'bed',c:['#c9a27e','#f3e3d0'],p:54.99,was:64.99,stock:18,tag:'Deal',d:'A round, deep-pile bed with a raised rim that pets love to curl up and rest their head on.',f:['Plush faux-fur top','Raised rim for head support','Machine washable']},
{id:13,n:'Five-Level Cat Tree with Condo',cat:'beds',pet:'cat',art:'tree',c:['#6b7b80','#ef4b3f'],p:149.99,stock:8,tag:'New',d:'Five levels to climb, a hideaway condo, sisal posts to scratch and a dangling pom to bat at.',f:['Natural sisal scratching posts','Enclosed condo for naps','Weighted base for stability']},
{id:14,n:'Sisal Scratching Post, 80 cm',cat:'beds',pet:'cat',art:'scratch',c:['#0e4f54','#ffc845'],p:39.99,stock:22,d:'Tall enough for a full stretch, wrapped in natural sisal that keeps claws away from your furniture.',f:['80 cm tall','Natural sisal rope','Heavy base']},
{id:15,n:'Reflective Rope Leash, 1.8 m',cat:'walk',pet:'dog',art:'leash',c:['#ef4b3f','#ffffff'],p:24.99,stock:35,tag:'Best seller',d:'A strong climbing-rope leash with reflective thread for early mornings and winter evenings.',f:['1.8 m length','Reflective thread','Padded handle']},
{id:16,n:'Padded Adjustable Collar',cat:'walk',pet:'dog',art:'collar',c:['#0e4f54','#ffc845'],sz:[['S',15.99],['M',17.99],['L',19.99]],stock:48,d:'A soft padded collar with a metal buckle and a ring for ID tags.',f:['Neoprene padding','Metal buckle','S 25–35 cm, M 33–45 cm, L 42–55 cm']},
{id:17,n:'Clumping Unscented Cat Litter, 12 kg',cat:'litter',pet:'cat',art:'litter',c:['#2f6f9f','#ffc845'],p:29.99,stock:6,d:'Clay litter that forms tight clumps for easy scooping, with low dust and no added fragrance.',f:['Tight clumps','Low dust','No added fragrance']},
{id:18,n:'Oatmeal Sensitive-Skin Shampoo',cat:'groom',pet:'both',art:'bottle',c:['#63c7bc','#ffc845'],p:16.99,stock:40,d:'A gentle oatmeal shampoo for dogs and cats with sensitive or itchy skin.',f:['500 ml pump bottle','Soap-free formula','Light, fresh scent']},
{id:19,n:'Airline-Ready Soft Pet Carrier',cat:'travel',pet:'both',art:'carrier',c:['#13232a','#ef4b3f'],p:69.99,was:79.99,stock:14,tag:'Deal',d:'A soft-sided carrier with mesh panels for airflow and a padded shoulder strap. Check your airline’s size limits before you fly.',f:['Mesh on three sides','Removable fleece pad','Fits pets up to 8 kg']},
{id:20,n:'Stainless Slow-Feeder Bowl',cat:'bowls',pet:'both',art:'bowl',c:['#9aa5a8','#ef4b3f'],sz:[['Small',17.99],['Large',21.99]],stock:50,d:'A stainless-steel bowl with a raised centre that slows down fast eaters.',f:['Dishwasher safe','Non-slip rubber base','Slows eating']}
];

const DEFAULT_SETTINGS = {
  shipping: {
    freeCA: 79,
    freeUS: 149,
    handlingNote: 'Orders placed before 1 pm ET on business days usually ship the same day.',
    methods: [
      { id: 'cp-exp', name: 'Canada Post Expedited', country: 'CA', carrier: 'canadapost', eta: '3–6 business days', price: 9.99, free: true, on: true },
      { id: 'cp-xp', name: 'Canada Post Xpresspost', country: 'CA', carrier: 'canadapost', eta: '1–3 business days', price: 16.99, free: false, on: true },
      { id: 'puro', name: 'Purolator Express', country: 'CA', carrier: 'purolator', eta: 'Next business day, major cities', price: 24.99, free: false, on: true },
      { id: 'cp-us', name: 'Canada Post Tracked Packet USA', country: 'US', carrier: 'canadapost', eta: '6–10 business days', price: 14.99, free: true, on: true },
      { id: 'ups-us', name: 'UPS Standard to US', country: 'US', carrier: 'ups', eta: '3–6 business days', price: 26.99, free: false, on: true },
    ],
  },
  store: {
    name: 'Tail Trail',
    email: 'hello@tailtrail.co',
    phone: '',
    address: '',
    trademark: 'TMA 1,376,011',
    application: '2341271',
    registered: 'January 9, 2026',
    announcement: '',
  },
  payments: {
    card: true,
    paypal: true,
    etransfer: true,
    etransferEmail: '',
    etransferNote: 'Send an Interac e-Transfer for the order total within 48 hours, with your order number in the message. We ship once it arrives.',
  },
};

module.exports = { SEED_PRODUCTS, DEFAULT_SETTINGS };
