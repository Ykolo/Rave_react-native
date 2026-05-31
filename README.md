# RAVE - Transfert de timbre

Application React Native (Expo) permettant d'enregistrer des clips audio et de les
envoyer à un serveur RAVE pour appliquer un transfert de timbre, puis d'écouter le
résultat.

## Fonctionnalités

- **Home** : saisie de l'adresse IP et du port du serveur, test de la connexion.
- **Record** : enregistrement micro, lecture, sauvegarde nommée, liste des
  enregistrements avec réécoute et suppression.
- **RAVE** : choix d'un clip (son de démo, enregistrement, ou fichier du téléphone),
  sélection du modèle, envoi au serveur et lecture de l'original et du résultat.

La navigation entre les trois vues se fait par swipe. Les données partagées (serveur,
modèles, enregistrements) sont gérées avec Redux Toolkit et persistées via
redux-persist.

## Installation

```
npm install
npx expo start
```

Scanner le QR-Code avec l'application Expo Go.

## Serveur

Le serveur Python (Flask) est fourni séparément. Renseigner son IP et son port dans
la vue Home, puis tester la connexion avant d'envoyer un clip.

## Stack

- Expo SDK 56
- React Navigation (material-top-tabs)
- Redux Toolkit + redux-persist
- expo-audio, expo-file-system, expo-document-picker, expo-asset
