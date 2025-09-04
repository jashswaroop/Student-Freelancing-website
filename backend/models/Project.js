/**
 * Project model for MVP
 * Simplified version that works with in-memory database
 */

class Project {
  constructor(data) {
    this._id = data._id;
    this.title = data.title;
    this.description = data.description;
    this.userId = data.userId; // Reference to the user who created the project
    this.institution = data.institution || '';
    this.projectType = data.projectType || 'personal';
    this.tags = data.tags || [];
    this.media = data.media || [];
    this.repositoryLink = data.repositoryLink || '';
    this.demoLink = data.demoLink || '';
    this.collaborators = data.collaborators || [];
    this.upvotes = data.upvotes || [];
    this.comments = data.comments || [];
    this.visibility = data.visibility || 'public';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  // Static methods to interact with the in-memory database
  static async create(projectData) {
    const { db } = require('../config/db');
    return db.create('projects', projectData);
  }

  static async findById(id) {
    const { db } = require('../config/db');
    return db.findById('projects', id);
  }

  static async findOne(query) {
    const { db } = require('../config/db');
    return db.findOne('projects', query);
  }

  static async find(query) {
    const { db } = require('../config/db');
    return db.find('projects', query);
  }

  static async findByIdAndUpdate(id, update) {
    const { db } = require('../config/db');
    return db.findByIdAndUpdate('projects', id, update);
  }

  static async findByIdAndDelete(id) {
    const { db } = require('../config/db');
    return db.findByIdAndDelete('projects', id);
  }
}

module.exports = Project;