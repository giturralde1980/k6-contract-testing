export interface SalesforceConfig {
  loginUrl: string;
  clientId: string;
  clientSecret: string;
  apiVersion: string;
}

export const sfConfig: SalesforceConfig = {
  loginUrl: __ENV.SF_LOGIN_URL,
  clientId: __ENV.SF_CLIENT_ID,
  clientSecret: __ENV.SF_CLIENT_SECRET,
  apiVersion: __ENV.SF_API_VERSION || 'v59.0',
};
