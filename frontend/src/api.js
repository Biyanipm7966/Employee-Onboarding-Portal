import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:3001/api' });

export const getEmployees = () => api.get('/employees').then(r => r.data);
export const getEmployee = (id) => api.get(`/employees/${id}`).then(r => r.data);
export const createEmployee = (data) => api.post('/employees', data).then(r => r.data);
export const updateEmployee = (id, data) => api.patch(`/employees/${id}`, data).then(r => r.data);
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);

export const updateTask = (id, data) => api.patch(`/tasks/${id}`, data).then(r => r.data);
