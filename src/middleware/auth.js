const crypto = require('crypto');
const users = require('../models/userModel');

const sessions = new Map();

function startSession(username) {
  const token = crypto.randomBytes(24).toString('hex');
  sessions.set(token, { username, expires: Date.now() + 12 * 36e5 });
  return token;
}
const endSession = token => sessions.delete(token);

// auth() = any logged in user, auth('admin') = only admin
const auth = (...roles) => (req, res, next) => {
  const token = /(?:^|; )sid=([a-f0-9]+)/.exec(req.headers.cookie || '')?.[1];
  const s = sessions.get(token);
  const user = s && s.expires > Date.now() && users.find(s.username);
  if (!user) return res.status(401).json({ error: 'Please log in' });
  if (roles.length && !roles.includes(user.role)) return res.status(403).json({ error: 'Not allowed for your role' });
  req.user = user;
  req.token = token;
  next();
};

module.exports = { auth, startSession, endSession };
