import React, { ReactElement } from 'react';

interface Footer {
  url: string;
  CTA?: string;
}
interface NamedFooter extends Footer {
  name: string;
}
interface FooterWithDescription extends Footer {
  name?: never;
  desc: string;
}
interface Props {
  title: string | ReactElement;
  content: ReactElement;
  footer?: NamedFooter | FooterWithDescription;
}

export default function ConnectorScreen({ title, content, footer }: Props) {
  return (
    <div className="tw-flex tw-flex-col tw-items-stretch tw-justify-start tw-h-full tw-gap-2">
      <h1 className="tw-text-lg tw-text-center dark:tw-text-gray-200 tw-font-medium">
        {title}
      </h1>
      <div className="tw-flex tw-flex-col tw-items-center tw-flex-grow justify-center">
        {content}
      </div>
      {footer && (
        <div className="tw-flex tw-flex-row tw-pb-2 tw-justify-between tw-items-stretch tw-text-sm self-end">
          <div>
            <p className="tw-text-gray-500 tw-font-medium">
              {'desc' in footer ? footer.desc : `Don't have ${footer.name}?`}
            </p>
          </div>
          <div>
            <a
              href={footer.url}
              target="_blank"
              rel="noreferrer"
              className="tw-rounded-full tw-bg-indigo-50 tw-text-indigo-500 dark:tw-text-indigo-50 dark:tw-bg-indigo-500 tw-px-2 tw-py-1 tw-font-medium"
            >
              {footer.CTA || 'GET'}
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
