import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext'; 

// Layout & Auth
import Login from './pages/auth/Login';
import DashboardLayout from './layouts/DashboardLayout';

// Employee Pages
import EmployeeDashboard from './pages/employee/Dashboard';
import MyTickets from './pages/employee/MyTickets';
import EmployeeJournalPage from './pages/employee/Journal';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import TicketDirectory from './pages/admin/TicketDirectory';
import EmployeeTracking from './pages/admin/EmployeeTracking';
import AuditLogs from './pages/AuditLogs';
import SlaMonitoring from './pages/SlaMonitoring';
import AdminJournal from './pages/admin/AdminJournal';
// Update your import to point to the admin folder
import AdminReports from './pages/admin/AdminReports';

// Shared Pages
import Profile from './pages/Profile';
import TicketDashboard from './shared/TicketDashboard';
import GroupTasks from "./shared/GroupTasks";

const App = () => {
  return (
    <ThemeProvider>
      {/* WRAPPED ENTIRE APP IN NOTIFICATION PROVIDER */}
      <NotificationProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            
            {/* Employee Routes */}
            <Route element={<DashboardLayout allowedRoles={['EMPLOYEE']} />}>
              <Route path="/employee" element={<EmployeeDashboard />} />
              <Route path="/employee/tickets" element={<MyTickets />} />
              <Route path="/employee/journal" element={<EmployeeJournalPage />} />
            </Route>

            {/* Admin Routes */}
            <Route element={<DashboardLayout allowedRoles={['ADMIN']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/tickets" element={<TicketDirectory />} />
              <Route path="/admin/tracking" element={<EmployeeTracking />} />
              <Route path="/admin/audit-logs" element={<AuditLogs />} />
              <Route path="/admin/sla" element={<SlaMonitoring />} />
              <Route path="/admin/reports" element={<AdminReports />} />
              <Route path="/admin/journal" element={<AdminJournal />} />
            </Route>

            {/* Shared Routes (Both Admin and Employee) */}
            <Route element={<DashboardLayout allowedRoles={['EMPLOYEE', 'ADMIN']} />}>
              <Route path="/profile" element={<Profile />} />
              
              {/* FIXED: Moved TicketDashboard inside the Routes and under the Shared Layout */}
              <Route path="/tickets" element={<TicketDashboard />} />
              <Route path="/group-tasks" element={<GroupTasks />} />
            </Route>

            {/* Fallback Catch-all (Must be last) */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </NotificationProvider>
    </ThemeProvider>
  );
};

export default App;