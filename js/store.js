const STORAGE_KEY = 'stand-together';
const STATUSES = ['New', 'Under review', 'Action taken', 'Closed'];
const CATEGORIES = [
  'Verbal abuse',
  'Workplace discrimination',
  'School incident',
  'Online harassment',
  'Public place',
  'Other',
];
const RESOURCE_TYPES = ['Hotline', 'Legal aid', 'Counseling', 'Community group'];

const schema = {
  resources: [
    ['name', 'Name'],
    ['type', 'Type', RESOURCE_TYPES],
    ['contact', 'Contact'],
    ['about', 'What they offer'],
  ],
  events: [
    ['title', 'Title'],
    ['date', 'Date', 'date'],
    ['place', 'Place'],
    ['about', 'About'],
  ],
};

const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const uid = () => Math.random().toString(36).slice(2, 9);
const dateFromNow = (days) => new Date(Date.now() + days * 864e5).toLocaleDateString('en-CA');
const today = () => dateFromNow(0);

function sampleData() {
  const report = (number, category, status, daysAgo, location, description, reporter) => ({
    id: 'r' + number,
    ref: 'AR-' + String(number).padStart(3, '0'),
    date: dateFromNow(-daysAgo),
    category,
    status,
    location,
    description,
    reporter,
    contact: '',
    notes: '',
  });

  return {
    cases: [
      report(
        1,
        'Workplace discrimination',
        'Under review',
        3,
        'Office',
        'Sample report: a coworker made repeated unfair remarks about my background.',
        'Anonymous',
      ),
      report(
        2,
        'School incident',
        'New',
        1,
        'Campus canteen',
        'Sample report: a student was excluded from a group because of their ethnicity.',
        'Anonymous',
      ),
      report(
        3,
        'Online harassment',
        'Action taken',
        12,
        'Social media',
        'Sample report: hateful comments were posted under a community page.',
        'Sample Reporter',
      ),
      report(
        4,
        'Public place',
        'Closed',
        30,
        'Shopping mall',
        'Sample report: a customer was treated rudely by staff. The store issued an apology.',
        'Anonymous',
      ),
    ],
    resources: [
      {
        id: 'a1',
        name: 'Local legal aid office',
        type: 'Legal aid',
        contact: 'Add phone number',
        about: 'Free advice on discrimination complaints.',
      },
      {
        id: 'a2',
        name: 'Community counseling center',
        type: 'Counseling',
        contact: 'Add phone number',
        about: 'Confidential support for people affected.',
      },
      {
        id: 'a3',
        name: 'Cultural solidarity group',
        type: 'Community group',
        contact: 'Add contact',
        about: 'Peer support and community events.',
      },
    ],
    events: [
      {
        id: 'e1',
        title: 'Active bystander workshop',
        date: dateFromNow(10),
        place: 'Community hall',
        about: 'Learn practical ways to step in safely.',
      },
      {
        id: 'e2',
        title: 'Cultural exchange night',
        date: dateFromNow(24),
        place: 'Town plaza',
        about: 'Food, music, and stories from different communities.',
      },
    ],
  };
}

function loadData() {
  try {
    return { ...sampleData(), ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    return sampleData();
  }
}

let db = loadData();

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  render();
}