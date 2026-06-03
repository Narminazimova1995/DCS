<template>
  <div class="print-wrapper" style="padding:16px;">
    <div id="printTable">

      <!-- firsttable: sol -->
      <table class="table table-bordered" style="width:70%;float:left;text-align:left;">
        <tbody>
          <tr><td style="text-align:left;width:50%">PASSENGER LIST</td></tr>
          <tr><td style="text-align:left;width:50%">GYD/{{ flight.dest }}</td></tr>
        </tbody>
      </table>

      <!-- firsttable2: sağ -->
      <table class="table table-bordered text-center" style="width:30%;float:left;">
        <tbody>
          <tr><td style="text-align:right;width:50%">{{ fullday }}</td></tr>
          <tr><td style="text-align:right;width:50%">{{ flight.aln }}{{ flight.flt }} {{ formattedDate }}</td></tr>
        </tbody>
      </table>

      <!-- secondtable: əsas siyahı -->
      <table class="table table-bordered text-center" style="width:100%;margin-top:40px;">
        <thead>
          <tr>
            <th>Reg</th>
            <th style="text-align:left">PAX</th>
            <th>Type</th>
            <th>Seat</th>
            <th>BAG</th>
            <th style="text-align:left">BAG Tag</th>
            <th>STS</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(p, i) in passengers" :key="i">
            <td style="text-align:center;vertical-align:top;">{{ p.reG_no }}</td>
            <td style="text-align:left;vertical-align:top;width:10%;">{{ p.pax }}</td>
            <td style="text-align:center;vertical-align:top;width:10%;">{{ p.paX_type }}</td>
            <td style="text-align:center;vertical-align:top;width:7%;">{{ p.seat }}</td>
            <td style="text-align:center;vertical-align:top;width:10%;">{{ p.bagkg }}</td>
            <td style="text-align:left;vertical-align:top;width:25%;">{{ p.bagtag }}</td>
            <td style="text-align:center;vertical-align:top;">{{ p.sts }}</td>
          </tr>
        </tbody>
      </table>

      <!-- totaladl -->
      <table class="table table-bordered" style="text-align:left;margin-top:15px;width:auto;">
        <tbody>
          <tr><td style="text-align:left;">TOTAL ADL</td><td style="text-align:left;"> :{{ totalAdl }}</td></tr>
        </tbody>
      </table>
      <!-- totalchd -->
      <table class="table table-bordered" style="text-align:left;width:auto;">
        <tbody>
          <tr><td style="text-align:left;">TOTAL CHD</td><td style="text-align:left;"> :{{ totalChd }}</td></tr>
        </tbody>
      </table>
      <!-- totalinf -->
      <table class="table table-bordered" style="text-align:left;width:auto;">
        <tbody>
          <tr><td style="text-align:left;">TOTAL INF</td><td style="text-align:left;"> :{{ totalInf }}</td></tr>
        </tbody>
      </table>
      <!-- totalpax -->
      <table class="table table-bordered" style="text-align:left;width:auto;">
        <tbody>
          <tr><td style="text-align:left;">TOTAL PAX</td><td style="text-align:left;"> :{{ totalPax }}</td></tr>
        </tbody>
      </table>
      <!-- totalpcs -->
      <table class="table table-bordered" style="text-align:left;margin-top:15px;width:auto;">
        <tbody>
          <tr><td style="text-align:left;">TOTAL PCS</td><td style="text-align:left;"> :{{ totalPcs }}</td></tr>
        </tbody>
      </table>
      <!-- totalkg -->
      <table class="table table-bordered" style="text-align:left;width:auto;">
        <tbody>
          <tr><td style="text-align:left;">TOTAL KG</td><td style="text-align:left;"> :{{ totalKg }}</td></tr>
        </tbody>
      </table>

      <table class="table table-bordered" style="text-align:left;margin-top:15px;width:auto;">
        <tbody>
          <tr><td style="text-align:left;">Y CLASS</td><td style="text-align:left;"> :{{ header.y_qty }}</td></tr>
          <tr><td style="text-align:left;">C CLASS</td><td style="text-align:left;"> :{{ header.c_qty }}</td></tr>
          <tr><td style="text-align:left;">MALE</td><td style="text-align:left;"> :{{ header.m_qty }}</td></tr>
          <tr><td style="text-align:left;">FEMALE</td><td style="text-align:left;"> :{{ header.f_qty }}</td></tr>
        </tbody>
      </table>

      <!-- zones -->
      <table class="table table-bordered" style="text-align:left;margin-top:15px;width:auto;">
        <tbody>
          <tr v-for="(z, i) in zones.filter(z => z.tip === 2)" :key="i">
            <td style="text-align:left;">ZONE {{ z.name }}</td>
            <td style="text-align:left;"> :{{ z.say }}</td>
          </tr>
        </tbody>
      </table>

    </div>
  </div>
