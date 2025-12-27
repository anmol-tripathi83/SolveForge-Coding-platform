import { useParams } from 'react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import axiosClient from '../utils/axiosClient'
import {
  Upload, FileVideo, AlertCircle, CheckCircle, 
  Clock, FileUp, Loader2, Cloud, AlertTriangle,
  Info, FileText
} from 'lucide-react';
import Navbar from "./Navbar";

function AdminUpload(){
    const {problemId}  = useParams();
    
    const [uploading, setUploading] = useState(false);   // to track video is curretly being uploading or not? 
    const [uploadProgress, setUploadProgress] = useState(0);   // to show how much video is being uploaded
    const [uploadedVideo, setUploadedVideo] = useState(null);   // state to carry uploaded vedio's meta data
    
    const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
        reset,
        setError,
        clearErrors
    } = useForm();
    
    const selectedFile = watch('videoFile')?.[0];
    
    // Upload video to Cloudinary
    const onSubmit = async (data) => {
        const file = data.videoFile[0];
        
        setUploading(true);
        setUploadProgress(0);
        clearErrors();

        try {
            // Step 1: Get upload signature from backend
            const signatureResponse = await axiosClient.get(`/video/create/${problemId}`);
            const { signature, timestamp, public_id, api_key, cloud_name, upload_url } = signatureResponse.data;

            // Step 2: Create FormData for Cloudinary upload
            const formData = new FormData();    // Note: It handles multiform data(stream use karta h send karne k liye)
            formData.append('file', file);
            formData.append('signature', signature);
            formData.append('timestamp', timestamp);
            formData.append('public_id', public_id);
            formData.append('api_key', api_key);

            // Step 3: Upload directly to Cloudinary
            const uploadResponse = await axios.post(upload_url, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
                onUploadProgress: (progressEvent) => {
                    const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(progress);
                },
            });

            const cloudinaryResult = uploadResponse.data;

            // Step 4: Save video metadata to backend
            const metadataResponse = await axiosClient.post('/video/save', {
                problemId:problemId,
                cloudinaryPublicId: cloudinaryResult.public_id,
                secureUrl: cloudinaryResult.secure_url,
                duration: cloudinaryResult.duration,
            });

            console.log("metaData is: ", metadataResponse);

            setUploadedVideo(metadataResponse.data.videoSolution);
            reset(); // Reset form after successful upload
            
        } catch (err) {
            console.error('Upload error:', err);
            setError('root', {
            type: 'manual',
            message: err.response?.data?.message || 'Upload failed. Please try again.'
            });
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
        };

        // Format file size
        const formatFileSize = (bytes) => {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
        };

        // Format duration
        const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };
    
    return (
    <div>
      <Navbar />
      
      <div className="space-y-6 m-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Upload className="w-8 h-8 text-primary" />
              Upload Video Solution
            </h1>
            <p className="text-base-content/70 mt-2">
              Upload a video solution for Problem ID: <span className="font-mono font-semibold">{problemId}</span>
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="badge badge-lg badge-outline">
              <Cloud className="w-4 h-4 mr-1" />
              Cloudinary
            </div>
          </div>
        </div>

        {/* Info Card */}
        <div className="card bg-info/10 border border-info/20">
          <div className="card-body py-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-info mt-0.5" />
              <div className="space-y-1">
                <div className="font-semibold">Upload Guidelines</div>
                <ul className="text-sm space-y-1">
                  <li>• Maximum file size: 100MB</li>
                  <li>• Supported formats: MP4, MOV, AVI, WMV</li>
                  <li>• Videos are processed and stored in Cloudinary</li>
                  <li>• Upload progress is shown in real-time</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Main Upload Card */}
        <div className="card bg-base-100 shadow-lg border border-base-300 max-w-2xl mx-auto">
          <div className="card-body">
            <div className="flex items-center justify-between mb-2">
              <h2 className="card-title text-lg">
                <FileVideo className="w-5 h-5" />
                Video Upload Form
              </h2>
              <div className="text-sm text-base-content/70">
                {selectedFile ? 'File Selected' : 'No File Selected'}
              </div>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* File Input Section */}
              <div className="form-control">
                <label className="label">
                  <span className="label-text font-medium">Select Video File</span>
                </label>
                <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-300 ${
                  errors.videoFile 
                    ? 'border-error/30 bg-error/5' 
                    : selectedFile 
                    ? 'border-primary/30 bg-primary/5' 
                    : 'border-base-300 hover:border-primary/50 hover:bg-base-200/50'
                }`}>
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <div className="w-12 h-12 rounded-full bg-base-200 flex items-center justify-center">
                      <FileUp className="w-6 h-6 text-base-content/70" />
                    </div>
                    
                    <div className="space-y-1">
                      <div className="font-medium">Drag & drop or click to browse</div>
                      <p className="text-sm text-base-content/70">
                        Max file size: 100MB
                      </p>
                    </div>
                    
                    <input
                      type="file"
                      accept="video/*"
                      {...register('videoFile', {
                        required: 'Please select a video file',
                        validate: {
                          isVideo: (files) => {
                            if (!files || !files[0]) return 'Please select a video file';
                            const file = files[0];
                            return file.type.startsWith('video/') || 'Please select a valid video file';
                          },
                          fileSize: (files) => {
                            if (!files || !files[0]) return true;
                            const file = files[0];
                            const maxSize = 100 * 1024 * 1024;
                            return file.size <= maxSize || 'File size must be less than 100MB';
                          }
                        }
                      })}
                      className="file-input file-input-bordered file-input-primary w-full max-w-xs"
                      disabled={uploading}
                    />
                  </div>
                </div>
                
                {errors.videoFile && (
                  <div className="flex items-center gap-2 mt-3 text-error">
                    <AlertCircle className="w-4 h-4" />
                    <span className="label-text-alt">{errors.videoFile.message}</span>
                  </div>
                )}
              </div>

              {/* Selected File Preview */}
              {selectedFile && (
                <div className="card bg-base-200 border border-base-300">
                  <div className="card-body p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <FileVideo className="w-5 h-5 text-primary" />
                        </div>
                        <div className="space-y-1">
                          <div className="font-medium truncate max-w-xs">{selectedFile.name}</div>
                          <div className="flex items-center gap-4 text-sm text-base-content/70">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {formatFileSize(selectedFile.size)}
                            </span>
                            <span>Type: {selectedFile.type.split('/')[1]?.toUpperCase()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Upload Progress */}
              {uploading && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      <span className="font-medium">Uploading to Cloudinary</span>
                    </div>
                    <span className="font-bold">{uploadProgress}%</span>
                  </div>
                  
                  <progress 
                    className="progress progress-primary w-full h-3" 
                    value={uploadProgress} 
                    max="100"
                  ></progress>
                  
                  <div className="grid grid-cols-3 gap-4 text-center text-sm">
                    <div className="space-y-1">
                      <div className="font-medium">Initiated</div>
                      <div className={`badge ${uploadProgress > 0 ? 'badge-primary' : 'badge-outline'}`}>
                        {uploadProgress > 0 ? '✓' : '...'}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-medium">Uploading</div>
                      <div className={`badge ${uploadProgress >= 50 ? 'badge-primary' : uploadProgress > 0 ? 'badge-warning' : 'badge-outline'}`}>
                        {uploadProgress >= 50 ? '✓' : uploadProgress > 0 ? '⟳' : '...'}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-medium">Processing</div>
                      <div className={`badge ${uploadProgress >= 100 ? 'badge-primary' : 'badge-outline'}`}>
                        {uploadProgress >= 100 ? '✓' : '...'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {errors.root && (
                <div className="alert alert-error shadow-lg">
                  <AlertTriangle className="w-6 h-6" />
                  <div>
                    <h3 className="font-bold">Upload Failed</h3>
                    <div className="text-sm">{errors.root.message}</div>
                  </div>
                </div>
              )}

              {/* Success Message */}
              {uploadedVideo && (
                <div className="alert alert-success shadow-lg">
                  <CheckCircle className="w-6 h-6" />
                  <div className="space-y-1">
                    <h3 className="font-bold">Upload Successful!</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        Duration: {formatDuration(uploadedVideo.duration)}
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Uploaded: {new Date(uploadedVideo.uploadedAt).toLocaleString()}
                      </div>
                      <div className="mt-2">
                        <a 
                          href={uploadedVideo.secureUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="link link-primary text-sm"
                        >
                          View Uploaded Video →
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-base-300">
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    clearErrors();
                    setUploadedVideo(null);
                  }}
                  className="btn btn-ghost"
                  disabled={uploading}
                >
                  Clear
                </button>
                <button
                  type="submit"
                  disabled={uploading || !selectedFile}
                  className="btn btn-primary gap-2"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Upload Video
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Stats Footer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-figure text-primary">
              <FileVideo className="w-6 h-6" />
            </div>
            <div className="stat-title">Current Upload</div>
            <div className="stat-value text-xl">
              {selectedFile ? formatFileSize(selectedFile.size) : 'No File'}
            </div>
            <div className="stat-desc">{selectedFile ? 'Ready to upload' : 'Select a file'}</div>
          </div>
          
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-figure text-secondary">
              <Cloud className="w-6 h-6" />
            </div>
            <div className="stat-title">Storage</div>
            <div className="stat-value text-xl">Cloudinary</div>
            <div className="stat-desc">Secure cloud storage</div>
          </div>
          
          <div className="stat bg-base-200 rounded-lg">
            <div className="stat-figure text-accent">
              <Clock className="w-6 h-6" />
            </div>
            <div className="stat-title">Max Duration</div>
            <div className="stat-value text-xl">∞</div>
            <div className="stat-desc">No time limit</div>
          </div>
        </div>
      </div>
    </div>
  );
}


export default AdminUpload;