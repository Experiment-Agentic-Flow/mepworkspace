import { HttpService } from "./http.service";
import { Drawing } from "./models/drawing.model";
import { AuditView } from "./models/takeoff.model";
import { browser } from "protractor";

export class PriceUpdateUtils {
  private estimatesUrl = browser.params.baseWSUrl+'/estimates/estimate';
  private drawingsUrl = browser.params.baseWSUrl+'/drawings/drawing/list';
  private takeoffUrl = browser.params.baseWSUrl+'/takeoffs/takeoff';

  private http = new HttpService();

  async flagEstimate(estimateId: string) {
    await this.http.post(`${this.estimatesUrl}/setpriceupdate`, [estimateId]);
  }

  async getDrawings(estimateId: string) {
    return await this.http.get<Drawing[]>(`${this.drawingsUrl}/${estimateId}`);
  }

  async getDrawingsTakeoff(drawingId: string) {
    return await this.http.get<AuditView[]>(`${this.takeoffUrl}/${drawingId}`);
  }

  async getEstimateTakeOff(estimateId: string) {
    const drawings = await this.getDrawings(estimateId);
    const getTakeoffPromises: Promise<AuditView[]>[] = [];

    for(let i = 0; i < drawings.length; i++) {
      getTakeoffPromises.push(this.getDrawingsTakeoff(drawings[i].id));
    }

    return (await Promise.all(getTakeoffPromises)).reduce((acumulate, next) => {
      acumulate.push(...next);
      return acumulate;
    }, []);
  }
}