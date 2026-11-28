// data.js — the Hartley household's November 2026, held in one place.
// Every page reads from this seed (through store.js): the dashboard totals,
// the category bars, the charts and the bills list are all computed from
// these same transactions, so the figures can never disagree with each other.
//
// "Today" inside the site is Monday 23 November 2026: every transaction up to
// the 22nd has happened, the bills on the 25th, 27th and 30th are still due.

export const HOUSEHOLD = {
  name: 'The Hartley Household',
  members: 'Maya, Jon, Leo (9) and Wren (6)',
  monthLabel: 'November 2026',
  todayIso: '2026-11-23',
  daysInMonth: 30,
  dayOfMonth: 23,
  openingBalance: 2140.55, // bank balance on 31 October 2026
  savingsEarmark: 450, // planned November move into savings goals
};

// Monthly spending limits. `spent` is never stored — store.js adds it up from
// the transactions below, so editing a transaction moves the bar.
export const CATEGORIES = [
  { id: 'housing', name: 'Housing', budget: 1850, colour: '#2f5d46', note: 'Rent and insurance for Maple Court' },
  { id: 'groceries', name: 'Groceries', budget: 720, colour: '#7a9e43', note: 'Weekly shop, bakery and the farmers market' },
  { id: 'utilities', name: 'Utilities', budget: 280, colour: '#c98f2d', note: 'Power, water, gas and internet' },
  { id: 'transport', name: 'Transport', budget: 260, colour: '#4a7fa5', note: 'Fuel, bus passes and parking' },
  { id: 'eating-out', name: 'Eating out', budget: 240, colour: '#c2603e', note: 'Meals and coffee away from home' },
  { id: 'health', name: 'Health', budget: 190, colour: '#8a6bb8', note: 'Pharmacy, dentist and check-ups' },
  { id: 'kids', name: 'Kids & school', budget: 210, colour: '#d1607f', note: 'Lunches, sport and school supplies' },
  { id: 'fun', name: 'Fun & streaming', budget: 130, colour: '#3e8f86', note: 'Cinema, games and subscriptions for fun' },
];

