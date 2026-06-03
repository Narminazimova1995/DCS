<template>
  <div class="admin-page">

    <div class="page-header">
      <div class="left-side">
        <div class="page-title">
          <div class="title-icon">✈</div>
          <div>
            <h1>Flight Monitor</h1>
            <span class="subtitle">{{ flights.length }} flight{{ flights.length !== 1 ? 's' : '' }} scheduled</span>
          </div>
        </div>

        <div class="date-nav">
          <button class="nav-btn prev" @click="shiftDate(-1)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>

          <div class="date-display" @click="openPicker">
            <span class="date-weekday">{{ weekday }}</span>
            <span class="date-day">{{ day }}</span>
            <div class="date-right">
              <span class="date-month">{{ month }}</span>
              <span class="date-year">{{ year }}</span>
            </div>
            <input ref="pickerRef" type="date" v-model="selectedDate" class="date-input-hidden" />
          </div>

          <button class="nav-btn next" @click="shiftDate(1)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </div>
    </div>

    <div v-if="loading" class="state-wrap">
      <div class="spinner"></div>
      <p>Fetching flights...</p>
    </div>

    <div v-else-if="error" class="state-wrap error-state">
      <div class="state-icon">⚠</div>
      <p>{{ error }}</p>
    </div>

    <div v-else-if="flights.length === 0" class="state-wrap">
      <div class="state-icon">🛬</div>
      <p>No flights found for this date.</p>
    </div>

    <div v-else class="table-container">
      <table class="flights-table">
        <thead>
          <tr>
            <th>Flight</th>
            <th>Route</th>
            <th>Date</th>
            <th>STD</th>
            <th>FCT</th>
            <th>ARR</th>
            <th>Aircraft</th>
            <th>Reg</th>
            <th>Terminal</th>
            <th>Gate</th>
            <th>Crew</th>
            <th>PAX <small>A / C / I</small></th>
            <th>Boarded</th>
            <th>Baggage</th>
            <th>Docs</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in flights" :key="f.id" class="flight-row" :class="{ selected: activeFlight?.id === f.id }" @click="selectFlight(f)">
            <td>
              <div class="flt-cell">
                <span class="airline-code">{{ f.aln }}</span>
                <span class="flt-num">{{ f.flt }}</span>
              </div>
            </td>
            <td>
              <div class="route-cell">
                <span class="iata">{{ f.origin }}</span>
                <span class="arrow-icon">→</span>
                <span class="iata">{{ f.dest }}</span>
              </div>
            </td>
            <td class="mono">{{ f.date }}</td>
            <td class="mono time-cell">{{ f.time }}</td>
            <td class="mono time-cell fct">{{ f.fcT_TIME }}</td>
            <td class="mono time-cell">{{ f.arV_TIME }}</td>
            <td><span class="ac-badge">{{ f.ac_type }}</span></td>
            <td class="mono reg">{{ f.ac_reg }}</td>
            <td><span class="terminal-badge">{{ f.terminal }}</span></td>
            <td class="gate">{{ f.gate }}</td>
            <td class="center">
              <span class="crew-pill">{{ (f.crew || 0) + (f.cabin || 0) }}</span>
            </td>
            <td class="center pax-cell">
              <span class="adult">{{ f.adult }}</span>
              <span class="sep">/</span>
              <span class="child-n">{{ f.child }}</span>
              <span class="sep">/</span>
              <span class="infant">{{ f.infant }}</span>
            </td>
            <td class="center">
              <div class="board-wrap">
                <div class="board-nums">
                  <span class="boarded-num">{{ f.boarded }}</span>
                  <span class="total-denom">/{{ f.total }}</span>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" :style="{ width: boardedPct(f) + '%' }"></div>
                </div>
                <span class="pct-label">{{ boardedPct(f) }}%</span>
              </div>
            </td>
            <td class="center mono">
              <span class="bag-kg">{{ f.baG_KG }}<small> kg</small></span>
            </td>
            <td>
              <div class="docs-row">
                <span class="doc-tag" :class="f.pim ? 'on' : 'off'">
                  <span class="doc-dot"></span>PIM
                </span>
                <span class="doc-tag" :class="f.psm ? 'on' : 'off'">
                  <span class="doc-dot"></span>PSM
                </span>
                <span class="doc-tag" :class="f.ldm ? 'on' : 'off'">
                  <span class="doc-dot"></span>LDM
                </span>
                <span class="doc-tag" :class="f.mvt ? 'on' : 'off'">
                  <span class="doc-dot"></span>MVT
                </span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import adminService from '@/services/adminService'

