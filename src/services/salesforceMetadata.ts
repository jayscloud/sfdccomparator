import { SalesforceAuthService } from './salesforceAuth';

export class SalesforceMetadataService {
    private static API_VERSION = '57.0';

    private static async getBaseUrl(): Promise<string> {
        const url = await SalesforceAuthService.getInstanceUrl();
        return url || 'https://login.salesforce.com';
    }

    static async listMetadataTypes(): Promise<string[]> {
        const token = await SalesforceAuthService.getToken();
        const instanceUrl = await this.getBaseUrl();

        if (!token) throw new Error('Not authenticated');

        const soapBody = `
      <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:met="http://soap.sforce.com/2006/04/metadata">
         <soapenv:Header>
            <met:SessionHeader>
               <met:sessionId>${token}</met:sessionId>
            </met:SessionHeader>
         </soapenv:Header>
         <soapenv:Body>
            <met:describeMetadata>
               <met:apiVersion>${this.API_VERSION}</met:apiVersion>
            </met:describeMetadata>
         </soapenv:Body>
      </soapenv:Envelope>
    `;

        const response = await fetch(`${instanceUrl}/services/Soap/m/${this.API_VERSION}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/xml',
                'SOAPAction': '""',
            },
            body: soapBody,
        });

        const text = await response.text();
        const matches = text.matchAll(/<xmlName>(.*?)<\/xmlName>/g);
        const types: string[] = [];
        for (const match of matches) {
            types.push(match[1]);
        }
        return types.sort();
    }

    static async listMetadataItems(type: string): Promise<string[]> {
        const token = await SalesforceAuthService.getToken();
        const instanceUrl = await this.getBaseUrl();

        if (!token) throw new Error('Not authenticated');

        const soapBody = `
      <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:met="http://soap.sforce.com/2006/04/metadata">
         <soapenv:Header>
            <met:SessionHeader>
               <met:sessionId>${token}</met:sessionId>
            </met:SessionHeader>
         </soapenv:Header>
         <soapenv:Body>
            <met:listMetadata>
               <met:queries>
                  <met:type>${type}</met:type>
               </met:queries>
               <met:asOfVersion>${this.API_VERSION}</met:asOfVersion>
            </met:listMetadata>
         </soapenv:Body>
      </soapenv:Envelope>
    `;

        const response = await fetch(`${instanceUrl}/services/Soap/m/${this.API_VERSION}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'text/xml',
                'SOAPAction': '""',
            },
            body: soapBody,
        });

        const text = await response.text();
        const matches = text.matchAll(/<fullName>(.*?)<\/fullName>/g);
        const items: string[] = [];
        for (const match of matches) {
            items.push(match[1]);
        }
        return items.sort();
    }

    static async getMetadataContent(type: string, itemName: string): Promise<string> {
        const token = await SalesforceAuthService.getToken();
        const instanceUrl = await this.getBaseUrl();

        if (!token) throw new Error('Not authenticated');

        // Simple mapping for Tooling API supported types
        // This is a simplification. Real implementation needs robust mapping.
        let query = '';
        if (type === 'ApexClass') query = `SELECT Body FROM ApexClass WHERE Name = '${itemName}'`;
        else if (type === 'ApexTrigger') query = `SELECT Body FROM ApexTrigger WHERE Name = '${itemName}'`;
        else if (type === 'ApexPage') query = `SELECT Markup FROM ApexPage WHERE Name = '${itemName}'`;
        else if (type === 'ApexComponent') query = `SELECT Markup FROM ApexComponent WHERE Name = '${itemName}'`;

        if (query) {
            const response = await fetch(`${instanceUrl}/services/data/v${this.API_VERSION}/tooling/query?q=${encodeURIComponent(query)}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) throw new Error(`Failed to fetch content: ${response.statusText}`);

            const data = await response.json();
            if (data.records && data.records.length > 0) {
                return data.records[0].Body || data.records[0].Markup || '';
            }
            return '';
        }

        return 'Content retrieval for this type is not yet supported in this MVP.';
    }
}
