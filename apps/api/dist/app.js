// src/app.ts
import "dotenv/config";
import querystring from "querystring";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

// src/modules/auth/routes/auth-routes.ts
import { Router } from "express";

// src/modules/auth/services/auth-service.ts
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// src/shared/errors/app-error.ts
var AppError = class extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = "AppError";
  }
  statusCode;
};

// src/shared/config/database.ts
import { Sequelize } from "sequelize";
import dotenv from "dotenv";
dotenv.config();
var databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL environment variable is not defined");
}
var sequelize = new Sequelize(databaseUrl, {
  dialect: "postgres",
  logging: false
});
var database_default = sequelize;

// src/shared/database/models/user.ts
import {
  DataTypes,
  Model
} from "sequelize";

// src/shared/auth/roles.ts
var USER_ROLES = ["ADMIN", "RECEPTIONIST", "DOCTOR"];
function isUserRole(value) {
  return typeof value === "string" && USER_ROLES.includes(value);
}

// src/shared/database/models/user.ts
var User = class extends Model {
};
User.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM(...USER_ROLES),
      allowNull: false,
      defaultValue: "RECEPTIONIST"
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false
    }
  },
  {
    sequelize: database_default,
    modelName: "User",
    tableName: "users",
    timestamps: true
  }
);
var user_default = User;

// src/shared/database/models/doctor.ts
import {
  DataTypes as DataTypes2,
  Model as Model2
} from "sequelize";
var Doctor = class extends Model2 {
};
Doctor.init(
  {
    id: { type: DataTypes2.INTEGER, autoIncrement: true, primaryKey: true },
    userId: {
      type: DataTypes2.INTEGER,
      allowNull: true,
      unique: true,
      references: { model: "users", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "SET NULL"
    },
    name: { type: DataTypes2.STRING, allowNull: false },
    crm: { type: DataTypes2.STRING, allowNull: false, unique: true },
    specialty: { type: DataTypes2.STRING, allowNull: false },
    phone: { type: DataTypes2.STRING, allowNull: true },
    email: { type: DataTypes2.STRING, allowNull: false, unique: true },
    isActive: {
      type: DataTypes2.BOOLEAN,
      allowNull: false,
      defaultValue: true
    },
    createdAt: { type: DataTypes2.DATE, allowNull: false },
    updatedAt: { type: DataTypes2.DATE, allowNull: false }
  },
  {
    sequelize: database_default,
    modelName: "Doctor",
    tableName: "doctors",
    timestamps: true
  }
);
var doctor_default = Doctor;

// src/modules/auth/repository/auth-repository.ts
var AuthRepository = class {
  async findUserByEmail(email) {
    return user_default.findOne({ where: { email } });
  }
  async findDoctorByUserId(userId) {
    return doctor_default.findOne({ where: { userId } });
  }
};
var auth_repository_default = AuthRepository;

// src/modules/auth/services/auth-service.ts
var authService = class {
  authRepository;
  constructor() {
    this.authRepository = new auth_repository_default();
  }
  async login(email, password) {
    const user = await this.authRepository.findUserByEmail(email);
    if (!user) {
      throw new AppError("E-mail ou senha inv\xE1lidos", 401);
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError("E-mail ou senha inv\xE1lidos", 401);
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new AppError("JWT secret is not defined", 500);
    }
    let doctorId;
    if (user.role === "DOCTOR") {
      const doctor = await this.authRepository.findDoctorByUserId(user.id);
      if (!doctor) {
        throw new AppError(
          "Usu\xE1rio m\xE9dico sem v\xEDnculo com cadastro de m\xE9dico",
          403
        );
      }
      if (!doctor.isActive) {
        throw new AppError("M\xE9dico inativo", 403);
      }
      doctorId = doctor.id;
    }
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      ...doctorId !== void 0 ? { doctorId } : {}
    };
    const expiresIn = process.env.JWT_EXPIRES_IN ?? "1h";
    const token = jwt.sign(payload, secret, { expiresIn });
    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        ...doctorId !== void 0 ? { doctorId } : {}
      },
      token
    };
  }
};
var auth_service_default = new authService();

// src/modules/auth/validation/auth-validation.ts
import z from "zod";
var loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(50)
});

// src/modules/auth/controllers/auth-controller.ts
var authController = class {
  async login(req, res) {
    const data = loginSchema.parse(req.body);
    const result = await auth_service_default.login(data.email, data.password);
    return res.status(200).json(result);
  }
};
var auth_controller_default = new authController();

// src/modules/auth/routes/auth-routes.ts
var router = Router();
router.post("/login", auth_controller_default.login);
var auth_routes_default = router;

// src/modules/patients/routes/patient-routes.ts
import { Router as Router2 } from "express";

// src/shared/database/models/patient.ts
import {
  DataTypes as DataTypes3,
  Model as Model3
} from "sequelize";
var Patient = class extends Model3 {
};
Patient.init(
  {
    id: { type: DataTypes3.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes3.STRING, allowNull: false },
    cpf: { type: DataTypes3.STRING, allowNull: false, unique: true },
    birthDate: { type: DataTypes3.DATEONLY, allowNull: false },
    gender: {
      type: DataTypes3.ENUM("male", "female", "other"),
      allowNull: false
    },
    phone: { type: DataTypes3.STRING, allowNull: true },
    email: { type: DataTypes3.STRING, allowNull: false, unique: true },
    createdAt: {
      type: DataTypes3.DATE,
      allowNull: false
    },
    updatedAt: {
      type: DataTypes3.DATE,
      allowNull: false
    }
  },
  {
    sequelize: database_default,
    modelName: "Patient",
    tableName: "patients",
    timestamps: true
  }
);
var patient_default = Patient;

// src/modules/patients/repository/patient-repository.ts
var PatientRepository = class {
  async createPatient(patientData) {
    return patient_default.create(patientData);
  }
  async findAllPatients() {
    return patient_default.findAll({
      order: [["name", "ASC"]]
    });
  }
  async findPatientById(id) {
    return patient_default.findByPk(id);
  }
  async updatePatient(id, updateData) {
    const patient = await patient_default.findByPk(id);
    if (!patient) {
      return null;
    }
    return patient.update(updateData);
  }
  async deletePatient(id) {
    const deletedCount = await patient_default.destroy({ where: { id } });
    return deletedCount > 0;
  }
  async findPatientByCpf(cpf) {
    return patient_default.findOne({ where: { cpf } });
  }
  async findPatientByEmail(email) {
    return patient_default.findOne({ where: { email } });
  }
};
var patient_repository_default = PatientRepository;

// src/modules/patients/services/patient-service.ts
var PatientService = class {
  constructor(patientRepository) {
    this.patientRepository = patientRepository;
  }
  patientRepository;
  async getPatientById(patientId) {
    return this.patientRepository.findPatientById(patientId);
  }
  async getAllPatients() {
    return this.patientRepository.findAllPatients();
  }
  async createPatient(patientData) {
    const [cpfInUse, emailInUse] = await Promise.all([
      this.patientRepository.findPatientByCpf(patientData.cpf),
      this.patientRepository.findPatientByEmail(patientData.email)
    ]);
    if (cpfInUse) {
      throw new AppError("CPF j\xE1 cadastrado", 409);
    }
    if (emailInUse) {
      throw new AppError("E-mail j\xE1 cadastrado", 409);
    }
    return this.patientRepository.createPatient(patientData);
  }
  async updatePatient(patientId, updateData) {
    const patient = await this.patientRepository.findPatientById(patientId);
    if (!patient) {
      return null;
    }
    if (updateData.cpf && updateData.cpf !== patient.cpf) {
      const cpfInUse = await this.patientRepository.findPatientByCpf(
        updateData.cpf
      );
      if (cpfInUse) {
        throw new AppError("CPF j\xE1 cadastrado", 409);
      }
    }
    if (updateData.email && updateData.email !== patient.email) {
      const emailInUse = await this.patientRepository.findPatientByEmail(
        updateData.email
      );
      if (emailInUse) {
        throw new AppError("E-mail j\xE1 cadastrado", 409);
      }
    }
    return this.patientRepository.updatePatient(patientId, updateData);
  }
  async deletePatient(patientId) {
    return this.patientRepository.deletePatient(patientId);
  }
};
var patient_service_default = new PatientService(new patient_repository_default());

