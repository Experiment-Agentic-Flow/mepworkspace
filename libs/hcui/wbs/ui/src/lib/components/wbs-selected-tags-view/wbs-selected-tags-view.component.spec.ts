import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { ChipComponent } from '@hcworkspace/shared/user-interface/mep-chips';
import { MockComponent } from 'ng-mocks';
import { WbsSelectedTagsViewComponent } from './wbs-selected-tags-view.component';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('WbsSelectedTagsViewComponent', () => {
  let component: WbsSelectedTagsViewComponent;
  let fixture: ComponentFixture<WbsSelectedTagsViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [WbsSelectedTagsViewComponent, MockComponent(ChipComponent)],
      providers: [
        provideZoneChangeDetection()
      ]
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

      jest.spyOn(component.itemRemoved, 'emit');
      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);
      const removedTag = items[0];

      chipComponent.clearButtonClicked.emit(removedTag.id);
      fixture.detectChanges();

      expect(component.itemRemoved.emit).toHaveBeenCalledTimes(1);
      expect(component.itemRemoved.emit).toHaveBeenCalledWith(removedTag.id);
    });

    it('should set the inputs', () => {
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
      const chipComponent = fixture.debugElement.query(By.directive(ChipComponent)).injector.get(ChipComponent);

      expect(chipComponent.id).toEqual(items[0].id);
      expect(chipComponent.text).toEqual(items[0].nodeName);
      expect(chipComponent.color).toEqual(items[0].color);
    });
  });
});
