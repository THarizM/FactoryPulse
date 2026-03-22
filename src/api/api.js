import axios from 'axios';

const BASE = 'http://localhost:5678/webhook';

export const ENDPOINTS = {
  machines: `${BASE}/356a1f9e-5bf5-4554-aad0-d62268dac65b`,
  operators: `${BASE}/b4dc4114-4fe2-4ff7-bc36-1c804fdcc00e`,
  logs: `${BASE}/474cc9ba-8e32-4f13-ac4b-c32cc8a2d38e`,
  ai: `${BASE}/07785add-7b5e-4132-a351-f6fd3fafc14a`,
};

export async function fetchMachines() {
  const { data } = await axios.get(ENDPOINTS.machines);
  return data;
}

export async function fetchOperators() {
  const { data } = await axios.get(ENDPOINTS.operators);
  return data;
}

export async function fetchLogs() {
  const { data } = await axios.get(ENDPOINTS.logs);
  return data;
}

export async function fetchAI() {
  const { data } = await axios.get(ENDPOINTS.ai);
  return data;
}
