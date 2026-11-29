import sequelize from '../../config/database';
import {
  CreationOptional,
  DataTypes,
  InferAttributes,
  InferCreationAttributes,
  Model,
} from 'sequelize';
import type { NonAttribute } from 'sequelize';
import type Appointment from './appointment';
import type Doctor from './doctor';
import type Patient from './patient';

class MedicalRecord extends Model<
  InferAttributes<MedicalRecord>,
  InferCreationAttributes<MedicalRecord>
> {
  declare id: CreationOptional<number>;
  declare appointmentId: number;
  declare patientId: number;
  declare doctorId: number;
  declare chiefComplaint: string;
  declare diagnosis: string;
  declare notes: string | null;
  declare appointment?: NonAttribute<Appointment>;
  declare patient?: NonAttribute<Patient>;
  declare doctor?: NonAttribute<Doctor>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

MedicalRecord.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    appointmentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: { model: 'appointments', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    patientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'patients', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    doctorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'doctors', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    },
    chiefComplaint: { type: DataTypes.TEXT, allowNull: false },
    diagnosis: { type: DataTypes.TEXT, allowNull: false },
    notes: { type: DataTypes.TEXT, allowNull: true },
    createdAt: { type: DataTypes.DATE, allowNull: false },
    updatedAt: { type: DataTypes.DATE, allowNull: false },
  },
  {
    sequelize,
    modelName: 'MedicalRecord',
    tableName: 'medical_records',
    timestamps: true,
  },
);

export default MedicalRecord;