// src/modules/patients/validation/patient-validation.ts
import { z as z2 } from "zod";
var createPatientSchema = z2.object({
  name: z2.string().min(2).max(100),
  cpf: z2.string().regex(/^\d{11}$/, "CPF deve ter 11 d\xEDgitos"),
  birthDate: z2.iso.date(),
  gender: z2.enum(["male", "female", "other"]),
  phone: z2.string().regex(/^\d{10,11}$/).nullish(),
  email: z2.email()
});
var updatePatientSchema = createPatientSchema.partial().refine((data) => Object.keys(data).length > 0, {
  message: "Informe ao menos um campo"
});
var patientIdSchema = z2.coerce.number().int().positive();

// src/modules/patients/mappers/patient-mapper.ts
function toPatientResponse(patient) {
  return {
    id: patient.id,
    name: patient.name,
    cpf: patient.cpf,
    birthDate: patient.birthDate,
    gender: patient.gender,
    phone: patient.phone,
    email: patient.email,
    createdAt: patient.createdAt.toISOString(),
    updatedAt: patient.updatedAt.toISOString()
  };
}

// src/modules/patients/controllers/patient-controller.ts
var PatientController = class {
  async getById(req, res) {
    const patientId = patientIdSchema.parse(req.params.id);
    const patient = await patient_service_default.getPatientById(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Paciente n\xE3o encontrado" });
    }
    return res.status(200).json(toPatientResponse(patient));
  }
  async getAll(_req, res) {
    const patients = await patient_service_default.getAllPatients();
    return res.status(200).json(patients.map((patient) => toPatientResponse(patient)));
  }
  async create(req, res) {
    const data = createPatientSchema.parse(req.body);
    const patient = await patient_service_default.createPatient(data);
    return res.status(201).json(toPatientResponse(patient));
  }
  async update(req, res) {
    const patientId = patientIdSchema.parse(req.params.id);
    const data = updatePatientSchema.parse(req.body);
    const patient = await patient_service_default.updatePatient(patientId, data);
    if (!patient) {
      return res.status(404).json({ message: "Paciente n\xE3o encontrado" });
    }
    return res.status(200).json(toPatientResponse(patient));
  }
  async remove(req, res) {
    const patientId = patientIdSchema.parse(req.params.id);
    const deleted = await patient_service_default.deletePatient(patientId);
    if (!deleted) {
      return res.status(404).json({ message: "Paciente n\xE3o encontrado" });
    }
    return res.status(204).send();
  }
};
var patient_controller_default = new PatientController();

// src/shared/middlewares/auth-middleware.ts
import jwt2 from "jsonwebtoken";
function isAuthPayload(payload) {
  if (typeof payload === "string") {
    return false;
  }
  return typeof payload.id === "number" && typeof payload.email === "string" && isUserRole(payload.role) && (payload.doctorId === void 0 || typeof payload.doctorId === "number");
}
var authMiddleware = async (req, _res, next) => {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  if (scheme?.toLowerCase() !== "bearer" || !token) {
    return next(new AppError("Token n\xE3o informado", 401));
  }
  let decoded;
  try {
    decoded = jwt2.verify(token, process.env.JWT_SECRET);
  } catch {
    return next(new AppError("Token inv\xE1lido", 401));
  }
  if (!isAuthPayload(decoded)) {
    return next(new AppError("Token inv\xE1lido", 401));
  }
  const user = await user_default.findByPk(decoded.id);
  if (!user || user.email !== decoded.email || user.role !== decoded.role) {
    return next(new AppError("Token inv\xE1lido", 401));
  }
  let doctorId;
  if (user.role === "DOCTOR") {
    const doctor = await doctor_default.findOne({ where: { userId: user.id } });
    if (!doctor) {
      return next(
        new AppError("Usu\xE1rio m\xE9dico sem v\xEDnculo com cadastro de m\xE9dico", 403)
      );
    }
    if (!doctor.isActive) {
      return next(new AppError("M\xE9dico inativo", 403));
    }
    if (doctor.id !== decoded.doctorId) {
      return next(new AppError("Token inv\xE1lido", 401));
    }
    doctorId = doctor.id;
  }
  const authUser = {
    id: user.id,
    email: user.email,
    role: user.role,
    ...doctorId !== void 0 ? { doctorId } : {}
  };
  req.user = authUser;
  return next();
};
var auth_middleware_default = authMiddleware;

// src/shared/middlewares/authorize-middleware.ts
function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError("N\xE3o autenticado", 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError("Acesso negado", 403));
    }
    return next();
  };
}

// src/modules/patients/routes/patient-routes.ts
var router2 = Router2();
router2.use(auth_middleware_default);
router2.get(
  "/",
  authorize("ADMIN", "RECEPTIONIST", "DOCTOR"),
  patient_controller_default.getAll
);
router2.get(
  "/:id",
  authorize("ADMIN", "RECEPTIONIST", "DOCTOR"),
  patient_controller_default.getById
);
router2.post("/", authorize("ADMIN", "RECEPTIONIST"), patient_controller_default.create);
router2.patch(
  "/:id",
  authorize("ADMIN", "RECEPTIONIST"),
  patient_controller_default.update
);
router2.delete(
  "/:id",
  authorize("ADMIN", "RECEPTIONIST"),
  patient_controller_default.remove
);
var patient_routes_default = router2;

// src/shared/middlewares/error-middleware.ts
import { ZodError } from "zod";
import { UniqueConstraintError } from "sequelize";
function getHttpError(err) {
  if (typeof err !== "object" || err === null) {
    return null;
  }
  const candidate = err;
  const status = typeof candidate.status === "number" ? candidate.status : typeof candidate.statusCode === "number" ? candidate.statusCode : null;
  if (status === null) {
    return null;
  }
  return {
    status,
    ...typeof candidate.type === "string" ? { type: candidate.type } : {}
  };
}
function errorMiddleware(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ message: err.message });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: "Dados inv\xE1lidos",
      errors: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });
  }
  if (err instanceof UniqueConstraintError) {
    return res.status(409).json({ message: "Registro j\xE1 cadastrado" });
  }
  const httpError = getHttpError(err);
  if (httpError && httpError.status >= 400 && httpError.status < 500) {
    if (httpError.type === "entity.too.large") {
      return res.status(413).json({ message: "Requisi\xE7\xE3o muito grande" });
    }
    if (httpError.type === "entity.parse.failed") {
      return res.status(400).json({ message: "JSON inv\xE1lido" });
    }
    return res.status(httpError.status).json({ message: "Requisi\xE7\xE3o inv\xE1lida" });
  }
  console.error(err);
  return res.status(500).json({ message: "Erro interno do servidor" });
}

