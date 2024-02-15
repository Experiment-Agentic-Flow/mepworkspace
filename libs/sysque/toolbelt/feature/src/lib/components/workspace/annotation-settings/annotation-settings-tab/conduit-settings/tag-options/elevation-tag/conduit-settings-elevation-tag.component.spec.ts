import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitSettingsElevationTagComponent } from './conduit-settings-elevation-tag.component';

describe('ConduitSettingsElevationTagComponent', () => {
  let component: ConduitSettingsElevationTagComponent;
  let fixture: ComponentFixture<ConduitSettingsElevationTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConduitSettingsElevationTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConduitSettingsElevationTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
