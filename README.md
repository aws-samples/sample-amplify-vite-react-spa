# Deploy a single-page React dashboard built with Vite to AWS Amplify

This sample shows how to deploy a single-page React dashboard built with React 19 and Vite 8 to AWS Amplify. The deployed app calls a public API from the browser, uses client-side routing, and supports deep links.

Deploy this app with the `aws amplifygen3` commands in this README only.

## Deploy

The committed `amplify.jsonc` uses `sample-amplify-vite-react-spa` as the app name. The deploy command creates the app when it does not exist and updates it when it does. Change `name` in `amplify.jsonc` before deploying if an existing app with that name is unrelated.

To deploy this app to the `preview` environment, run this command from the repository root:

```bash
aws amplifygen3 deploy
```

Requirements: AWS CLI v2 with the `aws amplifygen3` commands available, valid AWS credentials, the selected Region for your AWS project, Node.js 20.19 or later in the 20.x release line or Node.js 22.12 or later, and npm 10 or later.

AWS Amplify reads `amplify.jsonc`, installs dependencies with `npm ci`, builds the SPA with `npm run build`, and deploys the `dist` directory. Its route rule rewrites `/currency/:code` to `/index.html`, so a visitor can open or reload a client-side route after deployment.

The command creates the app on its first run, builds the source in AWS, and prints the stable preview URL when the deployment succeeds. To find the URL again, run:

```bash
aws amplifygen3 app get
```

## Preview environments

AWS Amplify creates a `preview` environment for testing changes. To deploy a change to it, run:

```bash
aws amplifygen3 deploy
```

Each successful run creates an immutable deployment and moves the stable preview URL to the new deployment. To inspect the deployment history and see which deployment is active, run:

```bash
aws amplifygen3 deployment list --env preview
```

## Roll back a deployment

To move the preview URL to its previous successful deployment without rebuilding, run:

```bash
aws amplifygen3 rollback --env preview
```

Confirm the rollback by listing the deployments and checking which one is marked as active:

```bash
aws amplifygen3 deployment list --env preview
```

## Clean up

When you finish using the entire sample, delete the app and all of its environments and deployments:

```bash
aws amplifygen3 app delete
```

The command asks for confirmation because deletion cannot be undone. It retains the app's log groups under `/aws/amplifygen3/<app>/` in Amazon CloudWatch Logs. Review those log groups separately when you no longer need them.

## Cost

This frontend-only sample has no backend, server-rendered routes, middleware, image optimization, or AWS service integrations. Its AWS Amplify usage comes from builds and static-site delivery. Amazon CloudWatch Logs is billed separately.

Review [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/) before deploying. If your AWS project has a spend limit, review it in AWS Settings under **Billing**.

## Run locally

Requirements: Node.js 20.19 or later in the 20.x release line or Node.js 22.12 or later, and npm 10 or later.

```bash
npm ci
npm run dev
```

Open the loopback URL printed by Vite. The development server listens only on `127.0.0.1`.

To run the project checks:

```bash
npm test
npm run lint
npm run build
```

## Learn more

The dashboard uses Frankfurter only as a public data source that the deployed SPA calls from the browser. This code interacts with the Frankfurter API. Review its [license and data terms](https://frankfurter.dev/license/) and confirm that your use case complies before proceeding. Frankfurter describes the public API as free for commercial use with no monthly or daily quotas, but requests are rate-limited and the service has no uptime guarantee.

- [Install or update AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html)
- [Sign in through the AWS CLI](https://docs.aws.amazon.com/signin/latest/userguide/command-line-sign-in.html)
- [AWS Amplify pricing](https://aws.amazon.com/amplify/pricing/)
- [Frankfurter API](https://frankfurter.dev/)
- [Frankfurter license and data terms](https://frankfurter.dev/license/)

## Security

See [CONTRIBUTING](CONTRIBUTING.md#security-issue-notifications) for more information.

## License

This library is licensed under the MIT-0 License. See the [LICENSE](LICENSE) file.
