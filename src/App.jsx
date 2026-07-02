import { useEffect, useMemo, useState } from 'react';
import { AUTH_KEY, STORAGE_KEY, VIEWS_KEY, seedData } from './data/seed.js';
import { addDaysIso, makeId, readStorage, todayIso } from './lib/format.js';
import { COLLECTION_TO_TAB, FORM_CONFIG, STAGE_PROBABILITY, createWizardState } from './lib/config.js';
import { buildNotifications } from './lib/filters.js';
import LoginScreen from './features/LoginScreen.jsx';
import TopBar from './features/TopBar.jsx';
import RecordModal from './features/RecordModal.jsx';
import OpportunityWizard from './features/OpportunityWizard.jsx';
import HomePage from './pages/HomePage.jsx';
import LeadsPage from './pages/LeadsPage.jsx';
import AccountsPage from './pages/AccountsPage.jsx';
import ContactsPage from './pages/ContactsPage.jsx';
import OpportunitiesPage from './pages/OpportunitiesPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import DetailPage from './pages/DetailPage.jsx';

function App() {
  const [db, setDb] = useState(() => {
    const stored = readStorage(STORAGE_KEY, null);
    const base =
      stored?.accounts && stored?.contacts && stored?.opportunities && stored?.leads && stored?.tasks ? stored : seedData();
    // Migration: older saved orgs predate the files collection.
    return { ...base, files: base.files || [] };
  });
  const [user, setUser] = useState(() => readStorage(AUTH_KEY, null));
  const [activeTab, setActiveTab] = useState('Home');
  const [detail, setDetail] = useState(null);
  const [query, setQuery] = useState('');
  const [globalSearch, setGlobalSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [wizard, setWizard] = useState(null);
  const [toast, setToast] = useState('');
  const [oppMode, setOppMode] = useState('kanban');
  const [taskFilter, setTaskFilter] = useState('Open');
  const [draggedOpportunity, setDraggedOpportunity] = useState(null);
  const [filters, setFilters] = useState({});
  const [savedViews, setSavedViews] = useState(() => readStorage(VIEWS_KEY, {}));
  const [readNotifications, setReadNotifications] = useState([]);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }, [db]);

  useEffect(() => {
    localStorage.setItem(VIEWS_KEY, JSON.stringify(savedViews));
  }, [savedViews]);

  useEffect(() => {
    if (toast) {
      const timer = window.setTimeout(() => setToast(''), 2500);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [toast]);

  const accountById = useMemo(() => Object.fromEntries(db.accounts.map((account) => [account.id, account])), [db.accounts]);

  function accountName(accountId) {
    return accountById[accountId]?.name || 'None';
  }

  function navigate(tab, options = {}) {
    setActiveTab(tab);
    setDetail(null);
    setQuery('');
    if (options.quickCreate) {
      setTimeout(() => openForm(options.quickCreate), 0);
    }
  }

  function openDetail(collection, id) {
    setActiveTab(COLLECTION_TO_TAB[collection]);
    setDetail({ collection, id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openForm(collection, id = null, defaults = {}) {
    const config = FORM_CONFIG[collection];
    const existing = id ? db[collection].find((record) => record.id === id) : null;
    const seededDefaults = collection === 'opportunities' ? { closeDate: addDaysIso(30) } : collection === 'tasks' ? { dueDate: todayIso() } : {};
    const draft = {
      ...config.defaults,
      ...seededDefaults,
      ...defaults,
      ...(existing || {})
    };
    setModal({ collection, id, draft });
  }

  function closeModal() {
    setModal(null);
  }

  function saveRecord(event) {
    event.preventDefault();
    if (!modal) return;
    const { collection, id } = modal;
    const config = FORM_CONFIG[collection];
    const missing = config.fields.find((field) => field.required && !String(modal.draft[field.key] || '').trim());
    if (missing) {
      setToast(`${missing.label} is required`);
      return;
    }

    const normalized = { ...modal.draft, owner: modal.draft.owner || 'Demo Admin' };
    ['amount', 'employees', 'annualRevenue', 'probability'].forEach((key) => {
      if (normalized[key] !== '' && normalized[key] != null) normalized[key] = Number(normalized[key]);
    });
    if (collection === 'opportunities') {
      normalized.probability = Number(normalized.probability || STAGE_PROBABILITY[normalized.stage] || 0);
    }

    setDb((current) => {
      const next = { ...current };
      if (id) {
        next[collection] = current[collection].map((record) => (record.id === id ? normalized : record));
      } else {
        next[collection] = [...current[collection], { ...normalized, id: makeId(collection[0]) }];
      }
      return next;
    });
    setToast(id ? `${config.title} updated` : `${config.title} created`);
    setModal(null);
  }

  function deleteRecord(collection, id) {
    const config = FORM_CONFIG[collection];
    if (!window.confirm(`Delete this ${config.title}?`)) return;
    setDb((current) => ({ ...current, [collection]: current[collection].filter((record) => record.id !== id) }));
    setDetail(null);
    setToast(`${config.title} deleted`);
  }

  function updateField(key, value) {
    setModal((current) => {
      const draft = { ...current.draft, [key]: value };
      if (key === 'stage' && current.collection === 'opportunities') {
        draft.probability = STAGE_PROBABILITY[value];
      }
      return { ...current, draft };
    });
  }

  function updateStage(id, stage) {
    setDb((current) => ({
      ...current,
      opportunities: current.opportunities.map((opportunity) =>
        opportunity.id === id ? { ...opportunity, stage, probability: STAGE_PROBABILITY[stage] } : opportunity
      )
    }));
    setToast(`Stage updated to ${stage}`);
  }

  function toggleTask(id) {
    setDb((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === id ? { ...task, status: task.status === 'Completed' ? 'Open' : 'Completed' } : task
      )
    }));
    setToast('Task status updated');
  }

  function convertLead(id) {
    const lead = db.leads.find((item) => item.id === id);
    if (!lead) return;
    if (!window.confirm(`Convert ${lead.firstName} ${lead.lastName}?`)) return;

    let targetAccount = db.accounts.find((account) => account.name.toLowerCase() === lead.company.toLowerCase());
    const accountWasCreated = !targetAccount;
    if (!targetAccount) {
      targetAccount = {
        id: makeId('a'),
        name: lead.company || 'New Account',
        type: 'Prospect',
        industry: 'Other',
        phone: lead.phone,
        website: '',
        employees: '',
        annualRevenue: '',
        city: '',
        state: '',
        owner: lead.owner
      };
    }

    const contact = {
      id: makeId('c'),
      firstName: lead.firstName,
      lastName: lead.lastName,
      title: lead.title,
      email: lead.email,
      phone: lead.phone,
      accountId: targetAccount.id,
      owner: lead.owner
    };
    const opportunity = {
      id: makeId('o'),
      name: `${lead.company || lead.lastName} - New Opportunity`,
      accountId: targetAccount.id,
      amount: 0,
      stage: 'Prospecting',
      closeDate: addDaysIso(30),
      probability: 10,
      nextStep: 'Complete qualification',
      owner: lead.owner
    };

    setDb((current) => ({
      ...current,
      accounts: accountWasCreated ? [...current.accounts, targetAccount] : current.accounts,
      contacts: [...current.contacts, contact],
      opportunities: [...current.opportunities, opportunity],
      leads: current.leads.filter((item) => item.id !== id)
    }));
    setToast('Lead converted');
    openDetail('accounts', targetAccount.id);
  }

  function submitGlobalSearch(event) {
    event.preventDefault();
    const needle = globalSearch.trim().toLowerCase();
    if (!needle) return;
    const searches = [
      ['leads', (lead) => `${lead.firstName} ${lead.lastName} ${lead.company} ${lead.email}`],
      ['accounts', (account) => `${account.name} ${account.industry} ${account.city}`],
      ['contacts', (contact) => `${contact.firstName} ${contact.lastName} ${contact.email} ${accountName(contact.accountId)}`],
      ['opportunities', (opportunity) => `${opportunity.name} ${accountName(opportunity.accountId)} ${opportunity.stage}`]
    ];
    for (const [collection, mapText] of searches) {
      const match = db[collection].find((record) => mapText(record).toLowerCase().includes(needle));
      if (match) {
        openDetail(collection, match.id);
        return;
      }
    }
    setToast(`No match for "${globalSearch}"`);
  }

  function login(nextUser) {
    localStorage.setItem(AUTH_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function logout() {
    localStorage.removeItem(AUTH_KEY);
    setUser(null);
    setActiveTab('Home');
    setDetail(null);
  }

  function resetDemoData() {
    if (!window.confirm('Reset the demo org data?')) return;
    setDb(seedData());
    setDetail(null);
    setToast('Demo data reset');
  }

  function setFilterFor(collection, next) {
    setFilters((current) => ({ ...current, [collection]: next }));
  }

  function saveView(collection, name, filterState) {
    const trimmed = String(name || '').trim();
    if (!trimmed) {
      setToast('Enter a view name');
      return;
    }
    setSavedViews((current) => {
      const existing = (current[collection] || []).filter((view) => view.name !== trimmed);
      return { ...current, [collection]: [...existing, { name: trimmed, ...filterState }] };
    });
    setToast(`List view "${trimmed}" saved`);
  }

  function deleteView(collection, name) {
    setSavedViews((current) => ({
      ...current,
      [collection]: (current[collection] || []).filter((view) => view.name !== name)
    }));
  }

  // Simulates an async server round-trip so scripts can practise waiting on a
  // spinner / loading state to appear and then disappear.
  function runSync() {
    if (syncing) return;
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      setToast('Data synced');
    }, 1400);
  }

  function uploadFiles(relType, relId, fileList) {
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;
    const records = incoming.map((file) => ({
      id: makeId('f'),
      name: file.name,
      size: file.size,
      type: file.type || 'application/octet-stream',
      relType,
      relId,
      uploadedAt: todayIso(),
      owner: 'Demo Admin'
    }));
    setDb((current) => ({ ...current, files: [...current.files, ...records] }));
    setToast(records.length > 1 ? `${records.length} files uploaded` : 'File uploaded');
  }

  function removeFile(id) {
    setDb((current) => ({ ...current, files: current.files.filter((file) => file.id !== id) }));
    setToast('File removed');
  }

  // Creates an opportunity (and optionally a brand-new account) from the guided
  // wizard, simulating an async save before navigating to the new record.
  function finishWizard(payload) {
    setWizard((current) => (current ? { ...current, saving: true } : current));
    setTimeout(() => {
      // Build the records up front so their ids are known before dispatching
      // the (async) state update, then navigate to the new opportunity.
      let accountId = payload.accountId;
      const newAccount = payload.newAccountName
        ? {
            id: makeId('a'),
            name: payload.newAccountName,
            type: 'Prospect',
            industry: 'Other',
            phone: '',
            website: '',
            employees: '',
            annualRevenue: '',
            city: '',
            state: '',
            owner: 'Demo Admin'
          }
        : null;
      if (newAccount) accountId = newAccount.id;
      const opportunity = {
        id: makeId('o'),
        name: payload.name,
        accountId,
        amount: Number(payload.amount || 0),
        stage: payload.stage,
        closeDate: payload.closeDate,
        probability: STAGE_PROBABILITY[payload.stage] ?? 10,
        nextStep: payload.nextStep || 'Kickoff',
        owner: 'Demo Admin'
      };
      setDb((current) => ({
        ...current,
        accounts: newAccount ? [...current.accounts, newAccount] : current.accounts,
        opportunities: [...current.opportunities, opportunity]
      }));
      setWizard(null);
      setToast('Opportunity created');
      openDetail('opportunities', opportunity.id);
    }, 1200);
  }

  const notifications = useMemo(() => buildNotifications(db), [db]);
  const unreadNotifications = notifications.filter((item) => !readNotifications.includes(item.id));

  function markNotificationsRead() {
    setReadNotifications(notifications.map((item) => item.id));
  }

  if (!user) {
    return <LoginScreen onLogin={login} />;
  }

  const currentDetailRecord = detail ? db[detail.collection].find((record) => record.id === detail.id) : null;

  return (
    <>
      <TopBar
        user={user}
        db={db}
        activeTab={activeTab}
        onNavigate={navigate}
        onLogout={logout}
        onGlobalSearch={submitGlobalSearch}
        globalSearch={globalSearch}
        setGlobalSearch={setGlobalSearch}
        onOpenDetail={openDetail}
        accountName={accountName}
        notifications={notifications}
        unreadCount={unreadNotifications.length}
        onMarkNotificationsRead={markNotificationsRead}
      />
      <main className="workspace" data-testid="workspace">
        {detail && currentDetailRecord ? (
          <DetailPage
            db={db}
            detail={detail}
            record={currentDetailRecord}
            accountName={accountName}
            onBack={() => setDetail(null)}
            onEdit={() => openForm(detail.collection, detail.id)}
            onDelete={() => deleteRecord(detail.collection, detail.id)}
            onOpenDetail={openDetail}
            onOpenForm={openForm}
            onConvertLead={convertLead}
            onUpdateStage={updateStage}
            onToggleTask={toggleTask}
            onUploadFiles={uploadFiles}
            onRemoveFile={removeFile}
          />
        ) : (
          <TabPage
            tab={activeTab}
            db={db}
            query={query}
            setQuery={setQuery}
            accountName={accountName}
            openDetail={openDetail}
            openForm={openForm}
            deleteRecord={deleteRecord}
            convertLead={convertLead}
            updateStage={updateStage}
            toggleTask={toggleTask}
            oppMode={oppMode}
            setOppMode={setOppMode}
            taskFilter={taskFilter}
            setTaskFilter={setTaskFilter}
            draggedOpportunity={draggedOpportunity}
            setDraggedOpportunity={setDraggedOpportunity}
            resetDemoData={resetDemoData}
            navigate={navigate}
            filters={filters}
            setFilterFor={setFilterFor}
            savedViews={savedViews}
            saveView={saveView}
            deleteView={deleteView}
            onOpenWizard={() => setWizard(createWizardState())}
            syncing={syncing}
            onSync={runSync}
          />
        )}
      </main>
      {modal ? (
        <RecordModal
          db={db}
          modal={modal}
          accountName={accountName}
          onClose={closeModal}
          onSave={saveRecord}
          updateField={updateField}
        />
      ) : null}
      {wizard ? (
        <OpportunityWizard
          db={db}
          wizard={wizard}
          setWizard={setWizard}
          onClose={() => setWizard(null)}
          onFinish={finishWizard}
        />
      ) : null}
      {syncing ? (
        <div className="sync-overlay" data-testid="sync-spinner" role="status" aria-live="polite">
          <div className="spinner" />
          <span>Syncing data...</span>
        </div>
      ) : null}
      <div className={`toast ${toast ? 'show' : ''}`} role="status" data-testid="toast">
        {toast}
      </div>
    </>
  );
}

function TabPage(props) {
  switch (props.tab) {
    case 'Home':
      return <HomePage {...props} />;
    case 'Leads':
      return <LeadsPage {...props} />;
    case 'Accounts':
      return <AccountsPage {...props} />;
    case 'Contacts':
      return <ContactsPage {...props} />;
    case 'Opportunities':
      return <OpportunitiesPage {...props} />;
    case 'Tasks':
      return <TasksPage {...props} />;
    case 'Reports':
      return <ReportsPage {...props} />;
    default:
      return <HomePage {...props} />;
  }
}

export default App;
