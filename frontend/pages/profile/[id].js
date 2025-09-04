import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import axios from 'axios';

const Profile = () => {
  const router = useRouter();
  const { id } = router.query;
  const { data: session, status } = useSession();
  
  const [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState([]);
  const [activeTab, setActiveTab] = useState('projects'); // projects, collaborations, about
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  
  // Fetch profile data
  useEffect(() => {
    if (id && status === 'authenticated') {
      fetchProfile();
    }
  }, [id, status]);

  const fetchProfile = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Fetch user profile
      const profileResponse = await axios.get(`/api/profile/user/${id}`, {
        headers: {
          Authorization: `Bearer ${session?.user?.accessToken}`
        }
      });
      
      setProfile(profileResponse.data);
      setIsFollowing(profileResponse.data.isFollowing);
      setFollowersCount(profileResponse.data.followers);
      setFollowingCount(profileResponse.data.following);
      
      // Fetch user projects
      const projectsResponse = await axios.get(`/api/projects/user/${id}`, {
        headers: {
          Authorization: `Bearer ${session?.user?.accessToken}`
        }
      });
      
      setProjects(projectsResponse.data);
    } catch (err) {
      setError('Failed to load profile. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle follow/unfollow
  const handleFollowToggle = async () => {
    try {
      if (isFollowing) {
        await axios.put(`/api/profile/unfollow/${id}`, {}, {
          headers: {
            Authorization: `Bearer ${session?.user?.accessToken}`
          }
        });
        
        setIsFollowing(false);
        setFollowersCount(followersCount - 1);
      } else {
        await axios.put(`/api/profile/follow/${id}`, {}, {
          headers: {
            Authorization: `Bearer ${session?.user?.accessToken}`
          }
        });
        
        setIsFollowing(true);
        setFollowersCount(followersCount + 1);
      }
    } catch (err) {
      console.error('Error toggling follow status:', err);
    }
  };

  // Check if profile is the current user's profile
  const isOwnProfile = profile && session?.user?.id === profile._id;

  // Loading state
  if (loading || status === 'loading') {
    return (
      <Layout title="Loading Profile - StudentNet">
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }

  // Error state
  if (error) {
    return (
      <Layout title="Profile Error - StudentNet">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-6 py-4 rounded-lg">
            <h2 className="text-xl font-bold mb-2">Error Loading Profile</h2>
            <p>{error}</p>
            <button 
              onClick={fetchProfile}
              className="mt-4 bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
            >
              Try Again
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  // If profile not found
  if (!profile) {
    return (
      <Layout title="Profile Not Found - StudentNet">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 shadow-xl text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <h2 className="text-2xl font-bold text-white mb-2">Profile Not Found</h2>
            <p className="text-slate-300 mb-6">
              The user profile you're looking for doesn't exist or you may not have permission to view it.
            </p>
            <Link href="/feed" className="btn-primary py-2 px-6 rounded-lg">
              Return to Feed
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout 
      title={`${profile.name}'s Profile - StudentNet`}
      description={`View ${profile.name}'s profile, projects, and collaborations on StudentNet`}
    >
      <div className="container mx-auto px-4 py-8">
        {/* Profile header */}
        <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-xl overflow-hidden mb-6">
          {/* Cover photo */}
          <div className="h-48 bg-gradient-to-r from-primary-600 to-purple-600 relative">
            {/* Profile picture */}
            <div className="absolute -bottom-16 left-8">
              <div className="h-32 w-32 rounded-full border-4 border-slate-800 overflow-hidden bg-slate-700">
                {profile.profilePicture ? (
                  <img 
                    src={profile.profilePicture} 
                    alt={profile.name} 
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 m-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                )}
              </div>
            </div>
            
            {/* Action buttons */}
            <div className="absolute bottom-4 right-4 flex space-x-2">
              {isOwnProfile ? (
                <Link 
                  href="/profile/edit" 
                  className="bg-slate-800/80 hover:bg-slate-700 text-white px-4 py-2 rounded-lg flex items-center"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Edit Profile
                </Link>
              ) : (
                <button 
                  onClick={handleFollowToggle}
                  className={`px-4 py-2 rounded-lg flex items-center ${isFollowing ? 'bg-slate-800/80 hover:bg-slate-700 text-white' : 'bg-primary-500 hover:bg-primary-600 text-white'}`}
                >
                  {isFollowing ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Following
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Follow
                    </>
                  )}
                </button>
              )}
              
              {!isOwnProfile && (
                <button className="bg-slate-800/80 hover:bg-slate-700 text-white p-2 rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </button>
              )}
            </div>
          </div>
          
          {/* Profile info */}
          <div className="pt-20 px-8 pb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{profile.name}</h1>
                <p className="text-slate-300">{profile.program} • {profile.institution}</p>
              </div>
              
              <div className="flex space-x-4 mt-4 md:mt-0">
                <div className="text-center">
                  <p className="text-lg font-bold text-white">{followersCount}</p>
                  <p className="text-sm text-slate-400">Followers</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-white">{followingCount}</p>
                  <p className="text-sm text-slate-400">Following</p>
                </div>
                <div className="text-center">
                  <p className="text-lg font-bold text-white">{projects.length}</p>
                  <p className="text-sm text-slate-400">Projects</p>
                </div>
              </div>
            </div>
            
            {profile.bio && (
              <p className="text-slate-300 mb-6">{profile.bio}</p>
            )}
            
            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-slate-400 mb-2">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill, index) => (
                    <span 
                      key={index} 
                      className="bg-slate-700 text-slate-200 px-3 py-1 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
            
            {/* Social links */}
            {profile.socialLinks && Object.values(profile.socialLinks).some(link => link) && (
              <div className="flex space-x-4">
                {profile.socialLinks.github && (
                  <a 
                    href={`https://github.com/${profile.socialLinks.github}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-white"
                  >
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                    </svg>
                  </a>
                )}
                
                {profile.socialLinks.linkedin && (
                  <a 
                    href={profile.socialLinks.linkedin.startsWith('http') ? profile.socialLinks.linkedin : `https://linkedin.com/in/${profile.socialLinks.linkedin}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-white"
                  >
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </a>
                )}
                
                {profile.socialLinks.portfolio && (
                  <a 
                    href={profile.socialLinks.portfolio.startsWith('http') ? profile.socialLinks.portfolio : `https://${profile.socialLinks.portfolio}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-slate-400 hover:text-white"
                  >
                    <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                    </svg>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
        
        {/* Tabs navigation */}
        <div className="flex border-b border-slate-700 mb-6">
          <button 
            onClick={() => setActiveTab('projects')}
            className={`px-6 py-3 font-medium ${activeTab === 'projects' ? 'text-primary-400 border-b-2 border-primary-400' : 'text-slate-400 hover:text-white'}`}
          >
            Projects
          </button>
          <button 
            onClick={() => setActiveTab('collaborations')}
            className={`px-6 py-3 font-medium ${activeTab === 'collaborations' ? 'text-primary-400 border-b-2 border-primary-400' : 'text-slate-400 hover:text-white'}`}
          >
            Collaborations
          </button>
          <button 
            onClick={() => setActiveTab('about')}
            className={`px-6 py-3 font-medium ${activeTab === 'about' ? 'text-primary-400 border-b-2 border-primary-400' : 'text-slate-400 hover:text-white'}`}
          >
            About
          </button>
        </div>
        
        {/* Tab content */}
        <div>
          {/* Projects tab */}
          {activeTab === 'projects' && (
            <div>
              {isOwnProfile && (
                <div className="flex justify-end mb-6">
                  <Link 
                    href="/projects/new" 
                    className="btn-primary py-2 px-4 rounded-lg flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    New Project
                  </Link>
                </div>
              )}
              
              {projects.length === 0 ? (
                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 shadow-xl text-center">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                  </svg>
                  <h3 className="text-xl font-bold text-white mb-2">
                    {isOwnProfile ? 'You haven\'t created any projects yet' : `${profile.name} hasn't created any projects yet`}
                  </h3>
                  <p className="text-slate-400 mb-6">
                    {isOwnProfile 
                      ? 'Showcase your work by creating your first project.'
                      : 'Check back later to see their projects.'}
                  </p>
                  {isOwnProfile && (
                    <Link 
                      href="/projects/new" 
                      className="btn-primary py-2 px-6 rounded-lg"
                    >
                      Create Your First Project
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {projects.map(project => (
                    <div 
                      key={project._id} 
                      className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-xl overflow-hidden flex flex-col"
                    >
                      {project.media && project.media[0] && (
                        <div className="h-48 overflow-hidden">
                          <img 
                            src={project.media[0]} 
                            alt={project.title} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      
                      <div className="p-6 flex-grow">
                        <h3 className="text-xl font-bold text-white mb-2">{project.title}</h3>
                        <p className="text-slate-300 mb-4 line-clamp-3">{project.description}</p>
                        
                        {project.tags && project.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-4">
                            {project.tags.slice(0, 3).map((tag, index) => (
                              <span 
                                key={index} 
                                className="bg-slate-700 text-slate-200 px-2 py-1 rounded-full text-xs"
                              >
                                #{tag}
                              </span>
                            ))}
                            {project.tags.length > 3 && (
                              <span className="text-slate-400 text-xs flex items-center">
                                +{project.tags.length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-slate-700/30 px-6 py-4 flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center text-slate-300">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                            </svg>
                            {project.upvotes?.length || 0}
                          </div>
                          <div className="flex items-center text-slate-300">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            {project.comments?.length || 0}
                          </div>
                        </div>
                        
                        <Link 
                          href={`/projects/${project._id}`}
                          className="text-primary-400 hover:text-primary-300 font-medium"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          
          {/* Collaborations tab */}
          {activeTab === 'collaborations' && (
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 shadow-xl text-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h3 className="text-xl font-bold text-white mb-2">Collaborations Coming Soon</h3>
              <p className="text-slate-400 mb-6">
                We're working on bringing you a comprehensive view of collaborations.
                Check back soon for updates!
              </p>
              <Link 
                href="/collaborations"
                className="btn-primary py-2 px-6 rounded-lg"
              >
                Explore Collaborations
              </Link>
            </div>
          )}
          
          {/* About tab */}
          {activeTab === 'about' && (
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 shadow-xl">
              <h2 className="text-xl font-bold text-white mb-6">About {profile.name}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Education</h3>
                  <div className="bg-slate-700/30 rounded-lg p-4">
                    <p className="font-medium text-white">{profile.institution}</p>
                    <p className="text-slate-300">{profile.program}</p>
                    {profile.graduationYear && (
                      <p className="text-slate-400 mt-1">Expected Graduation: {profile.graduationYear}</p>
                    )}
                  </div>
                  
                  {profile.bio && (
                    <div className="mt-6">
                      <h3 className="text-lg font-semibold text-white mb-4">Bio</h3>
                      <div className="bg-slate-700/30 rounded-lg p-4">
                        <p className="text-slate-300">{profile.bio}</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <div>
                  {profile.skills && profile.skills.length > 0 && (
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-white mb-4">Skills</h3>
                      <div className="bg-slate-700/30 rounded-lg p-4">
                        <div className="flex flex-wrap gap-2">
                          {profile.skills.map((skill, index) => (
                            <span 
                              key={index} 
                              className="bg-slate-600 text-slate-200 px-3 py-1 rounded-full text-sm"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {profile.interests && profile.interests.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-4">Project Interests</h3>
                      <div className="bg-slate-700/30 rounded-lg p-4">
                        <div className="flex flex-wrap gap-2">
                          {profile.interests.map((interest, index) => (
                            <span 
                              key={index} 
                              className="bg-slate-600 text-slate-200 px-3 py-1 rounded-full text-sm"
                            >
                              {interest}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {isOwnProfile && (
                <div className="mt-8 text-center">
                  <Link 
                    href="/profile/edit" 
                    className="btn-secondary py-2 px-6 rounded-lg"
                  >
                    Edit Profile Information
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Profile;