import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { DerivedValueGridComponent } from './derived-value-grid.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('DerivedValueGridComponent', () => {
  let component: DerivedValueGridComponent;
  let fixture: ComponentFixture<DerivedValueGridComponent>;
  const derivedHeaderData = [
    {
      id: 1,
      derivedHeaderName: "Attribute Name 1",
      derivedHeaderValue: "ANSI Code,Amperage Rating",
    },
    {
      id: 2,
      derivedHeaderName: "Attribute Name 2",
      derivedHeaderValue: "ANSI Code,Amperage Rating",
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
      imports: [ TranslocoLocaleModule.forRoot()],
      declarations: [DerivedValueGridComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(DerivedValueGridComponent);
    component = fixture.componentInstance;
    component.derivedHeader = derivedHeaderData;
    component.derivedValue = derivedValueData;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should reoader the derived Value grid', () => {
    component.derivedValue = [
      {
        derivedValueName: 'Attribute Value 1',
        derivedSampleValue: 'ANSI Code,Amperage Rating',
        id: 1,
      },
      {
        derivedValueName: 'Attribute Value 2',
        derivedSampleValue: 'ANSI Code,Amperage Rating',
        id: 2,
      },
      {
        derivedValueName: 'Attribute Value 3',
        derivedSampleValue: 'ANSI Code,Amperage Rating',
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
        derivedValueName: 'Attribute Value 3',
        derivedValueValue: 'ANSI Code,Amperage Rating',
        id: 3,
      },
      toIndex: 1,
    };
    spyOn(component, 'onReorderDerivedValue').and.callThrough();
    component.onReorderDerivedValue(componentStub);
    expect(component.onReorderDerivedValue).toHaveBeenCalled();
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
            derivedValueName: "Attribute Value 1",
            derivedSampleValue: "HID LightingSignify Electronics1.15/0.4",
          }
        },
        moveItems: [{
          id: 1,
          derivedHeaderName: "Attribute Name 1",
          derivedHeaderValue: "ANSI Code,Amperage Rating",
        }]
      },
      {
        event: {
          data: {
            id: 2,
            derivedValueName: "Attribute Value 2",
            derivedSampleValue: "HID LightingSignify Electronics1.15/0.4",
          }
        },
        moveItems: [{
          id: 2,
          derivedHeaderName: "Attribute Name 2",
          derivedHeaderValue: "ANSI Code,Amperage Rating",
        }]
      }
    ]
    cases.forEach(data => {
      it('should opens the move request popup ans assign corresponding data', () => {
        component.selectedRow = data?.event;
        component.moveToItems = data.moveItems;
        component.moveRequestSelectedSource = component.selectedRow.data.derivedValueName;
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
