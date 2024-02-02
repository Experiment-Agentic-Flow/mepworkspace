import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConduitSettingsSizeTagComponent } from './conduit-settings-size-tag.component';

describe('ConduitSettingsSizeTagComponent', () => {
  let component: ConduitSettingsSizeTagComponent;
  let fixture: ComponentFixture<ConduitSettingsSizeTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConduitSettingsSizeTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConduitSettingsSizeTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
