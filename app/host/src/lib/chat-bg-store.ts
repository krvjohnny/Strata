/** The chat background picture, kept in IndexedDB when it is too large for localStorage.
 *  Every preference shares one localStorage quota (~5 MB for the whole origin); a phone photo as a
 *  data URL is several megabytes on its own, so such a picture is stored here and the preferences
 *  carry only a flag (`chatBackgroundStored`) saying to read it back at start. This has its own
 *  database, so it never interferes with the chat photos ('strata-photos'). */

const KEY = 'chat-background';

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('strata-chat-bg', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('background');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('Could not open the background store.'));
  });
}

/** Store the data URL of the chat background, replacing whatever was there. */
export async function saveChatBackgroundDataUrl(dataUrl: string): Promise<void> {
  const db = await database();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('background', 'readwrite');
    tx.objectStore('background').put(dataUrl, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(new Error('This picture could not be saved.'));
  });
  db.close();
}

/** The stored data URL, or null when there is none. */
export async function readChatBackgroundDataUrl(): Promise<string | null> {
  if (typeof indexedDB === 'undefined') return null;
  const db = await database();
  const value = await new Promise<string | null>((resolve, reject) => {
    const request = db.transaction('background', 'readonly').objectStore('background').get(KEY);
    request.onsuccess = () => resolve(typeof request.result === 'string' ? request.result : null);
    request.onerror = () => reject(new Error('Could not read the background.'));
  });
  db.close();
  return value;
}

/** Forget the stored picture: the background was removed, or replaced by one kept inline. */
export async function deleteChatBackgroundDataUrl(): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  try {
    const db = await database();
    await new Promise<void>((resolve) => {
      const tx = db.transaction('background', 'readwrite');
      tx.objectStore('background').delete(KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch { /* best effort cleanup */ }
}