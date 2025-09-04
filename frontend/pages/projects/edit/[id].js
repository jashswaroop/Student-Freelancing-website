import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import Layout from '../../../components/layout/Layout';
import axios from 'axios';

const EditProject = () => {
  const router = useRouter();
  const { id } = router.query;
  const { data: session, status } = useSession();

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: [],
    projectType: 'academic',
    repositoryLink: '',
    demoLink: '',
    collaborators: [],
    visibility: 'public'
  });
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [collaboratorInput, setCollaboratorInput] = useState('');
  const [collaboratorResults, setCollaboratorResults] = useState([]);
  const [searchingCollaborators, setSearchingCollaborators] = useState(false);
  const [mediaFiles, setMediaFiles] = useState([]);
  const [existingMedia, setExistingMedia] = useState([]);
  const [mediaToDelete, setMediaToDelete] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [status, router]);
  
  // Fetch project data
  useEffect(() => {
    if (id && session?.user) {
      fetchProjectData();
    }
  }, [id, session]);
  
  const fetchProjectData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`/api/projects/${id}`, {
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`
        }
      });
      
      const projectData = response.data;
      
      // Check if user is the owner
      if (projectData.user !== session.user.id) {
        setError('You do not have permission to edit this project');
        return;
      }
      
      // Set form data
      setFormData({
        title: projectData.title || '',
        description: projectData.description || '',
        tags: projectData.tags || [],
        projectType: projectData.projectType || 'academic',
        repositoryLink: projectData.repositoryLink || '',
        demoLink: projectData.demoLink || '',
        collaborators: projectData.collaborators?.map(c => c._id) || [],
        visibility: projectData.visibility || 'public'
      });
      
      // Set existing media
      if (projectData.media && projectData.media.length > 0) {
        setExistingMedia(projectData.media.map((url, index) => ({
          id: `existing-${index}`,
          url,
          isVideo: url.endsWith('.mp4')
        })));
      }
      
    } catch (err) {
      console.error('Error fetching project:', err);
      setError('Failed to load project data. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  // Handle tag input
  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim().toLowerCase())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim().toLowerCase()]
      }));
      setTagInput('');
    }
  };
  
  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };
  
  // Handle collaborator search
  const handleCollaboratorSearch = async () => {
    if (!collaboratorInput.trim()) return;
    
    setSearchingCollaborators(true);
    
    try {
      const response = await axios.get(`/api/users/search?query=${collaboratorInput}`, {
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`
        }
      });
      
      // Filter out users who are already collaborators
      const filteredResults = response.data.filter(
        user => !formData.collaborators.includes(user._id) && user._id !== session.user.id
      );
      
      setCollaboratorResults(filteredResults);
    } catch (err) {
      console.error('Error searching users:', err);
    } finally {
      setSearchingCollaborators(false);
    }
  };
  
  const handleAddCollaborator = (user) => {
    setFormData(prev => ({
      ...prev,
      collaborators: [...prev.collaborators, user._id]
    }));
    setCollaboratorResults([]);
    setCollaboratorInput('');
  };
  
  const handleRemoveCollaborator = (userId) => {
    setFormData(prev => ({
      ...prev,
      collaborators: prev.collaborators.filter(id => id !== userId)
    }));
  };
  
  // Handle media files
  const handleMediaChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate file size (max 5MB per file)
    const validFiles = files.filter(file => file.size <= 5 * 1024 * 1024);
    
    if (validFiles.length < files.length) {
      alert('Some files were not added because they exceed the 5MB size limit.');
    }
    
    // Limit total number of files (existing + new) to 5
    const totalFiles = existingMedia.length + mediaFiles.length;
    const remainingSlots = 5 - totalFiles;
    
    if (remainingSlots <= 0) {
      alert('You can only upload a maximum of 5 media files.');
      return;
    }
    
    const filesToAdd = validFiles.slice(0, remainingSlots);
    
    // Create preview URLs
    const newMediaFiles = filesToAdd.map(file => ({
      id: `new-${Date.now()}-${file.name}`,
      file,
      preview: URL.createObjectURL(file),
      isVideo: file.type.startsWith('video/')
    }));
    
    setMediaFiles(prev => [...prev, ...newMediaFiles]);
  };
  
  const handleRemoveMedia = (id) => {
    // Check if it's an existing media or new upload
    if (id.startsWith('existing-')) {
      const mediaIndex = parseInt(id.split('-')[1]);
      setMediaToDelete(prev => [...prev, existingMedia[mediaIndex].url]);
      setExistingMedia(prev => prev.filter(media => media.id !== id));
    } else {
      setMediaFiles(prev => prev.filter(media => media.id !== id));
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Title and description are required');
      return;
    }
    
    setSaving(true);
    setError('');
    setSuccess(false);
    
    try {
      // Update project data
      const projectResponse = await axios.put(`/api/projects/${id}`, {
        ...formData,
        mediaToDelete
      }, {
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`
        }
      });
      
      // Upload new media files if any
      if (mediaFiles.length > 0) {
        const formDataMedia = new FormData();
        mediaFiles.forEach(media => formDataMedia.append('media', media.file));
        
        await axios.post(`/api/projects/${id}/media`, formDataMedia, {
          headers: {
            Authorization: `Bearer ${session.user.accessToken}`,
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        });
      }
      
      setSuccess(true);
      
      // Redirect to project page after short delay
      setTimeout(() => {
        router.push(`/projects/${id}`);
      }, 1500);
      
    } catch (err) {
      console.error('Error updating project:', err);
      setError(err.response?.data?.message || 'Failed to update project. Please try again.');
    } finally {
      setSaving(false);
    }
  };
  
  // Loading state
  if (loading || status === 'loading') {
    return (
      <Layout title="Edit Project - StudentNet">
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }
  
  // Error state
  if (error && error.includes('permission')) {
    return (
      <Layout title="Access Denied - StudentNet">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-6 py-4 rounded-lg">
            <h2 className="text-xl font-bold mb-2">Access Denied</h2>
            <p>{error}</p>
            <button 
              onClick={() => router.push('/projects')}
              className="mt-4 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg"
            >
              Back to Projects
            </button>
          </div>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout title="Edit Project - StudentNet">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl mb-6">
            <h1 className="text-2xl font-bold text-white mb-4">Edit Project</h1>
            
            {error && (
              <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-4">
                {error}
              </div>
            )}
            
            {success && (
              <div className="bg-green-500/20 border border-green-500 text-green-200 px-4 py-3 rounded-lg mb-4">
                Project updated successfully! Redirecting...
              </div>
            )}
            
            <form onSubmit={handleSubmit}>
              {/* Project Information */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-white mb-4">Project Information</h2>
                
                <div className="mb-4">
                  <label htmlFor="title" className="block text-sm font-medium text-slate-300 mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    placeholder="Enter project title"
                    required
                  />
                </div>
                
                <div className="mb-4">
                  <label htmlFor="description" className="block text-sm font-medium text-slate-300 mb-1">
                    Description *
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="6"
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                    placeholder="Describe your project in detail"
                    required
                  ></textarea>
                </div>
                
                <div className="mb-4">
                  <label htmlFor="projectType" className="block text-sm font-medium text-slate-300 mb-1">
                    Project Type
                  </label>
                  <select
                    id="projectType"
                    name="projectType"
                    value={formData.projectType}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                  >
                    <option value="academic">Academic Project</option>
                    <option value="personal">Personal Project</option>
                    <option value="research">Research Project</option>
                    <option value="startup">Startup</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.tags.map((tag, index) => (
                      <span 
                        key={index} 
                        className="bg-slate-700 text-slate-200 px-2 py-1 rounded-full text-sm flex items-center"
                      >
                        #{tag}
                        <button 
                          type="button"
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1 text-slate-400 hover:text-red-400"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                      className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg rounded-r-none focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                      placeholder="Add tags (e.g., react, machine-learning)"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="bg-slate-600 hover:bg-slate-500 text-white rounded-lg rounded-l-none px-4"
                    >
                      Add
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Press Enter or click Add to add a tag</p>
                </div>
              </div>
              
              {/* Media Section */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-white mb-4">Project Media</h2>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Media Files (Max 5)
                  </label>
                  <p className="text-xs text-slate-400 mb-2">Upload images or videos (max 5MB each)</p>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-4">
                    {/* Existing Media */}
                    {existingMedia.map((media) => (
                      <div key={media.id} className="relative group">
                        <div className="aspect-square bg-slate-700 rounded-lg overflow-hidden">
                          {media.isVideo ? (
                            <video 
                              src={media.url} 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img 
                              src={media.url} 
                              alt="Project media" 
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveMedia(media.id)}
                          className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                    
                    {/* New Media */}
                    {mediaFiles.map((media) => (
                      <div key={media.id} className="relative group">
                        <div className="aspect-square bg-slate-700 rounded-lg overflow-hidden">
                          {media.isVideo ? (
                            <video 
                              src={media.preview} 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img 
                              src={media.preview} 
                              alt="Project media" 
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveMedia(media.id)}
                          className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                    
                    {/* Upload Button */}
                    {existingMedia.length + mediaFiles.length < 5 && (
                      <div className="aspect-square bg-slate-700 border-2 border-dashed border-slate-600 rounded-lg flex flex-col items-center justify-center p-4 hover:border-primary-500 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                        <label className="cursor-pointer text-center">
                          <span className="text-sm text-slate-400">Add Media</span>
                          <input
                            type="file"
                            accept="image/*, video/*"
                            onChange={handleMediaChange}
                            className="hidden"
                            multiple
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Links & Collaborators */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-white mb-4">Links & Collaborators</h2>
                
                <div className="mb-4">
                  <label htmlFor="repositoryLink" className="block text-sm font-medium text-slate-300 mb-1">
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
                
                <div className="mb-4">
                  <label htmlFor="demoLink" className="block text-sm font-medium text-slate-300 mb-1">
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
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-1">
                    Collaborators
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.collaborators.map((userId, index) => (
                      <span 
                        key={index} 
                        className="bg-slate-700 text-slate-200 px-2 py-1 rounded-full text-sm flex items-center"
                      >
                        {userId} {/* Ideally, show user name instead of ID */}
                        <button 
                          type="button"
                          onClick={() => handleRemoveCollaborator(userId)}
                          className="ml-1 text-slate-400 hover:text-red-400"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex">
                    <input
                      type="text"
                      value={collaboratorInput}
                      onChange={(e) => setCollaboratorInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleCollaboratorSearch())}
                      className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg rounded-r-none focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                      placeholder="Search for collaborators by name or email"
                    />
                    <button
                      type="button"
                      onClick={handleCollaboratorSearch}
                      disabled={searchingCollaborators}
                      className="bg-slate-600 hover:bg-slate-500 text-white rounded-lg rounded-l-none px-4 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                      {searchingCollaborators ? 'Searching...' : 'Search'}
                    </button>
                  </div>
                  
                  {collaboratorResults.length > 0 && (
                    <div className="mt-2 bg-slate-700 rounded-lg overflow-hidden">
                      {collaboratorResults.map(user => (
                        <div 
                          key={user._id} 
                          className="flex items-center justify-between p-2 hover:bg-slate-600 cursor-pointer"
                          onClick={() => handleAddCollaborator(user)}
                        >
                          <div className="flex items-center">
                            <div className="h-8 w-8 rounded-full overflow-hidden bg-slate-800 mr-2">
                              {user.profilePicture ? (
                                <img 
                                  src={user.profilePicture} 
                                  alt={user.name} 
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 m-1.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                              )}
                            </div>
                            <div>
                              <p className="text-sm text-white">{user.name}</p>
                              <p className="text-xs text-slate-400">{user.email}</p>
                            </div>
                          </div>
                          <button 
                            type="button"
                            className="text-primary-400 hover:text-primary-300 text-sm"
                          >
                            Add
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Visibility Settings */}
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-white mb-4">Visibility Settings</h2>
                
                <div className="mb-4">
                  <label htmlFor="visibility" className="block text-sm font-medium text-slate-300 mb-1">
                    Project Visibility
                  </label>
                  <select
                    id="visibility"
                    name="visibility"
                    value={formData.visibility}
                    onChange={handleChange}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                  >
                    <option value="public">Public - Anyone can view</option>
                    <option value="institution">Institution - Only users from your institution</option>
                    <option value="private">Private - Only you and collaborators</option>
                  </select>
                </div>
              </div>
              
              {/* Submit Buttons */}
              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => router.push(`/projects/${id}`)}
                  className="bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-lg text-sm px-5 py-2.5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg text-sm px-5 py-2.5 disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
                >
                  {saving ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      {uploadProgress > 0 ? `Uploading... ${uploadProgress}%` : 'Saving...'}
                    </>
                  ) : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default EditProject;