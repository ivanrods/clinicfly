import Patient from './patient';
import Doctor from './doctor';
import Appointment from './appointment';
import MedicalRecord from './medical-record';

// Appointment Associations

Patient.hasMany(Appointment, {
  foreignKey: 'patientId',
  as: 'appointments',
});

Appointment.belongsTo(Patient, {
  foreignKey: 'patientId',
  as: 'patient',
});

Doctor.hasMany(Appointment, {
  foreignKey: 'doctorId',
  as: 'appointments',
});

Appointment.belongsTo(Doctor, {
  foreignKey: 'doctorId',
  as: 'doctor',
});

// MedicalRecord Associations

Patient.hasMany(MedicalRecord, {
  foreignKey: 'patientId',
  as: 'medicalRecords',
});
MedicalRecord.belongsTo(Patient, {
  foreignKey: 'patientId',
  as: 'patient',
});

Doctor.hasMany(MedicalRecord, {
  foreignKey: 'doctorId',
  as: 'medicalRecords',
});
MedicalRecord.belongsTo(Doctor, {
  foreignKey: 'doctorId',
  as: 'doctor',
});

Appointment.hasMany(MedicalRecord, {
  foreignKey: 'appointmentId',
  as: 'medicalRecord',
});
MedicalRecord.belongsTo(Appointment, {
  foreignKey: 'appointmentId',
  as: 'appointment',
});
