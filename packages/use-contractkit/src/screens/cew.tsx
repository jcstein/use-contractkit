import React, { useCallback, useEffect } from 'react';
import { TailSpin } from 'react-loader-spinner';

import { CeloExtensionWalletConnector } from '../connectors';
import { useContractKitInternal } from '../use-contractkit';
import { ConnectorProps } from '.';
import ConnectorScreen from '../components/connector-screen';

export const CeloExtensionWallet = ({ onSubmit }: ConnectorProps) => {
  const {
    network,
    initConnector,
    initError: error,
    feeCurrency,
  } = useContractKitInternal();

  const initialiseConnection = useCallback(async () => {
    const connector = new CeloExtensionWalletConnector(network, feeCurrency);
    await initConnector(connector);
    void onSubmit(connector);
  }, [initConnector, network, onSubmit, feeCurrency]);

  useEffect(() => {
    void initialiseConnection();
  }, [initialiseConnection]);

  return (
    <ConnectorScreen
      title="Connect your Celo Extension Wallet"
      content={
        <div className="tw-my-8 tw-flex tw-flex-col tw-items-center tw-justify-center grid tw-gap-8 tw-flex-grow">
          {error ? (
            <p className="tw-text-red-500 tw-text-md tw-pb-4">
              {error.message}
            </p>
          ) : (
            <>
              <TailSpin color="#666666" height="60px" width="60px" />
              <p className="tw-text-gray-500 tw-text-sm">
                No pop-up? Check your if your MetaMask extension is unlocked.
              </p>
            </>
          )}
        </div>
      }
      footer={{
        name: 'Celo Extension Wallet',
        url: 'https://chrome.google.com/webstore/detail/celoextensionwallet/kkilomkmpmkbdnfelcpgckmpcaemjcdh?hl=en',
      }}
    />
  );
};
