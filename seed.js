require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const User = require('./src/models/userModel');
const Item = require('./src/models/itemModel');
const ArchiveItem = require('./src/models/archiveItemModel');
const { randomInt } = require('crypto');

mongoose.connect(process.env.CONNECTION_STRING, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const db = mongoose.connection;
db.once('open', async () => {
  console.log('MongoDB connected');

  await Promise.all([
    mongoose.connection.collection('users').deleteMany({}),
    mongoose.connection.collection('items').deleteMany({}),
    mongoose.connection.collection('archiveitems').deleteMany({})
  ]);

  const hash = async password => await bcrypt.hash(password, 10);

  const [admin, manager, barista] = await User.insertMany([
    {
      username: 'admin',
      name: 'admin user',
      email: 'admin@rice.edu',
      role: 'admin',
      password: await hash('Test1234!')
    },
    {
      username: 'manager',
      name: 'manager user',
      email: 'manager@rice.edu',
      role: 'manager',
      password: await hash('Test1234!')
    },
    {
      username: 'barista',
      name: 'barista user',
      email: 'barista@rice.edu',
      role: 'barista',
      password: await hash('Test1234!')
    }
  ]);

  const csv = fs.readFileSync('./Inventory Tracker (Nomin _ Emma) - Inventory_Tracker.csv', 'utf-8');
  const rows = csv.split('\n').slice(1).filter(Boolean);

  const formatStatus = s => {
    const lower = s.toLowerCase();
    if (lower.includes('in stock')) return 'in stock';
    if (lower.includes('re-purchase')) return 're-stock needed';
    if (lower.includes('pending')) return 'pending delivery';
    return 'in stock';
  };

  const inferType = name => {
    const lower = name.toLowerCase();
    if (['hello panda', 'buldak', 'pocky', 'indomea', 'shin', 'seaweed'].some(snack => lower.includes(snack))) return 'snacks';
    if (['taro', 'butterfly pea', 'golden tea', 'thai tea', 'jasmine tea leaves'].some(t => lower.includes(t))) return 'tea';
    if (lower.includes('jelly')) return 'jelly';
    if (lower.includes('boba')) return 'boba';
    if (lower.includes('powder')) return 'powder';
    if (lower.includes('creamer')) return 'creamer';
    if (lower.includes('sugar')) return 'sugar';
    if (['rainbow jelly'].includes(name.toLowerCase())) return 'syrup';
    if (['shin ramen', 'shin noodles'].includes(name.toLowerCase())) return 'snacks';
    if (['gloves', 'cups', 'napkins', 'ops'].some(op => lower.includes(op))) return 'ops';
    return 'syrup';
  };

  const comments = [
    'boba almost out',
    'running low on straws',
    'restocked yesterday',
    'ordered extras just in case',
    'all good now',
    'delayed shipment expected soon'
  ];

  const getDate = (monthRange = [1, 4]) => {
    const m = randomInt(monthRange[0], monthRange[1] + 1);
    const d = randomInt(1, 28);
    const hour = randomInt(16, 23); // 4pm–11pm
    const minute = randomInt(0, 60);
    const second = randomInt(0, 60);
    const millisecond = randomInt(0, 1000);
    return new Date(2025, m - 1, d, hour, minute, second, millisecond);
  };

  const activeItems = [];
  const archiveItems = [];

  for (const line of rows) {
    const parts = line.split(',');
    const name = parts[1]?.trim();
    const store = parts[2]?.trim().toLowerCase();
    const stock = parseInt(parts[4]) || 5;
    const threshold = parseInt(parts[5]) || 3;
    const status = formatStatus(parts[6]?.trim() || '');
    const type = inferType(name);

    const initialStock = Math.max(0, stock - randomInt(2, 6));
    const updatedAt = getDate();

    const history = [
      {
        user: manager._id,
        field: 'stock',
        oldValue: initialStock,
        newValue: stock,
        date: getDate()
      },
      {
        user: barista._id,
        field: 'status',
        oldValue: status === 'in stock' ? 're-stock needed' : 'in stock',
        newValue: status,
        date: getDate()
      }
    ];

    const notes = [];
    if (Math.random() < 0.5) {
      const noteDate = getDate();
      const originalNote = {
        _id: new mongoose.Types.ObjectId(),
        user: barista._id,
        content: comments[randomInt(0, comments.length)],
        date: noteDate
      };
      notes.push(originalNote);

      if (Math.random() < 0.5) {
        history.push({
          user: barista._id,
          field: 'notes',
          oldValue: originalNote.content,
          newValue: 'updated note content',
          date: getDate()
        });
        originalNote.content = 'updated note content';
      } else {
        notes.pop();
        history.push({
          user: admin._id,
          field: 'notes',
          oldValue: `${barista.name} said "${originalNote.content}"`,
          newValue: null,
          date: getDate()
        });
      }
    }

    const baseDoc = {
      name,
      type,
      stock,
      threshold,
      status,
      store,
      notes,
      history,
      dateUpdated: updatedAt
    };

    if (name.toLowerCase().includes('coconut creamer') || name.toLowerCase().includes('lychee jelly')) {
      archiveItems.push({
        ...baseDoc,
        originalId: new mongoose.Types.ObjectId(),
        deletedBy: admin._id,
        deletedAt: getDate()
      });
    } else {
      activeItems.push(baseDoc);
    }
  }

  await Item.insertMany(activeItems);
  await ArchiveItem.insertMany(archiveItems);

  console.log('Full inventory seeded with archived items and simulated note edits/deletions.');
  mongoose.connection.close();
});