// src/shared/middlewares/xss-sanitize.ts
import { filterXSS } from "xss";
function sanitizeValue(value) {
  if (typeof value === "string") {
    return filterXSS(value);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value !== null && typeof value === "object") {
    sanitizeObject(value);
    return value;
  }
  return value;
}
function sanitizeObject(obj) {
  for (const key of Object.keys(obj)) {
    obj[key] = sanitizeValue(obj[key]);
  }
}
function sanitizeQuery(query) {
  const sanitized = {};
  for (const [key, value] of Object.entries(query)) {
    const singleValue = Array.isArray(value) ? value.at(-1) : value;
    sanitized[key] = sanitizeValue(singleValue);
  }
  return sanitized;
}
function xssSanitize(req, _res, next) {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeValue(req.body);
  }
  if (req.params && typeof req.params === "object") {
    sanitizeObject(req.params);
  }
  next();
}

// src/modules/doctors/routes/doctor-routes.ts
import { Router as Router3 } from "express";

// src/modules/doctors/repository/doctor-repository.ts
var DoctorRepository = class {
  async createDoctor(doctorData) {
    return doctor_default.create(doctorData);
  }
  async findAllDoctors(includeInactive) {
    return doctor_default.findAll({
      where: includeInactive ? {} : { isActive: true },
      order: [["name", "ASC"]]
    });
  }
  async findDoctorById(id) {
    return doctor_default.findByPk(id);
  }
  async findDoctorByCrm(crm) {
    return doctor_default.findOne({ where: { crm } });
  }
  async findDoctorByEmail(email) {
    return doctor_default.findOne({ where: { email } });
  }
  async findDoctorByUserId(userId) {
    return doctor_default.findOne({ where: { userId } });
  }
  async updateDoctor(id, updateData) {
    const doctor = await this.findDoctorById(id);
    if (!doctor) {
      return null;
    }
    return doctor.update(updateData);
  }
  async deactivateDoctor(id) {
    const doctor = await this.findDoctorById(id);
    if (!doctor) {
      return false;
    }
    await doctor.update({ isActive: false });
    return true;
  }
};
var doctor_repository_default = DoctorRepository;

// src/modules/users/repository/user-repository.ts
var UserRepository = class {
  async createUser(userData) {
    return user_default.create(userData);
  }
  async findAllUsers() {
    return user_default.findAll({
      order: [["name", "ASC"]]
    });
  }
  async findUserById(id) {
    return user_default.findByPk(id);
  }
  async findUserByEmail(email) {
    return user_default.findOne({ where: { email } });
  }
  async updateUser(id, updateData) {
    const user = await user_default.findByPk(id);
    if (!user) {
      return null;
    }
    return user.update(updateData);
  }
  async deleteUser(id) {
    const deletedCount = await user_default.destroy({ where: { id } });
    return deletedCount > 0;
  }
  async countAdmins() {
    return user_default.count({ where: { role: "ADMIN" } });
  }
};
var user_repository_default = UserRepository;

// src/modules/doctors/services/doctor-service.ts
var DoctorService = class {
  constructor(doctorRepository, userRepository) {
    this.doctorRepository = doctorRepository;
    this.userRepository = userRepository;
  }
  doctorRepository;
  userRepository;
  async getDoctorById(doctorId) {
    return this.doctorRepository.findDoctorById(doctorId);
  }
  async getAllDoctors(includeInactive) {
    return this.doctorRepository.findAllDoctors(includeInactive);
  }
  async createDoctor(doctorData) {
    const [crmInUse, emailInUse] = await Promise.all([
      this.doctorRepository.findDoctorByCrm(doctorData.crm),
      this.doctorRepository.findDoctorByEmail(doctorData.email)
    ]);
    if (crmInUse) {
      throw new AppError("CRM j\xE1 cadastrado", 409);
    }
    if (emailInUse) {
      throw new AppError("E-mail j\xE1 cadastrado", 409);
    }
    if (doctorData.userId !== void 0 && doctorData.userId !== null) {
      await this.ensureUserCanBeLinked(doctorData.userId);
    }
    return this.doctorRepository.createDoctor(doctorData);
  }
  async updateDoctor(doctorId, updateData) {
    const doctor = await this.doctorRepository.findDoctorById(doctorId);
    if (!doctor) {
      return null;
    }
    if (updateData.crm && updateData.crm !== doctor.crm) {
      const crmInUse = await this.doctorRepository.findDoctorByCrm(
        updateData.crm
      );
      if (crmInUse) {
        throw new AppError("CRM j\xE1 cadastrado", 409);
      }
    }
    if (updateData.email && updateData.email !== doctor.email) {
      const emailInUse = await this.doctorRepository.findDoctorByEmail(
        updateData.email
      );
      if (emailInUse) {
        throw new AppError("E-mail j\xE1 cadastrado", 409);
      }
    }
    if (updateData.userId !== void 0 && updateData.userId !== null && updateData.userId !== doctor.userId) {
      await this.ensureUserCanBeLinked(updateData.userId, doctorId);
    }
    return this.doctorRepository.updateDoctor(doctorId, updateData);
  }
  async deleteDoctor(doctorId) {
    return this.doctorRepository.deactivateDoctor(doctorId);
  }
  async ensureUserCanBeLinked(userId, currentDoctorId) {
    const user = await this.userRepository.findUserById(userId);
    if (!user) {
      throw new AppError("Usu\xE1rio n\xE3o encontrado", 404);
    }
    if (user.role !== "DOCTOR") {
      throw new AppError(
        "Usu\xE1rio precisa ter o papel DOCTOR para ser vinculado a um m\xE9dico",
        409
      );
    }
    const linkedDoctor = await this.doctorRepository.findDoctorByUserId(userId);
    if (linkedDoctor && linkedDoctor.id !== currentDoctorId) {
      throw new AppError("Usu\xE1rio j\xE1 vinculado a outro m\xE9dico", 409);
    }
  }
};
var doctor_service_default = new DoctorService(new doctor_repository_default(), new user_repository_default());

// src/modules/doctors/validation/doctor-validation.ts
import { z as z3 } from "zod";
var createDoctorSchema = z3.object({
  name: z3.string().min(2).max(100),
  crm: z3.string().regex(/^\d{4,7}$/, "CRM deve conter de 4 a 7 d\xEDgitos"),
  specialty: z3.string().min(2).max(100),
  phone: z3.string().regex(/^\d{10,11}$/).nullish(),
  email: z3.email(),
  userId: z3.coerce.number().int().positive().nullish()
});
var updateDoctorSchema = createDoctorSchema.partial().extend({
  isActive: z3.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "Informe ao menos um campo"
});
var doctorIdSchema = z3.coerce.number().int().positive();
var listDoctorsQuerySchema = z3.object({
  includeInactive: z3.enum(["true", "false"]).default("false").transform((value) => value === "true")
});

// src/modules/doctors/mappers/doctor-mapper.ts
function toDoctorResponse(doctor) {
  return {
    id: doctor.id,
    userId: doctor.userId,
    name: doctor.name,
    crm: doctor.crm,
    specialty: doctor.specialty,
    phone: doctor.phone,
    email: doctor.email,
    isActive: doctor.isActive,
    createdAt: doctor.createdAt.toISOString(),
    updatedAt: doctor.updatedAt.toISOString()
  };
}

