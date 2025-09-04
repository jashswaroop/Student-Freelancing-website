const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CollaborationSchema = new Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  projectType: {
    type: String,
    required: true
  },
  creator: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  requiredRoles: [{
    role: String,
    skills: [String],
    filled: {
      type: Boolean,
      default: false
    },
    filledBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  techStack: [{
    type: String
  }],
  duration: {
    type: String
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Completed', 'Cancelled'],
    default: 'Open'
  },
  applicants: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    message: String,
    appliedRole: String,
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending'
    },
    date: {
      type: Date,
      default: Date.now
    }
  }],
  team: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  chatEnabled: {
    type: Boolean,
    default: true
  },
  chatLink: {
    type: String
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the updatedAt field on save
CollaborationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for applicant count
CollaborationSchema.virtual('applicantCount').get(function() {
  return this.applicants.length;
});

// Virtual for team size
CollaborationSchema.virtual('teamSize').get(function() {
  return this.team.length;
});

module.exports = mongoose.model('Collaboration', CollaborationSchema);