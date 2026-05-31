import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  ip: '',
  port: '',
  connected: false,
  models: [],
  selectedModel: null,
};

const serverSlice = createSlice({
  name: 'server',
  initialState,
  reducers: {
    // si on change l'ip ou le port il faut retester la connexion
    setIp: (state, action) => {
      state.ip = action.payload;
      state.connected = false;
    },
    setPort: (state, action) => {
      state.port = action.payload;
      state.connected = false;
    },
    setConnected: (state, action) => {
      state.connected = action.payload;
    },
    setModels: (state, action) => {
      state.models = action.payload;
    },
    setSelectedModel: (state, action) => {
      state.selectedModel = action.payload;
    },
  },
});

export const { setIp, setPort, setConnected, setModels, setSelectedModel } =
  serverSlice.actions;

// url de base reconstruite à partir de l'ip et du port saisis dans Home
export const selectBaseUrl = (state) => {
  const { ip, port } = state.server;
  if (!ip || !port) return null;
  return `http://${ip}:${port}`;
};

export default serverSlice.reducer;
