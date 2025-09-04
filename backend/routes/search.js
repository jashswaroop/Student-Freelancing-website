const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');

// @route   GET api/search
// @desc    Search for users and projects
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { q, type = 'all' } = req.query;
    
    if (!q) {
      return res.status(400).json({ msg: 'Search query is required' });
    }
    
    const searchResults = { users: [], projects: [] };
    const searchRegex = new RegExp(q, 'i');
    
    // Search for users if type is 'all' or 'users'
    if (type === 'all' || type === 'users') {
      const users = await User.find({});
      
      // Filter users based on search query
      searchResults.users = users.filter(user => {
        return (
          searchRegex.test(user.name) ||
          searchRegex.test(user.bio) ||
          searchRegex.test(user.institution) ||
          (user.skills && user.skills.some(skill => searchRegex.test(skill))) ||
          (user.interests && user.interests.some(interest => searchRegex.test(interest)))
        );
      }).map(user => {
        // Remove sensitive information
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
    }
    
    // Search for projects if type is 'all' or 'projects'
    if (type === 'all' || type === 'projects') {
      const projects = await Project.find({});
      
      // Filter projects based on search query
      searchResults.projects = projects.filter(project => {
        return (
          searchRegex.test(project.title) ||
          searchRegex.test(project.description) ||
          (project.tags && project.tags.some(tag => searchRegex.test(tag)))
        );
      });
      
      // Populate user information for each project
      for (let i = 0; i < searchResults.projects.length; i++) {
        const project = searchResults.projects[i];
        const user = await User.findById(project.userId);
        
        if (user) {
          // Remove sensitive information
          const { password, ...userWithoutPassword } = user;
          searchResults.projects[i] = {
            ...project,
            user: userWithoutPassword
          };
        }
      }
    }
    
    res.json(searchResults);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;