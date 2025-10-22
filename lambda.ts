import serverless from 'serverless-http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();
const app = express();

const allowedOrigins = [
  'https://d3dem0bt7yghko.cloudfront.net',   
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      return callback(null, true);
    }
    callback(new Error('CORS not allowed'));
  },
  methods: ['GET','POST','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization']
}));

app.options('*', (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return res.sendStatus(204);
});

app.use(express.json());

// DynamoDB
const TABLE_NAME = process.env.DDB_TABLE_NAME || 'birthday_wishes';
const AWS_REGION = process.env.AWS_REGION || 'ap-south-1';
const DDB_ENDPOINT = process.env.DYNAMODB_ENDPOINT;

const ddbClient = new DynamoDBClient({
  region: AWS_REGION,
  ...(DDB_ENDPOINT ? { endpoint: DDB_ENDPOINT } : {}),
});

const ddb = DynamoDBDocumentClient.from(ddbClient, {
  marshallOptions: { removeUndefinedValues: true },
});

interface Wish {
  pk: string;
  created_at: string;
  id: string;
  name: string;
  message: string;
  photo_url?: string;
}

// Routes
app.get('/api/wishes', async (req, res) => {
  try {
    const cmd = new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'pk = :pk',
      ExpressionAttributeValues: { ':pk': 'WISH' },
      ScanIndexForward: false, 
      Limit: 100,
    });

    const data = await ddb.send(cmd);
    const wishes = data.Items || [];

    const formattedWishes = wishes.map((wish) => ({
      id: wish.id,
      name: wish.name,
      message: wish.message,
      photo_url: wish.photo_url,
      created_at: wish.created_at,
    }));

    res.json(formattedWishes);
  } catch (error) {
    console.error('Error fetching wishes:', error);
    res.status(500).json({ error: 'Failed to fetch wishes' });
  }
});

app.post('/api/wishes', async (req, res) => {
  try {
    const { name, message, photo_url } = req.body;

    if (!name || !message) {
      return res.status(400).json({ error: 'Name and message are required' });
    }

    if (message.length > 250) {
      return res.status(400).json({ error: 'Message must be 250 characters or less' });
    }

    const id = uuidv4();
    const created_at = new Date().toISOString();

    const newWish: Wish = {
      pk: 'WISH',
      created_at,
      id,
      name: name.trim(),
      message: message.trim(),
      photo_url: photo_url || undefined,
    };

    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: newWish }));

    res.status(201).json({
      id,
      name: newWish.name,
      message: newWish.message,
      photo_url: newWish.photo_url,
      created_at,
    });
  } catch (error) {
    console.error('Error adding wish:', error);
    res.status(500).json({ error: 'Failed to add wish' });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ status: 'unhealthy', error: 'Service unavailable' });
  }
});

// GET '/' -> list wishes
app.get('/', async (req, res) => {
  try {
    const cmd = new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'pk = :pk',
      ExpressionAttributeValues: { ':pk': 'WISH' },
      ScanIndexForward: false,
      Limit: 100,
    });

    const data = await ddb.send(cmd);
    const wishes = data.Items || [];

    const formattedWishes = wishes.map((wish) => ({
      id: wish.id,
      name: wish.name,
      message: wish.message,
      photo_url: wish.photo_url,
      created_at: wish.created_at,
    }));

    res.json(formattedWishes);
  } catch (error) {
    console.error('Error fetching wishes (root):', error);
    res.status(500).json({ error: 'Failed to fetch wishes' });
  }
});

// POST '/' -> create wish
app.post('/', async (req, res) => {
  try {
    const { name, message, photo_url } = req.body;

    if (!name || !message) {
      return res.status(400).json({ error: 'Name and message are required' });
    }

    if (message.length > 250) {
      return res.status(400).json({ error: 'Message must be 250 characters or less' });
    }

    const id = uuidv4();
    const created_at = new Date().toISOString();

    const newWish: Wish = {
      pk: 'WISH',
      created_at,
      id,
      name: name.trim(),
      message: message.trim(),
      photo_url: photo_url || undefined,
    };

    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: newWish }));

    res.status(201).json({
      id,
      name: newWish.name,
      message: newWish.message,
      photo_url: newWish.photo_url,
      created_at,
    });
  } catch (error) {
    console.error('Error adding wish (root):', error);
    res.status(500).json({ error: 'Failed to add wish' });
  }
});

// GET '/birthday-wishes-api' -> list wishes
app.get('/birthday-wishes-api', async (req, res) => {
  try {
    const cmd = new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: 'pk = :pk',
      ExpressionAttributeValues: { ':pk': 'WISH' },
      ScanIndexForward: false,
      Limit: 100,
    });

    const data = await ddb.send(cmd);
    const wishes = data.Items || [];

    const formattedWishes = wishes.map((wish) => ({
      id: wish.id,
      name: wish.name,
      message: wish.message,
      photo_url: wish.photo_url,
      created_at: wish.created_at,
    }));

    res.json(formattedWishes);
  } catch (error) {
    console.error('Error fetching wishes (resource alias):', error);
    res.status(500).json({ error: 'Failed to fetch wishes' });
  }
});

// POST '/birthday-wishes-api' -> create wish
app.post('/birthday-wishes-api', async (req, res) => {
  try {
    const { name, message, photo_url } = req.body;

    if (!name || !message) {
      return res.status(400).json({ error: 'Name and message are required' });
    }

    if (message.length > 250) {
      return res.status(400).json({ error: 'Message must be 250 characters or less' });
    }

    const id = uuidv4();
    const created_at = new Date().toISOString();

    const newWish: Wish = {
      pk: 'WISH',
      created_at,
      id,
      name: name.trim(),
      message: message.trim(),
      photo_url: photo_url || undefined,
    };

    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: newWish }));

    res.status(201).json({
      id,
      name: newWish.name,
      message: newWish.message,
      photo_url: newWish.photo_url,
      created_at,
    });
  } catch (error) {
    console.error('Error adding wish (resource alias):', error);
    res.status(500).json({ error: 'Failed to add wish' });
  }
});

export const handler = serverless(app);
