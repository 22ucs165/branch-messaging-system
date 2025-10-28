// Quick script to create test messages via API
const http = require('http');

const testMessages = [
  {
    customerName: "John Doe",
    customerEmail: "john@example.com",
    body: "Hi, I need urgent help with a refund. My credit card was charged twice!"
  },
  {
    customerName: "Jane Smith",
    customerEmail: "jane@example.com",
    body: "Hello, I'm having trouble logging into my account. Can you help?"
  },
  {
    customerName: "Bob Wilson",
    customerEmail: "bob@example.com",
    body: "The app is not working properly. It keeps crashing when I try to submit a form."
  },
  {
    customerName: "Alice Johnson",
    customerEmail: "alice@example.com",
    body: "I have a question about my recent order. When will it arrive?"
  },
  {
    customerName: "Charlie Brown",
    customerEmail: "charlie@example.com",
    body: "URGENT! I need immediate assistance. My account has been locked and I cannot access my data!"
  }
];

function createMessage(msg) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(msg);
    
    const options = {
      hostname: 'localhost',
      port: 4002,
      path: '/api/messages',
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

async function createMessages() {
  console.log('Creating test messages...\n');
  
  for (const msg of testMessages) {
    try {
      const data = await createMessage(msg);
      console.log(`✅ Created message ${data.id}: "${msg.body.substring(0, 50)}..." (Urgency: ${data.urgentScore}/10 ${data.urgentFlag ? '🔥' : ''})`);
      await new Promise(resolve => setTimeout(resolve, 500)); // Wait 500ms between messages
    } catch (error) {
      console.error('❌ Error creating message:', error.message);
    }
  }
  
  console.log('\n✨ Done! Check your frontend at http://localhost:3000');
  console.log('   Or submit form at http://localhost:4002/submit/submit_message.html\n');
}

createMessages();
