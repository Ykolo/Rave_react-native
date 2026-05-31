import * as FileSystem from 'expo-file-system/legacy';

// requête par défaut "/" pour vérifier que le serveur répond
export async function testConnection(baseUrl) {
  const response = await fetch(`${baseUrl}/`);
  if (!response.ok) throw new Error(`Statut ${response.status}`);
  return response.text();
}

// liste des modèles dispo sur le serveur (json)
export async function fetchModels(baseUrl) {
  const response = await fetch(`${baseUrl}/getmodels`);
  if (!response.ok) throw new Error(`Statut ${response.status}`);
  return response.json();
}

export async function selectModel(baseUrl, name) {
  const response = await fetch(`${baseUrl}/selectModel/${name}`);
  if (!response.ok) throw new Error(`Statut ${response.status}`);
  return response.text();
}

// envoi du clip au serveur, le calcul RAVE se lance automatiquement
export async function uploadClip(baseUrl, uri) {
  const result = await FileSystem.uploadAsync(`${baseUrl}/upload`, uri, {
    fieldName: 'file',
    httpMethod: 'POST',
    uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    headers: { filename: uri },
  });
  if (result.status >= 400) throw new Error(`Statut ${result.status}`);
  return result.body;
}

// récupère le fichier transformé et le sauve à l'emplacement donné
export async function downloadResult(baseUrl, destination) {
  const { uri } = await FileSystem.downloadAsync(
    `${baseUrl}/download`,
    destination
  );
  return uri;
}
