import { getSession } from 'next-auth/react';
import dbConnect from '../../../../lib/dbConnect';
import Project from '../../../../models/Project';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  const session = await getSession({ req });
  const { id } = req.query;
  
  // Validate project ID
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid project ID' });
  }
  
  await dbConnect();
  
  // GET - Fetch comments for a project
  if (req.method === 'GET') {
    try {
      const project = await Project.findById(id)
        .populate({
          path: 'comments.user',
          select: 'name email profilePicture'
        });
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Check visibility permissions
      if (project.visibility !== 'public') {
        // If not public, check if user is authenticated
        if (!session) {
          return res.status(403).json({ message: 'You do not have permission to view this project' });
        }
        
        // For private projects, check if user is the owner or a collaborator
        if (project.visibility === 'private') {
          if (
            project.user.toString() !== session.user.id &&
            !project.collaborators.some(collab => collab.toString() === session.user.id)
          ) {
            return res.status(403).json({ message: 'This is a private project' });
          }
        }
      }
      
      return res.status(200).json(project.comments);
    } catch (error) {
      console.error('Error fetching comments:', error);
      return res.status(500).json({ message: 'Error fetching comments', error: error.message });
    }
  }
  
  // POST - Add a comment
  if (req.method === 'POST') {
    // Check if user is authenticated
    if (!session) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    try {
      const { text } = req.body;
      
      if (!text || text.trim() === '') {
        return res.status(400).json({ message: 'Comment text is required' });
      }
      
      const project = await Project.findById(id);
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Create new comment
      const newComment = {
        _id: new mongoose.Types.ObjectId(),
        text,
        user: session.user.id,
        createdAt: new Date()
      };
      
      // Add comment to project
      project.comments.push(newComment);
      await project.save();
      
      // Populate user data for the new comment
      const populatedProject = await Project.findById(id).populate({
        path: 'comments.user',
        select: 'name email profilePicture',
        match: { _id: session.user.id }
      });
      
      const addedComment = populatedProject.comments.find(
        comment => comment._id.toString() === newComment._id.toString()
      );
      
      return res.status(201).json(addedComment);
    } catch (error) {
      console.error('Error adding comment:', error);
      return res.status(500).json({ message: 'Error adding comment', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}