import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTraySpoolTagComponent } from './cable-tray-spool-tag.component';

describe('CableTraySpoolTagComponent', () => {
  let component: CableTraySpoolTagComponent;
  let fixture: ComponentFixture<CableTraySpoolTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableTraySpoolTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CableTraySpoolTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
