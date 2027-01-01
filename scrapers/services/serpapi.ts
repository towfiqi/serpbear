import countries from '../../utils/countries';

const googleDomains: Record<string, string> = {
   US: 'google.com',
   GB: 'google.co.uk',
   DE: 'google.de',
   AT: 'google.at',
   CH: 'google.ch',
   FR: 'google.fr',
   ES: 'google.es',
   IT: 'google.it',
   NL: 'google.nl',
   CA: 'google.ca',
   AU: 'google.com.au',
   PL: 'google.pl',
   BR: 'google.com.br',
   IN: 'google.co.in',
   JP: 'google.co.jp',
};

interface SerpApiResult {
   title: string,
   link: string,
   position: number,
}

const serpapi:ScraperSettings = {
   id: 'serpapi',
   name: 'SerpApi.com',
   website: 'serpapi.com',
   allowsCity: true,
   headers: (keyword, settings) => {
      return {
         'Content-Type': 'application/json',
         'X-API-Key': settings.scaping_api,
      };
   },
   scrapeURL: (keyword, settings, countryData, pagination) => {
      const country = (keyword.country || 'US').toUpperCase();
      const entry = countryData?.[country] || countries[country] || countries.US;
      const countryName = entry[0];
      const lang = entry[2];
      const location = keyword.city && countryName
         ? `&location=${encodeURIComponent(`${keyword.city},${countryName}`)}`
         : '';
      const hl = lang ? `&hl=${encodeURIComponent(lang)}` : '';
      const googleDomain = googleDomains[country] ? `&google_domain=${googleDomains[country]}` : '';
      const p = pagination || { start: 0, num: 10, page: 1 };
      const startParam = p.start > 0 ? `&start=${p.start}` : '';
      return `https://serpapi.com/search.json?engine=google&q=${encodeURIComponent(keyword.keyword)}`
         + `&gl=${country.toLowerCase()}${hl}${googleDomain}&device=${keyword.device}${location}`
         + `&num=${p.num}${startParam}&api_key=${settings.scaping_api}`;
   },
   resultObjectKey: 'organic_results',
   serpExtractor: (content) => {
      const extractedResult = [];
      const results: SerpApiResult[] = (typeof content === 'string') ? JSON.parse(content) : content as SerpApiResult[];

      for (const { link, title, position } of results) {
         if (title && link) {
            extractedResult.push({
               title,
               url: link,
               position,
            });
         }
      }
      return extractedResult;
   },
};

export default serpapi;
