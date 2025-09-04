import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import User from '../../../models/User';

export default async function handler(req, res) {
  const session = await getSession({ req });
  
  await dbConnect();
  
  // GET - Fetch user profiles
  if (req.method === 'GET') {
    try {
      // Check if specific user ID is requested
      const { id } = req.query;
      
      if (id) {
        // Fetch specific user profile
        const user = await User.findById(id)
          .select('-password -__v')
          .populate('followers', 'name email profilePicture')
          .populate('following', 'name email profilePicture');
        
        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }
        
        // Check privacy settings
        if (!session && user.privacySettings?.profileVisibility === 'private') {
          return res.status(403).json({ message: 'This profile is private' });
        }
        
        return res.status(200).json(user);
      } else {
        // Fetch multiple users (with pagination)
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        
        // Apply filters
        const query = {};
        
        if (req.query.institution) {
          query.institution = req.query.institution;
        }
        
        if (req.query.program) {
          query.program = req.query.program;
        }
        
        if (req.query.skills) {
          const skills = req.query.skills.split(',');
          query.skills = { $in: skills };
        }
        
        if (req.query.search) {
          query.$or = [
            { name: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } },
            { bio: { $regex: req.query.search, $options: 'i' } }
          ];
        }
        
        // Only show public profiles to non-authenticated users
        if (!session) {
          query['privacySettings.profileVisibility'] = 'public';
        }
        
        const users = await User.find(query)
          .select('name email profilePicture institution program bio skills')
          .skip(skip)
          .limit(limit);
        
        const total = await User.countDocuments(query);
        
        return res.status(200).json({
          users,
          pagination: {
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
          }
        });
      }
    } catch (error) {
      console.error('Error fetching profiles:', error);
      return res.status(500).json({ message: 'Error fetching profiles', error: error.message });
    }
  }
  
  // PUT - Update user profile
  if (req.method === 'PUT') {
    // Check if user is authenticated
    if (!session) {
      return res.status(401).json({ message: 'Not authenticated' });
    }
    
    try {
      const user = await User.findById(session.user.id);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      const { 
        name, 
        bio, 
        institution, 
        program, 
        graduationYear, 
        skills, 
        interests, 
        socialLinks, 
        privacySettings 
      } = req.body;
      
      // Update user fields
      if (name) user.name = name;
      if (bio !== undefined) user.bio = bio;
      if (institution) user.institution = institution;
      if (program !== undefined) user.program = program;
      if (graduationYear) user.graduationYear = graduationYear;
      if (skills) user.skills = skills;
      if (interests) user.interests = interests;
      
      // Update social links
      if (socialLinks) {
        user.socialLinks = {
          ...user.socialLinks,
          ...socialLinks
        };
      }
      
      // Update privacy settings
      if (privacySettings) {
        user.privacySettings = {
          ...user.privacySettings,
          ...privacySettings
        };
      }
      
      // Save updated user
      await user.save();
      
      // Return updated user without sensitive information
      const updatedUser = await User.findById(session.user.id)
        .select('-password -__v');
      
      return res.status(200).json(updatedUser);
    } catch (error) {
      console.error('Error updating profile:', error);
      return res.status(500).json({ message: 'Error updating profile', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}