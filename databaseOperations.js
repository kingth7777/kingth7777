/**
 * Simulated database operations with comprehensive error handling
 * These demonstrate common database operation patterns with proper error handling
 */

/**
 * Connects to database with comprehensive error handling
 * @param {string} connectionString - Database connection string (format: user:pass@host:port/database)
 * @returns {Object} Database connection object
 * @throws {Error} If connection string is invalid or connection fails
 */
function connectDatabase(connectionString) {
    // Validate input
    if (!connectionString) {
        throw new Error('Connection string is required');
    }

    if (typeof connectionString !== 'string') {
        throw new Error('Connection string must be a string');
    }

    const trimmed = connectionString.trim();

    if (trimmed.length === 0) {
        throw new Error('Connection string cannot be empty');
    }

    // Validate connection string format
    if (!trimmed.includes('@')) {
        throw new Error('Invalid connection string format: missing @ symbol (expected format: user:pass@host:port/database)');
    }

    const parts = trimmed.split('@');

    if (parts.length !== 2) {
        throw new Error('Invalid connection string format: must contain exactly one @ symbol');
    }

    const credentials = parts[0];
    const hostInfo = parts[1];

    if (!credentials || credentials.trim().length === 0) {
        throw new Error('Connection string missing credentials before @');
    }

    if (!hostInfo || hostInfo.trim().length === 0) {
        throw new Error('Connection string missing host information after @');
    }

    // Validate host info
    if (!hostInfo.includes('/') && !hostInfo.includes(':')) {
        throw new Error('Invalid host format: expected host:port/database or host/database');
    }

    try {
        // Simulating database connection with validation
        const connection = {
            host: hostInfo,
            credentials: credentials,
            connected: true,
            connectionTime: new Date()
        };

        return connection;
    } catch (error) {
        throw new Error(`Failed to establish database connection: ${error.message}`);
    }
}

/**
 * Executes a database query with comprehensive error handling
 * @param {Object} connection - Active database connection
 * @param {string} query - SQL query to execute
 * @returns {Object} Query result with rows and rowCount
 * @throws {Error} If connection is invalid, query is invalid, or execution fails
 */
function executeQuery(connection, query) {
    // Validate connection
    if (!connection) {
        throw new Error('Database connection is required');
    }

    if (typeof connection !== 'object') {
        throw new Error('Connection must be an object');
    }

    if (!connection.connected) {
        throw new Error('Database connection is not active');
    }

    // Validate query
    if (query === undefined || query === null) {
        throw new Error('Query is required');
    }

    if (typeof query !== 'string') {
        throw new Error('Query must be a string');
    }

    const trimmedQuery = query.trim();

    if (trimmedQuery.length === 0) {
        throw new Error('Query cannot be empty');
    }

    // Basic SQL injection prevention check (for demonstration)
    const suspiciousPatterns = [
        /;\s*DROP\s+/i,
        /;\s*DELETE\s+FROM\s+/i,
        /;\s*TRUNCATE\s+/i,
        /--/,
        /\/\*/
    ];

    for (const pattern of suspiciousPatterns) {
        if (pattern.test(trimmedQuery)) {
            throw new Error('Query contains potentially dangerous SQL patterns');
        }
    }

    // Validate query starts with a valid SQL command
    const validCommands = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'ALTER', 'DROP'];
    const firstWord = trimmedQuery.split(/\s+/)[0].toUpperCase();

    if (!validCommands.includes(firstWord)) {
        throw new Error(`Invalid SQL command: ${firstWord}`);
    }

    try {
        // Simulating query execution
        const result = {
            rows: [],
            rowCount: 0,
            query: trimmedQuery,
            executedAt: new Date()
        };

        return result;
    } catch (error) {
        throw new Error(`Query execution failed: ${error.message}`);
    }
}

/**
 * Inserts a record into database with comprehensive validation
 * @param {Object} connection - Active database connection
 * @param {string} table - Table name to insert into
 * @param {Object} data - Data object with column-value pairs
 * @returns {Object} Query result
 * @throws {Error} If parameters are invalid or insertion fails
 */
