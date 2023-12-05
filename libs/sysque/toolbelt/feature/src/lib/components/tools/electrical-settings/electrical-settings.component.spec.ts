import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElectricalSettingsComponent } from './electrical-settings.component';
import { ElectricalSettingsInfo } from '../../../models/electrical-settings-model';

describe('ElectricalSettingsComponent', () => {
  let component: ElectricalSettingsComponent;
  let fixture: ComponentFixture<ElectricalSettingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ElectricalSettingsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ElectricalSettingsComponent);
    component = fixture.componentInstance;
    component.data = new ElectricalSettingsInfo();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set visible to false and emit close event when closeWindow is called', () => {
    const fixture = TestBed.createComponent(ElectricalSettingsComponent);
    const component = fixture.componentInstance;
    jest.spyOn(component.close, 'emit');
    component.closeWindow();
    expect(component.visible).toBe(false);
    expect(component.close.emit).toHaveBeenCalled();
  });
});
