import React, {
  FunctionComponent,
  useCallback,
  useMemo,
  useState,
} from 'react';
import { isMobile } from 'react-device-detect';
import ReactModal from 'react-modal';

import { ProviderSelect } from '../components/ProviderSelect';
import { PROVIDERS, SupportedProviders, WalletTypes } from '../constants';
import { ConnectorProps, defaultScreens } from '../screens';
import Placeholder from '../screens/placeholder';
import { WalletConnect } from '../screens/wallet-connect';
import {
  Connector,
  Provider,
  WalletConnectProvider,
  WalletEntry,
} from '../types';
import { useContractKitInternal } from '../use-contractkit';
import { defaultProviderSort } from '../utils/sort';
import { defaultModalStyles, mobileModalStyles } from './styles';

export interface ConnectModalProps {
  screens?: {
    [x in SupportedProviders]?: FunctionComponent<{
      onSubmit: (connector: Connector) => void;
      provider?: WalletConnectProvider;
    }>;
  };
  RenderProvider?: React.FC<{
    provider: Provider;
    onClick: () => void;
    selected: boolean;
  }>;
  reactModalProps?: Partial<ReactModal.Props>;
  title?: string | React.ReactElement;
  providersOptions?: {
    hideFromDefaults?: true | SupportedProviders[];
    additionalWCWallets?: WalletEntry[];
    sort?: (a: Provider, b: Provider) => number;
  };
}

function walletToScreen(wallet: WalletEntry): React.FC<ConnectorProps> {
  const WalletConnectCustomWrapper: React.FC<ConnectorProps> = ({
    onSubmit,
  }: ConnectorProps) => (
    <WalletConnect onSubmit={onSubmit} provider={walletToProvider(wallet)} />
  );

  return WalletConnectCustomWrapper;
}

function walletToProvider(wallet: WalletEntry): WalletConnectProvider {
  return {
    name: wallet.name,
    type: WalletTypes.WalletConnect,
    description: wallet.description || 'Missing description in registry',
    icon: wallet.logos.md,
    canConnect: () => true,
    showInList: () =>
      isMobile ? Object.values(wallet.mobile).some(Boolean) : true,
    listPriority: () => 0,
    installURL: wallet.homepage,
  };
}

const initialState = isMobile ? null : SupportedProviders.Valora;

