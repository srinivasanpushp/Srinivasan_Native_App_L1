import React, { useState } from 'react';
import { SalesRecord, StoreMaster } from '../types';
import { parseExcelOrCsvFile, downloadSampleTemplate } from '../utils/excelUtils';
import {
  Upload,
  FileSpreadsheet,
  Download,
  X,
  CheckCircle2,
  AlertCircle,
  FileCheck,
  RefreshCw
} from 'lucide-react';

interface DataUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataUploaded: (salesData?: SalesRecord[], storeMasterData?: StoreMaster[]) => void;
}

export const DataUploadModal: React.FC<DataUploadModalProps> = ({
  isOpen,
  onClose,
  onDataUploaded
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleFileProcess = async (file: File) => {
    setIsUploading(true);
    setUploadStatus({ type: 'info', message: `Parsing "${file.name}"...` });

    try {
      const result = await parseExcelOrCsvFile(file);
      const salesCount = result.salesRecords?.length || 0;
      const storeCount = result.storeMasters?.length || 0;

      if (salesCount === 0 && storeCount === 0) {
        setUploadStatus({
          type: 'error',
          message: 'No valid weekly sales or store master records found. Please check column headers or download our sample Excel template.'
        });
      } else {
        setUploadStatus({
          type: 'success',
          message: `Successfully loaded ${salesCount.toLocaleString()} sales records ${
            storeCount > 0 ? `and ${storeCount} store master entries` : ''
          }!`
        });

        setTimeout(() => {
          onDataUploaded(result.salesRecords, result.storeMasters);
          onClose();
        }, 1200);
      }
    } catch (err: any) {
      console.error(err);
      setUploadStatus({
        type: 'error',
        message: err.message || 'Failed to parse file. Please ensure it is a valid .xlsx, .xls, or .csv file.'
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileProcess(e.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full p-6 relative animate-in fade-in zoom-in-95 duration-150">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <FileSpreadsheet className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Upload Sales & Store Data</h2>
            <p className="text-xs text-slate-500">
              Upload retail_weekly_sales (.xlsx, .csv) or store_master files
            </p>
          </div>
        </div>

        {/* File Dropzone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/50'
              : 'border-slate-300 hover:border-slate-400 bg-slate-50/50'
          }`}
        >
          {isUploading ? (
            <div className="py-4 flex flex-col items-center justify-center space-y-2 text-indigo-600">
              <RefreshCw className="w-8 h-8 animate-spin" />
              <p className="text-xs font-semibold text-slate-700">Parsing spreadsheet records...</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-12 h-12 bg-white rounded-full border border-slate-200 flex items-center justify-center mx-auto text-indigo-600 shadow-xs">
                <Upload className="w-6 h-6" />
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-800">
                  Drag and drop your Excel (.xlsx, .csv) file here
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">Supports single or multi-sheet workbooks</p>
              </div>

              <label className="inline-flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs transition">
                <span>Browse Files</span>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileInput}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {/* Upload Status Notification */}
        {uploadStatus && (
          <div
            className={`mt-4 p-3 rounded-xl border text-xs flex items-center space-x-2 ${
              uploadStatus.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : uploadStatus.type === 'error'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}
          >
            {uploadStatus.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : uploadStatus.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            ) : (
              <FileCheck className="w-4 h-4 text-blue-600 shrink-0" />
            )}
            <span className="font-medium">{uploadStatus.message}</span>
          </div>
        )}

        {/* Column Mapping Help & Sample Template Download */}
        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
          <div className="text-slate-500 text-[11px]">
            Flexible header matching (Net Sales, Target, Store ID, Region, Category)
          </div>

          <button
            onClick={downloadSampleTemplate}
            className="flex items-center space-x-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Sample Template</span>
          </button>
        </div>
      </div>
    </div>
  );
};
