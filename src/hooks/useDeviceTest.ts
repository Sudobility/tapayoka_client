import { useState, useCallback } from 'react';
import type { NetworkClient } from '@sudobility/types';
import type { PiCommand } from '@sudobility/tapayoka_types';
import { TapayokaClient } from '../network/TapayokaClient';
import type { FirebaseIdToken } from '../types';

/**
 * Device testing: mint a server-signed press-and-hold command for a single
 * pin. `state:"on"` holds the pin, `state:"off"` releases it. Returns the
 * signed `pi` command for the caller to relay to the device over BLE, or null
 * on failure. The caller supplies the active device's wallet address.
 */
export const useDeviceTest = (
  networkClient: NetworkClient,
  baseUrl: string,
  entitySlug: string | null,
  token: FirebaseIdToken | null
) => {
  const [error, setError] = useState<string | null>(null);
  const client = new TapayokaClient({ networkClient, baseUrl });

  const sendTestCommand = useCallback(
    async (
      walletAddress: string,
      pinNumber: number,
      state: 'on' | 'off'
    ): Promise<PiCommand | null> => {
      if (!token || !entitySlug) return null;
      try {
        setError(null);
        const response = await client.sendDeviceTestCommand(
          entitySlug,
          walletAddress,
          { pinNumber, state },
          token
        );
        return response.pi ?? null;
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Failed to send test command'
        );
        return null;
      }
    },
    [entitySlug, token]
  );

  const clearError = useCallback(() => setError(null), []);

  return { error, sendTestCommand, clearError };
};
