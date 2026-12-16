
export interface AvailabilitySlot {
  startTime: string;
  endTime: string;
  status: 'Available' | 'Booked' | 'Unavailable';
  isSelectable: boolean;
}

export interface WeeklyAvailability {
  date: string;
  dayName: string;
  isClosed: boolean;
  slots: AvailabilitySlot[];
}

