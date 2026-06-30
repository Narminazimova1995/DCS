
<template>
  <div class="flight-info" v-if="selectedFlight">
    <div class="flight-details">
      <div class="detail-card">
        <strong>Flight Number</strong>
        <span>{{ selectedFlight.number }}</span>
      </div>
      <div class="detail-card">
        <strong>Date</strong>
        <span>{{ selectedFlight.date }}</span>
      </div>
      <div class="detail-card">
        <strong>Time</strong>
        <span>{{ selectedFlight.time }}</span>
      </div>
      <div class="detail-card">
        <strong>Gate</strong>
        <span>{{ selectedFlight.gate }}</span>
      </div>
      <div class="detail-card">
        <strong>Dep</strong>
        <span>{{ selectedFlight.departure }}</span>
      </div>
      <div class="detail-card">
        <strong>Dest</strong>
        <span>{{ selectedFlight.arrival }}</span>
      </div>
      <div class="detail-card">
        <strong>AcType</strong>
        <span>{{ selectedFlight.ac_type }}</span>
      </div>
      <div class="detail-card">
        <strong>ACReg</strong>
        <span>{{ selectedFlight.ac_reg }}</span>
      </div>
<!--      <div class="detail-card">-->
<!--        <strong>Status</strong>-->
<!--        <span :class="selectedFlight.status">{{ selectedFlight.status }}</span>-->
<!--      </div>-->

      <div class="detail-card">
        <strong>Terminal</strong>
        <span>{{ selectedFlight.terminal }}</span>
      </div>
      <div class="detail-card">
        <strong>Cabin</strong>
        <span>{{ selectedFlight.cabin }}</span>
      </div>
      <div class="detail-card">
        <strong>Crew</strong>
        <span>{{ selectedFlight.crew }}</span>
      </div>
      <div class="detail-card">
        <strong>Economy</strong>
        <span>{{ flightZones.find(z => z.name === 'Y' && z.tip === 1)?.say ?? selectedFlight.eco }}</span>
      </div>
      <div class="detail-card">
        <strong>Business</strong>
        <span>{{ flightZones.find(z => z.name === 'C' && z.tip === 1)?.say ?? selectedFlight.bus }}</span>
      </div>
      <div class="detail-card">
        <strong>Bag (kg)</strong>
        <span>{{ flightTotals ? `${flightTotals.baG_PCS} / ${flightTotals.baG_KG}` : selectedFlight.baG_KG }}</span>
      </div>
      <div class="detail-card">
        <strong>Unchecked</strong>
        <span>{{ flightTotals ? flightTotals.nO_CHK_TOTAL : selectedFlight.unckd }}</span>
      </div>
      <div class="detail-card">
        <strong>Checked</strong>
        <span>{{ flightTotals ? flightTotals.chK_TOTAL : selectedFlight.chkd }}</span>
      </div>
      <div class="detail-card">
        <strong>Adults</strong>
        <span>{{ selectedFlight.adult }}</span>
      </div>
      <div v-for="zone in flightZones.filter(z => z.tip === 2)" :key="zone.name" class="detail-card">
        <strong>{{ zone.name }}</strong>
        <span>{{ zone.say }}</span>
      </div>
    </div>
  </div>

  <div class="pax-section">
    <div class="tables-wrapper">
      <div class="panel">
        <div class="search-and-actions">
          <div class="global-search-bar">
            <div class="search-icon">🔍</div>
            <input
              v-model="globalSearch"
              class="global-search-input"
              placeholder="Search..."
            />
            <button v-if="globalSearch" class="search-clear" @click="globalSearch = ''">✕</button>
          </div>
          <button class="btn-manifest" @click="$router.push({ name: 'PrintManifest' })">
            <i class="fas fa-print"></i> Print Manifest
          </button>
        </div>
        <table class="pax-table">
          <thead>
          <tr>
            <th>#</th>
            <th>...</th>
            <th>Name</th>
            <th>Surname</th>
            <th>Passport</th>
            <th>Seat</th>
            <th>Class</th>
            <th>Pax Type</th>
          </tr>
          </thead>
          <tbody>
          <tr v-for="(pax, idx) in filteredTip3"
              :key="pax.id"
              :data-id="pax.id"
              :class="{ 'selected-row': selectedPaxId === pax.id, 'seat-occupied-row': pax.seat }"
              @click="selectRow(pax.id)"
          >
            <td>{{ idx + 1 }}</td>
            <td>
              <i class="fas fa-trash delete-icon"
                 @click.stop="deletePax(pax)"
              ></i>
            </td>
            <td>{{ pax.firstName }}</td>
            <td>{{ pax.surname }}</td>
            <td>{{ pax.passportNo }}</td>
            <td>{{ pax.seat }}</td>
            <td>{{ pax.class }}</td>
            <td>{{ pax.paX_type }}</td>
          </tr>
          </tbody>
        </table>
      </div>

      <!-- Sağ tərəf -->
      <div class="panel">
        <div class="tabs">
          <button :class="{active: activeTab === 'mypax'}" @click="activeTab = 'mypax'">My Pax</button>
          <button :class="{active: activeTab === 'checked'}" @click="activeTab = 'checked'">All checked Pax</button>
        </div>

        <!-- My Pax (tip=1) -->
        <div v-if="activeTab === 'mypax'">
          <table class="pax-table">
            <thead>
            <tr>
              <th>#</th>
              <th>...</th>
              <th>...</th>
              <th>...</th>
              <th>Reg No</th>
              <th>Name</th>
              <th>Surname</th>
              <th>Passport</th>
              <th>Seat</th>
              <th>Class</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="(pax, idx) in filteredTip1"
                :key="pax.id"
                :data-id="pax.id"
                :class="{ 'selected-row': selectedPaxId === pax.id }"
                @click="selectRow(pax.id)"
            >
              <td>{{ idx + 1 }}</td>
              <td>
                <i class="fas fa-trash delete-icon"
                   @click.stop="deleteSeat(pax)"
                ></i>
              </td>
              <td>
                <i class="fas fa-print print-icon"
                   @click.stop="printSeatNew(pax)"
                ></i>
              </td>
              <td>
                <i
                    class="fas fa-solid fa-suitcase action-icon"
                    @click.stop="openBagModal(pax.id)"
                    title="Baqaj məlumatları"
                ></i>
              </td>
              <td>{{ pax.reG_no }}</td>
              <td>{{ pax.firstName }}</td>
              <td>{{ pax.surname }}</td>
              <td>{{ pax.passportNo }}</td>
              <td>{{ pax.seat }}</td>
              <td>{{ pax.class }}</td>
            </tr>
            </tbody>
          </table>
        </div>

        <!-- All checked Pax (tip=1 və tip=2) -->
        <div v-else>
          <table class="pax-table">
            <thead>
            <tr>
              <th>#</th>
              <th>...</th>
              <th>...</th>
              <th>...</th>
              <th>Reg No</th>
              <th>Name</th>
              <th>Passport</th>
              <th>E-ticket</th>
              <th>Seat</th>
              <th>Class</th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="(pax, idx) in filteredChecked" :key="pax.id"
                :data-id="pax.id"
                :class="{ 'selected-row': selectedPaxId === pax.id }"
                @click="selectRow(pax.id)"
            >
              <td>{{ idx + 1 }}</td>
              <td>
                <i class="fas fa-trash delete-icon"
                   @click.stop="deleteSeat(pax)"
                ></i>
              </td>
              <td>
                <i class="fas fa-print print-icon"
                   @click.stop="printSeatNew(pax)"
                ></i>
              </td>
              <td>
                <i
                    class="fas fa-solid fa-suitcase action-icon"
                    @click.stop="openBagModal(pax.id)"
                    title="Baqaj məlumatları"
                ></i>
              </td>
              <td>{{ pax.reG_no }}</td>
              <td>{{ pax.firstName }} {{ pax.surname }}</td>
              <td>{{ pax.passportNo }}</td>
              <td>{{ pax.etkt }}</td>
              <td>{{ pax.seat }}</td>
              <td>{{ pax.class }}</td>
            </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="seatmap-wrapper">
      <div class="plane">
        <div class="select">
          <h1>Please select a seat</h1>
        </div>
        <ol>
          <li class="seat-header-row">
            <ol class="seats">
              <li v-for="seatKey in visibleSeatKeys" :key="seatKey" class="seat">
                <div class="seatmap-col">{{ seatKey.toUpperCase() }}</div>
              </li>
            </ol>
          </li>
          <li v-for="row in seatmapData" :key="row.row">
            <ol class="seats">
              <li v-for="seatKey in visibleSeatKeys"
                  :key="`${row.row}-${seatKey}`"
                  class="seat">
                <!-- Əgər null-dursa boş yer qoy -->
                <div v-if="row[seatKey] === null" class="seat-empty"></div>
                <!-- Əgər null deyilsə rəngli seat göstər -->
                <label v-else
                       :for="`${row.row}${seatKey.toUpperCase()}`"
                       @click.stop="handleSeatClick(row, seatKey)"
                       :class="getSeatClass(row[seatKey],row.cl)">
                  {{ row.row }}{{ seatKey.toUpperCase() }}
                </label>
              </li>
            </ol>
          </li>
        </ol>
      </div>
    </div>
  </div>
  <div v-if="isBagModalVisible" class="modal-overlay" @click.self="closeBagModal">
    <div class="modal-content">
      <!-- Başlıq -->
      <div class="modal-header">
        <h2>BAGS</h2>
        <i class="fas fa-times close-icon" @click="closeBagModal"></i>
      </div>

      <!-- Tab düymələri -->
      <div class="bag-tabs">
        <button
            :class="{ active: !isManualAddVisible }"
            @click="isManualAddVisible = false"
        >
          Automatic Add
        </button>
        <button
            :class="{ active: isManualAddVisible }"
            @click="isManualAddVisible = true"
        >
          Manual Add
        </button>
      </div>

      <!-- Automatic Add -->
      <div v-if="!isManualAddVisible" class="bag-actions">
        <div class="left-actions">
          <input
              v-model="newBagKg"
              type="number"
              placeholder="Kq"
              class="bag-input"
          />
          <button class="add-btn" @click="addBagKg">
            <i class="fas fa-plus"></i> Add
          </button>
        </div>
      </div>

      <!-- Manual Add -->
      <div v-else class="manual-add-section">
        <input
            v-model="manualBagNo"
            type="text"
            placeholder="BagNo"
            class="bag-input"
        />
        <input
            v-model="manualBagKg"
            type="number"
            placeholder="Kq"
            class="bag-input"
        />
        <button class="add-btn" @click="addBagKg">
          <i class="fas fa-plus"></i> Add
        </button>
      </div>

      <!-- Cədvəl -->
      <table class="bag-table">
        <thead>
        <tr>
          <th>...</th>
          <th>...</th>
          <th>Bag number</th>
          <th>Weight</th>
          <th>Peaces</th>
          <th>Created date</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="bag in bagData" :key="bag.id" :data-id="bag.id">
          <td>
            <i class="fas fa-trash delete-icon"
               @click.stop="deleteBagRow(bag)"
            ></i>
          </td>
          <td>
            <i class="fas fa-print print-icon"
               @click.stop="printBag(bag)"

            ></i>
          </td>
          <td>{{ bag.bagNo }}</td>
          <td>{{ bag.bagKG }}</td>
          <td>{{ bag.bagPcs }}</td>
          <td>{{ formatDate(bag.edited_date) }}</td>
        </tr>
        </tbody>
      </table>

      <!-- Aşağı hissə -->
      <div class="modal-footer">
        <button class="close-btn" @click="closeBagModal">Close</button>
      </div>
    </div>
  </div>
