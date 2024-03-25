import { TestBed } from '@angular/core/testing';
import { WbsTagsGridComponent } from './wbs-tags-grid.component';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';

describe('WbsTagsGridComponent', () => {
  @Component({
    selector: 'mep-grid',
    standalone: true,
  })
  class MepGridComponentStub { }
  const translocoServiceStub: TranslocoService = <any>{
    translateObject() {
      return {};
    },
    translate(item) {
      return item;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WbsTagsGridComponent],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
      ],
      declarations: [],
    }).compileComponents();
    TestBed.overrideComponent(WbsTagsGridComponent, {
      set: {
        imports: [MepGridComponentStub],
        schemas: [CUSTOM_ELEMENTS_SCHEMA],
      },
    });
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(WbsTagsGridComponent);
    const component = fixture.componentInstance;
    component.gridOptions = {
      toolbarOptions: {
        visible: false,
        items: []
      }
    } as MEPGridOptions;

    fixture.detectChanges();

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  describe('onSelectionChanged', () => {
    it('should set toolbarItems', () => {
      const fixture = TestBed.createComponent(WbsTagsGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: []
        }
      } as MEPGridOptions;

      fixture.detectChanges();

      component.ngOnInit()

      expect(component.gridOptions.toolbarOptions.items[0]).toEqual(
        expect.objectContaining({
          id: 'deleteEstimate',
          location: 'after',
          showPopupOnClick: false,
          template: 'deleteAction',
        })
      );
    });

    it('should disable delete button if there is no selection', (done) => {
      const fixture = TestBed.createComponent(WbsTagsGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: [{
            disableItem$: of(false),
          }]
        }
      } as MEPGridOptions;

      fixture.detectChanges();

      component.onSelectionChanged([]);
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disable) => {
        expect(disable).toEqual(true);
        done();
      });
    });

    it('should enable delete button if there is a selection', (done) => {
      const fixture = TestBed.createComponent(WbsTagsGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: [{
            disableItem$: of(true)
          }]
        }
      } as MEPGridOptions;

      fixture.detectChanges();

      component.onSelectionChanged([{ id: '1', name: 'test', forestId: '1', treeId: '1' }]);
      component.gridOptions.toolbarOptions.items[0].disableItem$.subscribe((disable) => {
        expect(disable).toEqual(false);
        done();
      });
    });

    test.only('should set tooltip for enable delete button', (done) => {
      const translateService = TestBed.inject(TranslocoService);
      jest.spyOn(translateService, 'translate');

      const fixture = TestBed.createComponent(WbsTagsGridComponent);
      const component = fixture.componentInstance;

      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: [{
            tooltipText$: of(''),
          }]
        }
      } as MEPGridOptions;

      fixture.detectChanges();

      component.onSelectionChanged([{ id: '1', name: 'test', forestId: '1', treeId: '1' }]);
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
        expect(tooltipText).toEqual("workBreakdownStructure.deleteTag");
        done();
      });
    });

    it('should set tooltip for disabled delete button', (done) => {
      const translateService = TestBed.inject(TranslocoService);
      jest.spyOn(translateService, 'translate');

      const fixture = TestBed.createComponent(WbsTagsGridComponent);
      const component = fixture.componentInstance;
      component.gridOptions = {
        toolbarOptions: {
          visible: false,
          items: [{
            tooltipText$: of(''),
          }]
        }
      } as MEPGridOptions;

      fixture.detectChanges();

      component.onSelectionChanged({});
      component.gridOptions.toolbarOptions.items[0].tooltipText$.subscribe((tooltipText) => {
        expect(tooltipText).toEqual("workBreakdownStructure.selectTagToDelete");
        done();
      });
    });
  });
});

