import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Users, FileText, CheckCircle, Plus, LogOut, 
  Menu, Bell, X, FileUp, Download, LayoutDashboard, 
  Settings, Search, ArrowRight, Book, MonitorPlay, FileVideo, ShieldCheck,
  Trash2
} from 'lucide-react';

// Connects to your local Flask Backend
const API_URL = 'http://localhost:5000/api';

const AuthView = ({ onAuthSuccess, showToast }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false); // Track verification step state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('student');
  const [verificationCode, setVerificationCode] = useState(''); // OTP state

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!isLogin && !email.endsWith('@mbstu.ac.bd')) {
      showToast('Please use a valid academic email address (@mbstu.ac.bd)', 'error');
      return;
    }

    try {
      const endpoint = isLogin ? '/auth/login' : '/auth/register';
      const payload = isLogin ? { email, password } : { name, email, password, role };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        if (isLogin) {
          localStorage.setItem('token', data.token);
          onAuthSuccess(data.user);
          showToast(`Welcome back, ${data.user.name.split(' ')[0]}`);
        } else {
          showToast('Verification code sent to your academic email!');
          setIsVerifying(true); // Switch user to verification panel
        }
      } else {
        // Enforce transition to code entry if logging into an unverified account
        if (data.unverified) {
          showToast('Please verify your academic email first', 'error');
          setIsVerifying(true);
        } else {
          showToast(data.message || 'Authentication failed', 'error');
        }
      }
    } catch (error) {
      showToast('Cannot connect to server. Is Flask running?', 'error');
    }
  };

  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    if (verificationCode.length !== 6) {
      showToast('Please enter a valid 6-digit verification code', 'error');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/auth/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code: verificationCode })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        showToast('Account verified successfully! You can now sign in.');
        setIsVerifying(false);
        setIsLogin(true);
        setPassword('');
        setVerificationCode('');
      } else {
        showToast(data.message || 'Verification failed', 'error');
      }
    } catch (err) {
      showToast('Server connection failed.', 'error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-blue-50 p-4">
      <div className="max-w-md w-full bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/50 p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-600 text-white mb-4 shadow-lg shadow-indigo-200">
            <BookOpen size={32} />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">EduLMS</h1>
          <p className="text-gray-500 mt-2">Academic Portal</p>
        </div>

        {isVerifying ? (
          // OTP Verification Step Card layout
          <form onSubmit={handleVerifySubmit} className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-800">Verify Your Academic Email</h2>
              <p className="text-sm text-gray-500 mt-1">We sent a 6-digit security code to <strong className="text-gray-700">{email}</strong></p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">6-Digit Code</label>
              <input 
                required 
                type="text" 
                maxLength={6}
                className="w-full text-center tracking-widest font-mono text-2xl px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" 
                placeholder="000000" 
                value={verificationCode} 
                onChange={e => setVerificationCode(e.target.value.replace(/\D/g, ''))} 
              />
            </div>

            <button type="submit" className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-md transition-all flex justify-center items-center gap-2">
              <ShieldCheck size={20} /> Verify Account
            </button>

            <button 
              type="button" 
              onClick={() => setIsVerifying(false)} 
              className="w-full text-center text-sm text-gray-500 hover:text-indigo-600 font-semibold focus:outline-none"
            >
              Back to Registration
            </button>
          </form>
        ) : (
          // Standard login and registration panels
          <>
            <form onSubmit={handleAuthSubmit} className="space-y-5">
              {!isLogin && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input required type="text" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="John Doe" value={name} onChange={e => setName(e.target.value)} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Are you a Teacher or Student?</label>
                    <div className="grid grid-cols-2 gap-4">
                      <button type="button" onClick={() => setRole('student')} className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 transition-all ${role === 'student' ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                        <Users size={18} /> Student
                      </button>
                      <button type="button" onClick={() => setRole('teacher')} className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 transition-all ${role === 'teacher' ? 'border-indigo-500 bg-indigo-50 text-indigo-700 font-medium' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                        <MonitorPlay size={18} /> Teacher
                      </button>
                    </div>
                  </div>
                </>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Academic Email</label>
                <input required type="email" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="user@mbstu.ac.bd" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input required type="password" className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
              </div>

              <button type="submit" className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-md transition-all flex justify-center items-center gap-2">
                {isLogin ? 'Sign In' : 'Create Account'} <ArrowRight size={18} />
              </button>
            </form>

            <p className="text-center text-sm text-gray-600 mt-8">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button onClick={() => setIsLogin(!isLogin)} className="text-indigo-600 font-semibold hover:underline outline-none">
                {isLogin ? 'Register now' : 'Sign in'}
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

const Layout = ({ currentUser, currentView, setCurrentView, activeCourse, setActiveCourse, handleLogout, setSidebarOpen, sidebarOpen, children }) => {
  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
    { icon: BookOpen, label: 'My Courses', id: 'dashboard' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar navigation */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 fixed h-full z-10">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
            <BookOpen size={24} />
          </div>
          <span className="text-xl font-bold text-gray-900">EduLMS</span>
        </div>
        <div className="px-4 py-2">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Menu</div>
          <nav className="space-y-1">
            {navItems.map((item, idx) => (
              <button 
                key={idx} 
                onClick={() => { setCurrentView(item.id); setActiveCourse(null); }} 
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === item.id && !activeCourse ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                <item.icon size={20} /> {item.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="mt-auto p-4">
          <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-3 border border-gray-100">
            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
              {currentUser?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium text-gray-900 truncate">{currentUser?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{currentUser?.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full mt-2 flex items-center justify-center gap-2 text-gray-500 hover:text-red-600 py-2 transition-colors">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main workspace frame */}
      <main className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-20">
          <div className="flex items-center gap-4 lg:hidden">
            <button onClick={() => setSidebarOpen(true)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Menu size={24} />
            </button>
            <span className="font-bold text-lg">EduLMS</span>
          </div>
          <div className="hidden lg:flex flex-1 max-w-xl items-center bg-gray-100 rounded-full px-4 py-2 focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
            <Search size={18} className="text-gray-400 mr-2" />
            <input type="text" placeholder="Search..." className="bg-transparent border-none outline-none w-full text-sm" />
          </div>
        </header>
        <div className="p-4 lg:p-8 flex-1">{children}</div>
      </main>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)}>
          <div className="w-64 bg-white h-full p-4" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-8">
              <span className="text-xl font-bold">EduLMS</span>
              <button onClick={() => setSidebarOpen(false)}><X size={24}/></button>
            </div>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 mt-4 border-t border-gray-100">
              <LogOut size={20} /> Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const DashboardView = ({ currentUser, courses, setModalType }) => {
  const isTeacher = currentUser.role === 'teacher';

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1 font-medium">Academic Space</p>
        </div>
        <button 
          onClick={() => setModalType(isTeacher ? 'createCourse' : 'joinCourse')}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium shadow-md transition-all"
        >
          <Plus size={20} /> {isTeacher ? 'Create Course' : 'Join Course'}
        </button>
      </div>

      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-6">Your Courses</h2>
        {courses.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100 border-dashed">
            <BookOpen className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-800">No courses yet</h3>
            <p className="text-gray-500 mt-1">Get started by {isTeacher ? 'creating' : 'joining'} a course.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {courses.map(course => (
              <div key={course.id} onClick={() => course.onOpen(course)} className="group bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col">
                <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600 p-6 flex flex-col justify-end relative">
                  <span className="inline-block px-3 py-1 bg-white/20 text-white text-xs font-semibold rounded-full w-fit mb-2">
                    {course.code}
                  </span>
                  <h3 className="text-lg font-bold text-white truncate z-10">{course.name}</h3>
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-sm text-gray-500 line-clamp-2 mb-4">{course.desc}</p>
                  <div className="mt-auto flex items-center justify-between text-sm">
                    {!isTeacher && <span className="text-gray-600 text-xs font-medium">Prof: {course.teacherName}</span>}
                    {isTeacher && (
                      <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-600 border border-gray-200">
                        Code: {course.joinCode}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const CourseDetailView = ({ currentUser, activeCourse, setCurrentView, setActiveCourse, getHeaders, showToast }) => {
  const [tab, setTab] = useState('materials');
  const isTeacher = currentUser.role === 'teacher';
  
  const [materials, setMaterials] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendanceForm, setAttendanceForm] = useState({});
  
  // Attendance and Report States
  const [attendanceView, setAttendanceView] = useState('mark'); // 'mark', 'history', 'overall'
  const todayDate = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(todayDate);

  // States for Real Materials Upload
  const [materialTitle, setMaterialTitle] = useState('');
  const [materialType, setMaterialType] = useState('pdf'); // pdf, book, doc, ppt
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [actualFileBlob, setActualFileBlob] = useState(null);

  // Material deletion validation status
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const fetchMaterialsList = () => {
    fetch(`${API_URL}/materials/${activeCourse.id}`, { headers: getHeaders() })
      .then(r => r.json()).then(d => { if(d.success) setMaterials(d.materials) });
  };

  useEffect(() => {
    if (!activeCourse) return;
    
    fetchMaterialsList();

    fetch(`${API_URL}/attendance/${activeCourse.id}`, { headers: getHeaders() })
      .then(r => r.json()).then(d => { if(d.success) setAttendance(d.attendance) });

    if (isTeacher) {
      fetch(`${API_URL}/courses/${activeCourse.id}/students`, { headers: getHeaders() })
        .then(r => r.json()).then(d => { 
          if(d.success) {
             setStudents(d.students);
             const initForm = {};
             d.students.forEach(s => initForm[s.id] = 'present');
             setAttendanceForm(initForm);
          }
        });
    }
  }, [activeCourse]);

  const submitAttendance = async () => {
    const records = Object.entries(attendanceForm).map(([studentId, status]) => ({ studentId, status }));
    try {
      const res = await fetch(`${API_URL}/attendance/${activeCourse.id}`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ date: selectedDate, records })
      });
      if (res.ok) {
        showToast('Attendance saved successfully');
        fetch(`${API_URL}/attendance/${activeCourse.id}`, { headers: getHeaders() })
          .then(r => r.json()).then(d => { if(d.success) setAttendance(d.attendance) });
        setAttendanceView('history');
      }
    } catch (e) {
      showToast('Error saving attendance', 'error');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFileName(file.name);
    setActualFileBlob(file); // Store file object reference
    
    const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
    setMaterialTitle(nameWithoutExt);

    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'pdf') {
      setMaterialType('pdf');
    } else if (['epub', 'mobi'].includes(ext)) {
      setMaterialType('book');
    } else if (['doc', 'docx'].includes(ext)) {
      setMaterialType('doc');
    } else if (['ppt', 'pptx'].includes(ext)) {
      setMaterialType('ppt');
    } else {
      setMaterialType('pdf');
    }
  };

  const handleMaterialUploadSubmit = async (e) => {
    e.preventDefault();
    if (!actualFileBlob) {
      showToast('Please select a file first', 'error');
      return;
    }
    if (!materialTitle.trim()) {
      showToast('Please enter a document title', 'error');
      return;
    }

    setIsUploading(true);
    setUploadProgress(10);

    const formData = new FormData();
    formData.append('file', actualFileBlob);
    formData.append('title', materialTitle);
    formData.append('type', materialType);

    const progressTimer = setInterval(() => {
      setUploadProgress((prev) => (prev >= 80 ? 80 : prev + 15));
    }, 100);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/materials/${activeCourse.id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      clearInterval(progressTimer);

      if (res.ok && data.success) {
        setUploadProgress(100);
        setTimeout(() => {
          showToast('Course Material shared successfully!');
          setIsUploading(false);
          setUploadProgress(0);
          setMaterialTitle('');
          setSelectedFileName('');
          setActualFileBlob(null);
          fetchMaterialsList();
        }, 300);
      } else {
        showToast(data.message || 'Error uploading file', 'error');
        setIsUploading(false);
      }
    } catch (err) {
      clearInterval(progressTimer);
      setIsUploading(false);
      showToast('Network file upload failed', 'error');
    }
  };

  const handleSecureDownload = async (materialId, filename) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/materials/download/${materialId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!res.ok) throw new Error("Could not fetch file stream");
      
      const blob = await res.blob();
      const localBlobUrl = window.URL.createObjectURL(blob);
      
      const anchor = document.createElement('a');
      anchor.href = localBlobUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.URL.revokeObjectURL(localBlobUrl);
    } catch (err) {
      showToast('Error downloading resource', 'error');
    }
  };

  const handleDeleteMaterial = async (materialId) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/materials/${materialId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast('Course material deleted successfully');
        fetchMaterialsList();
      } else {
        showToast(data.message || 'Error deleting material', 'error');
      }
    } catch (err) {
      showToast('Database error deleting material', 'error');
    }
  };

  const filteredHistory = attendance.filter(record => record.date === selectedDate);
  const totalClasses = attendance.length;
  const presentClasses = attendance.filter(a => a.status === 'present').length;
  const attendancePercentage = totalClasses === 0 ? 0 : Math.round((presentClasses / totalClasses) * 100);

  const getMaterialTheme = (type) => {
    switch (type) {
      case 'pdf':
        return { bg: 'bg-rose-50', text: 'text-rose-500', border: 'border-rose-100', icon: FileText, label: 'PDF Document' };
      case 'book':
        return { bg: 'bg-amber-50', text: 'text-amber-500', border: 'border-amber-100', icon: Book, label: 'Reading Book' };
      case 'doc':
        return { bg: 'bg-sky-50', text: 'text-sky-500', border: 'border-sky-100', icon: FileText, label: 'Word Doc' };
      case 'ppt':
        return { bg: 'bg-indigo-50', text: 'text-indigo-500', border: 'border-indigo-100', icon: MonitorPlay, label: 'Presentation Slides' };
      default:
        return { bg: 'bg-gray-50', text: 'text-gray-500', border: 'border-gray-100', icon: FileText, label: 'Attachment' };
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-500">
      <div className="mb-6 flex items-center gap-2 text-sm text-gray-500">
        <button onClick={() => { setCurrentView('dashboard'); setActiveCourse(null); }} className="hover:text-indigo-600 transition-colors">Courses</button>
        <span>/</span>
        <span className="text-gray-900 font-medium">{activeCourse.code}</span>
      </div>

      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">{activeCourse.code}</span>
              {isTeacher && <span className="text-sm font-mono text-gray-500 border px-2 py-0.5 rounded bg-gray-50">Code: {activeCourse.joinCode}</span>}
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">{activeCourse.name}</h1>
            <p className="text-gray-600">{activeCourse.desc}</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6 border-b border-gray-200 mb-8">
        <button onClick={() => setTab('materials')} className={`pb-4 px-2 font-medium text-sm relative ${tab === 'materials' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500'}`}>Course Materials</button>
        <button onClick={() => setTab('attendance')} className={`pb-4 px-2 font-medium text-sm relative ${tab === 'attendance' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500'}`}>Attendance</button>
      </div>

      {tab === 'materials' && (
        <div className="space-y-6">
          {isTeacher && (
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-gray-900 text-lg mb-1">Upload Course Materials</h3>
              <p className="text-sm text-gray-500 mb-6">Upload syllabus books, study guides, PPT slides, or DOC reference sheets.</p>

              <form onSubmit={handleMaterialUploadSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Choose File</label>
                    <div className="border-2 border-dashed border-gray-200 rounded-2xl hover:border-indigo-500 transition-colors p-6 text-center cursor-pointer relative bg-gray-50/50">
                      <input 
                        type="file" 
                        onChange={handleFileChange} 
                        className="absolute inset-0 opacity-0 cursor-pointer h-full w-full"
                        accept=".pdf,.doc,.docx,.ppt,.pptx,.epub,.mobi"
                      />
                      <FileUp className="mx-auto h-10 w-10 text-gray-400 mb-3" />
                      <span className="block font-semibold text-sm text-gray-700">
                        {selectedFileName ? selectedFileName : 'Select PDF, Book, Word or Slides'}
                      </span>
                      <span className="block text-xs text-gray-400 mt-1">Maximum size: 50MB</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Material Name/Title</label>
                      <input 
                        type="text" 
                        required
                        value={materialTitle} 
                        onChange={(e) => setMaterialTitle(e.target.value)} 
                        placeholder="e.g. Introduction Lecture Slides" 
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Resource Category</label>
                      <select 
                        value={materialType} 
                        onChange={(e) => setMaterialType(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm bg-white transition-all"
                      >
                        <option value="pdf">PDF Document (.pdf)</option>
                        <option value="book">Reference Book (.epub, .mobi)</option>
                        <option value="doc">Word Document (.docx, .doc)</option>
                        <option value="ppt">Presentation Slides (.pptx, .ppt)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {isUploading && (
                  <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 animate-pulse">
                    <div className="flex justify-between text-xs font-semibold text-indigo-900 mb-2">
                      <span>Uploading Course Materials...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-indigo-600 h-2 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button 
                    type="submit" 
                    disabled={isUploading}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white px-6 py-2.5 rounded-xl text-sm font-semibold shadow-md shadow-indigo-100 transition-all flex items-center gap-2"
                  >
                    <Plus size={18} /> Publish to Students
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
            <div className="p-6 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-bold text-gray-900 text-lg">Shared Resource Bookshelves</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {materials.length === 0 ? (
                <div className="p-16 text-center text-gray-500">
                  <Book className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p className="font-medium text-gray-900">No course resources shared yet.</p>
                  <p className="text-sm text-gray-500 mt-1">Materials will appear here once the professor uploads them.</p>
                </div>
              ) : (
                materials.map(mat => {
                  const theme = getMaterialTheme(mat.type);
                  const ThemeIcon = theme.icon;
                  return (
                    <div key={mat.id} className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between hover:bg-gray-50/50 transition-colors gap-4">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-2xl ${theme.bg} ${theme.text} border ${theme.border} shrink-0`}>
                          <ThemeIcon size={24} />
                        </div>
                        <div>
                          <span className="inline-block px-2.5 py-0.5 text-xs font-semibold tracking-wide rounded-full mb-1 bg-gray-100 text-gray-600">
                            {theme.label}
                          </span>
                          <h4 className="font-bold text-gray-950 text-base">{mat.title}</h4>
                          <p className="text-xs text-gray-400 mt-1">Published: {mat.date}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 sm:justify-end self-end sm:self-center">
                        {deleteConfirmId === mat.id ? (
                          <div className="flex items-center gap-2 bg-red-50 border border-red-100 p-1.5 rounded-xl">
                            <span className="text-xs text-red-700 font-bold px-1">Are you sure?</span>
                            <button 
                              onClick={() => { handleDeleteMaterial(mat.id); setDeleteConfirmId(null); }}
                              className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-all shadow-sm shadow-red-200"
                            >
                              Yes, Delete
                            </button>
                            <button 
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-3 py-1 bg-white hover:bg-gray-150 text-gray-700 border border-gray-200 rounded-lg text-xs font-bold transition-all"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button 
                              onClick={() => handleSecureDownload(mat.id, mat.title)}
                              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <Download size={16} /> Download File
                            </button>
                            {isTeacher && (
                              <button 
                                onClick={() => setDeleteConfirmId(mat.id)}
                                className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl border border-red-100 transition-colors cursor-pointer"
                                title="Delete course material"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {}
      {tab === 'attendance' && (
        <div className="space-y-6">
          {isTeacher ? (
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
              <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-2">
                  <button onClick={() => setAttendanceView('mark')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${attendanceView === 'mark' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Mark Attendance</button>
                  <button onClick={() => setAttendanceView('history')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${attendanceView === 'history' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Daily History</button>
                  <button onClick={() => setAttendanceView('overall')} className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${attendanceView === 'overall' ? 'bg-indigo-600 text-white shadow-sm' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}>Overall Report</button>
                </div>
                {attendanceView !== 'overall' && (
                  <div className="flex items-center gap-3">
                     <label className="text-sm font-medium text-gray-600">Date:</label>
                     <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500" />
                  </div>
                )}
              </div>
              
              {attendanceView === 'mark' ? (
                  <div className="divide-y divide-gray-100">
                    {students.length === 0 ? (
                      <div className="p-8 text-center text-gray-500">No students enrolled yet.</div>
                    ) : (
                      <>
                        <div className="p-4 bg-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100">
                           <div className="text-sm font-medium text-gray-700 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
                             <span className="text-emerald-600 font-bold">{Object.values(attendanceForm).filter(s => s === 'present').length} Present</span>
                             <span className="mx-3 text-gray-300">|</span>
                             <span className="text-red-600 font-bold">{Object.values(attendanceForm).filter(s => s === 'absent').length} Absent</span>
                           </div>
                           <div className="flex gap-2 w-full sm:w-auto">
                             <button onClick={() => {
                               const form = {}; students.forEach(s => form[s.id] = 'present'); setAttendanceForm(form);
                             }} className="flex-1 sm:flex-none text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-2 rounded-xl font-semibold hover:bg-emerald-100 transition-colors">Mark All Present</button>
                             <button onClick={() => {
                               const form = {}; students.forEach(s => form[s.id] = 'absent'); setAttendanceForm(form);
                             }} className="flex-1 sm:flex-none text-xs bg-red-50 text-red-700 border border-red-200 px-4 py-2 rounded-xl font-semibold hover:bg-red-100 transition-colors">Mark All Absent</button>
                           </div>
                        </div>
                        {students.map(student => (
                          <div key={student.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                            <div>
                              <p className="font-bold text-gray-900">{student.name}</p>
                              <p className="text-xs text-gray-500 font-medium">{student.email}</p>
                            </div>
                            <div className="flex items-center gap-1.5 bg-gray-100/80 p-1.5 rounded-xl border border-gray-200/50">
                              <button onClick={() => setAttendanceForm({...attendanceForm, [student.id]: 'present'})} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all shadow-sm ${attendanceForm[student.id] === 'present' ? 'bg-emerald-500 text-white' : 'text-gray-500 hover:bg-gray-200'}`}>Present</button>
                              <button onClick={() => setAttendanceForm({...attendanceForm, [student.id]: 'absent'})} className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all shadow-sm ${attendanceForm[student.id] === 'absent' ? 'bg-red-500 text-white' : 'text-gray-500 hover:bg-gray-200'}`}>Absent</button>
                            </div>
                          </div>
                        ))}
                        <div className="p-5 bg-gray-50 border-t border-gray-100 flex justify-end">
                           <button onClick={submitAttendance} className="bg-indigo-600 text-white px-8 py-3 rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-md shadow-indigo-200 transition-all flex items-center gap-2">
                             <CheckCircle size={18} /> Save Records for {selectedDate}
                           </button>
                        </div>
                      </>
                    )}
                  </div>
              ) : attendanceView === 'history' ? (
                  <div className="divide-y divide-gray-100">
                     {filteredHistory.length === 0 ? (
                       <div className="p-8 text-center text-gray-500">No attendance records found for {selectedDate}.</div>
                     ) : (
                       filteredHistory.map(record => (
                          <div key={record.id} className="p-4 flex items-center justify-between hover:bg-gray-50">
                             <div>
                                <p className="font-medium text-gray-900">{record.studentName}</p>
                                <p className="text-xs text-gray-500">{record.studentEmail}</p>
                             </div>
                             <span className={`px-3 py-1 text-xs font-bold rounded-full ${record.status === 'present' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                {record.status.toUpperCase()}
                             </span>
                          </div>
                       ))
                     )}
                  </div>
              ) : (
                  <div className="divide-y divide-gray-100">
                     <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                       <span className="font-bold text-gray-700">Student Name</span>
                       <span className="font-bold text-gray-700">Overall Percentage</span>
                     </div>
                     {students.length === 0 ? (
                       <div className="p-8 text-center text-gray-500">No students enrolled yet.</div>
                     ) : (
                       (() => {
                         const uniqueDates = [...new Set(attendance.map(a => a.date))];
                         const totalCourseClasses = uniqueDates.length;
                         
                         return students.map(student => {
                           const records = attendance.filter(a => a.studentId === student.id);
                           const presents = records.filter(a => a.status === 'present').length;
                           const percentage = totalCourseClasses === 0 ? 0 : Math.round((presents / totalCourseClasses) * 100);
                           
                           return (
                             <div key={student.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                               <div>
                                 <p className="font-bold text-gray-900">{student.name}</p>
                                 <p className="text-xs text-gray-500 font-medium">{student.email}</p>
                               </div>
                               <div className="flex items-center gap-4">
                                 <div className="text-right hidden sm:block">
                                   <div className="text-sm font-bold text-gray-900">{presents} / {totalCourseClasses}</div>
                                   <div className="text-xs text-gray-500 font-medium">Classes Attended</div>
                                 </div>
                                 <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm border-4 ${percentage >= 75 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                                   {percentage}%
                                 </div>
                               </div>
                             </div>
                           );
                         });
                       })()
                     )}
                  </div>
              )}
            </div>
          ) : (
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
                 <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                   <div>
                     <h3 className="font-bold text-gray-900 text-lg">Your Attendance History</h3>
                     <p className="text-sm text-gray-500 mt-1">Track your daily class presence</p>
                   </div>
                   {totalClasses > 0 && (
                     <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100">
                        <div className="text-right hidden sm:block">
                          <div className="text-sm font-bold text-gray-900">{presentClasses} / {totalClasses} Classes</div>
                          <div className="text-xs text-gray-500 font-medium">Overall Attendance</div>
                        </div>
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-sm border-4 ${attendancePercentage >= 75 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'}`}>
                          {attendancePercentage}%
                        </div>
                     </div>
                   )}
                 </div>
                 <div className="divide-y divide-gray-100">
                   {attendance.length === 0 ? <div className="p-10 text-center text-gray-500 font-medium">No records found.</div> : attendance.map(record => (
                     <div key={record.id} className="p-5 flex justify-between items-center hover:bg-gray-50 transition-colors">
                       <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                           <CheckCircle size={20} />
                         </div>
                         <span className="text-sm font-bold text-gray-700">{record.date}</span>
                       </div>
                       <span className={`px-4 py-1.5 text-xs font-bold rounded-full border ${record.status === 'present' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                         {record.status.toUpperCase()}
                       </span>
                     </div>
                   ))}
                 </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const Modals = ({ modalType, setModalType, getHeaders, fetchCourses, showToast }) => {
  if (!modalType) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    try {
      if (modalType === 'createCourse') {
        const res = await fetch(`${API_URL}/courses`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({
            name: formData.get('name'),
            code: formData.get('code'),
            desc: formData.get('desc')
          })
        });
        const data = await res.json();
        if (res.ok) {
          showToast('Course created successfully!');
          fetchCourses();
        } else showToast(data.message, 'error');
      } else {
        const res = await fetch(`${API_URL}/courses/join`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({ joinCode: formData.get('joinCode') })
        });
        const data = await res.json();
        if (res.ok) {
          showToast('Successfully joined course!');
          fetchCourses();
        } else showToast(data.message, 'error');
      }
    } catch (err) {
      showToast('Action failed', 'error');
    }
    setModalType(null);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b flex justify-between items-center bg-gray-50/50">
          <h3 className="font-bold text-lg">{modalType === 'createCourse' ? 'Create New Course' : 'Join a Course'}</h3>
          <button onClick={() => setModalType(null)} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {modalType === 'createCourse' ? (
            <>
              <input required name="name" type="text" className="w-full px-4 py-2.5 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Course Name (e.g. Calculus)" />
              <input required name="code" type="text" className="w-full px-4 py-2.5 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Course Code (e.g. MAT101)" />
              <textarea name="desc" className="w-full px-4 py-2.5 rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500" rows="3" placeholder="Brief description..."></textarea>
            </>
          ) : (
            <input required name="joinCode" type="text" className="w-full px-4 py-3 font-mono text-center text-lg rounded-xl border outline-none focus:ring-2 focus:ring-indigo-500" placeholder="XXXXXX-XXXX" />
          )}
          <div className="pt-4 flex justify-end gap-3">
            <button type="button" onClick={() => setModalType(null)} className="px-5 py-2.5 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors">Cancel</button>
            <button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl shadow-md transition-colors">{modalType === 'createCourse' ? 'Create Course' : 'Join Now'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

const Toast = ({ toast }) => {
  if (!toast) return null;
  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
      <div className={`px-6 py-3 rounded-xl shadow-lg border flex items-center gap-3 ${toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-gray-900 border-gray-800 text-white'}`}>
        <span className="font-medium text-sm">{toast.msg}</span>
      </div>
    </div>
  );
};

export default function App() {
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('auth');
  const [activeCourse, setActiveCourse] = useState(null);
  
  const [courses, setCourses] = useState([]);
  const [toast, setToast] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modalType, setModalType] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    setCurrentView('auth');
    setActiveCourse(null);
  };

  useEffect(() => {
    const initSession = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(`${API_URL}/auth/me`, { headers: getHeaders() });
        const data = await res.json();
        if (res.ok && data.success) {
          setCurrentUser(data.user);
          setCurrentView('dashboard');
        } else {
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error("Session verification failed", err);
      }
      setLoading(false);
    };
    initSession();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await fetch(`${API_URL}/courses/my-courses`, { headers: getHeaders() });
      const data = await res.json();
      if (res.ok) {
        const mappedCourses = data.courses.map(c => ({
          ...c,
          onOpen: (courseRef) => {
            setActiveCourse(courseRef);
            setCurrentView('course');
          }
        }));
        setCourses(mappedCourses);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (currentView === 'dashboard' && currentUser) fetchCourses();
  }, [currentView, currentUser]);

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center font-bold text-gray-400">Loading EduLMS...</div>;

  return (
    <>
      {currentView === 'auth' ? (
        <AuthView onAuthSuccess={(user) => { setCurrentUser(user); setCurrentView('dashboard'); }} showToast={showToast} />
      ) : (
        <Layout 
          currentUser={currentUser} 
          currentView={currentView} 
          setCurrentView={setCurrentView} 
          activeCourse={activeCourse} 
          setActiveCourse={setActiveCourse} 
          handleLogout={handleLogout}
          setSidebarOpen={setSidebarOpen}
          sidebarOpen={sidebarOpen}
        >
          {currentView === 'dashboard' && <DashboardView currentUser={currentUser} courses={courses} setModalType={setModalType} />}
          {currentView === 'course' && (
            <CourseDetailView 
              currentUser={currentUser} 
              activeCourse={activeCourse} 
              setCurrentView={setCurrentView} 
              setActiveCourse={setActiveCourse} 
              getHeaders={getHeaders} 
              showToast={showToast} 
            />
          )}
        </Layout>
      )}
      <Modals 
        modalType={modalType} 
        setModalType={setModalType} 
        getHeaders={getHeaders} 
        fetchCourses={fetchCourses} 
        showToast={showToast} 
      />
      <Toast toast={toast} />
    </>
  );
}