interface FirecrawlResult {
   title: string,
   url: string,
   position?: number,
}

const firecrawl:ScraperSettings = {
   id: 'firecrawl',
   name: 'Firecrawl',
   website: 'firecrawl.dev',
   allowsCity: false,
   nativePagination: true,
   headers: (keyword, settings) => {
      return {
         'Content-Type': 'application/json',
         Authorization: `Bearer ${settings.scaping_api}`,
      };
   },
   scrapeURL: () => 'https://api.firecrawl.dev/v2/search',
   requestBody: (keyword) => {
      return {
         query: keyword.keyword,
         limit: 100,
         country: keyword.country || 'US',
         sources: [{ type: 'web' }],
         origin: 'serpbear',
      };
   },
   resultObjectKey: 'data',
   serpExtractor: (content) => {
      const extractedResult = [];
      const data = (typeof content === 'string') ? JSON.parse(content) : content;
      const results: FirecrawlResult[] = data?.web || [];

      for (const { url, title, position } of results) {
         if (title && url) {
            extractedResult.push({
               title,
               url,
               position: position || extractedResult.length + 1,
            });
         }
      }
      return extractedResult;
   },
};

export default firecrawl;
