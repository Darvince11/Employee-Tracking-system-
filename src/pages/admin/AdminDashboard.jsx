import { useEffect, useState, useRef } from 'react';
import useAxios from '../../hooks/useAxios';
import { Users, Briefcase, CheckCircle, Clock, AlertOctagon } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AdminDashboard = () => {
  const api = useAxios();
  const [loading, setLoading] = useState(true);
  
  const [metrics, setMetrics] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    activeProjects: 0,
    doneProjects: 0,
    pendingProjects: 0
  });
  const [blocked, setBlocked] = useState([]);
  
  const [chartData, setChartData] = useState([
    { name: 'Mon', projects: 0, resolved: 0 },
    { name: 'Tue', projects: 0, resolved: 0 },
    { name: 'Wed', projects: 0, resolved: 0 },
    { name: 'Thu', projects: 0, resolved: 0 },
    { name: 'Fri', projects: 0, resolved: 0 },
    { name: 'Sat', projects: 0, resolved: 0 },
    { name: 'Sun', projects: 0, resolved: 0 },
  ]);

  // Use a ref to track mounting status cleanly inside async loops
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    let timerId;

    const fetchAdminData = async (isInitial = false) => {
      try {
        if (isInitial) setLoading(true);

        // CACHE BUSTER: Appending a timestamp guarantees the browser won't serve stale cached data
        const timestamp = new Date().getTime();
        
        const [usersRes, ticketsRes] = await Promise.all([
          api.get(`/api/admin/users?_t=${timestamp}`),
          api.get(`/api/tickets?_t=${timestamp}`)
        ]);
        
        if (!isMountedRef.current) return;

        const rawU = usersRes.data;
        let users = [];
        if (Array.isArray(rawU)) users = rawU;
        else if (Array.isArray(rawU?.data)) users = rawU.data;
        else if (Array.isArray(rawU?.data?.users)) users = rawU.data.users;
        else if (Array.isArray(rawU?.users)) users = rawU.users;

        const rawT = ticketsRes.data;
        let tickets = [];
        if (Array.isArray(rawT)) tickets = rawT;
        else if (Array.isArray(rawT?.data)) tickets = rawT.data;
        else if (Array.isArray(rawT?.data?.tickets)) tickets = rawT.data.tickets;
        else if (Array.isArray(rawT?.tickets)) tickets = rawT.tickets;

        const totalEmployees = users.length;
        const activeEmployees = users.filter(u => u.status !== 'LOCKED').length;
        const activeProjects = tickets.filter(t => t.status === 'IN_PROGRESS').length;
        const doneProjects = tickets.filter(t => t.status === 'COMPLETED' || t.status === 'DONE').length;
        const pendingProjects = tickets.filter(t => t.status === 'PENDING' || t.status === 'OPEN').length;
        
        const blockedTickets = tickets.filter(t => t.status === 'BLOCKED');

        setMetrics({
          totalEmployees,
          activeEmployees,
          activeProjects,
          doneProjects,
          pendingProjects
        });

        setBlocked(blockedTickets);

        const velocityMap = {
          Mon: { projects: 0, resolved: 0 },
          Tue: { projects: 0, resolved: 0 },
          Wed: { projects: 0, resolved: 0 },
          Thu: { projects: 0, resolved: 0 },
          Fri: { projects: 0, resolved: 0 },
          Sat: { projects: 0, resolved: 0 },
          Sun: { projects: 0, resolved: 0 },
        };

        tickets.forEach(ticket => {
          if (ticket.createdAt) {
            const date = new Date(ticket.createdAt);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            if (velocityMap[dayName]) {
              velocityMap[dayName].projects += 1;
            }
          }

          if ((ticket.status === 'COMPLETED' || ticket.status === 'DONE') && ticket.updatedAt) {
            const date = new Date(ticket.updatedAt);
            const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
            if (velocityMap[dayName]) {
              velocityMap[dayName].resolved += 1;
            }
          }
        });

        const orderedDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        const calculatedChartData = orderedDays.map(day => ({
          name: day,
          projects: velocityMap[day].projects,
          resolved: velocityMap[day].resolved
        }));

        setChartData(calculatedChartData);

      } catch (error) {
        console.error("Error fetching real-time admin data", error);
      } finally {
        if (isMountedRef.current) {
          if (isInitial) setLoading(false);
          
          // RECURSIVE POLLING: Wait 10 seconds *after* the previous request finishes
          timerId = setTimeout(() => {
            fetchAdminData(false);
          }, 10000);
        }
      }
    };

    // Kick off the initial fetch
    fetchAdminData(true);

    // Cleanup function
    return () => {
      isMountedRef.current = false;
      clearTimeout(timerId);
    };
    
  // Empty dependency array ensures this setup only runs once on mount
  }, []); 

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-9 w-48 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse mb-2"></div>
          <div className="h-4 w-72 bg-gray-100 dark:bg-gray-800/50 rounded-lg animate-pulse"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-start gap-4 animate-pulse">
              <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-700 shrink-0"></div>
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-6 w-16 bg-gray-300 dark:bg-gray-600 rounded mt-1"></div>
                <div className="h-3 w-32 bg-gray-100 dark:bg-gray-700/50 rounded mt-2"></div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 animate-pulse">
            <div className="h-6 w-48 bg-gray-200 dark:bg-gray-700 rounded mb-6"></div>
            <div className="h-72 w-full bg-gray-100 dark:bg-gray-700/50 rounded-xl"></div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col animate-pulse">
            <div className="bg-gray-50 dark:bg-gray-800/80 px-6 py-5 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-lg shrink-0"></div>
              <div className="space-y-2 flex-1">
                <div className="h-5 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-3 w-40 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
            </div>
            <div className="flex-1 p-0">
              {[1, 2, 3].map(i => (
                <div key={i} className="p-5 border-b border-gray-50 dark:border-gray-700/50 last:border-0">
                  <div className="flex justify-between items-start mb-3">
                    <div className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    <div className="h-6 w-24 bg-gray-200 dark:bg-gray-700 rounded-md"></div>
                  </div>
                  <div className="h-3 w-full bg-gray-100 dark:bg-gray-700/50 rounded mb-2"></div>
                  <div className="h-3 w-2/3 bg-gray-100 dark:bg-gray-700/50 rounded mb-4"></div>
                  <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">Overview</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Real-time system metrics and project analytics.</p>
      </div>
      
      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<Users size={24} />} title="Total Employees" value={metrics.totalEmployees} subtitle={`${metrics.activeEmployees} currently active`} color="bg-blue-500" />
        <StatCard icon={<Briefcase size={24} />} title="Active Projects" value={metrics.activeProjects} subtitle="In progress" color="bg-indigo-500" />
        <StatCard icon={<CheckCircle size={24} />} title="Completed" value={metrics.doneProjects} subtitle="All time" color="bg-emerald-500" />
        <StatCard icon={<Clock size={24} />} title="Pending Projects" value={metrics.pendingProjects} subtitle="Awaiting assignment" color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Section */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Weekly Project Velocity</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorProjects" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorResolved" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Area type="monotone" dataKey="projects" name="New Projects" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorProjects)" isAnimationActive={false} />
                <Area type="monotone" dataKey="resolved" name="Completed" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorResolved)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Action Required: Blocked Tickets */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-red-100 dark:border-red-900/30 overflow-hidden flex flex-col">
          <div className="bg-red-50 dark:bg-red-900/20 px-6 py-5 border-b border-red-100 dark:border-red-900/30 flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-500/20 rounded-lg">
               <AlertOctagon className="text-red-600 dark:text-red-400" size={20} />
            </div>
            <div>
               <h2 className="text-md font-bold text-red-900 dark:text-red-400">Critical Blockers</h2>
               <p className="text-xs text-red-700 dark:text-red-300">Requires immediate attention</p>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-0">
            {blocked.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center text-gray-500">
                <CheckCircle size={48} className="text-emerald-400/50 mb-3" />
                <p>System clear. No blocked tickets.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                {blocked.map(ticket => (
                  <li key={ticket.id || Math.random()} className="p-5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-gray-900 dark:text-white text-sm">{ticket.trackingNumber || ticket.trackNo || 'N/A'}</span>
                      <span className="text-xs font-bold text-red-600 bg-red-50 dark:bg-red-900/30 px-2 py-1 rounded-md">
                        {ticket.blockedDuration || 0}h blocked
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-sm font-medium line-clamp-2">{ticket.title || 'Untitled Ticket'}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Reusable micro-component for the top stats
const StatCard = ({ icon, title, value, subtitle, color }) => (
  <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-start gap-4">
    <div className={`p-3 rounded-xl text-white shadow-sm ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">{title}</p>
      <h3 className="text-2xl font-black text-gray-900 dark:text-white mt-1">{value}</h3>
      <p className="text-xs font-medium text-gray-400 dark:text-gray-500 mt-1">{subtitle}</p>
    </div>
  </div>
);

export default AdminDashboard;