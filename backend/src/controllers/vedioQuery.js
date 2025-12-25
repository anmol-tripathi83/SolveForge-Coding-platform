const cloudinary = require('cloudinary').v2;
const Problem = require("../models/problem");
const SolutionVideo = require("../models/solutionVideo");

// comfig the cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const generateUploadSignature = async (req, res) => {
  try {
    const { problemId } = req.params;
    
    const userId = req.user._id;
    // Verify problem exists
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // Generate unique public_id for the video
    const timestamp = Math.round(new Date().getTime() / 1000);
    const publicId = `solveforge-solutions/${problemId}/${userId}_${timestamp}`;   // we can create public Id by own if you not create then clouidnary itself gave some random publicID
    
    // Upload parameters
    const uploadParams = {
        timestamp: timestamp,
        public_id: publicId,
    };

    // Generate signature
    const signature = cloudinary.utils.api_sign_request(
        uploadParams,
        process.env.CLOUDINARY_API_SECRET   // sign using private key
    );

    res.json({
        signature,
        timestamp, 
        public_id: publicId,   // folder name ish name ka hoga
        api_key: process.env.CLOUDINARY_API_KEY,   // public key to find corresponding private key in cloudinary to match the signature
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        upload_url: `https://api.cloudinary.com//v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/video/upload`,   // uploaded url
    });

    } catch (error) {
        console.error('Error generating upload signature:', error);
        res.status(500).json({ error: 'Failed to generate upload credentials' });
    }
};


const saveVideoMetadata = async (req, res) => {
  try {
    const { problemId, cloudinaryPublicId, secureUrl, duration } = req.body;

    const userId = req.user._id;

    // Verify the upload with Cloudinary
    const cloudinaryResource = await cloudinary.api.resource(
        cloudinaryPublicId,
        { resource_type: 'video' }
    );

    if (!cloudinaryResource) {
      return res.status(400).json({ error: 'Video not found on Cloudinary' });
    }

    // Check if video already exists for this problem and user
    const existingVideo = await SolutionVideo.findOne({
      problemId,
      userId,
      cloudinaryPublicId
    });

    if (existingVideo) {
      return res.status(409).json({ error: 'Video already exists' });
    }

    // generate the thumbnail url, similarly can generate the vedio and image url
    const thumbnailUrl = cloudinary.url(cloudinaryPublicId, {
      resource_type: 'video',
      transformation: [
        { width: 400, height: 225, crop: 'fill' },
        { quality: 'auto' },
        { fetch_format: 'auto' }, 
        { start_offset: 'auto' }  // Automatically selects the best frame
      ],
      format: 'jpg'
    });

    // Create video solution record
    const videoSolution = new SolutionVideo({
      problemId,
      userId,
      cloudinaryPublicId,
      secureUrl,
      duration: cloudinaryResource.duration || duration,
      thumbnailUrl
    });

    await videoSolution.save();


    res.status(201).json({
        message: 'Video solution saved successfully',
        videoSolution: {
            id: videoSolution._id,
            thumbnailUrl: videoSolution.thumbnailUrl,
            duration: videoSolution.duration,
            uploadedAt: videoSolution.createdAt
        }
    });

    } catch (error) {
            console.error('Error saving video metadata:', error);
            res.status(500).json({ error: 'Failed to save video metadata' });
    }
};


const deleteVideo = async (req, res) => {
  try {
    // delete on the basis of problemId because any problem have only max 1 vedio
    const { problemId } = req.params;

    const video = await SolutionVideo.findOneAndDelete({problemId: problemId});
    
    if (!video) {
        return res.status(404).json({ error: 'Video Not Found' });
    }

    await cloudinary.uploader.destroy(video.cloudinaryPublicId, { resource_type: 'video' , invalidate: true });

    res.json({ message: 'Video deleted successfully' });

  } catch (error) {
        console.error('Error deleting video:', error);
        res.status(500).json({ error: 'Failed to delete video' });
  }
};

module.exports = {generateUploadSignature, saveVideoMetadata, deleteVideo};