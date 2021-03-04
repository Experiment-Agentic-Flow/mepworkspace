const Excel = require('exceljs');
const xlsx = require('xlsx');
const dateFormat = require('dateformat');

export class EmailHelper {
    async setUpImap(username: string, password: string): Promise<{}> {
        const imap = {
            user: username,
            password: password,
            host: "imap.gmail.com",
            port: 993, // imap port
            tls: true,// use secure connection
            tlsOptions: { rejectUnauthorized: false },
            search: ["UNSEEN"]
        };
        return imap;
    }

    async getEmailInfo(notifierClient): Promise<any[]> {
        const emailInfo = [];
        await new Promise((resolve) => {
            notifierClient
                .on('mail', mail => {
                    emailInfo.push(mail.from[0].address, mail.subject, JSON.stringify(mail.html.replace(/(<([^>]+)>)/gi, "")), mail.attachments[0].content, mail.attachments[1]);
                    resolve(emailInfo);
                })
                .start();
        })
        return emailInfo;
    }

    async getWorksheetInDefaultAttachment(defaultAttachmentFileContent): Promise<any> {
        const data = defaultAttachmentFileContent;
        const arr = new Array();
        let workbook = new Excel.Workbook();
        let worksheet = workbook.getWorksheet(1);
        const fileName = 'SentQuoteRequest' + dateFormat(new Date(), "yyyymmddHHMMss").toString() + '.xlsx';
        const file = 'C:' + '\\Source\\' + 'mepworkspace\\' + fileName;

        for (let i = 0; i <= data.length; ++i)
            arr[i] = String.fromCharCode(data[i]);
        const bstr = arr.join("");

        const workbook1 = xlsx.read(bstr, {
            type: "binary"
        });

        xlsx.writeFile(workbook1, fileName);

        workbook = await workbook.xlsx.readFile(file);
        worksheet = await workbook.getWorksheet(1);

        return worksheet;
    }

    async getAttachmentFileHeading(worksheet): Promise<string> {
        return worksheet.getRow(1).getCell(1).value;
    }

    async getColumnsInAttachedFile(worksheet): Promise<any[]> {
        const columnHeadings = [];
        columnHeadings.push(
            worksheet.getRow(7).getCell(1).value, 
            worksheet.getRow(7).getCell(2).value, 
            worksheet.getRow(7).getCell(3).value,
            worksheet.getRow(7).getCell(4).value,
            worksheet.getRow(7).getCell(5).value,
            worksheet.getRow(7).getCell(6).value,);
        return columnHeadings;
    }

    async getColumnValuesInAttachedFile(worksheet): Promise<any[]> {
        const columnHeadings = [];
        columnHeadings.push(
            worksheet.getRow(8).getCell(1).value, 
            worksheet.getRow(8).getCell(2).value, 
            worksheet.getRow(8).getCell(3).value,
            worksheet.getRow(8).getCell(4).value.toString(),
            worksheet.getRow(8).getCell(5).value,
            worksheet.getRow(8).getCell(6).value,);
        return columnHeadings;
    }
}