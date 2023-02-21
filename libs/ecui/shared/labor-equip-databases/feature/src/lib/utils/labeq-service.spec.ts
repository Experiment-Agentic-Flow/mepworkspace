import { TestBed } from "@angular/core/testing";
import { LabEqService } from "./labeq-service";

describe("LabEqService", () => {
  it("should be created", () => {
    const service: LabEqService = TestBed.inject(LabEqService);
    service.createRateTableSelected(true);
    expect(service).toBeTruthy();
  });
});
