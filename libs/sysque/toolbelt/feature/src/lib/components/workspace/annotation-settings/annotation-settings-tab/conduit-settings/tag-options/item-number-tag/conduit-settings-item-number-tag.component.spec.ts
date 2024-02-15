import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitSettingsItemNumberTagComponent } from './conduit-settings-item-number-tag.component';

describe('ConduitSettingsItemNumberTagComponent', () => {
  let component: ConduitSettingsItemNumberTagComponent;
  let fixture: ComponentFixture<ConduitSettingsItemNumberTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConduitSettingsItemNumberTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConduitSettingsItemNumberTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
