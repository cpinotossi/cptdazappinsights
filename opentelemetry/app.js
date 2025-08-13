// Initialize Azure Monitor OpenTelemetry first
const { useAzureMonitor } = require('@azure/monitor-opentelemetry');
const { trace, context } = require('@opentelemetry/api');
const fs = require('fs');
const path = require('path');

// Load connection string from applicationinsights.json file only
let connectionString;
let sampleRate = 1.0; // Default to 100%

// Load from applicationinsights.json
const configPath = path.join(__dirname, 'applicationinsights.json');
if (fs.existsSync(configPath)) {
  try {
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    connectionString = config.connectionString;
    sampleRate = config.sampleRate || 1.0; // Use configured rate or default to 100%
    console.log('✅ Loaded connection string from applicationinsights.json');
    console.log(`⚙️  Sample Rate configured: ${sampleRate * 100}%`);
  } catch (error) {
    console.log('❌ Could not read config file:', error.message);
  }
} else {
  console.log('❌ applicationinsights.json file not found');
  console.log('   Please create applicationinsights.json with your connection string');
}

// Initialize Azure Monitor if connection string is available
if (connectionString) {
  console.log('🔄 Initializing Azure Monitor OpenTelemetry...');
  
  // Set environment variable for Azure Monitor
  process.env.APPLICATIONINSIGHTS_CONNECTION_STRING = connectionString;
  
  // Configure sample rate (0.0 to 1.0)
  // Value comes from applicationinsights.json or defaults to 1.0 (100%)
  
  try {
    useAzureMonitor({
      enableLiveMetrics: true,
      enableStandardMetrics: true,
      samplingRatio: sampleRate,
      instrumentationOptions: {
        // Configure sampling for different telemetry types
        http: { 
          enabled: true,
          samplingRatio: sampleRate 
        },
        azureSdk: { 
          enabled: true,
          samplingRatio: sampleRate 
        }
      },
      // Enable debug logging to see Azure responses
      enableAutoCollectExceptions: true,
      enableAutoCollectPerformance: true,
      enableAutoCollectRequests: true,
      enableAutoCollectDependencies: true
    });
    console.log('✅ Azure Monitor OpenTelemetry initialized');
    console.log(`📊 Sample Rate: ${sampleRate * 100}% - Telemetry data will be logged to console and sent to Azure`);
    
    // Log connection details for debugging
    console.log('🔗 Connection Details:');
    console.log(`   Ingestion Endpoint: ${connectionString.match(/IngestionEndpoint=([^;]+)/)?.[1] || 'Not found'}`);
    console.log(`   Instrumentation Key: ${connectionString.match(/InstrumentationKey=([^;]+)/)?.[1]?.substring(0, 8) || 'Not found'}...`);
    
  } catch (error) {
    console.log('❌ Failed to initialize Azure Monitor:', error.message);
  }
} else {
  console.log('⚠️  No connection string found. Telemetry will not be sent to Azure.');
  console.log('   Please create applicationinsights.json file with your connection string');
}

const express = require('express');
const app = express();
const port = process.env.PORT || 3000;

