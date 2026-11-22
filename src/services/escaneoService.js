import { get, post } from './api';

export const registerScan = ({ idUsuario, idResiduo, cantidad }) =>
  post('/escaneos', { idUsuario, idResiduo, cantidad });

export const getScansByUser = (idUsuario) => get(`/escaneos/usuario/${idUsuario}`);