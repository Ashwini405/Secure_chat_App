
import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const router = express.Router();

const users = [];

router.post('/register', async (req, res) => {
  const hash = await bcrypt.hash(req.body.password, 10);
  users.push({ email: req.body.email, password: hash });
  res.json({ message: 'Registered' });
});

router.post('/login', async (req, res) => {
  const user = users.find(u => u.email === req.body.email);
  if (!user) return res.sendStatus(401);

  const ok = await bcrypt.compare(req.body.password, user.password);
  if (!ok) return res.sendStatus(401);

  const accessToken = jwt.sign({ email: user.email }, process.env.ACCESS_SECRET, { expiresIn: '15m' });
  const refreshToken = jwt.sign({ email: user.email }, process.env.REFRESH_SECRET, { expiresIn: '7d' });

  res.json({ accessToken, refreshToken });
});

export default router;
