/* =====================================================================
   KIDO'S KITCHEN — SETTINGS
   Edit this file only. Everything marked "TO FILL IN" comes from Kido's.
   While a value is empty the site leaves it out, and shows an orange
   dashed reminder box if showReminders is true. Set showReminders to
   false once the details are in.
   ===================================================================== */
window.KIDOS_CONFIG = {
  whatsappNumber: '19052260283',          // country code + number, digits only
  phoneDisplay:   '(905) 226-0283',
  instagram:      'KIDOS.kitchen',        // handle without @
  facebookName:   "KIDO'S kitchen",
  city:           'Mississauga',
  currency:       'CAD',

  // ---- TO FILL IN ------------------------------------------------------
  traySizes:      '',   // how many people a tray feeds
  orderDeadline:  '',   // how far ahead customers must order
  firstDate:      '',   // first day she takes orders for, 'YYYY-MM-DD' (optional)
  lastDate:       '',   // last day she takes orders for, 'YYYY-MM-DD' (optional)
  // Pickup / delivery choices. Leave [] until she confirms. Example shape:
  // { id: 'pickup',   label: 'Pickup',   detail: 'where / when', needsAddress: false },
  // { id: 'delivery', label: 'Delivery', detail: 'area / fee',   needsAddress: true  },
  fulfilment: [],
  // -----------------------------------------------------------------------

  showReminders: false  // true shows orange 'to fill in' boxes where details are missing
};

/* Menu: [name, price in CAD, optional short note]. Matches the Ramadan 2027 menu. */
window.KIDOS_MENU = [
  { id:'bhariz', no:'01', title:'Bhariz', lead:'From the oven', photo:'koshari', items:[
    ['Khoshari',40],['Moussaka',40],['Moussaka & Meat',50],['Rokak & Meat',45],['Rokak & Cheese',40],
    ['Chicken Panne',45],['Escalope Panne',55],['Meatballs',50],['Rice Kofta',45],
    ["Kido's Chicken",70,'Cheese, pepper & her secret recipe'] ]},
  { id:'loves', no:'02', title:"Love's", lead:'Roasts & centrepieces', photo:'roastbeef', items:[
    ['Duck',80,'With freek'],['Turkey',150,'With rice & nuts'],['Lamb Thigh',200,'With rice & nuts'],
    ['Roast Beef',120,'With vegetables'],["Kido's Roast Beef 1",150,'Potato & a secret ingredient'],
    ["Kido's Roast Beef 2",170,'Cheese & a secret ingredient'] ]},
  { id:'mahashy', no:'03', title:'Mahashy', lead:'Stuffed by hand', photo:'grape', items:[
    ['Eggplant',40],['Zucchini',40],['Green Peppers',40],['Cabbage Rolls',40],['Grape Leaves',40],
    ['Mombar',45],['Potato & Meat',45],["Kido's Mix",45,'Eggplant, zucchini & pepper'],['Zucchini Bechamel & Meat',60] ]},
  { id:'pasta', no:'04', title:'Pasta & Kaneloni', lead:'Baked and bubbling', photo:'bechamel', items:[
    ["Kido's Kaneloni (Meat & Cheese)",50],["Kido's Kaneloni (Chicken & Cheese)",50],
    ['Lasagna',45],['Spaghetti & Meat',35],['Bechamel & Vegetables',35],['Bechamel & Meat',45],
    ['Bechamel & Chicken',45],['Potato Boreh & Meat',50] ]},
  { id:'salads', no:'05', title:'Salads & Goulash', lead:'For the side of the table', photo:'spread', groups:[
    ['Salads',[['Yogurt Salad',10],['Greek Salad',15],['Garlic Salad',10],['Fattoush Salad',15],["Kido's Salad",20,'Pasta, hot dog & secret sesame']]],
    ['Goulash',[['Beef Goulash',40],['Sujok Goulash',45],['Cheese Goulash',40],['Cheese & Basterma Goulash',45]]] ]}
];

/* The rotating table: [plate photo, dish name exactly as in the menu above, short line] */
window.KIDOS_TABLE = [
  ['koshari',   'Khoshari',        'Rice, lentils and pasta with tomato sauce and crispy onions'],
  ['grape',     'Grape Leaves',    'Rolled one by one and slow cooked'],
  ['moussaka',  'Moussaka',        'Eggplant baked in a rich tomato sauce'],
  ['bechamel',  'Bechamel & Meat', 'Pasta under a thick golden bechamel'],
  ['escalope',  'Escalope Panne',  'Crisp, golden and ready for the table'],
  ['roastbeef', 'Roast Beef',      'The centrepiece, with vegetables'],
  ['mombar',    'Mombar',          'A Ramadan favourite, stuffed and fried'],
  ['peppers',   'Green Peppers',   'Stuffed with seasoned rice and herbs']
];
