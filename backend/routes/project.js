const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   POST api/project
// @desc    Create a new project
// @access  Private
router.post('/', auth, async (req, res) => {
  const {
    title,
    description,
    tags,
    repositoryLink,
    demoLink,
    media,
    visibility
  } = req.body;
  
  try {
    // Validate required fields
    if (!title || !description) {
      return res.status(400).json({ msg: 'Title and description are required' });
    }
    
    // Get user info
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    
    // Create new project
    const project = await Project.create({
      title,
      description,
      userId: req.user.id,
      institution: user.institution,
      tags: tags || [],
      repositoryLink: repositoryLink || '',
      demoLink: demoLink || '',
      media: media || [],
      visibility: visibility || 'public',
      upvotes: [],
      comments: [],
      collaborators: []
    });
    
    res.status(201).json(project);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/project/:id
// @desc    Get a project by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ msg: 'Project not found' });
    }
    
    // Get project owner details
    const user = await User.findById(project.userId);
    if (!user) {
      return res.status(404).json({ msg: 'Project owner not found' });
    }
    
    // Create response with user details
    const projectResponse = {
      ...project,
      user: {
        id: user._id,
        name: user.name,
        institution: user.institution,
        profilePicture: user.profilePicture
      }
    };
    
    res.json(projectResponse);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/project
// @desc    Get all projects with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { tag, user, institution, sort } = req.query;
    
    let query = {};
    
    // Filter by tag
    if (tag) {
      query.tags = { $in: [tag] };
    }
    
    // Filter by user
    if (user) {
      query.userId = user;
    }
    
    // Filter by institution
    if (institution) {
      query.institution = institution;
    }
    
    // Only show public projects
    query.visibility = 'public';
    
    // Get projects
    let projects = await Project.find(query);
    
    // Sort projects
    if (sort === 'recent') {
      projects.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sort === 'popular') {
      projects.sort((a, b) => b.upvotes.length - a.upvotes.length);
    }
    
    // Get user details for each project
    const projectsWithUsers = await Promise.all(projects.map(async (project) => {
      const user = await User.findById(project.userId);
      return {
        ...project,
        user: user ? {
          id: user._id,
          name: user.name,
          institution: user.institution,
          profilePicture: user.profilePicture
        } : null
      };
    }));
    
    res.json(projectsWithUsers);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/project/:id
// @desc    Update a project
// @access  Private
router.put('/:id', auth, async (req, res) => {
  const {
    title,
    description,
    tags,
    repositoryLink,
    demoLink,
    media,
    visibility
  } = req.body;
  
  try {
    // Find project
    let project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ msg: 'Project not found' });
    }
    
    // Check ownership
    if (project.userId !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized to update this project' });
    }
    
    // Update project
    const updatedProject = await Project.findByIdAndUpdate(req.params.id, {
      title: title || project.title,
      description: description || project.description,
      tags: tags || project.tags,
      repositoryLink: repositoryLink || project.repositoryLink,
      demoLink: demoLink || project.demoLink,
      media: media || project.media,
      visibility: visibility || project.visibility,
      updatedAt: new Date()
    });
    
    res.json(updatedProject);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/project/:id
// @desc    Delete a project
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    // Find project
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ msg: 'Project not found' });
    }
    
    // Check ownership
    if (project.userId !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized to delete this project' });
    }
    
    // Delete project
    await Project.findByIdAndDelete(req.params.id);
    
    res.json({ msg: 'Project removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/project/:id/upvote
// @desc    Upvote a project
// @access  Private
router.post('/:id/upvote', auth, async (req, res) => {
  try {
    // Find project
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ msg: 'Project not found' });
    }
    
    // Check if already upvoted
    if (project.upvotes.includes(req.user.id)) {
      return res.status(400).json({ msg: 'Project already upvoted' });
    }
    
    // Add upvote
    await Project.findByIdAndUpdate(req.params.id, {
      upvotes: [...project.upvotes, req.user.id]
    });
    
    res.json({ msg: 'Project upvoted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/project/:id/upvote
// @desc    Remove upvote from a project
// @access  Private
router.delete('/:id/upvote', auth, async (req, res) => {
  try {
    // Find project
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ msg: 'Project not found' });
    }
    
    // Check if upvoted
    if (!project.upvotes.includes(req.user.id)) {
      return res.status(400).json({ msg: 'Project not upvoted yet' });
    }
    
    // Remove upvote
    await Project.findByIdAndUpdate(req.params.id, {
      upvotes: project.upvotes.filter(id => id !== req.user.id)
    });
    
    res.json({ msg: 'Project upvote removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/project/:id/comment
// @desc    Add a comment to a project
// @access  Private
router.post('/:id/comment', auth, async (req, res) => {
  const { text } = req.body;
  
  try {
    // Validate comment
    if (!text) {
      return res.status(400).json({ msg: 'Comment text is required' });
    }
    
    // Find project
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ msg: 'Project not found' });
    }
    
    // Get user info
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    
    // Create comment
    const comment = {
      id: Date.now().toString(),
      text,
      userId: req.user.id,
      userName: user.name,
      userProfilePicture: user.profilePicture,
      createdAt: new Date()
    };
    
    // Add comment to project
    await Project.findByIdAndUpdate(req.params.id, {
      comments: [...project.comments, comment]
    });
    
    res.status(201).json(comment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;