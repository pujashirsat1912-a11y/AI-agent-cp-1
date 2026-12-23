const crypto = require('crypto');
const { db } = require('./db');

const hashPw = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');
const build = (username, password, role, doctor = '') => {
  const salt = crypto.randomBytes(16).toString('hex');
  return { username, role, salt, hash: hashPw(password, salt), doctor };
};
const find = username => db.Users.find(u => u.username === username);

module.exports = {
  find,
  list: () => db.Users.map(u => ({ username: u.username, role: u.role })),
  create: (...args) => db.Users.push(build(...args)),
  checkPassword: (user, password) => hashPw(String(password), user.salt) === user.hash,
  setPassword: (user, password) => Object.assign(user, build(user.username, password, user.role, user.doctor))
};
