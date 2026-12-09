import { Footer, Layout, Navbar } from 'nextra-theme-docs';
import { Head } from 'nextra/components';
import { getPageMap } from 'nextra/page-map';
import 'nextra-theme-docs/style.css';

export const metadata = {
  title: {
    default: 'Native Models',
    template: '%s – Native Models',
  },
  description: 'Native Models Documentation Site',
  metadataBase: new URL('https://nativemodels.js.org'),
  openGraph: {
    title: 'Native Models Docs',
    description: 'Native Models Documentation Site',
  },
};

const navbar = (
  <Navbar logo={<span>Native Models Documentation</span>} projectLink="https://github.com/Raxvis/nativemodels" />
);

const footer = <Footer>MIT {new Date().getFullYear()} © Native Models</Footer>;

export default async function RootLayout({ children }) {
  return (
    <html dir="ltr" lang="en" suppressHydrationWarning>
      <Head />
      <body>
        <Layout
          docsRepositoryBase="https://github.com/Raxvis/nativemodels/blob/master/docs"
          footer={footer}
          navbar={navbar}
          pageMap={await getPageMap()}
        >
          {children}
        </Layout>
      </body>
    </html>
  );
}
