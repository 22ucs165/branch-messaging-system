// Script to test responding to a message
const http = require('http');

function respondToMessage(messageId, responseBody, agentName) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ responseBody, agentName });
    
    const options = {
      hostname: 'localhost',
      port: 4002,
      path: `/api/messages/${messageId}/respond`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    };
    
    const req = http.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        try {
          const json = JSON.parse(responseData);
          resolve(json);
        } catch (error) {
          reject(error);
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.write(data);
    req.end();
  });
}

async function testResponse() {
  console.log('Testing response functionality...\n');
  
  const messageId = 7; // First urgent message
  const responseBody = "Thank you for contacting us! We've identified the duplicate charge and have initiated a full refund. You should see the credit back to your account within 3-5 business days. We apologize for any inconvenience this may have caused.";
  const agentName = "Agent-Sarah";
  
  try {
    const result = await respondToMessage(messageId, responseBody, agentName);
    console.log('✅ Response sent successfully!');
    console.log(`   Message ID: ${result.id}`);
    console.log(`   Agent: ${result.assignedAgent}`);
    console.log(`   Responded at: ${new Date(result.respondedAt).toLocaleString()}`);
    console.log('\n✨ Check the frontend to see the update in real-time!\n');
  } catch (error) {
    console.error('❌ Error sending response:', error.message);
  }
}

testResponse();
