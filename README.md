
# CineSync

Distributed Cinema Ticket Booking System

Final Project - Distributed Systems 2026/2027

## Project Overview

CineSync is a cinema ticket booking application
based on Microservices Architecture.

The system will allow users to browse movies,
select seats, and make reservations.

## Planned Architecture

- API Gateway
- Service Registry
- Authentication Service
- Booking Service
- Notification Service

## Technologies

- Node.js and Express.js
- PostgreSQL
- RabbitMQ
- Docker
- REST APIs
- JWT Authentication


## Current Progress

- Initial project structure created
- Booking Service implemented with Express.js
- GET /health and GET /movies endpoints
- API Gateway implemented
- API Gateway routing to Booking Service
- API communication tested with Postman
- Service Registry implemented using HashiCorp Consul
- Automatic Booking Service registration in Consul
- Dynamic service discovery through API Gateway
- Service health checks
- API Gateway and Consul integration tested with Postman