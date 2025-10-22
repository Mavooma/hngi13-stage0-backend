# HNG Backend - Stage 0: String Analysis API

A RESTful API service that analyzes strings and stores their computed properties including length, palindrome detection, character frequency, word count, and SHA-256 hashing.

## 🚀 Features

### String Analysis Capabilities
- **String Analysis**: Computes length, palindrome detection, unique character count, word count, SHA-256 hash, and character frequency mapping
- **CRUD Operations**: Create, read, update, and delete string analyses
- **Advanced Filtering**: Query strings by palindrome status, length range, word count, and character presence
- **Natural Language Queries**: Filter strings using natural language descriptions
- **Duplicate Prevention**: SHA-256 based unique identification prevents duplicate entries

### API Endpoints
- `POST /strings` - Create/analyze new strings
- `GET /strings/{string_value}` - Retrieve specific string analysis
- `GET /strings` - Get all strings with advanced filtering
- `GET /strings/filter-by-natural-language` - Natural language query filtering
- `DELETE /strings/{string_value}` - Remove string from system
- `GET /me` - Profile endpoint with cat facts (legacy)

### Technical Features
- Rate limiting (30 requests/minute per IP)
- Comprehensive error handling with appropriate HTTP status codes
- CORS enabled for cross-origin requests
- Input validation and sanitization
- In-memory storage (production-ready for database integration)

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn

## 🛠️ Installation

1. Clone the repository:
```bash
git clone https://github.com/Mavooma/hngi13-stage0-backend
cd hng-stage-0-backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory:
```env
PORT=3000
```

4. Update your personal information in `server.js` (lines 63-65)

## 🏃 Running Locally

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

The server will start on `http://localhost:3000`

## 📡 API Endpoints

### 1. Create/Analyze String
**POST /strings**

Creates a new string analysis or returns existing analysis if string already exists.

**Request Body:**
```json
{
  "value": "string to analyze"
}
```

**Success Response (201 Created):**
```json
{
  "id": "sha256_hash_value",
  "value": "string to analyze",
  "properties": {
    "length": 16,
    "is_palindrome": false,
    "unique_characters": 12,
    "word_count": 3,
    "sha256_hash": "abc123...",
    "character_frequency_map": {
      "s": 2,
      "t": 3,
      "r": 2
    }
  },
  "created_at": "2025-01-27T10:00:00Z"
}
```

**Error Responses:**
- `409 Conflict` - String already exists
- `400 Bad Request` - Invalid request body or missing "value" field
- `422 Unprocessable Entity` - Invalid data type for "value" (must be string)

### 2. Get Specific String
**GET /strings/{string_value}`

Retrieves analysis for a specific string.

**Success Response (200 OK):**
```json
{
  "id": "sha256_hash_value",
  "value": "requested string",
  "properties": { /* same as above */ },
  "created_at": "2025-01-27T10:00:00Z"
}
```

**Error Responses:**
- `404 Not Found` - String does not exist

### 3. Get All Strings with Filtering
**GET /strings?is_palindrome=true&min_length=5&max_length=20&word_count=2&contains_character=a**

Retrieves all strings with optional filtering.

**Query Parameters:**
- `is_palindrome` - boolean (true/false)
- `min_length` - integer (minimum string length)
- `max_length` - integer (maximum string length)
- `word_count` - integer (exact word count)
- `contains_character` - string (single character to search for)

**Success Response (200 OK):**
```json
{
  "data": [
    {
      "id": "hash1",
      "value": "string1",
      "properties": { /* ... */ },
      "created_at": "2025-01-27T10:00:00Z"
    }
  ],
  "count": 15,
  "filters_applied": {
    "is_palindrome": true,
    "min_length": 5,
    "max_length": 20,
    "word_count": 2,
    "contains_character": "a"
  }
}
```

### 4. Natural Language Filtering
**GET /strings/filter-by-natural-language?query=all%20single%20word%20palindromic%20strings**

Filter strings using natural language descriptions.

**Example Queries:**
- "all single word palindromic strings" → `word_count=1, is_palindrome=true`
- "strings longer than 10 characters" → `min_length=11`
- "palindromic strings that contain the first vowel" → `is_palindrome=true, contains_character=a`
- "strings containing the letter z" → `contains_character=z`

**Success Response (200 OK):**
```json
{
  "data": [ /* array of matching strings */ ],
  "count": 3,
  "interpreted_query": {
    "original": "all single word palindromic strings",
    "parsed_filters": {
      "word_count": 1,
      "is_palindrome": true
    }
  }
}
```

### 5. Delete String
**DELETE /strings/{string_value}`

Removes a string from the system.

**Success Response (204 No Content):** Empty response body

**Error Responses:**
- `404 Not Found` - String does not exist

### 6. Profile Endpoint (Legacy)
**GET /me**

Returns user profile with a random cat fact.

**Response:**
```json
{
  "status": "success",
  "user": {
    "email": "mavumavuyelwa@gmail.com",
    "name": "Vuyelwa Mavuma",
    "stack": "Node.js/Express"
  },
  "timestamp": "2025-01-27T14:30:45.123Z",
  "fact": "Cats can rotate their ears 180 degrees."
}
```

