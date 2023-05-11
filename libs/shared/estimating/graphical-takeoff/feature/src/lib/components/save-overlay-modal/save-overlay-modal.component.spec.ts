import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { SaveOverlayModalComponent } from './save-overlay-modal.component';

describe('SaveOverlayModalComponent', () => {
  let component: SaveOverlayModalComponent;
  let fixture: ComponentFixture<SaveOverlayModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [SaveOverlayModalComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SaveOverlayModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
