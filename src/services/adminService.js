import api from './api'

const ENDPOINT = 'Admin'

export default {
  getFlights(date) {
    return api.get(`${ENDPOINT}/getflight?date=${date}`)
  },
}
