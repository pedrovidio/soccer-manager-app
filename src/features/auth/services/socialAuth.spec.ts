const mockExchange = jest.fn();
const mockGetSession = jest.fn();

jest.mock('@lib/supabase', () => ({
  supabase: { auth: { exchangeCodeForSession: (...a: unknown[]) => mockExchange(...a), getSession: () => mockGetSession() } },
}));
jest.mock('@lib/httpClient', () => ({ setMemoryToken: jest.fn() }));
jest.mock('@features/auth/useAuthStore', () => ({ useAuthStore: { setState: jest.fn() } }));
jest.mock('@features/athletes/services/athleteApi', () => ({ athleteApi: { dashboard: jest.fn() } }));
jest.mock('expo-secure-store', () => ({ setItemAsync: jest.fn() }));

import { exchangeSocialCode } from './socialAuth';

const session = {
  access_token: 'tok',
  user: { id: 'u1', email: 'ana@gmail.com', user_metadata: { full_name: 'Ana Souza' } },
};
const verifierError = new Error('invalid request: both auth code and code verifier should be non-empty');

describe('exchangeSocialCode', () => {
  beforeEach(() => {
    mockExchange.mockReset();
    mockGetSession.mockReset();
  });

  it('exchanges the code only once even if the callback screen mounts twice', async () => {
    mockExchange
      .mockResolvedValueOnce({ data: { session }, error: null })
      .mockResolvedValueOnce({ data: { session: null }, error: verifierError });

    const [a, b] = await Promise.all([exchangeSocialCode('code-1'), exchangeSocialCode('code-1')]);

    expect(mockExchange).toHaveBeenCalledTimes(1);
    expect(a).toEqual({ athleteId: 'u1', token: 'tok', name: 'Ana Souza', email: 'ana@gmail.com' });
    expect(b).toBe(a);
  });

  it('uses the existing session when the code was already consumed', async () => {
    mockExchange.mockResolvedValueOnce({ data: { session: null }, error: verifierError });
    mockGetSession.mockResolvedValueOnce({ data: { session } });

    await expect(exchangeSocialCode('code-2')).resolves.toMatchObject({ athleteId: 'u1' });
  });

  it('fails with the original error when there is no session', async () => {
    mockExchange.mockResolvedValueOnce({ data: { session: null }, error: verifierError });
    mockGetSession.mockResolvedValueOnce({ data: { session: null } });

    await expect(exchangeSocialCode('code-3')).rejects.toThrow('code verifier');
  });
});
