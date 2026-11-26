import "@fontsource-variable/inter";
import "@fontsource-variable/montserrat";
import type { AppProps } from "next/app";
import "../styles/style.scss";

export default function App({ Component, pageProps }: AppProps) {
	return <Component {...pageProps} />;
}
