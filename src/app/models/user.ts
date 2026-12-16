export interface User {
  userID: number;
  fullName: string;
  email: string;
  phone: string | null;
  roleName: string;
  isActive: boolean;
  createdDate: string;
}
