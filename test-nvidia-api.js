#!/usr/bin/env node

/**
 * Test script to validate NVIDIA NIM API integration
 * Run this to test your API key and format
 */

const apiKey = process.env.NVIDIA_API_KEY || 'your-api-key-here';

async function testNVIDIAAPI() {
  console.log('🧪 Testing NVIDIA NIM API Integration\n');
  
  if (apiKey === 'your-api-key-here') {
    console.error('❌ Please set NVIDIA_API_KEY environment variable');
    console.error('   Usage: NVIDIA_API_KEY=nvapi-... node test-nvidia-api.js');
    process.exit(1);
  }

  const apiUrl = 'https://integrate.api.nvidia.com/v1/chat/completions';
  const model = 'meta/llama-3.1-8b-instruct';

  const testPrompt = {
    role: 'user',
    content: 'What is 2+2? Answer with just the number.'
  };

  const payload = {
    model: model,
    messages: [testPrompt],
    temperature: 0.2,
    max_tokens: 256,
    top_p: 0.7
  };

  try {
    console.log(`📝 Testing with model: ${model}`);
    console.log(`🔗 API URL: ${apiUrl}`);
    console.log(`🔑 API Key: ${apiKey.substring(0, 20)}...`);
    console.log(`📋 Request payload:`, JSON.stringify(payload, null, 2));
    console.log('\n🚀 Sending request...\n');

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    console.log(`📊 Response Status: ${response.status} ${response.statusText}`);

    const data = await response.json();
    console.log(`📖 Response:`, JSON.stringify(data, null, 2));

    if (!response.ok) {
      console.error('❌ API Error:');
      if (data.error) {
        console.error(`   ${data.error.message || JSON.stringify(data.error)}`);
      } else {
        console.error(`   ${JSON.stringify(data)}`);
      }
      process.exit(1);
    }

    if (data.choices && data.choices[0] && data.choices[0].message) {
      const answer = data.choices[0].message.content.trim();
      console.log(`\n✅ SUCCESS! Got answer: "${answer}"`);
      console.log(`✅ API integration is working correctly!`);
      process.exit(0);
    } else {
      console.error('❌ Unexpected response structure');
      process.exit(1);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

testNVIDIAAPI();
