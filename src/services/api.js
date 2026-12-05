import axios from 'axios';

const api = axios.create({
  baseURL: 'http://191.203.73.242:3000', // IP da tua máquina na rede local
  timeout: 10000,
});

export default api;