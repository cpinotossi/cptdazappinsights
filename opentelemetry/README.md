# OpenTelemetry Azure Application Insights Demo

A minimal Node.js Express application that sends OpenTelemetry telemetry to Azure Application Insights using `applicationinsights.json` configuration.

## Features

- 🚀 Simple Express.js server
- 📊 OpenTelemetry integration with Azure Application Insights
- 📝 Console logging for all HTTP requests and responses
- 🔍 **Detailed telemetry data logging** showing exactly what gets sent to Azure
- ⚙️ Configuration via `applicationinsights.json` file only
- 🔧 Minimal dependencies and setup

## Quick Start

1. **Install dependencies:**
   ~~~bash
   npm install
   ~~~

2. **Configure your connection string in `applicationinsights.json`:**
   ~~~json
   {
     "connectionString": "your-azure-application-insights-connection-string-here"
   }
   ~~~

3. **Run the application:**
   ~~~bash
   node app.js
   ~~~

## Configuration

The application loads the connection string from the `applicationinsights.json` file only.

## Usage

The server runs on `http://localhost:3000` with these endpoints:

- `GET /` - Welcome message with telemetry status
- `GET /api/test` - Test endpoint with sample data
- `GET /health` - Health check endpoint

## Testing

Test the application with curl or your browser:

~~~bash
# Test the root endpoint
curl http://localhost:3000/
http GET http://localhost:3000/

# Test the API endpoint  
curl http://localhost:3000/api/test
http GET http://localhost:3000/api/test

# Test the health endpoint
curl http://localhost:3000/health

# Test the malformed telemetry endpoint (sends bad data)
curl http://localhost:3000/api/malformed-telemetry
http GET http://localhost:3000/api/malformed-telemetry
~~~

## Console Output

All HTTP requests, responses, and telemetry data are logged to the console:

~~~text
✅ Loaded connection string from applicationinsights.json
🔄 Initializing Azure Monitor OpenTelemetry...
✅ Azure Monitor OpenTelemetry initialized
📊 Telemetry data will be logged to console and sent to Azure

🚀 Server is running on http://localhost:3000

[2025-08-13T21:29:10.970Z] � GET /
📋 Request headers: { ... }

📊 [TELEMETRY → AZURE] Request Data: {
  "type": "Request",
  "name": "GET /",
  "timestamp": "2025-08-13T21:29:10.970Z",
  "url": "http://localhost:3000/",
  "method": "GET",
  "traceId": "a894898af8e573929a939595d630c968",
  "spanId": "f4c333eb99118f09",
  "properties": { ... }
}

🏠 Processing root request

[2025-08-13T21:29:10.979Z] 📤 Response: 200 - 9ms
📋 Response headers: { ... }

📊 [TELEMETRY → AZURE] Response Data: {
  "type": "Request Completed",
  "timestamp": "2025-08-13T21:29:10.979Z",
  "duration": "9ms",
  "success": true,
  "resultCode": 200,
  "traceId": "a894898af8e573929a939595d630c968",
  "spanId": "f4c333eb99118f09",
  "properties": { ... }
}
~~~

## What Gets Sent to Azure

When configured, the following telemetry is automatically sent to Azure Application Insights:

- **HTTP Requests**: All incoming requests with timing, status codes, and URLs
- **Dependencies**: Outbound calls (if your app makes external requests)
- **Performance Counters**: Basic system metrics
- **Custom Events**: Any additional telemetry you add

### Telemetry Data Structure

The application logs the exact telemetry data being sent to Azure, including:

**Request Telemetry:**
- Request name, method, URL, timestamp
- User agent, trace ID, span ID
- Custom properties (path, query string, host)

**Response Telemetry:**
- Response status, duration, success indicator
- Response size, content type
- Trace/span correlation IDs
- Performance metrics

## Dependencies

- `express` - Web framework
- `@azure/monitor-opentelemetry` - Azure Monitor integration for OpenTelemetry


## Misc

### github

~~~powershell
# Create public github repository called cptdazappinsights
gh repo create cptdazappinsights --public
# init github repository
git init
# add remote origin
git remote add origin https://github.com/yourusername/cptdazappinsights.git
git remote -v
# add all files
git status
git add .
git commit -m "Initial commit opentelemetry app"
# push to github
git push -u origin main
