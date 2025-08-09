'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { 
  Settings, 
  Github, 
  Key, 
  Bell,
  Shield,
  Users,
  Save,
  ExternalLink,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    notifications: {
      emailAlerts: true,
      slackIntegration: false,
      webhookNotifications: true,
      dailyDigest: true
    },
    security: {
      requireMfa: false,
      sessionTimeout: 30,
      allowApiAccess: true,
      auditLogging: true
    },
    github: {
      appId: "123456",
      installationId: "789012",
      webhookUrl: "https://api.sentinel-qa.com/webhooks/github",
      status: "connected"
    }
  });

  const updateNotificationSetting = (key: string, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: value
      }
    }));
  };

  const updateSecuritySetting = (key: string, value: boolean | number) => {
    setSettings(prev => ({
      ...prev,
      security: {
        ...prev.security,
        [key]: value
      }
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <Button>
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* GitHub Integration */}
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Github className="h-5 w-5 mr-2" />
              GitHub Integration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                <div>
                  <p className="font-medium text-green-900">GitHub App Connected</p>
                  <p className="text-sm text-green-700">Sentinel QA is installed and active</p>
                </div>
              </div>
              <Badge className="bg-green-500 text-white">Active</Badge>
            </div>

            <div className="space-y-3">
              <div>
                <Label htmlFor="app-id">App ID</Label>
                <Input
                  id="app-id"
                  value={settings.github.appId}
                  disabled
                  className="bg-gray-50"
                />
              </div>
              
              <div>
                <Label htmlFor="installation-id">Installation ID</Label>
                <Input
                  id="installation-id"
                  value={settings.github.installationId}
                  disabled
                  className="bg-gray-50"
                />
              </div>
              
              <div>
                <Label htmlFor="webhook-url">Webhook URL</Label>
                <Input
                  id="webhook-url"
                  value={settings.github.webhookUrl}
                  disabled
                  className="bg-gray-50"
                />
              </div>
            </div>

            <div className="flex space-x-2 pt-4">
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4 mr-2" />
                View on GitHub
              </Button>
              <Button variant="outline" size="sm">
                <Key className="h-4 w-4 mr-2" />
                Regenerate Webhook Secret
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="h-5 w-5 mr-2" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="email-alerts">Email Alerts</Label>
                <p className="text-sm text-gray-500">
                  Receive email notifications for critical findings
                </p>
              </div>
              <Switch
                id="email-alerts"
                checked={settings.notifications.emailAlerts}
                onCheckedChange={(checked) => updateNotificationSetting('emailAlerts', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="slack-integration">Slack Integration</Label>
                <p className="text-sm text-gray-500">
                  Send notifications to Slack channels
                </p>
              </div>
              <Switch
                id="slack-integration"
                checked={settings.notifications.slackIntegration}
                onCheckedChange={(checked) => updateNotificationSetting('slackIntegration', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="webhook-notifications">Webhook Notifications</Label>
                <p className="text-sm text-gray-500">
                  Send scan results to external webhooks
                </p>
              </div>
              <Switch
                id="webhook-notifications"
                checked={settings.notifications.webhookNotifications}
                onCheckedChange={(checked) => updateNotificationSetting('webhookNotifications', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="daily-digest">Daily Digest</Label>
                <p className="text-sm text-gray-500">
                  Receive daily summary of scan activities
                </p>
              </div>
              <Switch
                id="daily-digest"
                checked={settings.notifications.dailyDigest}
                onCheckedChange={(checked) => updateNotificationSetting('dailyDigest', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="h-5 w-5 mr-2" />
              Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="require-mfa">Require Multi-Factor Authentication</Label>
                <p className="text-sm text-gray-500">
                  Enforce MFA for all user accounts
                </p>
              </div>
              <Switch
                id="require-mfa"
                checked={settings.security.requireMfa}
                onCheckedChange={(checked) => updateSecuritySetting('requireMfa', checked)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="session-timeout">Session Timeout (minutes)</Label>
              <Input
                id="session-timeout"
                type="number"
                value={settings.security.sessionTimeout}
                onChange={(e) => updateSecuritySetting('sessionTimeout', parseInt(e.target.value))}
                className="w-32"
              />
              <p className="text-sm text-gray-500">
                Automatically log out inactive users
              </p>
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="allow-api-access">Allow API Access</Label>
                <p className="text-sm text-gray-500">
                  Enable programmatic access via API keys
                </p>
              </div>
              <Switch
                id="allow-api-access"
                checked={settings.security.allowApiAccess}
                onCheckedChange={(checked) => updateSecuritySetting('allowApiAccess', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label htmlFor="audit-logging">Audit Logging</Label>
                <p className="text-sm text-gray-500">
                  Log all user actions for compliance
                </p>
              </div>
              <Switch
                id="audit-logging"
                checked={settings.security.auditLogging}
                onCheckedChange={(checked) => updateSecuritySetting('auditLogging', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Team Management */}
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Team Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Current Plan: Professional</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Up to 50 team members</li>
                <li>• Unlimited repositories</li>
                <li>• Advanced compliance reports</li>
                <li>• Priority support</li>
              </ul>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Active Users</span>
                <Badge variant="outline">12 / 50</Badge>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Connected Repositories</span>
                <Badge variant="outline">3</Badge>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Monthly Scans</span>
                <Badge variant="outline">247 / 1000</Badge>
              </div>
            </div>

            <div className="flex space-x-2 pt-4">
              <Button variant="outline" size="sm">
                Invite Users
              </Button>
              <Button variant="outline" size="sm">
                Manage Roles
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* API Keys Section */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Key className="h-5 w-5 mr-2" />
            API Keys
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-yellow-50 p-4 rounded-lg">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-900">API Key Security</h4>
                  <p className="text-sm text-yellow-800 mt-1">
                    API keys provide full access to your Sentinel QA data. Store them securely and rotate regularly.
                  </p>
                </div>
              </div>
            </div>

            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="font-medium">Production API Key</h4>
                  <p className="text-sm text-gray-500">Created on Dec 1, 2024 • Last used 2 hours ago</p>
                </div>
                <Badge className="bg-green-100 text-green-800">Active</Badge>
              </div>
              <div className="flex items-center space-x-2 mt-3">
                <code className="bg-gray-100 px-2 py-1 rounded text-sm flex-1">
                  sk_prod_••••••••••••••••••••••••••••••••
                </code>
                <Button variant="outline" size="sm">
                  Regenerate
                </Button>
                <Button variant="outline" size="sm">
                  Revoke
                </Button>
              </div>
            </div>

            <Button variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Create New API Key
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
