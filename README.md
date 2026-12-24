
# CineSync

Distributed Cinema Ticket Booking System

Final Project - Distributed Systems 2026/2027

## Project Overview

CineSync is a cinema ticket booking application based on Microservices Architecture.

The system allows users to browse movies and make seat reservations while preventing double booking through database-level concurrency control.

## Planned Architecture

- API Gateway
- Service Registry
- Authentication Service
- Booking Service
- Notification Service

## Technologies

- Node.js and Express.js
- PostgreSQL
- HashiCorp Consul
- Docker
- REST APIs

### Planned Technologies

- RabbitMQ
- JWT Authentication

## Current Progress

### Booking Service
- Booking Service implemented with Express.js
- GET /health endpoint
- GET /movies endpoint retrieving movies from PostgreSQL
- POST /bookings endpoint for seat reservations
- Database integration using node-postgres (pg)
- Environment configuration using dotenv
- GET /showtimes endpoint for movie schedules
- GET /showtimes/:id/seats endpoint for seat availability
- PATCH /bookings/:id/cancel endpoint for booking cancellation

### API Gateway
- API Gateway implemented using Express.js
- API routing to Booking Service
- API communication tested with Postman

### Service Registry
- Service Registry implemented using HashiCorp Consul
- Automatic Booking Service registration
- Dynamic service discovery through API Gateway
- Service health checks
- Integration tested successfully

### PostgreSQL Database
- PostgreSQL 17 running in Docker
- Persistent Docker volume for database storage
- Database schema created with five tables:
  - movies
  - halls
  - seats
  - showtimes
  - bookings
- Sample movie, hall, seat, and showtime data inserted

### Concurrency Control
- Double booking prevention using PostgreSQL unique partial index
- HTTP 409 Conflict returned for duplicate seat reservations
- Concurrent booking test implemented using Promise.all()
- Verified that only one of two simultaneous requests can successfully reserve the same seat

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Check Booking Service status |
| GET | /movies | Retrieve movies from PostgreSQL |
| POST | /bookings | Create a seat reservation |

Booking Service runs locally on port 3002.

API Gateway runs locally on port 3000 and forwards requests through `/api`.

## Next Steps

- Implement APIs for showtimes and available seats
- Implement booking cancellation
- Develop Authentication Service with JWT
- Implement Notification Service and RabbitMQ messaging
- Add scheduled reminders before movie start times
- Containerize application services with Docker
- Prepare cloud deployment
- Complete documentation and integration testing
