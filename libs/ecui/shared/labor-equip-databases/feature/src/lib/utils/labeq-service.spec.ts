import { TestBed } from "@angular/core/testing";
import { BehaviorSubject, of } from "rxjs";
import { LabEqService } from "./labeq-service";

describe("LabEqService", () => {
  it("should be created", () => {
    const service: LabEqService = TestBed.inject(LabEqService);
    expect(service).toBeTruthy();
  });

  it("should create Rate Table Selected",()=>{
    const service: LabEqService = TestBed.inject(LabEqService);
    let result = new BehaviorSubject(true).asObservable()
    service.createRateTableSelected(true);
    expect(service.isCreateRateTableClicked$).toEqual(result);
  })
});
