export interface CustomerProfile {
  customerID?: number;
  userID?: number;
  fullName: string;
  email: string;
  phone: string;
}

export interface UpdateCustomerProfileRequest {
  fullName: string;
  email: string;
  phone: string;
}
