export const exportTasksCSV = (tasks) => {
  const headers = ['Title', 'Description', 'Status', 'Priority', 'Category', 'Due Date', 'Tags', 'Favorite', 'Pinned'];
  const rows = tasks.map((t) => [
    `"${(t.title || '').replace(/"/g, '""')}"`,
    `"${(t.description || '').replace(/"/g, '""')}"`,
    t.status,
    t.priority,
    t.category,
    t.dueDate ? new Date(t.dueDate).toISOString().split('T')[0] : '',
    `"${(t.tags || []).map((tag) => tag.name).join(', ')}"`,
    t.isFavorite ? 'Yes' : 'No',
    t.isPinned ? 'Yes' : 'No',
  ]);

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `taskflow-export-${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

export const exportTasksJSON = (tasks) => {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `taskflow-export-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

export const importTasksFromCSV = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const lines = e.target.result.split('\n').filter(Boolean);
        const tasks = lines.slice(1).map((line) => {
          const cols = line.match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g) || [];
          const clean = (s) => s?.replace(/^"|"$/g, '').replace(/""/g, '"') || '';
          return {
            title: clean(cols[0]) || 'Imported Task',
            description: clean(cols[1]) || '',
            status: clean(cols[2]) || 'pending',
            priority: clean(cols[3]) || 'medium',
            category: clean(cols[4]) || 'General',
            dueDate: clean(cols[5]) || null,
          };
        });
        resolve(tasks);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });

export const exportTasksPDF = async (tasks) => {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text('TaskFlow Export', 14, 20);
  doc.setFontSize(10);
  let y = 35;
  tasks.forEach((t, i) => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }
    doc.text(`${i + 1}. ${t.title} [${t.status}] - ${t.priority}`, 14, y);
    y += 8;
    if (t.description) {
      doc.text(t.description.slice(0, 80), 18, y);
      y += 8;
    }
  });
  doc.save(`taskflow-export-${new Date().toISOString().split('T')[0]}.pdf`);
};
