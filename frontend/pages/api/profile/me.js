import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import User from '../../../models/User';
import Project from '../../../models/Project';

export default async function handler(req, res) {
  const session = await getSession({ req });
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  await dbConnect();
  
  // GET - Fetch current user's profile
  if (req.method === 'GET') {
    try {
      const user = await User.findById(session.user.id)
        .select('-password -__v')
        .populate('followers', 'name email profilePicture')
        .populate('following', 'name email profilePicture');
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Get user's projects count
      const projectsCount = await Project.countDocuments({ user: session.user.id });
      
      // Get user's projects
      const projects = await Project.find({ user: session.user.id })
        .sort({ createdAt: -1 })
        .limit(5);
      
      return res.status(200).json({
        user,
        projectsCount,
        recentProjects: projects
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      return res.status(500).json({ message: 'Error fetching profile', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}