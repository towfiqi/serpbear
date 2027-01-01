import type { NextApiRequest, NextApiResponse } from 'next';
import verifyUser from '../../utils/verifyUser';

jest.mock('cookies', () => jest.fn().mockImplementation(() => ({
   get: jest.fn().mockReturnValue(undefined),
})));

describe('verifyUser API route permissions', () => {
   const originalEnv = process.env;

   beforeEach(() => {
      process.env = { ...originalEnv, APIKEY: 'test-api-key' };
      delete process.env.ALLOW_KEYWORD_POST;
      delete process.env.ALLOW_API_MANAGE;
   });

   afterAll(() => {
      process.env = originalEnv;
   });

   const makeReq = (method: string, url: string, apiKey = 'test-api-key') => ({
      method,
      url,
      headers: {
         authorization: `Bearer ${apiKey}`,
      },
   } as unknown as NextApiRequest);

   const makeRes = () => ({} as NextApiResponse);

   it('blocks keyword and domain write routes by default for API keys', () => {
      expect(verifyUser(makeReq('POST', '/api/keywords'), makeRes())).toBe('This Route cannot be accessed with API.');
      expect(verifyUser(makeReq('PUT', '/api/keywords?id=1'), makeRes())).toBe('This Route cannot be accessed with API.');
      expect(verifyUser(makeReq('DELETE', '/api/keywords?id=1'), makeRes())).toBe('This Route cannot be accessed with API.');
      expect(verifyUser(makeReq('POST', '/api/domains'), makeRes())).toBe('This Route cannot be accessed with API.');
      expect(verifyUser(makeReq('DELETE', '/api/domains?domain=example.com'), makeRes())).toBe('This Route cannot be accessed with API.');
   });

   it('blocks write routes when env flags are false', () => {
      process.env.ALLOW_KEYWORD_POST = 'false';
      process.env.ALLOW_API_MANAGE = 'false';
      expect(verifyUser(makeReq('POST', '/api/keywords'), makeRes())).toBe('This Route cannot be accessed with API.');
      expect(verifyUser(makeReq('DELETE', '/api/keywords?id=1'), makeRes())).toBe('This Route cannot be accessed with API.');
   });

   it('allows only POST /api/keywords when ALLOW_KEYWORD_POST is true', () => {
      process.env.ALLOW_KEYWORD_POST = 'true';
      expect(verifyUser(makeReq('POST', '/api/keywords'), makeRes())).toBe('authorized');
      expect(verifyUser(makeReq('DELETE', '/api/keywords?id=1'), makeRes())).toBe('This Route cannot be accessed with API.');
      expect(verifyUser(makeReq('POST', '/api/domains'), makeRes())).toBe('This Route cannot be accessed with API.');
   });

   it('allows keyword and domain CRUD when ALLOW_API_MANAGE is true while keeping /api/settings blocked', () => {
      process.env.ALLOW_API_MANAGE = 'true';
      expect(verifyUser(makeReq('POST', '/api/keywords'), makeRes())).toBe('authorized');
      expect(verifyUser(makeReq('PUT', '/api/keywords?id=1,2'), makeRes())).toBe('authorized');
      expect(verifyUser(makeReq('DELETE', '/api/keywords?id=1,2'), makeRes())).toBe('authorized');
      expect(verifyUser(makeReq('POST', '/api/domains'), makeRes())).toBe('authorized');
      expect(verifyUser(makeReq('PUT', '/api/domains?domain=example.com'), makeRes())).toBe('authorized');
      expect(verifyUser(makeReq('DELETE', '/api/domains?domain=example.com'), makeRes())).toBe('authorized');
      expect(verifyUser(makeReq('GET', '/api/settings'), makeRes())).toBe('This Route cannot be accessed with API.');
      expect(verifyUser(makeReq('PUT', '/api/settings'), makeRes())).toBe('This Route cannot be accessed with API.');
   });

   it('still rejects invalid API keys even when ALLOW_API_MANAGE is true', () => {
      process.env.ALLOW_API_MANAGE = 'true';
      expect(verifyUser(makeReq('DELETE', '/api/keywords?id=1', 'wrong-key'), makeRes())).toBe('Invalid API Key Provided.');
   });
});
