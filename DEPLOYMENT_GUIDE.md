# AWS Deployment Guide - GiveItAway

This guide will help you deploy your GiveItAway application to AWS using the free tier.

## Architecture Overview

- **Frontend**: AWS Amplify (Free tier available)
- **Backend**: AWS Elastic Beanstalk (Free tier for first 12 months)
- **Database**: MongoDB Atlas (Free tier M0 cluster)
- **File Storage**: Cloudinary (Free tier available)

## Prerequisites

1. AWS Account (Free tier eligible)
2. MongoDB Atlas Account (Free tier)
3. Cloudinary Account (Free tier)
4. Git repository (GitHub recommended)
5. AWS CLI installed (optional, but recommended)

## Step 1: Set Up MongoDB Atlas (Free Tier)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Create a free account
3. Create a new cluster (M0 - Free tier)
4. Create a database user:
   - Go to Database Access → Add New Database User
   - Choose Password authentication
   - Save the username and password
5. Whitelist IP addresses:
   - Go to Network Access → Add IP Address
   - Click "Allow Access from Anywhere" (0.0.0.0/0) for development
6. Get your connection string:
   - Go to Clusters → Connect → Connect your application
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Example: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/giveitaway?retryWrites=true&w=majority`

## Step 2: Deploy Backend to AWS Elastic Beanstalk

### Option A: Using AWS Console (Easiest)

1. **Prepare your backend code:**
   ```bash
   cd server
   # Make sure all dependencies are in package.json
   ```

2. **Create a ZIP file:**
   - On Windows: Right-click the `server` folder → Send to → Compressed (zipped) folder
   - Name it `giveitaway-server.zip`
   - Make sure `.env` is NOT included in the ZIP

3. **Deploy via AWS Console:**
   - Go to [AWS Elastic Beanstalk Console](https://console.aws.amazon.com/elasticbeanstalk/)
   - Click "Create Application"
   - Application name: `giveitaway-backend`
   - Platform: Node.js
   - Platform branch: Node.js 18 running on 64bit Amazon Linux 2
   - Platform version: Latest
   - Click "Create application"

4. **Upload your code:**
   - Once the environment is created, click "Upload and deploy"
   - Select your `giveitaway-server.zip` file
   - Click "Deploy"

5. **Configure Environment Variables:**
   - Go to Configuration → Software → Environment properties
   - Add the following variables:
     ```
     JWT_SECRET=your_very_secure_random_string_here
     MONGODB_URI=your_mongodb_atlas_connection_string
     CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
     CLOUDINARY_API_KEY=your_cloudinary_api_key
     CLOUDINARY_API_SECRET=your_cloudinary_api_secret
     CLIENT_URL=https://your-amplify-app-url.amplifyapp.com
     NODE_ENV=production
     PORT=8080
     ```
   - Click "Apply"

6. **Get your backend URL:**
   - After deployment, you'll see your environment URL
   - Example: `http://giveitaway-backend.us-east-1.elasticbeanstalk.com`
   - Your API will be at: `http://giveitaway-backend.us-east-1.elasticbeanstalk.com/api`

### Option B: Using EB CLI (Advanced)

1. **Install EB CLI:**
   ```bash
   pip install awsebcli
   ```

2. **Initialize EB:**
   ```bash
   cd server
   eb init
   # Select your region
   # Select Node.js platform
   # Select Node.js 18
   ```

3. **Create environment:**
   ```bash
   eb create giveitaway-backend
   ```

4. **Set environment variables:**
   ```bash
   eb setenv JWT_SECRET=your_secret \
            MONGODB_URI=your_mongodb_uri \
            CLOUDINARY_CLOUD_NAME=your_cloud_name \
            CLOUDINARY_API_KEY=your_api_key \
            CLOUDINARY_API_SECRET=your_api_secret \
            CLIENT_URL=https://your-amplify-url.amplifyapp.com \
            NODE_ENV=production \
            PORT=8080
   ```

5. **Deploy:**
   ```bash
   eb deploy
   ```

## Step 3: Deploy Frontend to AWS Amplify

1. **Push your code to GitHub:**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Connect to AWS Amplify:**
   - Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify/)
   - Click "New app" → "Host web app"
   - Select GitHub (or your Git provider)
   - Authorize AWS Amplify to access your repository
   - Select your repository and branch (usually `main`)

