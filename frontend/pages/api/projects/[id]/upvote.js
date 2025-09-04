import { getSession } from 'next-auth/react';
import dbConnect from '../../../../lib/dbConnect';
import Project from '../../../../models/Project';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  const session = await getSession({ req });
  const { id } = req.query;
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  // Validate project ID
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid project ID' });
  }
  
  await dbConnect();
  
  // POST - Add upvote
  if (req.method === 'POST') {
    try {
      const project = await Project.findById(id);
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Check if user has already upvoted
      if (project.upvotes.includes(session.user.id)) {
        return res.status(400).json({ message: 'You have already upvoted this project' });
      }
      
      // Add upvote
      project.upvotes.push(session.user.id);
      await project.save();
      
      return res.status(200).json({ message: 'Upvote added successfully' });
    } catch (error) {
      console.error('Error adding upvote:', error);
      return res.status(500).json({ message: 'Error adding upvote', error: error.message });
    }
  }
  
  // DELETE - Remove upvote
  if (req.method === 'DELETE') {
    try {
      const project = await Project.findById(id);
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Check if user has upvoted
      if (!project.upvotes.includes(session.user.id)) {
        return res.status(400).json({ message: 'You have not upvoted this project' });
      }
      
      // Remove upvote
      project.upvotes = project.upvotes.filter(
        userId => userId.toString() !== session.user.id
      );
      
      await project.save();
      
      return res.status(200).json({ message: 'Upvote removed successfully' });
    } catch (error) {
      console.error('Error removing upvote:', error);
      return res.status(500).json({ message: 'Error removing upvote', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}