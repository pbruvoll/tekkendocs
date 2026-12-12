import { SearchIcon } from 'lucide-react';
import { FaDiscord, FaFacebook, FaGithub, FaTwitter } from 'react-icons/fa';
import { Link, Outlet, type ShouldRevalidateFunction } from 'react-router';
import { ContentContainer } from '~/components/ContentContainer';
import { AppErrorBoundary } from '~/components/ErrorBoundary';
import { ScrollToTopButton } from '~/components/ScrollToTopButton';
import { ChristmasThemeToggle } from '~/features/christmasTheme/components/ChristmasThemeToggle';
import { HeaderSnow } from '~/features/christmasTheme/components/HeaderSnow';
import { SantaHat } from '~/features/christmasTheme/components/SantaHat';
import { Snowfall } from '~/features/christmasTheme/components/Snowfall';
import tekkenDocsLogoIcon from '~/images/logo/tekkendocs-logo-icon.svg';
import tekkenDocsLogoLarge from '~/images/logo/tekkendocs-logo-large-v2.svg';
import tekkenDocsLogoMedium from '~/images/logo/tekkendocs-logo-medium-v3.svg';
import {
  facebooklink,
  githubLink,
  rbNorwayLink,
  twitterLink,
} from '~/services/staticDataService';
import {
  DiscordContactProvider,
  GitHubIssueContactProvider,
} from '~/utils/getInTouch';

type MainLayoutTemplateProps = React.PropsWithChildren;
const MainLayoutTemplate = ({ children }: MainLayoutTemplateProps) => {
  const contactByGithub = new GitHubIssueContactProvider();
  const contactByDiscord = new DiscordContactProvider();
  return (
    <>
      <header className="sticky top-0 z-50 flex min-h-header-height items-center bg-site-header py-1">
        <HeaderSnow />
        <ContentContainer className="w-full">
          <div className="grid grid-cols-[auto_1fr] items-center justify-between py-1">
            <Link to="/" className="relative">
              <SantaHat />
              {/* <img
                src={tekkenDocsLogoIcon}
                className="aspect-[0.76] h-8"
                alt="home"
              /> */}
              <img
                src={tekkenDocsLogoMedium}
                className="aspect-[5.885] h-8 xs:hidden"
                alt="home"
              />
              <img
                src={tekkenDocsLogoLarge}
                className="hidden aspect-[10.10] h-8 xs:inline"
                alt="home"
              />
            </Link>
            {/* <Link to="/" className="grow text-center text-2xl">
              TekkenDocs
            </Link> */}
            <div className="flex place-self-end">
              <ChristmasThemeToggle />
              <Link title="Search" to="/t8/search" className="px-2">
                <SearchIcon size="2em" />
              </Link>
              <a
                title="Invite to Tekkendocs Discord server"
                href={contactByDiscord.buildContactUrl('invite')}
                className="px-2"
              >
                <FaDiscord size="2em" />
              </a>
              <a
                title="TekkenDocs source code on GitHub"
                href={githubLink}
                className="px-2"
              >
                <FaGithub size="2em" />
              </a>
            </div>
          </div>
        </ContentContainer>
      </header>
      <main className="min-h-[calc(100dvh-var(--header-height))]">
        {children}
      </main>
      <ScrollToTopButton />
      <Snowfall />
      <footer className="bg-site-footer">
        <ContentContainer enableBottomPadding enableTopPadding>
          <ul className="flex flex-col gap-3">
            <li>
              <a
                title="Invite to Tekkendocs Discord server"
                href={contactByDiscord.buildContactUrl('invite')}
                className="flex items-center gap-2"
              >
                Discord <FaDiscord size="2em" />
              </a>
            </li>
            <li>
              <a
                title="TekkenDocs on Twitter (X)"
                href={twitterLink}
                className="flex items-center gap-2"
              >
                Twitter <FaTwitter size="2em" />
              </a>
            </li>
            <li>
              <a
                title="TekkenDocs on Facebook"
                href={facebooklink}
                className="flex items-center gap-2"
              >
                Facebook <FaFacebook fontSize="2em" />
              </a>
            </li>
            <li>
              <a
                title="TekkenDocs source code on Github"
                href={githubLink}
                className="flex items-center gap-2"
              >
                Github <FaGithub size="2em" />
              </a>
            </li>
            <li>
              <a
                title="RBNorway"
                href={rbNorwayLink}
                className="flex items-center gap-2"
              >
                RBNorway
              </a>
            </li>
            <li>
              <a
                href={contactByGithub.buildContactUrl('featureRequest')}
                target="_blank"
                rel="noreferrer"
              >
                Feature Request
              </a>
            </li>
            <li>
              <a
                href={contactByGithub.buildContactUrl('bugReport')}
                target="_blank"
                rel="noreferrer"
              >
                Bug Report
              </a>
            </li>
            <li>
              <Link to="/features">Features</Link>
            </li>
            <li>
              <Link to="/credits">Credits</Link>
            </li>
          </ul>
          <p className="mt-4 text-sm">
            Tekkendocs is an independent website dedicated to frame data and
            learning resources for the fighting game TEKKEN®. This website is
            not connected with, sponsored, or endorsed by Namco Bandai or any of
            its affiliated companies.
          </p>
          <p className="mt-4 text-sm">
            The site has evolved from{' '}
            <a className="underline underline-offset-2" href={rbNorwayLink}>
              RBNorway
            </a>{' '}
            and was created to have a dedicated site for frame data and learning
            resources
          </p>
        </ContentContainer>
      </footer>
    </>
  );
};

export const shouldRevalidate: ShouldRevalidateFunction = () => {
  return false;
};

export default function MainLayout() {
  return (
    <MainLayoutTemplate>
      <Outlet />
    </MainLayoutTemplate>
  );
}

export function ErrorBoundary() {
  return (
    <MainLayoutTemplate>
      <AppErrorBoundary />
    </MainLayoutTemplate>
  );
}
