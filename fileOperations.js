const fs = require('fs');
const path = require('path');

/**
 * Reads a JSON configuration file with comprehensive error handling
 * @param {string} configPath - Path to the configuration file
 * @returns {Object} Parsed configuration object
 * @throws {Error} If path is invalid, file doesn't exist, or JSON is malformed
 */
function readConfig(configPath) {
    // Validate input
    if (!configPath || typeof configPath !== 'string') {
        throw new Error('Configuration path must be a non-empty string');
    }

    try {
        // Check if file exists
        if (!fs.existsSync(configPath)) {
            throw new Error(`Configuration file not found at path: ${configPath}`);
        }

        // Check if it's a file (not a directory)
        const stats = fs.statSync(configPath);
        if (!stats.isFile()) {
            throw new Error(`Path is not a file: ${configPath}`);
        }

        // Read file with error handling
        const data = fs.readFileSync(configPath, 'utf8');

        if (!data.trim()) {
            throw new Error(`Configuration file is empty: ${configPath}`);
        }

        // Parse JSON with specific error message
        let config;
        try {
            config = JSON.parse(data);
        } catch (parseError) {
            throw new Error(`Invalid JSON in configuration file ${configPath}: ${parseError.message}`);
        }

        return config;

    } catch (error) {
        // Enhance error messages for specific error types
        if (error.code === 'ENOENT') {
            throw new Error(`Configuration file not found: ${configPath}`);
        } else if (error.code === 'EACCES') {
            throw new Error(`Permission denied reading configuration file: ${configPath}`);
        } else if (error.code === 'EISDIR') {
            throw new Error(`Expected a file but found a directory: ${configPath}`);
        } else {
            // Re-throw if already a custom error with good message
            throw error;
        }
    }
}

/**
 * Writes data to a file with comprehensive error handling
 * @param {string} filePath - Path where the file should be written
 * @param {string|Buffer} content - Content to write to the file
 * @returns {boolean} True if write was successful
 * @throws {Error} If path is invalid, directory doesn't exist, or write fails
 */
function writeToFile(filePath, content) {
    // Validate inputs
    if (!filePath || typeof filePath !== 'string') {
        throw new Error('File path must be a non-empty string');
    }

    if (content === undefined || content === null) {
        throw new Error('Content cannot be null or undefined');
    }

    try {
        // Check if parent directory exists
        const directory = path.dirname(filePath);

        if (!fs.existsSync(directory)) {
            throw new Error(`Parent directory does not exist: ${directory}`);
        }

        // Check if parent path is actually a directory
        const dirStats = fs.statSync(directory);
        if (!dirStats.isDirectory()) {
            throw new Error(`Parent path is not a directory: ${directory}`);
        }

        // Attempt to write the file
        fs.writeFileSync(filePath, content, 'utf8');

        return true;

    } catch (error) {
        // Provide specific error messages based on error codes
        if (error.code === 'EACCES') {
            throw new Error(`Permission denied writing to file: ${filePath}`);
        } else if (error.code === 'ENOSPC') {
            throw new Error(`No space left on device when writing: ${filePath}`);
        } else if (error.code === 'EROFS') {
            throw new Error(`File system is read-only: ${filePath}`);
        } else if (error.code === 'EISDIR') {
            throw new Error(`Cannot write to a directory: ${filePath}`);
        } else {
            throw error;
        }
    }
}

/**
 * Copies a file from source to destination with comprehensive error handling
 * @param {string} source - Path to source file
 * @param {string} destination - Path to destination file
 * @returns {boolean} True if copy was successful
 * @throws {Error} If paths are invalid, source doesn't exist, or copy fails
 */
