import axios from 'axios';

const api = axios.create({
  baseURL: 'http://177.134.150.56:3000', // IP da tua máquina na rede local
  timeout: 10000,
});

export default api;