// src/modules/doctors/controllers/doctor-controller.ts
var DoctorController = class {
  async getAll(req, res) {
    const { includeInactive } = listDoctorsQuerySchema.parse(req.query);
    const doctors = await doctor_service_default.getAllDoctors(includeInactive);
    return res.status(200).json(doctors.map((doctor) => toDoctorResponse(doctor)));
  }
  async getById(req, res) {
    const doctorId = doctorIdSchema.parse(req.params.id);
    const doctor = await doctor_service_default.getDoctorById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: "M\xE9dico n\xE3o encontrado" });
    }
    return res.status(200).json(toDoctorResponse(doctor));
  }
  async create(req, res) {
    const data = createDoctorSchema.parse(req.body);
    const doctor = await doctor_service_default.createDoctor(data);
    return res.status(201).json(toDoctorResponse(doctor));
  }
  async update(req, res) {
    const doctorId = doctorIdSchema.parse(req.params.id);
    const data = updateDoctorSchema.parse(req.body);
    const doctor = await doctor_service_default.updateDoctor(doctorId, data);
    if (!doctor) {
      return res.status(404).json({ message: "M\xE9dico n\xE3o encontrado" });
    }
    return res.status(200).json(toDoctorResponse(doctor));
  }
  async remove(req, res) {
    const doctorId = doctorIdSchema.parse(req.params.id);
    const deleted = await doctor_service_default.deleteDoctor(doctorId);
    if (!deleted) {
      return res.status(404).json({ message: "M\xE9dico n\xE3o encontrado" });
    }
    return res.status(204).send();
  }
};
var doctor_controller_default = new DoctorController();

// src/modules/doctors/routes/doctor-routes.ts
var router3 = Router3();
router3.use(auth_middleware_default);
router3.use(authorize("ADMIN"));
router3.get("/", doctor_controller_default.getAll);
router3.get("/:id", doctor_controller_default.getById);
router3.post("/", doctor_controller_default.create);
router3.patch("/:id", doctor_controller_default.update);
router3.delete("/:id", doctor_controller_default.remove);
var doctor_routes_default = router3;

// src/modules/appointments/routes/appointment-routes.ts
import { Router as Router4 } from "express";

// src/modules/appointments/mappers/appointment-mapper.ts
function toAppointmentResponse(appointment) {
  return {
    id: appointment.id,
    patientId: appointment.patientId,
    doctorId: appointment.doctorId,
    date: appointment.date,
    startTime: appointment.startTime,
    endTime: appointment.endTime,
    status: appointment.status,
    reason: appointment.reason,
    notes: appointment.notes,
    patient: appointment.patient ? toPatientResponse(appointment.patient) : void 0,
    doctor: appointment.doctor ? toDoctorResponse(appointment.doctor) : void 0,
    createdAt: appointment.createdAt.toISOString(),
    updatedAt: appointment.updatedAt.toISOString()
  };
}

// src/modules/appointments/repository/appointment-repository.ts
import { Op } from "sequelize";

// src/shared/database/models/appointment.ts
import {
  DataTypes as DataTypes4,
  Model as Model4
} from "sequelize";

// src/modules/appointments/dto/create-appointment-dto.ts
var APPOINTMENT_STATUSES = [
  "scheduled",
  "confirmed",
  "completed",
  "cancelled"
];

