import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import Project from '../../../models/Project';
import User from '../../../models/User';

export default async function handler(req, res) {
  const session = await getSession({ req });
  
  await dbConnect();
  
  // GET - Fetch all projects or filtered projects
  if (req.method === 'GET') {
    try {
      // Build query based on filters
      const query = {};
      
      // If user is not authenticated, only show public projects
      if (!session) {
        query.visibility = 'public';
      } else {
        // If user is authenticated, show public projects and projects from their institution
        // Also show private projects where they are the owner or collaborator
        const user = await User.findById(session.user.id);
        
        if (user) {
          query.$or = [
            { visibility: 'public' },
            { 
              visibility: 'institution', 
              userInstitution: user.institution 
            },
            { 
              visibility: 'private', 
              $or: [
                { user: user._id },
                { collaborators: user._id }
              ]
            }
          ];
        } else {
          query.visibility = 'public';
        }
      }
      
      // Apply additional filters from query parameters
      const { tag, type, search, user: userId } = req.query;
      
      if (tag) {
        query.tags = { $in: [tag] };
      }
      
      if (type && type !== 'all') {
        query.projectType = type;
      }
      
      if (search) {
        query.$or = query.$or || [];
        query.$or.push(
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { tags: { $in: [search] } }
        );
      }
      
      if (userId) {
        query.user = userId;
      }
      
      // Fetch projects with populated user data
      const projects = await Project.find(query)
        .populate('user', 'name email profilePicture')
        .sort({ createdAt: -1 })
        .limit(req.query.limit ? parseInt(req.query.limit) : 100);
      
      return res.status(200).json(projects);
    } catch (error) {
      console.error('Error fetching projects:', error);
      return res.status(500).json({ message: 'Error fetching projects', error: error.message });
    }
  }
  
  // POST - Create a new project
  if (req.method === 'POST') {
    // Check if user is authenticated
    if (!session) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    try {
      const { 
        title, 
        description, 
        tags, 
        projectType, 
        repositoryLink, 
        demoLink, 
        collaborators, 
        visibility 
      } = req.body;
      
      // Validate required fields
      if (!title || !description) {
        return res.status(400).json({ message: 'Title and description are required' });
      }
      
      // Create new project
      const project = await Project.create({
        title,
        description,
        tags: tags || [],
        projectType: projectType || 'academic',
        repositoryLink,
        demoLink,
        collaborators: collaborators || [],
        visibility: visibility || 'public',
        user: session.user.id,
        media: [],
        upvotes: [],
        comments: []
      });
      
      return res.status(201).json(project);
    } catch (error) {
      console.error('Error creating project:', error);
      return res.status(500).json({ message: 'Error creating project', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}