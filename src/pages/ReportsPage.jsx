import { LEAD_STATUSES } from '../data/seed.js';
import { money } from '../lib/format.js';
import { MetricCard, PageHeader } from '../components/ui.jsx';

// Self-contained HTML for the embedded (iframe) commission calculator. Because
// the widget lives in a separate document, automation must switch into the frame
// (Playwright frameLocator / Selenium switchTo().frame) before touching its inputs.
const CALCULATOR_SRCDOC = `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 16px; color: #16325c; background: #fff; }
      h3 { margin: 0 0 12px; font-size: 15px; }
      label { display: block; font-size: 12px; font-weight: 600; margin: 10px 0 4px; }
      input { width: 100%; box-sizing: border-box; padding: 8px 10px; border: 1px solid #c9c9c9; border-radius: 6px; font-size: 13px; }
      button { margin-top: 14px; width: 100%; padding: 9px; border: none; border-radius: 6px; background: #0176d3; color: #fff; font-weight: 600; cursor: pointer; }
      .result { margin-top: 14px; padding: 12px; background: #eef4fb; border-radius: 6px; font-size: 14px; }
      .result strong { font-size: 20px; display: block; margin-top: 4px; color: #0b5cab; }
    </style>
  </head>
  <body>
    <h3>Commission Calculator</h3>
    <label for="amount">Deal Amount ($)</label>
    <input id="amount" type="number" value="100000" data-testid="calc-amount" />
    <label for="rate">Commission Rate (%)</label>
    <input id="rate" type="number" value="8" data-testid="calc-rate" />
    <button id="compute" data-testid="calc-compute">Calculate</button>
    <div class="result">
      Estimated commission:
      <strong id="result" data-testid="calc-result">$0</strong>
    </div>
    <script>
      function calculate() {
        var amount = Number(document.getElementById('amount').value) || 0;
        var rate = Number(document.getElementById('rate').value) || 0;
        var commission = Math.round(amount * rate / 100);
        document.getElementById('result').textContent = '$' + commission.toLocaleString('en-US');
      }
      document.getElementById('compute').addEventListener('click', calculate);
      calculate();
    </script>
  </body>
</html>`;

export default function ReportsPage({ db }) {
  const closedWon = db.opportunities.filter((opp) => opp.stage === 'Closed Won');
  const winRate = Math.round((closedWon.length / Math.max(1, db.opportunities.length)) * 100);
  const weighted = db.opportunities
    .filter((opp) => !opp.stage.startsWith('Closed'))
    .reduce((sum, opp) => sum + Number(opp.amount || 0) * (Number(opp.probability || 0) / 100), 0);
  const byAccount = db.accounts
    .map((account) => ({
      name: account.name,
      total: db.opportunities.filter((opp) => opp.accountId === account.id).reduce((sum, opp) => sum + Number(opp.amount || 0), 0)
    }))
    .filter((row) => row.total)
    .sort((left, right) => right.total - left.total);
  const maxAccount = Math.max(1, ...byAccount.map((row) => row.total));
  const byLeadStatus = LEAD_STATUSES.map((status) => ({ status, count: db.leads.filter((lead) => lead.status === status).length }));
  const maxLead = Math.max(1, ...byLeadStatus.map((row) => row.count));

  return (
    <div data-testid="reports-page">
      <PageHeader tab="Reports" title="Reports" subtitle="Sales analytics" />
      <section className="metrics-grid">
        <MetricCard label="Win Rate" value={`${winRate}%`} detail={`${closedWon.length} of ${db.opportunities.length} deals`} />
        <MetricCard label="Weighted Pipeline" value={money(Math.round(weighted))} detail="Probability adjusted" />
        <MetricCard
          label="Average Deal Size"
          value={money(Math.round(db.opportunities.reduce((sum, opp) => sum + Number(opp.amount || 0), 0) / Math.max(1, db.opportunities.length)))}
          detail="Across all opportunities"
        />
        <MetricCard label="Qualified Leads" value={db.leads.filter((lead) => lead.status === 'Qualified').length} detail="Ready to convert" tone="success" />
      </section>
      <section className="home-layout">
        <article className="panel">
          <div className="panel-heading"><h2>Revenue by Account</h2></div>
          <div className="bar-list">
            {byAccount.map((row) => (
              <div className="bar-row" key={row.name}>
                <span>{row.name}</span>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(row.total / maxAccount) * 100}%` }} /></div>
                <strong>{money(row.total)}</strong>
              </div>
            ))}
          </div>
        </article>
        <article className="panel">
          <div className="panel-heading"><h2>Leads by Status</h2></div>
          <div className="bar-list">
            {byLeadStatus.map((row) => (
              <div className="bar-row" key={row.status}>
                <span>{row.status}</span>
                <div className="bar-track"><div className="bar-fill accent" style={{ width: `${(row.count / maxLead) * 100}%` }} /></div>
                <strong>{row.count}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <h2>Commission Calculator</h2>
          <span className="panel-hint">Embedded via iframe</span>
        </div>
        <iframe
          className="calculator-frame"
          title="Commission Calculator"
          srcDoc={CALCULATOR_SRCDOC}
          data-testid="calculator-frame"
        />
      </section>
    </div>
  );
}
