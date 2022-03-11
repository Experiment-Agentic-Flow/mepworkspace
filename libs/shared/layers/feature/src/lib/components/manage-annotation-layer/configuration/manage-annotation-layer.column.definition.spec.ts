import { TestBed } from '@angular/core/testing';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { of } from 'rxjs';
import { MockModule } from 'ng-mocks';
import { ManageAnnotationLayersGridColumnDefinition } from './manage-annotation-layer.column.definition';
import { StateService } from '../../../application-services/state.service';
import { Style } from '@hcworkspace/data-models/estimate-models';


describe('ManageAnnotationLayersGridColumnDefinition', () => {
    beforeEach(() => {
        const stateServiceStub = {
            styles$: of([]),
        };
        TestBed.configureTestingModule({
            imports: [MockModule(NgSelectModule), TranslocoTestingModule],
            providers: [ManageAnnotationLayersGridColumnDefinition,
                { provide: StateService, useFactory: () => stateServiceStub },
                { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },],
        });
    });

    describe('configure custom item columns', () => {
        const cases = [
            {
                propertyName: 'name',
                expected: {
                    dataField: 'nodeName',
                    cssClass: 'read-only-cell',
                    width: '60%',
                    allowSorting: false
                }
            },
            {
                propertyName: 'defaultStyle',
                expected: {
                    dataField: 'metadata.styleReferenceId',
                    cssClass: 'read-only-cell',
                    width: '40%',
                    allowSorting: false,
                    allowEditing: false
                }
            },
        ];
        cases.forEach(testData => {
            it(`should provide the ${testData.propertyName} column`, () => {
                const transloco = TestBed.inject(TranslocoService);
                transloco.translate = <T>() => {
                    return <any>'caption';
                };

                const definitions = TestBed.inject(ManageAnnotationLayersGridColumnDefinition);
                Object.keys(testData.expected).forEach((key) => {
                    expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
                });
            });
        });
    });

    describe('configure custom store', () => {
        it(`should provide the new store`, () => {
            const stateService = TestBed.inject(StateService);
            const styles = <Style[]>[
                <Style>{ id: '1' },
                <Style>{ id: '2' },
            ];
            stateService.styles$ = of(styles);

            const definitions: any = TestBed.inject(ManageAnnotationLayersGridColumnDefinition);

            definitions.initStore();
            definitions.styleStore.load().done((result) => {
                expect(result[0].id).toEqual('1')
            });
        });
    });

    it(`should set isAlive to false on ngOnDestroy`, () => {
        const definitions = TestBed.inject(ManageAnnotationLayersGridColumnDefinition);
        definitions.ngOnDestroy()
        expect(definitions.isAlive).toBeFalsy();
    });

    describe('Node Name calculateCellValue', () => {
        it(`should translate the node name based on the rowData when node name is Default`, () => {
            const definitions = TestBed.inject(ManageAnnotationLayersGridColumnDefinition);
          const transloco = TestBed.inject(TranslocoService);
          transloco.translate = (key) => {
            return <any>'Default';
          };
    
          expect(definitions.name.calculateCellValue({ nodeName: 'Default' })).toEqual('Default');
        });
    
        it(`should set the node name based on the rowData when node name is not Default`, () => {
            const definitions = TestBed.inject(ManageAnnotationLayersGridColumnDefinition);
          const transloco = TestBed.inject(TranslocoService);
          transloco.translate = (key) => {
            return <any>'Test';
          };
    
          expect(definitions.name.calculateCellValue({ nodeName: 'Test' })).toEqual('Test');
        });
      });

});
