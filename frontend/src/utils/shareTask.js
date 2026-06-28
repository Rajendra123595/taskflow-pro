export const getTaskShareUrl = (taskId) => {
  const base = window.location.origin;
  return `${base}/tasks?task=${taskId}`;
};

export const copyTaskLink = async (taskId) => {
  await navigator.clipboard.writeText(getTaskShareUrl(taskId));
};

export const copyTaskJSON = async (task) => {
  await navigator.clipboard.writeText(JSON.stringify(task, null, 2));
};

export const exportTaskMarkdown = (task) => {
  const lines = [
    `# ${task.title}`,
    '',
    `**Status:** ${task.status}`,
    `**Priority:** ${task.priority}`,
    `**Category:** ${task.category}`,
    task.dueDate ? `**Due:** ${new Date(task.dueDate).toLocaleDateString()}` : '',
    '',
    task.description ? `## Description\n${task.description}` : '',
    task.notes ? `## Notes\n${task.notes}` : '',
  ];

  if (task.checklist?.length) {
    lines.push('', '## Checklist');
    task.checklist.forEach((item) => {
      lines.push(`- [${item.completed ? 'x' : ' '}] ${item.text}`);
    });
  }

  if (task.tags?.length) {
    lines.push('', `**Tags:** ${task.tags.map((t) => t.name).join(', ')}`);
  }

  const content = lines.filter(Boolean).join('\n');
  const blob = new Blob([content], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${task.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.md`;
  link.click();
  URL.revokeObjectURL(url);
};

export const exportTaskCSV = (task) => {
  const row = [
    `"${(task.title || '').replace(/"/g, '""')}"`,
    task.status,
    task.priority,
    task.category,
    task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
  ].join(',');
  const blob = new Blob([`Title,Status,Priority,Category,Due Date\n${row}`], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${task.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

export const exportTaskPDF = async (task) => {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text(task.title, 14, 20);
  doc.setFontSize(10);
  doc.text(`Status: ${task.status} | Priority: ${task.priority}`, 14, 30);
  if (task.description) doc.text(task.description.slice(0, 200), 14, 40);
  doc.save(`${task.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.pdf`);
};

export const printTask = (task) => {
  const html = `
    <html><head><title>${task.title}</title>
    <style>body{font-family:system-ui;padding:2rem;max-width:640px;margin:0 auto}
    h1{font-size:1.5rem} .meta{color:#666;font-size:0.875rem;margin-bottom:1rem}</style></head>
    <body><h1>${task.title}</h1>
    <p class="meta">${task.status} · ${task.priority} · ${task.category}</p>
    ${task.description ? `<p>${task.description}</p>` : ''}
    ${task.notes ? `<h2>Notes</h2><pre>${task.notes}</pre>` : ''}
    </body></html>`;
  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
  win.print();
};
