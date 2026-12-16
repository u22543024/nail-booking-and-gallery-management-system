import { ChangeDetectorRef, Component } from '@angular/core';
import { User } from '../../models/user';
import { UserService } from '../../services/user-service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-admin-user-component',
  styleUrl: './admin-user-component.css',
  templateUrl: './admin-user-component.html',
})
export class AdminUserComponent {
  users: User[] = [];

  searchTerm = '';
  isLoading = false;
  errorMessage = '';

  constructor(
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userService.getUsers().subscribe({
      next: (response) => {
        this.users = response;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error loading users:', error);

        this.errorMessage =
          error.error?.message || 'Unable to load users. Please try again.';

        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredUsers(): User[] {
    const search = this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.users;
    }

    return this.users.filter(user =>
      user.fullName.toLowerCase().includes(search) ||
      user.email.toLowerCase().includes(search) ||
      (user.phone ?? '').toLowerCase().includes(search) ||
      user.roleName.toLowerCase().includes(search)
    );
  }

  getStatusClass(isActive: boolean): string {
    return isActive ? 'status-active' : 'status-inactive';
  }
}