// src/shared/database/models/appointment.ts
var Appointment = class extends Model4 {
};
Appointment.init(
  {
    id: { type: DataTypes4.INTEGER, autoIncrement: true, primaryKey: true },
    patientId: {
      type: DataTypes4.INTEGER,
      allowNull: false,
      references: { model: "patients", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE"
    },
    doctorId: {
      type: DataTypes4.INTEGER,
      allowNull: false,
      references: { model: "doctors", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE"
    },
    date: { type: DataTypes4.DATEONLY, allowNull: false },
    startTime: { type: DataTypes4.TIME, allowNull: false },
    endTime: { type: DataTypes4.TIME, allowNull: false },
    status: {
      type: DataTypes4.ENUM(...APPOINTMENT_STATUSES),
      allowNull: false,
      defaultValue: "scheduled"
    },
    reason: { type: DataTypes4.TEXT, allowNull: true },
    notes: { type: DataTypes4.TEXT, allowNull: true },
    createdAt: { type: DataTypes4.DATE, allowNull: false },
    updatedAt: { type: DataTypes4.DATE, allowNull: false }
  },
  {
    sequelize: database_default,
    modelName: "Appointment",
    tableName: "appointments",
    timestamps: true
  }
);
var appointment_default = Appointment;

// src/modules/appointments/repository/appointment-repository.ts
var appointmentIncludes = [
  { model: patient_default, as: "patient" },
  { model: doctor_default, as: "doctor" }
];
var AppointmentRepository = class {
  async createAppointment(appointmentData) {
    return appointment_default.create(appointmentData);
  }
  async findAllAppointments(filters = {}) {
    const where = {};
    if (filters.date) {
      where.date = filters.date;
    }
    if (filters.doctorId) {
      where.doctorId = filters.doctorId;
    }
    if (filters.patientId) {
      where.patientId = filters.patientId;
    }
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.startDate && filters.endDate) {
      where.date = { [Op.between]: [filters.startDate, filters.endDate] };
    } else if (filters.startDate) {
      where.date = { [Op.gte]: filters.startDate };
    } else if (filters.endDate) {
      where.date = { [Op.lte]: filters.endDate };
    }
    return appointment_default.findAll({
      where,
      include: appointmentIncludes,
      order: [
        ["date", "ASC"],
        ["startTime", "ASC"]
      ]
    });
  }
  async findAppointmentById(id) {
    return appointment_default.findByPk(id, { include: appointmentIncludes });
  }
  async findOverlappingAppointment({
    doctorId,
    date,
    startTime,
    endTime,
    ignoreId
  }) {
    return appointment_default.findOne({
      where: {
        doctorId,
        date,
        startTime: { [Op.lt]: endTime },
        endTime: { [Op.gt]: startTime },
        ...ignoreId !== void 0 && { id: { [Op.ne]: ignoreId } }
      }
    });
  }
  async updateAppointment(id, updateData) {
    const appointment = await this.findAppointmentById(id);
    if (!appointment) {
      return null;
    }
    return appointment.update(updateData);
  }
  async deleteAppointment(id) {
    const deletedCount = await appointment_default.destroy({ where: { id } });
    return deletedCount > 0;
  }
};
var appointment_repository_default = AppointmentRepository;

// src/modules/appointments/services/appointment-service.ts
var AppointmentService = class {
  constructor(appointmentRepository, patientRepository, doctorRepository) {
    this.appointmentRepository = appointmentRepository;
    this.patientRepository = patientRepository;
    this.doctorRepository = doctorRepository;
  }
  appointmentRepository;
  patientRepository;
  doctorRepository;
  async getAppointmentById(appointmentId, actor) {
    const appointment = await this.appointmentRepository.findAppointmentById(appointmentId);
    if (!appointment) {
      return null;
    }
    this.ensureActorCanAccessAppointment(actor, appointment.doctorId);
    return appointment;
  }
  async getAllAppointments(filters, actor) {
    const scopedFilters = { ...filters };
    if (actor.role === "DOCTOR") {
      scopedFilters.doctorId = this.requireDoctorId(actor);
    }
    return this.appointmentRepository.findAllAppointments(scopedFilters);
  }
  async createAppointment(appointmentData) {
    await Promise.all([
      this.ensurePatientExists(appointmentData.patientId),
      this.ensureDoctorExists(appointmentData.doctorId)
    ]);
    await this.ensureNoConflict({
      doctorId: appointmentData.doctorId,
      date: appointmentData.date,
      startTime: appointmentData.startTime,
      endTime: appointmentData.endTime
    });
    return this.appointmentRepository.createAppointment(appointmentData);
  }
  async updateAppointment(appointmentId, updateData, actor) {
    const appointment = await this.appointmentRepository.findAppointmentById(appointmentId);
    if (!appointment) {
      return null;
    }
    this.ensureActorCanAccessAppointment(actor, appointment.doctorId);
    const dataToUpdate = actor.role === "DOCTOR" ? this.filterDoctorUpdateData(updateData) : updateData;
    if (dataToUpdate.patientId !== void 0 && dataToUpdate.patientId !== appointment.patientId) {
      await this.ensurePatientExists(dataToUpdate.patientId);
    }
    if (dataToUpdate.doctorId !== void 0 && dataToUpdate.doctorId !== appointment.doctorId) {
      await this.ensureDoctorExists(dataToUpdate.doctorId);
    }
    await this.ensureNoConflict({
      doctorId: dataToUpdate.doctorId ?? appointment.doctorId,
      date: dataToUpdate.date ?? appointment.date,
      startTime: dataToUpdate.startTime ?? appointment.startTime,
      endTime: dataToUpdate.endTime ?? appointment.endTime,
      ignoreId: appointmentId
    });
    return this.appointmentRepository.updateAppointment(
      appointmentId,
      dataToUpdate
    );
  }
  async deleteAppointment(appointmentId) {
    return this.appointmentRepository.deleteAppointment(appointmentId);
  }
  requireDoctorId(actor) {
    if (actor.doctorId === void 0) {
      throw new AppError(
        "Usu\xE1rio m\xE9dico sem v\xEDnculo com cadastro de m\xE9dico",
        403
      );
    }
    return actor.doctorId;
  }
  ensureActorCanAccessAppointment(actor, appointmentDoctorId) {
    if (actor.role !== "DOCTOR") {
      return;
    }
    if (appointmentDoctorId !== this.requireDoctorId(actor)) {
      throw new AppError("Acesso negado a agendamento de outro m\xE9dico", 403);
    }
  }
  filterDoctorUpdateData(updateData) {
    const allowedFields = ["status", "notes"];
    const disallowedFields = Object.keys(updateData).filter(
      (field) => !allowedFields.includes(field)
    );
    if (disallowedFields.length > 0) {
      throw new AppError(
        "M\xE9dico s\xF3 pode atualizar status e observa\xE7\xF5es do agendamento",
        403
      );
    }
    return {
      ...updateData.status !== void 0 && { status: updateData.status },
      ...updateData.notes !== void 0 && { notes: updateData.notes }
    };
  }
  async ensurePatientExists(patientId) {
    const patient = await this.patientRepository.findPatientById(patientId);
    if (!patient) {
      throw new AppError("Paciente n\xE3o encontrado", 404);
    }
  }
  async ensureDoctorExists(doctorId) {
    const doctor = await this.doctorRepository.findDoctorById(doctorId);
    if (!doctor) {
      throw new AppError("M\xE9dico n\xE3o encontrado", 404);
    }
    if (!doctor.isActive) {
      throw new AppError("M\xE9dico inativo", 409);
    }
  }
  async ensureNoConflict({
    doctorId,
    date,
    startTime,
    endTime,
    ignoreId
  }) {
    const conflict = await this.appointmentRepository.findOverlappingAppointment({
      doctorId,
      date,
      startTime,
      endTime,
      ignoreId
    });
    if (conflict) {
      throw new AppError("Hor\xE1rio j\xE1 ocupado para este m\xE9dico", 409);
    }
  }
};
var appointment_service_default = new AppointmentService(
  new appointment_repository_default(),
  new patient_repository_default(),
  new doctor_repository_default()
);

// src/modules/appointments/validation/appointment-validation.ts
import { z as z4 } from "zod";
var timeSchema = z4.string().regex(
  /^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/,
  "Hor\xE1rio deve estar no formato HH:mm"
).transform((value) => value.length === 5 ? `${value}:00` : value);
var appointmentFields = z4.object({
  patientId: z4.coerce.number().int().positive(),
  doctorId: z4.coerce.number().int().positive(),
  date: z4.iso.date(),
  startTime: timeSchema,
  endTime: timeSchema,
  status: z4.enum(APPOINTMENT_STATUSES).optional(),
  reason: z4.string().max(500).nullish(),
  notes: z4.string().max(1e3).nullish()
});
var createAppointmentSchema = appointmentFields.extend({ status: z4.enum(APPOINTMENT_STATUSES).default("scheduled") }).refine((data) => data.startTime < data.endTime, {
  message: "endTime deve ser maior que startTime",
  path: ["endTime"]
});
var updateAppointmentSchema = appointmentFields.partial().refine((data) => Object.keys(data).length > 0, {
  message: "Informe ao menos um campo"
}).refine(
  (data) => !data.startTime || !data.endTime || data.startTime < data.endTime,
  { message: "endTime deve ser maior que startTime", path: ["endTime"] }
);
var appointmentIdSchema = z4.coerce.number().int().positive();
var listAppointmentsQuerySchema = z4.object({
  date: z4.iso.date().optional(),
  startDate: z4.iso.date().optional(),
  endDate: z4.iso.date().optional(),
  doctorId: z4.coerce.number().int().positive().optional(),
  patientId: z4.coerce.number().int().positive().optional(),
  status: z4.enum(APPOINTMENT_STATUSES).optional()
}).refine(
  (query) => !query.startDate || !query.endDate || query.startDate <= query.endDate,
  {
    message: "startDate deve ser menor ou igual a endDate",
    path: ["endDate"]
  }
);

// src/modules/appointments/controllers/appointment-controller.ts
var AppointmentController = class {
  async getAll(req, res) {
    const filters = listAppointmentsQuerySchema.parse(req.query);
    const appointments = await appointment_service_default.getAllAppointments(
      filters,
      req.user
    );
    return res.status(200).json(
      appointments.map((appointment) => toAppointmentResponse(appointment))
    );
  }
  async getById(req, res) {
    const appointmentId = appointmentIdSchema.parse(req.params.id);
    const appointment = await appointment_service_default.getAppointmentById(
      appointmentId,
      req.user
    );
    if (!appointment) {
      return res.status(404).json({ message: "Agendamento n\xE3o encontrado" });
    }
    return res.status(200).json(toAppointmentResponse(appointment));
  }
  async create(req, res) {
    const data = createAppointmentSchema.parse(req.body);
    const appointment = await appointment_service_default.createAppointment(data);
    return res.status(201).json(toAppointmentResponse(appointment));
  }
  async update(req, res) {
    const appointmentId = appointmentIdSchema.parse(req.params.id);
    const data = updateAppointmentSchema.parse(req.body);
    const appointment = await appointment_service_default.updateAppointment(
      appointmentId,
      data,
      req.user
    );
    if (!appointment) {
      return res.status(404).json({ message: "Agendamento n\xE3o encontrado" });
    }
    return res.status(200).json(toAppointmentResponse(appointment));
  }
  async remove(req, res) {
    const appointmentId = appointmentIdSchema.parse(req.params.id);
    const deleted = await appointment_service_default.deleteAppointment(appointmentId);
    if (!deleted) {
      return res.status(404).json({ message: "Agendamento n\xE3o encontrado" });
    }
    return res.status(204).send();
  }
};
var appointment_controller_default = new AppointmentController();

// src/modules/appointments/routes/appointment-routes.ts
var router4 = Router4();
router4.use(auth_middleware_default);
router4.get(
  "/",
  authorize("ADMIN", "RECEPTIONIST", "DOCTOR"),
  appointment_controller_default.getAll
);
router4.get(
  "/:id",
  authorize("ADMIN", "RECEPTIONIST", "DOCTOR"),
  appointment_controller_default.getById
);
router4.post(
  "/",
  authorize("ADMIN", "RECEPTIONIST"),
  appointment_controller_default.create
);
router4.patch(
  "/:id",
  authorize("ADMIN", "RECEPTIONIST", "DOCTOR"),
  appointment_controller_default.update
);
router4.delete(
  "/:id",
  authorize("ADMIN", "RECEPTIONIST"),
  appointment_controller_default.remove
);
var appointment_routes_default = router4;

// src/modules/medical-records/routes/medical-record-routes.ts
import { Router as Router5 } from "express";

// src/modules/medical-records/mappers/medical-record-mapper.ts
function toMedicalRecordResponse(medicalRecord) {
  return {
    id: medicalRecord.id,
    appointmentId: medicalRecord.appointmentId,
    patientId: medicalRecord.patientId,
    doctorId: medicalRecord.doctorId,
    chiefComplaint: medicalRecord.chiefComplaint,
    diagnosis: medicalRecord.diagnosis,
    notes: medicalRecord.notes,
    appointment: medicalRecord.appointment ? toAppointmentResponse(medicalRecord.appointment) : void 0,
    patient: medicalRecord.patient ? toPatientResponse(medicalRecord.patient) : void 0,
    doctor: medicalRecord.doctor ? toDoctorResponse(medicalRecord.doctor) : void 0,
    createdAt: medicalRecord.createdAt.toISOString(),
    updatedAt: medicalRecord.updatedAt.toISOString()
  };
}

// src/modules/medical-records/repository/medical-record-repository.ts
import { Op as Op2 } from "sequelize";

// src/shared/database/models/medical-record.ts
import {
  DataTypes as DataTypes5,
  Model as Model5
} from "sequelize";
var MedicalRecord = class extends Model5 {
};
MedicalRecord.init(
  {
    id: { type: DataTypes5.INTEGER, autoIncrement: true, primaryKey: true },
    appointmentId: {
      type: DataTypes5.INTEGER,
      allowNull: false,
      unique: true,
      references: { model: "appointments", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE"
    },
    patientId: {
      type: DataTypes5.INTEGER,
      allowNull: false,
      references: { model: "patients", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE"
    },
    doctorId: {
      type: DataTypes5.INTEGER,
      allowNull: false,
      references: { model: "doctors", key: "id" },
      onUpdate: "CASCADE",
      onDelete: "CASCADE"
    },
    chiefComplaint: { type: DataTypes5.TEXT, allowNull: false },
    diagnosis: { type: DataTypes5.TEXT, allowNull: false },
    notes: { type: DataTypes5.TEXT, allowNull: true },
    createdAt: { type: DataTypes5.DATE, allowNull: false },
    updatedAt: { type: DataTypes5.DATE, allowNull: false }
  },
  {
    sequelize: database_default,
    modelName: "MedicalRecord",
    tableName: "medical_records",
    timestamps: true
  }
);
var medical_record_default = MedicalRecord;

// src/modules/medical-records/repository/medical-record-repository.ts
var medicalRecordIncludes = [
  { model: appointment_default, as: "appointment" },
  { model: patient_default, as: "patient" },
  { model: doctor_default, as: "doctor" }
];
var MedicalRecordRepository = class {
  async createMedicalRecord(medicalRecordData) {
    return medical_record_default.create(medicalRecordData);
  }
  async findAllMedicalRecords(filters = {}) {
    const where = {};
    if (filters.appointmentId) {
      where.appointmentId = filters.appointmentId;
    }
    if (filters.patientId) {
      where.patientId = filters.patientId;
    }
    if (filters.doctorId) {
      where.doctorId = filters.doctorId;
    }
    if (filters.startDate && filters.endDate) {
      const endExclusive = new Date(filters.endDate);
      endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);
      where.createdAt = {
        [Op2.gte]: /* @__PURE__ */ new Date(`${filters.startDate}T00:00:00.000Z`),
        [Op2.lt]: endExclusive
      };
    } else if (filters.startDate) {
      where.createdAt = {
        [Op2.gte]: /* @__PURE__ */ new Date(`${filters.startDate}T00:00:00.000Z`)
      };
    } else if (filters.endDate) {
      const endExclusive = new Date(filters.endDate);
      endExclusive.setUTCDate(endExclusive.getUTCDate() + 1);
      where.createdAt = { [Op2.lt]: endExclusive };
    }
    return medical_record_default.findAll({
      where,
      include: medicalRecordIncludes,
      order: [["createdAt", "DESC"]]
    });
  }
  async findMedicalRecordById(id) {
    return medical_record_default.findByPk(id, { include: medicalRecordIncludes });
  }
  async findByAppointmentId(appointmentId) {
    return medical_record_default.findOne({ where: { appointmentId } });
  }
  async updateMedicalRecord(id, updateData) {
    const medicalRecord = await this.findMedicalRecordById(id);
    if (!medicalRecord) {
      return null;
    }
    return medicalRecord.update(updateData);
  }
  async deleteMedicalRecord(id) {
    const deletedCount = await medical_record_default.destroy({ where: { id } });
    return deletedCount > 0;
  }
};
var medical_record_repository_default = MedicalRecordRepository;

// src/modules/medical-records/services/medical-record-service.ts
var MedicalRecordService = class {
  constructor(medicalRecordRepository, appointmentRepository, patientRepository, doctorRepository) {
    this.medicalRecordRepository = medicalRecordRepository;
    this.appointmentRepository = appointmentRepository;
    this.patientRepository = patientRepository;
    this.doctorRepository = doctorRepository;
  }
  medicalRecordRepository;
  appointmentRepository;
  patientRepository;
  doctorRepository;
  async getMedicalRecordById(id, actor) {
    const medicalRecord = await this.medicalRecordRepository.findMedicalRecordById(id);
    if (!medicalRecord) {
      return null;
    }
    this.ensureDoctorOwnsMedicalRecord(actor, medicalRecord.doctorId);
    return medicalRecord;
  }
  async getAllMedicalRecords(filters, actor) {
    return this.medicalRecordRepository.findAllMedicalRecords({
      ...filters,
      doctorId: this.requireDoctorId(actor)
    });
  }
  async createMedicalRecord(medicalRecordInput, actor) {
    const actorDoctorId = this.requireDoctorId(actor);
    if (medicalRecordInput.doctorId !== void 0 && medicalRecordInput.doctorId !== actorDoctorId) {
      throw new AppError(
        "M\xE9dico n\xE3o corresponde ao usu\xE1rio autenticado",
        403
      );
    }
    const medicalRecordData = {
      ...medicalRecordInput,
      doctorId: actorDoctorId
    };
    const appointment = await this.ensureAppointmentExists(
      medicalRecordData.appointmentId
    );
    await this.ensureNoRecordForAppointment(medicalRecordData.appointmentId);
    this.ensureAppointmentMatches(
      appointment,
      medicalRecordData.patientId,
      medicalRecordData.doctorId
    );
    await Promise.all([
      this.ensurePatientExists(medicalRecordData.patientId),
      this.ensureDoctorExists(medicalRecordData.doctorId)
    ]);
    return this.medicalRecordRepository.createMedicalRecord(medicalRecordData);
  }
  async updateMedicalRecord(id, updateData, actor) {
    const medicalRecord = await this.medicalRecordRepository.findMedicalRecordById(id);
    if (!medicalRecord) {
      return null;
    }
    this.ensureDoctorOwnsMedicalRecord(actor, medicalRecord.doctorId);
    return this.medicalRecordRepository.updateMedicalRecord(id, updateData);
  }
  async deleteMedicalRecord(id, actor) {
    const medicalRecord = await this.medicalRecordRepository.findMedicalRecordById(id);
    if (!medicalRecord) {
      return false;
    }
    this.ensureDoctorOwnsMedicalRecord(actor, medicalRecord.doctorId);
    return this.medicalRecordRepository.deleteMedicalRecord(id);
  }
  requireDoctorId(actor) {
    if (actor.doctorId === void 0) {
      throw new AppError(
        "Usu\xE1rio m\xE9dico sem v\xEDnculo com cadastro de m\xE9dico",
        403
      );
    }
    return actor.doctorId;
  }
  ensureDoctorOwnsMedicalRecord(actor, recordDoctorId) {
    if (recordDoctorId !== this.requireDoctorId(actor)) {
      throw new AppError("Acesso negado a prontu\xE1rio de outro m\xE9dico", 403);
    }
  }
  async ensureAppointmentExists(appointmentId) {
    const appointment = await this.appointmentRepository.findAppointmentById(appointmentId);
    if (!appointment) {
      throw new AppError("Agendamento n\xE3o encontrado", 404);
    }
    return appointment;
  }
  async ensureNoRecordForAppointment(appointmentId) {
    const existing = await this.medicalRecordRepository.findByAppointmentId(appointmentId);
    if (existing) {
      throw new AppError("J\xE1 existe prontu\xE1rio para este agendamento", 409);
    }
  }
  ensureAppointmentMatches(appointment, patientId, doctorId) {
    if (appointment.patientId !== patientId) {
      throw new AppError("Paciente n\xE3o corresponde ao agendamento", 409);
    }
    if (appointment.doctorId !== doctorId) {
      throw new AppError("M\xE9dico n\xE3o corresponde ao agendamento", 409);
    }
  }
  async ensurePatientExists(patientId) {
    const patient = await this.patientRepository.findPatientById(patientId);
    if (!patient) {
      throw new AppError("Paciente n\xE3o encontrado", 404);
    }
  }
  async ensureDoctorExists(doctorId) {
    const doctor = await this.doctorRepository.findDoctorById(doctorId);
    if (!doctor) {
      throw new AppError("M\xE9dico n\xE3o encontrado", 404);
    }
  }
};
var medical_record_service_default = new MedicalRecordService(
  new medical_record_repository_default(),
  new appointment_repository_default(),
  new patient_repository_default(),
  new doctor_repository_default()
);

// src/modules/medical-records/validation/medical-record-validation.ts
import { z as z5 } from "zod";
var medicalRecordEditableFields = z5.object({
  chiefComplaint: z5.string().trim().min(1, "Informe a queixa principal").max(500, "Queixa principal deve ter no m\xE1ximo 500 caracteres"),
  diagnosis: z5.string().trim().min(1, "Informe o diagn\xF3stico").max(2e3, "Diagn\xF3stico deve ter no m\xE1ximo 2000 caracteres"),
  notes: z5.string().trim().max(4e3, "Observa\xE7\xF5es devem ter no m\xE1ximo 4000 caracteres").nullish()
});
var medicalRecordFields = medicalRecordEditableFields.extend({
  appointmentId: z5.coerce.number().int().positive(),
  patientId: z5.coerce.number().int().positive(),
  // O médico autenticado define o doctorId no service. Quando enviado,
  // precisa coincidir com o médico logado.
  doctorId: z5.coerce.number().int().positive().optional()
});
var createMedicalRecordSchema = medicalRecordFields;
var updateMedicalRecordSchema = medicalRecordEditableFields.partial().refine((data) => Object.keys(data).length > 0, {
  message: "Informe ao menos um campo"
});
var medicalRecordIdSchema = z5.coerce.number().int().positive();
var listMedicalRecordsQuerySchema = z5.object({
  appointmentId: z5.coerce.number().int().positive().optional(),
  patientId: z5.coerce.number().int().positive().optional(),
  doctorId: z5.coerce.number().int().positive().optional(),
  startDate: z5.iso.date().optional(),
  endDate: z5.iso.date().optional()
}).refine(
  (query) => !query.startDate || !query.endDate || query.startDate <= query.endDate,
  {
    message: "startDate deve ser menor ou igual a endDate",
    path: ["endDate"]
  }
);

// src/modules/medical-records/controllers/medical-record-controller.ts
var MedicalRecordController = class {
  async getAll(req, res) {
    const filters = listMedicalRecordsQuerySchema.parse(req.query);
    const medicalRecords = await medical_record_service_default.getAllMedicalRecords(
      filters,
      req.user
    );
    return res.status(200).json(
      medicalRecords.map(
        (medicalRecord) => toMedicalRecordResponse(medicalRecord)
      )
    );
  }
  async getById(req, res) {
    const medicalRecordId = medicalRecordIdSchema.parse(req.params.id);
    const medicalRecord = await medical_record_service_default.getMedicalRecordById(
      medicalRecordId,
      req.user
    );
    if (!medicalRecord) {
      return res.status(404).json({ message: "Prontu\xE1rio n\xE3o encontrado" });
    }
    return res.status(200).json(toMedicalRecordResponse(medicalRecord));
  }
  async create(req, res) {
    const data = createMedicalRecordSchema.parse(req.body);
    const medicalRecord = await medical_record_service_default.createMedicalRecord(
      data,
      req.user
    );
    return res.status(201).json(toMedicalRecordResponse(medicalRecord));
  }
  async update(req, res) {
    const medicalRecordId = medicalRecordIdSchema.parse(req.params.id);
    const data = updateMedicalRecordSchema.parse(req.body);
    const medicalRecord = await medical_record_service_default.updateMedicalRecord(
      medicalRecordId,
      data,
      req.user
    );
    if (!medicalRecord) {
      return res.status(404).json({ message: "Prontu\xE1rio n\xE3o encontrado" });
    }
    return res.status(200).json(toMedicalRecordResponse(medicalRecord));
  }
  async remove(req, res) {
    const medicalRecordId = medicalRecordIdSchema.parse(req.params.id);
    const deleted = await medical_record_service_default.deleteMedicalRecord(
      medicalRecordId,
      req.user
    );
    if (!deleted) {
      return res.status(404).json({ message: "Prontu\xE1rio n\xE3o encontrado" });
    }
    return res.status(204).send();
  }
};
var medical_record_controller_default = new MedicalRecordController();

// src/shared/middlewares/require-doctor-profile.ts
function requireDoctorProfile(req, _res, next) {
  if (req.user?.role !== "DOCTOR" || req.user.doctorId === void 0) {
    return next(
      new AppError(
        "Usu\xE1rio m\xE9dico sem v\xEDnculo com cadastro de m\xE9dico",
        403
      )
    );
  }
  return next();
}

// src/modules/medical-records/routes/medical-record-routes.ts
var router5 = Router5();
router5.use(auth_middleware_default);
router5.use(authorize("DOCTOR"));
router5.use(requireDoctorProfile);
router5.get("/", medical_record_controller_default.getAll);
router5.get("/:id", medical_record_controller_default.getById);
router5.post("/", medical_record_controller_default.create);
router5.patch("/:id", medical_record_controller_default.update);
router5.delete("/:id", medical_record_controller_default.remove);
var medical_record_routes_default = router5;

// src/modules/users/routes/user-routes.ts
import { Router as Router6 } from "express";

// src/modules/users/mappers/user-mapper.ts
function toUserResponse(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString()
  };
}

// src/modules/users/services/user-service.ts
import bcrypt2 from "bcrypt";
var UserService = class {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }
  userRepository;
  async getUserById(userId) {
    return this.userRepository.findUserById(userId);
  }
  async getAllUsers() {
    return this.userRepository.findAllUsers();
  }
  async createUser(userData) {
    const emailInUse = await this.userRepository.findUserByEmail(
      userData.email
    );
    if (emailInUse) {
      throw new AppError("E-mail j\xE1 cadastrado", 409);
    }
    const hashedPassword = await bcrypt2.hash(userData.password, 10);
    return this.userRepository.createUser({
      ...userData,
      password: hashedPassword
    });
  }
  async updateUser(userId, updateData, actorId) {
    const user = await this.userRepository.findUserById(userId);
    if (!user) {
      return null;
    }
    if (updateData.email && updateData.email !== user.email) {
      const emailInUse = await this.userRepository.findUserByEmail(
        updateData.email
      );
      if (emailInUse) {
        throw new AppError("E-mail j\xE1 cadastrado", 409);
      }
    }
    if (user.role === "ADMIN" && updateData.role !== void 0 && updateData.role !== "ADMIN") {
      if (userId === actorId) {
        throw new AppError("N\xE3o \xE9 poss\xEDvel rebaixar o pr\xF3prio usu\xE1rio", 409);
      }
      const adminCount = await this.userRepository.countAdmins();
      if (adminCount <= 1) {
        throw new AppError(
          "N\xE3o \xE9 poss\xEDvel remover o \xFAltimo administrador",
          409
        );
      }
    }
    const dataToUpdate = { ...updateData };
    if (updateData.password) {
      dataToUpdate.password = await bcrypt2.hash(updateData.password, 10);
    }
    return this.userRepository.updateUser(userId, dataToUpdate);
  }
  async deleteUser(userId, actorId) {
    if (userId === actorId) {
      throw new AppError("N\xE3o \xE9 poss\xEDvel remover o pr\xF3prio usu\xE1rio", 409);
    }
    const user = await this.userRepository.findUserById(userId);
    if (!user) {
      return false;
    }
    if (user.role === "ADMIN") {
      const adminCount = await this.userRepository.countAdmins();
      if (adminCount <= 1) {
        throw new AppError(
          "N\xE3o \xE9 poss\xEDvel remover o \xFAltimo administrador",
          409
        );
      }
    }
    return this.userRepository.deleteUser(userId);
  }
};
var user_service_default = new UserService(new user_repository_default());

