import http from 'k6/http';
import { sfConfig } from '@config/sf-config';

export interface SalesforceToken {
  accessToken: string;
  instanceUrl: string;
}

export function authenticate(): SalesforceToken {
  const res = http.post(
    `${sfConfig.loginUrl}/services/oauth2/token`,
    {
      grant_type: 'client_credentials',
      client_id: sfConfig.clientId,
      client_secret: sfConfig.clientSecret,
    },
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
  );

  if (res.status !== 200) {
    throw new Error(`Salesforce auth failed [${res.status}]: ${res.body}`);
  }

  const body = res.json() as { access_token: string; instance_url: string };

  return {
    accessToken: body.access_token,
    instanceUrl: body.instance_url,
  };
}

export function authHeaders(token: SalesforceToken): Record<string, string> {
  return {
    Authorization: `Bearer ${token.accessToken}`,
    'Content-Type': 'application/json',
  };
}
