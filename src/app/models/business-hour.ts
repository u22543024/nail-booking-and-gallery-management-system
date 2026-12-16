export interface BusinessHour {
  businessHourID: number;
  dayOfWeek: number;
  openingTime: string;
  closingTime: string;
  isClosed: boolean;
  createdDate?: string;
  createdBy?: string;
  modifiedDate?: string | null;
  modifiedBy?: string | null;
}
