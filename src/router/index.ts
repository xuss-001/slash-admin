import { Outlet, createBrowserRouter } from "react-router";

import App from "@/App";
import ErrorBoundary from "@/routes/components/error-boundary";
import { routesSection } from "@/routes/sections";
import { GLOBAL_CONFIG } from "@/global-config";

export const router = createBrowserRouter(
	[
		{
			Component: () => (
				<App>
					<Outlet />
				</App>
			),
			errorElement: <ErrorBoundary />,
			children: routesSection,
		},
	],
	{
		basename: GLOBAL_CONFIG.publicPath,
	},
);
