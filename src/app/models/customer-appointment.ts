export interface CustomerAppointment {
  appointmentID: number;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  notes?: string;
  services?: {
    serviceID: number;
    serviceName: string;
    priceAtBooking: number;
    durationAtBooking: number;
  }[];
}
