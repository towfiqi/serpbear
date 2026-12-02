import firecrawl from '../../scrapers/services/firecrawl';
import { getScraperClient } from '../../utils/scraper';

jest.mock('cheerio', () => ({ load: jest.fn() }));

const sampleData = {
   web: [
      { url: 'https://coffeechronicler.com/gear/grinders/', title: 'The Best Coffee Grinders for Home', description: 'Guide', position: 1 },
      { url: 'https://example.com/no-title', title: '', position: 2 },
      { url: 'https://www.bonappetit.com/story/best-coffee-grinder', title: 'Your Coffee Will Be Better If You Get the Right Grinder', position: 3 },
   ],
};

const minimalCountryData = {
   US: ['United States', 'Washington', 'en', 2840],
   DE: ['Germany', 'Berlin', 'de', 2276],
} as any;

const baseKeyword = { keyword: 'best coffee grinder', device: 'desktop', country: 'US', city: '' } as any;
const baseSettings = { scraper_type: 'firecrawl', scaping_api: 'test-api-key' } as any;

describe('Firecrawl scraper settings', () => {
   it('exposes the expected identity fields', () => {
      expect(firecrawl.id).toBe('firecrawl');
      expect(firecrawl.name).toBe('Firecrawl');
      expect(firecrawl.website).toBe('firecrawl.dev');
      expect(firecrawl.allowsCity).toBe(false);
      expect(firecrawl.nativePagination).toBe(true);
      expect(firecrawl.resultObjectKey).toBe('data');
   });

   it('uses a Bearer token built from the configured scraping api key', () => {
      const headers = firecrawl.headers!(baseKeyword, baseSettings) as Record<string, string>;
      expect(headers.Authorization).toBe('Bearer test-api-key');
   });

   it('targets the v2 search endpoint', () => {
      expect(firecrawl.scrapeURL!(baseKeyword, baseSettings, minimalCountryData)).toBe('https://api.firecrawl.dev/v2/search');
   });

   it('builds the request body with query, limit, country and web source', () => {
      const body = firecrawl.requestBody!(baseKeyword, baseSettings, minimalCountryData) as Record<string, any>;
      expect(body).toEqual({
         query: 'best coffee grinder',
         limit: 100,
         country: 'US',
         sources: [{ type: 'web' }],
         origin: 'serpbear',
      });
   });

   it('passes the keyword country through', () => {
      const body = firecrawl.requestBody!({ ...baseKeyword, country: 'DE' }, baseSettings, minimalCountryData) as Record<string, any>;
      expect(body.country).toBe('DE');
   });
});

describe('Firecrawl serpExtractor', () => {
   it('maps web results to url/title/position and skips results without a title', () => {
      const extracted = firecrawl.serpExtractor!(sampleData as any);
      expect(extracted).toEqual([
         { title: 'The Best Coffee Grinders for Home', url: 'https://coffeechronicler.com/gear/grinders/', position: 1 },
         { title: 'Your Coffee Will Be Better If You Get the Right Grinder', url: 'https://www.bonappetit.com/story/best-coffee-grinder', position: 3 },
      ]);
   });

   it('accepts a JSON string and falls back to the result index when position is missing', () => {
      const extracted = firecrawl.serpExtractor!(JSON.stringify({ web: [{ url: 'https://a.com', title: 'A' }, { url: 'https://b.com', title: 'B' }] }));
      expect(extracted.map((item) => item.position)).toEqual([1, 2]);
   });

   it('returns an empty list when there are no web results', () => {
      expect(firecrawl.serpExtractor!({} as any)).toEqual([]);
   });
});

describe('getScraperClient with a request body', () => {
   beforeEach(() => {
      fetchMock.resetMocks();
      fetchMock.mockResponseOnce(JSON.stringify({ success: true, data: sampleData }));
   });

   it('sends a POST request with the JSON body for Firecrawl', async () => {
      await getScraperClient(baseKeyword, baseSettings, firecrawl);
      const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(url).toBe('https://api.firecrawl.dev/v2/search');
      expect(options.method).toBe('POST');
      expect(JSON.parse(options.body as string).query).toBe('best coffee grinder');
      expect((options.headers as Record<string, string>).Authorization).toBe('Bearer test-api-key');
   });

   it('keeps GET requests for scrapers without a request body', async () => {
      const getScraper = { id: 'get', name: 'Get', website: 'example.com', resultObjectKey: 'organic', scrapeURL: () => 'https://example.com/search' } as ScraperSettings;
      await getScraperClient(baseKeyword, { ...baseSettings, scraper_type: 'get' }, getScraper);
      const [, options] = fetchMock.mock.calls[0] as [string, RequestInit];
      expect(options.method).toBe('GET');
      expect(options.body).toBeUndefined();
   });
});
