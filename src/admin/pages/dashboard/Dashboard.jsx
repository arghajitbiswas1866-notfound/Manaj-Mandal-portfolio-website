
import { useEffect, useMemo, useState } from "react";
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
  TrendingUp,
  LayoutDashboard,
  RefreshCw,
} from "lucide-react";
import { supabase } from "../../../lib/supabaseClient";
import "./Dashboard.css";

const COLORS = {
  news: "#4F83E8",
  events: "#F1C45E",
  resources: "#55C6A5",
  gallery: "#A18CE8",
};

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

const emptyDashboard = {
  news: [],
  events: [],
  resources: [],
  gallery: [],
};

async function loadDashboardRecords() {
  const [
    newsResult,
    eventsResult,
    resourcesResult,
    galleryResult,
  ] = await Promise.all([
    supabase.from("news").select("id, status, created_at"),
    supabase.from("events").select("id, status, created_at, event_date"),
    supabase.from("resources").select("id, status, created_at"),
    supabase.from("gallery").select("id, status, created_at"),
  ]);

  const failedResult = [
    newsResult,
    eventsResult,
    resourcesResult,
    galleryResult,
  ].find((result) => result.error);

  if (failedResult) {
    throw failedResult.error;
  }

  return {
    news: newsResult.data || [],
    events: eventsResult.data || [],
    resources: resourcesResult.data || [],
    gallery: galleryResult.data || [],
  };
}

function StatCard({ title, value, subtitle, icon: Icon, tone }) {
  return (
    <article className="dashboard-stat-card">
      <div className="stat-card-top">
        <span className={`stat-icon ${tone}`}>
          <Icon size={20} strokeWidth={1.8} />
        </span>
        <span className="stat-card-label">LIVE DATA</span>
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
        <span>Published items</span>
        <strong>{item.value}</strong>
      </div>
    </div>
  );
}

