import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { persistReducer, persistStore } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';

import serverReducer from './serverSlice';
import recordingsReducer from './recordingsSlice';

const rootReducer = combineReducers({
  server: serverReducer,
  recordings: recordingsReducer,
});

// on persiste les enregistrements et les infos serveur pour les retrouver
// au prochain lancement de l'app
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['recordings', 'server'],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  // redux-persist envoie des actions non sérialisables, on désactive le check
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

export const persistor = persistStore(store);