</template>

<script>
import axios from "axios"
import Swal from "sweetalert2";
import agentService from "@/services/agentService";

export default {
  name: 'FlightDetails',
  data() {
    return {
      newBagKg: "",
      manualBagNo: "",
      manualBagKg: "",
      isManualAddVisible: false,
      isBagModalVisible: false,
      bagData: [],
      selectedFlight: null,
      paxTip1: [],
      paxTip2: [],
      paxTip3: [],
      seatmapData: [],
      allSeatKeys: ['a','b','c','d','e','f','g','h','j','k'],
      activeTab: "mypax",
      selectedPaxId: null,
      selectedForBagPaxId: null,

      globalSearch: '',

      flightTotals: null,
      flightZones: [],
      socket: null,
    }
  },
  mounted() {
    this.getFlightFromLocalStorage();
    this.connectSocket();
  },
  beforeUnmount() {
    this.disconnectSocket();
  },
  computed: {
    visibleSeatKeys() {
      // yalnız null olmayan sütunları göstərir
      return this.allSeatKeys.filter(key =>
          this.seatmapData.some(row => row[key] !== null)
      )
    },
    paxChecked() {
      return [...this.paxTip1, ...this.paxTip2];
    },
    filteredTip3() {
      const q = this.globalSearch.toLowerCase()
      if (!q) return this.paxTip3
      return this.paxTip3.filter(p =>
        [p.firstName, p.surname, p.passportNo, p.seat, p.class, p.paX_type, p.reG_no, p.etkt]
          .some(v => String(v ?? '').toLowerCase().includes(q))
      )
    },
    filteredTip1() {
      return this.paxTip1
    },
    filteredChecked() {
      return this.paxChecked
    }
  },
  methods: {
    seatToRowCol(seat) {
      if (!seat) return null
      const rowNum = parseInt(seat)
      const colKey = seat.replace(/\d/g, '').toLowerCase()
      const rowStr = String(rowNum).padStart(3, '0')
      return { rowStr, colKey }
    },
    updateSeatmap(seat, value) {
      const parsed = this.seatToRowCol(seat)
      if (!parsed) return
      const seatRow = this.seatmapData.find(r => r.row === parsed.rowStr)
      if (seatRow && seatRow[parsed.colKey] !== null) {
        seatRow[parsed.colKey] = value
      }
    },
    handleCheckSeat({ pax_id, used_seat, empty_seat }) {
      if (!empty_seat) {
        // Tip3 → Tip1: yeni yer verildi
        const idx = this.paxTip3.findIndex(p => p.id === pax_id)
        if (idx !== -1) {
          const pax = { ...this.paxTip3[idx], seat: used_seat }
          this.paxTip3.splice(idx, 1)
          this.paxTip1.push(pax)
        }
        // Seatmap: used_seat yaşıl → qırmızı
        this.updateSeatmap(used_seat, 1)
      } else {
        // Tip1/Tip2 içində yer dəyişikliyi
        const pax1 = this.paxTip1.find(p => p.id === pax_id)
        const pax2 = this.paxTip2.find(p => p.id === pax_id)
        const pax = pax1 || pax2
        if (pax) pax.seat = used_seat
        // Köhnə yer yaşıl, yeni yer qırmızı
        this.updateSeatmap(empty_seat, 0)
        this.updateSeatmap(used_seat, 1)
      }
    },
    handleUncheckSeat(paxId) {
      let pax = null

      const i1 = this.paxTip1.findIndex(p => p.id === paxId)
      if (i1 !== -1) { pax = this.paxTip1[i1]; this.paxTip1.splice(i1, 1) }

      const i2 = this.paxTip2.findIndex(p => p.id === paxId)
      if (i2 !== -1) { pax = this.paxTip2[i2]; this.paxTip2.splice(i2, 1) }

      if (!pax) return

      // Sol tərəf tip3 siyahısına əlavə et, seat sıfırlanır
      this.paxTip3.push({ ...pax, seat: null })

      if (pax.seat) this.updateSeatmap(pax.seat, 0)
    },
    handleExcludeTip3(paxId) {
      const idx = this.paxTip3.findIndex(p => p.id === paxId)
      if (idx === -1) {
        console.log('[WS] pax not found in tip3, id:', paxId)
        return
      }

      const pax = this.paxTip3[idx]
      const seat = pax.seat
      console.log('[WS] removing pax:', paxId, 'seat:', seat)

      this.paxTip3.splice(idx, 1)

      if (seat) this.updateSeatmap(seat, 0)
    },
    connectSocket() {
      const token = localStorage.getItem('token')
      if (!token) return
      const url = `ws://apidcs.asg.az/wss?token=${token}`
      this.socket = new WebSocket(url)

      this.socket.onopen = () => {
        console.log('[WS] Connected:', url)
      }

      this.socket.onmessage = (event) => {
        console.log('[WS] Raw:', event.data)
        let data
        try {
          let raw = event.data.trim()
          // Serverdən gələn string bəzən bağlanan } olmadan kəsilir, tamamlayırıq
          const openCount = (raw.match(/\{/g) || []).length
          const closeCount = (raw.match(/\}/g) || []).length
          raw += '}'.repeat(openCount - closeCount)
          data = JSON.parse(raw)
          console.log('[WS] Parsed:', data)
        } catch {
          console.log('[WS] Parse failed:', event.data)
          return
        }
        if (data?.pax_exclude_tip_three) {
          this.handleExcludeTip3(data.pax_exclude_tip_three.pax_id)
        }
        if (data?.pax_uncheck_seat) {
          this.handleUncheckSeat(data.pax_uncheck_seat.pax_id)
        }
        if (data?.pax_check_seat) {
          this.handleCheckSeat(data.pax_check_seat)
        }
      }

      this.socket.onerror = (err) => {
        console.error('[WS] Error:', err)
      }

      this.socket.onclose = (event) => {
        console.log('[WS] Closed — code:', event.code, 'reason:', event.reason)
      }
    },
    disconnectSocket() {
      if (this.socket) {
        this.socket.close()
        this.socket = null
      }
    },
    closeBagModal() {
      this.isBagModalVisible = false;
    },
    async addBagKg() {
      try {
        // If manual mode is active:
        if (this.isManualAddVisible) {
          if (!this.manualBagNo || !this.manualBagKg) {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: "Please enter both bag number and weight!",
              showConfirmButton: false,
              timer: 1500
            });
            return;
          }

          if (this.manualBagNo.length < 6) {
            Swal.fire({
              icon: "error",
              title: "Invalid Bag Number",
              text: "Bag number must be at least 6 digits!",
              showConfirmButton: false,
              timer: 1500
            });
            return;
          }

          // ✅ Əlavə olaraq yalnız rəqəmlərə icazə
          if (!/^\d+$/.test(this.manualBagNo)) {
            Swal.fire({
              icon: "error",
              title: "Invalid Format",
              text: "Bag number must contain only digits!",
              showConfirmButton: false,
              timer: 1500
            });
            return;
          }

          const addBagData = {
            pax_id: this.selectedForBagPaxId,
            bag_kg: this.manualBagKg,
            bag_no: this.manualBagNo
          };

          const res = await agentService.addbag(addBagData);
          const newBag = res.data.data;

          if (newBag && newBag.id) {
            this.bagData.push({
              id: newBag.id,
              bagNo: newBag.bagNo,
              bagKG: newBag.bagKG,
              bagPcs: 1,
              edited_date: new Date(),
            });

            Swal.fire({
              icon: "success",
              title: "Added",
              text: newBag.message || "Manual bag successfully added",
              showConfirmButton: false,
              timer: 1500
            });
          }
            this.manualBagNo = "";
            this.manualBagKg = "";
        }

        // If automatic mode is active:
        else {
          if (!this.newBagKg) {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: "Please enter the weight!",
              showConfirmButton: false,
              timer: 1500
            });
            return;
          }

          // ✅ Get ALN from selectedFlight instead of localStorage
          const aln = this.selectedFlight?.aln;
          if (!aln) {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: "ALN value not found for this flight!",
              showConfirmButton: false,
              timer: 1500
            });
            return;
          }

          // 1. Call getbagno API
          const getBagNoRes = await agentService.getbagno({ aln });
          const bagnoData = getBagNoRes.data.data;

          if (!bagnoData || !bagnoData.baG_NO) {
            Swal.fire({
              icon: "error",
              title: "Error",
              text: "Failed to retrieve bag number!",
              showConfirmButton: false,
              timer: 1500
            });
            return;
          }

          // 2. Send to addbag API
          const addBagRes = await agentService.addbag({
            pax_id: this.selectedForBagPaxId,
            bag_kg: this.newBagKg,
            bag_no: bagnoData.baG_NO
          });



          const newBag = addBagRes.data.data;

          if (newBag && newBag.id) {
            this.bagData.push({
              id: newBag.id,
              bagNo: newBag.bagNo,
              bagKG: newBag.bagKG,
              bagPcs: 1,
              edited_date: new Date(),
            });

            Swal.fire({
              icon: "success",
              title: "Added",
              text: newBag.message || "Automatic bag successfully added",
              showConfirmButton: false,
              timer: 1500
            });
          }

            this.newBagKg = "";
          }

      } catch (error) {
        console.error("An error occurred while adding the bag:", error);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Could not connect to the server",
          showConfirmButton: false,
          timer: 1500
        });
      }
    },
    async openBagModal(paxId) {
      try {
        this.selectedForBagPaxId = paxId;

        const res = await agentService.getpaxbag(paxId);
        const result = res.data;

        if (result.success) {
          this.bagData = result.data;
          this.isBagModalVisible = true;
        } else {
          this.$message.error("Baqaj məlumatı tapılmadı.");
        }
      } catch (error) {
        console.error(error);
        this.$message.error("Xəta baş verdi.");
      }
    },
    formatDate(dateStr) {
      const date = new Date(dateStr);
      return date.toLocaleString("az-AZ");
    },
    async deleteBagRow(bag) {
      try {
        // Confirmation dialog
        const confirmed = await Swal.fire({
          title: `Delete Bag №${bag.bagNo}?`,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, delete it',
          cancelButtonText: 'Cancel',
          confirmButtonColor: '#d33',
          cancelButtonColor: '#3085d6',
          reverseButtons: true,
        });

        if (!confirmed.isConfirmed) return;

        // API call
        const res = await agentService.deletebag(bag.id);
        const result = res.data.data;

        // Success case
        if (result && result.pax_id !== 0) {
          this.bagData = this.bagData.filter(item => item.id !== bag.id);

          await Swal.fire({
            title: 'Deleted!',
            text: `Bag №${bag.bagNo} was deleted successfully.`,
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        }
        // Error case
        else {
          await Swal.fire({
            title: 'Error!',
            text: 'An error occurred while deleting the bag.',
            icon: 'error',
            timer: 1500,
            showConfirmButton: false

          });
        }
      } catch (err) {
        console.error(err);
        await Swal.fire({
          title: 'Server Error!',
          text: 'A connection error occurred while communicating with the server.',
          icon: 'error',
          timer: 1500,
          showConfirmButton: false
        });
      }
    },
    // Boarding pass göndərmə
    printSeatNew(pax) {
      const computerName = window.location.hostname;
      console.log('💻 Computer name (hostname):', computerName);

      Swal.fire({
        title: 'Processing...',
        text: 'Please wait while printing boarding pass',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      agentService.getboardpassdatabypaxid(pax.id).then(res => {
        const result = res.data.data;
        if (!result) return;

        let datatext = 'TK#A#01A#TK#1C01';
        datatext += '#02' + (result.name.toUpperCase() || '');
        datatext += '#03' + (result.deP_CITY.toUpperCase() || '');
        datatext += '#08' + (result.aln.toUpperCase() || '');
        datatext += '#10' + (result.flt.toUpperCase() || '');
        datatext += '#11' + (result.class.toUpperCase() || '');
        datatext += '#12' + (result.datee.toUpperCase() || '');
        datatext += '#13' + (result.seat.toUpperCase() || '');
        datatext += '#14' + (result.gate.toUpperCase() || '');
        datatext += '#15' + (result.boardinG_TIME.toUpperCase() || '');
        datatext += '#16' + (result.smoke.toUpperCase() || '');
        datatext += '#21' + (result.desT_CITY.toUpperCase() || 'TBILISI');
        datatext += '#72' + (result.barcode.toUpperCase() || '') + '#';

        const xmlData = datatext.replace(/#/g, '\\');
        console.log('📦 AEA Data:', xmlData);

        // JSON obyekt kimi göndəririk
        this.sendToDesktopApp({
          type: 'printSeat',
          aeaText: xmlData
        });
      });
    },
// Bag print eyni format
    async printBag(bag) {
      Swal.fire({
        title: 'Processing...',
        text: 'Please wait while printing bag tag',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const txtData = await this.prepareBagPrint(bag);
      if (!txtData) return;
      console.log(txtData)
debugger
      window.chrome.webview.postMessage(txtData);

      // this.sendToDesktopApp({
      //   type: 'printBag',
      //   bagNo: bag.bagNo,
      //   aeaText: xmlData
      // });
    },
    async prepareBagPrint(bag) {
      try {
        const res = await agentService.getbagtagdata(bag.id);
        const result = res.data;
        if (!result.message) {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No data found for this bag.',
            timer: 2000,
            showConfirmButton: false,
          });
          return null;
        }
        // Mesajın sonuna # əlavə edirik
        const printText = result.message.endsWith('#') ? result.message : result.message + '#';
        // # → \
        // const xmlData = printText.replace(/#/g, '\\');
        // console.log('🧾 Prepared XML Data:', xmlData);

        return printText;
      } catch (err) {
        console.error('❌ prepareBagPrint error:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to prepare bag print data.',
          timer: 2000,
          showConfirmButton: false,
          background: '#fee2e2',
          color: '#991b1b',
          iconColor: '#ef4444',
        });
        return null;
      }
    },

    sendToDesktopApp(messageObj) {
      try {
        const json = JSON.stringify(messageObj);
        window.chrome.webview.postMessage(json);
        console.log('📤 Sent to desktop:', json);

        Swal.fire({
          title: 'Success',
          text: messageObj.type === 'printBag'
              ? `Bag №${messageObj.bagNo || ''} printing started.`
              : 'Boarding pass sent to printer',
          icon: 'success',
          showConfirmButton: false,
          timer: 1500,
          background: '#d1fae5',
          color: '#065f46',
          iconColor: '#10b981',
        });
      } catch (error) {
        console.error('❌ Desktop communication error:', error);
        Swal.fire({
          title: 'Connection Error',
          text: 'Cannot communicate with the desktop application. Please ensure it is running.',
          icon: 'error',
          showConfirmButton: true,
          background: '#fee2e2',
          color: '#991b1b',
          iconColor: '#ef4444'
        });
      }
    },
    getSeatClass(value, cl) {
      // Əgər "C" class-ındadır və value = 0-dırsa => blue
      if (cl === "C" && value === 0) {
        return "seat-blue";
      }

      // Əks halda default qaydalar
      if (value === 0) return "seat-green";
      if (value === 1) return "seat-red";
      if (value === 2) return "seat-yellow";
      if (value === 3) return "seat-gray";
      return "seat-default";
    },
    deletePax(row) {
      Swal.fire({
        title: "Are you sure you want to delete?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes",
        cancelButtonText: "No"
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {

            await agentService.excludepax({
              pax_id: row.id,
              exclude: 1
            });
            this.paxTip3 = this.paxTip3.filter(p => p.id !== row.id);

            Swal.fire({
              title: "Deleted!",
              text: "Passenger has been excluded.",
              icon: "success",
              timer: 1200, // 1.2 saniyə sonra avtomatik bağlanacaq
              showConfirmButton: false
            });
          } catch (err) {
            console.error("API error:", err);
            Swal.fire({
              title: "Error",
              text: "Failed to delete passenger.",
              icon: "error",
              timer: 1200, // 1.2 saniyə sonra bağlanacaq
              showConfirmButton: false
            });          }
        }
      });
    },
    deleteSeat(row) {
      Swal.fire({
        title: "Uncheck Passenger?",
        input: 'text',
        inputLabel: 'Remark',
        inputPlaceholder: 'Enter remark...',
        showCancelButton: true,
        confirmButtonText: "Yes",
        cancelButtonText: "No",
        inputValidator: (value) => {
          if (!value) return "Remark is required!";
        }
      }).then(async (result) => {
        if (!result.isConfirmed) return;
        const remark = result.value;

        try {
          await agentService.paxuncheck( {
            pax_id: row.id,
            remark
          });

          // paxTip1 və paxTip2-dən sil
          this.paxTip1 = this.paxTip1.filter(p => p.id !== row.id);
          this.paxTip2 = this.paxTip2.filter(p => p.id !== row.id);

          // Seatmap-da yerin statusunu sıfırla (0 = boş, yaşıl/göy rəng qaytar)
          if (row.seat) {
            const seatCode = row.seat; // məsələn "12A"
            const rowNum = seatCode.match(/\d+/)[0];
            const seatKey = seatCode.match(/[A-Z]/i)[0].toLowerCase();

            const seatRow = this.seatmapData.find(r => r.row == rowNum);
            if (seatRow) seatRow[seatKey] = 0; // əvvəlki rəngə qaytarmaq üçün 0
          }
          this.paxTip3.push({...row, seat: null}); // seat silinir, pax geri qaytarılır

          Swal.fire({
            title: "Passenger Unchecked!",
            text: "Seat is now available again.",
            icon: "success",
            timer: 1200,
            showConfirmButton: false
          });
        } catch (err) {
          console.error("API error:", err);
          Swal.fire({
            title: "Error",
            text: "Failed to uncheck passenger.",
            icon: "error",
            timer: 1200,
            showConfirmButton: false
          });
        }
      });
    },
    selectRow(pax_id) {
      // hər sətirdə pax_id var, onu yadda saxlayırıq
      this.selectedPaxId = pax_id;
      console.log("Selected pax_id:", this.selectedPaxId);
    },
    async handleSeatClick(row, seatKey) {
      const value = row[seatKey];

      if (!this.selectedPaxId) {
        Swal.fire({
          title: "Warning ⚠️",
          text: "Please select a passenger first",
          icon: "warning",
          confirmButtonText: "Close",
          confirmButtonColor: "#f59e0b",
          background: "#fff8e6",
          color: "#92400e",
        });
        return;
      }

      const pax = this.paxTip3.find(p => p.id === this.selectedPaxId)
             || this.paxTip1.find(p => p.id === this.selectedPaxId)
             || this.paxTip2.find(p => p.id === this.selectedPaxId);
      if (!pax) {
        Swal.fire({
          title: "Error ❌",
          text: "Passenger not found",
          icon: "error",
          confirmButtonText: "Close",
          confirmButtonColor: "#ef4444",
          background: "#fef2f2",
          color: "#991b1b",
        });
        return;
      }

      // INF passenger məntiqi
      if (pax.paX_type === 'INF') {
        if (value !== 1) {
          Swal.fire({
            title: "INF Passenger ⚠️",
            text: "Infant passengers can only be assigned to occupied seats (parent's seat).",
            icon: "warning",
            confirmButtonText: "Close",
            confirmButtonColor: "#f59e0b",
            background: "#fff8e6",
            color: "#92400e",
          });
          return;
        }

        const seatCode = `${row.row}${seatKey.toUpperCase()}`;
        const parent = [...this.paxTip1, ...this.paxTip2].find(p => p.seat === seatCode);
        const parentName = parent ? `${parent.firstName} ${parent.surname}` : '—';

        const confirm = await Swal.fire({
          title: "INF — Valideyn Təsdiqi 👶",
          html: `<b>Valideyn:</b> ${parentName}<br><b>Yer:</b> ${seatCode}`,
          icon: "question",
          showCancelButton: true,
          confirmButtonText: "Yes",
          cancelButtonText: "No",
          confirmButtonColor: "#10b981",
          cancelButtonColor: "#ef4444",
          background: "#ecfdf5",
          color: "#064e3b",
        });
        if (!confirm.isConfirmed) return;

        const user = JSON.parse(localStorage.getItem('user'))
        const payload = {
          pax_id: this.selectedPaxId,
          flight_id: this.selectedFlight.id,
          user_id: user?.id || '',
          seat: '0INF',
          oldseat: pax.seat || ''
        };

        try {
          await agentService.checkseat(payload);
        } catch (_) {}

        const infInTip3 = this.paxTip3.some(p => p.id === pax.id);
        pax.seat = '0INF';
        if (infInTip3) {
          this.paxTip3 = this.paxTip3.filter(p => p.id !== pax.id);
          this.paxTip1.push({...pax});
          this.paxTip2.push({...pax});
        } else {
          const i1 = this.paxTip1.findIndex(p => p.id === pax.id);
          if (i1 >= 0) this.paxTip1[i1] = {...pax};
          const i2 = this.paxTip2.findIndex(p => p.id === pax.id);
          if (i2 >= 0) this.paxTip2[i2] = {...pax};
        }
        Swal.fire({
          title: "Success ✅",
          html: `INF passenger assigned under <b>${parentName}</b> (${seatCode})`,
          icon: "success",
          timer: 1600,
          showConfirmButton: false,
          background: "#eff6ff",
          color: "#1e3a8a",
        });
        return;
      }

      // Normal passenger məntiqi
      if (value === 1) {
        Swal.fire({
          title: "Occupied ❌",
          text: "This seat is already taken!",
          icon: "error",
          background: "#fef2f2",
          color: "#7f1d1d",
          timer: 1600,
          showConfirmButton: false
        });
        return;
      }

      if (value === 2) {
        const confirm = await Swal.fire({
          title: "Reserved Seat ⚠️",
          text: "This seat is reserved. Do you want to assign it anyway?",
          icon: "warning",
          showCancelButton: true,
          confirmButtonText: "Yes, assign",
          cancelButtonText: "Cancel",
          confirmButtonColor: "#f59e0b",
          cancelButtonColor: "#6b7280",
          background: "#fff8e6",
          color: "#92400e",
        });
        if (!confirm.isConfirmed) return;
      } else if (value !== 0) return;

      const paxClass = pax.class;
      const seatClass = row.cl;
      let confirmText = null;

      if (paxClass === "Y" && seatClass === "C") {
        confirmText = "Do you want to upgrade this passenger from <b>Economy</b> to <b>Business</b>?";
      }
      if (paxClass === "C" && seatClass === "Y") {
        confirmText = "Do you want to downgrade this passenger from <b>Business</b> to <b>Economy</b>?";
      }

      if (confirmText) {
        const result = await Swal.fire({
          title: "Confirmation 🔄",
          html: confirmText,
          icon: "question",
          showCancelButton: true,
          confirmButtonText: "Yes, change",
          cancelButtonText: "No, cancel",
          confirmButtonColor: "#10b981",
          cancelButtonColor: "#ef4444",
          background: "#ecfdf5",
          color: "#064e3b",
          customClass: {
            popup: "rounded-xl shadow-xl p-6",
            confirmButton: "px-6 py-2 text-base font-semibold",
            cancelButton: "px-6 py-2 text-base font-semibold"
          }
        });
        if (!result.isConfirmed) return;
      }

      const seatCode = `${row.row}${seatKey.toUpperCase()}`;
      const user = JSON.parse(localStorage.getItem('user'))
      const payload = {
        pax_id: this.selectedPaxId,
        flight_id: this.selectedFlight.id,
        user_id: user?.id || '',
        seat: seatCode,
        oldseat: pax.seat || ""
      };

      try {
        await  agentService.checkseat(payload);

        Swal.fire({
          title: "Success ✅",
          html: `Seat successfully changed to <b>${seatCode}</b>`,
          icon: "success",
          confirmButtonText: "Great!",
          confirmButtonColor: "#3b82f6", // blue
          background: "#eff6ff",
          color: "#1e3a8a",
          customClass: {
            popup: "rounded-xl shadow-2xl p-6",
            title: "text-xl font-bold"
          },
          timer: 1600, // auto close
          showConfirmButton: false
        });

        // Köhnə seat-i seatmap-da boşalt
        if (pax.seat) {
          const oldRowNum = pax.seat.match(/\d+/)[0];
          const oldSeatKey = pax.seat.match(/[A-Z]/i)[0].toLowerCase();
          const oldSeatRow = this.seatmapData.find(r => r.row == oldRowNum);
          if (oldSeatRow) oldSeatRow[oldSeatKey] = 0;
        }

        pax.seat = seatCode;
        pax.class = seatClass;

        const inTip3 = this.paxTip3.some(p => p.id === pax.id);
        if (inTip3) {
          // Yeni seat: tip3-dən çıxart, tip1/tip2-yə əlavə et
          this.paxTip3 = this.paxTip3.filter(p => p.id !== pax.id);
          this.paxTip1.push({...pax});
          this.paxTip2.push({...pax});
        } else {
          // Seat dəyişimi: tip1/tip2-dəki mövcud yazını yenilə
          const i1 = this.paxTip1.findIndex(p => p.id === pax.id);
          if (i1 >= 0) {
            this.paxTip1[i1] = {...pax};
          } else {
            // All checked-dən seçilibsə, My Pax-a da əlavə et
            this.paxTip1.push({...pax});
          }
          const i2 = this.paxTip2.findIndex(p => p.id === pax.id);
          if (i2 >= 0) this.paxTip2[i2] = {...pax};
        }

        row[seatKey] = 1;
      } catch (error) {
        console.error("API error:", error);
        Swal.fire({
          title: "Error 🚨",
          text: "Something went wrong while assigning the seat.",
          icon: "error",
          confirmButtonText: "Close",
          confirmButtonColor: "#ef4444",
          background: "#fef2f2",
          color: "#7f1d1d",
          customClass: {
            popup: "rounded-xl shadow-lg p-5",
            title: "text-xl font-bold tracking-wide"
          },
          timer: 1600, // auto close
          showConfirmButton: false
        });
      }
    },
    getFlightFromLocalStorage() {
      const flightData = localStorage.getItem('selectedFlight');
      if (flightData) {
        try {
          this.selectedFlight = JSON.parse(flightData);
          this.fetchPaxData(this.selectedFlight.id);
          this.fetchSeatmapData(this.selectedFlight.id);
          this.fetchFlightTotal(this.selectedFlight.id);

        } catch (error) {
          console.error('Error parsing localStorage data:', error);
        }
      }
    },
    async fetchPaxData(flightId) {
      try {
        const user = JSON.parse(localStorage.getItem('user'))
        const userId = user?.id || ''
        const res = await agentService.getallpax(flightId, userId)
        if (res.data && res.data.data) {
          const formatted = res.data.data.map(pax => {
            const [surnameRaw, nameRaw] = pax.name.split("/");
            const surname = surnameRaw ? surnameRaw.trim() : "";

            let firstName = "";
            if (nameRaw) {
              firstName = nameRaw.trim().split(" ")[0];
            }
            return {
              ...pax,
              surname,
              firstName
            };
          });

          this.paxTip1 = formatted.filter(p => p.tip === 1);
          this.paxTip2 = formatted.filter(p => p.tip === 2);
          this.paxTip3 = formatted.filter(p => p.tip === 3);
        }
      } catch (err) {
        console.error("Error fetching pax data:", err);
      }
    },
    async fetchFlightTotal(flightId) {
      try {
        const res = await agentService.getflighttotal(flightId)
        if (res.data && res.data.data) {
          this.flightTotals = res.data.data.totals
          this.flightZones = res.data.data.zones
        }
      } catch (err) {
        console.error("Error fetching flight total:", err)
      }
    },
    async fetchSeatmapData(flightId) {
      try {
        const res = await agentService.getseatmap(flightId)
        if (res.data && res.data.data) {
          this.seatmapData = res.data.data;
          console.log(this.seatmapData)
        }
      } catch (err) {
        console.error("Error fetching seatmap:", err);
      }
    }
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0,0,0,0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  width: 700px;
  max-height: 85vh;
  background: #fff;
  border-radius: 16px;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
  padding: 20px 25px;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

/* Başlıq */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: #1e3a8a;
}

.close-icon {
  font-size: 1.5rem;
  color: #ef4444;
  cursor: pointer;
  transition: transform 0.2s;
}
.close-icon:hover {
  transform: scale(1.2);
}

/* TAB düymələri */
.bag-tabs {
  display: flex;
  justify-content: center;
  gap: 10px;
  background-color: #f3f4f6;
  padding: 8px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}

.bag-tabs button {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: #e0e7ff;
  color: #1e3a8a;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.bag-tabs button:hover {
  background: #c7d2fe;
  transform: scale(1.05);
}

.bag-tabs button.active {
  background: linear-gradient(135deg, #1e3a8a, #2563eb);
  color: white;
  border-color: #1e3a8a;
  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.4);
}

/* Əlavə bölmələr */
.bag-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  margin-top: 10px;
  margin-bottom: 10px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
  background-color: #f9fafb;
}

.left-actions, .right-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.bag-input {
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.bag-input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.25);
}

