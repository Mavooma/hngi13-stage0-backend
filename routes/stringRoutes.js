const express = require('express');
const StringAnalysisService = require('../services/stringAnalysisService');

const router = express.Router();
const stringService = new StringAnalysisService();

/**
 * POST /strings - Create/Analyze String
 */
router.post('/strings', (req, res) => {
    try {
        const { value } = req.body;

        // Validate request body
        if (!req.body || typeof req.body !== 'object') {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid request body'
            });
        }

        if (value === undefined) {
            return res.status(400).json({
                status: 'error',
                message: 'Missing "value" field in request body'
            });
        }

        if (typeof value !== 'string') {
            return res.status(422).json({
                status: 'error',
                message: 'Invalid data type for "value" (must be string)'
            });
        }

        // Analyze the string
        const analysis = stringService.analyzeString(value);

        res.status(201).json(analysis);

    } catch (error) {
        if (error.message === 'String already exists') {
            return res.status(409).json({
                status: 'error',
                message: 'String already exists in the system'
            });
        }

        if (error.message === 'Value must be a string') {
            return res.status(422).json({
                status: 'error',
                message: 'Invalid data type for "value" (must be string)'
            });
        }

        console.error('Error in POST /strings:', error);
        res.status(500).json({
            status: 'error',
            message: 'Internal server error'
        });
    }
});

/**
 * GET /strings/:string_value - Get Specific String
 */
router.get('/strings/:string_value', (req, res) => {
    try {
        const { string_value } = req.params;

        // Decode URL-encoded string
        const decodedValue = decodeURIComponent(string_value);

        const analysis = stringService.getStringByValue(decodedValue);

        if (!analysis) {
            return res.status(404).json({
                status: 'error',
                message: 'String does not exist in the system'
            });
        }

        res.status(200).json(analysis);

    } catch (error) {
        console.error('Error in GET /strings/:string_value:', error);
        res.status(500).json({
            status: 'error',
            message: 'Internal server error'
        });
    }
});

/**
 * GET /strings - Get All Strings with Filtering
 */
router.get('/strings', (req, res) => {
    try {
        const filters = {};

        // Parse query parameters
        if (req.query.is_palindrome !== undefined) {
            const isPalindrome = req.query.is_palindrome.toLowerCase();
            if (isPalindrome === 'true') {
                filters.is_palindrome = true;
            } else if (isPalindrome === 'false') {
                filters.is_palindrome = false;
            } else {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid value for is_palindrome parameter (must be true or false)'
                });
            }
        }

        if (req.query.min_length !== undefined) {
            const minLength = parseInt(req.query.min_length);
            if (isNaN(minLength) || minLength < 0) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid value for min_length parameter (must be a non-negative integer)'
                });
            }
            filters.min_length = minLength;
        }

        if (req.query.max_length !== undefined) {
            const maxLength = parseInt(req.query.max_length);
            if (isNaN(maxLength) || maxLength < 0) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid value for max_length parameter (must be a non-negative integer)'
                });
            }
            filters.max_length = maxLength;
        }

        if (req.query.word_count !== undefined) {
            const wordCount = parseInt(req.query.word_count);
            if (isNaN(wordCount) || wordCount < 0) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid value for word_count parameter (must be a non-negative integer)'
                });
            }
            filters.word_count = wordCount;
        }

        if (req.query.contains_character !== undefined) {
            const char = req.query.contains_character;
            if (typeof char !== 'string' || char.length !== 1) {
                return res.status(400).json({
                    status: 'error',
                    message: 'Invalid value for contains_character parameter (must be a single character)'
                });
            }
            filters.contains_character = char;
        }

        const result = stringService.getAllStrings(filters);
        res.status(200).json(result);

    } catch (error) {
        console.error('Error in GET /strings:', error);
        res.status(500).json({
            status: 'error',
            message: 'Internal server error'
        });
    }
});

/**
 * GET /strings/filter-by-natural-language - Natural Language Filtering
 */
router.get('/strings/filter-by-natural-language', (req, res) => {
    try {
        const { query } = req.query;

        if (!query) {
            return res.status(400).json({
                status: 'error',
                message: 'Missing "query" parameter'
            });
        }

        if (typeof query !== 'string') {
            return res.status(400).json({
                status: 'error',
                message: 'Invalid data type for "query" parameter (must be string)'
            });
        }

        // Parse natural language query
        const { filters, conflicts } = stringService.parseNaturalLanguageQuery(query);

        // Check for parsing conflicts
        if (conflicts.length > 0) {
            return res.status(422).json({
                status: 'error',
                message: 'Query parsed but resulted in conflicting filters',
                details: conflicts,
                interpreted_query: {
                    original: query,
                    parsed_filters: filters
                }
            });
        }

        // Check if any filters were parsed
        if (Object.keys(filters).length === 0) {
            return res.status(400).json({
                status: 'error',
                message: 'No recognizable filters found in the query',
                interpreted_query: {
                    original: query,
                    parsed_filters: {}
                }
            });
        }

        const result = stringService.getAllStrings(filters);

        res.status(200).json({
            data: result.data,
            count: result.count,
            interpreted_query: {
                original: query,
                parsed_filters: filters
            }
        });

    } catch (error) {
        console.error('Error in GET /strings/filter-by-natural-language:', error);

        if (error.message.includes('Unable to parse')) {
            return res.status(400).json({
                status: 'error',
                message: 'Unable to parse natural language query'
            });
        }

        res.status(500).json({
            status: 'error',
            message: 'Internal server error'
        });
    }
});

/**
 * DELETE /strings/:string_value - Delete String
 */
router.delete('/strings/:string_value', (req, res) => {
    try {
        const { string_value } = req.params;

        // Decode URL-encoded string
        const decodedValue = decodeURIComponent(string_value);

        const deleted = stringService.deleteString(decodedValue);

        if (!deleted) {
            return res.status(404).json({
                status: 'error',
                message: 'String does not exist in the system'
            });
        }

        res.status(204).send();

    } catch (error) {
        console.error('Error in DELETE /strings/:string_value:', error);
        res.status(500).json({
            status: 'error',
            message: 'Internal server error'
        });
    }
});

module.exports = router;
