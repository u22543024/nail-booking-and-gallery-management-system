export interface CreateAppointment {
  fullName: string;
  email: string;
  phone: string;
  appointmentDate: string;
  startTime: string;
  notes: string;
  serviceIDs: number[];
}
