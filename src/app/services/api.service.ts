import axios from "axios";
import { environment } from "../../environments/environment";

const API = environment.apiUrl;

// Configuración de axios con timeout más largo
const axiosConfig = {
  timeout: 30000, // 30 segundos
  maxContentLength: 50 * 1024 * 1024, // 50MB
  maxBodyLength: 50 * 1024 * 1024, // 50MB
};

export class ApiService {
  static async register(data: any) {
    return axios.post(`${API}/register`, data, axiosConfig);
  }

  static async login(email: string, password: string) {
    return axios.post(`${API}/login`, { email, password }, axiosConfig);
  }

  static async getProfile(id: number) {
    return axios.get(`${API}/profile/${id}`, axiosConfig);
  }

  static async uploadPhoto(id: number, image_base64: string) {
    return axios.put(`${API}/profile/photo/${id}`, { image_base64 }, {
      ...axiosConfig,
      timeout: 60000, // 60 segundos para subir foto
    });
  }

  static async getPhoto(id: number) {
    return axios.get(`${API}/profile/photo/${id}`, axiosConfig);
  }
}
