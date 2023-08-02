import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { DerivedUomGridComponent } from './derived-uom-grid.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('DerivedUomGridComponent', () => {
  let component: DerivedUomGridComponent;
  let fixture: ComponentFixture<DerivedUomGridComponent>;
  const derivedUomData = [
    {
      id: 1,
      derivedUomName: 'Attribute Name 1',
      derivedUomValue: 'ANSI Code,Amperage Rating'
    },
    {
      id: 2,
      derivedUomName: 'Attribute Name 2',
      derivedUomValue: 'ANSI Code,Amperage Rating'

    }
  ];
  const derivedValueData = [
    {
      id: 1,
      derivedValueName: "Attribute Value 1",
      derivedSampleValue: "HID LightingSignify Electronics1.15/0.4",
    },
    {
      id: 2,
      derivedValueName: "Attribute Value 2",
      derivedSampleValue: "HID LightingSignify Electronics1.15/0.4",
    }
  ];
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoLocaleModule.forRoot()
      ],
      declarations: [DerivedUomGridComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(DerivedUomGridComponent);
    component = fixture.componentInstance;
    component.derivedUom = derivedUomData;
    component.derivedValue = derivedValueData;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reoader the derived Uom grid', () => {
    component.derivedUom = [
      {
        derivedUomName: 'Attribute Name 1',
        derivedUomValue: 'ANSI Code,Amperage Rating',
        id: 1,
      },
      {
        derivedUomName: 'Attribute Name 2',
        derivedUomValue: 'ANSI Code,Amperage Rating',
        id: 2,
      },
      {
        derivedUomName: 'Attribute Name 3',
        derivedUomValue: 'ANSI Code,Amperage Rating',
        id: 3,
      },
    ];
    const componentStub = {
      component: {
        getVisibleRows() {
          return [{ data: { id: 'destFolderId' } }, { data: { id: 'otherFolder' } }];
        },
      },
      itemData: {
        derivedUomName: 'Attribute Name 3',
        derivedUomValue: 'ANSI Code,Amperage Rating',
        id: 3,
      },
      toIndex: 1,
    };
    spyOn(component, 'onReorderDerivedUom').and.callThrough();
    component.onReorderDerivedUom(componentStub);
    expect(component.onReorderDerivedUom).toHaveBeenCalled();
  });

  it(`should call moreItemsClick method`, () => {
    let data = {
      id: 1,
      derivedValueName: "Attribute Value 1",
      derivedSampleValue: "HID LightingSignify Electronics1.15/0.4",
    }
    spyOn(component, 'onMoreItemsClick').and.callThrough();
    component.onMoreItemsClick(data);
    expect(component.onMoreItemsClick).toHaveBeenCalled();
  });

  describe('on move request', () => {
    const cases = [
      {
        event: {
          data: {
            id: 1,
            derivedUomName: "Attribute UOM1",
            derivedUomValue: "AMP,A ,W",
          }
        },
        moveItems: [{
          id: 1,
          derivedValueName: "Attribute Value 1",
          derivedSampleValue: "HID LightingSignify Electronics1.15/0.4",
        }]
      },
      {
        event: {
          data: {
            id: 2,
            derivedUomName: "Attribute UOM2",
            derivedUomValue: "AMP,A ,W",
          }
        },
        moveItems: [{
          id: 2,
          derivedValueName: "Attribute Value 2",
          derivedSampleValue: "HID LightingSignify Electronics1.15/0.4",
        }]
      }
    ]
    cases.forEach(data => {
      it('should opens the move request popup ans assign corresponding data', () => {
        component.selectedRow = data.event;
        component.moveToItems = data.moveItems;
        component.moveRequestSelectedSource = component.selectedRow.data.derivedValueName
        spyOn(component, 'onMoveRequest').and.callThrough();
        component.onMoveRequest();
        expect(component.moveRequestPopupFlag).toBeTruthy();
      });
    });
  })

  it('should close the move request popup', () => {
    spyOn(component, 'onMoveRequestDialogClose').and.callThrough();
    component.onMoveRequestDialogClose();
    expect(component.moveRequestPopupFlag).toBeFalsy();
  });

  it('should submit the new popup request', () => {
    component.dataGrid = <any>{
      instance: {
        refresh() {},
      },
    };
    spyOn(component, 'onSubmitMoveRequest').and.callThrough();
    component.onSubmitMoveRequest();
    expect(component.onSubmitMoveRequest).toHaveBeenCalled();
    expect(component.selectedMoveTo).toBeNull();
    expect(component.moveRequestPopupFlag).toBeFalsy();
  });
});
