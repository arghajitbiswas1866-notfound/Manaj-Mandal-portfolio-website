
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Newspaper,
  CalendarDays,
  FolderOpen,
  Images,
  ArrowUpRight,
  Activity,
  TrendingUp,
  LayoutDashboard,
  Clock3,
} from "lucide-react";
import "./Dashboard.css";

const monthlyData = [
  { month: "Dec", news: 4, events: 2 },
  { month: "Jan", news: 5, events: 1 },
  { month: "Feb", news: 3, events: 2 },
  { month: "Mar", news: 7, events: 3 },
  { month: "Apr", news: 6, events: 2 },
  { month: "May", news: 8, events: 4 },
  { month: "Jun", news: 3, events: 1 },
  { month: "Jul", news: 5, events: 2 },
  { month: "Aug", news: 4, events: 1 },
  { month: "Sep", news: 7, events: 3 },
  { month: "Oct", news: 6, events: 2 },
  { month: "Nov", news: 8, events: 4 },
];

const distributionData = [
  { name: "News", value: 24, color: "#4F83E8" },
  { name: "Events", value: 18, color: "#F1C45E" },
  { name: "Resources", value: 16, color: "#55C6A5" },
  { name: "Gallery", value: 42, color: "#A18CE8" },
];

const recentActivity = [
  {
    title: "News section",
    description: "Content management activity",
    time: "Demo activity",
    icon: Newspaper,
  },
  {
    title: "Events section",
    description: "Event management activity",
    time: "Demo activity",
    icon: CalendarDays,
  },
  {
    title: "Gallery section",
    description: "Gallery management activity",
    time: "Demo activity",
    icon: Images,
  },
];

const quickActions = [
  {
    title: "Manage News",
    description: "Create and update articles",
    icon: Newspaper,
    link: "/admin/news",
  },
  {
    title: "Manage Events",
    description: "Organise upcoming events",
    icon: CalendarDays,
    link: "/admin/events",
  },
  {
    title: "Manage Resources",
    description: "Maintain useful resources",
    icon: FolderOpen,
    link: "/admin/resources",
  },
  {
    title: "Manage Gallery",
    description: "Organise photos and images",
    icon: Images,
    link: "/admin/gallery",
  },
];

function StatCard({ title, value, subtitle, icon: Icon, tone }) {
  return (
    <article className="dashboard-stat-card">
      <div className="stat-card-top">
        <span className={`stat-icon ${tone}`}>
          <Icon size={20} strokeWidth={1.8} />
        </span>
        <span className="stat-card-label">OVERVIEW</span>
      </div>

      <div className="stat-value">{value}</div>
      <div className="stat-title">{title}</div>
      <div className="stat-subtitle">{subtitle}</div>
    </article>
  );
}

function PublishingTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="dashboard-tooltip">
      <p className="tooltip-heading">{label}</p>

      {payload.map((item) => (
        <div className="tooltip-row" key={item.dataKey}>
          <span
            className="tooltip-dot"
            style={{ backgroundColor: item.color }}
          />
          <span>{item.name}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  );
}

function DistributionTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const item = payload[0];

  return (
    <div className="dashboard-tooltip">
      <p className="tooltip-heading">{item.name}</p>
      <div className="tooltip-row">
        <span
          className="tooltip-dot"
          style={{ backgroundColor: item.payload.color }}
        />
        <span>Items</span>
        <strong>{item.value}</strong>
      </div>
    </div>
  );
}

