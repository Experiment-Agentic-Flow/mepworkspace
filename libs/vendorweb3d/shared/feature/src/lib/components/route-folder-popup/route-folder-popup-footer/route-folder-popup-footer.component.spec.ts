import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupFooterComponent } from './route-folder-popup-footer.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { ValueChangedEvent } from 'devextreme/ui/check_box';
import { DxButtonModule, DxCheckBoxModule } from 'devextreme-angular';

describe('RouteFolderPopupFooterComponent', () => {
  let component: RouteFolderPopupFooterComponent;
  let fixture: ComponentFixture<RouteFolderPopupFooterComponent>;
  let searchFacade: Vendorweb3dSearchFacade;

  const searchFacadeStub = {
    setHideRouteFolderPopup: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RouteFolderPopupFooterComponent],
      imports: [DxCheckBoxModule, DxButtonModule],
      providers: [
        {
          provide: Vendorweb3dSearchFacade,
          useValue: searchFacadeStub,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupFooterComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call setHideRouteFolderPopup with true when onValueChanged is called with event.value true', () => {
    const event: ValueChangedEvent = { value: true } as ValueChangedEvent;
    component.onValueChanged(event);
    expect(searchFacade.setHideRouteFolderPopup).toHaveBeenCalledWith(true);
  });

  it('should emit closePopup event when close is called', () => {
    jest.spyOn(component.closePopup, 'emit');
    component.close();
    expect(component.closePopup.emit).toHaveBeenCalled();
  });
});
