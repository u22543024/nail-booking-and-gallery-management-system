import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  imports: [CommonModule, RouterModule],
  selector: 'app-about-us-component',
  styleUrl: './about-us-component.css',
  templateUrl: './about-us-component.html',
})
export class AboutUsComponent {}
