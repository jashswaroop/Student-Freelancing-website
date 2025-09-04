import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import axios from 'axios';

const Projects = () => {
  const router = useRouter();
  const { data: session } = useSession();
  
  // State for projects and filters
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedSort, setSelectedSort] = useState('recent');
  const [selectedTags, setSelectedTags] = useState([]);
  const [popularTags, setPopularTags] = useState([]);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const projectsPerPage = 9;
  
  // Fetch projects on component mount
  useEffect(() => {
    fetchProjects();
  }, []);
  
  // Apply filters when filter states change
  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedType, selectedSort, selectedTags, projects]);
  
  const fetchProjects = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get('/api/projects', {
        headers: session?.user?.accessToken ? {
          Authorization: `Bearer ${session.user.accessToken}`
        } : {}
      });
      
      setProjects(response.data);
      
      // Extract and count tags for popular tags section
      const tagCounts = {};
      response.data.forEach(project => {
        if (project.tags && project.tags.length) {
          project.tags.forEach(tag => {
            tagCounts[tag] = (tagCounts[tag] || 0) + 1;
          });
        }
      });
      
      // Sort tags by count and take top 10
      const sortedTags = Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([tag]) => tag);
      
      setPopularTags(sortedTags);
      
    } catch (err) {
      console.error('Error fetching projects:', err);
      setError('Failed to load projects. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const applyFilters = () => {
    let result = [...projects];
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(project => 
        project.title.toLowerCase().includes(query) || 
        project.description.toLowerCase().includes(query)
      );
    }
    
    // Apply project type filter
    if (selectedType !== 'all') {
      result = result.filter(project => project.projectType === selectedType);
    }
    
    // Apply tag filters
    if (selectedTags.length > 0) {
      result = result.filter(project => 
        project.tags && selectedTags.some(tag => project.tags.includes(tag))
      );
    }
    
    // Apply sorting
    switch (selectedSort) {
      case 'recent':
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'popular':
        result.sort((a, b) => (b.upvotes?.length || 0) - (a.upvotes?.length || 0));
        break;
      case 'trending':
        // For trending, we could use a combination of recency and popularity
        // This is a simplified version
        result.sort((a, b) => {
          const aScore = (b.upvotes?.length || 0) + (new Date(b.createdAt).getTime() / 86400000);
          const bScore = (a.upvotes?.length || 0) + (new Date(a.createdAt).getTime() / 86400000);
          return aScore - bScore;
        });
        break;
      default:
        break;
    }
    
    setFilteredProjects(result);
    setCurrentPage(1); // Reset to first page when filters change
  };
  
  const handleTagToggle = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag) 
        : [...prev, tag]
    );
  };
  
  const clearFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSelectedSort('recent');
    setSelectedTags([]);
  };
  
  // Format date
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };
  
  // Pagination logic
  const indexOfLastProject = currentPage * projectsPerPage;
  const indexOfFirstProject = indexOfLastProject - projectsPerPage;
  const currentProjects = filteredProjects.slice(indexOfFirstProject, indexOfLastProject);
  const totalPages = Math.ceil(filteredProjects.length / projectsPerPage);
  
  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  
  return (
    <Layout title="Projects - StudentNet" description="Discover student projects across various disciplines and institutions">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Sidebar Filters */}
          <div className="md:w-1/4 lg:w-1/5">
            <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-5 shadow-xl sticky top-20">
              <h2 className="text-xl font-bold text-white mb-4">Filters</h2>
              
              {/* Search */}
              <div className="mb-4">
                <label htmlFor="search" className="block text-sm font-medium text-slate-300 mb-1">
                  Search
                </label>
                <input
                  type="text"
                  id="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects..."
                  className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                />
              </div>
              
              {/* Project Type */}
              <div className="mb-4">
                <label htmlFor="projectType" className="block text-sm font-medium text-slate-300 mb-1">
                  Project Type
                </label>
                <select
                  id="projectType"
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                >
                  <option value="all">All Types</option>
                  <option value="academic">Academic</option>
                  <option value="personal">Personal</option>
                  <option value="research">Research</option>
                  <option value="startup">Startup</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              {/* Sort By */}
              <div className="mb-4">
                <label htmlFor="sortBy" className="block text-sm font-medium text-slate-300 mb-1">
                  Sort By
                </label>
                <select
                  id="sortBy"
                  value={selectedSort}
                  onChange={(e) => setSelectedSort(e.target.value)}
                  className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5"
                >
                  <option value="recent">Most Recent</option>
                  <option value="popular">Most Popular</option>
                  <option value="trending">Trending</option>
                </select>
              </div>
              
              {/* Popular Tags */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-300 mb-1">
                  Popular Tags
                </label>
                <div className="flex flex-wrap gap-2">
                  {popularTags.map((tag, index) => (
                    <button
                      key={index}
                      onClick={() => handleTagToggle(tag)}
                      className={`text-xs px-2 py-1 rounded-full ${selectedTags.includes(tag) 
                        ? 'bg-primary-500 text-white' 
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
              
              {/* Clear Filters */}
              <button
                onClick={clearFilters}
                className="w-full bg-slate-700 hover:bg-slate-600 text-slate-300 font-medium rounded-lg text-sm px-4 py-2 mt-2"
              >
                Clear Filters
              </button>
              
              {/* Create Project Button (for authenticated users) */}
              {session && (
                <Link 
                  href="/projects/new"
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg text-sm px-4 py-2 mt-4 block text-center"
                >
                  Create New Project
                </Link>
              )}
            </div>
          </div>
          
          {/* Main Content */}
          <div className="md:w-3/4 lg:w-4/5">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-2xl md:text-3xl font-bold text-white">Projects</h1>
              <p className="text-slate-400">
                {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'} found
              </p>
            </div>
            
            {/* Error Message */}
            {error && (
              <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded-lg mb-6">
                {error}
                <button 
                  onClick={fetchProjects}
                  className="ml-4 underline hover:text-white"
                >
                  Try Again
                </button>
              </div>
            )}
            
            {/* Loading State */}
            {loading ? (
              <div className="flex justify-center items-center min-h-[40vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
              </div>
            ) : (
              <>
                {/* Projects Grid */}
                {currentProjects.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {currentProjects.map((project) => (
                      <div 
                        key={project._id} 
                        className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl overflow-hidden shadow-xl transition-transform hover:-translate-y-1 hover:shadow-2xl"
                      >
                        {/* Project Media (if available) */}
                        {project.media && project.media.length > 0 && (
                          <div className="aspect-video bg-slate-900 overflow-hidden">
                            {project.media[0].endsWith('.mp4') ? (
                              <div className="h-full w-full flex items-center justify-center bg-slate-900">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                            ) : (
                              <img 
                                src={project.media[0]} 
                                alt={project.title} 
                                className="h-full w-full object-cover"
                              />
                            )}
                          </div>
                        )}
                        
                        {/* Project Content */}
                        <div className="p-5">
                          <div className="flex justify-between items-start mb-2">
                            <h2 className="text-xl font-semibold text-white line-clamp-1">
                              <Link href={`/projects/${project._id}`} className="hover:text-primary-400">
                                {project.title}
                              </Link>
                            </h2>
                            <div className="flex items-center text-slate-400">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                              </svg>
                              <span>{project.upvotes?.length || 0}</span>
                            </div>
                          </div>
                          
                          <p className="text-slate-300 text-sm line-clamp-2 mb-3">
                            {project.description}
                          </p>
                          
                          {/* Project Tags */}
                          {project.tags && project.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {project.tags.slice(0, 3).map((tag, index) => (
                                <span 
                                  key={index} 
                                  className="bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full text-xs"
                                >
                                  #{tag}
                                </span>
                              ))}
                              {project.tags.length > 3 && (
                                <span className="text-slate-400 text-xs">+{project.tags.length - 3} more</span>
                              )}
                            </div>
                          )}
                          
                          {/* Project Footer */}
                          <div className="flex items-center justify-between mt-4 text-sm">
                            <div className="flex items-center">
                              <div className="h-6 w-6 rounded-full overflow-hidden bg-slate-700 mr-2">
                                {project.user?.profilePicture ? (
                                  <img 
                                    src={project.user.profilePicture} 
                                    alt={project.user.name} 
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 m-1 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                  </svg>
                                )}
                              </div>
                              <span className="text-slate-400">{project.user?.name || 'Unknown User'}</span>
                            </div>
                            <span className="text-slate-500">{formatDate(project.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 shadow-xl text-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-slate-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <h2 className="text-2xl font-bold text-white mb-2">No Projects Found</h2>
                    <p className="text-slate-300 mb-6">
                      {selectedTags.length > 0 || selectedType !== 'all' || searchQuery 
                        ? 'Try adjusting your filters to see more projects.'
                        : 'There are no projects available at the moment.'}
                    </p>
                    {session && (
                      <Link 
                        href="/projects/new"
                        className="bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg text-sm px-5 py-2.5"
                      >
                        Create the First Project
                      </Link>
                    )}
                  </div>
                )}
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-center mt-8">
                    <nav className="flex items-center space-x-2">
                      <button
                        onClick={() => paginate(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1 rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      
                      {[...Array(totalPages)].map((_, index) => {
                        const pageNumber = index + 1;
                        // Show current page, first, last, and one page before and after current
                        if (
                          pageNumber === 1 ||
                          pageNumber === totalPages ||
                          pageNumber === currentPage ||
                          pageNumber === currentPage - 1 ||
                          pageNumber === currentPage + 1
                        ) {
                          return (
                            <button
                              key={pageNumber}
                              onClick={() => paginate(pageNumber)}
                              className={`px-3 py-1 rounded-md ${currentPage === pageNumber 
                                ? 'bg-primary-600 text-white' 
                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`}
                            >
                              {pageNumber}
                            </button>
                          );
                        } else if (
                          (pageNumber === currentPage - 2 && currentPage > 3) ||
                          (pageNumber === currentPage + 2 && currentPage < totalPages - 2)
                        ) {
                          return <span key={pageNumber} className="text-slate-500">...</span>;
                        }
                        return null;
                      })}
                      
                      <button
                        onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1 rounded-md bg-slate-700 text-slate-300 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </nav>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Projects;