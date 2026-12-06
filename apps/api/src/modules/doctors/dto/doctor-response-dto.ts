export interface DoctorResponseDTO {
  id: number;
  userId: number | null;
  name: string;
  crm: string;
  specialty: string;
  phone: string | null;
  email: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
