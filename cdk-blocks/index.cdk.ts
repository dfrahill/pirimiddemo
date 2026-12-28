import * as cdk from 'aws-cdk-lib';
import { App, Stack } from 'aws-cdk-lib';
import { Certificate } from 'aws-cdk-lib/aws-certificatemanager';

import { Hosting, HostingPresets } from 'aws-cdk-blocks/cdk';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { getStackName } from 'aws-cdk-blocks/scripts';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = new App();
cdk.Tags.of(app).add("aws-mcp:deploy:sop", "migrate-to-blocks-freeform");
cdk.Tags.of(app).add("aws-mcp:deploy:launch-id", "wjjun7eb9zsiikzgg5cfqzjc");

const sandboxMode = app.node.tryGetContext('sandboxMode') === 'true';
// `npm run sandbox:preview` also sets previewMode: a sandbox with hosting in preview shape.
const previewMode = app.node.tryGetContext('previewMode') === 'true';
const projectRoot = app.node.tryGetContext('projectRoot') || process.cwd();

const stackName = getStackName({ sandbox: sandboxMode, projectRoot });

// Static site only: no backend, so a plain Stack (no API Gateway / Lambda).
const stack = new Stack(app, stackName);

if (!sandboxMode || previewMode) {
  new Hosting(stack, 'Hosting', {
    ...(previewMode ? HostingPresets.preview : HostingPresets.production),
    root: join(__dirname, '..'),
    framework: 'static',
    buildOutputDir: 'site',
    frontDoor: {
      features: {
        contentSecurityPolicy:
          "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https:; font-src 'self' data: https://fonts.gstatic.com; connect-src 'self' https: wss:; media-src 'self'; object-src 'none'; frame-ancestors 'self'",
        domain: {
          domainName: ['pirimid.ai', 'www.pirimid.ai'],
          certificate: Certificate.fromCertificateArn(
            stack,
            'SiteCertificate',
            'arn:aws:acm:us-east-1:647523695239:certificate/5a335cdb-06c4-4966-b746-84a2ba3fc999'
          ),
          wwwRedirect: 'toApex',
        },
      },
    },
  });
}
