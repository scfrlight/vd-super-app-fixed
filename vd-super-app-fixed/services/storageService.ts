import { FileData, SingleFileExtractionResult } from '../types';

const DB_NAME = 'VdSuperAppDB';
const DB_VERSION = 1;
const STORE_FILES = 'files';
const STORE_RESULTS = 'results';

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => reject('IndexedDB error: ' + (event.target as any).errorCode);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_FILES)) {
        db.createObjectStore(STORE_FILES, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_RESULTS)) {
        db.createObjectStore(STORE_RESULTS, { keyPath: 'fileId' });
      }
    };

    request.onsuccess = (event) => resolve((event.target as IDBOpenDBRequest).result);
  });
};

export const saveFileToDB = async (fileData: FileData): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_FILES, 'readwrite');
    const store = tx.objectStore(STORE_FILES);
    const record = {
      id: fileData.id,
      name: fileData.file.name,
      type: fileData.file.type,
      size: fileData.file.size,
      file: fileData.file,
      timestamp: Date.now(),
    };
    store.put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

export const saveResultToDB = async (fileId: string, result: SingleFileExtractionResult): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_RESULTS, 'readwrite');
    const store = tx.objectStore(STORE_RESULTS);
    // Ephemeral blob: URLs do not survive page reloads
    const sanitizedResult: SingleFileExtractionResult = {
      ...result,
      fileId,
      audioUrl: null,
      ttsAudioUrl: null,
    };
    store.put(sanitizedResult);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

export const removeFileFromDB = async (fileId: string): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_FILES, STORE_RESULTS], 'readwrite');
    tx.objectStore(STORE_FILES).delete(fileId);
    tx.objectStore(STORE_RESULTS).delete(fileId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};

export const getAllFilesFromDB = async (): Promise<FileData[]> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_FILES, 'readonly');
    const store = tx.objectStore(STORE_FILES);
    const request = store.getAll();
    request.onsuccess = async () => {
      try {
        const records = [...(request.result || [])].sort(
          (a: any, b: any) => (a.timestamp || 0) - (b.timestamp || 0)
        );
        const fileDataList: FileData[] = [];
        for (const rec of records) {
          let file = rec.file;
          if (!file && rec.base64) {
            const res = await fetch(`data:${rec.type};base64,${rec.base64}`);
            const blob = await res.blob();
            file = new File([blob], rec.name, { type: rec.type });
          }
          if (!file) continue;
          const previewUrl = URL.createObjectURL(file);
          fileDataList.push({
            id: rec.id,
            file,
            previewUrl,
            name: rec.name,
            type: rec.type,
            size: rec.size,
          });
        }
        resolve(fileDataList);
      } catch (err) {
        reject(err);
      }
    };
    request.onerror = () => reject(request.error);
  });
};

export const getAllResultsFromDB = async (): Promise<Record<string, SingleFileExtractionResult>> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_RESULTS, 'readonly');
    const store = tx.objectStore(STORE_RESULTS);
    const request = store.getAll();
    request.onsuccess = () => {
      const records = request.result || [];
      const resultsMap: Record<string, SingleFileExtractionResult> = {};
      records.forEach((rec: any) => {
        if (!rec?.fileId) return;
        const { fileId, ...rest } = rec;
        resultsMap[fileId] = {
          ...(rest as SingleFileExtractionResult),
          fileId,
          audioUrl: null,
          ttsAudioUrl: null,
        };
      });
      resolve(resultsMap);
    };
    request.onerror = () => reject(request.error);
  });
};

export const clearDB = async (): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([STORE_FILES, STORE_RESULTS], 'readwrite');
    tx.objectStore(STORE_FILES).clear();
    tx.objectStore(STORE_RESULTS).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
};
