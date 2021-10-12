import { WbsChipComponent } from './../wbs-chip/wbs-chip.component';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';
import { WbsSelectedTagsViewComponent } from './wbs-selected-tags-view.component';
import { MockComponent } from 'ng-mocks';

describe('WbsSelectedTagsViewComponent', () => {
  let component: WbsSelectedTagsViewComponent;
  let fixture: ComponentFixture<WbsSelectedTagsViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WbsSelectedTagsViewComponent, MockComponent(WbsChipComponent)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsSelectedTagsViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('wbs-chip component behaviours', () => {
    it('on (chipRemoved) event should call onTagRemoval() and emit the removed tag', () => {
      const items = [
        <WbsNodeExtended>{
          treeName: 'Phase',
          nodeName: 'Light',
          id: '100',
          isSelected: true,
        },
        <WbsNodeExtended>{
          treeName: 'Area ',
          nodeName: 'Light 2',
          id: '200',
          isSelected: true,
        },
      ];

      component.items = items;
      fixture.detectChanges();

      spyOn(component.itemRemoved, 'emit');
      const wbsChipComponent = fixture.debugElement
        .query(By.directive(WbsChipComponent))
        .injector.get(WbsChipComponent);
      const removedTag = items[0];

      wbsChipComponent.chipRemoved.emit(removedTag);
      fixture.detectChanges();

      expect(component.itemRemoved.emit).toHaveBeenCalledTimes(1);
      expect(component.itemRemoved.emit).toHaveBeenCalledWith(removedTag);
    });

    it('should set the [selectedItem]', () => {
      const items = [
        <WbsNodeExtended>{
          treeName: 'Phase',
          nodeName: 'Light',
          id: '100',
          isSelected: true,
        },
      ];

      component.items = items;
      fixture.detectChanges();
      const wbsChipComponent = fixture.debugElement
        .query(By.directive(WbsChipComponent))
        .injector.get(WbsChipComponent);

      expect(wbsChipComponent.selectedItem).toEqual(items[0]);
    });
  });
});
