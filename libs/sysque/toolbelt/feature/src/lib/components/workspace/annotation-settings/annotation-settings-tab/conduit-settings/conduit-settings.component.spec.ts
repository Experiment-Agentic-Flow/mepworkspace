import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitSettingsComponent } from './conduit-settings.component';

describe('ConduitSettingsComponent', () => {
  let component: ConduitSettingsComponent;
  let fixture: ComponentFixture<ConduitSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConduitSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConduitSettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
