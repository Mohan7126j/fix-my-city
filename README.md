# Civic Issue Reporter

A full-stack web application built with the RENS stack (React, Express, Node.js, SQL) for reporting and managing civic issues in urban areas.

## Project Structure

This monorepo contains several packages:

- **api-server**: Express.js backend API server
- **urban-civic-connect**: React frontend application
- **mockup-sandbox**: Development mockup environment
- **lib/api-client-react**: React client for API interactions
- **lib/api-spec**: OpenAPI specifications
- **lib/api-zod**: Zod schemas for API validation
- **lib/db**: Database schema and migrations using Drizzle
- **scripts**: Utility scripts

## Features

- Report civic issues (potholes, broken streetlights, etc.)
- Admin dashboard for managing reports
- User authentication and authorization
- Category-based issue classification
- Real-time updates

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- pnpm
- PostgreSQL (or your preferred SQL database)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Set up the database:
   ```bash
   cd lib/db
   pnpm run migrate
   ```

4. Start the development servers:
   ```bash
   # API server
   cd api-server
   pnpm run dev

   # Frontend
   cd urban-civic-connect
   pnpm run dev
   ```

## Technologies Used

- **Frontend**: React, TypeScript, Vite
- **Backend**: Node.js, Express.js, TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **API**: OpenAPI specification with Zod validation
- **Build Tool**: pnpm workspaces

## Contributing

Please read the contributing guidelines before making changes.

## License

This project is licensed under the MIT License.