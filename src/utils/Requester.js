import axios from 'axios'

// In `npm run dev` the Vite server forwards /api to the API (see vite.config.js), because it
// only allows our real sites (CORS). The build talks to it directly.
const API_URL = import.meta.env.DEV ? '/api/kaskoto' : 'https://api.zastrahovaite.com/api/v1/kaskoto'

axios.defaults.headers.post['Content-Type'] = 'application/json'

const loadInitialData = async () => (
  // Without a limit a hanging server leaves the client with the spinner and no retry button.
  (await axios.get(API_URL, { timeout: 15000 })).data
)

const getVehicle = async (reg_no, reg_cert_no) => (
  (await axios.post(API_URL + '/vehicle', {
    reg_no, reg_cert_no
  })).data
)

const placeOrder = async payload => (
  (await axios.post(API_URL + '/order', payload)).data
)

// Opens the contract, filled with the client's details, in a new tab. A plain form and not
// axios: pop-up blockers allow it, and phones show the PDF in their own viewer.
const openContractPreview = fields => {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = API_URL + '/contract-preview'
  form.target = '_blank'
  Object.entries(fields).forEach(([name, value]) => {
    const input = document.createElement('input')
    input.type = 'hidden'
    input.name = name
    input.value = value ?? ''
    form.append(input)
  })
  document.body.append(form)
  form.submit()
  form.remove()
}

export default {
  loadInitialData,
  getVehicle,
  placeOrder,
  openContractPreview
}
