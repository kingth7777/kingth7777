/**
 * Parses user input data with comprehensive validation
 * @param {string} input - JSON string containing user data
 * @returns {Object} Parsed and validated user data
 * @throws {Error} If input is invalid or missing required fields
 */
function parseUserInput(input) {
    // Validate input
    if (input === undefined || input === null) {
        throw new Error('Input is required');
    }

    if (typeof input !== 'string') {
        throw new Error('Input must be a string');
    }

    if (input.trim().length === 0) {
        throw new Error('Input cannot be empty');
    }

    // Parse JSON with error handling
    let data;
    try {
        data = JSON.parse(input);
    } catch (parseError) {
        throw new Error(`Invalid JSON input: ${parseError.message}`);
    }

    // Validate data is an object
    if (typeof data !== 'object' || data === null) {
        throw new Error('Parsed data must be an object');
    }

    // Validate required fields
    if (!data.name) {
        throw new Error('Missing required field: name');
    }

    if (!data.email) {
        throw new Error('Missing required field: email');
    }

    if (data.age === undefined || data.age === null) {
        throw new Error('Missing required field: age');
    }

    // Validate name
    if (typeof data.name !== 'string') {
        throw new Error('Name must be a string');
    }

    if (data.name.trim().length === 0) {
        throw new Error('Name cannot be empty');
    }

    // Validate email format
    if (typeof data.email !== 'string') {
        throw new Error('Email must be a string');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        throw new Error('Invalid email format');
    }

    // Validate and parse age
    const age = parseInt(data.age);
    if (isNaN(age)) {
        throw new Error('Age must be a valid number');
    }

    if (age < 0) {
        throw new Error('Age cannot be negative');
    }

    if (age > 150) {
        throw new Error('Age exceeds reasonable maximum (150)');
    }

    return {
        name: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        age: age
    };
}

/**
 * Calculates average of an array with comprehensive validation
 * @param {Array<number>} numbers - Array of numbers to average
 * @returns {number} The calculated average
 * @throws {Error} If input is invalid, empty, or contains non-numeric values
 */
function calculateAverage(numbers) {
    // Validate input
    if (numbers === undefined || numbers === null) {
        throw new Error('Numbers array is required');
    }

    if (!Array.isArray(numbers)) {
        throw new Error('Input must be an array');
    }

    if (numbers.length === 0) {
        throw new Error('Cannot calculate average of empty array');
    }

    // Validate all elements are numbers
    for (let i = 0; i < numbers.length; i++) {
        const num = numbers[i];

        if (num === null || num === undefined) {
            throw new Error(`Array contains null or undefined at index ${i}`);
        }

        if (typeof num !== 'number') {
            throw new Error(`Array contains non-numeric value at index ${i}: ${typeof num}`);
        }

        if (isNaN(num)) {
            throw new Error(`Array contains NaN at index ${i}`);
        }

        if (!isFinite(num)) {
            throw new Error(`Array contains non-finite number at index ${i}`);
        }
    }

    // Calculate sum with error handling
    let sum = 0;
    try {
        sum = numbers.reduce((acc, num) => acc + num, 0);
    } catch (reduceError) {
        throw new Error(`Error calculating sum: ${reduceError.message}`);
    }

    const average = sum / numbers.length;

    // Validate result
    if (!isFinite(average)) {
        throw new Error('Calculated average is not a finite number');
    }

    return average;
}

/**
 * Extracts domain from email with comprehensive validation
 * @param {string} email - Email address to extract domain from
 * @returns {string} The domain portion of the email
 * @throws {Error} If email is invalid or malformed
 */
function extractEmailDomain(email) {
    // Validate input
    if (email === undefined || email === null) {
        throw new Error('Email is required');
    }

    if (typeof email !== 'string') {
        throw new Error('Email must be a string');
    }

    const trimmedEmail = email.trim();

    if (trimmedEmail.length === 0) {
        throw new Error('Email cannot be empty');
    }

    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
        throw new Error('Invalid email format');
    }

    // Split by @ symbol
    const parts = trimmedEmail.split('@');

    if (parts.length !== 2) {
        throw new Error('Email must contain exactly one @ symbol');
    }

    const localPart = parts[0];
    const domain = parts[1];

    // Validate local part
    if (localPart.length === 0) {
        throw new Error('Email local part (before @) cannot be empty');
    }

    // Validate domain
    if (domain.length === 0) {
        throw new Error('Email domain (after @) cannot be empty');
    }

    if (!domain.includes('.')) {
        throw new Error('Email domain must contain at least one dot');
    }

    // Check for valid domain format
    const domainParts = domain.split('.');
    for (let i = 0; i < domainParts.length; i++) {
        if (domainParts[i].length === 0) {
            throw new Error('Email domain contains empty segment');
        }
    }

    // Check if domain ends with a valid TLD (at least 2 characters)
    const tld = domainParts[domainParts.length - 1];
    if (tld.length < 2) {
        throw new Error('Top-level domain must be at least 2 characters');
    }

    return domain.toLowerCase();
}

/**
 * Processes CSV data with comprehensive validation
 * @param {string} csvString - CSV formatted string to process
 * @returns {Array<Object>} Array of objects representing CSV rows
 * @throws {Error} If CSV is invalid or malformed
 */
