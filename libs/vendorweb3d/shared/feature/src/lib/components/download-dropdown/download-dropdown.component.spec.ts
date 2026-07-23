import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DownloadDropdownComponent } from './download-dropdown.component';
import { MultiDownloadOptions, ToggleButton } from '@hcworkspace/vendorweb3d/shared/model';
import { MockService } from 'ng-mocks';
import { Vendorweb3dDownloadFilesFacade } from '@hcworkspace/vendorweb3d/shared/data-access';
import { of } from 'rxjs';

describe('DownloadDropdownComponent', () => {
  let component: DownloadDropdownComponent;
  let fixture: ComponentFixture<DownloadDropdownComponent>;

  let downloadFilesFacadeMock: Vendorweb3dDownloadFilesFacade;

  beforeEach(async () => {
    downloadFilesFacadeMock = MockService(Vendorweb3dDownloadFilesFacade, {
      applicationVersion: jest.fn(),
      applicationVersion$: of(2025),
    });

    await TestBed.configureTestingModule({
      declarations: [DownloadDropdownComponent],
      imports: [],
      providers: [
        { provide: Vendorweb3dDownloadFilesFacade, useValue: downloadFilesFacadeMock },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadDropdownComponent);
    component = fixture.componentInstance;
    downloadFilesFacadeMock = TestBed.inject(Vendorweb3dDownloadFilesFacade);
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
      { label: '2026', isSelected: false },
    ];
    const button: ToggleButton = {
      label: '2024',
      isSelected: false,
    };
    component.onApplicationVersionChanged(button);
    expect(component.applicationVersionButtons[0].isSelected).toBeTruthy();
    expect(component.applicationVersionButtons[1].isSelected).toBeFalsy();
    expect(component.applicationVersionButtons[2].isSelected).toBeFalsy();
    expect(downloadFilesFacadeMock.applicationVersion).toHaveBeenCalledWith(2024);
  });

  it('getSelectedYear should return the selected application version as number', () => {
    component.applicationVersionButtons = [
      { label: '2024', isSelected: false },
      { label: '2025', isSelected: true },
      { label: '2026', isSelected: false },
    ];
    expect(component.getApplicationVersion()).toBe(2025);

    component.applicationVersionButtons[0].isSelected = true;
    component.applicationVersionButtons[1].isSelected = false;
    component.applicationVersionButtons[2].isSelected = false;
    expect(component.getApplicationVersion()).toBe(2024);

    component.applicationVersionButtons[0].isSelected = false;
    component.applicationVersionButtons[1].isSelected = false;
    component.applicationVersionButtons[2].isSelected = true;
    expect(component.getApplicationVersion()).toBe(2026);
  });

  it('should have default applicationVersionButtons with 2025 selected', () => {
    component.applicationVersionButtons = [
      { label: '2024', isSelected: false },
      { label: '2025', isSelected: true },
      { label: '2026', isSelected: false },
    ];

    expect(component.applicationVersionButtons.length).toBe(3);
    expect(component.getApplicationVersion()).toBe(2025);
    expect(component.applicationVersionButtons[1].isSelected).toBeTruthy();
  });

  it('should return last version if no button is selected in getApplicationVersion', () => {
    component.applicationVersionButtons = [
      { label: '2024', isSelected: false },
      { label: '2025', isSelected: false },
      { label: '2026', isSelected: false },
    ];
    expect(component.getApplicationVersion()).toBe(2026);
  });
});
