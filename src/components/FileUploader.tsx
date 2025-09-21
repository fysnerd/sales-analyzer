import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileSpreadsheet } from 'lucide-react';
import { processExcelFile } from '../utils/dataProcessing';
import { FileUpload } from '../types';

interface FileUploaderProps {
  onFilesLoaded: (files: FileUpload[]) => void;
  uploadedFiles: FileUpload[];
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFilesLoaded, uploadedFiles }) => {
  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    const processedFiles: FileUpload[] = [];

    for (const file of acceptedFiles) {
      try {
        const processed = await processExcelFile(file);
        processedFiles.push(processed);
      } catch (error) {
        console.error(`Erreur lors du traitement de ${file.name}:`, error);
      }
    }

    onFilesLoaded([...uploadedFiles, ...processedFiles]);
  }, [onFilesLoaded, uploadedFiles]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls']
    },
    multiple: true
  });

  return (
    <div className="file-uploader">
      <div
        {...getRootProps()}
        className={`dropzone ${isDragActive ? 'active' : ''}`}
      >
        <input {...getInputProps()} />
        <Upload size={48} className="upload-icon" />
        <h3>Glissez-déposez vos fichiers Excel ici</h3>
        <p>ou cliquez pour sélectionner des fichiers</p>
        <p className="file-types">Formats acceptés: .xlsx, .xls</p>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="uploaded-files">
          <h4>Fichiers chargés:</h4>
          <ul>
            {uploadedFiles.map((file, index) => (
              <li key={index}>
                <FileSpreadsheet size={16} />
                <span>{file.name}</span>
                <span className="file-info">
                  {file.month}/{file.year} - {file.data.length} lignes
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};