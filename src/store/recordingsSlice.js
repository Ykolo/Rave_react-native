import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
};

const recordingsSlice = createSlice({
  name: 'recordings',
  initialState,
  reducers: {
    addRecording: (state, action) => {
      state.items.push(action.payload);
    },
    // on enlève l'enregistrement dont l'id correspond
    removeRecording: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
});

export const { addRecording, removeRecording } = recordingsSlice.actions;

export default recordingsSlice.reducer;
