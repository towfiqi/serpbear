import serpapi from '../../scrapers/services/serpapi';
import countries from '../../utils/countries';

describe('SerpApi scraper configuration', () => {
   const baseKeyword = {
      ID: 1,
      keyword: 'webdesign jena',
      device: 'desktop',
      country: 'DE',
      city: 'Jena',
      domain: 'web-roeder.de',
      position: 0,
      url: '',
      tags: [],
      history: {},
      lastUpdated: '',
      added: '',
      updating: false,
      sticky: false,
      volume: 0,
      lastResult: [],
   } as KeywordType;

   const baseSettings = {
      scaping_api: 'test-serpapi-key',
   } as SettingsType;

   it('does not force nativePagination so v3 Scrape Strategies work after Google num=100 removal', () => {
      expect(serpapi.nativePagination).toBeFalsy();
   });

   it('builds localized German search URL with hl, lowercase gl, google_domain, and location', () => {
      const url = serpapi.scrapeURL!(baseKeyword, baseSettings, countries, { start: 0, num: 10, page: 1 });
      expect(url).toContain('https://serpapi.com/search.json?engine=google');
      expect(url).toContain('q=webdesign%20jena');
      expect(url).toContain('&gl=de');
      expect(url).toContain('&hl=de');
      expect(url).toContain('&google_domain=google.de');
      expect(url).toContain('&device=desktop');
      expect(url).toContain('&location=Jena%2CGermany');
      expect(url).toContain('&num=10');
      expect(url).not.toContain('&start=');
      expect(url).toContain('&api_key=test-serpapi-key');
   });

   it('adds start offset for subsequent paginated pages', () => {
      const url = serpapi.scrapeURL!(baseKeyword, baseSettings, countries, { start: 20, num: 10, page: 3 });
      expect(url).toContain('&num=10&start=20');
   });

   it('omits google_domain for unlisted country codes while keeping gl and hl', () => {
      const kw = { ...baseKeyword, country: 'SE', city: '' };
      const url = serpapi.scrapeURL!(kw, baseSettings, countries, { start: 0, num: 10, page: 1 });
      expect(url).toContain('&gl=se');
      expect(url).toContain('&hl=sv');
      expect(url).not.toContain('google_domain=');
      expect(url).not.toContain('location=');
   });

   it('extracts organic_results cleanly via serpExtractor', () => {
      const extracted = serpapi.serpExtractor!([
         { title: 'Web-Roeder', link: 'https://web-roeder.de/', position: 1 },
         { title: '', link: 'https://ignored.example/', position: 2 },
      ]);
      expect(extracted).toEqual([
         { title: 'Web-Roeder', url: 'https://web-roeder.de/', position: 1 },
      ]);
   });
});
