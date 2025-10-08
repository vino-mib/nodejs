const fs = require('fs');
const path = require('path');

/**
 * Simple logger utility with different log levels
 * Includes line numbers and proper formatting
 */
class Logger {
  constructor() {
    this.logLevel = process.env.LOG_LEVEL || 'info';
    this.levels = {
      error: 0,
      warn: 1,
      info: 2,
      debug: 3
    };
  }

  /**
   * Get caller information for logging context
   */
  getCaller() {
    const stack = new Error().stack;
    const caller = stack.split('\n')[3];
    const match = caller.match(/\((.+):(\d+):(\d+)\)/);
    if (match) {
      const filename = path.basename(match[1]);
      const line = match[2];
      return `[${filename}:${line}]`;
    }
    return '[unknown]';
  }

  /**
   * Format log message with timestamp and context
   */
  formatMessage(level, message, ...args) {
    const timestamp = new Date().toISOString();
    const caller = this.getCaller();
    const formattedMessage = args.length > 0 ? 
      `${message} ${args.map(arg => typeof arg === 'object' ? JSON.stringify(arg, null, 2) : arg).join(' ')}` : 
      message;
    
    return `${timestamp} - ${level.toUpperCase()} - ${caller} - ${formattedMessage}`;
  }

  /**
   * Check if log level should be output
   */
  shouldLog(level) {
    return this.levels[level] <= this.levels[this.logLevel];
  }

  /**
   * Log error messages
   */
  error(message, ...args) {
    if (this.shouldLog('error')) {
      console.error(this.formatMessage('error', message, ...args));
    }
  }

  /**
   * Log warning messages
   */
  warn(message, ...args) {
    if (this.shouldLog('warn')) {
      console.warn(this.formatMessage('warn', message, ...args));
    }
  }

  /**
   * Log info messages
   */
  info(message, ...args) {
    if (this.shouldLog('info')) {
      console.log(this.formatMessage('info', message, ...args));
    }
  }

  /**
   * Log debug messages
   */
  debug(message, ...args) {
    if (this.shouldLog('debug')) {
      console.log(this.formatMessage('debug', message, ...args));
    }
  }

  /**
   * Log with full stack trace for errors
   */
  errorWithStack(message, error) {
    if (this.shouldLog('error')) {
      console.error(this.formatMessage('error', message));
      if (error && error.stack) {
        console.error('Full error details:');
        console.error(error.stack);
      }
    }
  }
}

module.exports = new Logger();
