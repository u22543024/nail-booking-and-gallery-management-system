import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminBusinessHourComponent } from './admin-business-hour-component';

describe('AdminBusinessHourComponent', () => {
  let component: AdminBusinessHourComponent;
  let fixture: ComponentFixture<AdminBusinessHourComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminBusinessHourComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminBusinessHourComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
