import { getSession } from 'next-auth/react';
import dbConnect from '../../../../lib/dbConnect';
import Project from '../../../../models/Project';
import mongoose from 'mongoose';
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
      multiples: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB
    });
    
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err);
      resolve({ fields, files });
    });
  });
};

// Helper function to save file
const saveFile = async (file, projectId) => {
  // Create uploads directory if it doesn't exist
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'projects', projectId);
  
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  
  // Generate unique filename
  const timestamp = new Date().getTime();
  const ext = path.extname(file.originalFilename || 'file');
  const filename = `${timestamp}${ext}`;
  
  // Read file from temp location
  const data = fs.readFileSync(file.filepath);
  
  // Write file to uploads directory
  fs.writeFileSync(path.join(uploadsDir, filename), data);
  
  // Delete temp file
  fs.unlinkSync(file.filepath);
  
  // Return relative URL to file
  return `/uploads/projects/${projectId}/${filename}`;
};

export default async function handler(req, res) {
  const session = await getSession({ req });
  const { id } = req.query;
  
  // Check if user is authenticated
  if (!session) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  // Validate project ID
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: 'Invalid project ID' });
  }
  
  await dbConnect();
  
  // POST - Upload media files
  if (req.method === 'POST') {
    try {
      const project = await Project.findById(id);
      
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      
      // Check if user is the owner of the project
      if (project.user.toString() !== session.user.id) {
        return res.status(403).json({ message: 'You do not have permission to update this project' });
      }
      
      // Parse form data
      const { files } = await parseForm(req);
      
      // Check if files were uploaded
      if (!files || Object.keys(files).length === 0) {
        return res.status(400).json({ message: 'No files uploaded' });
      }
      
      // Process each file
      const mediaFiles = Array.isArray(files.media) ? files.media : [files.media];
      
      // Limit the number of media files
      if (project.media.length + mediaFiles.length > 10) {
        return res.status(400).json({ message: 'Maximum of 10 media files allowed per project' });
      }
      
      // Save files and get URLs
      const mediaUrls = [];
      
      for (const file of mediaFiles) {
        const url = await saveFile(file, id);
        mediaUrls.push(url);
      }
      
      // Add media URLs to project
      project.media = [...project.media, ...mediaUrls];
      await project.save();
      
      return res.status(200).json({ message: 'Media uploaded successfully', media: mediaUrls });
    } catch (error) {
      console.error('Error uploading media:', error);
      return res.status(500).json({ message: 'Error uploading media', error: error.message });
    }
  }
  
  // Method not allowed
  return res.status(405).json({ message: 'Method not allowed' });
}