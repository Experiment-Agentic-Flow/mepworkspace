import { TestBed } from '@angular/core/testing';
import { CustomCellTemplateLoaderService } from '../services/custom-cell-template-loader.service';
import { ContentHostDirective } from '../templates/content-host.directive';
import { MEPExtensionMethods } from '../extensions/extension-methods';
import { Component, Input, ViewContainerRef } from '@angular/core';
import { MEPColumnOptions } from '../options/column-options';
import { BaseCellTemplateComponent } from '../templates/common/base-cell-template.component';
import { Type } from 'ng-mocks';

@Component({
  template: `<ng-template contentHost></ng-template>`,
})
@Component({ selector: 'mock-cell-template' })
class MockCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

@Component({ selector: 'mock-edit-cell-template' })
class MockEditCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

@Component({ selector: 'mock-header-cell-template' })
class MockHeaderCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

@Component({ selector: 'mep-mock-group-cell-template' })
class MockGroupCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

describe('CustomCellTemplateLoader', () => {
  let customCellTemplateLoader: CustomCellTemplateLoaderService;

  let viewContainerRef: ViewContainerRef;
  let templateHost: ContentHostDirective;

  beforeEach(() => {
    jest.clearAllMocks();

    const contentHostStub = {
      viewContainerRef: {
        createComponent: jest
          .fn()
          .mockName('createComponent')
          .mockImplementation((component: Type<any>) => {
            const componentInstance = new component();
            const componentRef: any = {
              instance: componentInstance,
              componentType: component,
            };
            return componentRef;
          }),
      },
    };

    TestBed.configureTestingModule({
      declarations: [
        ContentHostDirective,
        MockCellTemplateComponent,
        MockEditCellTemplateComponent,
        MockHeaderCellTemplateComponent,
        MockGroupCellTemplateComponent,
      ],
      providers: [CustomCellTemplateLoaderService, { provide: ContentHostDirective, useValue: contentHostStub }],
    });

    customCellTemplateLoader = TestBed.inject(CustomCellTemplateLoaderService);

    templateHost = TestBed.inject(ContentHostDirective);
    viewContainerRef = templateHost.viewContainerRef;
  });

  it('should create', () => {
    expect(customCellTemplateLoader).toBeTruthy();
  });

  const testCases = [
    {
      column: {
        customCellTemplate: { templateName: 'mockCellTemplate', component: MockCellTemplateComponent as Type<any> },
      },
      expectedResult: [MockCellTemplateComponent],
    },
    {
      column: {
        customEditCellTemplate: {
          templateName: 'mockEditCellTemplate',
          component: MockEditCellTemplateComponent as Type<any>,
        },
      },
      expectedResult: [MockEditCellTemplateComponent],
    },
    {
      column: {
        customHeaderCellTemplate: {
          templateName: 'mockHeaderCellTemplate',
          component: MockHeaderCellTemplateComponent as Type<any>,
        },
      },
      expectedResult: [MockHeaderCellTemplateComponent],
    },
    {
      column: {
        customGroupCellTemplate: {
          templateName: 'mockGroupCellTemplate',
          component: MockGroupCellTemplateComponent as Type<any>,
        },
      },
      expectedResult: [MockGroupCellTemplateComponent],
    },
    {
      column: {
        customCellTemplate: { templateName: 'mockCellTemplate', component: MockCellTemplateComponent as Type<any> },
        customEditCellTemplate: {
          templateName: 'mockEditCellTemplate',
          component: MockEditCellTemplateComponent as Type<any>,
        },
        columns: [
          {
            customEditCellTemplate: {
              templateName: 'mockEditCellTemplate',
              component: MockEditCellTemplateComponent as Type<any>,
            },
            customGroupCellTemplate: {
              templateName: 'mockGroupCellTemplate',
              component: MockGroupCellTemplateComponent as Type<any>,
            },
          },
        ],
      },
      expectedResult: [
        MockEditCellTemplateComponent,
        MockGroupCellTemplateComponent,
        MockCellTemplateComponent,
        MockEditCellTemplateComponent,
      ],
    },
  ];

  testCases.forEach(({ column, expectedResult }) => {
    it(`should handle ${Object.keys(column).join(', ')} correctly`, () => {
      const columns = [column] as any;
      const extensionMethods: MEPExtensionMethods = {};

      const result = customCellTemplateLoader.loadCustomCellTemplates(columns, extensionMethods, templateHost);

      expect(result.length).toBe(expectedResult.length);
      expectedResult.forEach((expectedComponent, index) => {
        expect(result[index].instance).toBeInstanceOf(expectedComponent);
        expect(result[index].instance.extensionMethods).toBe(extensionMethods);
      });
    });
  });

  it('should handle columns without custom templates', () => {
    const columns: MEPColumnOptions[] = [
      {
        dataField: 'name',
      },
    ];

    const customCellTemplates: { templateName: string; component: any }[] = [];
    customCellTemplateLoader['loadColumnsCellTemplates'](columns, customCellTemplates);

    expect(customCellTemplates.length).toBe(0);
    expect(columns[0].cellTemplate).toBeUndefined();
    expect(columns[0].editCellTemplate).toBeUndefined();
    expect(columns[0].headerCellTemplate).toBeUndefined();
    expect(columns[0].groupCellTemplate).toBeUndefined();
  });

  it('should handle empty columns array', () => {
    const columns: MEPColumnOptions[] = [];

    const customCellTemplates: { templateName: string; component: any }[] = [];
    customCellTemplateLoader['loadColumnsCellTemplates'](columns, customCellTemplates);

    expect(customCellTemplates.length).toBe(0);
  });

  it('should return the correct list of created component instances', () => {
    const columns: MEPColumnOptions[] = [
      {
        customCellTemplate: { templateName: 'mockCellTemplate', component: MockCellTemplateComponent as Type<any> },
        customEditCellTemplate: {
          templateName: 'mockEditCellTemplate',
          component: MockEditCellTemplateComponent as Type<any>,
        },
        customHeaderCellTemplate: {
          templateName: 'mockHeaderCellTemplate',
          component: MockHeaderCellTemplateComponent as Type<any>,
        },
        customGroupCellTemplate: {
          templateName: 'mockGroupCellTemplate',
          component: MockGroupCellTemplateComponent as Type<any>,
        },
      },
    ];
    const extensionMethods: MEPExtensionMethods = {};

    const result = customCellTemplateLoader.loadCustomCellTemplates(columns, extensionMethods, templateHost);

    expect(result.length).toBe(4);
    expect(result[0].instance).toBeInstanceOf(MockCellTemplateComponent);
    expect(result[0].instance.extensionMethods).toBe(extensionMethods);
    expect(result[1].instance).toBeInstanceOf(MockEditCellTemplateComponent);
    expect(result[1].instance.extensionMethods).toBe(extensionMethods);
    expect(result[2].instance).toBeInstanceOf(MockHeaderCellTemplateComponent);
    expect(result[2].instance.extensionMethods).toBe(extensionMethods);
    expect(result[3].instance).toBeInstanceOf(MockGroupCellTemplateComponent);
    expect(result[3].instance.extensionMethods).toBe(extensionMethods);
  });
});
