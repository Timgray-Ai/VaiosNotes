import { Note } from '@/types/note';
import { generateBackupPdfBlob } from '@/utils/pdfExport';

const formatUtcYmd = (): string => {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1] || '';
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const backupNotesToDocuments = async (notes: Note[]): Promise<{ method: 'save-picker' | 'share' | 'capacitor' | 'fs-access' | 'download'; filename: string; path?: string } > => {
  const filename = `VaiosNotes-backup-${formatUtcYmd()}.pdf`;
  const blob = await generateBackupPdfBlob(notes);

  // 1) Web/Chrome: showSaveFilePicker to let user choose exact location/name
  const hasSavePicker = typeof (window as any).showSaveFilePicker === 'function';
  if (hasSavePicker) {
    try {
      // @ts-ignore
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: filename,
        types: [
          {
            description: 'PDF file',
            accept: { 'application/pdf': ['.pdf'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { method: 'save-picker', filename };
    } catch (_) {
      // continue
    }
  }

  // 2) Native (Capacitor): write to cache then open Share sheet so user can pick destination app/location
  try {
    const { Capacitor } = await import('@capacitor/core');
    if (Capacitor.isNativePlatform()) {
      const { Filesystem, Directory } = await import('@capacitor/filesystem');
      const { Share } = await import('@capacitor/share');
      const base64 = await blobToBase64(blob);
      const tempPath = `VaiosNotes/${filename}`;
      await Filesystem.writeFile({ path: tempPath, data: base64, directory: Directory.Cache, recursive: true });
      const uriRes = await Filesystem.getUri({ path: tempPath, directory: Directory.Cache });
      try {
        await Share.share({
          title: 'Save backup PDF',
          text: 'Choose a location to save your backup',
          url: uriRes.uri,
          dialogTitle: 'Save backup PDF',
        });
        return { method: 'share', filename, path: uriRes.uri };
      } catch (_) {
        // As a fallback, save to Documents/VaiosNotes_backup (no picker)
        try { await (Filesystem as any).requestPermissions?.(); } catch(_) {}
        await Filesystem.mkdir({ path: 'VaiosNotes_backup', directory: Directory.Documents, recursive: true }).catch(() => {});
        await Filesystem.writeFile({ path: `VaiosNotes_backup/${filename}`, data: base64, directory: Directory.Documents, recursive: true });
        return { method: 'capacitor', filename };
      }
    }
  } catch (_) {}

  // 3) Web (Chrome/Android): Directory picker as alternative
  const canUseFsAccess = 'showDirectoryPicker' in window;
  if (canUseFsAccess) {
    try {
      // @ts-ignore
      const dirHandle: FileSystemDirectoryHandle = await (window as any).showDirectoryPicker({ id: 'vaios-documents' });
      const backupDirHandle = await dirHandle.getDirectoryHandle('VaiosNotes_backup', { create: true });
      const fileHandle = await backupDirHandle.getFileHandle(filename, { create: true });
      const writable = await fileHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { method: 'fs-access', filename };
    } catch (_) {}
  }

  // 4) Fallback: download
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return { method: 'download', filename };
};


