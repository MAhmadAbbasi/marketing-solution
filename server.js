#!/usr/bin/env node

/**
 * This is a simple server script to run both backend and frontend servers
 * for development. It doesn't handle all the errors and edge cases that
 * a production server would need.
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

// Define paths
const ROOT_DIR = path.resolve(__dirname);
const BACKEND_DIR = path.join(ROOT_DIR, 'backend');
const FRONTEND_DIR = path.join(ROOT_DIR, 'frontend');

// Check if directories exist
if (!fs.existsSync(BACKEND_DIR)) {
  console.error(`Backend directory not found: ${BACKEND_DIR}`);
  process.exit(1);
}

if (!fs.existsSync(FRONTEND_DIR)) {
  console.error(`Frontend directory not found: ${FRONTEND_DIR}`);
  process.exit(1);
}

// Function to start a process
function startProcess(name, directory, command, args) {
  console.log(`Starting ${name}...`);
  
  const proc = spawn(command, args, {
    cwd: directory,
    shell: true,
    stdio: 'pipe',
  });
  
  proc.stdout.on('data', (data) => {
    console.log(`[${name}] ${data.toString().trim()}`);
  });
  
  proc.stderr.on('data', (data) => {
    console.error(`[${name}] ${data.toString().trim()}`);
  });
  
  proc.on('close', (code) => {
    if (code !== 0) {
      console.error(`${name} process exited with code ${code}`);
    } else {
      console.log(`${name} process exited successfully`);
    }
  });
  
  return proc;
}

// Start backend
const backendProc = startProcess('Backend', BACKEND_DIR, 'npm', ['run', 'start']);

// Start frontend after a short delay
setTimeout(() => {
  const frontendProc = startProcess('Frontend', FRONTEND_DIR, 'npm', ['run', 'start']);
  
  // Handle termination
  process.on('SIGINT', () => {
    console.log('Stopping servers...');
    backendProc.kill();
    frontendProc.kill();
    process.exit(0);
  });
}, 3000);

console.log('\nServers starting...');
console.log('Backend URL: http://localhost:3000');
console.log('Frontend URL: http://localhost:4200');
console.log('\nPress Ctrl+C to stop both servers.\n');