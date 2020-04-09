import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InsertColumnComponent } from './insert-column.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { RouterTestingModule } from '@angular/router/testing';
import { ViewState } from '../view/ViewState';
import { InsertEstimateItemColumn, KnownCategory } from '../../../models/estimate-model';

describe('InsertColumnComponent', () => {
  let component: InsertColumnComponent;
  let fixture: ComponentFixture<InsertColumnComponent>;
  let viewState: ViewState;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [InsertColumnComponent],
      imports: [
        RouterTestingModule,
        TwineCommonModule
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InsertColumnComponent);
    component = fixture.componentInstance;
    viewState = TestBed.get(ViewState) as ViewState;
    viewState.init();
    viewState.refreshDetailsByView();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check init', () => {
    viewState.insertColumns.push(
      ...[
        new InsertEstimateItemColumn({ category: 'Labor Fields' }, true),
        new InsertEstimateItemColumn({ category: 'Material Fields' }),
        new InsertEstimateItemColumn({ category: KnownCategory.wbsType().title }),
      ]);
    component.init();
    expect(Object.keys(component.insertColumns).length).toBe(2);
    expect(component.categories.length).toBe(2);
    expect(component.categories[0].category).toBe(KnownCategory.wbsType().title);
  });

  it('should check onInsertColumn', () => {
    viewState.insertColumns =
      [
        new InsertEstimateItemColumn({ category: 'Labor Fields' }, true),
        new InsertEstimateItemColumn({ category: 'Material Fields', binding: 'costType', bindingObject: '1' }),
        new InsertEstimateItemColumn({ category: KnownCategory.wbsType().title }),
      ];
    component.init();
    fixture.detectChanges();
    let addButton = document.getElementById('insertColumnAddButton') as HTMLButtonElement;
    expect(addButton.disabled).toBe(true);
    viewState.insertColumns[1].isChecked = true;
    fixture.detectChanges();
    expect(addButton.disabled).toBe(false);
    viewState.showInsertColumnModal = () => { };
    viewState.insertColumn(2);
    let closeSpy = spyOn(component.close, 'emit');
    addButton.click();
    fixture.detectChanges();
    expect(viewState.estimateColumns[2].binding).toBe(viewState.insertColumns[1].binding);
    expect(closeSpy).toHaveBeenCalled();
  })
});
