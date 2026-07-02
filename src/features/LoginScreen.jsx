import { useState } from 'react';
import { Button } from '../components/ui.jsx';

export default function LoginScreen({ onLogin }) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    if (username.trim().toLowerCase() === 'admin' && password === 'admin') {
      onLogin({ name: 'Demo Admin', username: username.trim(), loginAt: Date.now() });
      return;
    }
    setError('Use admin / admin for this demo org.');
  }

  return (
    <main className="login-screen" data-testid="login-screen">
      <section className="login-panel" aria-label="Login">
        <div className="login-cloud">
          <span>Sales</span>
        </div>
        <h1>Lightning Sales Console</h1>
        <p>Automation demo org</p>
        <form onSubmit={submit}>
          {error ? (
            <div className="form-error" role="alert" data-testid="login-error">
              {error}
            </div>
          ) : null}
          <label className="field">
            <span>Username</span>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              data-testid="login-username"
            />
          </label>
          <label className="field">
            <span>Password</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
              data-testid="login-password"
            />
          </label>
          <Button type="submit" variant="brand" testId="login-submit">
            Log In
          </Button>
        </form>
        <div className="demo-credentials">
          <span>Demo credentials</span>
          <strong>admin / admin</strong>
        </div>
      </section>
    </main>
  );
}