// One row per real movement of money in November. Expenses are negative,
// income positive. id is stable so edits and deletes can find their row.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', name: 'Salary — Maya, Northgate Studio', category: 'income', amount: 3860.0 },
  { id: 't02', date: '2026-11-01', name: 'Salary — Jon, City Library', category: 'income', amount: 2480.0 },
  { id: 't03', date: '2026-11-01', name: 'Rent — Maple Court, November', category: 'housing', amount: -1695.0 },
  { id: 't04', date: '2026-11-02', name: 'Weekly shop — Harvest Market', category: 'groceries', amount: -128.44 },
  { id: 't05', date: '2026-11-03', name: 'Renters insurance — annual plan, monthly part', category: 'housing', amount: -24.0 },
  { id: 't06', date: '2026-11-03', name: 'Cinema — family matinee, four tickets', category: 'fun', amount: -38.0 },
  { id: 't07', date: '2026-11-04', name: 'Electricity — City Power', category: 'utilities', amount: -86.4 },
  { id: 't08', date: '2026-11-05', name: 'Fuel — petrol for the estate car', category: 'transport', amount: -52.3 },
  { id: 't09', date: '2026-11-06', name: 'Corner Bakery — bread and pastries', category: 'groceries', amount: -18.2 },
  { id: 't10', date: '2026-11-07', name: 'Pizza night — Forno on Mill Road', category: 'eating-out', amount: -46.8 },
  { id: 't11', date: '2026-11-08', name: 'Pharmacy — prescriptions and vitamins', category: 'health', amount: -31.26 },
  { id: 't12', date: '2026-11-09', name: 'Water bill — November quarter part', category: 'utilities', amount: -42.15 },
  { id: 't13', date: '2026-11-09', name: 'Weekly shop — Harvest Market', category: 'groceries', amount: -142.87 },
  { id: 't14', date: '2026-11-10', name: 'School lunch top-up — Leo and Wren', category: 'kids', amount: -45.0 },
  { id: 't15', date: '2026-11-11', name: 'Bus passes — two monthly cards', category: 'transport', amount: -70.0 },
  { id: 't16', date: '2026-11-12', name: 'Internet — Fibreline broadband', category: 'utilities', amount: -59.99 },
  { id: 't17', date: '2026-11-12', name: 'Streaming — Filmhouse subscription', category: 'fun', amount: -13.99 },
  { id: 't18', date: '2026-11-13', name: 'Farmers market — vegetables and eggs', category: 'groceries', amount: -36.5 },
  { id: 't19', date: '2026-11-14', name: 'Freelance invoice — Maya, logo refresh', category: 'income', amount: 320.0 },
  { id: 't20', date: '2026-11-14', name: 'Sushi lunch — Umi, Maya and Jon', category: 'eating-out', amount: -68.4 },
  { id: 't21', date: '2026-11-15', name: 'Soccer boots — Leo, size 2', category: 'kids', amount: -54.99 },
  { id: 't22', date: '2026-11-15', name: 'Fuel — petrol for the estate car', category: 'transport', amount: -48.75 },
  { id: 't23', date: '2026-11-16', name: 'Weekly shop — Harvest Market', category: 'groceries', amount: -119.63 },
  { id: 't24', date: '2026-11-17', name: 'Dentist — Jon, check-up and clean', category: 'health', amount: -85.0 },
  { id: 't25', date: '2026-11-18', name: 'Gas heating — November', category: 'utilities', amount: -61.3 },
  { id: 't26', date: '2026-11-19', name: 'Parking — city centre, half day', category: 'transport', amount: -9.5 },
  { id: 't27', date: '2026-11-20', name: 'Pantry refill — oils, rice and spices', category: 'groceries', amount: -27.9 },
  { id: 't28', date: '2026-11-20', name: 'Art supplies — Wren, school project', category: 'kids', amount: -16.75 },
  { id: 't29', date: '2026-11-21', name: 'Coffee and cake — Fern Café', category: 'eating-out', amount: -23.65 },
  { id: 't30', date: '2026-11-22', name: 'Board game — Settlers expansion', category: 'fun', amount: -29.95 },
];

// Recurring bills for November. Paid bills match a transaction above; the
// three still due are the ones the dashboard warns about.
export const BILLS = [
  { id: 'b01', name: 'Rent — Maple Court', dueDay: 1, amount: 1695.0, status: 'paid', account: 'Joint account' },
  { id: 'b02', name: 'Electricity — City Power', dueDay: 4, amount: 86.4, status: 'paid', account: 'Joint account' },
  { id: 'b03', name: 'Water — November part', dueDay: 9, amount: 42.15, status: 'paid', account: 'Joint account' },
  { id: 'b04', name: 'Internet — Fibreline', dueDay: 12, amount: 59.99, status: 'paid', account: 'Joint account' },
  { id: 'b05', name: 'Streaming — Filmhouse', dueDay: 12, amount: 13.99, status: 'paid', account: 'Maya, personal' },
  { id: 'b06', name: 'Gas heating', dueDay: 18, amount: 61.3, status: 'paid', account: 'Joint account' },
  { id: 'b07', name: 'Car insurance — monthly part', dueDay: 25, amount: 112.0, status: 'due', account: 'Joint account' },
  { id: 'b08', name: 'Gym — FitClub, two memberships', dueDay: 27, amount: 38.0, status: 'due', account: 'Jon, personal' },
  { id: 'b09', name: 'Phones — Maya and Jon', dueDay: 30, amount: 64.5, status: 'due', account: 'Joint account' },
];

