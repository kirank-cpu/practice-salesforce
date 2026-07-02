# Lightning Sales Console Demo

React + Vite app that mimics Salesforce Lightning Experience patterns as a
practice target for UI automation. Every interactive element exposes a stable
`data-testid`.

## Run

```bash
npm install
npm run dev
```

Open `http://127.0.0.1:5173/`.

## Project structure

```
.
├── index.html            # Vite entry
├── vite.config.js
├── playwright.config.js  # boots the dev server for e2e
├── src/
│   ├── main.jsx          # React root + web-component registration
│   ├── App.jsx           # root component: state, handlers, tab routing
│   ├── icons.jsx         # inline SVG icon set
│   ├── webcomponents.js  # <quick-note-widget> (Shadow DOM)
│   ├── data/
│   │   └── seed.js       # demo data, picklists, filter operators
│   ├── lib/              # framework-free logic
│   │   ├── format.js     # money/date/id/display helpers + storage
│   │   ├── config.js     # object metadata, form definitions, wizard state
│   │   └── filters.js    # list filtering, notifications, search suggestions
│   ├── components/
│   │   └── ui.jsx        # shared presentational primitives
│   ├── features/         # self-contained interactive widgets
│   │   ├── LoginScreen.jsx  TopBar.jsx  ListFilter.jsx
│   │   ├── ActivityTimeline.jsx  FilesPanel.jsx
│   │   └── OpportunityWizard.jsx  RecordModal.jsx
│   ├── pages/            # one module per tab + DetailPage
│   └── styles/           # CSS split by concern, composed via index.css
├── tests/                # Playwright specs (smoke + advanced)
└── legacy/               # superseded single-file vanilla-JS versions
```

Login:

- Username: `admin`
- Password: `admin`

## Verify

```bash
npm run build
npm run test:e2e     # boots the dev server automatically, runs all specs
npm run test:smoke   # smoke spec only
```

`test:e2e` uses `playwright.config.js`, which starts (or reuses) the Vite dev
server on `http://127.0.0.1:5173`. On a fresh machine install browsers first with
`npx playwright install chromium`.

## Useful Automation Selectors

All interactive elements expose stable `data-testid` attributes.

### Core

- Login: `login-username`, `login-password`, `login-submit`
- Navigation: `nav-home`, `nav-leads`, `nav-accounts`, `nav-contacts`, `nav-opportunities`, `nav-tasks`, `nav-reports`
- Search: `global-search`, `list-search`
- Create buttons: `new-lead-button`, `new-account-button`, `new-contact-button`, `new-opportunity-button`, `new-task-button`
- Modal: `field-lastName`, `field-company`, `field-email`, `modal-save`, `modal-cancel`
- Opportunity board: `opportunity-kanban`, `toggle-opportunity-view`, `stage-column-prospecting`
- Tasks: `task-filter`, `toggle-task-{id}`

### Global search typeahead

- `global-search` — type to reveal a live suggestion dropdown (`ArrowUp` / `ArrowDown` / `Enter` supported)
- `global-search-results`, `search-result-{id}`, `global-search-empty`

### Notifications

- `topbar-notifications` (bell) → `notifications-panel`
- `notification-count` (unread badge), `notification-{id}`, `notifications-close`, `notifications-empty`

### Dynamic filter builder (per list page)

- `filter-toggle` opens `filter-builder`
- `filter-logic` (AND / OR)
- `filter-add-condition`; each row `filter-condition-{i}` has `filter-field-{i}`, `filter-operator-{i}`, `filter-value-{i}`, `filter-remove-{i}`
- `filter-apply`, `filter-clear`, `filter-clear-inline`
- Saved views: `filter-view-name`, `filter-save-view`, `filter-view-select`

### Guided opportunity wizard (multi-step + async save)

- Open with `opportunity-wizard-button` → `opportunity-wizard`
- Steps: `wizard-progress`, `wizard-step-1|2|3`, panels `wizard-panel-account|details|review`
- Step 1: `wizard-account-existing`, `wizard-account-new`, `wizard-account`, `wizard-new-account`
- Step 2: `wizard-name`, `wizard-amount`, `wizard-stage`, `wizard-close-date`, `wizard-next-step`
- Nav: `wizard-back`, `wizard-next`, `wizard-finish` (shows `wizard-saving` spinner), `wizard-cancel`, `wizard-close`

### File upload (record detail "Files" related list)

- `files-panel`, `file-upload-button`, hidden `file-upload-input` (use `setInputFiles`)
- `file-item-{id}`, `file-remove-{id}`

### Async loading

- `home-sync-button` triggers a `sync-spinner` overlay, then a `Data synced` toast

### Hard-locator challenges

- **iframe** (Reports tab): `calculator-frame`; inside the frame `calc-amount`, `calc-rate`, `calc-compute`, `calc-result` (switch frames first)
- **Shadow DOM** (Home tab): host `shadow-note-widget`; inside its open shadow root `shadow-note-input`, `shadow-note-add`, `shadow-note-list`, `shadow-note-{id}`, `shadow-note-remove-{id}`
