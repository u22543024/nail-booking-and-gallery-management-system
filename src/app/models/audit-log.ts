export interface AuditLog {
  auditLogID: number;
  userID: number | null;
  userName: string;
  userEmail: string;
  action: string;
  description: string;
  entityName: string;
  entityID: string;
  createdDate: string;
}
