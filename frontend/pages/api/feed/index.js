import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import Project from '../../../models/Project';
import User from '../../../models/User';

export default async function handler(req, res) {
  const session = await getSession({ req });
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  await dbConnect();
  
  // GET - Fetch feed items
  if (req.method === 'GET') {
    try {
      const user = await User.findById(session.user.id);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Get filter and sort parameters
      const { filter, sort } = req.query;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;
      
      // Build query
      let query = {};
      
      // Filter by type
      if (filter === 'projects') {
        query.projectType = { $exists: true };
      } else if (filter === 'collaborations') {
        query.collaborators = { $exists: true, $ne: [] };
      } else if (filter === 'groups') {
        // For future implementation of groups
        query.groupId = { $exists: true };
      }
      
      // Get following users
      const followingIds = user.following;
      
      // Include projects from followed users and user's institution
      query.$or = [
        { user: { $in: followingIds } },
        { user: session.user.id },
        { 
          visibility: 'institution', 
          userInstitution: user.institution 
        },
        { visibility: 'public' }
      ];
      
      // Sort options
      let sortOption = { createdAt: -1 }; // Default: recent
      
      if (sort === 'popular') {
        sortOption = { 'upvotes.length': -1 };
      } else if (sort === 'trending') {
        // For trending, we could use a combination of recent and popular
        // This is a simplified version
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        
        query.createdAt = { $gte: oneWeekAgo };
        sortOption = { 'upvotes.length': -1, createdAt: -1 };
      }
      
      // Fetch projects
      const projects = await Project.find(query)
        .populate('user', 'name email profilePicture')
        .populate('collaborators', 'name email profilePicture')
        .sort(sortOption)
        .skip(skip)
        .limit(limit);
      
      // Get total count for pagination
      const total = await Project.countDocuments(query);
      
      // Get suggested connections
      const suggestedUsers = await User.find({
        _id: { $nin: [...followingIds, session.user.id] },
        institution: user.institution
      })
        .select('name email profilePicture bio')
        .limit(5);
      
      // Get trending projects
      const trendingProjects = await Project.find({
        visibility: 'public',
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      })
        .sort({ 'upvotes.length': -1 })
        .limit(3)
        .populate('user', 'name email profilePicture');
      
      return res.status(200).json({
        feed: projects,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit)
        },
        suggestions: {
          users: suggestedUsers,
          trendingProjects
        }
      });
    } catch (error) {
      console.error('Error fetching feed:', error);
      return res.status(500).json({ message: 'Error fetching feed', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}