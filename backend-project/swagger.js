/**
 * Swagger / OpenAPI 3.0 Configuration
 * Visit http://localhost:5000/api-docs to see the interactive UI
 */

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: '🅿️ PSSMS — Parking Space Sales Management System',
      version: '1.0.0',
      description: `
## Parking Space Sales Management System API

A full-featured REST API for managing parking operations including:
- 🔐 User authentication
- 🚗 Car registration
- 🅿️ Parking slot management
- 📋 Entry/exit records with automatic duration calculation
- 💳 Payment processing
- 📊 Daily revenue reports

### Fee Calculation
- **Rate**: 500 RWF per hour
- **Minimum charge**: 500 RWF (1 hour minimum)
- Duration is rounded up to the nearest hour

### Authentication
Pass the user ID returned from login in the \`x-user-id\` header for protected routes.
      `,
      contact: {
        name: 'PSSMS Support',
        email: 'support@smartpark.rw'
      }
    },
    servers: [
      {
        url: 'http://localhost:5000',
        description: 'Local Development Server'
      }
    ],
    tags: [
      { name: 'Auth',    description: 'User registration and login' },
      { name: 'Cars',    description: 'Vehicle registration and management' },
      { name: 'Slots',   description: 'Parking slot management' },
      { name: 'Records', description: 'Parking entry and exit records' },
      { name: 'Payments',description: 'Payment processing and reports' }
    ],
    components: {
      securitySchemes: {
        UserIdAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'x-user-id',
          description: 'Paste the **id** value returned from the /api/users/login response'
        }
      },
      schemas: {
        // ── User ──────────────────────────────────────────────────────────
        RegisterInput: {
          type: 'object',
          required: ['username', 'password'],
          properties: {
            username: { type: 'string', example: 'manager01' },
            password: {
              type: 'string',
              example: 'Secret123',
              description: 'Min 8 chars, must include 1 uppercase letter and 1 number'
            },
            role: { type: 'string', enum: ['admin', 'manager'], example: 'manager' }
          }
        },
        LoginInput: {
          type: 'object',
          required: ['username', 'password'],
          properties: {
            username: { type: 'string', example: 'manager01' },
            password: { type: 'string', example: 'Secret123' }
          }
        },
        // ── Car ───────────────────────────────────────────────────────────
        CarInput: {
          type: 'object',
          required: ['plateNumber', 'driverName', 'phoneNumber'],
          properties: {
            plateNumber:  { type: 'string', example: 'RAB 123 A' },
            driverName:   { type: 'string', example: 'Jean Baptiste' },
            phoneNumber:  { type: 'string', example: '0781234567', description: 'Exactly 10 digits' }
          }
        },
        Car: {
          type: 'object',
          properties: {
            _id:          { type: 'string', example: '64a1b2c3d4e5f6789abcdef0' },
            plateNumber:  { type: 'string', example: 'RAB 123 A' },
            driverName:   { type: 'string', example: 'Jean Baptiste' },
            phoneNumber:  { type: 'string', example: '0781234567' },
            createdAt:    { type: 'string', format: 'date-time' }
          }
        },
        // ── Slot ──────────────────────────────────────────────────────────
        SlotInput: {
          type: 'object',
          required: ['slotNumber'],
          properties: {
            slotNumber: { type: 'integer', example: 1 },
            slotStatus: { type: 'string', enum: ['Available', 'Occupied'], example: 'Available' }
          }
        },
        Slot: {
          type: 'object',
          properties: {
            _id:        { type: 'string', example: '64a1b2c3d4e5f6789abcdef1' },
            slotNumber: { type: 'integer', example: 1 },
            slotStatus: { type: 'string', enum: ['Available', 'Occupied'] }
          }
        },
        // ── Record ────────────────────────────────────────────────────────
        RecordInput: {
          type: 'object',
          required: ['carId', 'slotId'],
          properties: {
            carId:  { type: 'string', example: '64a1b2c3d4e5f6789abcdef0', description: 'Car _id from /api/cars' },
            slotId: { type: 'string', example: '64a1b2c3d4e5f6789abcdef1', description: 'Slot _id from /api/slots' }
          }
        },
        Record: {
          type: 'object',
          properties: {
            _id:       { type: 'string' },
            carId:     { $ref: '#/components/schemas/Car' },
            slotId:    { $ref: '#/components/schemas/Slot' },
            entryTime: { type: 'string', format: 'date-time' },
            exitTime:  { type: 'string', format: 'date-time', nullable: true },
            duration:  { type: 'integer', description: 'Duration in minutes' },
            status:    { type: 'string', enum: ['Active', 'Completed'] }
          }
        },
        // ── Payment ───────────────────────────────────────────────────────
        PaymentInput: {
          type: 'object',
          required: ['recordId', 'amountPaid'],
          properties: {
            recordId:   { type: 'string', example: '64a1b2c3d4e5f6789abcdef2' },
            amountPaid: { type: 'number', example: 1500, description: 'Amount in RWF' }
          }
        },
        // ── Error ─────────────────────────────────────────────────────────
        Error: {
          type: 'object',
          properties: {
            message: { type: 'string', example: 'Something went wrong' }
          }
        }
      }
    }
  },
  // Point to route files that contain JSDoc @swagger comments
  apis: ['./routes/*.js']
};

module.exports = swaggerJsdoc(options);
