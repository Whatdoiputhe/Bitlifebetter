import { exportName, parseSave, type SaveFile } from '../state/save';
import { putLife } from '../state/storage';

/** Hands the save to the phone's share sheet, or downloads it where sharing files is not possible. */
export async function exportLife(save: SaveFile): Promise<void> {
  const file = new File([JSON.stringify(save)], exportName(save), { type: 'application/json' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Adds the save as a new life. Never replaces one that is already here. */
export async function importLife(file: File): Promise<string> {
  const save = parseSave(await file.text());
  const id = crypto.randomUUID();
  await putLife({ ...save, id, revision: 1, savedAt: Date.now() }, 0);
  return id;
}
