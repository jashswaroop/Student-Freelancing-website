import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import User from '../../../models/User';
import mongoose from 'mongoose';

export default async function handler(req, res) {
  const session = await getSession({ req });
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  await dbConnect();
  
  // POST - Follow a user
  if (req.method === 'POST') {
    try {
      const { userId } = req.body;
      
      if (!userId) {
        return res.status(400).json({ message: 'User ID is required' });
      }
      
      // Validate user ID
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ message: 'Invalid user ID' });
      }
      
      // Check if trying to follow self
      if (userId === session.user.id) {
        return res.status(400).json({ message: 'You cannot follow yourself' });
      }
      
      // Find current user and target user
      const currentUser = await User.findById(session.user.id);
      const targetUser = await User.findById(userId);
      
      if (!currentUser || !targetUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if already following
      if (currentUser.following.includes(userId)) {
        return res.status(400).json({ message: 'You are already following this user' });
      }
      
      // Add to following list
      currentUser.following.push(userId);
      await currentUser.save();
      
      // Add to followers list
      targetUser.followers.push(session.user.id);
      await targetUser.save();
      
      return res.status(200).json({ message: 'User followed successfully' });
    } catch (error) {
      console.error('Error following user:', error);
      return res.status(500).json({ message: 'Error following user', error: error.message });
    }
  }
  
  // DELETE - Unfollow a user
  if (req.method === 'DELETE') {
    try {
      const { userId } = req.query;
      
      if (!userId) {
        return res.status(400).json({ message: 'User ID is required' });
      }
      
      // Validate user ID
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).json({ message: 'Invalid user ID' });
      }
      
      // Find current user and target user
      const currentUser = await User.findById(session.user.id);
      const targetUser = await User.findById(userId);
      
      if (!currentUser || !targetUser) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if not following
      if (!currentUser.following.includes(userId)) {
        return res.status(400).json({ message: 'You are not following this user' });
      }
      
      // Remove from following list
      currentUser.following = currentUser.following.filter(
        id => id.toString() !== userId
      );
      await currentUser.save();
      
      // Remove from followers list
      targetUser.followers = targetUser.followers.filter(
        id => id.toString() !== session.user.id
      );
      await targetUser.save();
      
      return res.status(200).json({ message: 'User unfollowed successfully' });
    } catch (error) {
      console.error('Error unfollowing user:', error);
      return res.status(500).json({ message: 'Error unfollowing user', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}