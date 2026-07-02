import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../icons.jsx';
import { NAV_ITEMS, OBJECTS } from '../data/seed.js';
import { initials } from '../lib/format.js';
import { COLLECTION_TO_TAB } from '../lib/config.js';
import { buildSuggestions } from '../lib/filters.js';
import { IconButton, ObjectIcon } from '../components/ui.jsx';

export default function TopBar({
  user,
  db,
  activeTab,
  onNavigate,
  onLogout,
  onGlobalSearch,
  globalSearch,
  setGlobalSearch,
  onOpenDetail,
  accountName,
  notifications,
  unreadCount,
  onMarkNotificationsRead
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const searchRef = useRef(null);

  const suggestions = useMemo(
    () => buildSuggestions(db, accountName, globalSearch),
    [db, accountName, globalSearch]
  );

  useEffect(() => {
    setHighlight(0);
  }, [globalSearch]);

  useEffect(() => {
    function onClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) setSearchOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  function chooseSuggestion(suggestion) {
    setSearchOpen(false);
    setGlobalSearch('');
    onOpenDetail(suggestion.collection, suggestion.id);
  }

  function onSearchKeyDown(event) {
    if (!searchOpen || !suggestions.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlight((index) => (index + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlight((index) => (index - 1 + suggestions.length) % suggestions.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      chooseSuggestion(suggestions[highlight]);
    } else if (event.key === 'Escape') {
      setSearchOpen(false);
    }
  }

  function toggleNotifications() {
    setNotificationsOpen((open) => {
      const next = !open;
      if (next) onMarkNotificationsRead();
      return next;
    });
  }

  return (
    <header className="topbar" data-testid="app-shell">
      <div className="topbar-left">
        <button className="launcher" aria-label="App Launcher" title="App Launcher" data-testid="app-launcher">
          <Icon name="appLauncher" size={20} />
        </button>
        <button className="app-name" onClick={() => onNavigate('Home')} data-testid="app-name">
          <span className="app-logo">S</span>
          <span>Sales</span>
          <Icon name="chevronDown" size={14} />
        </button>
      </div>
      <div className="global-search-wrap" ref={searchRef}>
        <form
          className="global-search"
          onSubmit={(event) => {
            setSearchOpen(false);
            onGlobalSearch(event);
          }}
        >
          <Icon name="search" size={17} />
          <input
            value={globalSearch}
            onChange={(event) => {
              setGlobalSearch(event.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={onSearchKeyDown}
            placeholder="Search Leads, Accounts, Contacts, Opportunities..."
            aria-label="Global Search"
            role="combobox"
            aria-expanded={searchOpen && suggestions.length > 0}
            aria-controls="global-search-results"
            data-testid="global-search"
          />
        </form>
        {searchOpen && globalSearch.trim() ? (
          <ul className="search-results" id="global-search-results" role="listbox" data-testid="global-search-results">
            {suggestions.length ? (
              suggestions.map((suggestion, index) => (
                <li key={`${suggestion.collection}-${suggestion.id}`} role="option" aria-selected={index === highlight}>
                  <button
                    type="button"
                    className={`search-result ${index === highlight ? 'active' : ''}`}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => chooseSuggestion(suggestion)}
                    onMouseEnter={() => setHighlight(index)}
                    data-testid={`search-result-${suggestion.id}`}
                  >
                    <ObjectIcon collection={suggestion.collection} size="sm" />
                    <span className="search-result-text">
                      <strong>{suggestion.label}</strong>
                      <small>{OBJECTS[COLLECTION_TO_TAB[suggestion.collection]]?.label} - {suggestion.sub || 'None'}</small>
                    </span>
                  </button>
                </li>
              ))
            ) : (
              <li className="search-empty" data-testid="global-search-empty">
                No results for &quot;{globalSearch}&quot;
              </li>
            )}
          </ul>
        ) : null}
      </div>
      <div className="topbar-actions">
        <IconButton label="New Lead" icon="add" onClick={() => onNavigate('Leads', { quickCreate: 'leads' })} testId="topbar-new-lead" />
        <IconButton label="Help" icon="chart" testId="topbar-help" />
        <IconButton label="Setup" icon="gear" testId="topbar-setup" />
        <div className="notifications-wrap">
          <button
            className="icon-button neutral notifications-button"
            type="button"
            aria-label="Notifications"
            title="Notifications"
            aria-expanded={notificationsOpen}
            onClick={toggleNotifications}
            data-testid="topbar-notifications"
          >
            <Icon name="bell" size={17} />
            {unreadCount > 0 ? (
              <span className="notification-count" data-testid="notification-count">
                {unreadCount}
              </span>
            ) : null}
          </button>
          {notificationsOpen ? (
            <div className="notifications-panel" data-testid="notifications-panel">
              <div className="notifications-heading">
                <strong>Notifications</strong>
                <button
                  type="button"
                  className="text-link"
                  onClick={() => setNotificationsOpen(false)}
                  data-testid="notifications-close"
                >
                  Close
                </button>
              </div>
              {notifications.length ? (
                <ul className="notifications-list">
                  {notifications.map((item) => (
                    <li key={item.id} className={`notification-item ${item.tone}`} data-testid={`notification-${item.id}`}>
                      <Icon name={item.icon} size={16} />
                      <div>
                        <strong>{item.title}</strong>
                        <span>{item.body}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="notifications-empty" data-testid="notifications-empty">
                  You&apos;re all caught up.
                </p>
              )}
            </div>
          ) : null}
        </div>
        <button className="user-menu" title={user.name} data-testid="user-menu">
          <span>{initials(user.name)}</span>
        </button>
        <button className="logout" onClick={onLogout} data-testid="logout-button">
          Log Out
        </button>
      </div>
      <nav className="nav-tabs" aria-label="Primary Navigation">
        {NAV_ITEMS.map((item) => (
          <button
            key={item}
            className={activeTab === item ? 'active' : ''}
            onClick={() => onNavigate(item)}
            data-testid={`nav-${item.toLowerCase()}`}
          >
            {item}
          </button>
        ))}
      </nav>
    </header>
  );
}
