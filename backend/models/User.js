/**
 * User model for MVP
 * Simplified version that works with in-memory database
 */

class User {
  constructor(data) {
    this._id = data._id;
    this.name = data.name;
    this.email = data.email;
    this.password = data.password; // Should be hashed in production
    this.profilePicture = data.profilePicture || null;
    this.bio = data.bio || '';
    this.institution = data.institution || '';
    this.program = data.program || '';
    this.graduationYear = data.graduationYear || null;
    this.skills = data.skills || [];
    this.interests = data.interests || [];
    this.socialLinks = data.socialLinks || {
      github: '',
      linkedin: '',
      portfolio: ''
    };
    this.privacySettings = data.privacySettings || {
      showEmail: false,
      showProjects: true,
      showSkills: true
    };
    this.notificationPreferences = data.notificationPreferences || {
      emailNotifications: true,
      projectUpdates: true,
      newFollowers: true,
      messages: true,
      collaborationRequests: true
    };
    this.followers = data.followers || [];
    this.following = data.following || [];
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  // Static methods to interact with the in-memory database
  static async create(userData) {
    const { db } = require('../config/db');
    return db.create('users', userData);
  }

  static async findById(id) {
    const { db } = require('../config/db');
    return db.findById('users', id);
  }

  static async findOne(query) {
    const { db } = require('../config/db');
    return db.findOne('users', query);
  }

  static async find(query) {
    const { db } = require('../config/db');
    return db.find('users', query);
  }

  static async findByIdAndUpdate(id, update) {
    const { db } = require('../config/db');
    return db.findByIdAndUpdate('users', id, update);
  }

  static async findByIdAndDelete(id) {
    const { db } = require('../config/db');
    return db.findByIdAndDelete('users', id);
  }
}

module.exports = User;