# Hotel Offer Orchestrator

A microservice that aggregates hotel offers from multiple suppliers, deduplicates them, and returns the best-priced options. Built with Node.js, TypeScript, Temporal.io for orchestration, and Redis for caching.

## Features

- Parallel API calls to multiple hotel suppliers using Temporal workflows
- Smart deduplication based on hotel names with price comparison
- Redis caching for improved performance
- Price range filtering
- Health check endpoint with supplier status monitoring
- Docker containerization for easy deployment

## Tech Stack

- **Node.js** with **TypeScript**
- **Express** - Web framework
- **Temporal.io** - Workflow orchestration
- **Redis** - Caching layer
- **Docker & Docker Compose** - Containerization
- **Winston** - Logging

## Project Structure

```
hotel-offer-orchestrator/
├── src/
│   ├── activities/         # Temporal activities (supplier API calls)
│   ├── workflows/          # Temporal workflows (orchestration logic)
│   ├── routes/            # Express routes
│   ├── config/            # Configuration
│   ├── types/             # TypeScript types
│   └── utils/             # Utilities (logger, redis, mock data)
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Setup & Installation

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local development)
- npm or yarn

### Quick Start with Docker

1. Clone the repository:
```bash
git clone <repository-url>
cd hotel-offer-orchestrator
```

2. Start all services using Docker Compose:
```bash
docker-compose up --build
```

This will start:
- Express API server (port 3000)
- Redis (port 6379)
- Temporal server (port 7233)
- PostgreSQL (for Temporal)
- Temporal worker

3. Wait for all services to be healthy (check logs)

4. Test the API:
```bash
curl "http://localhost:3000/api/hotels?city=delhi"
```

### Local Development Setup

1. Install dependencies:
```bash
npm install
```

2. Copy environment variables:
```bash
cp .env.example .env
```

3. Start Redis and Temporal locally (or use Docker Compose for just these):
```bash
docker-compose up redis temporal postgresql
```

4. In one terminal, start the API server:
```bash
npm run dev
```

5. In another terminal, start the Temporal worker:
```bash
npm run worker
```

## API Endpoints

### Get Hotels

```
GET /api/hotels?city={city}&minPrice={min}&maxPrice={max}
```

**Parameters:**
- `city` (required) - City name (e.g., delhi, mumbai)
- `minPrice` (optional) - Minimum price filter
- `maxPrice` (optional) - Maximum price filter

**Example:**
```bash
curl "http://localhost:3000/api/hotels?city=delhi"
curl "http://localhost:3000/api/hotels?city=delhi&minPrice=5000&maxPrice=8000"
```

**Response:**
```json
[
  {
    "name": "Holtin",
    "price": 5340,
    "supplier": "Supplier B",
    "commissionPct": 20
  },
  {
    "name": "Radison",
    "price": 5900,
    "supplier": "Supplier A",
    "commissionPct": 13
  }
]
```

### Health Check

```
GET /health
```

Returns the health status of the service and both suppliers.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "suppliers": {
    "supplierA": "healthy",
    "supplierB": "healthy"
  }
}
```

### Mock Supplier Endpoints

These are internal mock endpoints used by the Temporal workflow:

- `GET /supplierA/hotels?city={city}`
- `GET /supplierB/hotels?city={city}`

## How It Works

1. **Client Request**: User requests hotels for a specific city
2. **Cache Check**: System checks Redis for cached results
3. **Temporal Workflow**: If no cache, Temporal workflow is triggered:
   - Calls Supplier A and Supplier B in parallel
   - Collects responses from both suppliers
4. **Deduplication**: Hotels with the same name are deduplicated, keeping the cheaper option
5. **Caching**: Results are cached in Redis for 5 minutes
6. **Price Filtering**: If price range is specified, results are filtered
7. **Response**: Final list is returned to the client

## Testing

### Using Postman

Import the provided Postman collection:
```bash
Hotel-Orchestrator.postman_collection.json
```

The collection includes test cases for:
- Valid city queries
- Price filtering
- Empty results
- Missing parameters
- Health checks
- Direct supplier calls

### Manual Testing

```bash
# Test valid city
curl "http://localhost:3000/api/hotels?city=delhi"

# Test with price filter
curl "http://localhost:3000/api/hotels?city=delhi&minPrice=5000&maxPrice=8000"

# Test empty results
curl "http://localhost:3000/api/hotels?city=bangalore"

# Test health check
curl "http://localhost:3000/health"
```

## Configuration

Environment variables (`.env`):

```env
PORT=3000
BASE_URL=http://localhost:3000
TEMPORAL_ADDRESS=localhost:7233
TEMPORAL_NAMESPACE=default
TEMPORAL_TASK_QUEUE=hotel-orchestrator
REDIS_HOST=localhost
REDIS_PORT=6379
```

## Deployment

### Using Docker Compose

```bash
docker-compose up -d
```

### Building for Production

```bash
npm run build
npm start
```

## Monitoring & Logs

- Application logs are output to console using Winston
- Temporal UI available at: http://localhost:8233
- Redis can be monitored using redis-cli

## Mock Data

The system includes mock data for two cities:
- **Delhi**: 4 hotels in Supplier A, 4 in Supplier B (with overlaps)
- **Mumbai**: 1 hotel in each supplier

Hotels "Holtin", "Radison", and "Taj Palace" appear in both suppliers with different prices to demonstrate deduplication.

## Error Handling

- Supplier failures are gracefully handled (empty results returned)
- Invalid parameters return 400 status codes
- Server errors return 500 status codes
- All errors are logged

## Future Improvements

- Add unit and integration tests
- Implement authentication
- Add more suppliers
- Implement rate limiting
- Add metrics and monitoring
- Support for more filter options (rating, amenities, etc.)

## License

ISC