.add-btn, .manual-btn {
  background-color: #2563eb;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 8px 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}
.add-btn:hover, .manual-btn:hover {
  background-color: #1e40af;
  transform: scale(1.05);
}

.manual-add-section {
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: #f9fafb;
  padding: 10px;
  margin-top: 10px;
  margin-bottom: 10px;
  border-radius: 10px;
  border: 1px solid #e5e7eb;
}

/* Cədvəl */
.bag-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 0.95rem;
}
.bag-table th, .bag-table td {
  padding: 10px;
  border: 1px solid #e2e8f0;
  text-align: center;
}
.bag-table th {
  background: linear-gradient(135deg, #1e3a8a, #2563eb);
  color: white;
  font-weight: 600;
}
.bag-table tr:nth-child(even) {
  background-color: #f8fafc;
}
.bag-table tr:hover {
  background-color: #e0e7ff;
  transition: background 0.2s;
}

/* Alt düymə */
.modal-footer {
  text-align: right;
  margin-top: 10px;
}
.modal-footer .close-btn {
  padding: 8px 14px;
  border-radius: 8px;
  border: none;
  background-color: #ef4444;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, transform 0.2s;
}
.modal-footer .close-btn:hover {
  background-color: #b91c1c;
  transform: scale(1.05);
}

/* Scroll bar (modern görünüş) */
.modal-content::-webkit-scrollbar {
  width: 8px;
}
.modal-content::-webkit-scrollbar-thumb {
  background-color: rgba(100, 116, 139, 0.5);
  border-radius: 10px;
}
.modal-content::-webkit-scrollbar-thumb:hover {
  background-color: rgba(100, 116, 139, 0.7);
}


.action-icon {
  cursor: pointer;
  color: #333;
  transition: 0.2s;
}

.action-icon:hover {
  color: #409eff;
  transform: scale(1.2);

}
.print-icon {
  color: #007bff; /* mavi */
  cursor: pointer;
  transition: color 0.3s, transform 0.2s;
}

.print-icon:hover {
  color: #0056b3; /* tünd mavi hover */
  transform: scale(1.2);
}
.delete-icon {
  cursor: pointer;
  color: #ef4444;
  font-size: 16px;
  transition: 0.2s;
}
.delete-icon:hover {
  color: #b91c1c;
  transform: scale(1.2);
}
.pax-table tr.selected-row td {
  background: #bfdbfe !important; /* açıq mavi */
  font-weight: bold;
}
.pax-table tr.seat-occupied-row td {
  background: #ffd633 !important; /* sarı */
}

.seat-green {
  background: #5bfc60; /* yaşıl */
  color: black;
}
.seat-red {
  background: #ff4d4d; /* qırmızı */
  color: white;
}
.seat-yellow {
  background: #ffd633; /* sarı */
  color: black;
}
.seat-gray {
  background: #817f7f; /* darkgray */
  color: white!important;
}
.seat-blue {
  background: #3b82f6; /* mavi */
  color: white;
}
.seat-header-row {
  margin-bottom: 4px;
}

.seatmap-col {
  width: 100%;
  text-align: center;
  font-size: 14px;
  font-weight: bold;
  color: #1e3a8a;
  text-transform: uppercase;
}


.seat-empty {
  flex: 1;
  margin: 5px;
  border-radius: 5px;
  background: transparent; /* boş yer */
}
.flight-info {
  margin-top: 35px;
  padding: 15px;
  border-radius: 16px;
  background: linear-gradient(135deg, #fdfdfd, #f4f6fa);
  box-shadow: 0 6px 18px rgba(0,0,0,0.1);
}

.search-and-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.search-and-actions .global-search-bar {
  margin-bottom: 0;
}

.btn-manifest {
  background: linear-gradient(135deg, #1e3a8a, #2563eb);
  color: white;
  border: none;
  padding: 9px 20px;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: opacity 0.2s, transform 0.2s;
}

.btn-manifest:hover {
  opacity: 0.88;
  transform: translateY(-2px);
}

.flight-details {
  margin-top: 30px;
  display: grid;
  grid-template-columns: repeat(10, 1fr);
  gap: 16px;
}


.detail-card {
  background: white;
  padding: 12px 14px;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.08);
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.detail-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 14px rgba(0,0,0,0.15);
}
.detail-card strong {
  font-size: 0.8rem;
  color: #666;
}
.detail-card span {
  font-size: 1rem;
  font-weight: 600;
  margin-top: 4px;
  color: #222;
}

/* Passenger section */
.pax-section {
  display: flex;
  gap: 25px;
  margin-top: 40px;
  flex-wrap: nowrap; /* həmişə yan-yana olsunlar */
}

.tables-wrapper {
  flex: 3;
  display: flex;
  flex-direction: row;
  gap: 25px;
}

/* Soldakı və sağdakı panel ölçü nisbəti */
.panel {
  flex: 1;
  min-width: 650px;
  overflow-x: auto;
  background: linear-gradient(145deg, #ffffff, #f4f6fa);
  border-radius: 14px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.08);
  padding: 18px;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.panel:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 22px rgba(0,0,0,0.15);
}

/* Tab düymələri */
.tabs {
  display: flex;
  gap: 12px;
  margin-bottom: 18px;
}

.tabs button {
  flex: 1;
  padding: 10px 12px;
  border: none;
  border-radius: 10px;
  background: #f1f5f9;
  cursor: pointer;
  font-weight: 600;
  color: #333;
  transition: all 0.2s ease;
}

.tabs button:hover {
  background: #dbeafe;
  color: #1e3a8a;
}

.tabs button.active {
  background: linear-gradient(135deg, #1e3a8a, #2563eb);
  color: white;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
}

/* Table dizayn */
.pax-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  overflow: hidden;
  border-radius: 10px;
}

.pax-table th {
  background: linear-gradient(135deg, #1e3a8a, #2563eb);
  color: white;
  padding: 10px;
  font-size: 0.85rem;
  text-align: center;
  letter-spacing: 0.5px;
}

.global-search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #f0f4ff, #ffffff);
  border: 1.5px solid #c7d2fe;
  border-radius: 20px;
  padding: 6px 14px;
  margin-bottom: 12px;
  width: 230px;
  box-shadow: 0 2px 10px rgba(37, 99, 235, 0.1);
  transition: border-color 0.25s, box-shadow 0.25s;
}

.global-search-bar:focus-within {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15);
}

.search-icon {
  font-size: 0.75rem;
  flex-shrink: 0;
  opacity: 0.7;
}

.global-search-input {
  flex: 1;
  border: none;
  outline: none;
  font-size: 0.78rem;
  color: #1e3a8a;
  background: transparent;
  font-weight: 500;
}

.global-search-input::placeholder {
  color: #a5b4fc;
  font-weight: 400;
}

.search-clear {
  background: #e0e7ff;
  border: none;
  color: #6366f1;
  font-size: 0.7rem;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 50%;
  line-height: 1.4;
  transition: background 0.2s, color 0.2s;
}

.search-clear:hover {
  background: #ef4444;
  color: white;
}

.pax-table td {
  padding: 8px;
  font-size: 12px;
  border-bottom: 1px solid #f0f0f0;
  text-align: center;
  transition: background 0.2s ease;
  font-weight: 500;

}

.pax-table tr:nth-child(even) {
  background: #f9fafc;
}

.pax-table tr:hover td {
  background: #eef2ff;
  cursor: pointer;
}


/* Seatmap */
.seatmap-wrapper {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.select h3 {
  font-size: 1.1rem;
  color: #1e3a8a;
  margin-bottom: 10px;
}

.plane {
  margin: 20px auto;
  width: 100%;
  //border-top-left-radius: 50%;
  //border-top-right-radius: 50%;
}

.select {
  height: 0px;
  position: relative;
  overflow: hidden;
  text-align: center;
}

.select h1 {
  width: 60%;
  margin: 100px auto 35px auto;
}

ol {
  list-style: none;
  padding: 0;
  margin: 0;
}

.seats {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  justify-content: flex-start;
}

.seat {
  display: flex;
  flex: 0 0 48px;
  width: 48px;
  padding: 5px;
  position: relative;
}

.seat label {
  display: block;
  position: relative;
  width: 100%;
  text-align: center;
  font-size: 14px;
  font-weight: bolder;
  line-height: 1.5rem;
  padding: 4px 0;
  border-radius: 5px;
  color: black;
}

.seat label:hover {
  cursor: pointer;
}


.seat input[type=checkbox] {
  position: absolute;
}

@media (min-width: 1410px) and (max-width: 1700px) {
  .panel {
    min-width: 550px;
    padding: 18px 0px 18px 10px;
  }
  .pax-table th {
    padding: 10px 4px;
  }
  .pax-table td {
    padding: 8px 4px;
    font-size: 11px;
  }
  .seat {
    display: flex;
    flex: 0 0 46px;
    width: 46px;
  }
  .seat label {
    font-size: 13px;
  }
  .tables-wrapper {
    gap: 12px;
  }
  .pax-section {
    gap: 12px;
  }
}


@media (min-width: 1100px) and (max-width: 1410px) {
  .panel {
    min-width: 450px;
    padding: 18px 0px 18px 4px;
  }
  .pax-table th {
    padding: 10px 0px;
  }
  .pax-table td {
    padding: 8px 3px;
    font-size: 10px;
  }
  .seat {
    display: flex;
    flex: 0 0 36px;
    width: 36px;
    padding: 5px 3px;
  }
  .seat label {
    font-size: 11px;
  }
  .tables-wrapper {
    gap: 10px;
  }
  .pax-section {
    gap: 10px;
  }
}

</style>
