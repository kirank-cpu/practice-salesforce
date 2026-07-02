// Object/collection metadata and record form definitions used by the modal,
// wizard, filter builder, and detail pages.
import { LEAD_STATUSES, PRIORITIES, RATINGS, STAGES, TASK_STATUSES, TASK_TYPES } from '../data/seed.js';
import { addDaysIso } from './format.js';

export const COLLECTION_TO_TAB = {
  leads: 'Leads',
  accounts: 'Accounts',
  contacts: 'Contacts',
  opportunities: 'Opportunities',
  tasks: 'Tasks'
};

export const STAGE_PROBABILITY = {
  Prospecting: 10,
  Qualification: 35,
  Proposal: 60,
  Negotiation: 80,
  'Closed Won': 100,
  'Closed Lost': 0
};

export const FORM_CONFIG = {
  leads: {
    title: 'Lead',
    test: 'lead',
    defaults: { firstName: '', lastName: '', company: '', title: '', email: '', phone: '', status: 'New', rating: 'Warm', source: 'Web' },
    fields: [
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name', required: true },
      { key: 'company', label: 'Company', required: true },
      { key: 'title', label: 'Title' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'phone', label: 'Phone' },
      { key: 'status', label: 'Lead Status', type: 'select', options: LEAD_STATUSES },
      { key: 'rating', label: 'Rating', type: 'select', options: RATINGS },
      { key: 'source', label: 'Lead Source', type: 'select', options: ['Web', 'Referral', 'Trade Show', 'Phone', 'Partner', 'Other'] }
    ]
  },
  accounts: {
    title: 'Account',
    test: 'account',
    defaults: {
      name: '',
      type: 'Prospect',
      industry: 'Technology',
      phone: '',
      website: '',
      employees: '',
      annualRevenue: '',
      city: '',
      state: ''
    },
    fields: [
      { key: 'name', label: 'Account Name', required: true, full: true },
      { key: 'type', label: 'Type', type: 'select', options: ['Prospect', 'Customer', 'Partner', 'Former Customer'] },
      { key: 'industry', label: 'Industry', type: 'select', options: ['Technology', 'Manufacturing', 'Financial Services', 'Healthcare', 'Retail', 'Other'] },
      { key: 'phone', label: 'Phone' },
      { key: 'website', label: 'Website' },
      { key: 'employees', label: 'Employees', type: 'number' },
      { key: 'annualRevenue', label: 'Annual Revenue', type: 'number' },
      { key: 'city', label: 'Billing City' },
      { key: 'state', label: 'Billing State' }
    ]
  },
  contacts: {
    title: 'Contact',
    test: 'contact',
    defaults: { firstName: '', lastName: '', title: '', accountId: '', email: '', phone: '' },
    fields: [
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name', required: true },
      { key: 'title', label: 'Title' },
      { key: 'accountId', label: 'Account Name', type: 'account' },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'phone', label: 'Phone' }
    ]
  },
  opportunities: {
    title: 'Opportunity',
    test: 'opportunity',
    defaults: {
      name: '',
      accountId: '',
      amount: '',
      stage: 'Prospecting',
      closeDate: '',
      probability: 10,
      nextStep: ''
    },
    fields: [
      { key: 'name', label: 'Opportunity Name', required: true, full: true },
      { key: 'accountId', label: 'Account Name', type: 'account', required: true },
      { key: 'amount', label: 'Amount', type: 'number' },
      { key: 'stage', label: 'Stage', type: 'select', options: STAGES },
      { key: 'closeDate', label: 'Close Date', type: 'date' },
      { key: 'probability', label: 'Probability (%)', type: 'number' },
      { key: 'nextStep', label: 'Next Step', full: true }
    ]
  },
  tasks: {
    title: 'Task',
    test: 'task',
    defaults: { subject: '', type: 'Call', priority: 'Normal', status: 'Open', dueDate: '', relType: '', relId: '' },
    fields: [
      { key: 'subject', label: 'Subject', required: true, full: true },
      { key: 'type', label: 'Type', type: 'select', options: TASK_TYPES },
      { key: 'priority', label: 'Priority', type: 'select', options: PRIORITIES },
      { key: 'status', label: 'Status', type: 'select', options: TASK_STATUSES },
      { key: 'dueDate', label: 'Due Date', type: 'date' },
      { key: 'related', label: 'Related To', type: 'related', full: true }
    ]
  }
};

export function createWizardState() {
  return {
    step: 1,
    saving: false,
    draft: {
      accountMode: 'existing',
      accountId: '',
      newAccountName: '',
      name: '',
      amount: '',
      stage: 'Prospecting',
      closeDate: addDaysIso(30),
      nextStep: ''
    }
  };
}
