import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import ProjectCard from '../components/ProjectCard';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState({
    tag: '',
    sort: 'recent'
  });

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        
        // Build query string from filter
        const queryParams = new URLSearchParams();
        if (filter.tag) queryParams.append('tag', filter.tag);
        if (filter.sort) queryParams.append('sort', filter.sort);
        
        const queryString = queryParams.toString();
        const url = `/api/project${queryString ? `?${queryString}` : ''}`;
        
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error('Failed to fetch projects');
        }
        
        const data = await response.json();
        setProjects(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching projects:', err);
        setError('Failed to load projects. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchProjects();
  }, [filter]);
  
  const handleTagFilter = (tag) => {
    setFilter(prev => ({
      ...prev,
      tag: prev.tag === tag ? '' : tag
    }));
  };
  
  const handleSortChange = (e) => {
    setFilter(prev => ({
      ...prev,
      sort: e.target.value
    }));
  };
  
  // Mock tags for filter options
  const popularTags = ['Web Development', 'Mobile App', 'AI', 'UI/UX', 'Game Dev'];
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Head>
        <title>Projects | StudyGig</title>
        <meta name="description" content="Discover student projects" />
      </Head>
      
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Student Projects</h1>
        
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">Filter by tags:</h2>
              <div className="flex flex-wrap gap-2">
                {popularTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => handleTagFilter(tag)}
                    className={`px-3 py-1 rounded-full text-sm ${filter.tag === tag 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="w-full md:w-48">
              <label htmlFor="sort" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Sort by:
              </label>
              <select
                id="sort"
                value={filter.sort}
                onChange={handleSortChange}
                className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white py-2 px-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="recent">Most Recent</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>
        </div>
        
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : error ? (
          <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 p-4 rounded-md">
            {error}
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20">
            <h3 className="text-xl font-medium text-gray-700 dark:text-gray-300">No projects found</h3>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              {filter.tag ? `No projects with the tag "${filter.tag}"` : 'Try different filters or check back later'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Projects;