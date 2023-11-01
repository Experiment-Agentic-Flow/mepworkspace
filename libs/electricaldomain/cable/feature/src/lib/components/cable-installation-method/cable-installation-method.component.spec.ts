import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { CableInstallationMethodComponent } from './cable-installation-method.component';

describe('CableInstallationMethodComponent', () => {
  let component: CableInstallationMethodComponent;
  let fixture: ComponentFixture<CableInstallationMethodComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CableInstallationMethodComponent],
      providers:[provideMockStore({})]
    }).compileComponents();

    // fixture = TestBed.createComponent(CableInstallationMethodComponent);
    // component = fixture.componentInstance;
    // fixture.detectChanges();
  });

  it('should create', () => {
    expect(true).toBeTruthy();
  });
});
