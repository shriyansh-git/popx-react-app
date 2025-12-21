const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');
const verifyToken = require('../middleware/auth');

router.use(verifyToken);

router.get('/me', async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, email: true, plan: true, planActivatedAt: true }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user profile" });
  }
});

router.post('/upgrade', async (req, res) => {
  try {
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        plan: 'premium',
        planActivatedAt: new Date()
      },
      select: { id: true, email: true, plan: true, planActivatedAt: true }
    });
    res.json({ message: "Upgraded to Premium", user });
  } catch (error) {
    res.status(500).json({ error: "Failed to upgrade plan" });
  }
});

module.exports = router;