export const ConnectModal: React.FC<ConnectModalProps> = ({
  reactModalProps,
  RenderProvider = ProviderSelect,
  screens = defaultScreens,
  title = 'Connect a wallet',
  providersOptions = {},
}: ConnectModalProps) => {
  const { connectionCallback } = useContractKitInternal();
  const [adding, setAdding] = useState<SupportedProviders | null>(initialState);

  const back = useCallback((): void => {
    isMobile && setAdding(null);
  }, []);

  const close = useCallback((): void => {
    back();
    connectionCallback?.(false);
  }, [back, connectionCallback]);

  const onSubmit = useCallback(
    (connector: Connector): void => {
      setAdding(null);
      connectionCallback?.(connector);
    },
    [connectionCallback]
  );

  const {
    hideFromDefaults,
    additionalWCWallets,
    sort = defaultProviderSort,
  } = providersOptions;

  const {
    wallets,
    allScreens,
  }: {
    wallets: WalletEntry[];
    allScreens: Record<string, React.FC<ConnectorProps>>;
  } = useMemo(() => {
    let _screens: Record<string, React.FC<ConnectorProps>>;
    const _wallets = (additionalWCWallets || []) as WalletEntry[];

    if (hideFromDefaults) {
      if (hideFromDefaults === true) {
        _screens = {};
      } else {
        _screens = Object.keys(screens)
          .filter((x) => !hideFromDefaults.includes(x as SupportedProviders))
          .reduce(
            (acc, provider) => ({
              ...acc,
              [provider]: screens[provider as SupportedProviders],
            }),
            {}
          );
      }
    } else {
      _screens = screens;
    }

    return {
      wallets: _wallets,
      allScreens: {
        ..._screens,
        ..._wallets.reduce((acc, wallet) => {
          acc[wallet.id] = walletToScreen(wallet);
          return acc;
        }, {} as Record<string, React.FC<ConnectorProps>>),
      },
    };
  }, [screens, hideFromDefaults, additionalWCWallets]);

  const _providers: Record<string, Provider> = useMemo(
    () => ({
      ...PROVIDERS,
      ...wallets.reduce((acc, wallet) => {
        acc[wallet.id] = walletToProvider(wallet);
        return acc;
      }, {} as Record<string, Provider>),
    }),
    [wallets]
  );

  const providers = useMemo<[providerKey: string, provider: Provider][]>(
    () =>
      Object.entries(_providers)
        .filter(
          ([providerKey, provider]) =>
            typeof window !== 'undefined' &&
            provider.showInList() &&
            Object.keys(allScreens).find((screen) => screen === providerKey)
        )
        .sort(([, a], [, b]) => sort(a, b)),
    [_providers, allScreens, sort]
  );

  const prioritizedProviders = useMemo(() => {
    const map = providers.reduce((acc, [providerKey, provider]) => {
      const priority = provider.listPriority();
      if (!acc.has(priority)) {
        acc.set(priority, []);
      }
      acc.get(priority)?.push([providerKey, provider]);
      return acc;
    }, new Map<number, [providerKey: string, provider: Provider][]>());

    return [...map.entries()];
  }, [providers]);

  const ProviderElement = adding && allScreens?.[adding];
  const content = !ProviderElement ? (
    <Placeholder />
  ) : (
    <ProviderElement
      onSubmit={onSubmit}
      provider={PROVIDERS[adding] as WalletConnectProvider}
    />
  );

  const tray = (
    <>
      <h1 className="tw-pb-2 tw-text-md tw-font-medium dark:tw-text-gray-300">
        {title}
      </h1>
      <div className="tw-flex tw-flex-col tw-overflow-y-auto overscroll-contain">
        {prioritizedProviders.map(([priority, providers]) => (
          <div key={priority}>
            {!isMobile && (
              <span className="tw-text-gray-500 tw-font-medium tw-text-sm tw-pb-6">
                {priority === 0 ? 'Popular' : 'More'}
              </span>
            )}
            <div
              className={`tw-flex tw-flex-col ${
                isMobile ? 'tw-gap-y-4' : 'tw-gap-y-1'
              }`}
            >
              {providers.map(([providerKey, provider]) => {
                return (
                  <RenderProvider
                    key={providerKey}
                    provider={provider}
                    selected={provider.name === adding}
                    onClick={() => setAdding(providerKey as SupportedProviders)}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
  return (
    <ReactModal
      portalClassName="tw-overflow-hidden"
      isOpen={!!connectionCallback}
      // isOpen
      onRequestClose={close}
      style={isMobile ? mobileModalStyles : defaultModalStyles}
      overlayClassName={
        isMobile
          ? 'tw-fixed tw-bg-white dark:tw-bg-gray-800 tw-inset-0'
          : 'tw-fixed tw-bg-gray-100 dark:tw-bg-gray-700 tw-bg-opacity-75 tw-inset-0'
      }
      {...reactModalProps}
      shouldCloseOnOverlayClick={!isMobile}
      ariaHideApp={false}
    >
      <div className="use-ck tw-bg-white dark:tw-bg-gray-800">
        <div
          className={`tw-relative use-ck-connect-container ${
            isMobile ? 'tw-h-screen' : ''
          }`}
        >
          <button
            onClick={close}
            className="tw-absolute tw-top-3 tw-right-2 tw-text-gray-700 dark:tw-text-gray-400 hover:tw-text-gray-800 dark:hover:tw-text-gray-300 hover:tw-bg-gray-100 dark:hover:tw-bg-gray-700 tw-p-1 tw-rounded"
          >
            {/* https://fontawesome.com/icons/xmark?s=solid */}
            <svg
              className="tw-h-5 tw-w-5 tw-fill-current"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 320 512"
            >
              <path d="M310.6 361.4c12.5 12.5 12.5 32.75 0 45.25C304.4 412.9 296.2 416 288 416s-16.38-3.125-22.62-9.375L160 301.3L54.63 406.6C48.38 412.9 40.19 416 32 416S15.63 412.9 9.375 406.6c-12.5-12.5-12.5-32.75 0-45.25l105.4-105.4L9.375 150.6c-12.5-12.5-12.5-32.75 0-45.25s32.75-12.5 45.25 0L160 210.8l105.4-105.4c12.5-12.5 32.75-12.5 45.25 0s12.5 32.75 0 45.25l-105.4 105.4L310.6 361.4z" />
            </svg>{' '}
          </button>
          {isMobile && adding && (
            <button
              onClick={back}
              className="tw-absolute tw-top-3 tw-left-5 tw-text-gray-700 dark:tw-text-gray-400 hover:tw-text-gray-800 dark:hover:tw-text-gray-300 hover:tw-bg-gray-100 dark:hover:tw-bg-gray-700 tw-p-1 tw-rounded"
            >
              {/* https://fontawesome.com/icons/arrow-left-long?s=solid */}
              <svg
                className="tw-h-5 tw-w-5 tw-fill-current"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 512 512"
              >
                <path d="M9.375 233.4l128-128c12.5-12.5 32.75-12.5 45.25 0s12.5 32.75 0 45.25L109.3 224H480c17.69 0 32 14.31 32 32s-14.31 32-32 32H109.3l73.38 73.38c12.5 12.5 12.5 32.75 0 45.25c-12.49 12.49-32.74 12.51-45.25 0l-128-128C-3.125 266.1-3.125 245.9 9.375 233.4z" />
              </svg>{' '}
            </button>
          )}
          {isMobile &&
            (adding ? (
              <div className="tw-flex tw-flex-col tw-p-4 tw-h-full">
                {content}
              </div>
            ) : (
              <div className="tw-flex tw-flex-col tw-items-center tw-p-4 tw-pt-8">
                {tray}
              </div>
            ))}

          {!isMobile && (
            <div className="tw-flex tw-flex-row tw-border-solid tw-divide-x tw-h-full">
              <div className="tw-flex tw-flex-col tw-p-4 tw-basis-2/6">
                {tray}
              </div>
              <div className="tw-flex tw-flex-col tw-p-4 tw-basis-4/6">
                {content}
              </div>
            </div>
          )}
        </div>
      </div>
    </ReactModal>
  );
};
