import proxy from './proxy';

/**
 * proxy.monster residential proxies: SerpBear fetches Google itself, through a
 * residential IP in the keyword's country.
 * Settings: put "username:password" of your proxy.monster service in the
 * Scraper API Key field. Docs: https://github.com/proxy-monster/docs/blob/main/docs/proxies/connection.md
 */
const GATEWAY = 'gw.proxy.monster:1080';

const proxyMonster:ScraperSettings = {
   id: 'proxymonster',
   name: 'proxy.monster (residential proxies)',
   website: 'proxy.monster',
   resultObjectKey: 'data',
   headers: () => ({ Accept: 'gzip,deflate,compress;' }),
   scrapeURL: (keyword, _settings, countryData, pagination) => {
      const country = (keyword.country || 'US').toUpperCase();
      const lang = countryData[country] ? countryData[country][2] : 'en';
      const p = pagination || { start: 0, num: 10 };
      return `https://www.google.com/search?num=${p.num}&start=${p.start}&hl=${lang}&gl=${country.toLowerCase()}&q=${encodeURIComponent(keyword.keyword)}`;
   },
   proxyURL: (keyword, settings) => {
      const credentials = (settings.scaping_api || '').trim();
      const separator = credentials.indexOf(':');
      if (separator < 1) { return ''; }
      const username = credentials.slice(0, separator);
      const password = credentials.slice(separator + 1);
      // Residential targeting goes after the password: pass_country-US
      const country = (keyword.country || '').toUpperCase();
      const targeted = /^[A-Z]{2}$/.test(country) ? `${password}_country-${country}` : password;
      return `http://${encodeURIComponent(username)}:${encodeURIComponent(targeted)}@${GATEWAY}`;
   },
   serpExtractor: proxy.serpExtractor,
};

export default proxyMonster;