3. **Configure Build Settings:**
   - Amplify should auto-detect the settings from `amplify.yml`
   - If not, use these build settings:
     ```yaml
     version: 1
     frontend:
       phases:
         preBuild:
           commands:
             - cd client
             - npm ci
         build:
           commands:
             - npm run build
       artifacts:
         baseDirectory: client/build
         files:
           - '**/*'
       cache:
         paths:
           - client/node_modules/**/*
     ```

4. **Add Environment Variables:**
   - In Amplify Console, go to App settings → Environment variables
   - Add:
     ```
     REACT_APP_API_URL=https://your-eb-url.elasticbeanstalk.com/api
     REACT_APP_MAPBOX_TOKEN=your_mapbox_token (if using maps)
     ```
   - Replace `your-eb-url` with your actual Elastic Beanstalk URL

5. **Deploy:**
   - Click "Save and deploy"
   - Wait for the build to complete (5-10 minutes)
   - Your app will be live at: `https://main.xxxxx.amplifyapp.com`

## Step 4: Update CORS and Socket.IO Configuration

1. **Update Backend CORS:**
   - Go back to Elastic Beanstalk
   - Update the `CLIENT_URL` environment variable with your Amplify URL
   - Redeploy if necessary

2. **Update Frontend API URL:**
   - In Amplify, update `REACT_APP_API_URL` with your backend URL
   - Redeploy the frontend

## Step 5: Configure Socket.IO for Production

Socket.IO might need additional configuration for AWS. Update your server code if you encounter WebSocket issues:

The server is already configured to use the `CLIENT_URL` environment variable for CORS, which should work with Amplify.

## Step 6: Set Up Custom Domain (Optional)

### For Amplify:
1. Go to Amplify Console → Domain management
2. Add your custom domain
3. Follow the DNS configuration instructions

### For Elastic Beanstalk:
1. Go to EC2 → Load Balancers
2. Find your Elastic Beanstalk load balancer
3. Request an SSL certificate in AWS Certificate Manager
4. Configure the load balancer to use HTTPS

## Troubleshooting

### Backend Issues:

1. **Application fails to start:**
   - Check CloudWatch Logs in Elastic Beanstalk
   - Verify all environment variables are set
   - Check MongoDB connection string

2. **File upload fails:**
   - Verify Cloudinary credentials
   - Check that `uploads` directory exists (EB creates it automatically)

3. **CORS errors:**
   - Verify `CLIENT_URL` matches your Amplify URL exactly
   - Check that credentials are enabled

### Frontend Issues:

1. **API calls fail:**
   - Verify `REACT_APP_API_URL` is set correctly
   - Check browser console for errors
   - Verify backend is running

2. **Build fails:**
   - Check build logs in Amplify Console
   - Verify all dependencies are in `package.json`
   - Check for TypeScript errors

## Cost Estimation (Free Tier)

- **AWS Amplify**: Free for 12 months (1000 build minutes/month, 5GB storage)
- **Elastic Beanstalk**: Free for 12 months (750 hours/month of t2.micro)
- **MongoDB Atlas**: Free forever (M0 cluster - 512MB storage)
- **Cloudinary**: Free tier (25GB storage, 25GB bandwidth/month)

**After free tier expires:**
- Amplify: ~$0.01 per build minute
- Elastic Beanstalk: ~$15/month for t2.micro
- MongoDB Atlas: Free tier continues
- Cloudinary: Free tier continues

## Security Best Practices

1. **Never commit `.env` files** - Already in `.gitignore`
2. **Use strong JWT secrets** - Generate with: `openssl rand -base64 32`
3. **Restrict MongoDB IP whitelist** - Add only necessary IPs
4. **Enable HTTPS** - Both Amplify and EB support HTTPS
5. **Regular updates** - Keep dependencies updated

## Monitoring

1. **CloudWatch Logs**: Monitor application logs
2. **Amplify Console**: Monitor frontend builds and deployments
3. **MongoDB Atlas**: Monitor database performance

## Next Steps

1. Set up automated deployments (CI/CD)
2. Configure custom domains
3. Set up monitoring and alerts
4. Implement backup strategies
5. Scale resources as needed

## Support

If you encounter issues:
1. Check AWS CloudWatch Logs
2. Check MongoDB Atlas logs
3. Review application logs
4. Check AWS service health dashboard

---

**Note**: The free tier is generous but has limits. Monitor your usage in the AWS Billing Console to avoid unexpected charges.

