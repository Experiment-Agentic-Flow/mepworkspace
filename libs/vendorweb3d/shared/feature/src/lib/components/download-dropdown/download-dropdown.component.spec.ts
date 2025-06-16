import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadDropdownComponent } from './download-dropdown.component';
import { MultiDownloadOptions, ToggleButton } from '@hcworkspace/vendorweb3d/shared/model';

describe('DownloadDropdownComponent', () => {
  let component: DownloadDropdownComponent;
  let fixture: ComponentFixture<DownloadDropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DownloadDropdownComponent],
      imports: [],
      providers: [],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit actionClick with correct payload on onActionClick', () => {
    const emitSpy = jest.spyOn(component.actionClick, 'emit');
    const option = MultiDownloadOptions.RFA;

    component.onActionClick(option, 2024);
    expect(emitSpy).toHaveBeenCalledWith({ downloadOption: option, applicationVersion: 2024 });

    component.onActionClick(option, null);
    expect(emitSpy).toHaveBeenCalledWith({ downloadOption: option, applicationVersion: null });

    component.onActionClick(option);
    expect(emitSpy).toHaveBeenCalledWith({ downloadOption: option, applicationVersion: null });
  });

  it('should select the correct application version button', () => {
    component.applicationVersionButtons = [
      { label: '2024', isSelected: false },
      { label: '2025', isSelected: false },
    ];
    const button: ToggleButton = {
      label: '2024',
      isSelected: false,
    };
    component.onApplicationVersionChanged(button);
    expect(component.applicationVersionButtons[0].isSelected).toBeTruthy();
    expect(component.applicationVersionButtons[1].isSelected).toBeFalsy();
  });

  it('getSelectedYear should return the selected application version as number', () => {
    component.applicationVersionButtons = [
      { label: '2024', isSelected: false },
      { label: '2025', isSelected: true },
    ];
    expect(component.getSelectedYear()).toBe(2025);
    component.applicationVersionButtons[0].isSelected = true;
    component.applicationVersionButtons[1].isSelected = false;
    expect(component.getSelectedYear()).toBe(2024);
  });

  it('should have default applicationVersionButtons with 2025 selected', () => {
    expect(component.applicationVersionButtons.length).toBe(2);
    expect(component.applicationVersionButtons[1].isSelected).toBeTruthy();
  });

  it('should return last version if no button is selected in getSelectedYear', () => {
    component.applicationVersionButtons = [
      { label: '2024', isSelected: false },
      { label: '2025', isSelected: false },
    ];
    expect(component.getSelectedYear()).toBe(2025);
  });
});
