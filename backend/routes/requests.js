const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const multer = require('multer');
const path = require('path');
const { createRequest, getMyRequests, getAllRequests, getRequestById, updateStatus } = require('../controllers/requestController');

// multer setup
const storage = multer.diskStorage({
  destination: (req,file,cb) => cb(null, path.join(__dirname,'..','uploads')),
  filename: (req,file,cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

router.post('/', auth, upload.array('export_docs', 5), createRequest);
router.get('/me', auth, getMyRequests);
router.get('/:id', auth, getRequestById);
router.put('/:id/status', auth, updateStatus);
router.get('/', auth, getAllRequests); // admin can filter by role in front end
// TRACKING: find by tracking ID (public)
// routes/requests.js (or controller)
router.get('/track/:trackingId', async (req, res) => {
  try {
    const tId = req.params.trackingId?.trim();
    if (!tId) return res.status(400).json({ message: 'Tracking ID required' });
    // case-insensitive match
    const result = await Request.findOne({ trackingId: { $regex: `^${tId}$`, $options: 'i' } });
    if (!result) return res.status(404).json({ message: 'Invalid Tracking ID' });
    res.json(result);
  } catch (err) {
    console.error('Track error', err);
    res.status(500).json({ message: 'Server error' });
  }
});



module.exports = router;
