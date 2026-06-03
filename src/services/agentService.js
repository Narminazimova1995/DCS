import api from './api'

const ENDPOINT = '/agent'
export default {

    load(search, page = null, limit = null) {
        let params = {
            ...search,
        }
        if (page && limit) {
            params = {...params, page, limit}
        }

        return api.get(ENDPOINT + '/get', {params})
    },
    getList(search, page = null, limit = null) {
        let params = {
            ...search,
        }
        if (page && limit) {
            params = {...params, page, limit}
        }

        return api.get(ENDPOINT + '/getList', { params })
    },

    remove(id) {
        return api.delete(`${ENDPOINT}/${id}`)
    },

    getflightbydest() {
        return api.get(`${ENDPOINT}/getflightbydest`)
    },
    getallpax(id, user_id) {
        return api.get(`${ENDPOINT}/getallpax?flight_id=${id}&userid=${user_id}`)
    },
    getboardpassdatabypaxid(pax) {
        return api.get(`${ENDPOINT}/getboardpassdatabypaxid?pax_id=${pax}`)
    },
    deletebag(bag_id) {
        return api.post(`${ENDPOINT}/deletebag?bag_id=${bag_id}`)
    },
    getbagtagdata(bag_id) {
        return api.get(`${ENDPOINT}/getbagtagdata?bag_id=${bag_id}`)
    },
    getseatmap(id) {
        return api.get(`${ENDPOINT}/getseatmap?flight_id=${id}`)
    },
    getpaxbag(paxId) {
        return api.get(`${ENDPOINT}/getpaxbag?pax_id=${paxId}`)
    },
    checkseat(search) {
        let params = {
            ...search,
        }
        return api.post(ENDPOINT + '/checkseatasync', params)
    },
    paxuncheck(search) {
        let params = {
            ...search,
        }
        return api.post(ENDPOINT + '/paxuncheckasync', params)
    },
    excludepax(search) {
        let params = {
            ...search,
        }
        return api.post(ENDPOINT + '/excludepaxasync', params)
    },
    create(search) {
        let params = {
            ...search,
        }
        return api.post(ENDPOINT + '/add', params)
    },
    addbag(search) {
        let params = {
            ...search,
        }
        return api.post(ENDPOINT + '/addbag', params)
    },
    getbagno(search) {
        let params = {
            ...search,
        }
        return api.post(ENDPOINT + '/getbagno', params)
    },

    getmanifest(dateAndFltno, user_id) {
        return api.get(`${ENDPOINT}/getmanifest?dateAndFltno=${encodeURIComponent(dateAndFltno)}&user_id=${user_id}`)
    },

    getmanifestheader(flight_id) {
        return api.get(`${ENDPOINT}/getmanifestheader?flight_id=${flight_id}`)
    },

    getflighttotal(flight_id) {
        return api.get(`${ENDPOINT}/getflighttotal?flight_id=${flight_id}`)
    },

}