function PublishingChart({ data }) {
  const [period, setPeriod] = useState("6");

  const chartData =
    period === "6" ? data.slice(-6) : data;

  const hasData = chartData.some(
    (item) => item.news + item.events + item.gallery > 0
  );

  return (
    <section className="dashboard-panel publishing-panel">
      <div className="panel-header">
        <div>
          <span className="panel-eyebrow">PERFORMANCE</span>
          <h2>Monthly Content Activity</h2>
          <p>Currently published records by creation month</p>
        </div>

        <select
          className="chart-filter"
          value={period}
          onChange={(event) => setPeriod(event.target.value)}
          aria-label="Select content activity period"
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
        <span>
          <i className="legend-dot gallery-dot" />
          Gallery
        </span>
      </div>

      <div className="publishing-chart">
        {hasData ? (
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
                stroke={COLORS.news}
                strokeWidth={2.8}
                dot={{ r: 3, fill: COLORS.news, strokeWidth: 0 }}
              />

              <Line
                type="monotone"
                dataKey="events"
                name="Events"
                stroke={COLORS.events}
                strokeWidth={2.8}
                dot={{ r: 3, fill: COLORS.events, strokeWidth: 0 }}
              />

              <Line
                type="monotone"
                dataKey="gallery"
                name="Gallery"
                stroke={COLORS.gallery}
                strokeWidth={2.8}
                dot={{ r: 3, fill: COLORS.gallery, strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="dashboard-empty-state">
            No published content activity is available for this period.
          </div>
        )}
      </div>

      <p className="chart-footnote">
        Based on the creation dates of currently published records.
      </p>
    </section>
  );
}

function ContentDistributionChart({ data }) {
  const [visibleCategories, setVisibleCategories] = useState([
    "News",
    "Events",
    "Resources",
    "Gallery",
  ]);

  const visibleData = data.filter((item) =>
    visibleCategories.includes(item.name)
  );

  const total = visibleData.reduce(
    (sum, item) => sum + item.value,
    0
  );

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
          <p>Published content across website sections</p>
        </div>

        <span className="panel-tag">Live data</span>
      </div>

      <div className="distribution-content">
        <div className="distribution-donut-wrapper">
          {total > 0 ? (
            <>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={visibleData.filter((item) => item.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="68%"
                    outerRadius="88%"
                    paddingAngle={3}
                    stroke="none"
                  >
                    {visibleData
                      .filter((item) => item.value > 0)
                      .map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={entry.color}
                        />
                      ))}
                  </Pie>

                  <Tooltip content={<DistributionTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="donut-center">
                <strong>{total}</strong>
                <span>Total items</span>
              </div>
            </>
          ) : (
            <div className="dashboard-empty-state">
              No published content.
            </div>
          )}
        </div>

        <div className="distribution-legend">
          {data.map((item) => {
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

                <span className="distribution-name">
                  {item.name}
                </span>

                <strong>{item.value}</strong>
              </button>
            );
          })}
        </div>
      </div>

      <p className="chart-footnote">
        Select a category to show or hide it in the chart.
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

export default function Dashboard() {
  const [records, setRecords] = useState(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboardData() {
      try {
        const data = await loadDashboardRecords();

        if (!active) return;

        setRecords(data);
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load dashboard information."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboardData();

    return () => {
      active = false;
    };
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");

    try {
      setRecords(await loadDashboardRecords());
    } catch (err) {
      setError(
        err.message || "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  const now = new Date();

  const publishedNews = records.news.filter(
    (item) => item.status === "published"
  );

  const publishedEvents = records.events.filter(
    (item) => item.status === "published"
  );

  const publishedResources = records.resources.filter(
    (item) => item.status === "published"
  );

  const publishedGallery = records.gallery.filter(
    (item) => item.status === "published"
  );

  const upcomingEvents = publishedEvents.filter((item) => {
    if (!item.event_date) return false;
    return new Date(item.event_date) >= now;
  });

  const distributionData = [
    {
      name: "News",
      value: publishedNews.length,
      color: COLORS.news,
    },
    {
      name: "Events",
      value: publishedEvents.length,
      color: COLORS.events,
    },
    {
      name: "Resources",
      value: publishedResources.length,
      color: COLORS.resources,
    },
    {
      name: "Gallery",
      value: publishedGallery.length,
      color: COLORS.gallery,
    },
  ];

  const monthlyData = useMemo(() => {
    const months = [];
    const currentDate = new Date();

    for (let offset = 11; offset >= 0; offset--) {
      const date = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - offset,
        1
      );

      months.push({
        year: date.getFullYear(),
        monthIndex: date.getMonth(),
        month: date.toLocaleDateString("en-IN", {
          month: "short",
          year: "2-digit",
        }),
        news: 0,
        events: 0,
        gallery: 0,
      });
    }

    const addRecords = (items, key) => {
      items.forEach((item) => {
        if (!item.created_at) return;

        const created = new Date(item.created_at);

        const month = months.find(
          (entry) =>
            entry.year === created.getFullYear() &&
            entry.monthIndex === created.getMonth()
        );

        if (month) month[key] += 1;
      });
    };

    addRecords(
      records.news.filter((item) => item.status === "published"),
      "news"
    );
    addRecords(
      records.events.filter((item) => item.status === "published"),
      "events"
    );
    addRecords(
      records.gallery.filter((item) => item.status === "published"),
      "gallery"
    );

    return months;
  }, [records]);

  const today = now.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  if (loading) {
    return (
      <main className="admin-dashboard">
        <div className="dashboard-loading">
          <RefreshCw size={22} className="dashboard-loading-icon" />
          <p>Loading dashboard data...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="admin-dashboard">
        <div className="dashboard-error">
          <h2>Unable to load dashboard</h2>
          <p>{error}</p>
          <button type="button" onClick={fetchDashboardData}>
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </main>
    );
  }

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
            Welcome to the Manaj Mandal website management panel.
            Here's your content overview.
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
          value={publishedNews.length}
          subtitle="Published news articles"
          icon={Newspaper}
          tone="green"
        />

        <StatCard
          title="Upcoming Events"
          value={upcomingEvents.length}
          subtitle="Published future events"
          icon={CalendarDays}
          tone="gold"
        />

        <StatCard
          title="Resources"
          value={publishedResources.length}
          subtitle="Published resources"
          icon={FolderOpen}
          tone="sage"
        />

        <StatCard
          title="Gallery Images"
          value={publishedGallery.length}
          subtitle="Published gallery images"
          icon={Images}
          tone="slate"
        />
      </section>

      <section className="dashboard-insight-heading">
        <div>
          <h2>Website Insights</h2>
          <p>Real content statistics from your database.</p>
        </div>

        <span>
          <TrendingUp size={15} />
          Live overview
        </span>
      </section>

      <div className="dashboard-charts-grid">
        <PublishingChart data={monthlyData} />
        <ContentDistributionChart data={distributionData} />
      </div>

      <div className="dashboard-bottom-grid">
        <QuickActions />
      </div>

      <footer className="dashboard-footer">
        <span>Manaj Mandal Administration Panel</span>
        <span>Statistics retrieved from Supabase</span>
      </footer>
    </main>
  );
}
