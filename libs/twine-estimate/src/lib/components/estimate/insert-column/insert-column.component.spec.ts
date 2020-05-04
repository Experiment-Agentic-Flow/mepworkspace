// import { async, ComponentFixture, TestBed } from '@angular/core/testing';

// import { InsertColumnComponent } from './insert-column.component';
// import { TwineCommonModule } from '@hcworkspace/twine-libraries';
// import { RouterTestingModule } from '@angular/router/testing';
// import { ViewState } from '../view/ViewState';
// import { InsertEstimateItemColumn, KnownCategory } from '../../../models/estimate-model';
// import { FieldListComponent } from '../field-list/field-list.component';
// import { SearchPipe } from '../pipes/search.pipe';
// import { TranslocoTestingModule } from '@ngneat/transloco';
// import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

// describe('InsertColumnComponent', () => {
//   let component: InsertColumnComponent;
//   let fixture: ComponentFixture<InsertColumnComponent>;
//   let viewState: ViewState;

//   beforeEach(async(() => {
//     TestBed.configureTestingModule({
//       declarations: [InsertColumnComponent, FieldListComponent, SearchPipe],
//       imports: [
//         RouterTestingModule,
//         TwineCommonModule,
//         TranslocoTestingModule,
//         TranslocoLocaleModule.init()
//       ]
//     })
//       .compileComponents();
//   }));

//   beforeEach(() => {
//     fixture = TestBed.createComponent(InsertColumnComponent);
//     component = fixture.componentInstance;
//     viewState = TestBed.get(ViewState) as ViewState;
//     viewState.init();
//     //viewState.refreshDetailsByView();
//     viewState.insertColumns.push(
//       ...[
//         new InsertEstimateItemColumn({ category: 'Labor Fields', binding: 'costType.rate.2' }, true),
//         new InsertEstimateItemColumn({ category: 'Material Fields', binding: 'costType.rate.1' }),
//         new InsertEstimateItemColumn({ category: KnownCategory.wbsType().title, binding: 'wbsType.title.1' }),
//       ]);
//     component.init();
//     fixture.detectChanges();
//   });

//   it('should create', () => {
//     expect(component).toBeTruthy();
//   });

  // it('should check init', () => {
  //   expect(Object.keys(component.insertColumns).length).toBe(3);
  //   expect(component.categories.length).toBe(3);
  //   expect(component.categories[0].category).toBe(KnownCategory.wbsType().title);
  // });

  // it('should check onInsertColumn', () => {
  //   let addButton = document.getElementById('insertColumnAddButton') as HTMLButtonElement;
  //   let column = viewState.insertColumns[viewState.insertColumns.length - 2];
  //   expect(addButton.disabled).toBe(true);
  //   column.isChecked = true;
  //   expect(component.insertColumns['Material Fields'][0].isChecked).toBe(true);
  //   fixture.detectChanges();
  //   expect(addButton.disabled).toBe(false);
  //   viewState.showInsertColumnModal = () => { };
  //   viewState.insertColumn(2);
  //   let closeSpy = spyOn(component.close, 'emit');
  //   addButton.click();
  //   fixture.detectChanges();
  //   expect(viewState.estimateColumns[2].binding).toBe(column.binding);
  //   expect(closeSpy).toHaveBeenCalled();

  //   //else case
  //   component.insertColumns = {};
  //   fixture.detectChanges();
  //   expect(component.selectedColumns.length).toBe(0);
  //   expect(addButton.disabled).toBe(true);
  // })

  // it('should check onColumnCategoryKeyDown', () => {
  //   let elements = document.getElementsByClassName('category-focus');
  //   let focusElement: HTMLElement;

  //   expect(elements.length).toBe(3);
  //   focusElement = elements[0] as HTMLElement;
  //   focusElement.focus();
  //   fixture.detectChanges();
  //   expect(document.activeElement).toBe(focusElement);

  //   //keyboard right
  //   let event = new KeyboardEvent('keydown', { key: 'ArrowRight', code: 'ArrowRight' })
  //   focusElement.dispatchEvent(event);
  //   fixture.detectChanges();
  //   expect(component.categories[0].isExpanded).toBe(true);
  //   elements = document.getElementsByClassName('category-focus');
  //   expect(elements.length).toBe(4);

  //   //keyboard down
  //   event = new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown' })
  //   focusElement.dispatchEvent(event);
  //   fixture.detectChanges();  
  //   focusElement = elements[1] as HTMLElement;
  //   expect(document.activeElement).toBe(focusElement)
  //   focusElement.click();
  //   fixture.detectChanges();
  //   expect(component.insertColumns[KnownCategory.wbsType().title][0].isChecked).toBe(true)

  //   //keyboard up
  //   event = new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' })
  //   focusElement.dispatchEvent(event);
  //   fixture.detectChanges();
  //   focusElement = elements[0] as HTMLElement;
  //   expect(document.activeElement).toBe(focusElement)

  //   //keyboard left
  //   event = new KeyboardEvent('keydown', { key: 'ArrowLeft', code: 'ArrowLeft' })
  //   focusElement.dispatchEvent(event);
  //   fixture.detectChanges();
  //   elements = document.getElementsByClassName('category-focus');
  //   expect(elements.length).toBe(3);
  //   expect(component.categories[0].isExpanded).toBe(false);

  //   //keyboard up when top of the row
  //   event = new KeyboardEvent('keydown', { key: 'ArrowUp', code: 'ArrowUp' })
  //   focusElement.dispatchEvent(event);
  //   fixture.detectChanges();
  //   focusElement = elements[elements.length - 1] as HTMLElement;
  //   expect(document.activeElement).toBe(focusElement);

  //   //keyboard down when bottom of the row
  //   event = new KeyboardEvent('keydown', { key: 'ArrowDown', code: 'ArrowDown' })
  //   focusElement.dispatchEvent(event);
  //   fixture.detectChanges();
  //   focusElement = elements[0] as HTMLElement;
  //   expect(document.activeElement).toBe(focusElement);

  //   //keyboard tab
  //   event = new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab' })
  //   focusElement.dispatchEvent(event);
  //   fixture.detectChanges();
  //   expect(document.activeElement).toBe(focusElement);

  //   //check disable click
  //   elements = document.getElementsByClassName('category-focus-disabled');
  //   (elements[0] as HTMLElement).click();
  //   fixture.detectChanges();
  //   expect(component.nonCategoryColumns[0].isChecked).toBe(false);
  // })
//});
