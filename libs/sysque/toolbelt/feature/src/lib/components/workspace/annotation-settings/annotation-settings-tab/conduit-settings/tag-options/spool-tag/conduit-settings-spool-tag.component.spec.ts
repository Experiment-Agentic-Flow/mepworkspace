import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitSettingsSpoolTagComponent } from './conduit-settings-spool-tag.component';

describe('ConduitSettingsSpoolTagComponent', () => {
  let component: ConduitSettingsSpoolTagComponent;
  let fixture: ComponentFixture<ConduitSettingsSpoolTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConduitSettingsSpoolTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConduitSettingsSpoolTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
