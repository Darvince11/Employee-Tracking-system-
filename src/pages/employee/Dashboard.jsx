import { useEffect, useState } from 'react';
import useAxios from '../../hooks/useAxios';
import { useAuth } from '../../context/AuthContext';
import { Briefcase, Clock, AlertOctagon, CheckCircle2, FileText, Send } from 'lucide-react';
import SLATimer from '../../components/SLATimer';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const api = useAxios();
  
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({ activeTasks: 0, completedThisWeek: 0, overdueTasks: 0 });
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Journal Form State
  const [newLogContent, setNewLogContent] = useState('');
  const [selectedTicketId, setSelectedTicketId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch all dashboard data concurrently for blazing fast load times
  const fetchDashboardData = async () => {
    try {
      const [ticketsRes, statsRes, logsRes] = await Promise.all([
        api.get('/api/tickets'),
        api.get('/api/stats/me'),
        api.get('/api/activity-logs/me')
      ]);

      // Safely extract data based on backend structure
      setTickets(ticketsRes.data?.data?.tickets || []);
      setStats(statsRes.data?.data || { activeTasks: 0, completedThisWeek: 0, overdueTasks: 0 });
      setActivityLogs(logsRes.data?.data?.logs || []);

    } catch (error) {
      console.error("Failed to fetch employee dashboard data", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [api]);

  // Handle Journal Submission
  const handleLogSubmit = async (e) => {
    e.preventDefault();
    if (!newLogContent.trim()) return;

    setIsSubmitting(true);
    try {
      await api.post('/api/activity-logs', {
        content: newLogContent,
        ticketId: selectedTicketId || null
      });
      
      setNewLogContent('');
      setSelectedTicketId('');
      fetchDashboardData(); // Refresh the feed instantly
    } catch (error) {
      console.error("Failed to submit activity log", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // EMPLOYEE WORKSPACE SKELETON LOADER
  // ==========================================
  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-9 w-64 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse mb-2"></div>
          <div className="h-4 w-80 max-w-full bg-gray-100 dark:bg-gray-800/50 rounded-lg animate-pulse"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4 animate-pulse">
              <div className="w-12 h-12 rounded-xl bg-gray-200 dark:bg-gray-700 shrink-0"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-6 w-12 bg-gray-300 dark:bg-gray-600 rounded"></div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-96 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 animate-pulse"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
          Welcome back, {user?.firstName || 'Team Member'}
        </h1>
        <p className="text-gray-500 mt-1">Here is your current workload and daily journal.</p>
      </div>

      {/* Personal Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
          <div className="p-3 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-xl"><Briefcase size={24} /></div>
          <div>
            <p className="text-sm font-semibold text-gray-500">Active Tasks</p>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white">{stats.activeTasks}</h3>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
          <div className="p-3 bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 rounded-xl"><AlertOctagon size={24} /></div>
          <div>
            <p className="text-sm font-semibold text-gray-500">Overdue Tasks</p>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white">{stats.overdueTasks}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center gap-4">
          <div className="p-3 bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 rounded-xl"><CheckCircle2 size={24} /></div>
          <div>
            <p className="text-sm font-semibold text-gray-500">Completed This Week</p>
            <h3 className="text-2xl font-black text-gray-900 dark:text-white">{stats.completedThisWeek}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Active Tasks Board */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col h-[600px]">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Your Task Board</h2>
          </div>
          <div className="p-0 overflow-y-auto flex-1">
            {tickets.length === 0 ? (
              <p className="p-6 text-gray-500 text-center">You have no assigned tickets right now.</p>
            ) : (
              <ul className="divide-y divide-gray-100 dark:divide-gray-700">
                {tickets.map(ticket => (
                  <li 
                    key={ticket.id} 
                    className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                          {ticket.trackingNumber}
                        </span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded border ${
                          ticket.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          ticket.status === 'BLOCKED' ? 'bg-red-50 text-red-700 border-red-200' : 
                          'bg-blue-50 text-blue-700 border-blue-200'
                        }`}>
                          {ticket.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="font-medium text-gray-900 dark:text-white truncate">
                        {ticket.title}
                      </p>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <Clock size={16} />
                        <span>{ticket.actualHours || 0} / {ticket.estimatedHours || 0} hrs</span>
                      </div>
                      {/* Live SLA Timer Integration */}
                      <SLATimer slaRemainingMs={ticket.slaRemainingMs} deadline={ticket.deadline} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Daily Activity Journal */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden flex flex-col h-[600px]">
          <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 shrink-0">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FileText size={20} className="text-primary" /> Daily Journal
            </h2>
          </div>
          
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 shrink-0">
            <form onSubmit={handleLogSubmit} className="space-y-3">
              <select 
                value={selectedTicketId}
                onChange={(e) => setSelectedTicketId(e.target.value)}
                className="w-full text-sm rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary focus:ring-primary p-2"
              >
                <option value="">General Note (No Ticket)</option>
                {tickets.filter(t => t.status !== 'COMPLETED').map(t => (
                  <option key={t.id} value={t.id}>{t.trackingNumber} - {t.title}</option>
                ))}
              </select>
              <textarea 
                value={newLogContent}
                onChange={(e) => setNewLogContent(e.target.value)}
                placeholder="What are you working on right now?"
                className="w-full text-sm rounded-lg border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white shadow-sm focus:border-primary focus:ring-primary p-2 resize-none"
                rows="3"
                required
              />
              <button 
                type="submit" 
                disabled={isSubmitting || !newLogContent.trim()}
                className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
              >
                <Send size={16} /> {isSubmitting ? 'Saving...' : 'Post Update'}
              </button>
            </form>
          </div>

          <div className="p-4 overflow-y-auto flex-1 space-y-4">
            {activityLogs.length === 0 ? (
              <p className="text-center text-sm text-gray-500 mt-4">No activity logged yet.</p>
            ) : (
              activityLogs.map(log => (
                <div key={log.id} className="bg-gray-50 dark:bg-gray-700/30 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {log.ticket ? log.ticket.trackingNumber : 'General'}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(log.logDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{log.content}</p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default EmployeeDashboard;