const customCss = `
  /* Remove the top Swagger bar */
  .swagger-ui .topbar { display: none; }

  /* Page width and spacing */
  .swagger-ui .wrapper { max-width: 1100px; padding: 0 24px; }
  .swagger-ui .info { margin: 48px 0 28px; }

  /* Title */
  .swagger-ui .info .title {
    font-size: 2.4rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }

  /* Version / OAS badges */
  .swagger-ui .info .title small { top: 0; }
  .swagger-ui .info .title small pre.version { background: #4338CA; color: #fff; }

  .swagger-ui .info .title small {
  display: none !important;
}

  /* Description */
  .swagger-ui .info .description,
  .swagger-ui .info .description p,
  .swagger-ui .info .description li {
    font-size: 15px;
    line-height: 1.7;
  }
  .swagger-ui .info .description h3 { margin: 20px 0 8px; font-size: 1.1rem; }
  .swagger-ui .info .description code {
    padding: 2px 6px;
    border-radius: 4px;
    background: rgba(128, 128, 128, 0.2);
    font-size: 13px;
  }



  /* Cleaner sections */
  .swagger-ui .scheme-container { box-shadow: none; padding: 16px 0; }
  .swagger-ui .opblock-tag { font-size: 1.2rem; }
  .swagger-ui .opblock { border-radius: 8px; }
  .swagger-ui .btn.authorize { border-radius: 6px; }
`;

module.exports = {
  customCss,
  customSiteTitle: 'Shopping API Docs',
  swaggerOptions: {
    persistAuthorization: true,   // keeps your token after page refresh
    displayRequestDuration: true, // shows how long each call took
    docExpansion: 'none',         // sections start collapsed
    filter: true,                 // adds a search box for endpoints
    tagsSorter: 'alpha',
    operationsSorter: 'alpha',
  },
};