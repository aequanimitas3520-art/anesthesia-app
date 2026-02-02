import React, { useState, useEffect, useRef } from 'react';
import { PlusCircle, BookOpen, BarChart3, ChevronRight, Clock, Tag, Brain, CheckCircle, ArrowLeft, Trash2, Calendar, TrendingUp, Mic, MicOff } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

// データ永続化用のカスタムフック
const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
};

// 音声入力用のカスタムフック
const useSpeechRecognition = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setIsSupported(true);
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'ja-JP';
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
    }
  }, []);

  const startListening = (onResult) => {
    if (!recognitionRef.current) return;

    recognitionRef.current.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult(transcript);
      setIsListening(false);
    };

    recognitionRef.current.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };

    setIsListening(true);
    recognitionRef.current.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  return { isListening, isSupported, startListening, stopListening };
};

// 定数定義
const PHASES = [
  { id: 'prep', label: '術前準備', color: '#60A5FA' },
  { id: 'induction', label: '導入', color: '#34D399' },
  { id: 'maintenance', label: '維持', color: '#FBBF24' },
  { id: 'emergence', label: '覚醒', color: '#F472B6' },
  { id: 'postop', label: '術後', color: '#A78BFA' },
];

const CATEGORIES = [
  { id: 'airway', label: '気道', icon: '🫁' },
  { id: 'circulation', label: '循環', icon: '❤️' },
  { id: 'medication', label: '薬剤', icon: '💊' },
  { id: 'monitoring', label: 'モニタリング', icon: '📊' },
  { id: 'communication', label: 'コミュニケーション', icon: '💬' },
  { id: 'other', label: 'その他', icon: '📝' },
];

const SKILLS = [
  '気道確保技術',
  '循環・呼吸・代謝の理解',
  '緊急対応スキル',
  'リスク評価と臨床判断力',
  '複雑な状況での意思決定力',
  'チームコミュニケーション',
  '"見立て"と"先読み"',
  '周術期リスクマネジメント',
  '麻酔薬理のコントロール',
  '非典型例への対応力',
];

