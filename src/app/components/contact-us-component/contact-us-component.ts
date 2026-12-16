import { Component, OnInit,ChangeDetectorRef } from '@angular/core';
import { ContactMessage } from '../../models/contact-message';
import { ContactUsService } from '../../services/contact-us-service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-contact-us-component',
  styleUrl: './contact-us-component.css',
  templateUrl: './contact-us-component.html',
})
export class ContactUsComponent implements OnInit {
  contact: ContactMessage = {
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  };

  isLoading = false;
  toastVisible = false;
  toastType: 'success' | 'error' = 'success';
  toastMessage = '';

  constructor(private contactService: ContactUsService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {}

  showToast(type: 'success' | 'error', message: string): void {

    this.toastType = type;
    this.toastMessage = message;
    this.toastVisible = true;
    this.cdr.detectChanges();

    setTimeout(() => {
      this.toastVisible = false;
      this.cdr.detectChanges();
    }, 4000);
  }

  sendMessage(): void {

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;
    
    

    this.contactService.sendMessage(this.contact)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          
        })
      )
      .subscribe({

        next: (response) => {

          this.showToast(
            'success',
            response?.message || 'Your message has been sent successfully!'
          );

          this.contact = {
            fullName: '',
            email: '',
            phone: '',
            subject: '',
            message: ''
          };
           this.cdr.detectChanges();
        },

        error: (error) => {

          this.showToast(
            'error',
            'Unable to send your message. Please try again.'
          );
        }
      });
  }
}
