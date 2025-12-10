// Export predictions to CSV

interface PredictionExport {
  id: string;
  date: string;
  location?: string;
  dry_green_g: number;
  dry_dead_g: number;
  dry_clover_g: number;
  gdm_g: number;
  dry_total_g: number;
  confidence_score: number;
  ndvi?: number;
  height?: number;
  weather?: string;
}

export function exportToCSV(predictions: PredictionExport[], filename: string = 'predictions.csv') {
  if (predictions.length === 0) return;

  // Define headers
  const headers = [
    'ID',
    'Date',
    'Location',
    'Dry Green (g)',
    'Dry Dead (g)',
    'Dry Clover (g)',
    'GDM (g)',
    'Total Dry (g)',
    'Confidence (%)',
    'NDVI',
    'Height (cm)',
    'Weather'
  ];

  // Create CSV rows
  const rows = predictions.map(p => [
    p.id,
    p.date,
    p.location || '',
    p.dry_green_g,
    p.dry_dead_g,
    p.dry_clover_g,
    p.gdm_g,
    p.dry_total_g,
    p.confidence_score,
    p.ndvi || '',
    p.height || '',
    p.weather || ''
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  // Create and trigger download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
