const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { exec } = require('child_process');

// Check for required command line arguments
if (process.argv.length < 4) {
  console.error('Usage: node task1.js <source_directory> <destination_directory>');
  process.exit(1);
}

const sourceDir = path.resolve(process.argv[2]);
const destDir = path.resolve(process.argv[3]);

// Validate source directory exists
if (!fs.existsSync(sourceDir)) {
  console.error(`Error: Source directory does not exist: ${sourceDir}`);
  process.exit(1);
}

// Create destination directory if it doesn't exist
if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

// Generate backup filename with timestamp format: backup-YYYY-MM-DDTHH-MM-SS-SSSZ.tar.gz
const timestamp = new Date().toISOString().replace(/:/g, '-');
const backupFileName = `backup-${timestamp}.tar.gz`;
const backupFilePath = path.join(destDir, backupFileName);
const logFilePath = path.join(destDir, 'backup_log.txt');

console.log(`Source directory: ${sourceDir}`);
console.log(`Destination directory: ${destDir}`);
console.log(`Backup file: ${backupFilePath}`);

/**
 * Calculate hash of top-level files and directories in source directory
 * @param {string} dirPath - Path to directory
 * @returns {string} - SHA256 hash of directory contents
 */
function calculateDirectoryHash(dirPath) {
  try {
    // Get only top-level items (files and directories)
    const items = fs.readdirSync(dirPath, { withFileTypes: true });
    
    // Create array of item info for hashing
    const itemInfo = items.map(item => {
      const itemPath = path.join(dirPath, item.name);
      let info = `${item.name}:${item.isDirectory() ? 'DIR' : 'FILE'}`;
      
      // For files, include size and modification time
      if (item.isFile()) {
        const stats = fs.statSync(itemPath);
        info += `:${stats.size}:${stats.mtime.getTime()}`;
      }
      
      return info;
    }).sort(); // Sort to ensure consistent hash regardless of file system order
    
    // Calculate hash of the combined information
    const hash = crypto.createHash('sha256');
    hash.update(itemInfo.join('|'));
    return hash.digest('hex');
  } catch (error) {
    console.error(`Error calculating directory hash: ${error.message}`);
    process.exit(1);
  }
}

/**
 * Read the last hash from log file
 * @returns {string|null} - Previous hash or null if no previous backup
 */
function getLastHash() {
  if (!fs.existsSync(logFilePath)) {
    return null;
  }
  
  try {
    const logContent = fs.readFileSync(logFilePath, 'utf8');
    const lines = logContent.trim().split('\n');
    
    // Find the last successful backup line
    for (let i = lines.length - 1; i >= 0; i--) {
      const line = lines[i];
      if (line.includes('SUCCESS:') && line.includes('HASH:')) {
        const hashMatch = line.match(/HASH:\s*([a-f0-9]+)/);
        if (hashMatch) {
          return hashMatch[1];
        }
      }
    }
    return null;
  } catch (error) {
    console.error(`Error reading log file: ${error.message}`);
    return null;
  }
}

/**
 * Write log entry to backup_log.txt
 * @param {string} message - Log message to write
 */
function writeLog(message) {
  try {
    const logEntry = `${new Date().toISOString()}: ${message}\n`;
    fs.appendFileSync(logFilePath, logEntry);
  } catch (error) {
    console.error(`Error writing to log file: ${error.message}`);
  }
}

/**
 * Create backup using tar command with Unix-style paths for Git Bash compatibility
 * @param {string} hash - Current directory hash
 */
function createBackup(hash) {
  // Convert Windows paths to Unix-style paths for Git Bash tar
  const unixSourceDir = sourceDir.replace(/\\/g, '/').replace(/^C:/, '/c');
  const unixBackupFile = backupFilePath.replace(/\\/g, '/').replace(/^C:/, '/c');
  
  const command = `tar -czf "${unixBackupFile}" -C "${unixSourceDir}" .`;
  console.log(`Creating backup: ${command}`);
  
  exec(command, (error, stdout, stderr) => {
    if (error) {
      const errorMsg = `FAILED: Backup creation failed - ${error.message}`;
      console.error(errorMsg);
      writeLog(errorMsg);
      process.exit(1);
    }
    
    if (stderr) {
      console.error(`tar stderr: ${stderr}`);
    }
    
    // Verify backup file was created
    if (fs.existsSync(backupFilePath)) {
      const stats = fs.statSync(backupFilePath);
      const successMsg = `SUCCESS: Backup created at ${backupFilePath}, SIZE: ${stats.size} bytes, HASH: ${hash}`;
      console.log(successMsg);
      writeLog(successMsg);
    } else {
      const errorMsg = `FAILED: Backup file was not created at ${backupFilePath}`;
      console.error(errorMsg);
      writeLog(errorMsg);
      process.exit(1);
    }
  });
}

// Main execution
try {
  // Calculate current hash
  const currentHash = calculateDirectoryHash(sourceDir);
  console.log(`Current directory hash: ${currentHash}`);
  
  // Get previous hash
  const previousHash = getLastHash();
  console.log(`Previous directory hash: ${previousHash || 'None (first backup)'}`);
  
  // Compare hashes to determine if backup is needed
  if (currentHash === previousHash) {
    const skipMsg = `SKIPPED: No changes detected since last backup, HASH: ${currentHash}`;
    console.log(skipMsg);
    writeLog(skipMsg);
  } else {
    console.log('Changes detected, creating backup...');
    createBackup(currentHash);
  }
} catch (error) {
  const errorMsg = `FAILED: Script execution error - ${error.message}`;
  console.error(errorMsg);
  writeLog(errorMsg);
  process.exit(1);
}