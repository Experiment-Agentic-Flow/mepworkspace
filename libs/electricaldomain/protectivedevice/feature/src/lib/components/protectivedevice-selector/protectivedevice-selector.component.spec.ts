import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ProtectivedeviceFacade } from '../../../../../data-access/src/lib/+state/protectivedevice.facade';
import { PdSelectorAction } from '../../../../../data-access/src/lib/+state/protectivedevice.models';
import { ProtectivedeviceSelectorComponent } from './protectivedevice-selector.component';

describe('ProtectivedeviceSelectorComponent', () => {
  let component: ProtectivedeviceSelectorComponent;
  let fixture: ComponentFixture<ProtectivedeviceSelectorComponent>;
  let protectivedeviceFacadeStub: ProtectivedeviceFacade;

  function createComponent() {
    fixture = TestBed.createComponent(ProtectivedeviceSelectorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    protectivedeviceFacadeStub = MockService(ProtectivedeviceFacade);
    await TestBed.configureTestingModule({
      imports: [ProtectivedeviceSelectorComponent, BrowserAnimationsModule, RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} }, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' }
        })],
      providers: [{ provide: ProtectivedeviceFacade, protectivedeviceFacadeStub }, provideMockStore()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProtectivedeviceSelectorComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  // it('should updateFilters with selectedManufacturerOpts undefined', () => {
  //   component.selectedManufacturerOpts = undefined;

  //   let getFilteredResponse = {
  //     pageIndex: 0,
  //     totalItems: 0,
  //     items: [],
  //     options: {
  //       manufacturers: [
  //         "1st option",
  //         "2nd option",
  //         "3rd option"
  //       ]
  //     }
  //   };
  //   component.updateFilters(getFilteredResponse);

  //   expect(component.manufacturerFilterOpts).not.toBeUndefined;
  //   expect(component.manufacturerFilterOpts!.options.length).toBe(3);

  //   expect(component.manufacturerFilterOpts!.options[0].displayValue).toBe("1st option");
  //   expect(component.manufacturerFilterOpts!.options[0].isSelected).toBe(false);
  //   expect(component.manufacturerFilterOpts!.options[0].value).toBe("1st option");

  //   expect(component.manufacturerFilterOpts!.options[1].displayValue).toBe("2nd option");
  //   expect(component.manufacturerFilterOpts!.options[1].isSelected).toBe(false);
  //   expect(component.manufacturerFilterOpts!.options[1].value).toBe("2nd option");

  //   expect(component.manufacturerFilterOpts!.options[2].displayValue).toBe("3rd option");
  //   expect(component.manufacturerFilterOpts!.options[2].isSelected).toBe(false);
  //   expect(component.manufacturerFilterOpts!.options[2].value).toBe("3rd option");
  // });

  // it('should updateFilters with selectedManufacturerOpts not undefined', () => {
  //   component.selectedManufacturerOpts = [
  //     "1st option",
  //     "3rd option"
  //   ];

  //   let getFilteredResponse = {
  //     pageIndex: 0,
  //     totalItems: 0,
  //     items: [],
  //     options: {
  //       manufacturers: [
  //         "1st option",
  //         "2nd option",
  //         "3rd option"
  //       ]
  //     }
  //   };
  //   component.updateFilters(getFilteredResponse);

  //   expect(component.manufacturerFilterOpts).not.toBeUndefined;
  //   expect(component.manufacturerFilterOpts!.options.length).toBe(3);

  //   expect(component.manufacturerFilterOpts!.options[0].displayValue).toBe("1st option");
  //   expect(component.manufacturerFilterOpts!.options[0].isSelected).toBe(true);
  //   expect(component.manufacturerFilterOpts!.options[0].value).toBe("1st option");

  //   expect(component.manufacturerFilterOpts!.options[1].displayValue).toBe("2nd option");
  //   expect(component.manufacturerFilterOpts!.options[1].isSelected).toBe(false);
  //   expect(component.manufacturerFilterOpts!.options[1].value).toBe("2nd option");

  //   expect(component.manufacturerFilterOpts!.options[2].displayValue).toBe("3rd option");
  //   expect(component.manufacturerFilterOpts!.options[2].isSelected).toBe(true);
  //   expect(component.manufacturerFilterOpts!.options[2].value).toBe("3rd option");
  // });

  // it('should onManFilterUpdated', () => {
  //   let manFilterOpts = {
  //     options: [
  //       { displayValue: "display 1st option", isSelected: true, value: "1st option" },
  //       { displayValue: "display 2nd option", isSelected: false, value: "2nd option" },
  //       { displayValue: "display 3rd option", isSelected: true, value: "3rd option" }
  //     ]
  //   };
  //   component.onManFilterUpdated(manFilterOpts);

  //   expect(component.action).toBe(PdSelectorAction.ModifyFilter);
  //   expect(component.lastAddedPage).toBe(0);

  //   expect(component.selectedManufacturerOpts).not.toBeUndefined;
  //   expect(component.selectedManufacturerOpts!.length).toBe(2);

  //   expect(component.selectedManufacturerOpts![0]).toBe("1st option");
  //   expect(component.selectedManufacturerOpts![1]).toBe("3rd option");
  // });
});