function insertRecord(connection, table, data) {
    // Validate connection
    if (!connection) {
        throw new Error('Database connection is required');
    }

    if (!connection.connected) {
        throw new Error('Database connection is not active');
    }

    // Validate table name
    if (!table) {
        throw new Error('Table name is required');
    }

    if (typeof table !== 'string') {
        throw new Error('Table name must be a string');
    }

    const trimmedTable = table.trim();

    if (trimmedTable.length === 0) {
        throw new Error('Table name cannot be empty');
    }

    // Basic SQL injection prevention for table name
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(trimmedTable)) {
        throw new Error('Invalid table name: must contain only alphanumeric characters and underscores');
    }

    // Validate data
    if (!data) {
        throw new Error('Data is required');
    }

    if (typeof data !== 'object' || Array.isArray(data)) {
        throw new Error('Data must be a non-array object');
    }

    const keys = Object.keys(data);

    if (keys.length === 0) {
        throw new Error('Data object cannot be empty');
    }

    // Validate column names
    for (const key of keys) {
        if (typeof key !== 'string') {
            throw new Error('Column names must be strings');
        }

        if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
            throw new Error(`Invalid column name "${key}": must contain only alphanumeric characters and underscores`);
        }
    }

    // Validate data values
    for (const [key, value] of Object.entries(data)) {
        if (value === undefined) {
            throw new Error(`Column "${key}" has undefined value`);
        }

        // Check for potentially dangerous values
        if (typeof value === 'string' && value.includes("';")) {
            throw new Error(`Column "${key}" contains potentially dangerous characters`);
        }
    }

    try {
        // Build safe parameterized query (demonstration)
        const columns = keys.join(', ');
        const placeholders = keys.map(() => '?').join(', ');
        const query = `INSERT INTO ${trimmedTable} (${columns}) VALUES (${placeholders})`;

        return executeQuery(connection, query);
    } catch (error) {
        // Handle specific database errors
        if (error.message.includes('duplicate')) {
            throw new Error(`Cannot insert duplicate record into table "${trimmedTable}"`);
        } else if (error.message.includes('constraint')) {
            throw new Error(`Constraint violation when inserting into table "${trimmedTable}": ${error.message}`);
        } else {
            throw new Error(`Failed to insert record into table "${trimmedTable}": ${error.message}`);
        }
    }
}

/**
 * Updates a record with comprehensive validation
 * @param {Object} connection - Active database connection
 * @param {string} table - Table name to update
 * @param {number|string} id - Record ID to update
 * @param {Object} updates - Object with column-value pairs to update
 * @returns {Object} Query result
 * @throws {Error} If parameters are invalid or update fails
 */
function updateRecord(connection, table, id, updates) {
    // Validate connection
    if (!connection) {
        throw new Error('Database connection is required');
    }

    if (!connection.connected) {
        throw new Error('Database connection is not active');
    }

    // Validate table name
    if (!table) {
        throw new Error('Table name is required');
    }

    if (typeof table !== 'string') {
        throw new Error('Table name must be a string');
    }

    const trimmedTable = table.trim();

    if (trimmedTable.length === 0) {
        throw new Error('Table name cannot be empty');
    }

    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(trimmedTable)) {
        throw new Error('Invalid table name: must contain only alphanumeric characters and underscores');
    }

    // Validate ID
    if (id === undefined || id === null) {
        throw new Error('Record ID is required');
    }

    if (typeof id !== 'number' && typeof id !== 'string') {
        throw new Error('Record ID must be a number or string');
    }

    if (typeof id === 'string' && id.trim().length === 0) {
        throw new Error('Record ID cannot be empty');
    }

    if (typeof id === 'number' && !isFinite(id)) {
        throw new Error('Record ID must be a finite number');
    }

    // Validate updates
    if (!updates) {
        throw new Error('Updates object is required');
    }

    if (typeof updates !== 'object' || Array.isArray(updates)) {
        throw new Error('Updates must be a non-array object');
    }

    const keys = Object.keys(updates);

    if (keys.length === 0) {
        throw new Error('Updates object cannot be empty');
    }

    // Validate column names
    for (const key of keys) {
        if (key === 'id') {
            throw new Error('Cannot update the ID column');
        }

        if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(key)) {
            throw new Error(`Invalid column name "${key}": must contain only alphanumeric characters and underscores`);
        }
    }

    // Validate update values
    for (const [key, value] of Object.entries(updates)) {
        if (value === undefined) {
            throw new Error(`Column "${key}" has undefined value`);
        }

        if (typeof value === 'string' && value.includes("';")) {
            throw new Error(`Column "${key}" contains potentially dangerous characters`);
        }
    }

    try {
        // Build safe parameterized query
        const setClause = keys.map(key => `${key} = ?`).join(', ');
        const query = `UPDATE ${trimmedTable} SET ${setClause} WHERE id = ?`;

        const result = executeQuery(connection, query);

        // Check if record was found and updated
        if (result.rowCount === 0) {
            throw new Error(`No record found with ID ${id} in table "${trimmedTable}"`);
        }

        return result;
    } catch (error) {
        if (error.message.includes('No record found')) {
            throw error;
        } else if (error.message.includes('constraint')) {
            throw new Error(`Constraint violation when updating record ${id} in table "${trimmedTable}": ${error.message}`);
        } else {
            throw new Error(`Failed to update record ${id} in table "${trimmedTable}": ${error.message}`);
        }
    }
}

