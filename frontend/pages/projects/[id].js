import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import axios from 'axios';

const ProjectDetail = () => {
  const router = useRouter();
  const { id } = router.query;
  const { data: session, status } = useSession();
  
  // Project data state
  const [project, setProject] = useState(null);
  const [author, setAuthor] = useState(null);
  const [comments, setComments] = useState([]);
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [upvoteCount, setUpvoteCount] = useState(0);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  
  // Fetch project data
  useEffect(() => {
    if (id && status !== 'loading') {
      fetchProjectData();
    }
  }, [id, status]);
  
  const fetchProjectData = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Fetch project details
      const projectResponse = await axios.get(`/api/projects/${id}`, {
        headers: session?.user?.accessToken ? {
          Authorization: `Bearer ${session.user.accessToken}`
        } : {}
      });
      
      const projectData = projectResponse.data;
      setProject(projectData);
      setUpvoteCount(projectData.upvotes?.length || 0);
      
      // Check if user has upvoted
      if (session?.user) {
        setHasUpvoted(projectData.upvotes?.includes(session.user.id));
      }
      
      // Fetch author details
      const authorResponse = await axios.get(`/api/profile/user/${projectData.user}`, {
        headers: session?.user?.accessToken ? {
          Authorization: `Bearer ${session.user.accessToken}`
        } : {}
      });
      
      setAuthor(authorResponse.data);
      
      // Fetch comments
      const commentsResponse = await axios.get(`/api/projects/${id}/comments`, {
        headers: session?.user?.accessToken ? {
          Authorization: `Bearer ${session.user.accessToken}`
        } : {}
      });
      
      setComments(commentsResponse.data);
      
    } catch (err) {
      console.error('Error fetching project:', err);
      setError('Failed to load project. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle upvote
  const handleUpvoteToggle = async () => {
    if (!session) {
      router.push('/auth/login');
      return;
    }
    
    try {
      // Optimistic update
      setHasUpvoted(!hasUpvoted);
      setUpvoteCount(prevCount => hasUpvoted ? prevCount - 1 : prevCount + 1);
      
      // API call
      if (hasUpvoted) {
        await axios.delete(`/api/projects/${id}/upvote`, {
          headers: {
            Authorization: `Bearer ${session.user.accessToken}`
          }
        });
      } else {
        await axios.post(`/api/projects/${id}/upvote`, {}, {
          headers: {
            Authorization: `Bearer ${session.user.accessToken}`
          }
        });
      }
    } catch (err) {
      // Revert on error
      console.error('Error toggling upvote:', err);
      setHasUpvoted(!hasUpvoted);
      setUpvoteCount(prevCount => hasUpvoted ? prevCount + 1 : prevCount - 1);
    }
  };
  
  // Handle comment submission
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    
    if (!session) {
      router.push('/auth/login');
      return;
    }
    
    if (!commentText.trim()) return;
    
    setSubmittingComment(true);
    
    try {
      const response = await axios.post(`/api/projects/${id}/comments`, {
        text: commentText
      }, {
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`
        }
      });
      
      // Add new comment to the list
      setComments(prevComments => [response.data, ...prevComments]);
      setCommentText('');
    } catch (err) {
      console.error('Error submitting comment:', err);
    } finally {
      setSubmittingComment(false);
    }
  };
  
  // Handle comment deletion
  const handleDeleteComment = async (commentId) => {
    try {
      await axios.delete(`/api/projects/${id}/comments/${commentId}`, {
        headers: {
          Authorization: `Bearer ${session.user.accessToken}`
        }
      });
      
      // Remove comment from the list
      setComments(prevComments => prevComments.filter(comment => comment._id !== commentId));
    } catch (err) {
      console.error('Error deleting comment:', err);
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  
  // Loading state
  if (loading || status === 'loading') {
    return (
      <Layout title="Loading Project - StudentNet">
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }
  
  // Error state
  if (error) {
    return (
      <Layout title="Project Error - StudentNet">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-6 py-4 rounded-lg">
            <h2 className="text-xl font-bold mb-2">Error Loading Project</h2>
            <p>{error}</p>
            <button 
              onClick={fetchProjectData}
              className="mt-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              Try Again
            </button>
          </div>
        </div>
      </Layout>
    );
  }
  
  // If project not found
  if (!project) {
    return (
      <Layout title="Project Not Found - StudentNet">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 shadow-xl text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h2 className="text-2xl font-bold text-white mb-2">Project Not Found</h2>
            <p className="text-slate-300 mb-6">
              The project you're looking for doesn't exist or you may not have permission to view it.
            </p>
            <Link href="/projects" className="btn-primary py-2 px-6 rounded-lg">
              Browse Projects
            </Link>
          </div>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout 
      title={`${project.title} - StudentNet`}
      description={project.description.substring(0, 160)}
    >
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          {/* Breadcrumb */}
          <nav className="flex mb-6 text-sm">
            <ol className="inline-flex items-center space-x-1 md:space-x-3">
              <li className="inline-flex items-center">
                <Link href="/projects" className="text-slate-400 hover:text-white">
                  Projects
                </Link>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="w-3 h-3 text-slate-600 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                  </svg>
                  <span className="text-slate-300">{project.title}</span>
                </div>
              </li>
            </ol>
          </nav>
          
          {/* Project Header */}
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl mb-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 md:mb-0">{project.title}</h1>
              
              <div className="flex items-center space-x-3">
                <button 
                  onClick={handleUpvoteToggle}
                  className={`flex items-center space-x-1 px-3 py-1 rounded-lg ${hasUpvoted ? 'bg-primary-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                  </svg>
                  <span>{upvoteCount}</span>
                </button>
                
                {session?.user?.id === project.user && (
                  <Link 
                    href={`/projects/edit/${id}`}
                    className="bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1 rounded-lg flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <span className="ml-1">Edit</span>
                  </Link>
                )}
              </div>
            </div>
            
            <div className="flex items-center mb-4">
              {author && (
                <Link href={`/profile/${author._id}`} className="flex items-center group">
                  <div className="h-8 w-8 rounded-full overflow-hidden bg-slate-700 mr-2">
                    {author.profilePicture ? (
                      <img 
                        src={author.profilePicture} 
                        alt={author.name} 
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 m-1.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    )}
                  </div>
                  <span className="text-slate-300 group-hover:text-white">{author.name}</span>
                </Link>
              )}
              <span className="text-slate-500 mx-2">•</span>
              <span className="text-slate-400">{formatDate(project.createdAt)}</span>
              
              {project.projectType && (
                <>
                  <span className="text-slate-500 mx-2">•</span>
                  <span className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded text-xs">
                    {project.projectType.charAt(0).toUpperCase() + project.projectType.slice(1)} Project
                  </span>
                </>
              )}
            </div>
            
            {project.tags && project.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {project.tags.map((tag, index) => (
                  <span 
                    key={index} 
                    className="bg-slate-700 text-slate-200 px-2 py-1 rounded-full text-xs"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
          
          {/* Project Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Media Gallery */}
              {project.media && project.media.length > 0 && (
                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl overflow-hidden shadow-xl">
                  <div className="relative aspect-video bg-slate-900">
                    {project.media[activeMediaIndex].endsWith('.mp4') ? (
                      <video 
                        src={project.media[activeMediaIndex]} 
                        controls 
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <img 
                        src={project.media[activeMediaIndex]} 
                        alt={`${project.title} - Image ${activeMediaIndex + 1}`} 
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                  
                  {project.media.length > 1 && (
                    <div className="p-4 flex space-x-2 overflow-x-auto">
                      {project.media.map((media, index) => (
                        <button 
                          key={index} 
                          onClick={() => setActiveMediaIndex(index)}
                          className={`h-16 w-16 flex-shrink-0 rounded overflow-hidden border-2 ${activeMediaIndex === index ? 'border-primary-500' : 'border-transparent'}`}
                        >
                          {media.endsWith('.mp4') ? (
                            <div className="h-full w-full flex items-center justify-center bg-slate-700">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </div>
                          ) : (
                            <img 
                              src={media} 
                              alt={`Thumbnail ${index + 1}`} 
                              className="h-full w-full object-cover"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {/* Project Description */}
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
                <h2 className="text-xl font-semibold text-white mb-4">About This Project</h2>
                <div className="prose prose-invert max-w-none">
                  {project.description.split('\n').map((paragraph, index) => (
                    <p key={index} className="mb-4 text-slate-300">{paragraph}</p>
                  ))}
                </div>
              </div>
              
              {/* Comments Section */}
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
                <h2 className="text-xl font-semibold text-white mb-4">Comments ({comments.length})</h2>
                
                {session ? (
                  <form onSubmit={handleCommentSubmit} className="mb-6">
                    <div className="flex">
                      <div className="h-10 w-10 rounded-full overflow-hidden bg-slate-700 mr-3 flex-shrink-0">
                        {session.user.image ? (
                          <img 
                            src={session.user.image} 
                            alt={session.user.name} 
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 m-2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-grow">
                        <textarea
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Add a comment..."
                          rows="3"
                          className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                          required
                        ></textarea>
                        <div className="mt-2 flex justify-end">
                          <button
                            type="submit"
                            disabled={submittingComment || !commentText.trim()}
                            className="bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg text-sm px-4 py-2 disabled:opacity-70 disabled:cursor-not-allowed flex items-center"
                          >
                            {submittingComment ? (
                              <>
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Posting...
                              </>
                            ) : 'Post Comment'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="bg-slate-700/50 rounded-lg p-4 mb-6 text-center">
                    <p className="text-slate-300 mb-2">Sign in to leave a comment</p>
                    <Link 
                      href="/auth/login"
                      className="text-primary-400 hover:text-primary-300 font-medium"
                    >
                      Log in to your account
                    </Link>
                  </div>
                )}
                
                {comments.length > 0 ? (
                  <div className="space-y-6">
                    {comments.map(comment => (
                      <div key={comment._id} className="flex">
                        <div className="h-10 w-10 rounded-full overflow-hidden bg-slate-700 mr-3 flex-shrink-0">
                          {comment.user.profilePicture ? (
                            <img 
                              src={comment.user.profilePicture} 
                              alt={comment.user.name} 
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 m-2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          )}
                        </div>
                        <div className="flex-grow">
                          <div className="bg-slate-700/50 rounded-lg p-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <Link 
                                  href={`/profile/${comment.user._id}`}
                                  className="font-medium text-white hover:text-primary-400"
                                >
                                  {comment.user.name}
                                </Link>
                                <p className="text-xs text-slate-400">{formatDate(comment.createdAt)}</p>
                              </div>
                              
                              {session?.user?.id === comment.user._id && (
                                <button
                                  onClick={() => handleDeleteComment(comment._id)}
                                  className="text-slate-400 hover:text-red-400"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                  </svg>
                                </button>
                              )}
                            </div>
                            <p className="mt-2 text-slate-300">{comment.text}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mx-auto text-slate-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    <p className="text-slate-400">No comments yet. Be the first to share your thoughts!</p>
                  </div>
                )}
              </div>
            </div>
            
            {/* Sidebar */}
            <div className="space-y-6">
              {/* Project Links */}
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
                <h2 className="text-lg font-semibold text-white mb-4">Project Links</h2>
                <div className="space-y-3">
                  {project.repositoryLink && (
                    <a 
                      href={project.repositoryLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-primary-400 hover:text-primary-300"
                    >
                      <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                      </svg>
                      Repository
                    </a>
                  )}
                  
                  {project.demoLink && (
                    <a 
                      href={project.demoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-primary-400 hover:text-primary-300"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      Live Demo
                    </a>
                  )}
                </div>
              </div>
              
              {/* Collaborators */}
              {project.collaborators && project.collaborators.length > 0 && (
                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
                  <h2 className="text-lg font-semibold text-white mb-4">Collaborators</h2>
                  <div className="space-y-3">
                    {project.collaborators.map((collaborator, index) => (
                      <div key={index} className="flex items-center">
                        <div className="h-8 w-8 rounded-full overflow-hidden bg-slate-700 mr-2">
                          {collaborator.profilePicture ? (
                            <img 
                              src={collaborator.profilePicture} 
                              alt={collaborator.name} 
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 m-1.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                          )}
                        </div>
                        <Link 
                          href={`/profile/${collaborator._id}`}
                          className="text-slate-300 hover:text-white"
                        >
                          {collaborator.name}
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Similar Projects */}
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
                <h2 className="text-lg font-semibold text-white mb-4">You May Also Like</h2>
                <div className="space-y-4">
                  <p className="text-slate-400 text-sm italic">Similar projects will appear here based on tags and interests.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ProjectDetail;