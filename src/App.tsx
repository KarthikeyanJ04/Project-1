import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { 
  Shield, 
  Activity, 
  List, 
  Settings, 
  ChevronRight, 
  LayoutDashboard, 
  Lock, 
  UserCheck, 
  Globe,
  AlertCircle,
  Menu,
  X,
  ArrowLeft
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { nextDnsService } from "./services/nextdns";
import { Profile, AnalyticsStatus, LogEntry } from "./types/nextdns";
import { cn } from "./lib/utils";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from "recharts";

// --- Components ---

const Sidebar = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    nextDnsService.getProfiles()
      .then(setProfiles)
      .catch(err => {
        console.error(err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ x: isOpen ? 0 : -300 }}
        className={cn(
          "fixed top-0 left-0 bottom-0 w-72 bg-white border-r border-zinc-200 z-50 transition-transform lg:translate-x-0 lg:static",
          !isOpen && "lg:block"
        )}
      >
        <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight" onClick={onClose}>
            <Shield className="w-8 h-8 text-emerald-600" />
            <span>NextDNS</span>
          </Link>
          <button onClick={onClose} className="lg:hidden p-2 hover:bg-zinc-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-4 space-y-1">
          <div className="px-3 py-2 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Configurations
          </div>
          {loading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-10 bg-zinc-100 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : error ? (
            <div className="p-4 text-xs text-red-500 bg-red-50 rounded-lg border border-red-100">
              <div className="font-bold mb-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                Error
              </div>
              {error.includes("401") ? "NextDNS API Key is missing or invalid. Please check your environment variables." : error}
            </div>
          ) : (
            profiles.map(profile => (
              <Link
                key={profile.id}
                to={`/profile/${profile.id}`}
                onClick={onClose}
                className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-100 transition-colors text-zinc-700 font-medium"
              >
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="truncate">{profile.name}</span>
              </Link>
            ))
          )}
        </nav>
      </motion.aside>
    </>
  );
};

