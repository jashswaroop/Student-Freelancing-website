const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');
const auth = require('../middleware/auth');

// @route   GET api/profile/me
// @desc    Get current user's profile
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    
    // Don't send password
    const userResponse = { ...user };
    delete userResponse.password;
    
    res.json(userResponse);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/profile/:id
// @desc    Get profile by user ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    
    // Don't send password
    const userResponse = { ...user };
    delete userResponse.password;
    
    res.json(userResponse);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   PUT api/profile
// @desc    Update user profile
// @access  Private
router.put('/', auth, async (req, res) => {
  const {
    name,
    institution,
    program,
    skills,
    bio,
    profilePicture,
    graduationYear,
    socialLinks,
    privacySettings
  } = req.body;
  
  try {
    // Find user
    let user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({ msg: 'User not found' });
    }
    
    // Update fields
    const updatedUser = await User.findByIdAndUpdate(req.user.id, {
      name: name || user.name,
      institution: institution || user.institution,
      program: program || user.program,
      skills: skills || user.skills,
      bio: bio || user.bio,
      profilePicture: profilePicture || user.profilePicture,
      graduationYear: graduationYear || user.graduationYear,
      socialLinks: socialLinks || user.socialLinks,
      privacySettings: privacySettings || user.privacySettings,
      updatedAt: new Date()
    });
    
    // Don't send password
    const userResponse = { ...updatedUser };
    delete userResponse.password;
    
    res.json(userResponse);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   GET api/profile
// @desc    Get all profiles
// @access  Public
router.get('/', async (req, res) => {
  try {
    const users = await User.find({});
    
    // Remove passwords from response
    const usersResponse = users.map(user => {
      const userObj = { ...user };
      delete userObj.password;
      return userObj;
    });
    
    res.json(usersResponse);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   POST api/profile/follow/:id
// @desc    Follow a user
// @access  Private
router.post('/follow/:id', auth, async (req, res) => {
  try {
    // Check if user exists
    const userToFollow = await User.findById(req.params.id);
    if (!userToFollow) {
      return res.status(404).json({ msg: 'User not found' });
    }
    
    // Check if already following
    const currentUser = await User.findById(req.user.id);
    if (currentUser.following.includes(req.params.id)) {
      return res.status(400).json({ msg: 'Already following this user' });
    }
    
    // Add to following list
    await User.findByIdAndUpdate(req.user.id, {
      following: [...currentUser.following, req.params.id]
    });
    
    // Add to followers list of the other user
    await User.findByIdAndUpdate(req.params.id, {
      followers: [...userToFollow.followers, req.user.id]
    });
    
    res.json({ msg: 'User followed successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

// @route   DELETE api/profile/follow/:id
// @desc    Unfollow a user
// @access  Private
router.delete('/follow/:id', auth, async (req, res) => {
  try {
    // Check if user exists
    const userToUnfollow = await User.findById(req.params.id);
    if (!userToUnfollow) {
      return res.status(404).json({ msg: 'User not found' });
    }
    
    // Check if following
    const currentUser = await User.findById(req.user.id);
    if (!currentUser.following.includes(req.params.id)) {
      return res.status(400).json({ msg: 'Not following this user' });
    }
    
    // Remove from following list
    await User.findByIdAndUpdate(req.user.id, {
      following: currentUser.following.filter(id => id !== req.params.id)
    });
    
    // Remove from followers list of the other user
    await User.findByIdAndUpdate(req.params.id, {
      followers: userToUnfollow.followers.filter(id => id !== req.user.id)
    });
    
    res.json({ msg: 'User unfollowed successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;