import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  UploadCloud, FileText, CheckSquare, Square, Table as TableIcon, 
  PieChart, AlertCircle, Search, Filter, Settings, Download, 
  Calculator, LayoutDashboard, List, ChevronDown, X, BarChart3, 
  MousePointerClick, DollarSign, Database, RefreshCw, Check, 
  Trash2, Loader2, Cloud, Sparkles, HelpCircle, FileSpreadsheet,
  Sliders, RotateCcw, TrendingUp, BarChart2, Radio, Wifi, WifiOff,
  Folder, FolderPlus, GripVertical, Eye, EyeOff, Layers, Plus, Edit2
} from 'lucide-react';

import { LeadData, ColumnDef, FilterState, DrillDownState } from './types';
import { GasHelpModal } from './components/GasHelpModal';

// --- Embedded Default Google Apps Script URL ---
const DEFAULT_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbx4JqI4fQLiq7WbAvlCUd-WE5wMuCkXS0QBh9myrpRon_4B0QiKO_XotnnOKJn4F26oZg/exec';

const isValidGasUrl = (url: string): boolean => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  return trimmed.startsWith('https://script.google.com/macros/s/');
};

// --- Smart Ads Normalization Helper ---
export const smartNormalizeAdsName = (raw: string): string => {
  if (!raw || typeof raw !== 'string') return '(ไม่มีข้อมูล)';
  let clean = raw.trim();
  if (clean === '' || clean === '(ไม่มีข้อมูล)' || clean === 'null' || clean === 'undefined') return '(ไม่มีข้อมูล)';

  // Remove surrounding quotes
  clean = clean.replace(/^["']|["']$/g, '').trim();

  // Strip common channel/ad prefixes
  clean = clean.replace(/^(fb|tt|google|line|ads|facebook|ig)[_\s\-:]+/i, '');

  // Strip trailing year/month/numbers (e.g. _2024, -2025, _26)
  clean = clean.replace(/[_\s\-]*(20\d{2}|\d{2})$/i, '');

  // Common Thai typos & spelling fixes
  clean = clean.replace(/บล็อค/g, 'บล็อก');
  clean = clean.replace(/ควม/g, 'ความ');
  clean = clean.replace(/ความรอน(?![้])/g, 'ความร้อน');
  clean = clean.replace(/กนความร้อน/g, 'กันความร้อน');
  clean = clean.replace(/กนแดด/g, 'กันแดด');
  clean = clean.replace(/ก[นัน]\s*uv/gi, 'กัน UV');
  clean = clean.replace(/ผ้า\s+ม่าน/g, 'ผ้าม่าน');
  clean = clean.replace(/วอลเปเปอ[ร]?/g, 'วอลเปเปอร์');
  clean = clean.replace(/พรีเมี่ยม/g, 'พรีเมียม');
  clean = clean.replace(/สโม้ค/g, 'สโมค');

  // Replace multiple spaces or underscores/dashes with a single space
  clean = clean.replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();

  // English Casing Normalization (Title Case for words e.g. blackout -> Blackout, PET FRIENDLY -> Pet Friendly)
  if (/^[a-zA-Z0-9\s\-\.\/]+$/.test(clean)) {
    clean = clean
      .split(' ')
      .map(w => {
        if (!w) return '';
        if (w.toUpperCase() === 'UV') return 'UV';
        if (w.toUpperCase() === 'PET') return 'Pet';
        return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
      })
      .join(' ');
  }

  return clean || '(ไม่มีข้อมูล)';
};

// --- Component: Dropdown Multi-Select ---
interface MultiSelectProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (newVals: string[]) => void;
}

const MultiSelectDropdown: React.FC<MultiSelectProps> = ({ label, options, selected, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempSelected, setTempSelected] = useState<string[]>(selected);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Keep local tempSelected in sync when dropdown opens
  const handleToggleOpen = () => {
    if (!isOpen) {
      setTempSelected(selected);
    }
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        // Close on outside click without applying changes
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (opt: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (tempSelected.includes(opt)) {
      setTempSelected(tempSelected.filter(item => item !== opt));
    } else {
      setTempSelected([...tempSelected, opt]);
    }
  };

  const selectOnlyThis = (opt: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setTempSelected([opt]);
  };

  const handleApply = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    onChange(tempSelected);
    setIsOpen(false);
  };

  const handleCancel = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setTempSelected(selected); // Revert changes
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left w-full" ref={dropdownRef}>
      <button 
        type="button"
        onClick={handleToggleOpen}
        className={`w-full bg-white border py-1.5 px-3 rounded-lg text-sm flex justify-between items-center focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all hover:bg-slate-50 shadow-sm ${
          selected.length > 0 ? 'border-blue-500 ring-1 ring-blue-500/20 bg-blue-50/20' : 'border-slate-300 text-slate-700'
        }`}
      >
        <span className="truncate pr-2 font-medium">
          {selected.length === 0 ? `กรอง ${label}` : `${label} (${selected.length})`}
        </span>
        <ChevronDown size={14} className={`text-slate-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-blue-600' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="absolute z-50 mt-1 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 max-h-96 overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-2.5 border-b border-slate-100 bg-slate-50 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-700">{label}</span>
              <span className="text-[10px] text-blue-700 font-semibold bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-full">
                เลือกแล้ว {tempSelected.length}
              </span>
            </div>
            <div className="flex gap-1.5">
              <button 
                type="button"
                onClick={(e) => { e.stopPropagation(); setTempSelected([]); }} 
                className="text-[11px] text-blue-600 hover:text-blue-800 hover:bg-blue-50 px-2 py-0.5 rounded transition-colors font-medium"
              >
                ล้าง
              </button>
              <button 
                type="button"
                onClick={(e) => { e.stopPropagation(); setTempSelected([...options]); }} 
                className="text-[11px] text-slate-600 hover:text-slate-900 hover:bg-slate-200 px-2 py-0.5 rounded transition-colors font-medium"
              >
                เลือกทั้งหมด
              </button>
            </div>
          </div>

          {/* List Options */}
          <ul className="py-1 flex-1 overflow-auto max-h-60 divide-y divide-slate-50">
            {options.map((opt, idx) => {
              const isSelected = tempSelected.includes(opt);
              return (
                <li 
                  key={idx} 
                  className={`group relative flex items-center justify-between px-3 py-2 cursor-pointer transition-colors ${isSelected ? 'bg-blue-50/80' : 'hover:bg-slate-50'}`}
                  onClick={(e) => toggleOption(opt, e)}
                >
                  <div className="flex items-center flex-1 min-w-0 pr-2">
                    <div className={`shrink-0 w-4 h-4 rounded border flex items-center justify-center mr-2.5 transition-colors ${isSelected ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-white'}`}>
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </div>
                    <span className={`text-sm break-words leading-tight ${isSelected ? 'text-blue-900 font-semibold' : 'text-slate-700'}`}>
                      {opt === '' ? <span className="text-slate-400 italic">(ไม่มีข้อมูล)</span> : opt}
                    </span>
                  </div>
                  
                  {!isSelected && (
                    <button
                      type="button"
                      onClick={(e) => selectOnlyThis(opt, e)}
                      className="opacity-0 group-hover:opacity-100 shrink-0 text-[10px] bg-white border border-slate-200 shadow-sm text-slate-500 hover:text-blue-600 hover:border-blue-300 px-2 py-0.5 rounded transition-all font-medium"
                    >
                      เลือกเฉพาะนี้
                    </button>
                  )}
                </li>
              );
            })}
            {options.length === 0 && (
              <li className="px-4 py-6 text-sm text-slate-400 text-center flex flex-col items-center gap-2">
                <Filter size={20} className="opacity-50" />
                ไม่มีข้อมูลให้เลือก
              </li>
            )}
          </ul>

          {/* Footer Actions: Done and Cancel */}
          <div className="p-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCancel}
              className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg shadow-sm transition-colors"
            >
              ยกเลิก (Cancel)
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center gap-1"
            >
              <Check size={13} />
              ตกลง (Done)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// --- Component: Ads Alias Manager Modal ---
interface AdsAliasModalProps {
  isOpen: boolean;
  onClose: () => void;
  rawAdsList?: string[];
  aliasMap: Record<string, string>;
  onSaveAliasMap: (newMap: Record<string, string>) => void;
}

