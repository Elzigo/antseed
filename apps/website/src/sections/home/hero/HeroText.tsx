import type {JSX, RefObject} from 'react';
import Link from '@docusaurus/Link';
import {Actions, Button} from '../../../components';
import {GET_STARTED} from '../../../lib/useMobileGetStarted';
import {PHONE_LABEL} from '../../../parts/DownloadButton/DownloadButton';
import {ASSETS, PILL, TITLE} from './data';
import {InstallPanel} from './install/InstallPanel';
import {UI_ATTR} from './seed/hand';
import styles from './HeroText.module.css';

/** The news pill, the title and the install block, over the painting; on a phone, where the install block is left out, one button to /get-started. */
type Props = {
  installRef: RefObject<HTMLDivElement | null>;
  /** The phone's get-started button row, which the mascot clears like the install block. */
  startRef: RefObject<HTMLDivElement | null>;
  titleRef: RefObject<HTMLHeadingElement | null>;
};

export function HeroText({installRef, startRef, titleRef}: Props): JSX.Element {
  return (
    <div className={styles.content}>
      <Link className={styles.pill} to={PILL.href} {...{[UI_ATTR]: ''}}>
        <span>{PILL.lead}<b>{PILL.amount}</b>{PILL.tail}</span>
        <span className={styles.chevron}><img src={ASSETS.chevron} width={12} height={12} alt="" /></span>
      </Link>
      <h1 ref={titleRef} className={styles.title} id="hero-title">{TITLE.ink} <span>{TITLE.muted}</span></h1>
      <InstallPanel rootRef={installRef} />
      <Actions ref={startRef} fill className={styles.phoneStart}>
        <Button href={GET_STARTED} size="page">{PHONE_LABEL}</Button>
      </Actions>
    </div>
  );
}
