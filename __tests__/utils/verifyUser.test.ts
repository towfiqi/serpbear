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

   it('blocks POST /api/keywords by default for API keys', () => {
      expect(verifyUser(makeReq('POST', '/api/keywords'), makeRes())).toBe('This Route cannot be accessed with API.');
   });

   it('blocks POST /api/keywords when ALLOW_KEYWORD_POST is false', () => {
      process.env.ALLOW_KEYWORD_POST = 'false';
      expect(verifyUser(makeReq('POST', '/api/keywords'), makeRes())).toBe('This Route cannot be accessed with API.');
   });

   it('allows POST /api/keywords when ALLOW_KEYWORD_POST is true', () => {
      process.env.ALLOW_KEYWORD_POST = 'true';
      expect(verifyUser(makeReq('POST', '/api/keywords'), makeRes())).toBe('authorized');
   });

   it('still rejects invalid API keys even when ALLOW_KEYWORD_POST is true', () => {
      process.env.ALLOW_KEYWORD_POST = 'true';
      expect(verifyUser(makeReq('POST', '/api/keywords', 'wrong-key'), makeRes())).toBe('Invalid API Key Provided.');
   });
});
