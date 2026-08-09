import express from 'express';
import path from 'path';
import fs from 'fs/promises';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const DATA_FILE = path.join(process.cwd(), 'data.json');

const defaultData = {
  adminUsername: 'acaadmin',
  adminPassword: 'hbdaca',
  greetings: [
    {
      id: 'default',
      name: 'My Special Person',
      password: '123',
      musicUrl: '',
      openingText: `For someone very special\n\nToday is a little reminder\nthat the world became a little brighter\nthe day you were born.\n\nAnd somehow, I feel lucky\nthat our paths crossed.\nSo, before anything else,\nI just want you to know\n\nYou are someone worth celebrating.\nNot just today, but every day.\n\nHappy Birthday. 🤍\n\nNow, let’s make this day a little more special for you.\n\n(Aca)`,
      contents: [
        {
          id: '1',
          type: 'text',
          content: 'Wishing you all the happiness in the world!',
          url: ''
        }
      ]
    }
  ]
};

// Helper to read data
async function getData() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // If file doesn't exist, create it with default data
    await fs.writeFile(DATA_FILE, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
}

// Helper to write data
async function writeData(data: any) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// API Routes
app.get('/api/config', async (req, res) => {
  res.json({ success: true });
});

app.post('/api/verify-friend', async (req, res) => {
  const { password } = req.body;
  const data = await getData();
  
  const greeting = data.greetings?.find((g: any) => g.password === password);
  if (greeting) {
    const publicGreeting = {
      id: greeting.id,
      name: greeting.name,
      openingText: greeting.openingText,
      contents: greeting.contents,
      musicUrl: greeting.musicUrl
    };
    res.json({ success: true, greeting: publicGreeting });
  } else {
    res.status(401).json({ success: false, message: 'Incorrect password' });
  }
});

app.post('/api/verify-admin', async (req, res) => {
  const { username, password } = req.body;
  const data = await getData();
  if (username === data.adminUsername && password === data.adminPassword) {
    res.json({ success: true });
  } else {
    res.status(401).json({ success: false, message: 'Incorrect admin credentials' });
  }
});

app.post('/api/admin/config', async (req, res) => {
  const { adminUsername, adminPassword, config } = req.body;
  const data = await getData();
  
  if (adminUsername !== data.adminUsername || adminPassword !== data.adminPassword) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  // Preserve admin credentials if not provided in update
  const newConfig = {
    adminUsername: config.adminUsername || data.adminUsername,
    adminPassword: config.adminPassword || data.adminPassword,
    greetings: config.greetings || []
  };

  await writeData(newConfig);
  res.json({ success: true, message: 'Configuration saved' });
});

app.get('/api/admin/full-config', async (req, res) => {
  const { username, password } = req.query;
  const data = await getData();
  
  if (username !== data.adminUsername || password !== data.adminPassword) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  
  res.json(data);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
