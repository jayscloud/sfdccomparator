import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SalesforceMetadataService } from '../../services/salesforceMetadata';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock auth service
vi.mock('../../services/salesforceAuth', () => ({
    SalesforceAuthService: {
        getToken: vi.fn().mockResolvedValue('fake-token'),
        getInstanceUrl: vi.fn().mockResolvedValue('https://na1.salesforce.com'),
    },
}));

describe('SalesforceMetadataService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should list metadata types using SOAP describeMetadata', async () => {
        const fakeSoapResponse = `
      <soapenv:Envelope>
        <soapenv:Body>
          <describeMetadataResponse>
            <result>
              <metadataObjects>
                <xmlName>ApexClass</xmlName>
              </metadataObjects>
              <metadataObjects>
                <xmlName>CustomObject</xmlName>
              </metadataObjects>
            </result>
          </describeMetadataResponse>
        </soapenv:Body>
      </soapenv:Envelope>
    `;

        mockFetch.mockResolvedValue({
            ok: true,
            text: async () => fakeSoapResponse,
        });

        const types = await SalesforceMetadataService.listMetadataTypes();

        expect(mockFetch).toHaveBeenCalledWith(
            expect.stringContaining('/services/Soap/m/'),
            expect.objectContaining({
                method: 'POST',
                headers: expect.objectContaining({
                    'SOAPAction': '""',
                    'Content-Type': 'text/xml',
                }),
            })
        );
        expect(types).toContain('ApexClass');
        expect(types).toContain('CustomObject');
    });

    it('should list metadata items using listMetadata', async () => {
        const fakeSoapResponse = `
      <soapenv:Envelope>
        <soapenv:Body>
          <listMetadataResponse>
            <result>
              <fullName>MyClass</fullName>
              <type>ApexClass</type>
            </result>
            <result>
              <fullName>TestClass</fullName>
              <type>ApexClass</type>
            </result>
          </listMetadataResponse>
        </soapenv:Body>
      </soapenv:Envelope>
    `;

        mockFetch.mockResolvedValue({
            ok: true,
            text: async () => fakeSoapResponse,
        });

        const items = await SalesforceMetadataService.listMetadataItems('ApexClass');

        expect(items).toEqual(['MyClass', 'TestClass']);
    });
});
