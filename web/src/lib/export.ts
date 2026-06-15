import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export interface ExportColumn {
  header: string;
  key: string;
  width?: number;
}

export interface ExportOptions {
  title: string;
  filename: string;
  columns: ExportColumn[];
  data: Record<string, any>[];
  subtitle?: string;
}

/**
 * Resolve a potentially nested key like "rawMaterial.name" from a data row.
 */
function resolveValue(row: Record<string, any>, key: string): any {
  return key.split('.').reduce((obj, k) => obj?.[k], row);
}

/**
 * Export data as PDF using jsPDF + autoTable.
 */
export function exportToPDF({ title, filename, columns, data, subtitle }: ExportOptions) {
  const doc = new jsPDF({ orientation: 'landscape' });

  // Title
  doc.setFontSize(18);
  doc.text(title, 14, 20);

  // Subtitle (e.g. date range)
  if (subtitle) {
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(subtitle, 14, 28);
  }

  // Generated timestamp
  doc.setFontSize(9);
  doc.setTextColor(150);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, subtitle ? 34 : 28);

  const startY = subtitle ? 40 : 34;

  autoTable(doc, {
    startY,
    head: [columns.map((c) => c.header)],
    body: data.map((row) => columns.map((c) => {
      const val = resolveValue(row, c.key);
      return val != null ? String(val) : '-';
    })),
    styles: { fontSize: 8, cellPadding: 3 },
    headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 245, 245] },
  });

  doc.save(`${filename}.pdf`);
}

/**
 * Export data as Excel (.xlsx) using SheetJS.
 */
export function exportToExcel({ title, filename, columns, data, subtitle }: ExportOptions) {
  // Build rows from nested data
  const rows = data.map((row) => {
    const obj: Record<string, any> = {};
    columns.forEach((col) => {
      const val = resolveValue(row, col.key);
      obj[col.header] = val != null ? val : '';
    });
    return obj;
  });

  const wb = XLSX.utils.book_new();

  // Create header rows for title/subtitle
  const headerRows: any[][] = [[title]];
  if (subtitle) headerRows.push([subtitle]);
  headerRows.push([`Generated: ${new Date().toLocaleString()}`]);
  headerRows.push([]); // blank row

  const ws = XLSX.utils.aoa_to_sheet(headerRows);

  // Append data rows starting after the header
  XLSX.utils.sheet_add_json(ws, rows, { origin: `A${headerRows.length + 1}` });

  // Set column widths
  ws['!cols'] = columns.map((c) => ({ wch: c.width || 18 }));

  XLSX.utils.book_append_sheet(wb, ws, 'Report');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}