function PublishingChart() {
  const [period, setPeriod] = useState("6");

  const chartData =
    period === "6" ? monthlyData.slice(-6) : monthlyData;

  return (
    <section className="dashboard-panel publishing-panel">
      <div className="panel-header">
        <div>
          <span className="panel-eyebrow">PERFORMANCE</span>
          <h2>Publishing Activity</h2>
          <p>Monthly news and event publishing overview</p>
        </div>

        <select
          className="chart-filter"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          aria-label="Select publishing chart period"
        >
          <option value="6">Last 6 months</option>
          <option value="12">Last 12 months</option>
        </select>
      </div>

      <div className="chart-legend">
        <span>
          <i className="legend-dot news-dot" />
          News
        </span>
        <span>
          <i className="legend-dot events-dot" />
          Events
        </span>
      </div>

      <div className="publishing-chart">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 12, right: 12, left: -18, bottom: 0 }}
          >
            <CartesianGrid
              stroke="#edf0f5"
              strokeDasharray="4 5"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#9299A8", fontSize: 11 }}
              dy={10}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#9299A8", fontSize: 11 }}
            />

            <Tooltip content={<PublishingTooltip />} />

            <Line
              type="monotone"
              dataKey="news"
              name="News"
              stroke="#4F83E8"
              strokeWidth={2.8}
              dot={{ r: 3, fill: "#4F83E8", strokeWidth: 0 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />

            <Line
              type="monotone"
              dataKey="events"
              name="Events"
              stroke="#A18CE8"
              strokeWidth={2.8}
              dot={{ r: 3, fill: "#A18CE8", strokeWidth: 0 }}
              activeDot={{ r: 6, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="chart-footnote">
        Illustrative figures. Actual publishing records will appear after
        backend integration.
      </p>
    </section>
  );
}

function ContentDistributionChart() {
  const [visibleCategories, setVisibleCategories] = useState(
    distributionData.map((item) => item.name)
  );

  const visibleData = distributionData.filter((item) =>
    visibleCategories.includes(item.name)
  );

  const total = visibleData.reduce((sum, item) => sum + item.value, 0);

  const toggleCategory = (category) => {
    setVisibleCategories((current) => {
      if (current.includes(category)) {
        if (current.length === 1) return current;
        return current.filter((item) => item !== category);
      }

      return [...current, category];
    });
  };

  return (
    <section className="dashboard-panel distribution-panel">
      <div className="panel-header">
        <div>
          <span className="panel-eyebrow">CONTENT OVERVIEW</span>
          <h2>Content Distribution</h2>
          <p>Breakdown across website sections</p>
        </div>

        <span className="panel-tag">By category</span>
      </div>

      <div className="distribution-content">
        <div className="distribution-donut-wrapper">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={visibleData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="68%"
                outerRadius="88%"
                paddingAngle={3}
                stroke="none"
              >
                {visibleData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>

              <Tooltip content={<DistributionTooltip />} />
            </PieChart>
          </ResponsiveContainer>

          <div className="donut-center">
            <strong>{total}</strong>
            <span>Total items</span>
          </div>
        </div>

        <div className="distribution-legend">
          {distributionData.map((item) => {
            const isVisible = visibleCategories.includes(item.name);

            return (
              <button
                type="button"
                className={`distribution-legend-item ${
                  isVisible ? "" : "is-hidden"
                }`}
                key={item.name}
                onClick={() => toggleCategory(item.name)}
                aria-pressed={isVisible}
              >
                <span
                  className="distribution-color"
                  style={{ backgroundColor: item.color }}
                />

                <span className="distribution-name">{item.name}</span>
                <strong>{item.value}</strong>
              </button>
            );
          })}
        </div>
      </div>

      <p className="chart-footnote">
        Select a category to show or hide it in the chart. Figures are
        illustrative.
      </p>
    </section>
  );
}

function QuickActions() {
  return (
    <section className="dashboard-panel quick-actions-panel">
      <div className="panel-header">
        <div>
          <span className="panel-eyebrow">SHORTCUTS</span>
          <h2>Quick Actions</h2>
          <p>Jump directly to a management area</p>
        </div>
      </div>

      <div className="quick-actions-grid">
        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              to={action.link}
              className="quick-action"
              key={action.title}
            >
              <span className="quick-action-icon">
                <Icon size={19} strokeWidth={1.8} />
              </span>

              <span className="quick-action-text">
                <strong>{action.title}</strong>
                <small>{action.description}</small>
              </span>

              <ArrowUpRight
                className="quick-action-arrow"
                size={17}
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function RecentActivity() {
  return (
    <section className="dashboard-panel recent-activity-panel">
      <div className="panel-header">
        <div>
          <span className="panel-eyebrow">ADMINISTRATION LOG</span>
          <h2>Recent Activity</h2>
          <p>Latest administrative activity</p>
        </div>

        <span className="panel-tag">
          <Activity size={12} />
          Preview
        </span>
      </div>

      <div className="activity-list">
        {recentActivity.map((activity) => {
          const Icon = activity.icon;

          return (
            <div className="activity-item" key={activity.title}>
              <span className="activity-icon">
                <Icon size={17} strokeWidth={1.8} />
              </span>

              <div className="activity-details">
                <strong>{activity.title}</strong>
                <span>{activity.description}</span>
              </div>

              <span className="activity-time">
                <Clock3 size={12} />
                {activity.time}
              </span>
            </div>
          );
        })}
      </div>

      <p className="chart-footnote">
        Activity history will be populated from administrator actions after
        backend integration.
      </p>
    </section>
  );
}

export default function Dashboard() {
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="admin-dashboard">
      <header className="dashboard-heading">
        <div className="dashboard-heading-content">
          <span className="dashboard-eyebrow">
            <LayoutDashboard size={13} />
            ADMINISTRATION
          </span>

          <h1>Dashboard</h1>
          <p>
            Welcome to the APGTWA website management panel. Here's your
            content overview.
          </p>
        </div>

        <div className="dashboard-date">
          <span className="dashboard-date-label">TODAY</span>
          <strong>{today}</strong>
        </div>
      </header>

      <section className="dashboard-stats-grid">
        <StatCard
          title="Published News"
          value="24"
          subtitle="Total news articles"
          icon={Newspaper}
          tone="green"
        />

        <StatCard
          title="Upcoming Events"
          value="06"
          subtitle="Scheduled events"
          icon={CalendarDays}
          tone="gold"
        />

        <StatCard
          title="Resources"
          value="18"
          subtitle="Available resources"
          icon={FolderOpen}
          tone="sage"
        />

        <StatCard
          title="Gallery Images"
          value="42"
          subtitle="Total gallery items"
          icon={Images}
          tone="slate"
        />
      </section>

      <section className="dashboard-insight-heading">
        <div>
          <h2>Website Insights</h2>
          <p>A quick look at your website's content performance.</p>
        </div>

        <span>
          <TrendingUp size={15} />
          Overview
        </span>
      </section>

      <div className="dashboard-charts-grid">
        <PublishingChart />
        <ContentDistributionChart />
      </div>

      <div className="dashboard-bottom-grid">
        <QuickActions />
        <RecentActivity />
      </div>

      <footer className="dashboard-footer">
        <span>APGTWA Administration Panel</span>
        <span>Dashboard data is currently illustrative</span>
      </footer>
    </main>
  );
}
