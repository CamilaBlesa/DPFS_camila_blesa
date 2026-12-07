const fs = require('fs');
const path = require('path');

const usersFilePath = path.join(__dirname, '..', 'data', 'users.json');

function toSafeUser(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

const User = {
  findAll() {
    const raw = fs.readFileSync(usersFilePath, 'utf-8');
    return JSON.parse(raw);
  },

  findByField(field, value) {
    const users = this.findAll();
    const target = String(value || '').trim().toLowerCase();
    return users.find((u) => String(u[field] || '').trim().toLowerCase() === target) || null;
  },

  findById(id) {
    const users = this.findAll();
    return users.find((u) => u.id === Number(id)) || null;
  },

  create(userData) {
    const users = this.findAll();
    const maxId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0);
    const newUser = {
      id: maxId + 1,
      ...userData,
    };
    users.push(newUser);
    fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2), 'utf-8');
    return newUser;
  },

  toSafeUser,
};

module.exports = User;
