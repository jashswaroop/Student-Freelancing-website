import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import Layout from '../../components/layout/Layout';
import axios from 'axios';

const NewProject = () => {
  const router = useRouter();
  const { data: session, status } = useSession();
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: [],
    projectType: 'personal',
    collaborators: [],
    repositoryLink: '',
    demoLink: '',
    isPublic: true
  });
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [collaboratorEmail, setCollaboratorEmail] = useState('');
  const [mediaFiles, setMediaFiles] = useState([]);
  const [mediaPreviews, setMediaPreviews] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/auth/login');
    }
  }, [status, router]);
  
  // Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  // Handle tags
  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };
  
  const removeTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };
  
  // Handle collaborators
  const addCollaborator = () => {
    if (collaboratorEmail.trim() && !formData.collaborators.includes(collaboratorEmail.trim())) {
      setFormData(prev => ({
        ...prev,
        collaborators: [...prev.collaborators, collaboratorEmail.trim()]
      }));
      setCollaboratorEmail('');
    }
  };
  
  const removeCollaborator = (collaboratorToRemove) => {
    setFormData(prev => ({
      ...prev,
      collaborators: prev.collaborators.filter(collaborator => collaborator !== collaboratorToRemove)
    }));
  };
  
  // Handle media files
  const handleMediaChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Limit to 5 files
    if (mediaFiles.length + files.length > 5) {
      setError('You can upload a maximum of 5 files');
      return;
    }
    
    // Check file size (max 5MB each)
    const oversizedFiles = files.filter(file => file.size > 5 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      setError('Some files exceed the 5MB size limit');
      return;
    }
    
    setMediaFiles(prev => [...prev, ...files]);
    
    // Generate previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreviews(prev => [...prev, {
          file: file.name,
          preview: reader.result,
          type: file.type
        }]);
      };
      reader.readAsDataURL(file);
    });
    
    setError('');
  };
  
  const removeMedia = (index) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
    setMediaPreviews(prev => prev.filter((_, i) => i !== index));
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      // First create the project
      const projectResponse = await axios.post('/api/projects', formData, {
        headers: {
          Authorization: `Bearer ${session?.user?.accessToken}`
        }
      });
      
      const projectId = projectResponse.data._id;
      
      // If there are media files, upload them
      if (mediaFiles.length > 0) {
        const mediaFormData = new FormData();
        mediaFiles.forEach(file => {
          mediaFormData.append('media', file);
        });
        
        await axios.post(`/api/projects/${projectId}/media`, mediaFormData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${session?.user?.accessToken}`
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        });
      }
      
      // Redirect to the new project page
      router.push(`/projects/${projectId}`);
      
    } catch (err) {
      console.error('Error creating project:', err);
      setError(err.response?.data?.message || 'Failed to create project. Please try again.');
      setLoading(false);
    }
  };
  
  // Loading state
  if (status === 'loading') {
    return (
      <Layout title="Create New Project - StudentNet">
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout 
      title="Create New Project - StudentNet"
      description="Share your project with the StudentNet community"
    >
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-6">Create New Project</h1>
          
          {error && (
            <div className="bg-red-500/20 border border-red-500 text-red-200 px-6 py-4 rounded-lg mb-6">
              <p>{error}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Project Information */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-semibold text-white mb-4">Project Information</h2>
              
              <div className="space-y-6">
                <div>
                  <label htmlFor="title" className="block mb-2 text-sm font-medium text-slate-300">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    placeholder="Give your project a descriptive title"
                    required
                  />
                </div>
                
                <div>
                  <label htmlFor="description" className="block mb-2 text-sm font-medium text-slate-300">
                    Project Description *
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="6"
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    placeholder="Describe your project in detail. What problem does it solve? What technologies did you use? What challenges did you face?"
                    required
                  ></textarea>
                </div>
                
                <div>
                  <label className="block mb-2 text-sm font-medium text-slate-300">
                    Project Tags
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                      className="bg-slate-700 border border-slate-600 text-white text-sm rounded-l-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                      placeholder="Add tags (e.g., React, Machine Learning, UI/UX)"
                    />
                    <button
                      type="button"
                      onClick={addTag}
                      className="bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-r-lg text-sm px-4 py-2.5"
                    >
                      Add
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">Add tags to help others discover your project</p>
                  
                  <div className="mt-3 flex flex-wrap gap-2">
                    {formData.tags.map((tag, index) => (
                      <div 
                        key={index} 
                        className="bg-slate-700 text-slate-200 px-3 py-1 rounded-full text-sm flex items-center"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="ml-2 text-slate-400 hover:text-white"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label htmlFor="projectType" className="block mb-2 text-sm font-medium text-slate-300">
                    Project Type
                  </label>
                  <select
                    id="projectType"
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                  >
                    <option value="personal">Personal Project</option>
                    <option value="academic">Academic Project</option>
                    <option value="collaborative">Collaborative Project</option>
                    <option value="hackathon">Hackathon Project</option>
                    <option value="research">Research Project</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
            </div>
            
            {/* Project Media */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-semibold text-white mb-4">Project Media</h2>
              
              <div>
                <label className="block mb-2 text-sm font-medium text-slate-300">
                  Upload Images or Videos
                </label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleMediaChange}
                  multiple
                  className="block w-full text-sm text-slate-400
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-lg file:border-0
                    file:text-sm file:font-medium
                    file:bg-slate-700 file:text-slate-300
                    hover:file:bg-slate-600
                    cursor-pointer"
                />
                <p className="mt-1 text-xs text-slate-400">Upload up to 5 files (max 5MB each). Supported formats: PNG, JPG, GIF, MP4</p>
                
                {uploadProgress > 0 && (
                  <div className="mt-2">
                    <div className="w-full bg-slate-700 rounded-full h-2.5">
                      <div 
                        className="bg-primary-500 h-2.5 rounded-full" 
                        style={{ width: `${uploadProgress}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{uploadProgress}% uploaded</p>
                  </div>
                )}
                
                {mediaPreviews.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                    {mediaPreviews.map((media, index) => (
                      <div key={index} className="relative group">
                        {media.type.startsWith('image/') ? (
                          <img 
                            src={media.preview} 
                            alt={`Preview ${index + 1}`} 
                            className="h-24 w-full object-cover rounded-lg border border-slate-600"
                          />
                        ) : (
                          <div className="h-24 w-full flex items-center justify-center bg-slate-700 rounded-lg border border-slate-600">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => removeMedia(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            {/* Project Links & Collaborators */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-semibold text-white mb-4">Links & Collaborators</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="repositoryLink" className="block mb-2 text-sm font-medium text-slate-300">
                    Repository Link
                  </label>
                  <input
                    type="url"
                    id="repositoryLink"
                    name="repositoryLink"
                    value={formData.repositoryLink}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    placeholder="https://github.com/username/repository"
                  />
                </div>
                
                <div>
                  <label htmlFor="demoLink" className="block mb-2 text-sm font-medium text-slate-300">
                    Demo Link
                  </label>
                  <input
                    type="url"
                    id="demoLink"
                    name="demoLink"
                    value={formData.demoLink}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    placeholder="https://your-project-demo.com"
                  />
                </div>
              </div>
              
              <div className="mt-6">
                <label className="block mb-2 text-sm font-medium text-slate-300">
                  Add Collaborators
                </label>
                <div className="flex">
                  <input
                    type="email"
                    value={collaboratorEmail}
                    onChange={(e) => setCollaboratorEmail(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCollaborator())}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-l-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    placeholder="Enter collaborator's email"
                  />
                  <button
                    type="button"
                    onClick={addCollaborator}
                    className="bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-r-lg text-sm px-4 py-2.5"
                  >
                    Add
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-400">Collaborators will be notified and can edit the project</p>
                
                <div className="mt-3">
                  {formData.collaborators.length > 0 ? (
                    <ul className="space-y-2">
                      {formData.collaborators.map((collaborator, index) => (
                        <li 
                          key={index} 
                          className="flex items-center justify-between bg-slate-700/50 rounded-lg px-4 py-2"
                        >
                          <span className="text-slate-300">{collaborator}</span>
                          <button
                            type="button"
                            onClick={() => removeCollaborator(collaborator)}
                            className="text-slate-400 hover:text-red-400"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-slate-400 text-sm italic">No collaborators added yet</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Project Visibility */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-semibold text-white mb-4">Project Visibility</h2>
              
              <div className="flex items-center">
                <input
                  id="isPublic"
                  name="isPublic"
                  type="checkbox"
                  checked={formData.isPublic}
                  onChange={handleChange}
                  className="w-4 h-4 text-primary-600 bg-slate-700 border-slate-600 rounded focus:ring-primary-500"
                />
                <label htmlFor="isPublic" className="ml-2 text-sm font-medium text-slate-300">
                  Make this project public
                </label>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Public projects are visible to everyone. Private projects are only visible to you and your collaborators.
              </p>
            </div>
            
            {/* Submit Button */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-2.5 bg-slate-700 text-white font-medium text-sm rounded-lg hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-slate-400"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-primary-600 text-white font-medium text-sm rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Creating Project...
                  </>
                ) : 'Create Project'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default NewProject;