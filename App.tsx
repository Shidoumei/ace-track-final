
import React, { useState, useEffect, useCallback } from 'react';
import Layout from './components/Layout';
import Performance from './components/Performance';
import SubjectDetail from './components/SubjectDetail';
import LogPaperForm from './components/LogPaperForm';
import LogTopicalForm from './components/LogTopicalForm';
import ManageSubjects from './components/ManageSubjects';
import History from './components/History';
import Planner from './components/Planner';
import Auth from './components/Auth';
import { MOCK_SUBJECTS } from './constants';
import { PaperProgress, TopicalProgress, Subject } from './types';

interface User {
  name: string;
  email: string;
}

export type DailyTaskMap = Record<string, Record<string, boolean>>;

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'performance' | 'subjects' | 'topical' | 'manage' | 'history' | 'planner'>('planner');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  
  const [progress, setProgress] = useState<PaperProgress[]>([]);
  const [topicalProgress, setTopicalProgress] = useState<TopicalProgress[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [dailyTasks, setDailyTasks] = useState<DailyTaskMap>({});
  
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem('ace_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('ace_dark_mode') === 'true';
  });

  // Helper to get storage keys for the specific user
  const getUserKey = useCallback((base: string) => {
    if (!user) return null;
    return `acetrack_${user.email.replace(/[^a-zA-Z0-9]/g, '_')}_${base}`;
  }, [user]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('ace_dark_mode', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('ace_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ace_user');
    }
  }, [user]);

  // Load User Specific Data
  useEffect(() => {
    if (!user) return;

    const progressKey = getUserKey('progress');
    const topicalKey = getUserKey('topical');
    const subjectsKey = getUserKey('subjects');
    const tasksKey = getUserKey('daily_tasks');

    const savedProgress = progressKey ? localStorage.getItem(progressKey) : null;
    const savedTopical = topicalKey ? localStorage.getItem(topicalKey) : null;
    const savedSubjects = subjectsKey ? localStorage.getItem(subjectsKey) : null;
    const savedTasks = tasksKey ? localStorage.getItem(tasksKey) : null;
    
    if (savedProgress) {
      try { setProgress(JSON.parse(savedProgress)); } catch (e) { console.error(e); }
    } else { setProgress([]); }

    if (savedTopical) {
      try { setTopicalProgress(JSON.parse(savedTopical)); } catch (e) { console.error(e); }
    } else { setTopicalProgress([]); }

    if (savedSubjects) {
      try { setSubjects(JSON.parse(savedSubjects)); } catch (e) { console.error(e); }
    } else { setSubjects(MOCK_SUBJECTS); }

    if (savedTasks) {
      try { setDailyTasks(JSON.parse(savedTasks)); } catch (e) { console.error(e); }
    } else { setDailyTasks({}); }
  }, [user, getUserKey]);

  // Sync User Specific Data
  useEffect(() => {
    const key = getUserKey('progress');
    if (key && user) localStorage.setItem(key, JSON.stringify(progress));
  }, [progress, user, getUserKey]);

  useEffect(() => {
    const key = getUserKey('topical');
    if (key && user) localStorage.setItem(key, JSON.stringify(topicalProgress));
  }, [topicalProgress, user, getUserKey]);

  useEffect(() => {
    const key = getUserKey('subjects');
    if (key && user) localStorage.setItem(key, JSON.stringify(subjects));
  }, [subjects, user, getUserKey]);

  useEffect(() => {
    const key = getUserKey('daily_tasks');
    if (key && user) localStorage.setItem(key, JSON.stringify(dailyTasks));
  }, [dailyTasks, user, getUserKey]);

  const handleUpdateProgress = (newProgress: PaperProgress) => {
    setProgress(prev => {
      const existing = prev.findIndex(p => p.paperId === newProgress.paperId);
      if (existing !== -1) {
        const updated = [...prev];
        updated[existing] = { ...updated[existing], ...newProgress };
        return updated;
      }
      return [newProgress, ...prev];
    });
  };

  const handleAddTopical = (newTopical: TopicalProgress) => {
    setTopicalProgress(prev => [newTopical, ...prev]);
  };

  const handleAddSubject = (subject: Subject) => {
    setSubjects(prev => [...prev, subject]);
  };

  const handleUpdateSubject = (updatedSubject: Subject) => {
    setSubjects(prev => prev.map(s => s.id === updatedSubject.id ? updatedSubject : s));
  };

  const handleDeleteSubject = (id: string) => {
    if (window.confirm("Are you sure? This will permanently delete this subject and ALL associated history.")) {
      setSubjects(prev => prev.filter(s => s.id !== id));
      setProgress(prev => prev.filter(p => p.subjectId !== id));
      setTopicalProgress(prev => prev.filter(p => p.subjectId !== id));
    }
  };

  const handleDeleteProgress = (paperId: string) => {
    if (window.confirm("Delete this log entry? This cannot be undone.")) {
      setProgress(prev => prev.filter(p => p.paperId !== paperId));
    }
  };

  const toggleDailyTask = (date: string, subjectId: string) => {
    setDailyTasks(prev => {
      const dayTasks = prev[date] || {};
      return {
        ...prev,
        [date]: {
          ...dayTasks,
          [subjectId]: !dayTasks[subjectId]
        }
      };
    });
  };

  const handleLogout = useCallback(() => {
    localStorage.removeItem('ace_user');
    setUser(null);
    setProgress([]);
    setSubjects([]);
    setTopicalProgress([]);
    setDailyTasks({});
    setActiveTab('performance');
    setSelectedSubjectId(null);
  }, []);

  const handleImportData = (imported: { subjects: Subject[], progress: PaperProgress[], topicalProgress: TopicalProgress[] }) => {
    if (window.confirm("Importing this backup will overwrite your current progress. Continue?")) {
      setSubjects(imported.subjects);
      setProgress(imported.progress);
      setTopicalProgress(imported.topicalProgress);
      alert("Data Vault Synchronized: Backup Restored.");
    }
  };

  if (!user) {
    return <Auth onLogin={setUser} />;
  }

  const selectedSubject = subjects.find(s => s.id === selectedSubjectId);

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={(tab) => {
        setActiveTab(tab);
        setSelectedSubjectId(null);
      }}
      darkMode={darkMode}
      setDarkMode={setDarkMode}
      user={user}
      onLogout={handleLogout}
    >
      {selectedSubjectId && selectedSubject ? (
        <SubjectDetail 
          subject={selectedSubject} 
          progress={progress} 
          onUpdateProgress={handleUpdateProgress}
          onBack={() => setSelectedSubjectId(null)}
        />
      ) : activeTab === 'planner' ? (
        <Planner 
          subjects={subjects}
          dailyTasks={dailyTasks}
          onToggleTask={toggleDailyTask}
        />
      ) : activeTab === 'performance' ? (
        <Performance 
          subjects={subjects} 
          progress={progress}
          topicalProgress={topicalProgress} 
        />
      ) : activeTab === 'subjects' ? (
        <LogPaperForm 
          subjects={subjects} 
          onLog={handleUpdateProgress} 
        />
      ) : activeTab === 'topical' ? (
        <LogTopicalForm 
          subjects={subjects}
          onLog={handleAddTopical}
        />
      ) : activeTab === 'history' ? (
        <History 
          subjects={subjects}
          progress={progress}
          onDelete={handleDeleteProgress}
        />
      ) : (
        <ManageSubjects 
          subjects={subjects} 
          progress={progress}
          topicalProgress={topicalProgress}
          onAddSubject={handleAddSubject}
          onUpdateSubject={handleUpdateSubject}
          onDeleteSubject={handleDeleteSubject}
          onImport={handleImportData}
        />
      )}
    </Layout>
  );
};

export default App;