function copyFile(source, destination) {
    // Validate inputs
    if (!source || typeof source !== 'string') {
        throw new Error('Source path must be a non-empty string');
    }

    if (!destination || typeof destination !== 'string') {
        throw new Error('Destination path must be a non-empty string');
    }

    // Check if source and destination are the same
    if (path.resolve(source) === path.resolve(destination)) {
        throw new Error('Source and destination paths are the same');
    }

    try {
        // Verify source file exists
        if (!fs.existsSync(source)) {
            throw new Error(`Source file not found: ${source}`);
        }

        // Verify source is a file, not a directory
        const sourceStats = fs.statSync(source);
        if (!sourceStats.isFile()) {
            throw new Error(`Source is not a file: ${source}`);
        }

        // Check destination directory exists
        const destDir = path.dirname(destination);
        if (!fs.existsSync(destDir)) {
            throw new Error(`Destination directory does not exist: ${destDir}`);
        }

        // Read source file
        let content;
        try {
            content = fs.readFileSync(source);
        } catch (readError) {
            if (readError.code === 'EACCES') {
                throw new Error(`Permission denied reading source file: ${source}`);
            }
            throw new Error(`Failed to read source file ${source}: ${readError.message}`);
        }

        // Write to destination
        try {
            fs.writeFileSync(destination, content);
        } catch (writeError) {
            if (writeError.code === 'EACCES') {
                throw new Error(`Permission denied writing to destination: ${destination}`);
            } else if (writeError.code === 'ENOSPC') {
                throw new Error(`No space left on device for destination: ${destination}`);
            }
            throw new Error(`Failed to write to destination ${destination}: ${writeError.message}`);
        }

        return true;

    } catch (error) {
        // Re-throw custom errors with context preserved
        throw error;
    }
}

/**
 * Deletes a file with comprehensive error handling
 * @param {string} filePath - Path to file to delete
 * @returns {boolean} True if deletion was successful
 * @throws {Error} If path is invalid, file doesn't exist, or deletion fails
 */
function deleteFile(filePath) {
    // Validate input
    if (!filePath || typeof filePath !== 'string') {
        throw new Error('File path must be a non-empty string');
    }

    try {
        // Check if file exists
        if (!fs.existsSync(filePath)) {
            throw new Error(`Cannot delete non-existent file: ${filePath}`);
        }

        // Verify it's a file, not a directory
        const stats = fs.statSync(filePath);
        if (!stats.isFile()) {
            throw new Error(`Cannot delete: path is not a file: ${filePath}`);
        }

        // Attempt to delete the file
        fs.unlinkSync(filePath);

        return true;

    } catch (error) {
        // Provide specific error messages
        if (error.code === 'EACCES' || error.code === 'EPERM') {
            throw new Error(`Permission denied deleting file: ${filePath}`);
        } else if (error.code === 'EBUSY') {
            throw new Error(`File is in use and cannot be deleted: ${filePath}`);
        } else if (error.code === 'EISDIR') {
            throw new Error(`Cannot delete a directory using deleteFile: ${filePath}`);
        } else {
            throw error;
        }
    }
}

/**
 * Lists all files in a directory with comprehensive error handling
 * @param {string} dirPath - Path to directory to list
 * @returns {Array<string>} Array of file names in the directory
 * @throws {Error} If path is invalid, directory doesn't exist, or read fails
 */
function listFiles(dirPath) {
    // Validate input
    if (!dirPath || typeof dirPath !== 'string') {
        throw new Error('Directory path must be a non-empty string');
    }

    try {
        // Check if directory exists
        if (!fs.existsSync(dirPath)) {
            throw new Error(`Directory does not exist: ${dirPath}`);
        }

        // Verify it's a directory, not a file
        const stats = fs.statSync(dirPath);
        if (!stats.isDirectory()) {
            throw new Error(`Path is not a directory: ${dirPath}`);
        }

        // Read directory contents
        const files = fs.readdirSync(dirPath);

        return files;

    } catch (error) {
        // Provide specific error messages
        if (error.code === 'EACCES' || error.code === 'EPERM') {
            throw new Error(`Permission denied accessing directory: ${dirPath}`);
        } else if (error.code === 'ENOTDIR') {
            throw new Error(`Path is not a directory: ${dirPath}`);
        } else {
            throw error;
        }
    }
}

module.exports = {
    readConfig,
    writeToFile,
    copyFile,
    deleteFile,
    listFiles
};
