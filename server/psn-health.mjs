export async function probePsnAccess(npsso, client) {
  const code = await client.exchangeNpssoForAccessCode(npsso);
  const tokens = await client.exchangeAccessCodeForAuthTokens(code);
  if (!tokens?.accessToken)
    throw new Error("PSN did not issue an access token");
  const titles = await client.getUserTitles(
    { accessToken: tokens.accessToken },
    "me",
    { limit: 1 },
  );
  if (!Array.isArray(titles?.trophyTitles))
    throw new Error("PSN trophy access not confirmed");
  return { authenticated: true, trophiesReadable: true };
}
