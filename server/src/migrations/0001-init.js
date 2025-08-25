/** @param {import('sequelize').QueryInterface} queryInterface */
export async function up(queryInterface) {
  const { DataTypes } = await import('sequelize');

  await queryInterface.createTable('users', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    passwordHash: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.ENUM('ADMIN', 'SUPERVISOR', 'OPERATOR', 'VIEWER'), allowNull: false },
    fullName: { type: DataTypes.STRING, allowNull: false },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    deletedAt: { type: DataTypes.DATE },
  });

  await queryInterface.createTable('machines', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    code: { type: DataTypes.STRING, allowNull: false, unique: true },
    location: { type: DataTypes.STRING },
    isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    deletedAt: { type: DataTypes.DATE },
  });

  await queryInterface.createTable('cleaning_logs', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    machineId: { type: DataTypes.UUID, allowNull: false, references: { model: 'machines', key: 'id' } },
    performedByUserId: { type: DataTypes.UUID, allowNull: false, references: { model: 'users', key: 'id' } },
    verifiedByUserId: { type: DataTypes.UUID, allowNull: true, references: { model: 'users', key: 'id' } },
    startedAt: { type: DataTypes.DATE, allowNull: false },
    finishedAt: { type: DataTypes.DATE },
    status: { type: DataTypes.ENUM('DRAFT', 'SUBMITTED', 'VERIFIED', 'REJECTED'), allowNull: false, defaultValue: 'DRAFT' },
    notes: { type: DataTypes.TEXT },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    updatedAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    deletedAt: { type: DataTypes.DATE },
  });

  await queryInterface.createTable('audit_logs', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    userId: { type: DataTypes.UUID, allowNull: true, references: { model: 'users', key: 'id' } },
    entity: { type: DataTypes.STRING, allowNull: false },
    entityId: { type: DataTypes.UUID, allowNull: false },
    action: { type: DataTypes.STRING, allowNull: false },
    changes: { type: DataTypes.JSONB },
    createdAt: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });
}

/** @param {import('sequelize').QueryInterface} queryInterface */
export async function down(queryInterface) {
  await queryInterface.dropTable('audit_logs');
  await queryInterface.dropTable('cleaning_logs');
  await queryInterface.dropTable('machines');
  await queryInterface.dropTable('users');
}