</template>

<script>
import agentService from '@/services/agentService'

export default {
  name: 'PrintManifest',
  data() {
    return {
      flight: {},
      passengers: [],
      header: {},
      zones: [],
      total: {},
      fullday: '',
    }
  },
  computed: {
    formattedDate() {
      if (!this.flight.date) return ''
      const months = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
      const d = new Date(this.flight.date)
      let formatted = d.getDate() + months[d.getMonth()].toLowerCase() + d.getFullYear().toString().substr(2, 2)
      if (formatted.length < 7) formatted = '0' + formatted
      return formatted
    },
    totalAdl() { return this.total.chK_ADULT ?? 0 },
    totalChd() { return this.total.chK_CHILD ?? 0 },
    totalInf() { return this.total.chK_INFANT ?? 0 },
    totalPax() { return this.total.paX_TOTAL ?? 0 },
    totalPcs() { return this.total.baG_PCS ?? 0 },
    totalKg()  { return this.total.baG_KG ?? 0 },
  },
  methods: {
    printManifest() {
      const el = document.getElementById('printTable')
      const win = window.open('')
      win.document.write(el.outerHTML)
    },
    async loadManifest() {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      const userId = user.id || 0
      const dateAndFltno = `${this.flight.aln}${this.flight.flt} ${this.formattedDate}`

      const [manifestRes, headerRes] = await Promise.all([
        agentService.getmanifest(dateAndFltno, userId),
        agentService.getmanifestheader(this.flight.id)
      ])

      this.passengers = manifestRes.data.data || []
      this.header = (headerRes.data.data.header || [])[0] || {}
      this.zones = headerRes.data.data.zones || []
      this.total = (headerRes.data.data.total || [])[0] || {}

      await this.$nextTick()
      window.print()
      this.$router.back()
    }
  },
  mounted() {
    this.flight = JSON.parse(localStorage.getItem('selectedFlight') || '{}')

    const d = new Date()
    const minute = String(d.getMinutes()).padStart(2, '0')
    const hour = d.getHours()
    const monthStr = String(d.getMonth() + 1).padStart(2, '0')
    this.fullday = `${d.getDate()}-${monthStr}-${d.getFullYear()} ${hour}:${minute}`

    this.loadManifest()
  }
}
</script>

<style scoped>
.btn-print {
  background: #1976d2;
  color: #fff;
  border: none;
  padding: 8px 20px;
  cursor: pointer;
  border-radius: 4px;
  font-weight: 600;
}
.btn-back {
  background: #555;
  color: #fff;
  border: none;
  padding: 8px 20px;
  cursor: pointer;
  border-radius: 4px;
  font-weight: 600;
}
.table {
  margin-bottom: 0;
  border: none !important;
}
.table-bordered td,
.table-bordered th {
  border: none !important;
  padding: 4px 6px;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0.5px;
  color: #111;
}
.text-center {
  text-align: center;
}

@media print {
  .btn-print,
  .btn-back {
    display: none !important;
  }
}
</style>

<style>
@page {
  margin: 0;
}
@media print {
  .header-container {
    display: none !important;
  }
  body {
    margin: 0 !important;
    padding: 0 !important;
  }
  #app > div,
  .v-application,
  .el-main,
  .el-container,
  main {
    padding: 0 !important;
    margin: 0 !important;
  }
  .print-wrapper {
    padding: 0 !important;
  }
}
</style>
