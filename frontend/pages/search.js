import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import Link from 'next/link';

const Search = () => {
  const router = useRouter();
  const { q, type } = router.query;
  
  const [searchQuery, setSearchQuery] = useState(q || '');
  const [searchType, setSearchType] = useState(type || 'all');
  const [results, setResults] = useState({ users: [], projects: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (q) {
      setSearchQuery(q);
      performSearch(q, type || 'all');
    }
  }, [q, type]);

  const performSearch = async (query, type = 'all') => {
    if (!query.trim()) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&type=${type}`);
      
      if (!response.ok) {
        throw new Error('Search failed');
      }
      
      const data = await response.json();
      setResults(data);
    } catch (err) {
      console.error('Error searching:', err);
      setError('Failed to perform search. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    
    if (!searchQuery.trim()) return;
    
    // Update URL with search parameters
    router.push({
      pathname: '/search',
      query: { 
        q: searchQuery,
        ...(searchType !== 'all' && { type: searchType })
      }
    }, undefined, { shallow: true });
    
    performSearch(searchQuery, searchType);
  };

  return (
    <Layout title="Search | StudyGig">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Search</h1>
          
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="flex-grow">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for projects, users, skills..."
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              />
            </div>
            
            <div className="sm:w-40">
              <select
                value={searchType}
                onChange={(e) => setSearchType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
              >
                <option value="all">All</option>
                <option value="users">Users</option>
                <option value="projects">Projects</option>
              </select>
            </div>
            
            <button
              type="submit"
              className="px-6 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Search
            </button>
          </form>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700 dark:text-red-200">{error}</p>
              </div>
            </div>
          </div>
        ) : q ? (
          <div>
            {/* Display search results based on type */}
            {(searchType === 'all' || searchType === 'users') && (
              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Users</h2>
                
                {results.users && results.users.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.users.map(user => (
                      <div key={user._id} className="bg-white dark:bg-gray-800 shadow overflow-hidden rounded-lg">
                        <div className="p-6">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-12 w-12">
                              <img 
                                className="h-12 w-12 rounded-full" 
                                src={user.profilePicture || '/images/default-avatar.png'} 
                                alt={user.name} 
                              />
                            </div>
                            <div className="ml-4">
                              <Link href={`/profile/${user._id}`}>
                                <a className="text-lg font-medium text-gray-900 dark:text-white hover:underline">
                                  {user.name}
                                </a>
                              </Link>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {user.institution || 'No institution'}
                              </p>
                            </div>
                          </div>
                          
                          {user.skills && user.skills.length > 0 && (
                            <div className="mt-4">
                              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Skills</p>
                              <div className="mt-2 flex flex-wrap gap-2">
                                {user.skills.slice(0, 5).map((skill, index) => (
                                  <span 
                                    key={index}
                                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                                  >
                                    {skill}
                                  </span>
                                ))}
                                {user.skills.length > 5 && (
                                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                                    +{user.skills.length - 5} more
                                  </span>
                                )}
                              </div>
                            </div>
                          )}
                          
                          <div className="mt-6">
                            <Link href={`/profile/${user._id}`}>
                              <a className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300">
                                View Profile
                              </a>
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">No users found matching your search.</p>
                )}
              </div>
            )}
            
            {(searchType === 'all' || searchType === 'projects') && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Projects</h2>
                
                {results.projects && results.projects.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.projects.map(project => (
                      <div key={project._id} className="bg-white dark:bg-gray-800 shadow overflow-hidden rounded-lg flex flex-col">
                        <div className="p-6 flex-grow">
                          <Link href={`/project/${project._id}`}>
                            <a className="block">
                              <h3 className="text-lg font-medium text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400">
                                {project.title}
                              </h3>
                            </a>
                          </Link>
                          
                          <div className="mt-2">
                            <Link href={`/profile/${project.user._id}`}>
                              <a className="flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
                                <img 
                                  src={project.user.profilePicture || '/images/default-avatar.png'} 
                                  alt={project.user.name} 
                                  className="h-5 w-5 rounded-full mr-2" 
                                />
                                {project.user.name}
                              </a>
                            </Link>
                          </div>
                          
                          <p className="mt-3 text-sm text-gray-600 dark:text-gray-300 line-clamp-3">
                            {project.description}
                          </p>
                          
                          {project.tags && project.tags.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {project.tags.slice(0, 3).map((tag, index) => (
                                <span 
                                  key={index}
                                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                                >
                                  {tag}
                                </span>
                              ))}
                              {project.tags.length > 3 && (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                                  +{project.tags.length - 3} more
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                        
                        <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-3 bg-gray-50 dark:bg-gray-750 flex justify-between items-center">
                          <div className="flex items-center space-x-4 text-sm">
                            <div className="flex items-center">
                              <svg className="h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                              </svg>
                              <span className="ml-1 text-gray-500 dark:text-gray-400">{project.upvotes?.length || 0}</span>
                            </div>
                            <div className="flex items-center">
                              <svg className="h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                              </svg>
                              <span className="ml-1 text-gray-500 dark:text-gray-400">{project.comments?.length || 0}</span>
                            </div>
                          </div>
                          
                          <Link href={`/project/${project._id}`}>
                            <a className="text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300">
                              View Project
                            </a>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 dark:text-gray-400">No projects found matching your search.</p>
                )}
              </div>
            )}
            
            {searchType === 'all' && results.users.length === 0 && results.projects.length === 0 && (
              <div className="text-center py-12">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">No results found</h3>
                <p className="mt-1 text-gray-500 dark:text-gray-400">We couldn't find anything matching your search.</p>
                <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">Try adjusting your search or filter to find what you're looking for.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">Search for something</h3>
            <p className="mt-1 text-gray-500 dark:text-gray-400">Enter a search term to find users, projects, and more.</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Search;