const AdsAliasManagerModal: React.FC<AdsAliasModalProps> = ({
  isOpen,
  onClose,
  rawAdsList = [],
  aliasMap,
  onSaveAliasMap
}) => {
  const [localMap, setLocalMap] = useState<Record<string, string>>(aliasMap);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'folders' | 'list'>('folders');
  const [newFolderName, setNewFolderName] = useState('');
  const [customFolders, setCustomFolders] = useState<string[]>([]);
  const [draggedRaw, setDraggedRaw] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setLocalMap(aliasMap);
  }, [aliasMap, isOpen]);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const safeRawList = Array.isArray(rawAdsList) ? rawAdsList : [];

  const handleAutoGroup = () => {
    const updated = { ...localMap };
    let count = 0;
    safeRawList.forEach(raw => {
      if (!raw || raw === '(ไม่มีข้อมูล)') return;
      const canonical = smartNormalizeAdsName(raw);
      if (canonical && canonical !== raw) {
        updated[raw] = canonical;
        count++;
      }
    });
    setLocalMap(updated);
    showToast(`จัดกลุ่มอัตโนมัติสำเร็จ ${count} รายการ!`);
  };

  const handleReset = () => {
    if (window.confirm('ยืนยันล้างการจัดกลุ่ม Ads ทั้งหมดหรือไม่?')) {
      setLocalMap({});
      setCustomFolders([]);
      showToast('ล้างการจัดกลุ่มเรียบร้อยแล้ว');
    }
  };

  const handleSave = () => {
    onSaveAliasMap(localMap);
    onClose();
  };

  const handleCreateFolder = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newFolderName.trim()) return;
    const name = newFolderName.trim();
    if (!customFolders.includes(name)) {
      setCustomFolders([...customFolders, name]);
    }
    setNewFolderName('');
    showToast(`สร้างโฟลเดอร์ "${name}" เรียบร้อย! ลาก Ads มาใส่ในนี้ได้เลย`);
  };

  const handleAssignToFolder = (raw: string, folderName: string) => {
    setLocalMap(prev => ({ ...prev, [raw]: folderName }));
    showToast(`ย้าย "${raw}" เข้าสู่โฟลเดอร์ "${folderName}" แล้ว`);
  };

  const handleRemoveFromFolder = (raw: string) => {
    setLocalMap(prev => {
      const next = { ...prev };
      delete next[raw];
      return next;
    });
  };

  // Drag & Drop Handlers
  const handleDragStart = (e: React.DragEvent, raw: string) => {
    e.dataTransfer.setData('text/plain', raw);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedRaw(raw);
  };

  const handleDragOver = (e: React.DragEvent, targetName: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverTarget !== targetName) {
      setDragOverTarget(targetName);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverTarget(null);
  };

  const handleDropToFolder = (e: React.DragEvent, folderName: string) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData('text/plain') || draggedRaw;
    if (raw) {
      handleAssignToFolder(raw, folderName);
    }
    setDraggedRaw(null);
    setDragOverTarget(null);
  };

  const handleDropToRawItem = (e: React.DragEvent, targetRaw: string) => {
    e.preventDefault();
    const sourceRaw = e.dataTransfer.getData('text/plain') || draggedRaw;
    if (sourceRaw && sourceRaw !== targetRaw) {
      const targetFolder = localMap[targetRaw] || smartNormalizeAdsName(targetRaw) || targetRaw;
      setLocalMap(prev => ({
        ...prev,
        [sourceRaw]: targetFolder,
        [targetRaw]: targetFolder
      }));
      showToast(`รวมกลุ่ม "${sourceRaw}" และ "${targetRaw}" เป็นกลุ่ม "${targetFolder}" เรียบร้อย!`);
    }
    setDraggedRaw(null);
    setDragOverTarget(null);
  };

  const filteredRaw = safeRawList.filter(r => typeof r === 'string' && r.toLowerCase().includes(searchTerm.toLowerCase()));

  // Collect folder names
  const folderSet = new Set<string>(customFolders);
  safeRawList.forEach(raw => {
    if (localMap[raw] && localMap[raw].trim() !== '') {
      folderSet.add(localMap[raw].trim());
    }
  });

  const folderList = Array.from(folderSet).sort();

  // Group raw ads into folders
  const folderContents: Record<string, string[]> = {};
  folderList.forEach(f => { folderContents[f] = []; });
  
  const unassignedRaws: string[] = [];

  filteredRaw.forEach(raw => {
    const assigned = localMap[raw];
    if (assigned && assigned.trim() !== '') {
      if (!folderContents[assigned]) {
        folderContents[assigned] = [];
      }
      folderContents[assigned].push(raw);
    } else {
      unassignedRaws.push(raw);
    }
  });

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[88vh] flex flex-col overflow-hidden border border-slate-200 relative">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[120] bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
            <Check size={14} /> {toastMessage}
          </div>
        )}

        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <FolderPlus size={20} className="text-blue-600" />
              จัดการกลุ่ม Ads & โฟลเดอร์ (Drag & Drop Ads Folders)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              ลากเมาส์จับ Ads มารวมเข้าโฟลเดอร์เดียวกัน หรือกด "จัดกลุ่มอัตโนมัติ" เพื่อรวบชื่อใกล้เคียงกันได้ทันที
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 rounded-full transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Toolbar & Search */}
        <div className="p-3.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* View Mode Toggle */}
          <div className="flex bg-slate-200 p-1 rounded-xl gap-1">
            <button
              type="button"
              onClick={() => setViewMode('folders')}
              className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition ${viewMode === 'folders' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              <Folder size={14} /> มุมมองโฟลเดอร์ (Folders)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-lg font-semibold flex items-center gap-1.5 transition ${viewMode === 'list' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
            >
              <List size={14} /> มุมมองตาราง (List)
            </button>
          </div>

          <div className="flex items-center gap-2 flex-1 max-w-xs">
            <Search size={14} className="text-slate-400 shrink-0" />
            <input 
              type="text" 
              placeholder="ค้นหาชื่อ Ads Raw..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-700 w-full outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <button 
              type="button" 
              onClick={handleAutoGroup} 
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1 transition"
            >
              <Sparkles size={14} /> จัดกลุ่มอัตโนมัติ
            </button>
            <button 
              type="button" 
              onClick={handleReset} 
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold px-3 py-1.5 rounded-lg transition"
            >
              <RotateCcw size={14} /> ล้างทั้งหมด
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-auto p-4 bg-slate-50/50">
          {viewMode === 'folders' ? (
            <div className="space-y-6">
              {/* Add New Folder Bar */}
              <form onSubmit={handleCreateFolder} className="flex items-center gap-2 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
                <FolderPlus size={18} className="text-blue-500 shrink-0" />
                <input
                  type="text"
                  placeholder="พิมพ์ชื่อโฟลเดอร์ Ads ใหม่ (เช่น Blackout, Pet Friendly)..."
                  value={newFolderName}
                  onChange={e => setNewFolderName(e.target.value)}
                  className="flex-1 text-xs border border-slate-300 rounded-lg px-3 py-1.5 outline-none focus:ring-1 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={!newFolderName.trim()}
                  className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-300 text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg shadow-sm transition flex items-center gap-1 shrink-0"
                >
                  <Plus size={14} /> สร้าง Folder ใหม่
                </button>
              </form>

              {/* Folders Grid */}
              <div>
                <h4 className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                  <Folder size={15} className="text-amber-500" /> โฟลเดอร์กลุ่ม Ads ({folderList.length} โฟลเดอร์)
                  <span className="text-[11px] font-normal text-slate-400 lowercase">(วาง Ads ที่ลากลงในกล่องโฟลเดอร์)</span>
                </h4>

                {folderList.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {folderList.map((folderName, fIdx) => {
                      const items = folderContents[folderName] || [];
                      const isTarget = dragOverTarget === `folder:${folderName}`;

                      return (
                        <div
                          key={fIdx}
                          onDragOver={e => handleDragOver(e, `folder:${folderName}`)}
                          onDragLeave={handleDragLeave}
                          onDrop={e => handleDropToFolder(e, folderName)}
                          className={`bg-white rounded-2xl p-4 border transition-all duration-200 flex flex-col justify-between ${
                            isTarget
                              ? 'border-blue-500 ring-2 ring-blue-300 bg-blue-50/40 shadow-md scale-[1.01]'
                              : 'border-slate-200 shadow-sm hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 bg-amber-50 text-amber-600 rounded-lg">
                                  <Folder size={18} />
                                </div>
                                <div>
                                  <span className="text-sm font-bold text-slate-800">{folderName}</span>
                                  <span className="ml-2 text-xs text-slate-400 font-medium">({items.length} รายการ)</span>
                                </div>
                              </div>
                            </div>

                            {/* Contained Ads List */}
                            <div className="space-y-1.5 min-h-[50px] max-h-[160px] overflow-auto p-1">
                              {items.length > 0 ? (
                                items.map((raw, rIdx) => (
                                  <div
                                    key={rIdx}
                                    draggable
                                    onDragStart={e => handleDragStart(e, raw)}
                                    className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 p-2 rounded-lg border border-slate-200 text-xs cursor-grab active:cursor-grabbing group transition"
                                  >
                                    <div className="flex items-center gap-1.5 flex-1 min-w-0 pr-2">
                                      <GripVertical size={14} className="text-slate-400 shrink-0" />
                                      <span className="font-mono text-slate-700 truncate">{raw}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveFromFolder(raw)}
                                      title="เอาออกจากโฟลเดอร์นี้"
                                      className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-red-50 transition shrink-0"
                                    >
                                      <X size={13} />
                                    </button>
                                  </div>
                                ))
                              ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                                  <Layers size={18} className="mb-1 opacity-50" />
                                  <span>ลากเมาส์ปล่อย Ads ตรงนี้เพื่อเพิ่มเข้าโฟลเดอร์</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="mt-3 pt-2 text-[11px] text-slate-400 text-right font-medium">
                            {isTarget ? '👉 ปล่อยเพื่อใส่เข้าโฟลเดอร์นี้' : 'ลากไฟล์มาวางที่นี่ได้'}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300 text-slate-400 text-xs">
                    ยังไม่มีโฟลเดอร์กลุ่ม Ads กดปุ่ม "จัดกลุ่มอัตโนมัติ" หรือ "สร้าง Folder ใหม่" เพื่อเริ่มจัดกลุ่มได้เลย
                  </div>
                )}
              </div>

              {/* Unassigned Ads Section */}
              {unassignedRaws.length > 0 && (
                <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Layers size={15} className="text-slate-500" /> Ads ที่ยังไม่ได้จัดกลุ่ม ({unassignedRaws.length} รายการ)
                    </span>
                    <span className="text-[11px] font-normal text-slate-400 lowercase">ลากเพื่อย้ายเข้าโฟลเดอร์ข้างบนได้</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 max-h-[220px] overflow-auto p-1">
                    {unassignedRaws.map((raw, idx) => {
                      const isTarget = dragOverTarget === `raw:${raw}`;
                      return (
                        <div
                          key={idx}
                          draggable
                          onDragStart={e => handleDragStart(e, raw)}
                          onDragOver={e => handleDragOver(e, `raw:${raw}`)}
                          onDragLeave={handleDragLeave}
                          onDrop={e => handleDropToRawItem(e, raw)}
                          className={`flex items-center justify-between p-2 rounded-xl border text-xs cursor-grab active:cursor-grabbing transition group relative ${
                            isTarget
                              ? 'bg-blue-100 border-blue-500 ring-2 ring-blue-400 scale-[1.03] shadow-md z-10'
                              : 'bg-slate-50 hover:bg-blue-50 border-slate-200 hover:border-blue-300'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1 pr-1">
                            <GripVertical size={14} className="text-slate-400 shrink-0" />
                            <span className="font-medium text-slate-800 truncate">{raw}</span>
                          </div>
                          {isTarget && (
                            <span className="text-[10px] font-bold text-blue-700 bg-white px-1.5 py-0.5 rounded border border-blue-300 shrink-0 shadow-xs animate-pulse">
                              👉 รวมกลุ่ม
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Table / List Drag View */
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-100">
              {filteredRaw.length > 0 ? (
                filteredRaw.map((raw, idx) => {
                  const isTarget = dragOverTarget === `raw:${raw}`;
                  return (
                    <div
                      key={idx}
                      draggable
                      onDragStart={e => handleDragStart(e, raw)}
                      onDragOver={e => handleDragOver(e, `raw:${raw}`)}
                      onDragLeave={handleDragLeave}
                      onDrop={e => handleDropToRawItem(e, raw)}
                      className={`p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                        isTarget ? 'bg-blue-50 border-y-2 border-blue-400' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="sm:w-1/2 flex items-center gap-2 cursor-grab active:cursor-grabbing">
                        <GripVertical size={16} className="text-slate-400 shrink-0" />
                        <span className="text-xs font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded shrink-0">Raw</span>
                        <span className="text-sm font-medium text-slate-800 break-all">{raw}</span>
                      </div>
                      <div className="sm:w-1/2 flex items-center gap-2">
                        <span className="text-xs text-slate-400 font-semibold shrink-0">➔ โฟลเดอร์/กลุ่ม:</span>
                        <input 
                          type="text" 
                          placeholder="พิมพ์ชื่อกลุ่ม Ads..."
                          value={localMap[raw] || ''}
                          onChange={e => setLocalMap({ ...localMap, [raw]: e.target.value })}
                          className="flex-1 border border-slate-300 rounded-lg px-3 py-1 text-xs font-medium focus:ring-1 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs">ไม่พบรายการ Ads ในข้อมูล</div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center">
          <div className="text-xs text-slate-500 font-medium">
            💡 ลากเมาส์ปุ่มสัญลักษณ์ <GripVertical size={12} className="inline text-slate-400" /> เพื่อรวมกลุ่ม Ads
          </div>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition">
              ยกเลิก
            </button>
            <button onClick={handleSave} className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition flex items-center gap-1.5">
              <Check size={14} /> บันทึกการจัดกลุ่ม Ads
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Google Apps Script Web App Manager Modal ---
interface GasManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  scriptUrl: string;
  onSaveScriptUrl: (newUrl: string) => void;
  isScriptUrlHidden: boolean;
  onToggleHidden: (hidden: boolean) => void;
  onSyncNow: () => void;
  onOpenHelp: () => void;
}

const GasManagerModal: React.FC<GasManagerModalProps> = ({
  isOpen,
  onClose,
  scriptUrl,
  onSaveScriptUrl,
  isScriptUrlHidden,
  onToggleHidden,
  onSyncNow,
  onOpenHelp
}) => {
  const [localUrl, setLocalUrl] = useState<string>(scriptUrl);
  const [localHidden, setLocalHidden] = useState<boolean>(isScriptUrlHidden);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setLocalUrl(scriptUrl);
    setLocalHidden(isScriptUrlHidden);
  }, [scriptUrl, isScriptUrlHidden, isOpen]);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleResetDefault = () => {
    setLocalUrl(DEFAULT_SCRIPT_URL);
    showToast('รีเซ็ตเป็น URL ค่าเริ่มต้นเรียบร้อยแล้ว');
  };

  const handleCopyUrl = () => {
    if (localUrl) {
      navigator.clipboard.writeText(localUrl);
      showToast('คัดลอก Web App URL เรียบร้อยแล้ว!');
    }
  };

  const handleSave = () => {
    onSaveScriptUrl(localUrl);
    onToggleHidden(localHidden);
    showToast('บันทึกการตั้งค่า Apps Script เรียบร้อย!');
    setTimeout(() => onClose(), 400);
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200 relative">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[120] bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
            <Check size={14} /> {toastMessage}
          </div>
        )}

        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-900 text-white flex justify-between items-center">
          <div>
            <h3 className="text-base font-bold flex items-center gap-2 text-white">
              <Database size={20} className="text-emerald-400" />
              จัดการการเชื่อมต่อ Google Apps Script Web App
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              ดูข้อมูลการเชื่อมต่อ แก้ไข Web App URL และตั้งค่าการเชื่อมต่อ Real-Time Sync
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white rounded-full transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 bg-slate-50/50">
          {/* Status Badge */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <div>
                <span className="font-bold text-emerald-900">สถานะการเชื่อมต่อ: พร้อมซิงค์ข้อมูล Realtime</span>
                <p className="text-[11px] text-emerald-700">เชื่อมต่อ Google Apps Script Web App สำหรับดึงข้อมูลเข้าแดชบอร์ด</p>
              </div>
            </div>
            <button
              onClick={() => {
                onSyncNow();
                showToast('กำลังซิงค์ข้อมูลจาก Cloud...');
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm transition flex items-center gap-1 shrink-0"
            >
              <RefreshCw size={13} /> Sync เดี๋ยวนี้
            </button>
          </div>

          {/* Web App URL Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Wifi size={15} className="text-blue-600" /> Web App URL (Google Apps Script):
              </label>
              <button
                type="button"
                onClick={handleResetDefault}
                className="text-[11px] text-blue-600 hover:underline font-semibold flex items-center gap-1"
              >
                <RotateCcw size={12} /> รีเซ็ตเป็น URL ค่าเริ่มต้น
              </button>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="https://script.google.com/macros/s/.../exec"
                value={localUrl}
                onChange={e => setLocalUrl(e.target.value)}
                className="flex-1 bg-white border border-slate-300 text-slate-800 rounded-xl px-3.5 py-2 text-xs font-mono focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 font-semibold text-xs px-3 py-2 rounded-xl transition flex items-center gap-1 shrink-0"
              >
                คัดลอก URL
              </button>
            </div>
          </div>

          {/* Settings Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {/* Toggle Hidden Banner */}
            <div
              onClick={() => setLocalHidden(!localHidden)}
              className={`p-3.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                localHidden ? 'bg-slate-100 border-slate-300 text-slate-800' : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {localHidden ? <EyeOff size={18} className="text-slate-500" /> : <Eye size={18} className="text-emerald-600" />}
                <div>
                  <div className="text-xs font-bold">ซ่อนแถบ URL บนหน้าหลัก</div>
                  <div className="text-[11px] text-slate-500">{localHidden ? 'ปัจจุบัน: ซ่อนแถบ URL อยู่' : 'ปัจจุบัน: แสดงแถบ URL อยู่'}</div>
                </div>
              </div>
              <input
                type="checkbox"
                checked={localHidden}
                onChange={() => {}}
                className="rounded text-blue-600 cursor-pointer"
              />
            </div>

            {/* Help Guide Action */}
            <div
              onClick={() => {
                onClose();
                onOpenHelp();
              }}
              className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/60 hover:bg-blue-100/80 text-blue-900 cursor-pointer transition flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <HelpCircle size={18} className="text-blue-600" />
                <div>
                  <div className="text-xs font-bold">คู่มือการติดตั้ง Google Apps Script</div>
                  <div className="text-[11px] text-blue-700">ดูโค้ดและวิธีนำ Web App URL มาใส่</div>
                </div>
              </div>
              <span className="text-xs text-blue-600 font-bold">เปิดคู่มือ ➔</span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-300 hover:bg-slate-100 rounded-xl transition">
            ยกเลิก
          </button>
          <button onClick={handleSave} className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition flex items-center gap-1.5">
            <Check size={14} /> บันทึกการตั้งค่า Apps Script
          </button>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'table' | 'sheets'>('dashboard');
  
  // --- Script Web App URL ---
  const [scriptUrl, setScriptUrl] = useState<string>(() => {
    const saved = localStorage.getItem('gas_script_url');
    if (!saved || saved.includes('AKfycbz_pasaya') || saved.includes('default_google')) {
      return DEFAULT_SCRIPT_URL;
    }
    return saved;
  });
  const [isScriptUrlHidden, setIsScriptUrlHidden] = useState<boolean>(() => {
    return localStorage.getItem('gas_script_hidden') !== 'false';
  });
  const [showGasHelp, setShowGasHelp] = useState<boolean>(false);
  const [isGasModalOpen, setIsGasModalOpen] = useState<boolean>(false);

  // --- Realtime & Alias States ---
  const [isRealtimeSync, setIsRealtimeSync] = useState<boolean>(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>('');
  const [adsAliasMap, setAdsAliasMap] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('ads_alias_map');
      return saved ? JSON.parse(saved) : {};
    } catch (e) {
      return {};
    }
  });
  const [isAdsModalOpen, setIsAdsModalOpen] = useState<boolean>(false);
  const [chartType, setChartType] = useState<'horizontal-bar' | 'vertical-column' | 'donut' | 'line' | 'summary-table'>('horizontal-bar');

  // --- States สำหรับเก็บข้อมูล ---
  const [mainData, setMainData] = useState<LeadData[]>([]);
  const [statusData, setStatusData] = useState<LeadData[]>([]);
  const [salesData, setSalesData] = useState<LeadData[]>([]); 
  const [mergedData, setMergedData] = useState<LeadData[]>([]);
  
  // --- Cloud Sync States ---
  const [isCloudLoading, setIsCloudLoading] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<string>('');

  // Dashboard Filters & Settings
  const [dashSearchTerm, setDashSearchTerm] = useState<string>('');
  const [dashFilters, setDashFilters] = useState<FilterState>({});
  const [summaryBy, setSummaryBy] = useState<string>('stage_name');
  const [dashSortOrder, setDashSortOrder] = useState<string>('count-desc');
  
  // Data Table Filters & Settings
  const [tableSearchTerm, setTableSearchTerm] = useState<string>('');
  const [tableFilters, setTableFilters] = useState<FilterState>({});
  const [aggColumn, setAggColumn] = useState<string>(''); 
  const [showColumnSelector, setShowColumnSelector] = useState<boolean>(false); 
  
  const [encoding, setEncoding] = useState<string>('windows-874');
  const [drillDown, setDrillDown] = useState<DrillDownState>({ isOpen: false, title: '', data: [] });

  // Sheets Report States
  const [isFetchingSheet, setIsFetchingSheet] = useState<boolean>(false);
  const [sheetMatchedData, setSheetMatchedData] = useState<LeadData[]>([]);
  const [sheetError, setSheetError] = useState<string>('');
  
  const [sheetSearchTerm, setSheetSearchTerm] = useState<string>('');
  const [sheetFilters, setSheetFilters] = useState<FilterState>({});
  const [sheetSummaryBy, setSheetSummaryBy] = useState<string>('fb_ads_sheet');
  const [sheetSortOrder, setSheetSortOrder] = useState<string>('count-desc');

  const handleScriptUrlChange = (url: string) => {
    setScriptUrl(url);
    localStorage.setItem('gas_script_url', url);
  };

  const handleSaveAdsAliasMap = (newMap: Record<string, string>) => {
    setAdsAliasMap(newMap);
    localStorage.setItem('ads_alias_map', JSON.stringify(newMap));
  };

  const rawAdsList = useMemo(() => {
    const adsSet = new Set<string>();
    mergedData.forEach(row => {
      if (row.desc_ads && typeof row.desc_ads === 'string' && row.desc_ads.trim()) {
        adsSet.add(row.desc_ads.trim());
      }
    });
    sheetMatchedData.forEach(row => {
      if (row.fb_ads_sheet && typeof row.fb_ads_sheet === 'string' && row.fb_ads_sheet.trim()) {
        adsSet.add(row.fb_ads_sheet.trim());
      }
    });
    return Array.from(adsSet).sort();
  }, [mergedData, sheetMatchedData]);

  const getNormalizedAdsName = (raw: string, map: Record<string, string>): string => {
    if (!raw || typeof raw !== 'string') return '(ไม่มีข้อมูล)';
    const trimmed = raw.trim();
    if (trimmed === '' || trimmed === '(ไม่มีข้อมูล)') return '(ไม่มีข้อมูล)';
    if (map[trimmed] && map[trimmed].trim() !== '') {
      return map[trimmed].trim();
    }
    return smartNormalizeAdsName(trimmed);
  };

  const arrayToObjects = (arr2D: any[][]): LeadData[] => {
    if (!arr2D || arr2D.length < 2) return [];
    const headers = arr2D[0].map(h => String(h).trim().replace(/^["']|["']$/g, ''));
    return arr2D.slice(1).map(row => {
      let obj: LeadData = { Lead_no: '' };
      headers.forEach((h, i) => {
        let val = row[i] !== undefined && row[i] !== null ? String(row[i]) : '';
        obj[h === 'lead_no' ? 'Lead_no' : h] = val;
      });
      return obj;
    });
  };

  const fetchCloudData = async (silent = false) => {
    if (!isValidGasUrl(scriptUrl)) {
      if (!silent) {
        setSyncStatus('กรุณากรอก Google Apps Script Web App URL ที่ถูกต้องในช่องตั้งค่า');
      }
      return;
    }
    if (!silent) {
      setIsCloudLoading(true);
      setSyncStatus('กำลังดึงข้อมูลจาก Cloud...');
    }
    try {
      const res = await fetch(scriptUrl, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      if (!res.ok) {
        throw new Error(`HTTP Error ${res.status}`);
      }
      const data = await res.json();
      if (data && data.main && Array.isArray(data.main)) setMainData(arrayToObjects(data.main));
      if (data && data.status && Array.isArray(data.status)) setStatusData(arrayToObjects(data.status));
      if (data && data.sales && Array.isArray(data.sales)) setSalesData(arrayToObjects(data.sales));
      setLastSyncedAt(new Date().toLocaleTimeString('th-TH'));
      if (!silent) setSyncStatus('ดึงข้อมูลจาก Cloud เรียบร้อยแล้ว');
    } catch (err) {
      if (!silent) setSyncStatus('ไม่สามารถเชื่อมต่อ Cloud ได้ (โปรดตรวจสอบ URL หรือการสิทธิ์เข้าถึง)');
    } finally {
      if (!silent) setIsCloudLoading(false);
    }
  };

  // Realtime Auto-Sync Interval
  useEffect(() => {
    if (!isRealtimeSync || !isValidGasUrl(scriptUrl)) return;
    
    fetchCloudData(true);
    const interval = setInterval(() => {
      fetchCloudData(true);
    }, 15000);

    return () => clearInterval(interval);
  }, [scriptUrl, isRealtimeSync]);

  const uploadToCloud = async (type: 'main' | 'status' | 'sales', rawDataObjArray: LeadData[]) => {
    if (rawDataObjArray.length === 0) return;

    if (!isValidGasUrl(scriptUrl)) {
      // Local fallback
      if (type === 'main') setMainData(rawDataObjArray);
      if (type === 'status') setStatusData(rawDataObjArray);
      if (type === 'sales') setSalesData(rawDataObjArray);
      setSyncStatus('นำเข้าข้อมูลแบบ Local เรียบร้อยแล้ว');
      return;
    }
    
    setIsCloudLoading(true);
    setSyncStatus(`กำลังอัปโหลดไฟล์ลง ${type === 'main' ? 'Lead' : type === 'status' ? 'Status' : 'Sales'}...`);
    try {
      const headers = Object.keys(rawDataObjArray[0]);
      const arr2D = [headers, ...rawDataObjArray.map(row => headers.map(h => row[h]))];

      const res = await fetch(scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'upload',
          sheetName: type === 'main' ? 'Main' : type === 'status' ? 'Status' : 'Sales',
          data: arr2D
        })
      });
      if (res.ok) {
        await fetchCloudData(true);
      } else {
        throw new Error('Upload HTTP status failure');
      }
    } catch (err) {
      // Local fallback in case of connection error or CORS block
      if (type === 'main') setMainData(rawDataObjArray);
      if (type === 'status') setStatusData(rawDataObjArray);
      if (type === 'sales') setSalesData(rawDataObjArray);
      setSyncStatus('นำเข้าข้อมูลแบบ Local เรียบร้อยแล้ว (ไม่สามารถส่งไปยัง Cloud ได้)');
    } finally {
      setIsCloudLoading(false);
    }
  };

  // --- Handle Clear Data ---
  const handleClearData = async () => {
    if (!window.confirm('ยืนยันการล้างข้อมูลทั้งหมดหรือไม่?')) return;
    
    if (isValidGasUrl(scriptUrl)) {
      setIsCloudLoading(true);
      setSyncStatus('กำลังล้างข้อมูลบน Cloud...');
      try {
        await fetch(scriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ action: 'clear' })
        });
      } catch (err) {
        // silent fallback
      }
      setIsCloudLoading(false);
      setSyncStatus('');
    }

    setMainData([]);
    setStatusData([]);
    setSalesData([]);
    setSheetMatchedData([]);
    setActiveTab('dashboard');
  };

  const availableColumns: ColumnDef[] = [
    { id: 'Lead_no', label: 'Lead No.' },
    { id: 'stage_name', label: 'Stage Name' },
    { id: 'contact_name', label: 'Contact Name' },
    { id: 'cs_phone', label: 'CS Phone' },
    { id: 'total_amount', label: 'Total Amount' }, 
    { id: 'payment_duration_days', label: 'Payment Duration (Days)' }, 
    { id: 'source_name', label: 'Source Name' },
    { id: 'site_name', label: 'Site Name' },
    { id: 'owner_name', label: 'Owner Name' },
    { id: 'branch_no', label: 'Branch No' },
    { id: 'province', label: 'Province' },
    { id: 'no_of_installation', label: 'No of Installation' },
    { id: 'time_frame_month', label: 'Time Frame (Month)' },
    { id: 'create_date', label: 'Create Date' },
    { id: 'create_month', label: 'Create Month' },
    { id: 'create_year', label: 'Create Year' },
    { id: 'discriptions', label: 'discriptions (Raw)' },
    { id: 'desc_ads', label: '[แยก] 1. Ads' },
    { id: 'desc_opportunity', label: '[แยก] 2. Opportunity' },
    { id: 'desc_cause', label: '[แยก] 3. Cause' },
    { id: 'desc_quotation', label: '[แยก] 4. Quotation Amount' },
    { id: 'desc_remark', label: '[แยก] 5. Remark' },
  ];

  const sheetReportColumns: ColumnDef[] = [
    { id: 'Lead_no', label: '1. Lead No.' },
    { id: 'stage_name', label: '2. Stage Name' },
    { id: 'contact_name', label: '3. Contact Name' },
    { id: 'cs_phone', label: '4. CS Phone' },
    { id: 'total_amount', label: '5. Total Amount' },
    { id: 'payment_duration_days', label: '6. Payment Duration' },
    { id: 'source_name', label: '7. Source Name' },
    { id: 'fb_ads_sheet', label: '7.1 FB Ads (จาก Sheet)' },
    { id: 'site_name', label: '8. Site Name' },
    { id: 'owner_name', label: '9. Owner Name' },
    { id: 'branch_no', label: '10. Branch No.' },
    { id: 'province', label: '11. Province' },
    { id: 'no_of_installation', label: '12. No. of Installation' },
    { id: 'time_frame_month', label: '13. Time Frame' },
    { id: 'create_month', label: '14. Create Month' },
    { id: 'create_year', label: '15. Create Year' },
    { id: 'desc_ads', label: '16.1 [แยก] Ads' },
    { id: 'desc_opportunity', label: '16.2 [แยก] Opportunity' },
    { id: 'desc_cause', label: '16.3 [แยก] Cause' },
    { id: 'desc_quotation', label: '16.4 [แยก] Quotation Amount' },
    { id: 'desc_remark', label: '16.5 [แยก] Remark' },
  ];

  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    availableColumns.filter(c => !['discriptions', 'create_date'].includes(c.id)).map(c => c.id)
  );

  const findDescKey = (row: LeadData) => {
    if (!row) return null;
    const keys = Object.keys(row);
    const cleanKeys = keys.map(k => ({ original: k, clean: k.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() }));
    let match = cleanKeys.find(k => k.clean === 'discriptions' || k.clean === 'discription' || k.clean === 'descriptions' || k.clean === 'description');
    if (match) return match.original;
    match = cleanKeys.find(k => k.clean.includes('desc') || k.clean.includes('disc'));
    return match ? match.original : null;
  };

  const findTotalAmountKey = (row: LeadData) => {
    if (!row) return null;
    const keys = Object.keys(row);
    const cleanKeys = keys.map(k => ({ original: k, clean: k.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() }));
    let match = cleanKeys.find(k => k.clean === 'totalamount');
    return match ? match.original : null;
  };

  const findRStatusKey = (row: LeadData) => {
    if (!row) return null;
    const keys = Object.keys(row);
    const cleanKeys = keys.map(k => ({ original: k, clean: k.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() }));
    let match = cleanKeys.find(k => k.clean === 'rstatus');
    return match ? match.original : null;
  };

  const findReceiptDateKey = (row: LeadData) => {
    if (!row) return null;
    const keys = Object.keys(row);
    const cleanKeys = keys.map(k => ({ original: k, clean: k.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() }));
    let match = cleanKeys.find(k => k.clean === 'receiptdate');
    return match ? match.original : null;
  };

  const normalizeDate = (dateStr: string) => {
    if (!dateStr) return null;
    const dStr = String(dateStr).split(' ')[0]; 
    const parts = dStr.includes('/') ? dStr.split('/') : dStr.split('-');
    if (parts.length === 3) {
      let year: number, month: number, day: number;
      if (parts[0].length === 4) { 
        year = parseInt(parts[0]); month = parseInt(parts[1]); day = parseInt(parts[2]);
      } else if (parts[2].length === 4) { 
        year = parseInt(parts[2]); month = parseInt(parts[1]); day = parseInt(parts[0]);
      } else {
        return new Date(dateStr);
      }
      if (year > 2500) year -= 543;
      const dateObj = new Date(year, month - 1, day);
      return isNaN(dateObj.getTime()) ? null : dateObj;
    }
    const fallback = new Date(dateStr);
    return isNaN(fallback.getTime()) ? null : fallback;
  };

  const parseDescriptions = (desc: string) => {
    if (!desc || typeof desc !== 'string') return {
      desc_ads: '', desc_opportunity: '', desc_cause: '', desc_quotation: '', desc_remark: ''
    };
    const keywords = ["Ads", "Opportunity", "Cause", "Quotation Amount", "Remark"];
    const result: Record<string, string> = {};
    keywords.forEach((kw, i) => {
      const startRegex = new RegExp(kw + "\\s*[:\\-]?\\s*", 'i');
      const match = desc.match(startRegex);
      if (!match) {
        result[`desc_${kw.toLowerCase().split(' ')[0]}`] = '';
        return;
      }
      let content = desc.substring(match.index! + match[0].length);
      let minIndex = content.length;
      for (let j = 0; j < keywords.length; j++) {
         if (i === j) continue;
         const nextRegex = new RegExp(keywords[j] + "\\s*[:\\-]?\\s*", 'i');
         const nextMatch = content.match(nextRegex);
         if (nextMatch && nextMatch.index! < minIndex) {
             minIndex = nextMatch.index!;
         }
      }
      result[`desc_${kw.toLowerCase().split(' ')[0]}`] = content.substring(0, minIndex).trim();
    });
    return {
      desc_ads: result.desc_ads || '',
      desc_opportunity: result.desc_opportunity || '',
      desc_cause: result.desc_cause || '',
      desc_quotation: result.desc_quotation || '',
      desc_remark: result.desc_remark || ''
    };
  };

  const parseCSVString = (str: string): LeadData[] => {
    if (!str) return [];
    const firstLine = str.split('\n')[0].replace(/^\uFEFF/, '');
    const delimiter = firstLine.includes('\t') ? '\t' : ',';
    const result: string[][] = [];
    let row: string[] = []; let inQuotes = false; let val = '';
    for (let i = 0; i < str.length; i++) {
      let char = str[i]; let nextChar = str[i + 1];
      if (char === '"' && inQuotes && nextChar === '"') {
        val += '"'; i++;
      } else if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === delimiter && !inQuotes) {
        row.push(val); val = '';
      } else if (char === '\n' && !inQuotes) {
        row.push(val); result.push(row); row = []; val = '';
      } else if (char !== '\r') {
        val += char;
      }
    }
    if (val || row.length > 0) { row.push(val); result.push(row); }
    if (result.length < 2) return [];
    
    const headers = result[0].map(h => {
      let cleanH = h.trim().replace(/^["']|["']$/g, '');
      if (cleanH.toLowerCase() === 'lead_no') return 'Lead_no';
      return cleanH;
    });

    const data: LeadData[] = [];
    for (let i = 1; i < result.length; i++) {
      if (result[i].length === 1 && result[i][0] === "") continue;
      let obj: LeadData = { Lead_no: '' };
      headers.forEach((header, index) => {
        let cellVal = result[i][index] !== undefined ? result[i][index].trim() : '';
        obj[header] = cellVal.replace(/^["']|["']$/g, '');
      });
      data.push(obj);
    }
    return data;
  };

  const parseCSVToArray = (str: string): string[][] => {
    if (!str) return [];
    const result: string[][] = [];
    let row: string[] = []; let inQuotes = false; let val = '';
    for (let i = 0; i < str.length; i++) {
      let char = str[i]; let nextChar = str[i + 1];
      if (char === '"' && inQuotes && nextChar === '"') {
        val += '"'; i++;
      } else if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        row.push(val.trim().replace(/^["']|["']$/g, '')); val = '';
      } else if (char === '\n' && !inQuotes) {
        row.push(val.trim().replace(/^["']|["']$/g, '')); result.push(row); row = []; val = '';
      } else if (char !== '\r') {
        val += char;
      }
    }
    if (val || row.length > 0) { row.push(val.trim().replace(/^["']|["']$/g, '')); result.push(row); }
    return result;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'main' | 'status' | 'sales') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      const parsedData = parseCSVString(text);
      uploadToCloud(type, parsedData);
    };
    reader.readAsText(file, encoding);
    e.target.value = ''; 
  };

  const extractMonthYearFromStatus = (statusRow: LeadData) => {
    let cMonth = '';
    let cYear = '';

    if (!statusRow) return { create_month: '', create_year: '' };

    // 1. Primary rule: Extract Month and Year strictly from Status sheet's Lead_no or Column C (e.g., L260420091854771 -> YY: 26, MM: 04)
    const statusLeadNo = String(statusRow.Lead_no || statusRow.lead_no || '').trim();
    const matchLFormat = statusLeadNo.match(/^L(\d{2})(\d{2})/i);

    if (matchLFormat) {
      cYear = matchLFormat[1]; // e.g., "26"
      cMonth = matchLFormat[2]; // e.g., "04"
    } else {
      // 2. Secondary rule: check for YYMM or YYYYMM in statusRow Lead_no
      const matchYearMonth = statusLeadNo.match(/(?:20)?(\d{2})[-_/]?([01]\d)/);
      if (matchYearMonth) {
        cYear = matchYearMonth[1];
        cMonth = matchYearMonth[2];
      } else {
        // 3. Check create_month or create_year or create_date directly on statusRow
        if (statusRow.create_month) cMonth = String(statusRow.create_month).trim();
        if (statusRow.create_year) cYear = String(statusRow.create_year).trim();

        if (!cMonth || !cYear) {
          const cDate = statusRow.create_date || statusRow.create_time || statusRow.date || '';
          if (cDate) {
            const dStr = String(cDate).split(' ')[0];
            const parts = dStr.includes('/') ? dStr.split('/') : dStr.split('-');
            if (parts.length === 3) {
              if (parts[0].length === 4) { cYear = parts[0].slice(-2); cMonth = parts[1]; } 
              else if (parts[2].length === 4) { cYear = parts[2].slice(-2); cMonth = parts[1]; }
            }
          }
        }
      }
    }

    // Format month to 2 digits (e.g. "04")
    if (cMonth && cMonth.length === 1) cMonth = '0' + cMonth;

    return { create_month: cMonth, create_year: cYear };
  };

  // --- Merge Main + Status + Sales ---
  useEffect(() => {
    if (mainData.length > 0 && statusData.length > 0) {
      const merged: LeadData[] = [];
      mainData.forEach(mainRow => {
        const leadNo = (mainRow.Lead_no || '').toString().trim();
        const leadNoUpper = leadNo.toUpperCase();
        
        // Find matching status row in Status sheet
        const statusRow = statusData.find(s => (s.Lead_no || '').toString().trim().toUpperCase() === leadNoUpper);
        
        if (statusRow) {
          const combined = { ...mainRow, ...statusRow };
          
          // STRICT REQUIREMENT 1: owner_name MUST come from matching statusRow ONLY
          const statusOwnerKey = Object.keys(statusRow).find(k => {
            const cleanK = k.toLowerCase().replace(/[^a-z0-9]/g, '');
            return cleanK === 'ownername' || cleanK === 'owner';
          });
          const statusOwnerName = statusOwnerKey ? String(statusRow[statusOwnerKey] || '').trim() : '';
          combined.owner_name = statusOwnerName;
          
          // Extract Month and Year strictly from Status sheet
          const { create_month: statusMonth, create_year: statusYear } = extractMonthYearFromStatus(statusRow);
          combined.create_month = statusMonth;
          combined.create_year = statusYear;
          
          // Sum Sales ONLY when Lead_no matches both Status and Sales sheets
          if (salesData.length > 0) {
            const matchingSalesRows = salesData.filter(s => (s.Lead_no || '').toString().trim().toUpperCase() === leadNoUpper);
            
            if (matchingSalesRows.length > 0) {
              let totalAmountSum = 0;
              let hasValidSale = false;
              let firstValidReceiptDate: string | null = null;
              
              matchingSalesRows.forEach(salesRow => {
                const statusKey = findRStatusKey(salesRow);
                const rStatus = statusKey ? String(salesRow[statusKey] || '').trim().toUpperCase() : '';
                
                if (rStatus !== 'C') { // Non-cancelled sales
                  const amountKey = findTotalAmountKey(salesRow);
                  if (amountKey) {
                    const amountStr = String(salesRow[amountKey] || '0').replace(/[^0-9.-]+/g, "");
                    const amount = parseFloat(amountStr) || 0;
                    totalAmountSum += amount;
                    hasValidSale = true;
                  }
                  
                  if (!firstValidReceiptDate) {
                    const receiptDateKey = findReceiptDateKey(salesRow);
                    if (receiptDateKey) firstValidReceiptDate = salesRow[receiptDateKey];
                  }
                }
              });
              
              if (hasValidSale) {
                combined.total_amount = totalAmountSum;
                if (firstValidReceiptDate) combined.receipt_date = firstValidReceiptDate;
              }
            }
          }

          const mDescKey = findDescKey(mainRow);
          const sDescKey = findDescKey(statusRow);
          const mDesc = mDescKey ? String(mainRow[mDescKey] || '') : '';
          const sDesc = sDescKey ? String(statusRow[sDescKey] || '') : '';
          const finalDesc = mDesc.length > sDesc.length ? mDesc : sDesc;
          
          combined.discriptions = finalDesc;
          const parsedDesc = parseDescriptions(finalDesc);

          // Apply Ads normalization alias map
          if (parsedDesc.desc_ads) {
            parsedDesc.desc_ads = getNormalizedAdsName(parsedDesc.desc_ads, adsAliasMap);
          }

          if (combined.create_date && combined.receipt_date) {
            const createDateObj = normalizeDate(combined.create_date);
            const receiptDateObj = normalizeDate(combined.receipt_date);
            
            if (createDateObj && receiptDateObj) {
              const diffTime = receiptDateObj.getTime() - createDateObj.getTime();
              const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
              combined.payment_duration_days = diffDays;
            }
          }

          merged.push({ ...combined, ...parsedDesc });
        }
      });
      setMergedData(merged);
    } else {
      setMergedData([]);
    }
  }, [mainData, statusData, salesData, adsAliasMap]);

  // --- Fetch and Match Google Sheet Data ---
  const fetchAndMatchSheetData = async () => {
    setIsFetchingSheet(true);
    setSheetError('');
    
    try {
      const url = `https://docs.google.com/spreadsheets/d/1ylOdq95VrnxyFJ0r5n7uQIgyJ_KZRb1Mi8SC7xdC6ZM/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent('LEAD รายคน/week')}`;
      const response = await fetch(url);
      
      if (!response.ok) throw new Error('ไม่สามารถดึงข้อมูลจากลิงก์ Google Sheets ได้ โปรดตรวจสอบการตั้งค่าแชร์เป็นสาธารณะ');
      
      const csvText = await response.text();
      const sheetRows = parseCSVToArray(csvText);
      
      if (sheetRows.length < 2) throw new Error('ไม่พบข้อมูลใน Google Sheets หรือชีทว่างเปล่า');
      
      const validSheetRows = sheetRows.slice(1).filter(r => r.length > 5);
      const matchedData: LeadData[] = [];
      
      validSheetRows.forEach(sRow => {
        const sYear = String(sRow[1] || '').trim();
        const sMonth = String(sRow[2] || '').trim();
        const sCustName = String(sRow[4] || '').trim(); 
        const sCustNameClean = sCustName.replace(/\s+/g, '').toLowerCase(); 
        const sOwnerName = String(sRow[5] || '').trim().toLowerCase(); 
        const rawFbAds = String(sRow[9] || '').replace(/^["']|["']$/g, '').trim(); 
        const sFbAds = getNormalizedAdsName(rawFbAds, adsAliasMap);
        
        if (!sCustNameClean || sCustNameClean === '') return; 

        let match: LeadData | undefined = undefined;
        if (mergedData.length > 0) {
          match = mergedData.find(localRow => {
            const localContact = String(localRow.contact_name || '').replace(/\s+/g, '').toLowerCase();
            const localOwner = String(localRow.owner_name || '');
            
            const parenMatch = localOwner.match(/\(([^)]+)\)/);
            const localOwnerParen = parenMatch ? parenMatch[1].trim().toLowerCase() : localOwner.toLowerCase();

            const isCustMatch = (localContact !== '' && (localContact.includes(sCustNameClean) || sCustNameClean.includes(localContact)));
            const isOwnerMatch = (sOwnerName === localOwnerParen || localOwner.toLowerCase().includes(sOwnerName));
            
            return isCustMatch && isOwnerMatch;
          });
        }

        if (match) {
            matchedData.push({
                ...match,
                contact_name: sCustName, 
                create_year: sYear || match.create_year,
                create_month: sMonth || match.create_month,
                fb_ads_sheet: sFbAds
            });
        } else {
            matchedData.push({
                Lead_no: '',
                stage_name: 'ไม่พบในระบบอัปโหลด',
                contact_name: sCustName,
                cs_phone: '',
                total_amount: 0,
                payment_duration_days: '',
                source_name: '',
                fb_ads_sheet: sFbAds,
                site_name: '',
                owner_name: '', // Cut out branch/owner names for leads not present in Main sheet 
                branch_no: '',
                province: '',
                no_of_installation: '',
                time_frame_month: '',
                create_month: sMonth,
                create_year: sYear,
                desc_ads: '',
                desc_opportunity: '',
                desc_cause: '',
                desc_quotation: '',
                desc_remark: '',
                discriptions: ''
            });
        }
      });
      
      setSheetMatchedData(matchedData);
      
      if (matchedData.length === 0) {
          setSheetError('ดึงข้อมูลสำเร็จ แต่ไม่พบข้อมูลลูกค้าในชีทเลย');
      }
    } catch (err: any) {
      setSheetError(err.message || 'เกิดข้อผิดพลาดในการดึงข้อมูล');
    } finally {
      setIsFetchingSheet(false);
    }
  };

  const filterDropdownOptions = useMemo(() => {
    const options: Record<string, string[]> = {};
    availableColumns.forEach(col => {
      const uniqueVals = Array.from(new Set<string>(mergedData.map(row => String(row[col.id] || '').trim())));
      options[col.id] = uniqueVals.sort();
    });
    return options;
  }, [mergedData]);

  const sheetFilterDropdownOptions = useMemo(() => {
    const options: Record<string, string[]> = {};
    sheetReportColumns.forEach(col => {
      const uniqueVals = Array.from(new Set<string>(sheetMatchedData.map(row => String(row[col.id] || '').trim())));
      options[col.id] = uniqueVals.sort();
    });
    return options;
  }, [sheetMatchedData]);

  const applyFilters = (data: LeadData[], search: string, filters: FilterState) => {
    return data.filter(row => {
      if (search && !Object.values(row).some(val => String(val || '').toLowerCase().includes(search.toLowerCase()))) return false;
      for (const [colId, selectedValues] of Object.entries(filters)) {
        if (selectedValues && selectedValues.length > 0) {
          const val = String(row[colId] || '').trim();
          if (!selectedValues.includes(val)) return false;
        }
      }
      return true;
    });
  };

  const filteredDashboardData = useMemo(() => applyFilters(mergedData, dashSearchTerm, dashFilters), [mergedData, dashSearchTerm, dashFilters]);
  const filteredTableData = useMemo(() => applyFilters(mergedData, tableSearchTerm, tableFilters), [mergedData, tableSearchTerm, tableFilters]);
  const filteredSheetData = useMemo(() => applyFilters(sheetMatchedData, sheetSearchTerm, sheetFilters), [sheetMatchedData, sheetSearchTerm, sheetFilters]);

  // Dashboard Calculations
  const dashboardStats = useMemo(() => {
    const stats: {
      total: number;
      totalAmount: number;
      totalSalesCount: number;
      groups: Record<string, { count: number; amount: number; salesCount: number }>;
      maxCount: number;
      maxAmount: number;
      sortedGroups: [string, { count: number; amount: number; salesCount: number }][];
    } = { total: filteredDashboardData.length, totalAmount: 0, totalSalesCount: 0, groups: {}, maxCount: 0, maxAmount: 0, sortedGroups: [] };
    
    filteredDashboardData.forEach(row => {
      let key = String(row[summaryBy] || '(ไม่มีข้อมูล)').trim();
      if (key === '') key = '(ไม่มีข้อมูล)';
      
      const amountStr = String(row.total_amount || '0').replace(/[^0-9.-]+/g, "");
      const amount = parseFloat(amountStr) || 0;
      
      stats.totalAmount += amount;

      const hasSales = row.total_amount !== undefined && row.total_amount !== null && String(row.total_amount).trim() !== '' && amount > 0;
      if (hasSales) stats.totalSalesCount += 1;

      if (!stats.groups[key]) {
        stats.groups[key] = { count: 0, amount: 0, salesCount: 0 };
      }
      stats.groups[key].count += 1;
      stats.groups[key].amount += amount;
      if (hasSales) stats.groups[key].salesCount += 1;

      if (stats.groups[key].count > stats.maxCount) stats.maxCount = stats.groups[key].count;
      if (stats.groups[key].amount > stats.maxAmount) stats.maxAmount = stats.groups[key].amount;
    });

    let sorted = Object.entries(stats.groups);
    
    if (dashSortOrder === 'count-desc') {
      sorted.sort((a, b) => b[1].count - a[1].count);
    } else if (dashSortOrder === 'count-asc') {
      sorted.sort((a, b) => a[1].count - b[1].count);
    } else if (dashSortOrder === 'amount-desc') {
      sorted.sort((a, b) => b[1].amount - a[1].amount);
    } else if (dashSortOrder === 'amount-asc') {
      sorted.sort((a, b) => a[1].amount - b[1].amount);
    } else if (dashSortOrder === 'name-asc') {
      sorted.sort((a, b) => a[0].localeCompare(b[0], 'th'));
    } else if (dashSortOrder === 'name-desc') {
      sorted.sort((a, b) => b[0].localeCompare(a[0], 'th'));
    }

    stats.sortedGroups = sorted;
    return stats;
  }, [filteredDashboardData, summaryBy, dashSortOrder]);

  // Sheets Report Summary Calculations & Chart Data
  const sheetStats = useMemo(() => {
    let total = filteredSheetData.length;
    let salesCount = 0;
    let totalAmount = 0;
    
    const groups: Record<string, { count: number; amount: number; salesCount: number }> = {};
    let maxCount = 0;
    let maxAmount = 0;

    filteredSheetData.forEach(row => {
      const amountStr = String(row.total_amount || '0').replace(/[^0-9.-]+/g, "");
      const amount = parseFloat(amountStr) || 0;
      
      const hasSales = row.total_amount !== undefined && row.total_amount !== null && String(row.total_amount).trim() !== '' && amount > 0;
      if (hasSales) {
        salesCount += 1;
      }
      totalAmount += amount;
      
      let key = String(row[sheetSummaryBy] || '(ไม่มีข้อมูล)').trim();
      if (key === '') key = '(ไม่มีข้อมูล)';
      
      if (!groups[key]) groups[key] = { count: 0, amount: 0, salesCount: 0 };
      groups[key].count += 1;
      groups[key].amount += amount;
      if (hasSales) groups[key].salesCount += 1;

      if (groups[key].count > maxCount) maxCount = groups[key].count;
      if (groups[key].amount > maxAmount) maxAmount = groups[key].amount;
    });

    let sortedGroups = Object.entries(groups);
    
    if (sheetSortOrder === 'count-desc') {
      sortedGroups.sort((a, b) => b[1].count - a[1].count);
    } else if (sheetSortOrder === 'count-asc') {
      sortedGroups.sort((a, b) => a[1].count - b[1].count);
    } else if (sheetSortOrder === 'amount-desc') {
      sortedGroups.sort((a, b) => b[1].amount - a[1].amount);
    } else if (sheetSortOrder === 'amount-asc') {
      sortedGroups.sort((a, b) => a[1].amount - b[1].amount);
    } else if (sheetSortOrder === 'name-asc') {
      sortedGroups.sort((a, b) => a[0].localeCompare(b[0], 'th'));
    } else if (sheetSortOrder === 'name-desc') {
      sortedGroups.sort((a, b) => b[0].localeCompare(a[0], 'th'));
    }

    return { total, salesCount, totalAmount, sortedGroups, maxCount, maxAmount };
  }, [filteredSheetData, sheetSummaryBy, sheetSortOrder]);

  const calculateAggregations = () => {
    let count = filteredTableData.length;
    let sum = 0; let avg = 0; let validNumbers = 0;
    if (aggColumn) {
      filteredTableData.forEach(row => {
        const valStr = String(row[aggColumn] || '').replace(/,/g, '');
        const val = parseFloat(valStr);
        if (!isNaN(val)) { sum += val; validNumbers++; }
      });
      avg = validNumbers > 0 ? sum / validNumbers : 0;
    }
    return { count, sum, avg, validNumbers };
  };
  const aggResult = calculateAggregations();

  const handleExport = (format: 'csv' | 'txt', dataToExport = filteredTableData, useColumns = availableColumns.filter(c => selectedColumns.includes(c.id))) => {
    let content = '';
    if (format === 'csv') {
      content += useColumns.map(c => `"${c.label}"`).join(',') + '\n';
      dataToExport.forEach(row => {
        content += useColumns.map(c => `"${String(row[c.id] || '').replace(/"/g, '""')}"`).join(',') + '\n';
      });
    } else {
      content += useColumns.map(c => c.label).join('\t') + '\n';
      dataToExport.forEach(row => {
        content += useColumns.map(c => String(row[c.id] || '').replace(/\t/g, ' ')).join('\t') + '\n';
      });
    }
    const blob = new Blob(['\uFEFF' + content], { type: format === 'csv' ? 'text/csv;charset=utf-8;' : 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `lead_data_export_${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const FilterSection = ({ 
    searchTerm, setSearchTerm, filters, setFilters, dropdownOptions, isSheet = false 
  }: {
    searchTerm: string;
    setSearchTerm: (s: string) => void;
    filters: FilterState;
    setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
    dropdownOptions: Record<string, string[]>;
    isSheet?: boolean;
  }) => {
    const baseCols = ['stage_name', 'branch_no', 'province', 'create_month', 'create_year', 'owner_name', 'source_name', 'site_name', 'desc_ads', 'desc_opportunity', 'desc_cause', 'desc_quotation', 'desc_remark'];
    const filterableCols = isSheet ? [...baseCols, 'fb_ads_sheet'] : baseCols;
    
    return (
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 mb-6 relative z-10">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-4">
          <h3 className="text-md font-semibold text-slate-800 flex items-center gap-2">
            <Filter size={18} className="text-blue-600" /> ตัวกรองข้อมูลแบบละเอียด
          </h3>
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              type="text" placeholder="ค้นหาข้อความทั่วไป..." 
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 w-full text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filterableCols.map(colId => {
            const colDef = availableColumns.find(c => c.id === colId) || sheetReportColumns.find(c => c.id === colId);
            return (
              <MultiSelectDropdown 
                key={colId} label={colDef?.label || colId} 
                options={dropdownOptions[colId] || []}
                selected={filters[colId] || []}
                onChange={(newVals) => setFilters(prev => ({ ...prev, [colId]: newVals }))}
              />
            );
          })}
        </div>
      </div>
    );
  };

  const hasAnyData = mainData.length > 0 || statusData.length > 0 || salesData.length > 0 || sheetMatchedData.length > 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 font-sans">
      
      {/* Help Modal */}
      <GasHelpModal isOpen={showGasHelp} onClose={() => setShowGasHelp(false)} />

      {/* Loading Overlay */}
      {isCloudLoading && (
        <div className="fixed inset-0 z-[200] bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
          <Loader2 size={48} className="text-blue-600 animate-spin mb-4" />
          <p className="text-lg font-semibold text-slate-800">{syncStatus}</p>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Header Banner */}
        <header className="bg-white rounded-2xl shadow-sm p-6 border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="bg-blue-600 p-3 rounded-2xl text-white shadow-lg shadow-blue-500/20 relative">
              <BarChart3 size={28} />
              <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-white animate-pulse"></div>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Lead & Sales Analytics</h1>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5 shadow-sm">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Online Realtime {lastSyncedAt ? `(อัปเดต: ${lastSyncedAt})` : ''}
                </span>
              </div>
              <p className="text-slate-500 text-sm mt-0.5">ระบบวิเคราะห์ข้อมูล Lead สรุปยอดขาย และจัดกลุ่ม Ads อัตโนมัติ Realtime</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button 
              onClick={() => setIsAdsModalOpen(true)}
              className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3.5 py-2 rounded-xl text-xs font-semibold transition shadow-sm"
            >
              <Sliders size={14} />
              จัดการกลุ่ม Ads
            </button>

            <button 
              onClick={() => setIsGasModalOpen(true)}
              className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-3.5 py-2 rounded-xl text-xs font-semibold transition shadow-sm"
            >
              <Database size={14} className="text-emerald-600" />
              จัดการ Apps Script
            </button>

            <button 
              onClick={() => setShowGasHelp(true)}
              className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs font-medium transition"
            >
              <HelpCircle size={15} className="text-blue-600" />
              คู่มือ Sheets Web App
            </button>

            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs">
              <Settings size={14} className="text-slate-400" />
              <span className="font-medium text-slate-600">การเข้ารหัส CSV:</span>
              <select 
                value={encoding} onChange={(e) => setEncoding(e.target.value)}
                className="bg-white border border-slate-300 text-slate-700 rounded px-1.5 py-0.5 outline-none font-medium"
              >
                <option value="windows-874">Thai (Windows-874)</option>
                <option value="utf-8">UTF-8</option>
              </select>
            </div>

            {hasAnyData && (
              <button 
                onClick={handleClearData} 
                className="flex items-center gap-1.5 bg-red-50 text-red-600 border border-red-200 px-3 py-2 rounded-xl text-xs font-semibold hover:bg-red-100 transition-colors"
              >
                <Trash2 size={14} />
                ล้างข้อมูล
              </button>
            )}
          </div>
        </header>

        {/* Script URL & Realtime Indicator Box */}
        {!isScriptUrlHidden && (
          <div className="bg-slate-900 text-slate-100 p-4 rounded-2xl shadow-sm border border-slate-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 shrink-0">
              <Wifi className="text-emerald-400 shrink-0" size={18} />
              <span className="font-semibold text-slate-200">Google Apps Script Web App (Online Sync):</span>
            </div>
            <div className="flex-1 flex gap-2">
              <input 
                type="text" 
                placeholder="https://script.google.com/macros/s/.../exec"
                value={scriptUrl}
                onChange={(e) => handleScriptUrlChange(e.target.value)}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200 placeholder-slate-500 font-mono focus:outline-none focus:ring-1 focus:ring-emerald-400"
              />
              <button 
                onClick={() => fetchCloudData(false)}
                disabled={!scriptUrl}
                className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-700 text-white px-3.5 py-1.5 rounded-lg font-medium transition shrink-0 flex items-center gap-1"
              >
                <RefreshCw size={14} /> Sync เดี๋ยวนี้
              </button>
              <button 
                onClick={() => {
                  setIsScriptUrlHidden(true);
                  localStorage.setItem('gas_script_hidden', 'true');
                }}
                title="ซ่อนแถบ Google Apps Script URL"
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 px-3 py-1.5 rounded-lg font-medium transition shrink-0 flex items-center gap-1.5"
              >
                <EyeOff size={14} /> ซ่อน URL
              </button>
            </div>
          </div>
        )}

        {/* File Upload Section when no files loaded */}
        {!(mainData.length > 0 && statusData.length > 0) && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 text-blue-900 p-4 rounded-2xl flex items-center gap-3 text-sm">
              <Cloud className="text-blue-600 shrink-0" size={20} />
              <span>
                แอปพลิเคชันกำลังดึงข้อมูล Realtime จาก Google Apps Script URL อัตโนมัติ หากต้องการนำเข้าไฟล์ CSV เพิ่มเติม สามารถเลือกอัปโหลดไฟล์ด้านล่างได้
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-base font-bold mb-4 flex items-center gap-2 text-slate-800">
                  <UploadCloud className="text-blue-500" size={20} /> 1. ไฟล์หลัก (Main Lead) <span className="text-xs text-red-500 font-normal">*จำเป็น</span>
                </h2>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors relative cursor-pointer group flex flex-col items-center justify-center min-h-[140px]">
                  <input type="file" accept=".csv, .txt" onChange={(e) => handleFileUpload(e, 'main')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  {mainData.length > 0 ? (
                    <div className="text-emerald-600 flex flex-col items-center">
                      <CheckSquare className="h-10 w-10 mb-2" />
                      <span className="text-sm font-semibold">นำเข้าข้อมูลแล้ว {mainData.length.toLocaleString()} แถว</span>
                    </div>
                  ) : (
                    <>
                      <FileText className="mx-auto h-10 w-10 text-slate-400 mb-3 group-hover:text-blue-500 transition-colors" />
                      <p className="text-sm font-medium text-slate-700">คลิกเลือกไฟล์ Lead หลัก (.csv)</p>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                <h2 className="text-base font-bold mb-4 flex items-center gap-2 text-slate-800">
                  <UploadCloud className="text-indigo-500" size={20} /> 2. ไฟล์สถานะ (Status) <span className="text-xs text-red-500 font-normal">*จำเป็น</span>
                </h2>
                <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors relative cursor-pointer group flex flex-col items-center justify-center min-h-[140px]">
                  <input type="file" accept=".csv, .txt" onChange={(e) => handleFileUpload(e, 'status')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  {statusData.length > 0 ? (
                    <div className="text-emerald-600 flex flex-col items-center">
                      <CheckSquare className="h-10 w-10 mb-2" />
                      <span className="text-sm font-semibold">นำเข้าข้อมูลแล้ว {statusData.length.toLocaleString()} แถว</span>
                    </div>
                  ) : (
                    <>
                      <FileText className="mx-auto h-10 w-10 text-slate-400 mb-3 group-hover:text-indigo-500 transition-colors" />
                      <p className="text-sm font-medium text-slate-700">คลิกเลือกไฟล์ Status (.csv)</p>
                    </>
                  )}
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 bg-emerald-50/20">
                <h2 className="text-base font-bold mb-4 flex items-center gap-2 text-slate-800">
                  <UploadCloud className="text-emerald-500" size={20} /> 3. Daily Sales <span className="text-xs text-slate-500 font-normal">(ออปชัน)</span>
                </h2>
                <div className="border-2 border-dashed border-emerald-200 rounded-xl p-8 text-center hover:bg-emerald-50 transition-colors relative cursor-pointer group flex flex-col items-center justify-center min-h-[140px]">
                  <input type="file" accept=".csv, .txt" onChange={(e) => handleFileUpload(e, 'sales')} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  {salesData.length > 0 ? (
                    <div className="text-emerald-600 flex flex-col items-center">
                      <CheckSquare className="h-10 w-10 mb-2" />
                      <span className="text-sm font-semibold">นำเข้าข้อมูลแล้ว {salesData.length.toLocaleString()} แถว</span>
                    </div>
                  ) : (
                    <>
                      <DollarSign className="mx-auto h-10 w-10 text-emerald-400 mb-3 group-hover:text-emerald-600 transition-colors" />
                      <p className="text-sm font-medium text-slate-700">คลิกเลือกไฟล์ยอดเงิน (.csv)</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loaded Data Content */}
        {(mainData.length > 0 && statusData.length > 0) && (
          <>
            {/* Tabs Navigation */}
            <div className="flex space-x-2 border-b border-slate-200 mb-6 overflow-x-auto">
              <button 
                onClick={() => setActiveTab('dashboard')} 
                className={`flex items-center gap-2 px-6 py-3 font-bold text-sm rounded-t-xl transition-all whitespace-nowrap ${activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100 border border-b-0 border-slate-200'}`}
              >
                <LayoutDashboard size={18} /> สรุปผล Dashboard
              </button>
              <button 
                onClick={() => setActiveTab('table')} 
                className={`flex items-center gap-2 px-6 py-3 font-bold text-sm rounded-t-xl transition-all whitespace-nowrap ${activeTab === 'table' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100 border border-b-0 border-slate-200'}`}
              >
                <List size={18} /> ตารางข้อมูลรายละเอียด ({filteredTableData.length.toLocaleString()})
              </button>
              <button 
                onClick={() => setActiveTab('sheets')} 
                className={`flex items-center gap-2 px-6 py-3 font-bold text-sm rounded-t-xl transition-all whitespace-nowrap ${activeTab === 'sheets' ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100 border border-b-0 border-slate-200'}`}
              >
                <Database size={18} /> รายงานข้อมูลเทียบกับ Sheets
              </button>
            </div>

            {/* -------------------- TAB 1: DASHBOARD -------------------- */}
            {activeTab === 'dashboard' && (
              <div className="animate-in fade-in duration-300 space-y-6">
                <FilterSection 
                  searchTerm={dashSearchTerm} 
                  setSearchTerm={setDashSearchTerm} 
                  filters={dashFilters} 
                  setFilters={setDashFilters} 
                  dropdownOptions={filterDropdownOptions} 
                />
                
                {/* Metric Cards Row */}
                {(() => {
                  const conversionPct = dashboardStats.total > 0 
                    ? ((dashboardStats.totalSalesCount / dashboardStats.total) * 100).toFixed(1) 
                    : '0.0';
                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                      <div 
                        className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-2xl shadow-lg text-white flex flex-col justify-center relative overflow-hidden cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group"
                        onDoubleClick={() => setDrillDown({ isOpen: true, title: 'Total Leads (ทั้งหมด)', data: filteredDashboardData })}
                      >
                        <PieChart className="absolute right-[-20px] bottom-[-20px] opacity-20 w-32 h-32 group-hover:opacity-30 transition-opacity" />
                        <p className="text-blue-100 font-medium mb-1 flex items-center justify-between text-sm">
                          Total Leads (ทั้งหมด)
                          <span className="text-[10px] bg-blue-800/60 px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">Double-click เจาะลึก</span>
                        </p>
                        <h2 className="text-4xl lg:text-5xl font-black tracking-tight">{dashboardStats.total.toLocaleString()} <span className="text-base font-normal">รายการ</span></h2>
                      </div>

                      <div 
                        className="bg-gradient-to-br from-indigo-600 to-indigo-700 p-6 rounded-2xl shadow-lg text-white flex flex-col justify-center relative overflow-hidden cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group"
                        onDoubleClick={() => setDrillDown({ 
                          isOpen: true, 
                          title: 'รายการที่มียอด Sales', 
                          data: filteredDashboardData.filter(d => d.total_amount !== undefined && d.total_amount !== null && String(d.total_amount).trim() !== '' && parseFloat(String(d.total_amount).replace(/[^0-9.-]+/g, "")) > 0) 
                        })}
                      >
                        <CheckSquare className="absolute right-[-20px] bottom-[-20px] opacity-20 w-32 h-32 group-hover:opacity-30 transition-opacity" />
                        <p className="text-indigo-100 font-medium mb-1 flex items-center justify-between text-sm">
                          จำนวนที่มียอด Sales
                          <span className="text-[10px] bg-indigo-800/60 px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">Double-click เจาะลึก</span>
                        </p>
                        <div className="flex items-baseline justify-between gap-2">
                          <h2 className="text-4xl lg:text-5xl font-black tracking-tight">{dashboardStats.totalSalesCount.toLocaleString()} <span className="text-base font-normal">รายการ</span></h2>
                          <span className="bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold text-white border border-white/20">
                            {conversionPct}% ของทั้งหมด
                          </span>
                        </div>
                      </div>
                      
                      <div 
                        className="bg-gradient-to-br from-emerald-600 to-emerald-700 p-6 rounded-2xl shadow-lg text-white flex flex-col justify-center relative overflow-hidden cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 group"
                        onDoubleClick={() => setDrillDown({ 
                          isOpen: true, 
                          title: 'รายการทั้งหมดที่นำมาคำนวณยอด Amount', 
                          data: filteredDashboardData.filter(d => d.total_amount !== undefined && d.total_amount !== null && String(d.total_amount).trim() !== '' && parseFloat(String(d.total_amount).replace(/[^0-9.-]+/g, "")) > 0) 
                        })}
                      >
                        <DollarSign className="absolute right-[-20px] bottom-[-20px] opacity-20 w-32 h-32 group-hover:opacity-30 transition-opacity" />
                        <p className="text-emerald-100 font-medium mb-1 flex items-center justify-between text-sm">
                          ยอดรวม Total Amount
                          <span className="text-[10px] bg-emerald-800/60 px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">Double-click เจาะลึก</span>
                        </p>
                        <h2 className="text-3xl lg:text-4xl font-black tracking-tight truncate">
                          ฿ {dashboardStats.totalAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                        </h2>
                      </div>
                      
                      <div 
                        className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center cursor-pointer hover:shadow-md hover:border-indigo-300 transition-all duration-300 transform hover:-translate-y-1 group relative"
                        onDoubleClick={() => setDrillDown({ 
                          isOpen: true, 
                          title: 'รายการที่มียอดขายเทียบกับทั้งหมด', 
                          data: filteredDashboardData.filter(d => d.total_amount !== undefined && d.total_amount !== null && String(d.total_amount).trim() !== '' && parseFloat(String(d.total_amount).replace(/[^0-9.-]+/g, "")) > 0) 
                        })}
                      >
                        <p className="text-slate-500 font-medium mb-1 text-sm flex items-center justify-between">
                          % รายการที่มียอด (Conversion Rate)
                          <span className="text-[10px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity border border-indigo-100 font-semibold">Double-click เจาะลึก</span>
                        </p>
                        <div className="flex items-baseline gap-2">
                          <h3 className="text-3xl font-black text-indigo-600">
                            {conversionPct}%
                          </h3>
                          <span className="text-xs text-slate-500 font-medium">({dashboardStats.totalSalesCount} / {dashboardStats.total} รายการ)</span>
                        </div>
                        <p className="text-emerald-600 font-semibold text-xs mt-1 flex items-center gap-1">
                          <Sparkles size={12} /> สัดส่วน Leads ที่เปลี่ยนเป็นยอดขายได้
                        </p>
                      </div>
                    </div>
                  );
                })()}
                
                {/* Main Interactive Chart Area */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                  <div className="p-5 border-b border-slate-100 bg-slate-50 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                    <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                      <div className="bg-blue-100 p-2 rounded-lg hidden sm:block"><BarChart3 size={20} className="text-blue-600" /></div>
                      <span className="font-bold text-slate-800 text-sm sm:text-base">กลุ่มวิเคราะห์:</span>
                      <select 
                        value={summaryBy} onChange={(e) => setSummaryBy(e.target.value)} 
                        className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm outline-none bg-white"
                      >
                        {['stage_name', 'branch_no', 'owner_name', 'province', 'source_name', 'site_name', 'create_month', 'create_year', 'desc_ads', 'desc_opportunity', 'desc_cause', 'desc_quotation', 'desc_remark'].map(col => (
                          <option key={col} value={col}>{availableColumns.find(c => c.id === col)?.label || col}</option>
                        ))}
                      </select>
                      
                      <span className="font-bold text-slate-800 text-sm sm:text-base ml-0 sm:ml-2">เรียงตาม:</span>
                      <select 
                        value={dashSortOrder} onChange={(e) => setDashSortOrder(e.target.value)} 
                        className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm outline-none bg-white"
                      >
                        <option value="count-desc">จำนวน (มากไปน้อย)</option>
                        <option value="count-asc">จำนวน (น้อยไปมาก)</option>
                        <option value="amount-desc">ยอดรวม (มากไปน้อย)</option>
                        <option value="amount-asc">ยอดรวม (น้อยไปมาก)</option>
                        <option value="name-asc">ชื่อ (A-Z)</option>
                        <option value="name-desc">ชื่อ (Z-A)</option>
                      </select>

                      {summaryBy === 'desc_ads' && (
                        <button 
                          onClick={() => setIsAdsModalOpen(true)}
                          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition"
                        >
                          <Sliders size={13} /> จัดกลุ่ม Ads นี้
                        </button>
                      )}
                    </div>

                    {/* Chart View Selector Buttons */}
                    <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl shrink-0">
                      <button 
                        onClick={() => setChartType('horizontal-bar')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${chartType === 'horizontal-bar' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                        title="แนวนอน (Horizontal Bar)"
                      >
                        <BarChart3 size={15} /> แนวนอน
                      </button>
                      <button 
                        onClick={() => setChartType('vertical-column')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${chartType === 'vertical-column' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                        title="แนวตั้ง (Vertical Column)"
                      >
                        <BarChart2 size={15} /> แนวตั้ง
                      </button>
                      <button 
                        onClick={() => setChartType('donut')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${chartType === 'donut' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                        title="กราฟโดนัท (Donut Chart)"
                      >
                        <PieChart size={15} /> โดนัท
                      </button>
                      <button 
                        onClick={() => setChartType('line')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${chartType === 'line' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                        title="กราฟเส้น (Line Chart)"
                      >
                        <TrendingUp size={15} /> กราฟเส้น
                      </button>
                      <button 
                        onClick={() => setChartType('summary-table')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${chartType === 'summary-table' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                        title="ตารางสรุป (Table View)"
                      >
                        <TableIcon size={15} /> ตารางสรุป
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    {dashboardStats.sortedGroups.length > 0 ? (
                      <>
                        {/* 1. HORIZONTAL BAR CHART VIEW */}
                        {chartType === 'horizontal-bar' && (
                          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                            {dashboardStats.sortedGroups.map(([groupName, data]) => {
                              const isSortingByAmount = dashSortOrder.includes('amount');
                              const percentage = isSortingByAmount 
                                ? (dashboardStats.maxAmount > 0 ? (data.amount / dashboardStats.maxAmount) * 100 : 0)
                                : (dashboardStats.maxCount > 0 ? (data.count / dashboardStats.maxCount) * 100 : 0);
                                
                              return (
                                <div 
                                  key={groupName} 
                                  className="group relative cursor-pointer select-none"
                                  onDoubleClick={() => {
                                    const matchedData = filteredDashboardData.filter(r => {
                                      let val = String(r[summaryBy] || '').trim();
                                      if (val === '') val = '(ไม่มีข้อมูล)';
                                      return val === groupName;
                                    });
                                    setDrillDown({ isOpen: true, title: `${availableColumns.find(c => c.id === summaryBy)?.label || summaryBy}: ${groupName}`, data: matchedData });
                                  }}
                                >
                                  <div className="flex justify-between text-sm mb-1.5">
                                    <span className="font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">{groupName}</span>
                                    <span className="font-bold text-slate-600 flex flex-wrap justify-end items-center gap-2">
                                      <span className="text-slate-800">{data.count.toLocaleString()} รายการ</span>
                                      <span className={`px-2 py-0.5 rounded-md border text-xs font-semibold ${
                                        data.salesCount > 0 
                                          ? 'text-indigo-700 bg-indigo-50 border-indigo-100' 
                                          : 'text-slate-400 bg-slate-50 border-slate-200'
                                      }`}>
                                        มียอด {data.salesCount.toLocaleString()} รายการ ({data.count > 0 ? ((data.salesCount / data.count) * 100).toFixed(1) : '0.0'}%)
                                      </span>
                                      {data.amount > 0 && (
                                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 font-mono">
                                          ฿{data.amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                  <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden shadow-inner flex relative">
                                    <div 
                                      className={`h-full rounded-full transition-all duration-500 ${isSortingByAmount ? 'bg-emerald-500 group-hover:bg-emerald-600' : 'bg-blue-500 group-hover:bg-blue-600'}`}
                                      style={{ width: `${Math.max(percentage, 2)}%` }}
                                    ></div>
                                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* 2. VERTICAL COLUMN CHART VIEW */}
                        {chartType === 'vertical-column' && (
                          <div className="pt-6 pb-2">
                            <div className="flex items-end gap-3 overflow-x-auto min-h-[320px] pb-6 px-2">
                              {dashboardStats.sortedGroups.map(([groupName, data]) => {
                                const isSortingByAmount = dashSortOrder.includes('amount');
                                const percentage = isSortingByAmount 
                                  ? (dashboardStats.maxAmount > 0 ? (data.amount / dashboardStats.maxAmount) * 100 : 0)
                                  : (dashboardStats.maxCount > 0 ? (data.count / dashboardStats.maxCount) * 100 : 0);
                                const colHeight = Math.max(percentage, 6);

                                return (
                                  <div 
                                    key={groupName}
                                    className="flex flex-col items-center flex-1 min-w-[70px] max-w-[120px] group cursor-pointer"
                                    onDoubleClick={() => {
                                      const matchedData = filteredDashboardData.filter(r => {
                                        let val = String(r[summaryBy] || '').trim();
                                        if (val === '') val = '(ไม่มีข้อมูล)';
                                        return val === groupName;
                                      });
                                      setDrillDown({ isOpen: true, title: `${availableColumns.find(c => c.id === summaryBy)?.label || summaryBy}: ${groupName}`, data: matchedData });
                                    }}
                                  >
                                    <div className="text-[11px] font-bold text-slate-700 mb-1 opacity-90 group-hover:text-blue-600 text-center truncate w-full">
                                      {isSortingByAmount ? `฿${(data.amount / 1000).toFixed(0)}k` : `${data.count} รายการ`}
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-t-xl h-[240px] flex items-end p-1 shadow-inner relative group-hover:bg-slate-200/70 transition-colors">
                                      <div 
                                        className={`w-full rounded-t-lg transition-all duration-500 ${isSortingByAmount ? 'bg-emerald-500 group-hover:bg-emerald-600' : 'bg-blue-500 group-hover:bg-blue-600'}`}
                                        style={{ height: `${colHeight}%` }}
                                      ></div>
                                    </div>
                                    <div className="text-xs font-semibold text-slate-600 mt-2 truncate w-full text-center group-hover:text-blue-600 transition-colors" title={groupName}>
                                      {groupName}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* 3. DONUT / PIE CHART VIEW */}
                        {chartType === 'donut' && (() => {
                          const palette = ['#2563eb', '#10b981', '#6366f1', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6', '#64748b'];
                          let accumulatedDeg = 0;
                          const totalVal = dashSortOrder.includes('amount') ? dashboardStats.totalAmount : dashboardStats.total;
                          
                          return (
                            <div className="flex flex-col md:flex-row items-center justify-around gap-8 py-4">
                              <div className="relative w-64 h-64 shrink-0 flex items-center justify-center">
                                <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                                  {dashboardStats.sortedGroups.map(([groupName, data], idx) => {
                                    const val = dashSortOrder.includes('amount') ? data.amount : data.count;
                                    if (totalVal <= 0 || val <= 0) return null;
                                    const pct = val / totalVal;
                                    const strokeDasharray = `${pct * 282.7} 282.7`;
                                    const strokeDashoffset = -accumulatedDeg * 282.7;
                                    accumulatedDeg += pct;
                                    const color = palette[idx % palette.length];

                                    return (
                                      <circle
                                        key={groupName}
                                        cx="50" cy="50" r="45"
                                        fill="transparent"
                                        stroke={color}
                                        strokeWidth="12"
                                        strokeDasharray={strokeDasharray}
                                        strokeDashoffset={strokeDashoffset}
                                        className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                                      />
                                    );
                                  })}
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                                  <span className="text-xs font-medium text-slate-400">รวมทั้งหมด</span>
                                  <span className="text-xl font-black text-slate-800">
                                    {dashSortOrder.includes('amount') 
                                      ? `฿${dashboardStats.totalAmount.toLocaleString(undefined, {maximumFractionDigits: 0})}` 
                                      : `${dashboardStats.total.toLocaleString()} Leads`}
                                  </span>
                                </div>
                              </div>

                              {/* Donut Legend */}
                              <div className="flex-1 max-h-[300px] overflow-y-auto space-y-2.5 w-full pr-2">
                                {dashboardStats.sortedGroups.map(([groupName, data], idx) => {
                                  const color = palette[idx % palette.length];
                                  const val = dashSortOrder.includes('amount') ? data.amount : data.count;
                                  const pct = totalVal > 0 ? ((val / totalVal) * 100).toFixed(1) : '0.0';

                                  return (
                                    <div 
                                      key={groupName} 
                                      className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer text-xs"
                                      onDoubleClick={() => {
                                        const matchedData = filteredDashboardData.filter(r => {
                                          let v = String(r[summaryBy] || '').trim();
                                          if (v === '') v = '(ไม่มีข้อมูล)';
                                          return v === groupName;
                                        });
                                        setDrillDown({ isOpen: true, title: `${availableColumns.find(c => c.id === summaryBy)?.label || summaryBy}: ${groupName}`, data: matchedData });
                                      }}
                                    >
                                      <div className="flex items-center gap-2 truncate pr-2">
                                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }}></span>
                                        <span className="font-semibold text-slate-700 truncate">{groupName}</span>
                                      </div>
                                      <div className="font-bold text-slate-800 shrink-0 font-mono">
                                        {dashSortOrder.includes('amount') ? `฿${data.amount.toLocaleString()}` : `${data.count} Leads`}
                                        <span className="text-slate-400 font-normal ml-1.5">({pct}%)</span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })()}

                        {/* 4. LINE CHART VIEW */}
                        {chartType === 'line' && (() => {
                          const totalPoints = dashboardStats.sortedGroups.length;
                          const isSortingByAmount = dashSortOrder.includes('amount');
                          const maxVal = isSortingByAmount ? dashboardStats.maxAmount : dashboardStats.maxCount;

                          const points = dashboardStats.sortedGroups.map(([_g, data], idx) => {
                            const val = isSortingByAmount ? data.amount : data.count;
                            const x = totalPoints > 1 ? (idx / (totalPoints - 1)) * 100 : 50;
                            const y = maxVal > 0 ? 100 - (val / maxVal) * 80 : 90;
                            return { x, y, val };
                          });

                          const pathString = points.reduce((acc, pt, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`, '');

                          return (
                            <div className="py-4 space-y-4">
                              <div className="relative w-full h-64 bg-slate-50 rounded-2xl border border-slate-200 p-4">
                                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
                                  {/* Line Path */}
                                  <path d={pathString} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                  {/* Area fill under line */}
                                  <path d={`${pathString} L 100 100 L 0 100 Z`} fill="url(#gradientFill)" opacity="0.15" />
                                  <defs>
                                    <linearGradient id="gradientFill" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="0%" stopColor="#2563eb" />
                                      <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                                    </linearGradient>
                                  </defs>
                                  {/* Point Dots */}
                                  {points.map((pt, i) => (
                                    <circle key={i} cx={pt.x} cy={pt.y} r="2.5" className="fill-blue-600 stroke-white stroke-1 hover:r-4 transition-all cursor-pointer" />
                                  ))}
                                </svg>
                              </div>

                              <div className="flex justify-between items-center text-xs text-slate-500 overflow-x-auto gap-2 px-1">
                                {dashboardStats.sortedGroups.map(([groupName, data], i) => (
                                  <div key={i} className="text-center min-w-[60px] truncate" title={groupName}>
                                    <div className="font-bold text-slate-800">{isSortingByAmount ? `฿${(data.amount/1000).toFixed(0)}k` : data.count}</div>
                                    <div className="text-[11px] truncate text-slate-500">{groupName}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                        {/* 5. SUMMARY TABLE VIEW */}
                        {chartType === 'summary-table' && (
                          <div className="overflow-x-auto rounded-xl border border-slate-200">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                                <tr>
                                  <th className="p-3 w-10 text-center">#</th>
                                  <th className="p-3">กลุ่ม ({availableColumns.find(c => c.id === summaryBy)?.label || summaryBy})</th>
                                  <th className="p-3 text-right">จำนวน Lead</th>
                                  <th className="p-3 text-right">จำนวนที่มียอด Sales</th>
                                  <th className="p-3 text-right">% Conversion Rate</th>
                                  <th className="p-3 text-right">ยอดรวม Total Amount</th>
                                  <th className="p-3 text-right">เฉลี่ยต่อ Lead</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 bg-white">
                                {dashboardStats.sortedGroups.map(([groupName, data], idx) => {
                                  const convPct = data.count > 0 ? ((data.salesCount / data.count) * 100).toFixed(1) : '0.0';
                                  const avgAmount = data.count > 0 ? data.amount / data.count : 0;

                                  return (
                                    <tr 
                                      key={groupName} 
                                      className="hover:bg-blue-50/50 transition-colors cursor-pointer select-none"
                                      onDoubleClick={() => {
                                        const matchedData = filteredDashboardData.filter(r => {
                                          let val = String(r[summaryBy] || '').trim();
                                          if (val === '') val = '(ไม่มีข้อมูล)';
                                          return val === groupName;
                                        });
                                        setDrillDown({ isOpen: true, title: `${availableColumns.find(c => c.id === summaryBy)?.label || summaryBy}: ${groupName}`, data: matchedData });
                                      }}
                                    >
                                      <td className="p-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                                      <td className="p-3 font-semibold text-slate-800">{groupName}</td>
                                      <td className="p-3 text-right font-bold text-slate-700">{data.count.toLocaleString()}</td>
                                      <td className="p-3 text-right font-semibold text-indigo-700">{data.salesCount.toLocaleString()}</td>
                                      <td className="p-3 text-right font-bold text-blue-600">{convPct}%</td>
                                      <td className="p-3 text-right font-mono font-bold text-emerald-700">฿{data.amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                                      <td className="p-3 text-right font-mono text-slate-600">฿{avgAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center py-12 text-slate-400">
                        <AlertCircle size={48} className="mx-auto mb-3 opacity-20" />
                        <p>ไม่พบข้อมูลที่ตรงกับเงื่อนไขการค้นหา</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* -------------------- TAB 2: DATA TABLE -------------------- */}
            {activeTab === 'table' && (
              <div className="animate-in fade-in duration-300">
                <FilterSection 
                  searchTerm={tableSearchTerm} 
                  setSearchTerm={setTableSearchTerm} 
                  filters={tableFilters} 
                  setFilters={setTableFilters} 
                  dropdownOptions={filterDropdownOptions} 
                />

                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 mb-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 relative z-0">
                  <div className="flex items-center gap-4 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200 flex-wrap w-full lg:w-auto">
                    <div className="flex items-center gap-2">
                      <Calculator size={18} className="text-slate-500" />
                      <span className="text-sm font-semibold text-slate-700">วิเคราะห์ค่าตัวเลข:</span>
                      <select 
                        value={aggColumn} onChange={(e) => setAggColumn(e.target.value)}
                        className="text-sm border border-slate-300 rounded-md px-2 py-1 bg-white focus:ring-blue-500 outline-none font-medium"
                      >
                        <option value="">-- เลือกคอลัมน์ --</option>
                        {availableColumns.map(col => <option key={col.id} value={col.id}>{col.label}</option>)}
                      </select>
                    </div>
                    {aggColumn && (
                      <div className="flex gap-4 border-l border-slate-300 pl-4">
                        <div className="text-sm text-slate-600">Count: <span className="font-bold text-slate-800">{aggResult.count.toLocaleString()}</span></div>
                        <div className="text-sm text-slate-600">Sum: <span className="font-bold text-emerald-600">{aggResult.sum.toLocaleString(undefined, {maximumFractionDigits:2})}</span></div>
                        <div className="text-sm text-slate-600">Avg: <span className="font-bold text-blue-600">{aggResult.avg.toLocaleString(undefined, {maximumFractionDigits:2})}</span></div>
                      </div>
                    )}
                    {!aggColumn && (
                       <div className="text-sm text-slate-600 border-l border-slate-300 pl-4 font-medium">
                          รวมข้อมูลที่พบ: <span className="font-bold text-slate-800">{aggResult.count.toLocaleString()}</span> รายการ
                       </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button onClick={() => handleExport('csv')} className="flex items-center gap-2 bg-emerald-600 text-white px-3 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 shadow-sm transition">
                      <Download size={16} /> Export CSV (Excel)
                    </button>
                    <button onClick={() => handleExport('txt')} className="flex items-center gap-2 bg-slate-100 text-slate-700 border border-slate-300 px-3 py-2 rounded-xl text-sm font-semibold hover:bg-slate-200 transition">
                      <Download size={16} /> Export TXT
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 mb-4 overflow-hidden">
                  <button
                    onClick={() => setShowColumnSelector(!showColumnSelector)}
                    className="w-full px-5 py-3 flex justify-between items-center bg-slate-50 hover:bg-slate-100 transition-colors focus:outline-none"
                  >
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                      <TableIcon size={16} className="text-blue-600" /> ตั้งค่าการแสดงผลคอลัมน์ ({selectedColumns.length}/{availableColumns.length})
                    </h3>
                    <ChevronDown size={18} className={`text-slate-500 transition-transform duration-200 ${showColumnSelector ? 'rotate-180' : ''}`} />
                  </button>
                  
                  {showColumnSelector && (
                    <div className="p-5 border-t border-slate-200 bg-white">
                      <div className="flex flex-wrap gap-2">
                        {availableColumns.map(col => (
                          <button
                            key={col.id}
                            onClick={() => setSelectedColumns(prev => prev.includes(col.id) ? prev.filter(id => id !== col.id) : [...prev, col.id])}
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                              selectedColumns.includes(col.id) ? 'bg-slate-800 border-slate-800 text-white shadow-sm' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {selectedColumns.includes(col.id) ? <CheckSquare size={14} /> : <Square size={14} />}
                            {col.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col z-0 relative">
                  <div className="overflow-auto max-h-[600px] w-full rounded-2xl">
                    <table className="w-full text-sm text-left whitespace-nowrap">
                      <thead className="text-xs text-slate-600 bg-slate-100 sticky top-0 z-10 shadow-sm">
                        <tr>
                          <th className="px-4 py-3 font-bold w-12 text-center border-b border-slate-200">#</th>
                          {availableColumns.filter(col => selectedColumns.includes(col.id)).map(col => (
                            <th key={col.id} className="px-4 py-3 font-bold tracking-wider border-b border-slate-200">
                              {col.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredTableData.slice(0, 150).map((row, index) => (
                          <tr key={index} className="hover:bg-blue-50/50 transition-colors bg-white">
                            <td className="px-4 py-3 text-center text-slate-400 font-mono">{index + 1}</td>
                            {availableColumns.filter(col => selectedColumns.includes(col.id)).map(col => {
                              const isAmount = col.id === 'total_amount';
                              const val = row[col.id];
                              let displayVal = val;
                              if (isAmount && val !== undefined && val !== null && val !== '') {
                                const num = parseFloat(String(val).replace(/[^0-9.-]+/g, ""));
                                displayVal = !isNaN(num) ? `฿${num.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : val;
                              }
                              return (
                                <td key={col.id} className={`px-4 py-3 text-slate-700 max-w-[250px] truncate ${isAmount ? 'text-right font-semibold text-emerald-700' : ''}`} title={String(val || '-')}>
                                  {val ? displayVal : <span className="text-slate-300">-</span>}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {filteredTableData.length === 0 && (
                       <div className="text-center py-10 text-slate-500 bg-white">ไม่พบข้อมูลที่ตรงกับเงื่อนไข</div>
                    )}
                  </div>
                  {filteredTableData.length > 150 && (
                    <div className="p-3 text-center text-xs font-semibold text-slate-500 border-t border-slate-200 bg-slate-50">
                      กำลังแสดง 150 รายการแรกจาก {filteredTableData.length.toLocaleString()} รายการ (สามารถใช้ Export CSV เพื่อดาวน์โหลดทั้งหมด)
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* -------------------- TAB 3: SHEETS REPORT -------------------- */}
            {activeTab === 'sheets' && (
              <div className="animate-in fade-in duration-300 space-y-6">
                
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-6 rounded-2xl shadow-sm">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h2 className="text-lg font-bold text-blue-900 flex items-center gap-2">
                        <Database className="text-blue-600" size={20} />
                        ดึงข้อมูลรายงานเทียบกับ Google Sheets (LEAD รายคน/week)
                      </h2>
                      <p className="text-sm text-blue-700 mt-1">
                        ระบบจะดึงรายชื่อลูกค้าจาก Google Sheet มาเปรียบเทียบกับไฟล์หลักที่อัปโหลดเข้า เพื่อตรวจสอบความสมบูรณ์
                      </p>
                    </div>
                    <button 
                      onClick={fetchAndMatchSheetData}
                      disabled={isFetchingSheet}
                      className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-white shadow-md transition-all whitespace-nowrap ${isFetchingSheet ? 'bg-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5'}`}
                    >
                      <RefreshCw size={18} className={isFetchingSheet ? "animate-spin" : ""} />
                      {isFetchingSheet ? 'กำลังดึงข้อมูล...' : 'ดึงข้อมูล / รีเฟรชข้อมูล'}
                    </button>
                  </div>
                  
                  {sheetError && (
                    <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-start gap-3 text-sm">
                      <AlertCircle size={20} className="shrink-0 mt-0.5" />
                      <span>{sheetError}</span>
                    </div>
                  )}
                </div>

                {sheetMatchedData.length > 0 && (
                  <>
                    <FilterSection 
                      searchTerm={sheetSearchTerm} 
                      setSearchTerm={setSheetSearchTerm} 
                      filters={sheetFilters} 
                      setFilters={setSheetFilters} 
                      dropdownOptions={sheetFilterDropdownOptions}
                      isSheet={true}
                    />

                    {/* Summary Cards for Sheets Tab */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                      <div 
                        className="bg-gradient-to-br from-blue-600 to-blue-700 p-5 rounded-2xl shadow-md text-white flex flex-col justify-center relative overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group"
                        onDoubleClick={() => setDrillDown({ isOpen: true, title: 'จำนวน Lead ทั้งหมด (จาก Sheet)', data: filteredSheetData })}
                      >
                        <PieChart className="absolute right-[-10px] bottom-[-10px] opacity-20 w-24 h-24 group-hover:opacity-30 transition-opacity" />
                        <p className="text-blue-100 font-medium mb-1 text-sm flex justify-between items-center">
                          จำนวน Lead ทั้งหมด (ตามฟิลเตอร์)
                          <span className="text-[10px] bg-blue-800/60 px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">Double-click</span>
                        </p>
                        <h2 className="text-3xl font-black">{sheetStats.total.toLocaleString()} <span className="text-sm font-normal">รายการ</span></h2>
                      </div>

                      <div 
                        className="bg-gradient-to-br from-indigo-600 to-indigo-700 p-5 rounded-2xl shadow-md text-white flex flex-col justify-center relative overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group"
                        onDoubleClick={() => setDrillDown({ 
                          isOpen: true, 
                          title: 'จำนวน Lead ที่มียอด (จาก Sheet)', 
                          data: filteredSheetData.filter(d => d.total_amount !== undefined && d.total_amount !== null && String(d.total_amount).trim() !== '' && parseFloat(String(d.total_amount).replace(/[^0-9.-]+/g, "")) > 0) 
                        })}
                      >
                        <CheckSquare className="absolute right-[-10px] bottom-[-10px] opacity-20 w-24 h-24 group-hover:opacity-30 transition-opacity" />
                        <p className="text-indigo-100 font-medium mb-1 text-sm flex justify-between items-center">
                          จำนวน Lead ที่มียอด
                          <span className="text-[10px] bg-indigo-800/60 px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">Double-click</span>
                        </p>
                        <h2 className="text-3xl font-black">{sheetStats.salesCount.toLocaleString()} <span className="text-sm font-normal">รายการ</span></h2>
                      </div>

                      <div 
                        className="bg-gradient-to-br from-emerald-600 to-emerald-700 p-5 rounded-2xl shadow-md text-white flex flex-col justify-center relative overflow-hidden cursor-pointer hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group"
                        onDoubleClick={() => setDrillDown({ 
                          isOpen: true, 
                          title: 'ยอดรวม (จาก Sheet)', 
                          data: filteredSheetData.filter(d => d.total_amount !== undefined && d.total_amount !== null && String(d.total_amount).trim() !== '' && parseFloat(String(d.total_amount).replace(/[^0-9.-]+/g, "")) > 0) 
                        })}
                      >
                        <DollarSign className="absolute right-[-10px] bottom-[-10px] opacity-20 w-24 h-24 group-hover:opacity-30 transition-opacity" />
                        <p className="text-emerald-100 font-medium mb-1 text-sm flex justify-between items-center">
                          ยอดรวม (Total Amount)
                          <span className="text-[10px] bg-emerald-800/60 px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">Double-click</span>
                        </p>
                        <h2 className="text-3xl font-black truncate">
                          ฿ {sheetStats.totalAmount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                        </h2>
                      </div>
                    </div>

                    {/* Analysis Chart for Sheets Tab */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col mb-6">
                      <div className="p-5 border-b border-slate-100 bg-slate-50 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                          <div className="bg-blue-100 p-2 rounded-lg hidden sm:block"><BarChart3 size={20} className="text-blue-600" /></div>
                          <span className="font-bold text-slate-800 text-sm sm:text-base">วิเคราะห์ตาม:</span>
                          <select 
                            value={sheetSummaryBy} onChange={(e) => setSheetSummaryBy(e.target.value)} 
                            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm outline-none bg-white"
                          >
                            <option value="fb_ads_sheet">FB Ads (จาก Sheet)</option>
                            <option value="stage_name">Stage Name</option>
                            <option value="branch_no">Branch No.</option>
                            <option value="owner_name">Owner Name</option>
                            <option value="create_month">Create Month</option>
                            <option value="create_year">Create Year</option>
                          </select>
                          
                          <span className="font-bold text-slate-800 text-sm sm:text-base ml-0 sm:ml-2">เรียงตาม:</span>
                          <select 
                            value={sheetSortOrder} onChange={(e) => setSheetSortOrder(e.target.value)} 
                            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm outline-none bg-white"
                          >
                            <option value="count-desc">จำนวน (มากไปน้อย)</option>
                            <option value="count-asc">จำนวน (น้อยไปมาก)</option>
                            <option value="amount-desc">ยอดรวม (มากไปน้อย)</option>
                            <option value="amount-asc">ยอดรวม (น้อยไปมาก)</option>
                            <option value="name-asc">ชื่อ (A-Z)</option>
                            <option value="name-desc">ชื่อ (Z-A)</option>
                          </select>
                        </div>
                      </div>
                      
                      <div className="p-6 max-h-[500px] overflow-y-auto">
                        {sheetStats.sortedGroups.length > 0 ? (
                          <div className="space-y-4">
                            {sheetStats.sortedGroups.map(([groupName, data]) => {
                              const isSortingByAmount = sheetSortOrder.includes('amount');
                              const percentage = isSortingByAmount 
                                ? (sheetStats.maxAmount > 0 ? (data.amount / sheetStats.maxAmount) * 100 : 0)
                                : (sheetStats.maxCount > 0 ? (data.count / sheetStats.maxCount) * 100 : 0);
                                
                              return (
                                <div 
                                  key={groupName} 
                                  className="group relative cursor-pointer select-none"
                                  onDoubleClick={() => {
                                    const matchedData = filteredSheetData.filter(r => {
                                      let val = String(r[sheetSummaryBy] || '').trim();
                                      if (val === '') val = '(ไม่มีข้อมูล)';
                                      return val === groupName;
                                    });
                                    const titleLabel = sheetSummaryBy === 'fb_ads_sheet' ? 'FB Ads (จาก Sheet)' : (availableColumns.find(c => c.id === sheetSummaryBy)?.label || sheetSummaryBy);
                                    setDrillDown({ isOpen: true, title: `${titleLabel}: ${groupName}`, data: matchedData });
                                  }}
                                >
                                  <div className="flex justify-between text-sm mb-1">
                                    <span className="font-semibold text-slate-700 group-hover:text-blue-600 transition-colors">{groupName}</span>
                                    <span className="font-bold text-slate-600 flex flex-wrap justify-end items-center gap-2">
                                      <span>{data.count.toLocaleString()} รายการ</span>
                                      {data.salesCount > 0 && (
                                        <span className="text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100 text-xs font-semibold">
                                          มียอด Sales {data.salesCount.toLocaleString()} รายการ
                                        </span>
                                      )}
                                      {data.amount > 0 && (
                                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 font-mono">
                                          ฿{data.amount.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                  <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden shadow-inner flex relative">
                                    <div 
                                      className={`h-full rounded-full transition-all duration-500 ${isSortingByAmount ? 'bg-emerald-500 group-hover:bg-emerald-600' : 'bg-blue-500 group-hover:bg-blue-600'}`}
                                      style={{ width: `${Math.max(percentage, 2)}%` }}
                                    ></div>
                                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-slate-400">
                            <AlertCircle size={32} className="mx-auto mb-2 opacity-20" />
                            <p className="text-sm">ไม่พบข้อมูลที่ตรงกับเงื่อนไข</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col z-0 relative">
                      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                        <h3 className="font-bold text-slate-800">
                          ตารางข้อมูล {filteredSheetData.length.toLocaleString()} รายการ 
                          <span className="text-slate-500 font-normal text-sm ml-2">(ดึงจาก Sheet สำเร็จทั้งหมด {sheetMatchedData.length.toLocaleString()} รายการ)</span>
                        </h3>
                        <button 
                          onClick={() => handleExport('csv', filteredSheetData, sheetReportColumns)}
                          className="flex items-center gap-2 bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 shadow-sm transition"
                        >
                          <Download size={16} /> Export เป็น CSV
                        </button>
                      </div>
                      
                      <div className="overflow-auto max-h-[600px] w-full rounded-b-2xl">
                        <table className="w-full text-sm text-left whitespace-nowrap">
                          <thead className="text-xs text-slate-600 bg-slate-100 sticky top-0 z-10 shadow-sm">
                            <tr>
                              <th className="px-4 py-3 font-bold w-12 text-center border-b border-slate-200">#</th>
                              {sheetReportColumns.map(col => (
                                <th key={col.id} className="px-4 py-3 font-bold tracking-wider border-b border-slate-200">
                                  {col.label}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {filteredSheetData.map((row, index) => (
                              <tr key={index} className="hover:bg-blue-50/50 transition-colors bg-white">
                                <td className="px-4 py-3 text-center text-slate-400 font-mono">{index + 1}</td>
                                {sheetReportColumns.map(col => {
                                  const isAmount = col.id === 'total_amount';
                                  const val = row[col.id];
                                  let displayVal = val;
                                  if (isAmount && val !== undefined && val !== null && val !== '') {
                                    const num = parseFloat(String(val).replace(/[^0-9.-]+/g, ""));
                                    displayVal = !isNaN(num) ? `฿${num.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : val;
                                  }
                                  return (
                                    <td key={col.id} className={`px-4 py-3 text-slate-700 max-w-[250px] truncate ${isAmount ? 'text-right font-semibold text-emerald-700' : ''} ${col.id === 'fb_ads_sheet' ? 'bg-amber-50 font-semibold' : ''}`} title={String(val || '-')}>
                                      {val ? displayVal : <span className="text-slate-300">-</span>}
                                    </td>
                                  )
                                })}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        {filteredSheetData.length === 0 && (
                          <div className="text-center py-10 text-slate-500 bg-white">ไม่พบข้อมูลที่ตรงกับเงื่อนไขการกรอง</div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
            
            {/* -------------------- DRILL-DOWN MODAL -------------------- */}
            {drillDown.isOpen && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-100">
                  
                  {/* Modal Header */}
                  <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                        <List size={20} className="text-blue-600" />
                        รายละเอียด: <span className="text-blue-700">{drillDown.title}</span>
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">พบข้อมูลทั้งหมด {drillDown.data.length.toLocaleString()} รายการ</p>
                    </div>
                    <div className="flex gap-3 items-center">
                      <button 
                        onClick={() => handleExport('csv', drillDown.data, activeTab === 'sheets' ? sheetReportColumns : availableColumns.filter(c => selectedColumns.includes(c.id)))}
                        className="text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-xl transition flex items-center gap-1.5 border border-blue-200"
                      >
                        <Download size={14} /> Export ชุดนี้
                      </button>
                      <button 
                        onClick={() => setDrillDown({ isOpen: false, title: '', data: [] })}
                        className="p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 rounded-full transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                  
                  {/* Modal Body (Table) */}
                  <div className="flex-1 overflow-auto bg-white p-0">
                    <table className="w-full text-sm text-left whitespace-nowrap">
                      <thead className="text-xs text-slate-600 bg-slate-100 sticky top-0 z-10 shadow-sm">
                        <tr>
                          <th className="px-4 py-3 font-bold w-12 text-center border-b border-slate-200">#</th>
                          {(activeTab === 'sheets' ? sheetReportColumns : availableColumns.filter(col => selectedColumns.includes(col.id))).map(col => (
                            <th key={col.id} className="px-4 py-3 font-bold tracking-wider border-b border-slate-200">
                              {col.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {drillDown.data.map((row, index) => (
                          <tr key={index} className="hover:bg-blue-50/50 transition-colors">
                            <td className="px-4 py-3 text-center text-slate-400 font-mono">{index + 1}</td>
                            {(activeTab === 'sheets' ? sheetReportColumns : availableColumns.filter(col => selectedColumns.includes(col.id))).map(col => {
                              const isAmount = col.id === 'total_amount';
                              const val = row[col.id];
                              let displayVal = val;
                              if (isAmount && val !== undefined && val !== null && val !== '') {
                                const num = parseFloat(String(val).replace(/[^0-9.-]+/g, ""));
                                displayVal = !isNaN(num) ? `฿${num.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}` : val;
                              }
                              return (
                                <td key={col.id} className={`px-4 py-3 text-slate-700 max-w-[250px] truncate ${isAmount ? 'text-right font-semibold text-emerald-700' : ''}`} title={String(val || '-')}>
                                  {val ? displayVal : <span className="text-slate-300">-</span>}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* Ads Alias Manager Modal */}
            <AdsAliasManagerModal 
              isOpen={isAdsModalOpen} 
              onClose={() => setIsAdsModalOpen(false)} 
              rawAdsList={rawAdsList}
              aliasMap={adsAliasMap} 
              onSaveAliasMap={handleSaveAdsAliasMap} 
            />

            {/* Google Apps Script Manager Modal */}
            <GasManagerModal
              isOpen={isGasModalOpen}
              onClose={() => setIsGasModalOpen(false)}
              scriptUrl={scriptUrl}
              onSaveScriptUrl={(newUrl) => handleScriptUrlChange(newUrl)}
              isScriptUrlHidden={isScriptUrlHidden}
              onToggleHidden={(hidden) => {
                setIsScriptUrlHidden(hidden);
                localStorage.setItem('gas_script_hidden', hidden ? 'true' : 'false');
              }}
              onSyncNow={() => fetchCloudData(false)}
              onOpenHelp={() => setShowGasHelp(true)}
            />
          </>
        )}
      </div>
    </div>
  );
}