### 7. Health Check
**GET /**

Returns API status and available endpoints.

## 🧪 Testing

### Automated Testing
Run the comprehensive test suite:
```bash
node tests/apiTests.js
```

### Manual Testing Examples

**Create a string:**
```bash
curl -X POST http://localhost:3000/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "hello world"}'
```

**Get a specific string:**
```bash
curl "http://localhost:3000/strings/hello%20world"
```

**Filter palindromes:**
```bash
curl "http://localhost:3000/strings?is_palindrome=true"
```

**Natural language query:**
```bash
curl "http://localhost:3000/strings/filter-by-natural-language?query=all%20single%20word%20palindromic%20strings"
```

**Delete a string:**
```bash
curl -X DELETE "http://localhost:3000/strings/hello%20world"
```

### Test Coverage
The test suite covers:
- ✅ String creation and analysis
- ✅ Duplicate string handling
- ✅ Input validation
- ✅ String retrieval
- ✅ Advanced filtering
- ✅ Natural language queries
- ✅ String deletion
- ✅ Error handling
- ✅ Edge cases

## 📦 Dependencies

### Production Dependencies
- **express** (^5.1.0) - Web framework
- **axios** (^1.12.2) - HTTP client for external API calls
- **dotenv** (^17.2.3) - Environment variable management
- **cors** (^2.8.5) - Cross-origin resource sharing

### Development Dependencies
- **nodemon** (^3.1.10) - Development server with auto-reload

### Built-in Modules Used
- **crypto** - SHA-256 hashing functionality

## 🔧 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| PORT | Server port | 3000 |

## 🚀 Deployment

This API can be deployed to:
- Railway
- Heroku
- AWS (EC2, Elastic Beanstalk)
- DigitalOcean
- Any VPS with Node.js support

**Note:** Vercel and Render are not allowed.

## 🔒 Security Features

- **Rate Limiting**: 30 requests/minute per IP address
- **CORS Protection**: Configured headers for cross-origin requests
- **Input Validation**: Comprehensive validation for all endpoints
- **Error Handling**: Graceful error responses with appropriate HTTP status codes
- **SHA-256 Hashing**: Secure unique identification for strings
- **Environment Variables**: Sensitive configuration management
- **Timeout Protection**: 5-second timeout for external API calls

## 🐛 Error Handling

The API includes comprehensive error handling:

### HTTP Status Codes
- `200 OK` - Successful GET requests
- `201 Created` - Successful string creation
- `204 No Content` - Successful deletion
- `400 Bad Request` - Invalid request parameters
- `404 Not Found` - Resource not found
- `409 Conflict` - Duplicate string creation
- `422 Unprocessable Entity` - Invalid data types
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server errors

### Error Response Format
```json
{
  "status": "error",
  "message": "Descriptive error message"
}
```

### Validation Features
- Request body validation
- Query parameter type checking
- String existence verification
- Natural language query parsing validation

## 🏗️ Architecture

### Project Structure
```
hngi13-stage0-backend/
├── services/
│   └── stringAnalysisService.js    # Core string analysis logic
├── routes/
│   └── stringRoutes.js             # API route definitions
├── tests/
│   └── apiTests.js                 # Comprehensive test suite
├── server.js                       # Main application entry point
├── package.json                    # Dependencies and scripts
└── README.md                       # This documentation
```

### Service Layer
- **StringAnalysisService**: Handles all string analysis computations
- **In-memory Storage**: Uses Map for fast string lookups by SHA-256 hash
- **Modular Design**: Easy to extend with database integration

### Route Layer
- **RESTful Design**: Follows REST conventions
- **Middleware Integration**: Rate limiting, CORS, logging
- **Error Handling**: Centralized error responses

## 📝 Implementation Notes

### String Analysis Properties
- **Length**: Character count including spaces and special characters
- **Palindrome Detection**: Case-insensitive, ignores non-alphanumeric characters
- **Unique Characters**: Count of distinct characters (case-insensitive)
- **Word Count**: Words separated by whitespace (empty strings ignored)
- **SHA-256 Hash**: Cryptographic hash for unique identification
- **Character Frequency**: Case-insensitive character occurrence mapping

### Performance Considerations
- **In-memory Storage**: Fast lookups using Map data structure
- **SHA-256 Caching**: Hash used as unique identifier prevents recomputation
- **Efficient Filtering**: Array methods for query processing
- **Rate Limiting**: Prevents abuse and ensures fair usage

### Data Persistence
- **Current**: In-memory storage (resets on server restart)
- **Production Ready**: Service layer designed for easy database integration
- **Unique Identification**: SHA-256 hashes ensure no duplicates

## 👤 Author

**Vuyelwa Mavuma**
- Email: mavumavuyelwa@gmail.com
- GitHub: [@mavooma](https://github.com/mavooma)

## 📄 License

MIT

---

Built for HNG intership - Stage 0 Task