export default {
  name: 'AdminFlights',
  data() {
    const today = new Date().toISOString().slice(0, 10)
    return {
      selectedDate: today,
      flights: [],
      loading: false,
      error: null,
      activeFlight: null,
    }
  },
  computed: {
    parsedDate() {
      if (!this.selectedDate) return new Date()
      const [yyyy, mm, dd] = this.selectedDate.split('-').map(Number)
      return new Date(yyyy, mm - 1, dd)
    },
    weekday() {
      return this.parsedDate.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase()
    },
    day() {
      return this.parsedDate.toLocaleDateString('en-GB', { day: '2-digit' })
    },
    month() {
      return this.parsedDate.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase()
    },
    year() {
      return this.parsedDate.getFullYear()
    },
  },
  watch: {
    selectedDate() {
      this.fetchFlights()
    },
  },
  methods: {
    boardedPct(f) {
      const total = parseInt(f.total) || 0
      const boarded = parseInt(f.boarded) || 0
      if (!total) return 0
      return Math.min(100, Math.round((boarded / total) * 100))
    },
    selectFlight(f) {
      this.activeFlight = f
      localStorage.setItem('adminSelectedFlight', JSON.stringify(f))
    },
    openPicker() {
      this.$refs.pickerRef.showPicker?.() || this.$refs.pickerRef.click()
    },
    shiftDate(days) {
      const d = new Date(this.selectedDate + 'T00:00:00')
      d.setDate(d.getDate() + days)
      const yyyy = d.getFullYear()
      const mm = String(d.getMonth() + 1).padStart(2, '0')
      const dd = String(d.getDate()).padStart(2, '0')
      this.selectedDate = `${yyyy}-${mm}-${dd}`
    },
    async fetchFlights() {
      this.loading = true
      this.error = null
      this.flights = []
      try {
        const res = await adminService.getFlights(this.selectedDate)
        if (res.data.success) {
          this.flights = res.data.data
        } else {
          this.error = res.data.message || 'API returned unsuccessful response.'
        }
      } catch (err) {
        this.error = err.response?.data?.message || err.message || 'Failed to fetch flights.'
      } finally {
        this.loading = false
      }
    },
  },
  mounted() {
    this.fetchFlights()
  },
}
</script>

<style scoped>
.admin-page {
  min-height: 100vh;
  background: #eef2f7;
  padding: 90px 28px 48px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* ── Header ── */
.page-header {
  display: flex;
  align-items: flex-start;
  margin-bottom: 28px;
}

.left-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 14px;
}

