const DisasterPost = require('../models/DisasterPost');

exports.createPost = async (req, res) => {
    try {
        const { disasterNote, disasterLocation, disasterType, createdBy } = req.body;
        const disasterImage = req.file ? req.file.filename : null;

        if (!disasterType || !disasterType.trim()) {
            return res.status(400).json({ message: 'Disaster type is required.' });
        }
        if (!createdBy || !createdBy.trim()) {
            return res.status(400).json({ message: 'createdBy (username) is required.' });
        }
        if (!disasterLocation || !disasterLocation.trim()) {
            return res.status(400).json({ message: 'Disaster location is required.' });
        }
        if (!disasterNote || !disasterNote.trim()) {
            return res.status(400).json({ message: 'Disaster note is required.' });
        }

        const newPost = await DisasterPost.create({
            disasterType: disasterType.trim(),
            disasterNote: disasterNote.trim(),
            disasterImage,
            disasterLocation: disasterLocation.trim(),
            createdBy: createdBy.trim(),
            archiveStatus: false
        });

        res.status(201).json({ 
            message: "Disaster post created successfully", 
            post: { 
                postID: newPost.postID, 
                disasterType: newPost.disasterType,
                disasterNote: newPost.disasterNote, 
                disasterLocation: newPost.disasterLocation,
                disasterImage: newPost.disasterImage,
                createdBy: newPost.createdBy,
                archiveStatus: newPost.archiveStatus
            } 
        });

    } catch (error) {
        console.error("Create Post Error:", error);
        if (error.status) {
            return res.status(error.status).json({ message: error.message });
        }
        res.status(500).json({ message: "Server error during post creation." });
    }
};

exports.view = async (req, res) => {
    try {
        const skip = Math.max(parseInt(req.query.skip || '0', 10), 0);
        const limit = Math.min(Math.max(parseInt(req.query.limit || '3', 10), 1), 50);

        const filter = { archiveStatus: false };
        
        const [items, total] = await Promise.all([
            DisasterPost.find(filter).sort({ _id: -1 }).skip(skip).limit(limit).lean({ virtuals: false }),
            DisasterPost.countDocuments(filter)
        ]);

        const posts = items.map(p => ({
            postID: p.postID,
            createdBy: p.createdBy,
            disasterType: p.disasterType,
            disasterLocation: p.disasterLocation,
            disasterNote: p.disasterNote,
            disasterImage: p.disasterImage,
            archiveStatus: p.archiveStatus
        }));

        res.status(200).json({ total, posts });
    } catch (error) {
        console.error('View Posts Error:', error);
        res.status(500).json({ message: 'Server error fetching posts.' });
    }
};

exports.myPosts = async (req, res) => {
    try {
        const { username } = req.query;
        if (!username) {
            return res.status(400).json({ message: 'username is required.' });
        }
        
        const filter = { createdBy: username };
        
        const [items, total] = await Promise.all([
            DisasterPost.find(filter).sort({ _id: -1 }).lean({ virtuals: false }),
            DisasterPost.countDocuments(filter)
        ]);
        
        const mapped = items.map(p => ({
            postID: p.postID,
            createdBy: p.createdBy,
            disasterType: p.disasterType,
            disasterLocation: p.disasterLocation,
            disasterNote: p.disasterNote,
            disasterImage: p.disasterImage,
            archiveStatus: p.archiveStatus
        }));
        
        res.status(200).json({ posts: mapped, total: mapped.length });
    } catch (error) {
        console.error('My Posts Error:', error);
        res.status(500).json({ message: 'Server error fetching your posts.' });
    }
};

exports.archivePost = async (req, res) => {
    try {
        const { postID } = req.body;
        if (!postID) {
            return res.status(400).json({ message: 'postID is required.' });
        }
        
        const post = await DisasterPost.findOne({ postID });
        if (!post) {
            return res.status(404).json({ message: 'Post not found.' });
        }
        
        post.archiveStatus = true;
        await post.save();
        
        res.status(200).json({ message: 'Post archived successfully.' });
    } catch (error) {
        console.error('Archive Post Error:', error);
        res.status(500).json({ message: 'Server error archiving post.' });
    }
};

exports.deletePost = async (req, res) => {
    try {
        const { postID } = req.params;
        if (!postID) {
            return res.status(400).json({ message: 'postID is required.' });
        }
        
        const post = await DisasterPost.findOne({ postID });
        if (!post) {
            return res.status(404).json({ message: 'Post not found.' });
        }
        
        await post.deleteOne();
        
        res.status(200).json({ message: 'Post deleted successfully.' });
    } catch (error) {
        console.error('Delete Post Error:', error);
        res.status(500).json({ message: 'Server error deleting post.' });
    }
};
