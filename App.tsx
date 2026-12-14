import React, { useState, useEffect } from 'react';
import {
  Home,
  Users,
  UserCheck,
  CalendarClock,
  FlaskConical,
  Award,
  ShieldAlert,
  CalendarDays,
  Briefcase,
  Settings,
  Menu,
  ChevronDown,
  ChevronRight,
  Bell,
  Search,
  LogOut,
  FileText,
  HeartPulse,
  GraduationCap,
  History,
  BadgeCheck,
  Baby,
  Activity,
  Package,
  Stethoscope,
  Monitor,
  BriefcaseMedical,
  Shirt,
  Heart,
  User,
  Trash2,
  X,
  Save,
  Plus,
  Eye,
  Edit,
  Cake,
  CreditCard,
  Sparkles,
  Lightbulb,
  ClipboardList
} from 'lucide-react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { MenuItem } from './types';
import { Assistant } from './components/Assistant';
import { ScheduleModule } from './components/ScheduleModule';
import { SalaryModule } from './components/SalaryModule';
import { FamilyModule } from './components/FamilyModule';
import { PartyModule } from './components/PartyModule';
import { PersonnelList } from './components/PersonnelList';

import { WorkHistoryModule } from './components/WorkHistoryModule';
import { TrainingHistoryModule } from './components/TrainingHistoryModule';
import { InsuranceModule } from './components/InsuranceModule';
import { BirthdayModule } from './components/BirthdayModule';
import { parseBirthDate, formatBirthDate } from './utils/birthdayUtils';
import { CCHNModule } from './components/CCHNModule';
import { NCKHModule } from './components/NCKHModule';
import { ResearchRecordsModule } from './components/research/ResearchRecordsModule';
import { usePermissions } from './hooks/usePermissions';
import { Login } from './components/Login';
import { Settings as SettingsPage } from './components/Settings';
import { User as AuthUser, getCurrentUser, checkUserLocked } from './services/authService';
import { getPermissionsByRole, Permission } from './services/permissionService';
import { getMenuOrder } from './services/settingsService';

// Date formatting helper
const formatDateVN = (dateStr: string | undefined | null) => {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-');
  if (!year || !month || !day) return dateStr;
  return `${day}/${month}/${year}`;
};

import { getPersonnel, createPersonnel, updatePersonnel, bulkCreatePersonnel, bulkUpdatePersonnel, deletePersonnel, getEmployeeDetails, uploadPartyCardImage, Employee, Family, WorkHistory, Training, Salary } from './services/personnelService';
import { getCCHNRecords } from './services/cchnService';
import * as XLSX from 'xlsx';
import { EmployeeDetailsModal } from './components/EmployeeDetailsModal';
import { UserProfileModal } from './components/UserProfileModal';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { LeaveModule } from './components/LeaveModule';
import { OverviewModule } from './components/OverviewModule';
import { WorkScheduleModule } from './components/WorkScheduleModule';
import { AbsenceModule } from './components/AbsenceModule';
import { PatientCardModule } from './components/PatientCardModule';
import { CongVanModule } from './components/CongVanModule';
import { RewardsModule } from './components/RewardsModule';
import { AssignmentModule } from './components/AssignmentModule';
import { useIsMobile } from './hooks/useIsMobile';
import {
  MobileHome,
  MobileNavButton,
  MobileHeaderTitle,
  MobileBottomNav,
  MOBILE_OVERVIEW_PATH
} from './components/MobileHome';

// Charts
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { StatCard } from './components/StatCard';

// Mock Data
const dataBar = [
  { name: 'T1', employees: 400, hired: 24, left: 10 },
  { name: 'T2', employees: 414, hired: 18, left: 5 },
  { name: 'T3', employees: 427, hired: 20, left: 7 },
  { name: 'T4', employees: 440, hired: 25, left: 12 },
  { name: 'T5', employees: 453, hired: 15, left: 2 },
  { name: 'T6', employees: 466, hired: 30, left: 8 },
];

