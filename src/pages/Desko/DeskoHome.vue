<template>
  <div class="container">

    <div v-if="isScanning" class="qr-indicator">
      <i class="fas fa-qrcode"></i>
      <span>Scanning...</span>
    </div>

    <h2>Gate Boarding</h2>

    <select v-model="selectedFlight" @change="handleFlightChange">
      <option value="">Flight seçin</option>
      <option v-for="flight in flights" :key="flight.flt" :value="flight.flt">
        {{ flight.flt }} ({{ flight.dep }} → {{ flight.dest }})
      </option>
    </select>

    <div class="stats">
      <p><strong>👥 PAX:</strong> {{ flightDetails.pax }}</p>
      <p><strong>✅ Board:</strong> {{ flightDetails.board }}</p>
      <p><strong>🪑 EXPTD:</strong> {{ flightDetails.exptd }}</p>
    </div>

    <div class="flex-container">
      <div class="info-flight">
        <h3>Passenger List</h3>
        <div v-if="manualPaxList.length" class="passenger-table-wrapper">
          <table class="passenger-table">
            <thead>
            <tr>
              <th></th>
              <th>Name</th>
              <th>Passport</th>
              <th>Seat</th>
              <th>Bag No</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="p in manualPaxList" :key="p.passportNo">
              <td><i class="fas fa-user"></i></td>
              <td>{{ p.name }}</td>
              <td>{{ p.passportNo }}</td>
              <td>{{ p.seat }}</td>
              <td>{{ p.bagNo || '—' }}</td>
            </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="scan-div">
        <div class="info-card">
          <h3>Passenger Information</h3>
          <p><strong>📅 Date:</strong> {{ passenger?.date || '—' }}</p>
          <p><strong>🧑 Name:</strong> {{ passenger?.name || '—' }}</p>
          <p><strong>🎟️ Class, Reg:</strong> {{ passenger?.class || '—' }}, {{ passenger?.reg || '—' }}</p>
          <p><strong>💺 Seat:</strong> {{ passenger?.seat || '—' }}</p>
          <p><strong>✈️ Flight:</strong> {{ passenger?.flight || '—' }}</p>
          <p><strong>🗺️ Route:</strong> {{ passenger?.route || '—' }}</p>
          <p><strong>🛂 Passport:</strong> {{ passenger?.passportNo || '—' }}</p>
        </div>
      </div>
    </div>
  </div>
</template>


<script setup>
import {ref, onMounted, onBeforeUnmount} from 'vue'
import axios from 'axios'
import qtyService from "@/services/qtyService"
import Swal from 'sweetalert2'

// Reaktiv dəyişənlər
const flights = ref([])
const selectedFlight = ref('')
const flightDetails = ref({pax: 0, board: 0, exptd: 0})
const manualPaxList = ref([])
const isScanning = ref(false)
const passenger = ref({})

const showFlash = (message, type = 'flash-error') => {
  const isError = type === 'flash-error'
  Swal.fire({
    icon: isError ? 'error' : 'warning',
    title: message,
    timer: 2000,
    timerProgressBar: true,
    showConfirmButton: false,
    position: 'center',
    customClass: { popup: 'swal-boarding' }
  })
}

const showSuccess = (name) => {
  Swal.fire({
    icon: 'success',
    title: 'Boarded',
    text: name,
    timer: 2000,
    timerProgressBar: true,
    showConfirmButton: false,
    position: 'center',
    customClass: { popup: 'swal-boarding' }
  })
}

const sendToDesktopApp = (payload) => {
  if (window.chrome?.webview) {
    window.chrome.webview.postMessage(payload)
  } else {
    console.warn("WebView2 mövcud deyil")
  }
}

const fetchFlights = async () => {
  try {
    const res = await qtyService.getFlights()
    flights.value = res.data.data
  } catch (e) {
    console.error('Flights yüklənmədi', e)
  }
}


const fetchFlightDetails = async (flight) => {
  if (!flight) {
    flightDetails.value = { pax: 0, board: 0, exptd: 0 }
    return
  }

  try {
    const res = await qtyService.getQty(flight)
    const qtyStr = res.data[0].qty
    const [boardedStr, paxStr] = qtyStr.split('/').map(s => s.trim())

    const board = parseInt(boardedStr)
    const pax = parseInt(paxStr)

    flightDetails.value = {
      pax,
      board,
      exptd: pax - board
    }
  } catch (e) {
    console.error('Flight detail error', e)
  }
}


