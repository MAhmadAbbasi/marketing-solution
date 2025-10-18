const axios = require('axios');

async function testAuthentication() {
    const baseURL = 'http://localhost:3000';
    
    try {
        console.log('Testing Backend Authentication...\n');
        
        // Test registration
        console.log('1. Testing Registration...');
        const registerResponse = await axios.post(`${baseURL}/api/auth/register`, {
            name: 'Test User',
            email: 'test@example.com',
            password: 'password123'
        });
        
        console.log('Registration successful:', {
            success: registerResponse.data.success,
            user: registerResponse.data.user?.name,
            hasToken: !!registerResponse.data.access_token
        });
        
        // Test login
        console.log('\n2. Testing Login...');
        const loginResponse = await axios.post(`${baseURL}/api/auth/login`, {
            email: 'test@example.com',
            password: 'password123'
        });
        
        console.log('Login successful:', {
            success: loginResponse.data.success,
            user: loginResponse.data.user?.name,
            hasToken: !!loginResponse.data.access_token
        });
        
        // Test protected route
        console.log('\n3. Testing Protected Route...');
        const token = loginResponse.data.access_token;
        const profileResponse = await axios.get(`${baseURL}/api/users`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        console.log('Protected route access successful:', {
            userCount: profileResponse.data.length
        });
        
        console.log('\n✅ All authentication tests passed!');
        
    } catch (error) {
        console.error('❌ Authentication test failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
}

testAuthentication();