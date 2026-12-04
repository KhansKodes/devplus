import { BarChart3, PieChart as PieIcon } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { number } from '../../utils/format';

const colors = ['#6ee8d0', '#7c9ffc', '#e7b763', '#c39af8', '#f28095', '#90c9f2', '#82c49f'];
const tooltipStyle = {
  backgroundColor: '#18263c',
  border: '1px solid #344760',
  borderRadius: 10,
  color: '#fff',
};

export default function StackCharts({ repos }) {
  if (!repos.length)
    return (
      <div className="panel-soft p-6 text-sm text-slate-400">
        Add repositories to see star, issue and language analytics.
      </div>
    );
  const metrics = repos.map((repo) => ({
    name: repo.name || repo.full_name?.split('/').pop(),
    stars: repo.stargazers_count || 0,
    issues: repo.open_issues_count || 0,
  }));
  const counts = repos.reduce((acc, repo) => {
    const key = repo.language || 'Other';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const languages = Object.entries(counts).map(([name, value]) => ({ name, value }));
  return (
    <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
      <div className="panel p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-2">
          <BarChart3 size={18} className="text-[#6ae8d0]" />
          <h3 className="font-bold">Stars vs. open issues</h3>
        </div>
        <div
          className="h-72 w-full"
          role="img"
          aria-label="Bar chart comparing stars and open issues for saved repositories"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metrics} margin={{ top: 4, right: 12, left: -12, bottom: 17 }}>
              <CartesianGrid stroke="#26364b" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#91a0b5', fontSize: 10 }}
                interval={0}
                angle={-25}
                textAnchor="end"
                height={52}
              />
              <YAxis tickFormatter={number} tick={{ fill: '#91a0b5', fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="stars" name="Stars" fill="#6de9d1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="issues" name="Open issues" fill="#809af9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="panel p-5 sm:p-6">
        <div className="mb-6 flex items-center gap-2">
          <PieIcon size={18} className="text-[#6ae8d0]" />
          <h3 className="font-bold">Languages by repository</h3>
        </div>
        <div
          className="h-72 w-full"
          role="img"
          aria-label="Pie chart showing programming language distribution"
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={languages}
                cx="50%"
                cy="46%"
                innerRadius={57}
                outerRadius={88}
                paddingAngle={3}
                dataKey="value"
              >
                {languages.map((entry, index) => (
                  <Cell key={entry.name} fill={colors[index % colors.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