const dataPie = [
  { name: 'Chính thức', value: 400 },
  { name: 'Thử việc', value: 50 },
  { name: 'CTV', value: 30 },
  { name: 'Thực tập', value: 20 },
];
// Updated colors to match #009900 theme
// Updated colors for more variety
const COLORS = [
  '#009900', // Green
  '#16a34a', // Light Green
  '#dc2626', // Red
  '#ea580c', // Orange
  '#ca8a04', // Yellow
  '#0284c7', // Light Blue
  '#2563eb', // Blue
  '#3d3aedff', // Violet
  '#db2777', // Pink
  '#475569', // Slate
  '#0891b2', // Cyan
  '#be123c', // Rose
];

// --- Components ---

// Sidebar Item Component
const SidebarItem = ({
  item,
  level = 0,
  isOpen,
  setIsOpen,
  onClick
}: {
  item: MenuItem;
  level?: number;
  isOpen?: boolean;
  setIsOpen?: (val: boolean) => void;
  onClick?: () => void
}) => {
  const [expanded, setExpanded] = useState(false);
  const location = useLocation();
  const isActive = location.pathname === item.path;
  const hasSubs = item.subItems && item.subItems.length > 0;

  // Auto-collapse submenus when sidebar closes
  useEffect(() => {
    if (!isOpen) {
      setExpanded(false);
    }
  }, [isOpen]);

  const handleClick = () => {
    // If sidebar is collapsed and item has subs, open sidebar first
    if (!isOpen && hasSubs && setIsOpen) {
      setIsOpen(true);
      setExpanded(true);
      return;
    }

    if (hasSubs) {
      setExpanded(!expanded);
    } else if (onClick) {
      onClick();
    }
  };

  return (
    <div className="w-full">
      <Link
        to={item.path || '#'}
        onClick={(e) => {
          if (hasSubs) e.preventDefault();
          handleClick();
        }}
        title={!isOpen && level === 0 ? item.label : ''}
        className={`
          flex items-center 
          ${!isOpen && level === 0 ? 'justify-center px-2' : 'justify-between px-4'} 
          py-3 w-full transition-colors duration-200
          ${isActive && !hasSubs ? 'bg-primary-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}
          ${level > 0 ? 'pl-10 text-sm' : ''}
        `}
      >
        <div className={`flex items-center ${!isOpen && level === 0 ? '' : 'gap-3'}`}>
          {item.icon && <item.icon size={level === 0 ? 20 : 16} strokeWidth={1.5} />}
          <span className={!isOpen && level === 0 ? 'hidden' : 'block'}>{item.label}</span>
        </div>
        {hasSubs && (isOpen || level > 0) && (
          <div className="text-slate-400">
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </div>
        )}
      </Link>
      {hasSubs && expanded && (
        <div className="bg-slate-900/50">
          {item.subItems!.map(sub => (
            <SidebarItem
              key={sub.id}
              item={sub}
              level={level + 1}
              isOpen={isOpen}
              setIsOpen={setIsOpen}
              onClick={onClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Pages
const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    partyMembers: 0,
    onLeave: 0,
    salaryDue: 0 // Placeholder
  });
  const [pieData, setPieData] = useState<any[]>([]);
  const [birthdayData, setBirthdayData] = useState<Employee[]>([]);
  const [certificateData, setCertificateData] = useState<any[]>([]);
  const [genderData, setGenderData] = useState<any[]>([]);
  const [educationData, setEducationData] = useState<any[]>([]);
  const [jobTitleData, setJobTitleData] = useState<any[]>([]);


  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [data, cchnData] = await Promise.all([
          getPersonnel(),
          getCCHNRecords()
        ]);

        // FILTER FOR ACTIVE EMPLOYEES and sort (optional)
        // Only count 'Đang làm việc' for statistics
        const activeData = data.filter(e => e.trang_thai === 'Đang làm việc');

        // 1. Calculate Basic Stats
        const total = activeData.length;

        // Party Stats - Align with PartyModule (include học việc, tạm nghỉ việc, exclude đã nghỉ việc)
        const activePartyStatuses = ['Đang làm việc', 'Đang học việc', 'Tạm nghỉ việc'];
        const partyMembers = data.filter(e =>
          (e.ngay_vao_dang || e.so_the_dang) &&
          e.trang_thai &&
          activePartyStatuses.includes(e.trang_thai)
        ).length;

        const onLeave = activeData.filter(e => e.trang_thai && e.trang_thai.toLowerCase().includes('nghỉ')).length;

        setStats({
          total,
          partyMembers,
          onLeave,
          salaryDue: 24 // Keep as static/placeholder for now as logic is complex
        });

        // 2. Calculate Pie Chart Data (Structure/Doi Tuong)
        const structureCount: Record<string, number> = {};
        activeData.forEach(e => {
          const type = e.doi_tuong || 'Khác';
          structureCount[type] = (structureCount[type] || 0) + 1;
        });

        const newPieData = Object.keys(structureCount).map(key => ({
          name: key,
          value: structureCount[key]
        }));
        setPieData(newPieData);

        // 3. Calculate Gender Pie Chart Data
        const genderCount = { Nam: 0, Nu: 0, Khac: 0 };
        activeData.forEach(e => {
          const g = e.gioi_tinh ? e.gioi_tinh.toLowerCase() : '';
          if (g === 'nam') genderCount.Nam++;
          else if (g === 'nữ' || g === 'nu') genderCount.Nu++;
          else genderCount.Khac++;
        });
        setGenderData([
          { name: 'Nam', value: genderCount.Nam },
          { name: 'Nữ', value: genderCount.Nu },
          ...(genderCount.Khac > 0 ? [{ name: 'Khác', value: genderCount.Khac }] : [])
        ]);

        // 4. Calculate Education Bar Chart Data
        // Thống kê theo cột Trình độ (trinh_do) trên hồ sơ nhân viên đang công tác.
        const eduCount: Record<string, number> = {};
        activeData.forEach(e => {
          const level = e.trinh_do?.trim() || 'Chưa rõ';
          eduCount[level] = (eduCount[level] || 0) + 1;
        });

        const sortedEdu = Object.entries(eduCount)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);

        setEducationData(sortedEdu);

        // 5. Calculate Job Title (Chuc Vu) Chart Data
        const jobCount: Record<string, number> = {};
        activeData.forEach(e => {
          const job = e.chuc_vu?.trim() || 'Chưa có';
          jobCount[job] = (jobCount[job] || 0) + 1;
        });

        const sortedJobs = Object.entries(jobCount)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value);

        setJobTitleData(sortedJobs);

        setJobTitleData(sortedJobs);

        // 6. Calculate Birthday List (Current Month)
        const currentMonth = new Date().getMonth(); // 0-11
        const birthdays = activeData.filter(e => {
          if (!e.ngay_sinh) return false;
          const d = parseBirthDate(e.ngay_sinh);
          return !!d && d.getMonth() === currentMonth;
        }).sort((a, b) => {
          // Sort by day of month
          return (parseBirthDate(a.ngay_sinh)?.getDate() ?? 0) - (parseBirthDate(b.ngay_sinh)?.getDate() ?? 0);
        });
        setBirthdayData(birthdays);

        // 7. Calculate Professional Certificate Data (Chung Chi Hanh Nghe)
        // "Đã có" = có bản ghi trong bảng CCHN với số CCHN (so_cchn) khác rỗng; ngược lại "Chưa có".
        const idsWithCCHN = new Set(
          (cchnData || [])
            .filter(r => r.so_cchn && r.so_cchn.trim() !== '')
            .map(r => r.dsnv_id)
        );
        const hasCCHN = activeData.filter(e => idsWithCCHN.has(e.id!)).length;
        const noCCHN = activeData.length - hasCCHN;
        setCertificateData([
          { name: 'Đã có', value: hasCCHN },
          { name: 'Chưa có', value: noCCHN },
        ]);

        // Removed Fluctuation Chart Loop

      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Tổng quan nhân sự</h1>
          <p className="text-slate-500 mt-1">Số liệu cập nhật đến ngày hôm nay</p>
        </div>
        {/* Hidden buttons per requirement */}
        {/* <div className="flex gap-2">
          <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50">Xuất báo cáo</button>
          <button className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700">Thêm nhân viên</button>
        </div> */}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Tổng nhân sự"
          value={loading ? "..." : stats.total.toString()}
          trend={stats.total > 0 ? "+1" : "0"} // Simplified trend
          trendUp={true}
          icon={Users}
          colorClass="bg-primary-500"
        />
        <StatCard
          title="Đang nghỉ phép"
          value={loading ? "..." : stats.onLeave.toString()}
          trend="0"
          trendUp={false}
          icon={CalendarClock}
          colorClass="bg-orange-500"
        />
        <StatCard
          title="Đến hạn nâng lương"
          value={loading ? "..." : stats.salaryDue.toString()}
          icon={BadgeCheck}
          colorClass="bg-yellow-500"
        />
        <StatCard
          title="Đảng viên"
          value={loading ? "..." : stats.partyMembers.toString()}
          trend={`${stats.total > 0 ? ((stats.partyMembers / stats.total) * 100).toFixed(1) : 0}%`}
          trendUp={true}
          icon={UserCheck}
          colorClass="bg-red-500"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Row 1: Object Structure, Gender, Job Title */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Đối tượng nhân viên</h3>


          <div className="h-80 w-full flex justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData.length > 0 ? pieData : dataPie}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent, value }) => `${name}: ${value}`}
                >
                  {(pieData.length > 0 ? pieData : dataPie).map((entry, index) => {
                    let color = COLORS[index % COLORS.length];
                    if (entry.name === 'Sĩ quan' || entry.name === 'Sỹ quan') {
                      color = '#3d3aedff';
                    }
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gender Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Tỷ lệ giới tính</h3>
          <div className="h-80 w-full flex justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={genderData}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent, value }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                >
                  <Cell fill="#3b82f6" /> {/* Male - Blue */}
                  <Cell fill="#ec4899" /> {/* Female - Pink */}
                  <Cell fill="#94a3b8" /> {/* Other - Slate */}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Job Title Chart Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Thống kê chức vụ</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={jobTitleData} margin={{ top: 10, right: 40, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} interval={0} width={150} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="value" name="Số lượng" fill="#f59e0b" radius={[0, 4, 4, 0]} label={{ position: 'right' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>


      {/* Row 2: Education, Certificates, Birthdays */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Education Chart Section */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Thống kê trình độ đào tạo</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={educationData} margin={{ top: 10, right: 40, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" axisLine={false} tickLine={false} allowDecimals={false} />
                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} interval={0} width={150} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f1f5f9' }}
                />
                <Bar dataKey="value" name="Số lượng" fill="#8b5cf6" radius={[0, 4, 4, 0]} label={{ position: 'right' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Certificate Chart Section (NEW) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">Thống kê chứng chỉ hành nghề</h3>
          <div className="h-80 w-full flex justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={certificateData}
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent, value }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                >
                  <Cell fill="#16a34a" /> {/* Đã có - Green */}
                  <Cell fill="#f43f5e" /> {/* Chưa có - Red */}
                </Pie>
                <Tooltip formatter={(value, name) => [value, name]} />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Birthday List Section (NEW) */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-slate-800">Sinh nhật tháng {new Date().getMonth() + 1}</h3>
            <span className="bg-pink-100 text-pink-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
              {birthdayData.length} người
            </span>
          </div>
          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
            {birthdayData.length > 0 ? (
              <div className="space-y-4">
                {birthdayData.map((emp) => (
                  <div key={emp.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="w-10 h-10 rounded-full bg-pink-100 flex items-center justify-center text-pink-600 font-bold text-sm">
                      {parseBirthDate(emp.ngay_sinh)?.getDate() ?? '?'}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{emp.ho_va_ten}</p>
                      <p className="text-xs text-pink-700 font-medium">Ngày sinh: {formatBirthDate(emp.ngay_sinh)}</p>
                      <p className="text-xs text-slate-500">{emp.chuc_vu || 'Chưa có chức vụ'}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Cake className="w-8 h-8 mb-2 opacity-50" />
                <p className="text-sm">Không có sinh nhật trong tháng này</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};



const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="p-6 flex flex-col items-center justify-center min-h-[500px] text-center">
    <div className="bg-slate-100 p-6 rounded-full mb-4">
      <Settings size={48} className="text-slate-400" />
    </div>
    <h2 className="text-2xl font-bold text-slate-800 mb-2">{title}</h2>
    <p className="text-slate-500 max-w-md">Chức năng này đang được phát triển. Bạn có thể sử dụng Trợ lý AI ở góc phải để hỏi thông tin liên quan đến module này.</p>
  </div>
);

// Trang chủ: desktop hiển thị tổng quan, mobile hiển thị lưới menu dạng icon
const HomeRoute = ({ menuItems }: { menuItems: MenuItem[] }) => {
  const isMobile = useIsMobile();
  return isMobile ? <MobileHome menuItems={menuItems} /> : <OverviewModule />;
};

// Main App Layout & Logic
function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isChangePasswordModalOpen, setIsChangePasswordModalOpen] = useState(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Permission State
  const [userPermissions, setUserPermissions] = useState<Permission[]>([]);
  const [currentMenuOrder, setCurrentMenuOrder] = useState<string[]>([]);

  useEffect(() => {
    const fetchMenuOrder = async () => {
      const order = await getMenuOrder();
      setCurrentMenuOrder(order);
    };
    fetchMenuOrder();
  }, []);

  useEffect(() => {
    const fetchPermissions = async () => {
      const currentUser = getCurrentUser();
      if (currentUser) {
        try {
          // Admin gets full access by default, but we can still fetch or just skip
          if (currentUser.role === 'admin') return;

          const perms = await getPermissionsByRole(currentUser.role);
          setUserPermissions(perms);
        } catch (error) {
          console.error("Error fetching permissions for sidebar:", error);
        }
      }
    };
    fetchPermissions();
  }, [user]); // Re-run when user changes

  const handleLogin = (loggedInUser: AuthUser) => {
    setUser(loggedInUser);
    localStorage.setItem('user', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    setUserMenuOpen(false);
  };

  // Tài khoản bị khóa trong lúc đang đăng nhập → tự đăng xuất (kiểm tra khi mở app và khi quay lại tab)
  useEffect(() => {
    if (!user?.id) return;
    const check = async () => {
      if (await checkUserLocked(user.id)) {
        handleLogout();
        alert('Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên.');
      }
    };
    check();
    const onFocus = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onFocus);
    return () => document.removeEventListener('visibilitychange', onFocus);
  }, [user?.id]);

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const menuItems: MenuItem[] = [
    {
      id: 'dashboard',
      label: 'Tổng quan',
      icon: Home,
      path: '/'
    },
    {
      id: 'personnel',
      label: 'Nhân sự',
      icon: Users,
      subItems: [
        { id: 'p-dashboard', label: 'Dashboard Nhân sự', path: '/personnel/dashboard', icon: Activity },
        { id: 'p-list', label: 'Danh sách nhân viên', path: '/personnel/list', icon: FileText },
        { id: 'p-salary', label: 'Lên lương', path: '/personnel/salary', icon: Users },
        { id: 'p-family', label: 'Quan hệ gia đình', path: '/personnel/family', icon: Heart },
        { id: 'p-training', label: 'Quá trình đào tạo', path: '/personnel/training', icon: GraduationCap },
        { id: 'p-work', label: 'Quá trình công tác', path: '/personnel/history', icon: History },
        { id: 'p-cert', label: 'Chứng chỉ hành nghề', path: '/personnel/certs', icon: BadgeCheck },
        { id: 'p-insurance', label: 'Bảo hiểm y tế', path: '/personnel/insurance', icon: HeartPulse },
        { id: 'p-birthday', label: 'Sinh nhật theo tháng', path: '/personnel/birthdays', icon: Cake },
      ]
    },

    { id: 'leave', label: 'Quản lý phép/Tranh thủ', icon: CalendarClock, path: '/leave' },
    { id: 'cong-van', label: 'Quản lý công văn', icon: FileText, path: '/cong-van' },
    {
      id: 'research',
      label: 'Nghiên cứu khoa học',
      icon: FlaskConical,
      subItems: [
        { id: 'r-topics', label: 'Đề tài NCKH', path: '/research/topics', icon: FileText },
        { id: 'r-articles', label: 'Bài báo', path: '/research/articles', icon: FileText },
        { id: 'r-sports', label: 'Hội thao kỹ thuật', path: '/research/sports', icon: Award },
        { id: 'r-conference', label: 'Tham dự báo cáo', path: '/research/conference', icon: Users },
        { id: 'r-initiatives', label: 'Sáng kiến cải tiến', path: '/research/initiatives', icon: Lightbulb },
        { id: 'r-students', label: 'Hướng dẫn SV NCKH', path: '/research/students', icon: GraduationCap },
        { id: 'r-teachers', label: 'Giảng viên dạy giỏi', path: '/research/teachers', icon: Award },
        { id: 'r-other-reports', label: 'Báo cáo khác', path: '/research/other-reports', icon: ClipboardList },
      ]
    },
    { id: 'rewards', label: 'Khen thưởng - Kỷ luật', icon: Award, path: '/rewards' },
    { id: 'assignments', label: 'Phân công hàng ngày', icon: CalendarClock, path: '/assignments' },

    { id: 'party-management', label: 'Quản lý đảng viên', icon: UserCheck, path: '/dang-vien' },
    { id: 'patient-card-management', label: 'Quản lý thẻ chăm', icon: CreditCard, path: '/patient-cards' },
    {
      id: 'absence',
      label: 'Quản lý Quân số nghỉ',
      path: '/quan-so-nghi',
      icon: UserCheck
    },
    { id: 'reports', label: 'Báo cáo thống kê', icon: FileText, path: '/reports' },
    { id: 'combat', label: 'Sẵn sàng chiến đấu', icon: ShieldAlert, path: '/combat' },
    { id: 'duty', label: 'Lịch trực', icon: CalendarClock, path: '/duty' },
    { id: 'schedule', label: 'Lịch công tác', icon: CalendarDays, path: '/schedule' },
    {
      id: 'assets',
      label: 'Quản lý tài sản',
      icon: Package,
      subItems: [
        { id: 'a-medical-equip', label: 'Thiết bị y tế', path: '/assets/medical-equipment', icon: Stethoscope },
        { id: 'a-it-equip', label: 'Thiết bị CNTT', path: '/assets/it-equipment', icon: Monitor },
        { id: 'a-medical-tools', label: 'Dụng cụ y tế', path: '/assets/medical-tools', icon: BriefcaseMedical },
        { id: 'a-uniforms', label: 'Quân trang, đồ vải', path: '/assets/uniforms', icon: Shirt },
      ]
    },
    { id: 'settings', label: 'Cài đặt', icon: Settings, path: '/settings' },

  ];

  // Filter menu items based on permissions
  const filteredMenuItems = menuItems.map(item => {
    // 1. Admin gets everything
    if (user?.role === 'admin') return item;

    // 2. If permissions haven't loaded yet or DB has no entries, show all items
    if (userPermissions.length === 0) return item;

    // 3. Check Item Permission
    const itemPerm = userPermissions.find(p => p.module === item.id);

    // Exception for Dashboard - always show
    if (item.id === 'dashboard') return item;

    // If no permission record found, show it by default (fail-open)
    if (!itemPerm) return item;

    // If permission says cannot view, hide it
    if (!itemPerm.can_view) return null;

    // 4. Filter SubItems
    if (item.subItems) {
      const visibleSubItems = item.subItems.filter(sub => {
        const subPerm = userPermissions.find(p => p.module === sub.id);
        // If no sub-permission found, show it by default
        if (!subPerm) return true;
        return subPerm.can_view;
      });

      // If item has subItems but none are visible, hide the parent
      if (visibleSubItems.length === 0) return null;

      return { ...item, subItems: visibleSubItems };
    }

    return item;
  }).filter(Boolean) as MenuItem[];

  // 4. Sort based on custom order
  const sortedMenuItems = [...filteredMenuItems];
  if (currentMenuOrder.length > 0) {
    sortedMenuItems.sort((a, b) => {
      const indexA = currentMenuOrder.indexOf(a.id);
      const indexB = currentMenuOrder.indexOf(b.id);

      const posA = indexA === -1 ? 999 : indexA;
      const posB = indexB === -1 ? 999 : indexB;

      return posA - posB;
    });
  }

  return (
    <HashRouter>
      <div className="flex h-screen bg-slate-50 overflow-hidden">
        {/* Sidebar Backdrop (Mobile Only) */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-30 lg:hidden transition-opacity duration-300"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <aside
          className={`
            fixed inset-y-0 left-0 lg:relative lg:inset-auto
            ${sidebarOpen 
              ? 'w-72 translate-x-0' 
              : 'w-72 -translate-x-full lg:translate-x-0 lg:w-20'
            }
            bg-slate-900 text-slate-300 transition-all duration-300 flex flex-col z-40 shadow-2xl lg:shadow-xl shrink-0
          `}
        >
          {/* Brand */}
          <div className={`h-16 flex items-center border-b border-slate-700 bg-slate-900 shrink-0 whitespace-nowrap overflow-hidden transition-all ${sidebarOpen ? 'px-6' : 'px-0 lg:justify-center'}`}>
            <div className={`flex items-center w-full ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
              <div className="flex items-center">
                <div className={`w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center shrink-0 ${sidebarOpen ? 'mr-3' : ''}`}>
                  <Briefcase className="text-white" size={20} />
                </div>
                {sidebarOpen && (
                  <span className="font-bold text-xl text-white animate-fade-in">
                    HỒI SỨC NGOẠI
                  </span>
                )}
              </div>
              
              {sidebarOpen && (
                <button 
                  onClick={() => setSidebarOpen(false)}
                  className="lg:hidden p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              )}
            </div>
          </div>

          {/* Menu */}
          <div className="flex-1 overflow-y-auto py-4 scrollbar-hide">
            <nav className="space-y-1">

              {sortedMenuItems.map(item => (
                <SidebarItem
                  key={item.id}
                  item={item}
                  isOpen={sidebarOpen}
                  setIsOpen={setSidebarOpen}
                  onClick={() => { if (window.innerWidth < 1024) setSidebarOpen(false) }}
                />
              ))}

            </nav>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
          {/* Header */}
          <header className="relative h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 lg:px-6 shrink-0 z-10">
            <div className="flex items-center gap-4">
              <MobileNavButton menuItems={sortedMenuItems} onOpenSidebar={() => setSidebarOpen(true)} />
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hidden lg:block p-2 hover:bg-slate-100 rounded-lg text-slate-600"
              >
                <Menu size={20} />
              </button>
              <div className="hidden md:flex relative">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
                <input
                  type="text"
                  placeholder="Tìm kiếm nhanh..."
                  className="pl-9 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-primary-500 w-64 transition-all"
                />
              </div>
            </div>
            <MobileHeaderTitle menuItems={sortedMenuItems} />
            <div className="flex items-center gap-2 lg:gap-4">
              <button
                onClick={() => setIsAssistantOpen(true)}
                className="hidden md:flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:shadow-md transition-all hover:scale-105"
              >
                <Sparkles size={16} className="text-yellow-300" />
                <span className="text-sm font-medium">Hỏi trợ lý AI</span>
              </button>

              <button className="relative p-2 hover:bg-slate-100 rounded-lg text-slate-600">
                <Bell size={20} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
              </button>
              <div className="hidden md:block h-8 w-[1px] bg-slate-200"></div>

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-3 hover:bg-slate-100 p-2 rounded-lg transition-colors focus:outline-none"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-xs">
                    AD
                  </div>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-medium text-slate-700">{user?.full_name || user?.username || 'Admin'}</p>
                    <p className="text-xs text-slate-500">
                      {user?.role === 'admin' ? 'Quản trị viên' :
                        user?.role === 'manager' ? 'Quản lý' : 'Nhân viên'}
                    </p>
                  </div>
                  <ChevronDown size={16} className={`text-slate-400 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Dropdown Menu */}
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-fade-in-up origin-top-right">
                    <div className="px-4 py-3 border-b border-slate-100 md:hidden">
                      <p className="text-sm font-medium text-slate-900">{user?.full_name || user?.username}</p>
                      <p className="text-xs text-slate-500">
                        {user?.role === 'admin' ? 'Quản trị viên' :
                          user?.role === 'manager' ? 'Quản lý' : 'Nhân viên'}
                      </p>
                    </div>
                    <div className="py-1">
                      <button
                        onClick={() => { setIsProfileModalOpen(true); setUserMenuOpen(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <User size={16} /> Hồ sơ cá nhân
                      </button>
                      <button
                        onClick={() => { setIsChangePasswordModalOpen(true); setUserMenuOpen(false); }}
                        className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                      >
                        <Settings size={16} /> Đổi mật khẩu
                      </button>
                    </div>
                    <div className="h-px bg-slate-100 my-1"></div>
                    <div className="py-1">
                      <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                        <LogOut size={16} /> Đăng xuất
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Scrollable Content Area */}
          <main className="flex-1 overflow-y-auto bg-slate-50 scrollbar-hide pb-16 lg:pb-0">
            <Routes>
              <Route path="/" element={<HomeRoute menuItems={sortedMenuItems} />} />
              <Route path="/m/:groupId" element={<MobileHome menuItems={sortedMenuItems} />} />
              <Route path={MOBILE_OVERVIEW_PATH} element={<OverviewModule />} />
              <Route path="/personnel/dashboard" element={<Dashboard />} />
              <Route path="/personnel/list" element={<PersonnelList />} />
              <Route path="/personnel/salary" element={<SalaryModule />} />
              <Route path="/personnel/family" element={<FamilyModule />} />
              <Route path="/personnel/history" element={<WorkHistoryModule />} />
              <Route path="/personnel/training" element={<TrainingHistoryModule />} />
              <Route path="/personnel/certs" element={<CCHNModule />} />
              <Route path="/personnel/insurance" element={<InsuranceModule />} />
              <Route path="/personnel/birthdays" element={<BirthdayModule />} />

              {/* Placeholders for other routes based on requirements */}
              <Route path="/personnel" element={<PlaceholderPage title="Module Nhân sự" />} />
              <Route path="/dang-vien" element={<PartyModule />} />
              <Route path="/leave" element={<LeaveModule />} />
              <Route path="/quan-so-nghi" element={<AbsenceModule />} />
              <Route path="/patient-cards" element={<PatientCardModule />} />
              <Route path="/cong-van" element={<CongVanModule />} />
              <Route path="/research/topics" element={<NCKHModule />} />
              <Route path="/research/articles" element={<ResearchRecordsModule key="bai_bao" type="bai_bao" />} />
              <Route path="/research/sports" element={<ResearchRecordsModule key="hoi_thao" type="hoi_thao" />} />
              <Route path="/research/conference" element={<ResearchRecordsModule key="bao_cao_kh" type="bao_cao_kh" />} />
              <Route path="/research/initiatives" element={<ResearchRecordsModule key="sang_kien" type="sang_kien" />} />
              <Route path="/research/students" element={<ResearchRecordsModule key="huong_dan_sv" type="huong_dan_sv" />} />
              <Route path="/research/teachers" element={<ResearchRecordsModule key="gv_day_gioi" type="gv_day_gioi" />} />
              <Route path="/research/other-reports" element={<ResearchRecordsModule key="bao_cao_khac" type="bao_cao_khac" />} />
              <Route path="/research" element={<NCKHModule />} />
              <Route path="/rewards" element={<RewardsModule />} />
              <Route path="/assignments" element={<AssignmentModule />} />
              <Route path="/combat" element={<PlaceholderPage title="Sẵn sàng chiến đấu" />} />
              <Route path="/duty" element={<ScheduleModule />} />
              <Route path="/schedule" element={<WorkScheduleModule />} />
              <Route path="/assets" element={<PlaceholderPage title="Quản lý tài sản" />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>

          {/* Thanh điều hướng dưới cùng (mobile) */}
          <MobileBottomNav menuItems={sortedMenuItems} />

          {/* AI Assistant FAB */}
          <Assistant isOpen={isAssistantOpen} onClose={() => setIsAssistantOpen(false)} />
        </div>
      </div>
      {/* Modals */}
      {isProfileModalOpen && <UserProfileModal onClose={() => setIsProfileModalOpen(false)} />}
      {isChangePasswordModalOpen && <ChangePasswordModal onClose={() => setIsChangePasswordModalOpen(false)} />}
    </HashRouter>
  );
}

export default App;

