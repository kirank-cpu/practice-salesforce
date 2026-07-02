export const STORAGE_KEY = 'lightning_sales_console_demo_v1';
export const AUTH_KEY = 'lightning_sales_console_auth_v1';
export const VIEWS_KEY = 'lightning_sales_console_views_v1';

export const STAGES = ['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost'];
export const LEAD_STATUSES = ['New', 'Working', 'Nurturing', 'Qualified', 'Unqualified'];
export const RATINGS = ['Hot', 'Warm', 'Cold'];
export const PRIORITIES = ['High', 'Normal', 'Low'];
export const TASK_STATUSES = ['Open', 'Completed'];
export const TASK_TYPES = ['Call', 'Email', 'Meeting', 'To Do'];

// Operators used by the dynamic filter builder, grouped by field data type.
export const FILTER_OPERATORS = {
  text: ['contains', 'equals', 'starts with', 'ends with', 'is not'],
  number: ['=', '!=', '>', '<', '>=', '<='],
  select: ['is', 'is not'],
  date: ['on', 'before', 'after']
};

// Applies a single filter condition to one field value. Returns true when the
// value satisfies the operator so callers can AND/OR the results together.
export function matchesCondition(rawValue, operator, rawTarget) {
  const value = rawValue == null ? '' : rawValue;
  const target = rawTarget == null ? '' : rawTarget;
  const text = String(value).toLowerCase();
  const needle = String(target).toLowerCase();
  switch (operator) {
    case 'contains':
      return text.includes(needle);
    case 'equals':
    case 'is':
    case 'on':
      return text === needle;
    case 'is not':
    case '!=':
      return text !== needle;
    case 'starts with':
      return text.startsWith(needle);
    case 'ends with':
      return text.endsWith(needle);
    case '=':
      return Number(value) === Number(target);
    case '>':
      return Number(value) > Number(target);
    case '<':
      return Number(value) < Number(target);
    case '>=':
      return Number(value) >= Number(target);
    case '<=':
      return Number(value) <= Number(target);
    case 'after':
      return text > needle;
    case 'before':
      return text < needle;
    default:
      return true;
  }
}

export const OBJECTS = {
  Home: { label: 'Home', collection: null, icon: 'home', color: '#0176d3' },
  Leads: { label: 'Leads', collection: 'leads', icon: 'lead', color: '#f88962' },
  Accounts: { label: 'Accounts', collection: 'accounts', icon: 'account', color: '#5867e8' },
  Contacts: { label: 'Contacts', collection: 'contacts', icon: 'contact', color: '#56aadf' },
  Opportunities: { label: 'Opportunities', collection: 'opportunities', icon: 'opportunity', color: '#fcb95b' },
  Tasks: { label: 'Tasks', collection: 'tasks', icon: 'task', color: '#3ba755' },
  Reports: { label: 'Reports', collection: null, icon: 'report', color: '#9050e9' }
};

export const NAV_ITEMS = Object.keys(OBJECTS);