// src/modules/users/validation/user-validation.ts
import { z as z6 } from "zod";
var createUserSchema = z6.object({
  name: z6.string().min(2).max(100),
  email: z6.email(),
  password: z6.string().min(6).max(50),
  role: z6.enum(USER_ROLES)
});
var updateUserSchema = z6.object({
  name: z6.string().min(2).max(100).optional(),
  email: z6.email().optional(),
  password: z6.string().min(6).max(50).optional(),
  role: z6.enum(USER_ROLES).optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "Informe ao menos um campo"
});
var userIdSchema = z6.coerce.number().int().positive();

// src/modules/users/controllers/user-controller.ts
var UserController = class {
  async getById(req, res) {
    const userId = userIdSchema.parse(req.params.id);
    const user = await user_service_default.getUserById(userId);
    if (!user) {
      return res.status(404).json({ message: "Usu\xE1rio n\xE3o encontrado" });
    }
    return res.status(200).json(toUserResponse(user));
  }
  async getAll(_req, res) {
    const users = await user_service_default.getAllUsers();
    return res.status(200).json(users.map((user) => toUserResponse(user)));
  }
  async create(req, res) {
    const data = createUserSchema.parse(req.body);
    const user = await user_service_default.createUser(data);
    return res.status(201).json(toUserResponse(user));
  }
  async update(req, res) {
    const userId = userIdSchema.parse(req.params.id);
    const data = updateUserSchema.parse(req.body);
    const user = await user_service_default.updateUser(userId, data, req.user.id);
    if (!user) {
      return res.status(404).json({ message: "Usu\xE1rio n\xE3o encontrado" });
    }
    return res.status(200).json(toUserResponse(user));
  }
  async remove(req, res) {
    const userId = userIdSchema.parse(req.params.id);
    const deleted = await user_service_default.deleteUser(userId, req.user.id);
    if (!deleted) {
      return res.status(404).json({ message: "Usu\xE1rio n\xE3o encontrado" });
    }
    return res.status(204).send();
  }
};
var user_controller_default = new UserController();

