const https = require('https');

/**
 * Fetches user data from an API with comprehensive error handling
 * @param {string|number} userId - The user ID to fetch
 * @param {number} timeout - Request timeout in milliseconds (default: 5000)
 * @returns {Promise<Object>} Promise resolving to user data
 * @throws {Error} If userId is invalid, request fails, or response is invalid
 */
function fetchUserData(userId, timeout = 5000) {
    return new Promise((resolve, reject) => {
        // Validate input
        if (userId === undefined || userId === null || userId === '') {
            reject(new Error('User ID is required and cannot be empty'));
            return;
        }

        // Validate userId format (basic validation)
        const userIdStr = String(userId);
        if (userIdStr.length === 0) {
            reject(new Error('User ID cannot be empty'));
            return;
        }

        const url = `https://api.example.com/users/${encodeURIComponent(userIdStr)}`;

        const request = https.get(url, (res) => {
            const { statusCode } = res;
            let data = '';

            // Handle HTTP error status codes
            if (statusCode === 404) {
                reject(new Error(`User not found with ID: ${userId}`));
                res.resume(); // Consume response data to free up memory
                return;
            } else if (statusCode === 401 || statusCode === 403) {
                reject(new Error(`Authentication failed when fetching user ${userId}`));
                res.resume();
                return;
            } else if (statusCode === 429) {
                reject(new Error('Rate limit exceeded. Please try again later'));
                res.resume();
                return;
            } else if (statusCode === 500 || statusCode === 502 || statusCode === 503) {
                reject(new Error(`Server error (${statusCode}) when fetching user ${userId}`));
                res.resume();
                return;
            } else if (statusCode !== 200) {
                reject(new Error(`Request failed with status code: ${statusCode}`));
                res.resume();
                return;
            }

            // Collect response data
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    if (!data || data.trim().length === 0) {
                        reject(new Error('Received empty response from server'));
                        return;
                    }

                    const parsedData = JSON.parse(data);
                    resolve(parsedData);
                } catch (parseError) {
                    reject(new Error(`Failed to parse response JSON: ${parseError.message}`));
                }
            });
        });

        // Handle request errors (network failures, DNS issues, etc.)
        request.on('error', (error) => {
            if (error.code === 'ENOTFOUND') {
                reject(new Error('API server not found. Please check your network connection'));
            } else if (error.code === 'ECONNREFUSED') {
                reject(new Error('Connection refused by API server'));
            } else if (error.code === 'ETIMEDOUT') {
                reject(new Error('Request timed out'));
            } else {
                reject(new Error(`Network error: ${error.message}`));
            }
        });

        // Set timeout
        request.setTimeout(timeout, () => {
            request.destroy();
            reject(new Error(`Request timed out after ${timeout}ms`));
        });
    });
}

/**
 * Posts data to an API endpoint with comprehensive error handling
 * @param {Object} formData - The data to submit
 * @param {number} timeout - Request timeout in milliseconds (default: 10000)
 * @returns {Promise<Object>} Promise resolving to response data
 * @throws {Error} If formData is invalid, request fails, or response is invalid
 */
