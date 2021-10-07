import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RequestConnectionDialogComponent } from './request-connection-dialog.component';

describe('RequestConnectionDialogComponent', () => {
  let component: RequestConnectionDialogComponent;
  let fixture: ComponentFixture<RequestConnectionDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequestConnectionDialogComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(RequestConnectionDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
