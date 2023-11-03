import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { AddListItemComponent } from './add-list-item.component';
import { AddListItemFacade } from '@hcworkspace/shared/content/list-management/data-access';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';

describe('AddListItemComponent', () => {
  let component: AddListItemComponent;
  let fixture: ComponentFixture<AddListItemComponent>;

  beforeEach(waitForAsync(() => {
    const addListItemFacade = MockService(AddListItemFacade);
    TestBed.configureTestingModule({
      imports: [],
      declarations: [AddListItemComponent],
      providers: [AddListItemFacade],
    }).compileComponents();

    TestBed.overrideProvider(AddListItemFacade, { useFactory: () => addListItemFacade });
  }));

  function setupFixture() {
    fixture = TestBed.createComponent(AddListItemComponent);
    component = fixture.componentInstance;
    component.options = { searchConfigs: []}
    return fixture;
  }

  it('should create', () => {
    setupFixture().detectChanges();
    expect(component).toBeTruthy();
  });

  describe('onSliderPanelClose', () => {
    it('should emit isOpen as false', () => {
      setupFixture().detectChanges();
      spyOn(component.isOpenChange, 'emit');
      // Act
      component.onSliderPanelClose();

      // Assert
      expect(component.isOpenChange.emit).toHaveBeenCalledWith(false);
    });

    it('should set isOpen to false', () => {
      setupFixture().detectChanges();
      component.isOpen = true;
      // Act
      component.onSliderPanelClose();

      // Assert
      expect(component.isOpen).toBeFalsy();
    });
  });

  describe('clickOnOutsideOfSliderPanel', () => {
    it('should set isOpen to false when the current target is equal to the target', () => {
      setupFixture().detectChanges();
      component.isOpen = true;
      // Act
      component.onClickOutsideOfSliderPanel(new MouseEvent('click'));

      // Assert
      expect(component.isOpen).toBeFalsy();
    });
    it('should emit isOpen as false when the current target is equal to the target', () => {
      setupFixture();
      spyOn(component.isOpenChange, 'emit');
      // Act
      component.onClickOutsideOfSliderPanel(new MouseEvent('click'));

      // Assert
      expect(component.isOpenChange.emit).toHaveBeenCalledWith(false);
    });

    it('should NOT emit isOpen as false when the current target is not equal to the target', () => {
      setupFixture();
      spyOn(component.isOpenChange, 'emit');
      // Act
      const args ={ currentTarget: 1, target: 2 } as any;
      component.onClickOutsideOfSliderPanel(args);

      // Assert
      expect(component.isOpenChange.emit).not.toHaveBeenCalled();
    });
  });

  it('should call the facade with the item that was selected to be added to the list', () => {
    const addItemFacade = TestBed.inject(AddListItemFacade);
    spyOn(addItemFacade, 'itemSelectedToAdd');

    const itemAddedSubject = new Subject();
    setupFixture().detectChanges();
    const searchOptions = { api: { events: { searchItemsAdded$: itemAddedSubject.asObservable() }} } as any
    component.onContentSearchReady(searchOptions);

    // Act
    itemAddedSubject.next({ providerKey: 'provider', data: [{ id: 'item-id' }]});

    // Assert
    expect(addItemFacade.itemSelectedToAdd).toHaveBeenCalledWith('provider', 'item-id');
  });
});
