import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { unitOpen } from '../domain/access';
import type { Edition } from '../domain/access';
import { verifyLicense } from '../domain/license';
import type { LicenseCheck, LicensePayload } from '../domain/license';
import { PRODUCT } from '../config/product';
import type { ProductConfig } from '../config/product';

const LICENSE_KEY = 'hanasu.license.v1';

export type LicenseStatus = 'open' | 'free' | 'pro' | 'expired' | 'invalid';

interface Access {
  config: ProductConfig;
  edition: Edition;
  status: LicenseStatus;
  isPro: boolean;
  payload: LicensePayload | null;
  /** Whether the learner may open content in this unit (null means kana). */
  unitOpen(unitId: string | null): boolean;
  activate(token: string): Promise<LicenseCheck>;
  remove(): void;
}

const Ctx = createContext<Access | null>(null);

function readStored(): string | null {
  try {
    return window.localStorage.getItem(LICENSE_KEY);
  } catch {
    return null;
  }
}

export function LicenseProvider({
  children,
  config = PRODUCT,
}: {
  children: ReactNode;
  config?: ProductConfig;
}) {
  const key = config.licensePublicKey;
  const edition: Edition = key ? 'gated' : 'open';
  const [status, setStatus] = useState<LicenseStatus>(key ? 'free' : 'open');
  const [payload, setPayload] = useState<LicensePayload | null>(null);

  useEffect(() => {
    const stored = readStored();
    if (!key || !stored) return;
    let cancelled = false;
    void verifyLicense(stored, key, Date.now()).then((result) => {
      if (cancelled) return;
      if (result.ok) {
        setPayload(result.payload);
        setStatus('pro');
      } else {
        setStatus(result.reason === 'expired' ? 'expired' : 'invalid');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const activate = useCallback(
    async (token: string): Promise<LicenseCheck> => {
      if (!key) return { ok: false, reason: 'unsupported' };
      const result = await verifyLicense(token, key, Date.now());
      if (result.ok) {
        try {
          window.localStorage.setItem(LICENSE_KEY, token.trim());
        } catch {
          /* the license still works for this session */
        }
        setPayload(result.payload);
        setStatus('pro');
      }
      return result;
    },
    [key],
  );

  const remove = useCallback(() => {
    try {
      window.localStorage.removeItem(LICENSE_KEY);
    } catch {
      /* nothing to remove */
    }
    setPayload(null);
    setStatus(key ? 'free' : 'open');
  }, [key]);

  const value = useMemo<Access>(() => {
    const isPro = status === 'pro';
    return {
      config,
      edition,
      status,
      isPro,
      payload,
      unitOpen: (unitId) => unitOpen(unitId, { edition, isPro, freeUnitIds: config.freeUnitIds }),
      activate,
      remove,
    };
  }, [config, edition, status, payload, activate, remove]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAccess(): Access {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAccess must be used inside <LicenseProvider>');
  return ctx;
}
