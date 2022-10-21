/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ComponentPropertyPathConstants,
  PropertyConstants,
  PropertyPath,
} from '@hcworkspace/teklamep/shared/content-service';
import { using } from 'jasmine-test-cases';
import { ContentDataService } from '../content-data.service';
import { ConnectionType } from '../models/connectionType';
import { ControlType } from '../models/controlType';
import { ContentbrowserPropertiesPipe } from './contentbrowser-properties.pipe';

describe('ContentbrowserPropertiesPipe', () => {
  let pipe: ContentbrowserPropertiesPipe;
  let contentDataService: ContentDataService;
  const unknown = 'Unknown';
  const noPropValue = '-';

  const contentDataServiceStub = {
    getProperty(source: any, propertyPath: PropertyPath): string {
      return '';
    },
  };

  const mockedProduct = {
    controlType: '2',
    componentProperty: '2',
    minimumMediumTemperature: '0',
    maximumMediumTemperature: '100',
    connectionType: '1',
    dischargeHead: '40',
    dischargeHeadAtNominalFlowRate: '20',
    length: '25',
    width: '20',
    height: '15',
    length1: '1',
    length2: '2',
    externalLength1: '1',
    externalLength2: '2',
    pressureStage: '10',
    tankDiameter: '200',
    diameter1Description: '20',
    diameter1DescriptionDN: 'DN20',
    diameter1DescriptionIN: "20''",
    diameter2Description: '12',
    diameter2DescriptionDN: 'DN12',
    diameter2DescriptionIN: "12''",
    maximumPressureDifference: '100',
    maximumDifferentialPressureAt20C: '150',
    subcategory: 'COLUMN',
  };

  const mockedCatalog = {
    contributors: [
      { provider: 'stabi' },
      {
        data: {
          templateAttributes: {},
        },
      },
    ],
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ContentDataService, useFactory: () => contentDataServiceStub },
        { provide: 'topazV3ApiUrl', useValue: 'mockedURL' },
        { provide: 'predefinedServiceUrl', useValue: 'mockedURL' },
      ],
      imports: [HttpClientTestingModule],
    });
    contentDataService = TestBed.inject(ContentDataService);
    pipe = new ContentbrowserPropertiesPipe(contentDataService);
  });

  it('create an instance', () => {
    expect(pipe).toBeTruthy();
  });

  using
    .cases([noPropValue, unknown], [mockedProduct['controlType'], ControlType[mockedProduct['controlType']]])
    .it('should return the correct controlType value from the enum', (mockedReturnProperty, expectedReturnValue) => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty').and.returnValue(
        mockedReturnProperty
      );
      const path = ComponentPropertyPathConstants.controlTypePath;

      const result = pipe.transform(mockedCatalog, path.path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(mockedCatalog, path);
      expect(result).toEqual(expectedReturnValue);
    });

  using
    .cases([noPropValue, unknown], [mockedProduct['maximumMediumTemperature'], '100 bar'])
    .it('should return the correct maximum medium temperature value', (mockedReturnProperty, expectedReturnValue) => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty').and.returnValue(
        mockedReturnProperty
      );
      const path = ComponentPropertyPathConstants.maximumMediumTemperaturePath;

      const result = pipe.transform(mockedCatalog, path.path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(mockedCatalog, path);
      expect(result).toEqual(expectedReturnValue);
    });

  using
    .cases([noPropValue, unknown], [mockedProduct['connectionType'], ConnectionType[mockedProduct['connectionType']]])
    .it('should return the correct connectionType value from the enum', (mockedReturnProperty, expectedReturnValue) => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty').and.returnValue(
        mockedReturnProperty
      );
      const path = ComponentPropertyPathConstants.connectionType1Path;

      const result = pipe.transform(mockedCatalog, path.path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(mockedCatalog, path);
      expect(result).toEqual(expectedReturnValue);
    });

  using
    .cases([{}, unknown], [mockedProduct, '6 mm'])
    .it('should return the correct port to port length value', (product, expectedReturnValue) => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty')
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.length1Path)
        .and.returnValue(product['length1'])
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.length2Path)
        .and.returnValue(product['length2'])
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.externalLength1Path)
        .and.returnValue(product['externalLength1'])
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.externalLength2Path)
        .and.returnValue(product['externalLength2']);

      const path = PropertyConstants.portToPortLength;

      const result = pipe.transform(mockedCatalog, path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledTimes(4);
      expect(result).toEqual(expectedReturnValue);
    });

  using
    .cases(
      [{ minimumMediumTemperature: noPropValue, maximimumMediumTemperature: noPropValue }, unknown],
      [mockedProduct, '0 °C - 100 °C']
    )
    .it('should return the correct temperature range values', (product, expectedReturnValue) => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty')
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.minimumMediumTemperaturePath)
        .and.returnValue(product['minimumMediumTemperature'])
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.maximumMediumTemperaturePath)
        .and.returnValue(product['maximumMediumTemperature']);

      const path = PropertyConstants.temperatureRange;

      const result = pipe.transform(mockedCatalog, path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledTimes(2);
      expect(result).toEqual(expectedReturnValue);
    });

  using
    .cases([noPropValue, unknown], [mockedProduct['pressureStage'], 'PN 10'])
    .it('should return the correct pressure stage value', (mockedReturnProperty, expectedReturnValue) => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty').and.returnValue(
        mockedReturnProperty
      );
      const path = ComponentPropertyPathConstants.pressureStagePath;

      const result = pipe.transform(mockedCatalog, path.path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(mockedCatalog, path);
      expect(result).toEqual(expectedReturnValue);
    });

  using
    .cases(
      [noPropValue, unknown],
      [mockedProduct['diameter2Description'], '12 mm'],
      [mockedProduct['diameter2DescriptionDN'], 'DN 12'],
      [mockedProduct['diameter2DescriptionIN'], '12 in']
    )
    .it('should return the correct diameter value', (mockedReturnProperty, expectedReturnValue) => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty').and.returnValue(
        mockedReturnProperty
      );
      const path = ComponentPropertyPathConstants.diameter2DescriptionPath;

      const result = pipe.transform(mockedCatalog, path.path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(mockedCatalog, path);
      expect(result).toEqual(expectedReturnValue);
    });

  [
    { itemName: noPropValue, expectedDisplayName: unknown },
    {
      itemName: mockedProduct['diameter1Description'],
      expectedDisplayName: '20 mm',
    },
    {
      itemName: mockedProduct['diameter1DescriptionDN'],
      expectedDisplayName: 'DN 20',
    },
    {
      itemName: mockedProduct['diameter1DescriptionIN'],
      expectedDisplayName: '20 in',
    },
  ].forEach((args) => {
    it('should return the correct diameter1 value', () => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty').and.returnValue(args.itemName);
      const path = ComponentPropertyPathConstants.diameter1DescriptionPath;

      const result = pipe.transform(mockedCatalog, path.path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(mockedCatalog, path);
      expect(result).toEqual(args.expectedDisplayName);
    });
  });

  using
    .cases(
      [noPropValue, ComponentPropertyPathConstants.maximumPressureDifferencePath, unknown],
      [noPropValue, ComponentPropertyPathConstants.maximumDifferentialPressureAt20CPath, unknown],
      [
        mockedProduct['maximumPressureDifference'],
        ComponentPropertyPathConstants.maximumPressureDifferencePath,
        '100 bar',
      ],
      [
        mockedProduct['maximumDifferentialPressureAt20C'],
        ComponentPropertyPathConstants.maximumDifferentialPressureAt20CPath,
        '150 bar',
      ]
    )
    .it(
      'should return the correct maximum differential pressure at 20 C',
      (mockedReturnProperty, componentPropertyPath, expectedReturnValue) => {
        const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty').and.returnValue(
          mockedReturnProperty
        );

        const result = pipe.transform(mockedCatalog, componentPropertyPath.path);

        expect(contentDataServiceStubSpy).toHaveBeenCalledWith(mockedCatalog, componentPropertyPath);
        expect(result).toEqual(expectedReturnValue);
      }
    );

  it('should return received catalog value otherwise', () => {
    const path = 'random';

    const result = pipe.transform(mockedCatalog, path);

    expect(result).toEqual(mockedCatalog);
  });

  [
    { mockedReturnProperty: noPropValue, expectedReturnValue: unknown },
    { mockedReturnProperty: mockedProduct.length, expectedReturnValue: '25 mm' },
  ].forEach((args) => {
    it('should return the correct length value', () => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty')
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.productLengthPath)
        .and.returnValue(args.mockedReturnProperty);

      const path = PropertyConstants.productLength;

      const result = pipe.transform(mockedCatalog, path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.productLengthPath
      );
      expect(result).toEqual(args.expectedReturnValue);
    });
  });

  [
    { mockedReturnProperty: noPropValue, expectedReturnValue: unknown },
    { mockedReturnProperty: mockedProduct.height, expectedReturnValue: '15 mm' },
  ].forEach((args) => {
    it('should return the correct height value', () => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty')
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.productHeightPath)
        .and.returnValue(args.mockedReturnProperty);

      const path = PropertyConstants.productHeight;

      const result = pipe.transform(mockedCatalog, path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.productHeightPath
      );
      expect(result).toEqual(args.expectedReturnValue);
    });
  });

  [
    { mockedReturnProperty: noPropValue, expectedReturnValue: unknown },
    { mockedReturnProperty: mockedProduct.width, expectedReturnValue: '20 mm' },
  ].forEach((args) => {
    it('should return the correct width value', () => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty')
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.productWidthPath)
        .and.returnValue(args.mockedReturnProperty);

      const path = PropertyConstants.productWidth;

      const result = pipe.transform(mockedCatalog, path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.productWidthPath
      );
      expect(result).toEqual(args.expectedReturnValue);
    });
  });

  [
    { mockedReturnProperty: noPropValue, expectedReturnValue: unknown },
    { mockedReturnProperty: mockedProduct.subcategory, expectedReturnValue: 'Column' },
  ].forEach((args) => {
    it('should return the correct subcategory value', () => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty')
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.subcategoryPath)
        .and.returnValue(args.mockedReturnProperty);

      const path = PropertyConstants.subcategory;

      const result = pipe.transform(mockedCatalog, path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.subcategoryPath
      );
      expect(result).toEqual(args.expectedReturnValue);
    });
  });

  using
    .cases(
      [{ length: noPropValue, height: noPropValue }, unknown + ' x ' + unknown],
      [mockedProduct, mockedProduct.length + ' x ' + mockedProduct.height]
    )
    .it('should return the correct Length x Height value', (mockedReturnProperty, expectedReturnValue) => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty')
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.productLengthPath)
        .and.returnValue(mockedReturnProperty.length)
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.productHeightPath)
        .and.returnValue(mockedReturnProperty.height);
      const path = PropertyConstants.lengthAndHeight;

      const result = pipe.transform(mockedCatalog, path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.productLengthPath
      );
      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.productHeightPath
      );
      expect(result).toEqual(expectedReturnValue);
    });

  using
    .cases(
      [{ length: noPropValue, height: noPropValue, width: noPropValue }, unknown + ' x ' + unknown + ' x ' + unknown],
      [mockedProduct, mockedProduct.length + ' x ' + mockedProduct.width + ' x ' + mockedProduct.height]
    )
    .it('should return the correct Length x Height x Width value', (mockedReturnProperty, expectedReturnValue) => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty')
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.productLengthPath)
        .and.returnValue(mockedReturnProperty.length)
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.productHeightPath)
        .and.returnValue(mockedReturnProperty.height)
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.productWidthPath)
        .and.returnValue(mockedReturnProperty.width);
      const path = PropertyConstants.lengthWidthHeight;

      const result = pipe.transform(mockedCatalog, path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.productLengthPath
      );
      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.productHeightPath
      );
      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.productWidthPath
      );
      expect(result).toEqual(expectedReturnValue);
    });

  using
    .cases(
      [{ dischargeHead: mockedProduct.dischargeHead, dischargeHeadAtNominalFlowRate: noPropValue }, '40'],
      [
        { dischargeHead: noPropValue, dischargeHeadAtNominalFlowRate: mockedProduct.dischargeHeadAtNominalFlowRate },
        '20',
      ]
    )
    .it('should return the correct discharge head length value', (mockedReturnProperty, expectedReturnValue) => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty')
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.dischargeHeadPath)
        .and.returnValue(mockedReturnProperty.dischargeHead)
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.dischargeHeadAtNominalFlowRatePath)
        .and.returnValue(mockedReturnProperty.dischargeHeadAtNominalFlowRate);

      const path = PropertyConstants.dischargeHead;

      const result = pipe.transform(mockedCatalog, path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledTimes(2);
      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.dischargeHeadPath
      );
      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.dischargeHeadAtNominalFlowRatePath
      );
      expect(result).toEqual(expectedReturnValue);
    });

  [
    { mockedReturnProperty: noPropValue, expectedReturnValue: unknown },
    { mockedReturnProperty: mockedProduct.tankDiameter, expectedReturnValue: '200 mm' },
  ].forEach((args) => {
    it('should return the correct equipment diameter value', () => {
      const contentDataServiceStubSpy = spyOn(contentDataServiceStub, 'getProperty')
        .withArgs(mockedCatalog, ComponentPropertyPathConstants.tankDiameterPath)
        .and.returnValue(args.mockedReturnProperty);

      const path = PropertyConstants.tankDiameter;

      const result = pipe.transform(mockedCatalog, path);

      expect(contentDataServiceStubSpy).toHaveBeenCalledWith(
        mockedCatalog,
        ComponentPropertyPathConstants.tankDiameterPath
      );
      expect(result).toEqual(args.expectedReturnValue);
    });
  });
});