// src/modules/users/routes/user-routes.ts
var router6 = Router6();
router6.use(auth_middleware_default);
router6.use(authorize("ADMIN"));
router6.get("/", user_controller_default.getAll);
router6.get("/:id", user_controller_default.getById);
router6.post("/", user_controller_default.create);
router6.patch("/:id", user_controller_default.update);
router6.delete("/:id", user_controller_default.remove);
var user_routes_default = router6;

// src/shared/database/models/associations.ts
user_default.hasOne(doctor_default, {
  foreignKey: "userId",
  as: "doctorProfile"
});
doctor_default.belongsTo(user_default, {
  foreignKey: "userId",
  as: "user"
});
patient_default.hasMany(appointment_default, {
  foreignKey: "patientId",
  as: "appointments"
});
appointment_default.belongsTo(patient_default, {
  foreignKey: "patientId",
  as: "patient"
});
doctor_default.hasMany(appointment_default, {
  foreignKey: "doctorId",
  as: "appointments"
});
appointment_default.belongsTo(doctor_default, {
  foreignKey: "doctorId",
  as: "doctor"
});
patient_default.hasMany(medical_record_default, {
  foreignKey: "patientId",
  as: "medicalRecords"
});
medical_record_default.belongsTo(patient_default, {
  foreignKey: "patientId",
  as: "patient"
});
doctor_default.hasMany(medical_record_default, {
  foreignKey: "doctorId",
  as: "medicalRecords"
});
medical_record_default.belongsTo(doctor_default, {
  foreignKey: "doctorId",
  as: "doctor"
});
appointment_default.hasMany(medical_record_default, {
  foreignKey: "appointmentId",
  as: "medicalRecord"
});
medical_record_default.belongsTo(appointment_default, {
  foreignKey: "appointmentId",
  as: "appointment"
});

