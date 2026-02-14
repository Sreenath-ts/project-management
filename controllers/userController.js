const User = require('../models/User');
const { sendSuccess, sendError } = require('../helpers/response');

// Get all members (for admin to assign to projects)
exports.getAllMembers = async (req, res) => {
  try {
    const members = await User.findMembers();
    sendSuccess(res, { members });
  } catch (error) {
    console.error('Get members error:', error);
    sendError(res, 'Error fetching members.', 500, error);
  }
};