import { ChangeDetectorRef, Component } from '@angular/core';
import { AuditLog } from '../../models/audit-log';
import { AuditLogService } from '../../services/audit-log-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-audit-log-component',
  styleUrl: './audit-log-component.css',
  templateUrl: './audit-log-component.html',
})
export class AuditLogComponent {
   auditLogs: AuditLog[] = [];
  filteredLogs: AuditLog[] = [];

  searchTerm = '';
  selectedAction = 'All';
  selectedEntity = 'All';

  isLoading = true;
  errorMessage = '';

  constructor(
    private auditLogService: AuditLogService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAuditLogs();
  }

  loadAuditLogs(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.auditLogService.getAllAuditLogs().subscribe({
      next: (response) => {
        this.auditLogs = response;
        this.applyFilters();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading audit logs:', error);
        this.errorMessage =
          error.status === 401 || error.status === 403
            ? 'You are not authorized to view audit logs.'
            : 'Unable to load audit logs. Please try again.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  applyFilters(): void {
    const search = this.searchTerm.toLowerCase().trim();

    this.filteredLogs = this.auditLogs.filter(log => {
      const matchesSearch =
        !search ||
        log.userName?.toLowerCase().includes(search) ||
        log.userEmail?.toLowerCase().includes(search) ||
        log.description?.toLowerCase().includes(search) ||
        log.entityName?.toLowerCase().includes(search) ||
        log.entityID?.toLowerCase().includes(search);

      const matchesAction =
        this.selectedAction === 'All' ||
        log.action === this.selectedAction;

      const matchesEntity =
        this.selectedEntity === 'All' ||
        log.entityName === this.selectedEntity;

      return matchesSearch && matchesAction && matchesEntity;
    });
  }

  get totalActivities(): number {
    return this.auditLogs.length;
  }

  get todayActivities(): number {
    const today = new Date().toDateString();

    return this.auditLogs.filter(log =>
      new Date(log.createdDate).toDateString() === today
    ).length;
  }

  get uniqueUsers(): number {
    return new Set(
      this.auditLogs
        .filter(log => log.userID !== null)
        .map(log => log.userID)
    ).size;
  }

  getActionClass(action: string): string {
    switch (action?.toLowerCase()) {
      case 'created':
      case 'registered':
        return 'action-created';

      case 'updated':
        return 'action-updated';

      case 'deleted':
        return 'action-deleted';

      case 'login':
        return 'action-login';

      case 'confirmed':
      case 'approved':
        return 'action-approved';

      case 'cancelled':
      case 'rejected':
        return 'action-cancelled';

      case 'deactivated':
        return 'action-deactivated';

      default:
        return 'action-default';
    }
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-ZA', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  formatTime(date: string): string {
    return new Date(date).toLocaleTimeString('en-ZA', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
