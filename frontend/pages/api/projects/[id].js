import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import Project from '../../../models/Project';
import User from '../../../models/User';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  const session = await getSession({ req });
  const { id } = req.query;
  
  // Validate project ID
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid project ID' });
  }
  
  await dbConnect();
  
  // GET - Fetch a single project
  if (req.method === 'GET') {
    try {
      const project = await Project.findById(id)
        .populate('user', 'name email profilePicture')
        .populate('collaborators', 'name email profilePicture');
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Check visibility permissions
      if (project.visibility !== 'public') {
        // If not public, check if user is authenticated
        if (!session) {
          return res.status(403).json({ message: 'You do not have permission to view this project' });
        }
        
        // For institution-only projects, check if user is from the same institution
        if (project.visibility === 'institution') {
          const user = await User.findById(session.user.id);
          
          if (!user || user.institution !== project.userInstitution) {
            return res.status(403).json({ message: 'This project is only visible to members of the same institution' });
          }
        }
        
        // For private projects, check if user is the owner or a collaborator
        if (project.visibility === 'private') {
          if (
            project.user._id.toString() !== session.user.id &&
            !project.collaborators.some(collab => collab._id.toString() === session.user.id)
          ) {
            return res.status(403).json({ message: 'This is a private project' });
          }
        }
      }
      
      return res.status(200).json(project);
    } catch (error) {
      console.error('Error fetching project:', error);
      return res.status(500).json({ message: 'Error fetching project', error: error.message });
    }
  }
  
  // PUT - Update a project
  if (req.method === 'PUT') {
    // Check if user is authenticated
    if (!session) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    try {
      const project = await Project.findById(id);
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Check if user is the owner of the project
      if (project.user.toString() !== session.user.id) {
        return res.status(403).json({ message: 'You do not have permission to update this project' });
      }
      
      const { 
        title, 
        description, 
        tags, 
        projectType, 
        repositoryLink, 
        demoLink, 
        collaborators, 
        visibility,
        mediaToDelete
      } = req.body;
      
      // Update project fields
      if (title) project.title = title;
      if (description) project.description = description;
      if (tags) project.tags = tags;
      if (projectType) project.projectType = projectType;
      if (repositoryLink !== undefined) project.repositoryLink = repositoryLink;
      if (demoLink !== undefined) project.demoLink = demoLink;
      if (collaborators) project.collaborators = collaborators;
      if (visibility) project.visibility = visibility;
      
      // Remove media files if specified
      if (mediaToDelete && mediaToDelete.length > 0) {
        project.media = project.media.filter(url => !mediaToDelete.includes(url));
        
        // Here you would also delete the actual files from your storage
        // This depends on your storage solution (e.g., local, S3, etc.)
        // For example, if using S3:
        // await Promise.all(mediaToDelete.map(url => deleteFromS3(url)));
      }
      
      await project.save();
      
      return res.status(200).json(project);
    } catch (error) {
      console.error('Error updating project:', error);
      return res.status(500).json({ message: 'Error updating project', error: error.message });
    }
  }
  
  // DELETE - Delete a project
  if (req.method === 'DELETE') {
    // Check if user is authenticated
    if (!session) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    try {
      const project = await Project.findById(id);
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Check if user is the owner of the project
      if (project.user.toString() !== session.user.id) {
        return res.status(403).json({ message: 'You do not have permission to delete this project' });
      }
      
      // Delete the project
      await Project.findByIdAndDelete(id);
      
      // Here you would also delete associated media files
      // This depends on your storage solution
      
      return res.status(200).json({ message: 'Project deleted successfully' });
    } catch (error) {
      console.error('Error deleting project:', error);
      return res.status(500).json({ message: 'Error deleting project', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}