import React, { useState } from 'react';
import { X, Copy, Check, Code, ExternalLink, ShieldCheck } from 'lucide-react';

interface GasHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GasHelpModal: React.FC<GasHelpModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const gasScriptCode = `function doGet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var mainSheet = ss.getSheetByName("Main");
  var statusSheet = ss.getSheetByName("Status");
  var salesSheet = ss.getSheetByName("Sales");

  var mainData = mainSheet ? mainSheet.getDataRange().getValues() : [];
  var statusData = statusSheet ? statusSheet.getDataRange().getValues() : [];
  var salesData = salesSheet ? salesSheet.getDataRange().getValues() : [];

  var output = JSON.stringify({
    main: mainData,
    status: statusData,
    sales: salesData
  });

  return ContentService.createTextOutput(output)
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    var contents = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (contents.action === 'upload') {
      var sheetName = contents.sheetName;
      var data = contents.data;
      var sheet = ss.getSheetByName(sheetName);
      if (!sheet) {
        sheet = ss.insertSheet(sheetName);
      }
      sheet.clearContents();
      if (data && data.length > 0) {
        sheet.getRange(1, 1, data.length, data[0].length).setValues(data);
      }
      return ContentService.createTextOutput(JSON.stringify({ status: "success" })).setMimeType(ContentService.MimeType.JSON);
    } 
    else if (contents.action === 'clear') {
      ['Main', 'Status', 'Sales'].forEach(function(sName) {
        var sheet = ss.getSheetByName(sName);
        if (sheet) sheet.clearContents();
      });
      return ContentService.createTextOutput(JSON.stringify({ status: "cleared" })).setMimeType(ContentService.MimeType.JSON);
    }
  } catch(err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() })).setMimeType(ContentService.MimeType.JSON);
  }
}`;

  const copyCode = () => {
    navigator.clipboard.writeText(gasScriptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-100">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-2 text-slate-800 font-bold text-lg">
            <Code className="text-blue-600" size={22} />
            คู่มือตั้งค่า Google Apps Script (Web App)
          </div>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 text-sm text-slate-700">
          <ol className="list-decimal list-inside space-y-2 font-medium bg-blue-50/50 p-4 rounded-xl border border-blue-100 text-blue-900">
            <li>เปิด Google Sheet ของคุณ แล้วไปที่เมนู <strong>ส่วนขยาย (Extensions) &gt; Apps Script</strong></li>
            <li>ลบโค้ดเดิมออกทั้งหมด แล้ววางโค้ดด้านล่างนี้แทนที่</li>
            <li>กดปุ่ม <strong>ทำให้ใช้งานได้ (Deploy) &gt; การทอดลูกใหม่ (New deployment)</strong></li>
            <li>เลือกประเภทเป็น <strong>เว็บแอป (Web app)</strong></li>
            <li>ตั้งค่า "ผู้ที่มีสิทธิ์เข้าถึง (Who has access)" เป็น <strong>ทุกคน (Anyone)</strong></li>
            <li>กด "ทำให้ใช้งานได้" และคัดลอก Web App URL นำมาใส่ในตัวแปร <code className="bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-mono text-xs">SCRIPT_URL</code></li>
          </ol>

          <div className="relative">
            <div className="flex justify-between items-center bg-slate-800 text-slate-200 px-4 py-2 rounded-t-xl text-xs font-mono">
              <span>Google Apps Script Code</span>
              <button 
                onClick={copyCode}
                className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-2.5 py-1 rounded transition-colors text-xs font-sans"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'คัดลอกแล้ว!' : 'คัดลอกโค้ด'}
              </button>
            </div>
            <pre className="bg-slate-900 text-slate-100 p-4 rounded-b-xl font-mono text-xs overflow-x-auto max-h-60 leading-relaxed">
              {gasScriptCode}
            </pre>
          </div>

          <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl text-amber-800 text-xs flex items-start gap-2">
            <ShieldCheck size={18} className="shrink-0 text-amber-600 mt-0.5" />
            <span>
              <strong>หมายเหตุ:</strong> ระบบใช้ Google Apps Script ในการส่งและรับข้อมูลด้วย JSON รูปแบบเปิด หากไม่ได้ระบุ Web App URL ท่านก็ยังสามารถใช้งานด้วยการอัปโหลดไฟล์ CSV/TXT หรือใช้ "โหลดข้อมูลตัวอย่าง" ได้ตามปกติ
            </span>
          </div>
        </div>

        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow transition"
          >
            เข้าใจแล้ว Close
          </button>
        </div>
      </div>
    </div>
  );
};
