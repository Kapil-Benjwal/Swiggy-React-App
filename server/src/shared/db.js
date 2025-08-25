import { Sequelize, DataTypes } from 'sequelize';
import { config } from './config.js';

export const sequelize = new Sequelize(config.db.url, {
  dialect: 'postgres',
  logging: false,
  dialectOptions: config.db.ssl ? { ssl: { require: true, rejectUnauthorized: false } } : undefined,
});

// Models
export const Models = {};

// User model with RBAC roles
Models.User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: {
      type: DataTypes.ENUM('ADMIN', 'SUPERVISOR', 'OPERATOR', 'VIEWER'),
      allowNull: false,
      defaultValue: 'VIEWER',
    },
    fullName: { type: DataTypes.STRING, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'users', paranoid: true }
);

// Machine model
Models.Machine = sequelize.define(
  'Machine',
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    name: { type: DataTypes.STRING, allowNull: false },
    code: { type: DataTypes.STRING, allowNull: false, unique: true },
    location: { type: DataTypes.STRING },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  { tableName: 'machines', paranoid: true }
);

// CleaningLog model
Models.CleaningLog = sequelize.define(
  'CleaningLog',
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    machineId: { type: DataTypes.UUID, allowNull: false },
    performedByUserId: { type: DataTypes.UUID, allowNull: false },
    verifiedByUserId: { type: DataTypes.UUID, allowNull: true },
    startedAt: { type: DataTypes.DATE, allowNull: false },
    finishedAt: { type: DataTypes.DATE, allowNull: true },
    status: {
      type: DataTypes.ENUM('DRAFT', 'SUBMITTED', 'VERIFIED', 'REJECTED'),
      allowNull: false,
      defaultValue: 'DRAFT',
    },
    notes: { type: DataTypes.TEXT },
  },
  { tableName: 'cleaning_logs', paranoid: true }
);

// AuditLog model
Models.AuditLog = sequelize.define(
  'AuditLog',
  {
    id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    userId: { type: DataTypes.UUID, allowNull: true },
    entity: { type: DataTypes.STRING, allowNull: false },
    entityId: { type: DataTypes.UUID, allowNull: false },
    action: { type: DataTypes.STRING, allowNull: false },
    changes: { type: DataTypes.JSONB, allowNull: true },
  },
  { tableName: 'audit_logs', timestamps: true, updatedAt: false }
);

// Associations
Models.Machine.hasMany(Models.CleaningLog, { foreignKey: 'machineId' });
Models.CleaningLog.belongsTo(Models.Machine, { foreignKey: 'machineId' });

Models.User.hasMany(Models.CleaningLog, { foreignKey: 'performedByUserId', as: 'performedLogs' });
Models.CleaningLog.belongsTo(Models.User, { foreignKey: 'performedByUserId', as: 'performedBy' });

Models.User.hasMany(Models.CleaningLog, { foreignKey: 'verifiedByUserId', as: 'verifiedLogs' });
Models.CleaningLog.belongsTo(Models.User, { foreignKey: 'verifiedByUserId', as: 'verifiedBy' });

Models.User.hasMany(Models.AuditLog, { foreignKey: 'userId' });
Models.AuditLog.belongsTo(Models.User, { foreignKey: 'userId' });