// src/app.ts
var app = express();
var port = Number(process.env.PORT) || 3e3;
var corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:5173";
var trustProxy = process.env.TRUST_PROXY;
if (trustProxy === "true") {
  app.set("trust proxy", 1);
} else if (trustProxy) {
  const hops = Number(trustProxy);
  app.set("trust proxy", Number.isInteger(hops) ? hops : trustProxy);
}
app.set(
  "query parser",
  (rawQuery) => sanitizeQuery(querystring.parse(rawQuery))
);
var apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1e3,
  // 15 minutos
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Muitas requisi\xE7\xF5es. Tente novamente mais tarde." }
});
var authLimiter = rateLimit({
  windowMs: 15 * 60 * 1e3,
  // 15 minutos
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Muitas tentativas de autentica\xE7\xE3o. Tente novamente mais tarde."
  }
});
app.disable("x-powered-by");
app.use(helmet());
app.use(
  cors({
    origin: corsOrigin,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});
app.use(apiLimiter);
app.use(express.json({ limit: "10kb" }));
app.use(xssSanitize);
app.use("/login", authLimiter);
app.use(auth_routes_default);
app.use("/users", user_routes_default);
app.use("/patients", patient_routes_default);
app.use("/doctors", doctor_routes_default);
app.use("/appointments", appointment_routes_default);
app.use("/medical-records", medical_record_routes_default);
app.use((_req, res) => {
  res.status(404).json({ message: "Rota n\xE3o encontrada" });
});
app.use(errorMiddleware);
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
