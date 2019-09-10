import { HttpService } from "./http.service";
import { UserService } from "./user.service";
import { Drawing } from "./models/drawing.model";
import { AuditView, Takeoff } from "./models/takeoff.model";

export class PriceUpdateUtils {
  private estimatesUrl = 'https://dev-services.trimbleplatform.ninja/estimates/estimate';
  private drawingsUrl = 'https://dev-services.trimbleplatform.ninja/drawings/drawing/list';
  private takeoffUrl = 'https://dev-services.trimbleplatform.ninja/takeoffs/takeoff';

  private http = new HttpService();
  private user = new UserService();

  async markForPriceUpdate(estimateId: string) {
    try {
      const authInfo = await this.user.getAuthInfo();
      this.http.headers['Authorization'] = `Bearer ${authInfo.accessToken}`;

      await this.flagEstimate(estimateId);
      const takeoff = await this.getEstimateTakeOff(estimateId);
      
      for (let i = 0; i < takeoff.length; i++) {
        const item = takeoff[i];
        const payload: Takeoff = JSON.parse(item.secondaryPayload);
        payload.unitPrice++;
        item.secondaryPayload = JSON.stringify(payload);
        await this.http.put(`${this.takeoffUrl}`, item);
      }
    }
    catch(e) {
      console.log(e);
    }
  }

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