export function seedData() {
  const accounts = [
    {
      id: 'a-1001',
      name: 'Acme Corporation',
      type: 'Customer',
      industry: 'Manufacturing',
      phone: '(415) 555-0100',
      website: 'acme.example',
      employees: 1200,
      annualRevenue: 18000000,
      city: 'San Francisco',
      state: 'CA',
      owner: 'Demo Admin'
    },
    {
      id: 'a-1002',
      name: 'Globex Inc',
      type: 'Prospect',
      industry: 'Technology',
      phone: '(212) 555-0142',
      website: 'globex.example',
      employees: 540,
      annualRevenue: 9200000,
      city: 'New York',
      state: 'NY',
      owner: 'Demo Admin'
    },
    {
      id: 'a-1003',
      name: 'Initech',
      type: 'Customer',
      industry: 'Financial Services',
      phone: '(312) 555-0177',
      website: 'initech.example',
      employees: 300,
      annualRevenue: 5800000,
      city: 'Chicago',
      state: 'IL',
      owner: 'Demo Admin'
    },
    {
      id: 'a-1004',
      name: 'Umbrella Health',
      type: 'Partner',
      industry: 'Healthcare',
      phone: '(617) 555-0199',
      website: 'umbrella.example',
      employees: 2100,
      annualRevenue: 27500000,
      city: 'Boston',
      state: 'MA',
      owner: 'Demo Admin'
    },
    {
      id: 'a-1005',
      name: 'Northwind Traders',
      type: 'Customer',
      industry: 'Retail',
      phone: '(503) 555-0114',
      website: 'northwind.example',
      employees: 880,
      annualRevenue: 13400000,
      city: 'Portland',
      state: 'OR',
      owner: 'Demo Admin'
    }
  ];

  const contacts = [
    {
      id: 'c-2001',
      firstName: 'John',
      lastName: 'Carter',
      title: 'VP Operations',
      email: 'john.carter@acme.example',
      phone: '(415) 555-0101',
      accountId: 'a-1001',
      owner: 'Demo Admin'
    },
    {
      id: 'c-2002',
      firstName: 'Maria',
      lastName: 'Lopez',
      title: 'CTO',
      email: 'maria.lopez@globex.example',
      phone: '(212) 555-0143',
      accountId: 'a-1002',
      owner: 'Demo Admin'
    },
    {
      id: 'c-2003',
      firstName: 'David',
      lastName: 'Kim',
      title: 'CFO',
      email: 'david.kim@initech.example',
      phone: '(312) 555-0178',
      accountId: 'a-1003',
      owner: 'Demo Admin'
    },
    {
      id: 'c-2004',
      firstName: 'Sarah',
      lastName: 'Patel',
      title: 'Procurement Lead',
      email: 'sarah.patel@umbrella.example',
      phone: '(617) 555-0190',
      accountId: 'a-1004',
      owner: 'Demo Admin'
    },
    {
      id: 'c-2005',
      firstName: 'Alex',
      lastName: 'Morgan',
      title: 'Revenue Operations',
      email: 'alex.morgan@northwind.example',
      phone: '(503) 555-0131',
      accountId: 'a-1005',
      owner: 'Demo Admin'
    }
  ];

  const opportunities = [
    {
      id: 'o-3001',
      name: 'Acme - Platform License',
      accountId: 'a-1001',
      amount: 120000,
      stage: 'Negotiation',
      closeDate: '2026-07-20',
      probability: 80,
      nextStep: 'Finalize legal review',
      owner: 'Demo Admin'
    },
    {
      id: 'o-3002',
      name: 'Globex - Cloud Migration',
      accountId: 'a-1002',
      amount: 85000,
      stage: 'Proposal',
      closeDate: '2026-07-31',
      probability: 60,
      nextStep: 'Send revised statement of work',
      owner: 'Demo Admin'
    },
    {
      id: 'o-3003',
      name: 'Initech - Analytics Suite',
      accountId: 'a-1003',
      amount: 45000,
      stage: 'Qualification',
      closeDate: '2026-08-15',
      probability: 35,
      nextStep: 'Confirm budget holder',
      owner: 'Demo Admin'
    },
    {
      id: 'o-3004',
      name: 'Umbrella - Enterprise Rollout',
      accountId: 'a-1004',
      amount: 230000,
      stage: 'Prospecting',
      closeDate: '2026-09-10',
      probability: 20,
      nextStep: 'Schedule security discovery',
      owner: 'Demo Admin'
    },
    {
      id: 'o-3005',
      name: 'Acme - Support Renewal',
      accountId: 'a-1001',
      amount: 60000,
      stage: 'Closed Won',
      closeDate: '2026-06-12',
      probability: 100,
      nextStep: 'Handoff to customer success',
      owner: 'Demo Admin'
    },
    {
      id: 'o-3006',
      name: 'Northwind - Service Cloud Expansion',
      accountId: 'a-1005',
      amount: 94000,
      stage: 'Proposal',
      closeDate: '2026-08-01',
      probability: 55,
      nextStep: 'Review implementation estimate',
      owner: 'Demo Admin'
    }
  ];

  const leads = [
    {
      id: 'l-4001',
      firstName: 'Emily',
      lastName: 'Stone',
      company: 'Soylent Foods',
      title: 'Director of Operations',
      email: 'emily.stone@soylent.example',
      phone: '(206) 555-0120',
      status: 'New',
      rating: 'Warm',
      source: 'Web',
      owner: 'Demo Admin'
    },
    {
      id: 'l-4002',
      firstName: 'Raj',
      lastName: 'Mehta',
      company: 'Stark Industries',
      title: 'Head of IT',
      email: 'raj.mehta@stark.example',
      phone: '(310) 555-0133',
      status: 'Working',
      rating: 'Hot',
      source: 'Referral',
      owner: 'Demo Admin'
    },
    {
      id: 'l-4003',
      firstName: 'Anna',
      lastName: 'Schmidt',
      company: 'Wayne Enterprises',
      title: 'Procurement Manager',
      email: 'anna.schmidt@wayne.example',
      phone: '(708) 555-0144',
      status: 'Qualified',
      rating: 'Hot',
      source: 'Trade Show',
      owner: 'Demo Admin'
    },
    {
      id: 'l-4004',
      firstName: 'Tom',
      lastName: 'Reed',
      company: 'Hooli',
      title: 'IT Manager',
      email: 'tom.reed@hooli.example',
      phone: '(650) 555-0155',
      status: 'Nurturing',
      rating: 'Cold',
      source: 'Web',
      owner: 'Demo Admin'
    },
    {
      id: 'l-4005',
      firstName: 'Priya',
      lastName: 'Nair',
      company: 'Blue Sun Systems',
      title: 'VP Sales',
      email: 'priya.nair@bluesun.example',
      phone: '(408) 555-0169',
      status: 'New',
      rating: 'Warm',
      source: 'Phone',
      owner: 'Demo Admin'
    }
  ];

  const tasks = [
    {
      id: 't-5001',
      subject: 'Call John Carter to confirm pricing',
      type: 'Call',
      status: 'Open',
      priority: 'High',
      dueDate: '2026-07-02',
      relType: 'opportunities',
      relId: 'o-3001',
      owner: 'Demo Admin'
    },
    {
      id: 't-5002',
      subject: 'Send proposal deck to Globex',
      type: 'Email',
      status: 'Open',
      priority: 'Normal',
      dueDate: '2026-07-03',
      relType: 'opportunities',
      relId: 'o-3002',
      owner: 'Demo Admin'
    },
    {
      id: 't-5003',
      subject: 'Discovery call with Initech',
      type: 'Meeting',
      status: 'Open',
      priority: 'Normal',
      dueDate: '2026-07-05',
      relType: 'accounts',
      relId: 'a-1003',
      owner: 'Demo Admin'
    },
    {
      id: 't-5004',
      subject: 'Follow up with Emily Stone',
      type: 'Call',
      status: 'Open',
      priority: 'High',
      dueDate: '2026-06-30',
      relType: 'leads',
      relId: 'l-4001',
      owner: 'Demo Admin'
    },
    {
      id: 't-5005',
      subject: 'Send contract for Acme renewal',
      type: 'Email',
      status: 'Completed',
      priority: 'Normal',
      dueDate: '2026-06-12',
      relType: 'opportunities',
      relId: 'o-3005',
      owner: 'Demo Admin'
    },
    {
      id: 't-5006',
      subject: 'Schedule QBR with Umbrella Health',
      type: 'To Do',
      status: 'Open',
      priority: 'Low',
      dueDate: '2026-07-10',
      relType: 'accounts',
      relId: 'a-1004',
      owner: 'Demo Admin'
    }
  ];

  const files = [
    {
      id: 'f-6001',
      name: 'Acme-MSA-2026.pdf',
      size: 284160,
      type: 'application/pdf',
      relType: 'opportunities',
      relId: 'o-3001',
      uploadedAt: '2026-06-28',
      owner: 'Demo Admin'
    },
    {
      id: 'f-6002',
      name: 'Globex-Requirements.docx',
      size: 51200,
      type: 'application/vnd.openxmlformats',
      relType: 'opportunities',
      relId: 'o-3002',
      uploadedAt: '2026-06-25',
      owner: 'Demo Admin'
    }
  ];

  return { accounts, contacts, opportunities, leads, tasks, files };
}
