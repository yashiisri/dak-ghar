const Request = require('../models/Request');
const fs = require('fs');

function generateTrackingId() {
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `DG-${random}`;
}

exports.createRequest = async (req, res) => {
  try {
    const {
      title, description, pickup_location, destination
    } = req.body;

    const files = req.files || [];
    const filePaths = files.map(f => `/uploads/${f.filename}`);

    const trackingId = generateTrackingId();   // NEW

    const request = await Request.create({
      user: req.user._id,
      trackingId,   // NEW
      title,
      description,
      pickup_location,
      destination,
      export_docs: filePaths,
      tracking_updates: [
        { text: "Request submitted", date: new Date() }
      ]
    });

    res.json(request);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error creating request" });
  }
};

exports.getMyRequests = async (req,res) => {
  const requests = await Request.find({ user: req.user._id }).sort({createdAt:-1});
  res.json(requests);
};

exports.getAllRequests = async (req,res) => {
  // admin route
  const requests = await Request.find().populate('user','name email').sort({createdAt:-1});
  res.json(requests);
};

exports.getRequestById = async (req,res) => {
  const reqId = req.params.id;
  const request = await Request.findById(reqId).populate('user','name email');
  if (!request) return res.status(404).json({ message: 'Not found' });
  // allow access if owner or admin
  if (String(request.user._id) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden' });
  }
  res.json(request);
};

exports.updateStatus = async (req,res) => {
  // admin only
  const { status, updateText } = req.body;
  const id = req.params.id;
  const request = await Request.findById(id);
  if (!request) return res.status(404).json({ message: 'Not found' });
  request.status = status || request.status;
  if (updateText) request.tracking_updates.push({ text: updateText, date: new Date() });
  await request.save();
  res.json(request);
};