const fetchManualPax = async (flight) => {
  if (!flight) {
    manualPaxList.value = []
    return
  }

  try {
    const res = await qtyService.getManualPax(flight)
    manualPaxList.value = res.data?.data || []
  } catch (e) {
    console.error('Manual pax error', e)
    manualPaxList.value = []
  }
}

const openScanForFlight = () => {
  if (!selectedFlight.value) return

  const mgText = `MG#P#A${selectedFlight.value}`
  isScanning.value = true

// MG#P#A Flightname göndərmək üçün
  sendToDesktopApp(
      JSON.stringify({
        type: 'mgFlightCommand',
        aeaText: mgText,
        bagNo: mgText,
      })
  )

  console.log("📡 SCAN AÇILDI və MG#P#A göndərildi:", mgText)
}

const handleFlightChange = async () => {
  passenger.value = {}

  await fetchFlightDetails(selectedFlight.value)
  await fetchManualPax(selectedFlight.value)

  openScanForFlight()
}

const handleDesktopMessage = async (event) => {
  let data = event.data
  console.log("📥 Desktop:", data)

  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch (e) {
      console.error('JSON parse xətası:', e)
      return
    }
  }

  if (data.type === 'scanStatus') {
    isScanning.value = data.status === 'scanning'
  }

  if (data.type === 'rawBarcode') {
    await processBarcode(data.barcode)
  }
}

const processBarcode = async (barcode) => {

  try {
    if (!selectedFlight.value) {
      throw new Error("Please select a flight")
    }

    const res = await qtyService.getBarcode({ text: barcode })
    const data = res.data.data
    passenger.value={}

    if (!data?.flt_Id || data.flt_Id !== selectedFlight.value) {
      throw new Error("INVALID FLIGHT")
    }

    if (data.isChecked === true) {
      showFlash('Already Checked In', 'flash-warning')
      throw new Error("ALREADY CHECKED")
    }

    passenger.value = {
      date: data.dt,
      name: data.pax,
      class: data.cl,
      reg: data.reg,
      seat: data.seat,
      flight: `${data.aln} → ${data.flt}`,
      route: `${data.dep} → ${data.dest}`,
      passportNo: data.passportNo
    }

    flightDetails.value.board++
    flightDetails.value.exptd--

    manualPaxList.value = manualPaxList.value.filter(p => p.passportNo !== data.passportNo)

    showSuccess(passenger.value.name)

    var user = JSON.parse(localStorage.getItem('User'))
    var agent = user?.full_name || ''
    const payload = {
      text: barcode,
      agent: agent,
      host: "BG",
    }
    qtyService.checkInBrIn(payload)

    //apiye mureciet ele  save et

    sendToDesktopApp(JSON.stringify({
      type: 'barcodeResult',
      status: 'success',
      barcode,
      flightName:selectedFlight.value

    }))

  } catch (err) {
    console.error("Barcode error:", err.message)
    if (!Swal.isVisible()) {
      showFlash(err.message || 'Error', 'flash-error')
    }
    sendToDesktopApp(JSON.stringify({
      type: 'barcodeResult',
      status: 'error',
      message: err.message,
      barcode,
      flightName:selectedFlight.value

    }))
  }
}
onMounted(() => {
  fetchFlights()
  window.chrome?.webview?.addEventListener('message', handleDesktopMessage)
})

</script>
<style scoped>


.qr-indicator {

  margin-top: 50px;
  position: fixed;
  top: 20px;
  right: 30px;
  background: rgba(0, 114, 255, 0.9);
  color: #fff;
  padding: 14px 20px;
  border-radius: 14px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 18px;
  animation: pulse 1.2s infinite;
  z-index: 9999;
}

.qr-indicator i {
  font-size: 28px;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}


@keyframes fadeInUp {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  animation: fadeInUp 0.8s ease forwards;
}

h2 {
  padding-top: 50px;
  text-align: center;
  color: #004aad;
  font-size: 32px;
  margin-bottom: 30px;
  letter-spacing: 1px;
}

select {
  width: 100%;
  padding: 14px;
  margin: 20px 0;
  border: 2px solid #00b4ff;
  border-radius: 12px;
  background: #f0f8ff;
  font-size: 16px;
  transition: all 0.3s;
}

select:focus {
  border-color: #0066ff;
  box-shadow: 0 0 10px rgba(0, 102, 255, 0.4);
}

.stats {
  display: flex;
  justify-content: space-around;
  background: linear-gradient(135deg, #d0e8ff, #ffffff);
  padding: 14px 0;
  border-radius: 14px;
  margin-bottom: 25px;
  font-size: 18px;
  font-weight: 500;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.06);
  transition: transform 0.3s;
}

.stats:hover {
  transform: translateY(-3px);
}

