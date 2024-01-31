import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTrayComponent } from './cable-tray.component';

describe('CableTrayComponent', () => {
  let component: CableTrayComponent;
  let fixture: ComponentFixture<CableTrayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableTrayComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTrayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