/**
 * Deletes a record with comprehensive validation
 * @param {Object} connection - Active database connection
 * @param {string} table - Table name to delete from
 * @param {number|string} id - Record ID to delete
 * @returns {Object} Query result
 * @throws {Error} If parameters are invalid or deletion fails
 */
function deleteRecord(connection, table, id) {
    // Validate connection
    if (!connection) {
        throw new Error('Database connection is required');
    }

    if (!connection.connected) {
        throw new Error('Database connection is not active');
    }

    // Validate table name
    if (!table) {
        throw new Error('Table name is required');
    }

    if (typeof table !== 'string') {
        throw new Error('Table name must be a string');
    }

    const trimmedTable = table.trim();

    if (trimmedTable.length === 0) {
        throw new Error('Table name cannot be empty');
    }

    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(trimmedTable)) {
        throw new Error('Invalid table name: must contain only alphanumeric characters and underscores');
    }

    // Validate ID
    if (id === undefined || id === null) {
        throw new Error('Record ID is required');
    }

    if (typeof id !== 'number' && typeof id !== 'string') {
        throw new Error('Record ID must be a number or string');
    }

    if (typeof id === 'string' && id.trim().length === 0) {
        throw new Error('Record ID cannot be empty');
    }

    if (typeof id === 'number' && !isFinite(id)) {
        throw new Error('Record ID must be a finite number');
    }

    try {
        // Build safe parameterized query
        const query = `DELETE FROM ${trimmedTable} WHERE id = ?`;

        const result = executeQuery(connection, query);

        // Check if record was found and deleted
        if (result.rowCount === 0) {
            throw new Error(`No record found with ID ${id} in table "${trimmedTable}"`);
        }

        return result;
    } catch (error) {
        if (error.message.includes('No record found')) {
            throw error;
        } else if (error.message.includes('foreign key')) {
            throw new Error(`Cannot delete record ${id} from table "${trimmedTable}": referenced by other records`);
        } else {
            throw new Error(`Failed to delete record ${id} from table "${trimmedTable}": ${error.message}`);
        }
    }
}

/**
 * Performs a database transaction with comprehensive error handling and rollback
 * @param {Object} connection - Active database connection
 * @param {Array<string>} operations - Array of SQL queries to execute as a transaction
 * @returns {boolean} True if transaction completed successfully
 * @throws {Error} If parameters are invalid or transaction fails
 */
function performTransaction(connection, operations) {
    // Validate connection
    if (!connection) {
        throw new Error('Database connection is required');
    }

    if (!connection.connected) {
        throw new Error('Database connection is not active');
    }

    // Validate operations
    if (!operations) {
        throw new Error('Operations array is required');
    }

    if (!Array.isArray(operations)) {
        throw new Error('Operations must be an array');
    }

    if (operations.length === 0) {
        throw new Error('Operations array cannot be empty');
    }

    // Validate each operation
    for (let i = 0; i < operations.length; i++) {
        const operation = operations[i];

        if (operation === undefined || operation === null) {
            throw new Error(`Operation at index ${i} is null or undefined`);
        }

        if (typeof operation !== 'string') {
            throw new Error(`Operation at index ${i} must be a string`);
        }

        if (operation.trim().length === 0) {
            throw new Error(`Operation at index ${i} cannot be empty`);
        }
    }

    const executedOperations = [];

    try {
        // Begin transaction
        executeQuery(connection, 'BEGIN TRANSACTION');
        executedOperations.push('BEGIN TRANSACTION');

        // Execute each operation
        for (let i = 0; i < operations.length; i++) {
            try {
                executeQuery(connection, operations[i]);
                executedOperations.push(operations[i]);
            } catch (operationError) {
                throw new Error(`Operation ${i + 1} failed: ${operationError.message}`);
            }
        }

        // Commit transaction
        executeQuery(connection, 'COMMIT');
        executedOperations.push('COMMIT');

        return true;

    } catch (error) {
        // Rollback on any error
        try {
            executeQuery(connection, 'ROLLBACK');
            throw new Error(
                `Transaction failed and was rolled back after ${executedOperations.length} operations: ${error.message}`
            );
        } catch (rollbackError) {
            throw new Error(
                `Transaction failed and rollback also failed: ${error.message}. Rollback error: ${rollbackError.message}`
            );
        }
    }
}

module.exports = {
    connectDatabase,
    executeQuery,
    insertRecord,
    updateRecord,
    deleteRecord,
    performTransaction
};
