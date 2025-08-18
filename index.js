
const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Starting Social Media Dashboard Full Stack...');

// Function to spawn a process
function startProcess(command, args, cwd, name) {
  const process = spawn(command, args, {
    cwd: cwd,
    stdio: 'inherit',
    shell: true
  });

  process.on('error', (error) => {
    console.error(`❌ ${name} failed to start:`, error);
  });

  process.on('exit', (code) => {
    if (code !== 0) {
      console.error(`❌ ${name} exited with code ${code}`);
    }
  });

  return process;
}

// Initialize database first
console.log('📊 Initializing database...');
const initDb = spawn('node', ['backend/api/scripts/init-db.js'], {
  stdio: 'inherit'
});

initDb.on('close', (code) => {
  if (code !== 0) {
    console.log('⚠️ Database initialization failed, continuing with mock data...');
  } else {
    console.log('✅ Database initialization completed');
  }

  // Start backend server
  console.log('🌐 Starting backend server on port 5000...');
  const backend = startProcess('npm', ['start'], 'backend/api', 'Backend Server');

  // Wait a moment for backend to start, then start frontend
  setTimeout(() => {
    console.log('🎨 Starting frontend development server on port 3000...');
    const frontend = startProcess('npm', ['run', 'dev', '--', '--host', '0.0.0.0', '--port', '3000'], 'frontend', 'Frontend Server');
  }, 3000);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🔄 Shutting down servers...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🔄 Shutting down servers...');
  process.exit(0);
});
