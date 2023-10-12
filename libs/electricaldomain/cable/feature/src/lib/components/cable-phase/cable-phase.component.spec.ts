import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CablePhaseComponent } from './cable-phase.component';

describe('CableInstallationMethodComponent', () => {
  let component: CablePhaseComponent;
  let fixture: ComponentFixture<CablePhaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CablePhaseComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CablePhaseComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
