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
    enum: ['javascript', 'cpp', 'java', 'python'] 
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'wrong', 'error', 'tle', 'compile time error', 'run time error'],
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

// creating indexing for userId and probemId to fetch the result fast using it.
// Added adv is that we can apply query efficietly for userId as well not for problemId(efficietly)
// for eg: if we apply indexing for a,b,c: then we can apply query efficiently for (a,b,c), (a,b), (a).
submissionSchema.index({userId:1 , problemId:1});    // 1 means for ascending and -1 for descending

const Submission = mongoose.model("Submission", submissionSchema);

module.exports = Submission;