.flex-container {
  display: flex;
  gap: 25px;
  margin-top: 25px;
  flex-wrap: wrap;
}

.info-flight,
.scan-div {
  flex: 1 1 400px;
  background: linear-gradient(135deg, #ffffff, #f0f8ff);
  border-radius: 16px;
  border: 1px solid #e0e0e0;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s, box-shadow 0.3s;
  animation: fadeInUp 1s ease forwards;
}

.info-flight:hover,
.scan-div:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
}

.passenger-table-wrapper {
  overflow-x: auto;
}

.passenger-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 6px;
  margin-top: 15px;
}

.passenger-table thead {
  background: linear-gradient(135deg, #0072ff, #00c6ff);
  color: #fff;
}

.passenger-table th {
  padding: 14px;
  text-align: center;
  font-size: 15px;
}

.passenger-table td {
  background: linear-gradient(135deg, #f9fbfd, #e6f7ff); /* daha yumşaq gradient */
  border: 1px solid #a9c9ff; /* açıq mavi rəng */
  border-radius: 12px; /* daha yuvarlaq künclər */
  padding: 12px 14px; /* daha geniş və rahat padding */
  text-align: center;
  font-size: 15px;
  color: #004aad; /* gözəl tünd mavi mətn rəngi */
  box-shadow: 0 2px 8px rgba(0, 102, 255, 0.12); /* incə drop shadow */
  transition: background-color 0.3s ease, transform 0.25s ease, box-shadow 0.3s ease;
  cursor: default;
}

.passenger-table td:hover {
  background: linear-gradient(135deg, #d0e8ff, #a3c9ff); /* hover zamanı aydınlaşma */
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 102, 255, 0.3);
  color: #002a6c; /* hover üçün tündləşdirilmiş rəng */
}

.passenger-table tbody tr {
  transition: transform 0.3s, box-shadow 0.3s;
}

.passenger-table tbody tr:hover {
  transform: translateY(-4px) scale(1.02);
  box-shadow: 0 12px 30px rgba(0, 114, 255, 0.2);
}

.passenger-table tbody tr td:first-child {
  color: #0072ff;
  font-size: 18px;
}

.passenger-table tbody tr td i {
  vertical-align: middle;
}

.passenger-table tbody tr:nth-child(even) td {
  background: linear-gradient(135deg, #f9fbfd, #ffffff);
}

@keyframes fadeInTableRow {
  0% {
    opacity: 0;
    transform: translateY(10px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.passenger-table tbody tr {
  animation: fadeInTableRow 0.8s ease forwards;
}


button {
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #00c6ff, #0072ff);
  color: #fff;
  border: none;
  border-radius: 14px;
  font-weight: bold;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

button:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 28px rgba(0, 114, 255, 0.5);
}

.info-card {
  padding: 25px;
  background: white;
  border-radius: 16px;
  position: relative;
  overflow: hidden;
}

.info-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 6px;
  height: 100%;
  background: linear-gradient(to bottom, #0072ff, #00c6ff);
}

.info-card h3 {
  margin: 0 0 20px 0;
  color: #004aad;
  font-size: 24px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e6f2ff;
  display: flex;
  align-items: center;
}

.info-card h3::before {
  content: '👤';
  margin-right: 10px;
  font-size: 28px;
}

.info-card p {
  margin: 0;
  padding: 12px 0;
  font-size: 18px;
  line-height: 1.6;
  color: #333;
  display: flex;
  align-items: center;
  border-bottom: 1px dashed #e0e9ff;
}

.info-card p:last-child {
  border-bottom: none;
}

.info-card strong {
  color: #0066cc;
  min-width: 120px;
  display: inline-block;
  font-weight: 600;
  margin-right: 10px;
}

.info-card p::after {
  content: '';
  flex-grow: 1;
  height: 1px;
  background: linear-gradient(to right, transparent, #e0e9ff);
  margin-left: 15px;
}

/* Emoji tərzləri */
.info-card p strong::before {
  margin-right: 8px;
  font-size: 20px;
}

/* Mobil uyğunluq */
@media (max-width: 768px) {
  .info-card p {
    font-size: 16px;
    flex-wrap: wrap;
  }

  .info-card strong {
    min-width: 100%;
    margin-bottom: 5px;
  }

  .info-card p::after {
    display: none;
  }
}

/* Yeni sərnişin məlumatı animasiyası */
@keyframes highlightPassenger {
  0% { background-color: rgba(0, 194, 255, 0.1); }
  100% { background-color: transparent; }
}

.info-card.highlight {
  animation: highlightPassenger 1.5s ease-out;
}


</style>