// メインアプリ
export default function AnesthesiaReflectionApp() {
  const [records, setRecords] = useLocalStorage('anesthesia-reflections', []);
  const [currentView, setCurrentView] = useState('home');
  const [editingRecord, setEditingRecord] = useState(null);
  const [quickRecord, setQuickRecord] = useState({
    phase: '',
    category: '',
    memo: '',
    timestamp: null,
  });

  // クイック記録を保存
  const saveQuickRecord = () => {
    if (!quickRecord.phase || !quickRecord.category) return;
    
    const newRecord = {
      id: Date.now(),
      ...quickRecord,
      timestamp: new Date().toISOString(),
      reflection: {
        situation: '',
        awareness: '',
        action: '',
        learning: '',
        skills: [],
      },
      isComplete: false,
    };
    
    setRecords([newRecord, ...records]);
    setQuickRecord({ phase: '', category: '', memo: '', timestamp: null });
    setCurrentView('home');
  };

  // 振り返りを保存
  const saveReflection = (record) => {
    setRecords(records.map(r => r.id === record.id ? { ...record, isComplete: true } : r));
    setEditingRecord(null);
    setCurrentView('home');
  };

  // 記録を削除
  const deleteRecord = (id) => {
    if (confirm('この記録を削除しますか？')) {
      setRecords(records.filter(r => r.id !== id));
      setEditingRecord(null);
      setCurrentView('home');
    }
  };

  // ビューのレンダリング
  const renderView = () => {
    switch (currentView) {
      case 'quick':
        return <QuickRecordView quickRecord={quickRecord} setQuickRecord={setQuickRecord} onSave={saveQuickRecord} onBack={() => setCurrentView('home')} />;
      case 'reflect':
        return <ReflectionView record={editingRecord} onSave={saveReflection} onDelete={deleteRecord} onBack={() => { setEditingRecord(null); setCurrentView('home'); }} />;
      case 'dashboard':
        return <DashboardView records={records} onBack={() => setCurrentView('home')} />;
      case 'list':
        return <RecordListView records={records} onSelect={(r) => { setEditingRecord(r); setCurrentView('reflect'); }} onBack={() => setCurrentView('home')} />;
      default:
        return <HomeView records={records} onNavigate={setCurrentView} onSelectRecord={(r) => { setEditingRecord(r); setCurrentView('reflect'); }} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {renderView()}
    </div>
  );
}

// ホーム画面
function HomeView({ records, onNavigate, onSelectRecord }) {
  const recentRecords = records.slice(0, 3);
  const incompleteCount = records.filter(r => !r.isComplete).length;
  const thisWeekCount = records.filter(r => {
    const recordDate = new Date(r.timestamp);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return recordDate > weekAgo;
  }).length;

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto">
      {/* ヘッダー */}
      <div className="text-center py-6">
        <h1 className="text-2xl font-bold text-gray-800">麻酔振り返りノート</h1>
        <p className="text-gray-500 text-sm mt-1">今日の気づきを記録しよう</p>
      </div>

      {/* 統計サマリー */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl font-bold text-blue-600">{records.length}</div>
          <div className="text-xs text-gray-500">総記録数</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl font-bold text-green-600">{thisWeekCount}</div>
          <div className="text-xs text-gray-500">今週の記録</div>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
          <div className="text-2xl font-bold text-amber-600">{incompleteCount}</div>
          <div className="text-xs text-gray-500">振り返り待ち</div>
        </div>
      </div>

      {/* メインアクション */}
      <button
        onClick={() => onNavigate('quick')}
        className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-2xl p-5 shadow-lg mb-6 flex items-center justify-center gap-3 active:scale-98 transition-transform"
      >
        <PlusCircle size={28} />
        <span className="text-lg font-semibold">気づきを記録する</span>
      </button>

      {/* サブアクション */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <button
          onClick={() => onNavigate('list')}
          className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3 active:bg-gray-50"
        >
          <BookOpen className="text-blue-500" size={24} />
          <span className="text-gray-700 font-medium">記録一覧</span>
        </button>
        <button
          onClick={() => onNavigate('dashboard')}
          className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3 active:bg-gray-50"
        >
          <BarChart3 className="text-green-500" size={24} />
          <span className="text-gray-700 font-medium">分析</span>
        </button>
      </div>

      {/* 最近の記録 */}
      {recentRecords.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 mb-3 px-1">最近の記録</h2>
          <div className="space-y-2">
            {recentRecords.map(record => (
              <RecordCard key={record.id} record={record} onClick={() => onSelectRecord(record)} />
            ))}
          </div>
        </div>
      )}

      {records.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <Brain size={48} className="mx-auto mb-4 opacity-50" />
          <p>まだ記録がありません</p>
          <p className="text-sm">最初の気づきを記録してみましょう</p>
        </div>
      )}
    </div>
  );
}

// 記録カード
function RecordCard({ record, onClick }) {
  const phase = PHASES.find(p => p.id === record.phase);
  const category = CATEGORIES.find(c => c.id === record.category);
  const date = new Date(record.timestamp);
  const dateStr = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;

  return (
    <button
      onClick={onClick}
      className="w-full bg-white rounded-xl p-4 shadow-sm flex items-center gap-3 active:bg-gray-50 text-left"
    >
      <div className="text-2xl">{category?.icon}</div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span
            className="text-xs px-2 py-0.5 rounded-full text-white"
            style={{ backgroundColor: phase?.color }}
          >
            {phase?.label}
          </span>
          {!record.isComplete && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
              振り返り待ち
            </span>
          )}
        </div>
        <p className="text-gray-800 text-sm truncate">{record.memo || '(メモなし)'}</p>
        <p className="text-gray-400 text-xs mt-1">{dateStr}</p>
      </div>
      <ChevronRight className="text-gray-300" size={20} />
    </button>
  );
}

