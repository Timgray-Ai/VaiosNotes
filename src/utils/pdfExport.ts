import { jsPDF } from 'jspdf';
import { Note } from '@/types/note';

const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

const resolveFirstOk = async (candidates: string[]): Promise<Response | null> => {
  for (const url of candidates) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch (_) {}
  }
  return null;
};

const tryLoadGreekFont = async (doc: jsPDF) => {
  try {
    const regularRes = await resolveFirstOk([
      '/fonts/Roboto-Regular.ttf',
      'fonts/Roboto-Regular.ttf',
      './fonts/Roboto-Regular.ttf',
    ]);
    if (!regularRes) return false;
    const bufRegular = await regularRes.arrayBuffer();
    const b64Regular = arrayBufferToBase64(bufRegular);
    // @ts-ignore
    doc.addFileToVFS('Roboto-Regular.ttf', b64Regular);
    // @ts-ignore
    doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal');
    const boldRes = await resolveFirstOk([
      '/fonts/Roboto-Bold.ttf',
      'fonts/Roboto-Bold.ttf',
      './fonts/Roboto-Bold.ttf',
    ]);
    if (boldRes) {
      const bufBold = await boldRes.arrayBuffer();
      const b64Bold = arrayBufferToBase64(bufBold);
      // @ts-ignore
      doc.addFileToVFS('Roboto-Bold.ttf', b64Bold);
      // @ts-ignore
      doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold');
    }
    doc.setFont('Roboto', 'normal');
    return true;
  } catch {
    return false;
  }
};

export const generateBackupPdfBlob = async (notes: Note[]): Promise<Blob> => {
  // A4 portrait
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  // Try to enable Unicode (Greek) support by loading a TTF from assets
  await tryLoadGreekFont(doc);
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48; // ~18mm
  const maxWidth = pageWidth - (margin * 2);

  const addFooter = (pageNum: number, total?: number) => {
    const text = total ? `${pageNum} / ${total}` : String(pageNum);
    doc.setFont('Roboto', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(120);
    doc.text(text, pageWidth - margin, pageHeight - 24, { align: 'right' as any });
  };

  let y = margin;

  // Cover page
  doc.setFont('Roboto', 'bold');
  doc.setFontSize(28);
  doc.text('VaiosNotes Backup', margin, y);
  y += 28;

  doc.setFont('Roboto', 'normal');
  doc.setFontSize(12);
  const now = new Date();
  const dateStr = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    .toISOString()
    .slice(0, 10);
  doc.text(`Date (UTC): ${dateStr}`, margin, y);
  y += 18;
  doc.text(`Total Notes: ${notes.length}`, margin, y);

  addFooter(1);

  // Each note on its own section, page break between notes for clarity
  let pageNum = 1;
  if (notes.length === 0) {
    doc.addPage();
    pageNum += 1;
    y = margin;
    doc.setFont('Roboto', 'bold');
    doc.setFontSize(16);
    doc.text('No notes to back up', margin, y);
    addFooter(pageNum);
  } else {
    notes.forEach((note, index) => {
      // For first note, continue on cover page if there is space; otherwise new page
      if (index === 0) {
        y += 32;
        if (y > pageHeight - margin - 100) {
          doc.addPage();
          pageNum += 1;
          y = margin;
        }
      } else {
        doc.addPage();
        pageNum += 1;
        y = margin;
      }

      // Title
      doc.setFont('Roboto', 'bold');
      doc.setFontSize(18);
      const title = note.title || 'Untitled Note';
      const titleLines = doc.splitTextToSize(title, maxWidth);
      doc.text(titleLines, margin, y);
      y += titleLines.length * 20;

      // Meta
      doc.setFont('Roboto', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(100);
      const createdIso = new Date(note.createdAt).toISOString();
      const updatedIso = new Date(note.updatedAt).toISOString();
      const metaLines = [
        `Created: ${createdIso}`,
        `Updated: ${updatedIso}`,
      ];
      metaLines.forEach((line) => {
        doc.text(line, margin, y);
        y += 16;
      });

      // Body
      doc.setTextColor(0);
      doc.setFontSize(13);
      const content = note.content || '';
      const contentLines = doc.splitTextToSize(content, maxWidth);
      contentLines.forEach((line: string) => {
        if (y > pageHeight - margin - 24) {
          addFooter(pageNum);
          doc.addPage();
          pageNum += 1;
          y = margin;
        }
        doc.text(line, margin, y);
        y += 18;
      });

      addFooter(pageNum);
    });
  }

  return doc.output('blob');
};


