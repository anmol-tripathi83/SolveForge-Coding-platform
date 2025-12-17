const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// schema to store all the attempts for particular probleb by the particualr user either it is failed soln or passed soln
const submissionSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  problemId: {
    type: Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  code: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true,
    enum: ['javascript', 'c++', 'java', 'python'] 
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'wrong', 'error', 'tle'],
    default: 'pending'
  },
  runtime: {
    type: Number,  // milliseconds
    default: 0
  },
  memory: {
    type: Number,  // kB
    default: 0
  },
  errorMessage: {
    type: String,
    default: ''
  },
  testCasesPassed: {
    type: Number,
    default: 0
  },
  testCasesTotal: {  // Recommended addition
    type: Number,
    default: 0
  }
}, { 
  timestamps: true
});

const Submission = mongoose.model("submissions", submissionSchema);

module.exports = Submission;