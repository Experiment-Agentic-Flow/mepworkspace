import { TestBed } from '@angular/core/testing';
import { CustomCellTemplateLoaderService } from '../services/custom-cell-template-loader.service';
import { ContentHostDirective } from '../templates/content-host.directive';
import { MEPExtensionMethods } from '../extensions/extension-methods';
import { Component, Input, ViewContainerRef, ChangeDetectionStrategy } from '@angular/core';
import { MEPColumnOptions } from '../options/column-options';
import { BaseCellTemplateComponent } from '../templates/common/base-cell-template.component';
import { Type } from 'ng-mocks';

@Component({
  template: `<ng-template contentHost></ng-template>`,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
@Component({
  selector: 'mock-cell-template',
  standalone: false,
})
class MockCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

@Component({
  selector: 'mock-edit-cell-template',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class MockEditCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

@Component({
  selector: 'mock-header-cell-template',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class MockHeaderCellTemplateComponent extends BaseCellTemplateComponent {
  isGroupingApplied: boolean;
  @Input() extensionMethods: MEPExtensionMethods;
}

@Component({
  selector: 'mep-mock-group-cell-template',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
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
        clear: jest.fn(),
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
    it(`should instantiate ${Object.keys(column).join(', ')} correctly`, () => {
      const columns = [column] as any;
      const extensionMethods: MEPExtensionMethods = {};

      const result = customCellTemplateLoader.loadCustomCellTemplates(columns, extensionMethods, templateHost);

      expect(result.length).toBe(expectedResult.length);
      expectedResult.forEach((expectedComponent, index) => {
        expect(result[index].instance).toBeInstanceOf(expectedComponent);
        expect(result[index].instance.extensionMethods).toBe(extensionMethods);
      });
    });
    it('should set customCellTemplate template name correctly', () => {
      const columns = [
        {
          customCellTemplate: { templateName: 'mockCellTemplate', component: MockCellTemplateComponent as Type<any> },
        },
      ] as any;
      const extensionMethods: MEPExtensionMethods = {};

      customCellTemplateLoader.loadCustomCellTemplates(columns, extensionMethods, templateHost);

      expect(columns[0].cellTemplate).toEqual('mockCellTemplate');
    });

    it('should set customEditCellTemplate template name correctly', () => {
      const columns = [
        {
          customEditCellTemplate: {
            templateName: 'mockEditCellTemplate',
            component: MockEditCellTemplateComponent as Type<any>,
          },
        },
      ] as any;
      const extensionMethods: MEPExtensionMethods = {};

      customCellTemplateLoader.loadCustomCellTemplates(columns, extensionMethods, templateHost);

      expect(columns[0].editCellTemplate).toEqual('mockEditCellTemplate');
    });

    it('should set customHeaderCellTemplate template name correctly', () => {
      const columns = [
        {
          customHeaderCellTemplate: {
            templateName: 'mockHeaderCellTemplate',
            component: MockHeaderCellTemplateComponent as Type<any>,
          },
        },
      ] as any;
      const extensionMethods: MEPExtensionMethods = {};

      customCellTemplateLoader.loadCustomCellTemplates(columns, extensionMethods, templateHost);

      expect(columns[0].headerCellTemplate).toEqual('mockHeaderCellTemplate');
    });

    it('should set customGroupCellTemplate template name correctly', () => {
      const columns = [
        {
          customGroupCellTemplate: {
            templateName: 'mockGroupCellTemplate',
            component: MockGroupCellTemplateComponent as Type<any>,
          },
        },
      ] as any;
      const extensionMethods: MEPExtensionMethods = {};

      customCellTemplateLoader.loadCustomCellTemplates(columns, extensionMethods, templateHost);

      expect(columns[0].groupCellTemplate).toEqual('mockGroupCellTemplate');
    });

    it('should set template names correctly for nested columns', () => {
      const columns = [
        {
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
      ] as any;
      const extensionMethods: MEPExtensionMethods = {};

      customCellTemplateLoader.loadCustomCellTemplates(columns, extensionMethods, templateHost);

      expect(columns[0].cellTemplate).toEqual('mockCellTemplate');
      expect(columns[0].editCellTemplate).toEqual('mockEditCellTemplate');
      expect(columns[0].columns[0].editCellTemplate).toEqual('mockEditCellTemplate');
      expect(columns[0].columns[0].groupCellTemplate).toEqual('mockGroupCellTemplate');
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
  });
});