function submitForm(formData, timeout = 10000) {
    return new Promise((resolve, reject) => {
        // Validate input
        if (!formData) {
            reject(new Error('Form data is required'));
            return;
        }

        if (typeof formData !== 'object') {
            reject(new Error('Form data must be an object'));
            return;
        }

        // Stringify data with error handling
        let postData;
        try {
            postData = JSON.stringify(formData);
        } catch (stringifyError) {
            reject(new Error(`Failed to serialize form data: ${stringifyError.message}`));
            return;
        }

        // Validate serialized data
        if (postData.length === 0 || postData === '{}') {
            reject(new Error('Form data cannot be empty'));
            return;
        }

        const options = {
            hostname: 'api.example.com',
            port: 443,
            path: '/submit',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        const req = https.request(options, (res) => {
            const { statusCode } = res;
            let response = '';

            // Handle HTTP error status codes
            if (statusCode === 400) {
                reject(new Error('Bad request: Invalid form data format'));
                res.resume();
                return;
            } else if (statusCode === 401 || statusCode === 403) {
                reject(new Error('Authentication failed'));
                res.resume();
                return;
            } else if (statusCode === 413) {
                reject(new Error('Request payload too large'));
                res.resume();
                return;
            } else if (statusCode === 422) {
                reject(new Error('Validation failed: Form data is invalid'));
                res.resume();
                return;
            } else if (statusCode === 429) {
                reject(new Error('Rate limit exceeded. Please try again later'));
                res.resume();
                return;
            } else if (statusCode === 500 || statusCode === 502 || statusCode === 503) {
                reject(new Error(`Server error (${statusCode}) while submitting form`));
                res.resume();
                return;
            } else if (statusCode !== 200 && statusCode !== 201) {
                reject(new Error(`Request failed with status code: ${statusCode}`));
                res.resume();
                return;
            }

            // Collect response data
            res.on('data', (chunk) => {
                response += chunk;
            });

            res.on('end', () => {
                try {
                    if (!response || response.trim().length === 0) {
                        reject(new Error('Received empty response from server'));
                        return;
                    }

                    const parsedResponse = JSON.parse(response);
                    resolve(parsedResponse);
                } catch (parseError) {
                    reject(new Error(`Failed to parse response JSON: ${parseError.message}`));
                }
            });
        });

        // Handle request errors
        req.on('error', (error) => {
            if (error.code === 'ENOTFOUND') {
                reject(new Error('API server not found. Please check your network connection'));
            } else if (error.code === 'ECONNREFUSED') {
                reject(new Error('Connection refused by API server'));
            } else if (error.code === 'ETIMEDOUT') {
                reject(new Error('Request timed out'));
            } else {
                reject(new Error(`Network error: ${error.message}`));
            }
        });

        // Set timeout
        req.setTimeout(timeout, () => {
            req.destroy();
            reject(new Error(`Request timed out after ${timeout}ms`));
        });

        // Write data with error handling
        try {
            req.write(postData);
            req.end();
        } catch (writeError) {
            reject(new Error(`Failed to send request: ${writeError.message}`));
        }
    });
}

/**
 * Fetches paginated data with comprehensive error handling
 * @param {number} page - Page number to fetch (must be positive integer)
 * @param {number} timeout - Request timeout in milliseconds (default: 5000)
 * @returns {Promise<Object>} Promise resolving to paginated data
 * @throws {Error} If page is invalid, request fails, or response is invalid
 */
function fetchPaginatedData(page, timeout = 5000) {
    return new Promise((resolve, reject) => {
        // Validate page parameter
        if (page === undefined || page === null) {
            reject(new Error('Page number is required'));
            return;
        }

        // Convert to number and validate
        const pageNum = Number(page);
        if (isNaN(pageNum)) {
            reject(new Error('Page must be a valid number'));
            return;
        }

        if (!Number.isInteger(pageNum)) {
            reject(new Error('Page must be an integer'));
            return;
        }

        if (pageNum < 1) {
            reject(new Error('Page number must be at least 1'));
            return;
        }

        if (pageNum > 10000) {
            reject(new Error('Page number exceeds maximum allowed value (10000)'));
            return;
        }

        const url = `https://api.example.com/items?page=${pageNum}`;

        const request = https.get(url, (res) => {
            const { statusCode } = res;
            let data = '';

            // Handle HTTP error status codes
            if (statusCode === 400) {
                reject(new Error(`Invalid page parameter: ${pageNum}`));
                res.resume();
                return;
            } else if (statusCode === 404) {
                reject(new Error(`No data found for page ${pageNum}`));
                res.resume();
                return;
            } else if (statusCode === 429) {
                reject(new Error('Rate limit exceeded. Please try again later'));
                res.resume();
                return;
            } else if (statusCode === 500 || statusCode === 502 || statusCode === 503) {
                reject(new Error(`Server error (${statusCode}) when fetching page ${pageNum}`));
                res.resume();
                return;
            } else if (statusCode !== 200) {
                reject(new Error(`Request failed with status code: ${statusCode}`));
                res.resume();
                return;
            }

            // Collect response data
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    if (!data || data.trim().length === 0) {
                        reject(new Error('Received empty response from server'));
                        return;
                    }

                    const parsedData = JSON.parse(data);

                    // Validate response structure
                    if (typeof parsedData !== 'object') {
                        reject(new Error('Invalid response format: expected object'));
                        return;
                    }

                    resolve(parsedData);
                } catch (parseError) {
                    reject(new Error(`Failed to parse response JSON: ${parseError.message}`));
                }
            });
        });

        // Handle request errors
        request.on('error', (error) => {
            if (error.code === 'ENOTFOUND') {
                reject(new Error('API server not found. Please check your network connection'));
            } else if (error.code === 'ECONNREFUSED') {
                reject(new Error('Connection refused by API server'));
            } else if (error.code === 'ETIMEDOUT') {
                reject(new Error('Request timed out'));
            } else {
                reject(new Error(`Network error: ${error.message}`));
            }
        });

        // Set timeout
        request.setTimeout(timeout, () => {
            request.destroy();
            reject(new Error(`Request timed out after ${timeout}ms`));
        });
    });
}

module.exports = {
    fetchUserData,
    submitForm,
    fetchPaginatedData
};