function processCSV(csvString) {
    // Validate input
    if (csvString === undefined || csvString === null) {
        throw new Error('CSV string is required');
    }

    if (typeof csvString !== 'string') {
        throw new Error('CSV input must be a string');
    }

    if (csvString.trim().length === 0) {
        throw new Error('CSV string cannot be empty');
    }

    // Split into lines and filter out empty lines
    const allLines = csvString.split('\n');
    const lines = allLines.filter(line => line.trim().length > 0);

    if (lines.length === 0) {
        throw new Error('CSV contains no data');
    }

    if (lines.length === 1) {
        throw new Error('CSV contains only headers, no data rows');
    }

    // Parse and validate headers
    const headers = lines[0].split(',').map(h => h.trim());

    if (headers.length === 0) {
        throw new Error('CSV must have at least one column');
    }

    // Check for empty or duplicate headers
    const headerSet = new Set();
    for (let i = 0; i < headers.length; i++) {
        const header = headers[i];

        if (header.length === 0) {
            throw new Error(`CSV header at position ${i} is empty`);
        }

        if (headerSet.has(header)) {
            throw new Error(`Duplicate CSV header found: "${header}"`);
        }

        headerSet.add(header);
    }

    // Process data rows
    const data = [];

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();

        if (line.length === 0) {
            continue; // Skip empty lines
        }

        const values = line.split(',').map(v => v.trim());

        // Validate column count matches header count
        if (values.length !== headers.length) {
            throw new Error(
                `Row ${i} has ${values.length} columns, but header has ${headers.length} columns`
            );
        }

        // Create object from row
        const obj = {};
        for (let j = 0; j < headers.length; j++) {
            obj[headers[j]] = values[j];
        }

        data.push(obj);
    }

    if (data.length === 0) {
        throw new Error('CSV processed but resulted in no data rows');
    }

    return data;
}

/**
 * Divides two numbers with comprehensive validation
 * @param {number} numerator - The number to be divided
 * @param {number} denominator - The number to divide by
 * @returns {number} The result of the division
 * @throws {Error} If inputs are invalid or division by zero is attempted
 */
function divide(numerator, denominator) {
    // Validate numerator
    if (numerator === undefined || numerator === null) {
        throw new Error('Numerator is required');
    }

    if (typeof numerator !== 'number') {
        throw new Error('Numerator must be a number');
    }

    if (isNaN(numerator)) {
        throw new Error('Numerator cannot be NaN');
    }

    if (!isFinite(numerator)) {
        throw new Error('Numerator must be a finite number');
    }

    // Validate denominator
    if (denominator === undefined || denominator === null) {
        throw new Error('Denominator is required');
    }

    if (typeof denominator !== 'number') {
        throw new Error('Denominator must be a number');
    }

    if (isNaN(denominator)) {
        throw new Error('Denominator cannot be NaN');
    }

    if (!isFinite(denominator)) {
        throw new Error('Denominator must be a finite number');
    }

    // Check for division by zero
    if (denominator === 0) {
        throw new Error('Division by zero is not allowed');
    }

    // Perform division
    const result = numerator / denominator;

    // Validate result
    if (!isFinite(result)) {
        throw new Error('Division resulted in non-finite number');
    }

    return result;
}

/**
 * Accesses nested object properties with comprehensive validation
 * @param {Object} obj - The object to traverse
 * @param {string} path - Dot-separated path to the property (e.g., 'user.address.city')
 * @returns {*} The value at the specified path
 * @throws {Error} If inputs are invalid or path doesn't exist
 */
function getNestedValue(obj, path) {
    // Validate object
    if (obj === undefined || obj === null) {
        throw new Error('Object is required and cannot be null or undefined');
    }

    if (typeof obj !== 'object') {
        throw new Error('First argument must be an object');
    }

    // Validate path
    if (path === undefined || path === null) {
        throw new Error('Path is required');
    }

    if (typeof path !== 'string') {
        throw new Error('Path must be a string');
    }

    const trimmedPath = path.trim();

    if (trimmedPath.length === 0) {
        throw new Error('Path cannot be empty');
    }

    // Split path and validate keys
    const keys = trimmedPath.split('.');

    // Check for empty keys (e.g., "user..name" or ".user")
    for (let i = 0; i < keys.length; i++) {
        if (keys[i].trim().length === 0) {
            throw new Error(`Path contains empty segment at position ${i}`);
        }
    }

    // Traverse the object
    let value = obj;
    const traversedPath = [];

    for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        traversedPath.push(key);

        // Check if current value is an object before accessing property
        if (value === null || value === undefined) {
            throw new Error(
                `Cannot access property "${key}" of ${value} at path "${traversedPath.join('.')}"`
            );
        }

        if (typeof value !== 'object') {
            throw new Error(
                `Cannot access property "${key}" of non-object type ${typeof value} at path "${traversedPath.slice(0, -1).join('.')}"`
            );
        }

        // Check if property exists
        if (!(key in value)) {
            throw new Error(
                `Property "${key}" does not exist at path "${traversedPath.join('.')}"`
            );
        }

        value = value[key];
    }

    return value;
}

module.exports = {
    parseUserInput,
    calculateAverage,
    extractEmailDomain,
    processCSV,
    divide,
    getNestedValue
};
