const mongoose = require('mongoose');
const {Schema} = mongoose;

const userSchema = new Schema({
    firstName:{
        type: String,
        required: true,
        minLength:3,
        maxLength:20
    },
    lastName:{
        type:String,
        minLength:3,
        maxLength:20,
    },
    emailId:{
        type:String,
        required:true,
        unique:true,
        trim: true,
        lowercase:true,
        immutable: true,
    },
    age:{
        type:Number,
        min:6,
        max:80,
    },
    role:{
        type:String,
        enum:['user','admin'],
        default: 'user'
    },
    problemSolved:{   // doubt cleared: we store problemId not submissionId because submission Id will different at each submission even for the same problem
        type:[{
            type:Schema.Types.ObjectId,
            ref:'Problem',       // // IMP: it is model name which is inside bracket 
            unique: true
        }]
    },
    password:{
        type:String,
        required: true
    }
    },{
    timestamps:true
});

// findOneAndDelete attached to findByIdAndDelete and when it called then this post run will executed and deletes all submissions regarding that user
userSchema.post('findOneAndDelete', async function (userInfo) {   // when findByIdAndDelete delete the user then it returns the deleted user and that is here userInfo
    if (userInfo) {
      await mongoose.model('submission').deleteMany({ userId: userInfo._id });
    }
});

const User = mongoose.model("User",userSchema);   // modelname: 'User' and collection: users and User is just a JavaScript variable name

module.exports = User;