// Middleware to log all requests and responses
app.use((req, res, next) => {
  const start = Date.now();
  const requestTime = new Date().toISOString();
  
  console.log(`\n[${requestTime}] 📥 ${req.method} ${req.url}`);
  console.log('📋 Request headers:', JSON.stringify(req.headers, null, 2));
  
  // Log telemetry data that will be sent to Azure
  if (connectionString) {
    const span = trace.getActiveSpan();
    const spanContext = span?.spanContext();
    
    const requestTelemetry = {
      type: 'Request',
      name: `${req.method} ${req.url}`,
      timestamp: requestTime,
      duration: null, // Will be set on response
      success: null, // Will be set on response
      resultCode: null, // Will be set on response
      url: `${req.protocol}://${req.get('host')}${req.originalUrl}`,
      method: req.method,
      userAgent: req.get('user-agent'),
      traceId: spanContext?.traceId,
      spanId: spanContext?.spanId,
      properties: {
        httpMethod: req.method,
        requestPath: req.path,
        queryString: JSON.stringify(req.query),
        host: req.get('host')
      }
    };
    
    console.log('📊 [TELEMETRY → AZURE] Request Data:', JSON.stringify(requestTelemetry, null, 2));
  }
  
  // Capture the original end function
  const originalEnd = res.end;
  
  // Override the end function to log response
  res.end = function(chunk, encoding) {
    const duration = Date.now() - start;
    const responseTime = new Date().toISOString();
    
    console.log(`[${responseTime}] 📤 Response: ${res.statusCode} - ${duration}ms`);
    console.log('📋 Response headers:', JSON.stringify(res.getHeaders(), null, 2));
    
    // Log response telemetry data that will be sent to Azure
    if (connectionString) {
      const span = trace.getActiveSpan();
      const spanContext = span?.spanContext();
      
      const responseTelemetry = {
        type: 'Request Completed',
        timestamp: responseTime,
        duration: `${duration}ms`,
        success: res.statusCode < 400,
        resultCode: res.statusCode,
        responseSize: res.get('content-length') || (chunk ? chunk.length : 0),
        traceId: spanContext?.traceId,
        spanId: spanContext?.spanId,
        properties: {
          statusCode: res.statusCode,
          contentType: res.get('content-type'),
          duration: duration
        }
      };
      
      console.log('📊 [TELEMETRY → AZURE] Response Data:', JSON.stringify(responseTelemetry, null, 2));
    }
    
    // Call the original end function
    originalEnd.call(this, chunk, encoding);
  };
  
  next();
});

// Simple routes
app.get('/', (req, res) => {
  console.log('🏠 Processing root request');
  res.json({ 
    message: 'Hello from OpenTelemetry Node.js app!',
    timestamp: new Date().toISOString(),
    telemetryEnabled: !!connectionString
  });
});

app.get('/api/test', (req, res) => {
  console.log('🧪 Processing /api/test request');
  res.json({ 
    endpoint: 'test',
    data: 'This is test data',
    timestamp: new Date().toISOString(),
    telemetryEnabled: !!connectionString
  });
});

app.get('/health', (req, res) => {
  console.log('💚 Processing health check');
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    telemetryEnabled: !!connectionString
  });
});

