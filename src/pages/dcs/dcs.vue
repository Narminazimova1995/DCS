<template>
  <div id="dcsApp">
    <div class="overlay"></div>

    <main>
      <div class="flight-section">
        <p v-if="flights.length === 0" class="no-flight">No flights found</p>

        <div v-else class="flight-cards">
          <div class="flight-card" v-for="flight in flights" :key="flight.id">
            <div class="flight-info">
              <div class="route">
                <span class="city">{{ flight.departure }}</span>
                <i class="fas fa-plane"></i>
                <span class="city">{{ flight.arrival }}</span>
              </div>
              <div class="details">
                <div class="detail">
                  <label>Flight No:</label>
                  <span>{{ flight.number }}</span>
                </div>
                <div class="detail">
                  <label>Date:</label>
                  <span>{{ flight.date }}</span>
                </div>
                <div class="detail">
                  <label>Time:</label>
                  <span>{{ flight.time }}</span>
                </div>
                <div class="detail">
                  <label>Status:</label>
                  <span :class="flight.status">{{ flight.status }}</span>
                </div>
              </div>
            </div>
            <div class="flight-actions">
              <button class="select-btn" @click="goToFlight(flight.id)">Select</button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
import axios from "axios"
import agentService from "@/services/agentService";

export default {
  name: 'dcsApp',
  data() {
    return {
      flights: []
    }
  },
  methods: {
    async fetchFlights() {
      try {
        const response = await agentService.getflightbydest()
        const apiFlights = response.data.data

        this.flights = apiFlights.map(f => ({
          id: f.id,
          departure: f.origin,
          arrival: f.dest,
          number: `${f.aln}${f.flt}`,
          date: f.date,
          time: f.time,
          status: f.fcT_TIME ? "On-Time" : "Delayed",
          aln: f.aln,
          flt: f.flt,
          dest: f.dest,
          origin: f.origin,
          fcT_TIME: f.fcT_TIME,
          arV_TIME: f.arV_TIME,
          ac_type: f.ac_type,
          ac_reg: f.ac_reg,
          crew: f.crew,
          cabin: f.cabin,
          terminal: f.terminal,
          gate: f.gate,
          pim: f.pim,
          psm: f.psm,
          ldm: f.ldm,
          mvt: f.mvt,
          totalPAX: f.totalPAX,
          adult: f.adult,
          child: f.child,
          infant: f.infant,
          qty: f.qty,
          baG_KG: f.baG_KG,
          boarded: f.boarded,
          total: f.total,
          excluded: f.excluded
        }))
      } catch (err) {
        console.error("Flights fetch error:", err)
      }
    },
    goToFlight(id) {
      const selectedFlight = this.flights.find(f => f.id === id)

      if (selectedFlight) {
        localStorage.setItem('selectedFlight', JSON.stringify(selectedFlight))
        this.$nextTick(() => {
          this.$router.push({ name: 'FlightDetails' })
        })
      }
    }

  },
  mounted() {
    this.fetchFlights()
  }
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

#dcsApp {
  min-height: 100vh;
  position: relative;
  color: #fff;
  display: flex;
  flex-direction: column;
}

#dcsApp::before {
  content: "";
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('/src/assets/azal1.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  z-index: -1;
}

.overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(0, 45, 85, 0.8) 0%, rgba(4, 25, 50, 0.9) 100%);
  z-index: 0;
}

main {
  margin-top: 100px;
  flex: 1;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 50px;
  position: relative;
  z-index: 1;
}

.flight-section {
  width: 100%;
  max-width: 1100px;
}

h2 {
  font-size: 2.5rem;
  margin-bottom: 30px;
  text-align: center;
  color: #1E90FF;
}

.no-flight {
  text-align: center;
  font-size: 1.5rem;
  font-weight: 600;
  color: #ff6b6b;
  margin-top: 20px;
}

.flight-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 25px;
}

.flight-card {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 20px;
  padding: 30px;
  transition: all 0.3s ease;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.25);
}

.flight-card:hover {
  transform: translateY(-5px);
  background: rgba(255, 255, 255, 0.12);
}

.route {
  display: flex;
  align-items: center;
  gap: 15px;
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 20px;
}

.route i {
  color: #1E90FF;
  font-size: 1.5rem;
}

.city {
  font-size: 1.6rem;
  font-weight: 700;
}

.details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.detail {
  display: flex;
  flex-direction: column;
}

.detail label {
  font-weight: 600;
  font-size: 0.9rem;
  opacity: 0.8;
}

.detail span {
  font-size: 1.2rem;
  font-weight: 500;
}

.On-Time {
  color: #32CD32;
  font-weight: 700;
}

.Delayed {
  color: #FF4500;
  font-weight: 700;
}

.select-btn {
  padding: 14px 28px;
  background: #1E90FF;
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.select-btn:hover {
  background: #0077e6;
  transform: scale(1.05);
}
</style>
