const crypto = require('crypto');

class StringAnalysisService {
    constructor() {
        // In-memory storage for strings (in production, use a database)
        this.strings = new Map();
    }

    /**
     * Analyze a string and compute all required properties
     * @param {string} value - The string to analyze
     * @returns {Object} Analysis result with all computed properties
     */
    analyzeString(value) {
        if (typeof value !== 'string') {
            throw new Error('Value must be a string');
        }

        const sha256Hash = crypto.createHash('sha256').update(value).digest('hex');
        const id = sha256Hash;

        // Check if string already exists
        if (this.strings.has(id)) {
            throw new Error('String already exists');
        }

        const properties = {
            length: value.length,
            is_palindrome: this.isPalindrome(value),
            unique_characters: this.getUniqueCharacterCount(value),
            word_count: this.getWordCount(value),
            sha256_hash: sha256Hash,
            character_frequency_map: this.getCharacterFrequencyMap(value)
        };

        const analysis = {
            id,
            value,
            properties,
            created_at: new Date().toISOString()
        };

        // Store the analysis
        this.strings.set(id, analysis);

        return analysis;
    }

    /**
     * Check if a string is a palindrome (case-insensitive)
     * @param {string} str - String to check
     * @returns {boolean} True if palindrome
     */
    isPalindrome(str) {
        const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, '');
        return cleaned === cleaned.split('').reverse().join('');
    }

    /**
     * Count unique characters in a string
     * @param {string} str - String to analyze
     * @returns {number} Count of unique characters
     */
    getUniqueCharacterCount(str) {
        const uniqueChars = new Set(str.toLowerCase());
        return uniqueChars.size;
    }

    /**
     * Count words in a string (separated by whitespace)
     * @param {string} str - String to analyze
     * @returns {number} Word count
     */
    getWordCount(str) {
        return str.trim().split(/\s+/).filter(word => word.length > 0).length;
    }

    /**
     * Create character frequency map
     * @param {string} str - String to analyze
     * @returns {Object} Character frequency map
     */
    getCharacterFrequencyMap(str) {
        const frequencyMap = {};
        for (const char of str.toLowerCase()) {
            frequencyMap[char] = (frequencyMap[char] || 0) + 1;
        }
        return frequencyMap;
    }

    /**
     * Get a specific string by its value
     * @param {string} value - String value to find
     * @returns {Object|null} Analysis result or null if not found
     */
    getStringByValue(value) {
        const sha256Hash = crypto.createHash('sha256').update(value).digest('hex');
        return this.strings.get(sha256Hash) || null;
    }

    /**
     * Get all strings with optional filtering
     * @param {Object} filters - Filter options
     * @returns {Object} Filtered results with metadata
     */
    getAllStrings(filters = {}) {
        let filteredStrings = Array.from(this.strings.values());

        // Apply filters
        if (filters.is_palindrome !== undefined) {
            filteredStrings = filteredStrings.filter(str =>
                str.properties.is_palindrome === filters.is_palindrome
            );
        }

        if (filters.min_length !== undefined) {
            filteredStrings = filteredStrings.filter(str =>
                str.properties.length >= filters.min_length
            );
        }

        if (filters.max_length !== undefined) {
            filteredStrings = filteredStrings.filter(str =>
                str.properties.length <= filters.max_length
            );
        }

        if (filters.word_count !== undefined) {
            filteredStrings = filteredStrings.filter(str =>
                str.properties.word_count === filters.word_count
            );
        }

        if (filters.contains_character !== undefined) {
            const char = filters.contains_character.toLowerCase();
            filteredStrings = filteredStrings.filter(str =>
                str.value.toLowerCase().includes(char)
            );
        }

        return {
            data: filteredStrings,
            count: filteredStrings.length,
            filters_applied: filters
        };
    }

    /**
     * Parse natural language query and convert to filters
     * @param {string} query - Natural language query
     * @returns {Object} Parsed filters with conflicts array
     */
    parseNaturalLanguageQuery(query) {
        const lowerQuery = query.toLowerCase();
        const filters = {};
        const conflicts = [];

        console.log('Parsing natural language query:', { query, lowerQuery });

        // Parse palindrome-related queries
        if (lowerQuery.includes('palindrom')) {
            if (lowerQuery.includes('not') || lowerQuery.includes('non')) {
                filters.is_palindrome = false;
            } else {
                filters.is_palindrome = true;
            }
        }

        // Parse word count queries
        if (lowerQuery.includes('single word') || lowerQuery.includes('one word')) {
            filters.word_count = 1;
        } else if (lowerQuery.includes('two word') || lowerQuery.includes('double word')) {
            filters.word_count = 2;
        } else if (lowerQuery.includes('three word')) {
            filters.word_count = 3;
        } else if (lowerQuery.includes('word')) {
            // Extract number from phrases like "5 word strings"
            const wordMatch = lowerQuery.match(/(\d+)\s*word/);
            if (wordMatch) {
                filters.word_count = parseInt(wordMatch[1]);
            }
        }

        // Parse length queries
        if (lowerQuery.includes('longer than') || lowerQuery.includes('more than')) {
            const lengthMatch = lowerQuery.match(/(?:longer than|more than)\s*(\d+)/);
            if (lengthMatch) {
                filters.min_length = parseInt(lengthMatch[1]) + 1;
            }
        } else if (lowerQuery.includes('shorter than') || lowerQuery.includes('less than')) {
            const lengthMatch = lowerQuery.match(/(?:shorter than|less than)\s*(\d+)/);
            if (lengthMatch) {
                filters.max_length = parseInt(lengthMatch[1]) - 1;
            }
        } else if (lowerQuery.includes('exactly') && lowerQuery.includes('character')) {
            const lengthMatch = lowerQuery.match(/exactly\s*(\d+)\s*character/);
            if (lengthMatch) {
                const exactLength = parseInt(lengthMatch[1]);
                filters.min_length = exactLength;
                filters.max_length = exactLength;
            }
        } else if (lowerQuery.includes('character')) {
            // Extract number from phrases like "10 characters"
            const lengthMatch = lowerQuery.match(/(\d+)\s*character/);
            if (lengthMatch) {
                const length = parseInt(lengthMatch[1]);
                if (lowerQuery.includes('at least') || lowerQuery.includes('minimum')) {
                    filters.min_length = length;
                } else if (lowerQuery.includes('at most') || lowerQuery.includes('maximum')) {
                    filters.max_length = length;
                } else {
                    // Default to minimum length if no qualifier
                    filters.min_length = length;
                }
            }
        }

        // Parse character containment queries with multiple patterns
        const characterPatterns = [
            /contains?\s+the\s+letter\s+([a-z])/,
            /contains?\s+([a-z])/,
            /with\s+([a-z])/,
            /having\s+([a-z])/,
            /that\s+have\s+([a-z])/,
            /including\s+([a-z])/,
            /first\s+vowel/,
            /last\s+vowel/,
            /letter\s+([a-z])/
        ];

        for (const pattern of characterPatterns) {
            const match = lowerQuery.match(pattern);
            if (match) {
                if (match[1]) {
                    filters.contains_character = match[1];
                } else if (pattern.source.includes('first vowel')) {
                    filters.contains_character = 'a';
                } else if (pattern.source.includes('last vowel')) {
                    filters.contains_character = 'u';
                }
                break;
            }
        }

        // Check for conflicts
        if (filters.min_length !== undefined && filters.max_length !== undefined) {
            if (filters.min_length > filters.max_length) {
                conflicts.push('min_length cannot be greater than max_length');
            }
        }

        console.log('Parsed natural language query:', { filters, conflicts });

        return { filters, conflicts };
    }

    /**
     * Delete a string by its value
     * @param {string} value - String value to delete
     * @returns {boolean} True if deleted, false if not found
     */
    deleteString(value) {
        const sha256Hash = crypto.createHash('sha256').update(value).digest('hex');
        return this.strings.delete(sha256Hash);
    }

    /**
     * Get total count of stored strings
     * @returns {number} Total count
     */
    getTotalCount() {
        return this.strings.size;
    }
}

module.exports = StringAnalysisService;
