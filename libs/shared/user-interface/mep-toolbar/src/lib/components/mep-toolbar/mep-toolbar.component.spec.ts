import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DxToolbarModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { of } from 'rxjs';

import { MepToolbarComponent } from './mep-toolbar.component';

describe('MepToolbarComponent', () => {
  let component: MepToolbarComponent;
  let fixture: ComponentFixture<MepToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MockModule(DxToolbarModule)],
      declarations: [MepToolbarComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MepToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onItemClicked', () => {
    [
      { template: 'deleteAction', key: 'delete' },
      { template: 'editAction', key: 'edit' },
      { template: 'createAction', key: 'create' },
      { template: 'addAction', key: 'add' },
      { template: 'selectAction', key: 'select' },
      { template: 'customAction', key: 'custom' },
    ].forEach((testCase) => {
      it(`should emit the toolbarItemClicked event when ${testCase.key} is clicked`, () => {
        const toolbarItem = <any>{
          location: 'after',
          template: testCase.template,
          disableItem$: of(false),
          tooltipText: 'dont eat yellow snow',
          itemClicked: jasmine.createSpy('itemClicked'),
        };

        const fixture = TestBed.createComponent(MepToolbarComponent);
        const component = fixture.componentInstance;

        const actionItemClickedEmitSpy = spyOn(component.actionItemClicked, 'emit');

        fixture.detectChanges();

        component.onItemClicked(testCase.key, toolbarItem);

        expect(toolbarItem.itemClicked).toHaveBeenCalledOnceWith(toolbarItem);
        expect(actionItemClickedEmitSpy).toHaveBeenCalledOnceWith(testCase.key);
      });
    });

    it(`should set activeItemId if another toolbarItem is clicked`, () => {
      const toolbarItem = <any>{
        id: 'newId',
        location: 'after',
        template: 'template',
        disableItem$: of(false),
        tooltipText: 'dont eat yellow snow',
        itemClicked: jasmine.createSpy('itemClicked'),
      };
      const fixture = TestBed.createComponent(MepToolbarComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onItemClicked('key', toolbarItem);

      expect(component.activeItemId).toEqual(toolbarItem.id);
    });

    it(`should set activeActionPopupTarget and if another toolbarItem is clicked`, () => {
      const toolbarItem = <any>{
        id: 'newId',
        location: 'after',
        template: 'template',
        disableItem$: of(false),
        tooltipText: 'dont eat yellow snow',
        itemClicked: jasmine.createSpy('itemClicked'),
        showPopupOnClick: true,
      };
      const actionElement = {};
      const fixture = TestBed.createComponent(MepToolbarComponent);
      const component = fixture.componentInstance;

      fixture.detectChanges();

      component.onItemClicked('key', toolbarItem, actionElement);

      expect(component.activeActionPopupTarget).toEqual(actionElement);
    });
  });

  describe('onActionPopupHidden', () => {
    it(`should set activeItemId and activeActionPopupTarget with undefined`, () => {
      const fixture = TestBed.createComponent(MepToolbarComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onActionPopupHidden();

      expect(component.activeItemId).toEqual(undefined);
      expect(component.activeActionPopupTarget).toEqual(undefined);
    });
  });

  describe('onActionPopupShowing', () => {
    it(`should set activeItemId and activeActionPopupTarget with undefined`, () => {
      const contentElement = {
        style: { padding: undefined },
      };
      const args = { component: { _$content: [{ style: { padding: undefined } }], content: () => contentElement } };

      const fixture = TestBed.createComponent(MepToolbarComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.onActionPopupShowing(args);

      expect(args.component['_$content'][0].style.padding).toEqual('0');
      expect(args.component.content().style.padding).toEqual('0');
    });
  });
});
