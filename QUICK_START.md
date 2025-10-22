# Quick Start - Deploy to AWS in 30 Minutes

## 🚀 Fast Track Deployment

### Step 1: Install Dependencies (2 min)
```powershell
npm install serverless-http
```

### Step 2: Setup MongoDB Atlas (5 min)
1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up/Login → Create FREE cluster (M0)
3. Choose AWS provider
4. Create database user (username + password)
5. Network Access → Add IP: `0.0.0.0/0`
6. Get connection string:
   - Click "Connect" → "Connect your application"
   - Copy: `mongodb+srv://user:pass@cluster.xxxxx.mongodb.net/birthday-wishes`

### Step 3: Build Lambda Package (3 min)
```powershell
# Build Lambda function
node build-lambda.js

# Create ZIP package
cd dist-lambda
Compress-Archive -Path * -DestinationPath ../lambda-package.zip
cd ..
```

### Step 4: Deploy Lambda + API Gateway (5 min)
1. Go to AWS Lambda Console
2. Create function → "Author from scratch"
   - Name: `birthday-wishes-api`
   - Runtime: Node.js 18.x
3. Upload `lambda-package.zip`
4. Configuration → Environment variables:
   - Key: `MONGODB_URI`
   - Value: Your MongoDB connection string
5. Configuration → General:
   - Timeout: 30 seconds
   - Memory: 512 MB

**Create API Gateway:**
1. Lambda → Configuration → Add trigger
2. Select "API Gateway"
3. Create new API → REST API
4. Security: Open
5. Click "Add"
6. **Copy the API endpoint URL** (e.g., `https://abc123.execute-api.us-east-1.amazonaws.com/default`)

### Step 5: Build & Deploy Frontend (5 min)

**Update API URL:**
1. Edit `.env.production`:
```
VITE_API_URL=https://abc123.execute-api.us-east-1.amazonaws.com/default
```

**Build:**
```powershell
npm run build
```

**Deploy to S3:**
```powershell
# Create bucket (use unique name)
aws s3 mb s3://birthday-wishes-YOUR-NAME-123

# Enable website hosting
aws s3 website s3://birthday-wishes-YOUR-NAME-123 --index-document index.html --error-document index.html

# Upload files
aws s3 sync dist/ s3://birthday-wishes-YOUR-NAME-123 --acl public-read

# Make bucket public
aws s3api put-bucket-policy --bucket birthday-wishes-YOUR-NAME-123 --policy '{
  "Version": "2012-10-17",
  "Statement": [{
    "Sid": "PublicReadGetObject",
    "Effect": "Allow",
    "Principal": "*",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::birthday-wishes-YOUR-NAME-123/*"
  }]
}'
```

**Your app is live!** 🎉
- URL: `http://birthday-wishes-YOUR-NAME-123.s3-website-us-east-1.amazonaws.com`

### Step 6: Setup CloudFront (Optional - 10 min for HTTPS)

1. Go to CloudFront Console → Create Distribution
2. Origin domain: Select your S3 bucket
3. Origin access: Public
4. Default root object: `index.html`
5. Error pages:
   - Error code: 403 → Response page: `/index.html` → Response code: 200
   - Error code: 404 → Response page: `/index.html` → Response code: 200
6. Create distribution
7. Wait 5-10 minutes for deployment
8. Access via: `https://d111111abcdef8.cloudfront.net`

### Step 7: Update CORS (5 min)

Update `lambda.ts` CORS settings:
```typescript
app.use(cors({
  origin: [
    'http://birthday-wishes-YOUR-NAME-123.s3-website-us-east-1.amazonaws.com',
    'https://d111111abcdef8.cloudfront.net' // Add CloudFront URL
  ]
}));
```

Rebuild and redeploy Lambda (steps 3-4).

---

## ✅ Done! Your app is now live on AWS!

**Total Cost:** FREE (with AWS Free Tier)

**What you deployed:**
- ✅ Frontend on S3
- ✅ Backend API on Lambda
- ✅ API Gateway for REST endpoints
- ✅ MongoDB Atlas for database
- ✅ (Optional) CloudFront for HTTPS + CDN

---

## 🔧 Common Issues

**CORS Error:**
- Update Lambda CORS to include your CloudFront/S3 URL
- Rebuild and redeploy Lambda

**Lambda Timeout:**
- Increase timeout to 30 seconds in Lambda settings

**MongoDB Connection Error:**
- Check MONGODB_URI environment variable
- Verify MongoDB Atlas allows IP `0.0.0.0/0`

**404 on React Routes:**
- Configure CloudFront error pages (see Step 6)

---

## 📊 Architecture You Just Built

```
User → CloudFront (CDN) → S3 (Frontend)
                       ↓
               API Gateway → Lambda (Backend) → MongoDB Atlas
```

- **S3**: Hosts your React app (static files)
- **CloudFront**: CDN for fast delivery + HTTPS
- **API Gateway**: REST API endpoints
- **Lambda**: Runs your Express backend serverlessly
- **MongoDB Atlas**: Cloud database

---

## 🎯 Next Steps

1. ✅ Custom domain (Route 53)
2. ✅ CI/CD with GitHub Actions
3. ✅ Monitoring with CloudWatch
4. ✅ WAF for security

See `AWS_DEPLOYMENT_GUIDE.md` for detailed instructions!
