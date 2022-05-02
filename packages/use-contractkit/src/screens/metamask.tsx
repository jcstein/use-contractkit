import React from 'react';
import { TailSpin } from 'react-loader-spinner';

import ConnectorScreen from '../components/connector-screen';
import { useInjectedConnector } from '../connectors/useMetaMaskConnector';
import { isEthereumFromMetamask } from '../utils/ethereum';
import { ConnectorProps } from '.';

export const MetaMaskOrInjectedWallet = ({ onSubmit }: ConnectorProps) => {
  const isMetaMask = isEthereumFromMetamask();
  const { error } = useInjectedConnector(onSubmit, isMetaMask);

  return (
    <ConnectorScreen
      title="Connect your MetaMask wallet"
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
      footer={{ name: 'MetaMask', url: 'https://metamask.io/' }}
    />
  );
};
