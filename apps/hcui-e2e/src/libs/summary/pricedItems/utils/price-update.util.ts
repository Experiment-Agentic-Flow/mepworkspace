import { HttpService } from "./http.service";
import { UserService } from "./user.service";
import { Drawing } from "./models/drawing.model";

export class PriceUpdateUtils {
  private estimatesUrl = 'https://dev-services.trimbleplatform.ninja/estimates/estimate';
  private drawingsUrl = 'https://dev-services.trimbleplatform.ninja/drawings/drawing/list';
  private takeoffUrl = 'https://dev-services.trimbleplatform.ninja/takeoffs/takeoff';

  private http = new HttpService();
  private user = new UserService(this.http);

  async markForPriceUpdate(username: string, password: string, customerId: string, estimateId: string) {
    try {
    const loginResult = await this.user.login(username, password);
    // this.http.headers['Authorization'] = `Bearer ${loginResult.accessToken}`;
    // await this.user.chooseCustomer(customerId);

    // await this.flagEstimate(estimateId);
    // const takeoff = this.getEstimateTakeOff(estimateId);
    }
    catch(e) {
      console.log(e);
    }
  }

  async flagEstimate(estimateId: string) {
    await this.http.post(`${this.estimatesUrl}/estimate/setpriceupdate`, [estimateId]);
  }

  async getDrawings(estimateId: string) {
    return await this.http.get<Drawing[]>(`${this.drawingsUrl}/${estimateId}`);
  }

  async getDrawingsTakeoff(drawingId: string) {
    return await this.http.get<Drawing[]>(`${this.takeoffUrl}`);
  }

  async getEstimateTakeOff(estimateId: string) {
    const drawings = await this.getDrawings(estimateId);
    const getTakeoffPromises: Promise<Drawing[]>[] = [];

    for(let i = 0; i < drawings.length; i++) {
      getTakeoffPromises.push(this.getDrawingsTakeoff(drawings[i].id));
    }

    return (await Promise.all(getTakeoffPromises)).reduce((acumulate, next) => {
      acumulate.push(...next);
      return acumulate;
    }, []);
  }
}