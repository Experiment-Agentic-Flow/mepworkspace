import { MEPEstimateCustomPayload } from '../viewmodel/mep-estimate-custom-payload';
import { MEPEstimateDto } from './mep-estimate-dto';

export class CreateMEPEstimateDto extends MEPEstimateDto {
  constructor(
    estimatorName: string,
    name: string,
    projectId?: string
  ) {
    super();
    this.name = name;
    this.estimatorName = estimatorName;
    this.projectId = projectId;
  }

  // It's DTO's unit
  initPayload(size: number, unit: string) {
    const payload = new MEPEstimateCustomPayload();

    payload.jobEstimate.jobSize = size;
    payload.jobEstimate.jobUnit = unit;
    this.customPayload = payload.toString();
  }
}
