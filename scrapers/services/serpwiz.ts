interface SerpWizResult {
   title: string,
   url: string,
   position: number,
}

const serpwiz:ScraperSettings = {
   id: 'serpwiz',
   name: 'SerpWiz',
   website: 'serpwiz.com',
   headers: (keyword, settings) => {
      return {
         'Content-Type': 'application/json',
         'X-API-Key': settings.scaping_api,
      };
   },
   scrapeURL: (keyword, settings, countryData, pagination) => {
      const country = keyword.country || 'US';
      const lang = countryData[country][2];
      const p = pagination || { start: 0, num: 10, page: 1 };
      return `https://api.serpwiz.com/v1/google/search?q=${encodeURIComponent(keyword.keyword)}&gl=${country}&hl=${lang}&page=${p.page}`;
   },
   resultObjectKey: 'results',
   serpExtractor: (content) => {
      const extractedResult = [];
      const results: SerpWizResult[] = (typeof content === 'string') ? JSON.parse(content) : content as SerpWizResult[];

      for (const { url, title, position } of results) {
         if (title && url) {
            extractedResult.push({
               title,
               url,
               position,
            });
         }
      }
      return extractedResult;
   },
};

export default serpwiz;
