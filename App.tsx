
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link, useNavigate, useParams } from 'react-router-dom';
import { User, HackathonEvent, Participant, TechSkill, Team, Update, Message, Submission, SharedFile } from './types';
import { formTeams } from './mlService';

// --- Global UI Components ---

const Navbar: React.FC<{ user: User | null; onLogout: () => void }> = ({ user, onLogout }) => (
  <nav className="bg-indigo-600 text-white shadow-md px-6 py-4 flex justify-between items-center sticky top-0 z-50">
    <Link to="/" className="text-2xl font-black tracking-tighter flex items-center gap-2">
      <span className="bg-white text-indigo-600 w-8 h-8 flex items-center justify-center rounded-lg">H</span>
      HackSphere
    </Link>
    {user && (
      <div className="flex items-center gap-4">
        <span className="text-indigo-100 hidden sm:inline">User: <strong>{user.username}</strong></span>
        <button 
          onClick={onLogout}
          className="bg-indigo-500 hover:bg-indigo-400 px-4 py-2 rounded-lg text-sm font-bold transition-all"
        >
          Logout
        </button>
      </div>
    )}
  </nav>
);

const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-slate-200 p-6 ${className}`}>
    {children}
  </div>
);

// --- Views ---

const Login: React.FC<{ onLogin: (u: User) => void }> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username && password) {
      const newUser: User = { id: Math.random().toString(36).substr(2, 9), username, role: 'user' };
      onLogin(newUser);
      navigate('/');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-6">
      <Card className="w-full max-w-md shadow-2xl border-none">
        <h2 className="text-3xl font-black mb-2 text-slate-800 text-center tracking-tight">HackSphere</h2>
        <p className="text-slate-500 text-center mb-8 font-medium">College Level Hackathon Manager</p>
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Username</label>
            <input 
              type="text" required value={username} onChange={e => setUsername(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-1.5 ml-1">Password</label>
            <input 
              type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all"
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-xl transition-all shadow-lg shadow-indigo-100 uppercase tracking-widest text-sm">
            Sign In
          </button>
        </form>
      </Card>
    </div>
  );
};

const Dashboard: React.FC<{ events: HackathonEvent[] }> = ({ events }) => {
  return (
    <div className="max-w-6xl mx-auto py-12 px-6">
      <div className="grid md:grid-cols-2 gap-8 mb-16">
        <Link to="/create-event">
          <Card className="h-full border-2 border-transparent hover:border-indigo-600 transition-all cursor-pointer group relative overflow-hidden bg-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
              <div className="bg-indigo-600 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-200">
                <span className="text-white text-3xl font-light">⊕</span>
              </div>
              <h3 className="text-2xl font-black mb-3 text-slate-800">Create Event</h3>
              <p className="text-slate-500 leading-relaxed">Host a new hackathon. Define rules, set deadlines, and use AI to form perfect teams.</p>
            </div>
          </Card>
        </Link>
        <Link to="/join-event">
          <Card className="h-full border-2 border-transparent hover:border-emerald-600 transition-all cursor-pointer group relative overflow-hidden bg-white">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            <div className="relative z-10">
              <div className="bg-emerald-600 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-200">
                <span className="text-white text-3xl font-light">→</span>
              </div>
              <h3 className="text-2xl font-black mb-3 text-slate-800">Join Event</h3>
              <p className="text-slate-500 leading-relaxed">Enter a unique invitation code to join a hackathon and get matched with a squad.</p>
            </div>
          </Card>
        </Link>
      </div>

      <h2 className="text-3xl font-black text-slate-800 tracking-tight mb-8">Active Hackathons</h2>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {events.length === 0 ? (
          <div className="col-span-full py-20 text-center">
            <p className="text-slate-400 text-lg font-medium italic">No active hackathons found.</p>
          </div>
        ) : (
          events.map(event => (
            <Link key={event.id} to={`/event/${event.id}`}>
              <Card className="hover:shadow-xl hover:-translate-y-1 transition-all group border-slate-100">
                <div className="flex justify-between items-start mb-6">
                  <h4 className="font-black text-xl text-slate-900 group-hover:text-indigo-600 transition-colors">{event.name}</h4>
                  <span className="text-[10px] font-black bg-indigo-50 text-indigo-700 px-2.5 py-1.5 rounded-lg tracking-widest uppercase">{event.joinCode}</span>
                </div>
                <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                  <span className={`text-[10px] font-black px-2 py-1 rounded uppercase tracking-widest ${event.isTeamsFormed ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                    {event.isTeamsFormed ? 'Live' : 'Registering'}
                  </span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    {new Date(event.deadline).toLocaleDateString()}
                  </span>
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

const CreateEvent: React.FC<{ onCreate: (e: HackathonEvent) => void, user: User }> = ({ onCreate, user }) => {
  const [formData, setFormData] = useState({
    name: '',
    rules: '',
    deadline: '',
    maxParticipants: 50,
    teamSize: 4
  });
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const joinCode = Math.random().toString(36).substr(2, 6).toUpperCase();
    onCreate({
      id: Math.random().toString(36).substr(2, 9),
      creatorId: user.id,
      name: formData.name,
      rules: formData.rules,
      deadline: formData.deadline,
      maxParticipants: formData.maxParticipants,
      teamSize: formData.teamSize,
      joinCode,
      participants: [],
      teams: [],
      updates: [],
      submissions: [],
      generalMessages: [], // Initialize general chat
      isTeamsFormed: false
    });
    navigate('/');
  };

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <Card>
        <h2 className="text-3xl font-black mb-8 text-slate-800 tracking-tight">Setup New Hackathon</h2>
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Event Name</label>
            <input required className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="e.g. InnovateX 2025" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Rules & Guidelines</label>
            <textarea required rows={5} className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Explain the hackathon mission and rules..." value={formData.rules} onChange={e => setFormData({...formData, rules: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Deadline Date</label>
              <input type="date" required className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Participants Limit</label>
              <input type="number" required className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.maxParticipants} onChange={e => setFormData({...formData, maxParticipants: parseInt(e.target.value)})} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Target Team Size</label>
            <input type="number" required className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-3.5 focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.teamSize} onChange={e => setFormData({...formData, teamSize: parseInt(e.target.value)})} />
          </div>
          <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-100 transition-all uppercase tracking-widest text-sm">
            Launch Event
          </button>
        </form>
      </Card>
    </div>
  );
};

