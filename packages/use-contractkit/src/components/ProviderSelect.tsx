import React from 'react';
import { isMobile } from 'react-device-detect';

import { Provider } from '../types';

interface Props {
  provider: Provider;
  selected: boolean;
  onClick: () => void;
}

export const ProviderSelect: React.FC<Props> = ({
  provider,
  selected,
  onClick,
}: Props) => {
  return (
    <button
      className={`tw-flex tw-flex-row tw-items-center tw-text-left tw-py-1.5 tw-pl-2 tw-pr-2 tw-w-48 md:tw-w-64 tw-transition tw-rounded-md focus:tw-outline-none ${
        selected
          ? 'tw-bg-indigo-500'
          : 'hover:tw-bg-gray-100 dark:hover:tw-bg-gray-700'
      } ${isMobile ? 'tw-w-80 md:tw-w-96' : ''}`}
      onClick={
        provider.canConnect()
          ? onClick
          : provider.installURL
          ? () =>
              window.open(provider.installURL, '_blank', 'noopener,noreferrer')
          : undefined
      }
    >
      <div className="tw-flex tw-flex-shrink-0 tw-mr-4 md:tw-mr-5 ">
        <span
          className={`tw-my-auto tw-rounded-full ${
            isMobile ? 'tw-h-10 tw-w-10' : 'tw-h-5 tw-w-5'
          }`}
        >
          {typeof provider.icon === 'string' ? (
            <img
              src={provider.icon}
              alt={`${provider.name} logo`}
              className="tw-h-full tw-w-full"
            />
          ) : (
            <provider.icon className="tw-h-full tw-w-full" />
          )}
        </span>
      </div>
      <div>
        <div
          className={`tw-font-medium tw-text-sm ${
            selected ? 'tw-text-white' : 'dark:tw-text-gray-300'
          }`}
        >
          {provider.canConnect() ? provider.name : `Install ${provider.name}`}
        </div>
        {isMobile && (
          <div className="tw-text-sm tw-text-gray-600 dark:tw-text-gray-400">
            {provider.description}
          </div>
        )}
      </div>
    </button>
  );
};
