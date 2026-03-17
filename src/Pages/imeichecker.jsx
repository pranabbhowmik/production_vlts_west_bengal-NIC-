import React, { useState } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .imei-root {
    min-height: 100vh;
    background: #ffffff;
    font-family: 'Inter', sans-serif;
    color: #1a1a1a;
    padding: 32px 16px;
  }

  .imei-header {
    max-width: 1100px;
    margin: 0 auto 28px;
    border-bottom: 2px solid #e5e7eb;
    padding-bottom: 20px;
  }

  .imei-header h1 {
    font-size: clamp(1.4rem, 4vw, 2rem);
    font-weight: 700;
    color: #111111;
    letter-spacing: -0.3px;
  }

  .imei-header h1 span {
    color: #16a34a;
  }

  .imei-header p {
    margin-top: 4px;
    font-size: 0.8rem;
    color: #6b7280;
  }

  .form-card {
    max-width: 1100px;
    margin: 0 auto 24px;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
    padding: 24px 20px;
    display: flex;
    gap: 16px;
    align-items: flex-end;
    flex-wrap: wrap;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 6px;
    flex: 1;
    min-width: 160px;
  }

  .field label {
    font-size: 0.75rem;
    font-weight: 600;
    color: #374151;
    letter-spacing: 0.3px;
    text-transform: uppercase;
  }

  .field input {
    background: #ffffff;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    padding: 9px 12px;
    color: #111111;
    font-family: 'Inter', sans-serif;
    font-size: 0.875rem;
    outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
    width: 100%;
  }

  .field input:focus {
    border-color: #16a34a;
    box-shadow: 0 0 0 3px rgba(22,163,74,0.12);
  }

  .field input::placeholder {
    color: #9ca3af;
  }

  .search-btn {
    background: #16a34a;
    color: #ffffff;
    border: none;
    border-radius: 8px;
    padding: 10px 28px;
    font-family: 'Inter', sans-serif;
    font-weight: 600;
    font-size: 0.9rem;
    cursor: pointer;
    transition: background 0.2s, transform 0.15s;
    white-space: nowrap;
    flex-shrink: 0;
    align-self: flex-end;
    height: 40px;
  }

  .search-btn:hover:not(:disabled) {
    background: #15803d;
    transform: translateY(-1px);
  }

  .search-btn:active:not(:disabled) {
    transform: translateY(0);
  }

  .search-btn:disabled {
    background: #86efac;
    cursor: not-allowed;
  }

  @media (max-width: 640px) {
    .imei-root { padding: 20px 12px; }
    .form-card { flex-direction: column; padding: 16px; }
    .field { min-width: 100%; }
    .search-btn { width: 100%; }
  }

  @media (max-width: 768px) {
    .form-card { gap: 12px; padding: 20px 16px; }
    .field { min-width: 100%; }
  }

  @media (max-width: 480px) {
    .imei-root { padding: 16px 8px; }
    .imei-header { padding-bottom: 16px; margin-bottom: 20px; }
    .form-card { padding: 16px 12px; gap: 8px; }
    .field input { padding: 8px 10px; font-size: 0.85rem; }
    .search-btn { padding: 12px 20px; font-size: 0.85rem; }
  }

  .table-wrapper {
    max-width: 1100px;
    margin: 0 auto;
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
    overflow: hidden;
  }

  .table-scroll {
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .table-meta {
    padding: 14px 20px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e5e7eb;
    background: #f9fafb;
    flex-wrap: wrap;
    gap: 8px;
  }

  @media (max-width: 640px) {
    .table-meta { padding: 12px 16px; justify-content: center; }
    .table-meta-title { font-size: 0.75rem; }
    .count-badge { font-size: 0.7rem; padding: 2px 8px; }
  }

  .table-meta-title {
    font-size: 0.78rem;
    font-weight: 600;
    color: #374151;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .count-badge {
    background: #dcfce7;
    color: #15803d;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 0.72rem;
    font-weight: 600;
    border: 1px solid #bbf7d0;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    min-width: 520px;
  }

  @media (max-width: 640px) {
    table { min-width: 100%; font-size: 0.8rem; }
    thead th { padding: 8px 10px; font-size: 0.65rem; }
    tbody td { padding: 8px 10px; font-size: 0.78rem; }
  }

  thead th {
    font-size: 0.72rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
    color: #6b7280;
    padding: 12px 16px;
    text-align: left;
    border-bottom: 1px solid #e5e7eb;
    background: #f9fafb;
    white-space: nowrap;
  }

  tbody tr {
    border-bottom: 1px solid #f3f4f6;
    transition: background 0.1s;
  }

  tbody tr:last-child { border-bottom: none; }
  tbody tr:hover { background: #f0fdf4; }

  tbody td {
    padding: 12px 16px;
    font-size: 0.84rem;
    color: #374151;
    vertical-align: middle;
  }

  .badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 5px;
    font-size: 0.72rem;
    font-weight: 600;
    background: #dcfce7;
    color: #15803d;
    border: 1px solid #bbf7d0;
  }

  .imei-val {
    color: #111111;
    font-weight: 500;
    font-size: 0.82rem;
    font-family: 'Courier New', monospace;
  }

  .row-num { color: #9ca3af; font-size: 0.78rem; }
  .time-val { color: #4b5563; font-size: 0.82rem; }

  .gap-val {
    font-size: 0.78rem;
    font-weight: 600;
    white-space: nowrap;
  }
  .gap-green { color: #15803d; background: #dcfce7; padding: 2px 8px; border-radius: 4px; border: 1px solid #bbf7d0; }
  .gap-orange { color: #b45309; background: #fef3c7; padding: 2px 8px; border-radius: 4px; border: 1px solid #fde68a; }
  .gap-red { color: #dc2626; background: #fef2f2; padding: 2px 8px; border-radius: 4px; border: 1px solid #fecaca; }
  .gap-none { color: #9ca3af; font-size: 0.78rem; }

  .empty-state {
    padding: 56px 20px;
    text-align: center;
    color: #9ca3af;
    font-size: 0.85rem;
  }

  @media (max-width: 640px) {
    .empty-state { padding: 40px 16px; font-size: 0.8rem; }
  }

  .empty-state svg {
    display: block;
    margin: 0 auto 12px;
  }

  .error-msg {
    max-width: 1100px;
    margin: 0 auto 16px;
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 8px;
    padding: 12px 16px;
    font-size: 0.83rem;
    color: #dc2626;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  @media (max-width: 640px) {
    .error-msg { margin: 0 0 16px; padding: 10px 12px; font-size: 0.8rem; }
  }

  .loading {
    padding: 56px 20px;
    text-align: center;
    font-size: 0.85rem;
    color: #16a34a;
  }

  @media (max-width: 640px) {
    .loading { padding: 40px 16px; font-size: 0.8rem; }
  }

  .spinner {
    width: 28px;
    height: 28px;
    border: 3px solid #dcfce7;
    border-top-color: #16a34a;
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
    margin: 0 auto 12px;
  }

  @keyframes spin { to { transform: rotate(360deg); } }
`;

function formatDateTime(dt) {
  if (!dt) return "—";
  try {
    return new Date(dt).toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
  } catch {
    return dt;
  }
}

function formatGap(prevTime, currTime) {
  if (!prevTime || !currTime) return null;

  // Make sure we always do later - earlier
  const prev = new Date(prevTime);
  const curr = new Date(currTime);

  if (isNaN(prev) || isNaN(curr)) return null;

  const diffMs = curr - prev; // corrected: current minus previous

  if (diffMs < 0) {
    // This should rarely happen in sorted data, but handle it gracefully
    return { label: "out of order", cls: "gap-red" };
  }

  const totalSec = Math.floor(diffMs / 1000);

  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  let label = "";
  if (hrs > 0) label += hrs + "h ";
  if (mins > 0 || hrs > 0) label += mins + "m ";
  label += secs + "s";

  // Color logic (assuming packets should arrive roughly every 30s or less)
  let cls;
  if (totalSec <= 30) {
    cls = "gap-green"; // on time / excellent
  } else if (totalSec <= 60) {
    cls = "gap-orange"; // mild delay
  } else {
    cls = "gap-red"; // significant gap / possible issue
  }

  return { label: label.trim(), cls };
}

function toLocalISO(dtLocal) {
  if (!dtLocal) return "";
  return dtLocal + ":00";
}

export default function IMEIChecker() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const defaultTo = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const twoHrAgo = new Date(now - 2 * 60 * 60 * 1000);
  const defaultFrom = `${twoHrAgo.getFullYear()}-${pad(twoHrAgo.getMonth() + 1)}-${pad(twoHrAgo.getDate())}T${pad(twoHrAgo.getHours())}:${pad(twoHrAgo.getMinutes())}`;

  const [fromDate, setFromDate] = useState(defaultFrom);
  const [toDate, setToDate] = useState(defaultTo);
  const [imei, setImei] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!fromDate || !toDate || !imei.trim()) {
      setError("Please fill in all fields.");
      return;
    }
    setError("");
    setLoading(true);
    setResults(null);

    const token = localStorage.getItem("accessToken") || "";
    const from = encodeURIComponent(toLocalISO(fromDate));
    const to = encodeURIComponent(toLocalISO(toDate));
    const url = `https://vltsfs.wb.gov.in/vflsapi/api/v1/packet/search?from_date=${from}&to_date=${to}&imei=${imei.trim()}`;

    try {
      const res = await fetch(url, { headers: { Authorization: token } });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const data = await res.json();

      let rows = [];
      if (Array.isArray(data)) {
        rows = data;
      } else if (data && Array.isArray(data.data)) {
        rows = data.data;
      } else if (data && Array.isArray(data.results)) {
        rows = data.results;
      } else if (data && typeof data === "object") {
        rows = [data];
      }

      // Sort rows by server_time to ensure chronological order for gaps
      rows.sort((a, b) => {
        const ta = new Date(a.server_time ?? a.serverTime ?? 0);
        const tb = new Date(b.server_time ?? b.serverTime ?? 0);
        return ta - tb;
      });

      setResults(rows);
    } catch (e) {
      setError(e.message || "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="imei-root">
        <div className="imei-header">
          <h1>
            IMEI <span>Packet</span> Checker
          </h1>
          <p>VLT SFS · Packet Search Interface</p>
        </div>

        <div className="form-card">
          <div className="field">
            <label>From Date</label>
            <input
              type="datetime-local"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label>To Date</label>
            <input
              type="datetime-local"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label>IMEI Number</label>
            <input
              type="text"
              placeholder="e.g. 868329080033263"
              value={imei}
              onChange={(e) => setImei(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
          </div>
          <button
            className="search-btn"
            onClick={handleSearch}
            disabled={loading}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {error && (
          <div className="error-msg">
            <span>⚠</span> {error}
          </div>
        )}

        <div className="table-wrapper">
          <div className="table-meta">
            <span className="table-meta-title">Packet Results</span>
            {results && (
              <span className="count-badge">
                {results.length} record{results.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {loading ? (
            <div className="loading">
              <div className="spinner"></div>
              Fetching packets...
            </div>
          ) : results === null ? (
            <div className="empty-state">
              <svg
                width="36"
                height="36"
                fill="none"
                stroke="#d1d5db"
                strokeWidth="1.5"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              Enter search criteria and click Search to view packets.
            </div>
          ) : results.length === 0 ? (
            <div className="empty-state">
              No packets found for the given criteria.
            </div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Packet Type</th>
                    <th>IMEI</th>
                    <th>Server Time</th>
                    <th>Created At</th>
                    <th>Time Gap</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((row, i) => {
                    const packetType =
                      row.packet_type ?? row.packetType ?? row.type ?? "—";
                    const imeiVal =
                      row.imei ?? row.IMEI ?? row.device_imei ?? "—";
                    const serverTime =
                      row.server_time ?? row.serverTime ?? null;
                    const createdAt = row.created_at ?? row.createdAt ?? null;
                    const prevServerTime =
                      i > 0
                        ? (results[i - 1].server_time ??
                          results[i - 1].serverTime ??
                          null)
                        : null;
                    const gap =
                      i > 0 ? formatGap(prevServerTime, serverTime) : null;
                    return (
                      <tr key={row.id ?? i}>
                        <td className="row-num">{i + 1}</td>
                        <td>
                          <span className="badge">{String(packetType)}</span>
                        </td>
                        <td className="imei-val">{String(imeiVal)}</td>
                        <td className="time-val">
                          {formatDateTime(serverTime)}
                        </td>
                        <td className="time-val">
                          {formatDateTime(createdAt)}
                        </td>
                        <td className="gap-val">
                          {gap ? (
                            <span className={gap.cls}>{gap.label}</span>
                          ) : (
                            <span className="gap-none">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