// クイック記録画面
function QuickRecordView({ quickRecord, setQuickRecord, onSave, onBack }) {
  const canSave = quickRecord.phase && quickRecord.category;
  const { isListening, isSupported, startListening, stopListening } = useSpeechRecognition();

  const handleVoiceInput = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening((transcript) => {
        setQuickRecord({ ...quickRecord, memo: quickRecord.memo + transcript });
      });
    }
  };

  return (
    <div className="p-4 max-w-lg mx-auto">
      {/* ヘッダー */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="p-2 -ml-2">
          <ArrowLeft className="text-gray-600" size={24} />
        </button>
        <h1 className="text-xl font-bold text-gray-800">気づきを記録</h1>
      </div>

      {/* いつ */}
      <div className="mb-6">
        <label className="text-sm font-semibold text-gray-600 mb-3 block flex items-center gap-2">
          <Clock size={16} />
          いつ？
        </label>
        <div className="flex flex-wrap gap-2">
          {PHASES.map(phase => (
            <button
              key={phase.id}
              onClick={() => setQuickRecord({ ...quickRecord, phase: phase.id })}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                quickRecord.phase === phase.id
                  ? 'text-white shadow-md'
                  : 'bg-gray-100 text-gray-600'
              }`}
              style={quickRecord.phase === phase.id ? { backgroundColor: phase.color } : {}}
            >
              {phase.label}
            </button>
          ))}
        </div>
      </div>

      {/* 何が */}
      <div className="mb-6">
        <label className="text-sm font-semibold text-gray-600 mb-3 block flex items-center gap-2">
          <Tag size={16} />
          何に関すること？
        </label>
        <div className="grid grid-cols-3 gap-2">
          {CATEGORIES.map(category => (
            <button
              key={category.id}
              onClick={() => setQuickRecord({ ...quickRecord, category: category.id })}
              className={`p-3 rounded-xl text-center transition-all ${
                quickRecord.category === category.id
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600'
              }`}
            >
              <div className="text-2xl mb-1">{category.icon}</div>
              <div className="text-xs font-medium">{category.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* メモ */}
      <div className="mb-8">
        <label className="text-sm font-semibold text-gray-600 mb-3 block flex items-center gap-2">
          <Brain size={16} />
          一言メモ（任意）
        </label>
        <div className="relative">
          <textarea
            value={quickRecord.memo}
            onChange={(e) => setQuickRecord({ ...quickRecord, memo: e.target.value })}
            placeholder="何があった？何に気づいた？"
            className="w-full p-4 pr-14 bg-gray-50 rounded-xl border-0 resize-none focus:ring-2 focus:ring-blue-300 focus:bg-white transition-all"
            rows={3}
          />
          {isSupported && (
            <button
              onClick={handleVoiceInput}
              className={`absolute right-3 top-3 p-2 rounded-full transition-all ${
                isListening 
                  ? 'bg-red-500 text-white animate-pulse' 
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }`}
              title={isListening ? '録音停止' : '音声入力'}
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </button>
          )}
        </div>
        {isListening && (
          <p className="text-sm text-red-500 mt-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            録音中...話しかけてください
          </p>
        )}
      </div>

      {/* 保存ボタン */}
      <button
        onClick={onSave}
        disabled={!canSave}
        className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
          canSave
            ? 'bg-blue-500 text-white shadow-lg active:scale-98'
            : 'bg-gray-200 text-gray-400'
        }`}
      >
        記録する
      </button>

      <p className="text-center text-gray-400 text-sm mt-4">
        後から詳しい振り返りを追加できます
      </p>
    </div>
  );
}

// 振り返り詳細画面
function ReflectionView({ record, onSave, onDelete, onBack }) {
  const [editedRecord, setEditedRecord] = useState(record);
  const phase = PHASES.find(p => p.id === record.phase);
  const category = CATEGORIES.find(c => c.id === record.category);

  const updateReflection = (field, value) => {
    setEditedRecord({
      ...editedRecord,
      reflection: { ...editedRecord.reflection, [field]: value }
    });
  };

  const toggleSkill = (skill) => {
    const skills = editedRecord.reflection.skills || [];
    const newSkills = skills.includes(skill)
      ? skills.filter(s => s !== skill)
      : [...skills, skill];
    updateReflection('skills', newSkills);
  };

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto">
      {/* ヘッダー */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="p-2 -ml-2">
          <ArrowLeft className="text-gray-600" size={24} />
        </button>
        <button onClick={() => onDelete(record.id)} className="p-2 -mr-2 text-red-400">
          <Trash2 size={20} />
        </button>
      </div>

      {/* 記録サマリー */}
      <div className="bg-white rounded-xl p-4 shadow-sm mb-6">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{category?.icon}</div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="text-xs px-2 py-0.5 rounded-full text-white"
                style={{ backgroundColor: phase?.color }}
              >
                {phase?.label}
              </span>
              <span className="text-xs text-gray-400">
                {new Date(record.timestamp).toLocaleDateString('ja-JP')}
              </span>
            </div>
            <p className="text-gray-800">{record.memo || '(メモなし)'}</p>
          </div>
        </div>
      </div>

      {/* 振り返りフォーム */}
      <div className="space-y-5">
        <ReflectionField
          label="【状況】何が起きた？"
          value={editedRecord.reflection.situation}
          onChange={(v) => updateReflection('situation', v)}
          placeholder="具体的な状況を記録..."
        />
        <ReflectionField
          label="【気づき】何に気づいた？見落としていたことは？"
          value={editedRecord.reflection.awareness}
          onChange={(v) => updateReflection('awareness', v)}
          placeholder="気づいたこと、学んだこと..."
        />
        <ReflectionField
          label="【対処】どう対応した？他にできたことは？"
          value={editedRecord.reflection.action}
          onChange={(v) => updateReflection('action', v)}
          placeholder="実際の対応、改善案..."
        />
        <ReflectionField
          label="【学び】次回に活かすことは？"
          value={editedRecord.reflection.learning}
          onChange={(v) => updateReflection('learning', v)}
          placeholder="次に同じ状況になったら..."
        />

        {/* スキル紐づけ */}
        <div>
          <label className="text-sm font-semibold text-gray-600 mb-3 block">
            関連するスキル（タップで選択）
          </label>
          <div className="flex flex-wrap gap-2">
            {SKILLS.map(skill => (
              <button
                key={skill}
                onClick={() => toggleSkill(skill)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  editedRecord.reflection.skills?.includes(skill)
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600'
                }`}
              >
                {skill}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 保存ボタン */}
      <button
        onClick={() => onSave(editedRecord)}
        className="w-full mt-8 py-4 bg-green-500 text-white rounded-xl font-semibold text-lg shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2"
      >
        <CheckCircle size={20} />
        振り返りを保存
      </button>
    </div>
  );
}

// 振り返り入力フィールド（音声入力対応）
function ReflectionField({ label, value, onChange, placeholder }) {
  const { isListening, isSupported, startListening, stopListening } = useSpeechRecognition();

  const handleVoiceInput = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening((transcript) => {
        onChange(value + transcript);
      });
    }
  };

  return (
    <div>
      <label className="text-sm font-semibold text-gray-600 mb-2 block">{label}</label>
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full p-3 pr-12 bg-gray-50 rounded-xl border-0 resize-none focus:ring-2 focus:ring-blue-300 focus:bg-white transition-all text-sm"
          rows={3}
        />
        {isSupported && (
          <button
            onClick={handleVoiceInput}
            className={`absolute right-2 top-2 p-1.5 rounded-full transition-all ${
              isListening 
                ? 'bg-red-500 text-white animate-pulse' 
                : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
            }`}
            title={isListening ? '録音停止' : '音声入力'}
          >
            {isListening ? <MicOff size={16} /> : <Mic size={16} />}
          </button>
        )}
      </div>
      {isListening && (
        <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
          <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
          録音中...
        </p>
      )}
    </div>
  );
}

// 記録一覧画面
function RecordListView({ records, onSelect, onBack }) {
  const [filter, setFilter] = useState('all');
  
  const filteredRecords = records.filter(r => {
    if (filter === 'incomplete') return !r.isComplete;
    if (filter === 'complete') return r.isComplete;
    return true;
  });

  return (
    <div className="p-4 max-w-lg mx-auto">
      {/* ヘッダー */}
      <div className="flex items-center gap-4 mb-4">
        <button onClick={onBack} className="p-2 -ml-2">
          <ArrowLeft className="text-gray-600" size={24} />
        </button>
        <h1 className="text-xl font-bold text-gray-800">記録一覧</h1>
      </div>

      {/* フィルター */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
        {[
          { id: 'all', label: 'すべて' },
          { id: 'incomplete', label: '振り返り待ち' },
          { id: 'complete', label: '完了' },
        ].map(f => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap ${
              filter === f.id
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 記録リスト */}
      <div className="space-y-2">
        {filteredRecords.map(record => (
          <RecordCard key={record.id} record={record} onClick={() => onSelect(record)} />
        ))}
      </div>

      {filteredRecords.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          <p>該当する記録がありません</p>
        </div>
      )}
    </div>
  );
}

// ダッシュボード画面
function DashboardView({ records, onBack }) {
  // カテゴリ別集計
  const categoryData = CATEGORIES.map(cat => ({
    name: cat.label,
    value: records.filter(r => r.category === cat.id).length,
    icon: cat.icon,
  })).filter(d => d.value > 0);

  // フェーズ別集計
  const phaseData = PHASES.map(phase => ({
    name: phase.label,
    value: records.filter(r => r.phase === phase.id).length,
    color: phase.color,
  })).filter(d => d.value > 0);

  // スキル別集計
  const skillCounts = {};
  records.forEach(r => {
    (r.reflection?.skills || []).forEach(skill => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1;
    });
  });
  const skillData = Object.entries(skillCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // 週別推移
  const weeklyData = [];
  for (let i = 3; i >= 0; i--) {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - (i + 1) * 7);
    const weekEnd = new Date();
    weekEnd.setDate(weekEnd.getDate() - i * 7);
    const count = records.filter(r => {
      const d = new Date(r.timestamp);
      return d >= weekStart && d < weekEnd;
    }).length;
    weeklyData.push({ name: `${i === 0 ? '今週' : i + '週前'}`, value: count });
  }

  const COLORS = ['#60A5FA', '#34D399', '#FBBF24', '#F472B6', '#A78BFA', '#F87171'];

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto">
      {/* ヘッダー */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="p-2 -ml-2">
          <ArrowLeft className="text-gray-600" size={24} />
        </button>
        <h1 className="text-xl font-bold text-gray-800">パターン分析</h1>
      </div>

      {records.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <BarChart3 size={48} className="mx-auto mb-4 opacity-50" />
          <p>分析するデータがありません</p>
          <p className="text-sm">記録を増やすと傾向が見えてきます</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 週別推移 */}
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-600 mb-4 flex items-center gap-2">
              <TrendingUp size={16} />
              記録数の推移
            </h2>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={weeklyData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#60A5FA" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* カテゴリ別 */}
          {categoryData.length > 0 && (
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h2 className="text-sm font-semibold text-gray-600 mb-4 flex items-center gap-2">
                <Tag size={16} />
                カテゴリ別
              </h2>
              <div className="flex items-center gap-4">
                <ResponsiveContainer width={120} height={120}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={50}
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-1">
                  {categoryData.map((item, index) => (
                    <div key={item.name} className="flex items-center gap-2 text-sm">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="text-gray-600">{item.icon} {item.name}</span>
                      <span className="text-gray-400 ml-auto">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* フェーズ別 */}
          {phaseData.length > 0 && (
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h2 className="text-sm font-semibold text-gray-600 mb-4 flex items-center gap-2">
                <Clock size={16} />
                フェーズ別
              </h2>
              <div className="space-y-2">
                {phaseData.map(item => (
                  <div key={item.name} className="flex items-center gap-3">
                    <span className="text-sm text-gray-600 w-16">{item.name}</span>
                    <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(item.value / Math.max(...phaseData.map(d => d.value))) * 100}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                    <span className="text-sm text-gray-400 w-6 text-right">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* スキル別 */}
          {skillData.length > 0 && (
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h2 className="text-sm font-semibold text-gray-600 mb-4 flex items-center gap-2">
                <Brain size={16} />
                関連スキル（上位5件）
              </h2>
              <div className="space-y-2">
                {skillData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-3">
                    <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                      {index + 1}
                    </span>
                    <span className="text-sm text-gray-600 flex-1">{item.name}</span>
                    <span className="text-sm text-gray-400">{item.value}件</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-4">
                💡 繰り返し出現するスキルは、重点的に学習すると効果的です
              </p>
            </div>
          )}

          {/* インサイト */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">📊 あなたの傾向</h2>
            <p className="text-sm text-gray-600">
              {records.length}件の記録から、
              {categoryData.length > 0 && `「${categoryData[0].name}」に関する気づきが多い傾向があります。`}
              {phaseData.length > 0 && `「${phaseData[0].name}」の段階で注意が必要な場面が多いようです。`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
