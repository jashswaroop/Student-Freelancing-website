import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import axios from 'axios';

const Feed = () => {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, projects, collaborations, groups
  const [sortBy, setSortBy] = useState('recent'); // recent, popular
  
  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/auth/login');
    }
  }, [status, router]);

  // Fetch feed data
  useEffect(() => {
    if (status === 'authenticated') {
      fetchFeed();
    }
  }, [status, filter, sortBy]);

  const fetchFeed = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`/api/feed?filter=${filter}&sort=${sortBy}`, {
        headers: {
          Authorization: `Bearer ${session?.user?.accessToken}`
        }
      });
      
      setPosts(response.data);
    } catch (err) {
      setError('Failed to load feed. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Handle post interactions (like, comment, etc.)
  const handlePostAction = async (postId, action) => {
    try {
      if (action === 'like') {
        await axios.put(`/api/posts/${postId}/like`, {}, {
          headers: {
            Authorization: `Bearer ${session?.user?.accessToken}`
          }
        });
        
        // Update UI optimistically
        setPosts(posts.map(post => {
          if (post._id === postId) {
            return {
              ...post,
              likes: [...post.likes, session.user.id],
              likesCount: post.likesCount + 1
            };
          }
          return post;
        }));
      } else if (action === 'unlike') {
        await axios.put(`/api/posts/${postId}/unlike`, {}, {
          headers: {
            Authorization: `Bearer ${session?.user?.accessToken}`
          }
        });
        
        // Update UI optimistically
        setPosts(posts.map(post => {
          if (post._id === postId) {
            return {
              ...post,
              likes: post.likes.filter(id => id !== session.user.id),
              likesCount: post.likesCount - 1
            };
          }
          return post;
        }));
      }
    } catch (err) {
      console.error('Error performing action:', err);
    }
  };

  // Loading state
  if (status === 'loading') {
    return (
      <Layout title="Feed - StudentNet">
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Feed - StudentNet" description="Stay updated with the latest from your network">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Left sidebar */}
          <div className="md:w-1/4">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl sticky top-24">
              <h2 className="text-xl font-bold text-white mb-4">Feed</h2>
              
              <nav className="space-y-2">
                <button 
                  onClick={() => setFilter('all')}
                  className={`w-full text-left px-4 py-2 rounded-lg flex items-center ${filter === 'all' ? 'bg-primary-500/20 text-primary-400' : 'hover:bg-slate-700/50 text-slate-300'}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                  </svg>
                  All Activity
                </button>
                
                <button 
                  onClick={() => setFilter('projects')}
                  className={`w-full text-left px-4 py-2 rounded-lg flex items-center ${filter === 'projects' ? 'bg-primary-500/20 text-primary-400' : 'hover:bg-slate-700/50 text-slate-300'}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  Projects
                </button>
                
                <button 
                  onClick={() => setFilter('collaborations')}
                  className={`w-full text-left px-4 py-2 rounded-lg flex items-center ${filter === 'collaborations' ? 'bg-primary-500/20 text-primary-400' : 'hover:bg-slate-700/50 text-slate-300'}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Collaborations
                </button>
                
                <button 
                  onClick={() => setFilter('groups')}
                  className={`w-full text-left px-4 py-2 rounded-lg flex items-center ${filter === 'groups' ? 'bg-primary-500/20 text-primary-400' : 'hover:bg-slate-700/50 text-slate-300'}`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Groups & Communities
                </button>
              </nav>
              
              <div className="mt-6 pt-6 border-t border-slate-700">
                <h3 className="text-lg font-semibold text-white mb-3">Sort By</h3>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setSortBy('recent')}
                    className={`px-3 py-1 rounded-lg ${sortBy === 'recent' ? 'bg-primary-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                  >
                    Recent
                  </button>
                  <button 
                    onClick={() => setSortBy('popular')}
                    className={`px-3 py-1 rounded-lg ${sortBy === 'popular' ? 'bg-primary-500 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                  >
                    Popular
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Main content */}
          <div className="md:w-2/4">
            {/* Create post card */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl mb-6">
              <div className="flex items-center space-x-4">
                <div className="h-10 w-10 rounded-full overflow-hidden bg-slate-700">
                  {session?.user?.image ? (
                    <img 
                      src={session.user.image} 
                      alt={session.user.name} 
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 m-2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  )}
                </div>
                <button 
                  onClick={() => router.push('/create-post')}
                  className="flex-grow text-left px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-slate-300"
                >
                  What's on your mind, {session?.user?.name?.split(' ')[0]}?
                </button>
              </div>
              <div className="flex justify-between mt-4 pt-4 border-t border-slate-700">
                <button className="flex items-center text-slate-300 hover:text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Photo/Video
                </button>
                <button className="flex items-center text-slate-300 hover:text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  Link
                </button>
                <button className="flex items-center text-slate-300 hover:text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                  Poll
                </button>
              </div>
            </div>
            
            {/* Feed content */}
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
              </div>
            ) : error ? (
              <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6">
                {error}
                <button 
                  onClick={fetchFeed}
                  className="ml-4 underline hover:text-white"
                >
                  Try Again
                </button>
              </div>
            ) : posts.length === 0 ? (
              <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 shadow-xl text-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <h3 className="text-xl font-bold text-white mb-2">No posts yet</h3>
                <p className="text-slate-400 mb-6">
                  {filter === 'all' 
                    ? "Your feed is empty. Follow more users, join groups, or explore projects to see content here."
                    : `No ${filter} found. Try a different filter or check back later.`}
                </p>
                <button 
                  onClick={() => router.push('/explore')}
                  className="btn-primary py-2 px-6 rounded-lg"
                >
                  Explore Content
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* This is a placeholder for the actual feed items */}
                {/* In a real implementation, you would map through the posts array */}
                {/* and render each post with appropriate interactions */}
                
                {/* Example post card - Project */}
                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-xl overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="h-12 w-12 rounded-full overflow-hidden bg-slate-700">
                        <img 
                          src="https://randomuser.me/api/portraits/women/42.jpg" 
                          alt="User" 
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-medium text-white">Sarah Johnson</h3>
                        <p className="text-sm text-slate-400">Posted a new project • 2 hours ago</p>
                      </div>
                    </div>
                    
                    <h2 className="text-xl font-bold text-white mb-2">AI-Powered Study Assistant</h2>
                    <p className="text-slate-300 mb-4">
                      Just launched my new project! An AI assistant that helps students organize study materials, create flashcards, and generate practice questions based on their notes.
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm">
                        #MachineLearning
                      </span>
                      <span className="bg-green-500/20 text-green-300 px-3 py-1 rounded-full text-sm">
                        #Education
                      </span>
                      <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm">
                        #Python
                      </span>
                    </div>
                    
                    <div className="bg-slate-700/50 rounded-lg p-4 mb-4 flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-slate-400 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                      </svg>
                      <div>
                        <p className="font-medium text-white">GitHub Repository</p>
                        <a href="#" className="text-primary-400 hover:underline text-sm">github.com/sarahjohnson/study-ai-assistant</a>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-700/30 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-6">
                      <button className="flex items-center text-slate-300 hover:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                        </svg>
                        42 Upvotes
                      </button>
                      <button className="flex items-center text-slate-300 hover:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        18 Comments
                      </button>
                    </div>
                    <button className="text-slate-300 hover:text-white">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                {/* Example post card - Collaboration */}
                <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-xl overflow-hidden">
                  <div className="p-6">
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="h-12 w-12 rounded-full overflow-hidden bg-slate-700">
                        <img 
                          src="https://randomuser.me/api/portraits/men/32.jpg" 
                          alt="User" 
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-medium text-white">Michael Chen</h3>
                        <p className="text-sm text-slate-400">Looking for collaborators • 1 day ago</p>
                      </div>
                    </div>
                    
                    <h2 className="text-xl font-bold text-white mb-2">Mobile App for Campus Events</h2>
                    <p className="text-slate-300 mb-4">
                      I'm building a mobile app to help students discover and RSVP to campus events. Looking for a UI/UX designer and a backend developer to join the team!
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="bg-slate-700/50 rounded-lg p-4">
                        <h4 className="font-medium text-white mb-2">UI/UX Designer</h4>
                        <p className="text-sm text-slate-300 mb-2">Required skills:</p>
                        <div className="flex flex-wrap gap-2">
                          <span className="bg-slate-600 text-slate-200 px-2 py-1 rounded text-xs">Figma</span>
                          <span className="bg-slate-600 text-slate-200 px-2 py-1 rounded text-xs">Mobile Design</span>
                          <span className="bg-slate-600 text-slate-200 px-2 py-1 rounded text-xs">Prototyping</span>
                        </div>
                      </div>
                      <div className="bg-slate-700/50 rounded-lg p-4">
                        <h4 className="font-medium text-white mb-2">Backend Developer</h4>
                        <p className="text-sm text-slate-300 mb-2">Required skills:</p>
                        <div className="flex flex-wrap gap-2">
                          <span className="bg-slate-600 text-slate-200 px-2 py-1 rounded text-xs">Node.js</span>
                          <span className="bg-slate-600 text-slate-200 px-2 py-1 rounded text-xs">MongoDB</span>
                          <span className="bg-slate-600 text-slate-200 px-2 py-1 rounded text-xs">API Development</span>
                        </div>
                      </div>
                    </div>
                    
                    <button className="btn-primary py-2 px-4 rounded-lg">
                      Apply to Collaborate
                    </button>
                  </div>
                  
                  <div className="bg-slate-700/30 px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center space-x-6">
                      <div className="flex items-center text-slate-300">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                        3 Applicants
                      </div>
                      <button className="flex items-center text-slate-300 hover:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        7 Comments
                      </button>
                    </div>
                    <button className="text-slate-300 hover:text-white">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Right sidebar */}
          <div className="md:w-1/4">
            {/* Suggested connections */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl mb-6">
              <h2 className="text-lg font-bold text-white mb-4">Suggested Connections</h2>
              
              <div className="space-y-4">
                {/* Connection suggestion 1 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full overflow-hidden bg-slate-700">
                      <img 
                        src="https://randomuser.me/api/portraits/women/68.jpg" 
                        alt="User" 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-medium text-white text-sm">Emma Wilson</h3>
                      <p className="text-xs text-slate-400">Computer Science • MIT</p>
                    </div>
                  </div>
                  <button className="text-primary-400 hover:text-primary-300 text-sm font-medium">
                    Follow
                  </button>
                </div>
                
                {/* Connection suggestion 2 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full overflow-hidden bg-slate-700">
                      <img 
                        src="https://randomuser.me/api/portraits/men/45.jpg" 
                        alt="User" 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-medium text-white text-sm">David Park</h3>
                      <p className="text-xs text-slate-400">Data Science • Stanford</p>
                    </div>
                  </div>
                  <button className="text-primary-400 hover:text-primary-300 text-sm font-medium">
                    Follow
                  </button>
                </div>
                
                {/* Connection suggestion 3 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full overflow-hidden bg-slate-700">
                      <img 
                        src="https://randomuser.me/api/portraits/women/33.jpg" 
                        alt="User" 
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <h3 className="font-medium text-white text-sm">Priya Sharma</h3>
                      <p className="text-xs text-slate-400">UI/UX Design • RISD</p>
                    </div>
                  </div>
                  <button className="text-primary-400 hover:text-primary-300 text-sm font-medium">
                    Follow
                  </button>
                </div>
              </div>
              
              <button className="w-full text-primary-400 hover:text-primary-300 text-sm font-medium mt-4">
                View More
              </button>
            </div>
            
            {/* Trending projects */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl mb-6">
              <h2 className="text-lg font-bold text-white mb-4">Trending Projects</h2>
              
              <div className="space-y-4">
                <a href="#" className="block hover:bg-slate-700/30 p-2 rounded-lg">
                  <h3 className="font-medium text-white text-sm">EcoTrack: Campus Sustainability</h3>
                  <p className="text-xs text-slate-400 mt-1">42 upvotes • 12 comments</p>
                </a>
                
                <a href="#" className="block hover:bg-slate-700/30 p-2 rounded-lg">
                  <h3 className="font-medium text-white text-sm">AR Campus Tour Guide</h3>
                  <p className="text-xs text-slate-400 mt-1">38 upvotes • 8 comments</p>
                </a>
                
                <a href="#" className="block hover:bg-slate-700/30 p-2 rounded-lg">
                  <h3 className="font-medium text-white text-sm">Student Mental Health App</h3>
                  <p className="text-xs text-slate-400 mt-1">31 upvotes • 15 comments</p>
                </a>
              </div>
              
              <button className="w-full text-primary-400 hover:text-primary-300 text-sm font-medium mt-4">
                Explore Projects
              </button>
            </div>
            
            {/* Upcoming events */}
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-white mb-4">Upcoming Events</h2>
              
              <div className="space-y-4">
                <div className="border-l-4 border-primary-500 pl-3">
                  <p className="text-xs text-primary-400 font-medium">TODAY • 3:00 PM</p>
                  <h3 className="font-medium text-white text-sm">Web Development Workshop</h3>
                  <p className="text-xs text-slate-400 mt-1">Virtual • 45 attending</p>
                </div>
                
                <div className="border-l-4 border-purple-500 pl-3">
                  <p className="text-xs text-purple-400 font-medium">TOMORROW • 5:30 PM</p>
                  <h3 className="font-medium text-white text-sm">AI Ethics Discussion Panel</h3>
                  <p className="text-xs text-slate-400 mt-1">Computer Science Building • 28 attending</p>
                </div>
                
                <div className="border-l-4 border-green-500 pl-3">
                  <p className="text-xs text-green-400 font-medium">FRI, JUN 24 • 1:00 PM</p>
                  <h3 className="font-medium text-white text-sm">Hackathon Kickoff</h3>
                  <p className="text-xs text-slate-400 mt-1">Student Union • 120 attending</p>
                </div>
              </div>
              
              <button className="w-full text-primary-400 hover:text-primary-300 text-sm font-medium mt-4">
                View All Events
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Feed;