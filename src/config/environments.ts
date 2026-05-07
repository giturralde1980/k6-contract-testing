export interface Environment {
  baseUrl: string;
  timeoutMs: number;
}

const environments: Record<string, Environment> = {
  // Uses JSONPlaceholder as a public demo API
  local: {
    baseUrl: 'https://jsonplaceholder.typicode.com',
    timeoutMs: 5000,
  },
  // Replace with your actual environment URLs
  staging: {
    baseUrl: 'https://staging-api.example.com',
    timeoutMs: 10000,
  },
  production: {
    baseUrl: 'https://api.example.com',
    timeoutMs: 10000,
  },
};

// BASE_URL env var overrides the named environment
const envName = (__ENV && __ENV.ENVIRONMENT) || 'local';
const baseUrlOverride = __ENV && __ENV.BASE_URL;

export const config: Environment = {
  ...(environments[envName] || environments.local),
  ...(baseUrlOverride ? { baseUrl: baseUrlOverride } : {}),
};
