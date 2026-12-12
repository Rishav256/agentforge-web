export function getNhostConfig(): { region: string; subdomain: string } {
  const region = process.env['NHOST_REGION'];
  const subdomain = process.env['NHOST_SUBDOMAIN'];

  if (!region || !subdomain) {
    throw new Error(
      'NHOST_REGION and NHOST_SUBDOMAIN must both be set (see .env.local)',
    );
  }

  return { region, subdomain };
}

export function getFunctionsBaseUrl(): string {
  const { region, subdomain } = getNhostConfig();
  return `https://${subdomain}.functions.${region}.nhost.run/v1`;
}

export function isSignUpEnabled(): boolean {
  return process.env['SIGNUP_ENABLED'] === 'true';
}
