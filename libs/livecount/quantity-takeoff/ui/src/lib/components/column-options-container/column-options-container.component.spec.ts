import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColumnOptionsContainerComponent } from './column-options-container.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { SplitAreaDirective, SplitComponent } from 'angular-split';
import { MockComponent, MockDirective, MockModule } from 'ng-mocks';
import { DxScrollViewModule } from 'devextreme-angular';

describe('ColumnOptionsContainerComponent', () => {
  let component: ColumnOptionsContainerComponent;
  let fixture: ComponentFixture<ColumnOptionsContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [
        ColumnOptionsContainerComponent,
        MockComponent(SplitComponent),
        MockDirective(SplitAreaDirective),
        MockModule(DxScrollViewModule),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ColumnOptionsContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit cancel clicked event on Cancel Button Click', () => {
    let cancelSpy = spyOn(component.columnOptionsPanelClosed, 'emit');
    component.onCancelButtonClick();

    expect(cancelSpy).toHaveBeenCalled();
  });

  it('add Column Name To Visible List, on clicking add icon on hidden item', () => {
    component.hiddenColumnsList = [{ name: 'origin', caption: 'origin' }];
    component.visibleColumnsList = [{ name: 'itemType', caption: 'Item Type' }];

    component.addColumnNameToVisibleList('origin');
    expect(component.visibleColumnsList).toEqual([
      { name: 'itemType', caption: 'Item Type' },
      { name: 'origin', caption: 'origin' },
    ]);
    expect(component.hiddenColumnsList).toEqual([]);
  });

  it('add Column Name To Hidden List, on clicking add icon on visible item', () => {
    component.hiddenColumnsList = [{ name: 'origin', caption: 'origin' }];
    component.visibleColumnsList = [{ name: 'itemType', caption: 'Item Type' }, { name: 'count', caption: 'count' }];

    component.addColumnNameToHiddenList('Item Type');
    expect(component.hiddenColumnsList).toEqual([
      { name: 'origin', caption: 'origin' },
      { name: 'itemType', caption: 'Item Type' },
    ]);
    expect(component.visibleColumnsList).toEqual([{ name: 'count', caption: 'count' }]);
  });

  it('add Column Name To Hidden List,should not hide the last item', () => {
    component.hiddenColumnsList = [{ name: 'origin', caption: 'origin' }];
    component.visibleColumnsList = [{ name: 'itemType', caption: 'Item Type' }];

    component.addColumnNameToHiddenList('itemType');
    expect(component.hiddenColumnsList).toEqual([{ name: 'origin', caption: 'origin' }]);
    expect(component.visibleColumnsList).toEqual([{ name: 'itemType', caption: 'Item Type' }]);
  });

  it('on Apply Changes, should emit the changes done', () => {
    component.visibleColumnsList = [{ name: 'itemType', caption: 'Item Type' }];
    let applyChangesSpy = spyOn(component.columnOptionsApplyChanges, 'emit');
    let panelCloseSpy = spyOn(component.columnOptionsPanelClosed, 'emit');
    component.onApplyChanges();

    expect(applyChangesSpy).toHaveBeenCalledWith({ visibleList: [...component.visibleColumnsList] });
    expect(panelCloseSpy).toHaveBeenCalledTimes(1);
  });
});