.title-icon {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  background: linear-gradient(135deg, #1d4ed8, #1e3a8a);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  box-shadow: 0 6px 18px rgba(29,78,216,0.35);
}

h1 {
  font-size: 1.6rem;
  font-weight: 800;
  color: #0f172a;
  margin: 0;
  line-height: 1.2;
}

.subtitle {
  font-size: 0.85rem;
  color: #64748b;
  font-weight: 500;
}

/* ── Date Nav ── */
.date-nav {
  display: inline-flex;
  align-items: center;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  box-shadow: 0 2px 14px rgba(0,0,0,0.08);
  overflow: hidden;
}

.nav-btn {
  width: 40px;
  height: 68px;
  border: none;
  background: transparent;
  color: #93c5fd;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.18s, color 0.18s, transform 0.12s;
}

.nav-btn:hover {
  background: #eff6ff;
  color: #1d4ed8;
}

.nav-btn:active { transform: scale(0.85); }
.nav-btn.prev { border-radius: 16px 0 0 16px; }
.nav-btn.next { border-radius: 0 16px 16px 0; }

.date-display {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 18px;
  border-left: 1px solid #e2e8f0;
  border-right: 1px solid #e2e8f0;
  height: 68px;
  cursor: pointer;
  position: relative;
  transition: background 0.18s;
}

.date-display:hover {
  background: #f8faff;
}

.date-weekday {
  font-size: 0.68rem;
  font-weight: 800;
  color: #1d4ed8;
  background: #dbeafe;
  border-radius: 6px;
  padding: 3px 7px;
  letter-spacing: 0.06em;
  line-height: 1;
}

.date-day {
  font-size: 2rem;
  font-weight: 900;
  color: #0f172a;
  line-height: 1;
  letter-spacing: -0.02em;
}

.date-right {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.date-month {
  font-size: 0.85rem;
  font-weight: 800;
  color: #1d4ed8;
  letter-spacing: 0.05em;
  line-height: 1;
}

.date-year {
  font-size: 0.78rem;
  font-weight: 600;
  color: #94a3b8;
  line-height: 1;
}

.date-input-hidden {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
  pointer-events: none;
}

/* ── States ── */
.state-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 80px 20px;
  color: #64748b;
  font-size: 1rem;
  font-weight: 500;
}

.state-icon { font-size: 2.5rem; }
.error-state { color: #dc2626; }

.spinner {
  width: 38px;
  height: 38px;
  border: 3px solid #e2e8f0;
  border-top-color: #2563eb;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin { to { transform: rotate(360deg); } }

/* ── Table ── */
.table-container {
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 4px 30px rgba(0,0,0,0.08);
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.flights-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1150px;
}

.flights-table thead tr {
  background: linear-gradient(90deg, #0f2d6e 0%, #1d4ed8 100%);
}

.flights-table th {
  padding: 16px 16px;
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: rgba(255,255,255,0.85);
  white-space: nowrap;
  text-align: left;
}

.flights-table th small {
  font-size: 0.72rem;
  opacity: 0.65;
  font-weight: 500;
}

.flights-table td {
  padding: 14px 16px;
  font-size: 1rem;
  color: #334155;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.flight-row { cursor: pointer; }

.flight-row:last-child td { border-bottom: none; }

.flight-row:nth-child(even) td { background: #fafbff; }

.flight-row:hover td { background: #eff6ff !important; }

.flight-row.selected td {
  background: #dbeafe !important;
  border-top: 1px solid #93c5fd;
  border-bottom: 1px solid #93c5fd;
}

.flight-row.selected td:first-child {
  border-left: 3px solid #1d4ed8;
}

/* ── Flight cell ── */
.flt-cell {
  display: flex;
  align-items: center;
  gap: 6px;
}

.airline-code {
  font-size: 1.3rem;
  font-weight: 900;
  color: #1e3a8a;
  letter-spacing: 0.02em;
  background: #dbeafe;
  border-radius: 8px;
  padding: 4px 10px;
  line-height: 1.3;
}

.flt-num {
  font-weight: 800;
  font-size: 1.2rem;
  color: #0f172a;
  letter-spacing: 0.03em;
}

/* ── Route ── */
.route-cell {
  display: flex;
  align-items: center;
  gap: 5px;
  font-weight: 700;
}

.iata {
  font-size: 1.1rem;
  color: #0f172a;
  letter-spacing: 0.04em;
}

.arrow-icon {
  color: #93c5fd;
  font-size: 0.9rem;
}

/* ── Time ── */
.mono {
  font-family: 'Consolas', 'Courier New', monospace;
  font-size: 0.98rem;
}

.time-cell {
  color: #1e40af;
  font-weight: 700;
  font-size: 1.05rem;
}

.fct { color: #047857; }

/* ── Badges ── */
.ac-badge {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 3px 10px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #475569;
}

.reg {
  color: #6d28d9;
  font-weight: 700;
  font-size: 0.84rem;
}

.terminal-badge {
  background: linear-gradient(135deg, #7c3aed, #5b21b6);
  color: #fff;
  border-radius: 8px;
  padding: 3px 10px;
  font-size: 0.8rem;
  font-weight: 700;
  box-shadow: 0 2px 6px rgba(124,58,237,0.3);
}

.gate {
  font-weight: 800;
  color: #0f172a;
  font-size: 0.95rem;
}

.center { text-align: center; }

.crew-pill {
  display: inline-block;
  background: #fef3c7;
  color: #92400e;
  border: 1px solid #fde68a;
  border-radius: 20px;
  padding: 2px 12px;
  font-weight: 700;
  font-size: 0.85rem;
}

/* ── PAX ── */
.pax-cell { font-weight: 700; font-size: 1.05rem; }
.adult { color: #1d4ed8; }
.child-n { color: #059669; }
.infant { color: #dc2626; }
.sep { color: #cbd5e1; margin: 0 2px; font-weight: 400; }

/* ── Boarded ── */
.board-wrap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
}

.board-nums { display: flex; align-items: baseline; gap: 1px; }

.boarded-num {
  font-weight: 900;
  font-size: 1.15rem;
  color: #059669;
  line-height: 1;
}

.total-denom {
  font-size: 0.75rem;
  color: #94a3b8;
}

.progress-bar {
  width: 60px;
  height: 5px;
  background: #e2e8f0;
  border-radius: 99px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #34d399, #059669);
  border-radius: 99px;
  transition: width 0.5s ease;
}

.pct-label {
  font-size: 0.7rem;
  font-weight: 700;
  color: #059669;
}

/* ── Baggage ── */
.bag-kg {
  font-weight: 700;
  font-size: 0.92rem;
  color: #0f172a;
}

.bag-kg small {
  font-size: 0.72rem;
  color: #94a3b8;
  font-weight: 400;
}

/* ── Docs ── */
.docs-row {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.doc-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.82rem;
  font-weight: 800;
  padding: 5px 9px;
  border-radius: 7px;
  letter-spacing: 0.05em;
  font-family: 'Segoe UI', sans-serif;
}

.doc-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.doc-tag.on {
  background: #dcfce7;
  color: #15803d;
  border: 1px solid #86efac;
}

.doc-tag.on .doc-dot {
  background: #16a34a;
  box-shadow: 0 0 4px #16a34a;
}

.doc-tag.off {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fca5a5;
}

.doc-tag.off .doc-dot {
  background: #ef4444;
}
</style>
