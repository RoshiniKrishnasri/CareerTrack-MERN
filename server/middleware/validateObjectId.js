import mongoose from 'mongoose';

const OBJECT_ID_HEX_REGEX = /^[a-fA-F0-9]{24}$/;

/**
 * Validates that the `:id` route parameter is a valid 24-character hex MongoDB ObjectId.
 */
const validateObjectId = (req, res, next) => {
  const { id } = req.params;

  if (!id || !OBJECT_ID_HEX_REGEX.test(id) || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid application ID format.',
    });
  }

  return next();
};

export default validateObjectId;
