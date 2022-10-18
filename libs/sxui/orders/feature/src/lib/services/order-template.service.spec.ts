import { TestBed } from '@angular/core/testing';
import { OrderTemplateService } from './order-template.service';

describe('OrderTemplateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OrderTemplateService],
    });
  });

  it('should be created', () => {
    const emailContent = 'Email content';
    const expectedResult = `<!DOCTYPE html>
    <html>
        <head>
            <style>
                body {
                    margin: 0;
                    padding: 0;
                }
    
                table {
                    width: 100%;
                    margin: 0px auto;
                }
    
                td {
                    font-family: Arial, Helvetica, Calibri, sans-serif;
                    font-size: 13px;
                    line-height: 1.2;
                    word-break: break-word;
                }
    
                .email-wrapper {
                    background-color: #f0f0f0;
                    height: 100%;
                }
    
                .email-container {
                    margin-top: 40px;
                    width: 590px;
                    max-width: 100%;
                    background-color: #fff;
                }
    
                .email-content {
                    text-align: left;
                    padding: 20px 30px 20px 30px;
                }
    
                .copyright-content {
                    text-align: center;
                    font-size: 12px;
                    color: #555555;
                    padding: 20px 30px 20px 30px;
                }
    
                .copyright-content a {
                    text-decoration: none;
                    color: #236fa1;
                }
            </style>
        </head>
    
        <body>
            <table class="email-wrapper">
                <tbody>
                    <tr>
                        <td>
                            <table class="email-container" <tbody>
                                <tr>
                                    <td>
                                        <table>
                                            <tbody>
                                                <tr>
                                                    <td class="email-content">
                                                        ${emailContent}
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            <table>
                                <tbody>
                                    <tr>
                                        <td>
                                            <table>
                                                <tbody>
                                                    <tr>
                                                        <td class="copyright-content">
                                                            © 2022 Trimble Inc. All rights reserved |
                                                            <a href="http://www.trimble.com/privacy" target="_blank">
                                                                <u><b>Privacy Policy</b></u>
                                                            </a>
                                                            |
                                                            <a href="https://mep.trimble.com/en/legal" target="_blank">
                                                                <u><b>Terms and Conditions</b></u>
                                                            </a>
                                                            <br />
                                                            Trimble MEP 10368 | Westmoor Dr, Westminster, CO 80021
                                                        </td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </td>
                    </tr>
                </tbody>
            </table>
        </body>
    </html>`;
    const orderTemplateService = TestBed.inject(OrderTemplateService);
    const result = orderTemplateService.generateTemplate(emailContent);
    expect(result).toEqual(expectedResult);
    expect(orderTemplateService).toBeTruthy();
  });
});