const JoinEvent: React.FC<{ events: HackathonEvent[], onJoin: (eventId: string, p: Participant) => void, user: User }> = ({ events, onJoin, user }) => {
  const [code, setCode] = useState('');
  const [step, setStep] = useState(1);
  const [skills, setSkills] = useState<TechSkill[]>([]);
  const [confidence, setConfidence] = useState(5);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleVerify = () => {
    const found = events.find(e => e.joinCode === code.toUpperCase());
    if (found) {
      if (found.participants.some(p => p.userId === user.id)) return setError("Already registered.");
      setStep(2);
      setError('');
    } else setError("Code not found.");
  };

  const handleJoin = () => {
    const found = events.find(e => e.joinCode === code.toUpperCase());
    if (found) {
      onJoin(found.id, { userId: user.id, username: user.username, techSkills: skills, confidence });
      navigate(`/event/${found.id}`);
    }
  };

  return (
    <div className="max-w-md mx-auto py-20 px-6">
      <Card>
        {step === 1 ? (
          <div className="space-y-6 text-center">
            <h2 className="text-2xl font-black mb-6 text-slate-800">Enter Invite Code</h2>
            <input autoFocus className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl px-4 py-5 text-center text-4xl font-mono font-bold uppercase outline-none focus:ring-2 focus:ring-emerald-500" placeholder="XXXXXX" value={code} onChange={e => setCode(e.target.value)} />
            {error && <p className="text-rose-500 text-xs font-black uppercase tracking-widest">{error}</p>}
            <button onClick={handleVerify} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-xl shadow-lg transition-all uppercase tracking-widest text-sm">Verify</button>
          </div>
        ) : (
          <div className="space-y-10">
            <h2 className="text-2xl font-black text-slate-800">Skills Profile</h2>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-4">What do you know?</label>
              <div className="flex flex-wrap gap-2">
                {(['Frontend', 'Backend', 'Data Science', 'Mobile', 'DevOps', 'UI/UX'] as TechSkill[]).map(s => (
                  <button key={s} onClick={() => setSkills(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s])} className={`px-4 py-2 rounded-xl text-xs font-black border-2 transition-all ${skills.includes(s) ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-white border-slate-100 text-slate-400 hover:border-indigo-200'}`}>{s}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Confidence Level (1-10)</label>
              <div className="flex items-center gap-6 bg-slate-50 p-6 rounded-2xl border-2 border-slate-100">
                <input type="range" min="1" max="10" className="flex-1 accent-indigo-600 h-2 bg-slate-200 appearance-none cursor-pointer" value={confidence} onChange={e => setConfidence(parseInt(e.target.value))} />
                <span className="text-4xl font-black text-indigo-600">{confidence}</span>
              </div>
            </div>
            <button onClick={handleJoin} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 rounded-2xl shadow-xl transition-all uppercase tracking-widest text-sm">Join Event</button>
          </div>
        )}
      </Card>
    </div>
  );
};

const EventDetails: React.FC<{ 
  event: HackathonEvent, 
  user: User, 
  onUpdateEvent: (e: HackathonEvent) => void 
}> = ({ event, user, onUpdateEvent }) => {
  const isCreator = event.creatorId === user.id;
  const participant = event.participants.find(p => p.userId === user.id);
  const userTeamId = participant?.teamId;
  
  const [activeTab, setActiveTab] = useState<'info' | 'general_chat' | 'team_chat' | 'share_work' | 'participants' | 'evaluator'>('info');
  const [newUpdate, setNewUpdate] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [teamChatInput, setTeamChatInput] = useState('');
  const [fileDescription, setFileDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const generalChatFileInputRef = useRef<HTMLInputElement>(null);

  const activeTeam = event.teams.find(t => t.id === userTeamId);

  const postAnnouncement = () => {
    if (!newUpdate.trim()) return;
    onUpdateEvent({ ...event, updates: [{ id: Math.random().toString(36).substr(2, 9), content: newUpdate, timestamp: Date.now() }, ...event.updates] });
    setNewUpdate('');
  };

  const seedSampleParticipants = () => {
    const names = ["Alice Chen", "Bob Smith", "Charlie Day", "Diana Prince", "Ethan Hunt", "Fiona Apple", "George Wu", "Hannah Abbott", "Ian Wright", "Julia Roberts", "Kevin Hart", "Laura Palmer"];
    const skills: TechSkill[][] = [
      ['Frontend', 'UI/UX'],
      ['Backend', 'DevOps'],
      ['Data Science', 'Backend'],
      ['Mobile', 'Frontend'],
      ['DevOps', 'Backend'],
      ['UI/UX', 'Frontend'],
      ['Backend', 'Data Science'],
      ['Frontend', 'Mobile'],
      ['Data Science', 'DevOps'],
      ['Mobile', 'UI/UX'],
      ['Backend', 'Frontend'],
      ['DevOps', 'Data Science']
    ];

    const mockParticipants: Participant[] = names.map((name, i) => ({
      userId: `mock-user-${i}`,
      username: name,
      techSkills: skills[i % skills.length],
      confidence: Math.floor(Math.random() * 5) + 5 // 5 to 10
    }));

    onUpdateEvent({ ...event, participants: [...event.participants, ...mockParticipants] });
    alert(`${mockParticipants.length} sample participants added!`);
  };

  const executeAIMatching = () => {
    if (event.participants.length < event.teamSize) return alert(`Min ${event.teamSize} participants required.`);
    const teams = formTeams(event.participants, event.teamSize);
    onUpdateEvent({ ...event, teams, participants: event.participants.map(p => ({ ...p, teamId: teams.find(t => t.members.some(m => m.userId === p.userId))?.id })), isTeamsFormed: true });
    alert("AI Matching Complete! Teams have been formed.");
  };

  const shareFileInGeneralChat = (file: File) => {
    if (!activeTeam) return alert("You must be in a team to share work.");

    const fileInfo: SharedFile = {
      id: Math.random().toString(36).substr(2, 9),
      fileName: file.name,
      fileSize: (file.size / (1024 * 1024)).toFixed(2) + ' MB',
      senderName: user.username,
      timestamp: Date.now(),
      description: `Project shared by ${activeTeam.name} in community chat.`
    };

    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      senderName: user.username,
      text: `🚀 Shared project file: ${file.name}`,
      timestamp: Date.now(),
      fileInfo
    };

    const newSubmission: Submission = {
      teamId: activeTeam.id,
      teamName: activeTeam.name,
      fileName: file.name,
      fileSize: fileInfo.fileSize,
      description: fileInfo.description,
      timestamp: Date.now()
    };

    onUpdateEvent({
      ...event,
      generalMessages: [newMessage, ...(event.generalMessages || [])],
      submissions: [newSubmission, ...event.submissions]
    });

    alert("File shared in community chat and sent to evaluators!");
  };

  const sendGeneralMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      senderName: user.username,
      text: chatInput,
      timestamp: Date.now()
    };
    onUpdateEvent({ ...event, generalMessages: [newMessage, ...(event.generalMessages || [])] });
    setChatInput('');
  };

  const sendTeamMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamChatInput.trim() || !activeTeam) return;
    const msg: Message = { id: Math.random().toString(36).substr(2, 9), senderId: user.id, senderName: user.username, text: teamChatInput, timestamp: Date.now() };
    const updatedTeams = event.teams.map(t => t.id === activeTeam.id ? { ...t, messages: [...t.messages, msg] } : t);
    onUpdateEvent({ ...event, teams: updatedTeams });
    setTeamChatInput('');
  };

  return (
    <div className="max-w-6xl mx-auto py-10 px-6">
      <div className="flex flex-col lg:flex-row justify-between items-start gap-8 mb-12">
        <div className="animate-in fade-in slide-in-from-left duration-700">
          <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-4">{event.name}</h1>
          <div className="flex flex-wrap items-center gap-4">
            <span className="bg-indigo-600 text-white px-4 py-1.5 rounded-full text-xs font-black uppercase shadow-lg shadow-indigo-100">JOIN CODE: {event.joinCode}</span>
            <span className="text-slate-400 font-bold uppercase text-[10px] tracking-widest border-l-2 border-slate-200 pl-4">Deadline: {new Date(event.deadline).toLocaleDateString()}</span>
          </div>
        </div>
        {isCreator && !event.isTeamsFormed && (
          <div className="flex gap-3">
            <button onClick={seedSampleParticipants} className="bg-white border-2 border-slate-200 text-slate-600 px-6 py-4 rounded-2xl font-black text-xs uppercase hover:border-slate-300 transition-all">
              Seed Sample Participants
            </button>
            <button onClick={executeAIMatching} className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase shadow-xl hover:bg-indigo-700 transition-all transform hover:scale-105 active:scale-95">
              Run Team Generation
            </button>
          </div>
        )}
      </div>

      <div className="flex border-b-2 border-slate-100 mb-10 overflow-x-auto no-scrollbar gap-1">
        {[
          { id: 'info', label: 'Overview' },
          { id: 'general_chat', label: 'General Chat' },
          { id: 'team_chat', label: 'Team Chat', hide: !event.isTeamsFormed || (!isCreator && !userTeamId) },
          { id: 'participants', label: 'Hackers List', hide: !isCreator },
          { id: 'evaluator', label: 'Evaluation', hide: !isCreator || !event.isTeamsFormed }
        ].map(tab => !tab.hide && (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id as any)} 
            className={`px-6 py-4 text-xs font-black uppercase border-b-4 transition-all whitespace-nowrap tracking-widest ${activeTab === tab.id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8">
          {activeTab === 'info' && (
            <div className="space-y-8">
              <Card>
                <h3 className="text-xl font-black mb-4 text-slate-800 flex items-center gap-3">📜 Guidelines</h3>
                <p className="text-slate-600 leading-relaxed text-lg whitespace-pre-wrap">{event.rules}</p>
              </Card>
              <div className="space-y-4">
                <h3 className="text-xl font-black text-slate-800">⚡ Official Announcements</h3>
                {isCreator && (
                  <div className="flex gap-3">
                    <input className="flex-1 border-2 border-slate-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Type a broadcast update..." value={newUpdate} onChange={e => setNewUpdate(e.target.value)} />
                    <button onClick={postAnnouncement} className="bg-slate-800 text-white px-6 py-3 rounded-xl font-black text-xs uppercase">Post</button>
                  </div>
                )}
                {event.updates.map(upd => (
                  <div key={upd.id} className="bg-orange-50/50 border-l-4 border-orange-400 p-6 rounded-r-2xl shadow-sm">
                    <p className="text-slate-800 font-medium mb-2">{upd.content}</p>
                    <span className="text-[10px] font-black text-orange-400 uppercase tracking-wider">{new Date(upd.timestamp).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'general_chat' && (
            <Card className="h-[650px] flex flex-col p-0 overflow-hidden border-2 bg-white">
              <div className="px-6 py-4 bg-slate-50 border-b flex justify-between items-center">
                <h4 className="font-black text-xs uppercase tracking-widest text-slate-500">Community Square & Sharing</h4>
                {activeTeam && (
                  <label className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase cursor-pointer hover:bg-indigo-700 transition-all shadow-md">
                    Share File from Device 📁
                    <input 
                      type="file" 
                      className="hidden" 
                      ref={generalChatFileInputRef}
                      onChange={e => e.target.files && shareFileInGeneralChat(e.target.files[0])}
                    />
                  </label>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50/10">
                {(event.generalMessages || []).map(m => (
                  <div key={m.id} className={`flex flex-col ${m.senderId === user.id ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[80%] px-5 py-3 rounded-2xl shadow-sm ${m.senderId === user.id ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border-2 border-slate-100 rounded-tl-none'}`}>
                      <p className="text-sm font-medium">{m.text}</p>
                      {m.fileInfo && (
                        <div className="mt-3 bg-white/10 p-3 rounded-xl border border-white/20 flex items-center gap-3">
                          <span className="text-2xl">📦</span>
                          <div className="text-left">
                            <p className="text-[10px] font-black uppercase opacity-90">{m.fileInfo.fileName}</p>
                            <p className="text-[8px] font-black opacity-60 uppercase">{m.fileInfo.fileSize}</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <span className="text-[9px] font-black text-slate-400 mt-2 uppercase tracking-tighter">{m.senderName} • {new Date(m.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
              <div className="p-6 bg-white border-t">
                <form onSubmit={sendGeneralMsg} className="flex gap-3">
                  <input className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-4 outline-none focus:ring-2 focus:ring-indigo-500" placeholder="Type a message or share a file above..." value={chatInput} onChange={e => setChatInput(e.target.value)} />
                  <button type="submit" className="bg-indigo-600 text-white px-8 py-4 rounded-xl font-black text-xs uppercase shadow-lg shadow-indigo-100">Send</button>
                </form>
              </div>
            </Card>
          )}

          {activeTab === 'team_chat' && activeTeam && (
            <Card className="h-[650px] flex flex-col p-0 overflow-hidden border-2 border-emerald-100 bg-white">
              <div className="px-6 py-4 bg-emerald-50 border-b flex justify-between items-center">
                <h4 className="font-black text-xs uppercase tracking-widest text-emerald-600">{activeTeam.name} Private Chat</h4>
              </div>
              <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-emerald-50/10">
                {activeTeam.messages.map(m => (
                  <div key={m.id} className={`flex flex-col ${m.senderId === user.id ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[80%] px-5 py-3 rounded-2xl shadow-sm ${m.senderId === user.id ? 'bg-emerald-600 text-white rounded-tr-none' : 'bg-white border-2 border-emerald-100 rounded-tl-none text-slate-800'}`}>
                      <p className="text-sm font-medium">{m.text}</p>
                    </div>
                    <span className="text-[9px] font-black text-slate-400 mt-2 uppercase tracking-tighter">{m.senderName} • {new Date(m.timestamp).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
              <div className="p-6 bg-white border-t">
                <form onSubmit={sendTeamMsg} className="flex gap-3">
                  <input className="flex-1 bg-slate-50 border-2 border-slate-100 rounded-xl px-5 py-4 outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Private message to team..." value={teamChatInput} onChange={e => setTeamChatInput(e.target.value)} />
                  <button type="submit" className="bg-emerald-600 text-white px-8 py-4 rounded-xl font-black text-xs uppercase shadow-lg shadow-emerald-100">Send</button>
                </form>
              </div>
            </Card>
          )}

          {activeTab === 'evaluator' && (
            <div className="space-y-8">
               <h3 className="text-3xl font-black text-slate-800 tracking-tighter">Shared Submissions</h3>
               {event.submissions.length === 0 ? (
                 <div className="py-24 text-center border-4 border-dashed rounded-3xl border-slate-100 bg-white">
                   <p className="text-slate-400 font-black uppercase tracking-widest">No work shared in general chat yet.</p>
                 </div>
               ) : (
                 <div className="grid gap-8">
                   {event.submissions.map(sub => (
                     <Card key={sub.timestamp} className="border-l-8 border-l-indigo-600 animate-in fade-in duration-700">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h4 className="font-black text-2xl text-slate-800 tracking-tight">{sub.teamName}</h4>
                            <p className="text-[10px] font-black text-slate-400 uppercase mt-1 tracking-widest">Shared in Chat at {new Date(sub.timestamp).toLocaleString()}</p>
                          </div>
                          {!event.winnerTeamId && (
                            <button onClick={() => onUpdateEvent({ ...event, winnerTeamId: sub.teamId })} className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-black text-[10px] uppercase shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all">Declare Winner 🏆</button>
                          )}
                        </div>
                        <div className="bg-slate-900 rounded-2xl p-6 text-emerald-400 font-mono text-sm mb-6 border border-slate-800 shadow-inner">
                          <pre className="whitespace-pre-wrap">{sub.description}</pre>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 text-indigo-600 font-black text-xs uppercase tracking-widest">
                             <span className="text-2xl">📦</span>
                             <span>{sub.fileName} ({sub.fileSize || 'N/A'})</span>
                          </div>
                        </div>
                     </Card>
                   ))}
                 </div>
               )}
            </div>
          )}

          {activeTab === 'participants' && (
             <Card>
               <h3 className="text-2xl font-black mb-8 text-slate-800 tracking-tight">Hacker Registry</h3>
               <div className="overflow-x-auto">
                 <table className="w-full text-left">
                   <thead>
                     <tr className="border-b-2 text-slate-400 text-[10px] uppercase font-black tracking-widest">
                       <th className="pb-4 px-2">Name</th>
                       <th className="pb-4 px-2">Skills</th>
                       <th className="pb-4 px-2">Team Assignment</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-50">
                     {event.participants.map(p => (
                       <tr key={p.userId} className="hover:bg-slate-50 transition-all group">
                         <td className="py-5 px-2 font-black text-slate-700">{p.username}</td>
                         <td className="py-5 px-2">
                           <div className="flex gap-1.5 flex-wrap">
                             {p.techSkills.map(s => <span key={s} className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest">{s}</span>)}
                           </div>
                         </td>
                         <td className="py-5 px-2">
                            <span className={`text-[10px] font-black uppercase tracking-widest ${p.teamId ? 'text-emerald-500' : 'text-slate-300'}`}>
                              {event.teams.find(t => t.id === p.teamId)?.name || 'Matching Pending...'}
                            </span>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             </Card>
          )}
        </div>

        {/* Sidebar Status Column */}
        <div className="lg:col-span-4 space-y-8">
           <Card className="bg-slate-900 text-white border-none shadow-2xl animate-in slide-in-from-right duration-700">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 mb-8 ml-1">Live Stats</h3>
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                  <span className="block text-4xl font-black tracking-tighter">{event.participants.length}</span>
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Hackers</span>
                </div>
                <div className="space-y-1">
                  <span className="block text-4xl font-black tracking-tighter">{event.submissions.length}</span>
                  <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Files Shared</span>
                </div>
              </div>
           </Card>

           {activeTeam && (
              <Card className="bg-emerald-50 border-emerald-100 border-2 animate-in zoom-in-95 duration-500">
                <h3 className="text-emerald-800 font-black mb-6 flex items-center gap-3 border-b border-emerald-100 pb-4">
                  <span className="bg-emerald-600 text-white w-6 h-6 flex items-center justify-center rounded text-[10px]">T</span> 
                  {activeTeam.name} Members
                </h3>
                <div className="space-y-4">
                  {activeTeam.members.map(m => (
                    <div key={m.userId} className="flex justify-between items-center bg-white/60 p-3 rounded-xl border border-emerald-100/50 shadow-sm">
                      <span className="text-slate-800 font-bold text-sm">{m.username} {m.userId === user.id ? '(You)' : ''}</span>
                      <span className="bg-emerald-600 text-white px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest">{m.techSkills[0]}</span>
                    </div>
                  ))}
                </div>
              </Card>
           )}

           {event.winnerTeamId && (
              <div className="bg-yellow-50 border-4 border-yellow-200 p-8 rounded-3xl text-center shadow-2xl animate-bounce">
                <div className="text-5xl mb-4">👑</div>
                <h4 className="text-yellow-900 font-black uppercase tracking-widest text-xs mb-2">Grand Champion</h4>
                <p className="font-black text-yellow-700 text-2xl tracking-tighter">
                   {event.teams.find(t => t.id === event.winnerTeamId)?.name}
                </p>
              </div>
           )}
        </div>
      </div>
    </div>
  );
};

const ProtectedRoute: React.FC<{ user: User | null; children: React.ReactNode }> = ({ user, children }) => {
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export default function App() {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('hack_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [events, setEvents] = useState<HackathonEvent[]>(() => {
    const saved = localStorage.getItem('hack_events');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => localStorage.setItem('hack_user', JSON.stringify(user)), [user]);
  useEffect(() => localStorage.setItem('hack_events', JSON.stringify(events)), [events]);

  const addEvent = (e: HackathonEvent) => setEvents(prev => [...prev, e]);

  const handleJoin = (eventId: string, p: Participant) => {
    setEvents(prev => prev.map(ev => ev.id === eventId ? { ...ev, participants: [...ev.participants, p] } : ev));
  };

  const handleUpdate = (updated: HackathonEvent) => {
    setEvents(prev => prev.map(ev => ev.id === updated.id ? updated : ev));
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 selection:bg-indigo-100 selection:text-indigo-900">
        <Navbar user={user} onLogout={() => setUser(null)} />
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={setUser} />} />
          <Route path="/" element={<ProtectedRoute user={user}><Dashboard events={events} /></ProtectedRoute>} />
          <Route path="/create-event" element={<ProtectedRoute user={user}><CreateEvent user={user!} onCreate={addEvent} /></ProtectedRoute>} />
          <Route path="/join-event" element={<ProtectedRoute user={user}><JoinEvent user={user!} events={events} onJoin={handleJoin} /></ProtectedRoute>} />
          <Route path="/event/:id" element={<ProtectedRoute user={user}><EventWrapper events={events} user={user!} onUpdateEvent={handleUpdate} /></ProtectedRoute>} />
        </Routes>
      </div>
    </Router>
  );
}

const EventWrapper: React.FC<{ 
  events: HackathonEvent[], 
  user: User, 
  onUpdateEvent: (e: HackathonEvent) => void 
}> = ({ events, user, onUpdateEvent }) => {
  const { id } = useParams();
  const event = events.find(e => e.id === id);
  if (!event) return <div className="text-center py-24 text-slate-400 font-black uppercase text-xs tracking-[0.3em]">Hackathon Not Found</div>;
  return <EventDetails event={event} user={user} onUpdateEvent={onUpdateEvent} />;
}
