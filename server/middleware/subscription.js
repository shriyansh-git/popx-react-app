const prisma = require('../prismaClient');

const checkNoteLimit = async (req, res, next) => {
  try {
    if (req.user.plan === 'premium') {
      return next();
    }

    const noteCount = await prisma.note.count({
      where: { userId: req.user.id }
    });

    if (noteCount >= 5) {
      return res.status(403).json({ error: "Upgrade to Premium to access this feature" });
    }

    next();
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

const canDeleteNote = (req, res, next) => {
  if (req.user.plan === 'premium') {
    return next();
  }
  res.status(403).json({ error: "Upgrade to Premium to access this feature" });
};

module.exports = {
  checkNoteLimit,
  canDeleteNote
};