// Savings goals. `saved` can grow from the Goals page; the monthly amount is
// what the household plans to add, and the note says when it lands.
export const GOALS = [
  { id: 'g01', name: 'Emergency fund', target: 10000, saved: 7350, monthly: 300, deadline: 'August 2027', note: 'Six months of essentials, kept in the high-interest saver. On track for August 2027.' },
  { id: 'g02', name: 'Family trip to the coast', target: 2400, saved: 1560, monthly: 180, deadline: 'April 2027', note: 'A week in a rented cottage next spring, train fares included. On track for April 2027.' },
  { id: 'g03', name: 'New washing machine', target: 650, saved: 585, monthly: 65, deadline: 'December 2026', note: 'The old one rattles through every spin cycle. One more payment lands it in December 2026.' },
];

// December, planned. The expected income is the two salaries only — the
// freelance invoice was a one-off, so the planner does not count on it.
// The commitments are the household's recurring bills at November's actual
// amounts, plus the washing machine's final payment, which completes that
// goal on 15 December (585 saved + 65 = its 650 target). Every commitment
// is paid out of the category budgets below, never on top of them.
export const DECEMBER = {
  monthLabel: 'December 2026',
  expectedIncome: 6340, // Maya 3,860 + Jon 2,480, both due 1 December
  incomeNote: 'Two salaries on 1 December. No freelance counted — if an invoice lands, it goes to the buffer.',
  savingsMove: 450, // the same earmark the dashboard's safe-to-spend uses
  commitments: [
    { day: 1, name: 'Rent — Maple Court', amount: 1695.0, note: 'Housing budget' },
    { day: 5, name: 'Utilities — at November’s actuals', amount: 249.84, note: 'Power, water, internet and gas, as billed in November' },
    { day: 12, name: 'Streaming — Filmhouse', amount: 13.99, note: 'Fun & streaming budget' },
    { day: 15, name: 'Washing machine — final payment', amount: 65.0, note: 'Completes the goal: $585 saved + $65 = $650' },
    { day: 25, name: 'Car insurance — monthly part', amount: 112.0, note: 'Housing budget' },
    { day: 27, name: 'Gym — FitClub, two memberships', amount: 38.0, note: 'Health budget' },
    { day: 30, name: 'Phones — Maya and Jon', amount: 64.5, note: 'Utilities budget' },
  ],
  // Optional December spends. Tick one and the planner takes it out of the
  // buffer straight away, so the household can see what is really left.
  extras: [
    { id: 'x1', name: 'Tree and decorations', amount: 60 },
    { id: 'x2', name: 'Gifts for Leo and Wren', amount: 180 },
    { id: 'x3', name: 'Coast trip deposit — spring cottage', amount: 200 },
    { id: 'x4', name: 'New Year’s Eve with friends', amount: 90 },
  ],
};

// What each category spent in the five finished months, June to October,
// in the same order as HISTORY below. The columns add up to each month's
// HISTORY total exactly (checked by hand against the ledger habit: rent
// and insurance are the same $1,719 of housing every month; August's
// transport spike is the car service, its fun spike the holiday).
// November is never stored here — store.js appends it live from the
// transactions, so the six-month line always ends at the real figure.
export const HISTORY_BY_CATEGORY = {
  housing: [1719, 1719, 1719, 1719, 1719],
  groceries: [588, 642, 668, 634, 652],
  utilities: [268, 281, 296, 262, 271],
  transport: [196, 228, 388, 212, 219],
  'eating-out': [214, 246, 262, 216, 228],
  health: [121, 133, 118, 148, 139],
  kids: [148, 172, 186, 168, 174],
  fun: [158, 267, 268, 181, 216],
};

// The five finished months before November, for the trend chart. November
// itself is never stored here — store.js computes it live from TRANSACTIONS.
export const HISTORY = [
  { month: 'June', income: 6290, spent: 3412 },
  { month: 'July', income: 6290, spent: 3688 },
  { month: 'August', income: 6540, spent: 3905 },
  { month: 'September', income: 6410, spent: 3540 },
  { month: 'October', income: 6475, spent: 3618 },
];