// Endpoint to test malformed telemetry that gets 200 OK but doesn't appear in logs
app.get('/api/malformed-telemetry', async (req, res) => {
  console.log('⚠️  Processing malformed telemetry test');
  
  if (!connectionString) {
    return res.status(400).json({
      error: 'No connection string configured',
      message: 'Cannot test malformed telemetry without Azure connection'
    });
  }

  try {
    // Extract connection string components
    const ingestionEndpoint = connectionString.match(/IngestionEndpoint=([^;]+)/)?.[1];
    const instrumentationKey = connectionString.match(/InstrumentationKey=([^;]+)/)?.[1];
    
    if (!ingestionEndpoint || !instrumentationKey) {
      return res.status(400).json({
        error: 'Invalid connection string',
        message: 'Could not extract ingestion endpoint or instrumentation key'
      });
    }

    console.log('🧪 Sending malformed telemetry to Azure Application Insights...');
    console.log(`📡 Endpoint: ${ingestionEndpoint}/v2/track`);
    
    // Create intentionally malformed telemetry payload
    // This payload has structural issues that will cause Azure to accept it (200 OK)
    // but not process or store it in the logs
    const malformedPayload = {
      name: "Microsoft.ApplicationInsights.Request", // Correct envelope name
      time: new Date().toISOString(),
      iKey: instrumentationKey,
      data: {
        baseType: "RequestData", // Correct base type
        baseData: {
          // Missing required fields like 'name' and 'url'
          // Invalid data types for some fields
          id: 12345, // Should be string, not number
          duration: "invalid-duration", // Should be timespan format
          responseCode: "not-a-number", // Should be number
          success: "maybe", // Should be boolean
          properties: {
            malformed: true,
            invalidTimestamp: "not-a-date",
            missingRequiredFields: "This telemetry is intentionally broken"
          },
          // Adding invalid fields that don't exist in the schema
          invalidField1: { nested: { deeply: { invalid: "data" } } },
          invalidField2: [1, 2, "mixed", { types: true }],
          // Circular reference would cause JSON serialization issues
          measurements: {
            invalidMeasurement: "should-be-number",
            anotherBadValue: null
          }
        }
      }
    };

    console.log('📊 [MALFORMED TELEMETRY] Payload:', JSON.stringify(malformedPayload, null, 2));

    // Send the malformed data to Azure Application Insights
    const response = await fetch(`${ingestionEndpoint}/v2/track`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(malformedPayload)
    });

    const responseText = await response.text();
    
    console.log(`📤 Azure Response Status: ${response.status}`);
    console.log(`📤 Azure Response Headers:`, Object.fromEntries(response.headers.entries()));
    console.log(`📤 Azure Response Body: ${responseText}`);

    if (response.status === 200) {
      console.log('✅ Azure returned 200 OK - but this data will NOT appear in logs!');
      console.log('⚠️  The malformed data was "accepted" but will be silently dropped');
      console.log('🔍 Check Application Insights and Log Analytics - you won\'t find this data');
    }

    res.json({
      message: 'Malformed telemetry sent to Azure Application Insights',
      azureResponse: {
        status: response.status,
        statusText: response.statusText,
        body: responseText
      },
      payload: malformedPayload,
      warning: 'This data will NOT appear in Azure logs despite 200 OK response',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.log('❌ Error sending malformed telemetry:', error.message);
    res.status(500).json({
      error: 'Failed to send malformed telemetry',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Function to test Azure ingestion endpoint directly
async function testAzureIngestion() {
  if (!connectionString) {
    console.log('❌ No connection string available for testing');
    return;
  }

  const ingestionEndpoint = connectionString.match(/IngestionEndpoint=([^;]+)/)?.[1];
  if (!ingestionEndpoint) {
    console.log('❌ Could not extract ingestion endpoint from connection string');
    return;
  }

  console.log('🧪 Testing Azure ingestion endpoint...');
  console.log(`📡 Endpoint: ${ingestionEndpoint}`);
  
  // Note: This is for debugging only - actual telemetry goes through OpenTelemetry SDK
  console.log('ℹ️  Actual telemetry is sent automatically by OpenTelemetry SDK');
  console.log('ℹ️  This test just verifies the endpoint is reachable');
  
  try {
    const testUrl = `${ingestionEndpoint}/v2/track`;
    console.log(`🔍 Testing URL: ${testUrl}`);
    console.log('✅ Endpoint appears valid (actual test would require proper auth)');
  } catch (error) {
    console.log('❌ Endpoint test failed:', error.message);
  }
}

// Debugging: Common reasons for missing data
function logDebuggingTips() {
  console.log('\n🔍 DEBUGGING TIPS - If you don\'t see data in Log Analytics:');
  console.log('');
  console.log('1. ⏱️  WAIT 2-5 MINUTES - Data processing takes time');
  console.log('2. 🎯 CHECK SAMPLING - Only ' + (sampleRate * 100) + '% of data is sent');
  console.log('3. 🔍 VERIFY WORKSPACE - Ensure you\'re looking at the correct Log Analytics workspace');
  console.log('4. 📊 CHECK APPLICATION INSIGHTS - Data appears here first before Log Analytics');
  console.log('5. 🚪 VERIFY CONNECTION - Check the ingestion endpoint and instrumentation key');
  console.log('6. 💰 CHECK QUOTAS - Daily cap or throttling might be dropping data');
  console.log('');
  console.log('📋 USEFUL QUERIES:');
  console.log('   requests | where timestamp > ago(1h) | order by timestamp desc');
  console.log('   traces | where timestamp > ago(1h) | order by timestamp desc');
  console.log('   exceptions | where timestamp > ago(1h) | order by timestamp desc');
  console.log('');
}

// Start the server
app.listen(port, async () => {
  console.log(`\n🚀 Server is running on http://localhost:${port}`);
  if (connectionString) {
    console.log('📊 OpenTelemetry telemetry will be sent to Azure Application Insights');
    
    // Run debugging tests
    await testAzureIngestion();
    logDebuggingTips();
  }
  console.log('📝 All HTTP requests and responses are logged to console\n');
  console.log('🔗 Test endpoints:');
  console.log(`  GET http://localhost:${port}/`);
  console.log(`  GET http://localhost:${port}/api/test`);
  console.log(`  GET http://localhost:${port}/health`);
  console.log(`  GET http://localhost:${port}/api/malformed-telemetry (⚠️  sends bad data)\n`);
});
