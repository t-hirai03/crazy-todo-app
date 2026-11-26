import { Head, Html, Main, NextScript } from "next/document";

export default function Document() {
	return (
		<Html lang="ja">
			<Head>
				<link href="/favicon.svg" rel="icon" type="image/svg+xml" />
			</Head>
			<body>
				<Main />
				<NextScript />
			</body>
		</Html>
	);
}
