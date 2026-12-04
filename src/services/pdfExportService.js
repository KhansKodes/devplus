import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import { getHealthScore } from '../utils/healthScore';
import { checkLicenses } from '../utils/licenseChecker';
import { date } from '../utils/format';

const ink = [18, 28, 47];
const secondary = [99, 114, 135];
const cyan = [8, 166, 174];

function section(doc, title, y) {
  if (y > 263) {
    doc.addPage();
    y = 23;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...ink);
  doc.text(title, 16, y);
  return y + 6;
}

function table(doc, head, body, y, options = {}) {
  autoTable(doc, {
    startY: y,
    head: [head],
    body,
    margin: { left: 16, right: 16 },
    theme: 'grid',
    styles: { fontSize: 8.3, cellPadding: 3.2, textColor: ink, overflow: 'linebreak' },
    headStyles: { fillColor: ink, textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [246, 249, 251] },
    ...options,
  });
  return doc.lastAutoTable.finalY + 12;
}

export function exportStackBriefing(stack, items = []) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const repos = items.filter((item) => item.item_type === 'repo').map((item) => item.payload);
  const articles = items.filter((item) => item.item_type === 'article').map((item) => item.payload);
  const warnings = checkLicenses(repos);
  doc.setFillColor(...ink);
  doc.rect(0, 0, 210, 48, 'F');
  doc.setTextColor(103, 232, 218);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('DEVPULSE  /  TECHNICAL INTELLIGENCE', 16, 15);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(21);
  doc.text('Technical Evaluation Briefing', 16, 29);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Generated ${date(new Date())}   |   ${repos.length} repositories   |   ${articles.length} articles`,
    16,
    39,
  );
  doc.setTextColor(...ink);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  const titleLines = doc.splitTextToSize(stack.name, 178);
  doc.text(titleLines, 16, 61);
  const descriptionY = 65 + titleLines.length * 6;
  doc.setTextColor(...secondary);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  const description = doc.splitTextToSize(stack.description || 'No description provided.', 177);
  doc.text(description, 16, descriptionY);
  let y = section(doc, 'REPOSITORY HEALTH', descriptionY + description.length * 4 + 7);
  const repoRows = repos.map((repo) => [
    repo.full_name || 'Unknown',
    `${getHealthScore(repo).score}/100 (${getHealthScore(repo).label})`,
    repo.language || 'Other',
    repo.license?.spdx_id || 'Unspecified',
    date(repo.pushed_at),
  ]);
  y = table(
    doc,
    ['Repository', 'Health', 'Language', 'License', 'Last push'],
    repoRows.length ? repoRows : [['No saved repositories', '-', '-', '-', '-']],
    y,
  );
  y = section(doc, 'LICENSE COMPATIBILITY REVIEW', y);
  y = table(
    doc,
    ['Priority', 'Finding / guidance'],
    warnings.length
      ? warnings.map((warning) => [
          warning.severity.toUpperCase(),
          `${warning.title}. ${warning.detail}`,
        ])
      : [
          [
            'CLEAR',
            'No obvious license-mix warning detected. Review individual licenses before redistribution.',
          ],
        ],
    y,
  );
  y = section(doc, 'CURATED READING LINKS', y);
  const articleRows = articles.map((article) => [article.title || 'Article', article.url || '']);
  y = table(
    doc,
    ['Article', 'URL (clickable)'],
    articleRows.length ? articleRows : [['No saved articles', '-']],
    y,
    {
      columnStyles: { 0: { cellWidth: 75 }, 1: { cellWidth: 103 } },
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 1 && articles[data.row.index]?.url) {
          const url = articles[data.row.index].url;
          if (/^https?:\/\//i.test(url))
            doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, { url });
        }
      },
    },
  );
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);
    doc.setDrawColor(...cyan);
    doc.line(16, 283, 194, 283);
    doc.setFontSize(8);
    doc.setTextColor(...secondary);
    doc.text(
      'DevPulse · Indicators are heuristic, not a security audit or legal opinion.',
      16,
      289,
    );
    doc.text(`${page} / ${pageCount}`, 193, 289, { align: 'right' });
  }
  const filename = (stack.name || 'stack')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .slice(0, 60);
  doc.save(`devpulse-${filename}-briefing.pdf`);
}
