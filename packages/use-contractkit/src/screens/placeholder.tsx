import React from 'react';
import ConnectorScreen from '../components/connector-screen';

export default function Placeholder() {
  return (
    <ConnectorScreen
      title="Choose your wallet"
      content={<div />}
      footer={{
        desc: 'What is a wallet?',
        url: 'https://docs.celo.org/getting-started/wallets#celo-compatible-wallets',
        CTA: 'Learn',
      }}
    />
  );
}