const Dashboard = () => {
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsStatus | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    Promise.all([
      nextDnsService.getProfile(id),
      nextDnsService.getAnalytics(id),
      nextDnsService.getLogs(id)
    ])
      .then(([p, a, l]) => {
        setProfile(p);
        setAnalytics(a);
        setLogs(l);
      })
      .catch(err => {
        console.error(err);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="p-8 space-y-8 animate-pulse">
      <div className="h-10 w-48 bg-zinc-200 rounded-lg" />
      <div className="grid grid-cols-3 gap-6">
        <div className="h-32 bg-zinc-100 rounded-2xl" />
        <div className="h-32 bg-zinc-100 rounded-2xl" />
        <div className="h-32 bg-zinc-100 rounded-2xl" />
      </div>
    </div>
  );

  if (error) return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="card p-8 text-center space-y-4 border-red-100 bg-red-50/30">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-red-900">Failed to Load Dashboard</h2>
        <p className="text-red-700">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      </div>
    </div>
  );

  if (!profile) return <div className="p-8">Profile not found.</div>;

  const chartData = [
    { name: 'Blocked', value: analytics?.blocked || 0, color: '#ef4444' },
    { name: 'Allowed', value: (analytics?.queries || 0) - (analytics?.blocked || 0), color: '#10b981' },
  ];

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">{profile.name}</h1>
          <p className="text-zinc-500 font-mono text-sm mt-1">ID: {profile.id}</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition-colors shadow-sm">
            Setup Guide
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-zinc-500 font-medium text-sm">Total Queries</span>
            <Activity className="w-5 h-5 text-zinc-400" />
          </div>
          <div className="text-4xl font-bold tracking-tighter">{analytics?.queries.toLocaleString()}</div>
          <div className="mt-4 text-xs text-zinc-400">Past 24 hours</div>
        </div>

        <div className="card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-zinc-500 font-medium text-sm">Blocked</span>
            <Shield className="w-5 h-5 text-red-400" />
          </div>
          <div className="text-4xl font-bold tracking-tighter text-red-600">{analytics?.blocked.toLocaleString()}</div>
          <div className="mt-4 text-xs text-zinc-400">{analytics?.blockedPercentage}% of total</div>
        </div>

        <div className="card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-zinc-500 font-medium text-sm">Status</span>
            <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <div className="text-4xl font-bold tracking-tighter text-emerald-600">Active</div>
          <div className="mt-4 text-xs text-zinc-400">Connected via DNS-over-HTTPS</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-zinc-400" />
            Query Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-8 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-500" />
              <span className="text-sm text-zinc-600">Allowed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <span className="text-sm text-zinc-600">Blocked</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <List className="w-5 h-5 text-zinc-400" />
              Recent Activity
            </h3>
            <Link to={`/profile/${id}/logs`} className="text-emerald-600 text-sm font-medium hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-zinc-100">
            {logs.slice(0, 5).map((log, i) => (
              <div key={i} className="p-4 flex items-center justify-between hover:bg-zinc-50 transition-colors">
                <div className="flex flex-col">
                  <span className="font-mono text-sm font-medium truncate max-w-[200px] md:max-w-xs">
                    {log.domain}
                  </span>
                  <span className="text-xs text-zinc-400">{log.client}</span>
                </div>
                <div className={cn(
                  "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider",
                  log.status === 'blocked' ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                )}>
                  {log.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Security', icon: Lock, path: 'security' },
          { label: 'Privacy', icon: UserCheck, path: 'privacy' },
          { label: 'Parental', icon: UserCheck, path: 'parental' },
          { label: 'Settings', icon: Settings, path: 'settings' },
        ].map(item => (
          <Link
            key={item.label}
            to={`/profile/${id}/${item.path}`}
            className="card p-4 flex flex-col items-center gap-3 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all group"
          >
            <div className="w-12 h-12 rounded-2xl bg-zinc-50 flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
              <item.icon className="w-6 h-6 text-zinc-400 group-hover:text-emerald-600" />
            </div>
            <span className="font-semibold text-sm">{item.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
};

const LogsView = () => {
  const { id } = useParams<{ id: string }>();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    nextDnsService.getLogs(id)
      .then(setLogs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="p-4 lg:p-8 max-w-6xl mx-auto">
      <div className="mb-6 flex items-center gap-4">
        <Link to={`/profile/${id}`} className="p-2 hover:bg-zinc-100 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold">Logs</h1>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200">
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Time</th>
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Domain</th>
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Status</th>
                <th className="p-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Client</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={4} className="p-4 h-12 bg-zinc-50/50" />
                  </tr>
                ))
              ) : (
                logs.map((log, i) => (
                  <tr key={i} className="hover:bg-zinc-50 transition-colors">
                    <td className="p-4 text-xs text-zinc-500 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="p-4 font-mono text-sm font-medium">{log.domain}</td>
                    <td className="p-4">
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider",
                        log.status === 'blocked' ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                      )}>
                        {log.status}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-zinc-400">{log.client}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-8 text-center space-y-6">
      <div className="w-24 h-24 rounded-3xl bg-emerald-100 flex items-center justify-center">
        <Shield className="w-12 h-12 text-emerald-600" />
      </div>
      <div className="max-w-md space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Welcome to NextDNS</h1>
        <p className="text-zinc-500">Select a configuration from the sidebar to manage your network security and privacy.</p>
      </div>
      <div className="flex gap-4">
        <div className="p-4 bg-white border border-zinc-200 rounded-2xl shadow-sm flex items-center gap-3">
          <Activity className="w-5 h-5 text-emerald-500" />
          <div className="text-left">
            <div className="text-xs text-zinc-400 uppercase font-bold">Global Status</div>
            <div className="font-bold">All Systems Operational</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <Router>
      <div className="flex min-h-screen bg-zinc-50">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        
        <main className="flex-1 flex flex-col min-w-0">
          <header className="h-16 border-b border-zinc-200 bg-white flex items-center px-4 lg:hidden">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-zinc-100 rounded-lg"
            >
              <Menu className="w-6 h-6" />
            </button>
            <span className="ml-4 font-bold text-lg">NextDNS Client</span>
          </header>

          <div className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/profile/:id" element={<Dashboard />} />
              <Route path="/profile/:id/logs" element={<LogsView />} />
              <Route path="*" element={<div className="p-8">Page coming soon...</div>} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}
