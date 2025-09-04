import dbConnect from '../../../lib/dbConnect';
import User from '../../../models/User';
import bcrypt from 'bcryptjs';

export default async function handler(req, res) {
  await dbConnect();
  
  // POST - Register new user
  if (req.method === 'POST') {
    try {
      const { name, email, password, institution } = req.body;
      
      // Validate required fields
      if (!name || !email || !password) {
        return res.status(400).json({ message: 'Name, email, and password are required' });
      }
      
      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Invalid email format' });
      }
      
      // Validate password length
      if (password.length < 8) {
        return res.status(400).json({ message: 'Password must be at least 8 characters long' });
      }
      
      // Check if email already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      // Create new user
      const user = await User.create({
        name,
        email,
        password: hashedPassword,
        institution,
        profileCompleted: false,
        profilePicture: '',
        bio: '',
        skills: [],
        interests: [],
        followers: [],
        following: [],
        socialLinks: {},
        privacySettings: {
          profileVisibility: 'public',
          emailVisibility: 'followers',
          projectsVisibility: 'public'
        }
      });
      
      // Return user data without password
      const userData = {
        id: user._id,
        name: user.name,
        email: user.email,
        institution: user.institution,
        profileCompleted: user.profileCompleted
      };
      
      return res.status(201).json({
        message: 'User registered successfully',
        user: userData
      });
    } catch (error) {
      console.error('Error registering user:', error);
      return res.status(500).json({ message: 'Error registering user', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}