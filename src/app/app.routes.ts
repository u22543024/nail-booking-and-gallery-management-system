import { Routes } from '@angular/router';
import{ HomePageComponent } from './components/home-page-component/home-page-component';
import { GalleryComponent } from './components/gallery-component/gallery-component';
import { BookingAppointmentComponent } from './components/booking-appointment-component/booking-appointment-component';
import { ServiceComponent } from './components/service-component/service-component';
import { AboutUsComponent } from './components/about-us-component/about-us-component';
import { LogInComponent } from './components/log-in-component/log-in-component';
import { RegisterComponent } from './components/register-component/register-component';
import { AdminComponent } from './components/admin-component/admin-component';
import { AdminAppointmentComponent } from './components/admin-appointment-component/admin-appointment-component';
import { AdminDashboardComponent } from './components/admin-dashboard-component/admin-dashboard-component';
import { AdminCustomerComponent } from './components/admin-customer-component/admin-customer-component';
import { AdminServiceComponent } from './components/admin-service-component/admin-service-component';
import { AdminGalleryComponent } from './components/admin-gallery-component/admin-gallery-component';
import { AdminBusinessHourComponent } from './components/admin-business-hour-component/admin-business-hour-component';
import { AdminUserComponent } from './components/admin-user-component/admin-user-component';
import { AuditLogComponent } from './components/audit-log-component/audit-log-component';
import { ContactUsComponent } from './components/contact-us-component/contact-us-component';
import { AdminCategoryComponent } from './components/admin-category-component/admin-category-component';
import { CustomerAppointmentsComponent } from './components/customer-appointments-component/customer-appointments-component';
import { CustomerProfileComponent } from './components/customer-profile-component/customer-profile-component';
import { CustomerDashboardComponent } from './components/customer-dashboard-component/customer-dashboard-component';
import { CustomerPortalComponent } from './components/customer-portal-component/customer-portal-component';
import { ForgotPasswordComponent } from './components/forgot-password-component/forgot-password-component';
import { ResetPasswordComponent } from './components/reset-password-component/reset-password-component';

export const routes: Routes = [
    {
        path: '',
        component: HomePageComponent
    },
    {
        path: 'gallery',
        component: GalleryComponent
    },
    {
        path: 'booking',
        component: BookingAppointmentComponent
    },
    {
        path: 'services',
        component: ServiceComponent
    },
    {
        path: 'about',
        component: AboutUsComponent
    },
    {
        path: 'login',
        component: LogInComponent
    },
    {
        path: 'register',
        component: RegisterComponent
    },
    {
        path: 'contact',
        component: ContactUsComponent
    },
    {
       path: 'forgot-password',
       component: ForgotPasswordComponent
    },
    
    {
       path: 'reset-password',
       component: ResetPasswordComponent
    },
    {
        path: 'admin',
        component: AdminComponent,
        children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        component: AdminDashboardComponent
      },
      {
        path: 'appointments',
        component: AdminAppointmentComponent
      },

      {
        path: 'customers',
        component: AdminCustomerComponent
      },
      {
        path: 'services',
        component: AdminServiceComponent
      },
      {
        path: 'gallery',
        component: AdminGalleryComponent
      },
      {
        path: 'business-hours',
        component: AdminBusinessHourComponent
      },
      { 
        path: 'users',
        component: AdminUserComponent
      },
      {
        path: 'audit-logs',
        component: AuditLogComponent
      },
      {
        path: 'categories',
        component: AdminCategoryComponent
      } 
    ]
  },
  {
  path: 'customer',
  component: CustomerPortalComponent,
  children: [
    {
      path: '',
      redirectTo: 'dashboard',
      pathMatch: 'full'
    },
    {
      path: 'dashboard',
      component: CustomerDashboardComponent
    },
    {
      path: 'profile',
      component: CustomerProfileComponent
    },
    {
      path: 'appointments',
      component: CustomerAppointmentsComponent
    }
  ]
}
];
