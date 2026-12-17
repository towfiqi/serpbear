import proxyMonster from '../../scrapers/services/proxymonster';
import countries from '../../utils/countries';

// The HTML parsing is the existing proxy scraper's; mocked here so the test does not load cheerio.
jest.mock('../../scrapers/services/proxy', () => ({ __esModule: true, default: { serpExtractor: jest.fn() } }));

const keyword = { keyword: 'best running shoes', country: 'DE', device: 'desktop' } as KeywordType;
const settings = { scaping_api: 'demo-user:demo-pass' } as SettingsType;

describe('proxy.monster scraper', () => {
   it('targets the keyword country through the password suffix', () => {
      expect(proxyMonster.proxyURL!(keyword, settings)).toBe('http://demo-user:demo-pass_country-DE@gw.proxy.monster:1080');
   });

   it('escapes special characters in the credentials', () => {
      const url = proxyMonster.proxyURL!(keyword, { scaping_api: 'demo-user:p@ss:word' } as SettingsType);
      expect(url).toBe('http://demo-user:p%40ss%3Aword_country-DE@gw.proxy.monster:1080');
   });

   it('returns no proxy without username:password', () => {
      expect(proxyMonster.proxyURL!(keyword, { scaping_api: 'just-a-token' } as SettingsType)).toBe('');
   });

   it('builds a localised Google URL with pagination', () => {
      const url = proxyMonster.scrapeURL!(keyword, settings, countries, { start: 10, num: 10, page: 2 });
      expect(url).toBe('https://www.google.com/search?num=10&start=10&hl=de&gl=de&q=best%20running%20shoes');
   });
});
