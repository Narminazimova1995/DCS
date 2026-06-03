import api from './api'

const ENDPOINT = 'Bgr'
export default {



//     getQty(flt) {
//         return api.get(`${ENDPOINT}/qty?flt=${flt}`)
//     },
//     getFlights() {
//         return api.get(`${ENDPOINT}/flight`)
//     },
//     getBarcode(text) {
//         return api.get(`${ENDPOINT}/barcodePax?text=${text}`)
//     },
//     getManualPax(flight) {
//         return api.get(`${ENDPOINT}/manualPax?flight=${flight}`)
//     },

    getQty(flt) {
        return api.get(`${ENDPOINT}/getseatqty?flt=${flt}`)
    },
    getFlights() {
        return api.get(`${ENDPOINT}/getflights`)
    },

    getManualPax(flight) {
        return api.get(`${ENDPOINT}/androidgetpaxmanual?flight=${flight}`)
    },
    getBarcode(search) {
        let params = {
            ...search,
        }
        return api.post(ENDPOINT + '/androidcheckseat', params)
    },
    checkInBrIn(search) {
        let params = {
            ...search,
        }
        return api.post(ENDPOINT + '/checkinbrin', params)
    }

}
