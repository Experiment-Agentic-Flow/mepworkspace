import { CommunicationMethodFormatPipe } from './communication-method.pipe';
import { CommunicationMethodEnum } from '@hcworkspace/admin-assist-portal/app';
import { ProcurementConfiguration } from 'apps/admin-assist-portal/src/app/models/erp-registration-service/responses/procurement-configuration.model';

describe('CommunicationMethodFormatPipe', () => {
  let pipe: CommunicationMethodFormatPipe;

  beforeEach(() => {
    pipe = new CommunicationMethodFormatPipe();
  });

  it('should create the pipe', () => {
    expect(pipe).toBeTruthy();
  });

  [
    {
      data: {
        procurementEnabled: true,
        communicationMethod: CommunicationMethodEnum.Polling,
      } as ProcurementConfiguration,
      result: 'Boomi API',
    },
    {
      data: {
        procurementEnabled: true,
        communicationMethod: CommunicationMethodEnum.Callback,
      } as ProcurementConfiguration,
      result: 'Boomi API',
    },
    {
      data: { procurementEnabled: true, communicationMethod: CommunicationMethodEnum.EDI } as ProcurementConfiguration,
      result: 'Boomi EDI',
    },
    {
      data: {
        procurementEnabled: true,
        communicationMethod: CommunicationMethodEnum.Email,
      } as ProcurementConfiguration,
      result: 'Email',
    },
    {
      data: { procurementEnabled: true, communicationMethod: 'Unknown' } as ProcurementConfiguration,
      result: 'No data available',
    },
  ].forEach((testData) =>
    it(`should convert the communication method to the right one if is: ${testData.data.communicationMethod} and procurement is enabled`, () => {
      const result = pipe.transform(testData.data);

      expect(result).toBe(testData.result);
    })
  );

  it(`should return 'Email' if procurement is not enabled`, () => {
    const procurementConfig = { procurementEnabled: false } as ProcurementConfiguration;

    const result = pipe.transform(procurementConfig);

    expect(result).toBe('Email');
  });
});
