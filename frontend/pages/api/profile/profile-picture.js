import { getSession } from 'next-auth/react';
import dbConnect from '../../../lib/dbConnect';
import User from '../../../models/User';
import formidable from 'formidable';
import fs from 'fs';
import path from 'path';

// Disable the default body parser to handle form data
export const config = {
  api: {
    bodyParser: false,
  },
};

// Helper function to parse form data
const parseForm = (req) => {
  return new Promise((resolve, reject) => {
    const form = new formidable.IncomingForm({
      maxFileSize: 5 * 1024 * 1024, // 5MB
    });
    
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err);
      resolve({ fields, files });
    });
  });
};

// Helper function to save file
const saveFile = async (file, userId) => {
  // Create uploads directory if it doesn't exist
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'profiles');
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  // Generate unique filename
  const timestamp = new Date().getTime();
  const ext = path.extname(file.originalFilename || 'file');
  const filename = `${userId}_${timestamp}${ext}`;
  
  // Read file from temp location
  const data = fs.readFileSync(file.filepath);
  
  // Write file to uploads directory
  fs.writeFileSync(path.join(uploadsDir, filename), data);
  
  // Delete temp file
  fs.unlinkSync(file.filepath);
  
  // Return relative URL to file
  return `/uploads/profiles/${filename}`;
};

export default async function handler(req, res) {
  const session = await getSession({ req });
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  await dbConnect();
  
  // POST - Upload profile picture
  if (req.method === 'POST') {
    try {
      const user = await User.findById(session.user.id);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Parse form data
      const { files } = await parseForm(req);
      
      // Check if file was uploaded
      if (!files || !files.profilePicture) {
        return res.status(400).json({ message: 'No profile picture uploaded' });
      }
      
      // Save file and get URL
      const profilePictureUrl = await saveFile(files.profilePicture, session.user.id);
      
      // Update user profile picture
      user.profilePicture = profilePictureUrl;
      await user.save();
      
      return res.status(200).json({ 
        message: 'Profile picture uploaded successfully', 
        profilePicture: profilePictureUrl 
      });
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      return res.status(500).json({ message: 'Error uploading profile picture', error: error.message });
    }
  }
  
  // DELETE - Remove profile picture
  if (req.method === 'DELETE') {
    try {
      const user = await User.findById(session.user.id);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Check if user has a profile picture
      if (!user.profilePicture) {
        return res.status(400).json({ message: 'No profile picture to delete' });
      }
      
      // Get file path
      const filePath = path.join(process.cwd(), 'public', user.profilePicture);
      
      // Delete file if it exists
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      
      // Update user profile picture
      user.profilePicture = '';
      await user.save();
      
      return res.status(200).json({ message: 'Profile picture deleted successfully' });
    } catch (error) {
      console.error('Error deleting profile picture:', error);
      return res.status(500).json({ message: 'Error deleting profile picture', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}