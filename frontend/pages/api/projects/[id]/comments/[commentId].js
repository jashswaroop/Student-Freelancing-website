import { getSession } from 'next-auth/react';
import dbConnect from '../../../../../lib/dbConnect';
import Project from '../../../../../models/Project';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  const session = await getSession({ req });
  const { id, commentId } = req.query;
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  // Validate IDs
  if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(commentId)) {
    return res.status(400).json({ message: 'Invalid ID format' });
  }
  
  await dbConnect();
  
  // PUT - Update a comment
  if (req.method === 'PUT') {
    try {
      const { text } = req.body;
      
      if (!text || text.trim() === '') {
        return res.status(400).json({ message: 'Comment text is required' });
      }
      
      const project = await Project.findById(id);
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Find the comment
      const comment = project.comments.id(commentId);
      
      if (!comment) {
        return res.status(404).json({ message: 'Comment not found' });
      }
      
      // Check if user is the author of the comment
      if (comment.user.toString() !== session.user.id) {
        return res.status(403).json({ message: 'You do not have permission to update this comment' });
      }
      
      // Update comment
      comment.text = text;
      comment.updatedAt = new Date();
      
      await project.save();
      
      return res.status(200).json(comment);
    } catch (error) {
      console.error('Error updating comment:', error);
      return res.status(500).json({ message: 'Error updating comment', error: error.message });
    }
  }
  
  // DELETE - Delete a comment
  if (req.method === 'DELETE') {
    try {
      const project = await Project.findById(id);
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Find the comment
      const comment = project.comments.id(commentId);
      
      if (!comment) {
        return res.status(404).json({ message: 'Comment not found' });
      }
      
      // Check if user is the author of the comment or the project owner
      if (comment.user.toString() !== session.user.id && project.user.toString() !== session.user.id) {
        return res.status(403).json({ message: 'You do not have permission to delete this comment' });
      }
      
      // Remove comment
      comment.remove();
      await project.save();
      
      return res.status(200).json({ message: 'Comment deleted successfully' });
    } catch (error) {
      console.error('Error deleting comment:', error);
      return res.status(500).json({ message: 'Error deleting comment', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}