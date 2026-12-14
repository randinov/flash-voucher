export const environment = {
  /** Go API base URL; matches `04-api-contract/README.md`. */
  // apiBaseUrl: 'http://localhost:8080/api/v1',
  apiBaseUrl: 'https://nice-col-thought-gras.trycloudflare.com/api/v1',
  /** Flip to false once `apps/api` is running locally. */
  useMockAuth: false,
  /** Same switch for `CampaignPort` (list/detail/claim). */
  useMockCampaigns: false,
};
