const axios = require('axios');

async function testAuth() {
    const baseURL = 'http://localhost:3000';
    
    try {
        // Test registration
        console.log('Testing Registration...');
        const registerResponse = await axios.post(`${baseURL}/api/auth/register`, {
            firstName: 'Test',
            lastName: 'User',
            email: 'test@example.com',
            password: 'password123'
        });
        
        console.log('Registration response:', registerResponse.data);
        
    } catch (error) {
        console.error('Registration error:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error message:', error.message);
        }
    }
    
    try {
        // Test login
        console.log('\nTesting Login...');
        const loginResponse = await axios.post(`${baseURL}/api/auth/login`, {
            email: 'test@example.com',
            password: 'password123'
        });
        
        console.log('Login response:', loginResponse.data);
        
    } catch (error) {
        console.error('Login error:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error message:', error.message);
        }
    }
}

testAuth();